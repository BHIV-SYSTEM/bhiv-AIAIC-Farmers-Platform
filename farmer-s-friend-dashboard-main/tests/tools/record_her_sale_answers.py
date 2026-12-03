"""RECORD AIAIC'S ANSWERS TO HER SALE'S NEWER STEPS, AS ANNAPOORNA READS THEM (3 Dec 2026; lane A3: A-Q37, A-DR11,
A-CONTACT-NOTICE; builder 2: lane D1's halves of her money and steps, the refund line of a sale called off after the
buyer paid, the team's record of a smaller send to her and its correction, a step the team corrected and its notice).

WHY THIS FILE: Annapoorna's suites replay real answers of AIAIC's real routes (`tests/fixtures/aiaic/`). Three of AIAIC's
push 2b-3 steps reach her and no recording of hers held them: her "It reached me" after a hand transfer (Q37: route
`POST /farmer/trade/orders/{order_id}/it-reached-me`, and `from_aiaic.reached_word` in `GET /farmer/trade`), the versioned
sell sentence (E-DR11: `sell_notice` in `GET /farmer/trade`, `sell_notice_version` on her sale), and her notice of what
AIAIC's team did on her contact path (E-CONTACT-NOTICE: `trade_contact_action` in `GET /notifications`). This recorder
records them THE SAME WAY her trip recorder (`record_her_trip_answers.py`) and AIAIC's own recorders do: AIAIC's real
routes in-process (FastAPI's TestClient), from a `git archive` of one AIAIC commit, on a *_test database, in a workspace
of its own (`rec-her-sale`, emptied first and after), Cashfree stood in for on this machine (AIAIC's
`engine/tests/cashfree_standin.py`, test-only keys, its sandbox), the price clock at the committed price slice's day,
AIAIC's own test kits making the people and the records (`payout_test_kit`, `contact_test_kit`). The money steps use a
PRACTICE farmer (rehearsal records, TEST keys). The contact path runs only on a REAL sale (AIAIC's rule), so its scene is
a real-flagged sale of a test farmer on this *_test database, with the contact kit's test-only key, line and staff:
nothing leaves the machine and no number is in any answer recorded (her notices carry facts only). Each file is
`{_recorded: {...}, answer}`, `_recorded.scene` naming the order. It writes only `sale_her_*.json` and
`sale_recording_manifest.json` in the folder it is given (it owns those names), and removes only its own earlier
`sale_her_*.json` files there.

    cd <AIAIC's tree at one commit: a git archive>/engine
    AIAIC_DB_NAME=aiaic_<name>_test AIAIC_TEST_DB_NAME=aiaic_<name>_test <a python with AIAIC's engine requirements> \
        <Annapoorna's farmer-s-friend-dashboard-main>/tests/tools/record_her_sale_answers.py \
        --commit <the commit's full sha> --out <Annapoorna's farmer-s-friend-dashboard-main>/tests/fixtures/aiaic \
        [--prepare]

`--prepare` as in her trip recorder (makes the *_test database when absent, migrates it, loads the price slice). Run it
with every proxy at a dead local port. Never edit what it writes by hand: run it again.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

DB = os.environ.get("AIAIC_DB_NAME", "")
if not (DB.startswith("aiaic_") and DB.endswith("_test")):
    sys.exit("refused: set AIAIC_DB_NAME to a database whose name starts with aiaic_ and ends with _test")
os.environ.setdefault("AIAIC_TEST_DB_NAME", DB)
os.environ["AIAIC_JWT_SECRET"] = "a-recording-only-signing-key-not-a-real-one"
TENANT = "rec-her-sale"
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
if not (ENGINE / "service" / "main.py").is_file() or not (ENGINE / "tests" / "contact_test_kit.py").is_file():
    sys.exit("run from the engine folder of AIAIC's tree (it holds service/main.py and tests/contact_test_kit.py)")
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

import contact_test_kit as ck  # noqa: E402
import payout_test_kit as kit  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from service.main import app  # noqa: E402
from storage import db  # noqa: E402
from trade import store  # noqa: E402

client = TestClient(app)
BY = "farmer-s-friend-dashboard-main/tests/tools/record_her_sale_answers.py (Annapoorna's repository)"
NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
        "sale_recording_manifest.json, on a *_test database, in the workspace rec-her-sale: a practice farmer and a "
        "practice buyer (rehearsal data), Cashfree stood in for on the recording machine (its sandbox, test-only keys), "
        "the price clock at the committed price slice's day. Replayed by Annapoorna's suites, never edited by hand.")
REAL_NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
             "sale_recording_manifest.json, on a *_test database, in the workspace rec-her-sale: the contact path runs "
             "only on a real sale (AIAIC's rule), so this is a real-flagged sale of a TEST farmer and a test buyer on "
             "that *_test database, with the contact kit's test-only key, line and staff; no number is in the answer "
             "(her notices carry facts only). Replayed by Annapoorna's suites, never edited by hand.")
KEY = "payout.her_word_reached"


class Env:
    """What AIAIC's test kits set their settings with (`setenv`, `delenv`)."""

    @staticmethod
    def setenv(k: str, v: str) -> None:
        os.environ[k] = v

    @staticmethod
    def delenv(k: str, raising: bool = True) -> None:
        os.environ.pop(k, None)


NAMES: list = []
GIVEN: list = []
MADE: dict = {}


def save(name: str, route: str, request: dict, r, scene: dict, note: str = NOTE) -> dict:
    assert name.startswith("sale_her_"), name
    out = {"_recorded": {"by": BY, "route": route, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                         "status": r.status_code, "request": request, "scene": scene, "note": note},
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


def post(name: str, token: str, path: str, route: str, body: dict, status: int, scene: dict,
         note: str = NOTE) -> dict:
    r = client.post(path, headers=kit.headers(token), json=body)
    assert r.status_code == status, (path, r.status_code, r.text[:600])
    return save(name, f"POST {route}", {"body": body}, r, scene, note)


def setting(people: dict, value: str) -> None:
    """The owner's setting changed through its route, from the latest read (If-Match: its etag)."""
    cur = kit.get(client, people, "/trade/settings", role="admin", params={"tenant_id": TENANT})
    tag = next(e["etag"] for e in cur["settings"] if e["key"] == KEY)
    r = client.put(f"/trade/settings/{KEY}", json={"tenant_id": TENANT, "value": value},
                   headers={**kit.headers(people["admin"]), "If-Match": f'"{tag}"'})
    assert r.status_code == 200, r.text[:300]


def paid(people: dict) -> dict:
    """Her practice sale, the buyer's link paid by Cashfree's verified word (the stand-in), the produce picked up."""
    order = kit.her_sale(client, people, TENANT, qty=4, price=2500)
    made = kit.send(client, people, TENANT, f"/trade/orders/{order['order_id']}/payment-link", {}, 200)
    hook = CashfreeStandIn.send_gateway(client, STAND.pay(made["link"]["link_id"]))
    assert hook.status_code == 200 and hook.json()["applied"], hook.text[:300]
    kit.send(client, people, TENANT, f"/trade/orders/{order['order_id']}/fulfilment", {
        "stage": "pickup", "status": "done", "evidence_kind": "simulated", "detail": {"quantity_q": 4}}, 201)
    return order


def her_upi(people: dict) -> None:
    notice = client.get("/farmer/trade", headers=kit.headers(people["farmer"], None)).json()["x_notice"]
    r = client.post("/farmer/trade/payout-destination", headers=kit.headers(people["farmer"]),
                    json={"kind": "upi_id", "upi_id": kit.CF_UPI, "agreed": True,
                          "notice_version": notice["version"], "read_in": "mr", "replace": True})
    assert r.status_code == 201, r.text[:400]


def handed(people: dict, utr: str) -> dict:
    """AIAIC's team records a bank transfer it made to her by hand (rail `recorded`, with its UTR); her UPI ID given
    once she has a sale record (AIAIC asks for it only then)."""
    order = paid(people)
    if not GIVEN:
        her_upi(people)
        GIVEN.append(True)
    r = client.post(f"/trade/orders/{order['order_id']}/farmer-payout", headers=kit.headers(people["admin"]),
                    json={"tenant_id": TENANT, "rail": "recorded", "utr": utr})
    assert r.status_code == 201 and r.json()["payout"]["status"] == "recorded", r.text[:300]
    return order


def manifest() -> None:
    files = {}
    for name in sorted(MADE):
        raw = (OUT / f"{name}.json").read_bytes()
        files[f"{name}.json"] = {**MADE[name], "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    out = {"_about": ("AIAIC's answers to her sale's newer steps (her word after a hand transfer, the versioned sell "
                      "sentence, her contact path's notices), recorded by tests/tools/record_her_sale_answers.py from a "
                      "git archive of the AIAIC commit below; each file's sha256 is of its bytes as written (LF)."),
           "aiaic_commit": A.commit, "recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "database": f"{DB} (a *_test database: AIAIC's schema and the committed price slice)",
           "sell_notice_version": store.SELL_NOTICE_VERSION, "files": files}
    (OUT / "sale_recording_manifest.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n",
                                                       encoding="utf-8", newline="\n")
    print("manifest", len(files), "files")


def main() -> None:
    if not db.available(force=True):
        sys.exit("the *_test database is not answering")
    for old in OUT.glob("sale_her_*.json"):                      # this recorder's own files only
        old.unlink()
    kit.cleanup((TENANT,), [])
    people = kit.make_people(Env, TENANT)
    NAMES.extend(people["names"])
    reached = "/farmer/trade/orders/{order_id}/it-reached-me"

    # ------------------------------------------------- Q37: her word after the team's hand transfer, the setting on
    h1 = handed(people, "UTR0000A3REC1")
    o1 = h1["order_id"]
    get("sale_her_mine_reached_can_say", "/farmer/trade", people["farmer"],
        {"order_id": o1, "what": "the team's hand transfer recorded: her word may be said"})
    post("sale_her_reached_answer", people["farmer"], f"/farmer/trade/orders/{o1}/it-reached-me", reached, {}, 201,
         {"order_id": o1, "what": "her press: It reached me"})
    post("sale_her_reached_again", people["farmer"], f"/farmer/trade/orders/{o1}/it-reached-me", reached, {}, 200,
         {"order_id": o1, "what": "her press again: said once"})
    get("sale_her_mine_reached_said", "/farmer/trade", people["farmer"],
        {"order_id": o1, "what": "her word said: hers, never checked"})

    # ------------------------------------------- the owner's setting off: her word refused by name; on again after
    h2 = handed(people, "UTR0000A3REC2")
    o2 = h2["order_id"]
    setting(people, "off")
    try:
        get("sale_her_mine_reached_off", "/farmer/trade", people["farmer"],
            {"order_id": o2, "said_order_id": o1, "what": "the setting off: her word refused; her earlier word stays"})
        post("sale_her_reached_off", people["farmer"], f"/farmer/trade/orders/{o2}/it-reached-me", reached, {}, 409,
             {"order_id": o2, "what": "her press with the setting off"})
    finally:
        setting(people, "on")

    # ------------------------------------------------------------ an order whose newest send is no hand transfer
    o3 = paid(people)["order_id"]
    post("sale_her_reached_no_hand_transfer", people["farmer"], f"/farmer/trade/orders/{o3}/it-reached-me", reached,
         {}, 409, {"order_id": o3, "what": "her press on an order paid but sent nothing by hand"})

    # ----------------------------------------------------- E-DR11: the versioned sell sentence on her sale
    sale = {"state": "mh", "district": "Nashik", "crop": "onion", "quantity_q": 10, "ask_price_per_q": 1800,
            "price_confirmed": True}
    post("sale_her_sell_answer", people["farmer"], "/farmer/trade/listings", "/farmer/trade/listings",
         {**sale, "sell_notice_version": store.SELL_NOTICE_VERSION}, 201,
         {"what": "her sale with the sell sentence's version she was shown"})
    post("sale_her_sell_unknown_version", people["farmer"], "/farmer/trade/listings", "/farmer/trade/listings",
         {**sale, "sell_notice_version": "sell-0"}, 422, {"what": "her sale with a version AIAIC does not hold"})
    get("sale_her_mine_sell_notice", "/farmer/trade", people["farmer"],
        {"what": "her records with the sell sentence AIAIC holds now"})

    # ---------------------------------------------- E-CONTACT-NOTICE: what AIAIC's team did on her contact path
    real = kit.make_people(Env, TENANT, practice=False)
    NAMES.extend(real["names"])
    ck.path_on(Env, real["admin_name"])
    try:
        b = ck.buyer(client, real, TENANT)
        ck.business_phone(client, real, TENANT, b["party_id"])
        order = ck.her_real_sale(client, real, TENANT, buyer_id=b["party_id"])
        ck.choose(client, real, order["order_id"], "aiaic_arranges")
        oid = order["order_id"]
        day = (price_clock.indian_today() + timedelta(days=2)).isoformat()
        for action in ("farmer_no_answer", "farmer_reached", "buyer_no_answer", "buyer_reached"):
            kit.send(client, real, TENANT, f"/trade/orders/{oid}/contact/actions", {"action": action}, 200)
        kit.send(client, real, TENANT, f"/trade/orders/{oid}/contact/actions", {"action": "arranged", "pickup_on": day},
                 200)
        other = ck.her_real_sale(client, real, TENANT, buyer_id=b["party_id"])
        ck.choose(client, real, other["order_id"], "aiaic_arranges")
        for action in ("farmer_wrong_number", "could_not_reach"):
            kit.send(client, real, TENANT, f"/trade/orders/{other['order_id']}/contact/actions", {"action": action}, 200)
        get("sale_her_contact_notices", "/notifications", real["farmer"],
            {"order_id": oid, "other_order_id": other["order_id"],
             "what": "her notices of what AIAIC's team did on her contact path"}, REAL_NOTE)
    finally:
        ck.path_off(Env)

    # ------------- lane A3, builder 2 (3 Dec 2026): lane D1's halves of her money and her steps, at the same commit
    today = price_clock.indian_today().isoformat()

    def mine_order(order_id: str) -> dict:
        mine = client.get("/farmer/trade", headers=kit.headers(people["farmer"], None)).json()
        return next(o for o in mine["orders"] if o["order_id"] == order_id)

    # the refund line (D1's F1; the Crowe round's AUD-ANN-F10): her sale called off after the buyer paid AIAIC's link,
    # then the team's records of the buyer's refund made in Cashfree's dashboard, part of it and then the rest
    rf = kit.her_sale(client, people, TENANT, qty=4, price=2500)
    ro = rf["order_id"]
    link = kit.send(client, people, TENANT, f"/trade/orders/{ro}/payment-link", {}, 200)
    hook = CashfreeStandIn.send_gateway(client, STAND.pay(link["link"]["link_id"]))
    assert hook.status_code == 200 and hook.json()["applied"], hook.text[:300]
    kit.send(client, people, TENANT, f"/trade/orders/{ro}/cancel",
             {"reason": "The buyer called the sale off.", "reason_code": "buyer_called_off", "while_paid": True}, 200)
    get("sale_her_mine_refund_owed", "/farmer/trade", people["farmer"],
        {"order_id": ro, "what": "her sale called off after the buyer paid: the refund owed to the buyer"})
    owed = float(mine_order(ro)["payment"]["refund_owed_inr"])
    part = float(int(owed * 0.4))
    kit.send(client, people, TENANT, f"/trade/orders/{ro}/money-records",
             {"kind": "refund", "reference": "cf_refund_rec_a3_1", "amount_inr": part, "made_on": today}, 201)
    get("sale_her_mine_refund_part", "/farmer/trade", people["farmer"],
        {"order_id": ro, "what": "the team recorded part of the buyer's refund: the rest still owed"})
    kit.send(client, people, TENANT, f"/trade/orders/{ro}/money-records",
             {"kind": "refund", "reference": "cf_refund_rec_a3_2", "amount_inr": round(owed - part, 2),
              "made_on": today}, 201)
    get("sale_her_mine_refund_recorded", "/farmer/trade", people["farmer"],
        {"order_id": ro, "what": "the team recorded the buyer's refund, all of it"})

    # WI-A11: the team's record of a smaller send to her made in Cashfree's dashboard, then marked as recorded in error
    so = paid(people)["order_id"]
    rec = kit.send(client, people, TENANT, f"/trade/orders/{so}/money-records",
                   {"kind": "smaller_send", "reference": "cf_send_rec_a3_1", "amount_inr": 5000.0, "made_on": today},
                   201)
    get("sale_her_mine_smaller_send", "/farmer/trade", people["farmer"],
        {"order_id": so, "what": "the team's record of a smaller send to her, made in Cashfree's dashboard"})
    kit.send(client, people, TENANT, f"/trade/orders/{so}/money-records/{rec['record']['record_id']}/correction",
             {"reason": "did_not_happen"}, 200)
    get("sale_her_mine_smaller_send_corrected", "/farmer/trade", people["farmer"],
        {"order_id": so, "what": "that record marked by the team as recorded in error: it holds nothing"})

    # CROWE-T2B-09: a done step of her sale marked by the team as recorded in error, and her notice of it
    co = paid(people)["order_id"]
    ev = next(s["event_id"] for s in mine_order(co)["fulfilment"] if s["stage"] == "pickup")
    kit.send(client, people, TENANT, f"/trade/orders/{co}/steps/{ev}/correction", {"reason": "wrong_order"}, 200)
    get("sale_her_mine_step_corrected", "/farmer/trade", people["farmer"],
        {"order_id": co, "event_id": ev, "what": "her pickup step marked by the team as recorded in error"})
    get("sale_her_step_corrected_notices", "/notifications", people["farmer"],
        {"order_id": co, "event_id": ev, "what": "her notices, the step's correction among them"})

    manifest()


if __name__ == "__main__":
    try:
        main()
    finally:
        try:
            kit.cleanup((TENANT,), NAMES)
        finally:
            STAND.close()
