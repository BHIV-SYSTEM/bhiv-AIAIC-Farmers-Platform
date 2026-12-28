/**
 * HER LOCATION, HELD (push 3, lane LOC-ANN, 14 Dec 2026; the owner's word of 9 Dec 2026 and his rule for the button of
 * 10 Dec 2026; AIAIC_BACKEND_CONTRACT.md sections 45 and 46; the legal read's RC-01, RC-02, RC-07, RC-08, RC-10, RC-11,
 * RC-12 and RC-32; lane LOC-WEB's check, F-01 to F-08).
 *
 * Run:  npx tsx tests/aiaic_location_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=L1,L2 runs only the tests whose names start so), from farmer-s-friend-dashboard-main/.
 *
 * - L1-L4, HER SERVER (`aiaic-trade.server.ts`, `aiaic-trade.functions.ts`): RC-32's address rule (nothing asked of an
 *   address her sign-in may not go to); her point only in a request's body, never a device id (F-03); every server
 *   function that can carry a point or a start a POST (RC-07); AIAIC's status and notice read as they come.
 * - L5-L6, THE PURE RULES (`aiaic-location.ts`, `my-location.ts`, `farm-storage.ts`): the browser's mildest question,
 *   her point rounded before anything sees it, AIAIC's answers read field by field (tests/fixtures/aiaic/location_*,
 *   byte for byte AIAIC's: her storage suite's S45 holds them to their manifest; SYNTHETIC, never shown to a farmer);
 *   her phone's kept place counted from its last use (F-02); her searches, the Indian day only (F-01).
 * - L7-L15, THE BUTTON (`StartFromPhoto.tsx` on `/ask`), mounted in jsdom at 360 px, her server functions answered by this
 *   suite with AIAIC's samples: six ways a press ends; the keep box again under a changed notice (F-05); one failure in
 *   English, Marathi and Hindi; her form filled through its own setters, a part not found left empty with one line, the
 *   focus on the first empty field.
 * - L16-L17, HER KEPT PLACE (`KeptPlace.tsx`): RC-08's sweep at every start of her app (F-08); her kept place where she
 *   sees it, "Forget my location" and her agreements (RC-08, RC-15), a guest's and an account's, in three languages.
 * - L18, HER TRIP FROM HER LOCATION (`TransportCostCard.tsx`, `TripStart.tsx`): the point she confirmed, her account's
 *   kept place or her phone's copy as the start, each said as whose it is (F-04), with Change; a refused start let go
 *   and said; too near said; her phone's copy under a changed notice: the keep box again (F-05).
 * - L22-L24, THE ONE CHECK'S FINDINGS (14 Dec 2026, CK-F1 to CK-F6): AIAIC's produce line beside every crop the button
 *   names (fill, ask and suggest; none with leave, none when AIAIC sends none); the button, and every line that tells her
 *   to press it, only on a secure page while AIAIC's status (and its keep) is on; the point she confirmed let go at a new
 *   press, "Back to the form" and "Try again", given to the advice her form asks for the place she confirmed, starting
 *   only that advice's trips (`/result`, `/advice/<service>`), and let go when she leaves them (L7: never on her phone).
 * - L25-L26, LANE LOC-DESIGN'S REVIEW (14 Dec 2026): every spinner, pulse and slide in her location parts waits for
 *   `motion-safe:` (A1, A3); her account menu's place on her screen, as wide as its lines need (A4); and the same
 *   review's parts of L7 (each step drawn anew with her kit's slide, a choice's sources joined with "; ") and of L15
 *   (both found: the focus on the district field, now filled).
 * - L27-L28, LANE LOC-DESIGN'S ONE CHECK (16 Dec 2026): a status within a step moves nothing, her browser's answer, her
 *   place and her photo's check each held while the step's part is read (F-04); her trip card meets the floor: its lists
 *   keep her kit's focus ring, "How this was worked out" and the map's zoom buttons are 44 px (F-07). L25 reads every
 *   `animate-` class, an arbitrary one included, and any variant before it (F-05).
 *
 * NOTHING LEAVES THIS MACHINE: the only server any call reaches is this suite's stand-in on 127.0.0.1; every other
 * connection and `fetch` is refused and kept, and a test that met one fails (L1 meets two on purpose, and says so). No
 * account, token, point or photo here is a real one.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
process.env["NODE_ENV"] = "test";
delete process.env["PLANT_BASE_URL"];
delete process.env["AIAIC_FARMER_APP_KEY"];

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, "..", "src");
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_location_suite";

const ok: (value: unknown, message: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message);
};

/** Nothing drawn there. A boolean check: Node 22's strict equal, given a message, still diffs its two values, and on a
 * jsdom element (its React fiber links reach the whole page) that diff dies and the failure's message is lost. */
const none = (el: Element | null | undefined, message: string) => {
  assert.equal(el === null || el === undefined, true, message);
};

// ------------------------------------------------------------------------------- the guard: nothing leaves

let standinPort = -1;
const outside: string[] = [];
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function guarded(this: net.Socket, ...args: unknown[]) {
  const first = Array.isArray(args[0]) ? (args[0] as unknown[])[0] : args[0];
  const o = typeof first === "object" && first !== null ? (first as Record<string, unknown>) : null;
  const pipe =
    (o !== null && typeof o["path"] === "string") ||
    (typeof first === "string" && Number.isNaN(Number(first)));
  const port = o ? Number(o["port"]) : Number(first);
  const host = o ? String(o["host"] ?? "") : String(args[1] ?? "");
  if (pipe || (port === standinPort && host === "127.0.0.1"))
    return (connect as (...a: unknown[]) => net.Socket).apply(this, args);
  outside.push(`a connection to ${host}:${port}`);
  process.nextTick(() => this.destroy(new Error("refused by the suite's guard")));
  return this;
} as typeof net.Socket.prototype.connect;
const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const href = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const url = new URL(href);
  if (url.hostname === "127.0.0.1" && Number(url.port) === standinPort)
    return realFetch(input, init);
  outside.push(`fetch ${href}`);
  throw new TypeError("refused by the suite's guard");
}) as typeof fetch;
const rejections: string[] = [];
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------------------------- the runner

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];
const tests: { name: string; run: () => void | Promise<void> }[] = [];
const only = (process.env["AIAIC_TEST_ONLY"] ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
function test(name: string, run: () => void | Promise<void>) {
  if (only.length && !only.some((o) => name.startsWith(o + " "))) return;
  tests.push({ name, run });
}

type Lang = "en" | "mr" | "hi";
const LANGS: Lang[] = ["en", "mr", "hi"];
const LATIN = /[A-Za-z]/;
const rec = (v: unknown) => v as Record<string, unknown>;
const sourceOf = (rel: string) => fs.readFileSync(path.join(SRC, ...rel.split("/")), "utf-8");

type Sample = {
  status?: number;
  _recorded?: { status?: number };
  answer: Record<string, unknown>;
  request?: Record<string, unknown>;
};
/** A location sample, or AIAIC's plant answer: recorded live since R (16 Dec 2026, lane PL-R), as `plant_one_*.json`. */
const sample = (name: string): Sample =>
  JSON.parse(
    fs.readFileSync(
      path.join(FIXTURES, name.startsWith("plant_one_") ? `${name}.json` : `${name}.sample.json`),
      "utf-8",
    ),
  ) as Sample;
const answerOf = (name: string) =>
  JSON.parse(JSON.stringify(sample(name).answer)) as Record<string, unknown>;

// ------------------------------------------------------------------------------------------- the stand-in

type Planned = { status: number; body?: unknown };
type Heard = {
  method: string;
  path: string;
  query: string;
  headers: http.IncomingHttpHeaders;
  body: unknown;
};
const standin = { url: "", heard: [] as Heard[], plan: [] as Planned[], unplanned: [] as string[] };
async function startStandin(): Promise<http.Server> {
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const u = new URL(req.url ?? "/", "http://127.0.0.1");
      const text = Buffer.concat(chunks).toString("utf-8");
      let body: unknown = null;
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        body = text;
      }
      standin.heard.push({
        method: req.method ?? "",
        path: u.pathname,
        query: u.search,
        headers: req.headers,
        body,
      });
      const planned = standin.plan.shift();
      if (!planned) {
        standin.unplanned.push(`${req.method} ${u.pathname}`);
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ detail: "the stand-in had no answer planned" }));
        return;
      }
      res.writeHead(planned.status, { "content-type": "application/json" });
      res.end(JSON.stringify(planned.body ?? null));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  standinPort = (server.address() as AddressInfo).port;
  standin.url = `http://127.0.0.1:${standinPort}`;
  return server;
}
function aiaicAt(url: string) {
  process.env["AIAIC_BASE_URL"] = url;
  standin.heard.length = 0;
  standin.plan.length = 0;
  standin.unplanned.length = 0;
}

// ------------------------------------------------------------------------------------------- the photo

const PHOTO_BYTES = Uint8Array.from([
  0xff,
  0xd8,
  0xff,
  0xe0,
  ...Array.from({ length: 600 }, (_, i) => (i * 37 + 11) % 256),
  0xff,
  0xd9,
]);
const NOTICE_VERSION = "n-995e5b592cfd";
const SIGNED_IN = {
  token: "eyJ.this-suite.token-of-no-account",
  username: "practice-farmer",
  displayName: null,
  expiresAt: Date.now() + 3_600_000,
};

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const router = await import("@tanstack/react-router");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  const server = await import("../src/lib/aiaic-trade.server");
  const fns = await import("../src/lib/aiaic-trade.functions");
  const plantFns = await import("../src/lib/plant.functions");
  const places = await import("../src/lib/places.functions");
  const catalog = await import("../src/lib/catalog.functions");
  const account = await import("../src/lib/aiaic-account.functions");
  const identity = await import("../src/lib/aiaic-identity.server");
  const loc = await import("../src/lib/aiaic-location");
  const my = await import("../src/lib/my-location");
  const storage = await import("../src/lib/farm-storage");
  const business = await import("../src/lib/business");
  const reader = await import("../src/lib/plant-answer");
  const button = await import("../src/components/farm/location/StartFromPhoto");
  const pick = await import("../src/components/farm/PhotoPick");
  const policy = await import("../src/lib/policy-text");
  const kept = await import("../src/components/farm/location/KeptPlace");
  const card = await import("../src/components/farm/aiaic/TransportCostCard");
  const routeMap = await import("../src/components/farm/aiaic/route-map");
  const scope = await import("../src/components/farm/location/HeldPointScope");
  const { Route: AskRoute } = await import("../src/routes/ask");
  return {
    React,
    createRoot,
    router,
    QueryClient,
    QueryClientProvider,
    runWithStartContext,
    DICTS,
    I18nProvider,
    server,
    fns,
    plantFns,
    places,
    catalog,
    account,
    identity,
    loc,
    my,
    storage,
    business,
    reader,
    button,
    pick,
    policy,
    kept,
    card,
    routeMap,
    scope,
    AskRoute,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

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
}

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, server, loc, my, storage, identity } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string, vars: Record<string, string> = {}) => {
    const w = DICTS[lang][key];
    ok(typeof w === "string" && w.length > 0, `${key} [${lang}] is one of her words`);
    return Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(v), w as string);
  };
  const fields = (lang: Lang) => app.business.noticeFields(words(lang, "aiaic.location.privacy"));

  // ============================================================================ L1-L4: her server

  const POINT = {
    lat: 20.08,
    lon: 74.107,
    accuracy_m: 12,
    notice_version: NOTICE_VERSION,
    lang: "en" as const,
    purpose: "use_once" as const,
  };
  const START = { kind: "point" as const, ...POINT };
  const ESTIMATE = {
    mandi: "Lasalgaon",
    quantity_q: 10,
    district: "nashik",
    state: "maharashtra",
    from_place: "farm" as const,
  };

  test("L1 RC-32: under an address her sign-in may not go to (plain http to a public address), her server asks nothing about her location: the status is off with its own reason, her press and her trips' starts are refused by name, and no request is made; over https, and over plain http to host.docker.internal, the call is sent", async () => {
    aiaicAt("http://203.0.113.10:8017");
    const st = await server.locateStatus();
    ok(st.ok, "the status answers");
    assert.equal(st.data.enabled, false, "off");
    assert.equal(st.data.why_not, "aiaic_location_needs_https", "its own reason");
    const lo = await server.locate(POINT);
    ok(!lo.ok && lo.problem.code === "aiaic_location_needs_https", "her press refused by name");
    const est = await server.transportEstimate(ESTIMATE, START);
    ok(!est.ok && est.problem.code === "aiaic_location_needs_https", "her trip's start refused");
    const kept = await server.storageVerdict(
      { crop: "onion", district: "nashik", state: "maharashtra", lang: "en" },
      { kind: "kept" },
    );
    ok(!kept.ok && kept.problem.code === "aiaic_location_needs_https", "her kept start refused");
    assert.deepEqual(outside, [], "no request at all");
    assert.equal(standin.heard.length, 0, "nothing reached any server");
    for (const base of ["https://aiaic.example.invalid", "http://host.docker.internal:8017"]) {
      aiaicAt(base);
      outside.length = 0;
      await server.locateStatus();
      ok(
        outside.some((o) => o.startsWith(`fetch ${base}/places/locate/status`)),
        `${base}: the status is asked (refused here by the suite's guard: nothing left) (${outside.join("; ")})`,
      );
      outside.length = 0;
    }
  });

  test("L2 AIAIC's status and notice read as they come: on only with enabled true and a notice version; off, keep off and every field kept; the notice in her language, every slot it names one this app fills (else none: `{{` is never shown)", async () => {
    aiaicAt(standin.url);
    for (const [name, enabled, keep] of [
      ["location_status_on", true, true],
      ["location_status_off", false, null],
      ["location_status_keep_off", true, false],
    ] as const) {
      standin.plan.push({ status: 200, body: answerOf(name) });
      const st = await server.locateStatus();
      ok(st.ok, `${name}: answered`);
      assert.equal(st.data.enabled, enabled, `${name}: enabled`);
      if (enabled) {
        assert.equal(st.data.notice_version, NOTICE_VERSION, `${name}: the version`);
        assert.equal(st.data.decimals, 3, `${name}: 3 decimals`);
        assert.equal(st.data.keep_enabled, keep, `${name}: keep`);
      } else assert.equal(st.data.why_not, "live_location_off", `${name}: its reason`);
      const heard = standin.heard.at(-1);
      ok(heard, `${name}: a call`);
      assert.equal(
        `${heard.method} ${heard.path}`,
        "GET /places/locate/status",
        `${name}: the route`,
      );
      assert.equal(heard.headers["authorization"], undefined, `${name}: nobody named`);
      assert.equal(heard.headers["x-aiaic-guest"], undefined, `${name}: no device`);
    }
    // a status that says enabled without a version is off
    const noVersion = answerOf("location_status_on");
    delete rec(noVersion["live_location"])["notice_version"];
    assert.equal(loc.locateStatusOf(noVersion).enabled, false, "no version: off");
    for (const lang of LANGS) {
      standin.plan.push({ status: 200, body: answerOf(`location_notice_${lang}`) });
      const n = await server.locateNotice(lang);
      ok(n.ok, `${lang}: the notice answers`);
      assert.equal(standin.heard.at(-1)?.query, `?lang=${lang}`, `${lang}: asked in her language`);
      const notice = loc.noticeOf(n.data, fields(lang));
      ok(notice, `${lang}: a notice this app fills whole`);
      assert.equal(notice.notice_version, NOTICE_VERSION, `${lang}: its version`);
      const less = { ...fields(lang) };
      delete less["grievance_officer_email"];
      assert.equal(
        loc.noticeOf(n.data, less),
        null,
        `${lang}: a slot this app does not fill: none`,
      );
    }
  });

  test("L3 her point only in a request's body, never a device id (F-03, RC-02): her press is POST /places/locate with exactly her rounded point, the notice's version, the language shown and the purpose, as a guest and signed in (her token); her trips' starts POST the same parameters with `start` (her point, or kind kept); without a start the reads are as before (GET, no point)", async () => {
    aiaicAt(standin.url);
    const keysOf = (b: unknown) => Object.keys(rec(b)).sort();
    for (const signed of [false, true]) {
      identity.sessionForTests(signed ? SIGNED_IN : null);
      try {
        standin.plan.push({ status: 200, body: answerOf("location_locate_agree_farmer_en") });
        const r = await server.locate(POINT);
        ok(r.ok, "answered");
        const heard = standin.heard.at(-1);
        ok(heard, "a call");
        assert.equal(
          `${heard.method} ${heard.path}${heard.query}`,
          "POST /places/locate",
          "a POST, no query",
        );
        assert.deepEqual(
          keysOf(heard.body),
          ["accuracy_m", "lang", "lat", "lon", "notice_version", "purpose"],
          "exactly these fields",
        );
        assert.equal(rec(heard.body)["lat"], 20.08, "her point as sent");
        assert.equal(
          heard.headers["authorization"],
          signed ? `Bearer ${SIGNED_IN.token}` : undefined,
          "her token only signed in",
        );
      } finally {
        identity.sessionForTests(undefined);
      }
    }
    standin.plan.push({ status: 200, body: answerOf("location_estimate_from_point_farmer_en") });
    await server.transportEstimate(ESTIMATE, START);
    let heard = standin.heard.at(-1);
    ok(heard, "the estimate was asked");
    assert.equal(
      `${heard.method} ${heard.path}${heard.query}`,
      "POST /transport/estimate",
      "a POST",
    );
    assert.deepEqual(
      rec(heard.body)["start"],
      {
        kind: "point",
        lat: 20.08,
        lon: 74.107,
        accuracy_m: 12,
        notice_version: NOTICE_VERSION,
        lang: "en",
        purpose: "use_once",
      },
      "her start, no device id",
    );
    assert.equal(rec(heard.body)["mandi"], "Lasalgaon", "the same parameters");
    standin.plan.push({ status: 200, body: answerOf("location_nearby_from_point_farmer_en") });
    await server.nearbyMandis({ district: "nashik", state: "mh", limit: 5 }, { kind: "kept" });
    heard = standin.heard.at(-1);
    ok(heard, "the nearby mandis were asked");
    assert.equal(`${heard.method} ${heard.path}`, "POST /transport/nearby-mandis", "a POST");
    assert.deepEqual(rec(heard.body)["start"], { kind: "kept" }, "her kept place");
    standin.plan.push({
      status: 200,
      body: answerOf("location_storage_verdict_from_kept_operator"),
    });
    await server.storageVerdict(
      { crop: "onion", district: "nashik", state: "maharashtra", lang: "en" },
      START,
    );
    heard = standin.heard.at(-1);
    ok(heard, "the verdict was asked");
    assert.equal(`${heard.method} ${heard.path}`, "POST /storage/verdict", "a POST");
    for (const h0 of standin.heard)
      ok(
        !JSON.stringify(h0.body ?? {}).includes("device_id"),
        `${h0.path}: no device id in a body`,
      );
    standin.plan.push({ status: 200, body: answerOf("location_estimate_from_kept_farmer") });
    await server.transportEstimate({ ...ESTIMATE, mandi: "Pimpalgaon" });
    heard = standin.heard.at(-1);
    ok(heard, "the plain estimate was asked");
    assert.equal(heard.method, "GET", "no start: a GET as before");
    ok(!/lat=|lon=|start=/.test(heard.query), "no point in the address");
  });

  test("L4 RC-07: every server function that can carry her point or a start is a POST, and no GET function's input names a point or a start", () => {
    const files = fs.readdirSync(path.join(SRC, "lib")).filter((f) => f.endsWith(".functions.ts"));
    const POINTY = /\b(lat|lon|accuracy_m|start|tripStart)\b/;
    let gets = 0;
    for (const f of files) {
      const code = sourceOf(`lib/${f}`);
      const parts = code.split(/\nexport const /).slice(1);
      for (const part of parts) {
        const name = part.split(/\s/)[0] ?? "";
        const m = /createServerFn\(\{\s*method:\s*"(GET|POST)"/.exec(part);
        if (!m) continue;
        const body = part.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
        const validator = /\.validator\(([\s\S]*?)\)\s*\.handler/.exec(body)?.[1] ?? "";
        if (m[1] === "GET") {
          gets += 1;
          ok(!POINTY.test(validator), `${f} ${name}: a GET whose input names a point or a start`);
        }
      }
    }
    ok(gets > 10, `the GET functions were read (${gets})`);
    const fns = sourceOf("lib/aiaic-trade.functions.ts");
    for (const name of [
      "locateMe",
      "keepMyLocation",
      "keepPlaceOnPhone",
      "endPlaceOnPhone",
      "readMyLocation",
      "forgetMyLocation",
      "getTransportEstimate",
      "getStorageVerdict",
      "getNearbyMandis",
    ])
      ok(
        new RegExp(`export const ${name} = createServerFn\\(\\{ method: "POST" \\}\\)`).test(fns),
        `${name} is a POST`,
      );
  });

  // ============================================================================ L5-L6: the pure rules

  test("L5 the browser's mildest question, her point rounded before anything sees it, and AIAIC's answers read field by field: each refusal said for what it means for her, the buttons' words exactly AIAIC's", async () => {
    assert.deepEqual(
      { ...my.GEO_OPTIONS },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 300_000 },
      "D5",
    );
    assert.equal(my.roundTo(20.08049, 3), 20.08, "3 decimals");
    assert.equal(my.roundTo(74.10751, 3), 74.108, "3 decimals up");
    assert.equal(my.roundTo(20.08049, 9), 20.08, "a number of decimals AIAIC never names: 3");
    assert.equal(my.failureOf({ code: 1 }), "not_shared", "1");
    assert.equal(my.failureOf({ code: 3 }), "too_long", "3");
    assert.equal(my.failureOf({ code: 2 }), "could_not_tell", "2");
    // her phone's answer rounded before it is given to anyone; one question only
    const asked: PositionOptions[] = [];
    geo.answer = { lat: 20.0804912, lon: 74.1075123, accuracy: 12.6 };
    geo.asked = asked;
    const got = await my.askBrowser(3);
    ok(got.ok, "a point");
    assert.deepEqual(
      got.point,
      { lat: 20.08, lon: 74.108, accuracy_m: 13 },
      "rounded on her phone",
    );
    assert.equal(asked.length, 1, "asked once");
    assert.deepEqual({ ...asked[0] }, { ...my.GEO_OPTIONS }, "with D5's options");
    geo.answer = { code: 1 };
    const no = await my.askBrowser(3);
    ok(!no.ok && no.why === "not_shared", "her no");
    Object.defineProperty(window, "isSecureContext", { value: false, configurable: true });
    try {
      assert.equal(my.canAsk(), false, "an insecure page cannot ask");
      const not = await my.askBrowser(3);
      ok(!not.ok && not.why === "cannot_ask", "nothing asked");
      assert.equal(asked.length, 2, "the browser was not asked");
    } finally {
      Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
    }
    // AIAIC's answers
    const agree = loc.locateAnswerOf(answerOf("location_locate_agree_farmer_en"));
    ok(agree, "agree");
    assert.deepEqual(
      [agree.preselected?.district_key, agree.preselected?.taluka],
      ["sindhudurg", "Kudal"],
      "both readings agree: pre-selected",
    );
    assert.equal(agree.attribution?.length, 2, "the attribution kept");
    const coarse = loc.locateAnswerOf(answerOf("location_locate_coarse_farmer_en"));
    assert.equal(coarse?.preselected?.taluka ?? null, null, "coarse: no taluka pre-selected (D6)");
    const differ = loc.locateAnswerOf(answerOf("location_locate_differ_farmer_en"));
    assert.equal(differ?.preselected ?? null, null, "the readings differ: nothing pre-selected");
    const out = loc.locateAnswerOf(answerOf("location_locate_outside_farmer_en"));
    assert.equal(loc.estateOfLocate(out?.state), null, "outside both states");
    assert.equal(out?.choices.districts.length, 0, "no district offered");
    assert.equal(loc.estateOfLocate("madhya pradesh"), "mp", "mp");
    // a refusal said for what it means for her
    assert.equal(loc.placeWhyOf("aiaic_location_needs_https"), "not_sent", "RC-32");
    assert.equal(loc.placeWhyOf("point_not_valid"), "could_not_tell", "a point not read");
    for (const code of loc.LOCATE_REFUSALS.filter((c) => c !== "point_not_valid"))
      assert.equal(loc.placeWhyOf(code), "unavailable", `${code}: not available now`);
    assert.equal(loc.cropWhyOf("too_large"), "too_large", "too large");
    assert.equal(loc.cropWhyOf("not_readable"), "unreadable", "not readable");
    assert.equal(loc.cropWhyOf("unreachable"), "off", "not reached: not available now");
    // RC-11: the buttons' words, exactly AIAIC's, and her dictionaries' "I will choose myself" the same
    for (const lang of LANGS) {
      const served = rec(answerOf(`location_notice_${lang}`)["buttons"]);
      for (const [k, v] of Object.entries(loc.NOTICE_BUTTON_WORDS[lang]))
        assert.equal(served[k], v, `${lang} ${k}: AIAIC's words`);
      assert.equal(
        words(lang, "aiaic.location.choose_myself"),
        loc.NOTICE_BUTTON_WORDS[lang]["choose_myself"],
        `${lang}: her "I will choose myself" is AIAIC's`,
      );
    }
    // F-04: whose location a start names
    assert.equal(loc.whoseOf({ kind: "kept" }, false), "kept", "her kept place");
    assert.equal(loc.whoseOf(START, false), "phone", "this phone's");
    assert.equal(loc.whoseOf(START, true), "kept", "her phone's kept copy");
    assert.equal(loc.whoseOf(null, false), null, "no start");
  });

  test("L6 her phone's kept place counted from its last use, never from the day it was kept (F-02), and her searches kept by India's day only, ten within thirty days, each her own (F-01)", () => {
    window.localStorage.clear();
    const day = (iso: string) => Date.parse(iso);
    const place = {
      lat: 16.13,
      lon: 73.68,
      state: "mh" as const,
      district: "sindhudurg",
      taluka: "Kudal",
      notice_version: NOTICE_VERSION,
    };
    // kept 400 days ago, used 10 days ago: kept
    ok(storage.writePhonePlace(place, day("2025-11-09T06:00:00Z")), "written");
    // used in between (each use moves its last-used day), last 10 days ago
    storage.touchPhonePlace(day("2026-06-01T06:00:00Z"));
    storage.touchPhonePlace(day("2026-12-04T06:00:00Z"));
    let r = storage.readPhonePlace(365, day("2026-12-14T06:00:00Z"));
    ok(r.place && !r.expired, "used 10 days ago: kept, though kept 400 days ago");
    assert.equal(r.place.kept_on, "2025-11-09", "kept on");
    assert.equal(r.place.last_used_on, "2026-12-04", "last used");
    // unused for 380 days: gone
    window.localStorage.clear();
    storage.writePhonePlace(place, day("2025-11-29T06:00:00Z"));
    r = storage.readPhonePlace(365, day("2026-12-14T06:00:00Z"));
    ok(!r.place && r.expired, "unused 380 days: gone");
    assert.equal(window.localStorage.getItem("aiaic.location"), null, "and off her phone");
    // her searches: kept only for her account; a guest's answer keeps nothing (the owner's default of 14 Dec 2026, data
    // minimisation; push 3's audit, AUD-12), and a guest's search kept before goes at the next read
    window.localStorage.clear();
    const at = day("2026-12-13T20:00:00Z"); // 01:30 on 14 Dec in India
    storage.keepSearch(null, { crop: "onion", region: "nashik", state: "mh" }, at);
    assert.equal(
      window.localStorage.getItem("aiaic.searches"),
      null,
      "a guest's answer keeps nothing",
    );
    assert.equal(storage.readSearches(null, at).length, 0, "nothing offered to a guest");
    const before = {
      who: null,
      crop: "grape",
      region: "nashik",
      taluka: null,
      state: "mh",
      day: "2026-12-13",
    };
    window.localStorage.setItem("aiaic.searches", JSON.stringify([before]));
    assert.equal(
      storage.readSearches("0123456789abcdef", at).length,
      0,
      "a guest's old search is no one's",
    );
    assert.equal(window.localStorage.getItem("aiaic.searches"), null, "and it goes at the read");
    storage.keepSearch("0123456789abcdef", { crop: "onion", region: "nashik", state: "mh" }, at);
    const one = storage.readSearches("0123456789abcdef", at)[0];
    ok(one, "kept");
    assert.equal(one.day, "2026-12-14", "India's day");
    ok(
      !/T\d{2}|\d{2}:\d{2}/.test(window.localStorage.getItem("aiaic.searches") ?? ""),
      "no moment of the day",
    );
    for (let i = 0; i < 12; i += 1)
      storage.keepSearch(
        "0123456789abcdef",
        { crop: `crop${"abcdefghijkl"[i]}`, region: "nashik", state: "mh" },
        at,
      );
    assert.equal(storage.readSearches("0123456789abcdef", at).length, 10, "ten kept");
    assert.equal(storage.readSearches(null, at).length, 0, "still none for a guest");
    assert.equal(storage.readSearches("0123456789abcdef", at)[0]?.crop, "cropl", "newest first");
    assert.equal(
      storage.readSearches("0123456789abcdef", at + 31 * 86_400_000).length,
      0,
      "31 days on: gone",
    );
    window.localStorage.clear();
  });

  // ============================================================================ L7-L15: the button

  const settle = async (ms = 30) => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms));
    });
  };
  const until = async (what: string, done: () => boolean) => {
    for (let i = 0; i < 150; i += 1) {
      if (done()) return;
      await settle(20);
    }
    ok(done(), `in time: ${what}`);
  };
  const by = (root: ParentNode, id: string) =>
    root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  const press = async (root: ParentNode, id: string) => {
    const el = by(root, id);
    ok(el, `${id} is there`);
    await act(async () => {
      el.click();
    });
    await settle();
  };
  const choosePhoto = async (root: ParentNode) => {
    const input = by(root, "loc-photo-gallery-file") as HTMLInputElement | null;
    ok(input, "her gallery's file box");
    const file = new window.File([PHOTO_BYTES], "my-field-photo.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    await act(async () => {
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
    await settle(60);
  };

  // AIAIC's world, as this suite answers her server functions
  const NAMES: Record<Lang, Record<string, string>> = {
    en: {
      sindhudurg: "Sindhudurg",
      nashik: "Nashik",
      grape: "Grape",
      onion: "Onion",
      tomato: "Tomato",
    },
    mr: {
      sindhudurg: "सिंधुदुर्ग",
      nashik: "नाशिक",
      grape: "द्राक्ष",
      onion: "कांदा",
      tomato: "टोमॅटो",
    },
    hi: {
      sindhudurg: "सिंधुदुर्ग",
      nashik: "नासिक",
      grape: "अंगूर",
      onion: "प्याज़",
      tomato: "टमाटर",
    },
  };
  type World = {
    lang: Lang;
    status: string;
    buttonCrop: boolean;
    locate: () => unknown;
    crop: string;
    signedIn: boolean;
    keepPhone: (() => unknown)[];
    // AIAIC's status as her server read it, when a case sets it whole (RC-32's own "off", with no days)
    statusData: unknown;
    statusFails: boolean;
    myLocation: () => unknown;
    forget: () => unknown;
    // her trip: AIAIC's answers in turn (a case plans them), else from her start's sample or the plain trip's
    estimates: ((data: Record<string, unknown>) => unknown)[];
    // AIAIC's answer to the button's photo, changed in memory before her server reads it (L22: its produce line)
    cropEdit: ((body: Record<string, unknown>, lang: Lang) => void) | null;
  };
  const recordedAnswer = (name: string) =>
    (
      JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as {
        answer: unknown;
      }
    ).answer;
  const ESTIMATE_ANSWER = (data: Record<string, unknown>) => ({
    ok: true,
    data: data["start"]
      ? answerOf("location_estimate_from_point_farmer_en")
      : recordedAnswer("transport_estimate_road"),
  });
  const KEPT = () => ({
    ok: true,
    data: loc.myLocationOf(answerOf("location_my_location_kept")),
  });
  const world: World = {
    lang: "en",
    status: "location_status_on",
    buttonCrop: true,
    locate: () => ({ ok: true, data: answerOf("location_locate_agree_farmer_en") }),
    crop: "plant_one_farmer_photo_first_fill_en",
    signedIn: false,
    keepPhone: [],
    statusData: null,
    statusFails: false,
    myLocation: KEPT,
    forget: () => ({ ok: true, data: answerOf("location_forget_my_location") }),
    estimates: [],
    cropEdit: null,
  };
  const asked: { name: string; data: Record<string, unknown> }[] = [];
  // a server function a case holds (L27): answered only once the case lets its promise go
  const holds = new Map<string, Promise<unknown>>();
  const handlers = new Map<unknown, string>();
  const answer = (name: string, data: Record<string, unknown>): unknown => {
    const lang = (
      ["en", "mr", "hi"].includes(String(data["lang"])) ? data["lang"] : world.lang
    ) as Lang;
    switch (name) {
      case "whoAmI":
        return {
          signedIn: world.signedIn,
          username: world.signedIn ? SIGNED_IN.username : null,
          displayName: null,
          signedOutNote: false,
          erasedNote: false,
        };
      case "getLocateStatus":
        if (world.statusFails) return { ok: false, problem: { code: "aiaic_unavailable" } };
        return {
          ok: true,
          data: world.statusData ?? loc.locateStatusOf(answerOf(world.status)),
        };
      case "readMyLocation":
        return world.myLocation();
      case "getNearbyMandis":
        return { ok: true, data: answerOf("location_nearby_from_point_farmer_en") };
      case "getTransportEstimate":
        return (world.estimates.shift() ?? ESTIMATE_ANSWER)(data);
      case "forgetMyLocation":
        return world.forget();
      case "getLocateNotice":
        return { ok: true, data: answerOf(`location_notice_${lang}`) };
      case "getButtonCrop":
        return { enabled: world.buttonCrop };
      case "locateMe":
        return world.locate();
      case "getPlacesDistricts":
        return {
          ok: true,
          districts: [
            { key: "sindhudurg", name: NAMES[lang]["sindhudurg"], name_en: "Sindhudurg" },
            { key: "nashik", name: NAMES[lang]["nashik"], name_en: "Nashik" },
          ],
        };
      case "getPlacesCrops":
        return {
          ok: true,
          crops: ["grape", "onion", "tomato"].map((c) => ({
            crop: c,
            name: NAMES[lang][c],
            name_en: NAMES.en[c],
            name_translated: true,
          })),
          firstPage: [],
        };
      case "getTripTalukas":
        return {
          ok: true,
          data: {
            talukas: [
              {
                taluka: "Kudal",
                taluka_key: "kudal",
                names: { en: "Kudal", mr: "कुडाळ", hi: "Kudal" },
              },
            ],
          },
        };
      case "getPhotoFirst":
        return { enabled: false };
      case "checkButtonCrop": {
        const body = answerOf(world.crop);
        world.cropEdit?.(body, lang);
        return app.reader.readPlantAnswer(
          { status: sample(world.crop)._recorded?.status ?? sample(world.crop).status ?? 0, body },
          lang,
          "2026-12-14T00:00:00.000Z",
          { today: false, canShare: false },
        );
      }
      case "keepPlaceOnPhone": {
        const next = world.keepPhone.shift();
        return next ? next() : { ok: true, data: { kept: true } };
      }
      case "endPlaceOnPhone":
      case "keepMyLocation":
        return { ok: true, data: {} };
      default:
        throw new Error(`not answered here: ${name}`);
    }
  };
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]) ?? "unknown";
        asked.push({ name, data: rec(ctx["data"] ?? {}) });
        const held = holds.get(name);
        if (held) await held;
        return { ...ctx, result: answer(name, rec(ctx["data"] ?? {})) };
      },
    },
  };
  const inStart = (fn: () => Promise<void>) =>
    app.runWithStartContext({ startOptions: { functionMiddleware: [rpc] } } as never, fn);
  const learn = async () => {
    if (handlers.size) return;
    const named: [string, unknown, unknown][] = [
      ["whoAmI", app.account.whoAmI, undefined],
      ["getLocateStatus", app.fns.getLocateStatus, undefined],
      ["getLocateNotice", app.fns.getLocateNotice, { lang: "en" }],
      ["locateMe", app.fns.locateMe, POINT],
      [
        "keepPlaceOnPhone",
        app.fns.keepPlaceOnPhone,
        { notice_version: NOTICE_VERSION, lang: "en" },
      ],
      ["endPlaceOnPhone", app.fns.endPlaceOnPhone, undefined],
      [
        "keepMyLocation",
        app.fns.keepMyLocation,
        {
          lat: 1,
          lon: 1,
          state: "mh",
          district: "nashik",
          notice_version: NOTICE_VERSION,
          lang: "en",
        },
      ],
      ["getTripTalukas", app.fns.getTripTalukas, { state: "mh", district: "nashik" }],
      ["getButtonCrop", app.plantFns.getButtonCrop, undefined],
      ["checkButtonCrop", app.plantFns.checkButtonCrop, { image: null, lang: "en" }],
      ["getPhotoFirst", app.plantFns.getPhotoFirst, undefined],
      ["getPlacesDistricts", app.places.getPlacesDistricts, { state: "mh", lang: "en" }],
      [
        "getPlacesCrops",
        app.places.getPlacesCrops,
        { district: "nashik", state: "mh", lang: "en" },
      ],
      ["getCatalog", app.catalog.getCatalog, undefined],
      ["readMyLocation", app.fns.readMyLocation, undefined],
      ["forgetMyLocation", app.fns.forgetMyLocation, undefined],
      ["getNearbyMandis", app.fns.getNearbyMandis, { district: "nashik", state: "mh" }],
      [
        "getTransportEstimate",
        app.fns.getTransportEstimate,
        { mandi: "Lasalgaon", quantity_q: 10, district: "nashik", state: "mh" },
      ],
    ];
    for (const [name, fn, data] of named) {
      const readerMw = {
        options: {
          client: async (ctx: Record<string, unknown>) => {
            handlers.set(ctx["extractedFn"], name);
            return { ...ctx, result: null };
          },
        },
      };
      await app.runWithStartContext(
        { startOptions: { functionMiddleware: [readerMw] } } as never,
        () => (fn as (opts: { data: unknown }) => Promise<unknown>)({ data }),
      );
    }
    assert.equal(handlers.size, named.length, "each server function told apart");
  };

  /** Her browser's location: a point, or a failure's code; each question kept; `hold` (L27): answered once it goes. */
  const geo = {
    answer: { lat: 16.1302, lon: 73.6801, accuracy: 12.4 } as
      { lat: number; lon: number; accuracy: number } | { code: number },
    asked: [] as PositionOptions[],
    hold: null as Promise<unknown> | null,
  };
  Object.defineProperty(window.navigator, "geolocation", {
    configurable: true,
    value: {
      getCurrentPosition: (
        yes: (p: unknown) => void,
        no: (e: unknown) => void,
        options: PositionOptions,
      ) => {
        geo.asked.push(options);
        const a = geo.answer;
        const give = () =>
          setTimeout(() => {
            if ("code" in a) no({ code: a.code });
            else yes({ coords: { latitude: a.lat, longitude: a.lon, accuracy: a.accuracy } });
          }, 5);
        if (geo.hold) void geo.hold.then(give);
        else give();
      },
    },
  });
  Object.defineProperty(window, "isSecureContext", { value: true, configurable: true });
  Object.defineProperty(window, "innerWidth", { value: 360, configurable: true });

  const fresh = (over: Partial<World> = {}) => {
    world.lang = "en";
    world.status = "location_status_on";
    world.buttonCrop = true;
    world.locate = () => ({ ok: true, data: answerOf("location_locate_agree_farmer_en") });
    world.crop = "plant_one_farmer_photo_first_fill_en";
    world.signedIn = false;
    world.keepPhone = [];
    world.statusData = null;
    world.statusFails = false;
    world.myLocation = KEPT;
    world.forget = () => ({ ok: true, data: answerOf("location_forget_my_location") });
    world.estimates = [];
    world.cropEdit = null;
    Object.assign(world, over);
    asked.length = 0;
    holds.clear();
    geo.asked = [];
    geo.hold = null;
    geo.answer = { lat: 16.1302, lon: 73.6801, accuracy: 12.4 };
    app.my.forgetHeldPoint();
    window.localStorage.clear();
  };

  /** The button alone in her language, as `/ask` draws it; `done` keeps what it gave her form. */
  const mountButton = async (lang: Lang) => {
    const R = app.router;
    const qc = new app.QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const done: unknown[] = [];
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            children: h(app.button.StartFromPhoto, {
              estate: "mh",
              onDone: (x: unknown) => done.push(x),
            }),
          }),
        }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: ["/ask"] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await until("the button is drawn", () => Boolean(by(container, "loc-open")));
    return {
      container,
      done,
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };
  /** Any part of her app, alone, in her language, with this suite's answers (as `mountButton`). */
  const mountThis = async (lang: Lang, part: unknown) => {
    const R = app.router;
    const qc = new app.QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, { initialLang: lang, children: part as never }),
        }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: ["/help"] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await settle(120);
    return {
      container,
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };
  const rowOf = (root: ParentNode, which: "crop" | "place") => {
    const row = by(root, `loc-row-${which}`);
    ok(row, `the ${which} row`);
    return {
      status: row.getAttribute("data-status"),
      sentence: by(row, `loc-row-${which}-sentence`)?.textContent ?? "",
    };
  };
  const named = (name: string) => asked.filter((a) => a.name === name);

  test("L7 her press, both found (360 px): the switch read at her press, her photo first, AIAIC's notice before the browser is asked, her point rounded and sent in a body, the confirm step as AIAIC pre-selects it (each choice's source, the attribution, the keep box unticked), her photo checked with her confirmed district's list, Correct, then the indicator (a mark per row beside its one sentence: AUD-14) and her press to the form; without her yes to keep it, her point is on her phone nowhere (no key of this page's storage, nor a cookie, holds its numbers: the one check's CK-F5)", async () => {
    await learn();
    fresh();
    window.sessionStorage.clear();
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        assert.equal(named("getButtonCrop").length, 0, "nothing asked before her press");
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        assert.equal(named("getButtonCrop").length, 1, "the switch read at her press");
        // each step drawn anew with her step kit's own motion (LOC-DESIGN's review, A1): the photo, the place, the
        // confirm step, the crop and what was found, each a new part carrying the kit's motion-safe classes
        const MOTION = [
          "motion-safe:animate-in",
          "motion-safe:fade-in",
          "motion-safe:slide-in-from-top-2",
          "motion-safe:duration-200",
        ];
        const slides = (step: string) => {
          const el = by(m.container, "loc-view") as HTMLElement | null;
          ok(el && el.getAttribute("data-step") === step, `the ${step} step's own part`);
          const classes = (el?.className ?? "").split(/\s+/);
          ok(
            MOTION.every((c) => classes.includes(c)),
            `the ${step} step slides in, motion-safe (${el?.className})`,
          );
          return el;
        };
        const photoPart = slides("photo");
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        const placePart = slides("place");
        ok(placePart !== photoPart, "the place step drawn anew");
        ok(by(m.container, "loc-photo-taken"), "her photo is said taken");
        assert.equal(geo.asked.length, 0, "the browser not asked before her press on the notice");
        assert.equal(
          by(m.container, "loc-notice-version")?.textContent?.includes(NOTICE_VERSION),
          true,
          "the version shown",
        );
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm")));
        assert.equal(geo.asked.length, 1, "asked once");
        const sent = named("locateMe")[0]?.data;
        ok(sent, "her press sent");
        assert.deepEqual(
          sent,
          {
            lat: 16.13,
            lon: 73.68,
            accuracy_m: 12,
            notice_version: NOTICE_VERSION,
            lang: "en",
            purpose: "use_once",
          },
          "her point rounded, no device id",
        );
        const districts = [
          ...m.container.querySelectorAll<HTMLInputElement>('[data-testid="loc-district"]'),
        ];
        assert.deepEqual(
          districts.map((d) => [d.value, d.checked]),
          [["sindhudurg", true]],
          "pre-selected",
        );
        const talukas = [
          ...m.container.querySelectorAll<HTMLInputElement>('[data-testid="loc-taluka"]'),
        ];
        assert.deepEqual(
          talukas.filter((t) => t.checked).map((t) => t.value),
          ["Kudal"],
          "Kudal pre-selected",
        );
        ok(
          by(m.container, "loc-attribution")?.textContent?.includes("OpenStreetMap"),
          "the attribution",
        );
        // each choice's sources and the attribution joined with "; ", never a middle dot (LOC-DESIGN's review, A5)
        const confirmPart = slides("confirm");
        ok(confirmPart !== placePart, "the confirm step drawn anew");
        ok(
          !(confirmPart?.textContent ?? "").includes("\u00b7"),
          "no middle dot on the confirm step",
        );
        ok(
          (by(m.container, "loc-attribution")?.textContent ?? "").includes("; "),
          "the attribution joined with a semicolon",
        );
        ok(
          (confirmPart?.textContent ?? "").includes(
            `${words("en", "aiaic.location.from.geoapify")}; ${words("en", "aiaic.location.from.aiaic_places_plain")}`,
          ),
          "a choice's two sources joined with a semicolon",
        );
        const box = by(m.container, "loc-keep-box") as HTMLInputElement | null;
        ok(box && !box.checked, "the keep box, unticked");
        const notes = [...m.container.querySelectorAll('[data-testid="loc-notes"] li')].map((li) =>
          li.getAttribute("data-code"),
        );
        assert.deepEqual(
          notes,
          ["phone_location_now", "confirm_before_use", "nearest_taluka_town"],
          "AIAIC's notes in its order",
        );
        await press(m.container, "loc-confirm-use");
        await until("the crop step", () => Boolean(by(m.container, "pf-correct")));
        const cropPart = slides("crop");
        ok(cropPart !== confirmPart, "the crop step drawn anew");
        const check = named("checkButtonCrop")[0]?.data;
        ok(check, "her photo checked");
        assert.deepEqual(
          check["listed"],
          ["grape", "onion", "tomato"],
          "her confirmed district's list",
        );
        assert.equal(check["state"], "mh", "her state");
        ok(String(check["image"]).startsWith("data:image/"), "her photo");
        await press(m.container, "pf-correct");
        await until("the indicator", () => Boolean(by(m.container, "loc-done")));
        ok(slides("done") !== cropPart, "what was found drawn anew");
        assert.deepEqual(
          rowOf(m.container, "crop"),
          {
            status: "found",
            sentence: words("en", "aiaic.location.crop.found", { name: "Grape" }),
          },
          "the crop's row",
        );
        assert.deepEqual(
          rowOf(m.container, "place"),
          {
            status: "found",
            sentence: words("en", "aiaic.location.place.found", {
              place: "Kudal, Sindhudurg, Maharashtra",
            }),
          },
          "the place's row",
        );
        // a mark beside the one sentence, which says the part and what came of it once (push 3's audit, AUD-14: the
        // part's name and the mark's word drawn above it said "Crop" and "found" twice)
        for (const which of ["crop", "place"]) {
          const row = by(m.container, `loc-row-${which}`);
          const mark = row?.querySelector("[aria-hidden]");
          ok(mark?.querySelector("svg") && !mark.textContent?.trim(), `${which}: a mark, no word`);
          assert.equal(
            row?.textContent,
            by(row as ParentNode, `loc-row-${which}-sentence`)?.textContent,
            `${which}: the row says its sentence alone`,
          );
        }
        assert.equal(m.done.length, 0, "nothing filled before her press");
        await press(m.container, "loc-finish");
        assert.deepEqual(
          m.done,
          [
            {
              crop: { status: "found", label: "grape", name: "Grape" },
              place: {
                status: "found",
                state: "mh",
                district: "sindhudurg",
                districtName: "Sindhudurg",
                taluka: "Kudal",
                talukaName: "Kudal",
              },
            },
          ],
          "what she confirmed, to her form",
        );
        const held = app.my.heldPoint();
        ok(held, "her point held in memory for this advice's trips");
        assert.deepEqual(
          [held.point.lat, held.point.lon, held.purpose, held.district],
          [16.13, 73.68, "use_once", "sindhudurg"],
          "held as AIAIC rounded it",
        );
        assert.equal(
          window.localStorage.getItem("aiaic.location"),
          null,
          "nothing kept on her phone without her yes",
        );
        // THE ONE CHECK'S CK-F5: under no other name either. Every key and value of this page's local and session
        // storage, and its cookies, read whole: none holds her point's numbers (rounded, or as her phone gave them)
        const stored: string[] = [];
        for (const store of [window.localStorage, window.sessionStorage])
          for (let i = 0; i < store.length; i += 1) {
            const key = store.key(i) ?? "";
            stored.push(`${key}=${store.getItem(key) ?? ""}`);
          }
        stored.push(`cookie=${document.cookie}`);
        assert.deepEqual(
          stored.filter((s) => /16\.13|73\.68/.test(s)),
          [],
          "her point under no name on her phone (local and session storage, cookies)",
        );
        assert.equal(
          named("keepPlaceOnPhone").length + named("keepMyLocation").length,
          0,
          "nothing kept at AIAIC",
        );
      } finally {
        await m.unmount();
      }
    });
  });

  test("L8 AIAIC's photo check off at her press: no photo asked, her crop's row says the photo check is not available now; her place found as before; no photo check asked", async () => {
    await learn();
    fresh({ buttonCrop: false });
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        none(by(m.container, "loc-photo-step"), "no photo step");
        ok(by(m.container, "loc-photo-off"), "said why");
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm-use")));
        await press(m.container, "loc-confirm-use");
        await until("the indicator", () => Boolean(by(m.container, "loc-done")));
        assert.deepEqual(
          rowOf(m.container, "crop"),
          { status: "failed", sentence: words("en", "aiaic.location.crop.off") },
          "the crop's row",
        );
        assert.equal(rowOf(m.container, "place").status, "found", "the place found");
        assert.equal(named("checkButtonCrop").length, 0, "no photo check");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L9 her phone does not share its location: her place's row says so, with how to let it (never her fault); her photo still checked, with no list (AIAIC then fills nothing), and her crop's row says why; AIAIC never asked of her place", async () => {
    await learn();
    fresh({ crop: "plant_one_farmer_photo_first_suggest_en" });
    geo.answer = { code: 1 };
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the crop step", () => Boolean(by(m.container, "loc-crop")));
        const check = named("checkButtonCrop")[0]?.data;
        ok(check && !("listed" in check), "checked with no list");
        await press(m.container, "loc-crop-go-on");
        assert.deepEqual(
          rowOf(m.container, "place"),
          { status: "failed", sentence: words("en", "aiaic.location.place.not_shared") },
          "the place's row",
        );
        ok(by(m.container, "loc-settings"), "how to let her phone share it");
        assert.deepEqual(
          rowOf(m.container, "crop"),
          { status: "failed", sentence: words("en", "aiaic.location.crop.no_list") },
          "the crop's row",
        );
        assert.equal(named("locateMe").length, 0, "AIAIC not asked of her place");
        await press(m.container, "loc-finish");
        assert.equal(app.my.heldPoint(), null, "no point held");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L10 a point outside both states: AIAIC's notes said, no district offered, her place's row says it is outside; no photo: her crop's row says she went on without one", async () => {
    await learn();
    fresh({ locate: () => ({ ok: true, data: answerOf("location_locate_outside_farmer_en") }) });
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-skip")));
        await press(m.container, "loc-photo-skip");
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm")));
        ok(m.container.querySelector('[data-code="outside_both_states"]'), "AIAIC's note said");
        none(by(m.container, "loc-district"), "no district offered");
        await press(m.container, "loc-go-on");
        assert.deepEqual(
          rowOf(m.container, "place"),
          { status: "failed", sentence: words("en", "aiaic.location.place.outside") },
          "the place's row",
        );
        assert.deepEqual(
          rowOf(m.container, "crop"),
          { status: "skipped", sentence: words("en", "aiaic.location.crop.no_photo") },
          "the crop's row",
        );
        assert.equal(
          by(m.container, "loc-finish")?.textContent,
          words("en", "aiaic.location.done.to_form"),
          "nothing found: to the form",
        );
      } finally {
        await m.unmount();
      }
    });
  });

  test('L11 "I will choose myself" at AIAIC\'s notice: the browser never asked, AIAIC never asked of her place, her place\'s row says she chose it herself; her photo checked with no list; "Back to the form" at any step leaves her form as it was', async () => {
    await learn();
    fresh({ crop: "plant_one_farmer_photo_first_ask_en" });
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-choose")));
        await press(m.container, "loc-notice-choose");
        await until("the crop step", () => Boolean(by(m.container, "loc-crop")));
        assert.equal(geo.asked.length, 0, "the browser never asked");
        assert.equal(named("locateMe").length, 0, "AIAIC never asked of her place");
        none(by(m.container, "pf-choice"), "no list: nothing to press");
        await press(m.container, "loc-crop-go-on");
        assert.deepEqual(
          rowOf(m.container, "place"),
          { status: "skipped", sentence: words("en", "aiaic.location.place.myself") },
          "the place's row",
        );
        assert.equal(rowOf(m.container, "crop").status, "failed", "the crop not filled");
        // again, and back to the form at the notice
        await press(m.container, "loc-again");
        await until("the photo step again", () => Boolean(by(m.container, "loc-cancel")));
        await press(m.container, "loc-cancel");
        ok(by(m.container, "loc-open"), "closed");
        assert.equal(m.done.length, 0, "nothing given to her form");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L12 the distress path outranks everything: AIAIC's crisis answer to her photo is its crisis card, alone (no indicator, nothing given to her form)", async () => {
    await learn();
    fresh({ crop: "plant_one_farmer_crisis_en" });
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm-use")));
        await press(m.container, "loc-confirm-use");
        await until("the crisis card", () => Boolean(by(m.container, "loc-crisis")));
        none(by(m.container, "loc-done"), "no indicator");
        none(by(m.container, "pf-card"), "no card of the check");
        assert.equal(m.done.length, 0, "nothing given to her form");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L13 her keep box (RC-08, F-05): ticked as a guest, AIAIC records her yes first, then this phone keeps her place; a 409 (the notice changed) shows the confirm step again where she met it, the box unticked and AIAIC's changed words, nothing kept and nothing withdrawn", async () => {
    await learn();
    const changed = rec(rec(sample("location_locate_notice_changed_farmer_en").answer)["detail"]);
    fresh({
      keepPhone: [
        () => ({
          ok: false,
          problem: {
            code: "notice_changed",
            message: null,
            status: 409,
            setting: null,
            facts: { notice: changed["notice"] },
            crisis: null,
          },
        }),
      ],
    });
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-skip")));
        await press(m.container, "loc-photo-skip");
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-keep-box")));
        await press(m.container, "loc-keep-box");
        ok((by(m.container, "loc-keep-box") as HTMLInputElement).checked, "her tick");
        await press(m.container, "loc-confirm-use");
        await until("the keep refused", () => Boolean(by(m.container, "loc-keep-error")));
        assert.equal(
          by(m.container, "loc-keep-error")?.textContent,
          words("en", "aiaic.location.keep.again"),
          "said",
        );
        const box = by(m.container, "loc-keep-box") as HTMLInputElement | null;
        ok(box && !box.checked, "the box again, unticked");
        assert.equal(
          window.localStorage.getItem("aiaic.location"),
          null,
          "nothing kept on her phone",
        );
        assert.equal(named("endPlaceOnPhone").length, 0, "nothing withdrawn");
        await press(m.container, "loc-keep-box");
        await press(m.container, "loc-confirm-use");
        await until("the indicator", () => Boolean(by(m.container, "loc-done")));
        const yes = named("keepPlaceOnPhone");
        assert.equal(yes.length, 2, "her yes asked twice, once refused");
        const kept = JSON.parse(window.localStorage.getItem("aiaic.location") ?? "null") as Record<
          string,
          unknown
        > | null;
        ok(kept, "kept on this phone after AIAIC recorded her yes");
        assert.deepEqual(
          [kept["district"], kept["taluka"], kept["lat"], kept["lon"]],
          ["sindhudurg", "Kudal", 16.13, 73.68],
          "her place, her point as AIAIC rounded it",
        );
        ok(by(m.container, "loc-kept"), "said kept");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L14 one failure in English, Marathi and Hindi (360 px): her place's row in her words; no Latin letter on a Marathi or Hindi screen, names as written and AIAIC's name aside", async () => {
    await learn();
    for (const lang of LANGS) {
      fresh({ lang });
      geo.answer = { code: 3 };
      await inStart(async () => {
        const m = await mountButton(lang);
        try {
          await press(m.container, "loc-open");
          await until(`${lang}: the photo step`, () => Boolean(by(m.container, "loc-photo-skip")));
          await press(m.container, "loc-photo-skip");
          await until(`${lang}: the notice`, () => Boolean(by(m.container, "loc-notice-use")));
          await press(m.container, "loc-notice-use");
          await until(`${lang}: the indicator`, () => Boolean(by(m.container, "loc-done")));
          assert.deepEqual(
            rowOf(m.container, "place"),
            { status: "failed", sentence: words(lang, "aiaic.location.place.too_long") },
            `${lang}: the place's row`,
          );
          if (lang !== "en") {
            const shown = m.container.cloneNode(true) as HTMLElement;
            for (const n of [...shown.querySelectorAll("[data-name]")]) n.remove();
            const text = (shown.textContent ?? "").replace(/AIAIC/g, "");
            const latin = text.match(/[A-Za-z]+/g) ?? [];
            assert.deepEqual(latin, [], `${lang}: no Latin word on her screen`);
          }
        } finally {
          await m.unmount();
        }
      });
    }
  });

  // ============================================================================ L16-L17: her kept place

  /** India's day `n` days before today (her phone's copy keeps India's days). */
  const daysAgo = (n: number) =>
    new Date(Date.now() - n * 86_400_000 + 5.5 * 3_600_000).toISOString().slice(0, 10);
  /** Her phone's copy as her confirm step writes it, last used `used` days ago (kept `kept` days ago). */
  const phoneCopy = (used: number, kept = used) =>
    window.localStorage.setItem(
      "aiaic.location",
      JSON.stringify({
        lat: 16.13,
        lon: 73.68,
        state: "mh",
        district: "sindhudurg",
        taluka: "Kudal",
        notice_version: NOTICE_VERSION,
        kept_on: daysAgo(kept),
        last_used_on: daysAgo(used),
      }),
    );
  const copyThere = () => window.localStorage.getItem("aiaic.location") !== null;
  const held = () => {
    app.my.holdPoint({
      point: { lat: 16.13, lon: 73.68, accuracy_m: 12 },
      noticeVersion: NOTICE_VERSION,
      lang: "en",
      purpose: "use_once",
      state: "mh",
      district: "sindhudurg",
      taluka: "Kudal",
      kept: false,
    } as never);
    ok(app.my.heldPoint(), "a point held for her trips");
  };

  test("L16 RC-08's sweep at every start of her app (F-08): her phone's copy unused for longer than AIAIC's days, counted from its last use, goes whoever is signed in; with nobody signed in her phone's agreement is ended at AIAIC, signed in none is sent; a copy within its days stays; AIAIC naming no days (its switch off, RC-32's own off) means 365; nothing is read before AIAIC's status answers; her app's root draws the sweep", async () => {
    await learn();
    const cases: [
      what: string,
      over: Partial<World>,
      used: number,
      kept: number,
      stays: boolean,
      ends: number,
    ][] = [
      ["a guest, unused 400 days", {}, 400, 400, false, 1],
      ["signed in, unused 400 days", { signedIn: true }, 400, 400, false, 0],
      ["a guest, kept 400 days ago, used 10 days ago (F-02)", {}, 10, 400, true, 0],
      [
        "a guest, unused 366 days, AIAIC's switch off (no days: 365)",
        { status: "location_status_off" },
        366,
        366,
        false,
        1,
      ],
      [
        "a guest, unused 300 days, RC-32's off (no days: 365)",
        { statusData: loc.LOCATE_OFF },
        300,
        300,
        true,
        0,
      ],
    ];
    for (const [what, over, used, kept, stays, ends] of cases) {
      fresh(over);
      phoneCopy(used, kept);
      await inStart(async () => {
        const m = await mountThis("en", h(app.kept.SweepPhonePlace, {}));
        try {
          await until(`${what}: her status read`, () => named("getLocateStatus").length > 0);
          await settle(80);
          assert.equal(copyThere(), stays, `${what}: ${stays ? "kept" : "gone"}`);
          assert.equal(
            named("endPlaceOnPhone").length,
            ends,
            `${what}: ${ends ? "her agreement ended" : "nothing withdrawn"}`,
          );
          assert.equal(m.container.textContent, "", `${what}: nothing drawn`);
        } finally {
          await m.unmount();
        }
      });
    }
    // her status unanswered (AIAIC unreachable): nothing read, the copy as it was
    fresh({ statusFails: true });
    phoneCopy(400);
    await inStart(async () => {
      const m = await mountThis("en", h(app.kept.SweepPhonePlace, {}));
      try {
        await until("her status asked", () => named("getLocateStatus").length > 0);
        await settle(80);
        assert.equal(copyThere(), true, "AIAIC unreachable: the copy as it was");
        assert.equal(named("endPlaceOnPhone").length, 0, "nothing withdrawn");
      } finally {
        await m.unmount();
      }
    });
    ok(
      sourceOf("routes/__root.tsx").includes("<SweepPhonePlace />"),
      "her app's root draws the sweep, on every page",
    );
    window.localStorage.clear();
  });

  test("L17 her kept place where she sees it (RC-08, RC-15): a guest's on this phone with \"Forget my location\" (the copy gone, her phone's agreement ended at AIAIC, the held point let go), nothing for a guest who keeps none; an account's, its days and every agreement she gave (purpose, the notice's version, the language shown, the days, standing or ended and why), \"Forget my location\" asked of AIAIC, a refusal said with the place still shown; none kept said; in English, Marathi and Hindi with no Latin letter outside names and codes", async () => {
    await learn();
    // a guest with none: nothing drawn
    fresh();
    await inStart(async () => {
      const m = await mountThis("en", h(app.kept.MyLocation, {}));
      try {
        none(by(m.container, "my-location"), "a guest who keeps none: nothing");
      } finally {
        await m.unmount();
      }
    });
    // a guest's copy, then Forget
    fresh();
    phoneCopy(3, 20);
    held();
    await inStart(async () => {
      const m = await mountThis("en", h(app.kept.MyLocation, {}));
      try {
        await until("her phone's copy shown", () => Boolean(by(m.container, "my-location-kept")));
        const k = by(m.container, "my-location-kept");
        assert.equal(k?.getAttribute("data-kind"), "phone", "this phone's");
        assert.equal(
          k?.querySelector("p")?.textContent,
          words("en", "aiaic.location.kept.phone", { place: "Kudal, Sindhudurg, Maharashtra" }),
          "the place in words, and that anyone who uses this phone can see it",
        );
        ok(
          (by(m.container, "my-location-days")?.textContent ?? "").endsWith(
            words("en", "aiaic.location.kept.removed", { days: "365" }),
          ),
          "its days, AIAIC's",
        );
        none(
          by(m.container, "my-location-consents"),
          "a guest's agreements are not shown here (none is hers to read)",
        );
        assert.equal(
          by(m.container, "my-location-forget")?.textContent,
          app.loc.NOTICE_BUTTON_WORDS.en["forget"],
          "AIAIC's own button words",
        );
        await press(m.container, "my-location-forget");
        assert.equal(copyThere(), false, "the copy gone");
        assert.equal(named("endPlaceOnPhone").length, 1, "her phone's agreement ended at AIAIC");
        assert.equal(app.my.heldPoint(), null, "the held point let go");
        assert.equal(
          by(m.container, "my-location-forgotten")?.textContent,
          words("en", "aiaic.location.forgotten"),
          "said",
        );
      } finally {
        await m.unmount();
      }
    });
    // an account's, in three languages
    for (const lang of LANGS) {
      fresh({ lang, signedIn: true });
      held();
      await inStart(async () => {
        const m = await mountThis(lang, h(app.kept.MyLocation, {}));
        try {
          await until(`${lang}: her account's place`, () =>
            Boolean(by(m.container, "my-location-kept")),
          );
          assert.equal(named("readMyLocation").length, 1, `${lang}: asked once, as her`);
          const k = by(m.container, "my-location-kept");
          assert.equal(k?.getAttribute("data-kind"), "account", `${lang}: her account's`);
          const nashik = { en: "Nashik", mr: "नाशिक", hi: "नासिक" }[lang];
          const niphad = { en: "Niphad", mr: "निफाड", hi: "Niphad" }[lang];
          const state = words(lang, "state.maharashtra");
          assert.equal(
            k?.querySelector("p")?.textContent,
            words(lang, "aiaic.location.kept.account", { place: `${niphad}, ${nashik}, ${state}` }),
            `${lang}: the place in her words (the district by its key, never the key itself)`,
          );
          const day = (iso: string) =>
            (lang === "en"
              ? { "2026-12-01": "1 Dec 2026", "2026-12-10": "10 Dec 2026" }[iso]
              : { "2026-12-01": "1/12/2026", "2026-12-10": "10/12/2026" }[iso]) as string;
          assert.equal(
            by(m.container, "my-location-days")?.textContent,
            `${words(lang, "aiaic.location.kept.days", { kept: day("2026-12-01"), used: day("2026-12-10") })} ${words(lang, "aiaic.location.kept.removed", { days: "365" })}`,
            `${lang}: its days`,
          );
          const consent = by(m.container, "my-location-consent-keep_account");
          ok(consent, `${lang}: her agreement to keep it`);
          assert.equal(consent.getAttribute("data-ended"), "no", `${lang}: standing`);
          assert.equal(
            consent.textContent,
            `${words(lang, "aiaic.location.purpose.keep_account")}: ${words(lang, "aiaic.location.consent.version", { version: NOTICE_VERSION })}, ${words(lang, "aiaic.location.consent.when", { language: "English", given: day("2026-12-01"), used: day("2026-12-10") })} ${words(lang, "aiaic.location.consent.standing")}`,
            `${lang}: what it was for, the notice, the language shown, the days, standing`,
          );
          ok(by(m.container, "my-location-consent-use_once"), `${lang}: her use once, too`);
          if (lang !== "en") {
            const shown = m.container.cloneNode(true) as HTMLElement;
            for (const n of [...shown.querySelectorAll("[data-name]")]) n.remove();
            const latin = (shown.textContent ?? "").replace(/AIAIC/g, "").match(/[A-Za-z]+/g) ?? [];
            assert.deepEqual(latin, [], `${lang}: no Latin word on her screen`);
          }
          if (lang === "en") {
            // Forget, refused: said, the place still shown; then Forget, done
            world.forget = () => ({ ok: false, problem: { code: "aiaic_unavailable" } });
            await press(m.container, "my-location-forget");
            await until("the refusal said", () =>
              Boolean(by(m.container, "my-location-forget-failed")),
            );
            ok(by(m.container, "my-location-kept"), "the place still shown");
            world.forget = () => ({ ok: true, data: answerOf("location_forget_my_location") });
            world.myLocation = () => ({
              ok: true,
              data: loc.myLocationOf(answerOf("location_my_location_none")),
            });
            await press(m.container, "my-location-forget");
            await until("forgotten", () => Boolean(by(m.container, "my-location-forgotten")));
            assert.equal(named("forgetMyLocation").length, 2, "asked of AIAIC each press");
            none(by(m.container, "my-location-kept"), "no place shown");
            assert.equal(app.my.heldPoint(), null, "the held point let go");
            none(by(m.container, "my-location-none"), "no second line once forgotten");
          }
        } finally {
          await m.unmount();
        }
      });
    }
    // an account with none: said, and no agreement recorded
    fresh({ signedIn: true });
    world.myLocation = () => ({
      ok: true,
      data: loc.myLocationOf(answerOf("location_my_location_none")),
    });
    await inStart(async () => {
      const m = await mountThis("en", h(app.kept.MyLocation, {}));
      try {
        await until("none said", () => Boolean(by(m.container, "my-location-none")));
        assert.equal(
          by(m.container, "my-location-none")?.textContent,
          words("en", "aiaic.location.kept.none"),
          "none kept",
        );
        assert.equal(
          by(m.container, "my-location-consents-none")?.textContent,
          words("en", "aiaic.location.consent.none"),
          "no agreement",
        );
        none(by(m.container, "my-location-forget"), "nothing to forget");
      } finally {
        await m.unmount();
      }
    });
    window.localStorage.clear();
  });

  test("L18 her trip from her location (LA-START; AIAIC's contract 45.5; F-04, F-05): the point she confirmed (on a card of the advice it was given to: the one check's CK-F2), her account's kept place, or her phone's copy as the trip's start, in the body, each said as whose it is (the From line, the notes, the map) with Change giving her district box back; the point she confirmed starts no trip of another advice (the same district), of no advice (her sale, her orders), or before her form asks; a start AIAIC refuses is let go and said, the trip measured from her district; too near said; her phone's copy under a changed notice goes from her phone with no withdrawal, and the keep box comes back unticked; none while AIAIC says off; no Latin letter on her Marathi line but the place", async () => {
    await learn();
    // the advice her form asked (`/result`'s address), to which her form gave the point she confirmed
    const ADVICE = app.my.adviceKey({ state: "mh", region: "nashik", crop: "onion" });
    const CARD = {
      crop: "onion",
      cropLabel: "Onion",
      quantityQ: 10,
      fromState: "mh",
      fromDistrict: "nashik",
      toMandi: "Lasalgaon",
      forAdvice: ADVICE,
    };
    const NASHIK_POINT = {
      point: { lat: 20.08, lon: 74.107, accuracy_m: 12 },
      noticeVersion: NOTICE_VERSION,
      lang: "en",
      purpose: "use_once",
      state: "mh",
      district: "nashik",
      taluka: "Niphad",
      kept: false,
      advice: ADVICE,
    };
    const trips = () => named("getTransportEstimate").map((a) => a.data);
    const lastTrip = () => trips().at(-1) ?? {};
    const fromLine = (root: ParentNode) => by(root, "trip-from-location");
    const districtBoxShown = (root: ParentNode) =>
      !(root.querySelector("select[aria-label]")?.closest("label")?.className ?? "hidden")
        .split(" ")
        .includes("hidden");
    const refusal =
      (code: string, facts: Record<string, unknown> | null = null) =>
      () => ({
        ok: false,
        problem: { code, message: null, status: 422, setting: null, facts, crisis: null },
      });
    const withCard = async (lang: Lang, run: (root: HTMLElement) => Promise<void>) => {
      await inStart(async () => {
        const m = await mountThis(lang, h(app.card.TransportCostCard, CARD));
        try {
          await run(m.container);
        } finally {
          await m.unmount();
        }
      });
    };

    // (1) the point she confirmed on this visit: this phone's location
    fresh();
    app.my.holdPoint(NASHIK_POINT as never);
    await withCard("en", async (root) => {
      await until("her start said", () => Boolean(fromLine(root)));
      assert.equal(fromLine(root)?.getAttribute("data-whose"), "phone", "this phone's location");
      ok(
        (fromLine(root)?.textContent ?? "").startsWith(
          words("en", "aiaic.location.trip.from.phone", { place: "Niphad, Nashik" }),
        ),
        `the From line: "${fromLine(root)?.textContent}"`,
      );
      assert.equal(districtBoxShown(root), false, "her district box hidden behind Change");
      await until("the trip asked", () => trips().length > 0);
      assert.deepEqual(
        lastTrip()["start"],
        {
          kind: "point",
          lat: 20.08,
          lon: 74.107,
          accuracy_m: 12,
          notice_version: NOTICE_VERSION,
          lang: "en",
          purpose: "use_once",
        },
        "her point in the body, with the notice's version, the language and the purpose; no device id",
      );
      await until("the trip drawn", () =>
        [...root.querySelectorAll("button")].some((b) => b.getAttribute("aria-expanded") !== null),
      );
      const more = [...root.querySelectorAll("button")].find(
        (b) => b.getAttribute("aria-expanded") !== null,
      );
      ok(more, "How this was worked out");
      await act(async () => more.click());
      await settle();
      ok(
        (root.textContent ?? "").includes(
          words("en", "aiaic.transport.note.from_your_location.phone", { rounded_m: "100" }),
        ),
        "the note says this phone's location (F-04)",
      );
      // Change: her district box back, the trip asked as before (no start)
      await press(root, "trip-from-change");
      await until("asked again without a start", () => lastTrip()["start"] === undefined);
      none(fromLine(root), "no From line");
      assert.equal(districtBoxShown(root), true, "her district box");
    });
    const est = answerOf("location_estimate_from_point_farmer_en") as never;
    assert.equal(
      app.routeMap.routeMapOf(
        est,
        "en",
        "Nashik",
        [],
        words("en", "aiaic.location.your_location.phone"),
      ).places[0]?.label,
      words("en", "aiaic.location.your_location.phone"),
      "the map's start said as whose it is",
    );
    assert.equal(
      app.routeMap.routeMapOf(est, "en", "Nashik", []).places[0]?.label,
      "Nashik",
      "without a start, her district as before",
    );

    // (1b) THE ADVICE IT WAS FOUND FOR (the one check's CK-F2): the same point starts no trip on a card of another
    // advice (the same district: her next advice in this tab, no new press), on a card of no advice (her sale, her
    // orders), or before her form has given it to an advice
    for (const [what, forAdvice, given] of [
      [
        "another advice, the same district",
        app.my.adviceKey({ state: "mh", region: "nashik", crop: "tomato" }),
        ADVICE,
      ],
      ["a card of no advice (her sale, her orders)", null, ADVICE],
      ["a point her form has given to no advice", ADVICE, null],
    ] as const) {
      fresh();
      app.my.holdPoint({ ...NASHIK_POINT, advice: given } as never);
      await inStart(async () => {
        const m = await mountThis("en", h(app.card.TransportCostCard, { ...CARD, forAdvice }));
        try {
          await until(`${what}: the trip asked`, () => trips().length > 0);
          await settle(60);
          assert.deepEqual(
            trips().map((d) => d["start"] ?? null),
            trips().map(() => null),
            `${what}: no trip from her point`,
          );
          none(fromLine(m.container), `${what}: no From line`);
        } finally {
          await m.unmount();
        }
      });
    }

    // (2) signed in: her account's kept place
    fresh({ signedIn: true });
    await withCard("en", async (root) => {
      await until("her start said", () => Boolean(fromLine(root)));
      assert.equal(fromLine(root)?.getAttribute("data-whose"), "kept", "her kept place");
      ok(
        (fromLine(root)?.textContent ?? "").startsWith(
          words("en", "aiaic.location.trip.from.kept", { place: "Niphad, Nashik" }),
        ),
        `the From line: "${fromLine(root)?.textContent}"`,
      );
      await until("the trip asked", () => trips().length > 0);
      assert.deepEqual(lastTrip()["start"], { kind: "kept" }, "her kept place, by its kind only");
      await until("her place read again once used", () => named("readMyLocation").length >= 2);
    });
    // (2b) her account's kept place under a changed notice (`agree_again`): not used until she agrees again
    fresh({
      signedIn: true,
      myLocation: () => {
        const k = KEPT() as {
          ok: true;
          data: { kept: Record<string, unknown>; consents: unknown[] };
        };
        return { ...k, data: { ...k.data, kept: { ...k.data.kept, agree_again: true } } };
      },
    });
    await withCard("en", async (root) => {
      await until("the trip asked", () => trips().length > 0);
      assert.equal(lastTrip()["start"], undefined, "no start from a place whose notice changed");
      none(fromLine(root), "no From line");
    });

    // (3) a guest's copy on this phone: its point with keep_phone and its version; its last use moves to today
    fresh();
    phoneCopy(3, 40);
    const copy = JSON.parse(window.localStorage.getItem("aiaic.location") as string) as Record<
      string,
      unknown
    >;
    window.localStorage.setItem(
      "aiaic.location",
      JSON.stringify({ ...copy, district: "nashik", taluka: "Niphad", lat: 20.08, lon: 74.107 }),
    );
    await withCard("en", async (root) => {
      await until("her start said", () => Boolean(fromLine(root)));
      assert.equal(
        fromLine(root)?.getAttribute("data-whose"),
        "kept",
        "her kept place, on this phone",
      );
      await until("the trip asked", () => trips().length > 0);
      assert.deepEqual(
        lastTrip()["start"],
        {
          kind: "point",
          lat: 20.08,
          lon: 74.107,
          notice_version: NOTICE_VERSION,
          lang: "en",
          purpose: "keep_phone",
        },
        "her phone's copy as her point, with keep_phone and the version she agreed to",
      );
      await until(
        "its last use today",
        () =>
          (
            JSON.parse(window.localStorage.getItem("aiaic.location") ?? "{}") as Record<
              string,
              unknown
            >
          )["last_used_on"] === daysAgo(0),
      );
    });

    // (4) refusals: far from her district (let go, said); too near (said); a changed notice on her phone's copy
    fresh();
    app.my.holdPoint(NASHIK_POINT as never);
    world.estimates = [refusal("point_far_from_district")];
    await withCard("en", async (root) => {
      await until("let go, said", () => Boolean(by(root, "trip-fell-back")));
      assert.equal(
        by(root, "trip-fell-back")?.textContent,
        words("en", "aiaic.location.trip.fell_back.phone"),
        "said whose",
      );
      await until(
        "asked again from her district",
        () => trips().length === 2 && lastTrip()["start"] === undefined,
      );
      assert.equal(districtBoxShown(root), true, "her district box");
    });
    fresh();
    app.my.holdPoint(NASHIK_POINT as never);
    world.estimates = [refusal("too_near_to_measure", { start: "her_point" })];
    await withCard("en", async (root) => {
      await until("too near said", () => Boolean(by(root, "trip-too-near")));
      assert.equal(
        by(root, "trip-too-near")?.textContent,
        words("en", "aiaic.location.trip.too_near.phone"),
        "whose",
      );
      assert.equal(trips().length, 1, "not asked again by itself");
    });
    // a point she confirmed, refused under a changed notice: let go from this tab and said; nothing to keep again
    fresh();
    app.my.holdPoint(NASHIK_POINT as never);
    world.estimates = [refusal("notice_changed", { notice: answerOf("location_notice_en") })];
    await withCard("en", async (root) => {
      await until("let go, said", () => Boolean(by(root, "trip-fell-back")));
      assert.equal(app.my.heldPoint(), null, "her point under the old notice let go");
      none(by(root, "trip-keep-again"), "no keep box for a point she confirmed");
    });
    fresh();
    phoneCopy(3, 40);
    window.localStorage.setItem(
      "aiaic.location",
      JSON.stringify({
        ...copy,
        district: "nashik",
        taluka: "Niphad",
        lat: 20.08,
        lon: 74.107,
        notice_version: "n-000000000000",
      }),
    );
    world.estimates = [refusal("notice_changed", { notice: answerOf("location_notice_en") })];
    await withCard("en", async (root) => {
      await until("the keep box again", () => Boolean(by(root, "trip-keep-again")));
      assert.equal(window.localStorage.getItem("aiaic.location"), null, "her copy off her phone");
      // and said, as the website's block says it (push 3's audit, AUD-18), the place marked as a name
      const taken = by(root, "trip-keep-again-place");
      assert.equal(
        taken?.textContent,
        words("en", "aiaic.location.keep_again.place", { place: "Niphad, Nashik, Maharashtra" }),
        "the place taken off her phone, said",
      );
      assert.equal(taken?.querySelector("[data-name]")?.textContent, "Niphad, Nashik, Maharashtra");
      assert.equal(named("endPlaceOnPhone").length, 0, "no withdrawal sent");
      const box = by(root, "trip-keep-box") as HTMLInputElement | null;
      ok(box, "the keep box");
      assert.equal(box.checked, false, "unticked");
      assert.equal(
        (by(root, "trip-keep-yes") as HTMLButtonElement | null)?.disabled,
        true,
        "Keep pressable only once ticked",
      );
      assert.equal(
        by(root, "trip-keep-yes")?.textContent,
        app.loc.NOTICE_BUTTON_WORDS.en["keep"],
        "AIAIC's own words",
      );
      await act(async () => box.click());
      await settle();
      await press(root, "trip-keep-yes");
      await until("kept again", () => named("keepPlaceOnPhone").length === 1);
      assert.deepEqual(
        named("keepPlaceOnPhone")[0]?.data,
        { notice_version: NOTICE_VERSION, lang: "en" },
        "her yes to the new notice, in the language shown",
      );
      await until(
        "her copy back, under the new notice",
        () =>
          (
            JSON.parse(window.localStorage.getItem("aiaic.location") ?? "{}") as Record<
              string,
              unknown
            >
          )["notice_version"] === NOTICE_VERSION,
      );
      await until(
        "the trip asked again from it",
        () =>
          (lastTrip()["start"] as Record<string, unknown> | undefined)?.["notice_version"] ===
          NOTICE_VERSION,
      );
      assert.deepEqual(
        trips().map((d) => {
          const st = d["start"] as Record<string, unknown> | undefined;
          return st ? `${String(st["purpose"])} ${String(st["notice_version"])}` : "none";
        }),
        ["keep_phone n-000000000000", "none", `keep_phone ${NOTICE_VERSION}`],
        "asked under the old notice; from her district while the keep box waits (never an empty card); then from her copy kept anew",
      );
      none(by(root, "trip-keep-again"), "the box gone once kept");
    });

    // (5) AIAIC says off: no start, as before
    fresh({ status: "location_status_off" });
    app.my.holdPoint(NASHIK_POINT as never);
    await withCard("en", async (root) => {
      await until("the trip asked", () => trips().length > 0);
      assert.equal(lastTrip()["start"], undefined, "no start");
      none(fromLine(root), "no From line");
    });

    // (6) Marathi: her From line, no Latin letter but the place
    fresh({ lang: "mr" });
    app.my.holdPoint({ ...NASHIK_POINT, lang: "mr" } as never);
    await withCard("mr", async (root) => {
      await until("her start said", () => Boolean(fromLine(root)));
      const line = fromLine(root)?.cloneNode(true) as HTMLElement;
      for (const n of [...line.querySelectorAll("[data-name]")]) n.remove();
      assert.deepEqual(
        (line.textContent ?? "").match(/[A-Za-z]+/g) ?? [],
        [],
        "mr: no Latin word on her From line",
      );
    });
    app.my.forgetHeldPoint();
    window.localStorage.clear();
  });

  test("L15 her ask form (`/ask`): what she confirmed fills its own fields through their setters; a part not found is left empty with one line at its field, and the focus goes to the first empty field", async () => {
    await learn();
    const R = app.router;
    const mountAsk = async () => {
      const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
      const root = R.createRootRoute({
        component: () =>
          h(app.QueryClientProvider, {
            client: qc,
            children: h(app.I18nProvider, { initialLang: "en", children: h(R.Outlet) }),
          }),
      });
      const askRoute = app.AskRoute.update({
        id: "/ask",
        path: "/ask",
        getParentRoute: () => root,
      } as never);
      const router = R.createRouter({
        routeTree: root.addChildren([askRoute as never]),
        history: R.createMemoryHistory({ initialEntries: ["/ask"] }),
      });
      const container = document.createElement("div");
      document.body.appendChild(container);
      const reactRoot = app.createRoot(container);
      await act(async () => {
        await router.load();
        reactRoot.render(h(R.RouterProvider, { router: router as never }));
      });
      await until("the button on her form", () => Boolean(by(container, "loc-open")));
      return {
        container,
        unmount: async () => {
          await act(async () => reactRoot.unmount());
          container.remove();
        },
      };
    };
    // her place not shared, no photo: both fields left empty, a line at each, the focus on the district
    fresh();
    geo.answer = { code: 1 };
    await inStart(async () => {
      const m = await mountAsk();
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-skip")));
        await press(m.container, "loc-photo-skip");
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the indicator", () => Boolean(by(m.container, "loc-finish")));
        await press(m.container, "loc-finish");
        await settle(60);
        assert.equal(
          by(m.container, "ask-fill-place")?.textContent,
          words("en", "aiaic.location.fill.place"),
          "the district's line",
        );
        assert.equal(
          by(m.container, "ask-fill-crop")?.textContent,
          words("en", "aiaic.location.fill.crop"),
          "the crop's line",
        );
        const first = document.getElementById("ask-district")?.querySelector("button");
        ok(first && document.activeElement === first, "the focus on the district");
      } finally {
        await m.unmount();
      }
    });
    // both found: the district, taluka and crop filled; no line
    fresh();
    await inStart(async () => {
      const m = await mountAsk();
      try {
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        await press(m.container, "loc-notice-use");
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm-use")));
        await press(m.container, "loc-confirm-use");
        await until("the crop step", () => Boolean(by(m.container, "pf-correct")));
        await press(m.container, "pf-correct");
        await until("the indicator", () => Boolean(by(m.container, "loc-finish")));
        await press(m.container, "loc-finish");
        await settle(100);
        const district =
          document.getElementById("ask-district")?.querySelector("button")?.textContent ?? "";
        const crop =
          document.getElementById("ask-crop")?.querySelector("button")?.textContent ?? "";
        ok(district.includes("Sindhudurg"), `the district filled (${district})`);
        ok(crop.includes("Grape"), `the crop filled (${crop})`);
        assert.equal(
          (by(m.container, "aiaic-taluka") as HTMLSelectElement | null)?.value,
          "Kudal",
          "the taluka filled",
        );
        none(by(m.container, "ask-fill-place"), "no line at the district");
        none(by(m.container, "ask-fill-crop"), "no line at the crop");
        // the steps closed: the focus on the district field, now filled, never left on the page's body (LOC-DESIGN's
        // review, A2)
        const first = document.getElementById("ask-district")?.querySelector("button");
        ok(
          first && document.activeElement === first,
          "both found: the focus on the district, filled",
        );
      } finally {
        await m.unmount();
      }
    });
  });

  // ============================================================================ L19: a photo dropped (LA-PHOTO)

  type Transfer = { files: File[]; types: string[]; dropEffect: string; effectAllowed: string };
  /** One drag event on an element, as a browser sends it with its files (jsdom has no DataTransfer of its own). */
  const drag = (el: Element, type: string, files: File[]) => {
    const transfer: Transfer = {
      files,
      types: ["Files"],
      dropEffect: "none",
      effectAllowed: "all",
    };
    const ev = new window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(ev, "dataTransfer", { value: transfer });
    el.dispatchEvent(ev);
    return { ev, transfer };
  };
  /** Files dragged over an element and dropped on it; whether the ring showed while they were over it. */
  const dropOn = async (el: Element, files: File[]) => {
    const seen: { over?: ReturnType<typeof drag>; dropped?: ReturnType<typeof drag> } = {};
    await act(async () => {
      drag(el, "dragenter", files);
      seen.over = drag(el, "dragover", files);
    });
    const ring = el.hasAttribute("data-over");
    await act(async () => {
      seen.dropped = drag(el, "drop", files);
    });
    await settle(60);
    ok(seen.over && seen.dropped, "dragged and dropped");
    return { ring, over: seen.over, dropped: seen.dropped };
  };

  test("L19 a photo dropped on her two photo buttons (LA-PHOTO): the first file dropped is taken only when it is a JPEG, PNG or WebP, as one she chose; any other (a PDF, a HEIC, a GIF, a JPEG second after a PDF) is refused by its name and never given on; the browser never opens what she drops in place of her page; the ring does not flicker over the buttons; camera and gallery kept with the file boxes' own list; the hint and the refusal in Marathi and Hindi with no Latin letter outside the file's name; at the button's photo step the dropped photo is the one checked; her only file boxes are these", async () => {
    const PP = app.pick.PhotoPick;
    const photo = (name: string, type = "image/jpeg") =>
      new window.File([PHOTO_BYTES], name, { type });
    const other = (name: string, type: string) => new window.File(["%PDF-1.4"], name, { type });
    const PDF = "application/pdf";
    const taken: File[] = [];
    const m = await mountThis("en", h(PP, { testid: "pp", onPick: (f: File) => taken.push(f) }));
    try {
      const zone = by(m.container, "pp-drop");
      ok(zone, "the drop zone");
      // camera and gallery kept, on the zone, with the file boxes' own list
      ok(by(zone, "pp-camera") && by(zone, "pp-gallery"), "camera and gallery, on the zone");
      const cameraBox = by(m.container, "pp-camera-file") as HTMLInputElement | null;
      const galleryBox = by(m.container, "pp-gallery-file") as HTMLInputElement | null;
      ok(cameraBox && galleryBox, "the two file boxes");
      assert.equal(cameraBox.accept, "image/jpeg,image/png,image/webp", "the camera's types");
      assert.equal(galleryBox.accept, "image/jpeg,image/png,image/webp", "the gallery's types");
      assert.equal(cameraBox.getAttribute("capture"), "environment", "the camera opens the camera");
      assert.equal(galleryBox.hasAttribute("capture"), false, "the gallery opens her photos");
      assert.equal(
        by(m.container, "pp-drop-hint")?.textContent,
        words("en", "plant.photo.drop"),
        "the hint",
      );
      // refused, each by its name, nothing given on, the browser never opening it
      for (const [file, name] of [
        [other("field-notes.pdf", PDF), "field-notes.pdf"],
        [other("IMG_2041.HEIC", "image/heic"), "IMG_2041.HEIC"],
        [other("leaf.gif", "image/gif"), "leaf.gif"],
      ] as const) {
        const d = await dropOn(zone, [file]);
        ok(d.ring, `${name}: the ring while it is over the buttons`);
        assert.equal(d.over.transfer.dropEffect, "copy", `${name}: a copy, said to the browser`);
        ok(
          d.over.ev.defaultPrevented && d.dropped.ev.defaultPrevented,
          `${name}: the browser does not open it in place of her page`,
        );
        assert.equal(zone.hasAttribute("data-over"), false, `${name}: the ring gone at the drop`);
        const refused = by(m.container, "pp-drop-refused");
        ok(refused, `${name} refused`);
        assert.equal(
          refused.textContent,
          words("en", "plant.photo.drop_refused", { name }),
          `${name}: said by its name`,
        );
        assert.equal(
          refused.querySelector("[data-name]")?.textContent,
          name,
          `${name}: its name marked as a name`,
        );
        assert.equal(refused.getAttribute("role"), "alert", `${name}: said aloud`);
      }
      // the first file decides: a PDF first, a photo second
      await dropOn(zone, [other("notes.pdf", PDF), photo("leaf.jpg")]);
      assert.equal(
        by(m.container, "pp-drop-refused")?.querySelector("[data-name]")?.textContent,
        "notes.pdf",
        "the first file decides",
      );
      // something dragged that is no file (a link, some words): nothing
      await dropOn(zone, []);
      assert.equal(taken.length, 0, "nothing refused is given on");
      // taken: a JPEG (first, before a PDF), a PNG and a WebP, each as she chose it; the refusal let go
      await dropOn(zone, [photo("leaf.jpg"), other("notes.pdf", PDF)]);
      none(by(m.container, "pp-drop-refused"), "the refusal let go once a photo is taken");
      await dropOn(zone, [photo("leaf.png", "image/png")]);
      await dropOn(zone, [photo("leaf.webp", "image/webp")]);
      assert.deepEqual(
        taken.map((f) => [f.name, f.type, f.size]),
        [
          ["leaf.jpg", "image/jpeg", PHOTO_BYTES.length],
          ["leaf.png", "image/png", PHOTO_BYTES.length],
          ["leaf.webp", "image/webp", PHOTO_BYTES.length],
        ],
        "each taken as she chose it",
      );
      // the gallery still takes her photo, and lets a refusal go too
      await dropOn(zone, [other("notes.pdf", PDF)]);
      ok(by(m.container, "pp-drop-refused"), "refused again");
      Object.defineProperty(galleryBox, "files", {
        value: [photo("from-gallery.jpg")],
        configurable: true,
      });
      await act(async () => {
        galleryBox.dispatchEvent(new window.Event("change", { bubbles: true }));
      });
      await settle();
      assert.equal(taken.at(-1)?.name, "from-gallery.jpg", "the gallery kept");
      none(by(m.container, "pp-drop-refused"), "the refusal let go by the gallery");
      // the ring stays while she crosses onto a button inside, and goes when she leaves the zone
      const camera = by(zone, "pp-camera");
      ok(camera, "the camera's button");
      await act(async () => {
        drag(zone, "dragenter", [photo("a.jpg")]);
        drag(camera, "dragenter", [photo("a.jpg")]);
        drag(zone, "dragleave", [photo("a.jpg")]);
      });
      ok(zone.hasAttribute("data-over"), "still over: she is on a button inside");
      await act(async () => {
        drag(camera, "dragleave", [photo("a.jpg")]);
      });
      assert.equal(zone.hasAttribute("data-over"), false, "gone when she leaves the zone");
    } finally {
      await m.unmount();
    }
    // the hint and the refusal in Marathi and Hindi
    for (const lang of ["mr", "hi"] as const) {
      const n = await mountThis(lang, h(PP, { testid: "pp", onPick: () => undefined }));
      try {
        const zone = by(n.container, "pp-drop");
        ok(zone, `${lang}: the zone`);
        const hint = by(n.container, "pp-drop-hint")?.textContent ?? "";
        assert.equal(hint, words(lang, "plant.photo.drop"), `${lang}: the hint`);
        ok(!LATIN.test(hint), `${lang}: no Latin letter in the hint`);
        await dropOn(zone, [other("field-notes.pdf", PDF)]);
        const refused = by(n.container, "pp-drop-refused");
        ok(refused, `${lang}: refused`);
        assert.equal(
          refused.textContent,
          words(lang, "plant.photo.drop_refused", { name: "field-notes.pdf" }),
          `${lang}: in her words`,
        );
        const bare = refused.cloneNode(true) as HTMLElement;
        bare.querySelectorAll("[data-name]").forEach((e) => e.remove());
        ok(!LATIN.test(bare.textContent ?? ""), `${lang}: no Latin letter outside the file's name`);
      } finally {
        await n.unmount();
      }
    }
    // at the button's photo step: a refusal keeps her there; the photo dropped is the one checked, as a chosen one
    await learn();
    fresh({ crop: "plant_one_farmer_photo_first_ask_en" });
    await inStart(async () => {
      const b = await mountButton("en");
      try {
        await press(b.container, "loc-open");
        await until("the photo step", () => Boolean(by(b.container, "loc-photo-step")));
        const zone = by(b.container, "loc-photo-drop");
        ok(zone, "the button's photo step takes a drop");
        await dropOn(zone, [other("field-notes.pdf", PDF)]);
        ok(by(b.container, "loc-photo-drop-refused"), "refused at the button's photo step");
        ok(by(b.container, "loc-photo-step"), "still at the photo step");
        await dropOn(zone, [photo("my-field-photo.jpg")]);
        await until("the notice", () => Boolean(by(b.container, "loc-notice-choose")));
        await press(b.container, "loc-notice-choose");
        await until("the crop step", () => Boolean(by(b.container, "loc-crop")));
        const checks = named("checkButtonCrop");
        assert.equal(checks.length, 1, "one photo checked: the refused file never sent");
        assert.equal(
          checks[0]?.data["image"],
          `data:image/jpeg;base64,${Buffer.from(PHOTO_BYTES).toString("base64")}`,
          "the photo dropped, sent as a chosen one is",
        );
      } finally {
        await b.unmount();
      }
    });
    // her only file boxes are PhotoPick's, and her plant check, photo-first and the button draw it
    const boxes = [...walkSrc()].filter((f) => /type="file"|type: "file"/.test(sourceOf(f)));
    assert.deepEqual(boxes, ["components/farm/PhotoPick.tsx"], "her only file boxes");
    for (const user of [
      "components/farm/PlantCheck.tsx",
      "components/farm/PhotoFirst.tsx",
      "components/farm/location/StartFromPhoto.tsx",
    ])
      ok(/<PhotoPick\s+testid=/.test(sourceOf(user)), `${user} draws PhotoPick`);
  });

  // ============================================================================ L20: Forget beside every use

  test("L20 \"Forget my location\" beside every use of her kept place (AIAIC's notice; her privacy page; RC-08): her trip card started from her account's place or this phone's copy offers it under its From line; signed in, AIAIC forgets her account's place; a guest's copy goes from this phone and her phone's agreement is ended at AIAIC; the card says so and measures from her district again; a refusal is said with her place still used; a point she confirmed on this visit (nothing of it kept) has none; in Marathi, no Latin letter", async () => {
    await learn();
    // the advice her form asked, to which it gave the point she confirmed (the one check's CK-F2)
    const ADVICE = app.my.adviceKey({ state: "mh", region: "nashik", crop: "onion" });
    const CARD = {
      crop: "onion",
      cropLabel: "Onion",
      quantityQ: 10,
      fromState: "mh",
      fromDistrict: "nashik",
      toMandi: "Lasalgaon",
      forAdvice: ADVICE,
    };
    const trips = () => named("getTransportEstimate").map((a) => a.data);
    const lastTrip = () => trips().at(-1) ?? {};
    const fromLine = (root: ParentNode) => by(root, "trip-from-location");
    const withCard = async (lang: Lang, run: (root: HTMLElement) => Promise<void>) => {
      await inStart(async () => {
        const m = await mountThis(lang, h(app.card.TransportCostCard, CARD));
        try {
          await run(m.container);
        } finally {
          await m.unmount();
        }
      });
    };
    const NONE_KEPT = () => ({
      ok: true,
      data: loc.myLocationOf(answerOf("location_my_location_none")),
    });

    // a point she confirmed on this visit: nothing of it is kept, so nothing to forget
    fresh();
    app.my.holdPoint({
      point: { lat: 20.08, lon: 74.107, accuracy_m: 12 },
      noticeVersion: NOTICE_VERSION,
      lang: "en",
      purpose: "use_once",
      state: "mh",
      district: "nashik",
      taluka: "Niphad",
      kept: false,
      advice: ADVICE,
    } as never);
    await withCard("en", async (root) => {
      await until("her start said", () => Boolean(fromLine(root)));
      assert.equal(fromLine(root)?.getAttribute("data-whose"), "phone", "this phone's location");
      none(by(root, "trip-forget"), "no Forget for a point she confirmed");
    });

    // signed in, her account's place: a refusal said with her place still used; then forgotten at AIAIC, said, and the
    // trip measured from her district
    fresh({ signedIn: true });
    world.forget = () => ({ ok: false, problem: { code: "aiaic_unavailable" } });
    await withCard("en", async (root) => {
      await until(
        "her kept place used",
        () => fromLine(root)?.getAttribute("data-whose") === "kept",
      );
      const button = by(root, "trip-forget-press");
      ok(button, "Forget my location beside her kept place");
      assert.equal(button.textContent, words("en", "aiaic.location.forget"), "AIAIC's own words");
      await until("the trip asked from her place", () => trips().length > 0);
      assert.deepEqual(lastTrip()["start"], { kind: "kept" }, "from her kept place");
      await press(root, "trip-forget-press");
      await until("the refusal said", () => Boolean(by(root, "trip-forget-failed")));
      assert.equal(
        by(root, "trip-forget-failed")?.textContent,
        words("en", "aiaic.location.forget_failed"),
        "said",
      );
      assert.equal(fromLine(root)?.getAttribute("data-whose"), "kept", "her place still used");
      world.forget = () => ({ ok: true, data: answerOf("location_forget_my_location") });
      world.myLocation = NONE_KEPT;
      await press(root, "trip-forget-press");
      await until("forgotten, said", () => Boolean(by(root, "trip-forgotten")));
      assert.equal(
        by(root, "trip-forgotten")?.textContent,
        words("en", "aiaic.location.forgotten"),
        "said",
      );
      assert.equal(named("forgetMyLocation").length, 2, "asked of AIAIC at each press");
      assert.equal(named("endPlaceOnPhone").length, 0, "no phone's agreement to end, signed in");
      none(fromLine(root), "no From line");
      none(by(root, "trip-forget"), "nothing more to forget");
      await until("asked again from her district", () => lastTrip()["start"] === undefined);
    });

    // a guest's copy on this phone: gone from the phone, her phone's agreement ended at AIAIC, said, measured from her
    // district
    fresh();
    phoneCopy(3, 40);
    const copy = JSON.parse(window.localStorage.getItem("aiaic.location") as string) as Record<
      string,
      unknown
    >;
    window.localStorage.setItem(
      "aiaic.location",
      JSON.stringify({ ...copy, district: "nashik", taluka: "Niphad", lat: 20.08, lon: 74.107 }),
    );
    await withCard("en", async (root) => {
      await until(
        "her kept place used",
        () => fromLine(root)?.getAttribute("data-whose") === "kept",
      );
      await until("the trip asked from her copy", () => trips().length > 0);
      assert.equal(
        lastTrip()["start"] && (lastTrip()["start"] as Record<string, unknown>)["purpose"],
        "keep_phone",
        "from this phone's copy",
      );
      await press(root, "trip-forget-press");
      await until("forgotten, said", () => Boolean(by(root, "trip-forgotten")));
      assert.equal(copyThere(), false, "her copy gone from this phone");
      await until(
        "her phone's agreement ended at AIAIC",
        () => named("endPlaceOnPhone").length === 1,
      );
      assert.equal(named("forgetMyLocation").length, 0, "no account's place asked of AIAIC");
      none(fromLine(root), "no From line");
      await until("asked again from her district", () => lastTrip()["start"] === undefined);
    });

    // in Marathi: AIAIC's own words, no Latin letter
    fresh({ signedIn: true });
    await withCard("mr", async (root) => {
      await until(
        "her kept place used",
        () => fromLine(root)?.getAttribute("data-whose") === "kept",
      );
      const said = by(root, "trip-forget")?.textContent ?? "";
      assert.equal(said, words("mr", "aiaic.location.forget"), "mr: her words");
      ok(!LATIN.test(said), "mr: no Latin letter");
    });
    window.localStorage.clear();
  });
  // ============================================================================ L21: her privacy page (LA-PRIVACY)

  /** AIAIC's location notice v2, part C (C1 to C6, lane LOC-LEGAL, 10 Dec 2026) and the legal read's RC-18 paragraph,
   *  as a script read them from the notice's own file (never retyped). */
  const PART_C = {
    C1: 'For the road distance, AIAIC may ask Geoapify, a routing service in the European Union, with only the two places (one of them your rounded location, if you use it: see "Your location").',
    C2: "- **Maps:** your browser loads the trip map's pictures from OpenStreetMap's servers, which see your device's internet address and the area shown.",
    C3: [
      "## Your location",
      "",
      "- **Only when you press for it.** On the Ask page, after you press \"Start from a photo and my location\", AIAIC's notice about your location is shown before your phone is asked for it; only when you press \"Use my location\" does your phone ask you, and it then gives its location once: its latitude and longitude, rounded on your phone (to about 100 metres, or to about 1 kilometre where AIAIC's operator sets it so; the notice says which), and how exact it is. Its height, direction and speed are never sent, and nothing is read in the background. It goes from your phone to Annapoorna's server over HTTPS, and from there to Krishi Sampada (AIAIC) either over HTTPS or without leaving the computer or private network Annapoorna's server runs on, always in the body of a request, never in a web address; Annapoorna's server keeps none of it and writes none of it in a log. AIAIC's own request to Geoapify, over HTTPS, carries the rounded point in that request's web address, and Geoapify keeps requests as said below.",
      '- **What for, only:** to find your district and taluka, which you check and can change before anything is used; to measure trips from there to mandis and warehouses and find the nearest ones; and, if you choose "Keep my location", to start your next advice and trips from it. Your advice is worked out from the district and taluka you confirm; only a trip\'s distance is measured from the point.',
      "- **Who receives it:** AIAIC. AIAIC finds your district and taluka from its own lists of places, and may also send the rounded point, and nothing else about you, to **Geoapify** (KEPTAGO LTD, N. Nikolaidi & T. Kolokotroni, 8011 Paphos, Cyprus), a maps service that works for AIAIC, to name the place and to measure road distances. Geoapify's servers are in the European Union, outside India, and it says it normally keeps a request for no more than a day. Your name, phone number, account and internet address are never sent to it. The map you see is drawn from **OpenStreetMap**'s servers: your phone asks them for the map pictures of the area shown, so they see your phone's internet address and that area.",
      '- **What AIAIC keeps:** not the point, unless you choose "Keep my location". A trip measured from it can stay in AIAIC\'s server\'s memory for up to a day, never on its disk. AIAIC keeps the district and taluka you confirmed, as when you choose them yourself, and, for a mandi you look at, that you measured "from your location", without the distance or the point. It keeps a record that you agreed (which notice, in which language, for which use, on which day; as a guest, a code made from this app\'s device id instead of your name), never with your location, and deletes it a year after its last use, or a year after you withdraw; if you erase your account, or use "Forget this phone\'s questions" on the Help tab, it stays that year without your account or this phone\'s code. And it counts, each day, how many times locations were found, kept, used or forgotten in each district and taluka, with no person and no point.',
      '- **If you keep it** (by ticking a separate box that is never ticked for you): the rounded point, your district and taluka and the day you agreed are kept to start your next advice and trips: on your AIAIC account when you are signed in, or only on this phone when you are not (anyone who uses this phone can see it). No backup copy holds it. It is removed when you press "Forget my location", when you erase your account, and after 12 months unused (or the period AIAIC\'s operator sets; the notice says which). A place kept only on this phone is also removed when you sign out on it, when you use "Forget this phone\'s questions" on the Help tab, and when you clear this site\'s data in your browser.',
      "- **Who sees it:** you. On AIAIC's pages its team sees your district and taluka, as for every farmer, and whether you kept a place and on which day; when they check advice for you, they see trip distances measured from your kept place, and AIAIC's pages never show them the location itself. The people who run AIAIC's server can open its database, where a kept place is held, as they can open everything else AIAIC keeps. Buyers, transport and other partners, and the officers of organisations working with AIAIC never see your location: for an order you accepted, a partner sees the district and taluka your listing names.",
      '- **Your choices:** sharing your location is optional, and your advice is the same without it. If you are under 18, do not use your location here: choose your place yourself. You can withdraw at any time, as easily as you agreed: press "Forget my location", beside every use of your kept place and, when signed in, under your name at the top. For anything else, see "Your rights" below.',
    ],
    C4: 'The app keeps in your browser: your language, your saved farm (state, district, crop, mandi, land size and chosen topics), recent answers, your "Was this useful?" answers and your last plant check result, the cookies named above, and a place you chose to keep only on this phone (see "Your location").',
    C5: "Only as described above: Krishi Sampada (AIAIC) and its team, the officers of an organisation working with AIAIC (only what is described under Selling), the partners AIAIC assigns to an order (only what is described under Selling), the buyers who buy through AIAIC (only what is described under Selling), the BHIV Vaani voice service, the team's feedback store, Geoapify and Cashfree, AIAIC's payment processor (both through AIAIC), and Google Fonts and OpenStreetMap's map servers (both asked by your own browser); and authorities, when the law requires it. We do not sell personal data.",
    C6: "From 14 May 2027, if the grievance officer does not resolve your complaint, you may also complain to the Data Protection Board of India.",
    RC18: 'In a request, name the username you sign in with; on a phone without an account, use the app\'s own presses: "Forget this phone\'s questions" on the Help tab, and "Forget my location" for a place kept on this phone. The grievance officer answers within one month of receiving your message. You can name a person to use these rights for you if you die or cannot act: write to the grievance officer with their name and how to reach them.',
  };
  test("L21 her privacy page says her location as built (LA-PRIVACY; AIAIC's notice v2, part C, word for word; the legal read's RC-09, RC-17 and RC-18): Geoapify in the European Union with her rounded location; the trip map's OpenStreetMap pictures after the Fonts line; the section \"Your location\" before \"Help questions\", as her own parser draws it (its seven items by their leads, nothing else); the place kept only on this phone in her device list, and her searches there (what each holds, never the time or her location, none on distress, the store's own 10 and 30 days, whose, and each press that forgets them, by her app's own names); OpenStreetMap in her sharing list; the Board's day, then the identifier, the one month and nomination; every name it quotes is her app's own words or AIAIC's served ones, and its 100 metres, 1 kilometre and 12 months are AIAIC's status's; no D-296 word and no slot in its new lines", () => {
    const page = fs
      .readFileSync(path.join(SRC, "content", "policies", "privacy.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    const lines = page.split("\n");
    const at = (pred: (l: string) => boolean, what: string): number => {
      const hits = lines.flatMap((l, i) => (pred(l) ? [i] : []));
      assert.equal(hits.length, 1, `${what}: one line`);
      return hits[0] as number;
    };
    const line = (i: number) => lines[i] ?? "";
    // C1 and C2
    ok(
      line(
        at((l) => l.startsWith("- **Storage and transport:**"), "storage and transport"),
      ).endsWith(" " + PART_C.C1),
      "C1: Geoapify in the European Union, with her rounded location",
    );
    const fonts = at((l) => l.startsWith("- **Fonts:**"), "the Fonts line");
    assert.equal(line(fonts + 1), PART_C.C2, "C2: the trip map's pictures, after the Fonts line");
    // C3: the section whole, after that list and before "Help questions"
    const sec = at((l) => l === "## Your location", "the section's heading");
    assert.deepEqual(lines.slice(sec, sec + PART_C.C3.length), PART_C.C3, "C3, word for word");
    assert.deepEqual([line(sec - 2), line(sec - 1)], [PART_C.C2, ""], "after the list's Maps line");
    assert.deepEqual(
      lines.slice(sec + PART_C.C3.length, sec + PART_C.C3.length + 2),
      ["", "## Help questions"],
      "before Help questions",
    );
    // C4, C5, C6, then RC-18's paragraph
    ok(
      line(at((l) => l.startsWith("The app keeps in your browser:"), "the device list")).startsWith(
        PART_C.C4 + " ",
      ),
      "C4: her device list's first sentence",
    );
    assert.equal(
      line(at((l) => l.startsWith("Only as described above:"), "the sharing line")),
      PART_C.C5,
      "C5: her sharing line",
    );
    const rights = at((l) => l.startsWith("To ask what data we hold about you"), "the rights line");
    ok(line(rights).endsWith(" " + PART_C.C6), "C6: the Board's day (RC-17)");
    assert.deepEqual(lines.slice(rights + 1, rights + 3), ["", PART_C.RC18], "RC-18, under it");
    // as her own parser draws it: the section is one list of its seven items, by their leads, and nothing else
    type Inl = { kind: string; text?: string; children?: Inl[] };
    const wordsOf = (inline: Inl[]): string =>
      inline.map((n) => (n.kind === "text" ? (n.text ?? "") : wordsOf(n.children ?? []))).join("");
    const blocks = app.policy.parsePolicy(page) as unknown as {
      kind: string;
      inline?: Inl[];
      items?: Inl[][];
    }[];
    const start = blocks.findIndex(
      (b) => b.kind === "h2" && wordsOf(b.inline ?? []) === "Your location",
    );
    ok(start > -1, "her page's section");
    const next = blocks.findIndex((b, i) => i > start && (b.kind === "h2" || b.kind === "h1"));
    const section = blocks.slice(start + 1, next);
    assert.deepEqual(
      section.map((b) => b.kind),
      ["ul"],
      "the section is one list and nothing else",
    );
    const LEADS = [
      "Only when you press for it.",
      "What for, only:",
      "Who receives it:",
      "What AIAIC keeps:",
      "If you keep it",
      "Who sees it:",
      "Your choices:",
    ];
    assert.deepEqual(
      (section[0]?.items ?? []).map(
        (item) =>
          LEADS.find((lead) => wordsOf(item).startsWith(lead)) ?? wordsOf(item).slice(0, 60),
      ),
      LEADS,
      "its seven items by their leads, in order",
    );
    // every name it quotes is a press of her app or AIAIC's served button, said as each says it
    const notice = rec(answerOf("location_notice_en")["buttons"]);
    const NAMES = new Map<string, string>([
      [words("en", "aiaic.location.button"), "her button on the Ask page"],
      [String(notice["use_my_location"]), "AIAIC's notice's button"],
      [String(notice["keep"]), "AIAIC's keep box"],
      [String(notice["forget"]), "AIAIC's Forget"],
      [words("en", "aiaic.location.forget"), "her Forget"],
      [words("en", "aiaic.help.forget"), "her Help tab's Forget"],
      // not a press: how AIAIC's record of a mandi she looks at names a look measured from her location (the notice's
      // own words)
      ["from your location", "the notice's words for a look's record"],
      // not a press: her page's own section, below
      ["Your rights", "her page's section"],
    ]);
    ok(lines.indexOf("## Your rights") > sec, '"Your rights" is her page\'s section, below');
    const added = [...PART_C.C3, PART_C.RC18].join("\n");
    const quoted = [...added.matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "");
    ok(quoted.length >= 8, "it quotes her presses");
    for (const q of quoted) ok(NAMES.has(q), `"${q}" is a name her app or AIAIC says`);
    assert.equal(words("en", "aiaic.location.forget"), String(notice["forget"]), "one Forget");
    // what it says of AIAIC's settings is what AIAIC's status serves
    const status = rec(answerOf("location_status_on")["live_location"]);
    assert.deepEqual(
      [status["rounding_m"], status["coarse_m"], status["kept_days"]],
      [100, 1000, 365],
      "AIAIC serves 100 metres, 1 kilometre and 365 days",
    );
    ok(
      added.includes("to about 100 metres, or to about 1 kilometre") &&
        added.includes("after 12 months unused"),
      "said as served",
    );
    // HER SEARCHES ON HER PHONE (LA-SELL's store, `aiaic.searches`), in her device list after C4: what each holds, never
    // the time or her location, none on distress, the store's own numbers, whose, and every press that forgets them
    const deviceLine = line(
      at((l) => l.startsWith("The app keeps in your browser:"), "the device list"),
    );
    const LEAD = "**Your searches:**";
    const from = deviceLine.indexOf(LEAD);
    ok(
      from === PART_C.C4.length + 1 && deviceLine.indexOf(LEAD, from + 1) === -1,
      "her device list names her searches, once, right after C4",
    );
    const after = deviceLine.slice(from + LEAD.length);
    const searches = LEAD + (after.includes("**") ? after.slice(0, after.indexOf("**")) : after);
    for (const part of [
      "the crop, district, taluka and state of each advice you got for a crop and district, with its day",
      "never the time or your location, and none for an answer to words that read as distress",
      `your last ${app.storage.SEARCHES_KEPT} within ${app.storage.SEARCHES_DAYS} days`,
      "a mark made from your account's username (never the username itself), so that only your account is offered them",
      // the owner's default of 14 Dec 2026 (push 3's audit, AUD-12): a guest's are kept nowhere
      "while you are signed in, the crop, district, taluka and state",
      "none is kept while nobody is signed in, as selling needs an account",
      "when you sign out or erase your account",
    ])
      ok(searches.includes(part), `her searches: ${part}`);
    ok(!searches.includes("offered to no one"), "no guest's search is said to be kept");
    const searchNames = [...searches.matchAll(/"([^"]+)"/g)].map((m) => m[1] ?? "");
    ok(
      searchNames.join("|") ===
        [words("en", "aiaic.searches.title"), words("en", "aiaic.searches.forget")].join("|"),
      `her searches quote her app's own names: ${searchNames.join(", ")}`,
    );
    // the new lines: no word the owner's D-296 rule bars, and no slot
    const fresh = [
      PART_C.C1,
      PART_C.C2,
      ...PART_C.C3,
      PART_C.C4,
      searches,
      PART_C.C5,
      PART_C.C6,
      PART_C.RC18,
    ];
    for (const l of fresh) {
      ok(!/\b(yet|later|pending|planned|coming|not built)\b/i.test(l), `D-296: ${l.slice(0, 60)}`);
      ok(!l.includes("{{"), `no slot: ${l.slice(0, 60)}`);
    }
  });

  // ============================================================================ L22-L24: the one check's findings

  /** AIAIC's produce line for the button's photo (`plant.button.produce_line`), as AIAIC answered the button in each
   *  language: read from her copies of AIAIC's live recordings of the location button's photo
   *  (`plant_one_farmer_button_fill_<lang>.json`: `from_button=true`, `checks=crop`, her district's crop keys; recorded
   *  through AIAIC's API with the measured plant image; push 3's audit, AUD-13), never typed here. The other cases'
   *  answers are AIAIC's photo-first recordings with this one field added in memory, as AIAIC adds it
   *  (`plant_routes.py`, `_with_photo_first`: with every block but `leave`). */
  const BUTTON_ANSWER = (lang: Lang) => `plant_one_farmer_button_fill_${lang}`;
  const PRODUCE = (lang: Lang) => {
    const line = rec(rec(answerOf(BUTTON_ANSWER(lang))["photo_first"])["produce_line"]);
    assert.equal(
      line["code"],
      "plant.button.produce_line",
      `${BUTTON_ANSWER(lang)}: AIAIC's produce line`,
    );
    ok(
      typeof line["text"] === "string" && line["text"].length > 0,
      `${BUTTON_ANSWER(lang)}: its words`,
    );
    return { code: "plant.button.produce_line", text: String(line["text"]) };
  };
  const fromButton = (body: Record<string, unknown>, lang: Lang) => {
    const pf = body["photo_first"];
    if (pf && typeof pf === "object" && rec(pf)["correct"] !== "leave")
      rec(pf)["produce_line"] = PRODUCE(lang);
  };

  test("L22 AIAIC's produce line beside every crop the button names (the one check's CK-F1; AIAIC's contract 46; the owner's rule of 10 Dec 2026): on the button's answer it is drawn whenever AIAIC sends it, in AIAIC's own words in her language, in the card whose headline names the crop: with fill, with ask (none of its crops on her list), with suggest (her place not shared, so no list; her place found, the crop on none of its labels), in English, Marathi and Hindi; none with leave, for which AIAIC sends none, and none when AIAIC's answer carries none (nothing is written here)", async () => {
    await learn();
    const cases: [
      what: string,
      crop: string,
      lang: Lang,
      shared: boolean,
      sent: boolean,
      correct: string,
    ][] = [
      ["fill, her place found", "plant_one_farmer_photo_first_fill_en", "en", true, true, "fill"],
      [
        "fill, the button's own answer as AIAIC recorded it (nothing added here)",
        "plant_one_farmer_button_fill_en",
        "en",
        true,
        true,
        "fill",
      ],
      [
        "ask, none of its crops on her list",
        "plant_one_farmer_photo_first_ask_en",
        "en",
        true,
        true,
        "ask",
      ],
      [
        "suggest, her place not shared (no list)",
        "plant_one_farmer_photo_first_suggest_en",
        "en",
        false,
        true,
        "suggest",
      ],
      [
        "suggest, her place found (the crop on none of its labels)",
        "plant_one_farmer_photo_first_suggest_en",
        "en",
        true,
        true,
        "suggest",
      ],
      [
        "suggest in Marathi, her place not shared",
        "plant_one_farmer_photo_first_suggest_mr",
        "mr",
        false,
        true,
        "suggest",
      ],
      [
        "suggest in Hindi, her place not shared",
        "plant_one_farmer_photo_first_suggest_hi",
        "hi",
        false,
        true,
        "suggest",
      ],
      [
        "leave (AIAIC sends none)",
        "plant_one_farmer_photo_first_leave_en",
        "en",
        true,
        true,
        "leave",
      ],
      [
        "fill, AIAIC's answer carrying none",
        "plant_one_farmer_photo_first_fill_en",
        "en",
        true,
        false,
        "fill",
      ],
    ];
    for (const [what, crop, lang, shared, sent, correct] of cases) {
      // the button's own recording carries its line: drawn as AIAIC answered, unedited
      fresh({ lang, crop, cropEdit: sent && !crop.includes("_button_") ? fromButton : null });
      if (!shared) geo.answer = { code: 1 };
      await inStart(async () => {
        const m = await mountButton(lang);
        try {
          await press(m.container, "loc-open");
          await until(`${what}: the photo step`, () => Boolean(by(m.container, "loc-photo-step")));
          await choosePhoto(m.container);
          await until(`${what}: the notice`, () => Boolean(by(m.container, "loc-notice-use")));
          await press(m.container, "loc-notice-use");
          if (shared) {
            await until(`${what}: the confirm step`, () =>
              Boolean(by(m.container, "loc-confirm-use")),
            );
            await press(m.container, "loc-confirm-use");
          }
          await until(`${what}: the crop step`, () => Boolean(by(m.container, "loc-crop")));
          const card = by(m.container, "pf-card");
          ok(card, `${what}: AIAIC's answer drawn`);
          assert.equal(card.getAttribute("data-correct"), correct, `${what}: AIAIC's block`);
          ok(by(card, "pf-headline")?.textContent, `${what}: its headline`);
          const line = by(card, "pf-produce-line");
          if (sent && correct !== "leave") {
            assert.equal(
              line?.textContent,
              PRODUCE(lang).text,
              `${what}: AIAIC's produce line, in its own words`,
            );
            if (lang !== "en") ok(!LATIN.test(line?.textContent ?? ""), `${what}: no Latin letter`);
          } else none(line, `${what}: no produce line`);
        } finally {
          await m.unmount();
        }
      });
    }
  });

  test("L23 the button, and every line that tells her to press it, only where it can be drawn (the one check's CK-F4 and CK-F3): on a page that is not secure (`window.isSecureContext` false: the browser gives no location there) the button is not drawn though AIAIC's status is on and read; on a secure page it is; her account's \"No place is kept for you\" and \"agree again\" lines tell her to press it and tick the keep box only while both can be drawn here (AIAIC's status on, its keep on, a secure page), else they say only what is true; in English, Marathi and Hindi, no Latin letter on a Marathi or Hindi line", async () => {
    await learn();
    const secureIs = (value: boolean) =>
      Object.defineProperty(window, "isSecureContext", { value, configurable: true });
    // the button: none on a page that is not secure; on a secure page, drawn
    for (const secure of [false, true]) {
      fresh();
      secureIs(secure);
      try {
        await inStart(async () => {
          const m = await mountThis(
            "en",
            h(app.button.StartFromPhoto, { estate: "mh", onDone: () => undefined }),
          );
          try {
            await until("her status read", () => named("getLocateStatus").length > 0);
            if (secure)
              await until("a secure page: the button", () => Boolean(by(m.container, "loc-open")));
            else {
              await settle(120);
              none(by(m.container, "loc-open"), "a page that is not secure: no button");
              none(by(m.container, "loc"), "a page that is not secure: nothing of it drawn");
            }
          } finally {
            await m.unmount();
          }
        });
      } finally {
        secureIs(true);
      }
    }
    // her account's lines: none kept, and a kept place whose notice changed
    const NONE = () => ({
      ok: true,
      data: loc.myLocationOf(answerOf("location_my_location_none")),
    });
    const AGAIN = () => {
      const k = KEPT() as {
        ok: true;
        data: { kept: Record<string, unknown>; consents: unknown[] };
      };
      return { ...k, data: { ...k.data, kept: { ...k.data.kept, agree_again: true } } };
    };
    const LINES = [
      ["none", "aiaic.location.kept.none"],
      ["agree-again", "aiaic.location.kept.agree_again"],
    ] as const;
    const said = async (
      lang: Lang,
      over: Partial<World>,
      secure: boolean,
      line: (typeof LINES)[number][0],
    ) => {
      fresh({ lang, signedIn: true, myLocation: line === "none" ? NONE : AGAIN, ...over });
      secureIs(secure);
      let got: { how: string | null; text: string } = { how: null, text: "" };
      try {
        await inStart(async () => {
          const m = await mountThis(lang, h(app.kept.MyLocation, {}));
          try {
            await until(`${line}: said`, () => Boolean(by(m.container, `my-location-${line}`)));
            await settle(60);
            const p = by(m.container, `my-location-${line}`);
            got = { how: p?.getAttribute("data-how") ?? null, text: p?.textContent ?? "" };
          } finally {
            await m.unmount();
          }
        });
      } finally {
        secureIs(true);
      }
      return got;
    };
    const WHERE: [what: string, over: Partial<World>, secure: boolean, how: boolean][] = [
      ["AIAIC's status on, its keep on, a secure page", {}, true, true],
      ["AIAIC's switch off", { status: "location_status_off" }, true, false],
      ["its keep off", { status: "location_status_keep_off" }, true, false],
      ["a page that is not secure", {}, false, false],
      ["AIAIC's status not read (unreachable)", { statusFails: true }, true, false],
    ];
    for (const [what, over, secure, how] of WHERE)
      for (const [line, key] of LINES)
        assert.deepEqual(
          await said("en", over, secure, line),
          { how: how ? "yes" : "no", text: words("en", how ? key : `${key}_no_button`) },
          `${what}, ${line}: ${how ? "how to keep one" : "only what is true"}`,
        );
    for (const lang of ["mr", "hi"] as const)
      for (const [line, key] of LINES) {
        const got = await said(lang, { status: "location_status_off" }, true, line);
        assert.deepEqual(
          got,
          { how: "no", text: words(lang, `${key}_no_button`) },
          `${lang}, AIAIC's switch off, ${line}: in her words`,
        );
        ok(!LATIN.test(got.text), `${lang}, ${line}: no Latin letter`);
      }
    // the lines said without the button name no press of it, and fill no slot
    for (const lang of LANGS)
      for (const [, key] of LINES) {
        const w = words(lang, `${key}_no_button`);
        ok(!w.includes(words(lang, "aiaic.location.button")), `${lang} ${key}: names no button`);
        ok(!w.includes("{"), `${lang} ${key}: no slot`);
      }
  });

  test("L24 the point she confirmed lives only as long as the advice it was found for (the one check's CK-F6 and CK-F2): \"Back to the form\", \"Try again\" and a new press each let it go; on her form (`/ask`) it is given to the advice her form asks, when asked for the place she confirmed, and that advice's pages (`/result`, `/advice/<service>`) start her trips from it; it is let go when she leaves them (another advice of the same district with no new press, her form again, her sale), when she leaves her form without asking, and when her form asks for a place chosen by hand; her app's root watches every page, and only an advice's pages give a trip card an advice", async () => {
    await learn();

    // (a) the button alone (CK-F6)
    const confirmed = async (root: ParentNode) => {
      await press(root, "loc-open");
      await until("the photo step", () => Boolean(by(root, "loc-photo-step")));
      await choosePhoto(root);
      await until("the notice", () => Boolean(by(root, "loc-notice-use")));
      await press(root, "loc-notice-use");
      await until("the confirm step", () => Boolean(by(root, "loc-confirm-use")));
      await press(root, "loc-confirm-use");
      await until("the crop step", () => Boolean(by(root, "pf-correct")));
      ok(my.heldPoint(), "her point held at her confirm");
    };
    fresh();
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        await confirmed(m.container);
        await press(m.container, "loc-cancel");
        ok(by(m.container, "loc-open"), "closed");
        assert.equal(my.heldPoint(), null, '"Back to the form": her point let go');
        assert.equal(m.done.length, 0, "nothing given to her form");
        await confirmed(m.container);
        await press(m.container, "pf-correct");
        await until("the indicator", () => Boolean(by(m.container, "loc-again")));
        await press(m.container, "loc-again");
        assert.equal(my.heldPoint(), null, '"Try again": her point let go');
        await until("the photo step again", () => Boolean(by(m.container, "loc-cancel")));
        await press(m.container, "loc-cancel");
        await confirmed(m.container);
        await press(m.container, "pf-correct");
        await until("the indicator", () => Boolean(by(m.container, "loc-finish")));
        await press(m.container, "loc-finish");
        ok(
          my.heldPoint() && my.heldPoint()?.advice === null,
          "her press to the form: held, given to no advice before her form asks",
        );
        await press(m.container, "loc-open");
        assert.equal(my.heldPoint(), null, "a new press: her point let go");
      } finally {
        await m.unmount();
      }
    });

    // (b) the rule (`my-location.ts`)
    const pointAt = (over: Record<string, unknown> = {}) =>
      ({
        point: { lat: 16.13, lon: 73.68, accuracy_m: 12 },
        noticeVersion: NOTICE_VERSION,
        lang: "en",
        purpose: "use_once",
        state: "mh",
        district: "sindhudurg",
        taluka: "Kudal",
        kept: false,
        advice: null,
        ...over,
      }) as never;
    const GRAPE = my.adviceKey({ state: "mh", region: "sindhudurg", crop: "grape" });
    const TOMATO = my.adviceKey({ state: "mh", region: "sindhudurg", crop: "tomato" });
    assert.equal(GRAPE, "mh|sindhudurg|grape", "an advice's key: its state, district and crop");
    assert.equal(
      my.adviceKey({ state: "MH", region: " Sindhudurg ", crop: "Grape", taluka: "Kudal" }),
      GRAPE,
      "read as her pages read them; the taluka no part of it (her details' way back drops it)",
    );
    assert.equal(
      my.adviceKey({ region: "sindhudurg", crop: "grape" }),
      GRAPE,
      "no state: Maharashtra, as her pages read it",
    );
    assert.equal(
      my.adviceKey({ state: "Madhya Pradesh", region: "indore", crop: "soybean" }),
      "mp|indore|soybean",
      "Madhya Pradesh by its name too, as her pages read it",
    );
    ok(TOMATO !== GRAPE, "another crop: another advice");
    // her form asks
    const afterAsk = (held: Record<string, unknown> | null, asked: Record<string, unknown>) => {
      my.forgetHeldPoint();
      if (held) my.holdPoint(pointAt(held));
      my.heldPointAsked(asked);
      return my.heldPoint();
    };
    const ASKED = { state: "mh", region: "sindhudurg", taluka: "Kudal", crop: "grape" };
    assert.equal(afterAsk({}, ASKED)?.advice, GRAPE, "asked for the place she confirmed: given");
    assert.equal(
      afterAsk({}, { ...ASKED, taluka: "" })?.advice,
      GRAPE,
      "asked with no taluka: given",
    );
    assert.equal(
      afterAsk({ taluka: null }, { ...ASKED, taluka: "" })?.advice,
      GRAPE,
      "a point matched to its district alone, asked with no taluka: given",
    );
    const LET_GO: [string, Record<string, unknown>, Record<string, unknown>][] = [
      ["another district (a place chosen by hand)", {}, { ...ASKED, region: "nashik" }],
      ["no district her list holds", {}, { ...ASKED, region: "" }],
      ["another taluka (chosen by hand)", {}, { ...ASKED, taluka: "Malvan" }],
      ["a taluka she chose, for a point matched to its district alone", { taluka: null }, ASKED],
      ["another state", {}, { ...ASKED, state: "mp" }],
      ["her form asked again with no new press", { advice: GRAPE }, ASKED],
    ];
    for (const [what, held, asked] of LET_GO)
      assert.equal(afterAsk(held, asked), null, `${what}: let go`);
    assert.equal(afterAsk(null, ASKED), null, "none held: none given");
    // a trip card's start
    const given = pointAt({ advice: GRAPE });
    const CARD_AT = { estate: "mh", district: "sindhudurg", taluka: "Kudal" };
    assert.equal(
      my.pointFor(given, { ...CARD_AT, advice: GRAPE }),
      given,
      "its advice's card: from it",
    );
    assert.equal(
      my.pointFor(given, { ...CARD_AT, taluka: null, advice: GRAPE }),
      given,
      "its advice's card naming no taluka: from it",
    );
    const NO_START: [string, unknown, Record<string, unknown>][] = [
      ["another advice's card, the same district", given, { ...CARD_AT, advice: TOMATO }],
      ["a card of no advice (her sale, her orders)", given, { ...CARD_AT, advice: null }],
      ["a card that names no advice", given, CARD_AT],
      ["a point given to no advice", pointAt(), { ...CARD_AT, advice: GRAPE }],
      ["another taluka", given, { ...CARD_AT, taluka: "Malvan", advice: GRAPE }],
      ["another district", given, { ...CARD_AT, district: "nashik", advice: GRAPE }],
      ["another state", given, { ...CARD_AT, estate: "mp", advice: GRAPE }],
    ];
    for (const [what, held, place] of NO_START)
      assert.equal(my.pointFor(held as never, place as never), null, `${what}: none`);
    // the page she is on
    const ADDRESS = {
      region: "sindhudurg",
      taluka: "Kudal",
      crop: "grape",
      state: "mh",
      services: "market,storage",
    };
    assert.equal(my.heldPointPage("/ask", {}), my.FORM_PAGE, "her form");
    assert.equal(my.heldPointPage("/ask/", ADDRESS), my.FORM_PAGE, "her form, a slash after");
    assert.equal(my.heldPointPage("/result", ADDRESS), GRAPE, "its advice's answer");
    assert.equal(my.heldPointPage("/advice/market", { ...ADDRESS, i: 0 }), GRAPE, "its details");
    assert.equal(
      my.heldPointPage("/advice/storage", { ...ADDRESS, taluka: undefined }),
      GRAPE,
      "its details, by their way back with no taluka",
    );
    assert.equal(
      my.heldPointPage("/result", { ...ADDRESS, crop: "tomato" }),
      TOMATO,
      "another advice's answer",
    );
    for (const p of ["/", "/help", "/listing/new", "/orders/o-1", "/review", "/storage"])
      assert.equal(my.heldPointPage(p, ADDRESS), "", `${p}: a page of no advice's trips`);
    // kept only where it belongs
    const KEPT_ON: [string, Record<string, unknown>, string, boolean][] = [
      ["given to no advice, on her form", {}, my.FORM_PAGE, true],
      ["given to no advice, she left her form", {}, "", false],
      ["given to no advice, on an advice's page her form did not ask", {}, GRAPE, false],
      ["given, on its advice's pages", { advice: GRAPE }, GRAPE, true],
      ["given, on another advice's page", { advice: GRAPE }, TOMATO, false],
      ["given, her form again", { advice: GRAPE }, my.FORM_PAGE, false],
      ["given, any other page", { advice: GRAPE }, "", false],
    ];
    for (const [what, held, page, stays] of KEPT_ON) {
      my.holdPoint(pointAt(held));
      my.keepHeldPointOn(page);
      assert.equal(my.heldPoint() !== null, stays, `${what}: ${stays ? "kept" : "let go"}`);
    }
    my.forgetHeldPoint();

    // (c) end to end (CK-F2): her form (`/ask`, the real page), an advice's pages and her sale, each drawing her trip
    // card as the real pages do (`/result` and `/advice/<service>` give it their advice's key, as `result.tsx` and
    // `advice.$service.tsx` do; her sale none), and her app's root watching the page (`HeldPointScope`, as
    // `__root.tsx` draws it)
    const R = app.router;
    const qc = new app.QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: "en",
            children: h(React.Fragment, null, h(app.scope.HeldPointScope), h(R.Outlet)),
          }),
        }),
    });
    const tripPage = (advice: boolean, quantityQ: number) =>
      function TripPage() {
        const search = R.useRouterState({ select: (s) => s.location.search }) as Record<
          string,
          unknown
        >;
        return h(app.card.TransportCostCard, {
          crop: String(search["crop"] ?? ""),
          cropLabel: String(search["crop"] ?? ""),
          quantityQ,
          fromState: String(search["state"] ?? "mh"),
          fromDistrict: String(search["region"] ?? ""),
          fromTaluka: typeof search["taluka"] === "string" ? search["taluka"] : undefined,
          toMandi: "Lasalgaon",
          ...(advice ? { forAdvice: app.my.adviceKey(search) } : {}),
        });
      };
    const page = (path: string, component: unknown) =>
      R.createRoute({ getParentRoute: () => root, path, component: component as never });
    const askRoute = app.AskRoute.update({
      id: "/ask",
      path: "/ask",
      getParentRoute: () => root,
    } as never);
    const router = R.createRouter({
      routeTree: root.addChildren([
        askRoute as never,
        page("/result", tripPage(true, 10)),
        page("/advice/$service", tripPage(true, 10)),
        // her sale's card (a weight of its own: its trip is asked anew, not read from an advice's)
        page("/listing/new", tripPage(false, 4)),
        page("/help", () => h("p", { "data-testid": "help-page" }, "Help")),
      ]),
      history: R.createMemoryHistory({ initialEntries: ["/ask"] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    const pathNow = () => router.state.location.pathname;
    const searchNow = () => ({ ...(router.state.location.search as Record<string, unknown>) });
    const go = async (to: string, search: Record<string, unknown> = {}, service?: string) => {
      await act(async () => {
        await router.navigate({ to, search, ...(service ? { params: { service } } : {}) } as never);
      });
      await settle(80);
    };
    const trips = () => named("getTransportEstimate").map((a) => a.data);
    const startsSince = (n: number) =>
      trips()
        .slice(n)
        .map((d) => d["start"] ?? null);
    const fromLine = () => by(container, "trip-from-location");
    const FROM_POINT = {
      kind: "point",
      lat: 16.13,
      lon: 73.68,
      accuracy_m: 12,
      notice_version: NOTICE_VERSION,
      lang: "en",
      purpose: "use_once",
    };
    const onForm = async () => {
      await until(
        "her form's button",
        () => pathNow() === "/ask" && Boolean(by(container, "loc-open")),
      );
      await confirmed(container);
      await press(container, "pf-correct");
      await until("the indicator", () => Boolean(by(container, "loc-finish")));
      await press(container, "loc-finish");
      await settle(100);
      ok(
        my.heldPoint() && my.heldPoint()?.advice === null,
        "on her form: held, given to no advice before her form asks",
      );
    };
    const ask = async () => {
      const button = [...container.querySelectorAll("button")].find(
        (b) => b.textContent === words("en", "ask.submit"),
      );
      ok(button, "her form's own button");
      await act(async () => button.click());
      await settle(120);
      await until("her advice's page", () => pathNow() === "/result");
    };
    fresh();
    await inStart(async () => {
      await act(async () => {
        await router.load();
        reactRoot.render(h(R.RouterProvider, { router: router as never }));
      });
      try {
        // 1. her form asks for the place she confirmed: the point given to that advice; its pages start her trips from it
        await onForm();
        await ask();
        const asked1 = searchNow();
        assert.deepEqual(
          [asked1["region"], asked1["taluka"], asked1["crop"], asked1["state"]],
          ["sindhudurg", "Kudal", "grape", "mh"],
          "her form asked for what she confirmed",
        );
        assert.equal(my.heldPoint()?.advice, GRAPE, "given to the advice her form asked");
        await until(
          "its answer: her trip from her point",
          () => fromLine()?.getAttribute("data-whose") === "phone",
        );
        await until("her trip asked", () => trips().some((d) => d["start"] !== undefined));
        assert.deepEqual(
          trips().find((d) => d["start"] !== undefined)?.["start"],
          FROM_POINT,
          "her point in the body, as she confirmed it",
        );
        await go("/advice/$service", { ...asked1, i: 0 }, "market");
        ok(my.heldPoint(), "its details: still held");
        await until(
          "its details: her trip from her point",
          () => fromLine()?.getAttribute("data-whose") === "phone",
        );
        await go("/result", asked1);
        ok(my.heldPoint(), "its answer again: still held");
        await until(
          "its answer again: her trip from her point",
          () => fromLine()?.getAttribute("data-whose") === "phone",
        );
        // 2. another advice, the same district, with no new press (the check's probe): let go, its trip from her district
        let before = trips().length;
        await go("/result", { ...asked1, crop: "tomato" });
        assert.equal(my.heldPoint(), null, "another advice: her point let go");
        await until("the other advice's trip asked", () => trips().length > before);
        await settle(60);
        assert.deepEqual(
          startsSince(before),
          startsSince(before).map(() => null),
          "no trip of the other advice from her point",
        );
        none(fromLine(), "the other advice: no From line");
        // 3. her form again, from her advice: let go
        await go("/ask");
        await onForm();
        await ask();
        assert.equal(my.heldPoint()?.advice, GRAPE, "a new press: given again");
        await go("/ask");
        assert.equal(my.heldPoint(), null, "her form again: her point let go");
        // 4. her sale, from her advice: let go, her sale's trip from her district
        await onForm();
        await ask();
        assert.equal(my.heldPoint()?.advice, GRAPE, "given");
        before = trips().length;
        await go("/listing/new", {
          crop: "grape",
          region: "sindhudurg",
          taluka: "Kudal",
          state: "mh",
        });
        assert.equal(my.heldPoint(), null, "her sale: her point let go");
        await until("her sale's trip asked", () => trips().length > before);
        await settle(60);
        assert.deepEqual(
          startsSince(before),
          startsSince(before).map(() => null),
          "no trip of her sale from her point",
        );
        none(fromLine(), "her sale: no From line");
        // 5. she leaves her form without asking: let go
        await go("/ask");
        await onForm();
        await go("/help");
        ok(by(container, "help-page"), "another page");
        assert.equal(my.heldPoint(), null, "she left her form without asking: her point let go");
        // 6. her form asks for a place chosen by hand: let go
        await go("/ask");
        await onForm();
        const district = document.getElementById("ask-district");
        const box = district?.querySelector<HTMLButtonElement>("button[aria-expanded]");
        ok(box, "her district box");
        await act(async () => box.click());
        await settle();
        const nashik = [
          ...(district?.querySelectorAll<HTMLButtonElement>("button[aria-pressed]") ?? []),
        ].find((b) => (b.textContent ?? "").trim() === "Nashik");
        ok(nashik, "Nashik on her list");
        await act(async () => nashik.click());
        await settle(80);
        ok(my.heldPoint(), "while she is on her form: still held");
        before = trips().length;
        await ask();
        assert.equal(searchNow()["region"], "nashik", "her form asked for the district she chose");
        assert.equal(my.heldPoint(), null, "a place chosen by hand: her point let go");
        await until("its trip asked", () => trips().length > before);
        await settle(60);
        assert.deepEqual(
          startsSince(before),
          startsSince(before).map(() => null),
          "no trip of it from her point",
        );
        none(fromLine(), "no From line");
      } finally {
        await act(async () => reactRoot.unmount());
        container.remove();
      }
    });
    my.forgetHeldPoint();
    window.localStorage.clear();

    // (d) the real pages, as drawn above: her app's root watches every page; only an advice's pages give a trip card an
    // advice (her sale's and her orders' cards none); her form gives her point to the advice it asks, with what it asks
    ok(
      sourceOf("routes/__root.tsx").includes("<HeldPointScope />"),
      "her app's root watches the page, on every page",
    );
    ok(
      sourceOf("routes/result.tsx").includes("forAdvice={adviceKey(search)}"),
      "`/result` gives its trip card its advice",
    );
    const details = sourceOf("routes/advice.$service.tsx");
    ok(
      details.includes("forAdvice={adviceKey(farm)}") && details.includes("farm={search}"),
      "`/advice/<service>` gives its trip card its advice (its own address)",
    );
    ok(
      sourceOf("routes/ask.tsx").includes(
        "heldPointAsked({ state, region: placeHeld, taluka: talukaHeld, crop: cropHeld });",
      ),
      "her form gives her point to the advice it asks, with what it asks",
    );
    assert.deepEqual(
      [...walkSrc()].filter((f) => sourceOf(f).includes("forAdvice={")).sort(),
      ["routes/advice.$service.tsx", "routes/result.tsx"],
      "only an advice's pages give a trip card an advice",
    );
  });

  // ============================================================================ L25: LOC-DESIGN's review

  test("L25 her location's motion only where her phone allows it (LOC-DESIGN's review, A1 and A3): every spinner, pulse and slide in her location parts (`components/farm/location/`) waits for `motion-safe:`, so her phone's reduced-motion setting stops it", () => {
    const parts = [...walkSrc()].filter((f) => f.startsWith("components/farm/location/"));
    ok(parts.includes("components/farm/location/StartFromPhoto.tsx"), "her location parts read");
    for (const f of parts) {
      // every `animate-` class with its variants, an arbitrary one (`animate-[...]`) included: motion only under
      // `motion-safe:`; `animate-none` moves nothing (LOC-DESIGN's check, F-05: an arbitrary spin had passed)
      const tokens = sourceOf(f).match(/[^\s"'`{}]*animate-(?:\[[^\]\s]*\]|[\w-]+)/g) ?? [];
      const bare = tokens.filter((tok) => {
        const at = tok.lastIndexOf("animate-");
        if (tok.slice(at) === "animate-none") return false;
        return !tok.slice(0, at).split(":").includes("motion-safe");
      });
      assert.deepEqual(bare, [], `${f}: motion with no motion-safe:`);
    }
  });

  test("L26 her account menu's place stays on her screen (LOC-DESIGN's review, A4): the menu as wide as her place's lines need (`w-72`, never wider than her screen less its margins) and, on a phone, placed from her header's right group (TopNav's `relative`), the chip's own box placing it only from `sm` up: a menu that wide placed from the chip ran off a 360 px screen's left edge by 24 to 45 px (the lane's layout probe, 14 Dec 2026)", () => {
    const chip = sourceOf("components/farm/AccountChip.tsx").replace(/\r\n/g, "\n");
    const nav = sourceOf("components/farm/TopNav.tsx").replace(/\r\n/g, "\n");
    const box = chip.match(
      /const name = me\.data[^\n]*\n\s*return \(\n\s*<div className="([^"]*)">/,
    )?.[1];
    assert.equal(box, "sm:relative", "the chip's own box places her menu only from sm up");
    // the panel, named `account-menu` since push 8's walk (its height bounded and its own scroll: the history suite's H6)
    const menu =
      chip
        .match(
          /<div\s+className="(absolute [^"]*)"(?:\s+data-testid="account-menu")?\s*>\n\s*<p className="px-2 pb-2/,
        )?.[1]
        ?.split(/\s+/) ?? [];
    const want = ["absolute", "right-0", "top-full", "w-72", "max-w-[calc(100vw-1.5rem)]"];
    ok(
      want.every((c) => menu.includes(c)),
      `her menu's width and place (${menu.join(" ")})`,
    );
    const group =
      nav.match(/<div className="([^"]*)">\n\s*<AccountChip \/>/)?.[1]?.split(/\s+/) ?? [];
    ok(
      group.includes("relative"),
      `her header's right group places her menu on a phone (${group.join(" ")})`,
    );
  });

  // ============================================================================ L27-L28: LOC-DESIGN's one check

  test("L27 a status within a step moves nothing (LOC-DESIGN's check, F-04): her browser's answer, her place and her photo's check each held while the step's part is read; the place step stays one part through asking and finding, the crop step one part through checking, and the confirm step, the crop and what was found each arrive as a new part", async () => {
    await learn();
    fresh();
    window.sessionStorage.clear();
    let giveGeo: () => void = () => undefined;
    let givePlace: () => void = () => undefined;
    let giveCheck: () => void = () => undefined;
    geo.hold = new Promise<void>((r) => {
      giveGeo = r;
    });
    holds.set(
      "locateMe",
      new Promise<void>((r) => {
        givePlace = r;
      }),
    );
    holds.set(
      "checkButtonCrop",
      new Promise<void>((r) => {
        giveCheck = r;
      }),
    );
    await inStart(async () => {
      const m = await mountButton("en");
      try {
        const part = () => by(m.container, "loc-view");
        const phase = () => by(m.container, "loc")?.getAttribute("data-phase");
        await press(m.container, "loc-open");
        await until("the photo step", () => Boolean(by(m.container, "loc-photo-step")));
        await choosePhoto(m.container);
        await until("the notice", () => Boolean(by(m.container, "loc-notice-use")));
        const placePart = part();
        ok(placePart?.getAttribute("data-step") === "place", "the place step's own part");
        await press(m.container, "loc-notice-use");
        await until("asking", () => phase() === "asking");
        ok(part() === placePart, "asking: the same part, no second slide");
        await act(async () => {
          giveGeo();
        });
        await until("finding", () => phase() === "locating");
        ok(part() === placePart, "finding: the same part");
        await act(async () => {
          givePlace();
        });
        await until("the confirm step", () => Boolean(by(m.container, "loc-confirm")));
        const confirmPart = part();
        ok(confirmPart !== placePart, "the confirm step drawn anew");
        await press(m.container, "loc-confirm-use");
        await until("checking", () => phase() === "checking");
        const cropPart = part();
        ok(
          cropPart?.getAttribute("data-step") === "crop",
          "the crop step's own part while checking",
        );
        ok(cropPart !== confirmPart, "the crop step drawn anew");
        await act(async () => {
          giveCheck();
        });
        await until("the crop step", () => Boolean(by(m.container, "pf-correct")));
        assert.equal(phase(), "crop", "the check answered");
        ok(part() === cropPart, "the check's answer: the same part");
        await press(m.container, "pf-correct");
        await until("the indicator", () => Boolean(by(m.container, "loc-done")));
        ok(part() !== cropPart, "what was found drawn anew");
      } finally {
        await m.unmount();
      }
    });
  });

  test("L28 her trip card meets the floor (LOC-DESIGN's check, F-07): the location work changed it, so every list keeps her kit's focus ring (the 3 px outline of her base `:focus-visible`, never taken away), \"How this was worked out\" is 44 px tall, and her map's zoom buttons are 44 px, by a rule one class more specific than Leaflet's own (its sheet loads after hers)", () => {
    const card = sourceOf("components/farm/aiaic/TransportCostCard.tsx").replace(/\r\n/g, "\n");
    const select = card.match(/const SELECT =\n\s*"([^"]*)";/)?.[1]?.split(/\s+/) ?? [];
    ok(select.includes("min-h-12"), `her lists' height (${select.join(" ")})`);
    assert.deepEqual(
      card.match(/\boutline-(?:none|hidden)\b/g) ?? [],
      [],
      "no class takes her kit's focus ring away",
    );
    const lists = (card.match(/<select\b/g) ?? []).length;
    ok(lists >= 4, `her card's lists read (${lists})`);
    assert.equal(
      (card.match(/className=\{(?:SELECT\}|cn\(SELECT,)/g) ?? []).length,
      lists,
      "every list of her card is her card's own list (SELECT)",
    );
    const base = sourceOf("styles.css").replace(/\r\n/g, "\n");
    ok(
      /:focus-visible \{\n\s*outline: 3px solid var\(--color-ring\);/.test(base),
      "her base style draws the focus ring",
    );
    const more =
      card.match(/aria-expanded=\{more\}\n\s*className="([^"]*)"/)?.[1]?.split(/\s+/) ?? [];
    ok(more.includes("min-h-11"), `"How this was worked out" is 44 px tall (${more.join(" ")})`);
    // push 3's audit, AUD-19: no running text under 12 px (ten labels were 11 px), and the state list is never cut
    // ("Maha" at 360 px): stacked over the district on a phone, 11 rem beside it from 640 px
    assert.deepEqual(card.match(/\btext-\[(?:[0-9]|1[01])px\]/g) ?? [], [], "no text under 12 px");
    const states = card.indexOf('aria-label={t("aiaic.sell.state")}');
    ok(states > 0, "her state list");
    const grids = [...card.slice(0, states).matchAll(/<div className="([^"]*\bgrid\b[^"]*)">/g)];
    assert.equal(
      grids[grids.length - 1]?.[1],
      "mt-0.5 grid grid-cols-1 gap-1.5 sm:grid-cols-[11rem_1fr]",
      "the state list's row",
    );
    ok(
      sourceOf("components/farm/aiaic/RouteMap.tsx").includes('"route-map relative isolate'),
      "her map's frame is marked route-map",
    );
    const ours =
      /(\.route-map \.leaflet-control-zoom\.leaflet-bar a) \{\n\s*width: (\d+)px;\n\s*height: (\d+)px;\n\s*line-height: (\d+)px;\n\}/.exec(
        base,
      );
    ok(ours, "her rule for the zoom buttons");
    assert.deepEqual(ours.slice(2).map(Number), [44, 44, 44], "44 px each way, and its line");
    const sheet = fs.readFileSync(
      path.join(here, "..", "node_modules", "leaflet", "dist", "leaflet.css"),
      "utf-8",
    );
    const theirs = /(\.leaflet-touch \.leaflet-bar a) \{\s*width: (\d+)px;\s*height: (\d+)px;/.exec(
      sheet,
    );
    ok(theirs, "Leaflet's own rule for its buttons on a touch screen");
    ok(Number(theirs[2]) < 44, `Leaflet's own size (${theirs[2]} px)`);
    const classes = (s: string) => (s.match(/\.[a-z-]+/g) ?? []).length;
    ok(classes(ours[1]) > classes(theirs[1]), "her rule outranks Leaflet's, whichever loads last");
  });
}

/** Every source file under `src/`, as paths relative to it with forward slashes. */
function* walkSrc(dir = SRC): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkSrc(full);
    else if (/\.(tsx?|jsx?)$/.test(entry.name))
      yield path.relative(SRC, full).split(path.sep).join("/");
  }
}

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
  let ready = false;
  let server: http.Server | null = null;
  try {
    server = await startStandin();
    const { JSDOM } = (await import("jsdom")) as {
      JSDOM: new (html: string, options: Record<string, unknown>) => { window: unknown };
    };
    const dom = new JSDOM(
      '<!doctype html><html lang="en"><head><title></title></head><body></body></html>',
      { url: "http://localhost/", pretendToBeVisual: true },
    );
    const window = dom.window as Window & typeof globalThis;
    domGlobals(window as unknown as Record<string, unknown>);
    const app = await loadApp();
    suite(app, window);
    ready = true;
  } catch (e) {
    const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
    results.push({
      name: "the suite starts: the stand-in, jsdom and the app's modules",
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
        await t.run();
        assert.deepEqual(standin.unplanned, [], "no call the test did not plan");
        assert.deepEqual(outside, [], "nothing left this machine");
        assert.deepEqual(rejections, [], "nothing ended in an unhandled rejection");
        results.push({ name: t.name, ok: true, ms: Date.now() - t0 });
        console.log(`PASS ${t.name}`);
      } catch (e) {
        const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
        results.push({ name: t.name, ok: false, ms: Date.now() - t0, error });
        console.log(`FAIL ${t.name}\n${error}`);
      }
    }
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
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
