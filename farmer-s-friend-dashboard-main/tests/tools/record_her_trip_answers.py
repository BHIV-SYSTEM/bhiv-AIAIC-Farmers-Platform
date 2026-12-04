"""RECORD AIAIC'S ANSWERS TO A FARMER'S OWN TRIP, AS ANNAPOORNA'S TRIP STEPS READ THEM (29 Nov 2026; lane A2b, item 1;
her LOT's own trip and the practice Pay with no sentence since 3 Dec 2026, lane A3; her lot's trip to a WDRA warehouse, an
offer held while her lot's trip carries it and her notices after her lot's withdrawal since the same day, lane A3's builder 3).

WHY THIS FILE: Annapoorna's suites replay real answers of AIAIC's real routes (`tests/fixtures/aiaic/`). AIAIC's own
recorders record the trips as AIAIC's team, a buyer and a transporter read them (AIAIC's
`reports/handover_tools/record_transport_answers.py`), none as the farmer who asked reads her own: her trips in
`GET /farmer/trade` (`trips`), her ask (route 20), her "Pay" (route 21), her "I handed it over" (route 22), her call-off
(route 31) and her `trade_trip` notices. This recorder records those THE SAME WAY AIAIC's recorders do: AIAIC's real routes
in-process (FastAPI's TestClient), from a `git archive` of one AIAIC commit, on a *_test database, in a workspace of its
own (`rec-her-trip`, emptied first and after), with practice accounts and records only (real trips stay off:
`AIAIC_TRANSPORT_REAL_APPROVED` unset), Cashfree stood in for on this machine (AIAIC's `engine/tests/cashfree_standin.py`,
test-only keys, its sandbox; one read with its production settings, no call made), no road key (the straight line x 1.3),
the price clock at the committed price slice's day, AIAIC's own test kits making the people and the orders
(`payout_test_kit`, `trip_test_kit`). Each file is `{_recorded: {...}, answer}`, where `_recorded.scene` names the trip
and the order the answer is about. A phone number typed on a practice trip is kept out of the recording (only that one
was sent). It writes only `trip_her_*.json` and `trip_recording_manifest.json` in the folder it is given (it owns those
names), and removes only its own earlier `trip_her_*.json` files there.

    cd <AIAIC's tree at one commit: a git archive>/engine
    AIAIC_DB_NAME=aiaic_<name>_test AIAIC_TEST_DB_NAME=aiaic_<name>_test <a python with AIAIC's engine requirements> \
        <Annapoorna's farmer-s-friend-dashboard-main>/tests/tools/record_her_trip_answers.py \
        --commit <the commit's full sha> --out <Annapoorna's farmer-s-friend-dashboard-main>/tests/fixtures/aiaic \
        [--prepare]

`--prepare`: makes the database when it does not exist (never another one, and never dropped), brings it to AIAIC's
schema (`storage.migrate`) and loads the committed price slice, as AIAIC's own test run prepares its database. Run it
with every proxy at a dead local port (`HTTP_PROXY=http://127.0.0.1:9`, `HTTPS_PROXY` the same, `NO_PROXY=127.0.0.1,
localhost`): nothing leaves the machine. Never edit what it writes by hand: run it again.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

DB = os.environ.get("AIAIC_DB_NAME", "")
if not (DB.startswith("aiaic_") and DB.endswith("_test")):
    sys.exit("refused: set AIAIC_DB_NAME to a database whose name starts with aiaic_ and ends with _test")
os.environ.setdefault("AIAIC_TEST_DB_NAME", DB)
os.environ["AIAIC_JWT_SECRET"] = "a-recording-only-signing-key-not-a-real-one"
TENANT = "rec-her-trip"
os.environ["AIAIC_TRADE_FARMER_TENANT"] = TENANT
for k in ("AIAIC_GEOAPIFY_API_KEY", "AIAIC_TANTRA_GATE_URL", "AIAIC_CASHFREE_ENV", "AIAIC_CASHFREE_LIVE_APPROVED",
          "AIAIC_CASHFREE_WEBHOOK_SECRET", "AIAIC_TRANSPORT_REAL_APPROVED", "AIAIC_CONTACT_REAL_ORDERS_APPROVED",
          "AIAIC_DATABASE_URL"):
    os.environ.pop(k, None)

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
if not (ENGINE / "service" / "main.py").is_file() or not (ENGINE / "tests" / "trip_test_kit.py").is_file():
    sys.exit("run from the engine folder of AIAIC's tree (it holds service/main.py and tests/trip_test_kit.py)")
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

from cashfree_standin import CashfreeStandIn  # noqa: E402

STAND = CashfreeStandIn()
SPLIT = {"AIAIC_PLATFORM_FEE_BPS": "200", "AIAIC_PLATFORM_FEE_PAYER": "split"}
SANDBOX = {**STAND.settings(), **SPLIT}
for k, v in SANDBOX.items():
    os.environ[k] = v

import payout_test_kit as kit  # noqa: E402
import trip_test_kit as K  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from service.main import app  # noqa: E402
from storage import db  # noqa: E402
from trade import trip_links  # noqa: E402

client = TestClient(app)
BY = "farmer-s-friend-dashboard-main/tests/tools/record_her_trip_answers.py (Annapoorna's repository)"
NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
        "trip_recording_manifest.json, on a *_test database, in the workspace rec-her-trip: practice farmers, a practice "
        "buyer and practice transporters (rehearsal data; real trips off), Cashfree stood in for on the recording machine "
        "(its sandbox, test-only keys), no road key (the straight line x 1.3), the price clock at the committed price "
        "slice's day. Replayed by Annapoorna's suites, never edited by hand.")
LIVE_NOTE = (" Read once with the Cashfree stand-in's PRODUCTION settings (the live server's keys and the owner's live "
             "approval, test-only key strings): no call was made to it, as a read makes none.")
#: A phone's value never goes into a recording (only that one was sent)
NOT_KEPT = ("phone",)
#: The sentence's version this recorder sends where it means to send none AIAIC holds (her practice press, item 1)
NO_SENTENCE = "practice"


class Env:
    """What AIAIC's test kits set their settings with (`setenv`, `delenv`)."""

    @staticmethod
    def setenv(k: str, v: str) -> None:
        os.environ[k] = v

    @staticmethod
    def delenv(k: str, raising: bool = True) -> None:
        os.environ.pop(k, None)


W: dict = {"tenant": TENANT, "names": []}
MADE: dict = {}


def _empty() -> None:
    """Every record of the workspace (the trips' tables first, as the trip kit's own cleanup), then its accounts."""
    gone = db.query("SELECT user_id FROM trade_partner WHERE tenant_id = %s", (TENANT,))
    K.cleanup(W)
    db.execute("DELETE FROM trade_partner WHERE tenant_id = %s", (TENANT,))
    for r in gone:
        db.execute("DELETE FROM trade_idempotency WHERE actor_user_id = %s", (r["user_id"],))
        db.execute("DELETE FROM app_user WHERE user_id = %s", (r["user_id"],))


def kept(request: dict) -> dict:
    body = request.get("body")
    if not isinstance(body, dict) or not any(k in body for k in NOT_KEPT):
        return request
    return {**request, "body": {k: v for k, v in body.items() if k not in NOT_KEPT}, "phone_sent": True}


def save(name: str, route: str, request: dict, r, scene: dict, note: str = NOTE) -> dict:
    assert name.startswith("trip_her_"), name
    out = {"_recorded": {"by": BY, "route": route, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                         "status": r.status_code, "request": kept(request), "scene": scene, "note": note},
           "answer": r.json()}
    path = OUT / f"{name}.json"
    path.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    MADE[name] = {"route": route, "status": r.status_code, "scene": scene}
    print("kept", name, r.status_code)
    return out["answer"]


def get(name: str, path: str, token: str, scene: dict, note: str = NOTE) -> dict:
    r = client.get(path, headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200, (path, r.status_code, r.text[:300])
    return save(name, f"GET {path}", {"params": {}}, r, scene, note)


def post(name: str, token: str, path: str, route: str, body: dict, status: int, scene: dict) -> dict:
    r = client.post(path, headers=kit.headers(token), json=body)
    assert r.status_code == status, (path, r.status_code, r.text[:600])
    return save(name, f"POST {route}", {"body": body}, r, scene)


def send(token: str, path: str, body: dict, status: int) -> dict:
    r = client.post(path, headers=kit.headers(token), json=body)
    assert r.status_code == status, (path, r.status_code, r.text[:600])
    return r.json()


def world() -> None:
    people = kit.make_people(Env, TENANT)
    W.update({"names": list(people["names"]), "admin": people["admin"], "reviewer": people["reviewer"],
              "admin_id": people["admin_id"]})
    W["f1"] = {"name": people["farmer_name"], "user_id": people["farmer_id"], "token": people["farmer"]}
    W["f2"] = K.farmer(client, W)
    W["b1"] = K.buyer(client, W, "Roadside Traders (test)")
    W["t1"] = K.partner(client, W, "transporter", "Firstroute Carriers (test)")
    W["t2"] = K.partner(client, W, "transporter", "Secondroute Carriers (test)")


ASK = "/farmer/trade/trips"
WORD = "/farmer/trade/trips/{trip_id}/word"
PAY = "/farmer/trade/trips/{trip_id}/pay"


def her_trip(f: dict, scene: str) -> dict:
    """Her order (she delivers, by its terms) and the trip she asks for it."""
    o = K.order(client, W, f, W["b1"])
    trip = send(f["token"], ASK, {"order_id": o["order_id"], "wanted_on": K.day(3)}, 201)["trip"]
    return {"order_id": o["order_id"], "trip_id": trip["trip_id"], "trip": trip, "scene": scene}


def sc(t: dict, what: str) -> dict:
    return {"trip_id": t["trip_id"], "order_id": t["order_id"], "what": what}


def manifest() -> None:
    files = {}
    for name in sorted(MADE):
        raw = (OUT / f"{name}.json").read_bytes()
        files[f"{name}.json"] = {**MADE[name], "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    out = {"_about": ("AIAIC's answers to a farmer's own trip, recorded by "
                      "tests/tools/record_her_trip_answers.py from a git archive of the AIAIC commit below; each "
                      "file's sha256 is of its bytes as written (LF)."),
           "aiaic_commit": A.commit, "recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "database": f"{DB} (a *_test database: AIAIC's schema and the committed price slice)",
           "phone_notice_version": trip_links.PHONE_NOTICE["version"], "files": files}
    (OUT / "trip_recording_manifest.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n",
                                                       encoding="utf-8", newline="\n")
    print("manifest", len(files), "files")


def main() -> None:
    if not db.available(force=True):
        sys.exit("the *_test database is not answering")
    for old in OUT.glob("trip_her_*.json"):                      # this recorder's own files only
        old.unlink()
    _empty()
    world()
    f1, f2, b1, t1, t2 = W["f1"], W["f2"], W["b1"], W["t1"], W["t2"]
    V = trip_links.PHONE_NOTICE["version"]

    # ------------------------------------------------------------- her ask (route 20): made, again, refused, the other side
    o = K.order(client, W, f1, b1)                                # she delivers, by its terms
    a = post("trip_her_ask_answer", f1["token"], ASK, ASK, {"order_id": o["order_id"], "wanted_on": K.day(3)}, 201,
             {"order_id": o["order_id"], "what": "her ask, made"})
    a = {"order_id": o["order_id"], "trip_id": a["trip_id"], "trip": a["trip"]}
    post("trip_her_ask_already", f1["token"], ASK, ASK, {"order_id": a["order_id"], "wanted_on": K.day(3)}, 200,
         sc(a, "her ask again: the trip she asked already"))
    lone = K.order(client, W, f1, b1)                             # an order she delivers, no trip asked
    post("trip_her_ask_day_refused", f1["token"], ASK, ASK, {"order_id": lone["order_id"], "wanted_on": K.day(400)},
         422, {"order_id": lone["order_id"], "what": "a day past the days the owner set"})
    bc = K.order(client, W, f1, b1, terms="buyer_collects")
    post("trip_her_ask_buyer_collects", f1["token"], ASK, ASK, {"order_id": bc["order_id"], "wanted_on": K.day(3)}, 409,
         {"order_id": bc["order_id"], "what": "an order the buyer collects"})
    bc2 = K.order(client, W, f1, b1, terms="buyer_collects")      # the buyer asked its trip first
    its = send(b1["token"], "/buyer/trips", {"order_id": bc2["order_id"], "wanted_on": K.day(4)}, 201)
    post("trip_her_ask_other_side", f1["token"], ASK, ASK, {"order_id": bc2["order_id"], "wanted_on": K.day(3)}, 200,
         {"trip_id": its["trip_id"], "order_id": bc2["order_id"], "what": "the buyer's trip on her order"})
    get("trip_her_mine_requested", "/farmer/trade", f1["token"], {
        **sc(a, "asked: AIAIC's estimate, the price not confirmed"), "lone_order_id": lone["order_id"],
        "buyer_collects_order_id": bc["order_id"], "other_side_trip_id": its["trip_id"]})

    # ---------------------------------------------- the team confirms her price, asks a transporter, the transporter's yes
    tid = a["trip_id"]
    pay = f"/farmer/trade/trips/{tid}/pay"
    K.confirm(client, W, a["trip"], price_confirmed=True)
    get("trip_her_mine_confirmed", "/farmer/trade", f1["token"], sc(a, "the price confirmed; no transporter asked"))
    K.assign(client, W, tid, t1)
    get("trip_her_mine_asked", "/farmer/trade", f1["token"], sc(a, "a transporter asked; its yes waited for"))
    post("trip_her_pay_before_yes", f1["token"], pay, PAY, {"notice_version": V, "shown_in": "en"}, 409,
         sc(a, "her Pay before the transporter's yes"))
    K.yes(client, t1, tid)
    get("trip_her_mine_assigned", "/farmer/trade", f1["token"], sc(a, "the transporter's yes: her Pay"))

    # --------------------------------------- her Pay (route 21): a phone on a practice trip, no sentence's version, her press
    post("trip_her_pay_phone_refused", f1["token"], pay, PAY,
         {"notice_version": V, "shown_in": "en", "phone": "9876501234"}, 422, sc(a, "a phone typed on a practice trip"))
    post("trip_her_pay_notice_unknown", f1["token"], pay, PAY, {"notice_version": NO_SENTENCE, "shown_in": "en"}, 409,
         sc(a, "a press with no sentence's version AIAIC holds"))
    made = post("trip_her_pay_answer", f1["token"], pay, PAY, {"notice_version": V, "shown_in": "en"}, 200,
                sc(a, "her press: her link made"))
    post("trip_her_pay_again", f1["token"], pay, PAY, {"notice_version": V, "shown_in": "en"}, 200,
         sc(a, "her press again: the link made already"))
    get("trip_her_mine_link_made", "/farmer/trade", f1["token"], sc(a, "her link made, not paid"))

    # ----------------------------------------------------------------------- Cashfree's verified word: paid
    link = (made.get("link") or {}).get("attempt_id") or db.query_one(
        "SELECT attempt_id FROM trade_trip_link WHERE trip_id = %s ORDER BY attempt DESC LIMIT 1", (tid,))["attempt_id"]
    STAND.pay(link)
    hook = CashfreeStandIn.send_gateway(client, STAND.payment_event(link)).json()
    assert hook.get("applied") is True and hook.get("status") == "paid", hook
    get("trip_her_mine_paid", "/farmer/trade", f1["token"], sc(a, "paid by Cashfree's verified word"))

    # ------------------------- the transporter's pickup, her "I handed it over" (route 22), her call-off after the pickup
    send(t1["token"], f"/partner/orders/{a['order_id']}/steps",
         {"stage": "pickup", "status": "done", "detail": {"quantity_q": 20}}, 201)
    get("trip_her_mine_picked_up", "/farmer/trade", f1["token"], sc(a, "the transporter's pickup recorded"))
    word = f"/farmer/trade/trips/{tid}/word"
    post("trip_her_handed_over", f1["token"], word, WORD, {"word": "handed_over"}, 201, sc(a, "her word"))
    post("trip_her_handed_over_again", f1["token"], word, WORD, {"word": "handed_over"}, 200, sc(a, "her word again"))
    off = "/farmer/trade/trips/{trip_id}/call-off"
    post("trip_her_call_off_picked_up", f1["token"], f"/farmer/trade/trips/{tid}/call-off", off,
         {"reason_code": "not_needed_now"}, 409, sc(a, "her call-off after the pickup"))

    # ----------------------------------------------------------- the team calls one of her trips off (she is told)
    e = her_trip(f1, "called off by AIAIC's team")
    send(W["admin"], f"/trade/trips/{e['trip_id']}/call-off", {"tenant_id": TENANT, "reason_code": "no_transporter"}, 200)
    get("trip_her_notices", "/notifications", f1["token"], {**sc(a, "her trip's notices: confirmed, the yes, paid"),
                                                           "called_off_trip_id": e["trip_id"]})
    get("trip_her_mine_last", "/farmer/trade", f1["token"], {**sc(a, "picked up, her word said"),
                                                            "called_off_trip_id": e["trip_id"]})

    # --------------------------------------------- her own call-off (route 31): before any yes, and after the yes
    c = her_trip(f2, "her call-off before any yes")
    post("trip_her_call_off_answer", f2["token"], f"/farmer/trade/trips/{c['trip_id']}/call-off", off,
         {"reason_code": "found_my_own"}, 200, sc(c, "her call-off before any transporter's yes"))
    d = her_trip(f2, "her call-off after the yes")
    K.confirm(client, W, d["trip"], price_confirmed=True)
    K.assign(client, W, d["trip_id"], t2)
    K.yes(client, t2, d["trip_id"])
    post("trip_her_call_off_asked", f2["token"], f"/farmer/trade/trips/{d['trip_id']}/call-off", off,
         {"reason_code": "price_too_high"}, 202, sc(d, "her call-off after the transporter's yes"))
    get("trip_her_mine_called_off", "/farmer/trade", f2["token"], {**sc(c, "called off by her"),
                                                                  "asked_of_the_team_trip_id": d["trip_id"]})

    # ------------------------------ on a production server (Cashfree's live keys, the owner's approval): no practice Pay
    live = {**STAND.settings(live=True), **SPLIT}
    try:
        for k in STAND.unset():
            os.environ.pop(k, None)
        for k, v in live.items():
            os.environ[k] = v
        get("trip_her_mine_production", "/farmer/trade", f2["token"],
            sc(d, "a practice trip after the yes, on a production server"), NOTE + LIVE_NOTE)
    finally:
        for k in live:
            os.environ.pop(k, None)
        for k, v in SANDBOX.items():
            os.environ[k] = v

    # ------------------------- HER LOT'S OWN TRIP (route 20 with her lot and where it goes: lane R7 of AIAIC, 2 Dec 2026;
    # recorded here since 3 Dec 2026, lane A3): asked, again, refused by AIAIC's lists and its days, the mandis her ask
    # offers, the transporter's yes, her practice Pay with no sentence (route 21 since AIAIC's lane D2: one request), her
    # "It arrived" before and after the pickup, a problem on the road, her notices, her lot withdrawn with its live trip
    lot = K.her_lot(client, f1, q=12)
    LOT = {"listing_id": lot, "to": K.TO_MANDI, "wanted_on": K.day(3)}
    la = post("trip_her_lot_ask_answer", f1["token"], ASK, ASK, LOT, 201,
              {"listing_id": lot, "what": "her lot's trip, asked"})
    lt = {"trip_id": la["trip_id"], "order_id": "", "listing_id": lot}
    lsc = lambda what: {"trip_id": lt["trip_id"], "listing_id": lot, "what": what}  # noqa: E731
    post("trip_her_lot_ask_already", f1["token"], ASK, ASK, LOT, 200, lsc("her lot's ask again: the trip she asked"))
    lot2 = K.her_lot(client, f2, q=8)
    for name, to, status, what in (
            ("trip_her_lot_ask_mandi_not_held", {"kind": "mandi", "name": "No Such Mandi"}, 422, "a mandi AIAIC lists none of"),
            ("trip_her_lot_ask_mandi_ambiguous", {"kind": "mandi", "name": "Ramnagar APMC"}, 409,
             "a mandi name AIAIC lists twice")):
        post(name, f2["token"], ASK, ASK, {"listing_id": lot2, "to": to, "wanted_on": K.day(3)}, status,
             {"listing_id": lot2, "what": what})
    post("trip_her_lot_ask_day_refused", f2["token"], ASK, ASK,
         {"listing_id": lot2, "to": K.TO_MANDI, "wanted_on": K.day(400)}, 422,
         {"listing_id": lot2, "what": "a day past the days the owner set"})
    near = client.get("/transport/nearby-mandis", params={"state": "mh", "district": "Nashik", "limit": 8},
                      headers={"Authorization": f"Bearer {f1['token']}"})
    assert near.status_code == 200, near.text[:300]
    save("trip_her_lot_nearby", "GET /transport/nearby-mandis",
         {"params": {"state": "mh", "district": "Nashik", "limit": 8}}, near,
         {"listing_id": lot, "what": "the mandis nearest her lot's district, her ask's places"})
    get("trip_her_lot_mine_requested", "/farmer/trade", f1["token"], lsc("her lot's trip asked: AIAIC's estimate"))
    ltid = lt["trip_id"]
    lword = f"/farmer/trade/trips/{ltid}/word"
    K.confirm(client, W, la["trip"], price_confirmed=True)
    K.assign(client, W, ltid, t1)
    post("trip_her_lot_arrived_before_yes", f1["token"], lword, WORD, {"word": "arrived"}, 409,
         lsc("her It arrived before the transporter's yes"))
    K.yes(client, t1, ltid)
    get("trip_her_lot_mine_assigned", "/farmer/trade", f1["token"], lsc("the transporter's yes on her lot's trip"))
    post("trip_her_pay_practice_no_version", f1["token"], f"/farmer/trade/trips/{ltid}/pay", PAY, {}, 200,
         lsc("her practice Pay with no sentence's version and no language: taken at once"))
    post("trip_her_lot_arrived_before_pickup", f1["token"], lword, WORD, {"word": "arrived"}, 201,
         lsc("her It arrived before any pickup: her word only"))
    send(W["admin"], f"/trade/trips/{ltid}/steps", {"tenant_id": TENANT, "stage": "pickup", "status": "done",
                                                    "evidence_kind": "operator_observed"}, 201)
    get("trip_her_lot_mine_picked_up", "/farmer/trade", f1["token"], lsc("the pickup of her lot recorded"))
    post("trip_her_lot_arrived", f1["token"], lword, WORD, {"word": "arrived"}, 201,
         lsc("her It arrived after the pickup: the delivery"))
    post("trip_her_lot_arrived_again", f1["token"], lword, WORD, {"word": "arrived"}, 200,
         lsc("her It arrived again"))
    get("trip_her_lot_mine_delivered", "/farmer/trade", f1["token"], lsc("her lot's trip delivered"))
    # a problem on the road on another lot's trip
    lot3 = K.her_lot(client, f1, q=6)
    p3 = send(f1["token"], ASK, {"listing_id": lot3, "to": K.TO_MANDI, "wanted_on": K.day(4)}, 201)
    K.confirm(client, W, p3["trip"], price_confirmed=True)
    K.assign(client, W, p3["trip_id"], t2)
    K.yes(client, t2, p3["trip_id"])
    post("trip_her_lot_problem", f1["token"], f"/farmer/trade/trips/{p3['trip_id']}/word", WORD,
         {"word": "problem", "kind": "delay"}, 201,
         {"trip_id": p3["trip_id"], "listing_id": lot3, "what": "her word: a problem on the road (a delay)"})
    get("trip_her_lot_notices", "/notifications", f1["token"], lsc("her lot's trip notices"))
    # her lot withdrawn while its trip is live: AIAIC calls the trip off with it and says so
    lot4 = K.her_lot(client, f2, q=5)
    w4 = send(f2["token"], ASK, {"listing_id": lot4, "to": K.TO_MANDI, "wanted_on": K.day(5)}, 201)
    get("trip_her_lot_mine_before_withdrawal", "/farmer/trade", f2["token"],
        {"trip_id": w4["trip_id"], "listing_id": lot4, "what": "her lot with its live trip, before Stop selling this"})
    post("trip_her_lot_withdrawn", f2["token"], f"/farmer/trade/listings/{lot4}/withdraw",
         "/farmer/trade/listings/{listing_id}/withdraw", {}, 200,
         {"trip_id": w4["trip_id"], "listing_id": lot4, "what": "her lot withdrawn: its trip called off with it"})
    # (lane A3's builder 3; AIAIC's lane R7 fix round, R7C-07) her notices after that withdrawal: the called-off trip's
    # reason and whether its payment is owed back to her, whoever withdrew her lot
    get("trip_her_lot_withdrawn_notices", "/notifications", f2["token"],
        {"trip_id": w4["trip_id"], "listing_id": lot4, "what": "her notices after her lot was withdrawn with its trip"})

    # ------------------------- HER LOT'S TRIP TO A WDRA WAREHOUSE (route 20's `{kind: warehouse, wdra_id}` from AIAIC's
    # `GET /places/wdra-warehouses`; lane A3's builder 3, 3 Dec 2026): AIAIC's list of her lot's district in her three
    # languages (her ask's second list), her ask to an id the list holds none of (422) and to one it holds (201); then an
    # offer on that lot held while its own trip carries it (`why_not_accept` `lot_on_its_trip`) and her yes refused (409).
    # Recorded last, on a lot of its own, so the scenes above keep their content.
    lot5 = K.her_lot(client, f2, q=7)
    for lang in ("en", "mr", "hi"):
        params = {"state": "mh", "district": "Nashik", "lang": lang}
        wr = client.get("/places/wdra-warehouses", params=params, headers={"Authorization": f"Bearer {f2['token']}"})
        assert wr.status_code == 200, wr.text[:300]
        save(f"trip_her_lot_warehouses_{lang}", "GET /places/wdra-warehouses", {"params": params}, wr,
             {"listing_id": lot5, "what": f"the WDRA warehouses of her lot's district, her ask's second list ({lang})"})
    post("trip_her_lot_ask_warehouse_not_held", f2["token"], ASK, ASK,
         {"listing_id": lot5, "to": {"kind": "warehouse", "wdra_id": "999999"}, "wanted_on": K.day(4)}, 422,
         {"listing_id": lot5, "what": "a warehouse id AIAIC's WDRA list holds none of"})
    wh = post("trip_her_lot_ask_warehouse", f2["token"], ASK, ASK,
              {"listing_id": lot5, "to": K.TO_WAREHOUSE, "wanted_on": K.day(4)}, 201,
              {"listing_id": lot5, "what": "her lot's trip to a WDRA warehouse of AIAIC's list"})
    wsc = {"trip_id": wh["trip_id"], "listing_id": lot5}
    offer = send(W["admin"], f"/trade/listings/{lot5}/offers",
                 {"tenant_id": TENANT, "buyer_id": b1["party_id"], "price_per_q": 2400, "quantity_q": 5,
                  "delivery_terms": "As agreed", "terms_code": "farmer_delivers", "price_confirmed": True}, 201)
    get("trip_her_lot_mine_offer_held", "/farmer/trade", f2["token"],
        {**wsc, "offer_id": offer["offer_id"], "what": "an offer on her lot held while its own trip carries it"})
    post("trip_her_lot_offer_refused", f2["token"], f"/farmer/trade/offers/{offer['offer_id']}/accept",
         "/farmer/trade/offers/{offer_id}/accept", {}, 409,
         {**wsc, "offer_id": offer["offer_id"], "what": "her yes to that offer, refused while the trip carries her lot"})

    manifest()
    _empty()


if __name__ == "__main__":
    try:
        main()
    finally:
        STAND.close()
