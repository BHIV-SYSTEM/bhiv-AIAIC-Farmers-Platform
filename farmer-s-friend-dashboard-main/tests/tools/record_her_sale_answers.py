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

THE CONTACT FAMILY (`--family contact`; lane A4, 3 Dec 2026: her contact choice in Annapoorna): AIAIC's answers to HER
OWN choice of how the pickup and the payment are arranged after a sale (AIAIC's contract 17e: `contact_path` and each
order's `contact` in `GET /farmer/trade`; `POST /farmer/trade/orders/{order_id}/contact`, `.../contact/stop`,
`.../contact/report`), with each refusal her pages word. A family of its own (`contact_her_*.json` and
`contact_recording_manifest.json`, which this recorder owns too), so recording it never re-makes the sale family. The path
runs on a REAL order only with the owner's settings (AIAIC's rule), so its scenes are real-flagged sales of a TEST
farmer to TEST buyers on the *_test database, the path switched on by the contact kit's test values (`path_on`) INSIDE
this process only, and the practice (rehearsal) half by a practice account, as AIAIC's own tests make them. NO NUMBER OF
A PERSON IS WRITTEN: AIAIC's line is the nine-digit test value `000000000` (the kit's `0000000000` would be a ten-digit
run); her (B) test number (the kit's `HER_PHONE_TYPED`) is sent to AIAIC and never written (each request is recorded with
`phone_sent: true` in its place); the test buyer's business number, which AIAIC's answer carries after her (A) by design,
is LEFT OUT by this recorder (`buyer_business_phone` written as `LEFT_OUT`, said in the file's note and the manifest);
and a file holding a ten-digit run (hex-bounded, as AIAIC's own guard) or either test number is refused before it is
written. Everything the run made, the sealed test number with it, is deleted at its end (the kit's `cleanup`).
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
ARGS.add_argument("--family", choices=("sale", "contact"), default="sale",
                  help="sale (default): her sale's newer steps; contact: her contact choice (lane A4)")
A = ARGS.parse_args()
#: The family this run records: its files' prefix and its manifest (each family owns only its own names).
PREFIX = {"sale": "sale_her_", "contact": "contact_her_"}[A.family]
MANIFEST = {"sale": "sale_recording_manifest.json", "contact": "contact_recording_manifest.json"}[A.family]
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


#: THE CONTACT FAMILY'S RULE (lane A4): what the recorder writes in place of the test buyer's business number, which
#: AIAIC's `GET /farmer/trade` carries after her (A) by design (no recording holds a number of a person or a ten-digit run).
LEFT_OUT = "(left out by the recorder: the test buyer's business number)"
#: A ten-digit run, bounded by anything but a hex digit (AIAIC's own guard's rule: a 32-hex trace id is not a number).
TEN_DIGITS = re.compile(r"(?<![0-9a-f])[0-9]{10,}(?![0-9a-f])")


def leave_out(answer, scene: dict):
    """Every `buyer_business_phone` AIAIC sent, replaced by LEFT_OUT (the file's scene says how many)."""
    if isinstance(answer, dict):
        out = {}
        for k, v in answer.items():
            if k == "buyer_business_phone" and v is not None:
                out[k] = LEFT_OUT
                scene["left_out"] = str(int(scene.get("left_out", "0")) + 1)
            else:
                out[k] = leave_out(v, scene)
        return out
    if isinstance(answer, list):
        return [leave_out(v, scene) for v in answer]
    return answer


def save(name: str, route: str, request: dict, r, scene: dict, note: str = NOTE) -> dict:
    assert name.startswith(PREFIX), name
    answer = r.json()
    if A.family == "contact":
        answer = leave_out(answer, scene)
    out = {"_recorded": {"by": BY, "route": route, "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                         "status": r.status_code, "request": request, "scene": scene, "note": note},
           "answer": answer}
    text = json.dumps(out, ensure_ascii=False, indent=2) + "\n"
    if A.family == "contact":
        # NO NUMBER OF A PERSON, NO TEN-DIGIT RUN (the brief's A4-RECORD): refused before anything is written
        for number in (ck.HER_PHONE, ck.BUYER_PHONE, ck.HER_PHONE[:5], ck.HER_PHONE[5:], ck.BUYER_PHONE[:5],
                       ck.BUYER_PHONE[5:]):
            # either test number, whole or in its two groups of five, wherever it stands outside a hex id
            if re.search(rf"(?<![0-9a-f]){number}(?![0-9a-f])", text):
                sys.exit(f"refused to write {name}: it holds a test number ({len(number)} digits)")
        if TEN_DIGITS.search(text):
            sys.exit(f"refused to write {name}: it holds a ten-digit run")
    path = OUT / f"{name}.json"
    path.write_text(text, encoding="utf-8", newline="\n")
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
    # a number sent (her (B) test number, or a mistyped one) is never written: `phone_sent: true` in its place
    kept = {k: v for k, v in body.items() if k != "phone"} | ({"phone_sent": True} if "phone" in body else {})
    return save(name, f"POST {route}", {"body": kept}, r, scene, note)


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


def manifest(extra: dict | None = None) -> None:
    files = {}
    for name in sorted(MADE):
        raw = (OUT / f"{name}.json").read_bytes()
        files[f"{name}.json"] = {**MADE[name], "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    about = {"sale": ("AIAIC's answers to her sale's newer steps (her word after a hand transfer, the versioned sell "
                      "sentence, her contact path's notices), recorded by tests/tools/record_her_sale_answers.py from a "
                      "git archive of the AIAIC commit below; each file's sha256 is of its bytes as written (LF)."),
             "contact": ("AIAIC's answers to her own contact choice after a sale (contract 17e: the notice, (A) or (B) "
                         "with her number read back, stop, report, each refusal her pages word), recorded by "
                         "tests/tools/record_her_sale_answers.py --family contact from a git archive of the AIAIC commit "
                         "below; each file's sha256 is of its bytes as written (LF). No file holds a number of a person "
                         "or a ten-digit run: AIAIC's line is the nine-digit test value 000000000, her test number is "
                         "never written (phone_sent: true), and the test buyer's business number is left out by the "
                         "recorder (buyer_business_phone written as the sentence in `left_out`).")}[A.family]
    out = {"_about": about,
           "aiaic_commit": A.commit, "recorded_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
           "database": f"{DB} (a *_test database: AIAIC's schema and the committed price slice)",
           "sell_notice_version": store.SELL_NOTICE_VERSION, **(extra or {}), "files": files}
    (OUT / MANIFEST).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("manifest", len(files), "files")


#: Her contact choice (lane A4): the notes each file carries, and AIAIC's line as a test value of nine digits.
CONTACT_NOTE = ("A real answer of AIAIC's real route, run in-process from a git archive of AIAIC's commit named in "
                "contact_recording_manifest.json, on a *_test database, in the workspace rec-her-sale: her own contact "
                "choice after a sale (AIAIC's contract 17e). {who} No number of a person is in this file: AIAIC's line is "
                "the nine-digit test value 000000000, her test number was never written (phone_sent: true), and the "
                "test buyer's business number, where AIAIC's answer carried one, was left out by the recorder (the "
                "scene's left_out counts it). Replayed by Annapoorna's suites, never edited by hand.")
REAL_WHO = ("The path runs on a real order only with the owner's settings (AIAIC's rule), so this is a real-flagged sale "
            "of a TEST farmer to a TEST buyer, the path switched on by the contact kit's test values in this process only.")
PRACTICE_WHO = ("A practice account's sale (a rehearsal: AIAIC takes the whole path on it and holds no number at all), "
                "with no setting of the path for real orders.")
LINE = "000000000"


def record_contact() -> None:
    """Her contact choice's scenes (the docstring's CONTACT FAMILY), in one run, each answer AIAIC's real one."""
    for old in OUT.glob("contact_her_*.json"):                   # this family's own files only
        old.unlink()
    kit.cleanup((TENANT,), [])
    real_note, practice_note = CONTACT_NOTE.format(who=REAL_WHO), CONTACT_NOTE.format(who=PRACTICE_WHO)
    mine = "/farmer/trade"
    choose = "/farmer/trade/orders/{order_id}/contact"
    stop = "/farmer/trade/orders/{order_id}/contact/stop"
    report = "/farmer/trade/orders/{order_id}/contact/report"

    def her(oid: str, what: str, **more: str) -> dict:
        return {"order_id": oid, "what": what, **more}

    # ------------------------------------------------------------ the practice half: a rehearsal holds no number
    ck.path_off(Env)
    people = kit.make_people(Env, TENANT)
    NAMES.extend(people["names"])
    s1 = kit.her_sale(client, people, TENANT, qty=4, price=2500)
    p1 = s1["order_id"]
    # a rehearsal buyer's business number is recorded as "rehearsal: no number" (AIAIC's rule), so (A) is offered too
    ck.business_phone(client, people, TENANT, s1["buyer_id"], phone=None)
    first = get("contact_her_practice_mine_none", mine, people["farmer"],
                her(p1, "her practice sale before her choice: both options offered, nothing chosen"), practice_note)
    pv = first["contact_path"]["notice"]["version"]
    post("contact_her_practice_refused_number", people["farmer"], f"/farmer/trade/orders/{p1}/contact", choose,
         {"choice": "aiaic_arranges", "phone": ck.HER_PHONE_TYPED, "read_back_confirmed": True, "notice_version": pv,
          "shown_in": "mr"}, 422, her(p1, "a number sent for a practice sale: refused, nothing kept"), practice_note)
    post("contact_her_practice_choose_aiaic_arranges", people["farmer"], f"/farmer/trade/orders/{p1}/contact",
         choose, {"choice": "aiaic_arranges", "notice_version": pv, "shown_in": "mr"}, 200,
         her(p1, "her practice choice (B), no number"), practice_note)
    get("contact_her_practice_mine_aiaic_arranges", mine, people["farmer"],
        her(p1, "her practice sale after (B): no hint, no call code"), practice_note)
    s2 = kit.her_sale(client, people, TENANT, qty=3, price=2400)
    p2 = s2["order_id"]
    ck.business_phone(client, people, TENANT, s2["buyer_id"], phone=None)
    post("contact_her_practice_choose_with_buyer", people["farmer"], f"/farmer/trade/orders/{p2}/contact", choose,
         {"choice": "with_buyer", "notice_version": pv, "shown_in": "hi"}, 200,
         her(p2, "her practice choice (A)"), practice_note)
    get("contact_her_practice_mine_with_buyer", mine, people["farmer"],
        her(p2, "her practice sale after (A): AIAIC's rehearsal words, no buyer's number"), practice_note)

    # ----------------------------------------------- the real half: the path switched on by the kit's test values
    real = kit.make_people(Env, TENANT, practice=False)
    NAMES.extend(real["names"])
    ck.path_on(Env, real["admin_name"], AIAIC_CONTACT_AIAIC_LINE=LINE)
    v = ""
    try:
        b = ck.buyer(client, real, TENANT)
        ck.business_phone(client, real, TENANT, b["party_id"])
        bid = b["party_id"]

        def sale() -> str:
            return ck.her_real_sale(client, real, TENANT, buyer_id=bid)["order_id"]

        def press(name: str, oid: str, route: str, body: dict, status: int, what: str, **more) -> dict:
            return post(name, real["farmer"], route.format(order_id=oid), route, body, status, her(oid, what, **more),
                        real_note)

        # (A) her own press "Show me the buyer's number", then a report under (A)
        oa = sale()
        none = get("contact_her_mine_none", mine, real["farmer"],
                   her(oa, "her sale before her choice: both options offered, nothing chosen"), real_note)
        v = none["contact_path"]["notice"]["version"]
        press("contact_her_choose_with_buyer", oa, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "mr"}, 200, "her press: Show me the buyer's number")
        get("contact_her_mine_with_buyer", mine, real["farmer"],
            her(oa, "her sale after (A): the buyer's business number (left out here), no number of hers"), real_note)
        press("contact_her_report_buyer_not_answering", oa, report,
              {"reason": "buyer_not_answering", "may_speak_to_buyer": False, "stop_sharing": False}, 201,
              "her report under (A): the buyer's number does not answer; only keep it")

        # (B) her number typed, shown back and given; the team's look and calls; her report that also stops it
        ob = sale()
        press("contact_her_choose_aiaic_arranges", ob, choose,
              {"choice": "aiaic_arranges", "phone": ck.HER_PHONE_TYPED, "read_back_confirmed": True,
               "notice_version": v, "shown_in": "mr"}, 200, "her press: Yes, give this number to AIAIC")
        get("contact_her_mine_aiaic_waiting", mine, real["farmer"],
            her(ob, "her sale after (B): her number's last two digits and her call code, nobody has looked"), real_note)
        seen = ck.reveal(client, real["admin"], TENANT, ob, "call_farmer")
        assert seen.status_code == 200, seen.text[:200]                # the look's own answer is never written
        kit.send(client, real, TENANT, f"/trade/orders/{ob}/contact/actions", {"action": "farmer_no_answer"}, 200)
        get("contact_her_mine_aiaic_tried", mine, real["farmer"],
            her(ob, "the team looked at her number once and tried to call her"), real_note)
        kit.send(client, real, TENANT, f"/trade/orders/{ob}/contact/actions", {"action": "farmer_reached"}, 200)
        get("contact_her_mine_aiaic_talking", mine, real["farmer"], her(ob, "the team spoke with her"), real_note)
        day = (price_clock.indian_today() + timedelta(days=2)).isoformat()
        kit.send(client, real, TENANT, f"/trade/orders/{ob}/contact/actions", {"action": "arranged", "pickup_on": day},
                 200)
        get("contact_her_mine_aiaic_arranged", mine, real["farmer"],
            her(ob, "the team arranged the pickup for a day", pickup_on=day), real_note)
        get("contact_her_notices", "/notifications", real["farmer"],
            her(ob, "her notices of what AIAIC's team did on this sale's contact path"), real_note)
        press("contact_her_report_stop_too", ob, report,
              {"reason": "calls_too_often", "may_speak_to_buyer": True, "stop_sharing": True}, 201,
              "her report under (B), AIAIC may speak to the buyer, and her number stopped too")
        get("contact_her_mine_ended_report_stop", mine, real["farmer"],
            her(ob, "her sharing ended by her report's stop"), real_note)

        # (B) again on a sale of its own: the team could not reach her; her own stop, and a stop with nothing shared
        oc = sale()
        press("contact_her_choose_aiaic_arranges_again", oc, choose,
              {"choice": "aiaic_arranges", "phone": ck.HER_PHONE_TYPED, "read_back_confirmed": True,
               "notice_version": v, "shown_in": "hi"}, 200, "her press (B) on another sale")
        kit.send(client, real, TENANT, f"/trade/orders/{oc}/contact/actions", {"action": "could_not_reach"}, 200)
        get("contact_her_mine_aiaic_gave_up", mine, real["farmer"], her(oc, "the team could not reach her"), real_note)
        press("contact_her_stop", oc, stop, {}, 200, "her press: Stop sharing my number")
        get("contact_her_mine_ended_she_stopped", mine, real["farmer"], her(oc, "she stopped sharing"), real_note)
        press("contact_her_stop_nothing_shared", oc, stop, {}, 200, "her press again: nothing is shared now")

        # each refusal her pages word
        od = sale()
        press("contact_her_refused_notice_changed", od, choose,
              {"choice": "with_buyer", "notice_version": "ctn-a1b2c3d4e5f6", "shown_in": "en"}, 409,
              "her press naming a notice AIAIC no longer holds: the current notice comes back")
        press("contact_her_refused_number_required", od, choose,
              {"choice": "aiaic_arranges", "notice_version": v, "shown_in": "en"}, 422, "(B) with no number")
        press("contact_her_refused_read_back_required", od, choose,
              {"choice": "aiaic_arranges", "phone": ck.HER_PHONE_TYPED, "notice_version": v, "shown_in": "en"}, 422,
              "(B) with her number not shown back to her")
        press("contact_her_refused_not_a_mobile", od, choose,
              {"choice": "aiaic_arranges", "phone": "12345", "read_back_confirmed": True, "notice_version": v,
               "shown_in": "en"}, 422, "(B) with a number that is no mobile number")
        press("contact_her_refused_no_number_for_this_choice", od, choose,
              {"choice": "with_buyer", "phone": ck.HER_PHONE_TYPED, "notice_version": v, "shown_in": "en"}, 422,
              "(A) with a number")
        press("contact_her_refused_reason_not_for_this_choice", ob, report,
              {"reason": "buyer_not_answering", "may_speak_to_buyer": False}, 422,
              "her report that the buyer's number does not answer, on a sale where she chose (B)")
        for _ in range(5):                                       # five choices in a day: the sixth is refused
            ck.choose(client, real, od, "with_buyer")
        press("contact_her_refused_too_many_changes", od, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "en"}, 429, "a sixth change in a day")
        for reason in ("calls_about_other_things", "pressure_on_the_sale"):
            kit.send(client, real, None, f"/farmer/trade/orders/{oa}/contact/report",
                     {"reason": reason, "may_speak_to_buyer": False}, 201, role="farmer")
        press("contact_her_report_not_kept", oa, report,
              {"reason": "abuse_or_threat", "may_speak_to_buyer": True, "stop_sharing": False}, 200,
              "a fourth report on one sale in a day: not kept")

        # a buyer with no business number: (A) not offered, (B) offered
        nb = ck.buyer(client, real, TENANT)
        on = ck.her_real_sale(client, real, TENANT, buyer_id=nb["party_id"])["order_id"]
        get("contact_her_mine_a_not_offered", mine, real["farmer"],
            her(on, "a buyer with no business number: (A) not offered, why; (B) offered"), real_note)
        press("contact_her_refused_with_buyer_not_offered", on, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "en"}, 409, "(A) not offered for this buyer")

        # a consumer buyer: neither option
        cb = ck.buyer(client, real, TENANT, buyer_type="consumer")
        oe = ck.her_real_sale(client, real, TENANT, buyer_id=cb["party_id"])["order_id"]
        get("contact_her_mine_consumer", mine, real["farmer"],
            her(oe, "a buyer who is a person buying for themselves: neither option"), real_note)
        press("contact_her_refused_aiaic_not_offered", oe, choose,
              {"choice": "aiaic_arranges", "phone": ck.HER_PHONE_TYPED, "read_back_confirmed": True,
               "notice_version": v, "shown_in": "en"}, 409, "(B) not offered for this buyer")

        # her sale called off: nothing to choose
        of = sale()
        kit.send(client, real, TENANT, f"/trade/orders/{of}/cancel",
                 {"reason": "The buyer called the sale off.", "reason_code": "buyer_called_off"}, 200)
        get("contact_her_mine_order_closed", mine, real["farmer"], her(of, "her sale called off"), real_note)
        press("contact_her_refused_order_closed", of, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "en"}, 409, "a choice on a called-off sale")

        # a setting the path needs missing: not ready on this server
        ck.path_on(Env, real["admin_name"], AIAIC_CONTACT_AIAIC_LINE=LINE, AIAIC_CONTACT_STAFF=None)
        og = sale()
        press("contact_her_refused_not_configured", og, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "en"}, 409, "a setting the path needs missing")

        # the owner's switch off for real orders: her sale says so; a choice and a report on a sale with no share refused
        ck.path_off(Env)
        get("contact_her_mine_path_off", mine, real["farmer"],
            her(og, "the path off for real orders on this server: no option"), real_note)
        press("contact_her_refused_path_off", og, choose,
              {"choice": "with_buyer", "notice_version": v, "shown_in": "en"}, 409, "a choice while the path is off")
        press("contact_her_report_path_off", og, report,
              {"reason": "other", "may_speak_to_buyer": False}, 409, "a report while the path is off, nothing shared")
    finally:
        ck.path_off(Env)
    manifest({"aiaic_line_test_value": LINE, "left_out": LEFT_OUT, "contact_notice_version": v,
              "practice_contact_notice_version": pv})


def main() -> None:
    if not db.available(force=True):
        sys.exit("the *_test database is not answering")
    if A.family == "contact":
        record_contact()
        return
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
