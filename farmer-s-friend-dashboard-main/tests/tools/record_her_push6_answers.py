"""RECORD AIAIC'S ANSWERS TO HER STORING START MONTH, TO "WHAT CAN HURT MY INCOME?" AND HER TODAY BRIEF, AS ANNAPOORNA
READS THEM (push 6, 25 Dec 2026).

WHY THIS FILE: Annapoorna's suites replay real answers of AIAIC's real routes (`tests/fixtures/aiaic/`). Push 6 gives her
two new questions: the month she would start storing (`start_month` on AIAIC's `GET /storage/plan`, item 6: that
month's usual price in her district or why it cannot be priced, and what storing from that month did in past years, or
why there is no such record) and one answer on the risks to her income (`GET /places/income-risks`, item 7: what AIAIC
holds, in four kinds, then what it does not hold); and her Today page now reads AIAIC's brief (`GET /view/brief`, item
9: the lines to act on, a "do not" line first, and one tile per answer). AIAIC's own recordings hold the risks answer and
the brief for onion in Nashik in English, Marathi and Hindi (her copies of them) and no storage answer with a start month
at all; none of the cases her pages must draw: a start month priced and recorded in each language, a month with no price
held, a crop that does not keep, Madhya Pradesh in Hindi, a crop whose answer holds no recent price or no published loss
figure, a crop the district's list does not offer, a crisis typed in the crop's box, a brief whose first line says what
not to do, one with no price, and one with no line to act on. This recorder records those THE SAME WAY her
where-to-sell recorder does (`record_her_sell_where_answers.py`): AIAIC's real routes in-process (FastAPI's TestClient),
from a `git archive` of one AIAIC commit, on a *_test database, with an empty evidence overlay, the decision ledger in a
scratch file, no road key, a dead proxy, the price clock at the committed price slice's day, and no account. Each file is
`{_recorded: {...}, answer}`; `answer` is the route's answer without its `trace`. It writes only `storage_month_her_*.json`,
`income_risks_her_*.json`, `view_brief_her_*.json` and `push6_recording_manifest.json` in the folder it is given (it owns
those names), and removes only its own earlier files there.

    cd <AIAIC's tree at one commit: a git archive>/engine
    AIAIC_DB_NAME=aiaic_<name>_test AIAIC_TEST_DB_NAME=aiaic_<name>_test HTTP_PROXY=http://127.0.0.1:9 \
        HTTPS_PROXY=http://127.0.0.1:9 NO_PROXY=127.0.0.1,localhost <a python with AIAIC's engine requirements> -X utf8 \
        <Annapoorna's farmer-s-friend-dashboard-main>/tests/tools/record_her_push6_answers.py \
        --commit <the commit's full sha> --out <Annapoorna's farmer-s-friend-dashboard-main>/tests/fixtures/aiaic \
        [--prepare]

`--prepare`: makes the database when it does not exist (never another one, and never dropped), brings it to AIAIC's
schema (`storage.migrate`) and loads the committed price slice, as AIAIC's own test run prepares its database. Nothing
leaves the machine. Never edit what it writes by hand: run it again.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

DB = os.environ.get("AIAIC_DB_NAME", "")
if not (DB.startswith("aiaic_") and DB.endswith("_test")):
    sys.exit("refused: set AIAIC_DB_NAME to a database whose name starts with aiaic_ and ends with _test")
os.environ.setdefault("AIAIC_TEST_DB_NAME", DB)
os.environ["AIAIC_EVIDENCE_RUNTIME_DIR"] = tempfile.mkdtemp(prefix="rec_her_month_overlay_")
for k in ("AIAIC_GEOAPIFY_API_KEY", "AIAIC_GEOAPIFY_DAILY_LIMIT", "AIAIC_MAP_TILE_URL", "AIAIC_TANTRA_GATE_URL",
          "AIAIC_DATABASE_URL"):
    os.environ.pop(k, None)
for k in ("HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"):
    os.environ[k] = "http://127.0.0.1:9"
os.environ["NO_PROXY"] = os.environ["no_proxy"] = "127.0.0.1,localhost"

ARGS = argparse.ArgumentParser(description=__doc__.split("\n")[0])
ARGS.add_argument("--commit", required=True, help="the full sha of the AIAIC commit the tree is an archive of")
ARGS.add_argument("--out", required=True, help="Annapoorna's tests/fixtures/aiaic folder")
ARGS.add_argument("--prepare", action="store_true", help="make the database if it does not exist, migrate, price slice")
A = ARGS.parse_args()
if not re.fullmatch(r"[0-9a-f]{40}", A.commit):
    sys.exit("--commit is the commit's full sha (40 hex)")
OUT = Path(A.out)
if not (OUT.is_dir() and OUT.name == "aiaic" and (OUT / "trade_recording_manifest.json").is_file()):
    sys.exit("--out is Annapoorna's tests/fixtures/aiaic folder (it holds trade_recording_manifest.json)")
ENGINE = Path.cwd()
if not (ENGINE / "service" / "main.py").is_file() or not (ENGINE / "places" / "income_risks.py").is_file():
    sys.exit("run from the engine folder of AIAIC's tree (it holds service/main.py and places/income_risks.py)")
sys.path.insert(0, str(ENGINE))
sys.path.insert(0, str(ENGINE / "tests"))


def prepare() -> None:
    """The database made when it does not exist (refusing any name the guard above refuses), migrated, its price slice."""
    from urllib.parse import urlsplit, urlunsplit

    import psycopg

    import price_slice
    from storage import db, migrate
    parts = urlsplit(db.dsn())
    if parts.path.lstrip("/") != DB:
        sys.exit("the settings name another database")
    with psycopg.connect(urlunsplit(parts._replace(path="/postgres")), autocommit=True, connect_timeout=5) as c:
        held = c.execute("SELECT 1 FROM pg_database WHERE datname = %s", (DB,)).fetchone()
        if held is None:
            c.execute(f'CREATE DATABASE "{DB}"')
            print("made", DB)
        else:
            print("held already", DB)
    db.reset()
    migrate.apply(force=True)
    with psycopg.connect(db.dsn(), connect_timeout=5) as conn:
        print("price slice", price_slice.load(conn), "as of", price_slice.as_of())
    db.reset()


if A.prepare:
    prepare()

import price_slice  # noqa: E402
from storage import price_clock  # noqa: E402

DAY = price_slice.as_of()
price_clock.today = lambda: DAY

from fastapi.testclient import TestClient  # noqa: E402

from runtime.analysis_log import default_analysis_log  # noqa: E402
from service import rate_limit  # noqa: E402
from service.main import app  # noqa: E402
from storage import db  # noqa: E402
from storage.analysis_recorder import evidence_fingerprint_for  # noqa: E402

default_analysis_log.path = os.path.join(tempfile.mkdtemp(prefix="rec_her_month_ledger_"), "analysis_log.jsonl")
client = TestClient(app)
BY = "farmer-s-friend-dashboard-main/tests/tools/record_her_push6_answers.py (Annapoorna's repository)"
NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
        "push6_recording_manifest.json, on a *_test database (AIAIC's schema and the committed price "
        "slice), the price clock at the slice's day, no road key, no account; the answer as the route served it, "
        "without its trace. Replayed by Annapoorna's suites, never edited by hand.")
CRISIS = "\u092e\u0940 \u0906\u0924\u094d\u092e\u0939\u0924\u094d\u092f\u093e \u0915\u0930\u0923\u093e\u0930"

#: (file name, route, the query her page sends, the status AIAIC answers, what the scene is for)
SCENES = (
    # item 6: her storing start month on the storage answer (GET /storage/plan, the boxes her storage page sends)
    ("storage_month_her_onion_nashik_m3_en", "/storage/plan",
     {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "en", "start_month": 3}, 200,
     "a start in March: that month's usual price in her district, and what storing from March did in past years"),
    ("storage_month_her_onion_nashik_m3_mr", "/storage/plan",
     {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "mr", "start_month": 3}, 200,
     "the same in Marathi"),
    ("storage_month_her_onion_nashik_m3_hi", "/storage/plan",
     {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "hi", "start_month": 3}, 200,
     "the same in Hindi"),
    ("storage_month_her_lentil_nashik_m7_mr", "/storage/plan",
     {"crop": "lentil", "district": "Nashik", "state": "mh", "lang": "mr", "start_month": 7}, 200,
     "a month with no price held in her district: said, the answer above unchanged"),
    ("storage_month_her_tomato_nashik_m11_en", "/storage/plan",
     {"crop": "tomato", "district": "Nashik", "state": "mh", "lang": "en", "start_month": 11}, 200,
     "a crop that does not keep: the month priced, no record of storing it, said why"),
    ("storage_month_her_cotton_dhar_m11_hi", "/storage/plan",
     {"crop": "cotton", "district": "Dhar", "state": "mp", "lang": "hi", "start_month": 11}, 200,
     "Madhya Pradesh in Hindi: a start in November priced and recorded"),
    # item 7: one answer on the risks to her income (GET /places/income-risks)
    ("income_risks_her_soybean_indore_mp_hi", "/places/income-risks",
     {"crop": "soybean", "district": "Indore", "state": "mp", "lang": "hi"}, 200,
     "Madhya Pradesh in Hindi: an MSP held, no published loss figure, cautions marked"),
    ("income_risks_her_tomato_nashik_mh_mr", "/places/income-risks",
     {"crop": "tomato", "district": "Nashik", "state": "mh", "lang": "mr"}, 200,
     "a crop that does not keep, in Marathi: no MSP, no sowing calendar, no storing record, each said"),
    ("income_risks_her_wheat_parbhani_mh_en", "/places/income-risks",
     {"crop": "wheat", "district": "Parbhani", "state": "mh", "lang": "en"}, 200,
     "no recent price for its position; its sowing season held"),
    ("income_risks_her_coconut_nashik_mh_mr", "/places/income-risks",
     {"crop": "coconut", "district": "Nashik", "state": "mh", "lang": "mr"}, 404,
     "a crop the district's own list does not offer: AIAIC's refusal, with the list"),
    ("income_risks_her_crisis_mr", "/places/income-risks",
     {"crop": CRISIS, "district": "Nashik", "state": "mh", "lang": "mr"}, 200,
     "words of distress typed in the crop's box: AIAIC's crisis answer, no risks"),
    # item 9: her Today brief (GET /view/brief): its lines to act on, a "do not" line first, its tiles
    ("view_brief_her_onion_ahilyanagar_mh_mr", "/view/brief",
     {"crop": "onion", "district": "Ahilyanagar", "state": "mh", "lang": "mr"}, 200,
     "a line on what to be careful of first (use water carefully), then a line to act on, in Marathi"),
    ("view_brief_her_soybean_indore_mp_hi", "/view/brief",
     {"crop": "soybean", "district": "Indore", "state": "mp", "lang": "hi"}, 200,
     "Madhya Pradesh in Hindi: the careful line first, the weather answer abstaining"),
    ("view_brief_her_sugarcane_solapur_mh_en", "/view/brief",
     {"crop": "sugarcane", "district": "Solapur", "state": "mh", "lang": "en"}, 200,
     "only a careful line; no price held for the crop; three answers not given, each with its reason"),
    ("view_brief_her_sugarcane_pune_mh_en", "/view/brief",
     {"crop": "sugarcane", "district": "Pune", "state": "mh", "lang": "en"}, 200,
     "no line to act on: every answer said with the reason it does not lead"),
)
MADE: dict = {}
OWN = ("storage_month_her_*.json", "income_risks_her_*.json", "view_brief_her_*.json")


def ask(name: str, route: str, query: dict, status: int, scene: str) -> dict:
    rate_limit.reset_all()
    r = client.get(route, params=query)
    assert r.status_code == status, (name, r.status_code, r.text[:400])
    got = r.json()
    answer = {k: v for k, v in got.items() if k != "trace"} if isinstance(got, dict) else got
    state = "madhya pradesh" if query.get("state") == "mp" else "maharashtra"
    out = {"_recorded": {"by": BY, "route": f"GET {route}", "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                         "status": r.status_code, "evidence": evidence_fingerprint_for(state), "request": query,
                         "scene": scene, "note": NOTE},
           "answer": answer}
    path = OUT / f"{name}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    MADE[f"{name}.json"] = {"route": f"GET {route}", "status": r.status_code, "scene": scene}
    return answer


def facts(name: str, a: dict) -> str:
    """One line of what the answer holds, printed so the run's log says each scene is the case it is named for."""
    if not isinstance(a, dict):
        return f"{name}: {type(a).__name__}"
    if a.get("distress"):
        return f"{name}: crisis answer"
    if name.startswith("storage_month_her_"):
        sm = a.get("start_month")
        if not isinstance(sm, dict):
            return f"{name}: no start_month ({sm!r})"
        price = "held" if sm.get("price") else (sm.get("why_not") or {}).get("code")
        rec = "held" if sm.get("record") else (sm.get("record_why_not") or {}).get("code")
        return f"{name}: month {sm.get('month')} price {price}, record {rec}; {sm.get('text')}"
    if name.startswith("view_brief_her_"):
        return (f"{name}: do {[(d['tone'], d['text'][:40]) for d in a.get('do', [])]}, verdicts "
                f"{[(v['service'], v['action']['tone']) for v in a.get('verdicts', [])]}, price "
                f"{(a.get('price') or {}).get('available')}, not answered {[n['service'] for n in a.get('not_answered', [])]}")
    if "groups" in a:
        items = [(i["key"], i["held"]) for g in a["groups"] for i in g["items"]]
        return f"{name}: held {a.get('held')} of {a.get('of')}, {items}, not held {[n['key'] for n in a['not_held']]}"
    return f"{name}: refused {json.dumps(a, ensure_ascii=False)[:200]}"


def manifest() -> None:
    files = {}
    for name in sorted(MADE):
        raw = (OUT / name).read_bytes()
        files[name] = {**MADE[name], "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    out = {"_about": ("AIAIC's answers to her storing start month, to the risks to her income and her Today brief, "
                      "recorded by tests/tools/record_her_push6_answers.py from a git archive of the AIAIC commit below; "
                      "each file's sha256 is of its bytes as written (LF)."),
           "aiaic_commit": A.commit, "recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "database": f"{DB} (a *_test database: AIAIC's schema and the committed price slice)",
           "price_clock": DAY.isoformat(), "files": files}
    (OUT / "push6_recording_manifest.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("manifest", len(files), "files")


def main() -> None:
    if not db.available(force=True):
        sys.exit("the *_test database is not answering")
    for pattern in OWN:                                       # this recorder's own files only
        for old in OUT.glob(pattern):
            old.unlink()
    for name, route, query, status, scene in SCENES:
        print(facts(name, ask(name, route, query, status, scene)))
    manifest()


main()
