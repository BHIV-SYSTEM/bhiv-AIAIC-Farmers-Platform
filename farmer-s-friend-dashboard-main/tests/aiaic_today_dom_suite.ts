/**
 * HER GUIDED HOME, DRIVEN AS SHE USES IT (the Crowe Group EOD task, 16 Nov 2026, work package 1: `/today`).
 *
 * Run:  npx tsx tests/aiaic_today_dom_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=TD1,TD4 runs only the tests whose names start so)
 *
 * The REAL page (`routes/today.tsx`: `CrisisFirst` around `TodayHome`) and the REAL landing (`routes/index.tsx`) are
 * mounted in jsdom under React's `act`, inside a TanStack Router of their own (memory history), and used as she uses them:
 * she reads, taps a card or a button, and comes back. jsdom does no layout: the 48 px and 16 px floors are read here from
 * each element's own style, and measured on the running stack by the walk's screenshots.
 *
 * WHAT ANSWERS HER PAGE, AND NOTHING LEAVES THIS MACHINE: AIAIC is a closed port of this machine; every connection and
 * every fetch is refused. Her page's two server functions are answered in this process: who she is (`whoAmI`), and her
 * sale records (`getMyTrade`) as this server's own reading (`mineForBrowser`) of AIAIC's RECORDED answers to
 * `GET /farmer/trade` (her fixtures, each held to the sha256 her trade manifest names; a file missing or named by no
 * manifest fails the suite, naming it). One of them is DERIVED and says so (`_derived`, never `_recorded`):
 * `derived_mine_report_without_amount.json`, the recording `payout_mine_dlite_direct.json` with only the fields AIAIC sets
 * after her word "I got the money" sent without an amount (the trade suite's A16 re-derives it field by field); it is held
 * to the manifest's sha256 too, and to the recording the manifest says it comes from. AIAIC's Marathi crop and district
 * names come from its recorded
 * `GET /places/crops` for Nashik in Marathi (`places_crops_nashik_mh_mr.json`, in no manifest: held here to the sha256 of
 * AIAIC e716bbbc's `recorded_platform` copy, re-made by AIAIC's M1-URLLIB and copied byte for byte by lane A4's A4-RECOPY,
 * 4 Dec 2026: its bases and reasons in Marathi, its English-only fields named in `english_only`; before, 11e7c1a's).
 *
 * DERIVED, IN MEMORY, AND SAID IN EACH TEST: a failed read (`aiaic_unavailable`, `aiaic_signed_out`: this app's own
 * problem codes; a read that throws, the phone's network lost), AIAIC's crisis answer as her server reads it
 * (`problem("crisis", ...)` with the helplines of AIAIC's recorded crisis answer), a lot she listed after she started a sale
 * here (a recorded lot, its `created_at` moved), an AIAIC that sends no lane (a recorded order, its `lane` removed), a
 * sale whose quantities were checked (a recorded collect order given a pickup, a delivery and a reconciliation, and
 * AIAIC's lane for that), a sale called off after its link was made (a recorded collect order, its state cancelled), a
 * sale called off after people's word of a payment made outside AIAIC (TD18: recorded orders given only the fields AIAIC's
 * call-off sets, after a word as AIAIC keeps it), the recorded group journey with the buyer's pay terms not said, with its
 * link sent and not paid, and called off before any link with only the fields AIAIC's call-off sets (TD2), a lot with no
 * offer (a recorded practice lot, its offer removed), and Hindi crop and district names (no Hindi place list is recorded
 * in her fixtures). A sale waiting on the adhtiya (TD29, 17 Nov 2026) is a recorded order whose lane's `waiting_on`
 * alone is set, as AIAIC's `lane_of` sets it once an adhtiya is assigned and has not recorded its gathering.
 *
 * THE ENGLISH SAFETY WORDS AND THE MONEY FIGURES ARE PINNED LITERALLY (the fix round of 16 Nov 2026, the skeptic's
 * SK-ANN-2): an estimate said as an estimate, the uncalibrated warning, the guest's practice line, the practice labels,
 * the Kisan Call Centre's number, and every figure the recorded one (`EN`, `inr`): never read from the dictionary the page
 * renders, so a changed safety word fails here.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
// THE ROUTER'S BROWSER HALF IN JSDOM (as the kit suites): under Node, TanStack Router's `isServer` is true unless NODE_ENV is
// "test", and such a router never listens to its history. The app reads NODE_ENV only for "production".
process.env["NODE_ENV"] = "test";
for (const k of [
  "AIAIC_FARMER_USERNAME",
  "AIAIC_FARMER_PASSWORD",
  "AIAIC_FARMER_APP_KEY",
  "AIAIC_VISITOR_ADDRESS_FROM",
])
  delete process.env[k];

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_today_dom_suite";

/** `assert.ok` with a message always (given none, Node names another line under tsx). */
const ok: (value: unknown, message: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message);
};

// ------------------------------------------------------------------------------- the guard: nothing leaves

const outside: string[] = [];
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function guarded(this: net.Socket, ...args: unknown[]) {
  const first = Array.isArray(args[0]) ? (args[0] as unknown[])[0] : args[0];
  const pipe =
    (typeof first === "object" && first !== null && "path" in first) ||
    (typeof first === "string" && Number.isNaN(Number(first)));
  if (pipe) return (connect as (...a: unknown[]) => net.Socket).apply(this, args);
  outside.push("a connection");
  process.nextTick(() => this.destroy(new Error("refused by the suite's guard")));
  return this;
} as typeof net.Socket.prototype.connect;
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  outside.push(`fetch ${init?.method ?? "GET"} ${url}`);
  throw new TypeError("refused by the suite's guard");
}) as typeof fetch;
const rejections: string[] = [];
let unansweredCalls: () => string[] = () => [];
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------- AIAIC's recordings, held to their bytes

const readFrom: Record<string, string> = {};
const lfSha = (file: string) =>
  createHash("sha256")
    .update(Buffer.from(fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n"), "utf-8"))
    .digest("hex");
/** AIAIC's recorded answer to GET /farmer/trade, from her fixtures, held to the trade manifest's sha256. */
function recording(name: string): Record<string, unknown> {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(fs.existsSync(file), `${name}.json is not in her fixtures`);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "trade_recording_manifest.json"), "utf-8"),
  ) as { files: Record<string, { sha256?: string }> };
  const held = manifest.files[`${name}.json`]?.sha256;
  ok(held, `${name}.json is in her fixtures but named by no manifest`);
  assert.equal(lfSha(file), held, `${name}.json is not the file the trade manifest names`);
  const r = JSON.parse(fs.readFileSync(file, "utf-8")) as Record<string, unknown>;
  const route = (r["_recorded"] as { route?: string } | undefined)?.route;
  assert.equal(route, "GET /farmer/trade", `${name}.json is AIAIC's answer to GET /farmer/trade`);
  readFrom[name] = "her fixtures (the trade manifest's sha256)";
  return r["answer"] as Record<string, unknown>;
}
/** A DERIVED answer to GET /farmer/trade in her fixtures (`_derived`: AIAIC's recording named in its `from`, with only the
 *  fields in its `changes` set as AIAIC's engine sets them), held to the trade manifest's sha256 and to the recording the
 *  manifest says it is derived from. */
function derived(name: string): Record<string, unknown> {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(fs.existsSync(file), `${name}.json is not in her fixtures`);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "trade_recording_manifest.json"), "utf-8"),
  ) as { files: Record<string, { sha256?: string; derived_from?: string }> };
  const held = manifest.files[`${name}.json`];
  ok(held?.sha256, `${name}.json is in her fixtures but named by no manifest`);
  assert.equal(lfSha(file), held.sha256, `${name}.json is not the file the trade manifest names`);
  const r = JSON.parse(fs.readFileSync(file, "utf-8")) as Record<string, unknown>;
  ok(!r["_recorded"], `${name}.json is derived, never said as a recording`);
  const d = r["_derived"] as { route?: string; from?: string } | undefined;
  assert.equal(
    d?.route,
    "GET /farmer/trade",
    `${name}.json is derived from an answer to GET /farmer/trade`,
  );
  ok(held.derived_from, `the manifest says what ${name}.json is derived from`);
  assert.equal(
    d?.from,
    held.derived_from,
    `${name}.json comes from the recording the manifest names`,
  );
  ok(
    manifest.files[held.derived_from]?.sha256,
    `${held.derived_from} is a recording the manifest holds`,
  );
  readFrom[name] = `her fixtures (DERIVED from ${held.derived_from}; the trade manifest's sha256)`;
  return r["answer"] as Record<string, unknown>;
}
/** AIAIC's Marathi crop and district names for Nashik (its recorded GET /places/crops), held to the bytes of AIAIC
 * e716bbbcaab4's `recorded_platform/places_crops_nashik_mh_mr.json` (copied byte for byte: lane A4, 4 Dec 2026). */
const MR_CROPS_SHA = "cf3589a13b8024e059e146ed0bc2f1d472ef82f6002c9c21f91c555f53c2660f";
function marathiNames(): { crops: Record<string, string>; districts: Record<string, string> } {
  const file = path.join(FIXTURES, "places_crops_nashik_mh_mr.json");
  ok(fs.existsSync(file), "places_crops_nashik_mh_mr.json is not in her fixtures");
  assert.equal(
    lfSha(file),
    MR_CROPS_SHA,
    "places_crops_nashik_mh_mr.json is AIAIC e716bbbc's recorded_platform copy",
  );
  const a = (JSON.parse(fs.readFileSync(file, "utf-8")) as { answer: Record<string, unknown> })
    .answer as { district: string; crops: { crop: string; name: string }[] };
  readFrom["places_crops_nashik_mh_mr"] = "her fixtures (sha256 pinned in this suite)";
  return {
    crops: Object.fromEntries(a.crops.map((c) => [c.crop, c.name])),
    districts: { Nashik: a.district, nashik: a.district },
  };
}

/** AIAIC's answer to a plant photo: its LIVE recording since R (16 Dec 2026, lane PL-R: recorded through a working
 *  tree's API with the plant push's measured image behind it; before, a SYNTHETIC sample of the same name ending
 *  `.sample.json`, which R replaced, and this reader still asked for it: TD39 failed from 77915dc until the main
 *  session's fix of 16 Dec 2026), held to the bytes the plant manifest names and to its kind, live (TD39: photo-first,
 *  lane PL-ANN, 9 Dec 2026). The samples that stay (check_failed's) are her plant suite's, never read here. */
function plantSample(name: string): Record<string, unknown> {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(fs.existsSync(file), `${name}.json is not in her fixtures`);
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "plant_recording_manifest.json"), "utf-8"),
  ) as { files: Record<string, { sha256?: string; kind?: string }> };
  const held = manifest.files[`${name}.json`];
  ok(held?.sha256, `${name}.json is named by no plant manifest`);
  assert.equal(held.kind, "live", `${name}.json is a live recording, as the plant manifest says`);
  assert.equal(lfSha(file), held.sha256, `${name}.json is not the file the plant manifest names`);
  const r = JSON.parse(fs.readFileSync(file, "utf-8")) as {
    synthetic?: unknown;
    answer: Record<string, unknown>;
  };
  assert.notEqual(r.synthetic, true, `${name} is a live recording, never a sample`);
  readFrom[name] = "her fixtures (AIAIC's live recording; the plant manifest's sha256)";
  return r.answer;
}

// ------------------------------------------------------------------------------------------------ the runner

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];
const tests: { name: string; run: () => Promise<void> }[] = [];
const ONLY = (process.env["AIAIC_TEST_ONLY"] ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
function test(name: string, run: () => Promise<void>) {
  if (ONLY.length && !ONLY.some((p) => name.startsWith(`${p} `))) return;
  tests.push({ name, run });
}
let around: ((fn: () => Promise<void>) => Promise<void>) | null = null;

type Lang = "en" | "mr" | "hi";

function domGlobals(window: Record<string, unknown>) {
  const g = globalThis as unknown as Record<string, unknown>;
  for (const k of Object.getOwnPropertyNames(window)) {
    if (k in g) continue;
    try {
      Object.defineProperty(g, k, { value: window[k], configurable: true, writable: true });
    } catch {
      /* a name the global keeps */
    }
  }
  for (const k of ["window", "document", "navigator", "localStorage", "sessionStorage"])
    Object.defineProperty(g, k, {
      value: k === "window" ? window : window[k],
      configurable: true,
      writable: true,
    });
  g["IS_REACT_ACT_ENVIRONMENT"] = true;
  const w = window as unknown as { HTMLElement: { prototype: Record<string, unknown> } };
  w.HTMLElement.prototype["scrollIntoView"] = function scrollIntoView() {
    /* jsdom does no layout */
  };
  const noScroll = () => undefined;
  for (const k of ["scrollTo", "scroll", "scrollBy"]) {
    Object.defineProperty(window, k, { value: noScroll, configurable: true, writable: true });
    Object.defineProperty(g, k, { value: noScroll, configurable: true, writable: true });
  }
  Object.defineProperty(window, "innerWidth", { value: 360, configurable: true });
}

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClient, QueryClientProvider, onlineManager } = await import("@tanstack/react-query");
  const router = await import("@tanstack/react-router");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  const { Route: TodayRoute } = await import("../src/routes/today");
  const { Route: IndexRoute } = await import("../src/routes/index");
  // her first use (the night run of 16-17 Nov 2026): the registration and the sign-in, mounted beside her home
  const { Route: RegisterRoute } = await import("../src/routes/register");
  const { Route: SignInRoute } = await import("../src/routes/signin");
  // the ask form and Help, mounted beside her home (lane AD, 23 Nov 2026: TD31 reads what they keep)
  const { Route: AskRoute } = await import("../src/routes/ask");
  const { Route: HelpRoute } = await import("../src/routes/help.index");
  const { getCatalog } = await import("../src/lib/catalog.functions");
  const { getPlacesCrops } = await import("../src/lib/places.functions");
  const { getTripTalukas } = await import("../src/lib/aiaic-trade.functions");
  const { getMyQueries } = await import("../src/lib/aiaic-account.functions");
  const { whoAmI, registerFarmer, signInFarmer, signOutFarmer, eraseMyAccount } =
    await import("../src/lib/aiaic-account.functions");
  // her account chip (the night audit's AUD-ANN-F1: her sign-out and her account's erasure forget the sale she kept)
  const { AccountChip } = await import("../src/components/farm/AccountChip");
  const { getPlacesDistricts } = await import("../src/lib/places.functions");
  const { recordedTrip } = await import("./aiaic_shared_scan");
  const { SaleStepper } = await import("../src/components/farm/aiaic/SaleStepper");
  // AIAIC's answer on her advice page, mounted alone (lane AD, 23 Nov 2026: TD32 reads what it keeps on its first view)
  const { SimpleAdviceHero } = await import("../src/components/farm/SimpleAdviceHero");
  // /result as she opens it, its reads, and her own reading of AIAIC's /farmer/advice (lane AD's fix round, 23 Nov 2026:
  // TD33 reads what /result keeps on its first view; TD32 reads AIAIC's recorded cards through her own reading)
  const { Route: ResultRoute } = await import("../src/routes/result");
  const { getFarmerAdvice, farmerAdviceOf } = await import("../src/lib/farmer-advice.functions");
  const { getPriceSeries } = await import("../src/lib/places.functions");
  const { getIntelligence } = await import("../src/lib/aiaic.functions");
  const { scanFirst } = await import("../src/lib/aiaic-account.functions");
  const { getNearbyMandis, getTransportEstimate, getStorageVerdict, getTodayBrief } =
    await import("../src/lib/aiaic-trade.functions");
  const { getMyTrade } = await import("../src/lib/aiaic-trade.functions");
  const { mineForBrowser } = await import("../src/lib/aiaic-trade.server");
  const {
    problem,
    laneOf,
    moneyCard,
    paymentLine,
    saleSteps,
    groupView,
    groupSaid,
    groupPaidWords,
  } = await import("../src/lib/aiaic-trade");
  const today = await import("../src/lib/aiaic-today");
  // whom a sale waits on, AIAIC's list as her app holds it (TD29: the adhtiya, 17 Nov 2026)
  const { WAITING_ON } = await import("../src/lib/aiaic-trade");
  // photo-first (lane PL-ANN, 9 Dec 2026; the plan's E3): its switch and its check, answered here; her reading of AIAIC's
  // plant answer; her built-in crop list, the ask form's own when her lists are not read (TD39)
  const { getPhotoFirst, checkPhotoFirst } = await import("../src/lib/plant.functions");
  // her location button's status on the ask form (push 3, lane LOC-ANN): answered as AIAIC says it off, so her form is as
  // before here (her location suite holds the button itself); her kept place in her account's menu (none kept), and her
  // phone's agreement ended when she signs out or erases her account (RC-08)
  const { getLocateStatus, readMyLocation, endPlaceOnPhone } =
    await import("../src/lib/aiaic-trade.functions");
  const { LOCATE_OFF } = await import("../src/lib/aiaic-location");
  const { readPlantAnswer } = await import("../src/lib/plant-answer");
  const { CROPS } = await import("../src/lib/aiaic-labels");
  return {
    React,
    createRoot,
    QueryClient,
    QueryClientProvider,
    onlineManager,
    router,
    runWithStartContext,
    DICTS,
    I18nProvider,
    TodayRoute,
    IndexRoute,
    RegisterRoute,
    SignInRoute,
    AskRoute,
    HelpRoute,
    getCatalog,
    getPlacesCrops,
    getTripTalukas,
    getMyQueries,
    whoAmI,
    registerFarmer,
    signInFarmer,
    signOutFarmer,
    eraseMyAccount,
    AccountChip,
    getPlacesDistricts,
    recordedTrip,
    SaleStepper,
    SimpleAdviceHero,
    ResultRoute,
    getFarmerAdvice,
    farmerAdviceOf,
    getPriceSeries,
    getIntelligence,
    scanFirst,
    getNearbyMandis,
    getTransportEstimate,
    getStorageVerdict,
    getTodayBrief,
    getMyTrade,
    mineForBrowser,
    problem,
    laneOf,
    moneyCard,
    paymentLine,
    saleSteps,
    groupView,
    groupSaid,
    groupPaidWords,
    WAITING_ON,
    today,
    getPhotoFirst,
    checkPhotoFirst,
    getLocateStatus,
    readMyLocation,
    endPlaceOnPhone,
    LOCATE_OFF,
    readPlantAnswer,
    CROPS,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? `(no ${lang} word for ${key})`;
  const fill = (lang: Lang, key: string, values: Record<string, string | number> = {}) =>
    Object.entries(values).reduce(
      (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
      words(lang, key),
    );
  /** A day as India's (UTC+5:30), worked out here apart from the app's own `dayOf`. */
  const istDay = (iso: string) =>
    new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);
  /** Rupees as her pages write them, worked out here apart from the app's own `rupees`. */
  const inr = (n: number) => {
    const whole = Number.isInteger(n);
    return `₹${n.toLocaleString("en-IN", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: whole ? 0 : 2,
    })}`;
  };
  /** THE ENGLISH SAFETY WORDS, PINNED LITERALLY (SK-ANN-2): never read from the dictionary the page renders. */
  const EN = {
    estimate: (amount: string) => `To you: ${amount} (an estimate until it reaches your bank)`,
    reached: (amount: string) => `Reached your bank: ${amount}`,
    gross: (amount: string) => `Agreed price: ${amount}`,
    commission: (pct: number, amount: string) => `AIAIC's commission (${pct}%): ${amount}`,
    gst: (pct: number, amount: string) => `GST on the commission (${pct}%): ${amount}`,
    transport: "Transport: no part of AIAIC's figures for this sale",
    noneDue: "Nothing is due to you on this sale: it was called off.",
    held: "AIAIC holds your money",
    stopped: "No money moves on this sale",
    warning:
      "A demonstration, not checked by farm scientists: a suggestion to discuss, never an instruction.",
    guest: "Sign in to see your own sales here. As a guest, selling in this app is practice only.",
    practice: "Practice",
    practiceTip: "A practice account: no real money, no real produce.",
    practiceStep: "(practice step)",
    kcc: "Kisan Call Centre 1800-180-1551",
    kccTel: "tel:18001801551",
    reconciled: "Quantities checked",
    problemStep: "A problem reported",
    seenByTeam: "seen by AIAIC's team",
    notRefreshed: "Could not refresh just now: this is what AIAIC said last.",
    savedFarm: "For your saved crop and district",
    // people's word of a payment made outside AIAIC, in AIAIC's own sentences (RC-ANN-3), and the words never said beside it
    saidGot: (amount: string, day: string) =>
      `You told us you got ${amount} on ${day}. AIAIC did not see this payment itself.`,
    saidGotAny: "You told us you got the money. AIAIC did not see this payment itself.",
    saidNotYet: "You told us the money has not come. This is on the AIAIC team's list.",
    buyerSays: (amount: string) =>
      `The buyer says they paid ${amount}. Check your own bank's message or UPI app.`,
    ask: "Did the buyer pay you? First check your own bank's message or UPI app.",
    notPaid: "The buyer has not paid",
    buyerPaid: "The buyer paid",
    inBank: "In your bank (the payment company's word)",
    // the buyer's payment on a group sale while no link is made, as the group sale's own page says it at its money step
    // (RC2-ANN-2), and the no-link line never said there
    groupPays: (days: number) => `The buyer says it pays within ${days} days of delivery.`,
    groupAwaited: "The buyer's payment is awaited.",
    noPayment: "No payment yet",
    paidByProvider: "The buyer paid (the payment company's word)",
    linkSent: "Link sent to the buyer: not paid yet",
    beforeHandover: "before you hand over",
  };
  /** A read that throws: the phone lost its network (DERIVED). */
  const LOST = Symbol("the phone lost its network");

  // --------------------------------------------------------------- AIAIC's recorded answers, read by her server
  const JOURNEY = recording("connected_farmer_mine_journey");
  const PAID = recording("collect_mine_paid");
  const SENDING = recording("collect_mine_processing");
  const REACHED = recording("collect_mine_processed");
  const OFFER = recording("practice_mine_with_offer");
  const EMPTY = recording("practice_mine_empty");
  const MANY = recording("buyer_farmer_mine_more_time");
  const REAL = recording("farmer_app_mine_offer_expired");
  const REAL_DIRECT = recording("farmer_app_mine_refund_owed");
  const DIRECT = recording("payout_mine_dlite_direct");
  const NO_AMOUNT = derived("derived_mine_report_without_amount");
  const MR = marathiNames();
  /** DERIVED: Hindi names standing for AIAIC's (no Hindi place list is recorded in her fixtures). */
  const HI = {
    crops: { onion: "प्याज", tur: "तूर" },
    districts: { Nashik: "नासिक", nashik: "नासिक" },
  };
  const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
  type Raw = Record<string, unknown> & {
    listings: Record<string, unknown>[];
    orders: Record<string, unknown>[];
  };
  const screenOf = (raw: Record<string, unknown>, lang: Lang = "en") => ({
    ok: true as const,
    data: {
      mine: app.mineForBrowser(copy(raw)),
      cropNames: lang === "mr" ? MR.crops : lang === "hi" ? HI.crops : {},
      districtNames: lang === "mr" ? MR.districts : lang === "hi" ? HI.districts : {},
    },
  });

  const world = {
    signedIn: true,
    // the username AIAIC holds for the account signed in (`whoAmI`): two accounts on one phone (AUD-ANN-F1)
    username: "practice-farmer",
    trade: null as unknown,
    calls: 0,
    // her registration and her sign-in, answered as a case sets them (each sent is kept, without its password)
    register: null as null | (() => unknown),
    signIn: null as null | (() => unknown),
    sent: [] as string[],
    // AIAIC's answer to /farmer/advice as her server reads it (TD33: a recording, through `farmerAdviceOf`); none: refused
    advice: null as unknown,
    // how often her page asked AIAIC's /farmer/advice (TD41: never, with no crop or no district)
    adviceAsked: 0,
    // AIAIC's crops of a district where a case sets them (TD40); none: as AIAIC not answering
    crops: null as unknown,
    // photo-first (lane PL-ANN, E3): its switch, off as AIAIC's stands unless a case turns it on (TD39); how often a page
    // asked it; her photos' checks as her phone sent them, and the answer a case plans for them
    photoFirst: false,
    switchAsked: 0,
    photoAsked: [] as Record<string, unknown>[],
    photoAnswer: null as unknown,
  };
  /** The mark of the suite's own account (`accountMark` of the username `whoAmI` answers): a sale is kept with it. */
  const HER = app.today.accountMark("practice-farmer") as string;
  const handlers = new Map<unknown, string>();
  const named = {
    whoAmI: app.whoAmI,
    getMyTrade: app.getMyTrade,
    getPlacesDistricts: app.getPlacesDistricts,
    registerFarmer: app.registerFarmer,
    signInFarmer: app.signInFarmer,
    signOutFarmer: app.signOutFarmer,
    eraseMyAccount: app.eraseMyAccount,
    getCatalog: app.getCatalog,
    getPlacesCrops: app.getPlacesCrops,
    getTripTalukas: app.getTripTalukas,
    getMyQueries: app.getMyQueries,
    getFarmerAdvice: app.getFarmerAdvice,
    getPriceSeries: app.getPriceSeries,
    getIntelligence: app.getIntelligence,
    scanFirst: app.scanFirst,
    getNearbyMandis: app.getNearbyMandis,
    getTransportEstimate: app.getTransportEstimate,
    getStorageVerdict: app.getStorageVerdict,
    getTodayBrief: app.getTodayBrief,
    getPhotoFirst: app.getPhotoFirst,
    checkPhotoFirst: app.checkPhotoFirst,
    getLocateStatus: app.getLocateStatus,
    readMyLocation: app.readMyLocation,
    endPlaceOnPhone: app.endPlaceOnPhone,
  };
  // the ask form's and Help's own reads (lane AD, TD31), and /result's reads but AIAIC's advice (its fix round, TD33):
  // answered as AIAIC not answering, each page's own failed read; her day at a glance on her Today page (push 6, item 9:
  // its answers are drawn from AIAIC's recordings by the push 6 suite, PS12-PS15), here its own failed read
  const UNREACHED = new Set([
    "getTodayBrief",
    "getCatalog",
    "getPlacesCrops",
    "getTripTalukas",
    "getMyQueries",
    "getPriceSeries",
    "getIntelligence",
    "scanFirst",
    "getNearbyMandis",
    "getTransportEstimate",
    "getStorageVerdict",
  ]);
  const unanswered: string[] = [];
  unansweredCalls = () => unanswered.splice(0);
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        if (name === "whoAmI")
          return {
            ...ctx,
            result: {
              signedIn: world.signedIn,
              username: world.signedIn ? world.username : null,
              displayName: null,
              signedOutNote: false,
              erasedNote: false,
            },
          };
        if (name === "getMyTrade") {
          world.calls += 1;
          if (world.trade === LOST) throw new TypeError("the phone lost its network");
          return { ...ctx, result: world.trade };
        }
        // AIAIC's recorded districts (Maharashtra in English; Madhya Pradesh in en, mr, hi), as the kit suites answer them;
        // a list no recording holds is answered as AIAIC not answering, as the page's own failed read
        if (name === "getPlacesDistricts")
          return {
            ...ctx,
            result: app.recordedTrip("districts", ctx["data"] as Record<string, unknown>, {}) ?? {
              ok: false,
              districts: [],
              error: "AIAIC did not answer",
            },
          };
        // her sign-out and her account's erasure, as AIAIC answers them: she is no longer signed in (AUD-ANN-F1)
        if (name === "signOutFarmer" || name === "eraseMyAccount") {
          world.sent.push(name);
          world.signedIn = false;
          return { ...ctx, result: { ok: true } };
        }
        if (
          (name === "registerFarmer" || name === "signInFarmer") &&
          world[name === "registerFarmer" ? "register" : "signIn"]
        ) {
          world.sent.push(name);
          return {
            ...ctx,
            result: (world[name === "registerFarmer" ? "register" : "signIn"] as () => unknown)(),
          };
        }
        // her location button (lane LOC-ANN): AIAIC says it off, so it is not drawn
        if (name === "getLocateStatus")
          return { ...ctx, result: { ok: true, data: app.LOCATE_OFF } };
        if (name === "readMyLocation")
          return { ...ctx, result: { ok: true, data: { kept: null, consents: [] } } };
        if (name === "endPlaceOnPhone") {
          world.sent.push(name);
          return { ...ctx, result: { ok: true, data: {} } };
        }
        // photo-first (lane PL-ANN, E3): its switch as the case sets it; her photo's check where a case plans its answer
        if (name === "getPhotoFirst") {
          world.switchAsked += 1;
          return { ...ctx, result: { enabled: world.photoFirst } };
        }
        if (name === "checkPhotoFirst" && world.photoAnswer) {
          world.photoAsked.push(ctx["data"] as Record<string, unknown>);
          return { ...ctx, result: world.photoAnswer };
        }
        if (name === "getFarmerAdvice") world.adviceAsked += 1;
        if (name === "getFarmerAdvice" && world.advice) return { ...ctx, result: world.advice };
        if (name === "getPlacesCrops" && world.crops) return { ...ctx, result: world.crops };
        if (name && (UNREACHED.has(name) || name === "getFarmerAdvice"))
          throw new TypeError("AIAIC did not answer (this suite)");
        unanswered.push(String(name ?? "a server function this suite does not know"));
        throw new Error("a server function this suite does not answer");
      },
    },
  };
  around = (fn) =>
    app.runWithStartContext({ startOptions: { functionMiddleware: [rpc] } } as never, fn);
  const learn = async () => {
    for (const [name, fn] of Object.entries(named)) {
      const reader = {
        options: {
          client: async (ctx: Record<string, unknown>) => {
            handlers.set(ctx["extractedFn"], name);
            return { ...ctx, result: null };
          },
        },
      };
      await app.runWithStartContext(
        { startOptions: { functionMiddleware: [reader] } } as never,
        () => (fn as (opts: { data: unknown }) => Promise<unknown>)({ data: { lang: "en" } }),
      );
    }
    assert.equal(
      new Set([...handlers.keys()].filter((x) => typeof x === "function")).size,
      Object.keys(named).length,
      "each server function the page calls is told apart by its own handler",
    );
  };

  // ------------------------------------------------------------------------------------------- her finger
  const turn = () =>
    new Promise<void>((done) => {
      let fired = false;
      setTimeout(() => {
        fired = true;
        done();
      }, 0);
      const spin = () => {
        if (!fired) setImmediate(spin);
      };
      setImmediate(spin);
    });
  const settle = async (ms = 150) => {
    const from = Date.now();
    for (let i = 0; i < 30 || Date.now() - from < ms; i++)
      await act(async () => {
        await turn();
      });
  };
  const waitFor = async <T>(find: () => T, what: string): Promise<NonNullable<T>> => {
    for (let i = 0; i < 60; i++) {
      const v = find();
      if (v) return v as NonNullable<T>;
      await settle(50);
    }
    assert.fail(`${what}: not there after 3 s`);
  };

  // ------------------------------------------------------------------------------------------- her page
  type Page = Awaited<ReturnType<typeof mount>>;
  const mount = async (
    lang: Lang,
    trade: unknown,
    {
      signedIn = true,
      at = "/today",
      keep = false,
      user = "practice-farmer",
      chip = false,
      advice = null,
    }: {
      signedIn?: boolean;
      at?: string;
      keep?: boolean;
      user?: string;
      chip?: boolean;
      /** AIAIC's answer to /farmer/advice as her server reads it (TD33); none: AIAIC not answering. */
      advice?: unknown;
    } = {},
  ) => {
    world.signedIn = signedIn;
    world.username = user;
    world.trade = trade;
    world.calls = 0;
    world.advice = advice;
    if (!keep) {
      window.localStorage.clear();
      window.sessionStorage.clear();
    }
    window.localStorage.setItem("aiaic.lang", lang);
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const R = app.router;
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            // her account chip above the page, as her top bar draws it, where a case asks for it
            children: chip
              ? [h(app.AccountChip, { key: "chip" }), h(R.Outlet, { key: "page" })]
              : h(R.Outlet),
          }),
        }),
    });
    const todayRoute = app.TodayRoute.update({
      id: "/today",
      path: "/today",
      getParentRoute: () => root,
    } as never);
    const indexRoute = app.IndexRoute.update({
      id: "/",
      path: "/",
      getParentRoute: () => root,
    } as never);
    const registerRoute = app.RegisterRoute.update({
      id: "/register",
      path: "/register",
      getParentRoute: () => root,
    } as never);
    const signInRoute = app.SignInRoute.update({
      id: "/signin",
      path: "/signin",
      getParentRoute: () => root,
    } as never);
    const askRoute = app.AskRoute.update({
      id: "/ask",
      path: "/ask",
      getParentRoute: () => root,
    } as never);
    const helpRoute = app.HelpRoute.update({
      id: "/help",
      path: "/help",
      getParentRoute: () => root,
    } as never);
    const resultRoute = app.ResultRoute.update({
      id: "/result",
      path: "/result",
      getParentRoute: () => root,
    } as never);
    const router = R.createRouter({
      routeTree: root.addChildren([
        todayRoute as never,
        indexRoute as never,
        registerRoute as never,
        signInRoute as never,
        askRoute as never,
        helpRoute as never,
        resultRoute as never,
      ]),
      history: R.createMemoryHistory({ initialEntries: [at] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await app.runWithStartContext(
      { startOptions: { functionMiddleware: [rpc] } } as never,
      async () => {
        await act(async () => {
          await router.load();
          reactRoot.render(h(R.RouterProvider, { router: router as never }));
        });
      },
    );
    await settle(300);
    const q = (sel: string) => container.querySelector(sel);
    const all = (sel: string) => [...container.querySelectorAll(sel)];
    return {
      container,
      router,
      q,
      all,
      text: () => (container.textContent ?? "").replace(/\s+/g, " "),
      items: () => all('[data-testid="today-item"]'),
      /** Her records read again, as the page does every 15 s and when she comes back to it. */
      reread: async () => {
        await app.runWithStartContext(
          { startOptions: { functionMiddleware: [rpc] } } as never,
          async () => {
            await act(async () => {
              await qc.refetchQueries({ queryKey: ["aiaic-mine"] });
            });
            await settle(200);
          },
        );
      },
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
        qc.clear();
      },
    };
  };
  const press = async (el: Element | null | undefined, what: string) => {
    ok(el, `there is ${what} to press`);
    await app.runWithStartContext(
      { startOptions: { functionMiddleware: [rpc] } } as never,
      async () => {
        await act(async () => {
          (el as HTMLElement).click();
        });
        await settle(200);
      },
    );
  };
  /** Her page once AIAIC's records are on it (or its problem, or its empty state). */
  const ready = (p: Page) =>
    waitFor(
      () =>
        p.q('[data-testid="today-items"]') ??
        p.q('[data-testid="today-empty"]') ??
        p.q('[data-testid="today-problem"]') ??
        p.q("[data-crisis]") ??
        p.q('[data-testid="today-guest"]'),
      "her page, read",
    );
  const statusOf = (scope: Element, testid: string) => {
    const box = scope.querySelector(`[data-testid="${testid}"]`);
    ok(box, `${testid} is on her sale`);
    return {
      codes: [...box.querySelectorAll("[data-status]")].map((s) => s.getAttribute("data-status")),
      text: (box.querySelector("dd")?.textContent ?? "").replace(/\s+/g, " ").trim(),
    };
  };
  /** What her GROUP sale's own page says at its money step (`GroupSaleSteps`: AIAIC's sentence for her money,
   *  `groupPaidWords`, else the step's own words, `groupSaid`), from AIAIC's answer as her server reads it and the offer
   *  the page finds for the order (`AiaicOrderDetail`); and whether that page draws a payment card (only once a link is
   *  made). */
  const groupPage = (lang: Lang, raw: Record<string, unknown>) => {
    const mine = app.mineForBrowser(copy(raw));
    const order = mine.orders[0];
    ok(order?.pool, "a group sale's order with its group facts");
    const offer =
      mine.listings.flatMap((l) => l.offers).find((o) => o.offer_id === order.offer_id) ?? null;
    const t = (k: string, v?: Record<string, string | number>) => fill(lang, k, v ?? {});
    const paid = app.groupView(order.pool, offer, order, {}).steps.find((s) => s.key === "paid");
    ok(paid && paid.state !== "none", "the group page's money step is part of her sale");
    return {
      moneyStep: app.groupPaidWords(t, order) ?? app.groupSaid(t, paid.say),
      paymentCard: order.payment.link_made,
    };
  };
  const hrefOf = (el: Element | null) => el?.getAttribute("href") ?? null;
  /** AIAIC's crisis answer as her server reads it, with the helplines of AIAIC's recorded crisis answer (DERIVED). */
  const crisisProblem = () => {
    const crisisAnswer = JSON.parse(
      fs.readFileSync(path.join(FIXTURES, "safety_check_crisis.json"), "utf-8"),
    ) as {
      answer: {
        answer: string;
        message: string;
        talk_to_someone: { name: string; phone: string }[];
      };
    };
    return app.problem("crisis", {
      crisis: {
        answer: crisisAnswer.answer.answer,
        message: crisisAnswer.answer.message,
        helplines: crisisAnswer.answer.talk_to_someone.map((x) => ({
          name: x.name,
          phone: x.phone,
        })),
      },
    });
  };
  const latinIn = (root: Element) => {
    const out: string[] = [];
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || el.closest("[data-name]")) continue;
      for (const w of (n.textContent ?? "").match(/[A-Za-z]{2,}/g) ?? [])
        if (w !== "AIAIC") out.push(w);
    }
    for (const el of root.querySelectorAll("[aria-label],[title],[placeholder]"))
      for (const at of ["aria-label", "title", "placeholder"])
        for (const w of el.getAttribute(at)?.match(/[A-Za-z]{2,}/g) ?? [])
          if (w !== "AIAIC") out.push(w);
    return out;
  };
  /** The innermost elements that hold the words whole (spaces folded). */
  const foldSpace = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
  const holdersOf = (root: Element, words: string): Element[] => {
    const want = foldSpace(words);
    return [...root.querySelectorAll("*")].filter(
      (el) =>
        foldSpace(el.textContent).includes(want) &&
        ![...el.children].some((c) => foldSpace(c.textContent).includes(want)),
    );
  };
  /** A must-keep on her first view (lane AD's fix round, AD-03): drawn, and neither behind a closed details nor inside
   *  More details nor hidden. `textContent` alone holds the body of a closed details too. */
  const onFirstView = (root: Element, words: string, what: string) => {
    const at = holdersOf(root, words);
    ok(at.length > 0, `${what}: drawn`);
    for (const el of at) {
      ok(!el.closest("details:not([open])"), `${what}: not behind a closed details`);
      ok(!el.closest("#advice-expanded-details"), `${what}: not inside More details`);
      ok(!el.closest("[hidden],[aria-hidden='true']"), `${what}: not hidden`);
    }
  };
  /** THE MARATHI AND HINDI WORDS LANE AD REMOVED (b352405's dictionaries: the keys it took out, and the part it cut from
   *  each shortened line), page by page, pinned literally: none may come back (its fix round, AD-04). */
  const GONE: Record<"mr" | "hi", Record<string, string[]>> = {
    mr: {
      landing: [
        "हे कसे चालते",
        "आम्ही आजची खरी आकडेवारी वाचतो",
        "आजची खरी आकडेवारी सोप्या शब्दांत दाखवतो",
        "झाडाच्या फोटोची तपासणी",
        "एका वेळी एक पायरी",
      ],
      today: [
        "प्रत्येक निवड तुम्हाला हवी ती पायरी उघडते",
        "एका वेळी एक पायरी",
        "तुम्ही पीक विकू शकता, किंवा आजचा भाव पाहू शकता",
      ],
      ask: [
        "महाराष्ट्रातील ३६ जिल्हे",
        "भावाचा सल्ला एका वेळी एकाच मंडीसाठी काढला जातो",
        "तुमच्या शेतासाठी ऐच्छिक माहिती",
        "अधिकृत भूजल व माती माहिती सूचना",
      ],
      help: ["भाव, साठवण, वाहतूक, विक्री किंवा ॲपबद्दल"],
      register: ["तुमचे प्रश्न आणि विक्री या फोनऐवजी"],
      signin: ["नोंदणी करताना दिलेल्या वापरकर्ता नावाने"],
    },
    hi: {
      landing: [
        "यह कैसे काम करता है",
        "हम आज के असली आँकड़े पढ़ते हैं",
        "आज के असली आँकड़े आसान शब्दों में दिखाएँगे",
        "पौधे की फोटो की जाँच",
        "एक बार में एक कदम",
      ],
      today: [
        "हर चुनाव आपको ज़रूरी कदम खोलता है",
        "एक बार में एक कदम",
        "आप फ़सल बेच सकते हैं, या आज का भाव देख सकते हैं",
      ],
      ask: [
        "महाराष्ट्र के 36 ज़िले",
        "भाव की सलाह एक बार में एक ही मंडी के लिए बनती है",
        "आपके खेत का ऐच्छिक रिकॉर्ड",
        "आधिकारिक भूजल और मिट्टी सूचना",
      ],
      help: ["भाव, भंडारण, परिवहन, बिक्री या ऐप के बारे में"],
      register: ["आपके प्रश्न और बिक्री इस फ़ोन के बजाय"],
      signin: ["पंजीकरण के समय दिए उपयोगकर्ता नाम और पासवर्ड से"],
    },
  };
  /** Latin words on her page beyond the names a page may hold: AIAIC's name and the names it sends (`latinIn`), the
   *  language switcher's own name for English (each language is named there in its own script, so that a reader of
   *  Marathi finds English), and "APMC", the market committee's name in her Marathi and Hindi words as on AIAIC's mandi
   *  names (in her dictionaries since before lane AD). */
  const latinBeyondNames = (root: Element) => {
    const out = latinIn(root);
    for (const b of root.querySelectorAll('[role="radiogroup"] [role="radio"]'))
      if (b.textContent === "English" && out.includes("English"))
        out.splice(out.indexOf("English"), 1);
    return out.filter((w) => w !== "APMC");
  };
  /** Her Marathi or Hindi page says no English word and none of the words lane AD removed from it (AD-04). */
  const saysNoEnglishNorGone = (root: Element, lang: Lang, page: string) => {
    if (lang === "en") return;
    assert.deepEqual(latinBeyondNames(root), [], `${lang} ${page}: no English word`);
    const text = foldSpace(root.textContent);
    for (const gone of GONE[lang][page] ?? [])
      ok(!text.includes(gone), `${lang} ${page}: the removed words "${gone}" are not back`);
  };

  // ============================================================================================ TD1

  test("TD1 AIAIC's lane reaches her page through her server's own reading, field by field: its code and whom the sale waits on, from AIAIC's recorded answer; a code or a waiting word outside AIAIC's lists is none", async () => {
    const raw = JOURNEY as Raw;
    const recorded = raw.orders[0]?.["lane"] as Record<string, unknown>;
    assert.deepEqual(
      { code: recorded["code"], waiting_on: recorded["waiting_on"] },
      { code: "being_readied", waiting_on: "farmer" },
      "the recording: being readied, waiting on her",
    );
    const read = app.mineForBrowser(copy(raw)).orders[0]?.lane;
    assert.deepEqual(
      read,
      { code: "being_readied", since: recorded["since"], waiting_on: "farmer", synthetic: true },
      "her server passes AIAIC's lane, field by field",
    );
    assert.equal(
      app.laneOf({ ...recorded, code: "shipped" }),
      null,
      "a code outside AIAIC's list is no lane",
    );
    assert.equal(
      app.laneOf({ ...recorded, waiting_on: "partner:courier" })?.waiting_on,
      null,
      "a waiting word outside AIAIC's list is none",
    );
    assert.equal(app.laneOf("agreed"), null, "a lane that is not a block is none");
    const withExtra = app.mineForBrowser({
      ...copy(raw),
      orders: [{ ...copy(raw.orders[0]), lane: { ...recorded, note: "kept on AIAIC's side" } }],
    }).orders[0]?.lane as Record<string, unknown> | null | undefined;
    ok(
      withExtra && !("note" in withExtra),
      "nothing else of AIAIC's lane block reaches her browser",
    );
  });

  // ============================================================================================ TD2

  test("TD2 her sale on AIAIC's recorded group journey: four separate states (the order being readied, no payment, the collection and the testing each a practice step done, her money not paid), said as part of a group sale with no stale handover step and no 'needs you' (AUD-3), and no 'step n of 5' of a sale sold alone, on the recording, on a copy whose buyer paid and on one whose group facts AIAIC did not send (RC-ANN-1); the buyer's payment while no link is made said as the group sale's own page says it at its money step ('The buyer says it pays within 3 days of delivery.', in English, Marathi and Hindi; the buyer's terms not said: 'awaited'; no group facts sent: the payment's own state), never 'agree the payment with the buyer before you hand over', a link made (paid, or sent and not paid): the sale page's own line, which the group page's payment card says too, called off before any link: the sale page's own line there (the payment's own state), and a sale sold alone keeps its page's line (RC2-ANN-2); and a direct sale waiting on her (AIAIC's recording of a real account): her next step in the order's own terms, whom it waits on (her), 'needs you', no practice word; the sale's own page one press away", async () => {
    const direct = await mount("en", screenOf(REAL_DIRECT));
    try {
      await ready(direct);
      const raw = (REAL_DIRECT as Raw).orders.find(
        (o) => o["her_next_step"] === "farmer_delivers" && !o["pool_id"],
      ) as Record<string, unknown>;
      ok(raw, "the recording holds a direct sale she delivers");
      const sale = direct
        .items()
        .find((i) => i.getAttribute("data-id") === String(raw["order_id"])) as Element;
      ok(sale, "that sale is on her page");
      assert.equal(
        sale.querySelector('[data-testid="today-next"]')?.textContent,
        words("en", "aiaic.sale.next.farmer_delivers"),
        "her next step, in the order's own terms",
      );
      assert.equal(
        sale.querySelector('[data-testid="today-waiting"]')?.getAttribute("data-waiting"),
        "farmer",
      );
      assert.equal(
        sale.querySelector('[data-testid="today-waiting"]')?.textContent,
        words("en", "aiaic.today.waiting.farmer"),
      );
      ok(sale.querySelector('[data-testid="today-needs-you"]'), "it says it needs her");
      ok(
        !sale.querySelector('[data-testid="today-practice-chip"]'),
        "a real sale: no practice word",
      );
      const firstNeeds = direct.items()[0]?.querySelector('[data-testid="today-needs-you"]');
      ok(firstNeeds, "what needs her leads the page");
    } finally {
      await direct.unmount();
    }
    const p = await mount("en", screenOf(JOURNEY));
    try {
      await ready(p);
      const items = p.items();
      assert.equal(items.length, 1, "one sale");
      const sale = items[0] as Element;
      assert.equal(sale.getAttribute("data-kind"), "sale");
      const order = statusOf(sale, "today-state-order");
      const pay = statusOf(sale, "today-state-payment");
      const delivery = statusOf(sale, "today-state-delivery");
      const money = statusOf(sale, "today-state-money");
      assert.deepEqual(order.codes, ["being_readied"], "the order: AIAIC's lane");
      const recordedLane = (JOURNEY as Raw).orders[0]?.["lane"] as Record<string, unknown>;
      assert.equal(
        sale.querySelector('[data-testid="today-lane-word"]')?.textContent,
        "Being readied",
        "the order's word",
      );
      assert.equal(
        sale.querySelector('[data-testid="today-lane-since"]')?.textContent,
        `since ${istDay(String(recordedLane["since"]))}`,
        "since when, as AIAIC records it (SK-ANN-4)",
      );
      assert.deepEqual(pay.codes, ["not_connected"], "the buyer's payment: its own state");
      // ITS WORDS (RC2-ANN-2): her lot was collected at the collection centre, no link is made, and AIAIC still says
      // `not_handed_over_yet`; the group sale's own page draws no payment card here and says, at its money step, how
      // fast the buyer pays. Never the no-link line's "agree the payment with the buyer before you hand over"
      const recordedMoney = (JOURNEY as Raw).orders[0]?.["money"] as Record<string, unknown>;
      assert.deepEqual(
        [
          ((JOURNEY as Raw).orders[0]?.["pool"] as Record<string, unknown>)["pay_within_days"],
          (recordedMoney["why_not_report"] as Record<string, unknown>)["code"],
        ],
        [3, "not_handed_over_yet"],
        "the recording: the buyer pays within 3 days; AIAIC still says her produce is not handed over",
      );
      assert.equal(
        pay.text,
        EN.groupPays(3),
        `the buyer's payment on a group sale with no link: the group page's money step, never "before you hand over" (RC2-ANN-2; it said "${pay.text}")`,
      );
      const page = groupPage("en", JOURNEY);
      assert.deepEqual(
        [pay.text, page.paymentCard],
        [page.moneyStep, false],
        "as the group sale's own page says it at its money step, where it draws no payment card",
      );
      ok(
        !(sale.textContent ?? "").includes(EN.beforeHandover),
        "nothing on her group sale says 'before you hand over'",
      );
      assert.deepEqual(
        delivery.codes,
        ["aggregation:done", "quality_grading:done"],
        "the delivery: each step AIAIC recorded, testing among them",
      );
      ok(
        delivery.text.includes(words("en", "aiaic.today.stage.quality_grading")) &&
          sale.querySelectorAll('[data-testid="today-practice-step"]').length === 2,
        "each recorded step says it is a practice step",
      );
      const recordedSteps = (JOURNEY as Raw).orders[0]?.["fulfilment"] as Record<string, unknown>[];
      assert.deepEqual(
        [...sale.querySelectorAll('[data-testid="today-step-known"]')].map((e) => e.textContent),
        recordedSteps.map((x) => istDay(String(x["created_at"]))),
        "each step's day, as AIAIC recorded it (SK-ANN-4)",
      );
      assert.deepEqual(money.codes, ["not_paid"], "her money: its own state");
      const four = new Set([order.text, pay.text, delivery.text, money.text]);
      assert.equal(four.size, 4, "four states, four different words: never one blended state");
      const recorded = (JOURNEY as Raw).orders[0] as Record<string, unknown>;
      assert.deepEqual(
        [recorded["her_next_step"], (recorded["lane"] as Record<string, unknown>)["waiting_on"]],
        ["collection_point", "farmer"],
        "the recording: AIAIC still names her handover after the collection was recorded",
      );
      assert.equal(
        p.q('[data-testid="today-group"]')?.textContent,
        words("en", "aiaic.today.sale.group"),
        "said as part of a group sale, its steps on the sale's page",
      );
      ok(
        !p.q('[data-testid="today-next"]') && !p.q('[data-testid="today-waiting"]'),
        "no stale handover step, nobody named as waited on (AUD-3)",
      );
      ok(!sale.querySelector('[data-testid="today-needs-you"]'), "no 'needs you' on a stale word");
      ok(
        !sale.querySelector('[data-testid="today-progress"]'),
        `a group sale: no 'step n of 5' of a sale sold alone, whose steps say another step and number than the group's own page (RC-ANN-1; it said "${p.q('[data-testid="today-progress"]')?.textContent ?? ""}")`,
      );
      ok(
        sale.querySelector('[data-testid="today-practice-chip"]'),
        "a practice sale says practice",
      );
      const orderId = String((JOURNEY as Raw).orders[0]?.["order_id"]);
      assert.equal(
        hrefOf(p.q('[data-testid="today-see-sale"]')),
        `/orders/${orderId}`,
        "the sale's own page",
      );
      for (const s of sale.querySelectorAll("[data-status]"))
        ok(
          s.querySelector("svg") && (s.textContent ?? "").trim().length > 2,
          `the status ${s.getAttribute("data-status")} has an icon and a word, never colour alone`,
        );
    } finally {
      await p.unmount();
    }
    // DERIVED, in memory: the same recorded group order with the buyer's payment made (in a group sale the payment comes
    // after the collection: `payment_state` and the payment's state paid, a link made; the re-check's RC-ANN-1 case, where
    // the page said "Step 3 of 5: handing over your produce" while her produce was at the collection point), and the same
    // order with AIAIC's group facts not sent (`pool` removed, `pool_id` kept: an AIAIC that sends none)
    const paidCopy = copy(JOURNEY) as Raw;
    const paidOrder = paidCopy.orders[0] as Record<string, unknown>;
    paidOrder["payment_state"] = "paid";
    paidOrder["payment"] = {
      ...(paidOrder["payment"] as Record<string, unknown>),
      state: "paid",
      link_made: true,
    };
    const bare = copy(JOURNEY) as Raw;
    delete (bare.orders[0] as Record<string, unknown>)["pool"];
    ok((bare.orders[0] as Record<string, unknown>)["pool_id"], "the bare copy keeps its pool_id");
    // DERIVED, in memory: the same recorded group order with the buyer's pay terms not said (`pool.pay_within_days` null)
    const noTerms = copy(JOURNEY) as Raw;
    ((noTerms.orders[0] as Record<string, unknown>)["pool"] as Record<string, unknown>)[
      "pay_within_days"
    ] = null;
    // DERIVED, in memory: the same recorded group order with the buyer's link made and not paid (`payment_state` and the
    // payment's state link_created, a link made). Its group page then draws its payment card, and its money step is
    // still awaited, so only the link decides what is said (the paid copy's money step is not awaited)
    const linkCopy = copy(JOURNEY) as Raw;
    const linkOrder = linkCopy.orders[0] as Record<string, unknown>;
    linkOrder["payment_state"] = "link_created";
    linkOrder["payment"] = {
      ...(linkOrder["payment"] as Record<string, unknown>),
      state: "link_created",
      link_made: true,
    };
    // DERIVED, in memory: the same recorded group order called off before any link, with only the fields AIAIC's call-off
    // sets (`store.cancel_order`: the state, the reason's code, the time, the lane called off; `money_for_her`: no report
    // taken, order_closed). Its money step is no longer awaited (stopped), and nobody's word is held
    const offCopy = copy(JOURNEY) as Raw;
    const offOrder = offCopy.orders[0] as Record<string, unknown>;
    const offAt = "2026-11-14T06:00:00+00:00";
    offOrder["order_state"] = "cancelled";
    offOrder["cancel_reason_code"] = "buyer_called_off";
    offOrder["updated_at"] = offAt;
    offOrder["lane"] = { code: "called_off", since: offAt, waiting_on: null, synthetic: true };
    const offMoney = offOrder["money"] as Record<string, unknown>;
    offMoney["can_report"] = false;
    offMoney["why_not_report"] = {
      code: "order_closed",
      why: "The order was called off: it takes no payment report.",
    };
    // the buyer's payment on each (RC2-ANN-2): a link made (paid, or sent and not paid), the sale page's own line, which
    // the group page's payment card says too; no group facts sent, the payment's own state; the buyer's terms not said,
    // the group page's money step for that; called off before any link, the sale page's own line on a sale called off
    // (the payment's own state, as before the fix); never "before you hand over"
    for (const [raw, what, code, paySaid, says] of [
      [paidCopy, "the buyer paid", "paid", EN.paidByProvider, "line"],
      [linkCopy, "a link sent to the buyer, not paid", "link_created", EN.linkSent, "line"],
      [bare, "AIAIC's group facts not sent", "not_connected", EN.noPayment, "state"],
      [noTerms, "the buyer's pay terms not said", "not_connected", EN.groupAwaited, "step"],
      [offCopy, "her sale called off before any link", "not_connected", EN.noPayment, "line"],
    ] as const) {
      const g = await mount("en", screenOf(raw));
      try {
        await ready(g);
        const s = g.items().find((i) => i.getAttribute("data-kind") === "sale");
        ok(s, `${what}: her group sale is on her page`);
        const payNow = statusOf(s, "today-state-payment");
        assert.deepEqual(payNow.codes, [code], `${what}: the buyer's payment, its own state`);
        assert.equal(
          payNow.text,
          paySaid,
          `${what}: the buyer's payment's words (RC2-ANN-2; it said "${payNow.text}")`,
        );
        const read = app.mineForBrowser(copy(raw)).orders[0];
        ok(read, `${what}: her order, as her server reads it`);
        if (says === "line") {
          assert.equal(
            payNow.text,
            words("en", app.paymentLine(read).key),
            `${what}: the sale page's own payment line`,
          );
          if (read.payment.link_made)
            assert.equal(
              groupPage("en", raw).paymentCard,
              true,
              `${what}: a link made, the group sale's own page draws its payment card with that line`,
            );
          else
            assert.equal(
              s.getAttribute("data-lane"),
              "called_off",
              `${what}: the order, called off`,
            );
        } else if (says === "state")
          assert.equal(
            payNow.text,
            words("en", `aiaic.pay.state.${read.payment.state}`),
            `${what}: the payment's own state, with no group page to say more`,
          );
        else
          assert.equal(
            payNow.text,
            groupPage("en", raw).moneyStep,
            `${what}: as the group sale's own page says it at its money step`,
          );
        ok(
          !(s.textContent ?? "").includes(EN.beforeHandover),
          `${what}: never "before you hand over" on a group sale`,
        );
        ok(
          !s.querySelector('[data-testid="today-progress"]'),
          `${what}: no 'step n of 5' on a group sale (RC-ANN-1; it said "${s.querySelector('[data-testid="today-progress"]')?.textContent ?? ""}")`,
        );
        assert.equal(
          s.querySelector('[data-testid="today-group"]')?.textContent,
          words("en", "aiaic.today.sale.group"),
          `${what}: said as part of a group sale, its steps on the sale's page`,
        );
        ok(
          !s.querySelector('[data-testid="today-next"]') &&
            !s.querySelector('[data-testid="today-waiting"]'),
          `${what}: no stale handover step, nobody named as waited on`,
        );
      } finally {
        await g.unmount();
      }
    }
    // Marathi and Hindi: the group page's own sentence for the buyer's terms, never the no-link line, no English word
    for (const lang of ["mr", "hi"] as const) {
      const m = await mount(lang, screenOf(JOURNEY, lang));
      try {
        await ready(m);
        const s = m.items().find((i) => i.getAttribute("data-kind") === "sale");
        ok(s, `${lang}: her group sale is on her page`);
        const payL = statusOf(s, "today-state-payment");
        assert.equal(
          payL.text,
          fill(lang, "aiaic.group.pay_within", { days: "3" }),
          `${lang}: the buyer's terms in AIAIC's words (it said "${payL.text}")`,
        );
        assert.equal(
          payL.text,
          groupPage(lang, JOURNEY).moneyStep,
          `${lang}: as the group sale's own page says it`,
        );
        ok(payL.text !== words(lang, "aiaic.pay.no_link"), `${lang}: never the no-link line`);
        const box = s.querySelector('[data-testid="today-state-payment"]');
        ok(box, `${lang}: the payment line`);
        assert.deepEqual(latinIn(box), [], `${lang}: no English word in the buyer's payment`);
      } finally {
        await m.unmount();
      }
    }
    // A SALE SOLD ALONE keeps its own page's payment line (`paymentLine`, WF-05), the no-link line among them: the only sale
    // sold alone in her fixtures that says it (AIAIC's recording of a payment recorded as made outside AIAIC)
    const soloRaw = (DIRECT as Raw).orders.find(
      (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
    );
    ok(soloRaw && !soloRaw["pool"] && !soloRaw["pool_id"], "the recording holds a sale sold alone");
    const soloRead = app
      .mineForBrowser(copy(DIRECT))
      .orders.find((o) => o.order_id === soloRaw["order_id"]);
    ok(soloRead, "that sale, as her server reads it");
    assert.equal(
      app.paymentLine(soloRead).key,
      "aiaic.pay.no_link",
      "its own page's payment line there: the no-link line",
    );
    const solo = await mount("en", screenOf(DIRECT));
    try {
      await ready(solo);
      const s = solo.items().find((i) => i.getAttribute("data-id") === String(soloRaw["order_id"]));
      ok(s, "the sale sold alone is on her page");
      assert.equal(
        statusOf(s, "today-state-payment").text,
        words("en", app.paymentLine(soloRead).key),
        "a sale sold alone: her sale page's own payment line, unchanged",
      );
    } finally {
      await solo.unmount();
    }
  });

  // ============================================================================================ TD3

  test("TD3 her money's parts said apart on AIAIC's recorded sends, every figure the recorded one and every safety word pinned: held for the pickup (her amount an estimate), sent but not reached (still an estimate), reached her bank (confirmed, the payment company's word); the agreed price gross, AIAIC's commission and the GST on it each on its own line with its rate, transport said as no part of AIAIC's figures; the sale's step n of 5", async () => {
    const cases: [Record<string, unknown>, string, string, "yes" | "no", string][] = [
      [PAID, "collect_mine_paid", "held", "no", "Step 3 of 5: handing over your produce"],
      [SENDING, "collect_mine_processing", "sent", "no", "Step 4 of 5: the delivery to the buyer"],
      [
        REACHED,
        "collect_mine_processed",
        "reached",
        "yes",
        "Step 4 of 5: the delivery to the buyer",
      ],
    ];
    for (const [raw, name, state, confirmed, progress] of cases) {
      const order = (raw as Raw).orders.find((o) => o["from_aiaic"]) as Record<string, unknown>;
      const fa = order["from_aiaic"] as Record<string, unknown>;
      const one = { ...copy(raw), orders: [copy(order)] };
      const p = await mount("en", screenOf(one));
      try {
        await ready(p);
        const sale = p.items()[0] as Element;
        assert.deepEqual(
          statusOf(sale, "today-state-money").codes,
          [state],
          `${name}: her money ${state}`,
        );
        const text = (id: string) => p.q(`[data-testid="${id}"]`)?.textContent ?? null;
        if (state === "held") {
          const holds = fa["holds"] as Record<string, unknown>;
          ok(statusOf(sale, "today-state-money").text.startsWith(EN.held), `${name}: said as held`);
          assert.equal(
            p.q('[data-testid="today-money-why"]')?.textContent,
            words("en", `aiaic.money.holds.waits_for.${String(holds["waits_for"])}`),
            `${name}: why AIAIC holds it, AIAIC's own reason`,
          );
        }
        assert.equal(
          text("today-progress"),
          progress,
          `${name}: step n of 5, said as the step in progress, never as a milestone reached`,
        );
        const toHer = p.q('[data-testid="today-money-to-her"]');
        ok(toHer, `${name}: her amount is said`);
        assert.equal(
          toHer.getAttribute("data-confirmed"),
          confirmed,
          `${name}: confirmed only once it reached her bank`,
        );
        const amount = inr(fa["to_her_inr"] as number);
        assert.equal(
          toHer.textContent,
          confirmed === "yes" ? EN.reached(amount) : EN.estimate(amount),
          `${name}: ${confirmed === "yes" ? "confirmed" : "an estimate until it reaches her bank"}, AIAIC's own figure`,
        );
        assert.equal(
          text("today-money-gross"),
          EN.gross(inr(order["amount_inr"] as number)),
          `${name}: the agreed price, gross (the order's own amount, never her net)`,
        );
        assert.equal(
          text("today-money-commission"),
          EN.commission(fa["commission_percent"] as number, inr(fa["commission_inr"] as number)),
          `${name}: AIAIC's commission, its rate and amount as the payment link's record holds them`,
        );
        assert.equal(
          text("today-money-gst"),
          EN.gst(fa["gst_percent"] as number, inr(fa["gst_inr"] as number)),
          `${name}: the GST on it, on its own line (SK-ANN-8)`,
        );
        assert.equal(
          text("today-money-transport"),
          EN.transport,
          `${name}: transport said, never folded in`,
        );
        ok(
          !p.q('[data-testid="today-money-none-due"]'),
          `${name}: a sale under way is not said called off`,
        );
        const details = p.q('[data-testid="today-money-more"]') as HTMLDetailsElement | null;
        ok(details && !details.open, `${name}: the money's parts sit behind one control, folded`);
      } finally {
        await p.unmount();
      }
    }
  });

  // ============================================================================================ TD4

  test("TD4 the most pressing first: an offer waiting for her answer leads, with its total and one press to its existing offer page; then her sales; then lots with no offer; at most six shown, the rest one press away on Orders & Offers", async () => {
    const one = await mount("en", screenOf(OFFER));
    try {
      await ready(one);
      const first = one.items()[0] as Element;
      assert.equal(first.getAttribute("data-kind"), "offer", "her open offer leads");
      const listing = (OFFER as Raw).listings[0] as Record<string, unknown>;
      const offer = (listing["offers"] as Record<string, unknown>[])[0] as Record<string, unknown>;
      assert.equal(
        hrefOf(first.querySelector('[data-testid="today-answer-offer"]')),
        `/orders/${String(offer["offer_id"])}`,
      );
      const total =
        (offer["amount_inr"] as number | null) ??
        Math.round((offer["price_per_q"] as number) * 100 * (offer["quantity_q"] as number)) / 100;
      ok(
        (first.textContent ?? "").includes(
          `₹${total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`,
        ),
        "the offer's total is said",
      );
      ok(first.querySelector('[data-testid="today-needs-you"]'), "it says it needs her");
    } finally {
      await one.unmount();
    }
    const p = await mount("en", screenOf(MANY));
    try {
      await ready(p);
      const kinds = p.items().map((i) => i.getAttribute("data-kind"));
      const all = app.today.todayItems(app.mineForBrowser(copy(MANY)));
      ok(all.length > 6, `the recording holds more than six (${all.length})`);
      assert.equal(kinds.length, 6, "six shown");
      const rank = (k: string | null) => (k === "offer" ? 0 : k === "sale" ? 1 : 2);
      ok(
        kinds.every((k, i) => i === 0 || rank(kinds[i - 1] ?? null) <= rank(k)),
        `offers, then sales, then lots: ${kinds.join(", ")}`,
      );
      assert.equal(
        hrefOf(p.q('[data-testid="today-see-all"]')),
        "/orders",
        "the rest on Orders & Offers",
      );
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD5

  test("TD5 a real account's sales called off and disputed (AIAIC's recording): called off says so with no next step and no money moving; a problem reported waits on AIAIC's team with its recorded steps; nothing on a real sale says practice; an expired offer is not offered to answer", async () => {
    const p = await mount("en", screenOf(REAL));
    try {
      await ready(p);
      const sales = p.items().filter((i) => i.getAttribute("data-kind") === "sale");
      const off = sales.find((s) => s.getAttribute("data-lane") === "called_off");
      const disputed = sales.find((s) => s.getAttribute("data-lane") === "disputed");
      ok(off && disputed, "both sales are on her page");
      assert.deepEqual(
        statusOf(off, "today-state-money").codes,
        ["stopped"],
        "called off: no money moves",
      );
      ok(
        !off.querySelector('[data-testid="today-next"]') &&
          !off.querySelector('[data-testid="today-waiting"]'),
        "called off: no next step, nobody waited on",
      );
      assert.equal(
        disputed.querySelector('[data-testid="today-waiting"]')?.getAttribute("data-waiting"),
        "team",
      );
      assert.deepEqual(
        statusOf(disputed, "today-state-delivery").codes,
        ["pickup:done", "delivery_exception:done"],
        "its recorded steps, the problem among them",
      );
      const drawn = (stage: string) =>
        disputed.querySelector(`[data-stage="${stage}"] [data-status]`) as HTMLElement | null;
      assert.equal(
        drawn("pickup")?.getAttribute("data-tone"),
        "good",
        "a pickup done: drawn as done",
      );
      assert.equal(
        drawn("delivery_exception")?.getAttribute("data-tone"),
        "warn",
        "a problem reported: the warning's colour and icon, never drawn as a success (SK-ANN-6)",
      );
      const problemWords = (drawn("delivery_exception")?.textContent ?? "").replace(/\s+/g, " ");
      ok(
        problemWords.startsWith(EN.problemStep) && !problemWords.includes(": done"),
        `a problem reported is never said "done" (${problemWords})`,
      );
      const recorded = (REAL as Raw).orders.find(
        (o) => o["order_id"] === disputed.getAttribute("data-id"),
      ) as Record<string, unknown>;
      assert.deepEqual(
        [...disputed.querySelectorAll('[data-testid="today-step-known"]')].map(
          (e) => e.textContent,
        ),
        (recorded["fulfilment"] as Record<string, unknown>[]).map(
          (x) => `${istDay(String(x["created_at"]))} · ${EN.seenByTeam}`,
        ),
        "each step's day and how AIAIC knows it, as AIAIC recorded them (its operator_observed, SK-ANN-4)",
      );
      ok(!off.querySelector('[data-testid="today-progress"]'), "called off: no step n of 5");
      ok(
        !p.q('[data-testid="today-practice-chip"]') && !p.q('[data-testid="today-practice-step"]'),
        "nothing on a real account's page says practice",
      );
      ok(
        !p.items().some((i) => i.getAttribute("data-kind") === "offer"),
        "an expired offer is not offered to answer",
      );
      const order = sales.indexOf(off) > sales.indexOf(disputed);
      ok(order, "a sale under way comes before one called off");
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD6

  test("TD6 empty, failure and recovery: nothing to do says what she can do next; AIAIC not answering says so in the app's own words, what still works and a person, and Try again reads again and shows her sales; signed out offers Sign in; AIAIC's crisis answer takes the whole page", async () => {
    const empty = await mount("en", screenOf(EMPTY));
    try {
      await ready(empty);
      assert.equal(
        empty.q('[data-testid="today-empty"]')?.textContent,
        words("en", "aiaic.today.mine.empty"),
      );
      assert.equal(
        empty.all('[data-testid^="today-task-"]').filter((e) => e.tagName === "A").length,
        6,
        "the six task cards stay",
      );
    } finally {
      await empty.unmount();
    }
    const down = await mount("en", { ok: false, problem: app.problem("aiaic_unavailable") });
    try {
      await ready(down);
      const alert = down.q('[data-testid="today-problem"]');
      ok(alert && alert.getAttribute("role") === "alert", "said as an alert");
      ok(
        (alert.textContent ?? "").includes(words("en", "aiaic.problem.aiaic_unavailable")),
        "the app's own words for the problem",
      );
      ok(
        (alert.textContent ?? "").includes(words("en", "aiaic.today.problem.kept")),
        "what still works, and a person",
      );
      assert.equal(hrefOf(down.q('[data-testid="today-problem-help"]')), "/help", "a person: Help");
      assert.equal(
        down.all('[data-testid^="today-task-"]').filter((e) => e.tagName === "A").length,
        6,
        "the task cards stay",
      );
      const before = world.calls;
      world.trade = screenOf(JOURNEY);
      await press(down.q('[data-testid="today-retry"]'), "Try again");
      await waitFor(() => down.q('[data-testid="today-items"]'), "her sales after Try again");
      ok(world.calls > before, "Try again read her records again");
      ok(!down.q('[data-testid="today-problem"]'), "the problem is gone once AIAIC answered");
    } finally {
      await down.unmount();
    }
    const out = await mount("en", { ok: false, problem: app.problem("aiaic_signed_out") });
    try {
      await ready(out);
      assert.equal(
        hrefOf(out.q('[data-testid="today-problem-sign-in"]')),
        "/signin",
        "signed out: Sign in",
      );
      ok(!out.q('[data-testid="today-retry"]'), "no Try again that cannot work");
    } finally {
      await out.unmount();
    }
    const c = await mount("en", { ok: false, problem: crisisProblem() });
    try {
      await ready(c);
      await waitFor(() => c.q("[data-crisis]"), "the crisis card");
      ok(
        !c.q('[data-testid="today-tasks"]') && !c.q('[data-testid="today-problem"]'),
        "the crisis card alone: nothing else of the page",
      );
      ok(c.text().includes("14416"), "the helplines AIAIC answered with");
    } finally {
      await c.unmount();
    }
  });

  // ============================================================================================ TD7

  test("TD7 a sale she started here and left is offered back with the crop and district she came with, and nothing else is kept; Not now forgets it; once AIAIC holds a lot she listed since, it is forgotten by itself", async () => {
    // her farm as the advice page keeps it on her phone (`aiaic.farm`), from an earlier ask
    window.localStorage.clear();
    window.localStorage.setItem(
      "aiaic.farm",
      JSON.stringify({ region: "Nashik", crop: "onion", state: "mh" }),
    );
    const first = await mount("en", screenOf(EMPTY), { keep: true });
    let kept: Record<string, unknown> | null = null;
    try {
      await ready(first);
      assert.equal(
        first.q('[data-testid="today-task-price-kept"]')?.textContent,
        EN.savedFarm,
        "the price card says it opens her saved crop and district (SK-ANN-10)",
      );
      ok(
        (hrefOf(first.q('[data-testid="today-task-price"]')) ?? "").startsWith("/result?"),
        "and opens that answer",
      );
      const sell = first.q('[data-testid="today-task-sell"]');
      assert.equal(
        hrefOf(sell),
        "/listing/new?crop=onion&region=Nashik",
        "the sale opens on what she told before",
      );
      await press(sell, "Sell my produce");
      kept = JSON.parse(
        window.localStorage.getItem(app.today.SELL_STARTED_KEY) ?? "null",
      ) as Record<string, unknown> | null;
      ok(kept, "her start is kept");
      assert.deepEqual(
        Object.keys(kept).sort(),
        ["at", "crop", "district", "seen", "who"],
        "only the crop, the district, when, her newest lot as AIAIC said it, and her account's mark (AUD-ANN-F1)",
      );
      assert.equal(kept["who"], HER, "kept for the account signed in, by its mark");
      assert.deepEqual([kept["crop"], kept["district"]], ["onion", "Nashik"]);
      assert.equal(
        kept["seen"],
        "",
        "AIAIC held no lot of hers at her press: the mark is AIAIC's own answer, never the phone's clock (SK-ANN-11)",
      );
    } finally {
      await first.unmount();
    }
    const back = await mount("en", screenOf(EMPTY), { keep: true });
    try {
      await ready(back);
      const resume = await waitFor(
        () => back.q('[data-testid="today-resume"]'),
        "her sale offered back",
      );
      ok(
        (resume.textContent ?? "").includes(
          fill("en", "aiaic.today.resume.sell_crop", { crop: "Onion" }),
        ),
        "it names the crop",
      );
      assert.equal(
        hrefOf(back.q('[data-testid="today-resume-go"]')),
        "/listing/new?crop=onion&region=Nashik",
      );
      await press(back.q('[data-testid="today-resume-drop"]'), "Not now");
      ok(!back.q('[data-testid="today-resume"]'), "Not now: gone");
      assert.equal(
        window.localStorage.getItem(app.today.SELL_STARTED_KEY),
        null,
        "Not now: forgotten",
      );
    } finally {
      await back.unmount();
    }
    // DERIVED: she started again, then listed: AIAIC's recorded lot, its `created_at` moved after her start
    app.today.keepSellStart(HER, "onion", "Nashik", null, Date.now() - 60_000);
    const listed = copy(OFFER) as Raw;
    (listed.listings[0] as Record<string, unknown>)["created_at"] = new Date().toISOString();
    const after = await mount("en", screenOf(listed), { keep: true });
    try {
      await ready(after);
      await settle(200);
      ok(!after.q('[data-testid="today-resume"]'), "listed since: not offered back");
      assert.equal(
        window.localStorage.getItem(app.today.SELL_STARTED_KEY),
        null,
        "listed since: forgotten by itself",
      );
    } finally {
      await after.unmount();
    }
  });

  // ============================================================================================ TD8

  test("TD8 a guest: told that her own sales need her account and that a guest's selling is practice only, with Sign in; her records are never asked for; the six task cards and a person are there", async () => {
    const p = await mount("en", screenOf(JOURNEY), { signedIn: false });
    try {
      await ready(p);
      assert.equal(
        p.q('[data-testid="today-guest"] p')?.textContent,
        EN.guest,
        "a guest's selling is practice only, word for word",
      );
      assert.equal(hrefOf(p.q('[data-testid="today-sign-in"]')), "/signin");
      await settle(300);
      assert.equal(world.calls, 0, "a guest's page never asks for her records");
      assert.equal(
        p.all('[data-testid^="today-task-"]').filter((e) => e.tagName === "A").length,
        6,
      );
      ok(
        p.q('[data-testid="today-person-team"]') && p.q('[data-testid="today-person-kcc"]'),
        "a person, always",
      );
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD9

  test("TD9 her words: every new word in English, Marathi and Hindi; no English word on her Marathi or Hindi page (names AIAIC sends excepted, and AIAIC's own name), on her sale, her offer, the empty, guest and problem states; no 'not yet', 'later', 'pending', 'coming soon' or 'planned' in the new English words", async () => {
    const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("aiaic.today."));
    ok(keys.length >= 80, `the new words are there (${keys.length})`);
    for (const lang of ["mr", "hi"] as const) {
      const missing = keys.filter((k) => !(k in DICTS[lang]));
      assert.deepEqual(missing, [], `every new word in ${lang}`);
      const same = keys.filter(
        (k) =>
          DICTS[lang][k] === DICTS.en[k] &&
          /[a-z]{3}/.test(String(DICTS.en[k]).replace(/\{\w+\}/g, "")),
      );
      assert.deepEqual(same, [], `no ${lang} word left as its English`);
    }
    const banned = /\b(not yet|later|pending|coming soon|planned|push 2)\b/i;
    assert.deepEqual(
      keys.filter((k) => banned.test(String(DICTS.en[k]))),
      [],
      "no word of the D-296 list",
    );
    for (const lang of ["mr", "hi"] as const) {
      for (const [what, trade, signedIn] of [
        ["her sale", JOURNEY, true],
        ["her offer", OFFER, true],
        ["her money held", PAID, true],
        ["nothing to do", EMPTY, true],
        ["a guest", EMPTY, false],
      ] as const) {
        const p = await mount(lang, screenOf(trade, lang), { signedIn });
        try {
          await ready(p);
          await settle(100);
          const today = p.q('[data-testid="today"]');
          ok(today, "her page");
          assert.deepEqual(latinIn(today), [], `${lang}, ${what}: no English word`);
        } finally {
          await p.unmount();
        }
      }
      const down = await mount(lang, { ok: false, problem: app.problem("aiaic_unavailable") });
      try {
        await ready(down);
        const today = down.q('[data-testid="today"]');
        ok(today, "her page");
        assert.deepEqual(latinIn(today), [], `${lang}, AIAIC not answering: no English word`);
      } finally {
        await down.unmount();
      }
    }
  });

  // ============================================================================================ TD10

  test("TD10 the task's floors on every control and word, the ranked cards opening the existing flows, the advice warning where advice is offered, and the landing: its new card to her guided home, everything it had before still there", async () => {
    const p = await mount("en", screenOf(JOURNEY));
    try {
      await ready(p);
      const today = p.q('[data-testid="today"]') as Element;
      const presses = [...today.querySelectorAll("a, button, summary")];
      // one sale (its money's control and its page), the six tasks, the three ways to a person, and her day at a
      // glance's one press to choose her crop and district (push 6, item 9: no farm is kept here)
      assert.equal(presses.length, 12, "her page's presses");
      for (const el of presses) {
        const min = (el as HTMLElement).style.minHeight;
        ok(
          /^max\((48|72)px, (3|4\.5)rem\)$/.test(min),
          `${el.textContent?.trim().slice(0, 40)}: at least 48 px (${min || "none"})`,
        );
        ok((el.textContent ?? "").trim().length > 1, "a press has words, never an icon alone");
      }
      const sizeOf = (el: Element | null): number | null => {
        for (let e = el; e && e !== today.parentElement; e = e.parentElement) {
          const f = (e as HTMLElement).style?.fontSize;
          const m = f ? /^max\((\d+)px/.exec(f) : null;
          if (m) return Number(m[1]);
        }
        return null;
      };
      const walker = document.createTreeWalker(today, 4 /* NodeFilter.SHOW_TEXT */);
      let seen = 0;
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!(n.textContent ?? "").trim()) continue;
        seen += 1;
        const px = sizeOf(n.parentElement);
        ok(
          px !== null && px >= 16,
          `"${(n.textContent ?? "").trim().slice(0, 40)}" is at least 16 px (${px})`,
        );
      }
      ok(seen > 30, `her page's words were read (${seen})`);
      const tasks = p.all('[data-testid="today-tasks"] > li > a');
      assert.deepEqual(
        tasks.map((a) => a.getAttribute("data-testid")),
        [
          "today-task-sell",
          "today-task-orders",
          "today-task-price",
          "today-task-store",
          "today-task-money",
          "today-task-help",
        ],
        "the ranked tasks, in order",
      );
      assert.deepEqual(
        tasks.map((a) => (hrefOf(a) ?? "").split("?")[0]),
        ["/listing/new", "/orders", "/ask", "/storage", "/payments", "/help"],
        "each opens the existing flow",
      );
      for (const id of ["today-task-price-note", "today-task-store-note"])
        assert.equal(
          p.q(`[data-testid="${id}"]`)?.textContent,
          EN.warning,
          `${id}: the uncalibrated warning, word for word, where advice is offered`,
        );
      const kcc = p.q('[data-testid="today-person-kcc"]');
      assert.equal(hrefOf(kcc), EN.kccTel, "the Kisan Call Centre's own number is dialled");
      assert.equal((kcc?.textContent ?? "").trim(), EN.kcc, "and said");
    } finally {
      await p.unmount();
    }
    const home = await mount("en", screenOf(EMPTY), { at: "/", signedIn: false });
    try {
      const card = await waitFor(
        () => home.q('[data-testid="home-today-link"]'),
        "the landing's new card",
      );
      assert.equal(hrefOf(card), "/today", "the landing opens her guided home");
      ok(
        (card.textContent ?? "").includes(words("en", "aiaic.today.title")),
        "the card asks her question",
      );
      ok(home.q('a[href="/ask"]'), "the landing's own Get my advice stays");
      ok(home.q('[data-testid="home-storage-link"]'), "the landing's own Store or sell now stays");
      ok(home.q('[role="radiogroup"]'), "the landing's language buttons stay");
      const order = [
        ...home.container.querySelectorAll(
          '[role="radiogroup"], a[href="/ask"], [data-testid="home-storage-link"], [data-testid="home-today-link"]',
        ),
      ].map(
        (e) => e.getAttribute("data-testid") ?? e.getAttribute("role") ?? e.getAttribute("href"),
      );
      assert.deepEqual(
        order,
        ["radiogroup", "/ask", "home-storage-link", "home-today-link"],
        "her language, the landing's own two actions where they were, then the new card (SK-ANN-7: the first screen she knew is unchanged)",
      );
      assert.equal(world.calls, 0, "the landing asks AIAIC for nothing of hers");
    } finally {
      await home.unmount();
    }
  });

  // ============================================================================================ TD11

  test("TD11 an AIAIC that sends no lane: the order said by its own order state, never a step worked out from the recorded steps; a sale called off by its state alone stays called off", async () => {
    const order = copy((JOURNEY as Raw).orders[0]) as Record<string, unknown>;
    delete order["lane"];
    const noLane = { ...copy(JOURNEY), orders: [order] };
    const read = app.mineForBrowser(copy(noLane)).orders[0];
    assert.equal(read?.lane, null, "no lane sent: none read");
    const now = app.today.saleNow(read as never);
    assert.deepEqual(
      [now.lane, now.laneFromAiaic, now.waitingOn],
      ["agreed", false, null],
      "its order state's word, nobody named as waited on",
    );
    const off = app.today.saleNow({ ...(read as object), order_state: "cancelled" } as never);
    assert.deepEqual(
      [off.lane, off.closed, off.next],
      ["called_off", true, null],
      "called off by its state alone",
    );
  });

  // ============================================================================================ TD12

  test("TD12 a sale whose quantities were checked (AIAIC's lane reconciled: never a payment or a settlement) while AIAIC still holds her money: said as 'Quantities checked', never 'Settled', and kept among her sales under way, before her lots; once her money reached her bank it is finished and comes last", async () => {
    // DERIVED, in memory: AIAIC's recorded collect order (her money held, or reached her bank), given a pickup, a delivery
    // and a reconciliation recorded done (practice steps), and what AIAIC answers for that (its lane `reconciled`, waiting
    // on nobody: engine `trade/store.py` `lane_of`; no next step for her: `her_next_step`); AIAIC's team's press is what the
    // held money waits for after the delivery; and a lot of hers listed with no offer (AIAIC's recorded practice lot, its
    // offer removed)
    const reconciledFrom = (raw: Record<string, unknown>) => {
      const r = copy(raw) as Raw;
      const order = r.orders.find((o) => o["from_aiaic"]) as Record<string, unknown>;
      const at = (m: number) =>
        new Date(Date.parse(String(order["created_at"])) + m * 60_000).toISOString();
      const step = (stage: string, m: number, detail: Record<string, unknown> = {}) => ({
        stage,
        status: "done",
        simulated: true,
        evidence_kind: "simulated",
        created_at: at(m),
        detail,
      });
      order["order_state"] = "delivered";
      order["fulfilment"] = [
        step("pickup", 10),
        step("delivered", 20),
        step("reconciliation", 30, {
          delivered_q: order["quantity_q"],
          accepted_q: order["quantity_q"],
          rejected_q: 0,
        }),
      ];
      order["lane"] = { code: "reconciled", since: at(30), waiting_on: null, synthetic: true };
      // nothing comes next on a reconciled order (engine `trade/store.py` `her_next_step`: None once it is reconciled)
      order["her_next_step"] = null;
      const fa = order["from_aiaic"] as Record<string, unknown>;
      if (fa["holds"]) (fa["holds"] as Record<string, unknown>)["waits_for"] = "aiaic_team";
      const lot = copy((OFFER as Raw).listings[0]) as Record<string, unknown>;
      lot["offers"] = [];
      return { ...r, orders: [order], listings: [lot] };
    };
    const held = await mount("en", screenOf(reconciledFrom(PAID)));
    try {
      await ready(held);
      assert.deepEqual(
        held.items().map((i) => i.getAttribute("data-kind")),
        ["sale", "lot"],
        "her money not in her bank: the sale stays among those under way, before her lot",
      );
      const sale = held.items()[0] as Element;
      assert.equal(sale.getAttribute("data-lane"), "reconciled");
      assert.equal(
        sale.querySelector('[data-testid="today-lane-word"]')?.textContent,
        EN.reconciled,
        "the order: its quantities checked",
      );
      ok(
        !/settled/i.test(sale.textContent ?? ""),
        "never 'Settled' on a sale whose money AIAIC holds",
      );
      assert.deepEqual(
        statusOf(sale, "today-state-money").codes,
        ["held"],
        "her money: its own state",
      );
      ok(statusOf(sale, "today-state-money").text.startsWith(EN.held), "said as held");
      const fa = ((PAID as Raw).orders.find((o) => o["from_aiaic"]) as Record<string, unknown>)[
        "from_aiaic"
      ] as Record<string, unknown>;
      assert.equal(
        sale.querySelector('[data-testid="today-money-to-her"]')?.textContent,
        EN.estimate(inr(fa["to_her_inr"] as number)),
        "her amount: still an estimate",
      );
    } finally {
      await held.unmount();
    }
    const done = await mount("en", screenOf(reconciledFrom(REACHED)));
    try {
      await ready(done);
      assert.deepEqual(
        done.items().map((i) => i.getAttribute("data-kind")),
        ["lot", "sale"],
        "her money in her bank: the sale is finished and comes last",
      );
      const sale = done.items()[1] as Element;
      assert.equal(
        sale.querySelector('[data-testid="today-lane-word"]')?.textContent,
        EN.reconciled,
      );
      assert.deepEqual(statusOf(sale, "today-state-money").codes, ["reached"]);
      assert.equal(
        sale.querySelector('[data-testid="today-progress"]')?.textContent,
        "All 5 steps done",
        "every step done, said so",
      );
    } finally {
      await done.unmount();
    }
    const read = (raw: Record<string, unknown>) =>
      app.today.saleNow(app.mineForBrowser(copy(reconciledFrom(raw))).orders[0] as never);
    assert.deepEqual(
      [read(PAID).closed, read(REACHED).closed],
      [false, true],
      "finished only once her money reached her bank",
    );
  });

  // ============================================================================================ TD13

  test("TD13 a read again that fails keeps what she saw (R5P-09, the app's rule for every sale page): her sale stays with one quiet line and Try again, whether AIAIC refused or the phone lost its network; signed out says Sign in; Try again reads again and the line goes; AIAIC's crisis answer still takes the whole page", async () => {
    const p = await mount("en", screenOf(JOURNEY));
    try {
      await ready(p);
      const id = String((JOURNEY as Raw).orders[0]?.["order_id"]);
      const her = () => p.items().find((i) => i.getAttribute("data-id") === id);
      ok(her(), "her sale is on the page");
      world.trade = { ok: false, problem: app.problem("aiaic_unavailable") };
      const before = world.calls;
      await p.reread();
      ok(world.calls > before, "her records were read again");
      ok(her(), "AIAIC refused the read again: her sale stays");
      ok(!p.q('[data-testid="today-problem"]'), "no problem card in place of her sales");
      const line = p.q('[data-testid="today-not-refreshed"]');
      ok(line, "one quiet line says so");
      ok((line.textContent ?? "").includes(EN.notRefreshed), "in the app's own words");
      const retry = p.q('[data-testid="today-not-refreshed-retry"]') as HTMLElement | null;
      ok(retry && retry.style.minHeight === "max(48px, 3rem)", "Try again, at least 48 px");
      world.trade = LOST;
      await p.reread();
      ok(her(), "the phone lost its network: her sale stays");
      ok(p.q('[data-testid="today-not-refreshed"]'), "with the quiet line");
      world.trade = screenOf(JOURNEY);
      await press(p.q('[data-testid="today-not-refreshed-retry"]'), "Try again");
      await waitFor(
        () => !p.q('[data-testid="today-not-refreshed"]'),
        "the line gone once AIAIC answered",
      );
      ok(her(), "her sale, read again");
      world.trade = { ok: false, problem: app.problem("aiaic_signed_out") };
      await p.reread();
      ok(her(), "signed out on a read again: what she saw stays");
      assert.equal(
        hrefOf(p.q('[data-testid="today-not-refreshed-sign-in"]')),
        "/signin",
        "with Sign in",
      );
      world.trade = { ok: false, problem: crisisProblem() };
      await p.reread();
      await waitFor(() => p.q("[data-crisis]"), "the crisis card");
      ok(!p.q('[data-testid="today-items"]'), "AIAIC's crisis answer: the crisis card alone");
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD14

  test("TD14 a sale called off after AIAIC made the buyer's link: no money moves and nothing is due to her, said plainly; no amount 'to you' and no deductions from it; the agreed price stays a fact of the order; no step n of 5", async () => {
    // DERIVED, in memory: AIAIC's recorded collect order (from_aiaic: her amount by AIAIC's figure), its state cancelled and
    // its lane called off (AIAIC still sends from_aiaic for it: engine `trade/farmer_payout.py` `_her_view`)
    const r = copy(PAID) as Raw;
    const order = r.orders.find((o) => o["from_aiaic"]) as Record<string, unknown>;
    order["order_state"] = "cancelled";
    order["lane"] = {
      code: "called_off",
      since: order["created_at"],
      waiting_on: null,
      synthetic: true,
    };
    const p = await mount("en", screenOf({ ...r, orders: [order] }));
    try {
      await ready(p);
      const sale = p.items().find((i) => i.getAttribute("data-kind") === "sale") as Element;
      ok(sale, "the sale is on her page");
      assert.deepEqual(statusOf(sale, "today-state-money").codes, ["stopped"]);
      ok(statusOf(sale, "today-state-money").text.startsWith(EN.stopped), "no money moves");
      assert.equal(
        p.q('[data-testid="today-money-none-due"]')?.textContent,
        EN.noneDue,
        "nothing is due to her, said plainly",
      );
      ok(!p.q('[data-testid="today-money-to-her"]'), "no amount 'to you' on a sale called off");
      ok(
        !p.q('[data-testid="today-money-commission"]') && !p.q('[data-testid="today-money-gst"]'),
        "no deductions from money she will not get",
      );
      ok(!/estimate/i.test(sale.textContent ?? ""), "no estimate of money that will not come");
      assert.equal(
        p.q('[data-testid="today-money-gross"]')?.textContent,
        EN.gross(inr(order["amount_inr"] as number)),
        "the agreed price stays a fact of the order",
      );
      ok(!p.q('[data-testid="today-progress"]'), "no step n of 5 on a sale called off");
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD15

  test("TD15 a sale she started is forgotten once AIAIC holds a lot of any crop listed since, read on AIAIC's own clock (her newest lot then, as AIAIC said it): a phone whose clock runs ahead, or a lot of another crop, never keeps inviting a second listing", async () => {
    const T = app.today;
    const now = Date.now();
    const iso = (ms: number) => new Date(ms).toISOString();
    // DERIVED: AIAIC's recorded practice lot, as many lots as asked, each with its crop and its time on AIAIC's clock
    const mineWith = (lots: { crop: string; at: string }[]) => {
      const base = app.mineForBrowser(copy(OFFER));
      const one = base.listings[0];
      return {
        ...base,
        listings: lots.map((l, i) => ({
          ...one,
          listing_id: `lst_derived_${i}`,
          crop: l.crop,
          created_at: l.at,
        })),
      } as never;
    };
    const kept = (at: number, seen: string | null) => ({
      crop: "onion",
      district: "Nashik",
      at: iso(at),
      seen,
    });
    assert.equal(
      T.sellStillOpen(kept(now + 2 * 86_400_000, ""), mineWith([{ crop: "onion", at: iso(now) }])),
      false,
      "the phone's clock two days ahead: a lot listed since, on AIAIC's clock, ends it",
    );
    assert.equal(
      T.sellStillOpen(kept(now + 2 * 3_600_000, null), mineWith([{ crop: "onion", at: iso(now) }])),
      false,
      "no mark of AIAIC's at her press: the phone's clock less the slack still finds the lot",
    );
    assert.equal(
      T.sellStillOpen(kept(now - 60_000, ""), mineWith([{ crop: "tur", at: iso(now) }])),
      false,
      "a lot of another crop listed since ends it too",
    );
    const then = iso(now - 3_600_000);
    assert.equal(
      T.sellStillOpen(kept(now - 60_000, then), mineWith([{ crop: "onion", at: then }])),
      true,
      "nothing listed since her press: still offered back",
    );
    assert.equal(
      T.newestLotAt(
        mineWith([
          { crop: "tur", at: iso(now - 7_200_000) },
          { crop: "onion", at: then },
        ]),
      ),
      then,
      "her newest lot, as AIAIC said it",
    );
    // on her page: AIAIC held none of her lots at her press; the phone stamped it a minute after AIAIC's clock says she listed
    window.localStorage.clear();
    T.keepSellStart(HER, "onion", "Nashik", "", now - 5_000);
    const listed = copy(OFFER) as Raw;
    (listed.listings[0] as Record<string, unknown>)["created_at"] = iso(now - 65_000);
    const p = await mount("en", screenOf(listed), { keep: true });
    try {
      await ready(p);
      await settle(200);
      ok(!p.q('[data-testid="today-resume"]'), "listed since on AIAIC's clock: not offered back");
      assert.equal(window.localStorage.getItem(T.SELL_STARTED_KEY), null, "and forgotten");
    } finally {
      await p.unmount();
    }
  });

  // ============================================================================================ TD16

  test("TD16 practice is said on every kind of item a practice account has, word for word: an offer, a lot, a sale and each of its steps, with the page's practice line", async () => {
    const chipOf = (el: Element | undefined) =>
      el?.querySelector('[data-testid="today-practice-chip"]')?.textContent ?? null;
    const offer = await mount("en", screenOf(OFFER));
    try {
      await ready(offer);
      const o = offer.items().find((i) => i.getAttribute("data-kind") === "offer");
      assert.equal(chipOf(o), EN.practice, "a practice offer says Practice");
      ok(offer.text().includes(EN.practiceTip), "the page's practice line");
    } finally {
      await offer.unmount();
    }
    // DERIVED: AIAIC's recorded practice lot, its offer removed (a lot with no offer)
    const lotOnly = copy(OFFER) as Raw;
    (lotOnly.listings[0] as Record<string, unknown>)["offers"] = [];
    const lot = await mount("en", screenOf(lotOnly));
    try {
      await ready(lot);
      const l = lot.items().find((i) => i.getAttribute("data-kind") === "lot");
      ok(l, "her lot is on her page");
      assert.equal(chipOf(l), EN.practice, "a practice lot says Practice");
    } finally {
      await lot.unmount();
    }
    const sale = await mount("en", screenOf(JOURNEY));
    try {
      await ready(sale);
      const s = sale.items()[0];
      assert.equal(chipOf(s), EN.practice, "a practice sale says Practice");
      assert.deepEqual(
        [...(s?.querySelectorAll('[data-testid="today-practice-step"]') ?? [])].map((e) =>
          (e.textContent ?? "").trim(),
        ),
        [EN.practiceStep, EN.practiceStep],
        "each practice step says so",
      );
    } finally {
      await sale.unmount();
    }
  });

  // ============================================================================================ TD17

  test("TD17 a sale the buyer paid her outside AIAIC (AIAIC's recording payout_mine_dlite_direct: her word, recorded for her, that she got ₹23,880; and its DERIVED copy, her word sent without an amount): her money said in AIAIC's own sentence, word for word as her sale's own money card says it, never 'The buyer has not paid', never confirmed, never drawn as a success, and no step n of 5; her word that the money has not come said in AIAIC's sentence too, beside the step n of 5 of a payment AIAIC can see; AIAIC's own words where nobody said anything; the buyer's word beside AIAIC's own figure keeps it an estimate; an AIAIC that sends no sentence on a payment made outside it: its own question; in Marathi and Hindi AIAIC's own sentences, no English word (RC-ANN-3)", async () => {
    type Said = { key: string; values: Record<string, unknown> } | null | undefined;
    const moneyOf = (o: Record<string, unknown> | undefined) =>
      (o?.["money"] ?? {}) as Record<string, unknown> & { say?: Said };
    /** What her sale's own page says of her money (`moneyCard`, AiaicOrderDetail's money card), as her server reads it. */
    const salePageSays = (lang: Lang, raw: Record<string, unknown>, id: string) => {
      const order = (
        app.mineForBrowser(copy(raw)).orders as unknown as Record<string, unknown>[]
      ).find((o) => o["order_id"] === id);
      ok(order, `${id} is read by her server`);
      return (
        app.moneyCard(
          (k: string, v?: Record<string, string | number>) => fill(lang, k, v ?? {}),
          order as never,
        )?.line ?? null
      );
    };
    const saleOn = (p: Page, id: string) => {
      const s = p.items().find((i) => i.getAttribute("data-id") === id);
      ok(s, `${id} is on her page`);
      return s;
    };
    const moneyBox = (s: Element) =>
      s.querySelector('[data-testid="today-state-money"] [data-status]') as HTMLElement | null;

    // AIAIC's recording: four practice sales of one account, as AIAIC keeps them
    const raw = DIRECT as Raw;
    const direct = raw.orders.find((o) => moneyOf(o)["route"] === "direct");
    ok(direct, "the recording holds a sale whose payment AIAIC recorded as made outside it");
    const directId = String(direct["order_id"]);
    assert.equal(
      moneyOf(direct).say?.key,
      "farmer.money.direct.said_got",
      "the recording: AIAIC's sentence for her word that she got it",
    );
    const reports = moneyOf(direct)["reports"] as {
      what: string;
      amount_inr: number | null;
      created_at: string;
    }[];
    const her = reports[reports.length - 1];
    ok(her?.what === "received" && her.amount_inr === 23880, "the recording: received, ₹23,880");
    ok(!direct["from_aiaic"], "the recording: no from_aiaic on a payment made outside AIAIC");
    const notYet = raw.orders.find(
      (o) => moneyOf(o).say?.key === "farmer.money.direct.said_not_yet",
    );
    ok(notYet, "the recording holds her word that the money has not come");
    const paidLink = raw.orders.find((o) => o["payment_state"] === "paid" && !moneyOf(o).say);
    const nobody = raw.orders.find(
      (o) => o["payment_state"] === "not_connected" && !moneyOf(o).say,
    );
    ok(paidLink && nobody, "the recording's other two sales");

    const p = await mount("en", screenOf(DIRECT));
    try {
      await ready(p);
      const s = saleOn(p, directId);
      const money = statusOf(s, "today-state-money");
      assert.deepEqual(money.codes, ["told"], "her money: people's word, a state of its own");
      assert.equal(
        money.text,
        EN.saidGot(inr(23880), istDay(her.created_at)),
        "AIAIC's own sentence, word for word: 'you told us', never AIAIC's confirmation",
      );
      assert.equal(
        money.text,
        salePageSays("en", DIRECT, directId),
        "as her sale's own money card says it",
      );
      ok(
        !(s.textContent ?? "").includes(EN.notPaid),
        "never 'The buyer has not paid' beside her word that she got it",
      );
      const box = moneyBox(s);
      ok(box?.querySelector("svg"), "an icon with the words, never colour alone");
      assert.equal(
        box?.getAttribute("data-tone"),
        "info",
        "never drawn as a success: AIAIC did not see this payment",
      );
      assert.equal(box?.style.fontSize, "max(16px, 1rem)", "at least 16 px");
      ok(
        !s.querySelector('[data-testid="today-progress"]'),
        `no step n of 5 on a payment AIAIC did not see (it said "${s.querySelector('[data-testid="today-progress"]')?.textContent ?? ""}")`,
      );
      ok(
        !s.querySelector('[data-confirmed="yes"]') &&
          !s.querySelector('[data-testid="today-money-to-her"]'),
        "never confirmed; no amount of AIAIC's to her (AIAIC sends no figure on it)",
      );
      // her word that the money has not come, on a sale whose buyer's link AIAIC can see
      const ny = saleOn(p, String(notYet["order_id"]));
      const nyMoney = statusOf(ny, "today-state-money");
      assert.deepEqual(nyMoney.codes, ["told"], "her word that it has not come: people's word");
      assert.equal(nyMoney.text, EN.saidNotYet, "in AIAIC's own sentence");
      assert.equal(
        nyMoney.text,
        salePageSays("en", DIRECT, String(notYet["order_id"])),
        "as her sale's own money card says it",
      );
      ok(
        ny.querySelector('[data-testid="today-progress"]'),
        "a payment AIAIC can see (the buyer's link): its step n of 5 stays",
      );
      // AIAIC's own words where nobody said anything: unchanged, each word for word
      // (the buyer's paid link is AIAIC's Cashfree collect link: AIAIC holds her money, as TD3 says it; its box also
      // says why, in AIAIC's own reason, read apart from its word: lane A's skeptic, F3, 18 Nov 2026)
      ok(paidLink["from_aiaic"], "the recording: the paid link is AIAIC's collect link");
      const waitsFor = (paidLink["from_aiaic"] as { holds?: { waits_for?: string } | null }).holds
        ?.waits_for;
      ok(waitsFor, "the recording: AIAIC says why it holds her money");
      for (const [o, code, said, why] of [
        [paidLink, "held", EN.held, words("en", `aiaic.money.holds.waits_for.${waitsFor}`)],
        [nobody, "not_paid", EN.notPaid, null],
      ] as const) {
        const sale = saleOn(p, String(o["order_id"]));
        const m = statusOf(sale, "today-state-money");
        assert.deepEqual(m.codes, [code], `${String(o["order_id"])}: AIAIC's own state`);
        const box = sale.querySelector('[data-testid="today-state-money"] dd')?.cloneNode(true) as
          Element | undefined;
        const whyBox = box?.querySelector('[data-testid="today-money-why"]') ?? null;
        assert.equal(
          whyBox?.textContent ?? null,
          why,
          `${String(o["order_id"])}: why AIAIC holds it, only where it holds it`,
        );
        whyBox?.remove();
        assert.equal(
          (box?.textContent ?? "").replace(/\s+/g, " ").trim(),
          said,
          `${String(o["order_id"])}: its word, word for word`,
        );
      }
    } finally {
      await p.unmount();
    }

    // DERIVED, in memory (18 Nov 2026, Route out of her app, D-294): a sale AIAIC sends no steps of its own for, its
    // buyer paid (as a history row of the earlier provider's is: no `from_aiaic`), from AIAIC's recorded paid sale with
    // only `from_aiaic` taken out: said by its payment alone, "The buyer paid", never in her bank, as her sale's own payment
    // line and its five-step bar say it
    const plain = copy(paidLink);
    delete plain["from_aiaic"];
    const plainId = String(plain["order_id"]);
    const plainRead = app.mineForBrowser(copy({ ...copy(raw), orders: [copy(plain)] })).orders[0];
    ok(plainRead, "her server reads the derived sale");
    assert.equal(plainRead.payment.state, "paid", "its buyer paid, on the provider's word");
    assert.equal(
      app.saleSteps(plainRead).find((s) => s.key === "money")?.state,
      "todo",
      "its five-step bar: her money to come, never done",
    );
    assert.equal(app.paymentLine(plainRead).key, "aiaic.pay.state.paid", "its payment line");
    for (const lang of ["en", "mr", "hi"] as const) {
      const q = await mount(lang, screenOf({ ...copy(raw), orders: [plain], listings: [] }, lang));
      try {
        await ready(q);
        const m = statusOf(saleOn(q, plainId), "today-state-money");
        assert.deepEqual(m.codes, ["buyer_paid"], `${lang}: the buyer paid, nothing more`);
        assert.equal(m.text, words(lang, "aiaic.today.money.buyer_paid"), `${lang}: its word`);
        ok(
          !(saleOn(q, plainId).textContent ?? "").includes(
            words(lang, "aiaic.today.money.reached"),
          ),
          `${lang}: never in her bank`,
        );
        if (lang !== "en")
          assert.deepEqual(latinIn(saleOn(q, plainId)), [], `${lang}: no English word on her card`);
      } finally {
        await q.unmount();
      }
    }

    // the DERIVED copy: her word "I got the money" sent without an amount
    const q = await mount("en", screenOf(NO_AMOUNT));
    try {
      await ready(q);
      const s = saleOn(q, directId);
      const money = statusOf(s, "today-state-money");
      assert.deepEqual(money.codes, ["told"]);
      assert.equal(money.text, EN.saidGotAny, "without an amount: the same sentence without it");
      assert.equal(
        money.text,
        salePageSays("en", NO_AMOUNT, directId),
        "as her sale's page says it",
      );
      ok(!(s.textContent ?? "").includes(EN.notPaid), "never 'The buyer has not paid'");
      ok(!s.querySelector('[data-testid="today-progress"]'), "no step n of 5");
    } finally {
      await q.unmount();
    }

    // DERIVED, in memory: the recording's sale paid outside AIAIC with AIAIC's sentence not sent (an AIAIC that sends none)
    const silent = copy(DIRECT) as Raw;
    moneyOf(silent.orders.find((o) => o["order_id"] === directId))["say"] = null;
    const r = await mount("en", screenOf(silent));
    try {
      await ready(r);
      const s = saleOn(r, directId);
      const money = statusOf(s, "today-state-money");
      assert.deepEqual(money.codes, ["told"], "a payment recorded as made outside AIAIC");
      assert.equal(money.text, EN.ask, "AIAIC's own question for that case");
      assert.equal(money.text, salePageSays("en", silent, directId), "as her sale's page asks it");
      ok(!(s.textContent ?? "").includes(EN.notPaid), "never 'The buyer has not paid'");
    } finally {
      await r.unmount();
    }

    // DERIVED, in memory: AIAIC's recorded collect order with no link yet (her amount by AIAIC's figure, `from_aiaic`), and
    // the buyer's word that he paid as AIAIC keeps it (engine `trade/payout_store.py` `money_for_her`: its sentence from the
    // last report; the buyer's word changes no route)
    const withWord = copy(MANY) as Raw;
    const wo = withWord.orders.find(
      (o) => o["from_aiaic"] && o["payment_state"] === "not_connected",
    );
    ok(wo, "the recording holds a collect order with no link yet");
    const saidAt = new Date(Date.parse(String(wo["created_at"])) + 3_600_000).toISOString();
    const amount = wo["amount_inr"] as number;
    const wm = moneyOf(wo);
    ok(wm["route"] === "none", "its money moves through AIAIC");
    wm["say"] = {
      key: "farmer.money.direct.buyer_says",
      values: { amount, day: saidAt, ref: "UPIREF778899" },
    };
    wm["reports"] = [
      {
        report_id: "prp_derivedbuyerword0001",
        said_by: "operator_for_buyer",
        what: "buyer_says_paid",
        amount_inr: amount,
        reference: "UPIREF778899",
        simulated: true,
        created_at: saidAt,
      },
    ];
    const one = { ...withWord, orders: [wo], listings: [] };
    const b = await mount("en", screenOf(one));
    try {
      await ready(b);
      const s = saleOn(b, String(wo["order_id"]));
      const money = statusOf(s, "today-state-money");
      assert.deepEqual(money.codes, ["told"], "the buyer's word: people's word");
      assert.equal(money.text, EN.buyerSays(inr(amount)), "in AIAIC's own sentence");
      assert.equal(
        money.text,
        salePageSays("en", one, String(wo["order_id"])),
        "as her sale's page",
      );
      ok(!(s.textContent ?? "").includes(EN.notPaid), "never 'The buyer has not paid'");
      const toHer = s.querySelector('[data-testid="today-money-to-her"]');
      const fa = wo["from_aiaic"] as Record<string, unknown>;
      assert.equal(
        toHer?.textContent,
        EN.estimate(inr(fa["to_her_inr"] as number)),
        "AIAIC's own figure for her stays an estimate",
      );
      assert.equal(toHer?.getAttribute("data-confirmed"), "no", "never confirmed on a word");
      ok(
        s.querySelector('[data-testid="today-progress"]'),
        "a payment AIAIC can see: its step n of 5 stays",
      );
    } finally {
      await b.unmount();
    }

    // Marathi and Hindi: AIAIC's own sentences, as her sale's page says them, and no English word on her page
    for (const lang of ["mr", "hi"] as const) {
      const m = await mount(lang, screenOf(DIRECT, lang));
      try {
        await ready(m);
        await settle(100);
        const today = m.q('[data-testid="today"]');
        ok(today, "her page");
        assert.deepEqual(
          latinIn(today),
          [],
          `${lang}, her sales paid outside AIAIC: no English word`,
        );
        const said = statusOf(saleOn(m, directId), "today-state-money");
        assert.deepEqual(said.codes, ["told"]);
        assert.equal(
          said.text,
          salePageSays(lang, DIRECT, directId),
          `${lang}: AIAIC's own sentence, as her sale's own money card says it`,
        );
        ok(
          !said.text.includes(words(lang, "aiaic.today.money.not_paid")),
          `${lang}: never 'The buyer has not paid'`,
        );
      } finally {
        await m.unmount();
      }
    }
  });

  // ============================================================================================ TD18

  test("TD18 a sale called off after people's word of a payment made outside AIAIC (AIAIC keeps the word on the call-off, and her sale's own money card says it whatever the order's state): her money said in AIAIC's own sentence, word for word as that card says it, never 'No money moves on this sale', with 'Nothing is due to you on this sale: it was called off.' beside it, no amount to her, no deductions, never confirmed, never drawn as a success, no step n of 5; on AIAIC's recording of her word that she got ₹23,880 and on a collect order after the buyer's word and after her word that it has not come, each DERIVED then called off with only the fields AIAIC's call-off sets; in Marathi and Hindi AIAIC's own sentences, no English word (RC2-ANN-1)", async () => {
    type Said = { key: string; values: Record<string, unknown> } | null | undefined;
    const moneyOf = (o: Record<string, unknown> | undefined) =>
      (o?.["money"] ?? {}) as Record<string, unknown> & { say?: Said };
    /** AIAIC'S CALL-OFF OF ONE ORDER (DERIVED, in memory): only what its `store.cancel_order` and
     *  `payout_store.money_for_her` change (engine, read only): the order's state cancelled, with the reason's code and the
     *  time; its lane called off (`lane_of`); no report taken on it any more (`report_refusal`: order_closed). People's word
     *  stays as AIAIC keeps it (`say`, `reports`). Its lot's quantity, which goes back to the listing, is not this test's. */
    const calledOff = (raw: Record<string, unknown>, id: string, at: string): Raw => {
      const c = copy(raw) as Raw;
      const o = c.orders.find((x) => x["order_id"] === id);
      ok(o, `${id} is in the answer`);
      o["order_state"] = "cancelled";
      o["cancel_reason_code"] = "buyer_called_off";
      o["updated_at"] = at;
      o["lane"] = { code: "called_off", since: at, waiting_on: null, synthetic: true };
      const m = moneyOf(o);
      m["can_report"] = false;
      m["why_not_report"] = {
        code: "order_closed",
        why: "The order was called off: it takes no payment report.",
      };
      return c;
    };
    /** What her sale's own page says of her money (`moneyCard`, AiaicOrderDetail's money card), as her server reads it. */
    const salePageSays = (lang: Lang, raw: Record<string, unknown>, id: string) => {
      const order = app.mineForBrowser(copy(raw)).orders.find((o) => o.order_id === id);
      ok(order, `${id} is read by her server`);
      return (
        app.moneyCard(
          (k: string, v?: Record<string, string | number>) => fill(lang, k, v ?? {}),
          order,
        )?.line ?? null
      );
    };
    const saleOn = (p: Page, id: string) => {
      const s = p.items().find((i) => i.getAttribute("data-id") === id);
      ok(s, `${id} is on her page`);
      return s;
    };
    /** Her called-off sale where AIAIC holds people's word: that word, and every safety word of a called-off sale. */
    const heldWord = async (raw: Raw, id: string, said: string, what: string) => {
      const p = await mount("en", screenOf(raw));
      try {
        await ready(p);
        const s = saleOn(p, id);
        assert.equal(s.getAttribute("data-lane"), "called_off", `${what}: the order, called off`);
        const money = statusOf(s, "today-state-money");
        assert.deepEqual(
          money.codes,
          ["told"],
          `${what}: people's word, a state of its own (RC2-ANN-1; it said "${money.text}")`,
        );
        assert.equal(money.text, said, `${what}: AIAIC's own sentence, word for word`);
        assert.equal(
          money.text,
          salePageSays("en", raw, id),
          `${what}: as her sale's own money card says it`,
        );
        ok(
          !(s.textContent ?? "").includes(EN.stopped),
          `${what}: never "No money moves on this sale" beside people's word`,
        );
        assert.equal(
          s.querySelector('[data-testid="today-money-none-due"]')?.textContent,
          EN.noneDue,
          `${what}: nothing is due to her, said plainly`,
        );
        ok(!s.querySelector('[data-testid="today-money-to-her"]'), `${what}: no amount "to you"`);
        ok(
          !s.querySelector('[data-testid="today-money-commission"]') &&
            !s.querySelector('[data-testid="today-money-gst"]'),
          `${what}: no deductions from money she will not get`,
        );
        ok(!s.querySelector('[data-confirmed="yes"]'), `${what}: never confirmed`);
        ok(!s.querySelector('[data-testid="today-progress"]'), `${what}: no step n of 5`);
        const box = s.querySelector(
          '[data-testid="today-state-money"] [data-status]',
        ) as HTMLElement | null;
        assert.equal(box?.getAttribute("data-tone"), "info", `${what}: never drawn as a success`);
        ok(box?.querySelector("svg"), `${what}: an icon with the words, never colour alone`);
      } finally {
        await p.unmount();
      }
    };

    // A1: AIAIC's recording, the team's word for her that she got ₹23,880 (route direct). No step recorded, no link, not
    // paid, nothing at VAJRA: AIAIC's `cancel_blockers` names nothing that stops its call-off
    const raw = DIRECT as Raw;
    const direct = raw.orders.find((o) => moneyOf(o)["route"] === "direct");
    ok(direct, "the recording holds a sale whose payment AIAIC recorded as made outside it");
    const directId = String(direct["order_id"]);
    assert.deepEqual(
      [
        (direct["fulfilment"] as unknown[]).length,
        direct["payment_state"],
        direct["vajra_state"],
        direct["order_state"],
      ],
      [0, "not_connected", "not_connected", "accepted"],
      "the recording: no step, no link, nothing at VAJRA, accepted: AIAIC can call it off",
    );
    const reports = moneyOf(direct)["reports"] as {
      what: string;
      amount_inr: number | null;
      created_at: string;
    }[];
    const her = reports[reports.length - 1];
    ok(her?.what === "received" && her.amount_inr === 23880, "the recording: received, ₹23,880");
    const offDirect = calledOff(raw, directId, "2026-11-14T06:00:00+00:00");
    await heldWord(
      offDirect,
      directId,
      EN.saidGot(inr(23880), istDay(her.created_at)),
      "her word that she got it, then called off",
    );

    // A2 and A3: AIAIC's recorded collect order with no link (`from_aiaic`: her amount by AIAIC's figure), with the
    // buyer's word that he paid (as TD17 derives it), or the team's record of her word that it has not come, as AIAIC
    // keeps each (`claim_report` takes it there: no link live, nothing paid; `money_for_her` says it), then called off
    const many = copy(MANY) as Raw;
    const wo = many.orders.find((o) => o["from_aiaic"] && o["payment_state"] === "not_connected");
    ok(wo, "the recording holds a collect order with no link yet");
    const woId = String(wo["order_id"]);
    assert.deepEqual(
      [(wo["fulfilment"] as unknown[]).length, wo["vajra_state"], wo["order_state"]],
      [0, "not_connected", "accepted"],
      "the recording: no step, nothing at VAJRA, accepted: AIAIC can call it off",
    );
    const saidAt = new Date(Date.parse(String(wo["created_at"])) + 3_600_000).toISOString();
    const offAt = new Date(Date.parse(saidAt) + 3_600_000).toISOString();
    const amount = wo["amount_inr"] as number;
    const withWord = (what: "buyer_says_paid" | "not_received"): Raw => {
      const c = copy(many) as Raw;
      const o = c.orders.find((x) => x["order_id"] === woId) as Record<string, unknown>;
      const m = moneyOf(o);
      const buyer = what === "buyer_says_paid";
      m["say"] = buyer
        ? {
            key: "farmer.money.direct.buyer_says",
            values: { amount, day: saidAt, ref: "UPIREF778899" },
          }
        : {
            key: "farmer.money.direct.said_not_yet",
            values: { amount: null, day: saidAt, ref: null },
          };
      m["reports"] = [
        {
          report_id: buyer ? "prp_derivedbuyerword0001" : "prp_derivednotcome00001",
          said_by: buyer ? "operator_for_buyer" : "operator_for_farmer",
          what,
          amount_inr: buyer ? amount : null,
          reference: buyer ? "UPIREF778899" : null,
          simulated: true,
          created_at: saidAt,
        },
      ];
      return { ...c, orders: [o], listings: [] };
    };
    await heldWord(
      calledOff(withWord("buyer_says_paid"), woId, offAt),
      woId,
      EN.buyerSays(inr(amount)),
      "the buyer's word that he paid, then called off",
    );
    await heldWord(
      calledOff(withWord("not_received"), woId, offAt),
      woId,
      EN.saidNotYet,
      "her word that it has not come, then called off",
    );

    // Marathi and Hindi: A1, AIAIC's own sentence as her sale's page says it, and no English word on her page
    for (const lang of ["mr", "hi"] as const) {
      const m = await mount(lang, screenOf(offDirect, lang));
      try {
        await ready(m);
        await settle(100);
        const page = m.q('[data-testid="today"]');
        ok(page, "her page");
        assert.deepEqual(
          latinIn(page),
          [],
          `${lang}, her sale called off after her word: no English word`,
        );
        const s = saleOn(m, directId);
        const said = statusOf(s, "today-state-money");
        assert.deepEqual(said.codes, ["told"], `${lang}: people's word`);
        assert.equal(
          said.text,
          salePageSays(lang, offDirect, directId),
          `${lang}: AIAIC's own sentence, as her sale's own money card says it`,
        );
        ok(
          !said.text.includes(words(lang, "aiaic.today.money.stopped")),
          `${lang}: never 'No money moves on this sale'`,
        );
        assert.equal(
          s.querySelector('[data-testid="today-money-none-due"]')?.textContent,
          words(lang, "aiaic.today.money.none_due"),
          `${lang}: nothing is due to her, said plainly`,
        );
      } finally {
        await m.unmount();
      }
    }
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A1)
  /** Her finger types into a box: the box's own value setter, then the input event React listens to. */
  const typeInto = async (el: Element | null | undefined, text: string, what: string) => {
    ok(el, `there is ${what} to type in`);
    const box = el as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
    ok(setter, "the box's own value setter");
    await act(async () => {
      setter.call(box, text);
      box.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
    await settle(50);
  };
  const KEPT_ANSWERS = (over: Record<string, unknown> = {}) => ({
    state: "mh",
    district: "Nashik",
    taluka: null,
    crop: "onion",
    quantity: 10,
    grade: "none",
    price: 1800,
    step: "check",
    ...over,
  });

  test("TD19 a sale she started and left, read back through her page (RC-ANN-2; the night run's A1): with the phone's clock a day ahead of AIAIC's, a lot AIAIC holds since her press ends it on AIAIC's own clock, never offered back; and the answers her sale's form kept are said on the card, word for word (how much and her price), with Continue opening the step she was at; answers out of the form's bounds, or another field, are never said or kept", async () => {
    const T = app.today;
    const now = Date.now();
    const iso = (ms: number) => new Date(ms).toISOString();
    // DERIVED: AIAIC held none of her lots at her press (seen ""); she listed then, on AIAIC's clock, which runs 25 hours
    // behind the phone's: the lot's time is a day before the phone's mark, so the phone's clock alone would not find it
    window.localStorage.clear();
    T.keepSellStart(HER, "onion", "Nashik", "", now - 5_000);
    const listed = copy(OFFER) as Raw;
    (listed.listings[0] as Record<string, unknown>)["created_at"] = iso(
      now - 25 * 3_600_000 + 25_000,
    );
    const ahead = await mount("en", screenOf(listed), { keep: true });
    try {
      await ready(ahead);
      await settle(200);
      ok(
        !ahead.q('[data-testid="today-resume"]'),
        "the phone's clock a day ahead: the lot AIAIC holds since her press ends it, read on AIAIC's clock",
      );
      assert.equal(window.localStorage.getItem(T.SELL_STARTED_KEY), null, "and forgotten");
    } finally {
      await ahead.unmount();
    }
    // her sale's form kept her answers (as `keepSellAnswers` writes them); AIAIC holds no lot of hers
    window.localStorage.clear();
    T.keepSellStart(HER, "onion", "Nashik", "", now - 60_000);
    T.keepSellAnswers(HER, KEPT_ANSWERS() as never, "", now - 30_000);
    const kept = JSON.parse(window.localStorage.getItem(T.SELL_STARTED_KEY) ?? "null") as Record<
      string,
      unknown
    >;
    assert.deepEqual(
      Object.keys(kept).sort(),
      ["answers", "at", "crop", "district", "seen", "who"],
      "her start, and her answers beside it, for her account (AUD-ANN-F1)",
    );
    assert.deepEqual(
      Object.keys(kept["answers"] as object).sort(),
      ["crop", "district", "grade", "price", "quantity", "state", "step", "taluka"],
      "her answers: her choices only",
    );
    assert.equal(kept["at"], iso(now - 60_000), "her start's own time is kept");
    const back = await mount("en", screenOf(EMPTY), { keep: true });
    try {
      await ready(back);
      await waitFor(() => back.q('[data-testid="today-resume"]'), "her sale offered back");
      assert.equal(
        back.q('[data-testid="today-resume-kept"]')?.textContent,
        "Kept on this phone: 10 quintals, ₹1,800 a quintal.",
        "what was kept is said, word for word",
      );
      assert.equal(
        hrefOf(back.q('[data-testid="today-resume-go"]')),
        "/listing/new?crop=onion&region=Nashik&step=check",
        "Continue opens the step she was at; her answers are given back by the sale's form",
      );
    } finally {
      await back.unmount();
    }
    for (const lang of ["mr", "hi"] as const) {
      const m = await mount(lang, screenOf(EMPTY, lang), { keep: true });
      try {
        await ready(m);
        const line = await waitFor(() => m.q('[data-testid="today-resume-kept"]'), `${lang}: kept`);
        assert.equal(
          line.textContent,
          fill(lang, "aiaic.today.resume.kept", {
            answers: [
              fill(lang, "aiaic.sell.quintals", { n: 10 }),
              fill(lang, "aiaic.lots.price", { price: "₹1,800" }),
            ].join(", "),
          }),
          `${lang}: in her language`,
        );
        ok(!/[A-Za-z]{2,}/.test(line.textContent ?? ""), `${lang}: no English word`);
      } finally {
        await m.unmount();
      }
    }
    // kept answers out of the form's bounds, or another field: never said, never read back
    window.localStorage.setItem(
      T.SELL_STARTED_KEY,
      JSON.stringify({
        who: HER,
        crop: "onion",
        district: "Nashik",
        at: iso(now - 60_000),
        seen: "",
        answers: {
          ...KEPT_ANSWERS({ quantity: -4, price: 99_000_000, step: "nonsense" }),
          name: "Sita",
        },
      }),
    );
    const read = T.readSellStart(HER, now);
    assert.deepEqual(
      read?.answers,
      KEPT_ANSWERS({ quantity: null, price: null, step: null }),
      "read back field by field: out of bounds is not given, another field is dropped",
    );
    const odd = await mount("en", screenOf(EMPTY), { keep: true });
    try {
      await ready(odd);
      await waitFor(() => odd.q('[data-testid="today-resume"]'), "her sale offered back");
      ok(!odd.q('[data-testid="today-resume-kept"]'), "nothing she did not give is said");
      ok(!odd.text().includes("Sita"), "another field is never said");
    } finally {
      await odd.unmount();
    }
    window.localStorage.clear();
  });

  test("TD20 her registration's boxes are kept while the tab is open (the night run's A1, T2-ANN-01): her username, her name, her state and her district in this tab's own storage, said on the page after a reload, the boxes filled again; her password, its repeat and her tick are never kept anywhere; once AIAIC has her registration, what was kept is forgotten", async () => {
    const DRAFT = "aiaic.register.draft";
    const SECRET = "Practice-Pass-7731";
    const stores = () =>
      [window.localStorage, window.sessionStorage]
        .flatMap((s) =>
          Array.from(
            { length: s.length },
            (_, i) => `${s.key(i) ?? ""}=${s.getItem(s.key(i) ?? "") ?? ""}`,
          ),
        )
        .join("\n");
    window.localStorage.clear();
    window.sessionStorage.clear();
    // her saved farm's place, as AIAIC's district list keys it (the page keeps a district only when the list holds it)
    window.localStorage.setItem("aiaic.farm", JSON.stringify({ region: "nashik", state: "mh" }));
    const first = await mount("en", screenOf(EMPTY), {
      at: "/register",
      keep: true,
      signedIn: false,
    });
    try {
      await waitFor(() => first.q('[data-testid="register-username"]'), "the registration");
      ok(!first.q('[data-testid="register-kept"]'), "nothing kept yet: nothing said");
      await typeInto(
        first.q('[data-testid="register-username"]'),
        "practice-kept-1",
        "her username",
      );
      await typeInto(first.q('[data-testid="register-password"]'), SECRET, "her password");
      await typeInto(first.q('[data-testid="register-password-again"]'), SECRET, "its repeat");
      await typeInto(first.q('[data-testid="register-name"]'), "Practice Kept", "her name");
      await press(first.q('[data-testid="register-agree"]'), "her tick");
      await settle(100);
      const draft = JSON.parse(window.sessionStorage.getItem(DRAFT) ?? "null") as Record<
        string,
        unknown
      > | null;
      ok(draft, "her boxes are kept in this tab's own storage");
      assert.deepEqual(
        draft,
        { username: "practice-kept-1", name: "Practice Kept", state: "mh", district: "nashik" },
        "her username, her name, her state and district: nothing else",
      );
      ok(!stores().includes(SECRET), "her password is kept nowhere");
      ok(!/password|agree/i.test(stores()), "nor its name, nor her tick");
      ok(!window.localStorage.getItem(DRAFT), "never on the phone beyond this tab");
    } finally {
      await first.unmount();
    }
    // a reload: the page opens again in the same tab
    const again = await mount("en", screenOf(EMPTY), {
      at: "/register",
      keep: true,
      signedIn: false,
    });
    try {
      const user = await waitFor(
        () => again.q('[data-testid="register-username"]'),
        "the registration",
      );
      await settle(100);
      assert.equal((user as HTMLInputElement).value, "practice-kept-1", "her username is back");
      assert.equal(
        (again.q('[data-testid="register-name"]') as HTMLInputElement).value,
        "Practice Kept",
        "her name is back",
      );
      assert.equal(
        (again.q('[data-testid="register-password"]') as HTMLInputElement).value,
        "",
        "her password is not",
      );
      assert.equal(
        (again.q('[data-testid="register-password-again"]') as HTMLInputElement).value,
        "",
        "nor its repeat",
      );
      assert.equal(
        (again.q('[data-testid="register-agree"]') as HTMLInputElement).checked,
        false,
        "nor her tick",
      );
      assert.equal(
        again.q('[data-testid="register-kept"]')?.textContent,
        "What you typed here is kept until you close this page. Your password is never kept: type it again.",
        "what was kept is said, and that her password was not",
      );
      // AIAIC has her registration: what was kept is forgotten
      world.register = () => ({ ok: true });
      await typeInto(again.q('[data-testid="register-password"]'), SECRET, "her password");
      await typeInto(again.q('[data-testid="register-password-again"]'), SECRET, "its repeat");
      await press(again.q('[data-testid="register-agree"]'), "her tick");
      await press(again.q('[data-testid="register-submit"]'), "Register");
      await waitFor(() => again.q('[data-testid="register-done"]'), "her registration sent");
      assert.deepEqual(world.sent, ["registerFarmer"], "sent once");
      assert.equal(window.sessionStorage.getItem(DRAFT), null, "what was kept is forgotten");
    } finally {
      world.register = null;
      world.sent.length = 0;
      await again.unmount();
    }
    for (const lang of ["mr", "hi"] as const) {
      ok(
        !/[A-Za-z]{2,}/.test(words(lang, "aiaic.account.kept")) &&
          !/[A-Za-z]{2,}/.test(words(lang, "aiaic.sell.kept")) &&
          !/[A-Za-z]{2,}/.test(words(lang, "aiaic.today.resume.kept").replace("{answers}", "")),
        `${lang}: the kept words have no English word`,
      );
    }
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A2)
  /** Her sale's own bar (`SaleStepper`, drawn on her sale's page and her orders), mounted alone in her language. */
  const barOf = async (lang: Lang, order: unknown) => {
    // her language as her phone keeps it (the provider reads it first)
    window.localStorage.setItem("aiaic.lang", lang);
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = app.createRoot(container);
    await act(async () => {
      root.render(
        h(app.I18nProvider, {
          initialLang: lang,
          children: h(app.SaleStepper, { order: order as never }),
        }),
      );
    });
    await settle(50);
    const together = container.querySelector('[data-testid="sale-steps-together"]');
    const worded = [...container.querySelectorAll('[data-testid="sale-steps-word"] li')];
    const out = {
      label: container.querySelector("ol")?.getAttribute("aria-label") ?? "",
      together: together?.textContent ?? null,
      steps: together?.getAttribute("data-steps") ?? null,
      // the steps said in words on the screen under the bar (AUD-ANN-F3), each as she reads it
      worded: worded.map((li) => (li.textContent ?? "").replace(/\s+/g, " ").trim()),
      wordedSize: worded.map((li) => li.className.split(/\s+/).includes("text-base")),
    };
    await act(async () => root.unmount());
    container.remove();
    return out;
  };

  /** Her sale's card on her page, by AIAIC's order id. */
  const saleCard = (p: Page, id: string) => {
    const s = p.items().find((i) => i.getAttribute("data-id") === id);
    ok(s, `${id} is on her page`);
    return s;
  };
  test("TD21 one current step (the night run's A2; TRACE's T1-07, T2-ANN-03, INT-D6): on a DERIVED copy of AIAIC's recorded sale with the buyer's link sent and not paid, given a pickup done as AIAIC records one (the order on the way, waiting on AIAIC's team, her next step the delivery), her home's progress names the step AIAIC names as hers, the delivery, with the buyer's payment said as running at the same time, never 'Step 2 of 5: the buyer's payment' beside 'Next: the delivery to the buyer.'; the four states stay apart; her sale's bar says in words that the two run at the same time; before the pickup the handover AIAIC names, the payment beside it; a sale whose buyer paid keeps its one step; in Marathi and Hindi", async () => {
    // DERIVED, in memory: AIAIC's recorded practice sale with the buyer's link sent and not paid
    // (buyer_farmer_mine_more_time, its first such sale), given what AIAIC sets once a pickup is recorded, as its
    // recorded after-pickup order holds them (farmer_app_mine_after_pickup): the order in fulfilment, a pickup done, its
    // lane on the way waiting on AIAIC's team, her next step the delivery (engine `trade/store.py` `her_next_step`)
    const linkOrder = (MANY as Raw).orders.find(
      (o) => o["payment_state"] === "link_created",
    ) as Record<string, unknown>;
    ok(linkOrder, "AIAIC's recorded sale with the buyer's link sent");
    assert.equal(linkOrder["payment_state"], "link_created", "its link is sent and not paid");
    const picked = copy(linkOrder);
    const at = new Date(Date.parse(String(picked["created_at"])) + 10 * 60_000).toISOString();
    picked["order_state"] = "in_fulfilment";
    picked["fulfilment"] = [
      {
        stage: "pickup",
        status: "done",
        simulated: true,
        evidence_kind: "simulated",
        created_at: at,
        detail: { quantity_q: picked["quantity_q"] },
      },
    ];
    picked["lane"] = { code: "on_the_way", since: at, waiting_on: "team", synthetic: true };
    picked["her_next_step"] = "delivered";
    const one = (o: Record<string, unknown>) => ({ ...copy(MANY), orders: [copy(o)] });
    const p = await mount("en", screenOf(one(picked)));
    try {
      await ready(p);
      const sale = saleCard(p, String(linkOrder["order_id"]));
      assert.equal(
        sale.querySelector('[data-testid="today-progress"]')?.textContent,
        "Step 4 of 5: the delivery to the buyer. At the same time, step 2: the buyer's payment.",
        "the step AIAIC names as hers, with the payment beside it",
      );
      assert.equal(
        sale.querySelector('[data-testid="today-next"]')?.textContent,
        "Next: the delivery to the buyer.",
        "and 'Next' names the same step",
      );
      ok(
        !(sale.textContent ?? "").includes("Step 2 of 5: the buyer's payment"),
        "never the payment alone as her step beside a Next naming the delivery",
      );
      // the four states stay apart
      for (const id of [
        "today-state-order",
        "today-state-payment",
        "today-state-delivery",
        "today-state-money",
      ])
        ok(sale.querySelector(`[data-testid="${id}"]`), `${id}: its own state`);
      assert.equal(
        statusOf(sale, "today-state-payment").text,
        EN.linkSent,
        "the buyer's payment: its link sent, not paid",
      );
    } finally {
      await p.unmount();
    }
    const read = app.mineForBrowser(copy(one(picked))).orders[0];
    const bar = await barOf("en", read);
    assert.equal(
      bar.together,
      "At the same time: the buyer's payment and the delivery to the buyer.",
      "her sale's bar says the two 'now' run at the same time",
    );
    assert.equal(bar.steps, "paid delivered");
    // before the pickup (AIAIC's recording as it is): the handover AIAIC names, the payment beside it
    const before = await mount("en", screenOf(one(linkOrder)));
    try {
      await ready(before);
      const sale = saleCard(before, String(linkOrder["order_id"]));
      assert.equal(
        sale.querySelector('[data-testid="today-progress"]')?.textContent,
        "Step 3 of 5: handing over your produce. At the same time, step 2: the buyer's payment.",
        "before the pickup: the handover AIAIC names, the payment beside it",
      );
      assert.equal(
        sale.querySelector('[data-testid="today-next"]')?.textContent,
        "Next: the buyer collects it from your farm.",
      );
    } finally {
      await before.unmount();
    }
    assert.equal(
      (await barOf("en", app.mineForBrowser(copy(one(linkOrder))).orders[0])).together,
      "At the same time: the buyer's payment and handing over your produce.",
    );
    // a sale whose buyer paid: one step, as before (AIAIC's recording)
    const paidOrder = (PAID as Raw).orders.find((o) => o["from_aiaic"]) as Record<string, unknown>;
    const paid = await mount("en", screenOf({ ...copy(PAID), orders: [copy(paidOrder)] }));
    try {
      await ready(paid);
      const sale = saleCard(paid, String(paidOrder["order_id"]));
      assert.equal(
        sale.querySelector('[data-testid="today-progress"]')?.textContent,
        "Step 3 of 5: handing over your produce",
        "the buyer paid: the handover alone",
      );
    } finally {
      await paid.unmount();
    }
    assert.equal(
      (
        await barOf(
          "en",
          app.mineForBrowser(copy(PAID)).orders.find((o) => o.from_aiaic),
        )
      ).together,
      null,
      "the buyer paid: nothing runs beside the handover",
    );
    // Marathi and Hindi
    for (const lang of ["mr", "hi"] as const) {
      const m = await mount(lang, screenOf(one(picked), lang));
      try {
        await ready(m);
        const line =
          saleCard(m, String(linkOrder["order_id"])).querySelector('[data-testid="today-progress"]')
            ?.textContent ?? "";
        assert.equal(
          line,
          fill(lang, "aiaic.today.progress.beside", {
            n: 4,
            total: 5,
            step: words(lang, "aiaic.today.progress.step.delivered"),
            m: 2,
            also: words(lang, "aiaic.today.progress.step.paid"),
          }),
          `${lang}: in her language`,
        );
        ok(!/[A-Za-z]{2,}/.test(line), `${lang}: no English word`);
      } finally {
        await m.unmount();
      }
      const lb = await barOf(lang, read);
      assert.equal(
        lb.together,
        fill(lang, "aiaic.step.together", {
          a: words(lang, "aiaic.today.progress.step.paid"),
          b: words(lang, "aiaic.today.progress.step.delivered"),
        }),
        `${lang}: the bar's words in her language`,
      );
      ok(!/[A-Za-z]{2,}/.test(lb.together ?? ""), `${lang}: no English word on the bar`);
    }
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A3)
  test("TD22 money said against people's word (the night run's A3; TRACE's T1-09 = RC2-ANN-6 and ANN-8e-2): on a payment made outside AIAIC (AIAIC's recording payout_mine_dlite_direct: her word that she got the money), her sale's bar draws the buyer's payment and her money as people's word, never done and never 'to come'; with nobody's word held (DERIVED: AIAIC's sentence removed) as not seen by AIAIC; where AIAIC asks her word once her produce is handed over (DERIVED from AIAIC's recorded after-pickup order: money.can_report true, nothing in its way), her home asks it word for word as her sale's money card does, never 'The buyer has not paid'; in Marathi and Hindi", async () => {
    const pageSays = (lang: Lang, order: unknown) =>
      app.moneyCard(
        (k: string, v?: Record<string, string | number>) => fill(lang, k, v ?? {}),
        order as never,
      )?.line ?? null;
    const directOrder = (DIRECT as Raw).orders.find(
      (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
    ) as Record<string, unknown>;
    ok(directOrder, "AIAIC's recorded sale paid outside it");
    assert.equal((directOrder["money"] as Record<string, unknown>)["route"], "direct");
    const readOne = (raw: Record<string, unknown>, o: Record<string, unknown>) =>
      app.mineForBrowser(copy({ ...copy(raw), orders: [copy(o)] })).orders[0];
    const bar = await barOf("en", readOne(DIRECT, directOrder));
    ok(
      bar.label.includes("Buyer paid: people's word, not seen by AIAIC") &&
        bar.label.includes("Money to you: people's word, not seen by AIAIC"),
      `the buyer's payment and her money as people's word (the bar said "${bar.label}")`,
    );
    for (const never of [
      "Buyer paid: done",
      "Buyer paid: to come",
      "Money to you: to come",
      "Money to you: done",
    ])
      ok(!bar.label.includes(never), `never "${never}" on a payment AIAIC did not see`);
    // DERIVED: nobody's word held (AIAIC's sentence removed)
    const nobody = copy(directOrder);
    (nobody["money"] as Record<string, unknown>)["say"] = null;
    const unseen = await barOf("en", readOne(DIRECT, nobody));
    ok(
      unseen.label.includes("Buyer paid: outside AIAIC, not seen by AIAIC") &&
        unseen.label.includes("Money to you: outside AIAIC, not seen by AIAIC"),
      `nobody's word: not seen by AIAIC (the bar said "${unseen.label}")`,
    );
    // a sale whose buyer's link AIAIC sees keeps its own states (AIAIC's recording)
    const linkOrder = (DIRECT as Raw).orders.find(
      (o) => o["payment_state"] === "link_created",
    ) as Record<string, unknown>;
    ok(
      (await barOf("en", readOne(DIRECT, linkOrder))).label.includes("Buyer paid: now"),
      "a payment AIAIC can see: its own state",
    );
    // DERIVED from AIAIC's recorded after-pickup order: AIAIC takes her word now (money.can_report true, nothing in its
    // way: engine `payout_store.her_report_refusal` gives None once no link can be made and her produce is handed over)
    const AFTER = recording("farmer_app_mine_after_pickup");
    const asked = copy((AFTER as Raw).orders[0]) as Record<string, unknown>;
    const money = asked["money"] as Record<string, unknown>;
    money["can_report"] = true;
    money["why_not_report"] = null;
    const askedMine = { ...copy(AFTER), orders: [asked] };
    for (const lang of ["en", "mr", "hi"] as const) {
      const m = await mount(lang, screenOf(askedMine, lang));
      try {
        await ready(m);
        const card = saleCard(m, String(asked["order_id"]));
        const said = statusOf(card, "today-state-money");
        const card2 = pageSays(lang, readOne(AFTER, asked));
        ok(card2, `${lang}: her sale's money card asks her`);
        assert.equal(said.text, card2, `${lang}: her home asks it as her sale's money card does`);
        if (lang === "en") {
          assert.equal(said.text, EN.ask, "AIAIC's question, word for word");
          ok(!said.text.includes(EN.notPaid), "never 'The buyer has not paid'");
          assert.deepEqual(
            said.codes,
            ["told"],
            "said as people's word to give, never as not paid",
          );
        } // (AIAIC's own sentence; "UPI" is the payment system's own name, as in its existing words)
        else
          ok(!/[A-Za-z]{2,}/.test(said.text.replace(/AIAIC|UPI/g, "")), `${lang}: no English word`);
      } finally {
        await m.unmount();
      }
    }
    // the bar's new words: in Marathi and Hindi, no English word but AIAIC's name
    for (const lang of ["mr", "hi"] as const)
      for (const k of ["aiaic.step.state.told", "aiaic.step.state.unseen"])
        ok(
          !/[A-Za-z]{2,}/.test(words(lang, k).replace(/AIAIC/g, "")),
          `${lang} ${k}: no English word`,
        );
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A4)
  test("TD23 two claims of the money rule, each held (the night run's A4; TRACE's T1-10 = RC2-ANN-3 and RC2-ANN-4): a sale paid outside AIAIC whose quantities were checked (DERIVED from AIAIC's recording payout_mine_dlite_direct: its delivery and reconciliation recorded done, AIAIC's lane reconciled) is never finished on people's word: her money is her word, never confirmed, and the sale stays among her sales under way, before her lots; and on AIAIC's recorded sends (her money reached her bank, sent, held for the pickup), each DERIVED with people's word held beside it (AIAIC's recorded sentence and report of her word that she got the money), AIAIC's own state wins: reached, sent, held, never her word in its place", async () => {
    const T = app.today;
    // RC2-ANN-3: reconciled, paid outside AIAIC
    const direct = copy(
      (DIRECT as Raw).orders.find(
        (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
      ),
    ) as Record<string, unknown>;
    ok(direct, "AIAIC's recorded sale paid outside it");
    const at = (m: number) =>
      new Date(Date.parse(String(direct["created_at"])) + m * 60_000).toISOString();
    const step = (stage: string, m: number, detail: Record<string, unknown> = {}) => ({
      stage,
      status: "done",
      simulated: true,
      evidence_kind: "simulated",
      created_at: at(m),
      detail,
    });
    direct["order_state"] = "delivered";
    direct["fulfilment"] = [
      step("pickup", 10),
      step("delivered", 20),
      step("reconciliation", 30, {
        delivered_q: direct["quantity_q"],
        accepted_q: direct["quantity_q"],
        rejected_q: 0,
      }),
    ];
    direct["lane"] = { code: "reconciled", since: at(30), waiting_on: null, synthetic: true };
    direct["her_next_step"] = null;
    const lot = copy((OFFER as Raw).listings[0]) as Record<string, unknown>;
    lot["offers"] = [];
    lot["created_at"] = at(40);
    const mine = { ...copy(DIRECT), orders: [direct], listings: [lot] };
    const read = app.mineForBrowser(copy(mine));
    const now = T.saleNow(read.orders[0] as never);
    assert.equal(now.lane, "reconciled", "AIAIC's lane: quantities checked");
    assert.equal(now.money.state, "told", "her money: her word");
    assert.equal(now.money.confirmed, false, "never confirmed on a word");
    assert.equal(now.closed, false, "never finished on people's word");
    const items = T.todayItems(read as never);
    assert.deepEqual(
      items.map((x) => x.kind),
      ["sale", "lot"],
      "kept among her sales under way, before her lots",
    );
    const p = await mount("en", screenOf(mine));
    try {
      await ready(p);
      const first = p.items()[0] as Element;
      assert.equal(first.getAttribute("data-id"), String(direct["order_id"]), "first on her page");
      assert.equal(
        first.querySelector('[data-testid="today-lane-word"]')?.textContent,
        EN.reconciled,
      );
      assert.deepEqual(statusOf(first, "today-state-money").codes, ["told"]);
      assert.equal(
        first.querySelector('[data-testid="today-money-to-her"]')?.getAttribute("data-confirmed") ??
          "no",
        "no",
        "nothing confirmed",
      );
    } finally {
      await p.unmount();
    }
    // RC2-ANN-4: AIAIC's own state wins over people's word held beside it
    const word = copy(
      (DIRECT as Raw).orders.find(
        (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
      ),
    ) as Record<string, unknown>;
    const wordMoney = word["money"] as Record<string, unknown>;
    for (const [raw, name, state] of [
      [REACHED, "collect_mine_processed", "reached"],
      [SENDING, "collect_mine_processing", "sent"],
      [PAID, "collect_mine_paid", "held"],
    ] as const) {
      const order = copy((raw as Raw).orders.find((o) => o["from_aiaic"])) as Record<
        string,
        unknown
      >;
      const m = order["money"] as Record<string, unknown>;
      m["say"] = copy(wordMoney["say"]);
      m["reports"] = copy(wordMoney["reports"]);
      const one = { ...copy(raw), orders: [order] };
      const s = T.saleNow(app.mineForBrowser(copy(one)).orders[0] as never);
      assert.equal(
        s.money.state,
        state,
        `${name} with her word beside it: AIAIC's own state, ${state}`,
      );
      assert.equal(s.money.told, null, `${name}: her word is not said in its place`);
      const page = await mount("en", screenOf(one));
      try {
        await ready(page);
        const sale = page.items()[0] as Element;
        assert.deepEqual(
          statusOf(sale, "today-state-money").codes,
          [state],
          `${name}: on her page`,
        );
        ok(
          !statusOf(sale, "today-state-money").text.includes("You told us"),
          `${name}: her word never in place of AIAIC's state`,
        );
      } finally {
        await page.unmount();
      }
    }
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A5)
  test("TD24 two sales of one crop to one buyer are told apart (the night run's A5; TRACE's T1-08): AIAIC's recorded sales of onion to the same buyer (buyer_farmer_mine_more_time) each say their own day and a short reference, the end of AIAIC's order id marked as a code; no two cards read alike; in English, Marathi and Hindi, the code the same in each", async () => {
    const orders = (MANY as Raw).orders as Record<string, unknown>[];
    const key = (o: Record<string, unknown>) =>
      `${String(o["crop"])}|${String(o["buyer_name"])}|${String(o["quantity_q"])}`;
    const twins = orders.filter((o) => orders.filter((x) => key(x) === key(o)).length > 1);
    ok(
      twins.length >= 2,
      "AIAIC's recording holds sales of one crop to one buyer, the same quantity",
    );
    const codes: Record<string, string> = {};
    for (const lang of ["en", "mr", "hi"] as const) {
      const p = await mount(lang, screenOf(MANY, lang));
      try {
        await ready(p);
        const cards = twins.map((o) => saleCard(p, String(o["order_id"])));
        const texts = cards.map((c) => (c.textContent ?? "").replace(/\s+/g, " "));
        assert.equal(new Set(texts).size, texts.length, `${lang}: no two cards read alike`);
        twins.forEach((o, i) => {
          const card = cards[i] as Element;
          const id = String(o["order_id"]);
          const code = card.querySelector('[data-testid="today-sale-code"]');
          ok(code && code.tagName === "CODE", `${lang} ${id}: the reference is marked as a code`);
          const want = id
            .replace(/[^A-Za-z0-9]/g, "")
            .slice(-6)
            .toUpperCase();
          assert.equal(code.textContent, want, `${lang} ${id}: the end of AIAIC's own order id`);
          if (codes[id])
            assert.equal(code.textContent, codes[id], `${id}: the same code in each language`);
          codes[id] = code.textContent ?? "";
          const line = card.querySelector('[data-testid="today-sale-ref"]')?.textContent ?? "";
          assert.equal(
            line,
            `${fill(lang, "aiaic.today.sale.ref", { day: istDay(String(o["created_at"])) })} ${want}`,
            `${lang} ${id}: its own day, as India's day of AIAIC's record`,
          );
          if (lang !== "en")
            ok(
              !/[A-Za-z]{2,}/.test(line.replace(want, "")),
              `${lang}: no English word but the code`,
            );
        });
      } finally {
        await p.unmount();
      }
    }
    assert.equal(
      words("en", "aiaic.today.sale.ref").replace("{day}", "2026-11-13"),
      "Sale of 2026-11-13, reference",
      "the English words, pinned",
    );
  });

  // ======================================================================= the night run of 16-17 Nov 2026 (A6)
  test("TD25 the root font never under 16 px (the night run's A6; TRACE's T1-11 and T2-ANN-04: at 360 px the old floor, clamp(15px, 4.2vw, 18px), gave 15.1 px text and 45 px controls on every page): the app's own style sheet and menu, read as written (jsdom does no layout; the walk's browser measure at 320, 360 and 1280 px is the runtime proof)", async () => {
    const css = fs.readFileSync(path.join(here, "..", "src", "styles.css"), "utf-8");
    const html = css.match(/\bhtml\s*\{[^}]*\}/);
    ok(html, "the style sheet sets the root's font");
    const size = html[0].match(
      /font-size:\s*clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)vw\s*,\s*([\d.]+)px\s*\)/,
    );
    ok(size, `the root's font is a clamp of px, vw, px (it says ${html[0].replace(/\s+/g, " ")})`);
    const [floor, vw, top] = [Number(size[1]), Number(size[2]), Number(size[3])];
    ok(floor >= 16, `never under 16 px: the floor is ${floor} px`);
    for (const width of [320, 360, 412])
      ok(
        Math.min(Math.max(floor, (vw * width) / 100), top) >= 16,
        `at ${width} px the root is at least 16 px`,
      );
    // NOT HERE: the bottom menu's five words stay at 11 px. Raised to 16 px they broke inside words at 320 and 360 px
    // ("Advisor|y", "Paymen|ts"; Marathi cut at two lines): a menu layout or shorter words is a design decision, recorded
    // as open in the night run's REGRESSION_EVIDENCE, never forced here.
  });

  // ================================================================ the night fix of 17 Nov 2026 (AUD-ANN-F2)
  test("TD26 the buyer's payment is said beside her step only while it is under way (the night audit's AUD-ANN-F2): on AIAIC's recorded sales with no payment link made (the walk's sale with no link in buyer_farmer_mine_more_time, and the picked-up sale in farmer_app_mine_after_pickup) her home's progress names her step alone, never 'At the same time, step 2: the buyer's payment', as her sale's bar draws no two steps at once and her payment line names no link; a link sent and not paid keeps the payment beside her step (TD21); in Marathi and Hindi", async () => {
    const AFTER = recording("farmer_app_mine_after_pickup");
    for (const [raw, which, en] of [
      [MANY, "not_connected", "Step 3 of 5: handing over your produce"],
      [AFTER, "in_fulfilment", "Step 4 of 5: the delivery to the buyer"],
    ] as const) {
      // found by AIAIC's own facts (the walk's sale with no link made; the picked-up sale), never by an id
      const order = (raw as Raw).orders.find((o) =>
        which === "in_fulfilment" ? o["order_state"] === which : o["payment_state"] === which,
      ) as Record<string, unknown>;
      ok(order, `AIAIC's recorded sale: ${which}`);
      const id = String(order["order_id"]);
      const one = { ...copy(raw), orders: [copy(order)] };
      const read = app.mineForBrowser(copy(one)).orders[0];
      ok(read, `${id}: read by her server`);
      assert.equal(read.payment.link_made, false, `${id}: no payment link made`);
      // her sale's bar: the payment to come, nothing running beside her step
      const bar = await barOf("en", read);
      assert.equal(bar.together, null, `${id}: her sale's bar draws no payment running beside`);
      ok(bar.label.includes("Buyer paid: to come"), `${id}: the bar's payment is to come`);
      const progress = app.today.progressOf(read as never);
      ok(progress, `${id}: her progress is said`);
      assert.equal(progress.beside ?? null, null, `${id}: no payment beside her step`);
      for (const lang of ["en", "mr", "hi"] as const) {
        const p = await mount(lang, screenOf(one, lang));
        try {
          await ready(p);
          const sale = saleCard(p, id);
          const line = sale.querySelector('[data-testid="today-progress"]');
          ok(line, `${lang} ${id}: her progress line`);
          assert.equal(line.getAttribute("data-beside"), "", `${lang} ${id}: nothing beside`);
          assert.equal(
            line.textContent,
            fill(lang, "aiaic.today.progress.now", {
              n: progress.n,
              total: 5,
              step: words(lang, `aiaic.today.progress.step.${progress.key}`),
            }),
            `${lang} ${id}: her step alone`,
          );
          if (lang === "en") {
            assert.equal(line.textContent, en, `${id}: the English line, pinned`);
            ok(
              !(sale.textContent ?? "").includes("At the same time"),
              `${id}: never 'At the same time' on her card`,
            );
            assert.notEqual(
              statusOf(sale, "today-state-payment").text,
              EN.linkSent,
              `${id}: her payment line names no link`,
            );
          }
        } finally {
          await p.unmount();
        }
      }
    }
  });

  // ================================================================ the night fix of 17 Nov 2026 (AUD-ANN-F3)
  test("TD27 her sale's bar on a payment made outside AIAIC says its two money steps in words on the screen, and never says people's word that it was paid when her last word is that the money has not come (the night audit's AUD-ANN-F3): on AIAIC's recording payout_mine_dlite_direct (its direct sale, her word that she got the money) the buyer's payment and her money are people's word, said under the bar; on its copy DERIVED with her later word that the money has not come (AIAIC keeps the route direct and says the last word: one report not_received after the recorded one, say farmer.money.direct.said_not_yet), both are not seen by AIAIC, never people's word, beside her money card's 'You told us the money has not come'; a payment AIAIC sees adds no such line; in Marathi and Hindi", async () => {
    const directOrder = (DIRECT as Raw).orders.find(
      (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
    ) as Record<string, unknown>;
    ok(directOrder, "AIAIC's recorded sale paid outside it");
    const readOne = (o: Record<string, unknown>) =>
      app.mineForBrowser(copy({ ...copy(DIRECT), orders: [copy(o)] })).orders[0];
    // her word that she got the money (AIAIC's recording): people's word, said on the screen
    const got = await barOf("en", readOne(directOrder));
    assert.deepEqual(
      got.worded,
      [
        "Buyer paid: people's word, not seen by AIAIC",
        "Money to you: people's word, not seen by AIAIC",
      ],
      "people's word of the payment, in words under the bar",
    );
    assert.deepEqual(got.wordedSize, [true, true], "said at her body text's size (16 px and up)");
    // DERIVED: her later word, the money has not come (engine `payout_store.money_for_her`: `say` is the last word; a
    // "not yet" changes no route, `claim_report`)
    const notYet = copy(directOrder);
    const m = notYet["money"] as Record<string, unknown>;
    const reports = (m["reports"] as Record<string, unknown>[]) ?? [];
    const last = reports[reports.length - 1];
    ok(last, "AIAIC's recorded report of her word");
    const at = new Date(Date.parse(String(last["created_at"])) + 60 * 60_000).toISOString();
    m["say"] = {
      key: "farmer.money.direct.said_not_yet",
      values: { amount: null, day: at, ref: null },
    };
    m["reports"] = [
      ...reports,
      {
        report_id: "prp_derived_not_yet",
        said_by: "farmer_in_app",
        what: "not_received",
        amount_inr: null,
        reference: null,
        simulated: true,
        created_at: at,
      },
    ];
    const read = readOne(notYet);
    assert.equal(read?.money?.route, "direct", "AIAIC keeps the route direct after a not-yet word");
    const bar = await barOf("en", read);
    assert.deepEqual(
      bar.worded,
      [
        "Buyer paid: outside AIAIC, not seen by AIAIC",
        "Money to you: outside AIAIC, not seen by AIAIC",
      ],
      "her word that it has not come: not seen by AIAIC, said on the screen",
    );
    ok(
      !bar.label.includes("people's word") && !bar.worded.join(" ").includes("people's word"),
      `never people's word that it was paid (the bar said "${bar.label}")`,
    );
    for (const never of ["Buyer paid: done", "Money to you: done", "Money to you: to come"])
      ok(!bar.label.includes(never), `never "${never}"`);
    assert.equal(
      app.moneyCard(
        (k: string, v?: Record<string, string | number>) => fill("en", k, v ?? {}),
        read as never,
      )?.line,
      EN.saidNotYet,
      "beside her money card's own words",
    );
    // a payment AIAIC sees: no such line (AIAIC's recording)
    const linkOrder = (DIRECT as Raw).orders.find(
      (o) => o["payment_state"] === "link_created",
    ) as Record<string, unknown>;
    assert.deepEqual((await barOf("en", readOne(linkOrder))).worded, [], "a payment AIAIC sees");
    for (const lang of ["mr", "hi"] as const) {
      const said = (state: string) =>
        ["paid", "money"].map(
          (k) => `${words(lang, `aiaic.step.${k}`)}: ${words(lang, `aiaic.step.state.${state}`)}`,
        );
      const lb = await barOf(lang, read);
      assert.deepEqual(lb.worded, said("unseen"), `${lang}: not seen by AIAIC, in her language`);
      const lg = await barOf(lang, readOne(directOrder));
      assert.deepEqual(lg.worded, said("told"), `${lang}: people's word, in her language`);
      for (const w of [...lb.worded, ...lg.worded])
        ok(
          !/[A-Za-z]{2,}/.test(w.replace(/AIAIC/g, "")),
          `${lang}: no English word but AIAIC's name`,
        );
    }
  });

  // ================================================================ the night fix of 17 Nov 2026 (AUD-ANN-F1)
  test("TD28 a sale kept on a shared phone is her account's alone (the night audit's AUD-ANN-F1): kept by one account (A, with her answers), her home signed in as another (B) offers nothing, says none of A's answers and forgets it; A is offered her own; a guest is offered nothing and nothing is kept for one; a sale kept with no account's mark is offered to nobody; her username is never kept on the phone; a sign-in by another account forgets it, hers keeps it; her sign-out and her account's erasure forget it; and (lane PL-ANN's fix round, 9 Dec 2026, its check's PLA-01) the record of a plant photo she shared stays through her sign-out, so that she can still take the photo back, and goes with her account's erasure, never another account's", async () => {
    const T = app.today;
    const now = Date.now();
    const A = "practice-farmer-a";
    const B = "practice-farmer-b";
    const markA = T.accountMark(A) as string;
    const markB = T.accountMark(B) as string;
    ok(markA && markB && markA !== markB, "two accounts, two marks");
    ok(!`${markA}${markB}`.includes("practice"), "a mark is never the username");
    const keepA = () => {
      window.localStorage.clear();
      window.sessionStorage.clear();
      T.keepSellStart(markA, "onion", "Nashik", "", now - 60_000);
      T.keepSellAnswers(markA, KEPT_ANSWERS() as never, "", now - 30_000);
      const raw = window.localStorage.getItem(T.SELL_STARTED_KEY) ?? "";
      ok(raw, "A's sale is kept");
      ok(!raw.includes(A), "her username is never kept on the phone");
    };
    const kept = () => window.localStorage.getItem(T.SELL_STARTED_KEY);
    // B signs in on the same phone: nothing of A's
    keepA();
    const b = await mount("en", screenOf(EMPTY), { keep: true, user: B });
    try {
      await ready(b);
      await settle(200);
      ok(!b.q('[data-testid="today-resume"]'), "B is offered nothing of A's");
      ok(!b.text().includes("You started selling"), "never 'You started selling' to B");
      ok(!b.text().includes("Kept on this phone"), "none of A's answers said to B");
      assert.equal(kept(), null, "and A's kept sale is forgotten");
    } finally {
      await b.unmount();
    }
    // A, signed in: her own
    keepA();
    const a = await mount("en", screenOf(EMPTY), { keep: true, user: A });
    try {
      await ready(a);
      await waitFor(() => a.q('[data-testid="today-resume"]'), "A's own sale offered back to A");
      assert.equal(
        a.q('[data-testid="today-resume-kept"]')?.textContent,
        "Kept on this phone: 10 quintals, ₹1,800 a quintal.",
        "her own answers, to her",
      );
    } finally {
      await a.unmount();
    }
    // a guest on the same phone: nothing offered, and A's stays for A
    const g = await mount("en", screenOf(EMPTY), { keep: true, signedIn: false });
    try {
      await ready(g);
      await settle(100);
      ok(!g.q('[data-testid="today-resume"]'), "a guest is offered nothing");
      ok(kept(), "and A's stays for A");
    } finally {
      await g.unmount();
    }
    assert.equal(T.readSellStart(null, now), null, "nobody signed in: nothing read");
    ok(kept(), "and nothing forgotten");
    // nothing is kept for nobody
    window.localStorage.clear();
    T.keepSellStart(null, "onion", "Nashik", "", now);
    T.keepSellAnswers(null, KEPT_ANSWERS() as never, "", now);
    assert.equal(kept(), null, "nothing kept for a guest");
    // a sale kept with no account's mark (as the app kept it before this fix): nobody's, forgotten
    window.localStorage.setItem(
      T.SELL_STARTED_KEY,
      JSON.stringify({
        crop: "onion",
        district: "Nashik",
        at: new Date(now - 60_000).toISOString(),
        seen: "",
        answers: KEPT_ANSWERS(),
      }),
    );
    assert.equal(T.readSellStart(markA, now), null, "no mark: offered to nobody");
    assert.equal(kept(), null, "and forgotten");
    // a sign-in on the sign-in page: another account's forgets A's kept sale before anything is read for it; A's keeps it,
    // whatever letter case she types her username in (AIAIC matches usernames case-blind and answers its own: lane A3,
    // 3 Dec 2026, the Crowe round's RCN-ANN-1)
    assert.equal(
      T.accountMark("  PRACTICE-FARMER-A "),
      markA,
      "one account, one mark, in any letter case",
    );
    const SIGN_IN_TEST = "Practice-Pass-4417";
    for (const [typed, who, stays] of [
      [B, B, false],
      [A, A, true],
      [A.toUpperCase(), A, true],
      ["Practice-Farmer-A", A, true],
    ] as const) {
      keepA();
      const s = await mount("en", screenOf(EMPTY), { keep: true, signedIn: false, at: "/signin" });
      try {
        await waitFor(() => s.q('[data-testid="signin-username"]'), "the sign-in page");
        world.signIn = () => {
          world.signedIn = true;
          world.username = who;
          return { ok: true };
        };
        await typeInto(s.q('[data-testid="signin-username"]'), typed, "her username");
        await typeInto(s.q('[data-testid="signin-password"]'), SIGN_IN_TEST, "her password");
        await press(s.q('[data-testid="signin-submit"]'), "Sign in");
        await waitFor(() => world.sent.includes("signInFarmer") || null, "her sign-in sent");
        await settle(200);
        // her sign-in opens her guided home, where her work is (lane A3, 3 Dec 2026: the Crowe round's T2-ANN-06)
        await waitFor(
          () => (s.router.state.location.pathname === "/today" ? true : null),
          "her sign-in opens /today",
        );
        if (stays) ok(kept(), `A signing in again (typed "${typed}") keeps her own`);
        else assert.equal(kept(), null, "another account signed in: A's kept sale is forgotten");
      } finally {
        world.signIn = null;
        world.sent.length = 0;
        await s.unmount();
      }
    }
    // her sign-out, and her account's erasure, through her account chip: forgotten
    const shared = await import("../src/lib/farm-storage");
    const [photoA, photoB] = ["a", "b"].map((n) => `00000000-0000-4000-8000-00000000000${n}`);
    for (const how of ["out", "erase"] as const) {
      keepA();
      // the plant photos A and B shared on this phone, as her plant check keeps them (never the photo)
      shared.keepSharedPhoto({ who: markA, checkId: photoA, head: "crop_identification" });
      shared.keepSharedPhoto({ who: markB, checkId: photoB, head: "pest_check" });
      // a place kept on this phone (a guest kept it before A signed in) and the searches A and B made here (push 3,
      // lane LOC-ANN: RC-08, LA-SELL; a guest's search is kept nowhere since push 3's audit, AUD-12)
      ok(
        shared.writePhonePlace({
          lat: 19.997,
          lon: 73.79,
          state: "mh",
          district: "nashik",
          taluka: "Niphad",
          notice_version: "n-995e5b592cfd",
        }),
        "a place kept on this phone",
      );
      shared.keepSearch(markA, { crop: "onion", region: "nashik", state: "mh" });
      // another account's search on this phone (a guest's is kept nowhere: the owner's default, AUD-12)
      shared.keepSearch(markB, { crop: "grape", region: "nashik", state: "mh" });
      shared.keepSearch(null, { crop: "tomato", region: "nashik", state: "mh" });
      const c = await mount("en", screenOf(EMPTY), { keep: true, user: A, chip: true });
      try {
        await ready(c);
        await waitFor(() => c.q('[data-testid="today-resume"]'), "A's own sale offered back");
        await press(c.q('[data-testid="account-chip"]'), "her account");
        if (how === "out") await press(c.q('[data-testid="account-sign-out"]'), "Sign out");
        else {
          await press(c.q('[data-testid="account-erase"]'), "Erase my account");
          await press(c.q('[data-testid="account-erase-yes"]'), "Yes, erase");
        }
        await waitFor(
          () => world.sent.includes(how === "out" ? "signOutFarmer" : "eraseMyAccount") || null,
          `her ${how === "out" ? "sign-out" : "erasure"} sent`,
        );
        await settle(200);
        assert.equal(
          kept(),
          null,
          how === "out" ? "signed out: forgotten" : "her account erased: forgotten",
        );
        assert.equal(
          shared.readPhonePlace().place,
          null,
          `${how}: the place kept on this phone forgotten`,
        );
        ok(world.sent.includes("endPlaceOnPhone"), `${how}: its agreement ended at AIAIC`);
        assert.deepEqual(shared.readSearches(markA), [], `${how}: A's searches forgotten`);
        assert.equal(
          shared.readSearches(markB).length,
          1,
          `${how}: another account's search stays its own`,
        );
        assert.equal(shared.readSearches(null).length, 0, `${how}: none kept for a guest`);
        assert.deepEqual(
          shared.loadSharedPhotos().map((p) => p.checkId),
          how === "out" ? [photoB, photoA] : [photoB],
          how === "out"
            ? "signed out: the photo she shared stays on this phone, to be taken back"
            : "her account erased: the photo she shared is forgotten, never B's",
        );
      } finally {
        world.sent.length = 0;
        await c.unmount();
      }
    }
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  // ============================================================================================ TD29

  test("TD29 a sale waiting on the adhtiya (AIAIC's partner kind of 17 Nov 2026, the commission agent at the mandi: an order assigned to one waits on `partner:adhtiya` until it records its gathering): her server's reading keeps whom the sale waits on, and her Today card says it in English, Marathi and Hindi, never a blank, a raw code or a key, with no English word on her Marathi or Hindi card; her app's list of whom a sale waits on is AIAIC's, and each has its words in all three", async () => {
    // AIAIC's list, as its engine holds it (`trade/store.py` WAITING_ON on the adhtiya's branch at 9b39f3bb)
    assert.deepEqual(
      [...app.WAITING_ON],
      [
        "farmer",
        "buyer",
        "team",
        "partner:aggregator",
        "partner:processor",
        "partner:warehouse",
        "partner:transporter",
        "partner:adhtiya",
      ],
      "her app's list of whom a sale waits on is AIAIC's",
    );
    const key = (code: string) => `aiaic.today.waiting.${code.replace(":", "_")}`;
    for (const lang of ["en", "mr", "hi"] as const) {
      const missing = app.WAITING_ON.filter((code) => !String(DICTS[lang][key(code)] ?? "").trim());
      assert.deepEqual(missing, [], `${lang}: words for whom each sale waits on`);
    }
    // DERIVED, in memory: AIAIC's recorded direct sale of a real account (farmer_app_mine_refund_owed: the sale she
    // delivers, agreed, no step recorded, waiting on her), given an adhtiya as AIAIC's `lane_of` reads it: only its lane's
    // `waiting_on` changes, to `partner:adhtiya` (its code and since stay: no step is recorded)
    const recorded = (REAL_DIRECT as Raw).orders.find(
      (o) => o["her_next_step"] === "farmer_delivers" && !o["pool_id"],
    );
    ok(recorded, "AIAIC's recorded direct sale");
    const id = String(recorded["order_id"]);
    const lane = recorded["lane"] as Record<string, unknown>;
    assert.deepEqual(
      [lane["code"], lane["waiting_on"], recorded["pool_id"], recorded["order_state"]],
      ["agreed", "farmer", null, "accepted"],
      "the recording: agreed, waiting on her, sold alone",
    );
    const order = copy(recorded);
    order["lane"] = { ...lane, waiting_on: "partner:adhtiya" };
    const one = { ...copy(REAL_DIRECT), orders: [order], listings: [] };
    assert.equal(
      app.mineForBrowser(copy(one)).orders[0]?.lane?.waiting_on,
      "partner:adhtiya",
      "her server passes whom the sale waits on",
    );
    // her words, pinned literally (drafts for the native reader; AIAIC's website says the same code in these words)
    const said = { en: "Waits on the adhtiya", mr: "अडत्याची वाट", hi: "आढ़तिया का इंतज़ार" };
    for (const lang of ["en", "mr", "hi"] as const) {
      const p = await mount(lang, screenOf(one, lang));
      try {
        await ready(p);
        const sale = saleCard(p, id);
        const line = sale.querySelector('[data-testid="today-waiting"]');
        ok(line, `${lang}: her card says whom the sale waits on`);
        assert.equal(line.getAttribute("data-waiting"), "partner:adhtiya");
        assert.equal(line.textContent, said[lang], `${lang}: the adhtiya, in her words`);
        const text = sale.textContent ?? "";
        ok(
          !text.includes("partner:") && !text.includes("aiaic.today."),
          `${lang}: never a raw code or key`,
        );
        if (lang !== "en")
          assert.deepEqual(latinIn(sale), [], `${lang}: no English word on her card`);
      } finally {
        await p.unmount();
      }
    }
  });

  // ============================================================================================ TD30 (lane AD)

  test("TD30 her landing and her guided home say less and keep what must stay (lane AD, push 2b, 23 Nov 2026; its fix round's AD-03 and AD-04): the landing has no how-it-works list and keeps its uncalibrated box word for word and a guest's practice line, each on the first view (never behind a closed details or a click); her guided home has no line on how the page works and keeps, for a guest, the practice line, the advice cards' uncalibrated note on both advice cards and a person (AIAIC's team and the Kisan Call Centre), and for a practice account its practice line and the offer's total, each on the first view; in English, Marathi and Hindi (English pinned, Marathi and Hindi her dictionary's words), and on the Marathi and Hindi landing and guided home no English word and none of the words lane AD removed", async () => {
    const PIN = {
      demoTitle: "Please read before you use this",
      demoBody:
        "This is a demonstration. The advice is not yet checked by farm scientists, so it is a suggestion only — not a guaranteed instruction. Always confirm with your Krishi Vigyan Kendra or a trusted agri officer before spending money.",
      guestHome: "For a guest, selling here is practice only.",
    };
    for (const lang of ["en", "mr", "hi"] as const) {
      const say = (key: string, en: string) => (lang === "en" ? en : words(lang, key));
      const home = await mount(lang, screenOf(EMPTY, lang), { at: "/", signedIn: false });
      try {
        await waitFor(() => home.q('[data-testid="home-today-link"]'), "the landing");
        const c = home.container;
        onFirstView(
          c,
          say("home.demo.title", PIN.demoTitle),
          `${lang}: the uncalibrated box's title`,
        );
        onFirstView(c, say("home.demo.body", PIN.demoBody), `${lang}: the uncalibrated box, whole`);
        onFirstView(
          c,
          say("home.what", PIN.guestHome),
          `${lang}: a guest's selling is practice only`,
        );
        ok(!home.q("#how-heading") && home.all("ol").length === 0, `${lang}: no how-it-works list`);
        saysNoEnglishNorGone(c, lang, "landing");
      } finally {
        await home.unmount();
      }
      const guest = await mount(lang, screenOf(JOURNEY, lang), { signedIn: false });
      try {
        await ready(guest);
        assert.equal(
          guest.q('[data-testid="today-guest"] p')?.textContent,
          say("aiaic.today.guest", EN.guest),
          `${lang}: a guest's selling is practice only, word for word`,
        );
        onFirstView(
          guest.container,
          say("aiaic.today.guest", EN.guest),
          `${lang}: a guest's practice line`,
        );
        const noted = guest
          .all('[data-testid^="today-task-"]')
          .filter((e) => e.tagName === "A")
          .filter((e) =>
            (e.textContent ?? "").includes(say("aiaic.today.card.price_note", EN.warning)),
          );
        assert.equal(noted.length, 2, `${lang}: the uncalibrated note on both advice cards`);
        for (const card of noted)
          onFirstView(
            card,
            say("aiaic.today.card.price_note", EN.warning),
            `${lang}: an advice card's uncalibrated note`,
          );
        ok(
          guest.q('[data-testid="today-person-team"]') &&
            guest.q('[data-testid="today-person-kcc"]'),
          `${lang}: a person, always`,
        );
        if (lang === "en")
          assert.equal(
            (guest.q('[data-testid="today-person-kcc"]')?.textContent ?? "").trim(),
            EN.kcc,
          );
        assert.equal(
          guest.q('[data-testid="today"] header p'),
          null,
          `${lang}: no line on how the page works`,
        );
        if (lang !== "en") {
          const text = foldSpace(guest.container.textContent);
          for (const gone of GONE[lang].today ?? [])
            ok(!text.includes(gone), `${lang} today: the removed words "${gone}" are not back`);
        }
      } finally {
        await guest.unmount();
      }
      const practice = await mount(lang, screenOf(OFFER, lang));
      try {
        await ready(practice);
        onFirstView(
          practice.container,
          say("aiaic.practice.tip", EN.practiceTip),
          `${lang}: the practice account's line`,
        );
        onFirstView(practice.container, "₹1,59,200", `${lang}: the offer's total, as recorded`);
      } finally {
        await practice.unmount();
      }
    }
  });

  // ============================================================================================ TD31 (lane AD)

  test("TD31 the ask form, Help, Register and Sign in say less and keep what an action needs and what must stay (lane AD, push 2b, 23 Nov 2026; its fix round's AD-03, AD-04 and AD-06): the ask form keeps each field's label and its one line that a field may be left empty, with no help under a field beyond its label and no water caveat (the water answer says its own source and age); Help keeps its Send, a guest's privacy note whole, and its question box's label with the hint never to write a bank account, Aadhaar or PAN number; Register keeps its notice at the point of consent whole, with its link to the privacy page; Sign in keeps the guest's choice; each on the first view (never behind a closed details or a click); in English, Marathi and Hindi (English safety words pinned), and on each Marathi and Hindi page no English word and none of the words lane AD removed", async () => {
    const PIN = {
      hint: "In your own words (at most 2000 letters). Please do not write a bank account, Aadhaar or PAN number.",
      guestChoice: "You can also go on as a guest: the advice is the same.",
      mayLeaveEmpty: "Fill only what you know. You can leave a field empty.",
      gone: ["Official Water & Soil Data Caveat", "Optional lot record", "How it works"],
    };
    for (const lang of ["en", "mr", "hi"] as const) {
      const say = (key: string, en?: string) => (lang === "en" && en ? en : words(lang, key));
      const ask = await mount(lang, screenOf(EMPTY, lang), { at: "/ask", signedIn: false });
      try {
        await waitFor(() => ask.q('[data-testid="ask-land"]'), "the ask form");
        const c = ask.container;
        for (const key of ["ask.title", "ask.district", "ask.crop", "ask.land", "ask.services"])
          onFirstView(c, say(key), `${lang}: the ask form keeps ${key}`);
        onFirstView(
          c,
          say("ask.subtitle", PIN.mayLeaveEmpty),
          `${lang}: the ask form says a field may be left empty`,
        );
        const text = c.textContent ?? "";
        for (const gone of PIN.gone) ok(!text.includes(gone), `${lang}: no "${gone}"`);
        saysNoEnglishNorGone(c, lang, "ask");
      } finally {
        await ask.unmount();
      }
      const help = await mount(lang, screenOf(EMPTY, lang), { at: "/help", signedIn: false });
      try {
        await waitFor(() => help.q('[data-testid="help-text"]'), "the Help page");
        ok(help.q('[data-testid="help-send"]'), `${lang}: Help keeps its Send`);
        const note = help.q('[data-testid="help-guest-note"]');
        ok(
          (note?.textContent ?? "").includes(say("aiaic.help.guest_note")),
          `${lang}: a guest's privacy note, whole`,
        );
        onFirstView(help.container, say("aiaic.help.guest_note"), `${lang}: the privacy note`);
        const box = help.q('[data-testid="help-text"]')?.closest("label");
        ok(box, `${lang}: the question box's label`);
        onFirstView(box, say("aiaic.help.text"), `${lang}: the question box's label`);
        onFirstView(
          box,
          say("aiaic.help.text_hint", PIN.hint),
          `${lang}: never a bank account, Aadhaar or PAN`,
        );
        saysNoEnglishNorGone(help.container, lang, "help");
      } finally {
        await help.unmount();
      }
      const reg = await mount(lang, screenOf(EMPTY, lang), { at: "/register", signedIn: false });
      try {
        await waitFor(() => reg.q("#register-notice"), "the Register page");
        const section = reg.q("#register-notice")?.closest("section");
        ok(section, `${lang}: the notice's section`);
        onFirstView(section, say("aiaic.account.notice_title"), `${lang}: the notice's title`);
        onFirstView(
          section,
          say("aiaic.account.notice"),
          `${lang}: the notice at the point of consent, whole`,
        );
        const privacy = section.querySelector('a[href="/privacy"]');
        ok(privacy, `${lang}: its link to the privacy page`);
        ok(!privacy.closest("details:not([open])"), `${lang}: the link is not behind a click`);
        saysNoEnglishNorGone(reg.container, lang, "register");
      } finally {
        await reg.unmount();
      }
      const sign = await mount(lang, screenOf(EMPTY, lang), { at: "/signin", signedIn: false });
      try {
        await waitFor(() => sign.q("h1"), "the Sign in page");
        onFirstView(
          sign.container,
          say("aiaic.account.intro_signin", PIN.guestChoice),
          `${lang}: the guest's choice`,
        );
        saysNoEnglishNorGone(sign.container, lang, "signin");
      } finally {
        await sign.unmount();
      }
    }
  });

  // ============================================================================================ TD32 (lane AD)
  /** AIAIC's answer on her advice page (`SimpleAdviceHero`) as /advice/$service draws it, handed the page's one card,
   *  mounted alone in her language, from AIAIC's RECORDED answers (tests/fixtures/aiaic/farmer_advice_*_named.json, never
   *  written by hand) read through her own server's reading (`farmerAdviceOf`). /result hands it every card instead:
   *  TD33 mounts /result itself (the fix round's AD-01: TD32 alone could not see a card /result left out). */
  const adviceOf = (name: string) => {
    const raw = JSON.parse(fs.readFileSync(path.join(FIXTURES, name), "utf8")) as {
      _recorded?: { route?: string };
      answer: Record<string, unknown>;
    };
    assert.equal(raw._recorded?.route, "GET /farmer/advice", `${name} is AIAIC's recorded answer`);
    readFrom[name.replace(/\.json$/, "")] = "her fixtures (AIAIC's recorded GET /farmer/advice)";
    return {
      raw: raw.answer,
      read: app.farmerAdviceOf(raw.answer, "2026-11-23T00:00:00.000Z"),
    };
  };
  /** The day of a source as her pages write it (en "24 Sep 2026"; mr and hi "24/9/2026"), worked out here apart. */
  const dayOf = (iso: string, lang: Lang) => {
    const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
    const MON = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return lang === "en" ? `${d} ${MON[(m ?? 1) - 1]} ${y}` : `${d}/${m}/${y}`;
  };
  /** The face under a verdict (the fix round's AD-02): how sure, in AIAIC's own word for the band its card shows after
   *  its caps; the source cut to its publisher, marked as a name AIAIC sends, with its day; the three cases only where
   *  AIAIC sent all three from data; after the verdict, before More details, never behind a click. */
  const faceHeld = (
    c: Element,
    lang: Lang,
    card: {
      summary?: {
        confidence?: { band: string; text: string | null };
        source?: { text: string | null; observed_on: string | null };
        cases?: { worst: string; average: string; best: string };
      };
    },
    at: string,
  ) => {
    const band = card.summary?.confidence;
    ok(band?.text, `${at}: AIAIC's recorded band and its word`);
    const face = c.querySelector('#simple-advice-hero [data-testid="advice-face"]');
    ok(face, `${at}: the face`);
    assert.equal(
      face.querySelector('[data-testid="advice-face-sure"]')?.textContent,
      lang === "en" ? `How sure: ${band.text}` : fill(lang, "aiaic.face.sure", { band: band.text }),
      `${at}: how sure, AIAIC's own word for its shown band`,
    );
    const source = face.querySelector('[data-testid="advice-face-source"]');
    ok(source, `${at}: the source`);
    const publisher = (card.summary?.source?.text ?? "").split(" — ")[0]?.trim() ?? "";
    ok(publisher.length > 2, `${at}: AIAIC's recorded source names its publisher`);
    assert.equal(
      source.querySelector('span[data-name][lang="en"]')?.textContent,
      publisher,
      `${at}: the source's publisher, marked as a name AIAIC sends`,
    );
    const day = card.summary?.source?.observed_on ?? "";
    ok(day, `${at}: AIAIC's recorded day of the source`);
    assert.equal(
      foldSpace(source.textContent),
      lang === "en"
        ? `Source: ${publisher}, ${dayOf(day, lang)}`
        : `${words(lang, "aiaic.transport.note.source")} ${publisher}, ${dayOf(day, lang)}`,
      `${at}: the source and its day`,
    );
    const cases = face.querySelector('[data-testid="advice-face-cases"]');
    if (card.summary?.cases)
      assert.equal(
        cases?.textContent,
        [card.summary.cases.worst, card.summary.cases.average, card.summary.cases.best].join(" · "),
        `${at}: the worst, typical and best case, in AIAIC's words`,
      );
    else assert.equal(cases, null, `${at}: no cases where AIAIC sent none from data`);
    const verdict = c.querySelector("#simple-advice-heading")?.nextElementSibling;
    const more = c.querySelector("#toggle-advice-details-btn");
    ok(verdict && more, `${at}: the verdict and More details`);
    ok(
      verdict.compareDocumentPosition(face) & Node.DOCUMENT_POSITION_FOLLOWING &&
        face.compareDocumentPosition(more) & Node.DOCUMENT_POSITION_FOLLOWING,
      `${at}: the face is under the verdict, before More details`,
    );
    for (const p of face.querySelectorAll("p"))
      onFirstView(c, p.textContent ?? "", `${at}: the face's line "${p.textContent}"`);
  };
  const heroOf = async (lang: Lang, card: unknown, askAHuman: unknown) => {
    window.localStorage.setItem("aiaic.lang", lang);
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = app.createRoot(container);
    await act(async () => {
      root.render(
        h(app.I18nProvider, {
          initialLang: lang,
          children: h(app.SimpleAdviceHero, {
            card: card as never,
            askAHuman: askAHuman as never,
            children: h("p", { "data-testid": "td32-details" }, "the details"),
          }),
        }),
      );
    });
    await settle(50);
    return {
      container,
      unmount: async () => {
        await act(async () => root.unmount());
        container.remove();
      },
    };
  };

  test("TD32 her advice page (/advice/$service: the hero handed the page's one card) keeps on its first view what must stay (lane AD, push 2b, 23 Nov 2026; the brief's rules 1 to 3; its fix round's AD-02): on AIAIC's recorded answers, read through her own server's reading, each must-read line of a card is drawn whole in its own box, every one before the verdict and none behind a click; the verdict ends with the card's own note that farm scientists have not checked it; under the verdict, outside the fold, how sure AIAIC is in its own word for the band its card shows after its caps, and the source cut to its publisher with its day, and the worst, typical and best case only where AIAIC sends all three from data (on a DERIVED card; AIAIC's recorded cards carry a fixed band, never drawn as a range); the Kisan Call Centre and Tele-MANAS are drawn outside the fold; More details is closed until pressed; in English, Marathi and Hindi", async () => {
    type Human = { kisan_call_centre?: string; tele_manas?: string };
    const answers = [
      adviceOf("farmer_advice_onion_nashik_mr_named.json").read,
      adviceOf("farmer_advice_soybean_indore_hi_named.json").read,
    ];
    const digits = (s: string | undefined, or: string) => (s ?? "").replace(/[^0-9]/g, "") || or;
    let held = 0;
    for (const lang of ["en", "mr", "hi"] as const)
      for (const answer of answers)
        for (const card of (answer.cards ?? []).filter(
          (c) => (c.read_these_first ?? []).length > 0,
        )) {
          const musts = card.read_these_first ?? [];
          const at = `${lang} ${card.service}`;
          const human = answer.ask_a_human as Human | undefined;
          const hero = await heroOf(lang, card, human);
          try {
            const c = hero.container;
            const urgent = c.querySelector("#simple-advice-hero > section[aria-label]");
            ok(urgent, `${at}: the must-read lines' own section`);
            assert.deepEqual(
              [...urgent.querySelectorAll("p")].map((p) => p.textContent),
              musts,
              `${at}: each must-read line whole, in AIAIC's order`,
            );
            assert.equal(
              [...urgent.querySelectorAll("span")].filter(
                (s) => s.textContent === words(lang, "advice.readFirst"),
              ).length,
              musts.length,
              `${at}: each in its own box, under her word for read this first`,
            );
            const verdict = c.querySelector("#simple-advice-heading")?.nextElementSibling;
            ok(verdict, `${at}: the verdict`);
            ok(
              urgent.compareDocumentPosition(verdict) & Node.DOCUMENT_POSITION_FOLLOWING,
              `${at}: the must-read lines come before the verdict`,
            );
            const note = (card.checked_note ?? "").trim();
            ok(
              note.length > 0,
              `${at}: AIAIC's recorded note that farm scientists have not checked it`,
            );
            ok((verdict.textContent ?? "").includes(note), `${at}: the verdict says it`);
            faceHeld(c, lang, card, at);
            const tel = [...c.querySelectorAll('a[href^="tel:"]')].map((a) =>
              a.getAttribute("href"),
            );
            ok(
              tel.includes(`tel:${digits(human?.kisan_call_centre, "18001801551")}`) &&
                tel.includes(`tel:${digits(human?.tele_manas, "14416")}`),
              `${at}: the Kisan Call Centre and Tele-MANAS: ${tel.join(", ")}`,
            );
            const more = c.querySelector("#toggle-advice-details-btn");
            ok(more, `${at}: More details`);
            ok(more.getAttribute("aria-expanded") === "false", `${at}: More details is closed`);
            ok(
              (more.textContent ?? "").includes(words(lang, "advice.details.show")),
              `${at}: in her words`,
            );
            ok(
              c.querySelector('[data-testid="td32-details"]') === null,
              `${at}: the details are not drawn until pressed`,
            );
            await act(async () => (more as HTMLElement).click());
            ok(
              c.querySelector('[data-testid="td32-details"]'),
              `${at}: pressed, the details are drawn`,
            );
            held++;
          } finally {
            await hero.unmount();
          }
        }
    ok(held === 21, `the recorded cards with must-read lines, in three languages: ${held}`);
    // DERIVED (said so): AIAIC's recorded storage card for onion in Nashik with its fixed band replaced by the three cases
    // AIAIC writes when they come from data (`case_band` items with `data.case`, in AIAIC's Marathi words for them)
    const onion = adviceOf("farmer_advice_onion_nashik_mr_named.json").raw as {
      cards: { service: string; summary: { sections: { id: string; items: unknown[] }[] } }[];
    };
    const derived = JSON.parse(JSON.stringify(onion)) as typeof onion;
    const storage = derived.cards.find((x) => x.service === "storage");
    const block = storage?.summary.sections.find((s) => s.id === "summary");
    ok(block, "the recorded storage card's summary section");
    const fixed = block.items.filter((i) => (i as { kind?: string }).kind === "case_band");
    ok(fixed.length === 1, "the recording holds one fixed band");
    const CASES = [
      ["best", "सर्वात चांगली स्थिती: ₹4,084/क्विंटल", 4084],
      ["average", "बहुधा: ₹3,925/क्विंटल", 3925],
      ["worst", "सर्वात वाईट स्थिती: ₹3,610/क्विंटल", 3610],
    ] as const;
    block.items = [
      ...block.items.filter((i) => (i as { kind?: string }).kind !== "case_band"),
      ...CASES.map(([key, text, value]) => ({
        kind: "case_band",
        text,
        lang: "mr",
        data: { case: key, value, unit: "INR_per_quintal", fixed_band: null },
      })),
    ];
    const read = app.farmerAdviceOf(derived, "2026-11-23T00:00:00.000Z");
    const card = read.cards?.find((x) => x.service === "storage");
    assert.deepEqual(
      card?.summary?.cases,
      { worst: CASES[2][1], average: CASES[1][1], best: CASES[0][1] },
      "her reading keeps the three cases from data",
    );
    for (const lang of ["en", "mr", "hi"] as const) {
      const hero = await heroOf(lang, card, read.ask_a_human);
      try {
        faceHeld(hero.container, lang, card!, `${lang} storage (DERIVED cases)`);
      } finally {
        await hero.unmount();
      }
    }
    window.localStorage.clear();
  });

  // ============================================================================================ TD33 (lane AD's fix round)

  test("TD33 /result holds the must-read lines of EVERY card AIAIC sent (lane AD's fix round, 24 Nov 2026: AD-01 and AD-02; before it, only the first card's were drawn there, and the others' nowhere, even opened): /result mounted as she opens it, AIAIC's recorded answers read through her own server's reading, AIAIC's other reads not answering; the first card's must-read lines whole, each in its own box, before the verdict and outside any fold; before the verdict too, ONE amber button that counts every must-read line of the other cards (the owner's D-138), closed until pressed, and pressed, each of those lines whole in its own box under her name for its service, in AIAIC's order, still before the verdict; under the verdict the first card's face (how sure in AIAIC's word, the source with its day); More details closed; in English, Marathi and Hindi", async () => {
    // AIAIC's push 6 (item 5, 25 Dec 2026): the store call is priced at a mandi of her own district, so its line that
    // the price was another district's ("the price is not Nashik's", "... not Indore's") is no longer sent: 9 -> 8, 10 -> 9
    const asked = [
      {
        name: "farmer_advice_onion_nashik_mr_named.json",
        at: "/result?region=Nashik&crop=onion&state=mh",
        lines: 8,
      },
      {
        name: "farmer_advice_soybean_indore_hi_named.json",
        at: "/result?region=Indore&crop=soybean&state=mp",
        lines: 9,
      },
    ];
    const PIN = {
      many: (n: number) => `Read ${n} warnings of the other answers before you act`,
    };
    for (const lang of ["en", "mr", "hi"] as const)
      for (const one of asked) {
        const advice = adviceOf(one.name).read;
        const cards = advice.cards ?? [];
        const first = cards[0];
        const at = `${lang} ${one.name}`;
        ok(first, `${at}: the first card`);
        assert.equal(
          cards.reduce((n, x) => n + (x.read_these_first ?? []).length, 0),
          one.lines,
          `${at}: AIAIC's recorded must-read lines`,
        );
        const own = first.read_these_first ?? [];
        const others = cards.slice(1).filter((x) => (x.read_these_first ?? []).length > 0);
        const count = others.reduce((n, x) => n + (x.read_these_first ?? []).length, 0);
        ok(
          own.length > 0 && others.length > 1 && count > 1,
          `${at}: lines on the first card and on others`,
        );
        const page = await mount(lang, screenOf(EMPTY, lang), {
          at: one.at,
          signedIn: false,
          advice,
        });
        try {
          const c = page.container;
          const verdict = await waitFor(
            () => c.querySelector("#simple-advice-heading")?.nextElementSibling,
            `${at}: /result's verdict`,
          );
          const urgent = c.querySelector("#simple-advice-hero > section[aria-label]");
          ok(urgent, `${at}: the must-read lines' own section`);
          // the first card's lines: drawn, whole, each in its own box, before the verdict, outside any fold
          const visible = [...urgent.children].filter(
            (x) => x.getAttribute("data-testid") !== "advice-other-warnings",
          );
          assert.deepEqual(
            visible.map((x) => x.querySelector("p")?.textContent),
            own,
            `${at}: the first card's must-read lines whole, in AIAIC's order`,
          );
          for (const line of own) onFirstView(c, line, `${at}: a must-read line of the first card`);
          // the others': one counted button, before the verdict, closed
          const box = urgent.querySelector('[data-testid="advice-other-warnings"]');
          ok(box, `${at}: the other cards' warnings`);
          const button = box.querySelector("#toggle-other-warnings-btn");
          ok(button, `${at}: one button`);
          assert.equal(
            foldSpace(button.textContent),
            lang === "en" ? PIN.many(count) : fill(lang, "aiaic.face.other_warnings", { n: count }),
            `${at}: the button counts every must-read line of the other cards (${count})`,
          );
          ok(
            button.compareDocumentPosition(verdict) & Node.DOCUMENT_POSITION_FOLLOWING,
            `${at}: the button is before the verdict`,
          );
          assert.equal(button.getAttribute("aria-expanded"), "false", `${at}: closed`);
          assert.equal(
            box.querySelectorAll("p").length,
            0,
            `${at}: nothing of them drawn unpressed`,
          );
          faceHeld(c, lang, first, `${at} (the first card)`);
          await press(button, `${at}: the counted button`);
          assert.equal(button.getAttribute("aria-expanded"), "true", `${at}: pressed, open`);
          const groups = [...box.querySelectorAll("[data-must-read]")];
          assert.deepEqual(
            groups.map((g) => g.getAttribute("data-must-read")),
            others.map((x) => x.service),
            `${at}: every other card with must-read lines, in AIAIC's order`,
          );
          for (const [i, group] of groups.entries()) {
            const card = others[i]!;
            const musts = card.read_these_first ?? [];
            assert.equal(
              group.querySelector("h2")?.textContent,
              words(lang, `service.${card.service}`),
              `${at} ${card.service}: under her name for the service`,
            );
            assert.deepEqual(
              [...group.querySelectorAll("p")].map((p) => p.textContent),
              musts,
              `${at} ${card.service}: each line whole, in AIAIC's order`,
            );
            assert.equal(
              [...group.querySelectorAll("span")].filter(
                (s) => s.textContent === words(lang, "advice.readFirst"),
              ).length,
              musts.length,
              `${at} ${card.service}: each in its own box`,
            );
            ok(
              group.compareDocumentPosition(verdict) & Node.DOCUMENT_POSITION_FOLLOWING,
              `${at} ${card.service}: before the verdict`,
            );
          }
          const more = c.querySelector("#toggle-advice-details-btn");
          ok(more?.getAttribute("aria-expanded") === "false", `${at}: More details is closed`);
          ok(!c.querySelector("#advice-expanded-details"), `${at}: nothing of the fold is drawn`);
        } finally {
          await page.unmount();
        }
      }
  });

  test("TD38 her money sent by AIAIC's team's record of a smaller send is said on her home with that send's amount and day, never her whole amount; once the team marked the record in error, it is not (lane D1's WI-A11; lane A3, builder 2, 3 Dec 2026): on AIAIC's recordings at 44ca2501 (sale_her_mine_smaller_send, _corrected); in English, Marathi and Hindi", async () => {
    const read = (name: string) => {
      const file = path.join(FIXTURES, `${name}.json`);
      const manifest = JSON.parse(
        fs.readFileSync(path.join(FIXTURES, "sale_recording_manifest.json"), "utf-8"),
      ) as { files: Record<string, { sha256?: string }> };
      assert.equal(
        lfSha(file),
        manifest.files[`${name}.json`]?.sha256,
        `${name}: the file its manifest names`,
      );
      return JSON.parse(fs.readFileSync(file, "utf-8")) as {
        _recorded: { scene: { order_id: string } };
        answer: Record<string, unknown>;
      };
    };
    const sent = read("sale_her_mine_smaller_send");
    const fixed = read("sale_her_mine_smaller_send_corrected");
    const id = sent._recorded.scene.order_id;
    const raw = (sent.answer["orders"] as Record<string, unknown>[]).find(
      (o) => o["order_id"] === id,
    );
    const send = (raw?.["from_aiaic"] as { smaller_send: { amount_inr: number; made_on: string } })
      .smaller_send;
    for (const lang of ["en", "mr", "hi"] as const) {
      const p = await mount(lang, screenOf(sent.answer, lang));
      try {
        await ready(p);
        const money = statusOf(saleCard(p, id), "today-state-money");
        assert.deepEqual(money.codes, ["sent"], `${lang}: sent, as AIAIC says`);
        assert.equal(
          money.text,
          fill(lang, "aiaic.today.money.smaller_send", {
            rs: inr(send.amount_inr),
            day: send.made_on,
          }),
          `${lang}: the team's record, its amount and day`,
        );
        if (lang !== "en")
          ok(
            !/[A-Za-z]{2,}/.test(money.text.replace(/AIAIC/g, "")),
            `${lang}: no English word but AIAIC's name`,
          );
      } finally {
        await p.unmount();
      }
    }
    const q = await mount("en", screenOf(fixed.answer, "en"));
    try {
      await ready(q);
      const money = statusOf(saleCard(q, fixed._recorded.scene.order_id), "today-state-money");
      ok(!money.codes.includes("sent"), `marked in error: not sent (${money.codes.join(",")})`);
      ok(!money.text.includes("team's record"), `marked in error: no record said: ${money.text}`);
    } finally {
      await q.unmount();
    }
  });

  test("TD37 a step of her sale that AIAIC's team marked as recorded in error is said so on her home, with why, never as done (the Crowe round's T2B-09; lane A3, builder 2, 3 Dec 2026): on AIAIC's recording at 44ca2501 (sale_her_mine_step_corrected) her sale's delivery list says the pickup as recorded in error, corrected by AIAIC's team, with its reason; in English, Marathi and Hindi", async () => {
    const file = path.join(FIXTURES, "sale_her_mine_step_corrected.json");
    const manifest = JSON.parse(
      fs.readFileSync(path.join(FIXTURES, "sale_recording_manifest.json"), "utf-8"),
    ) as { files: Record<string, { sha256?: string }> };
    assert.equal(
      lfSha(file),
      manifest.files["sale_her_mine_step_corrected.json"]?.sha256,
      "the file its manifest names",
    );
    const rec = JSON.parse(fs.readFileSync(file, "utf-8")) as {
      _recorded: { scene: { order_id: string; event_id: string } };
      answer: Record<string, unknown>;
    };
    const id = rec._recorded.scene.order_id;
    const raw = (rec.answer["orders"] as Record<string, unknown>[]).find(
      (o) => o["order_id"] === id,
    );
    const step = ((raw?.["fulfilment"] ?? []) as Record<string, unknown>[]).find(
      (s) => s["event_id"] === rec._recorded.scene.event_id,
    );
    ok(step && step["status"] === "corrected", "AIAIC's recorded corrected step");
    const reason = String((step["correction"] as { reason: string }).reason);
    for (const lang of ["en", "mr", "hi"] as const) {
      const p = await mount(lang, screenOf(rec.answer, lang));
      try {
        await ready(p);
        const li = saleCard(p, id).querySelector(
          '[data-testid="today-state-delivery"] li[data-stage="pickup"]',
        );
        ok(li, `${lang}: the pickup on her delivery list`);
        assert.equal(
          li.getAttribute("data-step-status"),
          "corrected",
          `${lang}: never drawn as done`,
        );
        const said = (li.textContent ?? "").replace(/\s+/g, " ");
        const want = `${words(lang, "aiaic.today.stage.pickup")}: ${words(lang, "aiaic.today.step.corrected")} (${words(lang, `aiaic.step.correction.${reason}`)})`;
        ok(said.includes(want), `${lang}: said as recorded in error, with why: "${said}"`);
        if (lang !== "en")
          ok(
            !/[A-Za-z]{2,}/.test(want.replace(/AIAIC/g, "")),
            `${lang}: no English word but AIAIC's name`,
          );
      } finally {
        await p.unmount();
      }
    }
  });

  test("TD36 a group sale with no link made, where AIAIC holds people's word of a payment made outside it, says on her home's payment line what the group sale's own page says at its money step, AIAIC's sentence for her word, never the buyer's terms in its place (the Crowe round's AUD-ANN-F11; lane A3, builder 2, 3 Dec 2026): on AIAIC's recorded group journey (connected_farmer_mine_journey) given, DERIVED in memory and said, the money block AIAIC recorded for her word that she got the money (payout_mine_dlite_direct's direct sale: route direct, said_got); the recording as AIAIC sent it keeps the buyer's terms; in English, Marathi and Hindi", async () => {
    const direct = (DIRECT as Raw).orders.find(
      (o) => (o["money"] as Record<string, unknown> | undefined)?.["route"] === "direct",
    );
    ok(direct, "AIAIC's recorded money block of her word that she got the money");
    const word = copy(JOURNEY) as Raw;
    const order = word.orders[0] as Record<string, unknown>;
    ok(
      order["pool"] && !(order["payment"] as { link_made: boolean }).link_made,
      "the recording: a group sale with no link made",
    );
    order["money"] = copy(direct["money"]);
    const id = String(order["order_id"]);
    for (const lang of ["en", "mr", "hi"] as const) {
      const p = await mount(lang, screenOf(word, lang));
      try {
        await ready(p);
        const pay = statusOf(saleCard(p, id), "today-state-payment");
        const page = groupPage(lang, word).moneyStep;
        assert.equal(
          pay.text,
          page,
          `${lang}: as the group sale's own page says it at its money step`,
        );
        ok(
          pay.text !== fill(lang, "aiaic.group.pay_within", { days: "3" }),
          `${lang}: never the buyer's terms in its place`,
        );
        if (lang === "en")
          ok(
            pay.text.startsWith("You told us you got"),
            `en: her own word, as AIAIC says it: ${pay.text}`,
          );
        else
          ok(
            !/[A-Za-z]{2,}/.test(pay.text.replace(/AIAIC/g, "")),
            `${lang}: no English word but AIAIC's name: ${pay.text}`,
          );
      } finally {
        await p.unmount();
      }
    }
    // the recording as AIAIC sent it: no people's word, the buyer's terms (as TD2 holds)
    const plain = await mount("en", screenOf(JOURNEY));
    try {
      await ready(plain);
      assert.equal(
        statusOf(saleCard(plain, id), "today-state-payment").text,
        EN.groupPays(3),
        "no word held: the buyer's terms, as the group page says them",
      );
    } finally {
      await plain.unmount();
    }
  });

  test("TD35 her sale called off after its buyer paid says on her home what goes back to the buyer, as her sale's page says it, never 'No money moves on this sale' (the Crowe round's AUD-ANN-F10, read again against AIAIC's Cashfree refund line; lane A3, builder 2, 3 Dec 2026): on AIAIC's recordings at 44ca2501 (sale_her_mine_refund_owed, _part, _recorded) her money line says the amount owed back to the buyer from AIAIC's payment account, not from her, and once AIAIC's team recorded all of it, that record and its day; in English, Marathi and Hindi", async () => {
    const saleRecording = (name: string) => {
      const file = path.join(FIXTURES, `${name}.json`);
      const manifest = JSON.parse(
        fs.readFileSync(path.join(FIXTURES, "sale_recording_manifest.json"), "utf-8"),
      ) as { files: Record<string, { sha256?: string }> };
      assert.equal(
        lfSha(file),
        manifest.files[`${name}.json`]?.sha256,
        `${name}: the file its manifest names`,
      );
      return JSON.parse(fs.readFileSync(file, "utf-8")) as {
        _recorded: { route: string; scene: { order_id: string } };
        answer: Record<string, unknown>;
      };
    };
    for (const [name, kind] of [
      ["sale_her_mine_refund_owed", "owed"],
      ["sale_her_mine_refund_part", "owed"],
      ["sale_her_mine_refund_recorded", "recorded"],
    ] as const) {
      const rec = saleRecording(name);
      assert.equal(rec._recorded.route, "GET /farmer/trade", `${name}: AIAIC's recorded records`);
      const id = rec._recorded.scene.order_id;
      const raw = (rec.answer["orders"] as Record<string, unknown>[]).find(
        (o) => o["order_id"] === id,
      );
      ok(raw, `${name}: her sale`);
      const pay = raw["payment"] as {
        refund_owed_inr: number;
        refund_recorded: { made_on: string } | null;
      };
      for (const lang of ["en", "mr", "hi"] as const) {
        const p = await mount(lang, screenOf(rec.answer, lang));
        try {
          await ready(p);
          const money = statusOf(saleCard(p, id), "today-state-money");
          assert.deepEqual(money.codes, ["stopped"], `${lang} ${name}: called off`);
          const want =
            kind === "recorded"
              ? fill(lang, "aiaic.today.money.refund_recorded", {
                  day: pay.refund_recorded?.made_on ?? "?",
                })
              : fill(lang, "aiaic.today.money.refund_owed", { amount: inr(pay.refund_owed_inr) });
          assert.equal(money.text, want, `${lang} ${name}: what goes back to the buyer`);
          ok(
            !money.text.includes(words(lang, "aiaic.today.money.stopped")),
            `${lang} ${name}: never No money moves on this sale`,
          );
          if (lang !== "en")
            ok(
              !/[A-Za-z]{2,}/.test(money.text.replace(/AIAIC/g, "")),
              `${lang} ${name}: no English word but AIAIC's name: ${money.text}`,
            );
        } finally {
          await p.unmount();
        }
      }
    }
  });

  test("TD34 her registration and her sign-in pressed while the phone has no network say so in her words, never as AIAIC not answering and never a wait on Please wait: each is tried at her press, her boxes stay as she typed them, nothing is sent by itself when the network is back, and her next press sends it (lane A3, builder 2, 3 Dec 2026: the Crowe round's T2-ANN-02)", async () => {
    const SECRET = "Practice-Pass-7731";
    const nav = window.navigator;
    // the phone says it has no network, and the page's query library hears it go (its `offline` event)
    const offline = (off: boolean) => {
      if (off) Object.defineProperty(nav, "onLine", { configurable: true, get: () => false });
      else delete (nav as unknown as Record<string, unknown>)["onLine"];
      app.onlineManager.setOnline(!off);
    };
    let tries = 0;
    const lost = () => {
      tries += 1;
      throw new TypeError("Failed to fetch");
    };
    try {
      for (const lang of ["en", "mr"] as const) {
        // her registration
        tries = 0;
        world.register = lost;
        window.localStorage.clear();
        window.sessionStorage.clear();
        window.localStorage.setItem(
          "aiaic.farm",
          JSON.stringify({ region: "nashik", state: "mh" }),
        );
        const reg = await mount(lang, screenOf(EMPTY), {
          at: "/register",
          keep: true,
          signedIn: false,
        });
        try {
          await waitFor(
            () => reg.q('[data-testid="register-username"]'),
            `${lang}: the registration`,
          );
          await typeInto(
            reg.q('[data-testid="register-username"]'),
            "practice-offline-1",
            "her username",
          );
          await typeInto(reg.q('[data-testid="register-password"]'), SECRET, "her password");
          await typeInto(reg.q('[data-testid="register-password-again"]'), SECRET, "its repeat");
          await press(reg.q('[data-testid="register-agree"]'), "her tick");
          offline(true);
          await press(reg.q('[data-testid="register-submit"]'), "Register");
          const said = await waitFor(
            () => reg.q('[data-testid="register-refused"]'),
            `${lang}: her press said`,
          );
          assert.equal(
            said.textContent,
            words(lang, "aiaic.account.code.phone_offline"),
            `${lang}: said as the phone's`,
          );
          assert.equal(tries, 1, `${lang}: tried at her press`);
          const button = reg.q('[data-testid="register-submit"]') as HTMLButtonElement;
          ok(!button.disabled, `${lang}: her button given back`);
          ok(
            (button.textContent ?? "").includes(words(lang, "aiaic.account.submit_register")),
            `${lang}: never Please wait`,
          );
          assert.equal(
            (reg.q('[data-testid="register-username"]') as HTMLInputElement).value,
            "practice-offline-1",
            `${lang}: her username stays`,
          );
          assert.equal(
            (reg.q('[data-testid="register-password"]') as HTMLInputElement).value,
            SECRET,
            `${lang}: her password stays in its box`,
          );
          offline(false);
          await settle(300);
          assert.equal(tries, 1, `${lang}: nothing sent by itself when the network is back`);
          world.register = () => ({ ok: true });
          await press(reg.q('[data-testid="register-submit"]'), "Register again");
          await waitFor(
            () => reg.q('[data-testid="register-done"]'),
            `${lang}: her next press sends it`,
          );
        } finally {
          offline(false);
          world.register = null;
          world.sent.length = 0;
          await reg.unmount();
        }
        // her sign-in
        tries = 0;
        world.signIn = lost;
        const sign = await mount(lang, screenOf(EMPTY), {
          at: "/signin",
          keep: true,
          signedIn: false,
        });
        try {
          await waitFor(() => sign.q('[data-testid="signin-username"]'), `${lang}: sign in`);
          await typeInto(
            sign.q('[data-testid="signin-username"]'),
            "practice-farmer",
            "her username",
          );
          await typeInto(sign.q('[data-testid="signin-password"]'), SECRET, "her password");
          offline(true);
          await press(sign.q('[data-testid="signin-submit"]'), "Sign in");
          const said = await waitFor(
            () => sign.q('[data-testid="signin-refused"]'),
            `${lang}: her press said`,
          );
          assert.equal(
            said.textContent,
            words(lang, "aiaic.account.code.phone_offline"),
            `${lang}: said as the phone's`,
          );
          assert.equal(tries, 1, `${lang}: tried at her press`);
          assert.equal(
            (sign.q('[data-testid="signin-password"]') as HTMLInputElement).value,
            SECRET,
            `${lang}: her password stays in its box`,
          );
          offline(false);
          await settle(300);
          assert.equal(tries, 1, `${lang}: nothing sent by itself when the network is back`);
        } finally {
          offline(false);
          world.signIn = null;
          world.sent.length = 0;
          await sign.unmount();
        }
      }
    } finally {
      offline(false);
      window.localStorage.clear();
      window.sessionStorage.clear();
    }
  });

  // ============================================================================================ TD39
  test("TD40 /result keeps her search for Sell my yield and links her sale (push 3, lane LOC-ANN, LA-SELL): the crop and district the lists hold, as hers (signed in: her account's mark; a guest's: none kept, the owner's default of 14 Dec 2026, push 3's audit AUD-12), with India's day and never her point or a moment; 'Sell this crop' to her sale's page with that crop and district; on a crisis neither", async () => {
    const advice = adviceOf("farmer_advice_onion_nashik_mr_named.json").read as Record<
      string,
      unknown
    >;
    // AIAIC's recorded crops of Nashik (its Marathi list: the crop keys are what /result holds)
    const CROPS_NASHIK = (
      JSON.parse(
        fs.readFileSync(path.join(FIXTURES, "places_crops_nashik_mh_mr.json"), "utf-8"),
      ) as { answer: { crops: unknown[]; first_page: unknown[] } }
    ).answer;
    world.crops = { ok: true, crops: CROPS_NASHIK.crops, firstPage: CROPS_NASHIK.first_page };
    const day = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
    const at = "/result?region=Nashik&crop=onion&state=mh";
    try {
      for (const signedIn of [false, true]) {
        const page = await mount("en", screenOf(EMPTY, "en"), { at, signedIn, advice });
        try {
          const link = await waitFor(
            () => page.container.querySelector('[data-testid="result-sell-this"]'),
            `${signedIn}: Sell this crop`,
          );
          assert.equal(hrefOf(link), "/listing/new?crop=onion&region=Nashik");
          assert.equal(link.textContent, words("en", "aiaic.searches.sell_this"));
          if (!signedIn) {
            // a guest's answer keeps nothing (the owner's default of 14 Dec 2026, data minimisation; AUD-12)
            await settle(200);
            assert.equal(
              window.localStorage.getItem("aiaic.searches"),
              null,
              "a guest: nothing kept",
            );
            continue;
          }
          const kept = await waitFor(
            () => window.localStorage.getItem("aiaic.searches"),
            `${signedIn}: her search kept`,
          );
          assert.deepEqual(
            JSON.parse(kept),
            [
              {
                who: app.today.accountMark(world.username),
                crop: "onion",
                region: "Nashik",
                taluka: null,
                state: "mh",
                day,
              },
            ],
            `${signedIn}: the crop, district, taluka and state the lists hold, as hers, with India's day only`,
          );
        } finally {
          await page.unmount();
        }
      }
      // AIAIC's answer said as a crisis (its `distress` set here, in memory): no link, nothing kept
      const crisis = await mount("en", screenOf(EMPTY, "en"), {
        at,
        signedIn: true,
        advice: { ...advice, distress: { reason: "planted for this case" } },
      });
      try {
        // her advice read and said as a crisis: the crisis card, or the page without its money cards
        await waitFor(
          () =>
            crisis.container.querySelector("[data-crisis]") ??
            crisis.container.querySelector("#simple-advice-heading") ??
            null,
          "the crisis answer drawn",
        );
        await settle();
        assert.equal(
          crisis.container.querySelector('[data-testid="result-sell-this"]'),
          null,
          "no Sell this crop on a crisis",
        );
        assert.equal(
          window.localStorage.getItem("aiaic.searches"),
          null,
          "nothing kept on a crisis",
        );
      } finally {
        await crisis.unmount();
      }
    } finally {
      world.crops = null;
    }
  });

  test("TD39 photo-first stays behind AIAIC's switch on her real landing and ask form (lane PL-ANN, 9 Dec 2026; the plan's E3): off, as AIAIC's switch stands, neither page draws its button or says its words, though each asks the switch on her visit, and no photo is asked; on, her landing's card, after the landing's own actions, opens /ask#photo-first, where it is open just above the crop list with her two photo buttons; an address's crop is kept as today; her photo goes with the crop list's own labels and no crop told, nothing is filled before her press, and Correct fills the crop list through its own setter, the list then naming it and photo-first closed; in English, Marathi and Hindi", async () => {
    // AIAIC's recorded fill answer in her language (live since R), DERIVED in memory: its `fill` and `choices` moved
    // from the label AIAIC was sent ("grape") to her built-in list's label for the same crop ("Grapes"), as AIAIC answers
    // a list that holds it
    const answerFor = (lang: Lang) => {
      const a = plantSample(`plant_one_farmer_photo_first_fill_${lang}`);
      a["photo_first"] = { correct: "fill", fill: "Grapes", choices: ["Grapes"], list_sent: true };
      return app.readPlantAnswer({ status: 200, body: a }, lang, "2026-12-09T00:00:00.000Z", {
        today: false,
        canShare: false,
      });
    };
    const cropList = (p: Page, lang: Lang) => {
      const label = [...p.container.querySelectorAll("p")].find(
        (e) => e.textContent === words(lang, "ask.crop"),
      );
      ok(label, `${lang}: the crop list's label`);
      const button = label.parentElement?.querySelector("button[aria-expanded]");
      ok(button, `${lang}: the crop list's button`);
      return { label, button };
    };
    /** Her finger: a photo chosen from her gallery on photo-first (a made-up one). */
    const choosePhoto = async (p: Page) => {
      const input = p.q('[data-testid="pf-gallery-file"]') as HTMLInputElement | null;
      ok(input, "photo-first's gallery box");
      const bytes = Uint8Array.from([
        0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9,
      ]);
      const file = new window.File([bytes], "my-field-photo.jpg", { type: "image/jpeg" });
      Object.defineProperty(input, "files", { value: [file], configurable: true });
      await app.runWithStartContext(
        { startOptions: { functionMiddleware: [rpc] } } as never,
        async () => {
          await act(async () => {
            input.dispatchEvent(new window.Event("change", { bubbles: true }));
          });
          await settle(300);
        },
      );
    };
    try {
      for (const lang of ["en", "mr", "hi"] as const) {
        // OFF: AIAIC's switch as it stands
        world.photoFirst = false;
        for (const at of ["/", "/ask", "/ask#photo-first"]) {
          world.switchAsked = 0;
          const p = await mount(lang, screenOf(EMPTY, lang), { at, signedIn: false });
          try {
            await waitFor(
              () =>
                p.q(at === "/" ? '[data-testid="home-today-link"]' : '[data-testid="ask-land"]'),
              `${lang} ${at}: the page`,
            );
            await settle(100);
            ok(world.switchAsked > 0, `${lang} ${at}: the switch asked on her visit`);
            ok(
              !p.q('[data-testid="home-photo-first"]') && !p.q('[data-testid="photo-first"]'),
              `${lang} ${at}: the switch off, no photo button`,
            );
            const text = foldSpace(p.container.textContent);
            for (const key of ["plant.pf.open", "plant.pf.lead"])
              ok(!text.includes(words(lang, key)), `${lang} ${at}: no ${key}`);
          } finally {
            await p.unmount();
          }
        }
        assert.equal(world.photoAsked.length, 0, `${lang}: no photo asked while off`);

        // ON: her landing's card
        world.photoFirst = true;
        const home = await mount(lang, screenOf(EMPTY, lang), { at: "/", signedIn: false });
        try {
          const card = await waitFor(
            () => home.q('[data-testid="home-photo-first"]'),
            `${lang}: her landing's photo-first card`,
          );
          assert.equal(
            card.getAttribute("href"),
            "/ask#photo-first",
            `${lang}: it opens her ask form on its button`,
          );
          const today = home.q('[data-testid="home-today-link"]');
          ok(
            today && today.compareDocumentPosition(card) & window.Node.DOCUMENT_POSITION_FOLLOWING,
            `${lang}: after her landing's own actions, so her first screen is unchanged`,
          );
          ok(
            foldSpace(card.textContent).includes(words(lang, "plant.pf.open")),
            `${lang}: its words`,
          );
          saysNoEnglishNorGone(home.container, lang, "landing");
        } finally {
          await home.unmount();
        }

        // an address's crop, kept as today: the crop list says the same with the switch on, photo-first closed
        const said: string[] = [];
        for (const on of [false, true]) {
          world.photoFirst = on;
          const p = await mount(lang, screenOf(EMPTY, lang), {
            at: "/ask?crop=Onion&state=mh",
            signedIn: false,
          });
          try {
            await waitFor(() => p.q('[data-testid="ask-land"]'), `${lang}: the ask form`);
            await settle(100);
            said.push(foldSpace(cropList(p, lang).button.textContent));
            if (on)
              assert.equal(
                p.q('[data-testid="photo-first"]')?.getAttribute("data-step"),
                "closed",
                `${lang}: photo-first closed unless she came by its link`,
              );
          } finally {
            await p.unmount();
          }
        }
        assert.equal(said[0], "Onion", `${lang}: /ask?crop=Onion pre-fills the crop list`);
        assert.equal(said[1], said[0], `${lang}: and still does with photo-first on`);

        // her walk: by its link, a photo, Correct
        world.photoFirst = true;
        world.photoAnswer = answerFor(lang);
        const ask = await mount(lang, screenOf(EMPTY, lang), {
          at: "/ask#photo-first",
          signedIn: false,
        });
        try {
          const section = await waitFor(
            () => ask.q('[data-testid="photo-first"]'),
            `${lang}: photo-first on her ask form`,
          );
          assert.equal(
            section.getAttribute("data-step"),
            "photo",
            `${lang}: open at once by its link`,
          );
          const { label, button } = cropList(ask, lang);
          ok(section.nextElementSibling?.contains(label), `${lang}: just above the crop list`);
          ok(
            section.querySelector('[data-testid="pf-camera"]') &&
              section.querySelector('[data-testid="pf-gallery"]'),
            `${lang}: her two photo buttons`,
          );
          saysNoEnglishNorGone(ask.container, lang, "ask");
          const before = foldSpace(button.textContent);
          assert.equal(before, words(lang, "ask.crop.any"), `${lang}: no crop chosen yet`);
          await choosePhoto(ask);
          await waitFor(() => ask.q('[data-testid="pf-card"]'), `${lang}: AIAIC's answer`);
          assert.equal(world.photoAsked.length, 1, `${lang}: her photo asked once`);
          const data = world.photoAsked[0] ?? {};
          assert.deepEqual(data["listed"], [...app.CROPS], `${lang}: the crop list's own labels`);
          assert.equal(data["state"], "mh", `${lang}: her state`);
          assert.equal(data["lang"], lang, `${lang}: her language`);
          ok(
            String(data["image"]).startsWith("data:image/jpeg;base64,"),
            `${lang}: her photo, made on her phone`,
          );
          ok(!("crop" in data), `${lang}: no crop told`);
          assert.equal(
            foldSpace(cropList(ask, lang).button.textContent),
            before,
            `${lang}: nothing filled before her press`,
          );
          const correct = ask.q('[data-testid="pf-correct"]');
          ok(correct, `${lang}: Correct`);
          assert.equal(
            correct.getAttribute("data-label"),
            "Grapes",
            `${lang}: the list's own label`,
          );
          await press(correct, `${lang}: Correct`);
          assert.equal(
            foldSpace(cropList(ask, lang).button.textContent),
            "Grapes",
            `${lang}: the crop list names it, filled through its own setter`,
          );
          assert.equal(
            ask.q('[data-testid="photo-first"]')?.getAttribute("data-step"),
            "closed",
            `${lang}: photo-first closed`,
          );
        } finally {
          await ask.unmount();
          world.photoAnswer = null;
          world.photoAsked.length = 0;
        }
      }
    } finally {
      world.photoFirst = false;
      world.photoAnswer = null;
      world.photoAsked.length = 0;
    }
  });

  test("TD41 /result asked with no crop, no district or neither (her ask form lets her leave each empty; lane PL-R's walk, A-1, 16 Dec 2026: the page stayed on 'Reading today's data...' for good, as TanStack Query 5 keeps a query never enabled pending): AIAIC's /farmer/advice is never asked, the page is drawn once its own reads end, its paragraph asks her to choose what is missing (never that no advice exists 'for this crop and location'), with a helpline to call and her plant check; in English, Marathi and Hindi", async () => {
    const cases = [
      { at: "/result?region=Nashik&state=mh", part: "crop" },
      { at: "/result?crop=onion&state=mh", part: "place" },
      { at: "/result?state=mh", part: "both" },
    ] as const;
    for (const lang of ["en", "mr", "hi"] as const)
      for (const one of cases) {
        const at = `${lang} ${one.at}`;
        world.adviceAsked = 0;
        const page = await mount(lang, screenOf(EMPTY, lang), { at: one.at, signedIn: false });
        try {
          const c = page.container;
          const verdict = await waitFor(
            () => c.querySelector("#simple-advice-heading")?.nextElementSibling,
            `${at}: /result's paragraph drawn, no longer reading today's data`,
          );
          assert.equal(
            foldSpace(verdict.textContent),
            fill(lang, `advice.choose.${one.part}`),
            `${at}: the paragraph asks her to choose what is missing`,
          );
          const text = foldSpace(c.textContent);
          ok(
            !text.includes(foldSpace(fill(lang, "result.loading"))),
            `${at}: not reading any more`,
          );
          ok(
            !text.includes(foldSpace(fill(lang, "advice.empty.simple"))),
            `${at}: never that no advice exists for this crop and location`,
          );
          assert.equal(world.adviceAsked, 0, `${at}: AIAIC's /farmer/advice never asked`);
          ok(c.querySelector('a[href^="tel:"]'), `${at}: a helpline to call, on the first view`);
          // her plant check, under More details as on every /result
          await press(c.querySelector("#toggle-advice-details-btn"), `${at}: More details`);
          ok(c.querySelector('[data-testid="plant-check"]'), `${at}: her plant check`);
        } finally {
          await page.unmount();
        }
      }
  });

  // ============================================================================================ TD42

  test("TD42 her tasks and a person stay where they were: her day at a glance (push 6, item 9) is drawn after them, the page's last section, signed in with a farm kept and as a guest with none (push 6's check, P6LB-5: drawn between her records and her tasks, its 3,500 px put 'Choose what to do' four phone screens down)", async () => {
    for (const [what, signedIn, trade] of [
      ["signed in, a farm kept", true, JOURNEY],
      ["a guest, no farm kept", false, EMPTY],
    ] as const) {
      window.localStorage.clear();
      if (signedIn)
        window.localStorage.setItem(
          "aiaic.farm",
          JSON.stringify({ region: "Nashik", crop: "onion", state: "mh" }),
        );
      const p = await mount("en", screenOf(trade), { signedIn, keep: true });
      try {
        await ready(p);
        await waitFor(() => p.q('[data-testid="today-brief"]'), `${what}: her day at a glance`);
        const today = p.q('[data-testid="today"]') as Element;
        const order = [
          ...today.querySelectorAll(
            '[data-testid="today-mine"], [data-testid="today-guest"], [data-testid="today-tasks"], [data-testid="today-person"], [data-testid="today-brief"]',
          ),
        ].map((e) => e.getAttribute("data-testid"));
        assert.deepEqual(
          order,
          [signedIn ? "today-mine" : "today-guest", "today-tasks", "today-person", "today-brief"],
          `${what}: her records, her tasks, a person, then her day at a glance`,
        );
        const last = today.lastElementChild;
        assert.equal(
          last?.getAttribute("data-testid"),
          "today-brief",
          `${what}: the page's last section`,
        );
        const choose = today.querySelector("#today-choose-title");
        ok(choose, `${what}: "Choose what to do"`);
        ok(
          (choose!.compareDocumentPosition(last!) & 4) /* DOCUMENT_POSITION_FOLLOWING */ !== 0,
          `${what}: "Choose what to do" comes before her day at a glance`,
        );
      } finally {
        await p.unmount();
      }
    }
  });

  return learn;
}

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
  let ready = false;
  try {
    const { JSDOM } = (await import("jsdom")) as {
      JSDOM: new (html: string, options: Record<string, unknown>) => { window: unknown };
    };
    const dom = new JSDOM("<!doctype html><html><head><title></title></head><body></body></html>", {
      url: "http://localhost/",
      pretendToBeVisual: true,
    });
    const window = dom.window as Window & typeof globalThis;
    domGlobals(window as unknown as Record<string, unknown>);
    const app = await loadApp();
    await suite(app, window)();
    ready = true;
  } catch (e) {
    const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
    results.push({
      name: "the suite starts: jsdom, the app's modules and AIAIC's recordings load",
      ok: false,
      ms: Date.now() - started,
      error,
    });
    console.log(`FAIL the suite could not start\n${error}`);
  }
  if (ready)
    for (const t of tests) {
      const t0 = Date.now();
      outside.length = 0;
      rejections.length = 0;
      try {
        await (around ? around(t.run) : t.run());
        assert.deepEqual(unansweredCalls(), [], "no server function this suite does not answer");
        assert.deepEqual(outside, [], "nothing left this machine");
        assert.deepEqual(rejections, [], "no press ended in an unhandled rejection");
        results.push({ name: t.name, ok: true, ms: Date.now() - t0 });
        console.log(`PASS ${t.name}`);
      } catch (e) {
        const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
        results.push({ name: t.name, ok: false, ms: Date.now() - t0, error });
        console.log(`FAIL ${t.name}\n${error}`);
      }
    }
  for (const [name, from] of Object.entries(readFrom)) console.log(`(${name}: read from ${from})`);
  const failed = results.filter((r) => !r.ok).length;
  const junit = process.env["AIAIC_TEST_JUNIT"];
  if (junit) {
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cases = results
      .map(
        (r) =>
          `  <testcase classname="${SUITE}" name="${esc(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
          (r.ok ? "" : `<failure message="failed">${esc(r.error ?? "")}</failure>`) +
          "</testcase>",
      )
      .join("\n");
    fs.writeFileSync(
      junit,
      `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="${SUITE}" tests="${results.length}" failures="${failed}" errors="0" skipped="0" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
      "utf-8",
    );
  }
  console.log(`\n${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
}

void main();
