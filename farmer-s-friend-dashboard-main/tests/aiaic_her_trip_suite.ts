/**
 * HER TRIP, FROM AIAIC'S ANSWER ONLY, DRIVEN AS SHE DRIVES IT (29 Nov 2026; lane A2b, item 1: her transport steps; AIAIC's
 * DESIGN 2i, 2n.2, 2n.5, 2n.6, 2n.13, its routes 20, 21, 22 and 31, and its `trade_trip` notices).
 *
 * Run:  npx tsx tests/aiaic_her_trip_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=T1,D2 runs only the tests whose names start so)
 *
 * AIAIC'S RECORDINGS (never written by hand): `trip_her_*.json`, recorded by `tests/tools/record_her_trip_answers.py` from a
 * git archive of the AIAIC commit `trip_recording_manifest.json` names (AIAIC's real routes in-process, on a *_test
 * database, practice records only, Cashfree stood in for). Each file is held to the sha256 that manifest names (of its LF
 * bytes); a file missing, or named by no manifest, fails the suite, naming the file. Each answer names the trip and the
 * order it is about (`_recorded.scene`).
 *
 * WHAT ANSWERS, AND NOTHING LEAVES THIS MACHINE: AIAIC is a closed port of this machine (AIAIC_BASE_URL); every connection is
 * refused. HER SERVER'S OWN CALLS (`aiaic-trade.server.ts`) run for real, as her session, and AIAIC's routes they call are
 * answered in this process from the recordings above, each request kept (its route, its key, its body) and checked; a
 * request no test queued an answer for fails the test. HER CARD (`TripSteps.tsx`) is mounted in jsdom under React's `act`,
 * inside a TanStack Router of its own, and driven as she drives it; its server functions are answered in this process,
 * after each one's own validator, by her server's real functions over the same recorded answers.
 *
 * DERIVED, IN MEMORY, AND SAID IN EACH TEST: a REAL trip's view (no recording holds one: real trips stay off) is AIAIC's
 * recorded practice trip after the transporter's yes with `synthetic` false, `phone_needed` true and AIAIC's phone sentence
 * as AIAIC's own refusal of route 21 holds it (`trip_her_pay_notice_unknown`); a stage, a note, a payment state and a reason
 * this app holds no words for (a code AIAIC may add), to show none is said as its code. Since the fix round of 29 Nov 2026
 * (the check's A2b-01 to A2b-08): a trip paid with the day and place agreed, a trip part paid, AIAIC's held money beside
 * a trip, a real trip whose phone sentence did not arrive, and a press refused by a code this app holds no words for.
 *
 * AIAIC'S CRISIS READER (`POST /safety/check`, since the fix round): answered in this process as the kit suites answer it,
 * with AIAIC's recorded crisis answer (`safety_check_crisis.json`, the recording those suites read) when what is read holds
 * one of AIAIC's own crisis phrases (copied, `aiaic_shared_scan.ts`), else a clean read; each text read is kept apart
 * from the trip requests, and the page's crisis gate (`CrisisFirst`) is mounted where a case reads a box.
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
const SUITE = "aiaic_her_trip_suite";
/** The AIAIC commit her trip's recordings come from (AIAIC's push 6, 25 Dec 2026: recorded again because AIAIC's list of
 * WDRA warehouses now says its export does not say dry or cold, item 8; before, push 3 lane LOC-WEB's 38e83920 of
 * 14 Dec 2026, recorded by lane LOC-ANN for lane LOC-DATA's mandi points; before that, push 2b-3 lane D2's 44ca2501 of
 * 3 Dec 2026, recorded there by lane A3 with her lot's trip, and the transport branch's 936b029d of 29 Nov 2026). */
const AIAIC_COMMIT = "ade4ddc4ff431e7d9dd1ff90701fc6d37095457c";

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

/** AIAIC's routes, answered in this process: each answer queued by a test, each request kept. */
type Queued = { method: string; path: string; status: number; body: unknown };
type Sent = { method: string; path: string; key: string | null; body: unknown; raw: string };
const aiaic = { queue: [] as Queued[], sent: [] as Sent[] };
/** AIAIC's crisis reader (the header): its recorded crisis answer, AIAIC's own phrases, and each text read. */
const scan = { crisis: null as unknown, phrases: [] as string[], read: [] as string[] };
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(
    typeof input === "string" ? input : input instanceof URL ? input.href : input.url,
  );
  const method = (init?.method ?? "GET").toUpperCase();
  if (url.host !== "127.0.0.1:9") {
    outside.push(`fetch ${method} ${url.href}`);
    throw new TypeError("refused by the suite's guard");
  }
  const raw = typeof init?.body === "string" ? init.body : "";
  if (method === "POST" && url.pathname === "/safety/check") {
    const text = String(((raw ? JSON.parse(raw) : {}) as { text?: unknown }).text ?? "");
    scan.read.push(text);
    const hit = scan.phrases.some((p) => text.toLowerCase().includes(p.toLowerCase()));
    return new Response(JSON.stringify(hit ? scan.crisis : { distress: false }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  }
  const headers = new Headers(init?.headers ?? {});
  aiaic.sent.push({
    method,
    path: url.pathname,
    key: headers.get("idempotency-key"),
    body: raw ? (JSON.parse(raw) as unknown) : null,
    raw,
  });
  const i = aiaic.queue.findIndex((a) => a.method === method && a.path === url.pathname);
  if (i < 0) {
    outside.push(`no answer queued for ${method} ${url.pathname}`);
    throw new TypeError("no answer queued");
  }
  const [a] = aiaic.queue.splice(i, 1);
  return new Response(JSON.stringify((a as Queued).body), {
    status: (a as Queued).status,
    headers: { "content-type": "application/json" },
  });
}) as typeof fetch;
const rejections: string[] = [];
let unansweredCalls: () => string[] = () => [];
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------- AIAIC's recordings, held to their bytes

type Recording = {
  _recorded: {
    route: string;
    status: number;
    request: {
      body?: Record<string, unknown>;
      params?: Record<string, unknown>;
      phone_sent?: boolean;
    };
    scene: Record<string, string>;
  };
  answer: Record<string, unknown>;
};
const lfBytes = (file: string) =>
  Buffer.from(fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n"), "utf-8");
const MANIFEST = path.join(FIXTURES, "trip_recording_manifest.json");
const readFrom: Record<string, string> = {};
function recording(name: string): Recording {
  const hers = path.join(FIXTURES, `${name}.json`);
  ok(
    fs.existsSync(hers),
    `${name}.json is not in her fixtures: record them again (tests/tools/record_her_trip_answers.py)`,
  );
  ok(fs.existsSync(MANIFEST), "trip_recording_manifest.json is not in her fixtures");
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf-8")) as {
    files: Record<string, { sha256?: string }>;
  };
  const held = manifest.files[`${name}.json`]?.sha256;
  ok(held, `${name}.json is in her fixtures but named by no manifest: record it again`);
  assert.equal(
    createHash("sha256").update(lfBytes(hers)).digest("hex"),
    held,
    `${name}.json is not the file the trip manifest names`,
  );
  readFrom[name] = "her fixtures (the trip manifest's sha256)";
  return JSON.parse(fs.readFileSync(hers, "utf-8")) as Recording;
}
/** AIAIC's commit her sale's newer recordings come from (lane D2's last of push 2b-3, 3 Dec 2026). */
const SALE_COMMIT = "44ca250186e50425e5f8581404f8d407b14bc91b";
const SALE_MANIFEST = path.join(FIXTURES, "sale_recording_manifest.json");
/** A recording of her sale's newer steps (Q37, the versioned sell sentence, her contact notices: lane A3), held to the
 * sha256 `sale_recording_manifest.json` names, made by `tests/tools/record_her_sale_answers.py` from AIAIC's named commit. */
function saleRecording(name: string): Recording {
  const hers = path.join(FIXTURES, `${name}.json`);
  ok(
    fs.existsSync(hers),
    `${name}.json is not in her fixtures: record them again (tests/tools/record_her_sale_answers.py)`,
  );
  const manifest = JSON.parse(fs.readFileSync(SALE_MANIFEST, "utf-8")) as {
    aiaic_commit: string;
    files: Record<string, { sha256?: string }>;
  };
  assert.equal(
    manifest.aiaic_commit,
    SALE_COMMIT,
    "her sale's recordings are of AIAIC's named commit",
  );
  const held = manifest.files[`${name}.json`]?.sha256;
  ok(held, `${name}.json is in her fixtures but named by no manifest: record it again`);
  assert.equal(
    createHash("sha256").update(lfBytes(hers)).digest("hex"),
    held,
    `${name}.json is not the file the sale manifest names`,
  );
  readFrom[name] = "her fixtures (the sale manifest's sha256)";
  return JSON.parse(fs.readFileSync(hers, "utf-8")) as Recording;
}
/** The trip a recording is about (its scene's), from its `GET /farmer/trade` answer. */
function sceneTrip(r: Recording, id = r._recorded.scene["trip_id"]): Record<string, unknown> {
  const trips = (r.answer["trips"] ?? []) as Record<string, unknown>[];
  const t = trips.find((x) => x["trip_id"] === id);
  ok(t, `the recording holds its scene's trip ${id}`);
  return JSON.parse(JSON.stringify(t)) as Record<string, unknown>;
}
const queue = (r: Recording, method = "POST") => {
  const [, p] = r._recorded.route.split(" ");
  aiaic.queue.push({
    method,
    // the route as sent: the scene's own ids in place of the route's names
    path: (p ?? "")
      .replace("{trip_id}", r._recorded.scene["trip_id"] ?? "")
      .replace("{order_id}", r._recorded.scene["order_id"] ?? ""),
    status: r._recorded.status,
    body: r.answer,
  });
};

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
const LANGS: Lang[] = ["en", "mr", "hi"];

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
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const router = await import("@tanstack/react-router");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  const fns = await import("../src/lib/aiaic-trade.functions");
  const server = await import("../src/lib/aiaic-trade.server");
  const trip = await import("../src/lib/aiaic-her-trip");
  const trade = await import("../src/lib/aiaic-trade");
  const account = await import("../src/lib/aiaic-account");
  const accountServer = await import("../src/lib/aiaic-account.server");
  const identity = await import("../src/lib/aiaic-identity.server");
  const { TripCard, SaleTrip, LotTrip } = await import("../src/components/farm/aiaic/TripSteps");
  // her lot on her lots' page, with Stop selling this (lane A3's builder 3; AIAIC's R7C-07)
  const { Lot } = await import("../src/components/farm/aiaic/AiaicListings");
  const { FromAiaicCard } = await import("../src/components/farm/aiaic/FromAiaicCard");
  const { CrisisFirst } = await import("../src/components/farm/aiaic/CrisisFirst");
  const { TripWaysTiles } = await import("../src/components/farm/aiaic/TripWaysTiles");
  const { scanFirst } = await import("../src/lib/aiaic-account.functions");
  const shared = await import("./aiaic_shared_scan");
  return {
    CrisisFirst,
    TripWaysTiles,
    scanFirst,
    React,
    createRoot,
    QueryClient,
    QueryClientProvider,
    router,
    runWithStartContext,
    DICTS,
    I18nProvider,
    fns,
    server,
    trip,
    trade,
    account,
    accountServer,
    identity,
    TripCard,
    SaleTrip,
    LotTrip,
    Lot,
    FromAiaicCard,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, shared, server, trip: T } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  const fill = (lang: Lang, key: string, values: Record<string, string | number> = {}) =>
    Object.entries(values).reduce(
      (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
      words(lang, key),
    );
  const tOf = (lang: Lang) => (key: string, vars?: Record<string, string | number>) =>
    fill(lang, key, vars);

  // ------------------------------------------------------------------------------------------- the recordings
  const MINE = {
    requested: recording("trip_her_mine_requested"),
    confirmed: recording("trip_her_mine_confirmed"),
    asked: recording("trip_her_mine_asked"),
    assigned: recording("trip_her_mine_assigned"),
    link_made: recording("trip_her_mine_link_made"),
    paid: recording("trip_her_mine_paid"),
    picked_up: recording("trip_her_mine_picked_up"),
    last: recording("trip_her_mine_last"),
    called_off: recording("trip_her_mine_called_off"),
    production: recording("trip_her_mine_production"),
  } as const;
  type Stage = keyof typeof MINE;
  const ASK = {
    made: recording("trip_her_ask_answer"),
    already: recording("trip_her_ask_already"),
    day: recording("trip_her_ask_day_refused"),
    buyer: recording("trip_her_ask_buyer_collects"),
    other: recording("trip_her_ask_other_side"),
  };
  const PAY = {
    before: recording("trip_her_pay_before_yes"),
    phone: recording("trip_her_pay_phone_refused"),
    unknown: recording("trip_her_pay_notice_unknown"),
    made: recording("trip_her_pay_answer"),
    again: recording("trip_her_pay_again"),
  };
  const WORD = {
    said: recording("trip_her_handed_over"),
    again: recording("trip_her_handed_over_again"),
  };
  const OFF = {
    picked: recording("trip_her_call_off_picked_up"),
    done: recording("trip_her_call_off_answer"),
    asked: recording("trip_her_call_off_asked"),
  };
  const NOTICES = recording("trip_her_notices");
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf-8")) as {
    aiaic_commit: string;
    phone_notice_version: string;
  };
  const tripOf = (r: Recording) => {
    const x = T.herTripOf(sceneTrip(r));
    ok(x, "her trip read");
    return x;
  };
  /** The do-line, the pay control and the presses each recorded stage must give (AIAIC's stage and payment, read). Since
   *  the fix round of 29 Nov 2026 (the check's A2b-04): "I handed it over" only once the trip is paid (DESIGN: at the
   *  pickup), "Paid" only for the paid state, "the day agreed" only once AIAIC's staff agreed one (no recorded trip has
   *  one: `paid_next`), and a trip AIAIC says cannot be paid after the yes (a practice trip on a production server) is
   *  said to stop there, with no hand-over. */
  const EXPECT: Record<
    Stage,
    {
      line: string;
      pay: "press" | "link" | "none";
      why: string | null;
      handed: boolean;
      off: boolean;
    }
  > = {
    requested: {
      line: "team_price",
      pay: "none",
      why: "price_not_confirmed",
      handed: false,
      off: true,
    },
    confirmed: {
      line: "team_transporter",
      pay: "none",
      why: "trip_not_assigned",
      handed: false,
      off: true,
    },
    asked: {
      line: "transporter_yes",
      pay: "none",
      why: "trip_not_assigned",
      handed: false,
      off: true,
    },
    assigned: { line: "pay", pay: "press", why: null, handed: false, off: true },
    link_made: { line: "pay", pay: "link", why: null, handed: false, off: true },
    paid: { line: "paid_next", pay: "none", why: null, handed: true, off: true },
    picked_up: { line: "on_the_way", pay: "none", why: null, handed: true, off: false },
    last: { line: "on_the_way", pay: "none", why: null, handed: true, off: false },
    called_off: { line: "called_off", pay: "none", why: null, handed: false, off: false },
    production: {
      line: "stopped",
      pay: "none",
      why: "live_keys_no_rehearsal",
      handed: false,
      off: true,
    },
  };
  // AIAIC's crisis answer and its own phrases (the header): read as the kit suites read them
  const crisisFile = path.join(FIXTURES, "safety_check_crisis.json");
  scan.crisis = (JSON.parse(fs.readFileSync(crisisFile, "utf-8")) as { answer: unknown }).answer;
  scan.phrases.push(shared.CRISIS_EN, shared.CRISIS_MR, shared.CRISIS_HI);
  readFrom["safety_check_crisis"] =
    "her fixtures (AIAIC's recorded crisis answer, as the sell kit and step kit suites read it)";
  const HELPLINES = (
    (scan.crisis as { talk_to_someone?: { phone: string }[] }).talk_to_someone ?? []
  ).map((x) => x.phone);
  /** A REAL trip (no recording holds one: real trips stay off): AIAIC's recorded trip after the yes with `synthetic`
   *  false and `phone_needed` true; AIAIC's sentence from its own refusal of route 21, or none (`notice: false`). */
  const realTrip = (notice = true) => {
    const sentence = (PAY.unknown.answer["detail"] as Record<string, unknown>)["notice"];
    const raw = sceneTrip(MINE.assigned);
    const payment = raw["payment"] as Record<string, unknown>;
    Object.assign(raw, { synthetic: false });
    Object.assign(payment, { phone_needed: true });
    if (notice) payment["phone_notice"] = sentence;
    else delete payment["phone_notice"];
    const trip = T.herTripOf(raw);
    ok(trip, "the derived real trip");
    return trip;
  };
  const asHer = () =>
    app.identity.sessionForTests({
      token: "suite-token-0001",
      username: "practice-farmer",
      displayName: null,
      expiresAt: Date.now() + 60 * 60_000,
    } as unknown as Parameters<typeof app.identity.sessionForTests>[0]);
  const fresh = () => {
    aiaic.queue.length = 0;
    aiaic.sent.length = 0;
    asHer();
  };

  // ------------------------------------------------- her page's server functions, answered by her server's own
  const handlers = new Map<unknown, string>();
  const named = {
    askMyTrip: app.fns.askMyTrip,
    payMyTrip: app.fns.payMyTrip,
    sayHandedOver: app.fns.sayHandedOver,
    callOffMyTrip: app.fns.callOffMyTrip,
    // her "It reached me" (Q37, lane A3)
    sayItReachedMe: app.fns.sayItReachedMe,
    // her lot's own trip (lane A3)
    askMyLotTrip: app.fns.askMyLotTrip,
    sayOfMyLotTrip: app.fns.sayOfMyLotTrip,
    getNearbyMandis: app.fns.getNearbyMandis,
    // her lot trip's second list: AIAIC's WDRA-registered warehouses (lane A3's builder 3)
    getLotWarehouses: app.fns.getLotWarehouses,
    // her lot taken off sale (lane A3's builder 3; AIAIC's R7C-07)
    stopSelling: app.fns.stopSelling,
    // AIAIC's crisis reader as every page asks it (the REAL `scanFirst`, its validator and its handler; the header)
    scanFirst: app.scanFirst,
  };
  const presses: { name: string; sent: Record<string, unknown> }[] = [];
  const unanswered: string[] = [];
  unansweredCalls = () => unanswered.splice(0);
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        if (name === "scanFirst")
          return {
            ...ctx,
            result: await shared.askScanFirst({
              data: ctx["data"] as { text: string; lang: Lang },
            }),
          };
        if (name && name in named) {
          const fn = named[name as keyof typeof named];
          const sent = (await shared.inProcess(fn as never, ctx["data"], "validator")) as Record<
            string,
            unknown
          >;
          presses.push({ name, sent });
          const s = sent as Record<string, string>;
          const result =
            name === "askMyTrip"
              ? await server.askForTrip(s["key"] ?? "", s["order_id"] ?? "", s["wanted_on"] ?? "")
              : name === "payMyTrip"
                ? await server.payMyTrip(s["key"] ?? "", s["trip_id"] ?? "", {
                    phone: s["phone"],
                    notice_version: s["notice_version"],
                    practice: sent["practice"] === true ? true : undefined,
                    shown_in: (s["shown_in"] ?? "en") as Lang,
                  })
                : name === "sayHandedOver"
                  ? await server.sayHandedOver(s["key"] ?? "", s["trip_id"] ?? "")
                  : name === "sayItReachedMe"
                    ? await server.sayItReachedMe(s["key"] ?? "", s["order_id"] ?? "")
                    : name === "askMyLotTrip"
                      ? await server.askForLotTrip(
                          s["key"] ?? "",
                          s["listing_id"] ?? "",
                          sent["to"] as {
                            kind: "mandi";
                            name: string;
                            state?: string;
                            district?: string;
                          },
                          s["wanted_on"] ?? "",
                        )
                      : name === "sayOfMyLotTrip"
                        ? await server.sayOfMyLotTrip(
                            s["key"] ?? "",
                            s["trip_id"] ?? "",
                            s["word"] as "arrived" | "problem",
                            s["kind"],
                          )
                        : name === "getNearbyMandis"
                          ? await server.nearbyMandis(sent as never)
                          : name === "getLotWarehouses"
                            ? await server.lotWarehouses(sent as never)
                            : name === "stopSelling"
                              ? await server.stopSelling(s["key"] ?? "", s["listing_id"] ?? "")
                              : await server.callOffMyTrip(
                                  s["key"] ?? "",
                                  s["trip_id"] ?? "",
                                  s["reason_code"] ?? "",
                                );
          return { ...ctx, result };
        }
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
        () => (fn as (opts: { data: unknown }) => Promise<unknown>)({ data: null }),
      );
    }
    assert.equal(
      new Set([...handlers.keys()].filter((x) => typeof x === "function")).size,
      Object.keys(named).length,
      "each server function the card calls is told apart by its own handler",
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
  const settle = async (ms = 120) => {
    const from = Date.now();
    for (let i = 0; i < 30 || Date.now() - from < ms; i++)
      await act(async () => {
        await turn();
      });
  };
  const land = async (el: Element) => {
    if (document.activeElement === el) return;
    await act(async () => {
      (el as HTMLElement).focus();
    });
  };
  const tap = async (el: Element | null | undefined, what: string) => {
    ok(el, `there is ${what} to tap`);
    await land(el);
    await act(async () => {
      (el as HTMLElement).click();
    });
    await settle();
  };
  const valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")
    ?.set as (this: HTMLInputElement, v: string) => void;
  const type = async (box: HTMLInputElement, text: string) => {
    await land(box);
    for (let i = 1; i <= [...text].length; i++)
      await act(async () => {
        valueSetter.call(box, [...text].slice(0, i).join(""));
        box.dispatchEvent(new window.Event("input", { bubbles: true }));
      });
  };
  const waitFor = async <V>(find: () => V, what: string): Promise<NonNullable<V>> => {
    for (let i = 0; i < 60; i++) {
      const v = find();
      if (v) return v as NonNullable<V>;
      await settle(50);
    }
    assert.fail(`${what}: not there after 3 s`);
  };

  // ------------------------------------------------------------------------------------------- her card
  const pageOf: { render: (() => unknown) | null } = { render: null };
  const mount = async (lang: Lang, render: () => unknown) => {
    pageOf.render = render;
    presses.length = 0;
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem("aiaic.lang", lang);
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const R = app.router;
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, { initialLang: lang, children: h(R.Outlet) }),
        }),
    });
    const page = R.createRoute({
      getParentRoute: () => root,
      path: "/",
      component: () => (pageOf.render ? (pageOf.render() as never) : null),
    });
    const history = R.createMemoryHistory({ initialEntries: ["/"] });
    const router = R.createRouter({ routeTree: root.addChildren([page]), history });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await settle(200);
    const q = (sel: string) => container.querySelector(sel);
    return {
      container,
      qc,
      history,
      q,
      text: () => container.textContent ?? "",
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
        qc.clear();
      },
    };
  };
  const card = (lang: Lang, trip: ReturnType<typeof tripOf>) =>
    mount(lang, () => h(app.TripCard, { trip, names: {} }));
  /** Every text of a card, hidden text and the attributes a reader hears included, but a name AIAIC sends as a name
   *  (`data-name`: the transporter's business name and district). */
  const everyText = (root: Element) => {
    const out: string[] = [];
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode())
      if ((n.textContent ?? "").trim() && !n.parentElement?.closest("[data-name]"))
        out.push((n.textContent ?? "").trim());
    for (const el of root.querySelectorAll("[aria-label],[title],[placeholder]"))
      for (const at of ["aria-label", "title", "placeholder"]) {
        const v = el.getAttribute(at);
        if (v) out.push(v);
      }
    return out;
  };
  const LATIN_OK = new Set(["AIAIC", "Cashfree"]);
  const englishIn = (texts: string[]) =>
    texts.flatMap((s) => (s.match(/[A-Za-z]{2,}/g) ?? []).filter((w) => !LATIN_OK.has(w)));

  // ======================================================================================== T: her server

  test("T1 her trips are read from AIAIC's recorded answers field by field: hers by her own view, the buyer's on her order left out, and nothing of AIAIC's answer beyond what her card shows", async () => {
    assert.equal(manifest.aiaic_commit, AIAIC_COMMIT, "the recordings are of AIAIC's named commit");
    const KEYS = [
      "trip_id",
      "for",
      "order_id",
      "listing_id",
      "crop",
      "quantity_q",
      "from",
      "to",
      "wanted_on",
      "stage",
      "estimate",
      "estimate_why_not",
      "price_inr",
      "covers",
      "payment",
      "transporter",
      "arranged",
      "synthetic",
      "notes",
      "her_money",
    ].sort();
    for (const [stage, r] of Object.entries(MINE)) {
      const mine = server.mineForBrowser(r.answer) as { trips?: ReturnType<typeof tripOf>[] };
      const raw = (r.answer["trips"] ?? []) as Record<string, unknown>[];
      const own = raw.filter((x) => typeof x["asked_by"] !== "string");
      assert.equal(mine.trips?.length, own.length, `${stage}: each trip of hers, and no other`);
      for (const t of mine.trips ?? []) {
        assert.deepEqual(Object.keys(t).sort(), KEYS, `${stage}: her trip's closed list of fields`);
        const src = raw.find((x) => x["trip_id"] === t.trip_id) as Record<string, unknown>;
        const st = src["stage"] as Record<string, unknown>;
        const pay = src["payment"] as Record<string, unknown>;
        assert.equal(t.stage.code, st["code"], `${stage}: AIAIC's stage`);
        assert.equal(t.stage.waiting_on, st["waiting_on"], `${stage}: whom it waits on`);
        assert.equal(t.stage.sign, st["sign"], `${stage}: AIAIC's sign`);
        assert.equal(t.price_inr, src["price_inr"], `${stage}: the confirmed price`);
        assert.equal(t.payment.pay_possible, pay["pay_possible"], `${stage}: whether she can pay`);
        assert.equal(
          t.payment.why_not_pay,
          (pay["why_not_pay"] as Record<string, unknown> | null)?.["code"] ?? null,
          `${stage}: AIAIC's reason's code`,
        );
        assert.equal(
          t.payment.phone_needed,
          pay["phone_needed"],
          `${stage}: whether a phone is asked`,
        );
        assert.deepEqual(
          t.notes.map((n) => n.code),
          (src["notes"] as { code: string }[]).map((n) => n.code),
          `${stage}: AIAIC's notes, by code`,
        );
        ok(!("requester" in t), `${stage}: the requester's part stays on the server`);
      }
    }
    const other = (MINE.requested.answer["trips"] as Record<string, unknown>[]).filter(
      (x) => x["asked_by"] === "buyer",
    );
    assert.equal(
      other.length,
      1,
      "the recording: the buyer's trip on her order (the other side's view)",
    );
    for (const name of Object.keys(readFrom)) ok(readFrom[name], `${name}: ${readFrom[name]}`);
  });

  test("T2 her ask sends route 20 exactly the body AIAIC's recording answered, under the press's key, and each answer is read: made, asked already, the buyer's trip", async () => {
    for (const [what, r] of [
      ["made", ASK.made],
      ["already", ASK.already],
      ["other", ASK.other],
    ] as const) {
      fresh();
      queue(r);
      const body = r._recorded.request.body as { order_id: string; wanted_on: string };
      const got = await server.askForTrip("ann-0123456789abcdef", body.order_id, body.wanted_on);
      assert.equal(aiaic.sent.length, 1, `${what}: one request`);
      const s = aiaic.sent[0] as Sent;
      assert.equal(s.path, "/farmer/trade/trips", `${what}: route 20`);
      assert.equal(s.key, "ann-0123456789abcdef", `${what}: the press's key`);
      assert.equal(s.raw, JSON.stringify(body), `${what}: the body byte for byte`);
      ok(got.ok, `${what}: answered`);
      if (!got.ok) continue;
      assert.equal(
        got.data.made,
        what === "made" ? "new" : what === "already" ? "already" : "other_side",
        `${what}: read`,
      );
      assert.equal(
        got.data.trip.trip_id,
        (r.answer["trip"] as Record<string, unknown>)["trip_id"],
        `${what}: its trip`,
      );
      ok(
        !("estimate" in got.data.trip) || what !== "other",
        "the buyer's trip: its stage and day only",
      );
    }
    for (const [what, r, code] of [
      ["the buyer collects", ASK.buyer, "the_buyer_collects"],
      ["a day out of range", ASK.day, "wanted_on_invalid"],
    ] as const) {
      fresh();
      queue(r);
      const body = r._recorded.request.body as { order_id: string; wanted_on: string };
      const got = await server.askForTrip("ann-0123456789abcdef", body.order_id, body.wanted_on);
      ok(!got.ok && got.problem.code === code, `${what}: AIAIC's refusal by its code`);
      if (code === "wanted_on_invalid" && !got.ok)
        assert.deepEqual(
          got.problem.facts?.["range"],
          (r.answer["detail"] as Record<string, unknown>)["range"],
          "the day's range, as AIAIC gave it",
        );
    }
  });

  test("T3 her practice press: no phone and no sentence, so her server sends route 21 ONCE, the press alone (no version, no language: AIAIC's lane D2, ROUTE21; lane A3, 3 Dec 2026), under the press's key, and AIAIC's recording answers it with her link; a press sent again sends the same one", async () => {
    const PRACTICE = recording("trip_her_pay_practice_no_version");
    assert.deepEqual(
      PRACTICE._recorded.request.body,
      {},
      "AIAIC's recording took a practice press with no body",
    );
    for (const round of [1, 2]) {
      fresh();
      queue(PRACTICE);
      const tid = PRACTICE._recorded.scene["trip_id"] ?? "";
      const got = await server.payMyTrip("ann-practice-press-01", tid, {
        shown_in: "en",
        practice: true,
      });
      assert.equal(aiaic.sent.length, 1, `round ${round}: one request`);
      const [a] = aiaic.sent as [Sent];
      assert.equal(a.path, `/farmer/trade/trips/${tid}/pay`, "route 21");
      assert.equal(a.raw, "{}", "the press alone: no version, no language, no phone");
      assert.equal(a.key, "ann-practice-press-01", "under the press's key");
      ok(got.ok, "her link");
      if (got.ok) {
        const link = PRACTICE.answer["link"] as Record<string, unknown>;
        assert.equal(got.data.link?.short_url, link["short_url"], "its page, as AIAIC answered");
        assert.equal(got.data.link?.amount_inr, link["amount_inr"], "its amount");
        assert.equal(got.data.link?.test_mode, true, "a TEST link");
      }
    }
    // another refusal of the first is said as it is, never sent again
    fresh();
    queue(PAY.before);
    const tid = PAY.before._recorded.scene["trip_id"] ?? "";
    const got = await server.payMyTrip("ann-practice-press-02", tid, {
      shown_in: "en",
      practice: true,
    });
    assert.equal(aiaic.sent.length, 1, "a refusal that names no newer sentence: one request");
    ok(!got.ok && got.problem.code === "trip_not_assigned", "said by its code");
  });

  test("T7 the practice path only for a press her page says is practice (the check's A2b-08): a press with no sentence's version that does not say so is refused by her server before AIAIC is asked; her server's door takes a practice press (no phone, no version) or a real one (both), never a press with neither or a practice press with either", async () => {
    fresh();
    const tid = PAY.made._recorded.scene["trip_id"] ?? "";
    const got = await server.payMyTrip("ann-no-sentence-01", tid, { shown_in: "en" });
    ok(
      !got.ok && got.problem.code === "phone_notice_missing",
      "refused by her server, by its code",
    );
    assert.equal(
      aiaic.sent.length,
      0,
      "AIAIC never asked: no version named for a sentence never shown",
    );
    const door = (data: Record<string, unknown>) =>
      shared.inProcess(app.fns.payMyTrip, data, "validator").then(
        () => "taken",
        () => "refused",
      );
    const base = { key: "ann-door-000000001", trip_id: tid, shown_in: "mr" };
    assert.equal(await door({ ...base, practice: true }), "taken", "a practice press");
    assert.equal(
      await door({ ...base, phone: "9812345670", notice_version: "tpn-22236e153094" }),
      "taken",
      "a real press: her phone with the sentence's version",
    );
    assert.equal(await door(base), "refused", "a press with neither");
    assert.equal(
      await door({ ...base, practice: true, notice_version: "tpn-22236e153094" }),
      "refused",
      "a practice press naming a version",
    );
    assert.equal(
      await door({ ...base, practice: true, phone: "9812345670", notice_version: "tpn-x000" }),
      "refused",
      "a practice press with a phone",
    );
    assert.equal(
      await door({ ...base, notice_version: "tpn-22236e153094" }),
      "refused",
      "a version with no phone and no practice",
    );
  });

  test("T4 a real trip's press: ONE request with her phone and the version of the sentence she read; a changed sentence comes back to her and is never sent again by itself; her phone is never logged by her server", async () => {
    fresh();
    queue(PAY.unknown);
    const tid = PAY.unknown._recorded.scene["trip_id"] ?? "";
    const phone = "9812345670";
    const said: string[] = [];
    const keep = { log: console.log, warn: console.warn, error: console.error, info: console.info };
    const grab = (...a: unknown[]) => void said.push(a.map(String).join(" "));
    Object.assign(console, { log: grab, warn: grab, error: grab, info: grab });
    let got: Awaited<ReturnType<typeof server.payMyTrip>>;
    try {
      got = await server.payMyTrip("ann-real-press-0001", tid, {
        phone,
        notice_version: "tpn-000000000000",
        shown_in: "mr",
      });
    } finally {
      Object.assign(console, keep);
    }
    assert.equal(aiaic.sent.length, 1, "one request");
    assert.deepEqual(
      aiaic.sent[0]?.body,
      { notice_version: "tpn-000000000000", shown_in: "mr", phone },
      "her phone, the version she read and its language",
    );
    ok(
      !got.ok && got.problem.code === "unknown_notice_version",
      "AIAIC's refusal of an older sentence",
    );
    ok(!got.ok && got.problem.facts?.["notice"], "with AIAIC's new sentence, for her to read");
    ok(!said.join("\n").includes(phone), "her phone in no line her server logged");
  });

  test("T5 her word and her call-off: each body as AIAIC's recording answered, under the press's key, and each answer read", async () => {
    for (const [what, r, again] of [
      ["her word", WORD.said, false],
      ["her word again", WORD.again, true],
    ] as const) {
      fresh();
      queue(r);
      const got = await server.sayHandedOver(
        "ann-word-0000001",
        r._recorded.scene["trip_id"] ?? "",
      );
      assert.deepEqual(aiaic.sent[0]?.body, r._recorded.request.body, `${what}: the body`);
      assert.equal(aiaic.sent[0]?.key, "ann-word-0000001", `${what}: the key`);
      ok(got.ok, `${what}: answered`);
      if (got.ok) {
        assert.equal(got.data.already, again, `${what}: said before or not`);
        assert.equal(
          got.data.at,
          (r.answer["word"] as Record<string, unknown>)["at"],
          `${what}: when`,
        );
      }
    }
    for (const [what, r, asked] of [
      ["before any yes", OFF.done, false],
      ["after the yes", OFF.asked, true],
    ] as const) {
      fresh();
      queue(r);
      const body = r._recorded.request.body as { reason_code: string };
      const got = await server.callOffMyTrip(
        "ann-off-00000001",
        r._recorded.scene["trip_id"] ?? "",
        body.reason_code,
      );
      assert.equal(aiaic.sent[0]?.raw, JSON.stringify(body), `${what}: the body`);
      ok(
        got.ok && got.data.asked_of_the_team === asked,
        `${what}: ${asked ? "asked of the team" : "called off"}`,
      );
      if (got.ok && !asked)
        assert.equal(got.data.trip?.stage.code, "called_off", "its view comes back");
    }
    fresh();
    queue(OFF.picked);
    const got = await server.callOffMyTrip(
      "ann-off-00000002",
      OFF.picked._recorded.scene["trip_id"] ?? "",
      "not_needed_now",
    );
    ok(!got.ok && got.problem.code === "trip_picked_up", "after the pickup: AIAIC's refusal");
  });

  test("T6 her trip's notices, from AIAIC's recorded notices: its price confirmed, the transporter's yes, paid, called off, each in her words in en, mr and hi; read with her order's newest news; a stage with no words is never said as its code", async () => {
    const rows = (NOTICES.answer["notifications"] as Record<string, unknown>[]).filter(
      (n) => n["kind"] === "trade_trip",
    );
    assert.equal(rows.length, 4, "the recording: four trip notices");
    for (const lang of LANGS) {
      const t = tOf(lang);
      for (const n of rows) {
        const body = n["body"] as Record<string, unknown>;
        const facts = app.account.tradeFactsOf("trade_trip", body);
        ok(facts, "a trip notice's facts");
        const line = app.account.tradeNoticeLine(t, "trade_trip", facts, { onion: "Onion" });
        const key =
          body["payment"] === "paid"
            ? "aiaic.notice.trip.paid"
            : `aiaic.notice.trip.${body["stage"]}`;
        ok(words(lang, key) !== key, `${lang}: ${key} has words`);
        ok(
          line.includes(words(lang, key)),
          `${lang}: ${body["stage"]}${body["payment"] ? " paid" : ""} said: ${line}`,
        );
        ok(line.includes(words(lang, "aiaic.notice.practice")), `${lang}: practice said`);
        // a key, or a code as AIAIC writes it (`called_off`, `trade_trip`): never in her line
        ok(!line.includes("aiaic.") && !line.includes("_"), `${lang}: no key or code: ${line}`);
      }
      const unknown = app.account.tradeFactsOf("trade_trip", {
        ...(rows[0]?.["body"] as Record<string, unknown>),
        stage: "a_stage_this_app_does_not_hold",
      });
      ok(unknown, "a stage this app holds no words for");
      const said = app.account.tradeNoticeLine(t, "trade_trip", unknown, {});
      ok(
        said.includes(words(lang, "aiaic.notice.trip.other")) && !said.includes("a_stage"),
        `${lang}: never its code`,
      );
    }
    assert.equal(
      app.account.tradeFactsOf("trade_trip", { stage: "confirmed" }),
      null,
      "a trip notice names its trip",
    );
    // her server: one notice a sale, the newest; her trip's older news read with it (AIAIC lists the newest first)
    fresh();
    queue(NOTICES, "GET");
    // the crops' names (`everyCropName`, AIAIC's catalogue of each state): answered here as AIAIC not answering, so the
    // notices name no crop (her server's own path for that); the grouping is what this part holds
    for (let i = 0; i < 2; i++)
      aiaic.queue.push({
        method: "GET",
        path: "/catalog",
        status: 503,
        body: { detail: "not answering here" },
      });
    const shown = await app.accountServer.myNotices("en");
    const trips = rows.map((n) => Number(n["notification_id"]));
    const order = String((rows[1]?.["body"] as Record<string, unknown>)["order_id"]);
    const head = shown.find((n) => n.trade?.orderId === order);
    ok(head, "her order's newest news shown");
    for (const id of trips.slice(1))
      ok([head.id, ...(head.alsoIds ?? [])].includes(id), `trip notice ${id} read with it`);
    ok(
      shown.some((n) => n.kind === "trade_trip" && n.trade?.stage === "called_off"),
      "the call-off of another sale: its own",
    );
  });

  // ======================================================================================== D: her card

  test("D1 her card at each recorded stage: AIAIC's sign and stage, then ONE line of what happens now, the price (the confirmed one, else the estimate, never a quote), what she reads before Pay on the card itself (what the price covers, the payment's state: the check's A2b-01), and only explanations behind one closed Why?; in en, mr and hi, no English word on a Marathi or Hindi card (hidden text included)", async () => {
    for (const [stage, r] of Object.entries(MINE) as [Stage, Recording][]) {
      const trip = tripOf(r);
      const want = EXPECT[stage];
      for (const lang of LANGS) {
        const p = await card(lang, trip);
        try {
          const root = p.q('[data-testid="aiaic-trip"]');
          ok(root, `${stage} ${lang}: her card`);
          assert.equal(root.getAttribute("data-stage"), trip.stage.code, `${stage}: AIAIC's stage`);
          assert.equal(
            p.q('[data-testid="aiaic-trip-stage"]')?.getAttribute("data-sign"),
            trip.stage.sign,
            `${stage}: AIAIC's sign`,
          );
          assert.equal(
            (p.q('[data-testid="aiaic-trip-stage"]')?.textContent ?? "").trim(),
            words(lang, `aiaic.trip.stage.${trip.stage.code}`),
            `${stage} ${lang}: the stage in words`,
          );
          assert.equal(
            (p.q('[data-testid="aiaic-trip-do"]')?.textContent ?? "").trim(),
            words(lang, `aiaic.trip.do.${want.line}`),
            `${stage} ${lang}: the one line of what happens now`,
          );
          const price = p.q('[data-testid="aiaic-trip-price"]');
          if (trip.price_inr !== null)
            assert.equal(
              price?.textContent,
              fill(lang, "aiaic.trip.price", { price: app.trade.rupees(trip.price_inr) }),
              `${stage}: the confirmed price`,
            );
          else {
            assert.equal(price, null, `${stage}: no price before AIAIC confirms one`);
            assert.equal(
              p.q('[data-testid="aiaic-trip-estimate"]')?.textContent,
              fill(lang, "aiaic.trip.estimate", {
                low: app.trade.rupees(trip.estimate?.low_rs),
                high: app.trade.rupees(trip.estimate?.high_rs),
              }),
              `${stage}: AIAIC's estimate, not a quote`,
            );
          }
          const why = p.q('[data-testid="aiaic-trip-why"]') as HTMLDetailsElement | null;
          ok(why && !why.open, `${stage} ${lang}: Why? closed`);
          // WHAT SHE READS BEFORE PAY IS ON THE CARD, never behind Why? (the check's A2b-01; DESIGN 2n.4, 2n.13, lane AD's
          // money rule): the payment's state always, what the price covers once AIAIC confirmed it
          const onCard = (id: string) => {
            const el = p.q(`[data-testid="${id}"]`);
            return el && !el.closest('[data-testid="aiaic-trip-why"]') ? el : null;
          };
          assert.equal(
            onCard("aiaic-trip-payment-state")?.textContent,
            words(lang, `aiaic.trip.payment.${trip.payment.state}`),
            `${stage} ${lang}: the payment's state on the card, in her words`,
          );
          if (trip.covers) {
            const covers = onCard("aiaic-trip-covers")?.textContent ?? "";
            for (const key of [
              `aiaic.trip.covers.loading.${trip.covers.loading}`,
              `aiaic.trip.covers.tolls.${trip.covers.tolls}`,
              `aiaic.trip.point.${trip.covers.from_point}`,
            ])
              ok(
                covers.includes(words(lang, key)),
                `${stage} ${lang}: what the price covers: ${key}`,
              );
          } else
            assert.equal(
              p.q('[data-testid="aiaic-trip-covers"]'),
              null,
              `${stage}: no price, no covers`,
            );
          for (const id of [
            "aiaic-trip-payment-state",
            "aiaic-trip-covers",
            "aiaic-trip-money",
            "aiaic-trip-arranged",
          ])
            assert.equal(
              why.querySelector(`[data-testid="${id}"]`),
              null,
              `${stage} ${lang}: ${id} is never behind Why?`,
            );
          if (lang !== "en")
            assert.deepEqual(
              englishIn(everyText(p.container)),
              [],
              `${stage} ${lang}: no English word`,
            );
          ok(!p.text().includes("aiaic."), `${stage} ${lang}: no key`);
        } finally {
          await p.unmount();
        }
      }
    }
  });

  test("D2 Pay only while AIAIC says she can, from its answer alone: her press after the transporter's yes (no phone on a practice trip), her open link with TEST and its last day, nothing once paid but its state, AIAIC's reason in her words otherwise (a practice trip on a production server: no payment there)", async () => {
    for (const [stage, r] of Object.entries(MINE) as [Stage, Recording][]) {
      const trip = tripOf(r);
      const want = EXPECT[stage];
      const p = await card("en", trip);
      try {
        const press = p.q('[data-testid="aiaic-trip-pay-check-press"]');
        const link = p.q('[data-testid="aiaic-trip-pay-link-open"]') as HTMLAnchorElement | null;
        const why = p.q('[data-testid="aiaic-trip-why-not-pay"]');
        assert.equal(Boolean(press), want.pay === "press", `${stage}: her press`);
        assert.equal(Boolean(link), want.pay === "link", `${stage}: her open link`);
        if (want.pay === "press") {
          assert.equal(
            p.q('[data-testid="aiaic-trip-pay"]')?.getAttribute("data-phone"),
            "no",
            `${stage}: no phone box`,
          );
          assert.equal(
            press?.textContent,
            fill("en", "aiaic.trip.pay.press", { amount: app.trade.rupees(trip.price_inr) }),
            `${stage}: the press names the amount`,
          );
        }
        if (want.pay === "link") {
          assert.equal(
            link?.getAttribute("href"),
            trip.payment.link?.short_url,
            `${stage}: its page, as AIAIC sent it`,
          );
          ok(p.q('[data-testid="aiaic-trip-pay-link-test"]'), `${stage}: TEST`);
          ok(p.q('[data-testid="aiaic-trip-pay-link-until"]'), `${stage}: its last day`);
        }
        assert.equal(why?.getAttribute("data-code") ?? null, want.why, `${stage}: AIAIC's reason`);
        if (want.why)
          assert.equal(
            why?.textContent,
            words("en", `aiaic.trip.why_not.${want.why}`),
            `${stage}: in her words`,
          );
      } finally {
        await p.unmount();
      }
    }
  });

  test("D3 her practice press, pressed once: her server's door gets her key and trip and that it is practice (no phone, no version: the check's A2b-08), her server asks AIAIC once (AIAIC's ROUTE21; lane A3), and the link AIAIC made opens from the button that names its amount", async () => {
    fresh();
    queue({ ...PAY.made, answer: recording("trip_her_pay_practice_no_version").answer });
    const trip = tripOf(MINE.assigned);
    const p = await card("en", trip);
    try {
      await tap(p.q('[data-testid="aiaic-trip-pay-check-press"]'), "Pay");
      const made = await waitFor(() => p.q('[data-testid="aiaic-trip-pay-made-open"]'), "her link");
      assert.equal(presses.length, 1, "one press");
      const sent = presses[0]?.sent as Record<string, unknown>;
      assert.deepEqual(
        Object.keys(sent).sort(),
        ["key", "practice", "shown_in", "trip_id"],
        "her key, her trip, her language, and that it is practice",
      );
      assert.equal(sent["practice"], true, "a practice press, said so");
      assert.equal(aiaic.sent.length, 1, "her server: one request (AIAIC's ROUTE21)");
      assert.equal(aiaic.sent[0]?.raw, "{}", "the press alone");
      assert.equal(
        made.getAttribute("href"),
        (recording("trip_her_pay_practice_no_version").answer["link"] as Record<string, unknown>)[
          "short_url"
        ],
        "AIAIC's page",
      );
    } finally {
      await p.unmount();
    }
  });

  test("D4 a REAL trip (derived: AIAIC's recorded trip after the yes, synthetic false, phone_needed true, AIAIC's sentence from its own refusal): her phone after AIAIC's one sentence in her language, sent once with that sentence's version, kept nowhere (address, storage, page cache, title); a changed sentence is said and shown, never sent again by itself", async () => {
    const notice = (PAY.unknown.answer["detail"] as Record<string, unknown>)["notice"] as {
      version: string;
      words: Record<Lang, string>;
    };
    const raw = sceneTrip(MINE.assigned);
    const payment = raw["payment"] as Record<string, unknown>;
    Object.assign(raw, { synthetic: false });
    Object.assign(payment, { phone_needed: true, phone_notice: notice });
    const trip = T.herTripOf(raw);
    ok(
      trip && trip.payment.phone_notice?.version === notice.version,
      "the derived real trip carries AIAIC's sentence",
    );
    for (const lang of ["mr", "en"] as const) {
      fresh();
      queue(PAY.unknown);
      const p = await card(lang, trip);
      try {
        assert.equal(
          p.q('[data-testid="aiaic-trip-pay"]')?.getAttribute("data-phone"),
          "yes",
          "her phone asked",
        );
        assert.equal(
          (p.q('[data-testid="aiaic-trip-pay-phone-sentence"]')?.textContent ?? "").trim(),
          notice.words[lang],
          `${lang}: AIAIC's one sentence, in her language, before her phone`,
        );
        const box = p.container.querySelector(
          '[data-testid="aiaic-trip-pay-phone"] input',
        ) as HTMLInputElement | null;
        ok(box, "her phone's box");
        const phone = "9812345670";
        await type(box, phone);
        await tap(
          p.q('[data-testid="aiaic-trip-pay-phone-continue"]') ??
            p.container.querySelector('[data-testid="aiaic-trip-pay-phone"] button'),
          "Continue",
        );
        const press = await waitFor(
          () => p.q('[data-testid="aiaic-trip-pay-check-press"]'),
          "the check step",
        );
        assert.equal(
          (p.q('[data-testid="aiaic-trip-pay-sentence"]')?.textContent ?? "").trim(),
          notice.words[lang],
          `${lang}: the sentence again where she presses`,
        );
        const kept = () =>
          [
            p.history.location.href,
            ...[window.localStorage, window.sessionStorage].flatMap((s) =>
              Array.from(
                { length: s.length },
                (_, i) => `${s.key(i)}=${s.getItem(s.key(i) ?? "")}`,
              ),
            ),
            ...p.qc
              .getQueryCache()
              .getAll()
              .map((q) => JSON.stringify({ key: q.queryKey, data: q.state.data })),
            document.title,
          ].join("\n");
        ok(!kept().includes(phone), `${lang}: typed, her phone kept nowhere`);
        await tap(press, "Pay");
        await waitFor(() => p.q('[data-testid="aiaic-trip-pay-refused"]'), "AIAIC's answer said");
        assert.equal(presses.length, 1, "one press");
        assert.deepEqual(
          presses[0]?.sent,
          {
            key: presses[0]?.sent["key"],
            trip_id: trip.trip_id,
            shown_in: lang,
            phone,
            notice_version: notice.version,
          },
          `${lang}: her phone with the version of the sentence she read`,
        );
        assert.equal(
          aiaic.sent.length,
          1,
          `${lang}: one request: a changed sentence is never sent again by itself`,
        );
        assert.equal(
          p.q('[data-testid="aiaic-trip-pay-refused"]')?.textContent,
          words(lang, "aiaic.trip.refused.unknown_notice_version"),
          `${lang}: said in her words`,
        );
        ok(!kept().includes(phone), `${lang}: after her press, her phone kept nowhere`);
      } finally {
        await p.unmount();
      }
    }
  });

  test("D5 I handed it over: offered at the pickup, once the trip is paid, and before the produce reaches the buyer (never from the yes before payment, nor on a trip AIAIC says cannot be paid: the check's A2b-04); her press sends her key and trip once; AIAIC's answer is said, and said again as her first word", async () => {
    for (const [stage, r] of Object.entries(MINE) as [Stage, Recording][]) {
      const p = await card("en", tripOf(r));
      try {
        assert.equal(
          Boolean(p.q('[data-testid="aiaic-trip-handed-open"]')),
          EXPECT[stage].handed,
          `${stage}: offered or not`,
        );
      } finally {
        await p.unmount();
      }
    }
    for (const [what, r] of [
      ["first", WORD.said],
      ["again", WORD.again],
    ] as const) {
      fresh();
      queue(r);
      const trip = tripOf(MINE.picked_up);
      const p = await card("hi", trip);
      try {
        await tap(p.q('[data-testid="aiaic-trip-handed-open"]'), "I handed it over");
        await tap(p.q('[data-testid="aiaic-trip-handed-check-press"]'), "Yes, I handed it over");
        const done = await waitFor(
          () => p.q('[data-testid="aiaic-trip-handed-said"]'),
          "her word said",
        );
        assert.deepEqual(
          Object.keys(presses[0]?.sent ?? {}).sort(),
          ["key", "trip_id"],
          `${what}: her key and trip`,
        );
        assert.equal(aiaic.sent.length, 1, `${what}: one request`);
        assert.equal(
          done.getAttribute("data-already"),
          what === "again" ? "yes" : "no",
          `${what}: as AIAIC said`,
        );
        ok(
          (done.textContent ?? "").includes(
            words("hi", what === "again" ? "aiaic.trip.handed.again" : "aiaic.trip.handed.next"),
          ),
          `${what}: in her words`,
        );
      } finally {
        await p.unmount();
      }
    }
  });

  test("D6 Call it off: offered by the stage alone, before the pickup (never by its payment); her reason, a check, one press; AIAIC's answer said: called off, or asked of AIAIC's team after the transporter's yes", async () => {
    for (const [stage, r] of Object.entries(MINE) as [Stage, Recording][]) {
      const p = await card("en", tripOf(r));
      try {
        assert.equal(
          Boolean(p.q('[data-testid="aiaic-trip-off-open"]')),
          EXPECT[stage].off,
          `${stage}: offered or not`,
        );
      } finally {
        await p.unmount();
      }
    }
    for (const [what, r, base, said] of [
      ["after the yes", OFF.asked, MINE.assigned, "aiaic-trip-off-asked"],
      ["before any yes", OFF.done, MINE.requested, "aiaic-trip-off-done"],
    ] as const) {
      fresh();
      queue(r);
      const raw = sceneTrip(base);
      // the trip the recording's call-off was pressed on: its own id, its stage as the base recording's
      raw["trip_id"] = r._recorded.scene["trip_id"];
      const trip = T.herTripOf(raw);
      ok(trip, "her trip");
      const p = await card("mr", trip);
      try {
        await tap(p.q('[data-testid="aiaic-trip-off-open"]'), "Call it off");
        const reason = (r._recorded.request.body as { reason_code: string }).reason_code;
        await tap(p.q(`[data-testid="aiaic-trip-off-r-${reason}"]`), reason);
        await tap(
          await waitFor(() => p.q('[data-testid="aiaic-trip-off-check-press"]'), "the check"),
          "press",
        );
        await waitFor(() => p.q(`[data-testid="${said}"]`), `${what}: said`);
        assert.equal(presses.length, 1, `${what}: one press`);
        assert.equal(presses[0]?.sent["reason_code"], reason, `${what}: her reason`);
        assert.equal(
          aiaic.sent[0]?.raw,
          JSON.stringify(r._recorded.request.body),
          `${what}: the body AIAIC answered`,
        );
        if (what === "after the yes")
          ok(
            p.text().includes(words("mr", "aiaic.trip.off.asked")),
            "AIAIC's team decides, in her words",
          );
      } finally {
        await p.unmount();
      }
    }
  });

  test("D7 her ask on her sale's page: offered on an open order she delivers with no live trip, never on one the buyer collects nor beside her live trip; the day, a check, one press; AIAIC's answers said (made; a day out of its range with its range)", async () => {
    const answer = MINE.requested.answer;
    const mine = server.mineForBrowser(answer);
    const data = { mine, cropNames: { onion: "Onion" }, districtNames: {} };
    const sc = MINE.requested._recorded.scene;
    const orderOf = (id: string) => mine.orders.find((o) => o.order_id === id);
    for (const [what, id, ask, cardShown] of [
      ["her order with no trip", sc["lone_order_id"], true, false],
      ["an order the buyer collects", sc["buyer_collects_order_id"], false, false],
      ["her order with her live trip", sc["order_id"], false, true],
    ] as const) {
      const order = orderOf(id ?? "");
      ok(order, `${what}: in her records`);
      const p = await mount("en", () => h(app.SaleTrip, { order, data }));
      try {
        assert.equal(
          Boolean(p.q('[data-testid="aiaic-trip-ask-open"]')),
          ask,
          `${what}: the ask offered or not`,
        );
        assert.equal(
          Boolean(p.q('[data-testid="aiaic-trip"]')),
          cardShown,
          `${what}: her trip's card or not`,
        );
      } finally {
        await p.unmount();
      }
    }
    const order = orderOf(sc["lone_order_id"] ?? "");
    ok(order, "her order with no trip");
    for (const [what, r] of [
      ["made", ASK.made],
      ["a day out of range", ASK.day],
    ] as const) {
      fresh();
      queue({ ...r, _recorded: { ...r._recorded, scene: { ...r._recorded.scene } } });
      const p = await mount("en", () => h(app.SaleTrip, { order, data }));
      try {
        await tap(p.q('[data-testid="aiaic-trip-ask-open"]'), "Ask AIAIC for transport");
        await tap(p.q('[data-testid="aiaic-trip-ask-day-tomorrow"]'), "Tomorrow");
        await tap(
          await waitFor(() => p.q('[data-testid="aiaic-trip-ask-check-press"]'), "the check"),
          "press",
        );
        assert.equal(presses.length, 1, `${what}: one press`);
        assert.deepEqual(
          presses[0]?.sent,
          { key: presses[0]?.sent["key"], order_id: order.order_id, wanted_on: T.indiaDay(1) },
          `${what}: her order and the day she chose`,
        );
        if (what === "made") {
          const done = await waitFor(
            () => p.q('[data-testid="aiaic-trip-ask-done"]'),
            "AIAIC's answer said",
          );
          ok(
            (done.textContent ?? "").includes(words("en", "aiaic.trip.ask.next")),
            "what happens next",
          );
        } else {
          const range = (r.answer["detail"] as Record<string, unknown>)["range"] as {
            from: string;
            to: string;
          };
          const line = await waitFor(
            () => p.q('[data-testid="aiaic-trip-ask-range"]'),
            "the range said",
          );
          assert.equal(
            line.textContent,
            fill("en", "aiaic.trip.ask.day_range", range),
            "AIAIC's range, in her words",
          );
        }
      } finally {
        await p.unmount();
      }
    }
  });

  test("D9 the transporter's district is said in her language, as the page names districts (AIAIC's own list in her language), never as AIAIC's value", async () => {
    const trip = tripOf(MINE.assigned);
    ok(trip.transporter?.district, "the recording names the transporter's district");
    const names: Record<Lang, Record<string, string>> = {
      en: { nashik: "Nashik" },
      mr: { nashik: "नाशिक" },
      hi: { nashik: "नासिक" },
    };
    for (const lang of LANGS) {
      const p = await mount(lang, () => h(app.TripCard, { trip, names: names[lang] }));
      try {
        const line = p.q('[data-testid="aiaic-trip-transporter"]')?.textContent ?? "";
        ok(
          line.includes(names[lang]["nashik"] ?? "?"),
          `${lang}: the district in her language ("${line}")`,
        );
        if (lang !== "en") ok(!/Nashik/i.test(line), `${lang}: never AIAIC's value as it is`);
      } finally {
        await p.unmount();
      }
    }
  });

  test("D8 no raw key and no code on her card: a stage, a note, a payment state and a reason this app holds no words for (derived from AIAIC's recorded trip) are each said by their plain line, never as the code", async () => {
    const raw = sceneTrip(MINE.requested);
    raw["stage"] = { ...(raw["stage"] as object), code: "a_new_stage", sign: "clipboard" };
    raw["notes"] = [...(raw["notes"] as object[]), { code: "a_new_note", values: {} }];
    raw["payment"] = {
      ...(raw["payment"] as object),
      state: "a_new_state",
      why_not_pay: { code: "a_new_reason", why: "x" },
    };
    const trip = T.herTripOf(raw);
    ok(trip, "the derived trip");
    for (const lang of LANGS) {
      const p = await card(lang, trip);
      try {
        const text = everyText(p.container).join("\n");
        for (const code of ["a_new_stage", "a_new_note", "a_new_state", "a_new_reason", "aiaic."])
          ok(!text.includes(code), `${lang}: ${code} never shown`);
        ok(text.includes(words(lang, "aiaic.trip.stage.other")), `${lang}: the stage's plain line`);
        ok(text.includes(words(lang, "aiaic.trip.note.other")), `${lang}: the note's plain line`);
        ok(
          text.includes(words(lang, "aiaic.trip.payment.other")),
          `${lang}: the payment's plain line`,
        );
        ok(
          text.includes(words(lang, "aiaic.trip.why_not.other")),
          `${lang}: the reason's plain line`,
        );
      } finally {
        await p.unmount();
      }
    }
  });

  // ================================================= the fix round of 29 Nov 2026 (the one check's findings A2b-01 to -08)
  const onTheCard = (p: { q: (s: string) => Element | null }, id: string) => {
    const el = p.q(`[data-testid="${id}"]`);
    return el && !el.closest('[data-testid="aiaic-trip-why"]') ? el : null;
  };
  /** Node's DOCUMENT_POSITION_FOLLOWING: `b` comes after `a` on the page. */
  const before = (a: Element | null | undefined, b: Element | null | undefined) =>
    Boolean(a && b && a.compareDocumentPosition(b) & 4);

  test("D10 before Pay her card says as facts what AIAIC holds for her on that sale and what would be left after the trip, and the day and place AIAIC's staff agreed, on the card and never behind Why? (derived, in memory: AIAIC's recorded trip after the yes with `her_money` holding an amount, as AIAIC sends it once it holds one; a paid trip with `arranged` set, as AIAIC's staff record it); in en, mr and hi (the check's A2b-01)", async () => {
    const raw = sceneTrip(MINE.assigned);
    raw["her_money"] = { ...(raw["her_money"] as object), holds_inr: 20000, left_inr: 10348 };
    const trip = T.herTripOf(raw);
    ok(trip && trip.her_money?.holds_inr === 20000, "the derived trip holds her money");
    const paidRaw = sceneTrip(MINE.paid);
    paidRaw["arranged"] = { day: "2026-10-02", point: "her_farm", practice: true };
    const paid = T.herTripOf(paidRaw);
    ok(paid && paid.arranged?.day === "2026-10-02", "the derived paid trip: its day agreed");
    for (const lang of LANGS) {
      const p = await card(lang, trip);
      try {
        for (const [id, key, rs] of [
          ["aiaic-trip-money-holds", "aiaic.trip.money.holds", 20000],
          ["aiaic-trip-money-left", "aiaic.trip.money.left", 10348],
        ] as const) {
          assert.equal(
            onTheCard(p, id)?.textContent,
            fill(lang, key, { rs: app.trade.rupees(rs) }),
            `${lang}: ${id} on the card, in her words`,
          );
          ok(DICTS[lang][key], `${lang}: ${key} has its own words`);
        }
        ok(
          before(
            p.q('[data-testid="aiaic-trip-money"]'),
            p.q('[data-testid="aiaic-trip-pay-check-press"]'),
          ),
          `${lang}: her money is said before her press`,
        );
        ok(
          before(
            p.q('[data-testid="aiaic-trip-covers"]'),
            p.q('[data-testid="aiaic-trip-pay-check-press"]'),
          ),
          `${lang}: what the price covers is said before her press`,
        );
      } finally {
        await p.unmount();
      }
      const q = await card(lang, paid);
      try {
        assert.equal(
          onTheCard(q, "aiaic-trip-arranged")?.textContent,
          fill(lang, "aiaic.trip.arranged_practice", {
            day: app.trade.dayOf("2026-10-02"),
            point: words(lang, "aiaic.trip.point.her_farm"),
          }),
          `${lang}: the day and place agreed, on the card`,
        );
      } finally {
        await q.unmount();
      }
    }
  });

  test("D11 her ask says, before her press, what DESIGN has her read before she asks: AIAIC's estimate is not a quote, the price is for a vehicle of her own (2n.4, G-11) and AIAIC does not insure produce (2n.12, the owner's Q33 default), each in her own words, in en, mr and hi (the check's A2b-01)", async () => {
    const mine = server.mineForBrowser(MINE.requested.answer);
    const data = { mine, cropNames: { onion: "Onion" }, districtNames: {} };
    const order = mine.orders.find(
      (o) => o.order_id === MINE.requested._recorded.scene["lone_order_id"],
    );
    ok(order, "her order with no trip");
    for (const lang of LANGS) {
      const p = await mount(lang, () => h(app.SaleTrip, { order, data }));
      try {
        await tap(p.q('[data-testid="aiaic-trip-ask-open"]'), "Ask AIAIC for transport");
        await tap(p.q('[data-testid="aiaic-trip-ask-day-tomorrow"]'), "Tomorrow");
        const press = await waitFor(
          () => p.q('[data-testid="aiaic-trip-ask-check-press"]'),
          "the check",
        );
        for (const [id, key] of [
          ["aiaic-trip-ask-said", "aiaic.trip.ask.said"],
          ["aiaic-trip-ask-own-vehicle", "aiaic.trip.ask.own_vehicle"],
          ["aiaic-trip-ask-not-insured", "aiaic.trip.note.aiaic_does_not_insure_produce"],
        ] as const) {
          const el = p.q(`[data-testid="${id}"]`);
          assert.equal(el?.textContent, words(lang, key), `${lang}: ${key}`);
          ok(DICTS[lang][key], `${lang}: ${key} has its own words`);
          ok(before(el, press), `${lang}: ${key} is said before her press`);
        }
        assert.equal(presses.length, 0, `${lang}: nothing sent before her press`);
      } finally {
        await p.unmount();
      }
    }
  });

  test("D12 her card's one line and I handed it over say only what AIAIC's answer holds (derived, in memory, from AIAIC's recorded paid trip): paid with a day agreed, hand it over on the day agreed; paid with none (or a place and no day), AIAIC's team agrees it next; part paid, never 'Paid' and no hand-over; in en, mr and hi (the check's A2b-04)", async () => {
    const paidRaw = sceneTrip(MINE.paid);
    const cases: [string, Record<string, unknown>, string, boolean][] = [
      [
        "paid, a day agreed",
        { ...paidRaw, arranged: { day: "2026-10-02", point: "her_farm", practice: true } },
        "hand_over",
        true,
      ],
      ["paid, no day agreed", paidRaw, "paid_next", true],
      [
        "paid, a place and no day",
        { ...paidRaw, arranged: { day: null, point: "her_farm", practice: true } },
        "paid_next",
        true,
      ],
      [
        "part paid (AIAIC: `already_paid`, waiting on the team)",
        {
          ...paidRaw,
          payment: { ...(paidRaw["payment"] as object), state: "partially_paid" },
          stage: { ...(paidRaw["stage"] as object), waiting_on: "team" },
        },
        "part_paid",
        false,
      ],
    ];
    for (const [what, raw, line, handed] of cases) {
      const trip = T.herTripOf(JSON.parse(JSON.stringify(raw)));
      ok(trip, `${what}: the derived trip`);
      assert.equal(T.doLine(trip).key, `aiaic.trip.do.${line}`, `${what}: the one line's rule`);
      assert.equal(T.handOverOffered(trip), handed, `${what}: the hand-over's rule`);
      for (const lang of LANGS) {
        const p = await card(lang, trip);
        try {
          assert.equal(
            (p.q('[data-testid="aiaic-trip-do"]')?.textContent ?? "").trim(),
            words(lang, `aiaic.trip.do.${line}`),
            `${what} ${lang}: the one line`,
          );
          ok(DICTS[lang][`aiaic.trip.do.${line}`], `${what} ${lang}: its own words`);
          assert.equal(
            Boolean(p.q('[data-testid="aiaic-trip-handed-open"]')),
            handed,
            `${what} ${lang}: I handed it over offered or not`,
          );
        } finally {
          await p.unmount();
        }
      }
    }
  });

  test("D13 a trip press refused by a code her app holds no words for (derived, in memory: AIAIC's recorded refusals of routes 20 and 21 with a code AIAIC may add) is said by her card of every refusal, never as a key nor as a line of her trip's words, in en, mr and hi (the check's A2b-05)", async () => {
    const CODE = "a_new_refusal";
    const derive = (r: Recording, tripId?: string): Recording => ({
      _recorded: {
        ...r._recorded,
        scene: { ...r._recorded.scene, ...(tripId ? { trip_id: tripId } : {}) },
      },
      answer: { detail: { reason_code: CODE, message: "A refusal this app holds no words for." } },
    });
    const mine = server.mineForBrowser(MINE.requested.answer);
    const data = { mine, cropNames: { onion: "Onion" }, districtNames: {} };
    const order = mine.orders.find(
      (o) => o.order_id === MINE.requested._recorded.scene["lone_order_id"],
    );
    ok(order, "her order with no trip");
    const trip = tripOf(MINE.assigned);
    for (const lang of LANGS) {
      const plain = fill(lang, "aiaic.problem.other", { code: CODE });
      // her ask (route 20)
      fresh();
      queue(derive(ASK.buyer));
      const p = await mount(lang, () => h(app.SaleTrip, { order, data }));
      try {
        await tap(p.q('[data-testid="aiaic-trip-ask-open"]'), "Ask AIAIC for transport");
        await tap(p.q('[data-testid="aiaic-trip-ask-day-tomorrow"]'), "Tomorrow");
        await tap(
          await waitFor(() => p.q('[data-testid="aiaic-trip-ask-check-press"]'), "the check"),
          "press",
        );
        await waitFor(() => p.text().includes(plain), `${lang}: the ask's refusal said`);
        assert.equal(presses.length, 1, `${lang}: one press`);
        assert.equal(p.q('[data-testid="aiaic-trip-ask-refused"]'), null, `${lang}: no trip line`);
        ok(!everyText(p.container).join("\n").includes("aiaic."), `${lang}: the ask: never a key`);
      } finally {
        await p.unmount();
      }
      // her practice Pay (route 21): AIAIC refuses its first request by the new code, said as it is
      fresh();
      queue(derive(PAY.before, trip.trip_id));
      const q = await card(lang, trip);
      try {
        await tap(q.q('[data-testid="aiaic-trip-pay-check-press"]'), "Pay");
        await waitFor(() => q.text().includes(plain), `${lang}: Pay's refusal said`);
        assert.equal(aiaic.sent.length, 1, `${lang}: one request (a refusal naming no sentence)`);
        assert.equal(q.q('[data-testid="aiaic-trip-pay-refused"]'), null, `${lang}: no trip line`);
        ok(!everyText(q.container).join("\n").includes("aiaic."), `${lang}: Pay: never a key`);
      } finally {
        await q.unmount();
      }
    }
  });

  test("D14 a REAL trip whose phone sentence did not arrive (derived as D4's, AIAIC's sentence taken out, or sent without its Hindi): no phone box and no press; she is told the sentence did not reach the page, in en, mr and hi; nothing is sent (the check's A2b-08)", async () => {
    const partialRaw = sceneTrip(MINE.assigned);
    const sentence = (PAY.unknown.answer["detail"] as Record<string, unknown>)["notice"] as {
      version: string;
      words: Record<string, string>;
    };
    Object.assign(partialRaw, { synthetic: false });
    Object.assign(partialRaw["payment"] as object, {
      phone_needed: true,
      phone_notice: {
        version: sentence.version,
        words: { en: sentence.words["en"], mr: sentence.words["mr"] },
      },
    });
    const partial = T.herTripOf(partialRaw);
    ok(partial, "the derived trip whose sentence has no Hindi");
    for (const [what, trip] of [
      ["no sentence", realTrip(false)],
      ["a sentence without its Hindi", partial],
    ] as const) {
      ok(trip.payment.phone_needed && !trip.payment.phone_notice, `${what}: no sentence read`);
      for (const lang of LANGS) {
        fresh();
        const p = await card(lang, trip);
        try {
          assert.equal(
            p.q('[data-testid="aiaic-trip-pay-no-notice"]')?.textContent,
            words(lang, "aiaic.trip.refused.phone_notice_missing"),
            `${what} ${lang}: the sentence did not arrive, said`,
          );
          ok(DICTS[lang]["aiaic.trip.refused.phone_notice_missing"], `${lang}: its own words`);
          assert.equal(
            p.container.querySelector('[data-testid="aiaic-trip-pay-phone"] input'),
            null,
            `${what} ${lang}: no phone box`,
          );
          assert.equal(
            p.q('[data-testid="aiaic-trip-pay-check-press"]'),
            null,
            `${what} ${lang}: no press`,
          );
          assert.equal(presses.length + aiaic.sent.length, 0, `${what} ${lang}: nothing sent`);
        } finally {
          await p.unmount();
        }
      }
    }
  });

  test("D15 a crisis typed in a REAL trip's phone box (derived as D4's) gets AIAIC's helplines first, on its Continue, under the page's crisis gate: her words go to AIAIC's crisis reader, and nothing else is sent (no press, no trip request); in mr, hi and en, AIAIC's own phrases (the check's A2b-07)", async () => {
    const trip = realTrip();
    for (const [lang, phrase] of [
      ["mr", shared.CRISIS_MR],
      ["hi", shared.CRISIS_HI],
      ["en", shared.CRISIS_EN],
    ] as const) {
      fresh();
      const p = await mount(lang, () =>
        h(app.CrisisFirst, { children: h(app.TripCard, { trip, names: {} }) }),
      );
      try {
        const box = p.container.querySelector(
          '[data-testid="aiaic-trip-pay-phone"] input',
        ) as HTMLInputElement | null;
        ok(box, `${lang}: her phone's box`);
        await type(box, phrase);
        await tap(
          p.q('[data-testid="aiaic-trip-pay-phone-continue"]') ??
            p.container.querySelector('[data-testid="aiaic-trip-pay-phone"] button'),
          "Continue",
        );
        const gate = await waitFor(() => p.q("[data-crisis]"), `${lang}: AIAIC's crisis card`);
        for (const phone of HELPLINES)
          ok(
            [...gate.querySelectorAll("a[href^='tel:']")].some((a) =>
              (a.textContent ?? "").includes(phone),
            ),
            `${lang}: the helpline ${phone}`,
          );
        ok(HELPLINES.length > 0, "AIAIC's recorded answer names its helplines");
        ok(
          scan.read.some((s) => s.includes(phrase)),
          `${lang}: her words went to AIAIC's crisis reader`,
        );
        assert.equal(presses.length, 0, `${lang}: no press`);
        assert.deepEqual(aiaic.sent, [], `${lang}: no trip request`);
        assert.equal(
          p.q('[data-testid="aiaic-trip-pay-check-press"]'),
          null,
          `${lang}: the check step never opened`,
        );
      } finally {
        await p.unmount();
      }
    }
  });

  // =================================================== her word after a hand transfer (Q37; lane A3, 3 Dec 2026)
  const REACHED = {
    can: saleRecording("sale_her_mine_reached_can_say"),
    said: saleRecording("sale_her_mine_reached_said"),
    off: saleRecording("sale_her_mine_reached_off"),
    answer: saleRecording("sale_her_reached_answer"),
    again: saleRecording("sale_her_reached_again"),
    refusedOff: saleRecording("sale_her_reached_off"),
    noHand: saleRecording("sale_her_reached_no_hand_transfer"),
  };
  /** Her order a recording is about (its scene's), as her server hands it to her page. */
  const herOrder = (r: Recording) => {
    const mine = server.mineForBrowser(r.answer) as {
      orders: { order_id: string; from_aiaic?: Record<string, unknown> | null }[];
      collect_then_pay?: boolean;
    };
    const o = mine.orders.find((x) => x.order_id === r._recorded.scene["order_id"]);
    ok(o, `the recording holds its scene's order ${r._recorded.scene["order_id"]}`);
    return { order: o, collectThenPay: mine.collect_then_pay === true, mine };
  };
  const reachedCard = (lang: Lang, r: Recording) => {
    const { order, collectThenPay } = herOrder(r);
    return mount(lang, () =>
      h(app.FromAiaicCard, {
        money: order.from_aiaic as never,
        dest: null,
        collectThenPay,
        orderId: order.order_id,
      }),
    );
  };

  test("Q1 her word after a hand transfer is read from AIAIC's answer field by field (`from_aiaic.reached_word`): may she say it, AIAIC's code for why not, whether she said it and when; AIAIC's English sentence and its code stay on her server", () => {
    const read = (r: Recording) => herOrder(r).order.from_aiaic?.["reached_word"];
    assert.deepEqual(
      read(REACHED.can),
      { can_say: true, why_not: null, said: false, said_at: null },
      "the team's hand transfer recorded: she may say it",
    );
    const said = (
      REACHED.said.answer["orders"] as { order_id: string; from_aiaic: Record<string, unknown> }[]
    ).find((o) => o.order_id === REACHED.said._recorded.scene["order_id"])?.from_aiaic[
      "reached_word"
    ] as Record<string, unknown>;
    assert.deepEqual(
      read(REACHED.said),
      { can_say: false, why_not: "already_said", said: true, said_at: said["said_at"] },
      "said: hers, and when",
    );
    assert.deepEqual(
      read(REACHED.off),
      { can_say: false, why_not: "her_word_off", said: false, said_at: null },
      "the owner's setting off",
    );
    const left = JSON.stringify(herOrder(REACHED.said).mine);
    ok(!left.includes(String(said["said"])), "AIAIC's English sentence stays on her server");
    ok(!left.includes("farmer.money.she_said_it_reached"), "and its code");
  });

  test("Q2 her press \"It reached me\": ONE request to AIAIC's route on her own order, its body exactly {} under her press's key, read again after; a second press answered as said once; a refusal said in her words, never its code", async () => {
    const { order } = herOrder(REACHED.can);
    const at = `/farmer/trade/orders/${order.order_id}/it-reached-me`;
    for (const [what, r] of [
      ["her press", REACHED.answer],
      ["her press again", REACHED.again],
    ] as const) {
      fresh();
      queue(r);
      const got = await server.sayItReachedMe("ann-reached-00001", order.order_id);
      assert.equal(aiaic.sent.length, 1, `${what}: one request`);
      assert.equal(aiaic.sent[0]?.path, at, `${what}: her own order's route`);
      assert.equal(aiaic.sent[0]?.raw, "{}", `${what}: the body is the press alone`);
      assert.equal(aiaic.sent[0]?.key, "ann-reached-00001", `${what}: under her press's key`);
      ok(got.ok, `${what}: answered`);
    }
    // her finger on her card: one press, one request
    fresh();
    queue(REACHED.answer);
    const page = await reachedCard("en", REACHED.can);
    try {
      await tap(page.q('[data-testid="aiaic-reached-press"]'), "It reached me");
      await settle(200);
      assert.deepEqual(
        aiaic.sent.map((s) => [s.method, s.path, s.raw]),
        [["POST", at, "{}"]],
        "her press: one request, the press alone",
      );
      ok(/^ann-/.test(aiaic.sent[0]?.key ?? ""), "under a key of her press");
    } finally {
      await page.unmount();
    }
    // AIAIC refuses (the owner's setting turned off since her page read it; no hand transfer): her words
    for (const [r, code] of [
      [REACHED.refusedOff, "her_word_off"],
      [REACHED.noHand, "no_hand_transfer"],
    ] as const) {
      for (const lang of ["en", "mr", "hi"] as const) {
        fresh();
        aiaic.queue.push({
          method: "POST",
          path: at,
          status: r._recorded.status,
          body: r.answer,
        });
        const p = await reachedCard(lang, REACHED.can);
        try {
          await tap(p.q('[data-testid="aiaic-reached-press"]'), "It reached me");
          await settle(200);
          ok(
            p.text().includes(words(lang, `aiaic.refused.${code}`)),
            `${lang} ${code}: her words for AIAIC's refusal`,
          );
          ok(!p.text().includes(code), `${lang} ${code}: never the code`);
        } finally {
          await p.unmount();
        }
      }
    }
  });

  test("Q3 her payout card says her word only as AIAIC says it may be said: the press with the line that it is her own word, never checked and moving no money, while she may; after it, her word said as HERS with its day and no press; with the owner's setting off, that line and no press; none where AIAIC sends none; no English but AIAIC's name on a Marathi or Hindi card", async () => {
    for (const lang of ["en", "mr", "hi"] as const) {
      const can = await reachedCard(lang, REACHED.can);
      try {
        ok(can.q('[data-testid="aiaic-reached-press"]'), `${lang}: the press, while she may`);
        assert.equal(
          can.q('[data-testid="aiaic-reached-note"]')?.textContent,
          words(lang, "aiaic.reached.note"),
          `${lang}: her own word, never checked, moving no money`,
        );
        if (lang !== "en")
          ok(
            !/[A-Za-z]{2,}/.test(
              (can.q('[data-testid="aiaic-reached"]')?.textContent ?? "").replace(/AIAIC/g, ""),
            ),
            `${lang}: no English word but AIAIC's name`,
          );
      } finally {
        await can.unmount();
      }
      const said = await reachedCard(lang, REACHED.said);
      try {
        const at = String(
          herOrder(REACHED.said).order.from_aiaic?.["reached_word"]
            ? (
                herOrder(REACHED.said).order.from_aiaic?.["reached_word"] as Record<string, unknown>
              )["said_at"]
            : "",
        );
        assert.equal(
          said.q('[data-testid="aiaic-reached-said"]')?.textContent,
          fill(lang, "aiaic.reached.said", { day: app.trade.dayOf(at) }),
          `${lang}: her word, as hers, with its day`,
        );
        ok(!said.q('[data-testid="aiaic-reached-press"]'), `${lang}: no press once said`);
      } finally {
        await said.unmount();
      }
      const off = await reachedCard(lang, REACHED.off);
      try {
        assert.equal(
          off.q('[data-testid="aiaic-reached-off"]')?.textContent,
          words(lang, "aiaic.reached.off"),
          `${lang}: the owner's setting off, said`,
        );
        ok(!off.q('[data-testid="aiaic-reached-press"]'), `${lang}: no press while it is off`);
      } finally {
        await off.unmount();
      }
    }
    // AIAIC sends no word to say (her newest send is no hand transfer): nothing of it is drawn
    const { order, collectThenPay } = herOrder(REACHED.can);
    const none = await mount("en", () =>
      h(app.FromAiaicCard, {
        money: { ...(order.from_aiaic as Record<string, unknown>), reached_word: null } as never,
        dest: null,
        collectThenPay,
        orderId: order.order_id,
      }),
    );
    try {
      ok(none.q('[data-testid="aiaic-from-aiaic"]'), "her payout card");
      ok(!none.q('[data-testid="aiaic-reached"]'), "nothing of her word where AIAIC sends none");
    } finally {
      await none.unmount();
    }
  });

  test("Q4 her sale's body carries the version of AIAIC's sell sentence she was shown, as AIAIC's recording took it (E-DR11; lane A3): the same body, under her press's key; no version where her page names none", async () => {
    const r = saleRecording("sale_her_sell_answer");
    const body = r._recorded.request.body as Record<string, unknown>;
    assert.equal(body["sell_notice_version"], "sell-2", "AIAIC's recording took the version");
    fresh();
    queue(r);
    const got = await server.sell("ann-sell-0000001", {
      state: String(body["state"]),
      district: String(body["district"]),
      crop: String(body["crop"]),
      quantity_q: Number(body["quantity_q"]),
      ask_price_per_q: Number(body["ask_price_per_q"]),
      price_confirmed: body["price_confirmed"] === true,
      sell_notice_version: "sell-2",
    });
    assert.deepEqual(aiaic.sent[0]?.body, body, "her sale's body, as AIAIC took it");
    assert.equal(aiaic.sent[0]?.key, "ann-sell-0000001", "under her press's key");
    ok(got.ok, "answered: listed");
    fresh();
    queue(r);
    await server.sell("ann-sell-0000002", {
      state: "mh",
      district: "Nashik",
      crop: "onion",
      quantity_q: 10,
      ask_price_per_q: 1800,
    });
    ok(
      !("sell_notice_version" in ((aiaic.sent[0]?.body ?? {}) as Record<string, unknown>)),
      "no version where her page names none",
    );
  });

  test("Q5 her It reached me is said as HER word by its meaning, not only by its key (the check's A3C-06, 3 Dec 2026: Q3 held each drawn line to the dictionary's own value, so a line saying AIAIC checked it passed): in en, mr and hi the note says it is her own word, that AIAIC does not check it with her bank and that it moves no money; her word said says it is her own and not checked by AIAIC; no line of it says AIAIC checked, verified or confirmed anything", () => {
    const MEANING = {
      en: {
        own: /your own word/,
        notChecked: /does not check|not checked/,
        noMoney: /moves no money/,
        checked: /\bAIAIC (has )?(checked|verified|confirmed)\b|\bverified\b|\bconfirmed\b/i,
      },
      mr: {
        own: /तुमचा स्वतःचा शब्द/,
        notChecked: /तपासत नाही|न तपासलेला/,
        noMoney: /पैसे हलत नाहीत/,
        checked: /AIAIC ने (तपासले|तपासलेले|तपासला)|पुष्टी|सत्यापित/,
      },
      hi: {
        own: /आपका अपना शब्द/,
        notChecked: /नहीं जाँचता|न जाँचा गया/,
        noMoney: /पैसा नहीं हिलता/,
        checked: /AIAIC ने (जाँचा|जाँच लिया|जाँच की)|पुष्टि|सत्यापित/,
      },
    } as const;
    for (const lang of ["en", "mr", "hi"] as const) {
      const m = MEANING[lang];
      const note = words(lang, "aiaic.reached.note");
      ok(
        m.own.test(note) && m.notChecked.test(note) && m.noMoney.test(note),
        `${lang}: the note says her own word, never checked, moving no money: "${note}"`,
      );
      const said = words(lang, "aiaic.reached.said");
      ok(
        m.own.test(said) && m.notChecked.test(said),
        `${lang}: her word said as hers, not checked by AIAIC: "${said}"`,
      );
      for (const key of [
        "aiaic.reached.ask",
        "aiaic.reached.note",
        "aiaic.reached.press",
        "aiaic.reached.said",
        "aiaic.reached.off",
      ]) {
        const line = words(lang, key);
        ok(
          !m.checked.test(line),
          `${lang} ${key}: never says AIAIC checked, verified or confirmed it: "${line}"`,
        );
      }
    }
  });

  // ======================================================== her lot's own trip (lane A3, 3 Dec 2026; AIAIC's lane R7)
  const LOTREC = {
    ask: recording("trip_her_lot_ask_answer"),
    already: recording("trip_her_lot_ask_already"),
    notHeld: recording("trip_her_lot_ask_mandi_not_held"),
    twice: recording("trip_her_lot_ask_mandi_ambiguous"),
    dayRefused: recording("trip_her_lot_ask_day_refused"),
    nearby: recording("trip_her_lot_nearby"),
    requested: recording("trip_her_lot_mine_requested"),
    assigned: recording("trip_her_lot_mine_assigned"),
    delivered: recording("trip_her_lot_mine_delivered"),
    beforeYes: recording("trip_her_lot_arrived_before_yes"),
    beforePickup: recording("trip_her_lot_arrived_before_pickup"),
    arrived: recording("trip_her_lot_arrived"),
    again: recording("trip_her_lot_arrived_again"),
    problem: recording("trip_her_lot_problem"),
    // (lane A3's builder 3) her lot's trip to a WDRA warehouse: AIAIC's list of her lot's district in her three
    // languages, her ask to one, and AIAIC's refusal of a registration its list holds none of
    warehouses: {
      en: recording("trip_her_lot_warehouses_en"),
      mr: recording("trip_her_lot_warehouses_mr"),
      hi: recording("trip_her_lot_warehouses_hi"),
    } as Record<Lang, Recording>,
    askWarehouse: recording("trip_her_lot_ask_warehouse"),
    warehouseNotHeld: recording("trip_her_lot_ask_warehouse_not_held"),
    // an offer on her lot held while its own trip carries it, and her yes refused (AIAIC's lane R7 fix round)
    offerHeld: recording("trip_her_lot_mine_offer_held"),
    offerRefused: recording("trip_her_lot_offer_refused"),
    // her lot withdrawn with its live trip: her records before, AIAIC's answer, her notices after (R7C-07)
    beforeWithdrawal: recording("trip_her_lot_mine_before_withdrawal"),
    withdrawn: recording("trip_her_lot_withdrawn"),
    withdrawnNotices: recording("trip_her_lot_withdrawn_notices"),
  };
  const lotTripOf = (r: Recording) => {
    const mine = server.mineForBrowser(r.answer) as { trips?: ReturnType<typeof tripOf>[] };
    const lt = (mine.trips ?? []).find((x) => x.trip_id === r._recorded.scene["trip_id"]);
    ok(
      lt && lt.for === "lot",
      `the recording holds her lot's trip ${r._recorded.scene["trip_id"]}`,
    );
    return lt;
  };

  test("LT1 her server's lot trip calls: her ask's body as AIAIC's recording took it (her lot, a mandi from AIAIC's list, the day) under her press's key, read as her lot's trip; her It arrived and her problem as AIAIC took them, each answer read (the delivery recorded or her word only, said before, the problem kept)", async () => {
    const body = LOTREC.ask._recorded.request.body as Record<string, unknown>;
    fresh();
    queue(LOTREC.ask);
    const got = await server.askForLotTrip(
      "ann-lot-0000001",
      String(body["listing_id"]),
      body["to"] as { kind: "mandi"; name: string },
      String(body["wanted_on"]),
    );
    assert.deepEqual(aiaic.sent[0]?.body, body, "her ask's body, as AIAIC took it");
    assert.equal(aiaic.sent[0]?.key, "ann-lot-0000001", "under her press's key");
    ok(got.ok && got.data.made === "new" && got.data.trip.for === "lot", "her lot's trip, made");
    fresh();
    queue(LOTREC.already);
    const again = await server.askForLotTrip(
      "ann-lot-0000002",
      String(body["listing_id"]),
      body["to"] as { kind: "mandi"; name: string },
      String(body["wanted_on"]),
    );
    ok(again.ok && again.data.made === "already", "asked again: the trip she asked");
    for (const [r, word, want] of [
      [
        LOTREC.beforePickup,
        "arrived",
        { delivery_recorded: false, why_not_recorded: "not_picked_up", already: false },
      ],
      [
        LOTREC.arrived,
        "arrived",
        { delivery_recorded: true, why_not_recorded: null, already: false },
      ],
      [
        LOTREC.again,
        "arrived",
        { delivery_recorded: false, why_not_recorded: "already_delivered", already: true },
      ],
    ] as const) {
      fresh();
      queue(r);
      const said = await server.sayOfMyLotTrip(
        "ann-lot-word-001",
        r._recorded.scene["trip_id"] ?? "",
        word,
      );
      assert.deepEqual(
        aiaic.sent[0]?.body,
        r._recorded.request.body,
        `${r._recorded.scene["what"]}: the body`,
      );
      ok(said.ok, "answered");
      if (said.ok) {
        assert.equal(
          said.data.delivery_recorded,
          want.delivery_recorded,
          "the delivery recorded or not",
        );
        assert.equal(said.data.why_not_recorded, want.why_not_recorded, "why not");
        assert.equal(said.data.already, want.already, "said before or not");
      }
    }
    fresh();
    queue(LOTREC.problem);
    const p = await server.sayOfMyLotTrip(
      "ann-lot-word-002",
      LOTREC.problem._recorded.scene["trip_id"] ?? "",
      "problem",
      "delay",
    );
    assert.deepEqual(
      aiaic.sent[0]?.body,
      LOTREC.problem._recorded.request.body,
      "her problem, as AIAIC took it",
    );
    ok(p.ok, "answered");
  });

  test("LT2 her lot's trip card: It arrived and A problem on the road only after the transporter's yes (none while asked, none once delivered); her It arrived is a check and one press, one request, and its answer said (her word only before the pickup); her problem with its kind; AIAIC's refusal in her words; no English on a Marathi or Hindi card but names", async () => {
    for (const [r, offered] of [
      [LOTREC.requested, false],
      [LOTREC.assigned, true],
      [LOTREC.delivered, false],
    ] as const) {
      const c = await card("en", lotTripOf(r));
      try {
        assert.equal(
          Boolean(c.q('[data-testid="aiaic-trip-lot-arrived-open"]')),
          offered,
          `${r._recorded.scene["what"]}: It arrived`,
        );
        assert.equal(
          Boolean(c.q('[data-testid="aiaic-trip-lot-problem-open"]')),
          offered,
          `${r._recorded.scene["what"]}: a problem`,
        );
      } finally {
        await c.unmount();
      }
    }
    const trip = lotTripOf(LOTREC.assigned);
    for (const lang of ["en", "mr", "hi"] as const) {
      fresh();
      aiaic.queue.push({
        method: "POST",
        path: `/farmer/trade/trips/${trip.trip_id}/word`,
        status: 201,
        body: LOTREC.beforePickup.answer,
      });
      const c = await card(lang, trip);
      try {
        await tap(c.q('[data-testid="aiaic-trip-lot-arrived-open"]'), "It arrived");
        await tap(c.q('[data-testid="aiaic-trip-lot-check-press"]'), "Yes, it arrived");
        await settle(200);
        assert.deepEqual(
          aiaic.sent.map((s) => [s.path, s.raw]),
          [[`/farmer/trade/trips/${trip.trip_id}/word`, '{"word":"arrived"}']],
          `${lang}: one request`,
        );
        ok(
          c.text().includes(words(lang, "aiaic.trip.lot.arrived.word_only")),
          `${lang}: her word only, said`,
        );
        if (lang !== "en")
          ok(
            !/[A-Za-z]{2,}/.test(
              (c.q('[data-testid="aiaic-trip-lot-said"]')?.textContent ?? "").replace(/AIAIC/g, ""),
            ),
            `${lang}: no English word`,
          );
      } finally {
        await c.unmount();
      }
    }
    fresh();
    aiaic.queue.push({
      method: "POST",
      path: `/farmer/trade/trips/${trip.trip_id}/word`,
      status: LOTREC.beforeYes._recorded.status,
      body: LOTREC.beforeYes.answer,
    });
    const c = await card("mr", trip);
    try {
      await tap(c.q('[data-testid="aiaic-trip-lot-problem-open"]'), "A problem");
      await tap(c.q('[data-testid="aiaic-trip-lot-kind-delay"]'), "a delay");
      await tap(c.q('[data-testid="aiaic-trip-lot-check-press"]'), "Tell AIAIC's team");
      await settle(200);
      assert.equal(
        aiaic.sent[0]?.raw,
        '{"word":"problem","kind":"delay"}',
        "her problem with its kind",
      );
      ok(
        c.text().includes(words("mr", "aiaic.trip.refused.trip_not_accepted")),
        "AIAIC's refusal in her words",
      );
      ok(!c.text().includes("trip_not_accepted"), "never its code");
    } finally {
      await c.unmount();
    }
  });

  test("LT3 her ask for her lot's trip on her lot's page: a mandi from AIAIC's own list near her lot (its name in her language), the day, a check that says before the press that this is a practice trip, the estimate is no quote, a vehicle of her own and no insurance; one press, one request with her lot, the mandi as AIAIC lists it (name, state, district) and the day; no ask while a trip of the lot is live (DERIVED: her records without her lot's trips)", async () => {
    const mine = JSON.parse(JSON.stringify(LOTREC.requested.answer)) as Record<string, unknown>;
    const lotId = LOTREC.requested._recorded.scene["listing_id"];
    const live = server.mineForBrowser(mine) as unknown as { listings: { listing_id: string }[] };
    const lot = live.listings.find((x) => x.listing_id === lotId);
    ok(lot, "her lot in AIAIC's recorded records");
    // a live trip of the lot: no ask
    const withTrip = await mount("en", () =>
      h(app.LotTrip, {
        lot: lot as never,
        data: { mine: live as never, cropNames: {}, districtNames: {} },
      }),
    );
    try {
      ok(withTrip.q('[data-testid="aiaic-lot-trip"]'), "her lot's trip shown");
      ok(!withTrip.q('[data-testid="aiaic-lot-trip-ask-open"]'), "no ask while its trip is live");
    } finally {
      await withTrip.unmount();
    }
    mine["trips"] = ((mine["trips"] ?? []) as Record<string, unknown>[]).filter(
      (x) => x["listing_id"] !== lotId,
    );
    const none = server.mineForBrowser(mine);
    // what her server kept of AIAIC's lists is forgotten first: each list below is asked of AIAIC once
    server.resetForTests();
    const mandis = (LOTREC.nearby.answer["mandis"] as Record<string, unknown>[]) ?? [];
    const first = mandis[0] as {
      mandi: string;
      state: string;
      district_key: string;
      names: Record<string, string>;
    };
    for (const lang of ["en", "mr", "hi"] as const) {
      fresh();
      // AIAIC's list is asked once: her server keeps a transport answer a while (its `keptTransport`)
      if (lang === "en") queue(LOTREC.nearby, "GET");
      // her ask also reads AIAIC's WDRA list in her language (her lot trip's second list: LT6)
      queue(LOTREC.warehouses[lang], "GET");
      queue(LOTREC.ask);
      const p = await mount(lang, () =>
        h(app.LotTrip, {
          lot: lot as never,
          data: { mine: none as never, cropNames: {}, districtNames: {} },
        }),
      );
      try {
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-open"]'), "ask for a vehicle");
        await settle(200);
        const place = p.q('[data-testid="aiaic-lot-trip-ask-place-0"]');
        assert.equal(
          (place?.textContent ?? "").trim(),
          first.names[lang] ?? first.names["en"] ?? first.mandi,
          `${lang}: AIAIC's mandi by its name in her language`,
        );
        await tap(place, "the mandi");
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-day-tomorrow"]'), "tomorrow");
        await settle(100);
        assert.equal(
          p.q('[data-testid="aiaic-lot-trip-ask-mode"]')?.textContent,
          words(lang, "aiaic.trip.lot.practice"),
          `${lang}: a practice trip, said before the press`,
        );
        for (const key of [
          "aiaic.trip.ask.said",
          "aiaic.trip.ask.own_vehicle",
          "aiaic.trip.note.aiaic_does_not_insure_produce",
        ])
          ok(p.text().includes(words(lang, key)), `${lang}: ${key} before the press`);
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-check-press"]'), "Ask for this trip");
        await settle(200);
        const posts = aiaic.sent.filter((s) => s.method === "POST");
        assert.equal(posts.length, 1, `${lang}: one request`);
        const sentBody = posts[0]?.body as Record<string, unknown>;
        assert.equal(sentBody["listing_id"], lotId, `${lang}: her lot`);
        assert.deepEqual(
          sentBody["to"],
          { kind: "mandi", name: first.mandi, state: first.state, district: first.district_key },
          `${lang}: the mandi as AIAIC lists it`,
        );
        assert.equal(sentBody["wanted_on"], app.trip.indiaDay(1), `${lang}: the day`);
        ok(p.q('[data-testid="aiaic-lot-trip-ask-done"]'), `${lang}: AIAIC's answer said`);
      } finally {
        await p.unmount();
      }
    }
  });

  test("LT4 every refusal AIAIC's recordings hold of her lot's trip is said in her words in en, mr and hi, never as its code, no English on a Marathi or Hindi line but AIAIC's name", () => {
    for (const r of [
      LOTREC.notHeld,
      LOTREC.twice,
      LOTREC.dayRefused,
      LOTREC.beforeYes,
      LOTREC.warehouseNotHeld,
    ]) {
      const code = String((r.answer["detail"] as Record<string, unknown>)["reason_code"]);
      for (const lang of ["en", "mr", "hi"] as const) {
        const said = DICTS[lang][`aiaic.trip.refused.${code}`] ?? "";
        ok(said && !said.includes(code), `${lang} ${code}: her words`);
        if (lang !== "en")
          ok(!/[A-Za-z]{2,}/.test(said.replace(/AIAIC/g, "")), `${lang} ${code}: no English word`);
      }
    }
  });

  test("LT5 her server reads AIAIC's WDRA list of her lot's district field by field, in her language (each warehouse's WDRA id, its name as WDRA prints it, its district in her language, and AIAIC's caveat in her language: nothing else of AIAIC's answer), and her ask to a warehouse sends route 20 exactly the body AIAIC's recording took (the WDRA registration, never a name) under her press's key (lane A3's builder 3)", async () => {
    for (const lang of LANGS) {
      server.resetForTests();
      fresh();
      queue(LOTREC.warehouses[lang], "GET");
      const got = await server.lotWarehouses({ state: "mh", district: "Nashik", lang });
      assert.deepEqual(
        aiaic.sent.map((s) => [s.method, s.path]),
        [["GET", "/places/wdra-warehouses"]],
        `${lang}: one read of AIAIC's list`,
      );
      ok(got.ok, `${lang}: read`);
      if (!got.ok) continue;
      const held = LOTREC.warehouses[lang].answer;
      const rows = held["warehouses"] as Record<string, unknown>[];
      ok(rows.length > 0, `${lang}: AIAIC's recording holds warehouses`);
      assert.deepEqual(
        got.data,
        {
          held: true,
          warehouses: rows.map((w) => ({
            id: w["id"],
            name: w["name"],
            district_shown: w["district_shown"],
          })),
          caveat: held["caveat"],
          // push 6, item 8: AIAIC's list says its export does not say dry or cold, in her language
          kind_text: held["storage_type_text"],
        },
        `${lang}: each warehouse's id, name and district in her language, AIAIC's caveat and its "dry or cold: not said"; nothing else`,
      );
    }
    // DERIVED in memory (said): a row with no id, an id that is not WDRA's digits, or no name is not offered
    const derived = server.warehousesForBrowser({
      held: true,
      caveat: "c",
      warehouses: [
        { id: "123", name: "A" },
        { id: "x1", name: "B" },
        { name: "C" },
        { id: "456", name: " " },
      ],
    });
    assert.deepEqual(
      derived.warehouses.map((w) => w.id),
      ["123"],
      "only a row with WDRA's digits and a name",
    );
    const body = LOTREC.askWarehouse._recorded.request.body as Record<string, unknown>;
    fresh();
    queue(LOTREC.askWarehouse);
    const asked = await server.askForLotTrip(
      "ann-lot-wh-00001",
      String(body["listing_id"]),
      body["to"] as { kind: "warehouse"; wdra_id: string },
      String(body["wanted_on"]),
    );
    assert.deepEqual(aiaic.sent[0]?.body, body, "her ask to a warehouse, as AIAIC took it");
    assert.equal(aiaic.sent[0]?.key, "ann-lot-wh-00001", "under her press's key");
    ok(
      asked.ok && asked.data.trip.for === "lot" && asked.data.trip.to.kind === "warehouse",
      "her lot's trip to a warehouse, read",
    );
  });

  test("LT6 her ask offers AIAIC's WDRA-registered warehouses of her lot's district beside the mandis, each by WDRA's own name marked as English and never translated, with AIAIC's caveat in her language before she chooses and again at the check; a warehouse chosen is sent as its WDRA registration alone, in one request; in en, mr and hi (lane A3's builder 3)", async () => {
    const mine = JSON.parse(JSON.stringify(LOTREC.requested.answer)) as Record<string, unknown>;
    const lotId = LOTREC.requested._recorded.scene["listing_id"];
    mine["trips"] = ((mine["trips"] ?? []) as Record<string, unknown>[]).filter(
      (x) => x["listing_id"] !== lotId,
    );
    const none = server.mineForBrowser(mine) as unknown as { listings: { listing_id: string }[] };
    const lot = none.listings.find((x) => x.listing_id === lotId);
    ok(lot, "her lot in AIAIC's recorded records (DERIVED: without her lot's trips, as LT3)");
    const sentTo = (LOTREC.askWarehouse._recorded.request.body as Record<string, unknown>)[
      "to"
    ] as {
      wdra_id: string;
    };
    for (const lang of LANGS) {
      server.resetForTests();
      fresh();
      queue(LOTREC.nearby, "GET");
      queue(LOTREC.warehouses[lang], "GET");
      queue(LOTREC.askWarehouse);
      const held = LOTREC.warehouses[lang].answer;
      const rows = held["warehouses"] as { id: string; name: string }[];
      const at = rows.findIndex((w) => w.id === sentTo.wdra_id);
      ok(at >= 0, `${lang}: the warehouse AIAIC's recording took is in AIAIC's list`);
      const p = await mount(lang, () =>
        h(app.LotTrip, {
          lot: lot as never,
          data: { mine: none as never, cropNames: {}, districtNames: {} },
        }),
      );
      try {
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-open"]'), "ask for a vehicle");
        await settle(200);
        const group = p.q('[data-testid="aiaic-lot-trip-ask-warehouses"]');
        ok(group, `${lang}: the warehouses beside the mandis`);
        ok(
          (group?.textContent ?? "").includes(words(lang, "aiaic.trip.lot.place_warehouses")),
          `${lang}: the list named in her words`,
        );
        assert.equal(
          p.q('[data-testid="aiaic-lot-trip-ask-wdra-caveat"]')?.textContent,
          held["caveat"],
          `${lang}: AIAIC's caveat in her language, before she chooses`,
        );
        const btn = p.q(`[data-testid="aiaic-lot-trip-ask-warehouse-${at}"]`);
        const name = btn?.querySelector("span");
        assert.equal(name?.textContent, rows[at]?.name, `${lang}: WDRA's own name`);
        assert.equal(name?.getAttribute("lang"), "en", `${lang}: the name marked as English`);
        assert.equal(name?.getAttribute("translate"), "no", `${lang}: never translated`);
        await tap(btn, "the warehouse");
        const summary = p.q('[data-testid="aiaic-lot-trip-ask-place-summary"]');
        assert.equal(summary?.textContent, rows[at]?.name, `${lang}: her answer, WDRA's name`);
        assert.equal(summary?.getAttribute("lang"), "en", `${lang}: her answer marked as English`);
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-day-tomorrow"]'), "tomorrow");
        await settle(100);
        assert.equal(
          p.q('[data-testid="aiaic-lot-trip-ask-check-caveat"]')?.textContent,
          held["caveat"],
          `${lang}: the caveat again at the check, before the press`,
        );
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-check-press"]'), "Ask for this trip");
        await settle(200);
        const posts = aiaic.sent.filter((s) => s.method === "POST");
        assert.equal(posts.length, 1, `${lang}: one request`);
        assert.deepEqual(
          (posts[0]?.body as Record<string, unknown>)["to"],
          { kind: "warehouse", wdra_id: sentTo.wdra_id },
          `${lang}: the warehouse by its WDRA registration alone`,
        );
        ok(p.q('[data-testid="aiaic-lot-trip-ask-done"]'), `${lang}: AIAIC's answer said`);
        if (lang !== "en")
          for (const key of ["aiaic.trip.lot.place_warehouses", "aiaic.trip.lot.place_mandis"])
            ok(
              !/[A-Za-z]{2,}/.test(words(lang, key).replace(/AIAIC/g, "")),
              `${lang}: no English word in ${key}`,
            );
      } finally {
        await p.unmount();
      }
    }
  });

  test("LT7 an offer on her lot that AIAIC holds while the lot's own trip carries it is said in her words (`why_not_accept` `lot_on_its_trip`), and her yes to it, refused by AIAIC (409), comes back as that code and is said in the same words; in en, mr and hi, never as the code, no English but AIAIC's name on a Marathi or Hindi line (lane A3's builder 3; AIAIC's lane R7 fix round)", async () => {
    const scene = LOTREC.offerHeld._recorded.scene;
    const mine = server.mineForBrowser(LOTREC.offerHeld.answer) as unknown as {
      listings: {
        listing_id: string;
        offers: { offer_id: string; why_not_accept: { code: string } | null }[];
      }[];
    };
    const lot = mine.listings.find((x) => x.listing_id === scene["listing_id"]);
    const offer = lot?.offers.find((o) => o.offer_id === scene["offer_id"]);
    assert.equal(offer?.why_not_accept?.code, "lot_on_its_trip", "AIAIC's reason, read");
    for (const lang of LANGS) {
      const t = (key: string) => words(lang, key);
      const said = app.trade.whyNotAcceptSaid(t as never, "lot_on_its_trip");
      assert.equal(said, DICTS[lang]["aiaic.refused.lot_on_its_trip"], `${lang}: her words for it`);
      ok(!said.includes("lot_on_its_trip"), `${lang}: never its code`);
      if (lang !== "en")
        ok(!/[A-Za-z]{2,}/.test(said.replace(/AIAIC/g, "")), `${lang}: no English word`);
    }
    fresh();
    aiaic.queue.push({
      method: "POST",
      path: `/farmer/trade/offers/${scene["offer_id"]}/accept`,
      status: LOTREC.offerRefused._recorded.status,
      body: LOTREC.offerRefused.answer,
    });
    const yes = await server.answerOffer("ann-offer-yes-001", scene["offer_id"] ?? "", "accept");
    ok(!yes.ok && yes.problem.code === "lot_on_its_trip", "her yes refused: AIAIC's code, kept");
  });

  test("LT8 a called-off trip's notice says why AIAIC called it off (AIAIC's closed list: her lot taken off sale, no transporter, ...) and, when AIAIC says so, that what she paid for it is owed back to her; from AIAIC's recorded notices (her lot withdrawn with its trip; an order's trip with no transporter) in en, mr and hi; the owed line DERIVED in memory (no recording holds a paid trip called off); a reason this app holds no words for adds nothing, never its code (lane A3's builder 3; AIAIC's R7C-07)", () => {
    const offOf = (r: Recording) =>
      (r.answer["notifications"] as Record<string, unknown>[])
        .map((n) => (n["kind"] === "trade_trip" ? (n["body"] as Record<string, unknown>) : null))
        .find((b) => b?.["stage"] === "called_off") ?? null;
    const lotOff = offOf(LOTREC.withdrawnNotices);
    const orderOff = offOf(NOTICES);
    assert.equal(
      lotOff?.["reason_code"],
      "listing_withdrawn",
      "AIAIC's recorded reason: her lot off sale",
    );
    assert.equal(
      orderOff?.["reason_code"],
      "no_transporter",
      "AIAIC's recorded reason: no transporter",
    );
    for (const lang of LANGS) {
      const t = tOf(lang);
      for (const body of [lotOff, orderOff]) {
        const facts = app.account.tradeFactsOf("trade_trip", body ?? {});
        ok(facts, "a called-off trip's facts");
        const line = app.account.tradeNoticeLine(t, "trade_trip", facts, {});
        ok(line.includes(words(lang, "aiaic.notice.trip.called_off")), `${lang}: called off`);
        ok(
          line.includes(words(lang, `aiaic.notice.trip.why.${String(body?.["reason_code"])}`)),
          `${lang}: why, in her words: ${line}`,
        );
        ok(
          !line.includes(words(lang, "aiaic.notice.trip.refund_owed")),
          `${lang}: nothing owed where AIAIC says none`,
        );
        ok(!line.includes("aiaic.") && !line.includes("_"), `${lang}: no key or code: ${line}`);
        if (lang !== "en")
          ok(!/[A-Za-z]{2,}/.test(line.replace(/AIAIC|Cashfree/g, "")), `${lang}: no English word`);
      }
      const owed = app.account.tradeFactsOf("trade_trip", { ...lotOff, refund_owed: true });
      ok(owed, "DERIVED: the same notice, its payment owed back");
      const said = app.account.tradeNoticeLine(t, "trade_trip", owed, {});
      ok(said.includes(words(lang, "aiaic.notice.trip.refund_owed")), `${lang}: owed back, said`);
      const odd = app.account.tradeFactsOf("trade_trip", {
        ...lotOff,
        reason_code: "a_reason_not_held",
      });
      ok(odd, "DERIVED: a reason AIAIC may add");
      const plain = app.account.tradeNoticeLine(t, "trade_trip", odd, {});
      ok(
        plain.includes(words(lang, "aiaic.notice.trip.called_off")) && !plain.includes("a_reason"),
        `${lang}: called off, never the reason's code`,
      );
    }
  });

  test("LT9 Stop selling this on her lot with its live trip says before the press that stopping calls that trip off unless its produce was picked up; her press sends the withdrawal once and says AIAIC's answer: its trip called off with it and, only when AIAIC says so, that what she paid is owed back (DERIVED in memory: no recording holds a paid lot's trip); a lot with no live trip says none of it (DERIVED: the same records without her lot's trips); in en, mr and hi (lane A3's builder 3; AIAIC's R7C-07)", async () => {
    const lotId = LOTREC.beforeWithdrawal._recorded.scene["listing_id"];
    const mine = server.mineForBrowser(LOTREC.beforeWithdrawal.answer) as unknown as {
      listings: { listing_id: string }[];
      trips?: ReturnType<typeof tripOf>[];
    };
    const lot = mine.listings.find((x) => x.listing_id === lotId);
    ok(lot, "her lot in AIAIC's recorded records");
    ok(
      (mine.trips ?? []).some((x) => x.listing_id === lotId && app.trip.lotTripLive(x)),
      "the recording: her lot's live trip",
    );
    const answer = LOTREC.withdrawn.answer;
    const off = answer["trip_called_off"] as Record<string, unknown>;
    ok(
      off && off["refund_owed"] === false,
      "AIAIC's recorded answer: its trip called off, nothing owed",
    );
    const stopOnce = async (lang: Lang, records: unknown, body: Record<string, unknown>) => {
      fresh();
      aiaic.queue.push({
        method: "POST",
        path: `/farmer/trade/listings/${lotId}/withdraw`,
        status: LOTREC.withdrawn._recorded.status,
        body,
      });
      return mount(lang, () =>
        h(app.Lot, {
          lot: lot as never,
          data: { mine: records as never, cropNames: {}, districtNames: {} },
        }),
      );
    };
    for (const [lang, owed] of [
      ["en", false],
      ["mr", false],
      ["hi", true],
    ] as const) {
      const body = owed ? { ...answer, trip_called_off: { ...off, refund_owed: true } } : answer;
      const p = await stopOnce(lang, mine, body);
      try {
        await tap(p.q('[data-testid="aiaic-lots-stop-open"]'), "Stop selling this");
        assert.equal(
          p.q('[data-testid="aiaic-lots-stop-trip"]')?.textContent,
          words(lang, "aiaic.lots.stop.trip"),
          `${lang}: her lot's trip said before the press`,
        );
        await tap(p.q('[data-testid="aiaic-lots-stop-yes"]'), "Yes, stop");
        await settle(200);
        assert.deepEqual(
          aiaic.sent.filter((s) => s.method === "POST").map((s) => [s.path, s.raw]),
          [[`/farmer/trade/listings/${lotId}/withdraw`, "{}"]],
          `${lang}: one request, the press alone`,
        );
        const said = p.q('[data-testid="aiaic-lots-trip-called-off"]')?.textContent ?? "";
        ok(
          said.includes(words(lang, "aiaic.lots.stop.trip_called_off")),
          `${lang}: its trip called off, said`,
        );
        assert.equal(
          said.includes(words(lang, "aiaic.lots.stop.trip_refund_owed")),
          owed,
          `${lang}: owed back only where AIAIC says so${owed ? " (DERIVED)" : ""}`,
        );
        if (lang !== "en")
          ok(!/[A-Za-z]{2,}/.test(said.replace(/AIAIC|Cashfree/g, "")), `${lang}: no English word`);
      } finally {
        await p.unmount();
      }
    }
    const bare = JSON.parse(JSON.stringify(LOTREC.beforeWithdrawal.answer)) as Record<
      string,
      unknown
    >;
    bare["trips"] = ((bare["trips"] ?? []) as Record<string, unknown>[]).filter(
      (x) => x["listing_id"] !== lotId,
    );
    const p = await stopOnce("en", server.mineForBrowser(bare), {
      ...answer,
      trip_called_off: null,
    });
    try {
      await tap(p.q('[data-testid="aiaic-lots-stop-open"]'), "Stop selling this");
      ok(
        !p.q('[data-testid="aiaic-lots-stop-trip"]'),
        "no trip: nothing of a trip before the press",
      );
      await tap(p.q('[data-testid="aiaic-lots-stop-yes"]'), "Yes, stop");
      await settle(200);
      ok(
        !p.q('[data-testid="aiaic-lots-trip-called-off"]'),
        "no trip called off: nothing said of one",
      );
    } finally {
      await p.unmount();
    }
  });

  test("LT10 her lot's ask says a failed read of AIAIC's lists as the problem it is, never as AIAIC's own list (the check's A3C-05, 3 Dec 2026): AIAIC not answering (its 503: a stand-in for a failure, not a recording) is one card with Try again and never \"AIAIC lists no mandi\", in en, mr and hi; Try again reads both lists again; AIAIC's answer that holds no mandi (DERIVED in memory: its recorded list emptied) says that line and no card; a place she chose stays hers when a read again fails (her press sends it as AIAIC listed it), and one AIAIC's newest list no longer holds (DERIVED: the list without it) holds her press with a line, sending nothing", async () => {
    const mine = JSON.parse(JSON.stringify(LOTREC.requested.answer)) as Record<string, unknown>;
    const lotId = LOTREC.requested._recorded.scene["listing_id"];
    mine["trips"] = ((mine["trips"] ?? []) as Record<string, unknown>[]).filter(
      (x) => x["listing_id"] !== lotId,
    );
    const none = server.mineForBrowser(mine) as unknown as { listings: { listing_id: string }[] };
    const lot = none.listings.find((x) => x.listing_id === lotId);
    ok(lot, "her lot in AIAIC's recorded records");
    const nearbyPath = LOTREC.nearby._recorded.route.split(" ")[1] ?? "";
    const wdraPath = LOTREC.warehouses.en._recorded.route.split(" ")[1] ?? "";
    // AIAIC not answering a read: a stand-in for a failure (AIAIC's 503), not a recording of an answer
    const down = (p: string) =>
      aiaic.queue.push({ method: "GET", path: p, status: 503, body: { detail: "unavailable" } });
    const answer = (p: string, body: unknown) =>
      aiaic.queue.push({ method: "GET", path: p, status: 200, body });
    const page = (lang: Lang) =>
      mount(lang, () =>
        h(app.LotTrip, {
          lot: lot as never,
          data: { mine: none as never, cropNames: {}, districtNames: {} },
        }),
      );
    const mandis = (LOTREC.nearby.answer["mandis"] as Record<string, unknown>[]) ?? [];
    ok(mandis.length >= 2, "AIAIC's recorded list holds two mandis or more");
    for (const lang of ["en", "mr", "hi"] as const) {
      server.resetForTests();
      fresh();
      down(nearbyPath);
      down(wdraPath);
      const p = await page(lang);
      try {
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-open"]'), "ask for a vehicle");
        await settle(200);
        const failed = p.q('[data-testid="aiaic-lot-trip-ask-list-failed"]');
        ok(failed?.querySelector('[role="alert"]'), `${lang}: the failed read said as a problem`);
        ok(
          !p.q('[data-testid="aiaic-lot-trip-ask-no-place"]') &&
            !p.text().includes(words(lang, "aiaic.trip.lot.place_none")),
          `${lang}: never said as AIAIC's own list`,
        );
        const again = failed?.querySelector("button") ?? null;
        assert.equal(
          (again?.textContent ?? "").trim(),
          words(lang, "aiaic.retry"),
          `${lang}: with Try again`,
        );
        queue(LOTREC.nearby, "GET");
        queue(LOTREC.warehouses[lang], "GET");
        await tap(again, "Try again");
        await settle(300);
        ok(p.q('[data-testid="aiaic-lot-trip-ask-place-0"]'), `${lang}: the mandis read again`);
        ok(
          p.q('[data-testid="aiaic-lot-trip-ask-warehouses"]'),
          `${lang}: the warehouses read again`,
        );
        ok(!p.q('[data-testid="aiaic-lot-trip-ask-list-failed"]'), `${lang}: the problem gone`);
        assert.deepEqual(
          aiaic.sent.map((s) => s.method),
          ["GET", "GET", "GET", "GET"],
          `${lang}: each list asked once, then once again; nothing sent`,
        );
      } finally {
        await p.unmount();
      }
    }
    // AIAIC's own answer with no mandi (DERIVED in memory: its recorded list emptied): that line, and no problem card
    server.resetForTests();
    fresh();
    answer(nearbyPath, { ...LOTREC.nearby.answer, mandis: [], count: 0 });
    queue(LOTREC.warehouses.en, "GET");
    const empty = await page("en");
    try {
      await tap(empty.q('[data-testid="aiaic-lot-trip-ask-open"]'), "ask for a vehicle");
      await settle(200);
      ok(empty.q('[data-testid="aiaic-lot-trip-ask-no-place"]'), "AIAIC's empty list said as such");
      ok(!empty.q('[data-testid="aiaic-lot-trip-ask-list-failed"]'), "and no problem card");
    } finally {
      await empty.unmount();
    }
    // a place she chose stays hers when a read again fails; one AIAIC's newest list no longer holds holds her press
    const first = mandis[0] as { mandi: string; state: string; district_key: string };
    for (const what of ["fails", "drops it"] as const) {
      server.resetForTests();
      fresh();
      queue(LOTREC.nearby, "GET");
      queue(LOTREC.warehouses.en, "GET");
      const p = await page("en");
      try {
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-open"]'), "ask for a vehicle");
        await settle(200);
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-place-0"]'), "the first mandi");
        await tap(p.q('[data-testid="aiaic-lot-trip-ask-day-tomorrow"]'), "tomorrow");
        await settle(100);
        server.resetForTests();
        if (what === "fails") down(nearbyPath);
        // DERIVED in memory: AIAIC's recorded list without the mandi she chose
        else answer(nearbyPath, { ...LOTREC.nearby.answer, mandis: mandis.slice(1) });
        await act(async () => {
          await p.qc.refetchQueries({ queryKey: ["aiaic-lot-trip-mandis"] });
        });
        await settle(200);
        const shown = p.q('[data-testid="aiaic-lot-trip-ask-check-part-place"] dd');
        const held = p.q('[data-testid="aiaic-lot-trip-ask-check-held"]');
        if (what === "fails") {
          ok(
            (shown?.textContent ?? "").trim() !== "—" && !held,
            `a read again that failed keeps the place she chose: "${shown?.textContent ?? ""}"`,
          );
          queue(LOTREC.ask);
          await tap(p.q('[data-testid="aiaic-lot-trip-ask-check-press"]'), "Ask for this trip");
          await settle(200);
          const posts = aiaic.sent.filter((s) => s.method === "POST");
          assert.equal(posts.length, 1, "one request");
          assert.deepEqual(
            (posts[0]?.body as Record<string, unknown>)["to"],
            { kind: "mandi", name: first.mandi, state: first.state, district: first.district_key },
            "the mandi she chose, as AIAIC listed it",
          );
        } else {
          assert.equal(
            (held?.textContent ?? "").trim(),
            words("en", "aiaic.trip.lot.place_again"),
            "a place AIAIC's newest list no longer holds: her press held, said",
          );
          await tap(p.q('[data-testid="aiaic-lot-trip-ask-check-press"]'), "Ask for this trip");
          await settle(100);
          assert.equal(
            aiaic.sent.filter((s) => s.method === "POST").length,
            0,
            "nothing sent for a place AIAIC no longer lists",
          );
        }
      } finally {
        await p.unmount();
      }
    }
  });

  test("LT11 her It arrived is said as AIAIC answered it (the check's A3C-12, 3 Dec 2026): no pickup recorded yet (AIAIC's recorded `not_picked_up`), the delivery recorded already while her page was open (`already_delivered`: DERIVED in memory from AIAIC's recorded answer to her word said again, as AIAIC answers a first word once its team recorded the delivery: `already_said` taken out), and a reason her app holds no words for (DERIVED) as her word kept only, never a guess; Close takes her back from It arrived, from A problem on the road and from I handed it over, sending nothing (the check's A3C-04); in en, mr and hi", async () => {
    const trip = lotTripOf(LOTREC.assigned);
    const wordPath = `/farmer/trade/trips/${trip.trip_id}/word`;
    const again = LOTREC.again.answer;
    ok(
      again["why_not_recorded"] === "already_delivered" && again["already_said"] === true,
      "AIAIC's recorded answer to her word said again: the delivery recorded already",
    );
    const firstAfterTeam = Object.fromEntries(
      Object.entries(again).filter(([k]) => k !== "already_said"),
    );
    const cases = [
      ["not_picked_up", LOTREC.beforePickup.answer, "aiaic.trip.lot.arrived.word_only"],
      ["already_delivered", firstAfterTeam, "aiaic.trip.lot.arrived.already_delivered"],
      [
        "a reason AIAIC may add",
        { ...LOTREC.beforePickup.answer, why_not_recorded: "a_new_reason" },
        "aiaic.trip.lot.arrived.kept",
      ],
    ] as const;
    for (const lang of ["en", "mr", "hi"] as const)
      for (const [what, body, key] of cases) {
        fresh();
        aiaic.queue.push({ method: "POST", path: wordPath, status: 201, body });
        const c = await card(lang, trip);
        try {
          await tap(c.q('[data-testid="aiaic-trip-lot-arrived-open"]'), "It arrived");
          await tap(c.q('[data-testid="aiaic-trip-lot-check-press"]'), "Yes, it arrived");
          await settle(200);
          // the done note's line of what happens next, its title taken off: AIAIC's answer in her words, exactly
          const next = c.q('[data-testid="aiaic-trip-lot-done-next"]');
          const said = (next?.textContent ?? "")
            .replace(next?.querySelector("b")?.textContent ?? "", "")
            .trim();
          assert.equal(said, words(lang, key), `${lang} ${what}: said as AIAIC answered`);
          ok(
            !/a_new_reason|already_delivered|not_picked_up/.test(c.text()),
            `${lang} ${what}: never a code`,
          );
        } finally {
          await c.unmount();
        }
      }
    for (const lang of ["en", "mr", "hi"] as const) {
      fresh();
      const c = await card(lang, trip);
      try {
        await tap(c.q('[data-testid="aiaic-trip-lot-arrived-open"]'), "It arrived");
        const close = c.q('[data-testid="aiaic-trip-lot-close"]');
        assert.equal(
          (close?.textContent ?? "").trim(),
          words(lang, "aiaic.trip.ask.close"),
          `${lang}: Close, in her words`,
        );
        await tap(close, "Close");
        ok(
          c.q('[data-testid="aiaic-trip-lot-arrived-open"]') &&
            c.q('[data-testid="aiaic-trip-lot-problem-open"]') &&
            !c.q('[data-testid="aiaic-trip-lot-check"]'),
          `${lang}: back to the two choices`,
        );
        await tap(c.q('[data-testid="aiaic-trip-lot-problem-open"]'), "A problem on the road");
        await tap(c.q('[data-testid="aiaic-trip-lot-kind-delay"]'), "a delay");
        await tap(c.q('[data-testid="aiaic-trip-lot-close"]'), "Close");
        ok(c.q('[data-testid="aiaic-trip-lot-arrived-open"]'), `${lang}: back again`);
        await tap(c.q('[data-testid="aiaic-trip-lot-problem-open"]'), "A problem on the road");
        ok(
          !c.q('[data-testid="aiaic-trip-lot-check"]'),
          `${lang}: opened again, the kind chosen before is not kept`,
        );
        assert.equal(
          aiaic.sent.filter((s) => s.method === "POST").length,
          0,
          `${lang}: nothing sent`,
        );
      } finally {
        await c.unmount();
      }
      fresh();
      const d = await card(lang, tripOf(MINE.picked_up));
      try {
        await tap(d.q('[data-testid="aiaic-trip-handed-open"]'), "I handed it over");
        ok(d.q('[data-testid="aiaic-trip-handed-check"]'), `${lang}: its check`);
        await tap(d.q('[data-testid="aiaic-trip-handed-close"]'), "Close");
        ok(
          d.q('[data-testid="aiaic-trip-handed-open"]') &&
            !d.q('[data-testid="aiaic-trip-handed-check"]'),
          `${lang}: I handed it over closed again`,
        );
        assert.equal(
          aiaic.sent.filter((s) => s.method === "POST").length,
          0,
          `${lang}: nothing sent`,
        );
      } finally {
        await d.unmount();
      }
    }
  });

  test("LT12 her trip card marks a mandi's and a warehouse's own name as the English it is (lang en, never translated) on its route line, so her phone's speech and a screen reader read it as English, never as Marathi or Hindi (the check's A3C-10, 3 Dec 2026); the line's words unchanged; her district in her language stays unmarked; from AIAIC's recording of her lot's trips to a warehouse and to a mandi, in en, mr and hi", async () => {
    const held = server.mineForBrowser(LOTREC.offerHeld.answer) as {
      trips?: ReturnType<typeof tripOf>[];
    };
    const lotTrips = (held.trips ?? []).filter((x) => x.for === "lot");
    const toHouse = lotTrips.find((x) => x.to.kind === "warehouse");
    const toMandi = lotTrips.find((x) => x.to.kind === "mandi");
    ok(toHouse && toMandi, "AIAIC's recording holds her lot's trips to a warehouse and to a mandi");
    for (const lang of ["en", "mr", "hi"] as const)
      for (const t of [toHouse, toMandi]) {
        const c = await card(lang, t);
        try {
          const route = c.q('[data-testid="aiaic-trip-route"]');
          ok(route, `${lang} ${t.to.kind}: the route line`);
          const name = t.to.name ?? "";
          const marked = [...route.querySelectorAll('[lang="en"][translate="no"]')].map(
            (x) => x.textContent,
          );
          assert.deepEqual(
            marked,
            [name],
            `${lang} ${t.to.kind}: its own name marked as English, and nothing else`,
          );
          const from = t.from.names?.[lang] ?? t.from.names?.en ?? t.from.district ?? "";
          assert.equal(
            route.textContent,
            fill(lang, "aiaic.trip.route", {
              from,
              to: name,
              day: app.trade.dayOf(t.wanted_on),
            }),
            `${lang} ${t.to.kind}: the line's words`,
          );
          if (lang !== "en")
            ok(
              !/[A-Za-z]{2,}/.test((route.textContent ?? "").replace(name, "")),
              `${lang} ${t.to.kind}: no English word on the line but the marked name`,
            );
        } finally {
          await c.unmount();
        }
      }
  });

  test("LT13 her lot's trip words name its place as it may be, a mandi or a warehouse (the check's A3C-03, 3 Dec 2026: since her ask offers WDRA warehouses, its opening line and It arrived's check said a mandi on every lot trip): the ask's opening names both; It arrived's check names neither; in en, mr and hi", () => {
    const MANDI = { en: /\bmandi\b/i, mr: /बाजार/, hi: /मंडी/ };
    const HOUSE = { en: /\bwarehouse\b/i, mr: /गोदाम/, hi: /गोदाम/ };
    for (const lang of ["en", "mr", "hi"] as const) {
      const open = words(lang, "aiaic.trip.lot.ask_open");
      ok(
        MANDI[lang].test(open) && HOUSE[lang].test(open),
        `${lang}: the ask names a mandi and a warehouse: "${open}"`,
      );
      const arrived = words(lang, "aiaic.trip.lot.arrived.ask");
      ok(
        !MANDI[lang].test(arrived) && !HOUSE[lang].test(arrived),
        `${lang}: It arrived's check names neither: "${arrived}"`,
      );
    }
  });

  test("P1 her privacy page says what her trip's Pay asks and where it goes (the check's A2b-02): a phone number only to pay for a real trip, typed once at Pay after AIAIC's sentence, sent through Annapoorna's server to AIAIC, given to Cashfree for that payment and kept by neither app; a practice trip asks none; what the transporter sees of her trip, never her name or number; no line says the app asks for no phone number; the one phone box of her AIAIC screens is the trip's; the page's own date", async () => {
    const APP_DIR = path.join(here, "..");
    const page = fs
      .readFileSync(path.join(APP_DIR, "src", "content", "policies", "privacy.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    ok(
      !/the app asks for no phone number/.test(page),
      "no line says the app asks for no phone number",
    );
    const lines = page.split("\n");
    const screens = lines.find((l) => l.startsWith("- On the screens connected to AIAIC")) ?? "";
    ok(
      screens.includes("asks for a phone number only to pay for a real trip"),
      "her screens' line: a phone only for a real trip's payment",
    );
    ok(screens.includes("never for an Aadhaar number"), "and never an Aadhaar number");
    const trip = lines.find((l) => l.startsWith("- **Transport AIAIC arranges**"));
    ok(trip, "her page's trip paragraph");
    for (const part of [
      "typed by you once, on the Pay step, after AIAIC's sentence about it",
      "through Annapoorna's server to AIAIC, which gives it to Cashfree for that payment",
      "Neither Annapoorna nor AIAIC keeps it",
      "Cashfree keeps it under its own privacy policy",
      "A practice trip asks for no phone number",
      "**What the transporter sees:**",
      "never your name or phone number",
    ])
      ok(trip.includes(part), `her trip paragraph says: ${part}`);
    // her page says it as her app does it: the phone boxes of her AIAIC screens are a real trip's Pay (TripSteps.tsx) and,
    // since 4 Dec 2026 (lane A4), her contact choice's (B) on her sale (ContactCard.tsx; its paragraph held by the contact
    // suite's C13)
    const dir = path.join(APP_DIR, "src", "components", "farm", "aiaic");
    const tel = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".tsx"))
      .filter((f) => /type: "tel"|type="tel"/.test(fs.readFileSync(path.join(dir, f), "utf-8")));
    assert.deepEqual(
      tel,
      ["ContactCard.tsx", "TripSteps.tsx"],
      "the phone boxes of her AIAIC screens",
    );
    const business = fs.readFileSync(path.join(APP_DIR, "src", "lib", "business.ts"), "utf-8");
    ok(
      business.includes('PAGE_UPDATED = { privacy: "2 January 2027" }'),
      "the page's own date: its words changed last with push 13 (her crop photo with her lot), live on 2 January 2027",
    );
  });

  test("P2 her privacy page says what lane A3 adds to her records (the check's A3C-09, 3 Dec 2026), each inside its own item: her lot's own trip (asked on her lot's page: the lot, the mandi or WDRA-registered warehouse, the day; her It arrived and a problem on the road with its kind), her It reached me (kept as her own word with its day, only while AIAIC's team allows it, never checked with her bank, moving no money), and the version of the listing sentence kept with each lot; the page's own date moved with its words", () => {
    const APP_DIR = path.join(here, "..");
    const page = fs
      .readFileSync(path.join(APP_DIR, "src", "content", "policies", "privacy.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    const lines = page.split("\n");
    const item = (lead: string) => lines.find((l) => l.startsWith(`- **${lead}`)) ?? "";
    const trip = item("Transport AIAIC arranges");
    for (const part of [
      "or on your lot's page, for a lot of yours",
      "for a lot: the lot, the mandi or WDRA-registered warehouse it goes to, and the day",
      "on your lot's trip your \"It arrived\" and a problem on the road you tell AIAIC's team (with its kind)",
    ])
      ok(trip.includes(part), `her trip item says: ${part}`);
    const money = item("Where AIAIC sends your money");
    for (const part of [
      '**Your "It reached me":**',
      "only while AIAIC's team allows it",
      "as your own word, with its day",
      "never checks it with your bank",
      "it moves no money",
    ])
      ok(money.includes(part), `her money item says: ${part}`);
    ok(
      item("Signed in,").includes(
        'each with the version of the "By listing, you agree" sentence you were shown when you listed it',
      ),
      "her listings item says the listing sentence's version kept with each lot",
    );
    const business = fs.readFileSync(path.join(APP_DIR, "src", "lib", "business.ts"), "utf-8");
    ok(
      business.includes('PAGE_UPDATED = { privacy: "2 January 2027" }'),
      "the page's own date moved with its words (3 December 2026, lane A4's 4 December 2026, lane PL-ANN's 9 December 2026, lane LOC-ANN's 14 December 2026, push 3's 17 December 2026, then push 13's 2 January 2027, the day its words went live)",
    );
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
      aiaic.queue.length = 0;
      aiaic.sent.length = 0;
      scan.read.length = 0;
      try {
        await (around ? around(t.run) : t.run());
        assert.deepEqual(unansweredCalls(), [], "no server function this suite does not answer");
        assert.deepEqual(
          outside,
          [],
          "nothing left this machine, and every request had its answer",
        );
        assert.deepEqual(aiaic.queue, [], "every answer queued was asked for");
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
