/**
 * Annapoorna on AIAIC's sale, payment and transport routes: the rules, held.
 *
 * Run:  npx tsx tests/aiaic_trade_integration_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file)
 *
 * - Part A reads AIAIC's own RECORDED answers (tests/fixtures/aiaic/*.json: real answers of AIAIC's real routes, made
 *   by AIAIC's recorders on a test database or in-process, never edited by hand) through this app's pure functions.
 *   One fixture is DERIVED, and says so (`_derived`, not `_recorded`): derived_mine_report_without_amount.json, a
 *   recording with only the fields AIAIC changes after her report sent without an amount (A16 re-derives it).
 * - Part B runs this app's server client (src/lib/aiaic-trade.server.ts) against a LOCAL STAND-IN for AIAIC on
 *   127.0.0.1: no request leaves this machine; the account and password are stand-ins, never a real one.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterContextProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { runWithStartContext } from "@tanstack/start-storage-context";
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import ts from "typescript";

import { NotRefreshedLine, ProblemCard } from "../src/components/farm/aiaic/AiaicBits";
import { EachSale, Totals } from "../src/components/farm/aiaic/AiaicPayments";
import { PaymentCard } from "../src/components/farm/aiaic/AiaicOrderDetail";
import { CrisisOnly } from "../src/components/farm/aiaic/CrisisFirst";
import { DestinationForm, FromAiaicCard } from "../src/components/farm/aiaic/FromAiaicCard";
import { destinationBoxes } from "../src/lib/aiaic-dest-steps";
import { BoxStep } from "../src/components/farm/aiaic/kit/StepFlow";
import { GroupOfferSteps, GroupSaleSteps } from "../src/components/farm/aiaic/GroupPages";
import {
  GroupStepsLine,
  GroupSteps,
  type GroupPrices,
} from "../src/components/farm/aiaic/GroupSteps";
import { CompareBody } from "../src/components/farm/aiaic/OfferCompareBody";
import { NEARBY_DOTS, nameBelow, routeMapOf } from "../src/components/farm/aiaic/route-map";
import { TransportCostCard } from "../src/components/farm/aiaic/TransportCostCard";
import { TripWaysTiles } from "../src/components/farm/aiaic/TripWaysTiles";
import { priceCompareOf, rowShown } from "../src/lib/aiaic-analysis";
import {
  PRESS_KEY_RE,
  WITHOUT,
  asksHerWord,
  attributionsOf,
  dayOf,
  keyFor,
  moneyCard,
  moneySaid,
  moneyTotals,
  namesOf,
  newPressKey,
  offerViews,
  paymentLine,
  placeShown,
  pressAndRaise,
  pressed,
  problem,
  rateSources,
  refundLines,
  refundSaid,
  smallerSendLine,
  routeSketch,
  rupees,
  saleSteps,
  sayKey,
  noteLines,
  sourcesSaid,
  startDistrict,
  vehicleName,
  type AiaicMine,
  type AiaicOrder,
  type AiaicProblem,
  type AiaicResult,
  type AiaicSay,
  type DistrictRow,
  type OfferCompare,
  type TransportEstimate,
  type FromAiaic,
  moneyMoving,
  sendingSaid,
  answerLanded,
  mineReadEvery,
  // WF-05 (R2-4 lane PA): her accept read again soon, and the no-link line from AIAIC's facts
  AFTER_ACCEPT_EVERY_MS,
  AFTER_ACCEPT_MS,
  acceptedRecently,
  linkMayCome,
  noLinkByAiaic,
  noteAccepted,
  type AiaicMoney,
  mineShown,
  pressKeyHolder,
  bankBoxWords,
  destinationBoxRefusal,
  destinationNameOk,
  destinationRefusal,
  destinationSaveOpen,
  destinationWords,
  pressDestination,
  providerKey,
  providerName,
  sendingLine,
  whyNotAcceptSaid,
  type DestinationTyped,
  type PressRun,
  type XDestination,
  type XNotice,
} from "../src/lib/aiaic-trade";
import {
  SCAN_START,
  formScan,
  problemShown,
  scanReducer,
  scanThen,
  scanThenRefuse,
  useScanBeforeRefusing,
  type AskTheScan,
  type FormScan,
  type ScanEvent,
  type ScanState,
} from "../src/lib/aiaic-scan";
import {
  GROUP_STEPS,
  OFFER_CLOSED_REASONS,
  askDiffPct,
  closedReasonKey,
  findOffer,
  groupFactsMissing,
  groupPaidWords,
  groupSaid,
  groupView,
  moreTimeGiven,
  needsDestination,
  orderOfOffer,
  WAITING_ON,
  WAITS_FOR,
  type AiaicOffer,
  type AiaicPool,
  type OfferView,
  type ReferencePrice,
} from "../src/lib/aiaic-trade";
import {
  TRADE_NOTICE_KINDS,
  moneyNoticeLine,
  newsShown,
  tradeFactsOf,
  tradeNoticeLine,
  type Notice,
  type TradeNoticeKind,
} from "../src/lib/aiaic-account";
import { AccountNotices } from "../src/components/farm/AccountChip";
import { SaleJourney } from "../src/components/farm/aiaic/SaleJourney";
import * as account from "../src/lib/aiaic-account.server";
import { FALLBACK_BASE_URL } from "../src/lib/aiaic-base.server";
import {
  getLocateStatus,
  getNearbyMandis,
  getTransportEstimate,
  giveMyDestination,
} from "../src/lib/aiaic-trade.functions";
import { whoAmI } from "../src/lib/aiaic-account.functions";
import { LOCATE_OFF } from "../src/lib/aiaic-location";
import * as client from "../src/lib/aiaic-trade.server";
import * as demoStore from "../src/lib/demo-store.server";
import * as identity from "../src/lib/aiaic-identity.server";
import { useMandiTrip } from "../src/lib/aiaic-trip";
import { DICTS, I18nProvider } from "../src/lib/i18n";
import { getPlacesDistricts } from "../src/lib/places.functions";
import { PAGE_UPDATED, commissionSentence } from "../src/lib/business";
import { parsePolicy, type Inline } from "../src/lib/policy-text";
import { pricingOf, rupeeRange, type TripWays } from "../src/lib/aiaic-trade";

import {
  CRISIS_EN,
  CRISIS_HI,
  CRISIS_MR,
  TEST_BANK,
  askScanFirst,
  inProcess,
  recordedTrip,
  type TripRead,
  type TripRecordings,
} from "./aiaic_shared_scan";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic");
const APP = path.join(here, "..");

type Recorded = { _recorded?: { route: string; status: number }; answer: unknown };
function recorded(name: string): Recorded {
  return JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as Recorded;
}
function answer<T>(name: string): T {
  return recorded(name).answer as T;
}
function mineOf(name: string): AiaicMine {
  return client.mineForBrowser(answer<unknown>(name));
}

// ------------------------------------------------------------------------------------------- the runner

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];
const tests: { name: string; run: () => void | Promise<void> }[] = [];
function test(name: string, run: () => void | Promise<void>) {
  tests.push({ name, run });
}

// ------------------------------------------------------------------- A. AIAIC's recorded answers, read

/** Every recorded answer of GET /farmer/trade (her records), read from the fixtures folder. */
const MINE_FIXTURES = fs
  .readdirSync(FIXTURES)
  .filter((f) => f.endsWith(".json"))
  .map((f) => f.slice(0, -5))
  .filter((name) => {
    const r = recorded(name)._recorded;
    return r?.route === "GET /farmer/trade" && r.status === 200;
  });

test("A1 only what the screens show leaves the server (the contact path only field by field, no ids of other systems)", () => {
  assert.ok(
    MINE_FIXTURES.length >= 15,
    `only ${MINE_FIXTURES.length} recorded answers of her records`,
  );
  const allowedTop = new Set([
    "tenant_id",
    "profile_place",
    "practice",
    "practice_note",
    "party",
    "listings",
    "orders",
    // 28 Oct 2026: where her money goes (a masked hint) and whether AIAIC collects, then pays her
    "x_destination",
    "collect_then_pay",
    // the notice she is shown before she gives her UPI ID or bank account (the audit's PRIVACY-03)
    "x_notice",
    // 29 Nov 2026 (lane A2b): her trips, each by her own view field by field (`herTripsOf`; the her-trip suite's T1)
    "trips",
    // 3 Dec 2026 (lane A3, E-DR11): AIAIC's sell sentence, its versions only (its English stays on her server; the
    // her-trip suite's Q4 and the sell kit's KA24)
    "sell_notice",
    // 4 Dec 2026 (lane A4, her contact choice): AIAIC's contact path for her sales, in her language only, field by field
    // (`contactPathOf`; each order's `contact` by `herContactOf`, below; the contact suite's C1)
    "contact_path",
  ]);
  /** Her order's contact block, field by field (lane A4): these keys and no other (never AIAIC's English words). */
  const CONTACT_KEYS = new Set([
    "state",
    "choice",
    "rehearsal",
    "options",
    "her_number_hint",
    "call_code",
    "buyer_business_phone",
    "given_at",
    "last_call_at",
    "pickup_on",
    "ended_at",
    "ended_why",
    "seen_by_staff",
    "can_choose",
    "why_not_choose",
    "can_stop",
    "can_report",
  ]);
  for (const name of MINE_FIXTURES) {
    const raw = answer<Record<string, unknown>>(name);
    assert.ok(
      "contact_path" in raw || "trace" in raw,
      `${name}: the recording carries extra blocks`,
    );
    const mine = mineOf(name);
    const text = JSON.stringify(mine);
    for (const k of Object.keys(mine))
      assert.ok(allowedTop.has(k), `${name}: ${k} left the server`);
    for (const word of [
      // the contact path's blocks leave only as their readers keep them (lane A4): never an offer's contact options or
      // AIAIC's rehearsal sentence (its English reasons: the contact suite's C1)
      '"contact_options"',
      '"buyer_number_words"',
      '"trace"',
      '"states_note"',
      '"consent_basis"',
      '"transaction_id"',
      '"vajra',
    ]) {
      assert.ok(!text.includes(word), `${name}: ${word} left the server`);
    }
    if (mine.party)
      assert.deepEqual(Object.keys(mine.party).sort(), [
        "district",
        "party_id",
        "state",
        "synthetic",
      ]);
    for (const o of mine.orders) {
      assert.ok(!("buyer_id" in o), `${name}: an order's buyer id left the server`);
      for (const k of Object.keys(o.contact ?? {}))
        assert.ok(CONTACT_KEYS.has(k), `${name}: an order's contact ${k} left the server`);
    }
  }
});

test("A2 the sale's five steps are AIAIC's own states: paid only on the provider's word, sent is never received", () => {
  // AIAIC's real answer (its record_trip_and_payout_answers.py): the buyer paid through AIAIC's Cashfree link, nothing
  // sent to her yet
  const sending = mineOf("collect_mine_paid").orders[0] as AiaicOrder;
  assert.equal(sending.payment_state, "paid");
  const s1 = saleSteps(sending);
  assert.deepEqual(
    s1.map((s) => s.key),
    ["agreed", "paid", "handover", "delivered", "money"],
  );
  assert.equal(s1[1]?.state, "done");
  assert.equal(s1[4]?.state, "now", "paid, nothing sent to her: money is the step NOW");

  const pickedUp = mineOf("farmer_app_mine_after_pickup").orders.find(
    (o) => o.order_state === "in_fulfilment",
  ) as AiaicOrder;
  const s3 = saleSteps(pickedUp);
  assert.equal(s3[2]?.state, "done", "the pickup was recorded: handed over");
  assert.equal(s3[3]?.state, "now", "delivery is the step now");
  assert.equal(s3[1]?.state, "todo", "no link was made: the buyer has not paid through AIAIC");

  const called = mineOf("farmer_app_mine_refund_owed").orders.find(
    (o) => o.order_state === "cancelled",
  ) as AiaicOrder;
  const s4 = saleSteps(called);
  assert.equal(s4[4]?.state, "stopped", "called off after the buyer paid: her money step stopped");
  assert.equal(s4[2]?.state, "stopped");

  // AIAIC COLLECTS, THEN SENDS HER MONEY (since 4 Nov 2026 through Cashfree Payouts; AIAIC's real answers, recorded by its
  // record_trip_and_payout_answers.py): her money step is AIAIC's own steps, done only once it reached her bank
  const collect = (name: string) =>
    mineOf(name).orders.find(
      (o) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic?.fixed_by_link,
    ) as AiaicOrder;
  const money = (name: string) => saleSteps(collect(name))[4]?.state;
  assert.equal(money("collect_mine_paid"), "now", "the buyer paid, AIAIC holds her money: now");
  assert.equal(money("collect_mine_processing"), "now", "on its way to her: not done yet");
  assert.equal(money("collect_mine_processed"), "done", "it reached her bank: done");
  const unpaid = collect("collect_mine_paid");
  const before = {
    ...unpaid,
    payment_state: "link_created",
    from_aiaic: {
      ...(unpaid as { from_aiaic: FromAiaic }).from_aiaic,
      buyer_paid: false,
      steps: { buyer_paid: false, sent: false, reached: false },
    },
  } as AiaicOrder;
  assert.equal(saleSteps(before)[4]?.state, "todo", "the buyer has not paid: to come");
  assert.equal(
    saleSteps({ ...before, order_state: "cancelled" } as AiaicOrder)[4]?.state,
    "stopped",
    "called off before anything was sent: stopped",
  );
});

test("A3 a link AIAIC says does not send her money on is said to pay AIAIC's account, never hers", () => {
  // AIAIC's own sentence for an order whose money it does not send her (`payment.not_onward`, on its Cashfree branch: paid
  // outside AIAIC, or through a link made before AIAIC collected buyers' payments), in its recorded D-lite answer
  const direct = mineOf("payout_mine_dlite_direct").orders.find(
    (o) => o.money?.route === "direct",
  ) as AiaicOrder;
  assert.ok(direct?.payment.not_onward, "AIAIC says its sentence on the direct order");
  assert.equal(direct.payment.link_made, false);
  assert.equal(paymentLine(direct).notOnward, false, "no link made: nothing is said of a link");
  // DERIVED, LABELLED: the same order with a link made, as a link made before AIAIC collected is (no recording holds one)
  const earlier = {
    ...direct,
    payment: { ...direct.payment, link_made: true, state: "paid" },
  } as AiaicOrder;
  assert.equal(
    paymentLine(earlier).notOnward,
    true,
    "a made link AIAIC says does not send her money on",
  );
  const noLink = mineOf("farmer_app_mine_after_pickup").orders[0] as AiaicOrder;
  assert.equal(noLink.payment.link_made, false);
  // (R2-4 lane PA, WF-05: CHANGED ON PURPOSE. A real order, picked up, on a server that takes no word of a payment
  // outside AIAIC: AIAIC says `direct_payment_not_approved`, neither that it can still make the link nor that none can be
  // made, so its payment's own state is said ("No payment yet"), never "agree the payment with the buyer before you hand
  // over", which tells her to arrange it by hand and was untrue after a pickup besides. A75 holds every position.)
  assert.equal(noLink.money?.why_not_report?.code, "direct_payment_not_approved");
  assert.deepEqual(paymentLine(noLink), {
    key: "aiaic.pay.state.not_connected",
    state: noLink.payment.state,
    notOnward: false,
  });
});

test("A28 a collect order's line never says the link does not send her money on: AIAIC's not_onward decides (MONEY-06)", () => {
  // AIAIC's real answer (recorded by its reports/handover_tools/record_trip_and_payout_answers.py): her paid collect order
  const collect = mineOf("collect_mine_paid").orders.find((o) => o.from_aiaic) as AiaicOrder;
  assert.ok(collect, "the recording holds a collect order");
  assert.ok(
    collect.payment.link_made && !collect.payment.not_onward,
    "paid by a collect link; AIAIC says nothing else",
  );
  assert.equal(paymentLine(collect).notOnward, false);
  // AIAIC's per-order fact for a UPI ID passes through this server as AIAIC said it (round 4, R3-MONEY-C)
  assert.equal(collect.from_aiaic?.upi_one_lakh_or_more, false);
  // (a made link AIAIC says does not send her money on still says so: A3)
});

test("A4 her money's sentence is AIAIC's key, with rupees and India's day filled in", () => {
  // AIAIC's real answer (its D-lite recording): an operator recorded that she got the money outside AIAIC
  const direct = mineOf("payout_mine_dlite_direct").orders.find(
    (o) => o.money?.route === "direct",
  ) as AiaicOrder;
  const got = sayKey(direct.money?.say ?? null);
  assert.ok(got);
  assert.equal(got.key, "aiaic.farmer.money.direct.said_got");
  assert.equal(got.values["amount"], "₹23,880");
  assert.equal(got.values["ref"], undefined, "a reference AIAIC did not send is not said");
  // the day is India's day of AIAIC's own time (the recording's, so read from it: UTC+5:30, as below)
  const gotAt = String(direct.money?.say?.values["day"] ?? "");
  assert.ok(/^\d{4}-\d{2}-\d{2}T/.test(gotAt), `AIAIC's time: "${gotAt}"`);
  assert.equal(
    got.values["day"],
    new Date(Date.parse(gotAt) + 330 * 60_000).toISOString().slice(0, 10),
    "India's day of AIAIC's own time",
  );
  assert.equal(dayOf("2026-10-23T20:00:50+00:00"), "2026-10-24", "01:30 on 24 Oct in India");
  assert.equal(dayOf("2026-10-23T18:29:59+00:00"), "2026-10-23");
  assert.equal(dayOf("2026-10-23T18:30:00+00:00"), "2026-10-24");
  assert.equal(rupees(20261.36), "₹20,261.36");
  assert.equal(rupees(159200), "₹1,59,200");
});

/** Every key AIAIC's payout store answers with (engine/trade/payout_store.py `money_for_her`, at d2a91750): her app
 * must word each. */
const AIAIC_SAY_KEYS = [
  "farmer.money.direct.ask",
  "farmer.money.direct.said_got",
  "farmer.money.direct.said_not_yet",
  "farmer.money.direct.buyer_says",
];

test("A5 every money key AIAIC says (recorded or listed) is worded in en, mr and hi", () => {
  const seen = new Set(AIAIC_SAY_KEYS);
  for (const name of MINE_FIXTURES) {
    const mine = mineOf(name);
    for (const o of mine.orders) if (o.money?.say?.key) seen.add(o.money.say.key);
  }
  for (const key of seen) {
    for (const lang of ["en", "mr", "hi"] as const) {
      assert.ok(DICTS[lang][`aiaic.${key}`], `${lang} has no words for ${key}`);
    }
  }
});

test("A6 offers are AIAIC's own: Accept only where AIAIC says the offer can be accepted", () => {
  const withOffer = mineOf("practice_mine_with_offer");
  const views = offerViews(withOffer);
  assert.equal(views.length, 1);
  assert.equal(views[0]?.canAnswer, true);
  assert.equal(views[0]?.chip, "open");
  const expired = offerViews(mineOf("farmer_app_mine_offer_expired"));
  assert.ok(
    expired.some((v) => v.chip === "expired" && !v.canAnswer),
    "an expired offer has no Accept",
  );
  for (const v of [...views, ...expired]) {
    if (v.canAnswer) assert.equal(v.offer.can_accept, true);
  }
});

test("A7 the payments page's totals: agreed leaves out a called-off sale; sent and in her bank only as AIAIC says them", () => {
  // AIAIC collects, then sends her money (Cashfree since 4 Nov 2026): its own steps, the send's own amount
  const paidOrders = mineOf("collect_mine_paid").orders;
  const paid = moneyTotals(paidOrders);
  assert.deepEqual(
    [paid.paidByBuyers, paid.sentToHer, paid.settled],
    [paidOrders[0]?.amount_inr, 0, 0],
    "the buyer paid, nothing sent yet",
  );
  const sendOf = (name: string) =>
    (mineOf(name).orders[0] as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending;
  const amount = sendOf("collect_mine_processing")?.amount_inr ?? Number.NaN;
  assert.ok(amount > 0, `the recording's send carries its amount: ${amount}`);
  const moving = moneyTotals(mineOf("collect_mine_processing").orders);
  assert.deepEqual(
    [moving.sentToHer, moving.settled],
    [amount, 0],
    "on its way: sent, not in her bank",
  );
  const reached = moneyTotals(mineOf("collect_mine_processed").orders);
  assert.deepEqual([reached.sentToHer, reached.settled], [amount, amount], "it reached her bank");
  const stale = moneyTotals(mineOf("collect_mine_stale").orders);
  assert.deepEqual(
    [stale.sentToHer, stale.settled],
    [amount, amount],
    "beside the sale that reached her, a send whose answer is not known is neither sent nor in her bank",
  );
  const refundOrders = mineOf("farmer_app_mine_refund_owed").orders;
  const refund = moneyTotals(refundOrders);
  assert.equal(
    refund.sentToHer,
    0,
    "a sale called off after the buyer paid: nothing was sent to her",
  );
  const standing = refundOrders.filter((o) => o.order_state !== "cancelled");
  assert.ok(standing.length < refundOrders.length, "the recording has a called-off sale");
  assert.equal(
    refund.agreed,
    standing.reduce((sum, o) => sum + o.amount_inr, 0),
    "a called-off sale is not agreed money",
  );
});

test('A65 "Sent to you" counts only money that has left AIAIC\'s account (the audit of 4 Nov 2026, AN-2): in AIAIC\'s own answers, a send Cashfree has queued, and one it holds for AIAIC\'s approval, are in neither "Sent to you" nor "In your bank"', () => {
  type Send = NonNullable<FromAiaic["sending"]>;
  /** AIAIC's money left its account: Cashfree took it (processing), it reached her bank (processed), or AIAIC's team
   * recorded a bank transfer it made by hand (recorded). */
  const LEFT = ["processing", "processed", "recorded"];
  const cents = (n: number) => Math.round(n * 100) / 100;
  for (const [name, held] of [
    ["collect_mine_queued", "queued"],
    ["collect_mine_approval_pending", "pending"],
  ] as const) {
    const orders = mineOf(name).orders;
    const sends = orders
      .map((o) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending)
      .filter((s): s is Send => Boolean(s));
    const waiting = sends.filter((s) => s.status === held);
    assert.ok(waiting.length > 0, `${name}: AIAIC's answer holds a send at ${held}`);
    assert.ok(
      waiting.every((s) => s.amount_inr > 0),
      `${name}: each ${held} send carries its amount`,
    );
    const sum = (keep: (s: Send) => boolean) =>
      cents(sends.filter(keep).reduce((n, s) => n + s.amount_inr, 0));
    const totals = moneyTotals(orders);
    assert.equal(
      totals.sentToHer,
      sum((s) => LEFT.includes(s.status)),
      `${name}: "Sent to you" is only what has left AIAIC's account, never a ${held} send`,
    );
    assert.equal(
      totals.settled,
      sum((s) => s.status === "processed"),
      `${name}: "In your bank" is only what reached it`,
    );
    for (const o of orders) {
      const fa = (o as { from_aiaic?: FromAiaic | null }).from_aiaic;
      if (fa?.sending?.status === held)
        assert.deepEqual(
          [fa.steps?.sent, fa.steps?.reached],
          [false, false],
          `${name}: AIAIC says a ${held} send neither sent nor reached`,
        );
    }
  }
  assert.equal(
    moneyTotals(mineOf("collect_mine_queued").orders).sentToHer,
    0,
    "her one send queued: nothing sent to her yet",
  );
});

test("A15 every code her screens word from AIAIC's answers has words in en, mr and hi", () => {
  const keys = new Set<string>();
  for (const name of MINE_FIXTURES) {
    const mine = mineOf(name);
    for (const l of mine.listings) {
      keys.add(`aiaic.lots.status.${l.status}`);
      for (const o of l.offers) {
        if (o.why_not_accept) keys.add(`aiaic.refused.${o.why_not_accept.code}`);
        if (o.terms_code) keys.add(`aiaic.terms.${o.terms_code}`);
        if (o.buyer_type) keys.add(`aiaic.buyer.${o.buyer_type}`);
      }
    }
    for (const o of mine.orders) {
      keys.add(`aiaic.pay.state.${o.payment.state}`);
      if (o.her_next_step) keys.add(`aiaic.sale.next.${o.her_next_step}`);
      if (o.cancel_reason_code) keys.add(`aiaic.sale.cancel_reason.${o.cancel_reason_code}`);
      if (o.terms_code) keys.add(`aiaic.terms.${o.terms_code}`);
      if (o.buyer_type) keys.add(`aiaic.buyer.${o.buyer_type}`);
    }
  }
  assert.ok(keys.size >= 15, `only ${keys.size} codes read`);
  for (const key of keys) {
    for (const lang of ["en", "mr", "hi"] as const)
      assert.ok(DICTS[lang][key], `${lang} has no words for ${key}`);
  }
});

function est(name: string): TransportEstimate {
  return answer<TransportEstimate>(name);
}

test("A8 the transport card: a road is drawn as a road, an estimate dashed, every credit kept", () => {
  const road = est("transport_estimate_road");
  const guess = est("transport_estimate_estimate");
  assert.equal(road.distance.method, "road");
  const r = routeSketch(road, 320, 110);
  assert.equal(r.dashed, false);
  assert.equal(r.path.split(" ").length, road.route?.coordinates.length);
  const g = routeSketch(guess, 320, 110);
  assert.equal(g.dashed, true, "an estimate is never drawn as a road");
  assert.equal(g.path.split(" ").length, 2);
  for (const p of [...r.path.split(" "), ...g.path.split(" ")]) {
    const [x, y] = p.slice(1).split(",").map(Number);
    assert.ok(x !== undefined && x >= 0 && x <= 320 && y !== undefined && y >= 0 && y <= 110);
  }
  const credits = attributionsOf(road.attribution).map((a) => a.text);
  assert.equal(credits[0], "© OpenStreetMap contributors");
  assert.ok(credits.includes("Powered by Geoapify"), "Geoapify's road keeps its credit");
  assert.deepEqual(
    attributionsOf(guess.attribution).map((a) => a.text),
    ["© OpenStreetMap contributors"],
  );
  assert.deepEqual(
    attributionsOf([], []).map((a) => a.text),
    ["© OpenStreetMap contributors"],
    "OpenStreetMap's credit stays even when an answer carries none",
  );
});

test("A9 the vehicle in her language, each rate source with its date, MSRTC's chart as its own", () => {
  const guess = est("transport_estimate_estimate");
  assert.equal(vehicleName(guess, "mr"), "एस / दोस्त / पिकअप (1.5 टन)");
  assert.equal(vehicleName(guess, "en"), "ACE / DOST / PICKUP (1.5 TON)");
  const sources = rateSources(guess);
  assert.ok(sources.length >= 2);
  for (const s of sources) assert.ok(s.url.startsWith("https://"), s.name);
  assert.ok(
    sources.some((s) => s.day === "2026-10-10"),
    "TruckGuru's page date is said",
  );
  const msrtc = est("transport_estimate_msrtc");
  assert.equal(msrtc.rate.kind, "official");
  assert.equal(rateSources(msrtc)[0]?.day, "2023-07-31");
  const several = est("transport_estimate_several_trips");
  assert.equal(several.trips, 2);
});

test("A10 every transport note and refusal AIAIC sends is worded in en, mr and hi", () => {
  const codes = new Set<string>();
  for (const name of [
    "transport_estimate_estimate",
    "transport_estimate_road",
    "transport_estimate_msrtc",
    "transport_estimate_several_trips",
    "transport_estimate_short_trip",
  ]) {
    for (const n of est(name).notes) codes.add(`aiaic.transport.note.${n.code}`);
  }
  const refused = answer<{ detail: { reason_code: string } }>("transport_refused_mandi_not_held");
  codes.add(`aiaic.refused.${refused.detail.reason_code}`);
  for (const route of ["urban_urban", "rural_urban", "rural_rural"])
    codes.add(`aiaic.transport.route.${route}`);
  // push 3 (lane LOC-ANN, LA-START): her trips from her location, as AIAIC's samples answer them (SYNTHETIC), each note
  // worded; every note about "your location" also said as this phone's or her kept place's (F-04); and the card's own
  // lines for whose start it was, a start let go, and a trip too near
  for (const name of [
    "location_estimate_from_point_farmer_en.sample",
    "location_estimate_from_kept_farmer.sample",
  ])
    for (const n of est(name).notes) codes.add(`aiaic.transport.note.${n.code}`);
  for (const code of ["from_your_location", "near_your_location", "near_your_location_warehouse"])
    for (const whose of ["", ".phone", ".kept"]) codes.add(`aiaic.transport.note.${code}${whose}`);
  for (const line of ["trip.from", "trip.fell_back", "trip.too_near", "your_location"])
    for (const whose of ["phone", "kept"]) codes.add(`aiaic.location.${line}.${whose}`);
  codes.add("aiaic.location.trip.change");
  for (const key of codes) {
    for (const lang of ["en", "mr", "hi"] as const)
      assert.ok(DICTS[lang][key], `${lang} has no words for ${key}`);
  }
});

/**
 * A10b THE PER-KM NOTE SAYS WHAT AIAIC WORKED OUT (6 Nov 2026). Since 24 Oct AIAIC's per-km rate is the MEDIAN of the
 * published rate cards (its note: "the median of {n} published rate cards"), and its website and the Gov Ops portal say
 * "the middle of". This app's words still said "the average" in all three languages: true for two cards only. On the
 * several-trips answer (three cards) the median is Rs 78 a km where the average would be Rs 69.33. Read from EVERY
 * estimate here recorded from today's AIAIC that carries the note, so a change in what AIAIC says is seen here (the
 * audit of 6 Nov, F3: the 1 q trip of the sale steps had been left out; the list is now held to the folder, so one
 * recorded later is not left out either). `transport_estimate_estimate` is the server's answer from before 24 Oct, kept
 * for its missing names (it averaged): the transport manifest keeps it from an earlier server, and it is not read here.
 * Each line keeps the count of rate cards and says the rate is no quote (N3), as AIAIC's own note does; in Marathi and
 * Hindi in AIAIC's own words for that (its website's `farmer.transport.note.rates_averaged` at 4ed3229,
 * aiaic-frontend/src/i18n/pages.js: "ठरलेला भाव नाही", "कोई तय भाव नहीं"; N2: the Marathi line had ended
 * "दरपत्रक नाही", the word it uses a few words before for the rate cards themselves).
 */
test("A10b the per-km note says the middle of the rate cards, as AIAIC's median, never an average; with their count, and that it is no quote", () => {
  const key = "aiaic.transport.note.rates_averaged";
  const READ = [
    "transport_estimate_road",
    "transport_estimate_several_trips",
    "transport_estimate_short_trip",
    "transport_estimate_lasalgaon_named",
    "transport_estimate_niphad_lasalgaon_1q",
    "transport_estimate_satna_ramnagar_satna_10q",
    "transport_estimate_satna_ramnagar_maihar_10q",
  ];
  // every estimate recorded from today's AIAIC that carries the note: the folder's estimates, less those the transport
  // manifest keeps from an earlier server
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "transport_recording_manifest.json"), "utf-8"),
  ) as { kept_from_an_earlier_server: Record<string, unknown> };
  const kept = Object.keys(manifest.kept_from_an_earlier_server).map((n) => n.slice(0, -5));
  const carrying = fs
    .readdirSync(FIXTURES)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -5))
    .filter(
      (name) =>
        recorded(name)._recorded?.route === "GET /transport/estimate" &&
        !kept.includes(name) &&
        (est(name).notes ?? []).some((n) => n.code === "rates_averaged"),
    );
  assert.deepEqual(
    [...carrying].sort(),
    [...READ].sort(),
    "the estimates recorded from today's AIAIC that carry the per-km note, each read here",
  );
  const caveat = { en: /\bnot a quote\b/, mr: /ठरलेला भाव नाही/, hi: /कोई तय भाव नहीं/ } as const;
  for (const name of READ) {
    const e = est(name);
    const notes = e.notes.filter((n) => n.code === "rates_averaged");
    assert.equal(notes.length, 1, `${name}: its per-km note`);
    const own = notes[0]!;
    assert.match(
      own.text ?? "",
      /\bmedian\b/,
      `${name}: AIAIC's note no longer says the median; read what it works out`,
    );
    assert.match(own.text ?? "", caveat.en, `${name}: AIAIC's note no longer says it is no quote`);
    const n = own.values?.["n"];
    assert.equal(typeof n, "number", `${name}: AIAIC's count of rate cards`);
    // her line, as the card says it: the count AIAIC sent, no blank left, and that it is no quote
    for (const lang of LANGS) {
      const said = noteLines(wordsIn(lang), e, lang).notes.find((x) => x.code === "rates_averaged");
      assert.ok(said, `${name} ${lang}: the per-km note is said`);
      assert.ok(said.text.includes(String(n)), `${name} ${lang}: the count ${n} in "${said.text}"`);
      assert.ok(!HOLE.test(said.text), `${name} ${lang}: a blank left in "${said.text}"`);
      assert.match(said.text, caveat[lang], `${name} ${lang}: "${said.text}" says it is no quote`);
    }
  }
  for (const lang of LANGS) {
    assert.ok(DICTS[lang][key]?.includes("{n}"), `${lang}: the count`);
    assert.match(DICTS[lang][key] ?? "", caveat[lang], `${lang}: that it is no quote`);
  }
  assert.match(DICTS.en[key], /\bthe middle of\b/);
  assert.doesNotMatch(DICTS.en[key], /average/i);
  assert.match(DICTS.mr[key], /मधला दर/);
  assert.doesNotMatch(DICTS.mr[key], /सरासरी/);
  assert.match(DICTS.hi[key], /बीच का/);
  assert.doesNotMatch(DICTS.hi[key], /औसत/);
  // the rate cards are one thing, and that the rate is no quote another: the Marathi line names the cards once
  assert.equal(DICTS.mr[key].split("दरपत्रक").length - 1, 1, `mr: "${DICTS.mr[key]}"`);
});

/** Names and codes a Marathi or Hindi line may carry in Latin letters (the owner's rule: names and numbers only).
 * Cashfree is AIAIC's one payments provider (its own Marathi and Hindi notice names it so; D-294). */
const LATIN_ALLOWED = new Set([
  "AIAIC",
  "Cashfree",
  "Geoapify",
  "OpenStreetMap",
  "MSRTC",
  "PAN",
  "IFSC",
  "UPI",
  "https",
]);

test("A11 every new line is in en, mr and hi, with the same blanks, and mr/hi carry no English word", () => {
  const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("aiaic."));
  assert.ok(keys.length > 150, `only ${keys.length} lines`);
  const blanks = (s: string) => (s.match(/\{[a-z_]+\}/g) ?? []).sort().join(",");
  for (const lang of ["mr", "hi"] as const) {
    const extra = Object.keys(DICTS[lang]).filter(
      (k) => k.startsWith("aiaic.") && !(k in DICTS.en),
    );
    assert.deepEqual(extra, [], `${lang} has lines English has not`);
    for (const key of keys) {
      const line = DICTS[lang][key];
      assert.ok(line, `${lang} has no ${key}`);
      assert.equal(blanks(line), blanks(DICTS.en[key] ?? ""), `${lang} ${key}: other blanks`);
      // the bank name's hint shows the letters themselves, "(A-Z)" (the audit of 4 Nov 2026, AN-1): that line only
      const own = key === "aiaic.dest.name_rule" ? line.replace("(A-Z)", "") : line;
      const words = own.replace(/\{[a-z_]+\}/g, "").match(/[A-Za-z]+/g) ?? [];
      for (const w of words) assert.ok(LATIN_ALLOWED.has(w), `${lang} ${key}: English word "${w}"`);
    }
  }
});

test("A13 one press, one key: AIAIC's key shape, never the same twice", () => {
  const a = newPressKey();
  const b = newPressKey();
  assert.match(a, PRESS_KEY_RE);
  assert.notEqual(a, b);
});

test("A14 AIAIC's refusals become codes with their facts; a plain detail never becomes a code it is not", () => {
  const far = recorded("farmer_app_price_far_refused");
  const p = client.refusalOf(far._recorded?.status ?? 0, far.answer);
  assert.equal(p.code, "price_far_from_market");
  const range = p.facts?.["range"] as Record<string, unknown>;
  assert.equal(range["lowest_per_q"], 3550);
  assert.equal(range["highest_per_q"], 4300);
  assert.equal(
    client.refusalOf(409, answer("farmer_app_accept_refused_lot_sold")).code,
    "lot_sold",
  );
  assert.equal(client.refusalOf(403, answer("farmer_app_not_a_farmer")).code, "farmers_only");
  assert.equal(client.refusalOf(404, { detail: "That district is not held." }).code, "not_found");
  assert.equal(client.refusalOf(422, { detail: [{ loc: ["body"], msg: "x" }] }).code, "invalid");
  assert.equal(
    client.refusalOf(400, { detail: { error: "unknown query parameter(s)", unknown: ["x"] } }).code,
    "refused",
  );
  assert.equal(client.refusalOf(503, { detail: "database unavailable" }).code, "aiaic_unavailable");
  // her photos' own pace and the photos AIAIC makes at once (push 13's fix round, P13-9): each said as itself
  assert.equal(
    client.refusalOf(429, { detail: { reason_code: "photo_too_many", message: "x" } }).code,
    "photo_too_many",
  );
  assert.equal(client.refusalOf(429, { detail: "Too many requests" }).code, "aiaic_busy");
  assert.equal(
    client.refusalOf(503, {
      detail: { reason_code: "photo_busy", message: "x", retry_after_s: 60 },
    }).code,
    "photo_busy",
  );
});

// ---------------------------- A, the audit fix round of 24 Oct 2026: ANN-1 to ANN-6 and ENG-01's rule for her screen

const LANGS = ["en", "mr", "hi"] as const;
/** This app's `t()` (i18n.tsx) in one language: her words, else English, else the key; only the given blanks filled. */
function wordsIn(lang: (typeof LANGS)[number]) {
  return (key: string, vars?: Record<string, string | number>): string => {
    const template = DICTS[lang][key] ?? DICTS.en[key] ?? key;
    if (!vars) return template;
    return Object.entries(vars).reduce(
      (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
      template,
    );
  };
}
const HOLE = /\{[a-z_]+\}/;
const blanksOf = (s: string | undefined) => new Set((s ?? "").match(/\{[a-z_]+\}/g) ?? []);

type Derived = {
  _derived: { from: string; changes: { path: (string | number)[]; value: unknown }[] };
  answer: unknown;
};
const DERIVED = JSON.parse(
  fs.readFileSync(path.join(FIXTURES, "derived_mine_report_without_amount.json"), "utf-8"),
) as Derived;

test("A16 ANN-1 a sentence never shows a hole: a fact AIAIC did not send is said by the same sentence without it", () => {
  for (const [key, [facts, without]] of Object.entries(WITHOUT)) {
    for (const lang of LANGS) {
      const full = blanksOf(DICTS[lang][`aiaic.${key}`]);
      const any = DICTS[lang][`aiaic.${without}`];
      assert.ok(any, `${lang} has no words for ${without}`);
      for (const f of facts) {
        assert.ok(full.has(`{${f}}`), `${lang} ${key} prints no {${f}}`);
        assert.ok(!blanksOf(any).has(`{${f}}`), `${lang} ${without} still prints {${f}}`);
      }
      const none = Object.fromEntries(facts.map((f) => [f, null]));
      const said = moneySaid(wordsIn(lang), { key, values: { amount: 79600, ...none } });
      assert.ok(said && !HOLE.test(said), `${lang} ${key} without ${facts.join("/")}: "${said}"`);
    }
    assert.equal(keyFor(key, Object.fromEntries(facts.map((f) => [f, "x"]))), key);
    assert.equal(keyFor(key, {}), without);
  }

  // the derived fixture is its recording with only the listed changes (it cannot drift from either)
  const rebuilt = structuredClone(answer<unknown>(DERIVED._derived.from.replace(/\.json$/, "")));
  for (const c of DERIVED._derived.changes) {
    let node: any = rebuilt;
    for (const step of c.path.slice(0, -1)) node = node[step];
    node[c.path[c.path.length - 1] as string | number] = c.value;
  }
  assert.deepEqual(rebuilt, DERIVED.answer, "derived = its recording + the listed changes");

  // her report sent without an amount: AIAIC keeps no amount, and her sentence says none
  const direct = client
    .mineForBrowser(DERIVED.answer)
    .orders.find((o) => o.money?.route === "direct") as AiaicOrder;
  assert.equal(direct.money?.say?.key, "farmer.money.direct.said_got");
  assert.equal(direct.money?.say?.values["amount"], null);
  for (const lang of LANGS) {
    const said = moneySaid(wordsIn(lang), direct.money?.say ?? null);
    assert.equal(said, DICTS[lang]["aiaic.farmer.money.direct.said_got_any"], lang);
  }

  // every sentence AIAIC said in the recordings, in each language: no hole, no raw key
  for (const name of MINE_FIXTURES) {
    const mine = mineOf(name);
    const says: AiaicSay[] = mine.orders.map((o) => o.money?.say ?? null);
    for (const lang of LANGS) {
      for (const say of says) {
        const s = moneySaid(wordsIn(lang), say);
        if (s !== null)
          assert.ok(!HOLE.test(s) && !s.includes("aiaic."), `${name} ${lang}: "${s}"`);
      }
    }
  }
});

test("A17 ENG-01 'Did the buyer pay you?' only where the money is outside AIAIC or her produce was handed over", () => {
  const en = wordsIn("en");
  // AIAIC's real answer (its D-lite recording): her practice order just accepted, no link yet; AIAIC takes no word of hers
  // there while it can still make the buyer's link (its own rule since the audit of 24 Oct 2026, ENG-01:
  // `link_still_possible`)
  const fresh = mineOf("payout_mine_dlite_direct").orders.find(
    (o) => o.order_state === "accepted" && !o.payment.link_made && o.money?.route !== "direct",
  ) as AiaicOrder;
  assert.ok(fresh, "the recording's practice order, just accepted, no link yet");
  assert.equal(
    fresh.money?.can_report,
    false,
    "AIAIC takes no word of hers while it can make the link",
  );
  assert.equal(fresh.money?.why_not_report?.code, "link_still_possible", "AIAIC's own reason");
  assert.equal(
    asksHerWord(fresh),
    false,
    "just accepted, no link yet: no question (a 'Not yet' closes the link)",
  );
  assert.equal(moneyCard(en, fresh), null, "and no money card on that order");
  // where AIAIC takes her word (`can_report`), the question still waits for her produce to be handed over
  const takes = {
    ...fresh,
    money: {
      ...(fresh.money as NonNullable<AiaicOrder["money"]>),
      can_report: true,
      why_not_report: null,
    },
  };
  assert.equal(asksHerWord(takes), false, "her word taken, nothing handed over: no question yet");
  const step = (stage: string) => ({ stage, status: "done", created_at: fresh.created_at });
  const handed = { ...takes, fulfilment: [step("pickup")] };
  assert.equal(asksHerWord(handed), true, "handed over: she is asked");
  assert.deepEqual(moneyCard(en, handed), {
    line: DICTS.en["aiaic.farmer.money.direct.ask"],
    asks: true,
  });
  assert.equal(
    asksHerWord({ ...takes, fulfilment: [step("delivery_exception")] }),
    false,
    "a problem on the way is no handover",
  );
  const direct = client
    .mineForBrowser(DERIVED.answer)
    .orders.find((o) => o.money?.route === "direct") as AiaicOrder;
  assert.equal(direct.fulfilment.length, 0);
  assert.equal(asksHerWord(direct), true, "the money recorded as outside AIAIC: she is asked");
  assert.equal(moneyCard(en, direct)?.line, DICTS.en["aiaic.farmer.money.direct.said_got_any"]);
  const money = handed.money as NonNullable<AiaicOrder["money"]>;
  assert.equal(asksHerWord({ ...handed, money: { ...money, can_report: false } }), false);
  for (const name of MINE_FIXTURES)
    for (const o of mineOf(name).orders)
      if (asksHerWord(o)) assert.equal(o.money?.can_report, true);
  // no screen reads `can_report` itself: her question and buttons come from `moneyCard` only
  const dir = path.join(APP, "src", "components", "farm", "aiaic");
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")))
    assert.ok(!fs.readFileSync(path.join(dir, file), "utf-8").includes("can_report"), file);
  assert.ok(
    fs.readFileSync(path.join(dir, "AiaicOrderDetail.tsx"), "utf-8").includes("card?.asks"),
    "her buttons show only where moneyCard asks",
  );
});

/** AIAIC's recorded list of Maharashtra's districts (GET /places/districts?state=mh&lang=en, copied from AIAIC). */
const MH_DISTRICTS = answer<{ districts: DistrictRow[] }>("places_districts_mh_en").districts;

test("A18 ANN-2 the transport card starts from the district her pickup names; none named: she chooses", () => {
  assert.equal(MH_DISTRICTS.length, 36);
  const store = JSON.parse(
    fs.readFileSync(path.join(APP, "data", "transactions.json"), "utf-8"),
  ) as { orders: { id: string; pickupLocation: string; deliveryDestination: string }[] };
  const start = (id: string) => {
    const o = store.orders.find((x) => x.id === id);
    assert.ok(o, id);
    return { pickup: startDistrict(MH_DISTRICTS, [], o.pickupLocation), o };
  };
  assert.equal(start("ORD-20261019-8421").pickup, "kolhapur", "'Shirol, Kolhapur District'");
  const gate = start("ORD-20261021-9964");
  assert.equal(gate.pickup, "", "'Main Farm Gate / APMC Depot' names no district: she chooses");
  assert.equal(
    startDistrict(MH_DISTRICTS, [], `${gate.o.pickupLocation} ${gate.o.deliveryDestination}`),
    "kolhapur",
    "with the destination read too it would start at the BUYER's district",
  );
  const page = fs.readFileSync(path.join(APP, "src", "routes", "orders.$orderId.tsx"), "utf-8");
  const at = page.indexOf("<TransportCostCard");
  const card = page.slice(at, page.indexOf("/>", at));
  assert.match(card, /fromText=\{order\.pickupLocation\}/, "the order page passes her pickup only");
  assert.ok(
    !card.includes("deliveryDestination"),
    "the buyer's end is never read for her district",
  );

  assert.equal(startDistrict(MH_DISTRICTS, [], "Near Pune road, Nashik"), "pune");
  assert.equal(startDistrict(MH_DISTRICTS, [], "Punerkar Wadi"), "", "whole words only");
  assert.equal(startDistrict(MH_DISTRICTS, [], "Mumbai Suburban depot"), "mumbai sub");
  assert.equal(startDistrict(MH_DISTRICTS, [], "near Aurangabad"), "aurangabad");
  assert.equal(startDistrict(MH_DISTRICTS, [], "Chhatrapati Sambhajinagar APMC"), "aurangabad");
  assert.equal(
    startDistrict(MH_DISTRICTS, ["Nashik"], "Kolhapur"),
    "nashik",
    "the sale's district first",
  );
  assert.equal(startDistrict(MH_DISTRICTS, [null, "Ahilyanagar"], null), "ahmednagar");
  assert.equal(startDistrict(MH_DISTRICTS, ["Indore"], null), "", "not in the list: she chooses");
  assert.equal(startDistrict(MH_DISTRICTS, [], ""), "");
  for (const file of ["TransportCostCard.tsx", "AiaicSellForm.tsx"]) {
    const src = fs.readFileSync(
      path.join(APP, "src", "components", "farm", "aiaic", file),
      "utf-8",
    );
    assert.ok(!src.includes("districtList[0]"), `${file} falls back to the list's first district`);
    assert.ok(src.includes("startDistrict("), `${file} does not start from startDistrict`);
  }
});

test("A27 her trip's notes from a REAL 1 q estimate: every note said in mr and hi, no English word, each source once", () => {
  // recorded by AIAIC's reports/handover_tools/record_trip_and_payout_answers.py (from her taluka, Niphad, to Lasalgaon)
  const e = est("transport_estimate_niphad_lasalgaon_1q");
  assert.ok(
    e.notes.length >= 5 && e.notes.some((n) => n.source?.name),
    "the recording holds its notes and a source",
  );
  const named = [
    ...new Set(e.notes.filter((n) => n.source?.name).map((n) => n.source?.name ?? "")),
  ];
  for (const lang of LANGS) {
    const { notes, sources } = noteLines(wordsIn(lang), e, lang);
    assert.deepEqual(
      notes.map((n) => n.code),
      e.notes.map((n) => n.code),
      `${lang}: a note left unsaid`,
    );
    assert.deepEqual(
      sources.map((s) => s.name),
      named,
      `${lang}: each source named once`,
    );
    if (lang === "en") continue;
    // her taluka by the name held in her script; where none is held, its Latin name is a name, not an English word
    const own = e.from.taluka?.names?.[lang] ?? "";
    for (const n of notes) {
      const words = (own ? n.text.replaceAll(own, "") : n.text).match(/[A-Za-z]+/g) ?? [];
      for (const w of words)
        assert.ok(LATIN_ALLOWED.has(w), `${lang} ${n.code}: English word "${w}" in "${n.text}"`);
      assert.ok(!HOLE.test(n.text), `${lang} ${n.code}: a blank left in "${n.text}"`);
    }
  }
  const mr = noteLines(wordsIn("mr"), e, "mr").notes.find((n) => n.code === "from_taluka_town");
  assert.ok(
    mr?.text.includes(e.from.taluka?.names?.mr ?? "?"),
    `her taluka in Marathi: "${mr?.text}"`,
  );
});

test("A19 ANN-3 MSRTC's official chart is said in her language; its full English name only in the link's title", () => {
  const msrtc = est("transport_estimate_msrtc");
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const links = sourcesSaid(t, msrtc);
    assert.equal(links.length, 1);
    assert.equal(links[0]?.text, t("aiaic.transport.source.official", { day: "2023-07-31" }));
    assert.equal(links[0]?.title, msrtc.rate.source?.name);
    if (lang === "en") continue;
    for (const w of (links[0]?.text ?? "").match(/[A-Za-z]+/g) ?? [])
      assert.ok(LATIN_ALLOWED.has(w), `${lang}: English word "${w}" in "${links[0]?.text}"`);
  }
  const several = est("transport_estimate_several_trips");
  assert.deepEqual(
    sourcesSaid(wordsIn("mr"), several).map((s) => s.text),
    [
      "TruckGuru (2026-10-10)",
      "Mukund Logistics (2026-09-09)",
      `fr8.in (${DICTS.mr["aiaic.transport.undated"]})`,
    ],
  );
  for (const s of sourcesSaid(wordsIn("hi"), several))
    assert.ok(s.url.startsWith("https://"), `${s.text}: ${s.url}`);
  const card = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "TransportCostCard.tsx"),
    "utf-8",
  );
  assert.ok(card.includes("sourcesSaid(t, est)"), "the card's sources line is sourcesSaid's");
  assert.ok(!card.includes("rateSources("), "no source name printed as it comes");
});

test("A20 ANN-4/ANN-6 a press never hangs, and AIAIC's crisis card turns the whole page into it", async () => {
  const thrown = await pressed<true>(() => Promise.reject(new Error("this server not reached")));
  // lane A4 (A4-UNAVAILABLE, 4 Dec 2026): a press lost may have reached AIAIC: said as its answer not come back, never
  // "Nothing was changed" (the contact suite's C15)
  assert.equal(!thrown.ok ? thrown.problem.code : "", "aiaic_answer_lost");
  assert.deepEqual(await pressed(() => Promise.resolve({ ok: true as const, data: 7 })), {
    ok: true,
    data: 7,
  });
  const raised: AiaicProblem[] = [];
  const raise = (p: AiaicProblem) => void raised.push(p);
  const crisis = problem("crisis", {
    status: 200,
    crisis: { answer: null, message: null, helplines: [{ name: "Tele-MANAS", phone: "14416" }] },
  });
  const refusal: AiaicResult<true> = { ok: false, problem: crisis };
  assert.deepEqual(await pressAndRaise(() => Promise.resolve(refusal), raise), refusal);
  assert.deepEqual(raised, [crisis], "the crisis card is raised to the page");
  await pressAndRaise<true>(
    () => Promise.resolve({ ok: false, problem: problem("lot_sold", { status: 409 }) }),
    raise,
  );
  await pressAndRaise<true>(() => Promise.reject(new Error("lost")), raise);
  assert.equal(raised.length, 1, "a refusal or a lost call raises nothing");

  // every press of the AIAIC screens goes through `press` (never hanging; the crisis raised)
  const WRITES = ["sellProduce", "answerOffer", "stopSelling", "reportPayment"];
  const dir = path.join(APP, "src", "components", "farm", "aiaic");
  let presses = 0;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
    const src = fs.readFileSync(path.join(dir, file), "utf-8");
    for (const m of src.matchAll(/const (\w+) = useServerFn\((\w+)\)/g)) {
      if (!WRITES.includes(m[2] ?? "")) continue;
      const calls = [...src.matchAll(new RegExp(`(press\\(\\(\\) =>\\s*)?\\b${m[1]}\\(`, "g"))];
      assert.ok(calls.length > 0, `${file}: ${m[1]} is never called`);
      for (const c of calls)
        assert.ok(c[1], `${file}: ${m[1]}(...) is not inside press(() => ...)`);
      presses += calls.length;
    }
  }
  assert.equal(presses, 4, "sell, answer an offer, stop selling, her report");

  // the page's gate: with a crisis raised, the crisis card alone; without, the page
  const page = (raisedCrisis: AiaicProblem | null) =>
    renderToString(
      createElement(I18nProvider, {
        children: createElement(CrisisOnly, {
          crisis: raisedCrisis,
          children: createElement("p", null, "Paid by buyers ₹79,600"),
        }),
      }),
    );
  const on = page(crisis);
  assert.ok(
    on.includes("14416") && on.includes(DICTS.en["aiaic.crisis.title"] ?? "?"),
    "the helplines lead",
  );
  assert.ok(!on.includes("Paid by buyers"), "nothing of the page beside the crisis card");
  const off = page(null);
  assert.ok(off.includes("Paid by buyers") && !off.includes("14416"), "no crisis: the page");
  const bits = fs.readFileSync(path.join(dir, "AiaicBits.tsx"), "utf-8");
  assert.match(
    bits,
    /<CrisisFirst>\{aiaic\(\)\}<\/CrisisFirst>/,
    "every AIAIC page sits in the gate",
  );
  assert.match(
    bits,
    /if \(problem\.crisis && raise\) raise\(problem\);/,
    "a crisis problem is raised",
  );
});

test("A21 ANN-5 the demo store says where its sales are kept; the doc names its order page's AIAIC calls", () => {
  // (each assertion carries its message: a failing one without it ran for minutes in a planted-defect run, 24 Oct;
  // node:assert words such a failure from this file's source)
  const said = "its order page reads AIAIC's transport routes";
  assert.ok(!/not connected/i.test(DICTS.en["aiaic.local.line"] ?? "not connected"), said);
  assert.ok(!(DICTS.mr["aiaic.local.line"] ?? "जोडलेले नाही").includes("जोडलेले नाही"), said);
  assert.ok(!(DICTS.hi["aiaic.local.line"] ?? "जुड़ा नहीं").includes("जुड़ा नहीं"), said);
  const doc = fs.readFileSync(path.join(APP, "..", "ANNAPOORNA_INTEGRATION.md"), "utf-8");
  assert.ok(!/without the settings nothing changes/i.test(doc), "the doc names the exception");
  assert.match(doc, /transport cost card/);
  assert.ok(doc.includes(FALLBACK_BASE_URL), "the default address it calls is named");
});

// ------------------ A, 24 Oct 2026: places said in her language from AIAIC's names (contract section 20)

/**
 * AIAIC's recordings of 24 Oct 2026 (real answers of its routes as they answer with section 20, copied from AIAIC's
 * repo unchanged): the mandis near Nashik and a trip from Nashik to Lasalgaon with each place's `names`, and two Get my
 * advice answers whose market card compares mandis with `mandi_shown`, in Marathi (onion, Nashik) and Hindi (soybean,
 * Indore). The answers of the server deployed before it (`transport_nearby_nashik`, `transport_estimate_estimate`)
 * carry no names: the page then says every place as before.
 */
const NAMED_NEARBY = "transport_nearby_nashik_named";
const NAMED_TRIP = "transport_estimate_lasalgaon_named";
const NAMED_ADVICE = {
  mr: "farmer_advice_onion_nashik_mr_named",
  hi: "farmer_advice_soybean_indore_hi_named",
} as const;
type RawNames = { en: string; mr: string; hi: string; translated: { mr: boolean; hi: boolean } };
type RawNearby = { mandis: { mandi: string; names: RawNames }[] };
const LATIN = /[A-Za-z]/;
const APMC = /\bAPMC\b/i;

test("A22 a mandi near her is said in her language from AIAIC's names; its key stays; no names: as before", () => {
  const raw = answer<RawNearby>(NAMED_NEARBY);
  const kept = client.nearbyForBrowser(raw);
  assert.ok(kept.mandis.length >= 10, `only ${kept.mandis.length} mandis`);
  assert.equal(kept.mandis.length, raw.mandis.length);
  const allowed = new Set([
    "mandi",
    "state",
    "district_key",
    "straight_km",
    "road_km_estimate",
    "lat",
    "lon",
    "names",
  ]);
  const said = { mr: { whole: 0, latinKept: 0 }, hi: { whole: 0, latinKept: 0 } };
  kept.mandis.forEach((m, i) => {
    const r = raw.mandis[i]!;
    for (const k of Object.keys(m)) assert.ok(allowed.has(k), `${k} left the server`);
    assert.equal(m.mandi, r.mandi, "the key is AIAIC's label, unchanged");
    assert.deepEqual(m.names, r.names, `${r.mandi}: the names as AIAIC sent them`);
    assert.equal(placeShown(m.names, "en", m.mandi), r.names.en);
    for (const lang of ["mr", "hi"] as const) {
      const shown = placeShown(m.names, lang, m.mandi);
      assert.equal(shown, r.names[lang], `${r.mandi} in ${lang}`);
      assert.notEqual(
        shown,
        m.mandi,
        `${lang}: the market committee "${m.mandi}" is said in her words`,
      );
      assert.ok(!APMC.test(shown), `${lang}: "${shown}" says APMC`);
      if (r.names.translated[lang]) {
        assert.ok(
          !LATIN.test(shown),
          `${lang}: "${shown}" is said whole yet carries Latin letters`,
        );
        said[lang].whole += 1;
      } else said[lang].latinKept += 1;
    }
  });
  // both kinds are in the recording: a town said whole, and a town with no name held kept as written (never guessed)
  for (const lang of ["mr", "hi"] as const) {
    assert.ok(
      said[lang].whole > 0 && said[lang].latinKept > 0,
      `${lang}: ${JSON.stringify(said[lang])}`,
    );
  }

  // when AIAIC sends no names (as before): none leave this server, and every mandi is said by its label
  const before = client.nearbyForBrowser(answer("transport_nearby_nashik"));
  assert.ok(
    before.mandis.length > 0,
    "the answer kept from the server of 23 Oct 2026, which sent no names, holds mandis",
  );
  for (const m of before.mandis) {
    assert.equal("names" in m, false, `${m.mandi}: names made up`);
    for (const lang of LANGS) assert.equal(placeShown(m.names, lang, m.mandi), m.mandi);
  }

  // names of another shape are not passed on, and a blank name is no name
  assert.equal(namesOf(null), null);
  assert.equal(namesOf("Nashik"), null);
  assert.equal(namesOf({ mr: 5, hi: ["x"], en: " " }), null);
  assert.deepEqual(namesOf({ en: "Nashik", translated: { mr: "yes", hi: true }, extra: "x" }), {
    en: "Nashik",
    translated: { hi: true },
  });
  assert.equal(placeShown({ en: "Nashik", mr: "  " }, "mr", "Nashik"), "Nashik");
  assert.equal(placeShown(null, "hi", null), "");
});

test("A23 the map names her district and every mandi in her language; places are told apart by their keys", () => {
  const trip = est(NAMED_TRIP);
  const near = client.nearbyForBrowser(answer(NAMED_NEARBY)).mandis;
  const pageName = "her district, as the page's own list names it";
  assert.ok(
    near.some((m) => m.mandi === trip.to.mandi),
    "the chosen mandi is in the list near her",
  );
  for (const lang of LANGS) {
    const map = routeMapOf(trip, lang, pageName, near);
    const [home, chosen, ...dots] = map.places;
    assert.equal(home?.kind, "home");
    assert.equal(home?.label, trip.from.names?.[lang], `${lang}: her district by AIAIC's names`);
    assert.equal(chosen?.kind, "chosen");
    assert.equal(chosen?.label, trip.to.names?.[lang], `${lang}: the mandi chosen`);
    const others = near.filter((m) => m.mandi !== trip.to.mandi).slice(0, NEARBY_DOTS);
    assert.equal(others.length, near.length - 1, "the chosen mandi is not drawn twice");
    assert.deepEqual(
      dots.map((d) => d.label),
      others.map((m) => m.names?.[lang]),
      `${lang}: every dot by its names`,
    );
    if (lang !== "en") {
      for (const p of map.places) assert.ok(!APMC.test(String(p.label)), `${lang}: ${p.label}`);
    }
  }
  // names change no line and no distance
  const en = routeMapOf(trip, "en", pageName, near);
  for (const lang of ["mr", "hi"] as const) {
    const said = routeMapOf(trip, lang, pageName, near);
    assert.deepEqual(said.route, en.route);
    assert.deepEqual(said.distance, en.distance);
    assert.deepEqual(
      said.places.map((p) => [p.lat, p.lon, p.kind]),
      en.places.map((p) => [p.lat, p.lon, p.kind]),
    );
  }

  // the two names on the map never cover each other: the more southern one is said below its dot, every other above
  const drawn = en.places.map((p) => ({ lat: Number(p.lat), kind: p.kind }));
  const below = drawn.map((p) => nameBelow(p, drawn));
  assert.equal(
    below[0],
    drawn[0]!.lat < drawn[1]!.lat,
    "her district below when it is the more southern",
  );
  assert.equal(below[1], !below[0], "one of the two names above its dot, the other below");
  assert.ok(
    below.slice(2).every((b) => !b),
    "every other mandi's name above its dot",
  );
  const level = [
    { lat: 20, kind: "home" as const },
    { lat: 20, kind: "chosen" as const },
  ];
  assert.deepEqual(
    level.map((p) => nameBelow(p, level)),
    [false, true],
    "on one latitude: still one below",
  );
  assert.equal(nameBelow(drawn[0]!, drawn.slice(0, 1)), false, "one name alone: above its dot");

  // when AIAIC sends no names (as before): her district by the page's own name, else AIAIC's; a mandi by its label
  const old = est("transport_estimate_estimate");
  const oldNear = client.nearbyForBrowser(answer("transport_nearby_nashik")).mandis;
  for (const lang of LANGS) {
    const map = routeMapOf(old, lang, pageName, oldNear);
    assert.equal(map.places[0]?.label, pageName);
    assert.equal(map.places[1]?.label, old.to.mandi);
    assert.deepEqual(
      map.places.slice(2).map((p) => p.label),
      oldNear
        .filter((m) => m.mandi !== old.to.mandi)
        .slice(0, NEARBY_DOTS)
        .map((m) => m.mandi),
    );
    assert.equal(routeMapOf(old, lang, null, oldNear).places[0]?.label, old.from.district);
  }
});

// ----------- A, the audit of 6 Nov 2026 (AIAIC 4ed3229): one name AIAIC lists twice (F2), one cache for one trip (N7)

/**
 * AIAIC 4ed3229's real answers for a Satna farmer (Madhya Pradesh), recorded by AIAIC's W2 recorder
 * (reports/push2_2026-10-23/W2_record_transport.py) from a git archive of 4ed3229 and copied byte for byte: the mandis
 * near Satna hold ONE NAME TWICE, Ramnagar APMC, a village in Satna (24 km) and a town in Maihar (47 km), two entries
 * AIAIC tells apart by their `district_key` (its C10's AIAIC-05; its contract, section 20: one name AIAIC's data holds at
 * two points "stays two entries: send mandi_district"); and AIAIC's estimate for each, asked by its own district. The
 * district names the page holds for Madhya Pradesh are AIAIC's own recorded answers of GET /places/districts?state=mp in
 * en, mr and hi (recorded by AIAIC's reports/govops_di_2026-11-04/record_district_samples.py; copied byte for byte from
 * AIAIC 4ed3229's aiaic-frontend/src/test/recorded_district/).
 */
const SATNA_NEARBY = "transport_nearby_satna";
const SATNA_TRIPS = [
  "transport_estimate_satna_ramnagar_satna_10q",
  "transport_estimate_satna_ramnagar_maihar_10q",
] as const;
const RAMNAGAR = "Ramnagar APMC";
type PlaceRow = { key: string; name: string; name_en: string; translated: boolean };
const mpDistricts = (lang: (typeof LANGS)[number]) =>
  (
    JSON.parse(
      fs.readFileSync(path.join(FIXTURES, `places_districts_mp_${lang}.json`), "utf-8"),
    ) as { districts: PlaceRow[] }
  ).districts;
type RawSatna = {
  mandis: { mandi: string; district_key: string; lat: number; lon: number; names: RawNames }[];
};

/** Each of the transport card's server functions by its own handler, learnt once by calling it through a middleware
 * that only reads it (a call on the page's side runs no validator and no handler). */
let tripReadsLearnt: Map<unknown, TripRead> | null = null;
async function tripReads(): Promise<Map<unknown, TripRead>> {
  if (tripReadsLearnt) return tripReadsLearnt;
  const found = new Map<unknown, TripRead>();
  const fns: [TripRead, unknown][] = [
    ["districts", getPlacesDistricts],
    ["nearby", getNearbyMandis],
    ["estimate", getTransportEstimate],
  ];
  for (const [read, fn] of fns) {
    const reader = {
      options: {
        client: async (ctx: Record<string, unknown>) => {
          found.set(ctx["extractedFn"], read);
          return { ...ctx, result: null };
        },
      },
    };
    await runWithStartContext({ startOptions: { functionMiddleware: [reader] } } as never, () =>
      (fn as (opts: { data: unknown }) => Promise<unknown>)({ data: null }),
    );
  }
  assert.equal(found.size, 3, "each read is told apart by its own handler");
  tripReadsLearnt = found;
  return found;
}

/** The card's start (push 3, lane LOC-ANN, LA-START): her location's status and who she is, each by its own handler
 * and answered here as AIAIC says her location off, to a guest, so the card asks her trip from her district, as before
 * (the location suite asks it from her point and her kept place). Neither is a trip read: `asked` does not list them. */
let startReadsLearnt: Map<unknown, unknown> | null = null;
async function startReads(): Promise<Map<unknown, unknown>> {
  if (startReadsLearnt) return startReadsLearnt;
  const found = new Map<unknown, unknown>();
  const fns: [unknown, unknown][] = [
    [{ ok: true, data: LOCATE_OFF }, getLocateStatus],
    [
      {
        signedIn: false,
        username: null,
        displayName: null,
        signedOutNote: false,
        erasedNote: false,
      },
      whoAmI,
    ],
  ];
  for (const [answer, fn] of fns) {
    const reader = {
      options: {
        client: async (ctx: Record<string, unknown>) => {
          found.set(ctx["extractedFn"], answer);
          return { ...ctx, result: null };
        },
      },
    };
    await runWithStartContext({ startOptions: { functionMiddleware: [reader] } } as never, () =>
      (fn as (opts: { data: unknown }) => Promise<unknown>)({ data: null }),
    );
  }
  assert.equal(found.size, 2, "each start read is told apart by its own handler");
  startReadsLearnt = found;
  return found;
}

/**
 * A PART OF A PAGE DRAWN AS THE BROWSER DRAWS IT, HERE ON THE SERVER (6 Nov 2026): rendered; then each read its render
 * made (each query, enabled, with no answer yet) is asked through its OWN query function, that is through the very server
 * function the page calls (`useServerFn`), with Start's RPC round trip stood in for by one function middleware, as
 * `inProcess` does: the function's own validator runs on what the page sent, and AIAIC's recorded answer to that request
 * (`recordedTrip`) is its answer (its handler, which asks AIAIC, never runs); then rendered again, until it asks nothing
 * more. `asked`: what each read sent, in order; `unanswered`: what no recording answers (its test fails). Nothing leaves
 * this machine. A choice she makes by a tap is not made here: the payout forms' DOM suite drives the card for that.
 */
async function drawn(
  el: ReactElement,
  lang: (typeof LANGS)[number],
  recordings: TripRecordings,
): Promise<{
  html: string;
  asked: { read: TripRead; sent: Record<string, unknown> }[];
  unanswered: string[];
}> {
  const reads = await tripReads();
  const starts = await startReads();
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const asked: { read: TripRead; sent: Record<string, unknown> }[] = [];
  const unanswered: string[] = [];
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        if (starts.has(ctx["extractedFn"]))
          return { ...ctx, result: starts.get(ctx["extractedFn"]) };
        const read = reads.get(ctx["extractedFn"]);
        assert.ok(read, "a server function the transport card does not call");
        const validator = ctx["inputValidator"] as (d: unknown) => Record<string, unknown>;
        const sent = validator(ctx["data"]);
        asked.push({ read, sent });
        const result = recordedTrip(read, sent, recordings);
        if (result === null) {
          unanswered.push(`${read} ${JSON.stringify(sent)}`);
          throw new Error(`no recording answers this ${read}`);
        }
        return { ...ctx, result };
      },
    },
  };
  const render = () =>
    renderToString(
      createElement(RouterContextProvider, {
        router: appRouter as never,
        children: createElement(QueryClientProvider, {
          client: qc,
          children: createElement(I18nProvider, { initialLang: lang, children: el }),
        }),
      }),
    ).replaceAll("<!-- -->", "");
  let html = render();
  for (let round = 0; round < 8; round += 1) {
    const todo = qc
      .getQueryCache()
      .getAll()
      .filter((q) => {
        const on = (q.options as { enabled?: unknown }).enabled;
        return q.state.status === "pending" && q.state.fetchStatus === "idle" && on !== false;
      });
    if (!todo.length) return { html, asked, unanswered };
    await runWithStartContext({ startOptions: { functionMiddleware: [rpc] } } as never, () =>
      Promise.all(todo.map((q) => q.fetch().catch(() => undefined))),
    );
    html = render();
  }
  assert.fail("the page kept asking");
}

const unescHtml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&");

/** The "To" list's choices as the card draws them: each option's value, its words, and whether it is the one chosen. */
function toOptions(html: string, lang: (typeof LANGS)[number]) {
  const at = html.indexOf(`aria-label="${escHtml(DICTS[lang]["aiaic.transport.to"] ?? "?")}"`);
  assert.ok(at >= 0, `${lang}: the "To" list`);
  const list = html.slice(at, html.indexOf("</select>", at));
  return [...list.matchAll(/<option([^>]*)>([^<]*)<\/option>/g)].map((m) => ({
    value: unescHtml(/value="([^"]*)"/.exec(m[1] ?? "")?.[1] ?? ""),
    chosen: /\sselected=""/.test(m[1] ?? ""),
    label: unescHtml(m[2] ?? ""),
  }));
}

/** The answer at a glance's trip, as `useMandiTrip` hands it to AnswerAtAGlance, said as data. */
function TripSaid(p: { district: string; state: string; toMandi: string; quantityQ?: number }) {
  const trip = useMandiTrip(p);
  const to = trip.estimate?.to as { mandi?: string; district_key?: string } | undefined;
  return createElement("output", {
    "data-glance-mandi": trip.mandi,
    "data-glance-to": to ? `${to.district_key ?? ""}|${to.mandi ?? ""}` : "",
    "data-glance-km": trip.estimate ? String(trip.estimate.distance.km) : "",
  });
}
const glanceOf = (html: string) => {
  const m = /data-glance-mandi="([^"]*)" data-glance-to="([^"]*)" data-glance-km="([^"]*)"/.exec(
    html,
  );
  assert.ok(m, "the glance's trip is drawn");
  return { mandi: unescHtml(m[1] ?? ""), to: unescHtml(m[2] ?? ""), km: m[3] ?? "" };
};

test("A66 F2 one name AIAIC lists twice (Ramnagar APMC: Satna's village, Maihar's town) is two choices she can tell apart, each with its district in her language, and her trip is asked by its own district: AIAIC 4ed3229's real Satna answers through the real card", async () => {
  const raw = answer<RawSatna>(SATNA_NEARBY);
  const twice = raw.mandis.filter((m) => m.mandi === RAMNAGAR);
  assert.deepEqual(
    twice.map((m) => m.district_key),
    ["satna", "maihar"],
    "AIAIC's list holds the one name twice, Satna's first",
  );
  const [satnaTrip, maiharTrip] = SATNA_TRIPS.map(est);
  assert.deepEqual(
    [satnaTrip?.distance.km, maiharTrip?.distance.km],
    [31.2, 61],
    "AIAIC prices two trips",
  );
  const card = createElement(TransportCostCard, {
    crop: "soybean",
    cropLabel: "Soybean",
    quantityQ: 10,
    fromState: "mp",
    fromDistrict: "satna",
  });
  for (const lang of LANGS) {
    const names = mpDistricts(lang);
    const district = (key: string) => names.find((d) => d.key === key)?.name ?? `(${key}?)`;
    const { html, asked, unanswered } = await drawn(card, lang, {
      nearby: [SATNA_NEARBY],
      estimates: [...SATNA_TRIPS],
    });
    assert.deepEqual(unanswered, [], `${lang}: a read no recording answers`);
    const options = toOptions(html, lang);
    assert.equal(
      options.length,
      raw.mandis.length,
      `${lang}: one choice for each mandi of the list`,
    );
    const shown = placeShown(twice[0]?.names, lang, RAMNAGAR);
    const both = options.filter((o, i) => raw.mandis[i]?.mandi === RAMNAGAR);
    assert.equal(both.length, 2, `${lang}: ${JSON.stringify(options)}`);
    const [satna, maihar] = both;
    assert.notEqual(
      satna?.value,
      maihar?.value,
      `${lang}: the two towns are one choice, she can pick only the first: ${JSON.stringify(both)}`,
    );
    assert.notEqual(
      satna?.label,
      maihar?.label,
      `${lang}: the two look the same: ${JSON.stringify(both)}`,
    );
    for (const [o, own, other] of [
      [satna, "satna", "maihar"],
      [maihar, "maihar", "satna"],
    ] as const) {
      assert.ok(
        o?.label.includes(shown),
        `${lang}: "${o?.label}" says the mandi as AIAIC names it`,
      );
      assert.ok(
        o?.label.includes(district(own)) && !o.label.includes(district(other)),
        `${lang}: "${o?.label}" names its district, ${district(own)}, as AIAIC's list says it`,
      );
      if (lang !== "en") {
        // her words only: the mandi's own Latin name (AIAIC holds none in her script) is a name, never an English word
        const latin = o?.label.replace(shown, "").match(/[A-Za-z]+/g) ?? [];
        assert.deepEqual(latin, [], `${lang}: English in "${o?.label}"`);
      }
    }
    // every mandi the list holds once is said by its name alone, as before
    raw.mandis.forEach((m, i) => {
      if (m.mandi === RAMNAGAR) return;
      assert.equal(options[i]?.label, placeShown(m.names, lang, m.mandi), `${lang}: ${m.mandi}`);
    });
    // her first trip: the first mandi at least 5 km away, Satna's Ramnagar (24 km), asked with its own state and district
    assert.ok(
      satna?.chosen && !maihar?.chosen,
      `${lang}: Satna's is the one chosen: ${JSON.stringify(both)}`,
    );
    const trips = asked.filter((a) => a.read === "estimate");
    assert.equal(trips.length, 1, `${lang}: one trip asked`);
    assert.equal(trips[0]?.sent["mandi"], RAMNAGAR);
    assert.equal(trips[0]?.sent["mandi_state"], "mp");
    assert.equal(trips[0]?.sent["mandi_district"], "satna", `${lang}: asked by its own district`);
    const fare = rupeeRange(satnaTrip?.cost.low_rs, satnaTrip?.cost.high_rs);
    assert.ok(html.includes(fare), `${lang}: Satna's fare, ${fare}`);
    assert.ok(
      !html.includes(rupeeRange(maiharTrip?.cost.low_rs, maiharTrip?.cost.high_rs)),
      `${lang}: Maihar's fare is not shown for Satna's trip`,
    );
  }
  // a district the page's list does not hold (a parsed copy of AIAIC's list for Madhya Pradesh, Maihar taken out in
  // memory): the choice says AIAIC's own key for it, never a name made up
  for (const lang of LANGS) {
    const without = mpDistricts(lang).filter((d) => d.key !== "maihar");
    const r = await drawn(card, lang, {
      districts: without,
      nearby: [SATNA_NEARBY],
      estimates: [...SATNA_TRIPS],
    });
    const keyed = toOptions(r.html, lang).filter((o, i) => raw.mandis[i]?.mandi === RAMNAGAR);
    assert.ok(
      keyed[1]?.label.includes("maihar") && !keyed[1].label.includes("Maihar"),
      `${lang}: "${keyed[1]?.label}"`,
    );
    assert.notEqual(keyed[0]?.label, keyed[1]?.label, `${lang}: the two look the same`);
  }
});

test("A67 F2 the map keeps the two apart: the other town of the name is drawn as its own dot, the chosen one once", () => {
  const near = client.nearbyForBrowser(answer(SATNA_NEARBY)).mandis;
  for (const [name, other] of [
    [SATNA_TRIPS[0], "maihar"],
    [SATNA_TRIPS[1], "satna"],
  ] as const) {
    const trip = est(name);
    const twin = near.find((m) => m.mandi === RAMNAGAR && m.district_key === other);
    assert.ok(twin, `the Ramnagar APMC of ${other} is in the list`);
    for (const lang of LANGS) {
      const [, chosen, ...dots] = routeMapOf(trip, lang, null, near).places;
      assert.deepEqual(
        [chosen?.lat, chosen?.lon],
        [trip.to.lat, trip.to.lon],
        `${name}: the chosen`,
      );
      assert.ok(
        dots.some((d) => d.lat === twin.lat && d.lon === twin.lon),
        `${name} ${lang}: the other Ramnagar APMC, ${other}'s, is not drawn: ${JSON.stringify(dots)}`,
      );
      assert.ok(
        !dots.some((d) => d.lat === trip.to.lat && d.lon === trip.to.lon),
        `${name} ${lang}: the chosen one is drawn twice`,
      );
      assert.equal(
        dots.length,
        Math.min(near.length - 1, NEARBY_DOTS),
        `${name} ${lang}: the dots`,
      );
    }
  }
});

test("A68 F2 the answer at a glance keeps the two apart: no trip under a name AIAIC lists twice (an answer names a mandi by its name alone, so which town it means is not known), and one entry of the name is asked by its own district", async () => {
  const glance = (nearby: TripRecordings["nearby"]) =>
    drawn(createElement(TripSaid, { district: "satna", state: "mp", toMandi: RAMNAGAR }), "en", {
      nearby,
      estimates: [...SATNA_TRIPS],
    });
  const both = await glance([SATNA_NEARBY]);
  assert.deepEqual(both.unanswered, []);
  assert.deepEqual(
    glanceOf(both.html),
    { mandi: "", to: "", km: "" },
    "a name AIAIC lists twice: no trip at a glance, never one town's trip under the other's name",
  );
  assert.equal(both.asked.filter((a) => a.read === "estimate").length, 0, "no trip asked for it");
  // one entry of the name (a parsed copy of AIAIC's list, the other town taken out in memory): asked with its own state
  // and district, and that trip said
  for (const [kept, km] of [
    ["maihar", "61"],
    ["satna", "31.2"],
  ] as const) {
    const one = structuredClone(answer<RawSatna>(SATNA_NEARBY));
    one.mandis = one.mandis.filter((m) => m.mandi !== RAMNAGAR || m.district_key === kept);
    const r = await glance([{ from: SATNA_NEARBY, answer: one }]);
    assert.deepEqual(r.unanswered, [], kept);
    const trips = r.asked.filter((a) => a.read === "estimate");
    assert.equal(trips.length, 1, kept);
    assert.equal(trips[0]?.sent["mandi_district"], kept, `${kept}: asked by its own district`);
    assert.equal(trips[0]?.sent["mandi_state"], "mp", kept);
    assert.deepEqual(glanceOf(r.html), { mandi: RAMNAGAR, to: `${kept}|${RAMNAGAR}`, km }, kept);
  }
});

test("A69 N7 the transport card and the answer at a glance ask under the same keys: drawn together for one trip, AIAIC is asked once for the list and once for the trip, and both say that trip", async () => {
  const trip = est("transport_estimate_short_trip");
  const { html, asked, unanswered } = await drawn(
    createElement(
      "div",
      null,
      createElement(TransportCostCard, {
        crop: "onion",
        cropLabel: "Onion",
        quantityQ: 20,
        fromState: "mh",
        fromDistrict: "nashik",
        toMandi: "APMC Lasalgaon",
      }),
      createElement(TripSaid, {
        district: "nashik",
        state: "mh",
        toMandi: "APMC Lasalgaon",
        quantityQ: 20,
      }),
    ),
    "en",
    { nearby: [NAMED_NEARBY], estimates: ["transport_estimate_short_trip"] },
  );
  assert.deepEqual(unanswered, []);
  const count = (read: TripRead) => asked.filter((a) => a.read === read).length;
  assert.deepEqual(
    { districts: count("districts"), nearby: count("nearby"), estimate: count("estimate") },
    { districts: 1, nearby: 1, estimate: 1 },
    `whichever is drawn first fills the other: ${JSON.stringify(asked)}`,
  );
  assert.deepEqual(glanceOf(html), {
    mandi: "APMC Lasalgaon",
    to: "nashik|APMC Lasalgaon",
    km: String(trip.distance.km),
  });
  assert.ok(
    html.includes(rupeeRange(trip.cost.low_rs, trip.cost.high_rs)),
    "the card says that trip",
  );
});

test("A70 F1 every recording the transport manifest names is held to its bytes, as the storage samples are (S45): the sha256 and the size of its LF text, a Windows checkout's CRLF set aside; every transport recording here is named", () => {
  type Held = { sha256: string; bytes: number };
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "transport_recording_manifest.json"), "utf-8"),
  ) as {
    files: Record<string, Held>;
    kept_from_an_earlier_server: Record<string, Held>;
    copied_from_aiaics_tree?: Record<string, Held>;
  };
  const named: Record<string, Held> = {
    ...manifest.files,
    ...manifest.kept_from_an_earlier_server,
    ...(manifest.copied_from_aiaics_tree ?? {}),
  };
  assert.ok(Object.keys(named).length >= 9, `only ${Object.keys(named).length} named`);
  for (const [name, held] of Object.entries(named)) {
    // the text AIAIC wrote: a Windows checkout may write CRLF over the file's LF (core.autocrlf)
    const text = fs.readFileSync(path.join(FIXTURES, name), "utf-8").replace(/\r\n/g, "\n");
    const bytes = Buffer.from(text, "utf-8");
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      held.sha256,
      `${name} is not the file its manifest names`,
    );
    assert.equal(bytes.length, held.bytes, `${name}: its size`);
  }
  // every transport recording and district list of Madhya Pradesh here is named by it (the sale steps' trip by the trade
  // manifest, which names its own recorder)
  const trade = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "trade_recording_manifest.json"), "utf-8"),
  ) as { files: Record<string, unknown> };
  const here = fs
    .readdirSync(FIXTURES)
    .filter(
      (n) =>
        /^(transport_|places_districts_mp_)/.test(n) && n !== "transport_recording_manifest.json",
    );
  for (const n of here) assert.ok(n in named || n in trade.files, `${n} is named by no manifest`);
});

test("A71 N6 her ways mark as the cheapest only the way AIAIC sends as cheapest (HONESTY-08): an answer with no cheapest marks none", () => {
  const TITLE: Record<string, string> = {
    alone: "aiaic.ways.alone",
    shared: "aiaic.ways.shared",
    buyer_collects: "aiaic.ways.buyer_collects",
  };
  for (const name of ["transport_estimate_niphad_lasalgaon_1q", ...SATNA_TRIPS]) {
    const ways = (est(name) as TransportEstimate & { ways: TripWays }).ways;
    assert.ok(ways.cheapest?.of_all, `${name}: AIAIC 4ed3229 sends its cheapest`);
    for (const lang of LANGS) {
      const word = escHtml(DICTS[lang]["aiaic.ways.cheapest"] ?? "?");
      const tiles = inApp(createElement(TripWaysTiles, { ways }), lang).split("<li ").slice(1);
      const marked = tiles.filter((tile) => tile.includes(word));
      assert.equal(marked.length, 1, `${name} ${lang}: one tile marked`);
      const title = escHtml(DICTS[lang][TITLE[ways.cheapest?.of_all ?? ""] ?? ""] ?? "?");
      assert.ok(marked[0]?.includes(title), `${name} ${lang}: AIAIC's cheapest is the one marked`);
      // a parsed copy of the same answer, its `cheapest` taken out in memory: no tile is marked
      const none = structuredClone(ways);
      delete none.cheapest;
      const html = inApp(createElement(TripWaysTiles, { ways: none }), lang);
      assert.ok(
        !html.includes(word),
        `${name} ${lang}: a way marked as the cheapest that AIAIC did not mark`,
      );
    }
  }
});

test("A74 where her ask for AIAIC's transport opens (her sale's page), her ways' AIAIC tile says the trip is a vehicle of her own and draws neither its shared line nor its shared range, in en, mr and hi; elsewhere the tile is as before; and both of her sale pages draw the transport card so, under her trip and her ask (29 Nov 2026, lane A2b's fix round, the check's A2b-01; DESIGN 2n.4, G-11)", () => {
  const ways = (est("transport_estimate_road") as TransportEstimate & { ways: TripWays }).ways;
  assert.ok(
    ways.aiaic_arranges.shared_cost,
    "AIAIC's recorded answer holds a shared range for its arranging",
  );
  for (const lang of LANGS) {
    const tile = (askHere: boolean) => {
      const tiles = inApp(createElement(TripWaysTiles, { ways, askHere }), lang)
        .split("<li ")
        .slice(1);
      const title = escHtml(DICTS[lang]["aiaic.ways.aiaic"] ?? "?");
      const found = tiles.find((x) => x.includes(title));
      assert.ok(found, `${lang}: the AIAIC tile`);
      return found;
    };
    const words = (key: string) => escHtml(DICTS[lang][key] ?? "?");
    const sharedRange = escHtml(
      (DICTS[lang]["aiaic.ways.aiaic_shared"] ?? "?").split("{range}")[0] ?? "?",
    );
    const here = tile(true);
    assert.ok(DICTS[lang]["aiaic.ways.aiaic_tip_sale"], `${lang}: its own words`);
    assert.ok(
      here.includes(words("aiaic.ways.aiaic_tip_sale")),
      `${lang}: a vehicle of her own there`,
    );
    assert.ok(!here.includes(words("aiaic.ways.aiaic_tip")), `${lang}: no shared line there`);
    assert.ok(!here.includes(sharedRange), `${lang}: no shared range there`);
    const elsewhere = tile(false);
    assert.ok(
      elsewhere.includes(words("aiaic.ways.aiaic_tip")),
      `${lang}: elsewhere, the tip as before`,
    );
    assert.ok(
      elsewhere.includes(sharedRange),
      `${lang}: elsewhere, AIAIC's shared range as before`,
    );
  }
  // BOTH SALE PAGES draw the transport card with the ask's rule, right after her trip and her ask (`SaleTrip`)
  const page = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "AiaicOrderDetail.tsx"),
    "utf-8",
  );
  const afterTrip = page.split("<SaleTrip ").slice(1);
  assert.equal(afterTrip.length, 2, "her trip and her ask on both sale pages");
  for (const after of afterTrip) {
    const at = after.indexOf("<TransportCostCard");
    assert.ok(at >= 0, "the transport card under her ask");
    assert.ok(
      after.slice(at, after.indexOf("/>", at)).includes("tripAskedHere"),
      "the transport card under her ask says it is where her ask opens",
    );
  }
  const card = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "TransportCostCard.tsx"),
    "utf-8",
  );
  assert.ok(/askHere=\{tripAskedHere\}/.test(card), "the transport card hands it to her ways");
});

test("A24 the mandis an advice compared: AIAIC's rows[].mandi_shown, the key kept; mr and hi say no APMC", () => {
  type RawCompare = {
    headline: string;
    rows: { mandi: string; mandi_shown: string; role: string }[];
  };
  for (const lang of ["mr", "hi"] as const) {
    const raw = answer<{ lang?: string; cards: { summary?: { price_compare?: RawCompare } }[] }>(
      NAMED_ADVICE[lang],
    );
    const compared = raw.cards.flatMap((c) =>
      c.summary?.price_compare ? [c.summary.price_compare] : [],
    );
    assert.ok(compared.length >= 1, `${lang}: no card compares mandis`);
    for (const pc of compared) {
      const compare = priceCompareOf(pc);
      assert.ok(compare, `${lang}: the comparison is read`);
      assert.equal(compare.rows.length, pc.rows.length);
      compare.rows.forEach((row, i) => {
        const r = pc.rows[i]!;
        assert.equal(row.mandi, r.mandi, "the key stays AIAIC's label");
        assert.equal(row.mandi_shown, r.mandi_shown, "read by the contract's own field name");
        assert.equal(rowShown(row), r.mandi_shown);
        assert.notEqual(rowShown(row), row.mandi, `${lang}: "${row.mandi}" is said in her words`);
        assert.ok(!APMC.test(rowShown(row)), `${lang}: "${rowShown(row)}" says APMC`);
      });
      // the bars and AIAIC's own sentence name the chosen mandi the same way
      const chosen = compare.rows.find((r) => r.role === "chosen");
      assert.ok(chosen, `${lang}: no chosen mandi`);
      assert.ok(compare.headline?.includes(rowShown(chosen)), `${lang}: ${compare.headline}`);
      // when AIAIC sends no mandi_shown (as before): each mandi is said by its label
      const before = priceCompareOf({
        ...pc,
        rows: pc.rows.map(({ mandi_shown: _shown, ...rest }) => rest),
      });
      assert.deepEqual(
        before?.rows.map(rowShown),
        pc.rows.map((r) => r.mandi),
      );
    }
  }
});

test("A25 a group sale on her offer and her sale: only its listed facts pass; never the buyer's record or another farmer", () => {
  // AIAIC section 27 (27 Oct 2026): `pool` on her offers and orders, read from AIAIC's own recorded answers
  const POOL_KEYS = [
    "pool_id",
    "crop",
    "target_q",
    "joined_q",
    "joined_farmers",
    "left_q",
    "price_per_q",
    "grade",
    "collection_point",
    "district",
    "collect_on",
    "valid_until",
    "pay_within_days",
    "status",
    "simulated",
    "km",
    "her_crop",
  ];
  const raw = answer<{
    listings: { offers: { pool?: Record<string, unknown>; pool_id?: string }[] }[];
  }>("connected_farmer_mine_pool_offer");
  const rawPool = raw.listings.flatMap((l) => l.offers).find((o) => o.pool)?.pool;
  assert.ok(rawPool, "the recording holds a group sale's offer");
  // planted: a field AIAIC might add later, and another farmer's lot, must stay on the server
  const planted = JSON.parse(JSON.stringify(raw)) as typeof raw;
  for (const o of planted.listings.flatMap((l) => l.offers)) {
    if (o.pool)
      Object.assign(o.pool, {
        buyer_id: "byr_planted",
        other_farmer: "planted name",
        lots: ["lot_x"],
      });
  }
  const mine = client.mineForBrowser(planted);
  const offer = mine.listings.flatMap((l) => l.offers).find((o) => o.pool_id);
  assert.ok(offer && offer.pool, "her offer keeps its group sale");
  for (const k of Object.keys(offer.pool)) assert.ok(POOL_KEYS.includes(k), `${k} left the server`);
  assert.equal(offer.pool.collection_point, rawPool["collection_point"]);
  assert.equal(offer.pool.target_q, rawPool["target_q"]);
  const text = JSON.stringify(mine);
  for (const never of ["byr_planted", "planted name", "lot_x"])
    assert.ok(!text.includes(never), `${never} reached her`);
  const sale = mineOf("connected_farmer_mine_journey").orders.find((o) => o.pool_id);
  assert.ok(sale && sale.pool && sale.pool.joined_farmers >= 1, "her sale says what the group is");
});

test("A26 her sale step by step: each stage passes only its listed facts; a note, a reference or other lots never", () => {
  const SHOWN: Record<string, string[]> = {
    aggregation: ["collection_point", "quantity_q"],
    quality_grading: ["grade", "weight_q", "rejected_q", "sampled", "tested_on", "tested_at_apmc"],
    storage: ["facility", "facility_kind", "quantity_q", "stored_from", "stored_to"],
    processing: ["process", "input_q", "output_q"],
    pickup: ["quantity_q"],
    in_transit: ["expected_on"],
    delivered: ["received_q"],
    delivery_exception: ["kind", "quantity_q"],
    reconciliation: ["delivered_q", "accepted_q", "rejected_q"],
  };
  const raw = answer<{
    orders: { fulfilment: { stage: string; detail?: Record<string, unknown> }[] }[];
  }>("connected_farmer_mine_journey");
  const planted = JSON.parse(JSON.stringify(raw)) as typeof raw;
  const steps = planted.orders.flatMap((o) => o.fulfilment);
  assert.ok(
    steps.some((st) => st.stage === "aggregation") &&
      steps.some((st) => st.stage === "quality_grading"),
    "the recording holds her collection and her grading",
  );
  for (const st of steps) {
    st.detail = {
      ...(st.detail ?? {}),
      note: "planted team note",
      lots: ["lot_planted"],
      certificate_ref: "CERT-1",
    };
    Object.assign(st, { reference: "slip-planted", recorded_by: "user-planted" });
  }
  const mine = client.mineForBrowser(planted);
  for (const o of mine.orders) {
    for (const st of o.fulfilment) {
      for (const k of Object.keys(st.detail ?? {})) {
        assert.ok((SHOWN[st.stage] ?? []).includes(k), `${st.stage}.${k} reached her`);
      }
    }
  }
  const text = JSON.stringify(mine);
  for (const never of [
    "planted team note",
    "lot_planted",
    "CERT-1",
    "slip-planted",
    "user-planted",
  ]) {
    assert.ok(!text.includes(never), `${never} reached her`);
  }
  const graded = mine.orders
    .flatMap((o) => o.fulfilment)
    .find((st) => st.stage === "quality_grading");
  assert.equal(graded?.detail?.["grade"], "A", "her grade is said");
});

/** One read of the farmer's sale as the page gets it, from AIAIC's recorded GET /farmer/trade. */
const readOf = (name: string) =>
  ({ ok: true, data: { mine: mineOf(name), cropNames: {}, districtNames: {} } }) as const;

test("A29 R5P-09 a read again that fails keeps the page and what is typed on it: only a first read shows the problem; a crisis always does", () => {
  const good = readOf("collect_mine_processing");
  const newer = readOf("collect_mine_paid");
  const outage = { ok: false, problem: problem("aiaic_unavailable", { status: 503 }) } as const;
  // the first read: a loader, then the records; a first read that fails shows the problem
  assert.deepEqual(mineShown({ data: undefined, isError: false }, null), { show: "loading" });
  assert.deepEqual(mineShown({ data: good, isError: false }, null), {
    show: "records",
    data: good.data,
    notRefreshed: null,
  });
  assert.deepEqual(mineShown({ data: outage, isError: false }, null), {
    show: "problem",
    problem: outage.problem,
  });
  const lost = mineShown({ data: undefined, isError: true }, null);
  assert.equal(lost.show === "problem" ? lost.problem.code : lost.show, "aiaic_unavailable");
  // once shown: AIAIC refusing a read again (a restart, a 503, too many reads) keeps the records, with the reason
  assert.deepEqual(mineShown({ data: outage, isError: false }, good.data), {
    show: "records",
    data: good.data,
    notRefreshed: outage.problem,
  });
  // the phone's network lost: the query library keeps the old answer and says error; the records stay
  const offline = mineShown({ data: good, isError: true }, good.data);
  assert.equal(offline.show, "records");
  assert.equal(offline.show === "records" ? offline.notRefreshed?.code : "", "aiaic_unavailable");
  // a newer answer replaces the records, and the line goes
  assert.deepEqual(mineShown({ data: newer, isError: false }, good.data), {
    show: "records",
    data: newer.data,
    notRefreshed: null,
  });
  // the language changed: the new read on its way keeps the records (no loader in place of a form)
  assert.deepEqual(mineShown({ data: undefined, isError: false }, good.data), {
    show: "records",
    data: good.data,
    notRefreshed: null,
  });
  // the session ended: the records stay, with the reason (the line then offers to sign in)
  const out = { ok: false, problem: problem("aiaic_signed_out") } as const;
  const ended = mineShown({ data: out, isError: false }, good.data);
  assert.equal(
    ended.show === "records" ? ended.notRefreshed?.code : ended.show,
    "aiaic_signed_out",
  );
  // a crisis answer outranks everything: shown alone, even over records
  const crisis = {
    ok: false,
    problem: problem("crisis", { crisis: { answer: null, message: null, helplines: [] } }),
  } as const;
  assert.deepEqual(mineShown({ data: crisis, isError: false }, good.data), {
    show: "problem",
    problem: crisis.problem,
  });
  // the quiet line: a status, in the reader's words, offering to try again (nothing is taken off the page)
  const html = renderToString(
    createElement(I18nProvider, {
      children: createElement(NotRefreshedLine, {
        problem: outage.problem,
        onRetry: () => undefined,
      }),
    }),
  );
  assert.ok(html.includes('role="status"'), html);
  assert.ok(html.includes(DICTS.en["aiaic.not_refreshed"] ?? "?"), html);
  assert.ok(html.includes(DICTS.en["aiaic.retry"] ?? "?"), html);
  for (const lang of LANGS) assert.ok(DICTS[lang]["aiaic.not_refreshed"], lang);
  // the page's gate and the trade switch decide by this rule (never the problem card on a failed read again)
  const bits = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "AiaicBits.tsx"),
    "utf-8",
  );
  const gate = bits.slice(
    bits.indexOf("export function WithMine"),
    bits.indexOf("export function TradeSwitch"),
  );
  assert.ok(gate.includes("mineShown(") && !gate.includes("isError ||"), "WithMine decides");
  const sw = bits.slice(bits.indexOf("export function TradeSwitch"));
  assert.ok(sw.includes("if (!mode.data)") && !sw.includes("isError ||"), "TradeSwitch keeps");
});

test("A30 R5P-09 only the order page reads every 5 s while money moves, the sell form never by itself; a sale's press key waits for its answer", () => {
  const moving = readOf("collect_mine_processing");
  const still = readOf("collect_mine_paid");
  assert.equal(mineReadEvery("money", moving), 5_000, "the order page, while the money moves");
  assert.equal(mineReadEvery("money", still), 15_000);
  assert.equal(mineReadEvery("money", undefined), 15_000);
  assert.equal(mineReadEvery("live", moving), 15_000, "a page of lots, offers or money: 15 s");
  assert.equal(mineReadEvery("opened", moving), false, "the sell form: never by itself");
  // each page's pace, as the pages pass it (no pace: live)
  const dir = path.join(APP, "src", "components", "farm", "aiaic");
  const paces: Record<string, string> = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".tsx"))) {
    const src = fs.readFileSync(path.join(dir, file), "utf-8");
    for (const m of src.matchAll(/<WithMine(?:\s+pace="([a-z]+)")?\s*>/g))
      paces[file] = m[1] ?? "live";
    assert.ok(!/useMine\([^)]*"money"/.test(src), `${file} reads every 5 s outside the order page`);
  }
  assert.deepEqual(paces, {
    "AiaicListingDetail.tsx": "live",
    "AiaicListings.tsx": "live",
    "AiaicOrderDetail.tsx": "money",
    "AiaicOrders.tsx": "live",
    "AiaicPayments.tsx": "live",
    "AiaicSellForm.tsx": "opened",
  });
  // AIAIC's answer landed (done, or a refusal it said): only then may a press's key go
  const after = (status: number | null) =>
    status === 201
      ? ({ ok: true, data: null } as const)
      : ({ ok: false, problem: problem("x", { status }) } as const);
  assert.deepEqual(
    [201, 409, 422, 429, 500, 503, null].map((st) => answerLanded(after(st))),
    [true, true, true, true, false, false, false],
  );
  // "List it for sale": its key held from the press until the answer lands; a form shown again starts with it
  const hold = pressKeyHolder();
  const k = hold.take();
  assert.match(k, PRESS_KEY_RE);
  assert.notEqual(hold.take(), k, "nothing in flight: a new key");
  hold.sent(k);
  assert.equal(hold.take(), k, "in flight: a form shown again starts with the same key");
  hold.answered(k, after(null));
  assert.equal(hold.take(), k, "no answer came: kept, the same press goes again");
  hold.answered(k, after(503));
  assert.equal(hold.take(), k, "AIAIC failed: kept");
  hold.answered("ann-another-press-key", after(201));
  assert.equal(hold.take(), k, "another press's answer does not drop it");
  hold.answered(k, after(422));
  assert.notEqual(hold.take(), k, "AIAIC answered: dropped");
  const k2 = hold.take();
  hold.sent(k2);
  hold.answered(k2, after(201));
  assert.notEqual(hold.take(), k2, "listed: dropped");
  // the sell form starts from the holder and holds its key from the press until the answer
  const form = fs.readFileSync(path.join(dir, "AiaicSellForm.tsx"), "utf-8");
  const sent = form.indexOf("SELL_PRESS.sent(pressKey)");
  const asked = form.indexOf("sellFn({", sent);
  const answered = form.indexOf("SELL_PRESS.answered(pressKey, r)", asked);
  assert.ok(form.includes("useState(SELL_PRESS.take)"), "the form starts from the held key");
  assert.ok(sent > 0 && asked > sent && answered > asked, "held from the press to the answer");
});

// --------------------------------------------------------- B. the server client against a stand-in AIAIC

const USER = "standin-practice-farmer";
const PASSWORD = "standin-password-not-real-41f9";

type StandIn = {
  url: string;
  logins: number;
  tokenNo: number;
  posts: { path: string; key: string | undefined; body: Record<string, unknown> }[];
  gets: { path: string; query: URLSearchParams }[];
  practice: boolean;
  role: string;
  wrongPassword: boolean;
  expireNext: boolean;
  distressOnWrite: boolean;
  /** Every write answered with AIAIC's real crisis answer (safety_check_crisis.json): its middleware answers every
   * route in that one shape, before the route's own rules. */
  crisisRecorded: boolean;
  /** The fixture GET /farmer/trade answers with, when set (else by `practice`). */
  mine: string | null;
  /** The fixture GET /transport/nearby-mandis answers with. */
  nearby: string;
  /** The fixture GET /farmer/trade/offers/{id}/compare answers with. */
  compare: string;
  /** What GET /notifications answers with, when set (else AIAIC's recorded answer). */
  notices: unknown;
  /** GET /farmer/trade asked with `when` is refused as AIAIC's routes refuse a parameter they do not read (400, its
   * `unknown` naming `names`): `{when: "photos", names: ["photos"]}` is AIAIC before push 13 (its live main at push 12),
   * which does not read her photos yet (P13-3). */
  refuses: { when: string; names: string[] } | null;
  close: () => Promise<void>;
};

/** Her destination as AIAIC's `destination_view` says it on its Cashfree branch (the stand-in's; no person's details). */
const STANDIN_DEST = {
  destination_id: "xds_standin000000000001",
  kind: "upi_id",
  hint: "su***@upi",
  status: "ready",
  ready: true,
  test_mode: true,
  refused_code: null,
  closure: "none",
  consent_basis: "her_own_press",
  created_at: "2026-11-04T10:33:09+00:00",
  provider: "cashfree",
};

async function standIn(): Promise<StandIn> {
  const s: StandIn = {
    url: "",
    logins: 0,
    tokenNo: 0,
    posts: [],
    gets: [],
    practice: true,
    role: "farmer",
    wrongPassword: false,
    expireNext: false,
    distressOnWrite: false,
    crisisRecorded: false,
    mine: null,
    nearby: "transport_nearby_nashik",
    compare: "offer_compare_depends_on_sharing",
    notices: null,
    refuses: null,
    close: async () => {},
  };
  const valid = () => `standin-token-${s.tokenNo}`;
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const u = new URL(req.url ?? "/", "http://127.0.0.1");
      const send = (status: number, body: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(body));
      };
      const text = Buffer.concat(chunks).toString("utf-8");
      const body = text ? (JSON.parse(text) as Record<string, unknown>) : {};
      if (u.pathname === "/auth/login" && req.method === "POST") {
        s.logins += 1;
        if (s.wrongPassword || body["password"] !== PASSWORD || body["username"] !== USER) {
          return send(401, { detail: "invalid credentials" });
        }
        s.tokenNo += 1;
        return send(200, {
          access_token: valid(),
          token_type: "bearer",
          expires_at: new Date(Date.now() + 12 * 3600_000).toISOString(),
          role: s.role,
          username: USER,
        });
      }
      if (
        u.pathname.startsWith("/places/") ||
        u.pathname.startsWith("/transport/") ||
        u.pathname === "/catalog"
      ) {
        s.gets.push({ path: u.pathname, query: u.searchParams });
        if (u.pathname === "/catalog") {
          // AIAIC's recorded catalogue (Maharashtra, in Marathi); this stand-in holds no other
          if (u.searchParams.get("state") === "mh" && u.searchParams.get("lang") === "mr")
            return send(200, answer("catalog_mh_mr"));
          return send(404, { detail: { reason_code: "not_found", message: "stand-in: not held" } });
        }
        if (u.pathname === "/places/crops")
          return send(200, { crops: [{ crop: "onion", name: "कांदा" }] });
        if (u.pathname === "/places/districts")
          return send(200, { districts: [{ key: "nashik", name: "नाशिक", name_en: "Nashik" }] });
        if (u.pathname === "/transport/nearby-mandis") return send(200, answer(s.nearby));
        if (u.pathname === "/transport/estimate") {
          if (u.searchParams.get("mandi") === "No Such Mandi Anywhere")
            return send(404, answer("transport_refused_mandi_not_held"));
          return send(200, answer("transport_estimate_road"));
        }
      }
      const auth = req.headers["authorization"];
      if (auth !== `Bearer ${valid()}` || s.expireNext) {
        s.expireNext = false;
        return send(401, answer("farmer_app_session_expired"));
      }
      if (req.method === "GET") {
        s.gets.push({ path: u.pathname, query: u.searchParams });
        // AIAIC's rule 2 (`service/main.py`, `_only_params_the_route_declares`): a parameter its route does not read is
        // a 400 naming it, in its own words and shape
        if (u.pathname === "/farmer/trade" && s.refuses && u.searchParams.has(s.refuses.when))
          return send(400, {
            detail: {
              error:
                "unknown query parameter(s): this route does not read them, and silently ignoring one has served " +
                "another state's data",
              unknown: s.refuses.names,
              accepted: [],
            },
          });
        if (u.pathname === "/farmer/trade")
          return send(
            200,
            answer(
              s.mine ?? (s.practice ? "practice_mine_with_offer" : "farmer_app_mine_with_offer"),
            ),
          );
        if (u.pathname === "/farmer/trade/price") return send(200, answer("practice_price"));
        if (u.pathname === "/notifications")
          return send(200, s.notices ?? answer("notices_money_processed"));
        if (/^\/farmer\/trade\/offers\/[^/]+\/compare$/.test(u.pathname))
          return send(200, answer(s.compare));
      }
      if (req.method === "POST") {
        const key = req.headers["idempotency-key"];
        s.posts.push({ path: u.pathname, key: typeof key === "string" ? key : undefined, body });
        if (s.crisisRecorded) return send(200, answer("safety_check_crisis"));
        if (s.distressOnWrite) {
          return send(200, {
            distress: true,
            answer: "It sounds like things are very hard right now.",
            talk_to_someone: [{ name: "Tele-MANAS (24x7, free)", phone: "14416" }],
          });
        }
        if (u.pathname === "/farmer/trade/listings") {
          if (!body["price_confirmed"]) return send(422, answer("farmer_app_price_far_refused"));
          return send(201, answer("practice_listed"));
        }
        if (u.pathname.endsWith("/accept")) return send(201, answer("practice_accepted"));
        if (u.pathname.endsWith("/payment-report"))
          return send(201, {
            order_id: u.pathname.split("/")[4] ?? "",
            report: { what: body["what"], amount_inr: body["amount_inr"] ?? null },
            payment_route: "direct",
            settlement_state: "direct",
          });
        // HER DETAILS FOR AIAIC'S SEND (4 Nov 2026), answered in the shapes of AIAIC's own code on its Cashfree branch
        // (trade/farmer_payout.py `details`, `destination_view`, `end_destination`): a bank account's name of letters
        // and spaces only, else 422 `account_name_letters_only` with AIAIC's words; the end names its provider
        if (u.pathname === "/farmer/trade/payout-destination/end")
          return send(200, {
            party_id: "pty_standin",
            destination: { ...STANDIN_DEST, status: "ended", ready: false, closure: "done" },
            closure: "done",
          });
        if (u.pathname === "/farmer/trade/payout-destination") {
          const name = String(body["name"] ?? "")
            .split(/\s+/)
            .filter(Boolean)
            .join(" ");
          if (body["kind"] === "bank_account" && !/^[A-Za-z][A-Za-z ]{0,98}[A-Za-z]$/.test(name))
            return send(422, {
              detail: {
                reason_code: "account_name_letters_only",
                message: "Letters and spaces only, as on your bank account.",
                field: "name",
                words: {
                  en: "Letters and spaces only, as on your bank account.",
                  mr: "फक्त अक्षरे आणि रिकाम्या जागा, तुमच्या बँक खात्यावर आहे तसे.",
                  hi: "केवल अक्षर और खाली जगह, जैसा आपके बैंक खाते पर है।",
                },
              },
            });
          return send(201, { destination: STANDIN_DEST });
        }
      }
      return send(404, {
        detail: { reason_code: "not_found", message: "stand-in: no such route" },
      });
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  s.url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  s.close = () => new Promise<void>((resolve) => server.close(() => resolve()));
  return s;
}

/** Everything written to the console while `run` runs. */
async function captured<T>(run: () => Promise<T>): Promise<{ value: T; said: string }> {
  const said: string[] = [];
  const keep = { log: console.log, warn: console.warn, error: console.error, info: console.info };
  const grab = (...args: unknown[]) =>
    said.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
  console.log = grab;
  console.warn = grab;
  console.error = grab;
  console.info = grab;
  try {
    return { value: await run(), said: said.join("\n") };
  } finally {
    Object.assign(console, keep);
  }
}

/** Act as HER, signed in (28 Oct 2026: a sale is hers only): the stand-in's own valid token for her session. */
function asHer(s?: StandIn): void {
  identity.sessionForTests({
    token: `standin-token-${s ? s.tokenNo : 0}`,
    username: USER,
    displayName: null,
    expiresAt: Date.now() + 60 * 60_000,
  } as unknown as Parameters<typeof identity.sessionForTests>[0]);
}

function asGuest(): void {
  identity.sessionForTests(null);
}

function settings(base: string | null, user: string | null, password: string | null) {
  const set = (k: string, v: string | null) => {
    if (v === null) delete process.env[k];
    else process.env[k] = v;
  };
  set("AIAIC_BASE_URL", base);
  set("AIAIC_FARMER_USERNAME", user);
  set("AIAIC_FARMER_PASSWORD", password);
  client.resetForTests();
  asGuest();
}

test("B1 no farmer setting: not connected outside development, the app's own demo store only on the development server (lane AN, push 2b-2, item 1); one setting: said by name; a public http address: refused", () => {
  settings(null, null, null);
  assert.deepEqual(client.tradeMode(), {
    mode: "aiaic",
    problem: problem("aiaic_not_connected"),
  });
  demoStore.demoStoreForTests(true);
  try {
    assert.deepEqual(client.tradeMode(), { mode: "local" });
  } finally {
    demoStore.demoStoreForTests(false);
  }
  settings("https://aiaic.example.org/api", USER, null);
  const one = client.tradeMode();
  assert.equal(one.mode, "aiaic");
  assert.equal(one.mode === "aiaic" ? one.problem?.code : "", "aiaic_setting_missing");
  assert.equal(one.mode === "aiaic" ? one.problem?.setting : "", "AIAIC_FARMER_PASSWORD");
  settings("http://163.128.209.18:8017", USER, PASSWORD);
  const open = client.tradeMode();
  assert.equal(open.mode === "aiaic" ? open.problem?.code : "", "aiaic_sign_in_needs_https");
  settings("https://krishisampada.example.org/api", USER, PASSWORD);
  assert.deepEqual(client.tradeMode(), { mode: "aiaic", problem: null });
});

test("B2 the password goes only over https or to this machine and its private network", () => {
  const yes = [
    "https://krishisampada.example.org/api",
    "http://127.0.0.1:8017",
    "http://localhost:8017",
    "http://10.1.2.3:8017",
    "http://172.20.0.5:8017",
    "http://192.168.1.20:8017",
    "http://host.docker.internal:8017",
    "http://aiaic-api:8017",
  ];
  const no = [
    "http://163.128.209.18:8017",
    "http://172.32.0.1:8017",
    "http://aiaic.example.org",
    "ftp://127.0.0.1",
    "not a url",
  ];
  for (const u of yes) assert.equal(client.signInAllowed(u), true, u);
  for (const u of no) assert.equal(client.signInAllowed(u), false, u);
});

test("B3 her own reads and her sale go as her: no shared account ever signs in; no token or password reaches the browser or the console", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    const { value, said } = await captured(async () => {
      const a = await client.getPrice({ crop: "onion", state: "mh", district: "nashik" });
      const b = await client.getPrice({ crop: "onion", state: "mh", district: "pune" });
      const mine = await client.getMine("mr");
      return [a, b, mine];
    });
    assert.equal(
      s.logins,
      0,
      "the server's farmer account never signed in (the audit's PRIVACY-09)",
    );
    for (const r of value) assert.equal(r.ok, true);
    const text = JSON.stringify(value);
    assert.ok(
      !text.includes(PASSWORD) && !text.includes("standin-token"),
      "no password or token in an answer",
    );
    assert.ok(
      !said.includes(PASSWORD) && !said.includes("standin-token"),
      "no password or token logged",
    );
    const mine = value[2];
    if (mine.ok && "cropNames" in mine.data) {
      assert.equal(
        mine.data.cropNames["onion"],
        "कांदा",
        "her crop in her language, from AIAIC's list",
      );
      assert.equal(mine.data.districtNames["Nashik"], "नाशिक");
    }
  } finally {
    await s.close();
  }
});

test("B4 a guest's sale price is refused by name: no call goes as the server's farmer account (PRIVACY-09)", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    client.resetForTests();
    asGuest();
    const r = await client.getPrice({ crop: "onion", state: "mh", district: "nashik" });
    assert.equal(!r.ok ? r.problem.code : "", "sign_in_to_sell");
    assert.equal(s.logins, 0, "nothing signed in");
    assert.equal(s.gets.length, 0, "nothing was asked of AIAIC");
  } finally {
    await s.close();
  }
});

test("B5 her token AIAIC no longer takes: she is asked to sign in again; nothing is sent as anyone else", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    s.expireNext = true;
    const r = await client.getMine("en");
    assert.equal(!r.ok ? r.problem.code : "", "aiaic_signed_out");
    assert.equal(s.logins, 0, "no other account signed in instead");
  } finally {
    await s.close();
  }
});

test("P13-3 an AIAIC without her photos yet (push 12's, the live main before push 13) refuses photos=1: her lots are asked again as before and load, each with its crop's sample picture", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    s.refuses = { when: "photos", names: ["photos"] };
    const r = await client.getMine("en");
    assert.equal(r.ok, true, JSON.stringify(!r.ok ? r.problem : null));
    assert.deepEqual(
      s.gets.filter((g) => g.path === "/farmer/trade").map((g) => g.query.get("photos")),
      ["1", null],
      "asked with her photos, then as before",
    );
    assert.ok(r.ok && r.data.mine.listings.length > 0, "her lots load");
    assert.ok(
      r.ok && r.data.mine.listings.every((l) => !l.photo),
      "no photo of hers: each lot draws its crop's sample picture",
    );
    // an AIAIC that reads her photos is asked once
    client.resetForTests();
    s.refuses = null;
    s.gets.length = 0;
    const again = await client.getMine("en");
    assert.equal(again.ok, true);
    assert.deepEqual(
      s.gets.filter((g) => g.path === "/farmer/trade").map((g) => g.query.get("photos")),
      ["1"],
    );
  } finally {
    await s.close();
  }
});

test("P13-3 a 400 that names another parameter is said as it was, never asked again", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    s.refuses = { when: "photos", names: ["x"] };
    const r = await client.getMine("en");
    assert.equal(!r.ok ? r.problem.code : "", "refused");
    assert.deepEqual(!r.ok ? r.problem.facts : null, { unknown: ["x"] });
    assert.equal(s.gets.filter((g) => g.path === "/farmer/trade").length, 1, "asked once");
    // a refusal that names nothing keeps no fact made up
    assert.equal(
      client.refusalOf(400, { detail: { error: "unknown query parameter(s)" } }).facts,
      null,
    );
  } finally {
    await s.close();
  }
});

test("B7 a guest is asked to sign in to sell: no shared account's sale is read or written (28 Oct 2026)", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    const r = await client.getMine("en");
    assert.equal(r.ok, false);
    assert.equal(!r.ok ? r.problem.code : "", "sign_in_to_sell");
    assert.ok(!JSON.stringify(r).includes("lst_"), "no listing reached the browser");
    assert.equal(s.logins, 0, "the server's account was not even signed in");
    client.resetForTests();
    const w = await client.sell(newPressKey(), {
      state: "mh",
      district: "nashik",
      crop: "onion",
      quantity_q: 10,
      ask_price_per_q: 3900,
    });
    assert.equal(!w.ok ? w.problem.code : "", "sign_in_to_sell");
    assert.equal(s.posts.length, 0, "no write reached AIAIC");
  } finally {
    await s.close();
  }
});

test("B8 a price far from the mandis is asked back; confirmed, the SAME press goes again with its same key", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    const key = newPressKey();
    const sale = {
      state: "mh",
      district: "nashik",
      crop: "onion",
      quantity_q: 10,
      ask_price_per_q: 394200,
    };
    const first = await client.sell(key, sale);
    assert.equal(!first.ok ? first.problem.code : "", "price_far_from_market");
    const range = !first.ok ? (first.problem.facts?.["range"] as Record<string, unknown>) : {};
    assert.equal(range["highest_per_q"], 4300);
    const second = await client.sell(key, { ...sale, price_confirmed: true });
    assert.equal(second.ok, true);
    assert.deepEqual(
      s.posts.map((p) => [p.key, p.body["price_confirmed"] ?? false]),
      [
        [key, false],
        [key, true],
      ],
    );
  } finally {
    await s.close();
  }
});

test("B9 her payout details pass through to AIAIC and are never said back or logged", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    // her details for AIAIC's send through Cashfree (POST /farmer/trade/payout-destination); Cashfree's own test account
    // and IFSC (its data-to-test page): a stand-in, never a person's
    const ACCOUNT = "026291800001191";
    const IFSC = "YESB0000262";
    const { value, said } = await captured(() =>
      client.giveDestination(newPressKey(), {
        agreed: true,
        notice_version: "xn-standin00",
        read_in: "mr",
        kind: "bank_account",
        name: "Practice Payee Testname",
        account_number: ACCOUNT,
        ifsc: IFSC,
      }),
    );
    assert.equal(value.ok, true);
    const sent = s.posts.find((p) => p.path === "/farmer/trade/payout-destination");
    assert.equal(sent?.body["account_number"], ACCOUNT, "AIAIC got her details");
    assert.equal(sent?.body["ifsc"], IFSC);
    assert.equal(sent?.body["agreed"], true);
    assert.ok(
      !JSON.stringify(value).includes(ACCOUNT) && !JSON.stringify(value).includes(IFSC),
      "her account number and IFSC are not said back to the browser",
    );
    assert.ok(!said.includes(ACCOUNT) && !said.includes(IFSC), "her details are never logged");
  } finally {
    await s.close();
  }
});

test("B10 AIAIC's crisis card outranks everything: the helplines come back, nothing else", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    s.distressOnWrite = true;
    const r = await client.sell(newPressKey(), {
      state: "mh",
      district: "nashik",
      crop: "onion",
      quantity_q: 10,
    });
    assert.equal(r.ok, false);
    const p = !r.ok ? r.problem : null;
    assert.equal(p?.code, "crisis");
    assert.equal(p?.crisis?.helplines[0]?.phone, "14416");
  } finally {
    await s.close();
  }
});

test("B11 transport: kept 30 minutes so a road is not asked twice; a refusal is asked again; no extra parameter", async () => {
  const s = await standIn();
  try {
    settings(s.url, null, null);
    const q = {
      mandi: "APMC Ahilyanagar",
      quantity_q: 5,
      district: "nashik",
      state: "mh",
      mandi_state: "mh",
      from_place: "farm" as const,
    };
    const a = await client.transportEstimate(q);
    const b = await client.transportEstimate(q);
    assert.equal(a.ok && b.ok, true, "transport needs no farmer sign-in");
    const estimates = s.gets.filter((g) => g.path === "/transport/estimate");
    assert.equal(estimates.length, 1, "the same trip was asked once");
    const declared = new Set([
      "mandi",
      "quantity_q",
      "district",
      "state",
      "mandi_state",
      "mandi_district",
      "from_place",
    ]);
    for (const k of estimates[0]?.query.keys() ?? []) assert.ok(declared.has(k), `undeclared ${k}`);
    assert.equal(
      estimates[0]?.query.has("mandi_district"),
      false,
      "an unset parameter is not sent",
    );
    const nope = { ...q, mandi: "No Such Mandi Anywhere" };
    const r1 = await client.transportEstimate(nope);
    const r2 = await client.transportEstimate(nope);
    assert.equal(!r1.ok ? r1.problem.code : "", "mandi_not_held");
    assert.equal(!r2.ok ? r2.problem.code : "", "mandi_not_held");
    assert.equal(s.gets.filter((g) => g.path === "/transport/estimate").length, 3);
    assert.equal(s.logins, 0, "no sign-in for a public read");
  } finally {
    await s.close();
  }
});

test("B12 AIAIC not answering is said as such; nothing of the app's own store is shown instead", async () => {
  const s = await standIn();
  const url = s.url;
  await s.close();
  settings(url, USER, PASSWORD);
  asHer();
  const r = await client.getMine("en");
  assert.equal(r.ok, false);
  assert.equal(!r.ok ? r.problem.code : "", "aiaic_unavailable");
  settings(null, null, null);
});

test("B13 ANN-1 her 'I got the money' goes with no amount, and AIAIC's answer to it is said with no hole", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    // the order of the derived answer her report is about (an operator recorded it paid outside AIAIC: `direct`)
    const order =
      client
        .mineForBrowser(DERIVED.answer)
        .orders.find((o) => o.money?.say?.key === "farmer.money.direct.said_got")?.order_id ?? "";
    assert.ok(order.startsWith("ord_"), `the derived answer's order: "${order}"`);
    assert.equal((await client.reportPayment(newPressKey(), order, "received")).ok, true);
    const sent = s.posts.find((p) => p.path === `/farmer/trade/orders/${order}/payment-report`);
    assert.deepEqual(sent?.body, { what: "received" }, "she said no amount: none is sent");
    s.mine = "derived_mine_report_without_amount";
    for (const lang of LANGS) {
      const got = await client.getMine(lang);
      assert.ok(got.ok, lang);
      const o = got.data.mine.orders.find((x) => x.order_id === order);
      const said = moneySaid(wordsIn(lang), o?.money?.say ?? null);
      assert.equal(said, DICTS[lang]["aiaic.farmer.money.direct.said_got_any"], lang);
      assert.ok(said && !HOLE.test(said), `${lang}: "${said}"`);
    }
  } finally {
    await s.close();
  }
});

test("B14 (24 Oct 2026) the nearby mandis' names pass through this server; nothing else new leaves it", async () => {
  const s = await standIn();
  try {
    settings(s.url, null, null);
    s.nearby = NAMED_NEARBY;
    const r = await client.nearbyMandis({ district: "nashik", state: "mh", limit: 12 });
    assert.ok(r.ok, "the names' answer is read");
    const raw = answer<RawNearby>(NAMED_NEARBY);
    assert.deepEqual(
      r.data.mandis.map((m) => [m.mandi, m.names]),
      raw.mandis.map((m) => [m.mandi, m.names]),
    );
    const text = JSON.stringify(r.data);
    for (const word of ['"also_named"', '"geocoder"', '"located_by"', '"point_kind"', '"place"'])
      assert.ok(!text.includes(word), `${word} left the server`);
    s.nearby = "transport_nearby_nashik";
    const before = await client.nearbyMandis({ district: "nashik", state: "mh", limit: 15 });
    assert.ok(before.ok, "an answer without names is read as before");
    assert.ok(
      before.data.mandis.every((m) => !("names" in m)),
      "it sends no names: none are made up",
    );
    assert.equal(s.logins, 0, "no sign-in for a public read");
  } finally {
    await s.close();
  }
});

test("B15 a small load whose answer depends on sharing: both ways said, never a hiring-alone total on its own (HONESTY-R1)", async () => {
  // AIAIC's real answers (recorded by its reports/handover_tools/record_trip_and_payout_answers.py: 1 q from Niphad,
  // priced between the mandi less a hired vehicle and less a shared one; and a 4 q offer), through the real server pick
  const s = await standIn();
  const body = (a: OfferCompare) =>
    renderToString(createElement(I18nProvider, { children: createElement(CompareBody, { a }) }));
  try {
    settings(s.url, null, null);
    asHer(s);
    const r = await client.compareOffer("ofr_0123456789abcdef0123");
    assert.ok(r.ok, JSON.stringify(r).slice(0, 300));
    assert.equal(r.data.verdict, "depends_on_sharing");
    const html = body(r.data);
    assert.ok(html.includes('data-testid="aiaic-compare-both-ways"'), "both ways are said");
    assert.ok(
      !html.includes('data-testid="aiaic-compare-for-her"'),
      "no hiring-alone total on its own",
    );
    assert.ok(
      !html.includes(DICTS.en["aiaic.compare.assumes_alone"] ?? "?"),
      "not said as hiring alone",
    );
    // the check is not vacuous: an answer that does not depend on sharing keeps its total
    s.compare = "offer_compare_buyer_collects";
    const plain = await client.compareOffer("ofr_0123456789abcdef0124");
    assert.ok(plain.ok && plain.data.verdict !== "depends_on_sharing" && plain.data.gap?.for_her);
    assert.ok(
      body(plain.data).includes('data-testid="aiaic-compare-for-her"'),
      "a plain answer keeps its total",
    );
  } finally {
    await s.close();
  }
});

test("B18 a send that stopped while AIAIC asked is said as not known, never 'Sending', and is not read every 5 s (NEW-2)", () => {
  // AIAIC's real answer (recorded by its reports/handover_tools/record_trip_and_payout_answers.py): the farmer's sale while
  // a send stays stopped (still "requesting" past AIAIC's 90 s)
  const mine = mineOf("collect_mine_stale");
  const stopped = mine.orders.find(
    (o) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending?.stale === true,
  );
  assert.ok(stopped, "the recording holds the stopped send");
  const sending = (stopped as { from_aiaic: FromAiaic }).from_aiaic.sending;
  assert.equal(sending?.status, "requesting");
  assert.equal(sendingSaid(sending), "no_answer", "said as not known");
  for (const lang of ["en", "mr", "hi"] as const) {
    assert.ok(DICTS[lang]["aiaic.money.status.no_answer"], `the words exist in ${lang}`);
  }
  const only = {
    ok: true,
    data: { mine: { ...mine, orders: [stopped] }, cropNames: {}, districtNames: {} },
  } as const;
  assert.equal(moneyMoving(only as never), false, "a stopped send is no reason to read every 5 s");
  // the check is not vacuous: the same send, not stale, is moving and is said as being sent
  const fresh = { ...sending, stale: false } as FromAiaic["sending"];
  assert.equal(sendingSaid(fresh), "requesting");
  const moving = {
    ok: true,
    data: {
      mine: {
        ...mine,
        orders: [
          {
            ...stopped,
            from_aiaic: { ...(stopped as { from_aiaic: FromAiaic }).from_aiaic, sending: fresh },
          },
        ],
      },
      cropNames: {},
      districtNames: {},
    },
  } as const;
  assert.equal(moneyMoving(moving as never), true);
});

test("B16 the farmer's money: one notice per sale (the newest, with its amount, crop and TEST); read every 5 s while it moves", async () => {
  // AIAIC's real answers (recorded by its reports/handover_tools/record_trip_and_payout_answers.py: the farmer's
  // notifications after the send reached them; their sale while it was on its way, and once the buyer paid)
  const s = await standIn();
  type Row = { notification_id: number; kind: string; body: Record<string, unknown> };
  const recordedRows = answer<{ notifications: Row[] }>("notices_money_processed").notifications;
  const rows = recordedRows.filter((n) => n.kind === "trade_farmer_paid");
  try {
    settings(s.url, null, null);
    asHer(s);
    assert.ok(rows.length >= 2, "the recording holds the send on its way and reached");
    const money = (await account.myNotices()).filter((n) => n.kind === "trade_farmer_paid");
    assert.equal(money.length, 1, "one notice for the sale's money");
    const m = money[0];
    assert.equal(m.id, rows[0].notification_id, "the newest is said");
    assert.deepEqual(
      [m.money?.status, m.money?.amountInr, m.money?.crop, m.money?.testMode, m.money?.orderId],
      [
        rows[0].body["status"],
        rows[0].body["amount_inr"],
        rows[0].body["crop"],
        true,
        rows[0].body["order_id"],
      ],
    );
    // (R2-3 lane A part A-c: CHANGED ON PURPOSE. Her buyer's payment of the same sale, `trade_buyer_paid`, is read with
    // this newer news of its money: once it reached her bank, "not in your account yet" is no news; A72 holds it.)
    assert.deepEqual(
      [...(m.alsoIds ?? [])].sort(),
      [
        ...rows.slice(1),
        ...recordedRows.filter(
          (r) => r.kind === "trade_buyer_paid" && r.body["order_id"] === rows[0].body["order_id"],
        ),
      ]
        .map((r) => r.notification_id)
        .sort(),
      "the older notice, and her buyer's payment of the same sale, are read with it",
    );
    // her sale is read every 5 s while AIAIC's send is moving, else every 15 s
    const asRead = (name: string) =>
      ({ ok: true, data: { mine: mineOf(name), cropNames: {}, districtNames: {} } }) as const;
    assert.equal(moneyMoving(asRead("collect_mine_processing")), true, "on its way: moving");
    assert.equal(
      moneyMoving(asRead("collect_mine_paid")),
      false,
      "paid, nothing sent yet: not moving",
    );
    assert.equal(moneyMoving(undefined), false);
  } finally {
    await s.close();
  }
});

test("B17 the money notice names its crop by AIAIC's name in the reader's language, says a stopped send, never a code (R5P-10, N-R5-8)", async () => {
  // AIAIC's real answers: the farmer's notifications (record_trip_and_payout_answers.py) and its catalogue of
  // Maharashtra's crops in Marathi (GET /catalog?state=mh&lang=mr, record_plan_answers.py, copied from AIAIC)
  type Row = { notification_id: number; kind: string; body: Record<string, unknown> };
  const recorded = answer<{ unread: number; notifications: Row[] }>("notices_money_processed");
  const names = answer<{ crop_names: Record<string, string> }>("catalog_mh_mr").crop_names;
  const onion = names["onion"] ?? "";
  const s = await standIn();
  const moneyOf = async (lang: (typeof LANGS)[number]) => {
    const n = (await account.myNotices(lang)).find((x) => x.kind === "trade_farmer_paid");
    assert.ok(n?.money, `${lang}: the money notice is read`);
    return n.money;
  };
  try {
    settings(s.url, null, null);
    asHer(s);
    assert.ok(onion && !LATIN.test(onion), "the recording names onion in Marathi");
    const mr = await moneyOf("mr");
    assert.equal(mr.crop, "onion");
    assert.equal(mr.cropName, onion, "AIAIC's own name, from its catalogue");
    assert.ok(
      s.gets.some(
        (g) =>
          g.path === "/catalog" && g.query.get("state") === "mh" && g.query.get("lang") === "mr",
      ),
      "AIAIC's names asked in the reader's language",
    );
    const said = moneyNoticeLine(wordsIn("mr"), mr);
    const reached = wordsIn("mr")("aiaic.money.status.processed", { rs: rupees(mr.amountInr) });
    assert.equal(said, `${onion}: ${reached} ${DICTS.mr["aiaic.money.test"]}`);
    for (const w of said.match(/[A-Za-z]+/g) ?? [])
      assert.ok(LATIN_ALLOWED.has(w), `English word "${w}" in "${said}"`);
    // no name held in the reader's language (this stand-in holds no Hindi catalogue): the line names no crop, never
    // its code; the sale page's names, when this app has read them, name it
    const hi = await moneyOf("hi");
    assert.equal(hi.cropName, null);
    const hiSaid = moneyNoticeLine(wordsIn("hi"), hi);
    assert.ok(!/onion/i.test(hiSaid), hiSaid);
    assert.ok(
      hiSaid.startsWith(
        wordsIn("hi")("aiaic.money.status.processed", { rs: rupees(hi.amountInr) }),
      ),
      hiSaid,
    );
    assert.ok(moneyNoticeLine(wordsIn("mr"), hi, names).startsWith(`${onion}: `));
    // a send the provider stopped (`cancelled`, an earlier provider's state) is said with its own words, and a state this
    // app has no words for as news to open:
    // DERIVED in memory from the recording (the newest notice of the sale with another state), never written to a file
    for (const [status, key] of [
      ["cancelled", "aiaic.money.status.cancelled"],
      ["a_state_not_known_here", "aiaic.money.status.other"],
    ] as const) {
      const derived = JSON.parse(JSON.stringify(recorded)) as typeof recorded;
      const newest = derived.notifications[0];
      assert.ok(newest && newest.kind === "trade_farmer_paid", "the newest is the money notice");
      newest.body["status"] = status;
      s.notices = derived;
      for (const lang of LANGS) {
        const m = await moneyOf(lang);
        assert.equal(m.status, status);
        const line = moneyNoticeLine(wordsIn(lang), m);
        const words = wordsIn(lang)(key, { rs: rupees(m.amountInr) });
        assert.ok(DICTS[lang][key] && line.includes(words), `${lang} ${status}: "${line}"`);
        assert.ok(!line.includes("aiaic.") && !HOLE.test(line), `${lang}: "${line}"`);
      }
    }
  } finally {
    s.notices = null;
    await s.close();
  }
});

// ---------------------------------------- A, her group sale step by step (30 Oct 2026; the owner of 29 Oct: "clear button
// in UI a farmer ... can follow step by step with clear visibility and key indication with good UX")

/** Every sentence of her steps, in each language: whole (no blank left, never a key), and mr/hi with no English word
 * of this app's (a place AIAIC's team typed, "FPO collection centre", or a district AIAIC names in its own list, is
 * said as AIAIC holds it: the page names a district in her language from AIAIC's names). */
function saidWhole(steps: ReturnType<typeof groupView>["steps"]) {
  for (const lang of LANGS) {
    for (const s of steps) {
      if (!s.say) continue;
      const said = groupSaid(wordsIn(lang), s.say);
      assert.ok(said && !said.startsWith("aiaic."), `${lang} ${s.key}: no words for ${s.say.key}`);
      assert.ok(!HOLE.test(said), `${lang} ${s.key}: a blank left in "${said}"`);
      const ours = Object.values(s.say.values)
        .filter((v): v is string => typeof v === "string" && v.length > 0)
        .reduce((acc, v) => acc.replaceAll(v, ""), said);
      if (lang !== "en")
        for (const w of ours.match(/[A-Za-z]+/g) ?? [])
          assert.ok(LATIN_ALLOWED.has(w), `${lang} ${s.key}: English word "${w}" in "${said}"`);
    }
  }
}
const stateOf = (g: ReturnType<typeof groupView>) => g.steps.map((s) => `${s.key}:${s.state}`);

test("A36 a group sale's invitation, from AIAIC's recorded answer: invited, her answer NOW (Accept), the group's numbers", () => {
  // AIAIC's real answer: her offer of a group sale nobody has joined yet (connected_farmer_mine_pool_offer)
  const mine = mineOf("connected_farmer_mine_pool_offer");
  const v = offerViews(mine).find((x) => x.offer.pool);
  assert.ok(v?.offer.pool, "the recording holds a group sale's offer with its facts");
  const pool = v.offer.pool;
  const g = groupView(pool, v.offer, orderOfOffer(mine, v.offer.offer_id));
  assert.deepEqual(stateOf(g), [
    "invited:done",
    "answered:now",
    "finalized:todo",
    "collection:todo",
    "paid:todo",
  ]);
  assert.deepEqual(
    g.steps.map((s) => s.key),
    [...GROUP_STEPS],
  );
  assert.equal(g.current, "answered", "her answer is the step marked now");
  assert.equal(g.action, "answer", "her one thing to do: Accept or Decline");
  assert.deepEqual(g.steps[0]?.say, {
    key: "aiaic.gs.invited.until",
    values: { day: dayOf(v.offer.valid_until) },
  });
  assert.equal(g.steps[1]?.say?.values["day"], dayOf(v.offer.valid_until));
  // the key numbers are AIAIC's own: what the buyer wants, what has joined, what is left
  assert.deepEqual(
    [g.gathered.target_q, g.gathered.joined_q, g.gathered.left_q, g.gathered.farmers],
    [
      Number(pool.target_q),
      Number(pool.joined_q),
      Number(pool.left_q),
      Number(pool.joined_farmers),
    ],
  );
  assert.equal(g.gathered.pct, 0);
  // where and when, from the group's own place and day
  const plan = g.steps[3]?.say;
  assert.equal(plan?.key, "aiaic.gs.collection.plan");
  assert.equal(plan?.values["place"], pool.collection_point);
  assert.equal(plan?.values["day"], dayOf(pool.collect_on));
  saidWhole(g.steps);
  // an AIAIC that sends the group's id without its facts is said, never broken
  assert.equal(groupFactsMissing({ pool_id: v.offer.pool_id, pool: null }), true);
  assert.equal(groupFactsMissing(v.offer), false);
});

test("A37 her yes moves the steps (AIAIC's recorded answer): her sale, the group still gathering waited for, her lot collected and weighed", () => {
  // AIAIC's real answer after her yes and the group's collection and grading (connected_farmer_mine_journey)
  const mine = mineOf("connected_farmer_mine_journey");
  const order = mine.orders.find((o) => o.pool);
  assert.ok(order?.pool, "the recording holds her order of a group sale");
  const offer = findOffer(mine, order.offer_id)?.offer ?? null;
  const g = groupView(order.pool, offer, order);
  assert.deepEqual(stateOf(g), [
    "invited:done",
    "answered:done",
    "finalized:now",
    "collection:done",
    "paid:todo",
  ]);
  assert.equal(g.current, "finalized");
  assert.equal(g.action, "wait", "nothing to do: AIAIC's team finalizes the group");
  assert.deepEqual(g.steps[1]?.say, {
    key: "aiaic.gs.answered.yes",
    values: { qty: order.quantity_q },
  });
  const collected = order.fulfilment.find((s) => s.stage === "aggregation");
  assert.equal(g.steps[3]?.say?.key, "aiaic.gs.collection.done_qty");
  assert.equal(g.steps[3]?.say?.values["place"], collected?.detail?.["collection_point"]);
  assert.equal(g.steps[3]?.say?.values["qty"], collected?.detail?.["quantity_q"]);
  saidWhole(g.steps);
  // DERIVED from that answer, and said so: the group finalized (AIAIC's `closed`) moves her to the payment
  const closed = groupView({ ...order.pool, status: "closed" }, offer, order);
  assert.deepEqual(stateOf(closed).slice(2), ["finalized:done", "collection:done", "paid:todo"]);
  assert.equal(closed.current, "paid");
  // DERIVED: finalized before her lot was collected: bring it, where and when
  const before = groupView({ ...order.pool, status: "closed" }, offer, {
    ...order,
    fulfilment: [],
  });
  assert.equal(before.current, "collection");
  assert.equal(before.action, "bring");
  assert.equal(before.steps[3]?.say?.key, "aiaic.gs.collection.bring");
  // DERIVED: called off after her yes: said kindly, her own sale stays (AIAIC keeps a group's orders as sales), so the
  // group's decision is behind her and her sale goes on (her lot already collected: her money next)
  const off = groupView({ ...order.pool, status: "cancelled" }, offer, order);
  assert.equal(off.steps[2]?.state, "done");
  assert.equal(off.steps[2]?.say?.key, "aiaic.gs.finalized.called_off_yours");
  assert.equal(off.current, "paid");
  saidWhole([...closed.steps, ...before.steps, ...off.steps]);
});

test("A38 an invitation AIAIC will not take a yes for (recorded: pool_full) says why and offers no button", () => {
  const mine = mineOf("connected_farmer_mine_pool_full");
  const v = offerViews(mine).find((x) => x.offer.pool);
  assert.ok(
    v?.offer.pool && v.offer.why_not_accept?.code === "pool_full",
    "the recording's refusal",
  );
  const g = groupView(v.offer.pool, v.offer, null);
  assert.equal(g.steps[1]?.state, "stopped");
  assert.equal(g.steps[1]?.say?.key, "aiaic.refused.pool_full");
  assert.equal(g.action, "none", "no Accept where AIAIC refuses it");
  assert.equal(g.current, "answered");
  saidWhole(g.steps);
});

test("A39 every closing AIAIC holds is said in plain words (finalized and called off apart), never as its code", () => {
  // DERIVED from a recorded open offer, and said so: only its status, reason and the group's state are set
  const mine = mineOf("connected_farmer_mine_pool_offer");
  const v = offerViews(mine).find((x) => x.offer.pool);
  assert.ok(v?.offer.pool);
  const closedAs = (reason: string | null, poolStatus: string): AiaicOffer => ({
    ...v.offer,
    status: "withdrawn",
    closed_reason: reason,
    can_accept: false,
    pool: { ...(v.offer.pool as AiaicPool), status: poolStatus },
  });
  const keys = new Set<string>();
  for (const reason of OFFER_CLOSED_REASONS) {
    for (const poolStatus of ["open", "closed", "cancelled"]) {
      const o = closedAs(reason, poolStatus);
      const key = closedReasonKey(o);
      assert.ok(key, `${reason}: said`);
      keys.add(key);
      const g = groupView(o.pool as AiaicPool, o, null);
      assert.deepEqual(stateOf(g), [
        "invited:done",
        "answered:stopped",
        "finalized:none",
        "collection:none",
        "paid:none",
      ]);
      assert.equal(g.steps[1]?.say?.key, key);
      assert.equal(g.action, "none");
    }
  }
  assert.equal(
    closedReasonKey(closedAs("pool_closed", "closed")),
    "aiaic.offer.closed.pool_finalized",
  );
  assert.equal(
    closedReasonKey(closedAs("pool_closed", "cancelled")),
    "aiaic.offer.closed.pool_called_off",
  );
  assert.equal(closedReasonKey(closedAs("a_reason_not_held", "open")), "aiaic.offer.closed.other");
  assert.equal(closedReasonKey(closedAs(null, "open")), "aiaic.offer.closed.other");
  assert.equal(closedReasonKey(v.offer), null, "an open offer is not closed");
  keys.add("aiaic.offer.closed.other");
  for (const key of keys)
    for (const lang of LANGS) assert.ok(DICTS[lang][key], `${lang} has no words for ${key}`);
  // her no: the rest is not hers
  const no = groupView(v.offer.pool, { ...v.offer, status: "rejected", can_accept: false }, null);
  assert.deepEqual(stateOf(no).slice(1), [
    "answered:done",
    "finalized:none",
    "collection:none",
    "paid:none",
  ]);
  assert.equal(no.steps[1]?.say?.key, "aiaic.gs.answered.no");
});

test("A40 MORE TIME (AIAIC's recorded notice and answer): said with the offer's own new last day; her news, once per open offer, no id of another", () => {
  // AIAIC's real answers after its team gave more time (record_buyer_portal_answers.py): her notifications and her sale
  type Row = {
    notification_id: number;
    kind: string;
    created_at: string;
    read_at: string | null;
    body: Record<string, unknown>;
  };
  const rows = answer<{ notifications: Row[] }>("buyer_farmer_notices_more_time").notifications;
  const mine = mineOf("buyer_farmer_mine_more_time");
  const moved = rows.find((r) => r.body["more_time"] === true);
  assert.ok(moved, "the recording holds the more-time notice");
  const notices: Notice[] = rows.map((r) => ({
    id: r.notification_id,
    kind: r.kind as Notice["kind"],
    queryId: null,
    at: r.created_at,
    trade: tradeFactsOf(r.kind, r.body),
  }));
  for (const n of notices) {
    assert.ok(n.trade, "every trade notice keeps its facts");
    assert.ok(!("farmer_id" in n.trade), "the farmer's record id stays on AIAIC's side");
  }
  const offerId = String(moved.body["offer_id"]);
  const v = findOffer(mine, offerId);
  assert.ok(v?.offer.pool && v.chip === "open", "the offer given more time is open again");
  assert.equal(dayOf(v.offer.valid_until), dayOf(String(moved.body["valid_until"])));
  assert.equal(moreTimeGiven(notices, offerId), true);
  const other = offerViews(mine).find((x) => x.offer.offer_id !== offerId);
  assert.ok(other);
  assert.equal(moreTimeGiven(notices, other.offer.offer_id), false);
  const g = groupView(v.offer.pool, v.offer, null, { moreTime: true });
  assert.deepEqual(g.steps[0]?.say, {
    key: "aiaic.gs.invited.more_time",
    values: { day: dayOf(v.offer.valid_until) },
  });
  // said where she answers too (the step now, on the first screen)
  assert.deepEqual(g.steps[1]?.say, {
    key: "aiaic.gs.answered.more_time",
    values: { day: dayOf(v.offer.valid_until) },
  });
  assert.equal(g.action, "answer");
  // the live AIAIC before its buyer branch sends no such notice: the step still says the offer's own last day
  assert.equal(groupView(v.offer.pool, v.offer, null).steps[0]?.say?.key, "aiaic.gs.invited.until");
  saidWhole(g.steps);
  // her news strip: open offers only (an offer she answered is no news to act on)
  const open = new Set(
    offerViews(mine)
      .filter((x) => x.chip === "open")
      .map((x) => x.offer.offer_id),
  );
  // (R2-3 lane A part A-c, 13 Nov 2026: CHANGED ON PURPOSE. AIAIC's recording, re-recorded at R2-2, holds her buyer's
  // payment too, `trade_buyer_paid`: news of her ORDER, which names no offer. This test holds the offers' news; A72 holds
  // the payment's.)
  const news = newsShown(notices, open);
  const offersNews = notices.filter((n) => n.kind === "trade_offer");
  const shown = news.filter((n) => n.kind === "trade_offer").map((n) => n.trade?.offerId);
  assert.ok(
    shown.length > 0 && shown.every((id) => id && open.has(id)),
    "her news of offers: open offers only",
  );
  assert.ok(shown.length < offersNews.length, "news of answered offers is not shown");
  assert.ok(
    news.some((n) => n.kind === "trade_buyer_paid"),
    "her buyer's payment is news of her order: shown",
  );
  assert.deepEqual(
    newsShown([{ ...notices[0], read: true } as Notice], null),
    [],
    "read: never news",
  );
  // the line in each language: the crop by name, the quantity, the price, the NEW day; mr/hi no English word (the
  // crop's names here stand in for AIAIC's catalogue, which this app asks in the reader's language)
  const onion = { en: "Onion", mr: "कांदा", hi: "प्याज" } as const;
  for (const lang of LANGS) {
    const line = tradeNoticeLine(
      wordsIn(lang),
      "trade_offer",
      tradeFactsOf("trade_offer", moved.body) as NonNullable<Notice["trade"]>,
      { onion: onion[lang] },
    );
    assert.ok(line.startsWith(`${onion[lang]}: `), `${lang}: the crop by its name`);
    assert.ok(line.includes(dayOf(String(moved.body["valid_until"]))), `${lang}: the new day`);
    assert.ok(line.includes(rupees(Number(moved.body["price_per_q"]))), `${lang}: the price`);
    assert.ok(!HOLE.test(line), `${lang}: a blank left in "${line}"`);
    if (lang !== "en")
      for (const w of line.match(/[A-Za-z]+/g) ?? [])
        assert.ok(LATIN_ALLOWED.has(w), `${lang}: English word "${w}" in "${line}"`);
  }
});

test("A41 her sale's other news (a step, a call-off) is said whole in each language; a code not held is never shown", () => {
  const kinds: [TradeNoticeKind, Record<string, unknown>][] = [
    [
      "trade_order_step",
      { order_id: "ord_x", crop: "onion", stage: "aggregation", status: "done" },
    ],
    [
      "trade_order_step",
      { order_id: "ord_x", crop: "onion", stage: "a_stage_not_held", status: "odd" },
    ],
    [
      "trade_order_step",
      {
        order_id: "ord_x",
        stage: "delivery_exception",
        status: "done",
        problem_kind: "shortage",
        simulated: true,
      },
    ],
    [
      "trade_order_cancelled",
      { order_id: "ord_x", quantity_q: 4, reason_code: "buyer_called_off", listing_status: "open" },
    ],
    ["trade_order_cancelled", { order_id: "ord_x", reason_code: "a_code_not_held" }],
    ["trade_offer", { offer_id: "ofr_x", quantity_q: 1, price_per_q: 2500 }],
  ];
  for (const lang of LANGS) {
    for (const [kind, body] of kinds) {
      const facts = tradeFactsOf(kind, body);
      assert.ok(facts);
      const line = tradeNoticeLine(wordsIn(lang), kind, facts);
      assert.ok(line && !line.includes("aiaic.") && !HOLE.test(line), `${lang} ${kind}: "${line}"`);
      assert.ok(!line.includes("a_code_not_held") && !line.includes("a_stage_not_held"));
      if (lang !== "en")
        for (const w of line.match(/[A-Za-z]+/g) ?? [])
          assert.ok(LATIN_ALLOWED.has(w), `${lang}: English word "${w}" in "${line}"`);
    }
  }
  assert.equal(tradeFactsOf("trade_offer", { crop: "onion" }), null, "no offer id: not shown");
  assert.equal(
    tradeFactsOf("trade_order_step", { stage: "pickup" }),
    null,
    "no order id: not shown",
  );
});

test("A42 the step bar on a phone: the step now is marked, each state has its icon AND its word, Accept says what happens next", () => {
  const mine = mineOf("connected_farmer_mine_pool_offer");
  const v = offerViews(mine).find((x) => x.offer.pool);
  assert.ok(v?.offer.pool);
  const g = groupView(v.offer.pool, v.offer, null);
  const html = renderToString(
    createElement(I18nProvider, {
      children: createElement(GroupSteps, {
        view: g,
        prices: {
          pricePerQ: v.offer.price_per_q,
          amount: v.offer.amount_inr ?? v.offer.price_per_q * v.offer.quantity_q,
          ask: null,
          mandi: null,
          reading: false,
        },
        children: createElement("button", null, "Accept"),
      }),
    }),
  );
  assert.equal((html.match(/aria-current="step"/g) ?? []).length, 1, "one step marked now");
  assert.ok(html.includes('data-step="answered"'));
  assert.ok(/aria-current="step"[^>]*data-state="now"[^>]*data-step="answered"/.test(html));
  for (const s of g.steps) {
    const word =
      s.state === "none"
        ? DICTS.en["aiaic.gs.state.none"]
        : DICTS.en[`aiaic.step.state.${s.state}`];
    assert.ok(word && html.includes(`>${word}<`), `${s.key}: its state said in words`);
  }
  assert.ok(html.includes(DICTS.en["aiaic.gs.now"] ?? "?"), "the step now is said as now");
  assert.ok(
    html.includes('role="progressbar"'),
    "the group's gathered share as a bar with its numbers",
  );
  assert.ok(html.includes(">Accept<"), "her one thing to do sits in the step now");
});

// ------------------------------------- A, the audit of 30 Oct 2026 (AUD-1 to AUD-9): her group sale, each fix checked

/** React's own escaping of a text (its server render), so a sentence is found in the page as it is written there. */
const escHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
/** A part of a page rendered on the server, its texts joined (React marks two texts side by side with an empty
 * comment), in English. */
const rendered = (el: ReturnType<typeof createElement>) =>
  renderToString(createElement(I18nProvider, { children: el })).replaceAll("<!-- -->", "");
/** A sentence of this app in English, escaped as the page writes it. */
const enSaid = (key: string, vars?: Record<string, string | number>) =>
  escHtml(wordsIn("en")(key, vars));
const noPress = {
  setAsking: () => undefined,
  busy: false,
  onAnswer: () => undefined,
};

test("A43 AUD-1 a group offer: her price (with the difference) and her district's mandi middle (its day, its source) come BEFORE Accept, and the accept confirm says them again", () => {
  // AIAIC's real answers: her open group offer (connected_farmer_mine_pool_offer, onion in Nashik) and Nashik's onion
  // prices as AIAIC held them (practice_price, GET /farmer/trade/price)
  const mine = mineOf("connected_farmer_mine_pool_offer");
  const v = offerViews(mine).find((x) => x.offer.pool);
  assert.ok(v?.offer.pool && v.canAnswer, "the recording holds a group offer she can answer");
  const mandi = answer<ReferencePrice>("practice_price");
  assert.ok(
    mandi.held && typeof mandi.middle_of_all_per_q === "number" && mandi.price_day,
    "the recording holds a mandi middle and its day",
  );
  // DERIVED in memory, and said so: her asking price set to the price answer's own suggestion (the recorded lot has none)
  const ask = Number(mandi.suggested_ask_per_q);
  const view: OfferView = { ...v, listing: { ...v.listing, ask_price_per_q: ask } };
  const o = v.offer;
  const group = groupView(o.pool as AiaicPool, o, null);
  assert.equal(group.action, "answer");
  const prices: GroupPrices = {
    pricePerQ: o.price_per_q,
    amount: o.amount_inr ?? o.price_per_q * o.quantity_q,
    ask,
    mandi,
    reading: false,
  };
  const page = (asking: "accept" | "reject" | null, p: GroupPrices) =>
    rendered(
      createElement(GroupOfferSteps, {
        view,
        group,
        crop: "Onion",
        buyer: "A buyer",
        chip: null,
        order: null,
        prices: p,
        press: { ...noPress, asking },
      }),
    );
  const html = page(null, prices);
  const accept = html.indexOf('data-testid="aiaic-gs-accept"');
  assert.ok(
    accept > 0 && html.indexOf('data-testid="aiaic-gs-decline"') > accept,
    "Accept, then Decline",
  );
  const diff = askDiffPct(o.price_per_q, ask);
  assert.ok(diff !== null && diff < 0, "the buyer offers less than she asked");
  const hers = enSaid("aiaic.offer.your_price", { price: rupees(ask) });
  const middle = enSaid("aiaic.lots.price", { price: rupees(mandi.middle_of_all_per_q ?? null) });
  const dayAndSource = enSaid("aiaic.group.mandi_line", {
    low: rupees(mandi.lowest_per_q ?? null),
    high: rupees(mandi.highest_per_q ?? null),
    day: dayOf(mandi.price_day ?? null),
    source: mandi.source_name ?? "",
  });
  for (const [what, said] of [
    ["her price", hers],
    ["the difference", `${diff}%`],
    ["the mandi middle", middle],
    ["the mandi's day and source", dayAndSource],
  ] as const) {
    const i = html.indexOf(said);
    assert.ok(i > 0 && i < accept, `${what} ("${said}") is said before Accept`);
  }
  // the step she is at stays first: her answer, then the prices, then the buttons
  const now = html.indexOf('data-testid="aiaic-gs-now"');
  assert.ok(now > 0 && now < html.indexOf(hers), "the step now comes first");
  // the accept confirm says them again, before its yes
  const confirm = page("accept", prices);
  const yes = confirm.indexOf('data-testid="aiaic-gs-confirm-accept-yes"');
  for (const said of [
    hers,
    `${diff}%`,
    rupees(mandi.middle_of_all_per_q ?? null),
    dayOf(mandi.price_day ?? null),
  ]) {
    const i = confirm.indexOf(said);
    assert.ok(i > 0 && i < yes, `the accept confirm says "${said}" before its yes`);
  }
  // the lot as AIAIC recorded it (no asking price): no "Your price"; the mandi still before Accept
  const none = page(null, { ...prices, ask: null });
  assert.ok(
    !none.includes(escHtml((DICTS.en["aiaic.offer.your_price"] ?? "?").split("{")[0] ?? "?")),
    "no price of hers when she named none",
  );
  assert.ok(
    none.indexOf(middle) > 0 &&
      none.indexOf(middle) < none.indexOf('data-testid="aiaic-gs-accept"'),
    "the mandi middle before Accept, with no price of hers",
  );
  // the mandi prices being read, or none held: said so before Accept, never a blank
  for (const reading of [true, false]) {
    const h = page(null, { ...prices, mandi: null, reading });
    const said = enSaid(reading ? "aiaic.sell.price.reading" : "aiaic.group.mandi_none");
    assert.ok(
      h.indexOf(said) > 0 && h.indexOf(said) < h.indexOf('data-testid="aiaic-gs-accept"'),
      `${reading ? "reading" : "none held"}: said before Accept`,
    );
  }
  // her news strip: the news of the page she is on waits while she reads it (its Open would open this page, and it
  // pushed her button below the first screen in the walk); elsewhere it is shown (AIAIC's recorded notices)
  type Row = {
    notification_id: number;
    kind: string;
    created_at: string;
    body: Record<string, unknown>;
  };
  const rows = answer<{ notifications: Row[] }>("buyer_farmer_notices_more_time").notifications;
  const notices: Notice[] = rows.map((r) => ({
    id: r.notification_id,
    kind: r.kind as Notice["kind"],
    queryId: null,
    at: r.created_at,
    trade: tradeFactsOf(r.kind, r.body),
  }));
  const offerId = notices.find((n) => n.kind === "trade_offer" && n.trade?.offerId)?.trade?.offerId;
  assert.ok(offerId, "the recording holds an offer's news");
  assert.ok(
    newsShown(notices, null).some((n) => n.trade?.offerId === offerId),
    "an offer's news is shown on other pages",
  );
  assert.ok(
    !newsShown(notices, null, offerId).some((n) => n.trade?.offerId === offerId),
    "it waits on the offer's own page",
  );
});

test("A44 AUD-2 her own sale's state first: a sale called off is never 'still gathering' or 'your own sale stays', never asked for a payout account; a call-off with her sale standing says bring", () => {
  // AIAIC's real answer: her order of a group sale, the group open, her lot collected (connected_farmer_mine_journey)
  const mine = mineOf("connected_farmer_mine_journey");
  const order = mine.orders.find((x) => x.pool);
  assert.ok(order?.pool && order.order_state !== "cancelled", "her group order, standing");
  const offer = findOffer(mine, order.offer_id)?.offer ?? null;
  const pool = (status: string): AiaicPool => ({ ...(order.pool as AiaicPool), status });
  // DERIVED in memory, and said so: what AIAIC's cancel_order changes (the state and its reason code), before her lot
  // was collected
  const cancelled: AiaicOrder = {
    ...order,
    order_state: "cancelled",
    cancel_reason_code: "buyer_called_off",
    fulfilment: [],
  };
  const reason = DICTS.en["aiaic.sale.cancel_reason.buyer_called_off"] ?? "?";
  const never = [
    "aiaic.gs.finalized.waiting",
    "aiaic.gs.finalized.todo",
    "aiaic.gs.finalized.called_off_yours",
  ];
  // (a) her sale called off while the group gathers; (b) the group called off too; and the group finalized first
  for (const status of ["open", "cancelled", "closed"]) {
    const g = groupView(pool(status), offer, cancelled);
    const all = g.steps.map((s) => groupSaid(wordsIn("en"), s.say)).join(" | ");
    for (const s of g.steps)
      assert.ok(!never.includes(s.say?.key ?? ""), `${status}: ${s.key} says ${s.say?.key}`);
    assert.equal(g.action, "none", `${status}: nothing for her to do`);
    assert.ok(!g.steps.some((s) => s.state === "now"), `${status}: no step is hers now: ${all}`);
    const at = g.steps.find((s) => s.key === g.current);
    assert.equal(at?.state, "stopped", `${status}: the step she is at is where her sale stopped`);
    assert.ok(
      groupSaid(wordsIn("en"), at.say).includes(reason),
      `${status}: AIAIC's reason is said there: ${all}`,
    );
    saidWhole(g.steps);
    // her sales list says the same
    const line = rendered(createElement(GroupStepsLine, { view: g }));
    assert.ok(line.includes(escHtml(reason)), `${status}: the list line says why`);
  }
  // (c) the group called off while her sale stands (AIAIC keeps it as a sale, pools.close; its decision rule puts the
  // collection now): before her lot is collected, bring it
  const standing = groupView(pool("cancelled"), offer, { ...order, fulfilment: [] });
  assert.equal(standing.steps[2]?.say?.key, "aiaic.gs.finalized.called_off_yours");
  assert.notEqual(standing.steps[2]?.state, "stopped", "her sale did not stop");
  assert.equal(standing.current, "collection");
  assert.equal(standing.steps[3]?.state, "now");
  assert.equal(standing.action, "bring");
  saidWhole(standing.steps);
  // (d) AIAIC attaches her money's facts whatever the order's state (farmer_payout.her_money): AIAIC's real answer where
  // it collects, then pays her, and holds no UPI ID or bank account of hers (collect_mine_paid)
  const paid = mineOf("collect_mine_paid");
  const real = paid.orders[0];
  const fa = (real as { from_aiaic?: FromAiaic | null } | undefined)?.from_aiaic;
  assert.ok(real && fa, "the recording holds AIAIC's facts of her money");
  assert.equal(needsDestination(real, paid), true, "her one thing to do while her sale stands");
  assert.equal(
    needsDestination({ ...real, order_state: "cancelled" }, paid),
    false,
    "never on a sale called off",
  );
  // the group's page: DERIVED, her group order with those facts attached, called off (none asked) and standing (asked)
  const prices: GroupPrices = {
    pricePerQ: order.price_per_q,
    amount: order.amount_inr,
    ask: null,
    mandi: null,
    reading: false,
  };
  const pageOf = (o: AiaicOrder, status: string) =>
    rendered(
      createElement(GroupSaleSteps, {
        order: o,
        data: { mine: { ...paid, orders: [o] }, cropNames: {}, districtNames: {} },
        group: groupView(pool(status), offer, o),
        crop: "Onion",
        buyer: "A buyer",
        prices,
      }),
    );
  const asked = 'data-testid="aiaic-gs-give-destination"';
  assert.ok(
    !pageOf({ ...cancelled, from_aiaic: fa } as AiaicOrder, "open").includes(asked),
    "never asked on a sale called off",
  );
  assert.ok(
    pageOf({ ...order, from_aiaic: fa } as AiaicOrder, "closed").includes(asked),
    "asked while it stands",
  );
});

test("A45 AUD-3 her lot collected: the group order page never says 'Next: you hand it over at the collection point' under a done collection", () => {
  // AIAIC's real answer: her lot collected and graded, and its her_next_step still naming the handover
  const mine = mineOf("connected_farmer_mine_journey");
  const order = mine.orders.find((x) => x.pool);
  assert.ok(order?.pool, "her group order");
  assert.equal(order.her_next_step, "collection_point", "AIAIC's answer names the handover next");
  assert.ok(
    order.fulfilment.some((s) => s.stage === "aggregation" && s.status === "done"),
    "her lot collected",
  );
  const offer = findOffer(mine, order.offer_id)?.offer ?? null;
  const handOver = enSaid("aiaic.sale.next.collection_point");
  // the recording as it is (the group open), and DERIVED: the group finalized
  for (const status of ["open", "closed"]) {
    const html = rendered(
      createElement(GroupSaleSteps, {
        order,
        data: { mine, cropNames: {}, districtNames: {} },
        group: groupView({ ...(order.pool as AiaicPool), status }, offer, order),
        crop: "Onion",
        buyer: "A buyer",
        prices: {
          pricePerQ: order.price_per_q,
          amount: order.amount_inr,
          ask: null,
          mandi: null,
          reading: false,
        },
      }),
    );
    assert.ok(/data-state="done" data-step="collection"/.test(html), `${status}: collection done`);
    assert.ok(
      !html.includes(handOver),
      `${status}: no "Next: you hand it over" under a done collection`,
    );
  }
});

test("A46 AUD-4..AUD-9 her steps' words and page: stages, the team decides, a no ends kindly, the list says AIAIC's sending words, joined apart from gathered, one step list", () => {
  // AUD-4: beside NOW a step's name is a stage, never a state that has not happened (English: "Group finalized", "Paid")
  assert.ok(
    !(DICTS.en["aiaic.gs.step.finalized"] ?? "?").toLowerCase().includes("finalized"),
    `the group step is named as a stage: "${DICTS.en["aiaic.gs.step.finalized"]}"`,
  );
  assert.notEqual(DICTS.en["aiaic.gs.step.paid"], "Paid", "the money step is named as a stage");
  // AUD-5: while answers come in, AIAIC's team decides (finalize, more time, more farmers or call off), never "finalizes it"
  const claims = { en: "finalizes", mr: "अंतिम करते", hi: "तय करती" } as const;
  for (const lang of LANGS)
    for (const key of ["aiaic.gs.finalized.waiting", "aiaic.gs.finalized.todo"]) {
      const said = DICTS[lang][key] ?? "?";
      assert.ok(!said.includes(claims[lang]), `${lang} ${key}: "${said}"`);
    }
  // AUD-6: she said no (DERIVED from the recorded open offer: only its status): the end is said, never "All steps done"
  const open = mineOf("connected_farmer_mine_pool_offer");
  const v = offerViews(open).find((x) => x.offer.pool);
  assert.ok(v?.offer.pool, "an open group offer");
  const no = groupView(v.offer.pool, { ...v.offer, status: "rejected", can_accept: false }, null);
  const prices: GroupPrices = {
    pricePerQ: v.offer.price_per_q,
    amount: v.offer.price_per_q * v.offer.quantity_q,
    ask: null,
    mandi: null,
    reading: false,
  };
  const noHtml = rendered(createElement(GroupSteps, { view: no, prices }));
  assert.ok(!noHtml.includes(enSaid("aiaic.gs.all_done")), "a no is not 'all steps done'");
  assert.ok(noHtml.includes(enSaid("aiaic.gs.said_no_end")), "a no ends with nothing more to do");
  // AUD-7: her sales list says AIAIC's own words for its send (queued, pending, processing are not "sent"): AIAIC's real
  // send on its way (collect_mine_processing), DERIVED onto her collected group order (connected_farmer_mine_journey)
  const sending = mineOf("collect_mine_processing").orders[0];
  const fa = (sending as { from_aiaic?: FromAiaic | null } | undefined)?.from_aiaic;
  assert.ok(
    fa?.sending && fa.steps?.sent === true && fa.steps.reached !== true,
    "the recording holds a send on its way",
  );
  const mine = mineOf("connected_farmer_mine_journey");
  const order = mine.orders.find((x) => x.pool);
  assert.ok(order?.pool, "her group order");
  const moving = { ...order, from_aiaic: fa } as AiaicOrder;
  const g = groupView({ ...order.pool, status: "closed" }, null, moving);
  assert.equal(g.current, "paid");
  const words = groupPaidWords(wordsIn("en"), moving);
  assert.equal(
    words,
    wordsIn("en")("aiaic.money.status.processing", { rs: rupees(fa.sending.amount_inr) }),
  );
  const line = rendered(createElement(GroupStepsLine, { view: g, paidWords: words }));
  assert.ok(line.includes(escHtml(words ?? "?")), "the list line says AIAIC's sending words");
  assert.ok(
    !(DICTS.en["aiaic.gs.paid.sent"] ?? "?").includes("sent your money"),
    "a send on its way is never said as done",
  );
  // AUD-9: one step list on her order's page (the older journey folded behind one press), the pooled line inside the
  // collection step, one bar; the agreed quantity "joined", the weighed one "gathered"
  const page = rendered(
    createElement(GroupSaleSteps, {
      order,
      data: { mine, cropNames: {}, districtNames: {} },
      group: groupView({ ...order.pool, status: "closed" }, null, order),
      crop: "Onion",
      buyer: "A buyer",
      prices: {
        pricePerQ: order.price_per_q,
        amount: order.amount_inr,
        ask: null,
        mandi: null,
        reading: false,
      },
    }),
  );
  assert.ok(!page.includes(enSaid("aiaic.journey.title")), "no second 'step by step' list");
  assert.ok(page.includes("<details"), "every recorded step kept, behind one press");
  assert.equal(page.split('role="progressbar"').length - 1, 1, "one bar");
  const c = page.indexOf('data-step="collection"');
  const p = page.indexOf('data-testid="aiaic-pooled"');
  assert.ok(
    c > 0 && p > c && p < page.indexOf('data-step="paid"'),
    "the pooled line sits in the collection step",
  );
  const finalized = groupSaid(
    wordsIn("en"),
    groupView({ ...order.pool, status: "closed" }, null, order).steps[2]?.say ?? null,
  );
  assert.ok(finalized.includes("joined") && !finalized.includes("gathered"), `"${finalized}"`);
  assert.ok(
    (DICTS.en["aiaic.gs.joined_title"] ?? "").includes("Joined"),
    "the bar names the agreed quantity joined",
  );
});

// ------------- R2-3 lane A part A-c (13 Nov 2026): her buyer's payment (A6), "the buyer said it arrived", and "AIAIC holds
// your money" (A5), each on AIAIC's recorded answers; what no recording holds is DERIVED in memory, and said so

/** Her news strip rendered on the server as the app holds it: her session and her notices in the page's cache. */
const stripOf = (notices: Notice[], lang: (typeof LANGS)[number]) => {
  const qc = new QueryClient();
  qc.setQueryData(["aiaic-me"], {
    signedIn: true,
    username: "farmer",
    displayName: null,
    signedOutNote: false,
    erasedNote: false,
  });
  qc.setQueryData(["aiaic-notices", lang], notices);
  return renderToString(
    createElement(RouterContextProvider, {
      router: appRouter as never,
      children: createElement(QueryClientProvider, {
        client: qc,
        children: createElement(I18nProvider, {
          initialLang: lang,
          children: createElement(AccountNotices),
        }),
      }),
    }),
  ).replaceAll("<!-- -->", "");
};
/** One notice's own element in a rendered strip: from its test id to the next notice (each is a `role="status"`). */
const noticeHtml = (html: string, testid: string): string | null => {
  const at = html.indexOf(`data-testid="${testid}"`);
  if (at < 0) return null;
  const next = html.indexOf('role="status"', at);
  return html.slice(at, next < 0 ? undefined : next);
};
const ONION = { en: "Onion", mr: "कांदा", hi: "प्याज" } as const;
const latinIn = (s: string) => (s.match(/[A-Za-z]+/g) ?? []).filter((w) => !LATIN_ALLOWED.has(w));

test("A79 what AIAIC's team did on her contact path (AIAIC's recorded notices, `trade_contact_action`, AIAIC 44ca2501's E-CONTACT-NOTICE; lane A3, 3 Dec 2026): each action read with its facts and said in her words in en, mr and hi (an arrangement with its pickup day), never its code nor who at AIAIC did it, no English but AIAIC's name on a Marathi or Hindi line; an action her app holds no words for said as news of the sale's calls; a report looked into with its outcome; drawn with its own icon", () => {
  type Row = { kind: string; body: Record<string, unknown> };
  const rec = recorded("sale_her_contact_notices") as unknown as {
    _recorded: { route: string };
    answer: { notifications: Row[] };
  };
  assert.equal(rec._recorded.route, "GET /notifications", "AIAIC's recorded notices");
  const rows = rec.answer.notifications.filter((r) => r.kind === "trade_contact_action");
  assert.deepEqual(
    rows.map((r) => String(r.body["action"])).sort(),
    [
      "arranged",
      "buyer_no_answer",
      "buyer_reached",
      "could_not_reach",
      "farmer_no_answer",
      "farmer_reached",
      "farmer_wrong_number",
    ],
    "AIAIC's recording holds seven actions on her contact path",
  );
  assert.ok(
    (TRADE_NOTICE_KINDS as readonly string[]).includes("trade_contact_action"),
    "a kind her app says",
  );
  const lineOf = (lang: (typeof LANGS)[number], body: Record<string, unknown>) => {
    const facts = tradeFactsOf("trade_contact_action", body);
    assert.ok(facts, "the notice keeps its facts");
    return tradeNoticeLine(wordsIn(lang), "trade_contact_action", facts, { onion: ONION[lang] });
  };
  for (const r of rows) {
    const facts = tradeFactsOf("trade_contact_action", r.body);
    assert.ok(facts, "the notice keeps its facts");
    assert.equal(facts.orderId, r.body["order_id"], "news of her order");
    assert.equal(facts.contactAction, r.body["action"], "the action, as AIAIC names it");
    assert.equal(facts.pickupOn, r.body["pickup_on"] ?? null, "the pickup day of an arrangement");
    assert.ok(!("farmer_id" in facts), "the farmer's record id stays on AIAIC's side");
    for (const lang of LANGS) {
      const t = wordsIn(lang);
      const line = lineOf(lang, r.body);
      const action = String(r.body["action"]);
      const want =
        action === "arranged" && r.body["pickup_on"]
          ? t("aiaic.notice.contact.arranged_day", { day: dayOf(String(r.body["pickup_on"])) })
          : t(`aiaic.notice.contact.${action}`);
      assert.ok(
        line.startsWith(`${ONION[lang]}: `),
        `${lang} ${action}: the crop by its name: "${line}"`,
      );
      assert.ok(line.includes(want), `${lang} ${action}: her words: "${line}"`);
      assert.ok(
        (!action.includes("_") || !line.includes(action)) &&
          !HOLE.test(line) &&
          !line.includes("aiaic."),
        `${lang} ${action}: never a code or a key: "${line}"`,
      );
      if (lang !== "en")
        assert.ok(
          !/[A-Za-z]{2,}/.test(line.replace(/AIAIC/g, "")),
          `${lang} ${action}: no English word but AIAIC's name: "${line}"`,
        );
    }
  }
  // WHOSE CALL EACH LINE IS ABOUT (the check's A3C-01, 3 Dec 2026: AIAIC's `could_not_reach` is its team giving up on
  // reaching HER, `contacts._FARMER_CALLS` and the design's 725 and 1751, "AIAIC could not reach you ... Check the
  // number"; her line said the buyer, and this test held each line only to its own key's words): each call to her names
  // her and never the buyer, each call to the buyer names the buyer, the team giving up on her says to check the number
  // she gave, and a try that did not reach her never says nobody answered (AIAIC records `farmer_no_answer` also when
  // someone else answered and she was not there, the design's 721)
  const HER = { en: /\byou\b/, mr: /तुम/, hi: /आप/ };
  const BUYER = { en: /buyer/i, mr: /खरेदीदार/, hi: /खरीदार/ };
  const NUMBER = { en: /\bnumber\b/, mr: /नंबर/, hi: /नंबर/ };
  const NOBODY = { en: /nobody answered|no one answered/i, mr: /कोणी उत्तर/, hi: /किसी ने जवाब/ };
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    for (const a of [
      "farmer_reached",
      "farmer_no_answer",
      "farmer_wrong_number",
      "could_not_reach",
    ]) {
      const said = t(`aiaic.notice.contact.${a}`);
      assert.ok(
        HER[lang].test(said) && !BUYER[lang].test(said),
        `${lang} ${a}: about her, never the buyer: "${said}"`,
      );
    }
    for (const a of ["buyer_reached", "buyer_no_answer"]) {
      const said = t(`aiaic.notice.contact.${a}`);
      assert.ok(BUYER[lang].test(said), `${lang} ${a}: about the buyer: "${said}"`);
    }
    const gaveUp = t("aiaic.notice.contact.could_not_reach");
    assert.ok(
      NUMBER[lang].test(gaveUp),
      `${lang}: AIAIC giving up on her says to check her number: "${gaveUp}"`,
    );
    const tried = t("aiaic.notice.contact.farmer_no_answer");
    assert.ok(
      !NOBODY[lang].test(tried),
      `${lang}: a try that did not reach her never says nobody answered: "${tried}"`,
    );
  }
  // DERIVED in memory (AIAIC may add an action; no recording holds a report looked into): said, never as a code
  const base = rows[0]?.body ?? {};
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const other = lineOf(lang, { ...base, action: "a_new_action" });
    assert.ok(
      other.includes(t("aiaic.notice.contact.other")) && !other.includes("a_new_action"),
      `${lang}: an action her app holds no words for: "${other}"`,
    );
    const looked = lineOf(lang, { ...base, action: "report_looked_into", outcome: "kept_only" });
    assert.ok(
      looked.includes(t("aiaic.notice.contact.report_looked_into")) &&
        looked.includes(t("aiaic.notice.contact.outcome.kept_only")),
      `${lang}: a report looked into, with its outcome: "${looked}"`,
    );
  }
  const chip = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "AccountChip.tsx"),
    "utf-8",
  );
  assert.ok(/trade_contact_action:\s*PhoneCall/.test(chip), "drawn with its own icon");
});

test("A84 her money card names a send's bank reference in her words (`aiaic.money.utr`; lane A3's builder 3, found by lane AD's English scan: a fixed English UTR on her Marathi and Hindi cards since lane A2b), the reference itself marked as a code (lang en, never translated); on AIAIC's recording of the team's hand transfer (sale_her_mine_reached_can_say); in en, mr and hi, no English word on a Marathi or Hindi line but the marked reference", () => {
  type Scene = { _recorded: { route: string; scene: { order_id: string } } };
  const name = "sale_her_mine_reached_can_say";
  const rec = recorded(name) as unknown as Scene;
  assert.equal(rec._recorded.route, "GET /farmer/trade", `${name}: AIAIC's recorded records`);
  const id = rec._recorded.scene.order_id;
  const order = mineOf(name).orders.find((o) => o.order_id === id) as AiaicOrder;
  const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic as FromAiaic;
  const utr = (fa as unknown as { sending?: { utr?: string | null } | null }).sending?.utr ?? "";
  assert.ok(/^[A-Za-z0-9]+$/.test(utr), "the recording: a send with its bank reference");
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const html = inApp(
      createElement(FromAiaicCard, { money: fa, dest: null, collectThenPay: true, notice: null }),
      lang,
    );
    const m = /data-testid="aiaic-money-status"[^>]*>([\s\S]*?)<\/p>/.exec(html);
    assert.ok(m, `${lang}: the send's line`);
    const inner = m?.[1] ?? "";
    const line = unescHtml(inner.replace(/<[^>]+>/g, " "));
    assert.ok(line.includes(t("aiaic.money.utr")), `${lang}: the reference named in her words`);
    assert.ok(
      inner.includes(`<span lang="en" translate="no">${utr}</span>`),
      `${lang}: the reference marked as a code, never translated`,
    );
    if (lang !== "en")
      assert.ok(
        !/[A-Za-z]{2,}/.test(line.replace(utr, "").replace(/AIAIC/g, "")),
        `${lang}: no English word but the marked reference: ${line}`,
      );
  }
});

test("A83 her money line reads the team's record of a smaller send to her (lane D1's WI-A11, AIAIC 44ca2501; lane A3, builder 2, 3 Dec 2026): on AIAIC's recordings (sale_her_mine_smaller_send, _corrected) her server keeps the send's amount, day and the payment company's references, never who recorded it; her money card says it as the team's record with its references marked as codes, her Payments page's sale card says it and counts that amount as sent to her, never her whole amount; once the team marked it in error, none of it; in en, mr and hi", () => {
  type Scene = { _recorded: { route: string; scene: { order_id: string } } };
  const sceneOf = (name: string) => {
    const rec = recorded(name) as unknown as Scene;
    assert.equal(rec._recorded.route, "GET /farmer/trade", `${name}: AIAIC's recorded records`);
    const id = rec._recorded.scene.order_id;
    const raw = answer<{ orders: { order_id: string; from_aiaic: Record<string, unknown> }[] }>(
      name,
    ).orders.find((o) => o.order_id === id);
    const mine = mineOf(name);
    const order = mine.orders.find((o) => o.order_id === id) as AiaicOrder;
    assert.ok(raw && order, `${name}: her sale`);
    return { raw: raw.from_aiaic, order, mine };
  };
  const sent = sceneOf("sale_her_mine_smaller_send");
  const fixed = sceneOf("sale_her_mine_smaller_send_corrected");
  const rawSend = sent.raw["smaller_send"] as {
    amount_inr: number;
    made_on: string;
    references: string[];
    by: string;
  };
  const fa = (o: AiaicOrder) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic as FromAiaic;
  assert.deepEqual(
    fa(sent.order).smaller_send,
    { amount_inr: rawSend.amount_inr, made_on: rawSend.made_on, references: rawSend.references },
    "its amount, day and references, kept",
  );
  assert.ok(!JSON.stringify(fa(sent.order)).includes(rawSend.by), "never who recorded it");
  assert.equal(fa(sent.order).steps?.sent, true, "her money left AIAIC by it, as AIAIC says");
  assert.equal(fa(fixed.order).smaller_send, null, "marked in error: none");
  assert.equal(fa(fixed.order).steps?.sent, false, "and nothing sent");
  // what her Payments page counts as sent to her: that send's amount, never her whole amount
  const sentTotal = (o: AiaicOrder) => moneyTotals([o]).sentToHer;
  assert.equal(
    sentTotal(sent.order),
    rawSend.amount_inr,
    "sent to her: the recorded send's amount",
  );
  assert.notEqual(
    rawSend.amount_inr,
    fa(sent.order).to_her_inr,
    "(the recording's send is smaller than her amount)",
  );
  assert.equal(sentTotal(fixed.order), 0, "marked in error: nothing sent");
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const line = t("aiaic.money.smaller_send", {
      rs: rupees(rawSend.amount_inr),
      day: rawSend.made_on,
    });
    assert.equal(smallerSendLine(t, sent.order), line, `${lang}: the team's record in her words`);
    assert.equal(smallerSendLine(t, fixed.order), null, `${lang}: none once marked in error`);
    const card = (o: AiaicOrder, mine: AiaicMine) =>
      unescHtml(
        inApp(
          createElement(FromAiaicCard, {
            money: fa(o),
            dest: mine.x_destination,
            collectThenPay: mine.collect_then_pay === true,
            notice: mine.x_notice,
          }),
          lang,
        ),
      );
    const shown = card(sent.order, sent.mine);
    // her money card writes every amount to the paisa, as its own lines do
    const paise = `₹${rawSend.amount_inr.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const onCard = t("aiaic.money.smaller_send", { rs: paise, day: rawSend.made_on });
    const at = shown.indexOf('data-testid="aiaic-money-smaller-send"');
    assert.ok(
      at > 0 && shown.includes(onCard),
      `${lang}: on her money card: ${shown.slice(Math.max(at, 0), Math.max(at, 0) + 400)}`,
    );
    for (const ref of rawSend.references)
      assert.ok(
        shown.includes(`>${ref}</code>`),
        `${lang}: the reference ${ref}, marked as a code`,
      );
    assert.ok(
      !card(fixed.order, fixed.mine).includes('data-testid="aiaic-money-smaller-send"'),
      `${lang}: none once marked in error`,
    );
    const each = unescHtml(
      inApp(
        createElement(EachSale, {
          data: { mine: { ...sent.mine, orders: [sent.order] }, cropNames: {}, districtNames: {} },
        }),
        lang,
      ),
    );
    assert.ok(each.includes(line), `${lang}: on her Payments page's sale card`);
    if (lang !== "en") assert.deepEqual(latinIn(line), [], `${lang}: no English word: ${line}`);
  }
});

test("A82 a step of her sale that AIAIC's team marked as recorded in error (the Crowe round's T2B-09, AIAIC 44ca2501; lane A3, builder 2, 3 Dec 2026): on AIAIC's recordings (sale_her_mine_step_corrected, sale_her_step_corrected_notices) her server keeps the step's status and why and when it was corrected, never who nor the request's trace; her sale's journey says the step as recorded in error, corrected by AIAIC's team, with why, never as done and never a key; a status her app holds no words for is said as AIAIC recorded it (DERIVED); her notice of it says the stage and why in her words, with its own icon, never a code; in en, mr and hi", () => {
  type Scene = { _recorded: { route: string; scene: { order_id: string; event_id: string } } };
  const rec = recorded("sale_her_mine_step_corrected") as unknown as Scene;
  assert.equal(rec._recorded.route, "GET /farmer/trade", "AIAIC's recorded records");
  const { order_id: id, event_id: ev } = rec._recorded.scene;
  const raw = answer<{ orders: { order_id: string; fulfilment: Record<string, unknown>[] }[] }>(
    "sale_her_mine_step_corrected",
  ).orders.find((o) => o.order_id === id);
  const rawStep = raw?.fulfilment.find((s) => s["event_id"] === ev);
  assert.equal(rawStep?.["status"], "corrected", "AIAIC's recorded step, corrected");
  const fix = rawStep?.["correction"] as { reason: string; at: string; by: string };
  const order = mineOf("sale_her_mine_step_corrected").orders.find(
    (o) => o.order_id === id,
  ) as AiaicOrder;
  const step = order.fulfilment.find((s) => s.event_id === ev);
  assert.equal(step?.status, "corrected", "her server keeps the status");
  assert.deepEqual(step?.correction, { reason: fix.reason, at: fix.at }, "why and when, kept");
  assert.ok(
    !JSON.stringify(step).includes("trace") && !JSON.stringify(step).includes(fix.by),
    "never who corrected it nor the request's trace",
  );
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const html = unescHtml(inApp(createElement(SaleJourney, { order }), lang));
    const want = `${t("aiaic.journey.stage.pickup")} · ${t("aiaic.journey.status.corrected")} (${t(`aiaic.step.correction.${fix.reason}`)})`;
    assert.ok(html.includes(want), `${lang}: said as recorded in error, with why: ${want}`);
    assert.ok(
      !html.includes("aiaic.journey") && !html.includes("aiaic.step"),
      `${lang}: never a key`,
    );
    if (lang !== "en") assert.deepEqual(latinIn(want), [], `${lang}: no English word: ${want}`);
  }
  // DERIVED in memory: a status her app holds no words for, said as AIAIC recorded it
  const odd = {
    ...order,
    fulfilment: order.fulfilment.map((s) => ({ ...s, status: "a_new_status", correction: null })),
  } as AiaicOrder;
  const oddHtml = unescHtml(inApp(createElement(SaleJourney, { order: odd })));
  assert.ok(
    oddHtml.includes(`· ${wordsIn("en")("aiaic.journey.status.other")}`) &&
      !oddHtml.includes("aiaic.journey"),
    "a status with no words: as AIAIC recorded it, never its key",
  );
  // her notice of it
  const rows = answer<{
    notifications: { notification_id: number; kind: string; body: Record<string, unknown> }[];
  }>("sale_her_step_corrected_notices").notifications;
  const row = rows.find((r) => r.kind === "trade_step_corrected");
  assert.ok(row, "AIAIC's recorded notice of the correction");
  assert.ok(
    (TRADE_NOTICE_KINDS as readonly string[]).includes("trade_step_corrected"),
    "a kind her app says",
  );
  const facts = tradeFactsOf("trade_step_corrected", row.body);
  assert.ok(facts, "the notice keeps its facts");
  assert.deepEqual(
    [facts.orderId, facts.stage, facts.correctionReason, facts.simulated],
    [id, "pickup", fix.reason, true],
    "her sale, the stage, why, practice",
  );
  assert.ok(!("farmer_id" in facts) && !("event_id" in facts), "no record id leaves her server");
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const line = tradeNoticeLine(t, "trade_step_corrected", facts, { onion: ONION[lang] });
    assert.equal(
      line,
      `${ONION[lang]}: ${t("aiaic.notice.step_corrected", { stage: t("aiaic.journey.stage.pickup") })} (${t(`aiaic.step.correction.${fix.reason}`)}) ${t("aiaic.notice.practice")}`,
      `${lang}: the stage, recorded in error and corrected, why`,
    );
    assert.ok(
      !HOLE.test(line) && !line.includes("aiaic.") && !line.includes(fix.reason),
      `${lang}: never a code or a key`,
    );
    if (lang !== "en") assert.deepEqual(latinIn(line), [], `${lang}: no English word: ${line}`);
    const notice = {
      id: 1,
      kind: "trade_step_corrected",
      queryId: null,
      at: "2026-12-03T06:00:00+00:00",
      trade: facts,
    } as Notice;
    const el = noticeHtml(stripOf([notice], lang), "notice-trade_step_corrected");
    assert.ok(
      el && el.includes('data-testid="notice-trade-open"'),
      `${lang}: on her news strip, with Open`,
    );
  }
  const chip = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "AccountChip.tsx"),
    "utf-8",
  );
  assert.ok(/trade_step_corrected:\s*RotateCcw/.test(chip), "drawn with its own icon");
});

test("A81 her sale called off after its buyer paid says what goes back to the buyer only as AIAIC says it (lane D1's refund line; the Crowe round's AUD-ANN-F10; lane A3, builder 2, 3 Dec 2026): on AIAIC's recordings at 44ca2501 (sale_her_mine_refund_owed, _part, _recorded) her server keeps the amount owed back and the refund line's code with its day, never AIAIC's English nor the payment company's references; her sale's payment card says the amount owed back, the team's record of part of the refund with the rest owed, or of all of it; a sale not called off after its buyer paid says none; in en, mr and hi", () => {
  type Scene = { _recorded: { route: string; scene: { order_id: string } } };
  const sceneOf = (name: string) => {
    const rec = recorded(name) as unknown as Scene;
    assert.equal(rec._recorded.route, "GET /farmer/trade", `${name}: AIAIC's recorded records`);
    const id = rec._recorded.scene.order_id;
    const raw = answer<{ orders: { order_id: string; payment: Record<string, unknown> }[] }>(
      name,
    ).orders.find((o) => o.order_id === id);
    const order = mineOf(name).orders.find((o) => o.order_id === id) as AiaicOrder;
    assert.ok(raw && order, `${name}: her called-off sale`);
    assert.equal(order.order_state, "cancelled", `${name}: called off`);
    return { raw: raw.payment, order };
  };
  const owed = sceneOf("sale_her_mine_refund_owed");
  const part = sceneOf("sale_her_mine_refund_part");
  const all = sceneOf("sale_her_mine_refund_recorded");
  const dayOfRecord = (p: Record<string, unknown>) =>
    (p["refund_recorded"] as { made_on: string }).made_on;
  for (const [s, code] of [
    [owed, "refund_owed"],
    [part, "refund_part_recorded"],
    [all, "refund_recorded"],
  ] as const) {
    assert.equal(s.order.payment.refund_note_code?.code, code, `${code}: AIAIC's code, kept`);
    assert.equal(
      s.order.payment.refund_owed_inr,
      s.raw["refund_owed_inr"],
      `${code}: the amount owed back`,
    );
    const sent = JSON.stringify(s.order.payment);
    assert.ok(
      !sent.includes("cf_refund") &&
        !("refund_note" in s.order.payment) &&
        !("refund_recorded" in s.order.payment),
      `${code}: AIAIC's English and the payment company's references stay on her server: ${sent}`,
    );
  }
  assert.equal(owed.order.payment.refund_note_code?.values.day, null, "nothing recorded: no day");
  assert.equal(
    part.order.payment.refund_note_code?.values.day,
    dayOfRecord(part.raw),
    "the record's day",
  );
  assert.deepEqual(refundSaid(owed.order.payment), {
    owedInr: Number(owed.raw["refund_owed_inr"]),
    recorded: null,
    day: null,
  });
  assert.deepEqual(refundSaid(all.order.payment), {
    owedInr: 0,
    recorded: "all",
    day: dayOfRecord(all.raw),
  });
  // her other sales in the same records: none called off after its buyer paid, so no refund line
  for (const o of mineOf("sale_her_mine_refund_owed").orders.filter(
    (x) => x.order_state !== "cancelled",
  ))
    assert.equal(refundSaid(o.payment), null, `${o.order_id}: no refund line`);
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const lines = (o: AiaicOrder) =>
      [
        ...inApp(createElement(PaymentCard, { order: o }), lang).matchAll(
          /data-testid="aiaic-pay-refund">([^<]*)</g,
        ),
      ].map((m) => m[1]);
    const owedLine = (n: unknown) =>
      escHtml(t("aiaic.pay.refund_owed", { amount: rupees(Number(n)) }));
    assert.deepEqual(
      lines(owed.order),
      [owedLine(owed.raw["refund_owed_inr"])],
      `${lang}: the amount owed back`,
    );
    assert.deepEqual(
      lines(part.order),
      [
        owedLine(part.raw["refund_owed_inr"]),
        escHtml(t("aiaic.pay.refund_part_recorded", { day: dayOfRecord(part.raw) })),
      ],
      `${lang}: the rest owed back, and the team's record of part of the refund`,
    );
    assert.deepEqual(
      lines(all.order),
      [escHtml(t("aiaic.pay.refund_recorded", { day: dayOfRecord(all.raw) }))],
      `${lang}: the team's record of all of it, nothing more owed`,
    );
    assert.deepEqual(
      refundLines(t, all.order.payment),
      [t("aiaic.pay.refund_recorded", { day: dayOfRecord(all.raw) })],
      `${lang}: one rule`,
    );
    if (lang !== "en")
      for (const l of [...lines(owed.order), ...lines(part.order), ...lines(all.order)])
        assert.deepEqual(latinIn(unescHtml(l ?? "")), [], `${lang}: no English word: ${l}`);
  }
});

test("A80 two sales of one crop to one buyer are told apart on her money page and in her notices (the Crowe round's AUD-ANN-F6; lane A3, builder 2, 3 Dec 2026): on AIAIC's recorded sales (buyer_farmer_mine_more_time: two of onion, 3 quintals, to one buyer, at one price) each card on her Payments page says its own day and the short reference her home says, marked as a code, and no two cards read alike; her notices of two sales (AIAIC's recorded step notice and a copy DERIVED in memory for her other sale, said so) each name the sale by the same reference; in en, mr and hi, no English but the code", () => {
  const mine = mineOf("buyer_farmer_mine_more_time");
  const key = (o: AiaicOrder) => `${o.crop}|${o.buyer_name}|${o.quantity_q}|${o.amount_inr}`;
  const twins = mine.orders.filter((o) => mine.orders.filter((x) => key(x) === key(o)).length > 1);
  assert.equal(twins.length, 2, "AIAIC's recording holds two sales that read alike");
  const refOf = (id: string) =>
    id
      .replace(/[^A-Za-z0-9]/g, "")
      .slice(-6)
      .toUpperCase();
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const html = inApp(
      createElement(EachSale, { data: { mine, cropNames: {}, districtNames: {} } }),
      lang,
    );
    const cards = html.split("<article").slice(1);
    assert.equal(cards.length, mine.orders.length, `${lang}: a card for each sale`);
    const texts = cards.map((c) =>
      c
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );
    assert.equal(new Set(texts).size, texts.length, `${lang}: no two cards read alike`);
    for (const o of twins) {
      const ref = refOf(o.order_id);
      const card = cards.find((c) => c.includes(`>${ref}</code>`));
      assert.ok(card, `${lang} ${o.order_id}: its reference, marked as a code`);
      const line = card.match(/data-testid="aiaic-payments-ref">([\s\S]*?)<\/p>/)?.[1] ?? "";
      const said = line.replace(/<[^>]*>/g, "");
      assert.equal(
        said,
        `${t("aiaic.today.sale.ref", { day: dayOf(o.created_at) })} ${ref}`,
        `${lang} ${o.order_id}: its own day and reference, as her home says them`,
      );
      if (lang !== "en")
        assert.deepEqual(
          latinIn(said.replace(ref, "")),
          [],
          `${lang}: no English word but the code`,
        );
    }
  }
  // her notices: AIAIC's recorded step notice of one sale, and a copy DERIVED for her other sale (no recording holds two)
  const rows = answer<{
    notifications: { notification_id: number; kind: string; body: Record<string, unknown> }[];
  }>("notices_money_processed").notifications;
  const step = rows.find((r) => r.kind === "trade_order_step");
  assert.ok(step, "AIAIC's recorded notice of a step on her sale");
  const other = {
    ...step.body,
    order_id: "ord_f7dfbeba1de34820d2f2",
    event_id: "ful_derived_0000000001",
  };
  const notices = [step.body, other].map((body, i) => ({
    id: i + 1,
    kind: "trade_order_step" as const,
    queryId: null,
    at: "2026-11-18T16:40:00+00:00",
    trade: tradeFactsOf("trade_order_step", body),
  })) as Notice[];
  for (const lang of LANGS) {
    const strip = stripOf(notices, lang);
    const els = strip.split('data-testid="notice-trade_order_step"').slice(1);
    assert.equal(els.length, 2, `${lang}: two notices`);
    const said = els.map((e) =>
      e
        .slice(0, e.indexOf("</button>"))
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );
    assert.notEqual(said[0], said[1], `${lang}: the two notices never read alike`);
    for (const [i, body] of [step.body, other].entries()) {
      const ref = refOf(String(body["order_id"]));
      const el = els[i] ?? "";
      assert.ok(
        el.includes('data-testid="notice-sale-ref"') && el.includes(`>${ref}</code>`),
        `${lang} ${String(body["order_id"])}: the sale's reference, as a code`,
      );
      assert.ok(
        said[i]?.includes(`${wordsIn(lang)("aiaic.notice.sale_ref")} ${ref}`),
        `${lang}: said: "${said[i]}"`,
      );
      if (lang !== "en")
        assert.deepEqual(
          latinIn((said[i] ?? "").replace(ref, "")),
          [],
          `${lang}: no English word but the code`,
        );
    }
  }
  // her money's notices of two sales: AIAIC's recorded send (its facts as her server reads them) and a copy DERIVED for
  // her other sale
  const paid = rows.find((r) => r.kind === "trade_farmer_paid" && r.body["status"] === "processed");
  assert.ok(paid, "AIAIC's recorded notice of her money sent");
  const moneyOf = (orderId: string, id: number) =>
    ({
      id,
      kind: "trade_farmer_paid",
      queryId: null,
      at: "2026-11-18T16:40:00+00:00",
      money: {
        orderId,
        crop: String(paid.body["crop"]),
        status: String(paid.body["status"]),
        amountInr: Number(paid.body["amount_inr"]),
        utr: null,
        testMode: paid.body["test_mode"] === true,
      },
    }) as Notice;
  const ids = [String(paid.body["order_id"]), "ord_f7dfbeba1de34820d2f2"];
  for (const lang of LANGS) {
    const strip = stripOf([moneyOf(ids[0] ?? "", 11), moneyOf(ids[1] ?? "", 12)], lang);
    const els = strip.split('data-testid="notice-trade_farmer_paid"').slice(1);
    assert.equal(els.length, 2, `${lang}: two notices of her money`);
    ids.forEach((id, i) => {
      assert.ok(
        (els[i] ?? "").includes(`>${refOf(id)}</code>`),
        `${lang} ${id}: her money's notice names its sale by its reference`,
      );
    });
  }
});

test("A72 A6 her buyer has paid in full (AIAIC's recorded notice, `trade_buyer_paid`): read and drawn with its words and its icon, HER OWN amount (G-20) and TEST; read with newer news of its sale; a kind her app does not hold is still dropped", async () => {
  type Row = {
    notification_id: number;
    kind: string;
    read_at: string | null;
    body: Record<string, unknown>;
  };
  const recordedNotices = answer<{ unread: number; notifications: Row[] }>(
    "buyer_farmer_notices_more_time",
  );
  const paidRow = recordedNotices.notifications.find((r) => r.kind === "trade_buyer_paid");
  assert.ok(
    paidRow && typeof paidRow.body["to_her_inr"] === "number",
    "AIAIC's recording holds her buyer's payment, with her amount",
  );
  const her = Number(paidRow.body["to_her_inr"]);
  // her sale of that payment, in AIAIC's recorded answer of the same world: the notice's amount is hers, not the buyer's
  const sale = answer<{
    orders: { order_id: string; from_aiaic?: { to_her_inr?: number; price_inr?: number } }[];
  }>("buyer_farmer_mine_more_time").orders.find((o) => o.order_id === paidRow.body["order_id"]);
  assert.ok(sale?.from_aiaic, "her sale of that payment is in AIAIC's recorded answer");
  assert.equal(her, sale.from_aiaic.to_her_inr, "the notice's amount is her own (to_her_inr)");
  assert.notEqual(
    sale.from_aiaic.price_inr,
    her,
    "the buyer's total and hers differ here, so the checks below are not vacuous",
  );
  assert.ok(
    (TRADE_NOTICE_KINDS as readonly string[]).includes("trade_buyer_paid"),
    "a kind her app says",
  );
  const facts = tradeFactsOf("trade_buyer_paid", paidRow.body);
  assert.ok(facts, "the notice keeps its facts");
  assert.equal(facts.orderId, paidRow.body["order_id"], "news of her order");
  assert.equal(facts.offerId, null, "no offer");
  assert.equal(facts.toHerInr, her, "her own amount");
  assert.equal(facts.testMode, true, "TEST, as AIAIC recorded it");
  assert.ok(!("farmer_id" in facts), "the farmer's record id stays on AIAIC's side");
  // G-20, DERIVED in memory: a buyer's total sent beside her amount is never said as hers
  const withTotal = tradeFactsOf("trade_buyer_paid", {
    ...paidRow.body,
    amount_inr: Number(sale.from_aiaic.price_inr),
  });
  assert.ok(withTotal, "the derived notice keeps its facts");
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const line = tradeNoticeLine(t, "trade_buyer_paid", facts, { onion: ONION[lang] });
    assert.ok(line.startsWith(`${ONION[lang]}: `), `${lang}: the crop by its name in "${line}"`);
    assert.ok(line.includes(rupees(her)), `${lang}: her own amount in "${line}"`);
    const total = tradeNoticeLine(t, "trade_buyer_paid", withTotal, {});
    assert.ok(
      total.includes(rupees(her)) && !total.includes(rupees(Number(sale.from_aiaic.price_inr))),
      `${lang}: never the buyer's total: "${total}"`,
    );
    assert.ok(line.endsWith(t("aiaic.money.test")), `${lang}: TEST, no real money moved`);
    assert.ok(!HOLE.test(line) && !line.includes("aiaic."), `${lang}: said whole: "${line}"`);
    const none = tradeNoticeLine(t, "trade_buyer_paid", { ...facts, toHerInr: null }, {});
    assert.ok(
      !HOLE.test(none) && !none.includes("—") && !none.includes("aiaic."),
      `${lang}: no amount sent: the same sentence without it: "${none}"`,
    );
    if (lang !== "en") assert.deepEqual(latinIn(line + none), [], `${lang}: no English word`);
  }
  const s = await standIn();
  try {
    settings(s.url, null, null);
    asHer(s);
    s.notices = recordedNotices;
    const all = await account.myNotices("en");
    const paid = all.filter((n) => n.kind === "trade_buyer_paid");
    assert.equal(paid.length, 1, "her buyer's payment, through this server: its own news");
    assert.equal(paid[0]?.trade?.toHerInr, her, "her own amount");
    assert.ok(!JSON.stringify(all).includes("frm_"), "no farmer's record id leaves this server");
    // drawn on her news strip, as the app holds it: its words, its icon, Open
    for (const lang of LANGS) {
      const el = noticeHtml(stripOf(all, lang), "notice-trade_buyer_paid");
      assert.ok(el, `${lang}: drawn on her news strip`);
      assert.ok(el.includes("lucide-wallet"), `${lang}: with its own icon`);
      const words = tradeNoticeLine(wordsIn(lang), "trade_buyer_paid", paid[0].trade ?? facts, {});
      assert.ok(el.includes(escHtml(words)), `${lang}: its words "${words}"`);
      assert.ok(el.includes('data-testid="notice-trade-open"'), `${lang}: Open, to her sale`);
    }
    // a kind her app does not hold is still dropped (DERIVED in memory: the same row under another kind)
    const unknown = JSON.parse(JSON.stringify(recordedNotices)) as typeof recordedNotices;
    // (another order's, so that it could not be read with the payment's own news and hidden there)
    unknown.notifications.push({
      ...paidRow,
      notification_id: 999_001,
      kind: "trade_kind_not_held",
      body: { ...paidRow.body, order_id: "ord_derivedkindnotheld001" },
    });
    s.notices = unknown;
    const after = await account.myNotices("en");
    assert.equal(after.length, all.length, "a kind her app does not hold is not shown");
    assert.ok(
      after.every((n) => String(n.kind) !== "trade_kind_not_held"),
      "nor kept",
    );
    // READ WITH NEWER NEWS OF ITS SALE (AIAIC's recorded notices of a sale whose money then reached her bank)
    s.notices = null;
    const money = await account.myNotices("en");
    const rows = answer<{ notifications: Row[] }>("notices_money_processed").notifications;
    const paidThere = rows.find((r) => r.kind === "trade_buyer_paid");
    assert.ok(paidThere, "the recording holds her buyer's payment, before its send");
    assert.ok(
      money.every((n) => n.kind !== "trade_buyer_paid"),
      "not said once her money left AIAIC",
    );
    const newer = money.find((n) => n.money?.orderId === paidThere.body["order_id"]);
    assert.ok(
      newer?.alsoIds?.includes(paidThere.notification_id),
      "read with the news of its money",
    );
    // G-28, DERIVED in memory: the sale called off after the buyer paid (its call-off notice, newer, of the same sale)
    const off = JSON.parse(JSON.stringify(recordedNotices)) as typeof recordedNotices;
    off.notifications.unshift({
      notification_id: 999_002,
      kind: "trade_order_cancelled",
      read_at: null,
      body: { order_id: paidRow.body["order_id"], crop: "onion", reason_code: "buyer_called_off" },
    });
    s.notices = off;
    const called = await account.myNotices("en");
    assert.ok(
      called.every((n) => n.kind !== "trade_buyer_paid"),
      "G-28: not said beside its call-off",
    );
    assert.ok(
      called
        .find((n) => n.kind === "trade_order_cancelled")
        ?.alsoIds?.includes(paidRow.notification_id),
      "read with the call-off",
    );
  } finally {
    s.notices = null;
    await s.close();
  }
});

test("A73 \"the buyer said it arrived\": the buyer's own word on her sale's journey and in her step notice, only on AIAIC's `buyer_confirmed` for a delivery done (DERIVED in memory from AIAIC's recorded step notice and sale: no recording holds a buyer's word on a real order)", () => {
  type Row = { kind: string; body: Record<string, unknown> };
  const step = answer<{ notifications: Row[] }>("notices_money_processed").notifications.find(
    (r) => r.kind === "trade_order_step",
  );
  assert.ok(step, "AIAIC's recorded step notice");
  assert.equal(
    step.body["evidence_kind"],
    "simulated",
    "a practice order's step, as AIAIC recorded it",
  );
  // DERIVED: the buyer's word on a real order recorded the delivery, as AIAIC's `buyers.add_word` writes it
  const word = {
    ...step.body,
    stage: "delivered",
    status: "done",
    simulated: false,
    evidence_kind: "buyer_confirmed",
  };
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const f = tradeFactsOf("trade_order_step", word);
    assert.ok(f, "the notice keeps its facts");
    assert.equal(f.evidenceKind, "buyer_confirmed");
    const line = tradeNoticeLine(t, "trade_order_step", f, { onion: ONION[lang] });
    assert.equal(
      line,
      `${ONION[lang]}: ${t("aiaic.notice.buyer_said_arrived")}`,
      `${lang}: the buyer's own word`,
    );
    if (lang !== "en") assert.deepEqual(latinIn(line), [], `${lang}: no English word`);
    // known any other way, the delivery is the step's own words
    for (const ev of ["operator_observed", "partner_observed", "simulated", "a_kind_not_held"]) {
      const g = tradeFactsOf("trade_order_step", { ...word, evidence_kind: ev });
      assert.ok(g, "kept");
      const l = tradeNoticeLine(t, "trade_order_step", g, { onion: ONION[lang] });
      assert.ok(
        !l.includes(t("aiaic.notice.buyer_said_arrived")),
        `${lang} ${ev}: not the buyer's word`,
      );
      assert.ok(
        l.includes(t("aiaic.journey.stage.delivered")),
        `${lang} ${ev}: delivered, in its own words`,
      );
    }
    // the buyer's code on a step that is not a delivery done is not said so
    for (const other of [{ stage: "pickup" }, { status: "pending" }]) {
      const g = tradeFactsOf("trade_order_step", { ...word, ...other });
      assert.ok(g, "kept");
      // (the crop's name first, so the words keep their own case in English)
      const l = tradeNoticeLine(t, "trade_order_step", g, { onion: ONION[lang] });
      assert.ok(
        !l.includes(t("aiaic.notice.buyer_said_arrived")),
        `${lang} ${JSON.stringify(other)}: not said`,
      );
    }
  }
  // HER SALE'S JOURNEY: AIAIC's recorded sale, with a delivery by the buyer's word DERIVED from its recorded pickup
  const raw = answer<{ orders: { fulfilment: Record<string, unknown>[] }[] }>(
    "collect_mine_queued",
  );
  const derived = JSON.parse(JSON.stringify(raw)) as typeof raw;
  const pickup = derived.orders[0].fulfilment.find((x) => x["stage"] === "pickup");
  assert.ok(pickup, "her recorded sale holds its pickup");
  derived.orders[0].fulfilment.push(
    {
      ...pickup,
      event_id: "ful_derivedbuyerword00001",
      stage: "delivered",
      simulated: false,
      evidence_kind: "buyer_confirmed",
      detail: {},
      created_at: "2026-11-12T17:00:00+00:00",
    },
    {
      ...pickup,
      event_id: "ful_derivedunknownkind001",
      stage: "in_transit",
      evidence_kind: "a_kind_not_held",
      detail: {},
      created_at: "2026-11-12T16:59:00+00:00",
    },
  );
  const mine = client.mineForBrowser(derived);
  const steps = mine.orders[0].fulfilment;
  assert.equal(
    steps.find((x) => x.stage === "delivered")?.evidence_kind,
    "buyer_confirmed",
    "AIAIC's code passes this server",
  );
  assert.equal(
    steps.find((x) => x.stage === "pickup")?.evidence_kind,
    "simulated",
    "as AIAIC recorded it",
  );
  assert.equal(
    steps.find((x) => x.stage === "in_transit")?.evidence_kind,
    null,
    "a code not in AIAIC's list: none",
  );
  const titlesOf = (html: string) =>
    [...html.matchAll(/data-testid="aiaic-journey-step-title"[^>]*>([^<]*)</g)].map((m) => m[1]);
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const titles = titlesOf(inApp(createElement(SaleJourney, { order: mine.orders[0] }), lang));
    assert.ok(
      titles.includes(escHtml(t("aiaic.journey.buyer_said_arrived"))),
      `${lang}: the buyer said it arrived, on her journey: ${titles.join(" | ")}`,
    );
    assert.ok(
      titles.includes(escHtml(t("aiaic.journey.stage.pickup"))),
      `${lang}: her pickup, its own words`,
    );
    // the same delivery known by AIAIC's team: its stage's own words
    const team = JSON.parse(JSON.stringify(mine.orders[0])) as AiaicOrder;
    for (const x of team.fulfilment)
      if (x.stage === "delivered") x.evidence_kind = "operator_observed";
    const theirs = titlesOf(inApp(createElement(SaleJourney, { order: team }), lang));
    assert.ok(
      !theirs.includes(escHtml(t("aiaic.journey.buyer_said_arrived"))),
      `${lang}: not the buyer's word`,
    );
    assert.ok(theirs.includes(escHtml(t("aiaic.journey.stage.delivered"))), `${lang}: delivered`);
  }
});

test('A74 A5 "AIAIC holds your money" on her money card (AIAIC\'s recorded answers): its line with HER OWN amount and its waiting words for each `waits_for` AIAIC answered, the new middle step, "It reaches your bank" only on reached; the four codes no recording holds DERIVED; never the buyer\'s total (G-20); never on a sale called off (G-28)', () => {
  const cardRupees = (n: number | null | undefined) =>
    `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const faOf = (o: AiaicOrder) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic ?? null;
  const card = (mine: AiaicMine, order: AiaicOrder, lang: (typeof LANGS)[number]) => {
    const her = mine as AiaicMine & {
      x_destination?: XDestination | null;
      collect_then_pay?: boolean;
      x_notice?: XNotice | null;
    };
    return inApp(
      createElement(FromAiaicCard, {
        money: faOf(order),
        dest: her.x_destination,
        collectThenPay: her.collect_then_pay === true,
        notice: her.x_notice,
        calledOff: order.order_state === "cancelled",
      }),
      lang,
    );
  };
  const stateOf = (html: string, step: string) =>
    html.match(new RegExp(`data-step="${step}" data-state="(\\w+)"`))?.[1];
  const holdsCode = (html: string) =>
    html.match(/data-testid="aiaic-money-holds" data-waits-for="(\w+)"/)?.[1] ?? null;
  const holdsBlock = (html: string) => {
    const at = html.indexOf('data-testid="aiaic-money-holds"');
    // its words, from the end of its own tag to the card's figures
    return at < 0 ? "" : html.slice(html.indexOf(">", at) + 1, html.indexOf("<dl", at));
  };
  type RawHolds = { amount_inr: number; since: string; waits_for: string } | null;
  const seen = new Set<string>();
  let differ = false;
  for (const name of [
    "collect_mine_paid",
    "collect_mine_queued",
    "collect_mine_stale",
    "collect_mine_approval_pending",
    "collect_mine_processing",
    "collect_mine_processed",
    "buyer_farmer_mine_more_time",
  ]) {
    const mine = mineOf(name);
    const raws = answer<{ orders: { order_id: string; from_aiaic?: { holds?: RawHolds } }[] }>(
      name,
    ).orders;
    for (const order of mine.orders) {
      const fa = faOf(order);
      if (!fa) continue;
      const raw = raws.find((o) => o.order_id === order.order_id)?.from_aiaic?.holds ?? null;
      const said = fa.steps ?? { buyer_paid: fa.buyer_paid, sent: false, reached: false };
      for (const lang of LANGS) {
        const t = wordsIn(lang);
        const html = card(mine, order, lang);
        assert.ok(
          html.includes('data-testid="aiaic-from-aiaic"'),
          `${name} ${lang}: her money's card`,
        );
        assert.deepEqual(
          [...html.matchAll(/data-step="(\w+)"/g)].map((m) => m[1]),
          ["buyer_paid", "holds", "sending", "reached"],
          `${name} ${lang}: her money's four steps, the new one in the middle`,
        );
        if (raw) {
          seen.add(raw.waits_for);
          assert.equal(holdsCode(html), raw.waits_for, `${name} ${lang}: AIAIC's own code`);
          const line = t("aiaic.money.holds.line", { rs: cardRupees(raw.amount_inr) });
          assert.ok(html.includes(escHtml(line)), `${name} ${lang}: "${line}"`);
          const why = t(`aiaic.money.holds.waits_for.${raw.waits_for}`);
          assert.ok(html.includes(escHtml(why)), `${name} ${lang}: why it waits, "${why}"`);
          assert.equal(raw.amount_inr, fa.to_her_inr, `${name}: AIAIC holds her own amount`);
          if (fa.price_inr !== null && fa.price_inr !== raw.amount_inr) {
            differ = true;
            assert.ok(
              !holdsBlock(html).includes(escHtml(cardRupees(fa.price_inr))),
              `${name} ${lang}: never the buyer's total (G-20)`,
            );
          }
          assert.equal(stateOf(html, "holds"), "done", `${name} ${lang}: AIAIC holds your money`);
          if (lang !== "en")
            assert.deepEqual(
              latinIn(holdsBlock(html).replace(/<[^>]*>/g, " ")),
              [],
              `${name} ${lang}: no English word`,
            );
        } else {
          assert.equal(
            holdsCode(html),
            null,
            `${name} ${lang}: no holds line where AIAIC holds none`,
          );
          assert.equal(
            stateOf(html, "holds"),
            said.sent || said.reached ? "done" : "todo",
            `${name} ${lang}: the middle step: done once her money left AIAIC, else not yet`,
          );
        }
        assert.equal(
          stateOf(html, "buyer_paid"),
          said.buyer_paid ? "done" : "todo",
          `${name} ${lang}: the buyer pays`,
        );
        assert.equal(
          stateOf(html, "sending"),
          said.sent ? "done" : "todo",
          `${name} ${lang}: AIAIC sends it`,
        );
        assert.equal(
          stateOf(html, "reached"),
          said.reached ? "done" : "todo",
          `${name} ${lang}: in her bank only on reached`,
        );
      }
    }
  }
  assert.deepEqual(
    [...seen].sort(),
    ["not_known", "pickup", "provider"],
    "the codes AIAIC's recordings hold",
  );
  assert.ok(
    differ,
    "a recording where the buyer's total and hers differ (else G-20's check is vacuous)",
  );
  for (const code of WAITS_FOR)
    for (const lang of LANGS)
      assert.ok(DICTS[lang][`aiaic.money.holds.waits_for.${code}`], `${code}: words in ${lang}`);
  // THE FOUR CODES AIAIC ANSWERS (its own T21) THAT NO RECORDING HERE HOLDS YET, and one it may add later: DERIVED in
  // memory from AIAIC's recorded paid sale (collect_mine_paid), its holds' code changed (listed for the main session to record)
  const paidRaw = answer<{
    orders: { order_state: string; from_aiaic: { holds: { waits_for: string } | null } }[];
  }>("collect_mine_paid");
  for (const code of [
    "your_details",
    "aiaic_team",
    "problem",
    "aiaic_team_again",
    "a_code_not_held",
  ]) {
    const d = JSON.parse(JSON.stringify(paidRaw)) as typeof paidRaw;
    const h = d.orders[0]?.from_aiaic.holds;
    assert.ok(h, "the recorded paid sale holds its holds");
    h.waits_for = code;
    const mine = client.mineForBrowser(d);
    const readAs = code === "a_code_not_held" ? "not_known" : code;
    for (const lang of LANGS) {
      const html = card(mine, mine.orders[0] as AiaicOrder, lang);
      assert.equal(holdsCode(html), readAs, `${code} ${lang}: read as ${readAs}`);
      assert.ok(
        html.includes(escHtml(wordsIn(lang)(`aiaic.money.holds.waits_for.${readAs}`))),
        `${code} ${lang}: its own waiting words`,
      );
    }
  }
  // G-28, DERIVED in memory from AIAIC's recorded paid sale: the sale called off. AIAIC answers `holds: null` then (its
  // T21); the card says nothing of holding whether AIAIC's block is null or (an AIAIC with G-28's defect) still set, and
  // never works it out from her steps (the buyer had paid)
  for (const kept of [false, true]) {
    const d = JSON.parse(JSON.stringify(paidRaw)) as typeof paidRaw;
    const o = d.orders[0];
    assert.ok(o, "the recorded paid sale");
    o.order_state = "cancelled";
    if (!kept) o.from_aiaic.holds = null;
    const mine = client.mineForBrowser(d);
    const order = mine.orders[0] as AiaicOrder;
    assert.equal(faOf(order)?.steps?.buyer_paid, true, "the buyer had paid");
    for (const lang of LANGS) {
      const html = card(mine, order, lang);
      const how = kept ? "a block still set" : "AIAIC's null";
      assert.equal(holdsCode(html), null, `called off (${how}) ${lang}: no holds line`);
      assert.ok(
        !html.includes(escHtml(wordsIn(lang)("aiaic.money.holds.line_no_rs"))),
        `called off (${how}) ${lang}: "AIAIC holds it" never said`,
      );
      assert.equal(
        stateOf(html, "holds"),
        "todo",
        `called off (${how}) ${lang}: AIAIC holds nothing`,
      );
    }
  }
  // the order page tells both of its money cards of a call-off
  const page = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "AiaicOrderDetail.tsx"),
    "utf-8",
  );
  assert.equal(
    (page.match(/calledOff=\{order\.order_state === "cancelled"\}/g) ?? []).length,
    2,
    "both money cards of the order page are told of a call-off",
  );
});

// ------------------------------------- A, R2-4 lane PA (13 Nov 2026): the walk's WF-05, her page right after she accepts

/** One order of a recording of GET /farmer/trade, read through this server, found by `which`; the test fails without it. */
const orderIn = (name: string, which: (o: AiaicOrder) => boolean): AiaicOrder => {
  const o = mineOf(name).orders.find(which);
  assert.ok(o, `${name}: the recording holds the order`);
  return o;
};
const noLinkYet = (o: AiaicOrder) => !o.payment.link_made && o.order_state !== "cancelled";
/** The order of a read replaced by `o`, the rest of the read as recorded. */
const readWith = (name: string, o: AiaicOrder) => {
  const read = readOf(name);
  return { ...read, data: { ...read.data, mine: { ...read.data.mine, orders: [o] } } } as never;
};

test("A75 WF-05 no payment link yet, said as AIAIC says it now (the walk of 13 Nov 2026): right after her accept AIAIC makes the buyer's link by itself, so her sale page's payment card and her Payments page say AIAIC is making it, or makes it, never \"agree the payment with the buyer before you hand over\"; that is said only where AIAIC says no link can be made; AIAIC's recorded answers, the link being made DERIVED", () => {
  // THE WALK'S MOMENT, RECORDED (AIAIC's record_buyer_portal_answers.py): an accepted practice order on a server that
  // collects, then pays her, its buyer's link not made yet, AIAIC saying it can still make it (`link_still_possible`)
  const collect = orderIn("buyer_farmer_mine_more_time", noLinkYet);
  assert.equal(
    collect.money?.why_not_report?.code,
    "link_still_possible",
    "AIAIC: it can still make the link",
  );
  assert.equal(paymentLine(collect).key, "aiaic.pay.link_by_aiaic");
  // DERIVED, LABELLED: the seconds while AIAIC asks Cashfree for the link (no recording holds them: AIAIC's recorders
  // read once a link is made). AIAIC's own code and sentence for a link live or being made, as its recordings hold them
  // on a made link (`payment_route_is_link`, its name since D-294), on the walk's order with no link made yet
  const said = mineOf("buyer_farmer_mine_more_time").orders.find(
    (o) => o.payment.link_made && o.money?.why_not_report?.code === "payment_route_is_link",
  )?.money?.why_not_report;
  assert.ok(said, "a recorded order holds AIAIC's code and sentence for it");
  assert.match(said.why, /being made/, "AIAIC's sentence: a link live or being made");
  // AIAIC's code for a link live, paid or being made is said in her words, in en, mr and hi, as every code AIAIC records
  // for her money (`why_not_report`, which her report's refusal says): its D-lite answer holds it on a live and a paid link
  const dlite = mineOf("payout_mine_dlite_direct").orders.filter(
    (o) => o.money?.why_not_report?.code === "payment_route_is_link",
  );
  assert.deepEqual(
    dlite.map((o) => o.payment.state).sort(),
    ["link_created", "paid"],
    "AIAIC's D-lite answer holds the code on a live link and on a paid one",
  );
  const codes = new Set<string>();
  const madeAt = (
    JSON.parse(fs.readFileSync(path.join(FIXTURES, "trade_recording_manifest.json"), "utf-8")) as {
      files: Record<string, unknown>;
    }
  ).files;
  for (const name of MINE_FIXTURES.filter((n) => `${n}.json` in madeAt))
    for (const o of mineOf(name).orders)
      if (o.money?.why_not_report?.code) codes.add(o.money.why_not_report.code);
  assert.ok(
    codes.has("payment_route_is_link"),
    "AIAIC's answers at its recorded commit carry the code",
  );
  for (const code of codes)
    for (const lang of LANGS) {
      const words = DICTS[lang][`aiaic.refused.${code}`];
      assert.ok(words, `${lang} has no words for AIAIC's code ${code}`);
      if (lang !== "en") assert.deepEqual(latinIn(words), [], `${lang} ${code}: no English word`);
    }
  const beingMade = {
    ...collect,
    money: { ...(collect.money as AiaicMoney), why_not_report: said },
  } as AiaicOrder;
  assert.equal(paymentLine(beingMade).key, "aiaic.pay.link_being_made");
  // AIAIC SAYS NO LINK CAN BE MADE, the payment being between her and the buyer: only there is she told to agree it
  const direct = orderIn("payout_mine_dlite_direct", (o) => o.money?.route === "direct");
  const notYet = orderIn(
    "connected_farmer_mine_journey",
    (o) => o.money?.why_not_report?.code === "not_handed_over_yet",
  );
  for (const o of [direct, notYet]) {
    assert.equal(noLinkByAiaic(o), true, o.order_id);
    assert.equal(paymentLine(o).key, "aiaic.pay.no_link", o.order_id);
  }
  // AIAIC SAYS NEITHER: a real order on a server that takes no word of a payment outside AIAIC; a sale called off; a code
  // this app does not know (DERIVED); no money block (an AIAIC that sends none, DERIVED): the payment's own state ("No
  // payment yet"), never "agree it by hand", never a link promised
  const real = orderIn(
    "farmer_app_mine_refund_owed",
    (o) => noLinkYet(o) && o.money?.why_not_report?.code === "direct_payment_not_approved",
  );
  const called = orderIn("farmer_app_mine_offer_expired", (o) => o.order_state === "cancelled");
  const unknown = {
    ...collect,
    money: {
      ...(collect.money as AiaicMoney),
      why_not_report: { code: "a_code_not_held", why: "" },
    },
  } as AiaicOrder;
  const noMoney = { ...collect, money: undefined } as AiaicOrder;
  for (const [o, what] of [
    [real, "a real order, direct_payment_not_approved"],
    [called, "a sale called off"],
    [unknown, "a code this app does not know"],
    [noMoney, "no money block"],
  ] as const) {
    assert.equal(o.payment.state, "not_connected", what);
    assert.equal(paymentLine(o).key, "aiaic.pay.state.not_connected", what);
  }
  // a link made: its own state, as before
  const made = orderIn("practice_mine_link_made", (o) => o.payment.link_made);
  assert.equal(paymentLine(made).key, `aiaic.pay.state.${made.payment.state}`);
  // DRAWN in each language, as her sale page's payment card and her Payments page's sale card draw it
  const page = (o: AiaicOrder, lang: (typeof LANGS)[number]) => [
    inApp(createElement(PaymentCard, { order: o }), lang),
    inApp(
      createElement(EachSale, {
        data: {
          mine: { ...mineOf("buyer_farmer_mine_more_time"), orders: [o] },
          cropNames: {},
          districtNames: {},
        },
      }),
      lang,
    ),
  ];
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    const byHand = escHtml(t("aiaic.pay.no_link"));
    for (const [o, key] of [
      [collect, "aiaic.pay.link_by_aiaic"],
      [beingMade, "aiaic.pay.link_being_made"],
      [real, "aiaic.pay.state.not_connected"],
    ] as const) {
      for (const html of page(o, lang)) {
        assert.ok(html.includes(escHtml(t(key))), `${lang} ${o.order_id}: ${key} said`);
        assert.ok(!html.includes(byHand), `${lang} ${o.order_id}: never "agree it by hand"`);
      }
    }
    for (const html of page(direct, lang))
      assert.ok(html.includes(byHand), `${lang}: said where AIAIC says no link can be made`);
    if (lang !== "en")
      for (const key of ["aiaic.pay.link_being_made", "aiaic.pay.link_by_aiaic"])
        assert.deepEqual(latinIn(t(key)), [], `${lang} ${key}: no English word`);
  }
  // the English says what is true, in substance: AIAIC makes the link, and nothing is hers to arrange by hand
  for (const key of ["aiaic.pay.link_being_made", "aiaic.pay.link_by_aiaic"]) {
    const en = DICTS.en[key] ?? "";
    assert.ok(en.includes("AIAIC") && en.includes("link"), `${key}: "${en}"`);
    assert.doesNotMatch(en, /agree|hand over|arrange/i, key);
  }
});

test("A76 WF-05 her accept read again soon: AIAIC makes the buyer's link once its answer is sent, so for a minute after her own accept her order page reads her sale every 3 s while that link may yet come, then as before; never for a sale whose link is made, one called off, a group sale's, or one AIAIC says no link can come to", () => {
  // THE WALK'S MOMENT, RECORDED (as A75): her accepted order, no link yet, AIAIC able to make it
  const name = "buyer_farmer_mine_more_time";
  const read = readOf(name);
  const order = orderIn(name, noLinkYet);
  assert.equal(linkMayCome(order), true, "the recording: a link that may yet come");
  assert.equal(AFTER_ACCEPT_EVERY_MS, 3_000);
  assert.equal(AFTER_ACCEPT_MS, 60_000);
  const now = 1_800_000_000_000;
  const justNow = new Map([[order.order_id, now - 1_000]]);
  assert.equal(
    mineReadEvery("money", read, justNow, now),
    3_000,
    "the order page, right after her accept",
  );
  assert.equal(
    mineReadEvery("money", read, new Map([[order.order_id, now - AFTER_ACCEPT_MS]]), now),
    3_000,
    "still within the minute",
  );
  for (const [accepted, what] of [
    [new Map([[order.order_id, now - AFTER_ACCEPT_MS - 1]]), "a minute on"],
    [new Map(), "no accept of hers here"],
    [new Map([["ord_another_one", now - 1_000]]), "another order's accept"],
    [new Map([[order.order_id, now + 1_000]]), "a time after now (the phone's clock set back)"],
  ] as const)
    assert.equal(mineReadEvery("money", read, accepted, now), 15_000, what);
  assert.equal(
    mineReadEvery("live", read, justNow, now),
    15_000,
    "a page of lots, offers or money: 15 s",
  );
  assert.equal(
    mineReadEvery("opened", read, justNow, now),
    false,
    "the sell form: never by itself",
  );
  assert.equal(mineReadEvery("money", undefined, justNow, now), 15_000, "nothing read yet");
  // the link made (DERIVED: the same order as AIAIC's next read says it, its link's recorded state), the sale called off,
  // AIAIC saying no link can be made (its code, DERIVED on this order), a group sale's order (D-239): as before
  for (const [o, what] of [
    [
      { ...order, payment: { ...order.payment, link_made: true, state: "link_created" } },
      "its link made",
    ],
    [{ ...order, order_state: "cancelled" }, "called off"],
    [
      {
        ...order,
        money: {
          ...(order.money as AiaicMoney),
          why_not_report: { code: "not_handed_over_yet", why: "" },
        },
      },
      "AIAIC: no link can be made",
    ],
    [{ ...order, pool_id: "pool_a_group_sale" }, "a group sale's order"],
  ] as const) {
    assert.equal(linkMayCome(o as AiaicOrder), false, what);
    assert.equal(
      mineReadEvery("money", readWith(name, o as AiaicOrder), justNow, now),
      15_000,
      what,
    );
  }
  // while AIAIC's send of her money moves: every 5 s, as before (A30)
  assert.equal(mineReadEvery("money", readOf("collect_mine_processing"), justNow, now), 5_000);
  // her accept is kept with this phone's time, and forgotten after the minute or when the clock is set back
  try {
    noteAccepted("ord_a76_accept", now);
    assert.equal(acceptedRecently(now + 1_000).get("ord_a76_accept"), now, "kept");
    assert.equal(
      acceptedRecently(now + AFTER_ACCEPT_MS + 1).has("ord_a76_accept"),
      false,
      "a minute on",
    );
    noteAccepted("ord_a76_accept", now);
    assert.equal(acceptedRecently(now - 1).has("ord_a76_accept"), false, "the clock set back");
  } finally {
    acceptedRecently(Number.MAX_SAFE_INTEGER);
  }
  // HER PRESS NOTES IT, BEFORE THE READ IT MAKES AT ONCE (the offer page's `answer`): her accept answered with its order
  const src = fs.readFileSync(
    path.join(APP, "src", "components", "farm", "aiaic", "AiaicOrderDetail.tsx"),
    "utf-8",
  );
  const press = src.slice(
    src.indexOf("const answer = async"),
    src.indexOf("// A GROUP SALE'S INVITATION"),
  );
  const noted = press.indexOf(
    'if (r.ok && which === "accept" && r.data.order_id) noteAccepted(r.data.order_id);',
  );
  assert.ok(noted > 0, "her accept answered with its order is noted");
  assert.ok(
    noted < press.indexOf('invalidateQueries({ queryKey: ["aiaic-mine"] })'),
    "before the read her press makes at once",
  );
});

test("B19 her sale's news through this server: one per offer (the newest, more time), the older read with it; a READ more-time notice only says more time; no farmer id", async () => {
  // AIAIC's real answer of GET /notifications after its team gave more time (record_buyer_portal_answers.py)
  type Row = {
    notification_id: number;
    kind: string;
    read_at: string | null;
    body: Record<string, unknown>;
  };
  const recordedNotices = answer<{ unread: number; notifications: Row[] }>(
    "buyer_farmer_notices_more_time",
  );
  const rows = recordedNotices.notifications;
  const moved = rows.find((r) => r.body["more_time"] === true);
  assert.ok(moved, "the recording holds the more-time notice");
  const sameOffer = rows.filter((r) => r.body["offer_id"] === moved.body["offer_id"]);
  assert.ok(sameOffer.length >= 2, "the offer's first notice and its more-time notice");
  const s = await standIn();
  try {
    settings(s.url, null, null);
    asHer(s);
    s.notices = recordedNotices;
    const all = await account.myNotices("en");
    const offers = all.filter((n) => n.kind === "trade_offer");
    // (R2-3 lane A part A-c: CHANGED ON PURPOSE. The re-recorded notices hold her buyer's payment too, which names no
    // offer: A72 holds it. One notice per offer, counted over the offers' own notices.)
    const ids = new Set(
      rows.filter((r) => r.kind === "trade_offer").map((r) => r.body["offer_id"]),
    );
    assert.equal(offers.length, ids.size, "one notice per offer");
    const n = offers.find((x) => x.trade?.offerId === moved.body["offer_id"]);
    assert.ok(n?.trade?.moreTime, "the newest of that offer: more time");
    assert.equal(n.id, moved.notification_id);
    assert.equal(n.trade.validUntil, moved.body["valid_until"]);
    assert.deepEqual(
      n.alsoIds,
      sameOffer.filter((r) => r !== moved).map((r) => r.notification_id),
      "its older notice is read with it",
    );
    assert.ok(!JSON.stringify(all).includes("frm_"), "no farmer's record id leaves this server");
    // DERIVED in memory from the recording, never written: the more-time notice READ elsewhere (her other phone)
    const derived = JSON.parse(JSON.stringify(recordedNotices)) as typeof recordedNotices;
    const read = derived.notifications.find((r) => r.notification_id === moved.notification_id);
    assert.ok(read);
    read.read_at = "2026-10-29T18:06:00+00:00";
    s.notices = derived;
    const after = await account.myNotices("en");
    const kept = after.filter((x) => x.read);
    assert.deepEqual(
      kept.map((x) => [x.id, x.trade?.moreTime]),
      [[moved.notification_id, true]],
      "kept only to say more time",
    );
    assert.equal(moreTimeGiven(after, String(moved.body["offer_id"])), true);
    assert.ok(
      newsShown(after, null).every((x) => !x.read),
      "never shown as news again",
    );
  } finally {
    s.notices = null;
    await s.close();
  }
});

// ------------- A and B, the Cashfree switch (4 Nov 2026; AIAIC's design C10): her provider named only as AIAIC names it

/** THE EARLIER PROVIDER'S NAME (D-294, 15 Nov 2026: Cashfree is AIAIC's one provider): no word, key, screen or line of her
 * app's source names it (29 Nov 2026, lane A2b: since AIAIC's phase A of 26 Nov 2026, its migration 038 holding a
 * destination at Cashfree only, her app holds no value of it either; the six payment links' history is AIAIC's phase B).
 * Held here apart from the code it guards, spelled by its letters' codes so that her tracked tree names it nowhere. */
const EARLIER_NAME = String.fromCharCode(114, 97, 122, 111, 114, 112, 97, 121);
const EARLIER_NAMED = new RegExp(EARLIER_NAME, "i");
const sourceOf = (file: string) =>
  fs.readFileSync(path.join(APP, "src", "components", "farm", "aiaic", file), "utf-8");

/** A router for a part of a page rendered on the server (its links and server functions need one; nothing is loaded). */
const appRouter = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory({ initialEntries: ["/"] }),
});
/** A part of a page rendered on the server as the app holds it (a router, a query cache, the reader's language), its
 * texts joined. Nothing is asked of AIAIC by a render: a server function runs only on a press. */
const inApp = (el: ReactElement, lang: (typeof LANGS)[number] = "en") =>
  renderToString(
    createElement(RouterContextProvider, {
      router: appRouter as never,
      children: createElement(QueryClientProvider, {
        client: new QueryClient(),
        children: createElement(I18nProvider, { initialLang: lang, children: el }),
      }),
    }),
  ).replaceAll("<!-- -->", "");

test("A47 her money's provider is named only as AIAIC names it: Cashfree where it says so, none where it names none or names another; the earlier provider by name nowhere, its value held nowhere in her source (re-derived 29 Nov 2026, lane A2b: AIAIC's phase A)", () => {
  for (const lang of LANGS) {
    const named = Object.entries(DICTS[lang])
      .filter(([k, v]) => EARLIER_NAMED.test(k) || EARLIER_NAMED.test(v))
      .map(([k]) => k);
    assert.deepEqual(named, [], `${lang}: no word or key names the earlier provider (D-294)`);
    assert.deepEqual(
      Object.keys(DICTS[lang]).filter(
        (k) => k.endsWith("_earlier") || k === "aiaic.dest.given_before",
      ),
      [],
      `${lang}: no sentence of a destination given to an earlier provider is left (AIAIC holds none since its 038)`,
    );
  }
  // her source holds the earlier provider's value nowhere (lane RZ's list for lane A)
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory()) walk(path.join(dir, e.name));
      else if (/\.(ts|tsx)$/.test(e.name)) files.push(path.join(dir, e.name));
  };
  walk(path.join(APP, "src"));
  assert.deepEqual(
    files
      .filter((f) => EARLIER_NAMED.test(fs.readFileSync(f, "utf-8")))
      .map((f) => path.relative(APP, f)),
    [],
    "no line of her source names the earlier provider, or holds its value",
  );
  // AIAIC's real answer on its Cashfree branch: her destination names its provider, and so do her words
  const dest = (mineOf("collect_mine_processing") as { x_destination?: XDestination | null })
    .x_destination;
  assert.equal(dest?.provider, "cashfree", "AIAIC names her destination's provider");
  assert.equal(providerName(dest?.provider), "Cashfree", "said as Cashfree");
  for (const key of ["aiaic.dest.remove_ask", "aiaic.dest.removed", "aiaic.dest.removed_pending"]) {
    for (const lang of LANGS) {
      const named = providerKey(key, dest?.provider);
      const said = wordsIn(lang)(named.key, named.values);
      assert.ok(said.includes("Cashfree") && !HOLE.test(said), `${lang} ${key}: "${said}"`);
      // an AIAIC that names none, a code this app does not know, or the earlier provider's value all the same: the same
      // sentence without a name, never a name it does not hold
      for (const other of ["a_provider_not_known", EARLIER_NAME, undefined, null, ""]) {
        const plain = providerKey(key, other);
        assert.equal(plain.key, `${key}_any`, `${key} for ${String(other)}`);
        const w = wordsIn(lang)(plain.key, plain.values);
        assert.ok(
          Boolean(DICTS[lang][plain.key]) &&
            !HOLE.test(w) &&
            !/Cashfree/.test(w) &&
            !EARLIER_NAMED.test(w),
          `${lang} ${plain.key}: "${w}"`,
        );
      }
    }
  }
  const card = sourceOf("FromAiaicCard.tsx");
  assert.ok(
    card.includes("<RemoveDestination provider={dest.provider} />"),
    "the remove press names her destination's provider",
  );
  assert.ok(
    !card.includes("aiaic.dest.given_before"),
    "no line asks again for an earlier provider's details",
  );
});

test("A48 each state of her money's send through Cashfree is said in plain words; only `processed` says it reached her bank", () => {
  // AIAIC's real answer (record_trip_and_payout_answers.py, Cashfree stood in for): her send on its way. Each other state
  // of Cashfree's as AIAIC maps it (its design, C8: RECEIVED and QUEUED queued; PENDING, APPROVAL_PENDING and
  // VALIDATION_PENDING pending; ACKNOWLEDGED processing; SUCCESS processed; FAILED failed; REJECTED and MANUALLY_REJECTED
  // rejected; REVERSED reversed) is DERIVED in memory from it, never written to a file
  const order = mineOf("collect_mine_processing").orders[0] as AiaicOrder & {
    from_aiaic: FromAiaic;
  };
  const sending = order.from_aiaic.sending as NonNullable<FromAiaic["sending"]>;
  assert.equal(sending.rail, "cashfree", "AIAIC's send goes through Cashfree");
  const rs = rupees(sending.amount_inr);
  const STATES = [
    "requesting",
    "queued",
    "pending",
    "processing",
    "processed",
    "failed",
    "rejected",
    "reversed",
    "recorded",
    "no_answer",
  ];
  for (const status of STATES) {
    const said = sendingSaid({ ...sending, status });
    assert.equal(said, status, `${status} is said as itself`);
    for (const lang of LANGS) {
      const key = `aiaic.money.status.${status}`;
      assert.ok(DICTS[lang][key], `${lang} has words for ${status}`);
      const line = wordsIn(lang)(key, { rs });
      assert.ok(!HOLE.test(line) && line.includes(rs), `${lang} ${status}: "${line}"`);
      assert.ok(!EARLIER_NAMED.test(line), `${lang} ${status}: "${line}"`);
      if (lang !== "en")
        for (const w of line.match(/[A-Za-z]+/g) ?? [])
          assert.ok(LATIN_ALLOWED.has(w), `${lang} ${status}: English word "${w}" in "${line}"`);
    }
    const en = wordsIn("en")(`aiaic.money.status.${status}`, { rs });
    assert.equal(en.includes("reached your bank"), status === "processed", `en ${status}: "${en}"`);
  }
  // what waits says it has not reached her; what ended is on AIAIC's team's list (AIAIC holds it for its team to send)
  for (const status of ["queued", "pending"])
    assert.ok(
      wordsIn("en")(`aiaic.money.status.${status}`, { rs }).includes("has not reached you yet"),
      `${status}: not reached yet`,
    );
  for (const status of ["failed", "rejected", "reversed"])
    assert.ok(
      wordsIn("en")(`aiaic.money.status.${status}`, { rs }).includes("AIAIC team's list"),
      `${status}: on the team's list`,
    );
  // her notices of the same send (AIAIC's real notices), each in its own words, and none while Cashfree still holds her
  // money: AIAIC tells her only once it has left its account (its notices.py PAID_TOLD, never `queued` or `pending`,
  // narrowed after its audit's A-4 of 4 Nov 2026), though this very send was queued on its way (collect_mine_queued)
  type Row = { kind: string; body: Record<string, unknown> };
  const rows = answer<{ notifications: Row[] }>("notices_money_processed").notifications.filter(
    (n) => n.kind === "trade_farmer_paid",
  );
  const statuses = rows.map((r) => String(r.body["status"]));
  for (const status of ["processing", "processed"])
    assert.ok(
      statuses.includes(status),
      `the recording holds a ${status} notice: ${statuses.join(", ")}`,
    );
  const queued = mineOf("collect_mine_queued").orders.find(
    (o) => (o as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending?.status === "queued",
  );
  assert.ok(queued, "AIAIC recorded this send while Cashfree held it queued");
  assert.ok(
    rows.every((r) => r.body["order_id"] === queued.order_id),
    "the notices are of that same send",
  );
  for (const status of ["queued", "pending"])
    assert.ok(
      !statuses.includes(status),
      `no ${status} notice: her money had not left AIAIC's account (${statuses.join(", ")})`,
    );
  for (const r of rows) {
    assert.equal(r.body["rail"], "cashfree", "the notice's send went through Cashfree");
    for (const lang of LANGS) {
      const line = moneyNoticeLine(wordsIn(lang), {
        orderId: String(r.body["order_id"]),
        crop: "onion",
        status: String(r.body["status"]),
        amountInr: Number(r.body["amount_inr"]),
        utr: null,
        testMode: true,
      });
      assert.ok(
        !line.includes(DICTS[lang]["aiaic.money.status.other"] ?? "?") && !HOLE.test(line),
        `${lang} ${String(r.body["status"])}: "${line}"`,
      );
    }
  }
});

test("A49 her details' refusals on AIAIC's Cashfree branch are worded in en, mr and hi; no refusal of the earlier provider's payouts product is left", () => {
  // the codes POST /farmer/trade/payout-destination answers on AIAIC's Cashfree branch (its trade/farmer_payout.py
  // `details`, `_destination_refusal`, `claim_destination`, `finish_destination`, and its route's own)
  const CODES = [
    "account_name_letters_only",
    "upi_id_not_valid",
    "ifsc_not_valid",
    "account_number_not_valid",
    "destination_kind_not_valid",
    "unknown_notice_version",
    "payout_consent_required",
    "consent_withdrawn",
    "cashfree_payouts_not_configured",
    "cashfree_live_not_approved",
    "test_keys_rehearsal_farmers_only",
    "live_keys_no_rehearsal",
    "destination_being_made",
    "destination_exists",
    "destination_ended_while_asked",
    "cashfree_ip_not_allowlisted",
    "cashfree_details_already_registered",
    "cashfree_refused",
    "cashfree_no_answer",
    "answer_not_kept",
    "no_destination",
  ];
  for (const code of CODES)
    for (const lang of LANGS)
      assert.ok(DICTS[lang][`aiaic.refused.${code}`], `${lang} has no words for ${code}`);
  for (const lang of LANGS)
    assert.deepEqual(
      Object.keys(DICTS[lang]).filter(
        (k) => k.startsWith("aiaic.refused.") && EARLIER_NAMED.test(k),
      ),
      [],
      `${lang}: no refusal code of the earlier provider's payouts product (gone with AIAIC's 4 Nov 2026 switch)`,
    );
  // a bank account's name, by Cashfree's rule as AIAIC checks it: letters and single spaces, 2 to 100, a letter at each end
  const NAMES: [string, boolean][] = [
    ["Recording Farmer", true],
    ["Ram  Kumar ", true],
    ["R", false],
    ["R. Kumar", false],
    ["Ram1", false],
    ["राम कुमार", false],
    ["A".repeat(100), true],
    ["A".repeat(101), false],
  ];
  for (const [name, ok] of NAMES) assert.equal(destinationNameOk(name), ok, `"${name}"`);
  // (since 29 Nov 2026 her boxes are handed to the step kit from src/lib/aiaic-dest-steps.ts: the rule is the name box's
  // hint there, and a name that breaks it is refused by the box's own check, after the crisis reader: A59, A62, A65)
  const card = sourceOf("FromAiaicCard.tsx");
  const steps = fs.readFileSync(path.join(APP, "src", "lib", "aiaic-dest-steps.ts"), "utf-8");
  assert.ok(
    steps.includes('hint: t("aiaic.dest.name_rule"),'),
    "the rule is said beside the name box",
  );
  assert.ok(
    !card.includes("destinationNameOk(") && !steps.includes("destinationNameOk("),
    "the rule never locks a press: a name that breaks it is refused after the distress scan (AN-1: A52)",
  );
  for (const lang of LANGS)
    assert.ok(DICTS[lang]["aiaic.dest.name_rule"], `${lang} says the name's rule`);
});

test("A50 nothing of Route is read or shown: her Payments page has no card of it, her server reads no Route block and calls no Route route, and of her details for AIAIC's send only their kind, masked hint, state and provider's name leave this server", () => {
  // AIAIC's answers carry no Route block (lane Z1, D-294): her server reads none, whatever an answer holds
  const raw = structuredClone(answer<Record<string, unknown>>("collect_mine_paid"));
  assert.equal(raw["payout_account"], undefined, "AIAIC's answer carries no payout_account");
  assert.equal(raw["payout_notice"], undefined, "nor a payout_notice");
  raw["payout_account"] = {
    offered: true,
    wired: true,
    say: { key: "farmer.payout.none", values: {} },
  };
  raw["payout_notice"] = { version: "pn-x", en: ["x"], mr: ["x"], hi: ["x"] };
  const seen = client.mineForBrowser(raw) as unknown as Record<string, unknown>;
  assert.ok(!("payout_account" in seen) && !("payout_notice" in seen), "neither leaves her server");
  // nor a Route money line on an order: AIAIC's money block is route, say, reports and her word's rule
  const order = (raw["orders"] as Record<string, unknown>[])[0] as Record<string, unknown>;
  order["money"] = {
    ...(order["money"] as object),
    share_inr: 1,
    timing: "x",
    utr: "x",
    commission: { set: true },
  };
  const money = (client.mineForBrowser(raw).orders[0] as { money?: object }).money ?? {};
  assert.deepEqual(
    Object.keys(money).sort(),
    ["can_report", "reports", "route", "say", "why_not_report"],
    "only AIAIC's own money facts",
  );
  const payments = sourceOf("AiaicPayments.tsx");
  for (const gone of [
    "PayoutAccountCard",
    "payout_account",
    "givePayoutAccount",
    "withdrawPayoutAccount",
  ])
    assert.ok(!payments.includes(gone), `the Payments page holds no ${gone}`);
  const server = fs.readFileSync(path.join(APP, "src", "lib", "aiaic-trade.server.ts"), "utf-8");
  const fns = fs.readFileSync(path.join(APP, "src", "lib", "aiaic-trade.functions.ts"), "utf-8");
  for (const text of [server, fns])
    for (const gone of ["/farmer/trade/payout-account", "payout_notice", "givePayoutAccount"])
      assert.ok(!text.includes(gone), `her server names ${gone}`);
  const DEST = ["kind", "hint", "status", "ready", "provider"];
  for (const name of MINE_FIXTURES) {
    const mine = mineOf(name) as AiaicMine & { x_destination?: XDestination | null };
    const d = Object.keys(mine.x_destination ?? {});
    assert.ok(
      d.every((k) => DEST.includes(k)),
      `${name}: x_destination ${d.join(",")}`,
    );
  }
  const given = mineOf("collect_mine_processing") as AiaicMine & {
    x_destination?: XDestination | null;
  };
  assert.deepEqual(
    Object.keys(given.x_destination ?? {}).sort(),
    [...DEST].sort(),
    "AIAIC's recorded answer: her details given, said by these alone",
  );
});

test("A51 the policies name Cashfree as AIAIC's payment processor and its refund time as AIAIC's own page states it; the earlier provider nowhere", () => {
  const page = (name: string) =>
    fs.readFileSync(path.join(APP, "src", "content", "policies", `${name}.md`), "utf-8");
  for (const name of ["about", "contact", "pricing", "privacy", "refund", "terms"]) {
    // its payout form left her app with it (D-294): no page names it, nor a PAN asked on its form
    const text = page(name);
    for (const line of text.split(/\r?\n/))
      assert.ok(!EARLIER_NAMED.test(line), `${name} names the earlier provider: "${line}"`);
  }
  assert.ok(
    page("privacy").includes("a PAN is never asked"),
    "her privacy page says no PAN is asked",
  );
  for (const name of ["pricing", "privacy", "refund"])
    assert.ok(page(name).includes("Cashfree"), `${name} names Cashfree`);
  // AIAIC's own refund page (its Cashfree branch): "Cashfree states that a refund can take 7 to 10 business days"
  assert.ok(page("refund").includes("7 to 10 business days"), "Cashfree's own refund time");
  assert.ok(!/5 to 7/.test(page("refund")), "the earlier provider's refund time is gone");
  assert.ok(
    page("pricing").includes("Cashfree Payouts"),
    "AIAIC pays her through Cashfree Payouts",
  );
  // only `- ` lists are read by the pages (policy-text.ts): no numbered line is left to run into a paragraph
  for (const name of ["pricing", "privacy", "refund"])
    assert.ok(!/^\d+\. /m.test(page(name)), `${name}: a numbered list the page cannot draw`);
  // AIAIC's public pricing on its Cashfree branch (`payouts.public_pricing`): it names its provider and its model
  const cashfree = pricingOf({
    currency: "INR",
    commission: { set: true, valid: false, bps: null, percent: null, payer: null },
    payment_fee: { set: true, paid_by: "buyer", parts: null },
    provider: "cashfree",
    model: "collect_then_pay",
    how: {},
    example: null,
  });
  assert.deepEqual(
    [cashfree?.provider, cashfree?.model],
    ["cashfree", "collect_then_pay"],
    "AIAIC's provider and model are read",
  );
  const collecting = commissionSentence({
    status: "read",
    pricing: cashfree as NonNullable<typeof cashfree>,
  });
  assert.ok(
    collecting.endsWith("makes no payment link.") && !collecting.includes("share"),
    `collect-then-pay, no share of hers carried by the link: "${collecting}"`,
  );
  const older = pricingOf({ commission: { set: true, valid: false }, payment_fee: { set: true } });
  assert.deepEqual(
    [older?.provider, older?.model],
    [null, null],
    "an AIAIC that does not say: none",
  );
  assert.ok(
    commissionSentence({ status: "read", pricing: older as NonNullable<typeof older> }).includes(
      "carries a farmer's share",
    ),
    "an older AIAIC's sentence stays as it was",
  );
});

// ------------- A and B, the audit of 4 Nov 2026 on the Cashfree switch (AN-1 to AN-7): each fix checked by what she reads

/** The helplines of AIAIC's real crisis answer (safety_check_crisis.json), as her crisis card says them. */
const HELPLINES = ["14416", "1800-891-4416", "1800-180-1551"];

test("A52 AN-1 her words in a payout form reach the distress scan before any refusal of this phone: Save opens on any words, a crisis gets the helplines, her own script gets the letters refusal only after the scan", async () => {
  // AIAIC's real crisis answer (POST /safety/check, recorded by AIAIC's recorder): its middleware answers every route in
  // this one shape. The scan is the real `scanFirst` server function (`askScanFirst`), with fetch answered here:
  // nothing leaves.
  const crisisAnswer = answer<Record<string, unknown>>("safety_check_crisis");
  const realFetch = globalThis.fetch;
  const log: string[] = [];
  let scanAnswer: Record<string, unknown> = crisisAnswer;
  globalThis.fetch = (async (url: string | URL | Request) => {
    log.push(`asked ${new URL(String(url)).pathname}`);
    return new Response(JSON.stringify(scanAnswer), { status: 200 });
  }) as typeof fetch;
  // the scan as the page asks it: the real `scanFirst` server function (AIAIC's crisis card, or a clean read)
  const ask = askScanFirst;
  const seen: { card: AiaicProblem | null } = { card: null };
  const said = {
    crisis: (crisis: AiaicProblem["crisis"]) => {
      log.push("crisis card");
      seen.card = problem("crisis", { crisis });
    },
    say: (code: string) => log.push(`refused ${code}`),
  };
  // one press of Save on her UPI ID or bank account form, as the card wires it (`pressDestination`)
  const give = async () => {
    log.push("sent to AIAIC");
  };
  const press = (typed: DestinationTyped, lang: (typeof LANGS)[number]) =>
    pressDestination(typed, {
      refuse: (words, refusal) => scanThenRefuse(ask, words, lang, refusal, said),
      readFirst: (words) => scanThen(ask, words, lang, { crisis: said.crisis, then: give }),
      give,
    });
  const helplinesShown = (what: string) => {
    const html = inApp(createElement(ProblemCard, { problem: seen.card ?? problem("none") }));
    assert.ok(html.includes("data-crisis"), `${what}: the crisis card`);
    for (const phone of HELPLINES) assert.ok(html.includes(phone), `${what}: helpline ${phone}`);
    assert.ok(
      !html.includes(enSaid("aiaic.refused.account_name_letters_only")),
      `${what}: no refusal`,
    );
  };
  try {
    for (const [words, lang] of [
      [CRISIS_HI, "hi"],
      [CRISIS_MR, "mr"],
    ] as const)
      for (const boxes of [TEST_BANK, { account: "", ifsc: "" }])
        for (const agreed of [true, false]) {
          const typed: DestinationTyped = {
            kind: "bank_account",
            upi: "",
            name: words,
            ...boxes,
            agreed,
            notice: true,
          };
          const what = `"${words}", account and IFSC ${boxes.account ? "filled" : "empty"}, ticked ${agreed}`;
          assert.equal(destinationSaveOpen(typed), true, `${what}: Save can be pressed`);
          assert.equal(
            destinationRefusal(typed),
            "account_name_letters_only",
            `${what}: refused here`,
          );
          log.length = 0;
          seen.card = null;
          await press(typed, lang);
          assert.deepEqual(
            log,
            ["asked /safety/check", "crisis card"],
            `${what}: the scan first, then the crisis card, and no refusal`,
          );
          helplinesShown(what);
        }
    // a name in her own script that is not a crisis: the letters refusal, said only after the scan read it
    scanAnswer = { distress: false };
    const own: DestinationTyped = {
      kind: "bank_account",
      upi: "",
      name: "सुनीता पाटील",
      ...TEST_BANK,
      agreed: true,
      notice: true,
    };
    assert.equal(destinationSaveOpen(own), true, "her own script: Save can be pressed");
    log.length = 0;
    await press(own, "mr");
    assert.deepEqual(log, ["asked /safety/check", "refused account_name_letters_only"]);
    for (const lang of LANGS) {
      const refusal = DICTS[lang]["aiaic.refused.account_name_letters_only"] ?? "";
      assert.ok(
        refusal && refusal !== DICTS[lang]["aiaic.dest.name_rule"],
        `${lang}: its own words`,
      );
    }
    // the same words in the UPI ID box: read first too (the box's rule is its @)
    scanAnswer = crisisAnswer;
    const upi: DestinationTyped = { ...own, kind: "upi_id", upi: CRISIS_HI };
    assert.equal(destinationWords(upi), CRISIS_HI);
    assert.equal(destinationSaveOpen(upi), true, "the UPI ID box: Save can be pressed");
    log.length = 0;
    await press(upi, "hi");
    assert.deepEqual(log, ["asked /safety/check", "crisis card"], "the UPI ID box: read first");
    // nothing typed: nothing to read, and the form is not complete
    assert.equal(destinationSaveOpen({ ...own, name: "   " }), false, "no words: Save waits");
    // a form this phone would not refuse goes to AIAIC, whose middleware reads every body first (B21)
    const complete: DestinationTyped = { ...own, name: "Recording Farmer" };
    assert.equal(destinationRefusal(complete), null);
    log.length = 0;
    await press(complete, "en");
    assert.deepEqual(
      log,
      ["sent to AIAIC"],
      "no scan of this phone's: AIAIC's middleware reads it",
    );
    // every other rule of this phone is a refusal said after the scan, in AIAIC's own codes (worded in en, mr and hi)
    const refusals: [DestinationTyped, string][] = [
      [{ ...complete, name: "Ram" }, "account_name_not_valid"],
      [{ ...complete, account: "1234" }, "account_number_not_valid"],
      [{ ...complete, ifsc: "YESB000026" }, "ifsc_not_valid"],
      [{ ...complete, agreed: false }, "payout_consent_required"],
      [{ ...complete, notice: false }, "payout_consent_required"],
      [{ ...complete, kind: "upi_id", upi: "no-at-sign" }, "upi_id_not_valid"],
    ];
    for (const [typed, code] of refusals) {
      assert.equal(destinationRefusal(typed), code, code);
      for (const lang of LANGS) assert.ok(DICTS[lang][`aiaic.refused.${code}`], `${lang} ${code}`);
    }
  } finally {
    globalThis.fetch = realFetch;
  }
  // the card (since 29 Nov 2026 on the step kit, lane A2b): a large amount offers the bank first; the name's rule is a plain
  // hint by her box, always there, the same whatever she typed; her details' Continue reads her words first; her press
  // goes through the scan
  const notice = (mineOf("collect_mine_paid") as { x_notice?: XNotice | null }).x_notice;
  assert.ok(notice, "the recording holds AIAIC's notice");
  for (const lang of LANGS) {
    const html = inApp(
      createElement(DestinationForm, { dest: null, notice, largeAmount: true }),
      lang,
    );
    const bank = html.indexOf(escHtml(DICTS[lang]["aiaic.dest.kind.bank_account"] ?? "?"));
    const upi = html.indexOf(escHtml(DICTS[lang]["aiaic.dest.kind.upi_id"] ?? "?"));
    assert.ok(bank > 0 && upi > bank, `${lang}: a large amount offers the bank first`);
    assert.ok(
      html.includes(escHtml(DICTS[lang]["aiaic.dest.upi_one_lakh"] ?? "?")),
      `${lang}: and says a UPI ID cannot take it`,
    );
    const t = (k: string) => DICTS[lang][k] ?? k;
    for (const now of [
      { upi: "", name: "", account: "", ifsc: "" },
      { upi: "", name: "Ra", account: CRISIS_HI, ifsc: "x" },
    ]) {
      const boxes = inApp(
        createElement(BoxStep, {
          boxes: destinationBoxes(t, "bank_account", now),
          read: async () => false,
          onDone: () => undefined,
          testid: "boxes",
        }),
        lang,
      );
      const hint = boxes.match(/<p id="([^"]*-hint)" class="([^"]*)"[^>]*>([^<]*)</);
      assert.ok(hint, `${lang}: the hint by the name box`);
      assert.equal(
        hint[3],
        escHtml(DICTS[lang]["aiaic.dest.name_rule"] ?? "?"),
        `${lang}: its words`,
      );
      assert.ok(
        hint[2].includes("text-muted-foreground") && !hint[2].includes("destructive"),
        `${lang}: plain, never red`,
      );
      assert.ok(boxes.includes(`aria-describedby="${hint[1]}"`), `${lang}: the box names its hint`);
      assert.ok(!boxes.includes("aria-invalid"), `${lang}: no box marked wrong before a press`);
    }
  }
  assert.ok(
    DICTS.en["aiaic.dest.name_rule"]?.includes("English letters (A-Z)") &&
      DICTS.en["aiaic.dest.name_rule"]?.includes("passbook"),
    "the hint names the letters and the passbook",
  );
  const card = sourceOf("FromAiaicCard.tsx");
  assert.ok(
    card.includes("useScanBeforeRefusing()"),
    "the card asks the registration form's own scan",
  );
  assert.ok(
    card.includes("const boxes = destinationBoxes(t, kind, { upi, name, account, ifsc });") &&
      /<BoxStep[^>]*read=\{read\}/.test(card),
    "her boxes on the kit, read by the shared scan on Continue",
  );
  assert.ok(
    /pressDestination\(typed, \{\s*refuse: \(words, refusal\) =>\s*scan\.refuse\(words, activeLang, refusal,/.test(
      card,
    ),
    "a press this phone would refuse goes through the scan",
  );
  // the scan's crisis card is what the card shows first (`problemShown`; its state and wiring: A58)
  assert.ok(card.includes("const shown = problemShown(scan, problem);"), "the scan's crisis card");
});

/** Her money's card as the order page gives it: AIAIC's facts of her order and of her records (`AiaicOrderDetail`). */
function moneyCardOf(mine: AiaicMine, order: AiaicOrder) {
  const her = mine as AiaicMine & {
    x_destination?: XDestination | null;
    collect_then_pay?: boolean;
    x_notice?: XNotice | null;
  };
  return createElement(FromAiaicCard, {
    money: (order as { from_aiaic?: FromAiaic | null }).from_aiaic,
    dest: her.x_destination,
    collectThenPay: her.collect_then_pay === true,
    notice: her.x_notice,
  });
}

test("A53 AN-3 her money's send in her own language and on her card: in Marathi and Hindi only `processed` says it reached her bank, the card ticks it only then, and a sale AIAIC collects asks where it goes", () => {
  // AIAIC's real answer (record_trip_and_payout_answers.py, Cashfree stood in for): her send on its way. Each other
  // state is said through the same dictionaries (the states are AIAIC's: A48)
  const sending = (mineOf("collect_mine_processing").orders[0] as { from_aiaic?: FromAiaic | null })
    .from_aiaic?.sending;
  assert.ok(sending, "the recording holds AIAIC's send");
  const rs = rupees(sending.amount_inr);
  const STATES = [
    "requesting",
    "queued",
    "pending",
    "processing",
    "processed",
    "failed",
    "rejected",
    "reversed",
    "cancelled",
    "recorded",
    "no_answer",
  ];
  // the words each language says them with, pinned as its dictionary writes them
  const REACHED = {
    en: "reached your bank",
    mr: "तुमच्या बँकेत पोहोचले",
    hi: "आपके बैंक में पहुँचे",
  };
  const NOT_YET = {
    en: "it has not reached you yet",
    mr: "ते अजून तुमच्यापर्यंत पोहोचलेले नाहीत",
    hi: "ये अभी आप तक नहीं पहुँचे हैं",
  };
  for (const lang of LANGS) {
    const line = (status: string) => wordsIn(lang)(`aiaic.money.status.${status}`, { rs });
    const processed = line("processed");
    assert.ok(processed.includes(REACHED[lang]), `${lang} processed: "${processed}"`);
    for (const status of STATES.filter((s) => s !== "processed")) {
      assert.notEqual(line(status), processed, `${lang} ${status} is said as processed`);
      assert.ok(!line(status).includes(REACHED[lang]), `${lang} ${status}: "${line(status)}"`);
    }
    for (const status of ["queued", "pending"])
      assert.ok(line(status).includes(NOT_YET[lang]), `${lang} ${status}: "${line(status)}"`);
  }
  // her sale's card (rendered as the order page gives it): "It reaches your bank" ticked only on processed
  const cardRupees = (n: number | null | undefined) =>
    `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  for (const [name, reached] of [
    ["collect_mine_processing", false],
    ["collect_mine_processed", true],
  ] as const) {
    const mine = mineOf(name);
    const order = mine.orders[0] as AiaicOrder;
    const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic;
    assert.equal(
      fa?.sending?.status,
      reached ? "processed" : "processing",
      `${name}: AIAIC's state`,
    );
    for (const lang of LANGS) {
      const html = inApp(moneyCardOf(mine, order), lang);
      const state = (step: string) =>
        html.match(new RegExp(`data-step="${step}" data-state="(\\w+)"`))?.[1];
      assert.equal(state("buyer_paid"), "done", `${name} ${lang}: the buyer paid`);
      assert.equal(state("sending"), "done", `${name} ${lang}: AIAIC sends it`);
      assert.equal(state("reached"), reached ? "done" : "todo", `${name} ${lang}: reached`);
      const said = wordsIn(lang)(`aiaic.money.status.${fa?.sending?.status}`, {
        rs: cardRupees(fa?.sending?.amount_inr),
      });
      assert.ok(html.includes(escHtml(said)), `${name} ${lang}: the send's own line "${said}"`);
    }
  }
  // a sale AIAIC collects, then pays her, with no link that fixed her money yet and no destination of hers: AIAIC's
  // real answer (record_buyer_portal_answers.py); her card shows and asks where her money goes
  const more = mineOf("buyer_farmer_mine_more_time") as AiaicMine & {
    collect_then_pay?: boolean;
    x_destination?: XDestination | null;
  };
  assert.equal(more.collect_then_pay, true, "AIAIC collects, then pays her (as it answered)");
  assert.equal(more.x_destination ?? null, null, "no destination of hers yet");
  const unfixed = more.orders.find((o) => {
    const fa = (o as { from_aiaic?: FromAiaic | null }).from_aiaic;
    return fa && !fa.fixed_by_link && o.order_state !== "cancelled";
  });
  assert.ok(unfixed, "the recording holds a sale no link fixed yet");
  assert.equal(needsDestination(unfixed, more), true, "her one thing to do: say where it goes");
  const html = inApp(moneyCardOf(more, unfixed));
  assert.ok(html.includes('data-testid="aiaic-from-aiaic"'), "her money's card shows");
  assert.ok(html.includes('data-testid="aiaic-destination-form"'), "with the form for it");
});

test("A54 AN-4 no screen of her sale names the earlier provider by its own words: no string or JSX text of the AIAIC components says it, any case, but AIAIC's codes listed here", () => {
  // AIAIC's code strings a component may hold that are never shown as words, each with why. None is held: her app holds
  // the earlier provider's name once, as a history row's value (`EARLIER`, aiaic-trade.ts), never in a component.
  const ALLOWED: Record<string, string> = {};
  for (const [code, why] of Object.entries(ALLOWED))
    assert.ok(/^[a-z_]+$/.test(code) && why.trim().length > 20, `${code}: a code, with its reason`);
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory()) walk(path.join(dir, e.name));
      else if (e.name.endsWith(".tsx")) files.push(path.join(dir, e.name));
  };
  walk(path.join(APP, "src", "components", "farm", "aiaic"));
  assert.ok(files.length >= 30, `only ${files.length} components`);
  let read = 0;
  const named: string[] = [];
  for (const file of files) {
    // the compiler's own reading: comments are no part of it; every string, template part and JSX text is
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf-8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const visit = (node: ts.Node): void => {
      if (
        ts.isStringLiteralLike(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node) ||
        ts.isJsxText(node)
      ) {
        read += 1;
        const text = node.text;
        if (EARLIER_NAMED.test(text) && !Object.hasOwn(ALLOWED, text)) {
          const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
          named.push(`${path.relative(APP, file)}:${line} ${JSON.stringify(text.trim())}`);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  assert.ok(read > 3000, `only ${read} strings read`);
  assert.deepEqual(named, [], "a component names the earlier provider in its own words");
});

test("A56 AN-6 a group sale asks her for her details only while AIAIC holds none of hers: every destination AIAIC holds is Cashfree's since its phase A, so one it sends is never asked again, whatever its provider says (re-derived 29 Nov 2026, lane A2b)", () => {
  // AIAIC's real answer: her group order, AIAIC collects then pays her, no destination of hers yet
  const mine = mineOf("connected_farmer_mine_journey");
  const order = mine.orders.find((o) => o.pool);
  assert.ok(order?.pool, "her group order");
  const offer = findOffer(mine, order.offer_id)?.offer ?? null;
  // her destination as AIAIC's Cashfree branch answers it (collect_mine_processing): given to Cashfree; and DERIVED in
  // memory, only its `provider` changed (the earlier provider's value, which AIAIC no longer holds since its 038)
  const cashfree = (mineOf("collect_mine_processing") as { x_destination?: XDestination | null })
    .x_destination;
  assert.ok(cashfree?.ready && cashfree.provider === "cashfree", "AIAIC's Cashfree destination");
  const earlier: XDestination = { ...cashfree, provider: EARLIER_NAME };
  const withDest = (dest: XDestination | null) => ({ ...mine, x_destination: dest }) as AiaicMine;
  const page = (dest: XDestination | null) =>
    inApp(
      createElement(GroupSaleSteps, {
        order,
        data: { mine: withDest(dest), cropNames: {}, districtNames: {} },
        group: groupView(order.pool as AiaicPool, offer, order),
        crop: "Onion",
        buyer: "A buyer",
        prices: {
          pricePerQ: order.price_per_q,
          amount: order.amount_inr,
          ask: null,
          mandi: null,
          reading: false,
        },
      }),
    );
  const asked = 'data-testid="aiaic-gs-give-destination"';
  assert.equal(needsDestination(order, withDest(null)), true, "no destination: asked");
  assert.ok(page(null).includes(asked), "no destination: the page asks");
  assert.equal(
    needsDestination(order, withDest(earlier)),
    false,
    "another provider's value: not asked again",
  );
  assert.ok(
    !page(earlier).includes(asked),
    "another provider's value: the page does not ask again",
  );
  assert.equal(needsDestination(order, withDest(cashfree)), false, "Cashfree's own: not asked");
  assert.ok(!page(cashfree).includes(asked), "Cashfree's own: the page does not ask");
  assert.equal(
    needsDestination({ ...order, order_state: "cancelled" }, withDest(earlier)),
    false,
    "never on a sale called off",
  );
});

test("A57 AN-7 each sale's card on the Payments page says AIAIC's send of her money in its own state, as her group sale's page does", () => {
  const data = (mine: AiaicMine) => ({ mine, cropNames: {}, districtNames: {} });
  const shown = 'data-testid="aiaic-payments-send"';
  // AIAIC's real answers (Cashfree stood in for): her send on its way, and reached her bank
  for (const [name, status] of [
    ["collect_mine_processing", "processing"],
    ["collect_mine_processed", "processed"],
  ] as const) {
    const mine = mineOf(name);
    const order = mine.orders[0] as AiaicOrder;
    const sending = (order as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending;
    assert.equal(sending?.status, status, `${name}: AIAIC's state`);
    assert.equal(order.money?.say ?? null, null, `${name}: AIAIC's money sentence is empty here`);
    for (const lang of LANGS) {
      const line = sendingLine(wordsIn(lang), order);
      assert.equal(
        line,
        wordsIn(lang)(`aiaic.money.status.${status}`, { rs: rupees(sending?.amount_inr) }),
        `${name} ${lang}: the send's own state`,
      );
      assert.equal(line, groupPaidWords(wordsIn(lang), order), "as her group sale's page says it");
      const html = inApp(createElement(EachSale, { data: data(mine) }), lang);
      const said = html.match(new RegExp(`${shown}>([^<]*)<`))?.[1];
      assert.equal(said, escHtml(line ?? "?"), `${name} ${lang}: on its card`);
    }
  }
  // the buyer paid and AIAIC sends nothing yet: no such line; a state with no words: none, never a key
  assert.ok(
    !inApp(createElement(EachSale, { data: data(mineOf("collect_mine_paid")) })).includes(shown),
  );
  const moving = mineOf("collect_mine_processing").orders[0] as AiaicOrder & {
    from_aiaic: FromAiaic;
  };
  const unheard = {
    ...moving,
    from_aiaic: {
      ...moving.from_aiaic,
      sending: { ...moving.from_aiaic.sending, status: "a_state_not_held" },
    },
  } as AiaicOrder;
  assert.equal(sendingLine(wordsIn("en"), unheard), null);
  assert.ok(
    sourceOf("AiaicPayments.tsx").includes("const sent = sendingLine(t, o);"),
    "EachSale says it",
  );
});

// ------------------------------- the re-check of 4 Nov 2026: what a payout form reads and shows, held as the form holds it

/**
 * A payout form's scan as the page holds it, with nothing leaving this machine. The scan is asked through the REAL
 * `scanFirst` server function (aiaic-account.functions.ts: its own validator, then its own handler over this server's
 * `scanRead`), run in this process (`askScanFirst`: one function middleware stands in for Start's RPC round trip, which
 * only the Vite plugin builds), exactly as the shared hook's `useServerFn(scanFirst)` calls it; so the crisis outcome
 * the reducer and the selector are handed is the real function's. Every `/safety/check` it asks goes to `fetch`, which
 * is replaced here: answered by AIAIC's recorded crisis answer (`reply`; its middleware answers every route in this one
 * shape), a clean read, or nothing at all (`"unreachable"`). The form's state is kept as React's `useReducer` keeps it,
 * through the hook's own reducer (`scanReducer`), and what the hook hands the form at each render is `formScan`'s.
 * `texts`: what each scan was asked to read; `scanningWhenAsked`: whether the form said it was asking at the moment it
 * asked.
 */
function scanBench() {
  const realFetch = globalThis.fetch;
  const bench = {
    reply: answer<Record<string, unknown>>("safety_check_crisis") as
      Record<string, unknown> | "unreachable",
    texts: [] as string[],
    scanningWhenAsked: [] as boolean[],
    /** what a whole press did, in order (`pressForm`): "scan" each time the scan is asked, "give" when her form goes */
    order: [] as string[],
    state: SCAN_START,
  };
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    assert.equal(new URL(String(url)).pathname, "/safety/check", "only the scan is asked");
    bench.texts.push((JSON.parse(String(init?.body)) as { text: string }).text);
    bench.order.push("scan");
    if (bench.reply === "unreachable") throw new TypeError("fetch failed");
    return new Response(JSON.stringify(bench.reply), { status: 200 });
  }) as typeof fetch;
  // the real `scanFirst` server function (aiaic-account.functions.ts), in this process: no copy of its handler
  const ask: AskTheScan = async (q) => {
    bench.scanningWhenAsked.push(bench.state.scanning);
    return askScanFirst(q);
  };
  const dispatch = (event: ScanEvent) => {
    bench.state = scanReducer(bench.state, event);
  };
  /** What the hook hands the form at this render. */
  const handed = (): FormScan => formScan(bench.state, dispatch, ask);
  /** One press her payout form makes when this phone would refuse it: its own problem cleared, the scan reset, her
   * words read first; then what the form shows (`problemShown`), rendered where it shows it. */
  const press = async (words: string, lang: (typeof LANGS)[number], refusal: string) => {
    const said: { problem: AiaicProblem | null } = { problem: null };
    bench.texts.length = 0;
    bench.scanningWhenAsked.length = 0;
    handed().reset();
    await handed().refuse(words, lang, refusal, (code) => {
      said.problem = problem(code);
    });
    const shown = problemShown(handed(), said.problem);
    return {
      said: said.problem,
      html: shown ? inApp(createElement(ProblemCard, { problem: shown }), lang) : "",
    };
  };
  /** One whole press of Save as her payout form wires it (`pressDestination`, handed `refuse`, `readFirst`
   * and `give` as the form hands them): `order` says what happened, in order (each scan asked, her form given), and her
   * form is never sent anywhere; then what the form shows (`problemShown`), rendered. */
  const pressForm = async (
    lang: (typeof LANGS)[number],
    run: (wired: PressRun) => Promise<void>,
  ) => {
    const said: { problem: AiaicProblem | null } = { problem: null };
    bench.texts.length = 0;
    bench.scanningWhenAsked.length = 0;
    bench.order.length = 0;
    const give = async () => {
      bench.order.push("give");
    };
    handed().reset();
    await run({
      refuse: (words, refusal) =>
        handed().refuse(words, lang, refusal, (code) => {
          said.problem = problem(code);
        }),
      readFirst: (words) => handed().readFirst(words, lang, give),
      give,
    });
    const shown = problemShown(handed(), said.problem);
    return {
      said: said.problem,
      order: [...bench.order],
      html: shown ? inApp(createElement(ProblemCard, { problem: shown }), lang) : "",
    };
  };
  const restore = () => {
    globalThis.fetch = realFetch;
  };
  return { bench, handed, press, pressForm, restore };
}

/** What a form shows after a crisis: AIAIC's crisis card alone, with its three helplines, and no refusal of this phone. */
function crisisCardOnly(
  html: string,
  lang: (typeof LANGS)[number],
  refusal: string,
  what: string,
): void {
  assert.ok(html.includes("data-crisis"), `${what}: the crisis card`);
  for (const phone of HELPLINES) assert.ok(html.includes(phone), `${what}: helpline ${phone}`);
  assert.equal(html.split('role="alert"').length - 1, 1, `${what}: one card, the crisis card`);
  // the refusal's own line, where it is said as a card
  const line = DICTS[lang][`aiaic.refused.${refusal}`];
  if (line) assert.ok(!html.includes(escHtml(line)), `${what}: no refusal`);
}

test("A58 RC-1 RC2-1 the crisis card a payout form shows is its scan's own state: AIAIC's recorded crisis answer, through the real scanFirst server function, the hook's own reducer and behaviour, shows the helplines and no refusal; a clean read says the refusal; a new press clears the card", async () => {
  const { bench, handed, press, restore } = scanBench();
  try {
    // what every form's scan is handed comes from the REAL server function (the re-check, RC2-1): AIAIC's recorded crisis
    // answer as its crisis, with AIAIC's helplines; a clean read as clean; a scan that cannot be asked as not read
    const real = await askScanFirst({ data: { text: CRISIS_HI, lang: "hi" } });
    assert.deepEqual(
      bench.texts,
      [CRISIS_HI],
      "the real function asked AIAIC's scan, once, with her words",
    );
    assert.equal(real.ok ? "ok" : real.code, "crisis", "the real function: a crisis");
    assert.deepEqual(
      !real.ok ? real.crisis?.helplines.map((h) => h.phone) : null,
      HELPLINES,
      "the real function: AIAIC's own helplines",
    );
    bench.reply = { distress: false };
    assert.deepEqual(await askScanFirst({ data: { text: "सुनीता पाटील", lang: "mr" } }), {
      ok: true,
    });
    bench.reply = "unreachable";
    assert.deepEqual(await askScanFirst({ data: { text: CRISIS_HI, lang: "hi" } }), {
      ok: false,
      code: "scan_not_read",
    });
    // its own validator runs: more than AIAIC's scan takes is refused before anything is asked
    bench.texts.length = 0;
    await assert.rejects(
      askScanFirst({ data: { text: "x".repeat(2001), lang: "en" } }),
      "the real function's validator",
    );
    assert.deepEqual(bench.texts, [], "the validator refused it: nothing asked");
    bench.reply = answer<Record<string, unknown>>("safety_check_crisis");
    for (const [words, lang] of [
      [CRISIS_HI, "hi"],
      [CRISIS_MR, "mr"],
    ] as const) {
      // the Cashfree form: her crisis in the name box, the account and IFSC full or empty, ticked or not
      for (const boxes of [TEST_BANK, { account: "", ifsc: "" }])
        for (const agreed of [true, false]) {
          const typed: DestinationTyped = {
            kind: "bank_account",
            upi: "",
            name: words,
            ...boxes,
            agreed,
            notice: true,
          };
          const what = `${lang}, account and IFSC ${boxes.account ? "filled" : "empty"}, ticked ${agreed}`;
          const refusal = destinationRefusal(typed);
          assert.ok(refusal, `${what}: this phone would refuse it`);
          const { said, html } = await press(destinationWords(typed), lang, refusal);
          assert.deepEqual(bench.texts, [words], `${what}: her words read first, and nothing else`);
          assert.deepEqual(
            bench.scanningWhenAsked,
            [true],
            `${what}: Save waits while it is asked`,
          );
          const now = handed();
          assert.equal(now.inCrisis, true, `${what}: the form's state is the crisis`);
          assert.equal(now.scanning, false, `${what}: the scan is no longer asked`);
          assert.deepEqual(
            now.crisis?.helplines.map((h) => h.phone),
            HELPLINES,
            `${what}: AIAIC's own helplines are kept`,
          );
          assert.equal(said, null, `${what}: no refusal said`);
          crisisCardOnly(html, lang, refusal, what);
        }
    }
    // a clean read: the refusal in its own words, and the last press's crisis card is gone (a new press resets it)
    assert.equal(handed().inCrisis, true, "the last press was a crisis");
    bench.reply = { distress: false };
    const own: DestinationTyped = {
      kind: "bank_account",
      upi: "",
      name: "सुनीता पाटील",
      ...TEST_BANK,
      agreed: true,
      notice: true,
    };
    for (const lang of LANGS) {
      const refusal = destinationRefusal(own) ?? "";
      const { said, html } = await press(destinationWords(own), lang, refusal);
      assert.deepEqual(bench.texts, ["सुनीता पाटील"], `${lang}: read first`);
      assert.equal(said?.code, "account_name_letters_only", `${lang}: then refused`);
      assert.equal(handed().inCrisis, false, `${lang}: no crisis now`);
      assert.ok(!html.includes("data-crisis"), `${lang}: no crisis card`);
      assert.ok(
        html.includes(escHtml(DICTS[lang]["aiaic.refused.account_name_letters_only"] ?? "?")),
        `${lang}: the refusal in its own words`,
      );
    }
    // a scan that cannot be asked: the refusal is still said, never a crisis card, and Save does not wait for ever
    bench.reply = "unreachable";
    const lost = await press(CRISIS_HI, "hi", "account_name_letters_only");
    assert.equal(lost.said?.code, "account_name_letters_only");
    assert.equal(handed().scanning, false);
    assert.ok(!lost.html.includes("data-crisis"));
    // nothing typed: nothing is asked, and the refusal is said
    const blank = await press("   ", "en", "payout_consent_required");
    assert.deepEqual(bench.texts, [], "nothing typed: nothing asked");
    assert.equal(blank.said?.code, "payout_consent_required");
  } finally {
    restore();
  }
  // the reducer itself: a crisis raises the state with AIAIC's card; a reset drops it; nothing else changes it
  const card = { answer: null, message: null, helplines: [{ name: "Tele-MANAS", phone: "14416" }] };
  const raised = scanReducer(SCAN_START, { type: "crisis", crisis: card });
  assert.deepEqual(raised, { inCrisis: true, crisis: card, scanning: false });
  assert.deepEqual(scanReducer(raised, { type: "reset" }), SCAN_START);
  assert.equal(
    scanReducer(SCAN_START, { type: "reset" }),
    SCAN_START,
    "nothing to drop: the same state",
  );
  assert.equal(
    scanReducer(SCAN_START, { type: "asked" }),
    SCAN_START,
    "not asking: the same state",
  );
  assert.equal(problemShown(SCAN_START, null), null);
  assert.equal(
    problemShown(raised, problem("pan"))?.code,
    "crisis",
    "the crisis card before the form's own",
  );
  // the hook IS these parts: the reducer's state from React, formScan's behaviour, nothing else; rendered in the app, it
  // hands the form the scan's starting state
  const scanSource = fs.readFileSync(path.join(APP, "src", "lib", "aiaic-scan.ts"), "utf-8");
  const hook = scanSource.slice(scanSource.indexOf("export function useScanBeforeRefusing"));
  assert.equal(
    hook.replace(/\s+/g, " ").trim(),
    "export function useScanBeforeRefusing(): FormScan { const ask = useServerFn(scanFirst); const [state, dispatch] = useReducer(scanReducer, SCAN_START); return formScan(state, dispatch, ask); }",
    "the hook is the reducer's state and formScan's behaviour, nothing else",
  );
  const first: { scan: FormScan | null } = { scan: null };
  const Probe = () => {
    first.scan = useScanBeforeRefusing();
    return null;
  };
  inApp(createElement(Probe));
  assert.ok(first.scan, "the hook ran in the app's tree");
  const { refuse, readFirst, reset, ...state } = first.scan;
  assert.deepEqual(state, SCAN_START, "it starts with no crisis and no scan asked");
  assert.ok(
    typeof refuse === "function" && typeof readFirst === "function" && typeof reset === "function",
  );
  // her payout form shows what problemShown gives, and only that, where its problem shows
  for (const file of ["FromAiaicCard.tsx"]) {
    const form = sourceOf(file);
    assert.ok(form.includes("const scan = useScanBeforeRefusing();"), `${file}: the shared hook`);
    assert.ok(form.includes("const shown = problemShown(scan, problem);"), `${file}: problemShown`);
    assert.ok(form.includes("{shown ? <ProblemCard problem={shown} /> : null}"), `${file}: shown`);
    assert.ok(!form.includes("scan.inCrisis"), `${file}: no second reading of the crisis state`);
  }
});

test("A59 RC-2 the bank name's hint never depends on what she typed: one element by the name box, every attribute a fixed string or the box's own id, its only words the hint's own line (re-derived for the step kit, 29 Nov 2026, lane A2b)", () => {
  // the form hands the kit the hint as a fixed line (R08 made its class follow the form's state): the name box's `hint`
  // (in `destinationBoxes`, src/lib/aiaic-dest-steps.ts) is t("aiaic.dest.name_rule"); no other box, and nothing in the
  // form's own file, has one
  const hintsIn = (rel: string) => {
    const file = path.join(APP, rel);
    const source = ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf-8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const hints: string[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isPropertyAssignment(node) && node.name.getText(source) === "hint")
        hints.push(node.initializer.getText(source));
      ts.forEachChild(node, visit);
    };
    visit(source);
    return hints;
  };
  assert.deepEqual(
    hintsIn("src/lib/aiaic-dest-steps.ts"),
    ['t("aiaic.dest.name_rule")'],
    "one hint, the name rule's own line",
  );
  assert.deepEqual(
    hintsIn("src/components/farm/aiaic/FromAiaicCard.tsx"),
    [],
    "none in the form's own file",
  );
  // the kit draws a box's hint as one element: the box's own id, a fixed class (plain, never red), its only words the hint,
  // shown whenever the box has one (never on what she typed), and the box names it
  const kit = kitSource();
  const boxStep = kit.part("BoxStep");
  const els = kit
    .elementsOf(boxStep, "p")
    .filter((p) => (kit.attrOf(p, "id")?.initializer?.getText(kit.source) ?? "").includes("-hint"));
  assert.equal(els.length, 1, "one hint element");
  const el = els[0] as ts.JsxOpeningElement;
  for (const a of el.attributes.properties) {
    assert.ok(ts.isJsxAttribute(a), "nothing spread onto the hint");
    const name = a.name.getText(kit.source);
    const init = a.initializer;
    assert.ok(
      (init !== undefined && ts.isStringLiteral(init)) ||
        (name === "id" && init?.getText(kit.source) === "{`${id}-hint`}"),
      `${name}: a fixed string, or the box's own id`,
    );
  }
  const cls = kit.attrOf(el, "className")?.initializer;
  assert.ok(
    cls &&
      ts.isStringLiteral(cls) &&
      cls.text.includes("text-muted-foreground") &&
      !/destructive|danger|red-/.test(cls.text),
    "plain, never red",
  );
  assert.equal(kit.attrOf(el, "aria-invalid"), undefined, "never marked wrong");
  const jsx = el.parent;
  assert.ok(ts.isJsxElement(jsx), "the hint's element");
  const kids = jsx.children.filter((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces));
  assert.equal(kids.length, 1, "one child");
  const only = kids[0];
  assert.ok(
    only && ts.isJsxExpression(only) && only.expression?.getText(kit.source) === "b.hint",
    "its only words, the hint",
  );
  let p: ts.Node = jsx;
  while (p.parent && !ts.isConditionalExpression(p.parent)) p = p.parent;
  const shownWhen = p.parent;
  assert.ok(
    shownWhen &&
      ts.isConditionalExpression(shownWhen) &&
      shownWhen.condition.getText(kit.source) === "b.hint",
    "shown whenever the box has a hint",
  );
  assert.ok(
    kit.flat(boxStep).includes('[b.hint?`${id}-hint`:"",err?`${id}-error`:""]'),
    "the box names its hint",
  );
});

test("A60 RC-3 RC2-4 words typed in her account or IFSC box reach the distress scan before any refusal, on her payout form; no digit typed in either box (an account number typed in the IFSC box too), and no well-formed IFSC, ever goes to the scan", async () => {
  // what her bank boxes hold that cannot be her bank's details, and only that
  assert.deepEqual(
    bankBoxWords(TEST_BANK.account, TEST_BANK.ifsc),
    [],
    "a well-formed account and IFSC",
  );
  assert.deepEqual(
    bankBoxWords("0262 9180-0001 191", " yesb0000262 "),
    [],
    "typed apart, small letters",
  );
  assert.deepEqual(bankBoxWords("०२६२ ९१८० ०००१ १९१", ""), [], "Devanagari digits are digits");
  assert.deepEqual(
    bankBoxWords(CRISIS_HI, ""),
    [CRISIS_HI],
    "her words in the account box, as typed",
  );
  assert.deepEqual(
    bankBoxWords(`${TEST_BANK.account} ${CRISIS_MR} 42`, ""),
    [CRISIS_MR],
    "her words, never the digits beside them",
  );
  assert.deepEqual(bankBoxWords("", CRISIS_MR), [CRISIS_MR], "her words in the IFSC box");
  // the IFSC box read as the account box is (the re-check, RC2-4): an IFSC not in its shape without its digits; a
  // well-formed one never; an account number typed in it never, however it is typed
  assert.deepEqual(bankBoxWords("", "YESB000026"), ["YESB"]);
  for (const typed of [
    TEST_BANK.account,
    "000123456789",
    "0262 9180-0001 191",
    "०२६२ ९१८० ०००१ १९१",
    ` ${TEST_BANK.account} `,
  ])
    assert.deepEqual(bankBoxWords("", typed), [], `"${typed}" in the IFSC box: nothing read`);
  assert.deepEqual(
    bankBoxWords("", `${CRISIS_MR} 42`),
    [CRISIS_MR],
    "her words in the IFSC box, never the digits beside them",
  );
  // the box upper-cases what she types: her words go to the scan so, with their spaces
  assert.deepEqual(bankBoxWords("", CRISIS_EN.toUpperCase()), [CRISIS_EN.toUpperCase()]);
  assert.deepEqual(bankBoxWords(undefined, undefined), []);
  // Save opens on words in either box (no rule of this phone keeps them from the scan), never on digits alone
  const empty: DestinationTyped = {
    kind: "bank_account",
    upi: "",
    name: "",
    account: "",
    ifsc: "",
    agreed: false,
    notice: true,
  };
  assert.equal(destinationSaveOpen({ ...empty, account: CRISIS_HI }), true, "the account box");
  assert.equal(destinationSaveOpen({ ...empty, ifsc: CRISIS_MR }), true, "the IFSC box");
  assert.equal(destinationSaveOpen({ ...empty, ...TEST_BANK }), false, "an account and an IFSC");
  // the account's length is counted as AIAIC gets it, its spaces left out
  const complete: DestinationTyped = {
    kind: "bank_account",
    upi: "",
    name: "Recording Farmer",
    ...TEST_BANK,
    agreed: true,
    notice: true,
  };
  assert.equal(destinationRefusal(complete), null);
  assert.equal(destinationRefusal({ ...complete, account: "0262 9180 0001 191" }), null, "apart");
  assert.equal(destinationRefusal({ ...complete, account: "1 2 3 4" }), "account_number_not_valid");
  // a press with her words in each box: read first with the name, never the bank's own details
  const { bench, press, pressForm, restore } = scanBench();
  try {
    for (const [words, lang] of [
      [CRISIS_HI, "hi"],
      [CRISIS_MR, "mr"],
    ] as const) {
      const cashfree: [string, DestinationTyped][] = [
        ["the account box, no IFSC", { ...complete, account: words, ifsc: "" }],
        ["the account box, not ticked", { ...complete, account: words, agreed: false }],
        ["the IFSC box, the account filled", { ...complete, ifsc: words }],
        ["the IFSC box, no account", { ...complete, ifsc: words, account: "" }],
      ];
      for (const [where, typed] of cashfree) {
        const what = `${lang} ${where}`;
        const refusal = destinationRefusal(typed);
        assert.ok(refusal, `${what}: this phone would refuse it`);
        const { said, html } = await press(destinationWords(typed), lang, refusal);
        assert.deepEqual(bench.texts, [`Recording Farmer. ${words}`], `${what}: read first`);
        assert.equal(said, null, `${what}: no refusal said`);
        crisisCardOnly(html, lang, refusal, what);
      }
    }
    // AIAIC's English phrase in the IFSC box, upper-cased by the box: read first with its spaces
    const loud = CRISIS_EN.toUpperCase();
    const cfLoud = await pressForm("en", (run) =>
      pressDestination({ ...complete, ifsc: loud }, run),
    );
    assert.deepEqual(bench.texts, [`Recording Farmer. ${loud}`], "Cashfree's IFSC box: read first");
    assert.deepEqual(cfLoud.order, ["scan"]);
    crisisCardOnly(cfLoud.html, "en", "ifsc_not_valid", "Cashfree's IFSC box");
    // not a crisis: an IFSC not in its shape is read without its digits, then refused in its own words
    bench.reply = { distress: false };
    const typo = { ...complete, ifsc: "YESB000026" };
    const { said } = await press(destinationWords(typo), "en", destinationRefusal(typo) ?? "");
    assert.deepEqual(bench.texts, ["Recording Farmer. YESB"]);
    assert.equal(said?.code, "ifsc_not_valid");
    // an account number typed in the IFSC box (the re-check's cases, RC2-4): refused after the scan, which reads her
    // name and never the number
    const mistyped: [string, DestinationTyped, string, string][] = [
      [
        "the account number in the IFSC box, the account box empty",
        { ...complete, account: "", ifsc: TEST_BANK.account },
        "Recording Farmer",
        "account_number_not_valid",
      ],
      [
        "the account number in both boxes",
        { ...complete, ifsc: TEST_BANK.account },
        "Recording Farmer",
        "ifsc_not_valid",
      ],
      [
        "the IFSC in the account box, the account number in the IFSC box",
        { ...complete, account: TEST_BANK.ifsc, ifsc: TEST_BANK.account },
        "Recording Farmer. YESB",
        "ifsc_not_valid",
      ],
    ];
    for (const [where, typed, read, code] of mistyped) {
      const r = await pressForm("en", (run) => pressDestination(typed, run));
      assert.deepEqual(bench.texts, [read], `Cashfree, ${where}: no digit of hers read`);
      assert.deepEqual(r.order, ["scan"], `Cashfree, ${where}: read first, never given`);
      assert.equal(r.said?.code, code, `Cashfree, ${where}: then refused`);
    }
  } finally {
    restore();
  }
  // the boxes keep what she types: the account box its spaces (AIAIC gets the number without them), no IFSC box cut at 11
  // (since 29 Nov 2026 her boxes are the kit's: its box keeps what she types and hands it to the form's `keep`, which keeps
  // it as typed; A62 holds both)
  const card = sourceOf("FromAiaicCard.tsx");
  assert.ok(card.includes('else if (box === "account") setAccount(text);'), "the account box");
  assert.ok(card.includes('account_number: account.replace(/\\s/g, ""),'), "AIAIC's number");
  assert.ok(!card.includes("maxLength"), "no box cuts what she types");
});

test("A61 RC2-1 every page that takes the shared scan shows its crisis card on the scan's own state: a payout form through problemShown, every other page by a crisis branch that opens on inCrisis alone and shows AIAIC's card", () => {
  // the compiler's reading of every file under src/ that takes the hook (the re-check's S06 and S07: a page whose crisis
  // branch stopped reading the hook's state passed every suite)
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory()) walk(path.join(dir, e.name));
      else if (/\.tsx?$/.test(e.name)) files.push(path.join(dir, e.name));
  };
  walk(path.join(APP, "src"));
  // the `||` operands of a condition, its parentheses left out
  const operands = (e: ts.Expression): ts.Expression[] => {
    while (ts.isParenthesizedExpression(e)) e = e.expression;
    return ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.BarBarToken
      ? [...operands(e.left), ...operands(e.right)]
      : [e];
  };
  const reads = (e: ts.Node, v: string, field: string) =>
    ts.isPropertyAccessExpression(e) &&
    ts.isIdentifier(e.expression) &&
    e.expression.text === v &&
    e.name.text === field;
  const within = (root: ts.Node, found: (n: ts.Node) => boolean): boolean => {
    let hit = false;
    const visit = (n: ts.Node): void => {
      if (hit) return;
      if (found(n)) hit = true;
      else ts.forEachChild(n, visit);
    };
    visit(root);
    return hit;
  };
  const users: string[] = [];
  for (const file of files) {
    const text = fs.readFileSync(file, "utf-8");
    if (!text.includes("useScanBeforeRefusing")) continue;
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const takers: string[] = [];
    const branches: ts.IfStatement[] = [];
    const selected: string[] = [];
    const visit = (node: ts.Node): void => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.initializer &&
        ts.isCallExpression(node.initializer) &&
        node.initializer.expression.getText(source) === "useScanBeforeRefusing"
      )
        takers.push(node.name.text);
      if (ts.isIfStatement(node)) branches.push(node);
      if (
        ts.isCallExpression(node) &&
        node.expression.getText(source) === "problemShown" &&
        node.arguments[0] &&
        ts.isIdentifier(node.arguments[0])
      )
        selected.push(node.arguments[0].text);
      ts.forEachChild(node, visit);
    };
    visit(source);
    const name = path.relative(APP, file).replaceAll("\\", "/");
    for (const v of takers) {
      users.push(name);
      if (selected.includes(v)) continue; // a payout form: problemShown, crisis first (A58)
      const crisisBranch = branches.some(
        (b) =>
          operands(b.expression).some((o) => reads(o, v, "inCrisis")) &&
          within(b.thenStatement, (n) => reads(n, v, "crisis")) &&
          within(
            b.thenStatement,
            (n) =>
              ((ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) &&
                n.tagName.getText(source).includes("Crisis")) ||
              (ts.isCallExpression(n) &&
                n.expression.getText(source) === "problem" &&
                n.arguments[0] !== undefined &&
                ts.isStringLiteral(n.arguments[0]) &&
                n.arguments[0].text === "crisis"),
          ),
      );
      assert.ok(
        crisisBranch,
        `${name}: a crisis branch that opens on ${v}.inCrisis alone and shows AIAIC's card with ${v}.crisis`,
      );
    }
  }
  // every page that takes the hook today was read
  for (const page of [
    "src/components/farm/aiaic/FromAiaicCard.tsx",
    // 29 Nov 2026 (lane A2b): her trip's steps (a real trip's phone box, every press)
    "src/components/farm/aiaic/TripSteps.tsx",
    // 4 Dec 2026 (lane A4): her contact choice's number box (anything but her mobile number is read first)
    "src/components/farm/aiaic/ContactCard.tsx",
    "src/lib/aiaic-heard.ts",
    "src/routes/help.index.tsx",
    "src/routes/register.tsx",
    "src/routes/signin.tsx",
    "src/routes/storage.tsx",
  ])
    assert.ok(users.includes(page), `${page}: read`);
});

/**
 * A PAYOUT FORM AS THE TYPESCRIPT COMPILER READS IT (A62, A64), each name resolved by its checker: the form's component,
 * every node of its body, its own names (its state, what it makes, its press handlers) by their declarations, its press
 * handlers (`send` and `give`; `send` is her press), and Save. SINCE 29 NOV 2026 (lane A2b, item 2: her details on the step
 * kit) Save is the kit's check step whose one press is her `send` (`<CheckStep onPress={send}>`), with its `pending`, the
 * one thing her press may wait on; the boxes she types in are the kit's (`<BoxStep boxes={boxes}>`).
 */
function compiledForm(form: { file: string; component: string }) {
  const file = path.join(APP, "src", "components", "farm", "aiaic", form.file);
  const options: ts.CompilerOptions = {
    jsx: ts.JsxEmit.ReactJSX,
    noResolve: true,
    noLib: true,
    types: [],
  };
  const program = ts.createProgram([file], options, ts.createCompilerHost(options, true));
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  assert.ok(source, form.file);
  const at = (n: ts.Node) =>
    `${form.file}:${source.getLineAndCharacterOfPosition(n.getStart(source)).line + 1}`;
  const all: ts.Node[] = [];
  const collect = (n: ts.Node): void => {
    all.push(n);
    ts.forEachChild(n, collect);
  };
  collect(source);
  const component = all.find(
    (n): n is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(n) && n.name?.text === form.component,
  );
  assert.ok(component?.body, `${form.file}: ${form.component}`);
  const body = component.body;
  const inside = (n: ts.Node, container: ts.Node) => {
    for (let p: ts.Node | undefined = n; p; p = p.parent) if (p === container) return true;
    return false;
  };
  const ownerOf = (n: ts.Node) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return p;
    return undefined;
  };
  const nodes = all.filter((n) => inside(n, body));
  const symbolOf = (id: ts.Identifier) =>
    ts.isShorthandPropertyAssignment(id.parent) && id.parent.name === id
      ? checker.getShorthandAssignmentValueSymbol(id.parent)
      : checker.getSymbolAtLocation(id);
  // the component's own names (its state, what it makes, its press handlers), by their declarations
  const own = new Map<string, { symbol: ts.Symbol; decl: ts.Node }>();
  for (const n of nodes)
    if (
      (ts.isVariableDeclaration(n) || ts.isBindingElement(n)) &&
      ts.isIdentifier(n.name) &&
      ownerOf(n) === component
    ) {
      const s = checker.getSymbolAtLocation(n.name);
      if (s) own.set(n.name.text, { symbol: s, decl: n });
    }
  const refs = (s: ts.Symbol) =>
    nodes.filter(
      (n): n is ts.Identifier =>
        ts.isIdentifier(n) &&
        !(
          (ts.isVariableDeclaration(n.parent) || ts.isBindingElement(n.parent)) &&
          n.parent.name === n
        ) &&
        symbolOf(n) === s,
    );
  const tagOf = (el: ts.JsxOpeningLikeElement) => el.tagName.getText(source);
  const attrOf = (el: ts.JsxOpeningLikeElement, name: string) =>
    el.attributes.properties.find(
      (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && a.name.getText(source) === name,
    );
  // the attribute a node sits in, and its element
  const attrAround = (n: ts.Node) => {
    for (let p = n.parent; p && p !== body; p = p.parent) {
      if (ts.isJsxAttribute(p)) return p;
      if (ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p) || ts.isJsxFragment(p)) return null;
    }
    return null;
  };
  const elementOf = (a: ts.JsxAttribute) => a.parent.parent;
  // her press (the form has those of these it declares)
  const PRESS = ["send", "give"];
  const presses = PRESS.filter((p) => own.has(p)).map((p) => {
    const d = own.get(p)?.decl;
    assert.ok(
      d && ts.isVariableDeclaration(d) && d.initializer && ts.isArrowFunction(d.initializer),
      `${form.file}: ${p} is a press handler`,
    );
    return { name: p, symbol: own.get(p)?.symbol, body: d.initializer };
  });
  assert.ok(
    presses.some((p) => p.name === "send"),
    `${form.file}: her press`,
  );
  const inPress = (n: ts.Node) => presses.some((p) => inside(n, p.body));
  // Save: the kit's check step her press runs from (`onPress={send}`, her press itself, nothing around it)
  const send = own.get("send")?.symbol;
  const isSend = (a: ts.JsxAttribute | undefined) => {
    const e =
      a?.initializer && ts.isJsxExpression(a.initializer) ? a.initializer.expression : undefined;
    return e !== undefined && ts.isIdentifier(e) && symbolOf(e) === send;
  };
  const elements = nodes.filter(
    (n): n is ts.JsxOpeningLikeElement =>
      ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n),
  );
  const saves = elements.filter((n) => tagOf(n) === "CheckStep" && isSend(attrOf(n, "onPress")));
  assert.equal(saves.length, 1, `${form.file}: one Save (the check step's press)`);
  const save = saves[0] as ts.JsxOpeningLikeElement;
  const saveOpen = attrOf(save, "pending");
  assert.ok(saveOpen, `${form.file}: what Save waits on`);
  return {
    source,
    checker,
    at,
    all,
    component,
    body,
    nodes,
    elements,
    inside,
    ownerOf,
    symbolOf,
    own,
    refs,
    tagOf,
    attrOf,
    attrAround,
    elementOf,
    presses,
    inPress,
    save,
    saveOpen,
  };
}

/** The step kit's own source, as the compiler reads it (A62, A64): its parts' functions by name. */
function kitSource() {
  const file = path.join(APP, "src", "components", "farm", "aiaic", "kit", "StepFlow.tsx");
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf-8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const all: ts.Node[] = [];
  const collect = (n: ts.Node): void => {
    all.push(n);
    ts.forEachChild(n, collect);
  };
  collect(source);
  const part = (name: string) => {
    const f = all.find(
      (n): n is ts.FunctionDeclaration => ts.isFunctionDeclaration(n) && n.name?.text === name,
    );
    assert.ok(f?.body, `the kit's ${name}`);
    return f;
  };
  const inside = (n: ts.Node, container: ts.Node) => {
    for (let p: ts.Node | undefined = n; p; p = p.parent) if (p === container) return true;
    return false;
  };
  const elementsOf = (f: ts.Node, tag: string) =>
    all.filter(
      (n): n is ts.JsxOpeningLikeElement =>
        (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) &&
        n.tagName.getText(source) === tag &&
        inside(n, f),
    );
  const attrOf = (el: ts.JsxOpeningLikeElement, name: string) =>
    el.attributes.properties.find(
      (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && a.name.getText(source) === name,
    );
  // a node's text, its comments and white space left out
  const flat = (n: ts.Node) =>
    n
      .getText(source)
      .replace(/\/\/[^\n]*\n/g, "")
      .replace(/\s+/g, "");
  return { source, all, part, inside, elementsOf, attrOf, flat };
}

test("A62 RC2-2 RC3-1 RC3-2 nothing on her payout form says a refusal while she types: what she types is read only by its own box, the check and the press, each box only keeps it, nothing else of the form's changes while she types, and a refusal shows only through what her press left (re-derived for the step kit, 29 Nov 2026, lane A2b)", () => {
  // the form as the TypeScript compiler reads it (`compiledForm`), names resolved by its checker (the re-check's S08: a
  // red refusal line under the name box while she types; S09: the name's label turning red; X06 and X07: the name box's
  // onChange also setting a validity message of the browser's, or a red line of its own; each passed every suite). Since
  // 29 Nov 2026 her boxes are the step kit's (`destinationBoxes` on a `BoxStep`), so the same rules are held over the
  // form AND over the kit's box
  const form = { file: "FromAiaicCard.tsx", component: "DestinationForm" };
  const TYPED = ["upi", "name", "account", "ifsc"];
  const {
    source,
    checker,
    at,
    component,
    body,
    nodes,
    elements,
    inside,
    ownerOf,
    symbolOf,
    own,
    refs,
    tagOf,
    attrOf,
    attrAround,
    elementOf,
    presses,
    inPress,
  } = compiledForm(form);
  const flat = (n: ts.Node) => n.getText(source).replace(/\s+/g, "");
  const shownOnPage = (n: ts.Node) => {
    for (let p = n.parent; p && p !== body; p = p.parent)
      if (ts.isJsxExpression(p) && (ts.isJsxElement(p.parent) || ts.isJsxFragment(p.parent)))
        return true;
    return false;
  };
  const inAttr = (n: ts.Node, tag: string, name: string) => {
    const a = attrAround(n);
    return a !== null && a.name.getText(source) === name && tagOf(elementOf(a)) === tag;
  };
  // 1. what she typed, and anything made from it, read only by her press, her boxes as the kit is handed them (each the
  // property of its own name in `destinationBoxes`' last argument; `boxes` read only by the BoxStep's `boxes`) and the
  // check (`parts`, made from `typed`, read only by the CheckStep's `parts`: drawn at the last step, after her Continue)
  const tracked = new Map<ts.Symbol, string>();
  for (const v of TYPED) {
    const s = own.get(v)?.symbol;
    assert.ok(s, `${form.file}: the box ${v}`);
    tracked.set(s, v);
  }
  const typedSymbols = new Set(tracked.keys());
  const queue = [...tracked.keys()];
  const handed: string[] = [];
  const made: string[] = [];
  const wrong: string[] = [];
  for (let s = queue.shift(); s; s = queue.shift()) {
    const v = tracked.get(s) ?? "?";
    for (const r of refs(s)) {
      if (inPress(r)) continue;
      if (
        typedSymbols.has(s) &&
        ts.isShorthandPropertyAssignment(r.parent) &&
        r.parent.name === r &&
        ts.isObjectLiteralExpression(r.parent.parent) &&
        ts.isCallExpression(r.parent.parent.parent) &&
        r.parent.parent.parent.expression.getText(source) === "destinationBoxes" &&
        r.parent.parent.parent.arguments[2] === r.parent.parent
      )
        handed.push(v);
      const attr = attrAround(r);
      if (attr) {
        if (v === "boxes" && inAttr(r, "BoxStep", "boxes")) continue; // her boxes, drawn by the kit
        if (v === "parts" && inAttr(r, "CheckStep", "parts")) continue; // the check, after her Continue
        wrong.push(
          `${at(r)} ${v} read by the ${attr.name.getText(source)} of a <${tagOf(elementOf(attr))}>`,
        );
        continue;
      }
      if (shownOnPage(r)) {
        wrong.push(`${at(r)} ${v} read by what the page shows (JSX text)`);
        continue;
      }
      // made from what she typed: the name it is made into is read by the same rules
      let into: ts.VariableDeclaration | undefined;
      for (let p = r.parent; p && p !== body && !into; p = p.parent)
        if (
          ts.isVariableDeclaration(p) &&
          ownerOf(p) === component &&
          ts.isIdentifier(p.name) &&
          p.initializer &&
          inside(r, p.initializer)
        )
          into = p;
      const m = into ? checker.getSymbolAtLocation(into.name) : undefined;
      if (into && m) {
        if (!tracked.has(m)) {
          tracked.set(m, into.name.getText(source));
          made.push(into.name.getText(source));
          queue.push(m);
        }
        continue;
      }
      wrong.push(`${at(r)} ${v} read outside its box, the check and the press`);
    }
  }
  assert.deepEqual(
    wrong,
    [],
    `${form.file}: what she types is read only by her boxes as the kit is handed them, the check and her press (no className, aria-*, role or JSX text)`,
  );
  assert.deepEqual(
    handed.sort(),
    [...TYPED].sort(),
    `${form.file}: each box handed to the kit once, as itself`,
  );
  for (const m of ["typed", "boxes", "parts"])
    assert.ok(made.includes(m), `${form.file}: ${m} is made from it`);
  // 1b. each box only keeps what she types. Her text boxes are the kit's: there a box's onChange keeps the text in the
  // box's own state and hands it as typed to the page (`onType`), nothing else; here `onType` is `keep`, which only sets
  // that box's own state to it. The one box of the form's own is her tick, which only keeps her tick (the re-check of
  // 4 Nov 2026, RC3-1 and RC3-2: an onChange that also set a validity message, or a red line, passed every suite)
  const domBoxes = elements.filter((n) => ["input", "textarea", "select"].includes(tagOf(n)));
  assert.deepEqual(
    domBoxes.map(
      (b) =>
        `${tagOf(b)} ${attrOf(b, "type")?.initializer?.getText(source)} ${attrOf(b, "checked")?.initializer?.getText(source)} ${attrOf(b, "onChange")?.initializer ? flat(attrOf(b, "onChange")?.initializer as ts.Node) : "none"}`,
    ),
    ['input "checkbox" {agreed} {(e)=>setAgreed(e.target.checked)}'],
    `${form.file}: the form's own one box is her tick, which only keeps her tick`,
  );
  const keepDecl = own.get("keep")?.decl;
  assert.ok(
    keepDecl && ts.isVariableDeclaration(keepDecl) && keepDecl.initializer,
    `${form.file}: keep`,
  );
  assert.equal(
    flat(keepDecl.initializer),
    '(box:string,text:string)=>{if(box==="upi")setUpi(text);elseif(box==="name")setName(text);elseif(box==="account")setAccount(text);elseif(box==="ifsc")setIfsc(text);}',
    `${form.file}: keep only sets her box's own state to what she typed`,
  );
  const keepSymbol = own.get("keep")?.symbol as ts.Symbol;
  assert.deepEqual(
    refs(keepSymbol)
      .filter((r) => !inAttr(r, "BoxStep", "onType"))
      .map(at),
    [],
    `${form.file}: keep runs only as her boxes' onType`,
  );
  const kit = kitSource();
  const boxStep = kit.part("BoxStep");
  const kitBoxes = kit.elementsOf(boxStep, "input");
  assert.equal(kitBoxes.length, 1, "the kit's one box element");
  const kitChange = kit.attrOf(kitBoxes[0] as ts.JsxOpeningLikeElement, "onChange")?.initializer;
  assert.ok(kitChange, "the kit's box keeps what she types");
  assert.equal(
    kit.flat(kitChange),
    "{(e)=>{constv=e.target.value;setVals((x)=>({...x,[b.name]:v}));setTypedIn((x)=>(x[b.name]?x:{...x,[b.name]:true}));onType?.(b.name,v);}}",
    "the kit's box only keeps what she types, and hands it to the page as typed",
  );
  // 2. the problem the form shows is left only by her press, or by her Continue on her details (after the crisis reader
  // and her boxes' own checks: the kit's submit)
  const outside: string[] = [];
  const setProblem = own.get("setProblem")?.symbol;
  assert.ok(setProblem, `${form.file}: setProblem`);
  for (const r of refs(setProblem))
    if (!inPress(r) && !inAttr(r, "BoxStep", "onDone")) outside.push(`${at(r)} setProblem`);
  assert.deepEqual(outside, [], `${form.file}: a problem set outside her press and her Continue`);
  // 2b. nothing of the form's own changes while she types but her boxes' own text: every setter of its state runs only in
  // her press, a press (a button's onClick, her tick's onChange, the kit's presses: a choice, Continue, Change, the check's
  // press), `keep` (her boxes' own text: 1b), or a helper of the form's that only these run; never in an effect or as the
  // form renders
  const PRESS_PROPS: Record<string, string[]> = {
    button: ["onClick"],
    input: ["onChange"],
    ChoiceStep: ["onChoose"],
    BoxStep: ["onDone", "onType"],
    CheckStep: ["onPress"],
    ContinueButton: ["onClick"],
    Step: ["onChange"],
  };
  const pressedBy = (a: ts.JsxAttribute) =>
    (PRESS_PROPS[tagOf(elementOf(a))] ?? []).includes(a.name.getText(source));
  const helperOf = (n: ts.Node) => {
    for (let p = n.parent; p && p !== body; p = p.parent)
      if (
        ts.isVariableDeclaration(p) &&
        ownerOf(p) === component &&
        ts.isIdentifier(p.name) &&
        p.initializer !== undefined &&
        ts.isArrowFunction(p.initializer)
      )
        return p;
    return undefined;
  };
  const onPress = (n: ts.Node, seen: Set<ts.Node>): boolean => {
    if (inPress(n)) return true;
    const attr = attrAround(n);
    if (attr) return pressedBy(attr);
    const helper = helperOf(n);
    if (!helper || seen.has(helper)) return false;
    seen.add(helper);
    const s = checker.getSymbolAtLocation(helper.name);
    const uses = s ? refs(s) : [];
    return uses.length > 0 && uses.every((u) => onPress(u, seen));
  };
  const stateSetters = [...own.entries()].filter(([, { decl }]) => {
    const pair = ts.isBindingElement(decl) ? decl.parent : undefined;
    const declared = pair?.parent;
    return (
      pair !== undefined &&
      ts.isArrayBindingPattern(pair) &&
      pair.elements[1] === decl &&
      declared !== undefined &&
      ts.isVariableDeclaration(declared) &&
      declared.initializer !== undefined &&
      ts.isCallExpression(declared.initializer) &&
      declared.initializer.expression.getText(source) === "useState"
    );
  });
  assert.ok(
    stateSetters.some(([name]) => name === "setBusy"),
    `${form.file}: the form's own state`,
  );
  const whileTyping: string[] = [];
  for (const [name, { symbol }] of stateSetters)
    for (const r of refs(symbol)) if (!onPress(r, new Set())) whileTyping.push(`${at(r)} ${name}`);
  assert.deepEqual(
    whileTyping,
    [],
    `${form.file}: a state of the form's set while she types, not by a press or her own box`,
  );
  // 3. her press runs only from the check's press (send), give only from her press
  for (const p of presses)
    for (const r of refs(p.symbol as ts.Symbol))
      assert.ok(
        (p.name === "send" && inAttr(r, "CheckStep", "onPress")) ||
          presses.some((q) => q !== p && inside(r, q.body)),
        `${at(r)} ${p.name} run by something that is not her press`,
      );
  // 4. the form's page: a refusal only through what her press (or her Continue) left. Every problem card shows
  // problemShown's `shown`; the only refusal line of the form's own is her tick's, under `unagreed && !agreed` (set only by
  // the notice step's Continue); her boxes' own refusals are said by the kit beside each box only on Continue, after the
  // crisis reader (the kit's submit reads her words first, then the checks: held below)
  const tops = body.statements.filter(ts.isReturnStatement);
  const page = tops[tops.length - 1];
  assert.ok(
    page && elements.some((n) => inside(n, page) && tagOf(n) === "BoxStep"),
    `${form.file}: the form's page, with her boxes`,
  );
  const shown = own.get("shown");
  assert.ok(
    shown &&
      ts.isVariableDeclaration(shown.decl) &&
      shown.decl.initializer?.getText(source) === "problemShown(scan, problem)",
    `${form.file}: shown is problemShown's`,
  );
  const unagreed = own.get("unagreed")?.symbol;
  const setUnagreed = own.get("setUnagreed")?.symbol;
  assert.ok(unagreed && setUnagreed, `${form.file}: her tick's line`);
  assert.deepEqual(
    refs(setUnagreed)
      .filter((r) => !inAttr(r, "ContinueButton", "onClick"))
      .map(at),
    [],
    `${form.file}: the tick's line is set only by the notice step's Continue`,
  );
  const underUnagreed = (n: ts.Node) => {
    for (let p = n.parent; p && p !== page; p = p.parent)
      if (
        ts.isConditionalExpression(p) &&
        inside(n, p.whenTrue) &&
        flat(p.condition) === "unagreed&&!agreed"
      )
        return true;
    return false;
  };
  let cards = 0;
  const lines: string[] = [];
  for (const n of nodes.filter((x) => inside(x, page))) {
    if (
      (ts.isJsxSelfClosingElement(n) || ts.isJsxOpeningElement(n)) &&
      tagOf(n) === "ProblemCard"
    ) {
      const given = attrOf(n, "problem")?.initializer;
      assert.ok(
        given &&
          ts.isJsxExpression(given) &&
          given.expression &&
          ts.isIdentifier(given.expression) &&
          symbolOf(given.expression) === shown.symbol,
        `${at(n)} a problem card not given problemShown's shown`,
      );
      cards += 1;
    }
    if (
      (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateHead(n)) &&
      n.text.startsWith("aiaic.refused.") &&
      !underUnagreed(n)
    )
      lines.push(`${at(n)} ${n.text}`);
  }
  assert.ok(cards > 0, `${form.file}: its problem card`);
  assert.deepEqual(lines, [], `${form.file}: a refusal said on the form but through her press`);
  // the kit says a box's refusal only on Continue, after her words were read (C.7): its submit reads them first and
  // returns on a crisis, then runs each box's check; nothing else sets a box's error
  const submit = kit.all.find(
    (n): n is ts.VariableDeclaration =>
      ts.isVariableDeclaration(n) &&
      n.name.getText(kit.source) === "submit" &&
      kit.inside(n, boxStep),
  );
  assert.ok(submit?.initializer, "the kit's submit");
  const said = kit.flat(submit.initializer);
  // a crisis clears every refusal an earlier Continue left beside a box (the card, and no refusal on screen)
  const read = said.indexOf("if(awaitheard.read()){setErrs({});return;}");
  const checks = said.indexOf('constcode=b.check?b.check(vals[b.name]??"",vals):null;');
  assert.ok(read > 0 && checks > read, "the kit reads her words first, then each box's check");
  const errSetters = kit.all.filter(
    (n) =>
      ts.isCallExpression(n) &&
      n.expression.getText(kit.source) === "setErrs" &&
      kit.inside(n, boxStep) &&
      !kit.inside(n, submit),
  );
  assert.deepEqual(
    errSetters.map((n) => kit.flat(n)),
    ["setErrs((e)=>Object.fromEntries(Object.entries(e).filter(([name])=>!(nameintaken))))"],
    "nothing but her Continue sets a box's error (a value given later only takes its error away)",
  );
});

test("A63 RC2-3 words in her bank boxes reach the distress scan first though nothing here would refuse the form, on her payout form: a crisis gets the helplines and nothing is sent; the account is held to AIAIC's own rule after the scan; Save never waits for good", async () => {
  // AIAIC's own account rule (its trade/farmer_payout.py `_ACCOUNT`: 5 to 35 letters and digits), on the number as AIAIC
  // gets it (its spaces taken out): the Cashfree form refuses, after the scan, exactly what AIAIC would not take
  const complete: DestinationTyped = {
    kind: "bank_account",
    upi: "",
    name: "Recording Farmer",
    ...TEST_BANK,
    agreed: true,
    notice: true,
  };
  const ACCOUNT_41 = `${TEST_BANK.account}${TEST_BANK.account}02629180000`;
  assert.equal(ACCOUNT_41.length, 41);
  for (const [account, taken] of [
    ["12345", true],
    ["0262 9180 0001 191", true],
    ["SB026291800001191", true],
    ["9".repeat(35), true],
    ["9".repeat(36), false],
    [ACCOUNT_41, false],
    ["1234", false],
    ["०२६२९१८०००११९१", false],
    ["0262-9180-0001", false],
    [CRISIS_HI, false],
    [CRISIS_MR, false],
    [CRISIS_EN, true],
  ] as const) {
    assert.equal(
      /^[A-Za-z0-9]{5,35}$/.test(account.replace(/\s/g, "")),
      taken,
      `"${account}": AIAIC's own rule`,
    );
    assert.equal(
      destinationRefusal({ ...complete, account }),
      taken ? null : "account_number_not_valid",
      `"${account}": refused here as AIAIC would`,
    );
  }
  // so her press never sends more than AIAIC takes, and this server's validator (40 at most) never throws on a press:
  // the REAL giveMyDestination's validator, in this process (its handler never runs: nothing is asked of AIAIC)
  const giving = (account_number: string) => ({
    key: newPressKey(),
    kind: "bank_account",
    name: "Recording Farmer",
    account_number,
    ifsc: TEST_BANK.ifsc,
    agreed: true,
    replace: false,
    notice_version: "xn-standin00",
    read_in: "en",
  });
  const valid = (await inProcess(giveMyDestination, giving("9".repeat(35)), "validator")) as {
    account_number?: string;
  };
  assert.equal(valid.account_number, "9".repeat(35), "the longest account AIAIC takes");
  await assert.rejects(
    inProcess(giveMyDestination, giving(ACCOUNT_41), "validator"),
    "41 characters would throw in this server's validator: the form refuses them first",
  );
  // her despair typed, with its spaces, in the account box, every other box right: her words go to the scan first and
  // the crisis card shows; her form is never given. CRISIS_EN is the press no rule of this phone refuses (English
  // letters; AIAIC's account rule takes it joined, and AIAIC's own reader misses it joined)
  assert.equal(
    destinationRefusal({ ...complete, account: CRISIS_EN }),
    null,
    "Cashfree: no refusal",
  );
  const { bench, handed, pressForm, restore } = scanBench();
  try {
    for (const [words, lang] of [
      [CRISIS_HI, "hi"],
      [CRISIS_EN, "en"],
      [CRISIS_MR, "mr"],
    ] as const) {
      const cashfree: DestinationTyped = { ...complete, account: words };
      const cf = await pressForm(lang, (run) => pressDestination(cashfree, run));
      const what = `Cashfree, ${lang} in the account box`;
      assert.deepEqual(
        bench.texts,
        [`Recording Farmer. ${words}`],
        `${what}: read first, as typed`,
      );
      assert.deepEqual(cf.order, ["scan"], `${what}: the scan, and her form never given`);
      assert.equal(cf.said, null, `${what}: no refusal said`);
      assert.equal(handed().scanning, false, `${what}: Save no longer waits`);
      crisisCardOnly(
        cf.html,
        lang,
        destinationRefusal(cashfree) ?? "account_number_not_valid",
        what,
      );
    }
    // a clean read: her form goes on after the scan; the account's letters were read, never its digits
    bench.reply = { distress: false };
    const lettered = "SB026291800001191";
    const cfClean = await pressForm("en", (run) =>
      pressDestination({ ...complete, account: lettered }, run),
    );
    assert.deepEqual(bench.texts, ["Recording Farmer. SB"], "Cashfree: the letters only");
    assert.deepEqual(cfClean.order, ["scan", "give"], "Cashfree: the scan, then her form given");
    // a well-formed account and IFSC: given at once, no scan asked (AIAIC's middleware reads the name in the body)
    const cfPlain = await pressForm("en", (run) => pressDestination(complete, run));
    assert.deepEqual(cfPlain.order, ["give"], "Cashfree: given, no scan asked");
    // a 41-character account: refused after the scan (her name read, never the digits), never given; Save waits no more
    const cfLong = await pressForm("en", (run) =>
      pressDestination({ ...complete, account: ACCOUNT_41 }, run),
    );
    assert.deepEqual(bench.texts, ["Recording Farmer"], "Cashfree: her name read first");
    assert.deepEqual(cfLong.order, ["scan"], "Cashfree: never given");
    assert.equal(cfLong.said?.code, "account_number_not_valid", "Cashfree: then refused");
    assert.equal(handed().scanning, false, "Cashfree: Save is not stuck");
    // a scan that cannot be asked leaves her form given, as the shared scan leaves a refusal said (AIAIC's middleware
    // then reads its body first, as before)
    bench.reply = "unreachable";
    const cfLost = await pressForm("en", (run) =>
      pressDestination({ ...complete, account: lettered }, run),
    );
    assert.deepEqual(cfLost.order, ["scan", "give"]);
    assert.equal(handed().scanning, false);
  } finally {
    restore();
  }
  // the form wires it so: a press whose bank boxes hold words goes to the shared scan first, then to give
  assert.ok(
    sourceOf("FromAiaicCard.tsx").includes(
      "readFirst: (words) => scan.readFirst(words, activeLang, give),",
    ),
    "Cashfree: readFirst",
  );
  // give: its call through `pressed` (a call that throws is said as the form's failure line, AIAIC not answering: A20)
  // and Save's busy reset in a finally
  for (const [file, call] of [["FromAiaicCard.tsx", "pressed("]] as const) {
    const source = ts.createSourceFile(
      file,
      sourceOf(file),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const gives: ts.ArrowFunction[] = [];
    const tries: ts.TryStatement[] = [];
    const visit = (n: ts.Node): void => {
      if (
        ts.isVariableDeclaration(n) &&
        n.name.getText(source) === "give" &&
        n.initializer &&
        ts.isArrowFunction(n.initializer)
      )
        gives.push(n.initializer);
      if (ts.isTryStatement(n) && gives.some((g) => n.pos >= g.pos && n.end <= g.end))
        tries.push(n);
      ts.forEachChild(n, visit);
    };
    visit(source);
    assert.equal(gives.length, 1, `${file}: give`);
    assert.ok(
      tries.some(
        (t) =>
          t.tryBlock.getText(source).includes(call) &&
          (t.finallyBlock?.getText(source) ?? "").includes("setBusy(false)"),
      ),
      `${file}: give calls through ${call.slice(0, -1)} and resets busy in a finally`,
    );
  }
  for (const lang of LANGS) {
    const html = inApp(createElement(ProblemCard, { problem: problem("aiaic_unavailable") }), lang);
    assert.ok(
      html.includes(escHtml(DICTS[lang]["aiaic.problem.aiaic_unavailable"] ?? "?")),
      `${lang}: the failure line a throw is said as`,
    );
  }
});

test("A64 RC3-1 nothing on her payout form keeps her press from the distress scan: Save waits only on her press and the scan, her press goes straight to the shared press, busy is her press's own, and the browser's own validation never refuses her press (re-derived for the step kit, 29 Nov 2026, lane A2b)", () => {
  // the form as the TypeScript compiler reads it (`compiledForm`). AN-1's harm (a crisis typed in her own script never
  // reaches the scan, and no helplines show) came back with every suite green through one expression: in Save's disabled
  // (the re-check's X08, X09), a validity message set as she types (X23) or a pattern on a box (X24), the browser then
  // refusing to submit her form. Since 29 Nov 2026 her details are on the step kit: Save is the check step's one press,
  // her boxes the kit's; the same harms are held over the form and over the kit's own parts
  const form = { file: "FromAiaicCard.tsx", component: "DestinationForm" };
  const TYPED = ["upi", "name", "account", "ifsc"];
  const lang = "activeLang";
  // the browser's own rules a box can carry: a box that breaks one keeps a form from being submitted
  const BROWSER_RULES = ["required", "pattern", "min", "max", "step", "minlength"];
  // the browser's own validity, set or asked from code
  const VALIDITY = ["setCustomValidity", "reportValidity", "checkValidity", "requestSubmit"];
  const {
    source,
    checker,
    at,
    all,
    nodes,
    elements,
    own,
    refs,
    tagOf,
    attrOf,
    attrAround,
    elementOf,
    inPress,
    inside,
    save,
    saveOpen,
  } = compiledForm(form);
  const flat = (n: ts.Node) => n.getText(source).replace(/\s+/g, "");
  // a name the form imports under its own name, and where from
  const importedFrom = (id: ts.Identifier) => {
    const d = checker.getSymbolAtLocation(id)?.declarations?.[0];
    if (!d || !ts.isImportSpecifier(d) || (d.propertyName ?? d.name).text !== id.text)
      return undefined;
    const from = d.parent.parent.parent.moduleSpecifier;
    return ts.isStringLiteral(from) ? from.text : undefined;
  };
  const declOf = (name: string) => {
    const d = own.get(name)?.decl;
    return d && ts.isVariableDeclaration(d) ? d : undefined;
  };
  // 1. Save (the check step's one press) waits only on her press and while the scan is asked: its `pending` exactly
  // `busy || scan.scanning`, the form's own; nothing holds it (no `held`); and her details' Continue is the kit's, which
  // is never disabled (C.3: "A Continue is never disabled")
  const pending = saveOpen.initializer;
  assert.ok(
    pending && ts.isJsxExpression(pending) && pending.expression,
    `${form.file}: Save's pending`,
  );
  const operands = (e: ts.Expression): ts.Expression[] => {
    while (ts.isParenthesizedExpression(e)) e = e.expression;
    return ts.isBinaryExpression(e) && e.operatorToken.kind === ts.SyntaxKind.BarBarToken
      ? [...operands(e.left), ...operands(e.right)]
      : [e];
  };
  assert.deepEqual(
    operands(pending.expression).map(flat).sort(),
    ["busy", "scan.scanning"],
    `${at(saveOpen)} Save waits only on busy || scan.scanning`,
  );
  assert.equal(attrOf(save, "held"), undefined, `${at(save)} nothing holds Save shut`);
  const kit = kitSource();
  const continueButton = kit.part("ContinueButton");
  const buttons = kit.elementsOf(continueButton, "button");
  assert.equal(buttons.length, 1, "the kit's Continue");
  assert.equal(
    kit.attrOf(buttons[0] as ts.JsxOpeningLikeElement, "disabled"),
    undefined,
    "Continue is never disabled",
  );
  const scan = declOf("scan")?.initializer;
  assert.ok(
    scan &&
      ts.isCallExpression(scan) &&
      ts.isIdentifier(scan.expression) &&
      flat(scan) === "useScanBeforeRefusing()" &&
      importedFrom(scan.expression) === "@/lib/aiaic-scan",
    `${form.file}: scan is the shared hook (its state: A58)`,
  );
  // her boxes' crisis reader on Continue is that shared scan: a new read each time, through the kit's readForCrisis
  const read = declOf("read")?.initializer;
  assert.equal(
    read ? flat(read).replace(/,\)/g, ")") : "",
    "useCallback<CrisisRead>(async(words)=>{scanNow.current.reset();returnreadForCrisis(scanNow.current,words,activeLang);},[activeLang])",
    `${form.file}: her boxes are read by the shared scan`,
  );
  assert.equal(
    flat(declOf("scanNow")?.initializer as ts.Node),
    "useRef(scan)",
    `${form.file}: scanNow`,
  );
  const boxStep = elements.filter((n) => tagOf(n) === "BoxStep");
  assert.equal(boxStep.length, 1, `${form.file}: her boxes`);
  assert.equal(
    attrOf(boxStep[0] as ts.JsxOpeningLikeElement, "read")?.initializer?.getText(source),
    "{read}",
    `${form.file}: her boxes read by it`,
  );
  // 2. her press goes straight to the shared press over her form as typed: send clears the form's problem and the
  // scan's state, then awaits pressDestination of @/lib/aiaic-trade (A52, A58, A60 and A63 run it), handed the shared
  // scan's refuse and readFirst and the form's give; nothing in it can end her press unread
  const sent = declOf("send")?.initializer;
  assert.ok(sent && ts.isArrowFunction(sent) && ts.isBlock(sent.body), `${form.file}: send`);
  const steps = sent.body.statements;
  assert.deepEqual(
    steps.map((s, i) => (i < 2 ? flat(s) : ts.SyntaxKind[s.kind])),
    ["setProblem(null);", "scan.reset();", "ExpressionStatement"],
    `${form.file}: her press clears the form's problem and the scan's state, then the shared press, and nothing else`,
  );
  const last = steps[2];
  const awaited =
    last && ts.isExpressionStatement(last) && ts.isAwaitExpression(last.expression)
      ? last.expression.expression
      : undefined;
  assert.ok(
    awaited && ts.isCallExpression(awaited) && ts.isIdentifier(awaited.expression),
    `${form.file}: her press awaits the shared press`,
  );
  assert.equal(awaited.expression.text, "pressDestination", `${form.file}: the shared press`);
  assert.equal(
    importedFrom(awaited.expression),
    "@/lib/aiaic-trade",
    `${form.file}: pressDestination is the shared press`,
  );
  const wired = awaited.arguments[awaited.arguments.length - 1];
  assert.deepEqual(
    awaited.arguments.slice(0, -1).map(flat),
    ["typed"],
    `${form.file}: the shared press over her form as typed`,
  );
  assert.ok(wired && ts.isObjectLiteralExpression(wired), `${form.file}: what the press is handed`);
  const handed = new Map(
    wired.properties.map((p) => [
      ts.isSpreadAssignment(p) ? "..." : p.name.getText(source),
      ts.isPropertyAssignment(p) ? flat(p.initializer) : ts.SyntaxKind[p.kind],
    ]),
  );
  assert.deepEqual(
    [...handed.keys()].sort(),
    ["give", "readFirst", "refuse"],
    `${form.file}: the press is handed refuse, readFirst and give, nothing else`,
  );
  assert.ok(
    handed.get("refuse")?.startsWith(`(words,refusal)=>scan.refuse(words,${lang},refusal,`),
    `${form.file}: refuse is the shared scan's, her words read before the refusal is said`,
  );
  assert.equal(
    handed.get("readFirst"),
    `(words)=>scan.readFirst(words,${lang},give)`,
    `${form.file}: readFirst is the shared scan's, then give`,
  );
  assert.equal(
    handed.get("give"),
    "ShorthandPropertyAssignment",
    `${form.file}: give is the form's own`,
  );
  // 3. busy is her press's own: a state of the form's, set only inside her press
  const busy = own.get("busy")?.decl;
  assert.ok(
    busy &&
      ts.isBindingElement(busy) &&
      ts.isArrayBindingPattern(busy.parent) &&
      flat(busy.parent.parent) === "[busy,setBusy]=useState(false)",
    `${form.file}: busy is a state of the form's own`,
  );
  const setBusy = own.get("setBusy")?.symbol;
  assert.ok(setBusy, `${form.file}: setBusy`);
  assert.deepEqual(
    refs(setBusy)
      .filter((r) => !inPress(r))
      .map(at),
    [],
    `${form.file}: busy set only inside her press`,
  );
  // 4. her words reach the shared rule and her press as she typed them: outside her press, each box's state is read only
  // as itself, twice: into `typed` as its own property, and into the kit's boxes as its own property
  const into = declOf("typed")?.initializer;
  const boxesInto = declOf("boxes")?.initializer;
  assert.ok(into && boxesInto, `${form.file}: typed and boxes`);
  assert.equal(
    flat(boxesInto),
    "destinationBoxes(t,kind,{upi,name,account,ifsc})",
    `${form.file}: her boxes are the kit's, each holding what she typed`,
  );
  const elsewhere: string[] = [];
  for (const v of TYPED) {
    const s = own.get(v)?.symbol;
    assert.ok(s, `${form.file}: the box ${v}`);
    let carried = 0;
    for (const r of refs(s)) {
      if (inPress(r)) continue;
      const p = r.parent;
      if (
        ts.isShorthandPropertyAssignment(p) &&
        p.name === r &&
        (inside(r, into) || inside(r, boxesInto))
      )
        carried += 1;
      else elsewhere.push(`${at(r)} ${v}`);
    }
    assert.equal(carried, 2, `${form.file}: ${v} reaches typed and her box as she typed it`);
  }
  assert.deepEqual(
    elsewhere,
    [],
    `${form.file}: what she typed is read outside her press only as itself, into typed and her box`,
  );
  // 5. the browser's own validation never refuses her press. The form's own elements: no box carries a rule of the
  // browser's or a type but her tick's; nothing is spread onto a page element or handed a ref; a page element handles
  // only a button's click and her tick's change; a part of the kit is handed only its own presses (a choice, Continue and
  // her boxes' text, Change, the check's press), and a step only its flow's own props. Her boxes (`destinationBoxes`)
  // carry no type but text, no length and no rule; the kit's box carries none of the browser's rules. Nothing in the
  // form's file or the kit's sets or asks a validity of the browser's
  const KIT_PROPS: Record<string, string[]> = {
    ChoiceStep: ["onChoose"],
    BoxStep: ["onDone", "onType"],
    CheckStep: ["onPress"],
    ContinueButton: ["onClick"],
    Step: ["onChange"],
  };
  const refused: string[] = [];
  for (const el of elements) {
    const tag = tagOf(el);
    const page = /^[a-z]/.test(tag);
    const box = ["input", "textarea", "select"].includes(tag);
    for (const a of el.attributes.properties) {
      if (!ts.isJsxAttribute(a)) {
        const spread = flat(a);
        if (!(tag === "Step" && /^\{\.\.\.flow\.stepProps\("[a-z]+"\)\}$/.test(spread)))
          refused.push(`${at(a)} something spread onto a <${tag}>`);
        continue;
      }
      const name = a.name.getText(source);
      const value = a.initializer ? flat(a.initializer) : "";
      if (name === "ref") refused.push(`${at(a)} a ref on a <${tag}>`);
      else if (/^on[A-Z]/.test(name)) {
        const fine = page
          ? (name === "onClick" && tag === "button") || (name === "onChange" && tag === "input")
          : (KIT_PROPS[tag] ?? []).includes(name);
        if (!fine) refused.push(`${at(a)} ${name} on a <${tag}>`);
        if (tag === "Step" && name === "onChange" && value !== "{null}")
          refused.push(`${at(a)} a step's Change not its flow's own`);
      } else if (box && BROWSER_RULES.includes(name.toLowerCase()))
        refused.push(`${at(a)} ${name} on a box`);
      else if (box && name === "type" && value !== '"checkbox"')
        refused.push(`${at(a)} type=${value} on a box`);
      else if (box && name.toLowerCase() === "maxlength") refused.push(`${at(a)} ${name} on a box`);
    }
  }
  // her boxes as the form hands them to the kit (`destinationBoxes`, src/lib/aiaic-dest-steps.ts)
  const stepsFile = path.join(APP, "src", "lib", "aiaic-dest-steps.ts");
  const steps5 = ts.createSourceFile(
    stepsFile,
    fs.readFileSync(stepsFile, "utf-8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const inSteps: ts.Node[] = [];
  const gather = (n: ts.Node): void => {
    inSteps.push(n);
    ts.forEachChild(n, gather);
  };
  gather(steps5);
  const boxesFn = inSteps.find(
    (n): n is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(n) && n.name?.text === "destinationBoxes",
  );
  assert.ok(boxesFn?.body, "destinationBoxes");
  const boxKeys = inSteps
    .filter((n): n is ts.PropertyAssignment => ts.isPropertyAssignment(n) && inside(n, boxesFn))
    .map((p) => p.name.getText(steps5));
  for (const k of boxKeys)
    if (["type", "maxLength", "pattern", "required", "minLength"].includes(k))
      refused.push(`destinationBoxes: a box's ${k}`);
  assert.deepEqual(
    [...new Set(boxKeys)].sort(),
    ["check", "hint", "inputMode", "label", "name", "testid", "value", "words"],
    `${form.file}: each of her boxes is said by these and nothing else`,
  );
  // the kit's own box
  const kitBox = kit.elementsOf(kit.part("BoxStep"), "input")[0] as ts.JsxOpeningLikeElement;
  for (const a of kitBox.attributes.properties) {
    if (!ts.isJsxAttribute(a)) {
      refused.push("the kit's box: something spread onto it");
      continue;
    }
    const name = a.name.getText(kit.source);
    if (BROWSER_RULES.includes(name.toLowerCase())) refused.push(`the kit's box: ${name}`);
    if (name === "type" && kit.flat(a.initializer as ts.Node) !== '{b.type??"text"}')
      refused.push(`the kit's box: type ${kit.flat(a.initializer as ts.Node)}`);
  }
  for (const n of all)
    if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && VALIDITY.includes(n.text))
      refused.push(`${at(n)} ${n.text}`);
  for (const n of inSteps)
    if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && VALIDITY.includes(n.text))
      refused.push(`aiaic-dest-steps.ts: ${n.text}`);
  for (const n of kit.all)
    if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && VALIDITY.includes(n.text))
      refused.push(`StepFlow.tsx: ${n.text}`);
  assert.deepEqual(
    refused,
    [],
    `${form.file}: the browser's own validation never refuses her press, and nothing but her presses and her boxes' own text handles what she does`,
  );
  void attrAround;
  void elementOf;
  void nodes;
});

test("A65 her details on the kit are refused box by box by the press's own rule: destinationBoxRefusal gives each box the code destinationRefusal gives a form wrong only in that box (29 Nov 2026, lane A2b)", () => {
  const complete: DestinationTyped = {
    kind: "bank_account",
    upi: "",
    name: "Recording Farmer",
    ...TEST_BANK,
    agreed: true,
    notice: true,
  };
  const cases: ["name" | "account" | "ifsc" | "upi", string][] = [
    ["name", "Ram"],
    ["name", "R. Kumar"],
    ["name", " Ra "],
    ["name", ""],
    ["name", "Recording Farmer"],
    ["name", "Recording  Farmer"],
    ["account", "1234"],
    ["account", "1 2 3 4"],
    ["account", "0262 9180 0001 191"],
    ["account", "A".repeat(36)],
    ["account", ""],
    ["ifsc", "YESB000026"],
    ["ifsc", " YESB0000262 "],
    ["ifsc", ""],
    ["upi", "no-at-sign"],
    ["upi", "success@upi"],
    ["upi", "  success@upi  "],
    ["upi", `${"a".repeat(300)}@upi`],
    ["upi", ""],
  ];
  for (const [box, typed] of cases) {
    const f: DestinationTyped =
      box === "upi" ? { ...complete, kind: "upi_id", upi: typed } : { ...complete, [box]: typed };
    assert.equal(
      destinationBoxRefusal(box, typed),
      destinationRefusal(f),
      `${box} "${typed.slice(0, 24)}": the same code as the press's own rule`,
    );
  }
});

test("A66 her words (29 Nov 2026, lane A2b, item 3): no note says an AIAIC or a server is not updated yet (ANN-W2); the plant banner says the photo check is not available here, in en, mr and hi, with no word for 'yet' (ANN-W3) and, since lane PL-ANN's fix round (9 Dec 2026, its check's PLA-07), no word of a server; each dated report says it is one (ANN-H1); 'push 2', a name the push being built now shares, is never named in her code (ANN-H2)", () => {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }))
      if (e.isDirectory()) walk(path.join(dir, e.name));
      else if (/\.(ts|tsx)$/.test(e.name)) files.push(path.join(dir, e.name));
  };
  walk(path.join(APP, "src"));
  const srcFiles = [...files];
  for (const f of fs.readdirSync(path.join(APP, "tests")))
    if (f.endsWith(".ts")) files.push(path.join(APP, "tests", f));
  const rel = (f: string) => path.relative(APP, f).replaceAll("\\", "/");
  // ANN-W2 (the words built from parts, so this test never names itself)
  const notUpdated = new RegExp(["not", "yet", "updated"].join(" "), "i");
  assert.deepEqual(
    files.filter((f) => notUpdated.test(fs.readFileSync(f, "utf-8"))).map(rel),
    [],
    "no note says an AIAIC or a server is not updated yet: when absent, as before",
  );
  // ANN-W3
  assert.equal(DICTS.en["plant.notconnected.title"], "Photo check not available here");
  for (const lang of LANGS) {
    const said = `${DICTS[lang]["plant.notconnected.title"]} ${DICTS[lang]["plant.notconnected.body"]}`;
    assert.ok(
      !/\byet\b|अजून|अभी|demonstration|प्रात्यक्षिक|डेमो/.test(said),
      `${lang}: the banner: no 'yet'`,
    );
    assert.ok(!/\bserver\b|सर्व्हर|सर्वर/i.test(said), `${lang}: the banner: no word of a server`);
  }
  // ANN-H1
  const root = path.join(APP, "..");
  for (const doc of [
    "docs/FRONTEND_BACKEND_INTEGRATION_AUDIT.md",
    "docs/FARM_TO_RETAIL_IMPLEMENTATION_REPORT.md",
    "docs/ANNAPOORNA_AIAIC_INTEGRATION_REPORT.md",
    "docs/CAPABILITY_TRUTH_MATRIX.md",
    "docs/INTEGRATION_MATRIX.md",
    "tests/TEST_REPORT.md",
    "HANDOVER.md",
    "farmer-s-friend-dashboard-main/docs/FRONTEND_BACKEND_INTEGRATION_AUDIT.md",
    "farmer-s-friend-dashboard-main/docs/FARM_TO_RETAIL_IMPLEMENTATION_REPORT.md",
    "farmer-s-friend-dashboard-main/docs/ANNAPOORNA_AIAIC_INTEGRATION_REPORT.md",
    "farmer-s-friend-dashboard-main/docs/CAPABILITY_TRUTH_MATRIX.md",
    "farmer-s-friend-dashboard-main/docs/INTEGRATION_MATRIX.md",
    "farmer-s-friend-dashboard-main/tests/TEST_REPORT.md",
    "farmer-s-friend-dashboard-main/docs/HANDOVER.md",
    "farmer-s-friend-dashboard-main/docs/DEMO-SCRIPT.md",
  ]) {
    const head = fs
      .readFileSync(path.join(root, doc), "utf-8")
      .split(/\r?\n/)
      .slice(0, 8)
      .join("\n");
    assert.ok(
      head.includes("**A dated record (note of 29 Nov 2026).**"),
      `${doc}: says it is a dated record`,
    );
  }
  // ANN-H2
  const pushNamed = new RegExp(["push", "[ -]2(?:n|\\b)"].join(""), "i");
  assert.deepEqual(
    srcFiles.filter((f) => pushNamed.test(fs.readFileSync(f, "utf-8"))).map(rel),
    [],
    "no push 2 named in her code: by its date",
  );
});

test("A67 a UTR already recorded for another transfer (AIAIC's utr_already_recorded, raised on the team's record of a hand transfer, hers or a transporter's) is said in her words in en, mr and hi wherever a problem reaches her, never as its code (29 Nov 2026, lane A2b, item 4)", () => {
  // AIAIC raises it only on its team's routes (her send recorded by hand, a transporter's payout recorded by hand): no
  // route of hers answers it, and what she meets is its effect, her money still held, in her existing words. Her app holds
  // its words all the same, so a problem with that code is never said as the code
  for (const lang of LANGS) {
    const said = DICTS[lang]["aiaic.refused.utr_already_recorded"] ?? "";
    assert.ok(said, `${lang}: her words for it`);
    const html = inApp(
      createElement(ProblemCard, { problem: problem("utr_already_recorded") }),
      lang,
    );
    assert.ok(html.includes(escHtml(said)), `${lang}: her problem card says them`);
    assert.ok(!html.includes("utr_already_recorded"), `${lang}: never the code`);
    if (lang !== "en")
      assert.ok(!/[A-Za-z]{2,}/.test(said.replace(/AIAIC|UTR/g, "")), `${lang}: no English word`);
  }
});

test("A68 no raw key, ever (29 Nov 2026, lane A2b, item 5; the main session's decision of 26 Nov 2026): a money sentence, a send's state or a reason she cannot accept an offer that this app has no words for is said by nothing or by a plain line, never as a key: her money card, the Payments page's line, her group sale's money step and Today (moneySaid), her money card's send line, and the reason on the order page and in her group sale's steps", () => {
  // a sentence of AIAIC's earlier payment provider (a deploy in the wrong order would send it), a send's state and a
  // refusal code this app has no words for; beside each, one it has words for (the control)
  const earlier = { key: "farmer.money.settled", values: { amount: 100 } } as never;
  const known = { key: "farmer.money.direct.buyer_says", values: { amount: 100 } } as never;
  const paid = mineOf("collect_mine_processing").orders[0] as AiaicOrder & {
    from_aiaic?: FromAiaic | null;
  };
  const fa = paid.from_aiaic;
  assert.ok(fa?.sending, "the recording holds AIAIC's send");
  const unknownSend = { ...fa, sending: { ...fa.sending, status: "settled" } } as FromAiaic;
  const knownCode = Object.keys(DICTS.en).find((k) => k.startsWith("aiaic.refused.")) ?? "";
  for (const lang of LANGS) {
    const t = wordsIn(lang);
    // moneySaid: nothing for a key with no words; its readers then say their own words or nothing
    assert.equal(moneySaid(t, earlier), null, `${lang}: a money sentence with no words: nothing`);
    assert.ok(moneySaid(t, known), `${lang}: a money sentence with words is said`);
    const noAsk = {
      ...paid,
      money: { ...(paid.money ?? {}), say: earlier, can_report: false },
    } as AiaicOrder;
    assert.equal(moneyCard(t, noAsk), null, `${lang}: her money card: no card, never a key`);
    const asks = {
      ...paid,
      money: { ...(paid.money ?? {}), say: earlier, can_report: true, route: "direct" },
    } as AiaicOrder;
    assert.equal(
      moneyCard(t, asks)?.line,
      t("aiaic.farmer.money.direct.ask"),
      `${lang}: where her word is asked: the question, never a key`,
    );
    // a send's state with no words: her group sale's and the Payments page's line, and her money card's own line
    assert.equal(
      sendingLine(t, { ...paid, from_aiaic: unknownSend } as AiaicOrder),
      null,
      `${lang}: the send's line: nothing`,
    );
    const html = inApp(
      createElement(FromAiaicCard, {
        money: unknownSend,
        dest: null,
        collectThenPay: true,
        notice: null,
      }),
      lang,
    );
    assert.ok(!/aiaic\.[a-z_]+\.[a-z_.]+/.test(html), `${lang}: her money card prints no key`);
    const shown = inApp(
      createElement(FromAiaicCard, { money: fa, dest: null, collectThenPay: true, notice: null }),
      lang,
    );
    assert.ok(
      shown.includes('data-testid="aiaic-money-status"'),
      `${lang}: a send with words: its line`,
    );
    // a reason she cannot accept, with no words: the plain line, on the order page and in her group sale's steps
    assert.equal(
      whyNotAcceptSaid(t, "a_reason_this_app_has_no_words_for"),
      t("aiaic.offer.why_not.other"),
      `${lang}: the order page: the plain line`,
    );
    assert.equal(
      groupSaid(t, { key: "aiaic.refused.a_reason_this_app_has_no_words_for", values: {} }),
      t("aiaic.offer.why_not.other"),
      `${lang}: her group sale's step: the plain line`,
    );
    assert.equal(
      whyNotAcceptSaid(t, knownCode.slice("aiaic.refused.".length)),
      t(knownCode),
      `${lang}: its own words`,
    );
    assert.equal(
      groupSaid(t, { key: knownCode, values: {} }),
      t(knownCode),
      `${lang}: its own words in her steps`,
    );
  }
});

test("B20 her details through this server: a name Cashfree refuses is said by AIAIC's code; her removal names its provider", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    const base = { agreed: true, notice_version: "xn-standin00", read_in: "mr" as const };
    // Cashfree's own test account and IFSC (its data-to-test page): a stand-in, never a person's
    const bad = await client.giveDestination(newPressKey(), {
      ...base,
      kind: "bank_account",
      name: "R. Kumar",
      account_number: "026291800001191",
      ifsc: "YESB0000262",
    });
    assert.equal(!bad.ok ? bad.problem.code : "", "account_name_letters_only", "AIAIC's code");
    assert.equal(!bad.ok ? bad.problem.facts?.["field"] : "", "name", "the box it is about");
    const upi = await client.giveDestination(newPressKey(), {
      ...base,
      kind: "upi_id",
      upi_id: "success@upi",
    });
    assert.deepEqual(
      upi.ok ? upi.data.destination : null,
      { kind: "upi_id", hint: "su***@upi", status: "ready", ready: true, provider: "cashfree" },
      "only the hint, its state and its provider's name leave this server",
    );
    const sent = s.posts.filter((p) => p.path === "/farmer/trade/payout-destination");
    assert.equal(sent.length, 2, "both presses reached AIAIC");
    assert.ok(!("name" in (sent[1]?.body ?? {})), "a UPI ID goes without a name");
    const ended = await client.endDestination(newPressKey());
    assert.deepEqual(
      ended.ok ? ended.data : null,
      { closure: "done", provider: "cashfree" },
      "the end's closure and its provider's name only",
    );
    for (const lang of LANGS) {
      const said = providerKey("aiaic.dest.removed", ended.ok ? ended.data.provider : null);
      const line = wordsIn(lang)(said.key, said.values);
      assert.ok(line.includes("Cashfree") && !HOLE.test(line), `${lang}: "${line}"`);
    }
  } finally {
    await s.close();
  }
});

test("B21 AN-1 a form this phone would not refuse goes to AIAIC, whose crisis middleware answers first: the helplines on her form", async () => {
  const s = await standIn();
  try {
    settings(s.url, USER, PASSWORD);
    asHer(s);
    s.crisisRecorded = true;
    // AIAIC's own English crisis phrase: English letters and spaces, so no rule of this phone refuses it
    const typed: DestinationTyped = {
      kind: "bank_account",
      upi: "",
      name: CRISIS_EN,
      ...TEST_BANK,
      agreed: true,
      notice: true,
    };
    assert.equal(
      destinationRefusal(typed),
      null,
      "no rule of this phone refuses it: it goes to AIAIC",
    );
    const r = await client.giveDestination(newPressKey(), {
      agreed: true,
      notice_version: "xn-standin00",
      read_in: "en",
      kind: "bank_account",
      name: typed.name,
      account_number: typed.account,
      ifsc: typed.ifsc,
    });
    assert.equal(
      r.ok ? null : r.problem.code,
      "crisis",
      "AIAIC's crisis card, before its own rules",
    );
    const html = inApp(createElement(ProblemCard, { problem: r.ok ? problem("none") : r.problem }));
    assert.ok(html.includes("data-crisis"), "the crisis card on her form");
    for (const phone of HELPLINES) assert.ok(html.includes(phone), `helpline ${phone}`);
    assert.equal(
      s.posts.filter((p) => p.path === "/farmer/trade/payout-destination").length,
      1,
      "her press reached AIAIC once",
    );
  } finally {
    await s.close();
  }
});

test("A78 AE4-03-V17 her privacy page's pins catch a contradicting block of its own (AIAIC's website rule, its 4b743b02): her Selling section, as her own parser draws it, is its eight items by their leads, in order, and nothing else; officers are named only in their own item, in her sharing list's pointer to it, as the grievance officer, and in her location's item, where they never see it, each in its own words (lane A3, 3 Dec 2026; lane LOC-ANN, 14 Dec 2026)", () => {
  const page = fs
    .readFileSync(path.join(APP, "src", "content", "policies", "privacy.md"), "utf-8")
    .replace(/\r\n/g, "\n");
  const wordsOf = (inline: Inline[]): string =>
    inline.map((n) => (n.kind === "text" ? n.text : wordsOf(n.children))).join("");
  const blocks = parsePolicy(page);
  const start = blocks.findIndex((b) => b.kind === "h2" && wordsOf(b.inline) === "Selling");
  assert.ok(start > -1, "her page's Selling section");
  const next = blocks.findIndex((b, i) => i > start && (b.kind === "h2" || b.kind === "h1"));
  const section = blocks.slice(start + 1, next < 0 ? blocks.length : next);
  // THE SECTION IS ITS ITEMS AND NOTHING ELSE: a paragraph, or a second list, after the officers' item could contradict it
  assert.deepEqual(
    section.map((b) => b.kind),
    ["ul"],
    "the Selling section is one list and nothing else",
  );
  const LEADS = [
    "As a guest,",
    "Signed in,",
    "What officers see of your sales:",
    "What partners see of your sales:",
    "Where AIAIC sends your money",
    "Transport AIAIC arranges",
    "What buyers see of you",
    // push 13 (1 Jan 2027): her crop photo with her lot, only with her yes
    "Your crop photo with your lot",
  ];
  const items = (section[0] as { kind: "ul"; items: Inline[][] }).items.map(wordsOf);
  assert.deepEqual(
    items.map(
      (item) =>
        LEADS.find((lead) => item.startsWith(lead)) ??
        `NOT AN ITEM OF THE SECTION: ${item.slice(0, 80)}`,
    ),
    LEADS,
    "its items by their leads, in order, and nothing else",
  );
  // OFFICERS ARE NAMED ONLY WHERE THE PAGE SAYS WHAT THEY SEE: their own item, the sharing list's pointer to it, and the
  // grievance officer (a person of the operator's, named above)
  const POINTER =
    "the officers of an organisation working with AIAIC (only what is described under Selling)";
  // her location's "Who sees it" (push 3, lane LOC-ANN; AIAIC's notice v2, part C3): officers never see her location
  const LOCATION_NEVER =
    "Buyers, transport and other partners, and the officers of organisations working with AIAIC never see your location";
  // her crop photo's item (push 13): officers never see her photo
  const PHOTO_NEVER = "The officers of organisations working with AIAIC never see it";
  const said = blocks.flatMap((b) =>
    b.kind === "ul" ? b.items.map(wordsOf) : [wordsOf(b.inline)],
  );
  for (const text of said.filter((t) => /officer/i.test(t))) {
    if (text.startsWith("What officers see of your sales:")) continue;
    const rest = text
      .replace(POINTER, "")
      .replace(LOCATION_NEVER, "")
      .replace(PHOTO_NEVER, "")
      .replace(/grievance officer/g, "")
      .replace(/\{\{grievance_officer_[a-z_]+\}\}/g, "");
    assert.ok(
      !/officer/i.test(rest),
      `officers are named outside their own item: ${text.slice(0, 160)}`,
    );
  }
  assert.equal(
    said.filter((t) => t.includes(POINTER)).length,
    1,
    "the sharing list points to the officers' item, once",
  );
  assert.equal(
    said.filter((t) => t.includes(LOCATION_NEVER)).length,
    1,
    "her location's item says officers never see her location, once",
  );
  assert.equal(
    said.filter((t) => t.startsWith("Your crop photo with your lot") && t.includes(PHOTO_NEVER))
      .length,
    1,
    "her crop photo's item says officers never see it, once",
  );
});

test("A77 AE4-03-V3 her privacy page names the officers of an organisation working with AIAIC and what they read of her sale, AIAIC's fixed rule list for list and both ways (its words her own fixture's, held by their sha256), never her name; and the partners, every kind her app knows (the adhtiya too, 17 Nov 2026), and when an adhtiya sees the buyer; her Only list holds both; the page's own date", () => {
  // AIAIC'S RULE, AS AIAIC'S GET /trade/settings ANSWERS IT (her fixture, copied from AIAIC's recording with its commit
  // and sha256; never read from AIAIC's tree): its words are the ones copied
  const rule = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "officers_fixed_rule.json"), "utf-8"),
  ) as {
    code: string;
    description: string;
    description_sha256: string;
    recorded_from: { sha256: string };
  };
  assert.equal(rule.code, "officers_see_no_money_phones_or_consents");
  assert.equal(
    createHash("sha256").update(Buffer.from(rule.description, "utf-8")).digest("hex"),
    rule.description_sha256,
    "the rule's words are not the ones copied from AIAIC",
  );
  assert.match(rule.recorded_from.sha256, /^[0-9a-f]{64}$/);
  // a list's parts, as AIAIC's own tests cut the rule: at ", " outside brackets, the last without its ", and" or ", or"
  const partsOf = (body: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let depth = 0;
    for (let i = 0; i < body.length; i += 1) {
      const ch = body[i];
      if (ch === "(") depth += 1;
      if (ch === ")") depth -= 1;
      if (depth === 0 && body.startsWith(", ", i)) {
        out.push(cur);
        cur = "";
        i += 1;
        continue;
      }
      cur += ch;
    }
    out.push(cur);
    for (const join of ["and ", "or "]) {
      const last = out[out.length - 1];
      if (out.length > 1 && last.startsWith(join)) out[out.length - 1] = last.slice(join.length);
    }
    return out;
  };
  // the words after a lead, up to the next ". " (or the text's end), without the sentence's own full stop
  const bodyAfter = (text: string, lead: string): string => {
    const at = text.indexOf(lead);
    assert.ok(at > -1, `"${lead}" is not said`);
    const from = at + lead.length;
    const end = text.indexOf(". ", from);
    return (end < 0 ? text.slice(from) : text.slice(from, end)).replace(/\.$/, "");
  };
  const listAfter = (text: string, lead: string): string[] => partsOf(bodyAfter(text, lead));
  // FOUR LISTS since AIAIC's R2-4 lane FIX-5 (its skeptics' AE4-03-V7): the third, what an officer reads of a farmer's
  // consent ("of a farmer's consent" since its lane FIX-6, AE4-03-V15)
  const RULE = [
    "Of money, an officer reads only the trade's own prices and amounts: ",
    "and only while its switch is on: ",
    "Of a farmer's consent, an officer reads only ",
    "An officer never sees ",
  ];
  const PAGE = [
    "Of money, they see only the trade's own prices and amounts: ",
    "and only while AIAIC's team allows it (by default it does): ",
    "Of a farmer's consent, they see only ",
    "They never see ",
  ];
  const page = fs
    .readFileSync(path.join(APP, "src", "content", "policies", "privacy.md"), "utf-8")
    .replace(/\r\n/g, "\n");
  const lines = page.split("\n");
  assert.equal(
    lines.filter((l) => l.startsWith("- **What officers see of your sales:**")).length,
    1,
    "her page names the officers, on one line",
  );
  // HER OFFICERS' ITEM AS HER PAGE DRAWS IT (AIAIC's R2-4 lane FIX-6, its skeptics' AE4-03-V13: the pin held only the
  // item's first physical line, while her own `parsePolicy` joins an indented next line into the item): the one list
  // item that opens with the officers' lead, its words read through her parser (a bold part as its words)
  const wordsOf = (inline: Inline[]): string =>
    inline.map((n) => (n.kind === "text" ? n.text : wordsOf(n.children))).join("");
  const drawn = parsePolicy(page)
    .flatMap((b) => (b.kind === "ul" ? b.items.map(wordsOf) : []))
    .filter((item) => item.startsWith("What officers see of your sales:"));
  assert.equal(drawn.length, 1, "one officers' item, as her page draws it");
  const officers = drawn[0];
  const [prices, states, consent, never] = RULE.map((lead) => listAfter(rule.description, lead));
  const [pagePrices, pageStates, pageConsent, pageNever] = PAGE.map((lead) =>
    listAfter(officers, lead),
  );
  assert.ok(prices.length >= 4 && states.length >= 6 && never.length >= 4, "the rule's four lists");
  // what an officer reads of a farmer's consent (every officer reads each farmer's consent state on the Farm stage's
  // records, its moments, and who recorded it: she herself in her app, or AIAIC's team; AIAIC's lane FIX-6, its
  // skeptics' AE4-03-V12), and never the words AIAIC's team recorded of how a consent was taken (for a farmer of her
  // app, who recorded it is her consent's basis in substance, so the never list names no basis)
  assert.deepEqual(consent, [
    "whether it stands",
    "when it was recorded or she withdrew it",
    "whether she gave it herself in her app or AIAIC's team recorded it",
  ]);
  assert.ok(
    never.includes("the words AIAIC's team recorded of how a consent was taken") &&
      !never.includes("a consent") &&
      !never.some((p) => p.includes("basis")),
  );
  // EACH LIST EQUALS THE RULE'S, AS A SET: nothing the rule names left out, nothing it does not name added
  assert.deepEqual(new Set(pagePrices), new Set(prices), "what they see of money");
  assert.deepEqual(new Set(pageStates), new Set(states), "what they see of a payment");
  assert.deepEqual(new Set(pageConsent), new Set(consent), "what they see of a consent");
  assert.deepEqual(new Set(pageNever), new Set(never), "what they never see");
  for (const part of [...pagePrices, ...pageStates, ...pageConsent])
    assert.ok(!never.includes(part), `"${part}" is said as seen, and the rule says never`);
  // HER OFFICERS' LINE, WHOLE (AIAIC's R2-4 lane FIX-5, its skeptics' AE4-03-V8: a sentence after the lists could
  // contradict them and pass): her two own sentences, then the rule's four sentences after her page's leads, and nothing
  // else; the rule itself is its four sentences and nothing else
  const SENTENCES = [
    "Of money, an officer reads only the trade's own prices and amounts: ",
    "Of a payment, an officer reads only its states, never an amount, and only while its switch is on: ",
    "Of a farmer's consent, an officer reads only ",
    "An officer never sees ",
  ];
  const HER_SENTENCES = [
    "Of money, they see only the trade's own prices and amounts: ",
    "Of a payment, they see only its states, never an amount, and only while AIAIC's team allows it (by default it does): ",
    "Of a farmer's consent, they see only ",
    "They never see ",
  ];
  const bodies = SENTENCES.map((lead) => bodyAfter(rule.description, lead));
  assert.equal(
    rule.description,
    SENTENCES.map((lead, i) => `${lead}${bodies[i]}.`).join(" "),
    "the rule, whole",
  );
  const HER_OPENING =
    "What officers see of your sales: your sales are kept in AIAIC's farmers' workspace, where the officers of " +
    "an organisation working with AIAIC (on its operations portal) are told of an offer you accept and may record your " +
    "order's steps (never its delivery), as AIAIC's team allows by AIAIC's own settings. They see your lots' and " +
    "orders' crop, quantity and district and your farmer record's id, never your name, your phone number or your account.";
  assert.equal(
    officers,
    [HER_OPENING, ...HER_SENTENCES.map((lead, i) => `${lead}${bodies[i]}.`)].join(" "),
    "her officers' item, whole, as her page draws it",
  );
  // of her: never her name (an officer never reads the name of a farmer who sells in her own app), her phone or account
  assert.ok(
    officers.includes("officers of an organisation working with AIAIC (on its operations portal)"),
    "whose officers",
  );
  assert.ok(
    officers.includes("never your name, your phone number or your account"),
    "never her name",
  );
  // THE PARTNERS AIAIC'S TEAM ASSIGNS TO HER ORDER: what they read, never her name or her sale's price
  const partners = lines.find((l) => l.startsWith("- **What partners see of your sales:**"));
  assert.ok(partners, "her page names the partners");
  // EVERY KIND OF PARTNER HER APP KNOWS, NAMED (17 Nov 2026; AIAIC's adhtiya re-check RCK-02: an adhtiya, the
  // commission agent at the mandi, sees her order as the other kinds do, and her page named four kinds): the kinds
  // her page lists are the partner kinds of whom her sale may wait on (`WAITING_ON`, AIAIC's list), no more, no fewer
  const kindsLead = "a partner AIAIC's team assigns to your order (";
  assert.ok(partners.includes(kindsLead), "her page says which partners");
  const kindsAt = partners.indexOf(kindsLead) + kindsLead.length;
  const kindsText = partners.slice(kindsAt, partners.indexOf(")", kindsAt));
  const named = kindsText.split(/, | or /).map((k) => k.replace(/^an? /, ""));
  const waitsOnPartner = WAITING_ON.filter((w) => w.startsWith("partner:"));
  const known = waitsOnPartner.map((w) => w.slice("partner:".length));
  assert.deepEqual(
    [...named].sort(),
    [...known].sort(),
    "the kinds of partner her page names are her app's",
  );
  // what they see, and when an adhtiya sees the buyer: its kind and district (and so AIAIC's trip to the buyer) only
  // for a buyer that agreed to a notice naming the adhtiya (AIAIC's `partners.sees_buyer`; none did on 17 Nov 2026)
  assert.ok(
    partners.includes(
      "sees that order's crop and quantity, where it goes from (your district and taluka) and the buyer's kind and " +
        "district (an adhtiya, a commission agent at the mandi, only where the buyer has agreed to a version of " +
        "AIAIC's buyer notice that names the adhtiya), never your name or number, the buyer's name, your sale's " +
        "price or its payment (a transporter or an aggregator sees AIAIC's own estimate of each trip's cost, and " +
        "an adhtiya where it sees the buyer's district).",
    ),
    "what partners see and never see, when an adhtiya sees the buyer, and who sees AIAIC's own trip estimate",
  );
  // HER "ONLY AS DESCRIBED ABOVE" LIST HOLDS BOTH
  const only = lines.find((l) => l.startsWith("Only as described above:"));
  assert.ok(only, "her sharing list");
  for (const who of [
    "the officers of an organisation working with AIAIC (only what is described under Selling)",
    "the partners AIAIC assigns to an order (only what is described under Selling)",
    "the buyers who buy through AIAIC (only what is described under Selling)",
  ])
    assert.ok(only.includes(who), `the sharing list leaves out ${who}`);
  // THE PAGE'S OWN DATE (its words changed since the other pages'): said at its top by its own route
  // 17 Nov 2026 (the night audit's AUD-ANN-F1): her device list names the sale she started and the registration's boxes
  // and, the same day (AIAIC's adhtiya re-check RCK-02), her partners' line names the adhtiya; 18 Nov 2026: her
  // officers' item says AIAIC's re-copied rule ("the payment route"), and the earlier provider's payout form's lines go;
  // 29 Nov 2026 (lane A2b's fix round, the check's A2b-02): her screens' line and her trip's paragraph (her phone at a
  // real trip's Pay; what the transporter sees), held by the her-trip suite's P1; 3 Dec 2026 (lane A3's fix round, the
  // check's A3C-09): her lot's own trip, her "It reached me" and the listing sentence's version, held by its P2; 4 Dec
  // 2026 (lane A4): her contact choice after a sale (her screens' line and its paragraph), held by the contact suite's C13;
  // 9 Dec 2026 (lane PL-ANN): her plant line (her rating, the photo box she ticks, taking it back), held by the plant
  // suite's P16; 14 Dec 2026 (push 3, lane LOC-ANN): her location (AIAIC's notice v2, part C, and the legal read's RC-17
  // and RC-18), held by the location suite's L21; 17 Dec 2026, push 3's own day (its fix round, AUD-12): a guest's
  // searches kept nowhere, held by the location suite's L6; 1 Jan 2027 (push 13): her crop photo with her lot, the photo
  // carried for her sale in the tab's memory and her "Not now", held by the crop pictures suite's words and this page's
  // own lines, moved to 2 Jan 2027, the day those words went live
  assert.equal(PAGE_UPDATED.privacy, "2 January 2027");
  // HER DEVICE LIST NAMES HER UNFINISHED WORK HER PHONE KEEPS (AUD-ANN-F1): the sale she started and did not finish, for
  // her account only and until when, and the registration's boxes, in this tab only; never her password
  const device =
    page
      .slice(page.indexOf("## On your device"))
      .split("\n")
      .find((l) => l.startsWith("The app keeps in your browser:")) ?? "";
  for (const part of [
    "**A sale you started and did not finish:** your answers in the sale's form",
    "with a mark made from your account's username (never the username itself) so that only your account is offered it again",
    'it is forgotten once you list the lot or press "Not now", when you sign out or erase your account, and when another account signs in on this phone',
    "**While you register:** what you typed in its boxes",
    "only in this browser tab, until you close it or AIAIC has your registration",
  ])
    assert.ok(device.includes(part), `her device list says: ${part}`);
  assert.ok(
    device.includes("never your name, phone number or password") &&
      device.includes("never your password"),
    "never her password, on either",
  );
  const route = fs.readFileSync(path.join(APP, "src", "routes", "privacy.tsx"), "utf-8");
  assert.ok(
    route.includes("last_updated: PAGE_UPDATED.privacy") && route.includes("fields={FIELDS}"),
    "its route",
  );
});

// ------------------------------------------------------------------------------------------------ run

test("AD1 the Payments page says less and keeps her money explicit (lane AD, push 2b, 23 Nov 2026; its fix round's AD-03 and AD-07): on AIAIC's recorded sends (the buyer paid; AIAIC's send on its way; reached her bank; a real account's sales, one called off after the buyer paid) and on a DERIVED account whose four totals all differ, each total keeps its label WITH ITS OWN amount on one line of the first view; a practice account's totals keep the Practice mark first, and a real account's never say it; what each money word rests on is behind one small Why?, closed, with the sign that it opens, its words whole, and the Why? itself has no English word in Marathi or Hindi; in English, Marathi and Hindi", () => {
  const data = (mine: AiaicMine) => ({ mine, cropNames: {}, districtNames: {} });
  const copyOf = (name: string) => JSON.parse(JSON.stringify(mineOf(name))) as AiaicMine;
  // DERIVED, IN MEMORY (said so): four totals that all differ, so no amount can stand in for another. AIAIC's recording
  // collect_mine_approval_pending (three paid sales: one sent and reached her bank, two not sent), its first sale's send
  // marked on its way (`from_aiaic.steps.sent`, as AIAIC's collect_mine_processing records a send), and the sale of
  // buyer_farmer_mine_more_time whose link the buyer has not paid, added
  const four = copyOf("collect_mine_approval_pending");
  const sending = (
    four.orders[0] as unknown as { from_aiaic?: { steps?: Record<string, boolean> } }
  ).from_aiaic?.steps;
  assert.ok(sending && sending["sent"] === false, "the recorded first sale is not sent yet");
  sending["sent"] = true;
  const unpaid = copyOf("buyer_farmer_mine_more_time").orders.find(
    (o) => o.payment_state === "link_created",
  );
  assert.ok(unpaid, "the recorded sale whose link the buyer has not paid");
  four.orders.push(unpaid);
  const cases: [string, AiaicMine][] = [
    ...["collect_mine_paid", "collect_mine_processing", "collect_mine_processed"].map(
      (name) => [name, mineOf(name)] as [string, AiaicMine],
    ),
    ["farmer_app_mine_refund_owed (a real account)", mineOf("farmer_app_mine_refund_owed")],
    ["DERIVED four totals", four],
  ];
  const fourTotals = moneyTotals(four.orders);
  assert.equal(
    new Set([fourTotals.agreed, fourTotals.paidByBuyers, fourTotals.sentToHer, fourTotals.settled])
      .size,
    4,
    `the derived account's four totals differ: ${JSON.stringify(fourTotals)}`,
  );
  for (const [name, mine] of cases) {
    const m = moneyTotals(mine.orders);
    for (const lang of LANGS) {
      const t = wordsIn(lang);
      const html = inApp(createElement(Totals, { data: data(mine) }), lang);
      const fold = html.indexOf('data-testid="aiaic-payments-why"');
      assert.ok(fold > 0, `${name} ${lang}: the Why? fold is there`);
      const first = html.slice(0, fold);
      // each line of the totals, its label and its amount together (never an amount said only somewhere on the page)
      const lines = first.match(/<li\b[\s\S]*?<\/li>/g) ?? [];
      assert.equal(lines.length, 4, `${name} ${lang}: four lines of totals`);
      for (const [key, value] of [
        ["aiaic.payments.agreed", m.agreed],
        ["aiaic.payments.paid", m.paidByBuyers],
        ["aiaic.payments.sent", m.sentToHer],
        ["aiaic.payments.settled", m.settled],
      ] as const) {
        const own = lines.filter((li) => li.includes(`>${escHtml(t(key))}</span>`));
        assert.equal(own.length, 1, `${name} ${lang}: ${key} said on one line before the fold`);
        assert.ok(
          own[0]!.includes(`>${escHtml(rupees(value))}</span>`),
          `${name} ${lang}: ${key} with its own amount ${rupees(value)}`,
        );
      }
      // the Practice mark (rule 2): first in the totals' box on a practice account, never on a real one
      const chip = `>${escHtml(t("aiaic.chip.practice"))}</span>`;
      if (mine.practice) {
        assert.ok(first.includes(chip), `${name} ${lang}: the Practice mark`);
        assert.ok(first.indexOf(chip) < first.indexOf("<li"), `${name} ${lang}: before the totals`);
      } else assert.ok(!first.includes(chip), `${name} ${lang}: a real account is never practice`);
      const details = html.slice(
        html.lastIndexOf("<details", fold),
        html.indexOf("</details>", fold),
      );
      assert.ok(!/<details[^>]*\bopen\b/.test(details), `${name} ${lang}: the Why? is closed`);
      const summary = details.slice(details.indexOf("<summary"), details.indexOf("</summary>"));
      assert.equal(
        summary.replace(/<[^>]*>/g, ""),
        escHtml(t("aiaic.kit.why")),
        `${name} ${lang}: one Why?, its word alone`,
      );
      const sign = summary.match(/<svg\b[^>]*>/)?.[0] ?? "";
      assert.ok(
        sign.includes('data-testid="aiaic-payments-why-sign"') &&
          sign.includes('aria-hidden="true"'),
        `${name} ${lang}: the sign that it opens, hidden from a screen reader: ${sign}`,
      );
      assert.ok(
        details.includes(escHtml(t("aiaic.payments.source"))),
        `${name} ${lang}: its words whole`,
      );
      if (lang !== "en")
        assert.ok(!/[A-Za-z]/.test(t("aiaic.kit.why")), `${lang}: no English in the Why?`);
    }
  }
});

async function main() {
  const saved = {
    AIAIC_BASE_URL: process.env["AIAIC_BASE_URL"],
    AIAIC_FARMER_USERNAME: process.env["AIAIC_FARMER_USERNAME"],
    AIAIC_FARMER_PASSWORD: process.env["AIAIC_FARMER_PASSWORD"],
  };
  const started = Date.now();
  for (const t of tests) {
    const t0 = Date.now();
    try {
      await t.run();
      results.push({ name: t.name, ok: true, ms: Date.now() - t0 });
      console.log(`PASS ${t.name}`);
    } catch (e) {
      const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
      results.push({ name: t.name, ok: false, ms: Date.now() - t0, error });
      console.log(`FAIL ${t.name}\n${error}`);
    }
  }
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  const failed = results.filter((r) => !r.ok).length;
  const junit = process.env["AIAIC_TEST_JUNIT"];
  if (junit) {
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cases = results
      .map(
        (r) =>
          `  <testcase classname="aiaic_trade_integration_suite" name="${esc(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
          (r.ok ? "" : `<failure message="failed">${esc(r.error ?? "")}</failure>`) +
          "</testcase>",
      )
      .join("\n");
    fs.writeFileSync(
      junit,
      `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="aiaic_trade_integration_suite" tests="${results.length}" failures="${failed}" errors="0" skipped="0" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
      "utf-8",
    );
  }
  console.log(`\n${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
}

void main();
