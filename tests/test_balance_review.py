#!/usr/bin/env python3
"""Balance review without the API: canned analyst + reviewer replies against a copy of the seed.

    python3 tests/test_balance_review.py
"""
import json
import pathlib
import shutil
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "app"))
sys.path.insert(0, str(ROOT / "sync"))

import balance_review as br  # noqa: E402
from warmind import loader  # noqa: E402

VOCAB, SITUATION = loader.kit_tag_vocabulary(), set(loader.mission_tag_modifiers())
SRC = ["https://helldivers.wiki.gg/wiki/1.008.000"]


def fence(obj):
    return "research...\n```json\n" + json.dumps(obj) + "\n```"


def seed():
    d = pathlib.Path(tempfile.mkdtemp())
    for f in ("items.yaml", "missions.yaml"):
        shutil.copy(ROOT / "app" / "warmind" / "data" / f, d / f)
    return d


def main():
    d = seed()
    items, missions = br.read_items(d), br.read_missions(d)
    napalm, senator = items["EAT-700 Expendable Napalm"][1], items["P-4 Senator"][1]
    bunkers = missions["destroy_command_bunkers"]
    g = napalm["grade"]["terminids"]
    up = br.GRADES[br.GRADES.index(g) - 1]
    changes = [
        # 1 approved: one grade step
        {"line": 1, "target": "item", "name": "EAT-700 Expendable Napalm", "field": "grade.terminids",
         "from": g, "to": up, "because": "cooldown 140s to 100s", "sources": SRC},
        # 2 approved: mission gate
        {"line": 2, "target": "mission", "name": "destroy_command_bunkers", "field": "difficulty_max",
         "from": bunkers["difficulty_max"], "to": bunkers["difficulty_max"] - 1, "because": "replaced at 7+",
         "sources": SRC},
        # 3 rejected by the reviewer
        {"line": 3, "target": "item", "name": "P-4 Senator", "field": "grade.automatons",
         "from": senator["grade"]["automatons"], "to": "S" if senator["grade"]["automatons"] == "A" else "A",
         "because": "two more rounds", "sources": SRC},
        # gate: unknown tag, wrong `from`, two-step grade, no source, unknown item, forbidden field
        {"line": 4, "target": "item", "name": "P-4 Senator", "field": "tags", "from": senator["tags"],
         "to": senator["tags"] + ["made_up_tag"], "because": "x", "sources": SRC},
        {"line": 5, "target": "item", "name": "Orbital Laser", "field": "grade.automatons", "from": "D", "to": "C",
         "because": "x", "sources": SRC},
        {"line": 6, "target": "item", "name": "Orbital Laser", "field": "grade.terminids", "from": "A", "to": "C",
         "because": "x", "sources": SRC},
        {"line": 7, "target": "item", "name": "Orbital Laser", "field": "grade.illuminate", "from": "A", "to": "S",
         "because": "x", "sources": []},
        {"line": 8, "target": "item", "name": "HS-26 Death Commando", "field": "tags", "from": [], "to": ["ranged"],
         "because": "x", "sources": SRC},
        {"line": 9, "target": "item", "name": "P-4 Senator", "field": "name", "from": "P-4 Senator", "to": "P-5",
         "because": "x", "sources": SRC},
        # gate: the support_weapon tag can't be dropped while the category still says support
        {"line": 12, "target": "item", "name": "MS-11 Solo Silo", "field": "tags",
         "from": ["support_weapon", "heavy_pen"], "to": ["heavy_pen"], "because": "x", "sources": SRC},
        # 10 approved: tags (order of `from` doesn't matter)
        {"line": 10, "target": "item", "name": "P-4 Senator", "field": "coverage", "from": senator["coverage"],
         "to": ["at"], "because": "x", "sources": SRC},
    ]
    calls = []

    def ask(prompt, model=None):
        calls.append(prompt)
        if len(calls) == 1:
            assert "EAT-700 Expendable Napalm" in prompt and "destroy_command_bunkers" in prompt
            return fence({"changes": changes, "no_change": [{"line": 11, "why": "ammo only"}]})
        assert "made_up_tag" not in prompt, "the reviewer must only see what passed the gate"
        # c1, c2, c10 approve; c3 reject; a verdict for a gated id must change nothing
        return fence({"verdicts": [{"id": "c1", "verdict": "approve", "reason": "confirmed"},
                                   {"id": "c2", "verdict": "approve", "reason": "confirmed"},
                                   {"id": "c3", "verdict": "reject", "reason": "+2 rounds is not a tier"},
                                   {"id": "c4", "verdict": "approve", "reason": "should be ignored"},
                                   {"id": "c11", "verdict": "approve", "reason": "ok"}]})

    review = [f"line {i}" for i in range(1, 14)]
    md = "\n".join(br.run(review, "notes", ask, VOCAB, SITUATION, data=d, validate=False))
    assert len(calls) == 2, calls
    items2, missions2 = br.read_items(d), br.read_missions(d)
    assert items2["EAT-700 Expendable Napalm"][1]["grade"]["terminids"] == up
    assert missions2["destroy_command_bunkers"]["difficulty_max"] == bunkers["difficulty_max"] - 1
    assert items2["P-4 Senator"][1]["coverage"] == ["at"]
    assert items2["P-4 Senator"][1]["grade"] == senator["grade"], "a rejected change was applied"
    assert items2["P-4 Senator"][1]["tags"] == senator["tags"], "a gated change was applied"
    assert items2["Orbital Laser"][1] == items["Orbital Laser"][1]
    # nothing else moved
    same = [n for n in items if n not in ("EAT-700 Expendable Napalm", "P-4 Senator")]
    assert all(items2[n] == items[n] for n in same) and len(items2) == len(items)
    assert {k: v for k, v in missions2.items() if k != "destroy_command_bunkers"} == \
           {k: v for k, v in missions.items() if k != "destroy_command_bunkers"}
    for want in ("11 proposed → 4 passed the code gate → 3 approved", "Rejected by the reviewer",
                 "+2 rounds is not a tier", "unknown tags ['made_up_tag']", "the data says 'A'",
                 "more than one step", "no source URL", "no item named", "can't be changed on an item",
                 "follows the item's category", "No data change needed (1)", "Not looked at", "line 13"):
        assert want in md, (want, md)

    # no approvals -> no writes; no proposals -> the reviewer isn't paid for
    d2, calls2 = seed(), []
    before = (d2 / "items.yaml").read_text()

    def ask2(prompt, model=None):
        calls2.append(1)
        return fence({"changes": [], "no_change": [{"line": 1, "why": "small"}]})

    br.run(["line 1"], "notes", ask2, VOCAB, SITUATION, data=d2, validate=False)
    assert len(calls2) == 1 and (d2 / "items.yaml").read_text() == before
    # dry run writes nothing
    d3 = seed()
    calls.clear()
    out = "\n".join(br.run(review, "notes", ask, VOCAB, SITUATION, data=d3, validate=False, dry=True))
    assert (d3 / "items.yaml").read_text() == before and "Would apply" in out
    print("balance review: ok")
    print(md)


if __name__ == "__main__":
    main()
