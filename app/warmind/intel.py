"""Enemy intel: the wiki's enemies (data/enemies.json, synced by sync/verify_wiki.py --enemies) made useful.

Each enemy's body parts are marked weak (softer than the body and it counts: fatal, or passes most of its
damage on) or armoured, with the armour penetration a weapon needs for full damage. Armour values follow the
game: AP above a part's armour does full damage, equal does 65%, below bounces off.
"""

from __future__ import annotations

import functools

from . import loader

ARMOR_BANDS = {0: "Unarmored", 1: "Light", 2: "Medium", 3: "Heavy", 4: "Heavy", 5: "Tank", 6: "Tank", 7: "Tank"}
FRONTS = ("terminids", "automatons", "illuminate")


def armor_label(av):
    if av is None:
        return None
    return ARMOR_BANDS.get(av, "Invulnerable" if av >= 10 else "Tank")


def enemy(e: dict) -> dict:
    parts = [dict(p) for p in e.get("parts") or []]
    main = next((p for p in parts if p["part"].lower() == "main"), None)
    main_av = (main or {}).get("armor")
    for p in parts:
        av = p.get("armor")
        p["armor_label"] = armor_label(av)
        p["ap_full"] = av + 1 if av is not None and av < 10 else None
        lower = av is not None and main_av is not None and av < main_av
        p["weak"] = bool(p["part"].lower() != "main" and av is not None and
                         (lower or (p.get("fatal") and (p.get("to_main") or 0) >= 100 and av <= (main_av or 0)))
                         and (p.get("fatal") or (p.get("to_main") or 0) >= 50))
        p["armored"] = bool(av is not None and main_av is not None and av > main_av)
    parts.sort(key=lambda p: (p["part"].lower() == "main", not p["weak"], not p.get("fatal"), p.get("armor") or 0))
    return dict(e, parts=parts, armor=main_av, armor_label=armor_label(main_av),
                weak_points=[p["part"] for p in parts if p["weak"]][:4])


@functools.lru_cache(maxsize=1)
def fronts() -> dict:
    """{front: [enemy, ...]}, biggest threats first (the wiki's rank, then health)."""
    out = {f: [] for f in FRONTS}
    data = loader.enemies()
    sig = {n for s in data.get("subfactions", {}).values() for n in s.get("signature") or []}
    named = set()   # units a force is named after (Hive Lords -> Hive Lord): only there when that force is
    for m in loader.operation_modifiers().values():
        if m.get("group") == "forces" and m.get("display_name") not in data.get("subfactions", {}):
            dn = m.get("display_name", "")
            named |= {dn, dn[:-1], dn[:-2]}
    for e in data.get("enemies", {}).values():
        if e.get("faction") in out:
            x = enemy(e)
            # special: a subfaction's own unit, a force's namesake, or an invulnerable event boss (Fleet Carrier)
            x["special"] = x["name"] in sig or x["name"] in named or (x.get("armor") or 0) >= 10
            out[e["faction"]].append(x)
    for v in out.values():
        v.sort(key=lambda e: (-(e.get("rank") or 0), -(e.get("health") or 0)))
    return out


def brief(faction: str, difficulty: int, forces: list[str], n: int = 8) -> list[dict]:
    """For the planner: the enemies this mission brings (the forces' signature units, then the front's heaviest
    at this difficulty) with their armour and weak points, compact."""
    front = fronts().get(faction) or []
    subs = loader.enemies().get("subfactions", {})
    by = {e["name"]: e for e in front}
    picked, seen = [], set()
    for f in forces or []:
        s = subs.get(f)
        names = (s or {}).get("signature") or [f, f[:-1], f[:-2]]
        for nm in names:
            if nm in by and nm not in seen:
                seen.add(nm); picked.append(by[nm])
    for e in front:
        if len(picked) >= n:
            break
        if e["name"] not in seen and not e["special"] and (e.get("min_difficulty") or 1) <= (difficulty or 7) and (e.get("rank") or 0) >= 6:
            seen.add(e["name"]); picked.append(e)
    out = []
    for e in picked[:n]:
        weak = [p for p in e["parts"] if p["weak"]][:3]
        out.append({"enemy": e["name"], "health": e.get("health"), "armor": e.get("armor"),
                    "weak_points": [f"{p['part']} (armour {p.get('armor')})" for p in weak] or None})
    return out
