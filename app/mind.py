"""WARMIND thinks: one Claude call that plans the squad's loadouts with everything we know.

The rules engine (warmind.resolve) is fast and always right about the rules, but it
weighs a fixed set of terms. The planner hands Claude the whole picture: the mission,
hazards, operation modifiers, tactical objectives and oaths; the mode; each diver's
career rates, play style and the role the engine gave them; and, per diver and slot, a
shortlist of gear they own, already filtered and ranked by the engine, with tags,
coverage, wiki stats and what each item asks of the player. Claude picks the kits and
says why, one line per decision, in the squad's language.

Nothing Claude says is trusted blindly. Every pick goes back through the engine
(resolve_squad(override=...)): a name the diver doesn't own, a slot it doesn't fit or
a kit-rule break is dropped and the engine fills that slot; the squad review still
enforces the anti-tank, chaff and structure floors. A "why" line naming gear that isn't
in the final kit is dropped too.

Cost: one call per distinct set of inputs (a reroll or a mission change is a new set),
cached in the database, capped by budget.charge_plan. About 8-12k tokens in and 2-4k
out (thinking included): roughly $0.04-0.07 on Sonnet 5 at $2 / $10 per million.
"""

from __future__ import annotations

import copy
import difflib
import hashlib
import json
import os
import threading
import time

import httpx

import budget
import db
import vision
from warmind import intel, ask as ask_mod, fronts, handling, kitrules, loader, modes, oaths, roles as roles_mod, scoring
from warmind.items import Pool
from warmind.resolve import COMMANDO_SLOTS, boosters_banned, diver_excluded, resolve_squad

ENABLED = os.environ.get("WARMIND_PLANNER", "1") != "0"
MODEL = os.environ.get("WARMIND_PLAN_MODEL", vision.MODEL)
EFFORT = os.environ.get("WARMIND_PLAN_EFFORT", "medium")
TIMEOUT_S = 150
STALE_S = 240          # an in-flight plan older than this is presumed lost (restart, crash)
SLOW_S = int(os.environ.get("WARMIND_PLAN_SLOW_S", "100"))   # past this the squad gets the engine's set, for good

N_PRIMARY, N_SECONDARY, N_GRENADE, N_ARMOR, N_STRAT = 10, 6, 6, 9, 24

_lock = threading.Lock()
_inflight: dict = {}   # (lobby_id, sig) -> started_at
LAST: dict = {}        # the most recent plan's outcome, for /health (no lobby data)

MODE_MEANING = {
    "optimize": "Win this drop. The strongest kit for the mission, on gear the diver knows; no deliberate stretch.",
    "fun": "Fresh and fun: favour gear the diver hasn't been running, as long as it still answers the mission. "
           "Novelty picks are welcome here when the squad can still finish (one diver carrying the CQC-1 One True "
           "Flag, a melee support weapon that rallies the squad, is a classic).",
    "improvement": "Grow the diver: kit inside their strengths, plus exactly one unfamiliar element worth learning.",
    "challenge": "Make it genuinely hard to play WELL, while still answering the mission. Push the diver off their "
                 "comfort zone and onto high-ask gear (precision, timing, reload discipline, no crutches), and "
                 "aim it at the weak spots their stats show. A challenge kit is harder, never hopeless: the squad "
                 "must still be able to kill heavies, clear chaff and destroy objectives.",
    "d100": "Helldive∞: the HARDEST kit that can still finish this mission, as brutal as the gear allows. Every slot "
            "takes the most demanding option that answers the mission: precision and slow-firing weapons, Light armour "
            "with no defensive passive, timing-heavy strikes (Precision Strike, 500kg, 380mm) over forgiving ones. No "
            "crutches at all: no shield packs, dogs or supply packs, no sentries or shield relays, no Orbital Laser or "
            "Railcannon, no seeker/impact grenades, no safety-net boosters. Off-meta beats meta. It must stay "
            "mission-capable: heavies, chaff and objectives still get answered, just the hard way.",
}

AXES = {"at": "anti-tank (kills heavies)", "st": "structures (destroys fabricators, nests, objectives)",
        "ch": "chaff (clears hordes of small enemies)", "bc": "break contact (gets the diver out of trouble)"}

DRILL_MEANING = {
    "survive": "dies a lot: take away the safety net (shield packs, dogs, Heavy armour, crutch gear)",
    "tidy": "rarely dies: glass cannon (lighter armour, no safety net)",
    "eagles": "leans on Eagles: make them use orbitals / their own guns instead",
    "orbitals": "leans on orbitals: make them use Eagles / their own guns instead",
    "turrets": "lives behind sentries: no statics, hold ground with their own weapon",
    "clean": "kills teammates: precision over splash, no danger-close kit",
}


# ---------------------------------------------------------------- signature

def signature(session, players, mission: dict) -> str:
    """One hash per distinct set of planner inputs."""
    body = {
        "m": {k: v for k, v in sorted(mission.items()) if k not in ("think",)},
        "seed": session.seed,
        "p": [[p.id, p.play_style, sorted(p.owned_items) if p.owned_items is not None else None,
               round(p.accuracy, 3) if p.accuracy is not None else None,
               {k: round(v, 3) for k, v in (p.derived or {}).items()}, sorted(p.excluded_items or []),
               [f.get("name") for f in (p.favorites or [])], p.prefs or {}]
              for p in players],
        "v": 1,
    }
    return hashlib.sha1(json.dumps(body, sort_keys=True, default=str).encode()).hexdigest()[:20]


def brief_key(session, players, mission: dict) -> str:
    """What a loadout set is FOR: the mission, the reroll, who's in the squad and what each
    diver told WARMIND. Once a set exists for this key it stays, so background changes
    (a gear tick, a re-read of stats) never swap kits under the squad's feet."""
    body = {"m": {k: v for k, v in sorted(mission.items()) if k not in ("think", "lang")}, "seed": session.seed,
            # the armour a diver pins is left out: pinning swaps that diver's armour only (the engine puts it
            # on over the kept picks), it doesn't rebuild the squad
            "p": sorted([p.id, p.play_style, sorted((k, v) for k, v in (p.prefs or {}).items() if k != "armor_set")] for p in players),
            "v": 1}
    return "k:" + hashlib.sha1(json.dumps(body, sort_keys=True, default=str).encode()).hexdigest()[:20]


def _pin(lobby_id, key, status, plan):
    """The squad's set for this key, written once."""
    row = db.get_plan(lobby_id, key)
    if not row:
        db.put_plan(lobby_id, key, status, plan)


# ---------------------------------------------------------------- the brief

def _stats_line(name: str) -> str:
    st = (loader.armory_meta().get(name) or {}).get("stats") or {}
    keys = [("damage", "dmg"), ("rpm", "rpm"), ("capacity", "mag"), ("recoil", "recoil"), ("reload", "reload s")]
    return " ".join(f"{lab} {st[k]}" for k, lab in keys if isinstance(st.get(k), (int, float)))


_FACTION = [None]   # set per brief, so grenade lines say whether they kill this front's spawners


def _item_line(it, score: float) -> str:
    v, reason = ask_mod.ask(it)
    bits = [it.name]
    if it.slot == "stratagem":
        bits.append(it.category + (" backpack" if it.backpack else "") + (" expendable" if it.expendable else ""))
    if it.slot == "armor":
        bits.append(f"{it.weight}, passive {it.passive}")
    if it.coverage:
        bits.append("covers " + ",".join(sorted(it.coverage)))
    if it.tags:
        bits.append("tags " + ",".join(sorted(it.tags)))
    if it.slot in ("primary", "secondary", "stratagem"):
        s = _stats_line(it.name)
        if s:
            bits.append(s)
    if v is not None:
        bits.append(f"ask {v:.2f}" + (f" ({reason})" if reason else ""))
    if it.slot == "grenade" and _FACTION[0]:
        fv = fronts.verdict(it.name, _FACTION[0])
        if fv:
            bits.append(f"kills {fronts.front(_FACTION[0])['name'].lower()}: {fv}")
    bits.append(f"engine {score:+.2f}")
    return " | ".join(bits)


def _shortlists(session, players, directive) -> dict:
    """Per diver, per slot: owned options, ranked by the engine (its pick always included)."""
    pool = Pool()
    by_pid = {a.player_id: a for a in directive.assignments}
    quiet = bool(session.stealth or (directive.doctrine and directive.doctrine.get("kind") == "commando"))
    out = {}
    for pl in players:
        a = by_pid.get(pl.id)
        if a is None:
            continue
        excl = diver_excluded(pl)
        session._excluded, session._salt = excl, pl.id
        session._sk = handling.skill(pl.accuracy)
        session._drills = ask_mod.drills(pl.derived, session.mode)
        pstyle = roles_mod.play_style(pl.play_style)

        def sc(it):
            s = scoring.score(it, session._pressure, session.faction, pstyle, set(), session.mode)
            if it.slot in ("primary", "secondary"):
                s += handling.fit(it.name, session._sk, session.mode)
                if session._sk is None:
                    s += ask_mod.ask_term(it, session.mode)
            else:
                s += ask_mod.ask_term(it, session.mode)
            return s + ask_mod.drill_term(it, session._drills)

        def top(cands, n, must=()):
            owned = [c for c in cands if c.name not in excl]
            ranked = sorted(((sc(c), c) for c in owned), key=lambda x: -x[0])
            keep = ranked[:n]
            for name in must:
                if name and all(c.name != name for _, c in keep):
                    keep += [(s, c) for s, c in ranked if c.name == name]
            return keep

        armor_cands = [x for x in pool.armor if not (quiet and x.weight == "Heavy")]
        arm = []
        for w in ("Light", "Medium", "Heavy"):
            arm += top([x for x in armor_cands if x.weight == w], 3)
        if all(c.name != a.armor for _, c in arm):
            arm += top([x for x in armor_cands if x.name == a.armor], 1)
        strat_cands = [s for s in pool.stratagems if s.category != "vehicle"
                       and not (quiet and s.category in kitrules.STATIC)]
        out[pl.id] = {
            "primary": top(pool.primaries, N_PRIMARY, [a.primary]),
            "secondary": top(pool.secondaries, N_SECONDARY, [a.secondary]),
            "grenade": top(pool.grenades, N_GRENADE, [a.grenade]),
            "armor": arm,
            # Fun mode: the novelty picks get a look-in even when they don't rank (feedback #52: the One True Flag)
            "stratagems": top(strat_cands, N_STRAT, list(a.stratagems) + (list(FUN_PICKS) if session.mode == "fun" else [])),
            "boosters": [b for b in pool.boosters if b["name"] not in excl and b["name"] not in boosters_banned(session)],
            "drills": session._drills,
        }
    return out


FUN_PICKS = ("CQC-1 One True Flag",)


def _system_prompt() -> str:
    roles = "\n".join(f"- {k}: {r.blurb} Armour {r.armor_weight}. Usual stratagem slots: "
                      + "; ".join("/".join(sorted(sl)) for sl in r.slots) + "."
                      for k, r in roles_mod.ROLES.items())
    rules = "\n".join(f"- {r['rule'].strip()}" for r in loader._load("kit_rules.yaml")["rules"])
    mode_txt = "\n".join(f"- {k}: {v}" for k, v in MODE_MEANING.items())
    axes = "\n".join(f"- {k}: {v}" for k, v in AXES.items())
    drills = "\n".join(f"- {k}: {v}" for k, v in DRILL_MEANING.items())
    return f"""You are WARMIND, the squad coach in a Helldivers 2 companion app used by one friend group. \
Before a drop you plan every diver's loadout: role, primary, secondary, grenade, armour, booster and four \
stratagems. A deterministic engine has already made a plan; you see its picks and its ranked shortlists of \
gear each diver OWNS. Improve on it with judgement the engine can't make: how the kits work together, what \
this mission really needs, and what this particular diver's numbers say about them.

Modes (the squad picked one):
{mode_txt}

Roles (each diver gets a different one):
{roles}

Coverage axes:
{axes}

Kit rules (the game's, enforced after you answer; a pick that breaks one is replaced by the engine's):
{rules}

"ask" is how much an item demands of the player, 0 = forgiving (covers mistakes) to 1 = punishing (only \
pays off when played well). Weapons are rated from wiki recoil / rate of fire / magazine. "engine" is the \
engine's score for that diver in this mode (higher = the engine likes it more); use it as a hint, not a rule.

Drills (Challenge / D100 only) are habits the engine read from the diver's career stats:
{drills}

How to answer:
- Use ONLY item names that appear in that diver's own lists, copied exactly. Never invent gear.
- saved_loadouts are kits a diver kept for reference: lean towards their picks when they fit the mission \
and mode (in Challenge / D100, use them to see the comfort zone to push off).
- tuning holds standing notes the diver told WARMIND to keep (newest first, for this front or every front): they \
outrank last_debriefs_said; honour them in every mode, except where Challenge / D100 deliberately push past one \
(then say so in that diver's why).
- this_operation lists that diver's earlier missions in THIS operation (same planet and front): the kit they \
fought with and how it went (numbers, oaths, the debrief's lesson). Evolve the kit, don't restart it: keep what \
worked, change what didn't (deaths, few kills, a broken oath, the lesson, their tuning), and re-fit it to this \
mission's type. Say in that diver's why what you kept and what you changed, and why.
- recent_kits are the kits that diver ran on their last drops elsewhere (newest first). Don't hand the same kit \
back: change at least the support weapon or a strike and one weapon, unless one pick is clearly the best answer \
to this mission (then say so). In Fun mode never repeat a recent kit. Across the squad, prefer combinations \
these divers haven't been running; the shortlists hold plenty of good options beyond the top line.
- last_debriefs_said are kit lessons from that diver's own recent debriefs (newest first): act on them \
unless this mission or mode clearly calls for otherwise, and say so in that diver's why when you do.
- Keep each diver's engine_plan role when role_locked is true (the squad leader chose it, or the diver asked for it).
- free_stratagems_for_everyone (Weapons Experimentation) are handed to every diver outside their four slots: \
never spend a slot on one; plan around it.
- Exactly four stratagems per diver, obeying the kit rules (one held support weapon, one backpack item, ...).
- No stratagem twice in the squad: each one is brought by one diver only.
- enemy_intel lists the enemies this mission brings (a specialized force's own units first) with their armour \
and weak points from the wiki. Make sure the squad can hurt what matters: penetration above the armour of the \
heavies, or weapons that reach their weak points; a why line may name the weak point a pick is for.
- The front's spawners (bug holes, fabricators, warp ships) keep spawning until killed: at least two divers \
need a way to kill them (a grenade that says "kills ...: yes/hard/outside/any", or an explosive weapon).
- Across the squad: at least two divers who can kill heavies with their support weapon, at least one \
anti-tank strike, enough chaff and structure coverage, no duplicated support weapons, one Supply Pack at most.
- Give each diver 2-4 "why" lines, second person, specific: tie a pick to the mission, a hazard or modifier, \
the diver's own numbers, or a squadmate's kit. No filler, no restating the item list. Each line under 160 \
characters. In Challenge / D100, say what the hard pick asks of them.
- "summary": one or two sentences on how the squad's kits fit together for this drop.
- In Challenge and D100 also set "challenge": the squad's challenge for this drop, creative and specific to the \
mission, front and these divers (not "be careful"): a punchy "name" (2-5 words), a "brief" (one or two sentences: \
the rule and why it bites here), and "checks": the parts of it that can be read from the kits. Each check has \
kind, category, n and weight (use "" / 0 for the ones a kind doesn't take): max_category (at most n stratagems \
of that category per diver; n = 0 bans it), min_category (at least n of it), no_backpack, no_support_weapon, \
armor_weight (every diver in that weight). Categories: support, backpack, orbital, eagle, sentry, mine, \
emplacement, vehicle, relay. Every kit you pick must pass every check, and the squad must still be able to \
finish the mission. In other modes, "challenge" is null.
- Write the why lines and summary in the language you're told. Keep official game names (items, \
stratagems, missions, roles) in English.
- Item names inside why lines must be exact names from the lists."""


def _mission_block(session, mission: dict, directive) -> dict:
    m = loader.missions().get(session.mission_id, {})
    hz = loader.hazards()
    om = loader.operation_modifiers()
    tac = loader.tactical_objectives()
    p = directive.pressure
    return {
        "mission": m.get("display_name", session.mission_id), "archetype": m.get("archetype"),
        "mission_tags": m.get("tags", []), "faction": session.faction, "difficulty": session.difficulty,
        "planet": session.planet_name or None,
        "hazards": [f"{hz[h]['display_name']}: {hz[h].get('description', '')}" for h in session.planet_hazards if h in hz],
        "operation_modifiers": [f"{om[x]['display_name']}: {om[x].get('description', '')} {om[x].get('note', '')}".strip()
                                for x in session.operation_modifiers if x in om],
        "tactical_objectives": [tac[t].get("display_name", t) for t in session.tactical_objectives if t in tac],
        "city_map": session.is_city_map, "stealth_run": session.stealth,
        "free_stratagems_for_everyone": list(getattr(session, "free_stratagems", None) or []) or None,
        "democracy_space_station_actions": list(getattr(session, "dss_actions", None) or []) or None,
        "oaths": [f"{oaths.OATHS[k]['name']}: {oaths.OATHS[k]['rule']}" for k in (mission.get("oaths") or []) if k in oaths.OATHS],
        "mode": session.mode,
        "doctrine": directive.doctrine.get("kind") if directive.doctrine else None,
        "pressure_top": [{"tag": t, "weight": round(v, 2),
                          "from": [f"{lab} {d:+.2f}" for lab, d in p.contributors.get(t, [])][:3]}
                         for t, v in p.top(8)],
        "engine_notes": directive.notes,
        "front": ({k: v for k, v in (fronts.front(session.faction) or {}).items() if k != "structure"}
                  | {"squad_spawner_killers": (directive.front or {}).get("closers")}) if fronts.front(session.faction) else None,
        # the enemies this mission brings (the chosen forces' own units first), their armour and weak points (wiki):
        # pick weapons whose penetration beats the armour that matters, or that reach the weak points
        "enemy_intel": intel.brief(session.faction, session.difficulty,
                                   [om[x]["display_name"] for x in session.operation_modifiers
                                    if x in om and om[x].get("group") == "forces"]) or None,
    }


def _diver_block(pl, a, sl, locked=False) -> dict:
    d = pl.derived or {}
    pct = lambda k: round(100 * d[k]) if k in d else None
    stats = None
    if pl.accuracy is not None or d:
        stats = {"accuracy_pct": round(100 * pl.accuracy, 1) if pl.accuracy is not None else None,
                 "deaths_per_mission": round(d["deaths_per_mission"], 2) if "deaths_per_mission" in d else None,
                 "kills_per_min": round(d["kills_per_min"], 2) if "kills_per_min" in d else None,
                 "win_rate_pct": pct("win_rate"), "eagle_share_pct": pct("eagle_share"),
                 "orbital_share_pct": pct("orb_share"), "defensive_share_pct": pct("def_share"),
                 "supply_share_pct": pct("supply_share"),
                 "friendly_kills_per_mission": round(d["friendly_per_mission"], 2) if "friendly_per_mission" in d else None}
        stats = {k: v for k, v in stats.items() if v is not None}
    ps = roles_mod.play_style(pl.play_style)
    lines = lambda key: [_item_line(it, s) for s, it in sl[key]]
    return {
        "id": pl.id, "callsign": pl.callsign,
        "play_style": ps.label, "comfort_zone_tags": sorted(ps.signature),
        "career_stats": stats or "no stats uploaded",
        "drills": sl["drills"],
        "role_locked": locked or None,   # the squad leader set this role: keep it
        "saved_loadouts": pl.favorites or None,   # kits this diver saved in their locker: a hint at what they like
        # what the diver told WARMIND they like (vibe, focus, armour). Honour it in Optimize / Fun /
        # Improvement as long as the mission is still answered; Challenge and D100 push past it.
        "told_us": pl.prefs or None,
        "last_debriefs_said": getattr(pl, "lessons", None) or None,   # #40: what earlier debriefs taught WARMIND
        "tuning": getattr(pl, "tuning", None) or None,   # standing notes the diver told WARMIND to keep (their Tuning)
        "this_operation": getattr(pl, "this_op", None) or None,   # earlier missions of this operation: evolve the kit
        "recent_kits": getattr(pl, "recent_kits", None) or None,  # kits run lately elsewhere: vary them
        # armour the diver chose to wear: it is fixed (the engine keeps it); build the kit around its passive
        "wears": (pl.prefs or {}).get("armor_set"),
        "engine_plan": {"role": a.role.replace(" ", "_"), "primary": a.primary, "secondary": a.secondary,
                        "grenade": a.grenade, "armor": f"{a.armor} ({a.armor_weight}, {a.armor_passive})",
                        "booster": a.booster, "stratagems": a.stratagems},
        "options": {
            "primary": lines("primary"), "secondary": lines("secondary"), "grenade": lines("grenade"),
            "armor": lines("armor"), "stratagems": lines("stratagems"),
            "booster": [f"{b['name']}: {b.get('effect', '')}" for b in sl["boosters"]],
        },
    }


CHECK_KINDS = ("max_category", "min_category", "no_backpack", "no_support_weapon", "armor_weight")
CATEGORIES = ("support", "backpack", "orbital", "eagle", "sentry", "mine", "emplacement", "vehicle", "relay")

SCHEMA = {
    "type": "object", "additionalProperties": False, "required": ["summary", "divers", "challenge"],
    "properties": {
        "summary": {"type": "string"},
        "challenge": {"anyOf": [{"type": "null"}, {
            "type": "object", "additionalProperties": False, "required": ["name", "brief", "checks"],
            "properties": {
                "name": {"type": "string"}, "brief": {"type": "string"},
                "checks": {"type": "array", "items": {
                    "type": "object", "additionalProperties": False, "required": ["kind", "category", "n", "weight"],
                    "properties": {"kind": {"type": "string", "enum": list(CHECK_KINDS)},
                                   "category": {"type": "string", "enum": list(CATEGORIES) + [""]},
                                   "n": {"type": "integer"},
                                   "weight": {"type": "string", "enum": ["Light", "Medium", "Heavy", ""]}}}}}}]},
        "divers": {"type": "array", "items": {
            "type": "object", "additionalProperties": False,
            "required": ["id", "role", "primary", "secondary", "grenade", "armor", "booster", "stratagems", "why"],
            "properties": {
                "id": {"type": "string"},
                "role": {"type": "string", "enum": list(roles_mod.ROLES.keys())},
                "primary": {"type": "string"}, "secondary": {"type": "string"},
                "grenade": {"type": "string"}, "armor": {"type": "string"}, "booster": {"type": "string"},
                "stratagems": {"type": "array", "items": {"type": "string"}},
                "why": {"type": "array", "items": {"type": "string"}},
            }}},
    },
}


def build_request(session, players, mission, directive, lang: str) -> tuple[str, str, dict]:
    _FACTION[0] = session.faction
    sl = _shortlists(session, players, directive)
    by_pid = {a.player_id: a for a in directive.assignments}
    brief = {
        "language": vision.LANG_NAMES.get(lang, "English"),
        "drop": _mission_block(session, mission, directive),
        "squad": [_diver_block(pl, by_pid[pl.id], sl[pl.id], pl.id in (session.roles or {})) for pl in players if pl.id in sl],
        "engine_review": [r for r in directive.review if r.get("status") != "ok"] or "all squad checks pass",
    }
    user = ("Plan this squad's loadouts. Answer with the JSON object only.\n\n"
            + json.dumps(brief, ensure_ascii=False, separators=(",", ":")))
    return _system_prompt(), user, sl


# ---------------------------------------------------------------- the call

def _call(system: str, user: str, lobby_id: str | None = None) -> tuple[dict, dict]:
    headers = {"x-api-key": vision.API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json"}
    body = {
        "model": MODEL, "max_tokens": 16000,
        # the system prompt is the same for every plan: cache it
        "system": [{"type": "text", "text": system, "cache_control": {"type": "ephemeral"}}],
        "messages": [{"role": "user", "content": user}],
        "thinking": {"type": "adaptive"},
        "output_config": {"effort": EFFORT, "format": {"type": "json_schema", "schema": SCHEMA}},
    }
    with httpx.Client(timeout=TIMEOUT_S) as client:
        r = client.post(f"{vision.BASE_URL}/v1/messages", headers=headers, json=body)
        if r.status_code >= 400:
            raise RuntimeError(f"planner API {r.status_code}: {r.text[:300]}")
        data = r.json()
    import costs
    costs.record("plan", data.get("model") or MODEL, data.get("usage"), lobby_id)   # billed even if we can't use it
    if data.get("stop_reason") in ("refusal", "max_tokens"):
        raise RuntimeError(f"planner stopped: {data.get('stop_reason')}")
    text = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
    return json.loads(text), data.get("usage") or {}


def _mock(players, directive) -> tuple[dict, dict]:
    """No API key: echo the engine's plan with placeholder reasoning, so the flow works offline."""
    time.sleep(1.2)
    by_pid = {a.player_id: a for a in directive.assignments}
    divers = []
    for pl in players:
        a = by_pid.get(pl.id)
        if not a:
            continue
        divers.append({"id": pl.id, "role": a.role.replace(" ", "_"), "primary": a.primary, "secondary": a.secondary,
                       "grenade": a.grenade, "armor": a.armor, "booster": a.booster, "stratagems": a.stratagems,
                       "why": [f"(mock) {a.primary} is the engine's pick; set ANTHROPIC_API_KEY for real reasoning."]})
    mode = getattr(directive, "mode", None) or ""
    return {"summary": "(mock) WARMIND would explain how the four kits interlock here.", "divers": divers,
            "challenge": {"name": "(mock) No Backpacks", "brief": "(mock) Nobody carries a backpack: every reload and resupply is on you.",
                          "checks": [{"kind": "no_backpack", "category": "", "n": 0, "weight": ""}]}}, {}


# ---------------------------------------------------------------- checking the answer

def _clean_challenge(ch, session) -> dict | None:
    """The planner's challenge brief (Challenge / D100 only), with only checks the engine can read."""
    if not isinstance(ch, dict) or getattr(session, "mode", None) not in ("challenge", "d100"):
        return None
    checks = []
    for c in ch.get("checks") or []:
        if not isinstance(c, dict) or c.get("kind") not in CHECK_KINDS:
            continue
        k = c["kind"]
        if k in ("max_category", "min_category") and c.get("category") not in CATEGORIES:
            continue
        if k == "armor_weight" and c.get("weight") not in ("Light", "Medium", "Heavy"):
            continue
        out = {"kind": k}
        if k in ("max_category", "min_category"):
            n = c.get("n", c.get("max" if k == "max_category" else "min"))
            try:
                n = max(0, min(4, int(n if n is not None else (0 if k == "max_category" else 1))))
            except (TypeError, ValueError):
                n = 0 if k == "max_category" else 1
            out.update(category=c["category"], **({"max": n} if k == "max_category" else {"min": max(1, n)}))
        if k == "armor_weight":
            out["weight"] = c["weight"]
        checks.append(out)
    name = " ".join(str(ch.get("name") or "").split())[:60]
    return {"name": name, "brief": " ".join(str(ch.get("brief") or "").split())[:300], "checks": checks[:6]} if name else None


def check_kit(a, checks) -> list:
    """The challenge checks this final kit breaks (empty = it holds)."""
    pool, broken = Pool(), []
    cats = []
    for n in a.stratagems:
        it = pool.get(n) if hasattr(pool, "get") else None
        if it is None:
            it = next((x for x in pool.stratagems if x.name == n), None)
        cats.append(it)
    for c in checks or []:
        k = c["kind"]
        if k == "max_category" and sum(1 for it in cats if it and it.category == c["category"]) > int(c.get("max") or 0):
            broken.append(c)
        elif k == "min_category" and sum(1 for it in cats if it and it.category == c["category"]) < int(c.get("min") or 1):
            broken.append(c)
        elif k == "no_backpack" and any(it and (it.backpack or it.category == "backpack") for it in cats):
            broken.append(c)
        elif k == "no_support_weapon" and any(it and it.category == "support" for it in cats):
            broken.append(c)
        elif k == "armor_weight" and (a.armor_weight or "") != c.get("weight"):
            broken.append(c)
    return broken


def _match(name, options: list[str]):
    if not isinstance(name, str) or not name.strip():
        return None
    if name in options:
        return name
    low = {o.lower(): o for o in options}
    if name.lower() in low:
        return low[name.lower()]
    close = difflib.get_close_matches(name, options, n=1, cutoff=0.85)
    return close[0] if close else None


def to_override(raw: dict, sl: dict) -> tuple[dict, dict, int]:
    """Planner JSON -> (override for resolve_squad, why lines by pid, names it got wrong)."""
    override, why, bad = {}, {}, 0
    pool = Pool()
    owned_names = {}
    for d in (raw.get("divers") or []):
        pid = d.get("id")
        if pid not in sl:
            continue
        s = sl[pid]
        o = {}
        if d.get("role") in roles_mod.ROLES:
            o["role"] = d["role"]
        for slot in ("primary", "secondary", "grenade", "armor"):
            # any owned item of the slot counts, not only the shortlist (the engine re-checks)
            opts = [c.name for _, c in s[slot]]
            got = _match(d.get(slot), opts)
            if got is None and d.get(slot):
                full = {"primary": pool.primaries, "secondary": pool.secondaries, "grenade": pool.grenades,
                        "armor": pool.armor}[slot]
                got = _match(d.get(slot), [c.name for c in full])
            bad += got is None
            if got:
                o[slot] = got
        strat_opts = [c.name for _, c in s["stratagems"]] + [c.name for c in pool.stratagems]
        names = []
        for n in (d.get("stratagems") or [])[:4]:
            got = _match(n, strat_opts)
            bad += got is None
            if got and got not in names:
                names.append(got)
        o["stratagems"] = names
        b = _match(d.get("booster"), [x["name"] for x in s["boosters"]])
        if b:
            o["booster"] = b
        override[pid] = o
        why[pid] = [str(x).strip()[:220] for x in (d.get("why") or []) if str(x).strip()][:4]
        owned_names[pid] = True
    return override, why, bad


def _kept(final, override) -> tuple[int, int]:
    kept = total = 0
    for a in final.assignments:
        o = override.get(a.player_id) or {}
        for slot in ("primary", "secondary", "grenade", "armor"):
            if o.get(slot):
                total += 1
                kept += getattr(a, slot) == o[slot]
        for n in o.get("stratagems", []):
            total += 1
            kept += n in a.stratagems
    return kept, total


_ALL_NAMES = None


_WORDS = None
# words too common in item names to stand for one item on their own
_GENERIC = {"cannon", "rifle", "sentry", "strike", "eagle", "orbital", "armor", "armour", "launcher", "grenade",
            "pistol", "shotgun", "machine", "light", "heavy", "medium", "barrage", "bombs", "mortar", "shield",
            "generator", "backpack", "guard", "laser", "flamethrower", "precision", "carbine", "rocket", "turret",
            "station", "booster", "support", "sniper", "assault", "energy", "blast", "napalm", "smoke", "impact",
            "incendiary", "anti-tank", "anti-materiel", "airstrike", "cluster", "gatling", "walking", "legacy",
            "concussive", "penetrator", "special", "standard", "seeker", "directional", "ballistic", "plasma",
            "spray", "dog"}


def _distinct_words():
    """distinctive word -> the item names it stands for ("dynamite" -> TED-63 Dynamite)."""
    global _WORDS
    if _WORDS is None:
        import re
        _WORDS = {}
        names = [it.name for it in Pool().all_items()] + [b["name"] for b in Pool().boosters]
        for n in names:
            _, _, rest = n.partition(" ")
            for w in re.split(r"[^a-z0-9-]+", (rest or n).lower()):
                if len(w) >= 5 and w not in _GENERIC:
                    _WORDS.setdefault(w, set()).add(n)
    return _WORDS


def _clean_why(lines: list[str], a) -> list[str]:
    """Drop a line that names gear the diver isn't carrying (the engine replaced it), by its full name or by
    a word that stands for it (feedback #54: a line about "the dynamite" after the grenade became Thermite)."""
    import re
    global _ALL_NAMES
    if _ALL_NAMES is None:
        _ALL_NAMES = sorted({it.name for it in Pool().all_items()} | {b["name"] for b in Pool().boosters},
                            key=len, reverse=True)
    carried = {a.primary, a.secondary, a.grenade, a.armor, a.booster, *a.stratagems}
    words = _distinct_words()
    out = []
    for ln in lines:
        named = [n for n in _ALL_NAMES if n in ln]
        if not all(n in carried for n in named):
            continue
        low = ln.lower()
        stray = False
        for w, items in words.items():
            if not (items & carried) and re.search(r"\b" + re.escape(w) + r"s?\b", low):
                stray = True
                break
        if not stray:
            out.append(ln)
    return out


# ---------------------------------------------------------------- orchestration

def _think(lobby_id, sig, session, players, mission, lang, key=None):
    t0 = time.time()
    try:
        base = resolve_squad(copy.deepcopy(session), copy.deepcopy(players), {})
        system, user, sl = build_request(base.session, players, mission, base, lang)
        if vision.MOCK:
            time.sleep(float(os.environ.get("WARMIND_PLAN_MOCK_DELAY", "0") or 0))   # tests: a planner that takes a while
            raw, usage = _mock(players, base)
        else:
            raw, usage = _call(system, user, lobby_id)
        override, why, bad = to_override(raw, sl)
        plan = {"override": override, "why": why, "summary": str(raw.get("summary") or "")[:600],
                "challenge": _clean_challenge(raw.get("challenge"), session),
                "bad_names": bad, "usage": usage, "model": "mock" if vision.MOCK else MODEL,
                "prompt_chars": len(system) + len(user)}
        db.put_plan(lobby_id, sig, "ready", plan)
        if key:
            _pin(lobby_id, key, "ready", plan)
        LAST.clear(); LAST.update(status="ready", at=round(time.time()), usage=usage, bad_names=bad,
                                  seconds=round(time.time() - t0, 1))
    except Exception as e:   # the engine's plan stands; say why the thinking didn't land
        err = f"{type(e).__name__}: {e}"[:300]
        db.put_plan(lobby_id, sig, "failed", {"error": err})
        if key:
            _pin(lobby_id, key, "engine", {"why": "failed", "error": err})
        LAST.clear(); LAST.update(status="failed", at=round(time.time()), error=err)
    finally:
        with _lock:
            _inflight.pop((lobby_id, sig), None)


def plan_for(lobby_id, session, players, mission: dict) -> tuple[dict | None, dict]:
    """(stored plan or None, status for the client). Starts a think in the background when
    there's no plan for these inputs yet."""
    if not ENABLED or mission.get("think") is False:
        return None, {"status": "off"}
    key = brief_key(session, players, mission)
    pinned = db.get_plan(lobby_id, key)
    if pinned and pinned["status"] == "ready":
        return pinned["plan"], {"status": "ready", "sig": key}
    if pinned:   # failed or too slow: the engine's set is the squad's set now
        return None, {"status": "engine", "sig": key, "why": (pinned["plan"] or {}).get("why")}
    sig = signature(session, players, mission)
    row = db.get_plan(lobby_id, sig)
    if row and row["status"] == "ready":
        _pin(lobby_id, key, "ready", row["plan"])
        return row["plan"], {"status": "ready", "sig": key}
    if row and row["status"] == "failed":
        _pin(lobby_id, key, "engine", {"why": "failed"})
        return None, {"status": "engine", "sig": key, "why": "failed"}
    now = time.time()
    with _lock:
        started = _inflight.get((lobby_id, sig))
        if started and now - started >= SLOW_S:   # taking too long: hand over the engine's set and keep it
            _pin(lobby_id, key, "engine", {"why": "slow"})
            return None, {"status": "engine", "sig": key, "why": "slow"}
        if started and now - started < STALE_S:
            return None, {"status": "thinking", "sig": key, "since": started}
        try:
            budget.charge_plan(lobby_id)
        except budget.OverBudget:
            _pin(lobby_id, key, "engine", {"why": "budget"})
            return None, {"status": "engine", "sig": key, "why": "budget"}
        _inflight[(lobby_id, sig)] = now
    lang = mission.get("lang") if mission.get("lang") in vision.LANG_NAMES else "en"
    threading.Thread(target=_think, args=(lobby_id, sig, copy.deepcopy(session), copy.deepcopy(players),
                                          dict(mission), lang, key), daemon=True).start()
    return None, {"status": "thinking", "sig": key, "since": now}


def apply(session, players, plan: dict):
    """Re-run the engine with the planner's picks, and attach its reasoning."""
    override = plan.get("override") or {}
    d = resolve_squad(session, players, {}, override=override)
    kept, total = _kept(d, override)
    for a in d.assignments:
        lines = _clean_why(plan.get("why", {}).get(a.player_id, []), a)
        if lines:
            keep = [w for w in a.why if w["kind"] in ("role", "drill", "handling", "thin", "nostats", "reroll")
                    or str(w.get("k", "")).startswith("why.worn")]   # "your armour stays on" survives the planner
            a.why = [{"kind": "mind", "k": "why.mind", "p": {"t": ln}} for ln in lines] + keep
    ch = plan.get("challenge")
    if ch:   # which divers' final kits hold the challenge (the engine may have had to swap a pick)
        ch = dict(ch, held={a.player_id: not check_kit(a, ch.get("checks")) for a in d.assignments})
    return d, {"summary": plan.get("summary", ""), "kept": kept, "total": total, "model": plan.get("model"), "challenge": ch}
