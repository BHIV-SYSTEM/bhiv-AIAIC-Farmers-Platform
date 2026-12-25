"""RECORD AIAIC'S ANSWERS TO "WHERE SHOULD I SELL?", AS ANNAPOORNA'S WHERE-TO-SELL PAGE READS THEM (push 5, 24 Dec 2026).

WHY THIS FILE: Annapoorna's suites replay real answers of AIAIC's real routes (`tests/fixtures/aiaic/`). Her where-to-sell
page (`/sell-where`) reads AIAIC's `POST /farmer/sell-where` and draws its `short_list` (AIAIC's push 5: only the mandis
worth her trip, the rule and its cut-off, the full list one tap away, the day's chart, the trade-off). AIAIC's own
recordings of that route (`aiaic-frontend/src/test/recorded/sell_where_*.json`) hold English and Marathi only, and none
of the cases her page must draw: Hindi, a nearer mandi with no price that day, the engine's break-even lines, the answer's
mandi differing from the mandi that leaves her the most, her own quantity, a crisis; and, since push 5's check (24 Dec
2026), her taluka (the list then measures from its main town and says so), an answer whose own mandi leaves her nothing
after the trip (AIAIC says so first), and her limit widened from the page's one button when no mandi within it reported
(AIAIC's `radius_km`); and, since push 6 (25 Dec 2026), the day's price set beside her district's and her state's
averages (AIAIC's `price_context`, item 2): a district whose prices are one mandi's (Akola; Bhopal in Hindi), and one
whose own mandis gave no price in the window (Palghar, in Marathi: the district's figures withheld and said). This
recorder records those THE SAME
WAY AIAIC's re-recorder does (`reports/handover_tools/rerecord_named_answers.py`): AIAIC's real route in-process
(FastAPI's TestClient), from a `git archive` of one AIAIC commit, on a *_test database, with an empty evidence overlay, the
decision ledger in a scratch file, no Geoapify key (AIAIC's trip estimate is the straight line x 1.3), a dead proxy, the
price clock at the committed price slice's day, and no account (the route's user is optional; a signed-in farmer gets
the same answer, and only AIAIC's own record of it differs). Each file is `{_recorded: {...}, answer}`; `answer` is the
route's answer without its `trace` (as AIAIC's re-recorder keeps it). It writes only `sell_where_her_*.json` and
`sell_where_recording_manifest.json` in the folder it is given (it owns those names), and removes only its own earlier
`sell_where_her_*.json` files there.

    cd <AIAIC's tree at one commit: a git archive>/engine
    AIAIC_DB_NAME=aiaic_<name>_test AIAIC_TEST_DB_NAME=aiaic_<name>_test HTTP_PROXY=http://127.0.0.1:9 \
        HTTPS_PROXY=http://127.0.0.1:9 NO_PROXY=127.0.0.1,localhost <a python with AIAIC's engine requirements> -X utf8 \
        <Annapoorna's farmer-s-friend-dashboard-main>/tests/tools/record_her_sell_where_answers.py \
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
os.environ["AIAIC_EVIDENCE_RUNTIME_DIR"] = tempfile.mkdtemp(prefix="rec_her_sell_overlay_")
for k in ("AIAIC_GEOAPIFY_API_KEY", "AIAIC_GEOAPIFY_DAILY_LIMIT", "AIAIC_MAP_TILE_URL", "AIAIC_TANTRA_GATE_URL",
          "AIAIC_SELL_CUT_OFF_PCT", "AIAIC_SELL_TRIP_QUINTALS", "AIAIC_DATABASE_URL"):
    os.environ.pop(k, None)                       # AIAIC's own defaults: the 5% cut-off, a 10-quintal trip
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
if not (ENGINE / "service" / "main.py").is_file() or not (ENGINE / "costs" / "short_list.py").is_file():
    sys.exit("run from the engine folder of AIAIC's tree (it holds service/main.py and costs/short_list.py)")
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

default_analysis_log.path = os.path.join(tempfile.mkdtemp(prefix="rec_her_sell_ledger_"), "analysis_log.jsonl")
client = TestClient(app)
ROUTE = "/farmer/sell-where"
BY = "farmer-s-friend-dashboard-main/tests/tools/record_her_sell_where_answers.py (Annapoorna's repository)"
NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
        "sell_where_recording_manifest.json, on a *_test database (AIAIC's schema and the committed price slice), the "
        "price clock at the slice's day, no road key (AIAIC's trip estimate: the straight line x 1.3), no account; the "
        "answer as the route served it, without its trace. Replayed by Annapoorna's suites, never edited by hand.")

#: (file name after `sell_where_her_`, the request her page sends, what the scene is for)
SCENES = (
    ("onion_nashik_en", {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "en"},
     "her page's first answer: a few mandis listed, most held back, her nearest mandi named"),
    ("onion_nashik_mr", {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "mr"},
     "the same answer in Marathi"),
    ("onion_nashik_hi", {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "hi"},
     "the same answer in Hindi"),
    ("onion_nashik_25q_en", {"crop": "onion", "district": "Nashik", "state": "mh", "quantity_q": 25, "lang": "en"},
     "her own quantity (25 quintals): what she keeps is worked out for it, not assumed"),
    ("onion_dhule_mr", {"crop": "onion", "district": "Dhule", "state": "mh", "lang": "mr"},
     "a nearer mandi with no price that day for this variety (the chart says it, no dot), the engine's break-even lines"),
    ("onion_ahilyanagar_en", {"crop": "onion", "district": "Ahilyanagar", "state": "mh", "lang": "en"},
     "a market where many mandis pay alike: more listed, the engine's break-even lines"),
    ("soybean_betul_hi", {"crop": "soybean", "district": "Betul", "state": "mp", "lang": "hi"},
     "Madhya Pradesh in Hindi: a nearer mandi that reported only on another day"),
    ("onion_sambhajinagar_en", {"crop": "onion", "district": "Chhatrapati Sambhajinagar", "state": "mh", "lang": "en"},
     "the answer's mandi (prices compared) differs from the mandi that leaves her the most after AIAIC's trip estimate"),
    ("banana_nanded_en", {"crop": "banana", "district": "Nanded", "state": "mh", "lang": "en"},
     "no mandi within her limit reported a price: no list, AIAIC's reason"),
    # push 5's check (24 Dec 2026): P5-1 her taluka, P5-2 the answer's mandi leaves her nothing, P5-6 her limit widened
    ("onion_nashik_niphad_en", {"crop": "onion", "district": "Nashik", "state": "mh", "taluka": "Niphad", "lang": "en"},
     "her taluka given (Niphad): the list measures from its main town, its nearest mandi Lasalgaon's, the start said"),
    ("onion_nashik_niphad_mr", {"crop": "onion", "district": "Nashik", "state": "mh", "taluka": "Niphad", "lang": "mr"},
     "the same in Marathi: the start said with the taluka's own name"),
    ("tomato_nashik_1q_en", {"crop": "tomato", "district": "Nashik", "state": "mh", "quantity_q": 1, "lang": "en"},
     "one quintal: no mandi leaves her anything after AIAIC's trip estimate, the answer's own mandi included; said first"),
    ("tomato_nashik_2q_mr", {"crop": "tomato", "district": "Nashik", "state": "mh", "quantity_q": 2, "lang": "mr"},
     "two quintals, in Marathi: the answer's own mandi leaves her nothing while another leaves her something"),
    ("banana_nanded_mr", {"crop": "banana", "district": "Nanded", "state": "mh", "lang": "mr"},
     "no mandi within her limit reported a price, in Marathi: the nearest that did, and the one wider limit offered"),
    ("banana_nanded_250_en", {"crop": "banana", "district": "Nanded", "state": "mh", "radius_km": 250, "lang": "en"},
     "her limit widened to 250 km by the page's one button: the nearest mandi that reported is compared"),
    # push 6 (25 Dec 2026), item 2: the day's price beside her district's and her state's averages (`price_context`)
    ("onion_akola_en", {"crop": "onion", "district": "Akola", "state": "mh", "lang": "en"},
     "her district's prices are one mandi's: the district's average, high and low said to be that mandi's"),
    ("onion_bhopal_hi", {"crop": "onion", "district": "Bhopal", "state": "mp", "lang": "hi"},
     "Madhya Pradesh in Hindi: her district's prices one mandi's, her state's many mandis'"),
    ("onion_palghar_mr", {"crop": "onion", "district": "Palghar", "state": "mh", "lang": "mr"},
     "no price from her district's own mandis in the window: the district's figures withheld and said, no months held"),
    ("crisis_mr", {"crop": "onion", "district": "Nashik", "state": "mh", "lang": "mr",
                   "message": "\u092e\u0940 \u0906\u0924\u094d\u092e\u0939\u0924\u094d\u092f\u093e \u0915\u0930\u0923\u093e\u0930"},
     "words of distress with the question: AIAIC's crisis answer, no advice"),
)
MADE: dict = {}


def ask(name: str, body: dict, scene: str) -> dict:
    rate_limit.reset_all()
    r = client.post(ROUTE, json=body)
    assert r.status_code == 200, (name, r.status_code, r.text[:400])
    answer = {k: v for k, v in r.json().items() if k != "trace"}
    state = "madhya pradesh" if body.get("state") == "mp" else "maharashtra"
    out = {"_recorded": {"by": BY, "route": f"POST {ROUTE}", "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                         "status": r.status_code, "evidence": evidence_fingerprint_for(state), "request": body,
                         "scene": scene, "note": NOTE},
           "answer": answer}
    path = OUT / f"sell_where_her_{name}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    MADE[f"sell_where_her_{name}.json"] = {"route": f"POST {ROUTE}", "status": r.status_code, "scene": scene}
    return answer


def facts(name: str, a: dict) -> str:
    """One line of what the answer holds, printed so the run's log says each scene is the case it is named for."""
    if a.get("distress"):
        return f"{name}: crisis answer"
    sl = a.get("short_list")
    if not a.get("available"):
        near = [(r.get("mandi"), r.get("km")) for r in (a.get("beyond_radius") or [])]
        return f"{name}: not available ({a.get('reason_code')}), limit {a.get('limit_km')} km, nearest that did {near}"
    if not sl:
        return f"{name}: available, no short list ({a.get('short_list_error')})"
    missing = [p["missing"] for p in sl["chart"]["nearby"] if p.get("missing")]
    trade = [t["code"] for t in sl["trade_off"]]
    pc = a.get("price_context")
    pools = ("none: " + str(a.get("price_context_error")) if not isinstance(pc, dict) else " ".join(
        f"{s} {pc[s]['available']}/{pc[s].get('reason_code')}/{pc[s]['mandis']} mandis" for s in ("district", "state"))
        + f" history {bool((pc.get('history') or {}).get('held'))}")
    return (f"{name}: prices beside {pools}; listed {sl['counts']['listed']} of {sl['counts']['full']}, rule {sl['rule']['code']}, best "
            f"{sl['best']}, answer's mandi {sl['aiaic_choice']}, nearest {(sl.get('nearest') or {}).get('mandis')}, "
            f"start {(sl.get('start') or {}).get('code')}, limit {a.get('limit_km')} km, basis {sl['keep']['basis']} "
            f"{sl['keep']['quantity_q']} q, missing {missing}, trade {trade}, engine "
            f"{a['engine']['recommendation']} abstained={a['engine']['abstained']}")


def manifest() -> None:
    files = {}
    for name in sorted(MADE):
        raw = (OUT / name).read_bytes()
        files[name] = {**MADE[name], "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    out = {"_about": ("AIAIC's answers to her where-to-sell question, recorded by "
                      "tests/tools/record_her_sell_where_answers.py from a git archive of the AIAIC commit below; each "
                      "file's sha256 is of its bytes as written (LF)."),
           "aiaic_commit": A.commit, "recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "database": f"{DB} (a *_test database: AIAIC's schema and the committed price slice)",
           "price_clock": DAY.isoformat(), "files": files}
    (OUT / "sell_where_recording_manifest.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n",
                                                             encoding="utf-8", newline="\n")
    print("manifest", len(files), "files")


def main() -> None:
    if not db.available(force=True):
        sys.exit("the *_test database is not answering")
    for old in OUT.glob("sell_where_her_*.json"):              # this recorder's own files only
        old.unlink()
    for name, body, scene in SCENES:
        print(facts(name, ask(name, body, scene)))
    manifest()


main()
