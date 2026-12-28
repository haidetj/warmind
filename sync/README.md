# Keeping the game data fresh

WARMIND's missions, hazards, tactical objectives and item tiers are **editorial**
data — Helldivers 2 has no authoritative API for them, so they can't be blindly
auto-pulled. Instead, three layers keep them from silently going out of date.

### 1. Validation gate (every push)
`validate_data.py` proves the seed is internally coherent: every mission/tactical
situation tag maps into the modifier bridge, every item tag is in the closed
kit-tag vocabulary, difficulty gates are playable, and the golden pressure target
still resolves. The `data-sync` workflow runs it on every push to the data or
scripts (including `data-sync/*` branches), so a bad edit can't reach production.

```bash
python3 sync/validate_data.py
```

### 2. Patch tripwire (daily)
`patch_watch.py` polls the Helldivers 2 Steam update feed (on a GitHub Actions
runner — the app itself has no outbound access to it). For **every** patch newer
than the last one seen — not just the newest, so two patches between runs are both
caught — it writes the notes to `patches/<date>-<gid>.md` (never overwritten),
appends the gid to `state.json["pending"]`, refreshes `latest_patch.md`, and the
workflow opens a **`data-sync` issue** with a checklist. A feed outage doesn't fail
the run but raises a visible warning annotation, so it can't masquerade as "no news".

### 3. Auto-drafted update (GitHub Actions, same daily run)
The `draft` job runs `draft_update.py` whenever `state.json["pending"]` is non-empty
and no data-sync PR is already open. It sends the pending patch notes, the closed
tag vocabularies and the existing names to Claude **with web search**, asking for
additions to `items.yaml` (all six sections) and `missions.yaml` as JSON, each with
source URLs. Every proposal is then checked in code: unknown tags, malformed
grades, duplicates and anything without a source are rejected and listed in the PR,
never written. It clears `pending`, sets `processed_gid`, runs `validate_data.py` and
pushes a `data-sync/<date>-run<N>` branch (earlier data-sync branches without a PR are
deleted: the new draft replaces them).

**Balance review** (`balance_review.py`, same run): the patch's balance changes to gear
and missions we already have go through three steps. WARMIND (one Claude call, web
search) proposes concrete edits or "no change" for each line; a second, independent
Claude call (`WARMIND_REVIEW_MODEL`, default the drafting model) tries to refute each
proposal and approves or rejects it; then code applies only what was approved AND
names a real entry, matches the current value, stays in the closed vocabularies, moves
a grade one step at most and cites a source. Editable: an item's `grade.<faction>`,
`tags`, `coverage`; a mission's `difficulty_min` / `difficulty_max` / `factions` /
`tags`. If the seed then fails `validate_data.py`, the edits are put back. The PR body
/ commit message lists what was applied, what the reviewer rejected and why, and what
the gate stopped. `WARMIND_BALANCE_REVIEW=0` turns it off; `tests/test_balance_review.py`
runs it with canned replies.

**Merging** (`sync/config.json`): with `"automerge": true`, a draft that passes
`validate_data.py` and the offline wiki fact check is fast-forwarded onto `main`, the
deploy is started, the branch is deleted and the patch issues are closed with a link
to the commit. Otherwise (or when a check is red) it opens a **draft PR**; if Actions
can't open PRs in this repo, it comments a one-click compare link on the data-sync
issue. A scheduled run never drafts the same patches twice: while a drafted branch for
them is waiting it only warns (**Run workflow** by hand drafts afresh).

Needs the `ANTHROPIC_API_KEY` secret under *Settings → Secrets and variables →
Actions* (the job log prints whether it's present). Run it on demand from the
Actions tab: **data-sync → Run workflow**.

`data-sync-pr.yml` still turns any manually pushed `data-sync/*` branch into a PR.

### 4. Wiki fact check (every data change, weekly, and inside the daily draft)
`verify_wiki.py` pulls every item page from helldivers.wiki.gg (MediaWiki API, on
the Actions runner) into `wiki_catalog.json` and checks each item's **facts**
against its infobox: section, warbond source, armour weight and passive,
stratagem type, backpack, expendable. Any mismatch fails `data-verify`. Facts are
never hand-typed: `import_wiki_items.py` adds wiki items we don't have yet with
the wiki's facts and conservative editorial defaults (coverage/tags from the
wiki's traits, grade B), which humans or research can refine. Our editorial
fields (tags, coverage, grades) are the only judgment calls in the data.

Loadout rules (one support weapon in hand, backpack slot, Eagle cap, squad
redundancy and coverage floors) live in `app/warmind/data/kit_rules.yaml` with
their sources; the long-form research is `docs/loadout-research.md`.

## Files
- `validate_data.py` — the consistency gate
- `patch_watch.py` — the Steam patch-feed watcher
- `draft_update.py` — drafts the sourced seed update for pending patches
- `balance_review.py` — proposes, reviews and applies edits for a patch's balance changes
- `config.json` — `automerge` switch for the daily draft
- `verify_wiki.py` — wiki fact check (and `--catalog` to refresh `wiki_catalog.json`)
- `import_wiki_items.py` — adds wiki items we don't have, with wiki facts
- `state.json` — `pending` (gids awaiting a data update), `last_seen_*` (watcher), `processed_gid` (newest patch handled by a merged update)
- `patches/` — one notes file per detected patch, the source of truth for the update
- `latest_patch.md` — the newest patch notes, for humans skimming the repo
- `../.github/workflows/data-sync.yml` — validate on push; watch + issue daily
- `../.github/workflows/data-sync-pr.yml` — open the draft PR when a `data-sync/*` branch is pushed
