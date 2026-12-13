"""Live Galactic War feed: active planets and Major Orders.

Reads the community Helldivers 2 API (api.helldivers2.dev, the one the companion
apps use). No Claude calls, no cost. Responses are cached for CACHE_S, so the API
sees at most one request per endpoint every few minutes however many squads are
looking. If the API is down, the last good snapshot is served (marked stale) for
up to STALE_S, then the feature quietly hides itself.
"""

from __future__ import annotations

import json
import os
import re
import threading
import time
import urllib.request

from warmind import loader

BASE = "https://api.helldivers2.dev/api/v1/"
HEADERS = {"X-Super-Client": "warmind (github.com/haidetj/warmind)",
           "X-Super-Contact": "github.com/haidetj/warmind/issues",
           "Accept": "application/json", "User-Agent": "warmind"}
CACHE_S = 300
STALE_S = 6 * 3600
TIMEOUT_S = 6

RACE_IDS = {2: "terminids", 3: "automatons", 4: "illuminate"}   # valueType 1 in Major Order tasks
TASK_KINDS = {3: "kill", 11: "liberate", 13: "hold"}             # task types we can name with confidence
FACTIONS = {"terminids": "terminids", "automaton": "automatons", "automatons": "automatons",
            "illuminate": "illuminate"}

_lock = threading.Lock()
_cache: dict = {"at": 0.0, "ok_at": 0.0, "data": None, "error": None}


def _get(path: str):
    req = urllib.request.Request(BASE + path, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=TIMEOUT_S) as r:
        return json.loads(r.read().decode("utf-8"))


def _norm(s: str) -> str:
    return re.sub(r"[^a-z]", "", (s or "").lower())


def _hazard_index() -> dict:
    """Wiki/API hazard name -> our hazard id ("Ion Storms" -> ion_storms)."""
    idx = {}
    for hid, h in loader.hazards().items():
        for name in (h.get("display_name", ""), hid):
            n = _norm(name)
            idx[n] = hid
            idx[n.rstrip("s")] = hid
    return idx


def _title(name: str) -> str:
    """OMICRON -> Omicron, CHOEPESSA IV -> Choepessa IV."""
    return " ".join(w.upper() if re.fullmatch(r"[IVX]+", w.upper()) or re.search(r"\d", w) else w.capitalize()
                    for w in (name or "").split())


def _faction(name) -> str | None:
    return FACTIONS.get(_norm(name or ""))


BIOME_EFFECTS = {"hive world": ["gloom_source"]}   # biome -> planet effects in operation_modifiers.yaml
OFFICIAL = "https://api.live.prod.thehelldiversgame.com/api/"   # the game's own feed: per-planet galactic effects
OFFICIAL_HEADERS = {"Accept-Language": "en-US", "Accept": "application/json", "User-Agent": "warmind (github.com/haidetj/warmind)"}


def _effect_names() -> dict:
    """galacticEffectId -> name ("THE JET BRIGADE (Enemies)"), from the community's list (data/planet_effects.json)."""
    try:
        return {int(k): (v.get("name") or "") for k, v in loader._load_json("planet_effects.json").items()}
    except Exception:   # noqa: BLE001
        return {}


def _effect_index() -> list:
    """[(normalized match, modifier id)]: an operation modifier / force / planet effect is on a planet when the
    galactic map shows an effect whose name contains its display name (or one of its effect_match aliases)."""
    out = []
    for mid, m in loader.operation_modifiers().items():
        if (m.get("group") or "operation") == "operation":
            continue
        for n in [m.get("display_name", "")] + list(m.get("effect_match") or []):
            if _norm(n):
                out.append((_norm(n), mid))
    return sorted(out, key=lambda x: -len(x[0]))


def _official_effects() -> dict:
    """{planet index: [galacticEffectId, ...]} from the game's own war status. {} when it can't be read."""
    try:
        req = urllib.request.Request(OFFICIAL + "WarSeason/current/WarID", headers=OFFICIAL_HEADERS)
        with urllib.request.urlopen(req, timeout=TIMEOUT_S) as r:
            war_id = json.loads(r.read().decode("utf-8"))["id"]
        req = urllib.request.Request(OFFICIAL + f"WarSeason/{war_id}/Status", headers=OFFICIAL_HEADERS)
        with urllib.request.urlopen(req, timeout=TIMEOUT_S) as r:
            st = json.loads(r.read().decode("utf-8"))
    except Exception:   # noqa: BLE001  the effects are a bonus: never lose the war feed over them
        return {}
    out: dict = {}
    for e in st.get("planetActiveEffects") or []:
        out.setdefault(e.get("index"), []).append(e.get("galacticEffectId"))
    return out


def planet_effects(effect_ids: list) -> tuple[list, list]:
    """(modifier ids WARMIND models, notable effect names) for a planet's galactic effects."""
    names, idx = _effect_names(), _effect_index()
    mods, shown = [], []
    for eid in effect_ids or []:
        n = names.get(eid) or ""
        key = _norm(n)
        if not key:
            continue
        hit = next((mid for k, mid in idx if k in key), None)
        if hit and hit not in mods:
            mods.append(hit)
        label = re.sub(r"\s*\(enemies\)\s*$", "", n, flags=re.I).strip()
        if not hit and label and label.upper() not in {s.upper() for s in shown} and not label.upper().startswith("ARSENAL AUGMENTATION"):
            shown.append(label.title() if label.isupper() else label)
    return mods, shown
DSS_ACTIVE = 2                                       # tactical action status: 2 = active (community API)
# station actions that don't change a mission on the ground (campaign-level boosts): never shown
# as part of a mission or handed to the planner
DSS_NOT_MISSION = {"operational support", "exosuit reserves"}


def mission_dss(actions) -> list:
    """Only the station actions that act on a mission (Eagle Storm, Orbital Blockade, ...)."""
    out = []
    for a in actions or []:
        name = a.get("name") if isinstance(a, dict) else a
        if name and str(name).strip().lower() not in DSS_NOT_MISSION:
            out.append(a)
    return out


def _dss(stations) -> dict:
    """planet index -> {"actions": [active tactical action names]} for the Democracy Space Station."""
    out = {}
    for st in stations if isinstance(stations, list) else []:
        idx = (st.get("planet") or {}).get("index")
        if idx is None:
            continue
        acts = mission_dss([a for a in st.get("tacticalActions") or [] if a.get("status") == DSS_ACTIVE and a.get("name")])
        out[idx] = {"actions": [a["name"] for a in acts],
                    "details": [{"name": a["name"][:60], "desc": str(a.get("strategicDescription") or a.get("description") or "")[:300]}
                                for a in acts]}
    return out


def _planets(campaigns: list, mo_planets: set, dss: dict | None = None) -> list:
    hz = _hazard_index()
    out = []
    for c in campaigns or []:
        p = c.get("planet") or {}
        ev = p.get("event") or None
        # A defence campaign is on a planet we own; the enemy is whoever is attacking it.
        enemy = _faction((ev or {}).get("faction")) if ev else None
        enemy = enemy or _faction(p.get("currentOwner")) or _faction(c.get("faction"))
        if not enemy:
            continue
        names = [h.get("name", "") for h in p.get("hazards") or [] if _norm(h.get("name")) not in ("", "none")]
        ids = []
        for n in names:
            k = _norm(n)
            hid = hz.get(k) or hz.get(k.rstrip("s"))
            if hid and hid not in ids:
                ids.append(hid)
        mx, hp = p.get("maxHealth") or 0, p.get("health") or 0
        if ev:
            emx, ehp = ev.get("maxHealth") or 0, ev.get("health") or 0
            pct = round(100 * (1 - ehp / emx)) if emx else None
        else:
            pct = round(100 * (1 - hp / mx)) if mx else None
        regions = p.get("regions") or []
        biome = (p.get("biome") or {}).get("name") or ""
        station = (dss or {}).get(p.get("index"))
        out.append({
            "index": p.get("index"),
            "name": _title(p.get("name") or ""),
            "sector": p.get("sector") or "",
            "biome": biome,
            "effects": BIOME_EFFECTS.get(biome.lower(), []),     # e.g. Hive World -> Gloom Source
            "dss": station,                                    # Democracy Space Station overhead (+ active actions)
            "enemy": enemy,
            "defense": bool(ev),
            "hazards": ids,
            "hazard_names": names,
            "players": (p.get("statistics") or {}).get("playerCount") or 0,
            "progress": pct,
            "city": any((r.get("size") or "") in ("City", "MegaCity") for r in regions),
            "mo": p.get("index") in mo_planets,
        })
    out.sort(key=lambda x: (not x["mo"], -x["players"]))
    return out


def _orders(assignments: list) -> tuple[list, set]:
    orders, planets = [], set()
    for a in assignments or []:
        tasks, prog = a.get("tasks") or [], a.get("progress") or []
        rows = []
        for i, tk in enumerate(tasks):
            vals, types = tk.get("values") or [], tk.get("valueTypes") or []
            got = prog[i] if i < len(prog) else 0
            goal, race, planet = None, None, None
            for v, ty in zip(vals, types):
                if ty == 1:          # valueType 1: enemy race
                    race = RACE_IDS.get(v)
                if ty == 3:          # valueType 3: the task's target count
                    goal = v
                if ty == 12 and v:   # valueType 12: a planet index
                    planets.add(v); planet = v
            row = {"done": bool(got)} if not (goal and goal > 1) else \
                {"got": got, "goal": goal, "pct": min(100, round(100 * got / goal))}
            kind = TASK_KINDS.get(tk.get("type"))
            if kind == "kill" and race:
                row.update(kind="kill", faction=race)
            elif kind in ("liberate", "hold") and planet:
                row.update(kind=kind, planet_index=planet)
            rows.append(row)
        rw = a.get("reward") or {}
        title, brief = (a.get("title") or "").strip(), (a.get("briefing") or a.get("description") or "").strip()
        if _norm(title) in ("", "majororder") and brief:   # the API's titles are often just "MAJOR ORDER"
            first = re.split(r"(?<=[.!?])\s", brief)[0]
            title = first if len(first) <= 90 else first[:87].rsplit(" ", 1)[0] + "…"
            if len(first) <= 90 and brief[len(first):].strip():
                brief = brief[len(first):].strip()   # the first sentence is the title now
        else:
            title = _title(title or "Major Order")
        orders.append({"id": a.get("id"), "title": title,
                       "briefing": brief[:600],
                       "expires": a.get("expiration"), "tasks": rows,
                       "reward": rw.get("amount") if rw.get("type") == 1 else None})
    return orders, planets


def _build(assignments, campaigns, stations=None, effects=None) -> dict:
    orders, mo_planets = _orders(assignments if isinstance(assignments, list) else [])
    planets = _planets(campaigns if isinstance(campaigns, list) else [], mo_planets, _dss(stations))
    for p in planets:   # the game's galactic effects: which enemy forces (Jet Brigade, Predator Strain ...) are here
        mods, shown = planet_effects((effects or {}).get(p["index"]) or [])
        p["forces"] = [m for m in mods if (loader.operation_modifiers().get(m) or {}).get("group") == "forces"]
        p["effects"] = p["effects"] + [m for m in mods if m not in p["effects"] and m not in p["forces"]]
        p["effects"] = p["effects"] + [m for m in p["forces"] if m not in p["effects"]]
        p["effect_names"] = shown[:6]
    names = {p["index"]: p["name"] for p in planets}
    for o in orders:  # name the planet a liberate/hold task points at, when it's an active front
        for tk in o["tasks"]:
            if tk.get("planet_index") in names:
                tk["planet"] = names[tk["planet_index"]]
            elif tk.get("kind") in ("liberate", "hold"):
                tk.pop("kind")
    return {"orders": orders, "planets": planets}


def _refresh() -> dict:
    fx = os.environ.get("WARMIND_WAR_FIXTURE")  # tests: {"assignments": [...], "campaigns": [...]} instead of the network
    if fx:
        raw = json.loads(open(fx).read())
        return _build(raw.get("assignments") or [], raw.get("campaigns") or [], raw.get("space_stations") or [],
                      {int(k): v for k, v in (raw.get("planet_effects") or {}).items()})
    try:
        stations = _get_v2("space-stations")
    except Exception:   # the station feed is a bonus: never lose the war feed over it
        stations = []
    return _build(_get("assignments"), _get("campaigns"), stations, _official_effects())


def _get_v2(path: str):
    req = urllib.request.Request(BASE.replace("/api/v1/", "/api/v2/") + path, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=TIMEOUT_S) as r:
        return json.loads(r.read().decode("utf-8"))


def snapshot() -> dict:
    """The current war, cached. Never raises; {"ok": False} when there's nothing to show."""
    now = time.time()
    with _lock:
        if _cache["data"] is not None and now - _cache["ok_at"] < CACHE_S:
            return {"ok": True, "stale": False, "fetched": _cache["ok_at"], **_cache["data"]}
        if _cache["error"] and now - _cache["at"] < 60:  # last attempt failed: don't hammer the API
            return _fallback(now)
        try:
            _cache["data"] = _refresh()
            _cache["at"] = _cache["ok_at"] = now
            _cache["error"] = None
            return {"ok": True, "stale": False, "fetched": now, **_cache["data"]}
        except Exception as e:  # network, HTTP 429/5xx, schema drift: degrade, don't break the app
            _cache["at"], _cache["error"] = now, f"{type(e).__name__}: {e}"[:200]
            return _fallback(now)


def _fallback(now: float) -> dict:
    if _cache["data"] is not None and now - _cache["ok_at"] < STALE_S:
        return {"ok": True, "stale": True, "fetched": _cache["ok_at"], **_cache["data"]}
    return {"ok": False, "error": _cache["error"], "orders": [], "planets": []}


# ---------------------------------------------------------------- the galactic map
# Every planet (position, sector, owner, supply lines) from the community API, merged with the live snapshot
# (active fronts, Major Order targets, forces), plus where the squad's effort counts most right now.
_gcache: dict = {"at": 0.0, "data": None, "error": None}
OWNER = {"Humans": "h", "Terminids": "t", "Automaton": "a", "Automatons": "a", "Illuminate": "i"}


def _focus(planets: list, snap: dict) -> list:
    """The top active planets to fight on, each with its reasons (explainable, not a black box)."""
    by = {p["i"]: p for p in planets}
    mo = {p["i"] for p in planets if p.get("mo")}
    total = sum(p.get("pl") or 0 for p in planets if p.get("act")) or 1
    now = time.time()
    out = []
    for p in planets:
        if not p.get("act"):
            continue
        score, why = 0.0, []
        if p["i"] in mo:
            score += 40; why.append(["mo"])
        ev = p.get("ev")
        if ev:
            left_h = max(0.0, (ev.get("end", now) - now) / 3600)
            score += 20 + (10 if left_h < 12 else 0); why.append(["defense", round(left_h), ev.get("pct")])
        elif (p.get("lib") or 0) >= 70:
            score += 15; why.append(["close", p["lib"]])
        elif (p.get("lib") or 0) >= 40:
            score += 5; why.append(["progress", p["lib"]])
        near = [by[j]["n"] for j in p.get("w") or [] if j in by and j in mo and j != p["i"]]
        near += [by[j]["n"] for j in by if p["i"] in (by[j].get("w") or []) and j in mo and j != p["i"]]
        if near and p["i"] not in mo:
            score += 8; why.append(["route", near[0]])
        share = (p.get("pl") or 0) / total
        if share >= 0.12:
            score += 5; why.append(["crowd", round(share * 100)])
        if score > 0:
            out.append({"i": p["i"], "score": score, "why": why})
    out.sort(key=lambda x: -x["score"])
    return out[:3]


def galaxy() -> dict:
    """The whole galaxy for the map, cached CACHE_S. Never raises; {"ok": False} when there's nothing."""
    now = time.time()
    with _lock:
        fresh = _gcache["data"] is not None and now - _gcache["at"] < CACHE_S
    if not fresh:
        try:
            fx = os.environ.get("WARMIND_GALAXY_FIXTURE")
            raw = json.loads(open(fx).read()) if fx else _get("planets")
            with _lock:
                _gcache.update(at=now, data=raw, error=None)
        except Exception as e:   # noqa: BLE001
            with _lock:
                _gcache["error"] = f"{type(e).__name__}: {e}"[:200]
                if _gcache["data"] is None:
                    return {"ok": False, "error": _gcache["error"], "planets": []}
    raw = _gcache["data"]
    snap = snapshot()
    live = {p["index"]: p for p in snap.get("planets") or []}
    planets = []
    for p in raw:
        idx = p.get("index")
        pos = p.get("position") or {}
        mx, hp = p.get("maxHealth") or 0, p.get("health") or 0
        owner = OWNER.get(p.get("currentOwner"), "h")
        ev = p.get("event")
        lp = live.get(idx) or {}
        row = {"i": idx, "n": _title(p.get("name") or ""), "s": p.get("sector") or "", "x": round(pos.get("x") or 0, 4),
               "y": round(pos.get("y") or 0, 4), "o": owner, "w": p.get("waypoints") or [],
               "pl": (p.get("statistics") or {}).get("playerCount") or 0, "act": idx in live}
        if owner != "h" and mx:
            row["lib"] = round(100 * (1 - hp / mx))
        if ev:
            emx, ehp = ev.get("maxHealth") or 0, ev.get("health") or 0
            try:
                from datetime import datetime
                end = datetime.fromisoformat(str(ev.get("endTime")).replace("Z", "+00:00")).timestamp()
            except Exception:   # noqa: BLE001
                end = None
            row["ev"] = {"f": OWNER.get(ev.get("faction"), "a"), "pct": round(100 * (1 - ehp / emx)) if emx else None, "end": end}
        if lp:
            row.update(mo=bool(lp.get("mo")), enemy=lp.get("enemy"), forces=lp.get("forces") or [],
                       hz=lp.get("hazard_names") or [], biome=lp.get("biome") or "", fx=lp.get("effect_names") or [])
        planets.append(row)
    return {"ok": True, "stale": bool(snap.get("stale")), "fetched": _gcache["at"], "planets": planets,
            "focus": _focus(planets, snap), "orders": snap.get("orders") or []}


def status() -> dict:
    return {"cached": _cache["data"] is not None, "age_s": round(time.time() - _cache["ok_at"]) if _cache["ok_at"] else None,
            "error": _cache["error"]}


if __name__ == "__main__":
    print(json.dumps(snapshot(), indent=1)[:12000])
