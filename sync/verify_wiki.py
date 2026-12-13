#!/usr/bin/env python3
"""Verify WARMIND's item data against the Helldivers 2 wiki (helldivers.wiki.gg).

Runs on GitHub Actions (the app host and dev sandboxes can't reach the wiki). For
every item in items.yaml it resolves the wiki page, reads the page's infobox, and
compares the fields that change loadouts — armor weight and passive, stratagem
type, warbond — against our data. Any mismatch fails the run, so a wrong
classification can't merge silently.

    python3 sync/verify_wiki.py               # verify everything; exit 1 on mismatch
    python3 sync/verify_wiki.py --discover 8  # dump raw infoboxes of N sample pages
"""

from __future__ import annotations

import json
import os
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "app"))

from warmind import loader  # noqa: E402

API = "https://helldivers.wiki.gg/api.php"
UA = "WARMIND-data-verifier/1.0 (https://github.com/haidetj/warmind; squad coach data check)"
SECTIONS = ("primaries", "secondaries", "grenades", "stratagems", "armor", "boosters")


def api(**params) -> dict:
    params.setdefault("format", "json")
    url = API + "?" + urllib.parse.urlencode(params)
    for attempt in range(7):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode())
        except Exception as e:  # noqa: BLE001 — retry transient errors, then surface
            if attempt == 6:
                raise
            # 429: the wiki is rate-limiting (e.g. two runs at once): honour Retry-After, back off longer
            wait = 2 ** attempt
            if getattr(e, "code", None) == 429:
                try:
                    wait = max(wait, int(e.headers.get("Retry-After") or 0), 10 * (attempt + 1))
                except Exception:   # noqa: BLE001
                    wait = max(wait, 10 * (attempt + 1))
            time.sleep(min(wait, 90))
    return {}


def page_title(rec: dict) -> str:
    if rec.get("wiki"):
        return urllib.parse.unquote(rec["wiki"].rsplit("/wiki/", 1)[-1]).replace("_", " ")
    return rec["name"]


def wikitext(title: str):
    """(resolved_title, wikitext) or (None, None) if the page doesn't exist."""
    d = api(action="parse", page=title, prop="wikitext", redirects=1)
    if "error" in d:
        return None, None
    return d["parse"]["title"], d["parse"]["wikitext"]["*"]


def infobox(text: str) -> tuple[str, dict]:
    """First {{Infobox ...}}-style template on the page: (template name, {param: value})."""
    m = re.search(r"\{\{\s*([^|{}]*?(?:[Ii]nfobox|[Bb]ox)[^|{}]*?)\s*\|", text)
    if not m:
        return "", {}
    start, depth, i = m.start(), 0, m.start()
    while i < len(text):
        if text.startswith("{{", i):
            depth += 1; i += 2; continue
        if text.startswith("}}", i):
            depth -= 1; i += 2
            if depth == 0:
                break
            continue
        i += 1
    body = text[m.end():i - 2]
    params, cur, depth = {}, "", 0
    parts = []
    for ch in body:  # split on top-level pipes only
        if ch in "{[":
            depth += 1
        elif ch in "}]":
            depth -= 1
        if ch == "|" and depth == 0:
            parts.append(cur); cur = ""
        else:
            cur += ch
    parts.append(cur)
    for p in parts:
        if "=" in p:
            k, v = p.split("=", 1)
            params[k.strip().lower()] = clean(v)
    return m.group(1).strip(), params


def clean(v: str) -> str:
    v = re.sub(r"<!--.*?-->", "", v, flags=re.S)
    v = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", v)       # [[link|text]] -> text
    v = re.sub(r"\{\{[^{}]*?\|([^{}|]*)\}\}", r"\1", v)            # {{tpl|x}} -> x
    v = re.sub(r"<[^>]+>", " ", v)
    return re.sub(r"\s+", " ", v).strip()


# ---------------------------------------------------------------- catalog
# Item pages are found by the infobox template they use. The stratagem templates
# beyond Support Weapon are probed; any that don't exist simply return nothing.
TEMPLATES = ["Infobox Weapon", "Infobox Throwable", "Infobox Armor", "Infobox Booster",
             "Infobox Support Weapon", "Infobox Stratagem", "Infobox Backpack", "Infobox Eagle",
             "Infobox Orbital", "Infobox Sentry", "Infobox Emplacement", "Infobox Mine",
             "Infobox Vehicle", "Infobox Exosuit", "Infobox Defensive"]
KEEP = ("type", "passive", "source", "weapon_category", "weapon_type", "weapon_traits", "throwable_traits",
        "stratagem_type", "traits", "base_cooldown", "penetration", "permit_type", "description", "armor", "speed",
        "stratagem_image", "image", "weapon_image",
        # weapon handling stats (Infobox Weapon / Support Weapon / Throwable)
        "damage", "capacity", "recoil", "reload_time", "fire_rate", "dps", "spare_mags", "firing_modes",
        "fuse_time", "blast_radius", "outer_radius", "inner_radius")


def embedded_in(template: str) -> list[str]:
    out, cont = [], {}
    while True:
        d = api(action="query", list="embeddedin", eititle="Template:" + template, einamespace=0,
                eilimit=500, **cont)
        out += [x["title"] for x in d.get("query", {}).get("embeddedin", [])]
        if "continue" not in d:
            return out
        cont = {"eicontinue": d["continue"]["eicontinue"]}


def texts(titles: list[str]) -> dict:
    out = {}
    for i in range(0, len(titles), 40):
        d = api(action="query", prop="revisions", rvprop="content", rvslots="main", redirects=1,
                titles="|".join(titles[i:i + 40]))
        for pg in d.get("query", {}).get("pages", {}).values():
            rev = (pg.get("revisions") or [{}])[0]
            out[pg["title"]] = rev.get("slots", {}).get("main", {}).get("*", "")
        time.sleep(0.5)
    return out


def catalog() -> dict:
    seen, rows = set(), []
    for tpl in TEMPLATES:
        titles = [t for t in embedded_in(tpl) if t not in seen and "/" not in t.split(" ")[0][:0]]
        print(f"{tpl}: {len(titles)} pages")
        for title, text in texts(titles).items():
            if title in seen:
                continue
            name, params = infobox(text)
            if not params:
                continue
            seen.add(title)
            rows.append({"title": title, "template": name.replace("_", " "),
                         **{k: params[k] for k in KEEP if params.get(k)}})
    rows.sort(key=lambda r: (r["template"], r["title"]))
    return {"source": "https://helldivers.wiki.gg", "fetched": time.strftime("%Y-%m-%d"), "items": rows}


# ---------------------------------------------------------------- verify
# Where an item comes from, normalized. Ship modules and the starter kit are
# requisition / always-owned; everything else is a named unlock source.
BASE_SOURCES = {"", "helldivers mobilize", "starter equipment", "standard", "patriotic administration center",
                "engineering bay", "hangar", "hanger", "robotics workshop", "bridge", "orbital cannons", "n/a", "none"}
SECTION_OF = {"Infobox Weapon": None, "Infobox Throwable": "grenades", "Infobox Armor": "armor",
              "Infobox Booster": "boosters", "Infobox Support Weapon": "stratagems", "Infobox Stratagem": "stratagems"}
CATEGORY_OF = {"Support Weapon": {"support"}, "Backpack": {"backpack"}, "Eagle": {"eagle"}, "Orbital": {"orbital"},
               "Sentry": {"sentry"}, "Emplacement": {"emplacement", "mine", "relay"}, "Vehicle": {"vehicle"}}


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").replace("’", "'").replace("!", "").strip()).casefold()


def source_of(row: dict) -> str:
    return norm(re.sub(r"\s*Page\s*\d+.*$", "", row.get("source") or ""))


def traits(row: dict) -> set:
    return {norm(t) for t in (row.get("traits") or "").split("{{*}}") if t.strip()}


def wiki_section(row: dict):
    if row["template"] == "Infobox Weapon":
        cat = norm(row.get("weapon_category"))
        return ("primaries" if cat.startswith("primary") else "secondaries" if cat.startswith("secondary")
                else "stratagems" if cat.startswith("support") else None)   # newer support-weapon pages
    return SECTION_OF.get(row["template"])


def verify(cat: dict) -> int:
    by_title = {norm(r["title"]): r for r in cat["items"]}
    raw = loader.items()
    problems, checked, ours, unverified = [], 0, set(), []
    for sec in SECTIONS:
        for rec in raw.get(sec, []):
            name = rec["name"]
            row = by_title.get(norm(page_title(rec)))
            ours.add(norm(page_title(rec)))
            if not row:   # not in the infobox catalog (a new page, or a template the catalog doesn't scan): read it directly
                title, text = wikitext(page_title(rec))
                if title and text:
                    tmpl, params = infobox(text)
                    if tmpl:
                        row = dict(params, title=title, template=tmpl)
                        print(f"read directly (not in the infobox catalog): {title} [{tmpl}]")
                    else:   # the page exists but has no infobox we read (a fresh stub, or a new template): note it, don't fail
                        unverified.append(name)
                        print(f"note: {title} has a wiki page but no infobox the checker reads yet, so its fields aren't verified. "
                              f"Page starts: {' '.join(text.split())[:240]!r}")
                        continue
            if not row:
                try:   # say what the wiki calls it, so the fix is one line
                    hits = [h["title"] for h in (api(action="query", list="search", srsearch=page_title(rec), srlimit=3)
                                                .get("query") or {}).get("search", [])]
                except Exception:   # noqa: BLE001
                    hits = []
                if hits and norm(hits[0]) == norm(page_title(rec)):   # the wiki has it, the parse API wouldn't serve it
                    unverified.append(name)
                    print(f"note: {hits[0]} is on the wiki (search) but its page couldn't be read, so its fields aren't verified")
                    continue
                problems.append((name, "page", "no wiki page with this exact name — fix the name or set `wiki:`"
                                 + (f" (wiki search: {', '.join(hits)})" if hits else "")))
                continue
            checked += 1
            bad = lambda field, have, want: problems.append((name, field, f"ours {have!r} ≠ wiki {want!r}"))
            if wiki_section(row) and wiki_section(row) != sec:
                bad("section", sec, wiki_section(row))
            ours_src, wiki_src = norm(rec.get("warbond", "")), source_of(row)
            if (ours_src in BASE_SOURCES) != (wiki_src in BASE_SOURCES) or (
                    ours_src not in BASE_SOURCES and ours_src != wiki_src):
                bad("warbond", rec.get("warbond", "(base)"), row.get("source") or "(base)")
            if sec == "armor":
                if norm(rec.get("weight")) != norm(row.get("type")):
                    bad("weight", rec.get("weight"), row.get("type"))
                if norm(rec.get("passive")) != norm(row.get("passive")):
                    bad("passive", rec.get("passive"), row.get("passive"))
            if sec == "stratagems":
                st = row.get("stratagem_type", "")
                want = CATEGORY_OF.get(st)
                if want and rec.get("category") not in want:
                    bad("category", rec.get("category"), st)
                tr = traits(row)
                wiki_bp = "backpack" in tr or st == "Backpack"
                if bool(rec.get("backpack")) != wiki_bp:
                    bad("backpack", bool(rec.get("backpack")), wiki_bp)
                if bool(rec.get("expendable")) != ("expendable" in tr):
                    bad("expendable", bool(rec.get("expendable")), "expendable" in tr)
    missing = [r for r in cat["items"] if norm(r["title"]) not in ours and wiki_section(r)
               and r.get("stratagem_type") not in ("Objective", "Ship", "Other")]
    lines = [f"## Wiki verification: {checked} items checked, {len(problems)} mismatch(es)"
             + (f", {len(unverified)} on the wiki but not readable yet ({', '.join(unverified)})" if unverified else ""), ""]
    if problems:
        lines += ["| Item | Field | Problem |", "|---|---|---|"] + [f"| {n} | {f} | {m} |" for n, f, m in problems]
    lines += ["", f"Wiki items not in our data yet: {len(missing)}"]
    lines += [f"- {r['title']} ({wiki_section(r)}, {r.get('source') or 'base'})" for r in missing[:400]]
    report = "\n".join(lines)
    print(report)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
            f.write(report + "\n")
    return 1 if problems else 0


def passives() -> dict:
    """What each armour passive does, from its wiki page (or its section of a list page)."""
    cat = json.loads((ROOT / "sync" / "wiki_catalog.json").read_text())
    names = sorted({r["passive"] for r in cat["items"] if r.get("passive")})
    out = {}
    for name in names:
        title, text = wikitext(name)
        if not text:
            title, text = wikitext(name + " (Armor Passive)")
        if not text:
            out[name] = {"page": None, "text": ""}
            continue
        sec = re.search(r"^=+\s*" + re.escape(name) + r"\s*=+\s*$(.*?)(?=^=+[^=]|\Z)", text, re.M | re.S)
        body = sec.group(1) if sec else text
        _, params = infobox(body)
        desc = params.get("description") or params.get("effect") or ""
        lead = re.sub(r"\{\{[^{}]*\}\}", "", body)
        lead = re.sub(r"\{\{[^{}]*\}\}", "", lead)
        lead = clean(re.sub(r"^\s*[|!{].*$", "", lead, flags=re.M))
        out[name] = {"page": title, "text": (desc + " " + lead).strip()[:900]}
        time.sleep(0.3)
    return out


# ---------------------------------------------------------------- armory (in-game menu layout + icons)
SUB = {"Support Weapon": "Support Weapons", "Backpack": "Backpacks", "Vehicle": "Vehicles", "Eagle": "Eagle",
       "Orbital": "Orbital", "Sentry": "Sentries", "Emplacement": "Emplacements"}
ICONS = ROOT / "app" / "static" / "icons"


def slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


IMAGES = ROOT / "app" / "static" / "img"


def _trim_webp(data: bytes, box: int) -> bytes | None:
    """Crop a render's transparent margins, fit it in box x box, re-encode as WebP.
    Weapons sit small in the wiki's square thumbnails; trimmed they fill a tile."""
    try:
        from PIL import Image
    except ImportError:
        return None
    import io
    im = Image.open(io.BytesIO(data)).convert("RGBA")
    bb = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if bb:
        im = im.crop(bb)
    im.thumbnail((box, box), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, "WEBP", quality=80, method=6)
    return buf.getvalue()


def _fetch_files(want: dict, dest_dir: pathlib.Path, url_prefix: str, width: int, trim: bool = False) -> dict:
    """want: {item name: wiki file name}. Resolves each file (a width-px thumbnail for
    raster files; SVGs come back as originals), downloads it, returns {item: url path}.
    trim: crop transparent margins and store as WebP (needs Pillow; PNG otherwise)."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    files = sorted(set(want.values()))
    urls = {}
    for i in range(0, len(files), 40):
        d = api(action="query", prop="imageinfo", iiprop="url", iiurlwidth=width,
                titles="|".join("File:" + f for f in files[i:i + 40]))
        norm_map = {n["to"]: n["from"] for n in d.get("query", {}).get("normalized", [])}
        for pg in d.get("query", {}).get("pages", {}).values():
            ii = (pg.get("imageinfo") or [{}])[0]
            src = norm_map.get(pg["title"], pg["title"]).split(":", 1)[-1]
            if ii.get("thumburl") or ii.get("url"):
                urls[src] = ii.get("thumburl") or ii.get("url")
        time.sleep(0.5)
    out = {}
    for name, f in want.items():
        u = urls.get(f) or urls.get(f.replace("_", " "))
        if not u:
            continue
        path = u.split("?")[0].lower()
        ext = ".svg" if path.endswith(".svg") else ".webp" if path.endswith(".webp") else ".jpg" if path.endswith((".jpg", ".jpeg")) else ".png"
        dest = dest_dir / (slug(name) + ext)
        try:
            req = urllib.request.Request(u, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
            ok = (data[:4] == b"\x89PNG" or data[:3] == b"\xff\xd8\xff" or data[8:12] == b"WEBP"
                  or (ext == ".svg" and b"<svg" in data[:2000] and b"<script" not in data.lower()))
            if ok and trim and ext != ".svg":
                small = _trim_webp(data, width)
                if small:
                    data, dest = small, dest.with_suffix(".webp")
            if ok:
                dest.write_bytes(data)
                out[name] = url_prefix + dest.name
        except Exception as e:  # noqa: BLE001 — a missing picture just falls back to text
            print(f"file failed for {name}: {e}")
        time.sleep(0.15)
    return out


def _num(v) -> float | None:
    """'640 rpm' -> 640, '1,050' -> 1050, '3.5s' -> 3.5, '' -> None."""
    m = re.search(r"\d[\d,]*(?:\.\d+)?", str(v or ""))
    return float(m.group(0).replace(",", "")) if m else None


STAT_KEYS = {"damage": "damage", "capacity": "capacity", "recoil": "recoil", "reload_time": "reload",
             "fire_rate": "rpm", "dps": "dps", "spare_mags": "mags"}


def weapon_stats(row: dict) -> dict:
    """Numbers off the wiki infobox that say how a weapon handles (recoil, rate, magazine...)."""
    out = {k: _num(row.get(src)) for src, k in STAT_KEYS.items()}
    out = {k: (int(v) if v is not None and v == int(v) else v) for k, v in out.items() if v is not None}
    modes = [m.strip() for m in re.split(r"\{\{\*\}\}|,", row.get("firing_modes") or "") if m.strip()]
    if modes:
        out["modes"] = modes
    return out


def armory() -> dict:
    """For each of our items: its group in the in-game loadout menu, the stratagem permit
    colour + icon, and a picture (weapon/armour render, booster icon) from the wiki."""
    cat = json.loads((ROOT / "sync" / "wiki_catalog.json").read_text())
    by_title = {norm(r["title"]): r for r in cat["items"]}
    raw = loader.items()
    out, want_icons, want_imgs = {}, {}, {}
    for sec in SECTIONS:
        for rec in raw.get(sec, []):
            row = by_title.get(norm(page_title(rec))) or {}
            e = {}
            if sec in ("primaries", "secondaries", "grenades"):
                e["group"] = row.get("weapon_type") or "Other"
            elif sec == "armor":
                e["group"] = rec.get("weight", "Other")
            elif sec == "stratagems":
                e["permit"] = row.get("permit_type") or "Supply"
                e["group"] = SUB.get(row.get("stratagem_type", ""), "Other")
                # support-weapon pages call it stratagem_image; other stratagem pages call it image
                img = (row.get("stratagem_image") or (row.get("image") if row.get("template") == "Infobox Stratagem" else "") or "").strip()
                if img:
                    want_icons[rec["name"]] = img
            # the picture: weapon / throwable / armour renders, booster icons, support-weapon renders
            pic = row.get("weapon_image") if row.get("template") == "Infobox Support Weapon" else (
                row.get("image") if sec != "stratagems" else None)
            if pic:
                want_imgs[rec["name"]] = pic.replace("{{PAGENAME}}", row.get("title", rec["name"])).strip()
            st = weapon_stats(row)
            if st:
                e["stats"] = st
            out[rec["name"]] = e
    for name, path in _fetch_files(want_icons, ICONS, "/icons/", 64).items():
        out[name]["icon"] = path
    for name, path in _fetch_files(want_imgs, IMAGES, "/img/", 300, trim=True).items():
        out[name]["img"] = path
    keep = {v["img"].rsplit("/", 1)[-1] for v in out.values() if v.get("img")}
    for f in IMAGES.glob("*"):  # pictures of items we no longer have, or older formats (files only: enemies/ lives here too)
        if f.is_file() and f.name not in keep:
            f.unlink()
    n_icons = sum(1 for v in out.values() if v.get("icon"))
    n_imgs = sum(1 for v in out.values() if v.get("img"))
    size = sum(f.stat().st_size for f in IMAGES.glob("*") if f.is_file()) // 1024
    print(f"armory: {len(out)} items, {n_icons}/{len(want_icons)} stratagem icons, {n_imgs}/{len(want_imgs)} pictures ({size} KB)")
    return out


def discover(n: int) -> int:
    raw = loader.items()
    picks = []
    for s in SECTIONS:
        picks += [(s, r) for r in raw.get(s, [])[:2]]
    picks.append(("armor", next((r for r in raw["armor"] if "Legionnaire" in r["name"]), raw["armor"][0])))
    for s, rec in picks[:max(n, 1)]:
        title, text = wikitext(page_title(rec))
        print(f"\n=== {s}: {rec['name']} -> {title}")
        if not text:
            print("   (no page)")
            continue
        name, params = infobox(text)
        print(f"   template: {name}")
        print("   " + json.dumps(params, ensure_ascii=False)[:1500])
        if not params:
            print("   head: " + text[:600].replace("\n", " | "))
    return 0


EFFECT_PAGES = ("Effects and Modifiers", "Effects", "Operation Modifiers", "Environmental Hazards", "Planetary Hazards",
                # planet / campaign effects shown on the galactic map (enemy subfactions, Gloom, DSS ...)
                "Noxious Strain", "Hive World", "Gloom", "Gloom Research Expedition", "Democracy Space Station",
                "Weapons Experimentation", "Arsenal Augmentation", "Eagle Storm", "Orbital Blockade",
                "Heavy Ordnance Distribution", "Biomes", "Subfactions", "Enemy Subfactions")
EFFECT_CATEGORIES = ("Operation Modifiers", "Operation modifiers", "Effects", "Planetary Effects", "Environmental Hazards",
                     "Planetary Hazards", "Hazards", "Subfactions", "Terminid Subfactions", "Automaton Subfactions",
                     "Illuminate Subfactions", "Enemy Divisions", "Strains", "Biomes", "DSS Actions")


def effects() -> dict:
    """Operation modifiers, planetary effects and environmental hazards, as the wiki
    describes them: the overview pages plus every page in the matching categories
    (each page's wikitext, trimmed). WARMIND's hazards.yaml / modifier list are checked
    against this so a modifier like Roving Shriekers can't be missing."""
    pages, members = {}, {}
    for t in EFFECT_PAGES:
        title, text = wikitext(t)
        if text:
            pages[title] = text[:20000]
        time.sleep(0.3)
    eff = pages.get("Effects", "")
    if "== Combatant Forces ==" in eff:   # every subfaction / division the map can show, linked from Effects
        sec = eff.split("== Combatant Forces ==", 1)[1].split("\n== ", 1)[0]
        for link in re.findall(r"\[\[([^|\]#]+)", sec):
            if link not in pages and not link.startswith(("File:", "Category:")):
                title, text = wikitext(link)
                if text:
                    pages[title] = text[:8000]
                time.sleep(0.2)
    for cat in EFFECT_CATEGORIES:
        d = api(action="query", list="categorymembers", cmtitle="Category:" + cat, cmlimit=200, cmnamespace=0)
        names = [m["title"] for m in d.get("query", {}).get("categorymembers", [])]
        if names:
            members[cat] = names
        time.sleep(0.3)
    for cat, names in members.items():
        for n in names:
            if n in pages:
                continue
            title, text = wikitext(n)
            if text:
                pages[title] = text[:6000]
            time.sleep(0.2)
    return {"fetched": time.strftime("%Y-%m-%d"), "categories": members, "pages": pages}


MISSION_CATEGORIES = ("Missions", "Terminid Missions", "Automaton Missions", "Illuminate Missions",
                      "Mission Types", "Operations", "Commando Missions", "Blitz Missions", "Defense Missions",
                      "Removed Missions", "Story Missions")


def missions_wiki() -> dict:
    """Every mission page the wiki lists (by category), each page's wikitext trimmed, so
    missions.yaml can be checked for missing missions and wrong factions/difficulties."""
    members, pages = {}, {}
    for cat in MISSION_CATEGORIES:
        d = api(action="query", list="categorymembers", cmtitle="Category:" + cat, cmlimit=500, cmnamespace=0)
        names = [m["title"] for m in d.get("query", {}).get("categorymembers", [])]
        if names:
            members[cat] = names
        time.sleep(0.3)
    title, text = wikitext("Missions")
    if text:
        pages[title] = text[:40000]
    for names in members.values():
        for n in names:
            if n not in pages:
                t2, tx = wikitext(n)
                if tx:
                    pages[t2] = tx[:3000]
                time.sleep(0.15)
    return {"fetched": time.strftime("%Y-%m-%d"), "categories": members, "pages": pages}


STRUCTURE_PAGES = ("Bug Hole", "Terminid Nest", "Bug Nest", "Spore Spewer", "Shrieker Nest", "Stalker Lair",
                   "Fabricator", "Automaton Fabricator", "Automaton Outpost", "Detector Tower", "Gunship Facility",
                   "Stratagem Jammer", "Warp Ship", "Illuminate Warp Ship", "Warp Gateway", "Gazer Spire",
                   "Illuminate Encampment", "Harvester", "Monolith", "Void Blossom", "Explosive",
                   "Terminids", "Automatons", "Illuminate")
STRUCTURE_CATEGORIES = ("Terminid Structures", "Automaton Structures", "Illuminate Structures", "Structures",
                        "Throwables", "Grenades")


def structures_wiki() -> dict:
    """Enemy structures (bug holes, fabricators, warp ships ...) and throwables: the pages'
    wikitext, so what destroys what can be checked against the wiki, not memory."""
    members, pages = {}, {}
    for cat in STRUCTURE_CATEGORIES:
        d = api(action="query", list="categorymembers", cmtitle="Category:" + cat, cmlimit=200, cmnamespace=0)
        names = [m["title"] for m in d.get("query", {}).get("categorymembers", [])]
        if names:
            members[cat] = names
        time.sleep(0.3)
    for t in list(STRUCTURE_PAGES) + [n for v in members.values() for n in v]:
        if t in pages:
            continue
        title, text = wikitext(t)
        if text and title not in pages:
            pages[title] = text[:24000]
        time.sleep(0.15)
    return {"fetched": time.strftime("%Y-%m-%d"), "categories": members, "pages": pages}


def _templates(text: str, name: str) -> list[dict]:
    """Every {{name ...}} template in text (nested templates kept whole), as {param: value}."""
    out, i = [], 0
    pat = re.compile(r"\{\{\s*" + re.escape(name) + r"\s*\|", re.I)
    while True:
        m = pat.search(text, i)
        if not m:
            return out
        depth, j = 0, m.start()
        while j < len(text):
            if text.startswith("{{", j):
                depth += 1; j += 2; continue
            if text.startswith("}}", j):
                depth -= 1; j += 2
                if depth == 0:
                    break
                continue
            j += 1
        body, params, cur, d = text[m.end():j - 2], {}, "", 0
        parts = []
        for ch in body:   # top-level pipes only
            if ch in "{[":
                d += 1
            elif ch in "}]":
                d -= 1
            if ch == "|" and d == 0:
                parts.append(cur); cur = ""
            else:
                cur += ch
        parts.append(cur)
        for p in parts:
            if "=" in p:
                k, v = p.split("=", 1)
                params[k.strip().lower()] = v.strip()
        out.append(params)
        i = j


def plain(text: str, limit: int = 0) -> str:
    """Wikitext to plain text: links to their labels, a few templates to words, the rest dropped."""
    t = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref[^>]*>.*?</ref>", "", text or "", flags=re.S)
    t = re.sub(r"\{\{Difficulty\|(\d+)[^}]*\}\}", r"D\1", t)
    t = re.sub(r"\{\{Damage\|[^|}]*\|([^|}]*)(\|[^}]*)?\}\}", r"\1", t)
    t = re.sub(r"\{\{(?:PAGENAME)\}\}", "", t)
    t = re.sub(r"\{\{(?:[Ii]con|[Ss]tratagem|[Ll]ink|[Ww]eapon|[Ee]nemy|[Ii]tem)[^|}]*\|([^|}]+)[^}]*\}\}", r"\1", t)
    for _ in range(4):
        t = re.sub(r"\{\{[^{}]*\}\}", "", t)
    t = re.sub(r"\[\[(?:File|Image|Category):[^\]]*\]\]", "", t)
    t = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", t)
    t = re.sub(r"\[https?://\S+ ([^\]]+)\]", r"\1", t)
    t = re.sub(r"'''?|<[^>]+>", "", t)
    t = re.sub(r"^\s*[*#:;]+\s*", "• ", t, flags=re.M)
    t = re.sub(r"\{\|.*?\|\}", "", t, flags=re.S)   # tables
    t = re.sub(r"[ \t]+", " ", t)
    t = re.sub(r"\n{3,}", "\n\n", t).strip()
    if limit and len(t) > limit:
        t = t[:limit].rsplit(" ", 1)[0] + "…"
    return t


def _section(text: str, title: str) -> str:
    m = re.search(r"\n==\s*" + re.escape(title) + r"\s*==\s*\n(.*?)(?=\n==[^=]|\Z)", text, re.S)
    return m.group(1) if m else ""


ENEMY_FACTIONS = {"terminids": "terminids", "terminid": "terminids", "automatons": "automatons", "automaton": "automatons",
                  "illuminate": "illuminate"}
# a specialized unit's infobox names its subfaction as the faction
SUBFACTION_FRONT = {"caustic strain": "terminids", "predator strain": "terminids", "spore burst strain": "terminids",
                    "rupture strain": "terminids", "noxious strain": "terminids", "hive lords": "terminids", "dragonroaches": "terminids",
                    "jet brigade": "automatons", "incineration corps": "automatons", "cyborg legion": "automatons",
                    "botnet squadron": "automatons", "appropriators": "illuminate", "vote snatchers": "illuminate",
                    "the great host": "illuminate", "invasion fleet": "illuminate", "mindless masses": "illuminate"}
ENEMY_IMG = IMAGES / "enemies"


def _int(v):
    n = _num(v)
    return int(n) if n is not None and n == int(n) else n


def enemies(pictures: bool = True) -> dict:
    """Every enemy the wiki has an Infobox Enemy for: faction, health, armour, size, minimum
    difficulty, description, the tactical notes, and the Anatomy table (each body part: health,
    armour value, durability, share of damage passed to the main body, fatal or not, a picture of
    the part), plus which subfaction (Jet Brigade, Predator Strain ...) fields it. Pictures go to
    app/static/img/enemies (needs Pillow for WebP)."""
    d = api(action="query", list="embeddedin", eititle="Template:Infobox Enemy", eilimit=500, einamespace=0)
    titles = [x["title"] for x in d.get("query", {}).get("embeddedin", [])]
    raw, out, icons, parts_img = {}, {}, {}, {}
    for t in titles:
        title, text = wikitext(t)
        time.sleep(0.15)
        if not text:
            continue
        text = text.replace("{{PAGENAME}}", title)
        ib = (_templates(text, "Infobox Enemy") or [{}])[0]
        fv = plain(ib.get("faction", "")).strip()
        fac = ENEMY_FACTIONS.get(fv.lower()) or SUBFACTION_FRONT.get(fv.lower())
        if not fac:   # Helldivers, SEAF, civilians: not enemies
            continue
        own_sub = fv if fv.lower() in SUBFACTION_FRONT else None
        raw[title] = text
        parts = []
        for r in _templates(text, "Anatomy Row"):
            name = plain(r.get("part_name", "")).strip()
            if not name:
                continue
            name = re.sub(r"(?<=[a-z])(?=[A-Z])", " ", name)   # "TorsoArmor (2)" -> "Torso armor (2)"
            name = name[:1].upper() + name[1:].lower()
            part = {"part": name, "health": _int(r.get("health")), "armor": _int(r.get("av")),
                    "durable": _int(r.get("durability")), "to_main": _int(r.get("percent_to_main")),
                    "fatal": plain(r.get("fatal", "")).strip().lower().startswith("y"),
                    "explosive_resist": _int(r.get("exdr")), "bleed": plain(r.get("bleed", "")) or None}
            img = (r.get("front_image") or r.get("side_image") or "").strip()
            if img:
                key = title + " · " + name
                parts_img[key] = img
                part["_img"] = key
            parts.append({k: v for k, v in part.items() if v not in (None, "", "-")})
        tac = plain(_section(text, "Tactical Information"), 1400)
        out[title] = {"name": title, "faction": fac, "health": _int(ib.get("health")), "size": _int(ib.get("size")),
                      "min_difficulty": _int(plain(ib.get("min_difficulty", ""))), "fire_mult": _num(ib.get("fire_mult")),
                      "stagger": _int(ib.get("stagger_req")), "rank": _int(ib.get("rank")),
                      "description": plain(ib.get("description", ""), 400),
                      "damage": plain(ib.get("damage", "").replace("<hr>", " · "), 240) or None,
                      "tactics": tac or None, "parts": parts,
                      "wiki": "https://helldivers.wiki.gg/wiki/" + urllib.parse.quote(title.replace(" ", "_"))}
        if own_sub:
            out[title]["subfactions"] = [own_sub]
        if ib.get("image"):
            icons[title] = ib["image"].strip()
    # subfactions: their pages link the units they field
    subs = {}
    d = api(action="query", list="categorymembers", cmtitle="Category:Subfactions", cmlimit=200, cmnamespace=0)
    for m in d.get("query", {}).get("categorymembers", []):
        title, text = wikitext(m["title"])
        time.sleep(0.15)
        if not text:
            continue
        text = text.replace("{{PAGENAME}}", title)
        ib = (_templates(text, "Infobox Subfaction") or _templates(text, "Infobox Faction") or [{}])[0]
        links = {plain("[[" + x + "]]") for x in re.findall(r"\[\[([^\]|#]+)", text)}
        units = sorted(n for n in out if n in links and n != title)
        intro = plain(re.split(r"\n==", re.sub(r"^\{\{.*?\n\}\}", "", text, flags=re.S), maxsplit=1)[0], 600)
        fac = ENEMY_FACTIONS.get(plain(ib.get("faction", "")).strip().lower()) or \
            (next((out[u]["faction"] for u in units), None))
        subs[title] = {"name": title, "faction": fac, "units": units, "about": intro or None,
                       "wiki": "https://helldivers.wiki.gg/wiki/" + urllib.parse.quote(title.replace(" ", "_"))}
        if ib.get("image"):
            icons["sub:" + title] = ib["image"].strip()
    for s in subs.values():
        s["faction"] = s.get("faction") or SUBFACTION_FRONT.get(s["name"].lower())
        # signature units name the subfaction as their faction; the rest are this front's regulars it also fields
        s["signature"] = sorted(n for n, e in out.items() if s["name"] in (e.get("subfactions") or []))
        s["units"] = sorted(set(s["signature"]) | {u for u in s["units"] if out[u]["faction"] == s["faction"]})
        for u in s["units"]:
            if s["name"] not in out[u].setdefault("subfactions", []):
                out[u]["subfactions"].append(s["name"])
    if pictures:
        got = _fetch_files(icons, ENEMY_IMG, "/img/enemies/", 320, trim=True)
        for k, url in got.items():
            if k.startswith("sub:"):
                subs[k[4:]]["img"] = url
            elif k in out:
                out[k]["img"] = url
        got = _fetch_files(parts_img, ENEMY_IMG / "parts", "/img/enemies/parts/", 220, trim=True)
        for e in out.values():
            for p in e["parts"]:
                k = p.pop("_img", None)
                if k and k in got:
                    p["img"] = got[k]
        used = {e.get("img") for e in out.values()} | {s.get("img") for s in subs.values()} | \
            {p.get("img") for e in out.values() for p in e["parts"]}
        for f in list(ENEMY_IMG.rglob("*.*")):   # pictures of parts / enemies that are gone (or renamed)
            if "/img/enemies/" + str(f.relative_to(ENEMY_IMG)) not in used:
                f.unlink()
    else:
        for e in out.values():
            for p in e["parts"]:
                p.pop("_img", None)
    return {"fetched": time.strftime("%Y-%m-%d"), "enemies": dict(sorted(out.items())), "subfactions": dict(sorted(subs.items()))}


if __name__ == "__main__":
    if "--enemies" in sys.argv:
        out = ROOT / "app" / "warmind" / "data" / "enemies.json"
        data = enemies(pictures="--no-pictures" not in sys.argv)
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        by = {}
        for e in data["enemies"].values():
            by[e["faction"]] = by.get(e["faction"], 0) + 1
        print(f"enemies: {by}; {sum(len(e['parts']) for e in data['enemies'].values())} body parts; "
              f"{sum(1 for e in data['enemies'].values() if e.get('img'))} pictures; subfactions: "
              f"{ {k: len(v['units']) for k, v in data['subfactions'].items()} }")
        sys.exit(0)
    if "--structures" in sys.argv:
        out = ROOT / "sync" / "structures_wiki.json"
        data = structures_wiki()
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        print(f"wrote {len(data['pages'])} structure/throwable pages; categories: { {k: len(v) for k, v in data['categories'].items()} }")
        sys.exit(0)
    if "--missions" in sys.argv:
        out = ROOT / "sync" / "missions_wiki.json"
        data = missions_wiki()
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        ours = {norm(m["display_name"]) for m in loader.missions().values()}
        seen = sorted({n for v in data["categories"].values() for n in v})
        missing = [n for n in seen if norm(n) not in ours]
        print(f"wiki mission pages: {len(seen)}; categories: { {k: len(v) for k, v in data['categories'].items()} }")
        print("not in missions.yaml:", missing)
        sys.exit(0)
    if "--effects" in sys.argv:
        out = ROOT / "sync" / "effects_wiki.json"
        data = effects()
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        print(f"wrote {len(data['pages'])} effect pages; categories: { {k: len(v) for k, v in data['categories'].items()} }")
        # anything the wiki lists that WARMIND doesn't model gets a visible warning
        import yaml
        ours = {norm(m["display_name"]) for m in yaml.safe_load((ROOT / "app/warmind/data/operation_modifiers.yaml").read_text())}
        live = [n for n in data["categories"].get("Operation Modifiers", [])
                if "Removed Operation Modifiers" not in data["pages"].get(n, "")]
        for n in live:
            if norm(n.replace(" and ", " & ")) not in ours and norm(n) not in ours:
                print(f"::warning::operation modifier on the wiki but not in operation_modifiers.yaml: {n}")
        haz = {norm(h["display_name"]).rstrip("s") for h in loader.hazards().values()}
        conditions = re.sub(r"<!--.*?-->", "", data["pages"].get("Environmental Conditions", ""), flags=re.S)
        for n in re.findall(r"^\|\s*(?:\[\[(?:[^|\]]*\|)?)?([A-Z][A-Za-z ]+?)(?:\]\])?\s*$", conditions, re.M):
            if norm(n).rstrip("s") not in haz and norm(n).replace("tornados", "tornadoes").rstrip("s") not in haz:
                print(f"::warning::environmental condition on the wiki but not in hazards.yaml: {n}")
        sys.exit(0)
    if "--discover" in sys.argv:
        i = sys.argv.index("--discover")
        sys.exit(discover(int(sys.argv[i + 1]) if len(sys.argv) > i + 1 else 8))
    if "--armory" in sys.argv:
        out = ROOT / "app" / "warmind" / "data" / "armory.json"
        out.write_text(json.dumps(armory(), indent=1, ensure_ascii=False, sort_keys=True) + "\n")
        sys.exit(0)
    if "--passives" in sys.argv:
        out = ROOT / "sync" / "passives_wiki.json"
        data = passives()
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        print(f"wrote {len(data)} passives; {sum(1 for v in data.values() if v['text'])} with text")
        sys.exit(0)
    if "--catalog" in sys.argv:
        out = ROOT / "sync" / "wiki_catalog.json"
        data = catalog()
        out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n")
        print(f"wrote {len(data['items'])} wiki items to {out}")
        sys.exit(0)
    path = ROOT / "sync" / "wiki_catalog.json"
    if "--offline" not in sys.argv:
        path.write_text(json.dumps(catalog(), indent=1, ensure_ascii=False) + "\n")
    sys.exit(verify(json.loads(path.read_text())))
