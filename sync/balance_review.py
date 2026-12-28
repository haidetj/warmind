#!/usr/bin/env python3
"""Balance review: WARMIND proposes, a second agent reviews, only survivors are applied.

A patch's balance changes to EXISTING gear and missions used to be listed for a human and
never applied. This stage turns that list into data edits in three steps:

  1. analyst   one Claude call (web search): for every balance line, either a concrete
               edit to the seed (a grade step, a tag, a coverage axis, a mission's gate /
               factions / tags) or "no change", each with its reason and sources.
  2. reviewer  a second, independent Claude call that never sees the analyst's working,
               only the proposals, the patch notes and the current data. Its job is to
               refute: it approves or rejects each one, and rejects when unsure.
  3. gate      code. An edit is applied only if the reviewer approved it AND it names a
               real entry, its `from` matches the data, the value is in the closed
               vocabularies, a grade moves one step at most, and it cites a source.
               The seed must still pass validate_data.py, or every edit is put back.

Everything that didn't survive is listed with the reason, for a human.

Called by draft_update.py. On its own (re-review a saved list, no writes with --dry):

    ANTHROPIC_API_KEY=... python3 sync/balance_review.py sync/.draft_review.json [--dry]
"""

from __future__ import annotations

import json
import os
import pathlib
import re
import subprocess
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
SYNC = ROOT / "sync"
DATA = ROOT / "app" / "warmind" / "data"

REVIEW_MODEL = os.environ.get("WARMIND_REVIEW_MODEL") or None     # None = the drafting model
MAX_CHANGES = 15                    # per run; more than this is a rework, which a human should read

AXES = {"at", "st", "ch", "bc"}
FACTIONS = ("terminids", "automatons", "illuminate")
GRADES = "SABCD"                    # best to worst
SECTIONS = ("primaries", "secondaries", "grenades", "stratagems", "armor", "boosters")
ITEM_FIELDS = {"tags", "coverage"} | {f"grade.{f}" for f in FACTIONS}
MISSION_FIELDS = {"difficulty_min", "difficulty_max", "factions", "tags"}

ANALYST = """You are WARMIND, a Helldivers 2 squad-loadout coach, reviewing your own game data
after a patch. Below are the balance changes the patch made to gear and missions that are
ALREADY in your data, the patch notes, and your current data.

For every balance line decide whether your data should change. Most stat tweaks do NOT move
a letter grade or a tag: a grade is a coarse tier per faction (S A B C D), tags are a closed
vocabulary of what a piece of kit is for. Propose a change only when the patch clearly makes
the current value wrong. Use web search to confirm what the patch really did (the official
patch notes, helldivers.wiki.gg) and never rely on memory for a number.

What you may change:
- an item's `grade.terminids` / `grade.automatons` / `grade.illuminate`: one step up or down.
- an item's `tags` (full new list, subset of: {vocab}).
- an item's `coverage` (full new list, subset of: at, st, ch, bc. at=kills heavy armour,
  st=destroys structures, ch=clears chaff, bc=breaks contact).
- a mission's `difficulty_min`, `difficulty_max`, `factions`
  (subset of terminids/automatons/illuminate) or `tags` (subset of: {situation}).
Nothing else. No new entries, no renames, no stats.

A second agent will try to refute each proposal against the sources, so give it what it
needs: the exact line of the patch notes or wiki you rely on, and why it crosses a tier or
changes what the item is for.

BALANCE LINES (numbered)
{review}

CURRENT ITEMS (section | name | coverage | tags | grade)
{items}

CURRENT MISSIONS (id | name | factions | difficulty | tags)
{missions}

PATCH NOTES
{notes}

END with exactly one ```json fenced block:
{{
  "changes": [{{"id": "c1", "line": 1, "target": "item" or "mission",
               "name": "exact item name, or the mission id",
               "field": "grade.automatons | tags | coverage | difficulty_max | ...",
               "from": current value, "to": new value,
               "because": "one or two sentences", "sources": ["https://..."]}}],
  "no_change": [{{"line": 2, "why": "short reason"}}]
}}
"""

REVIEWER = """You are the reviewer for WARMIND, a Helldivers 2 squad-loadout coach. Another agent
proposed edits to the game data after a patch. Nothing it proposed is applied unless you
approve it, and nobody checks the data after you. Try to refute each proposal.

Approve a proposal only if ALL of these hold:
- the patch change it rests on is real: you found it in the patch notes below or confirmed it
  with web search (official notes, helldivers.wiki.gg). A source that doesn't say it = reject.
- the change is big enough to make the CURRENT value wrong, not just slightly dated. A small
  buff or nerf does not move a letter grade.
- the new value is right for that faction / mission, and nothing the proposal ignores (another
  nerf in the same patch, a bug-fix that only restores intended behaviour) cancels it.
If you are unsure, reject. A rejected proposal is shown to a human; a wrong approval ships.

Grades are coarse tiers per faction (S A B C D). Tags say what a piece of kit is for; coverage:
at=kills heavy armour, st=destroys structures, ch=clears chaff, bc=breaks contact.

PROPOSALS (with the current data entry each would change)
{proposals}

BALANCE LINES THE PROPOSALS COME FROM
{review}

PATCH NOTES
{notes}

END with exactly one ```json fenced block, one verdict per proposal id:
{{"verdicts": [{{"id": "c1", "verdict": "approve" or "reject",
                "reason": "one or two sentences, naming what you checked",
                "sources": ["https://..."]}}]}}
"""


# ---------------------------------------------------------------- reading the seed
def read_items(data=None):
    """name -> (section, record), straight from the file (the app's loader caches)."""
    raw = yaml.safe_load(((data or DATA) / "items.yaml").read_text())
    return {it["name"]: (s, it) for s in SECTIONS for it in raw.get(s) or []}


def read_missions(data=None):
    return {m["id"]: m for m in yaml.safe_load(((data or DATA) / "missions.yaml").read_text())}


def _flow(v):
    if isinstance(v, list):
        return "[" + ", ".join(str(x) for x in v) + "]"
    return str(v)


def _table(items, missions):
    it = "\n".join(
        f"{s} | {n} | {_flow(r.get('coverage', []))} | {_flow(r.get('tags', []))} | "
        + (" ".join(f"{f[:4]}={r['grade'][f]}" for f in FACTIONS) if isinstance(r.get("grade"), dict) else "-")
        for n, (s, r) in items.items() if s != "boosters")
    ms = "\n".join(
        f"{i} | {m.get('display_name')} | {_flow(m.get('factions', []))} | "
        f"{m.get('difficulty_min', 1)}-{m.get('difficulty_max', 10)} | {_flow(m.get('tags', []))}"
        for i, m in missions.items())
    return it, ms


def extract_json(text: str) -> dict:
    blocks = re.findall(r"```json\s*(.*?)```", text, re.S)
    if not blocks:
        raise ValueError("no ```json block in the reply")
    return json.loads(blocks[-1])


# ---------------------------------------------------------------- the code gate
def _current(change, items, missions):
    """(value now, error). The value the proposal's `from` has to match."""
    name, field = change.get("name"), change.get("field")
    if change.get("target") == "item":
        if name not in items:
            return None, f"no item named {name!r} in the data"
        sec, rec = items[name]
        if field not in ITEM_FIELDS:
            return None, f"field {field!r} can't be changed on an item"
        if field.startswith("grade."):
            if not isinstance(rec.get("grade"), dict):
                return None, f"{sec} entries have no grade"
            return rec["grade"].get(field[6:]), None
        if field not in rec:
            return None, f"{sec} entries have no {field}"
        return list(rec[field]), None
    if change.get("target") == "mission":
        if name not in missions:
            return None, f"no mission with id {name!r} in the data"
        if field not in MISSION_FIELDS:
            return None, f"field {field!r} can't be changed on a mission"
        m = missions[name]
        if field == "difficulty_min":
            return m.get(field, 1), None
        if field == "difficulty_max":
            return m.get(field, 10), None
        return list(m.get(field) or []), None
    return None, "target must be item or mission"


def _same(a, b):
    return sorted(a) == sorted(b) if isinstance(a, list) and isinstance(b, list) else a == b


def gate(change, items, missions, vocab, situation) -> str | None:
    """Why this proposal can't be applied, or None. Independent of both agents."""
    now, err = _current(change, items, missions)
    if err:
        return err
    field, to = change["field"], change.get("to")
    if not _same(change.get("from"), now):
        return f"`from` is {change.get('from')!r} but the data says {now!r}"
    if _same(to, now):
        return "no change from the current value"
    src = change.get("sources")
    if not (isinstance(src, list) and any(isinstance(u, str) and u.startswith("http") for u in src)):
        return "no source URL"
    if field.startswith("grade."):
        if not (isinstance(to, str) and len(to) == 1 and to in GRADES):
            return "grade must be one of S A B C D"
        if abs(GRADES.index(to) - GRADES.index(now)) > 1:
            return f"grade moves more than one step ({now} to {to})"
        return None
    if field in ("difficulty_min", "difficulty_max"):
        if not isinstance(to, int) or isinstance(to, bool):
            return "difficulty must be a whole number"
        m = missions[change["name"]]
        lo = to if field == "difficulty_min" else m.get("difficulty_min", 1)
        hi = to if field == "difficulty_max" else m.get("difficulty_max", 10)
        return None if 1 <= lo <= hi <= 10 else f"impossible difficulty gate {lo}-{hi}"
    allowed = {"coverage": AXES, "factions": set(FACTIONS),
               "tags": vocab if change["target"] == "item" else situation}[field]
    if not (isinstance(to, list) and all(isinstance(x, str) for x in to) and len(set(to)) == len(to)):
        return f"{field} must be a list of distinct names"
    bad = [x for x in to if x not in allowed]
    if bad:
        return f"unknown {field} {bad}"
    if field == "tags" and change["target"] == "item" and ("support_weapon" in to) != ("support_weapon" in now):
        # the engine's one-support-weapon rule reads `category: support` (a wiki fact this review can't
        # change), so the tag has to keep saying the same thing as the category
        return "the support_weapon tag follows the item's category, which this review can't change"
    if field == "factions" and not to:
        return "a mission needs at least one faction"
    return None


# ---------------------------------------------------------------- writing
def _apply_item(text: str, change) -> str:
    """items.yaml keeps one flow-style line per item: edit that line only."""
    lines = text.splitlines()
    key = re.compile(r"\bname:\s*(?:" + re.escape(json.dumps(change["name"], ensure_ascii=False))
                     + "|" + re.escape(change["name"]) + r")\s*,")
    hits = [i for i, ln in enumerate(lines) if ln.lstrip().startswith("- {") and key.search(ln)]
    if len(hits) != 1:
        raise ValueError(f"{len(hits)} lines for {change['name']!r} in items.yaml")
    field, to = change["field"], change["to"]
    if field.startswith("grade."):
        pat, rep = r"(\bgrade:\s*\{[^}]*\b" + field[6:] + r":\s*)[SABCD]\b", r"\g<1>" + to
    else:
        pat, rep = r"(\b" + field + r":\s*)\[[^\]]*\]", r"\g<1>" + _flow(to).replace("\\", r"\\")
    new, n = re.subn(pat, rep, lines[hits[0]], count=1)
    if n != 1:
        raise ValueError(f"couldn't find {field} on the line for {change['name']!r}")
    lines[hits[0]] = new
    return "\n".join(lines) + "\n"


def _apply_mission(text: str, change) -> str:
    lines = text.splitlines()
    starts = [i for i, ln in enumerate(lines) if re.fullmatch(r"- id:\s*" + re.escape(change["name"]) + r"\s*", ln)]
    if len(starts) != 1:
        raise ValueError(f"{len(starts)} blocks for mission {change['name']!r}")
    end = next((i for i in range(starts[0] + 1, len(lines)) if lines[i].startswith("- ")), len(lines))
    field, val = change["field"], _flow(change["to"])
    for i in range(starts[0] + 1, end):
        if re.match(r"  " + field + r":", lines[i]):
            lines[i] = f"  {field}: {val}"
            break
    else:                                               # a default left unwritten (difficulty_max 10)
        lines.insert(starts[0] + 2, f"  {field}: {val}")
    return "\n".join(lines) + "\n"


def apply(changes, data=None) -> list[tuple[dict, str]]:
    """Write the changes. Returns the ones that failed to land, with why; each change is read back."""
    data = data or DATA
    failed = []
    for c in changes:
        path = data / ("items.yaml" if c["target"] == "item" else "missions.yaml")
        before = path.read_text()
        try:
            path.write_text((_apply_item if c["target"] == "item" else _apply_mission)(before, c))
            now, _ = _current(c, read_items(data), read_missions(data))
            if not _same(now, c["to"]):
                raise ValueError(f"read back {now!r} after writing")
        except Exception as e:                          # put this one file back, keep the others
            path.write_text(before)
            failed.append((c, str(e)))
    return failed


# ---------------------------------------------------------------- the run
def _label(c):
    return f"**{c.get('name')}** `{c.get('field')}`: {_flow(c.get('from'))} → {_flow(c.get('to'))}"


def _src(c, n=2):
    s = [u for u in c.get("sources") or [] if isinstance(u, str)][:n]
    return (" (" + ", ".join(s) + ")") if s else ""


def run(review, notes, ask, vocab, situation, data=None, validate=True, dry=False) -> list[str]:
    """Analyst, reviewer, gate, apply. Returns the Markdown for the PR body.

    `ask(prompt, model=None) -> reply text` is the Claude call (draft_update.ask_claude)."""
    data = data or DATA
    review = [r for r in review if isinstance(r, str) and r.strip()]
    if not review:
        return []
    items, missions = read_items(data), read_missions(data)
    numbered = "\n".join(f"{i}. {r}" for i, r in enumerate(review, 1))
    it, ms = _table(items, missions)

    proposal = extract_json(ask(ANALYST.format(
        vocab=", ".join(sorted(vocab)), situation=", ".join(sorted(situation)),
        review=numbered, items=it, missions=ms, notes=notes)))
    changes = [c for c in proposal.get("changes") or [] if isinstance(c, dict)]
    for i, c in enumerate(changes, 1):
        c["id"] = f"c{i}"                               # ours, so a verdict can't hit the wrong one

    dropped, live, seen = [], [], set()                 # the gate runs first: don't pay to review junk
    for c in changes:
        why = gate(c, items, missions, vocab, situation)
        if not why and (c["name"], c["field"]) in seen:
            why = "a second change to the same field"
        if not why and len(live) >= MAX_CHANGES:
            why = f"more than {MAX_CHANGES} changes in one run"
        if why:
            dropped.append((c, why))
        else:
            seen.add((c["name"], c["field"]))
            live.append(c)

    verdicts = {}
    if live:
        shown = "\n\n".join(
            f"[{c['id']}] {c['target']} {c['name']!r}, {c['field']}: {_flow(c['from'])} -> {_flow(c['to'])}\n"
            f"  from balance line {c.get('line')}\n  because: {c.get('because')}\n"
            f"  sources: {', '.join(c.get('sources') or [])}\n"
            f"  current entry: {json.dumps(items[c['name']][1] if c['target'] == 'item' else missions[c['name']], ensure_ascii=False)}"
            for c in live)
        reply = extract_json(ask(REVIEWER.format(proposals=shown, review=numbered, notes=notes),
                                 model=REVIEW_MODEL))
        verdicts = {v.get("id"): v for v in reply.get("verdicts") or [] if isinstance(v, dict)}

    approved, rejected = [], []
    for c in live:
        v = verdicts.get(c["id"]) or {}
        if v.get("verdict") == "approve":
            approved.append((c, v))
        else:
            rejected.append((c, v.get("reason") or "the reviewer gave no verdict"))

    reverted = ""
    if approved and not dry:
        files = {p: p.read_text() for p in (data / "items.yaml", data / "missions.yaml")}
        failed = apply([c for c, _ in approved], data)
        dropped += failed
        bad = {id(c) for c, _ in failed}
        approved = [(c, v) for c, v in approved if id(c) not in bad]
        if validate and approved:
            val = subprocess.run([sys.executable, str(SYNC / "validate_data.py")], capture_output=True, text=True)
            if val.returncode != 0:                     # never ship a seed the gate rejects
                for p, t in files.items():
                    p.write_text(t)
                reverted = (val.stdout + val.stderr)[-1500:]

    md = ["", "### Balance review (WARMIND proposed, a second agent reviewed)",
          f"{len(review)} balance line(s) → {len(changes)} proposed → {len(live)} passed the code gate → "
          f"{len(approved)} approved by the reviewer" + (", **all put back: validation failed**" if reverted else "") + "."]
    if approved and not reverted:
        md += ["", "**Applied**" if not dry else "**Would apply (dry run)**"]
        md += [f"- {_label(c)}. {c.get('because')} Reviewer: {v.get('reason')}{_src(c)}" for c, v in approved]
    if reverted:
        md += ["", "**Approved but not applied** (the seed failed `validate_data.py` with them)"]
        md += [f"- [ ] {_label(c)}. {c.get('because')}{_src(c)}" for c, _ in approved]
        md += ["", "```", reverted, "```"]
    if rejected:
        md += ["", "**Rejected by the reviewer** (not applied; yours to overrule)"]
        md += [f"- [ ] {_label(c)}. Proposed because: {c.get('because')} Rejected: {why}{_src(c)}" for c, why in rejected]
    if dropped:
        md += ["", "**Stopped by the code gate** (not applied)"]
        md += [f"- [ ] {_label(c)}: {why}" for c, why in dropped]
    quiet = [n for n in proposal.get("no_change") or [] if isinstance(n, dict)]
    if quiet:
        md += ["", "<details><summary>No data change needed (" + str(len(quiet)) + ")</summary>", ""]
        for n in quiet:
            i = n.get("line")
            line = review[i - 1] if isinstance(i, int) and 1 <= i <= len(review) else f"line {i}"
            md.append(f"- {line[:140]}: {n.get('why')}")
        md += ["", "</details>"]
    touched = {c.get("line") for c in changes} | {n.get("line") for n in quiet}
    missed = [r for i, r in enumerate(review, 1) if i not in touched]
    if missed:
        md += ["", "**Not looked at** (the analyst skipped these)"] + [f"- [ ] {r}" for r in missed]
    return md


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        print(__doc__)
        return 1
    sys.path.insert(0, str(ROOT / "app"))
    sys.path.insert(0, str(SYNC))
    from warmind import loader
    import draft_update
    saved = json.loads(pathlib.Path(args[0]).read_text())
    md = run(saved["review"], saved.get("notes", ""), draft_update.ask_claude,
             loader.kit_tag_vocabulary(), set(loader.mission_tag_modifiers()), dry="--dry" in sys.argv)
    print("\n".join(md))
    return 0


if __name__ == "__main__":
    sys.exit(main())
