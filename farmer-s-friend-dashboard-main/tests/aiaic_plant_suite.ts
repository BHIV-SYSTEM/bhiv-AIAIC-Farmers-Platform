/**
 * HER PLANT CHECK, HELD (lane PL-ANN, 9 Dec 2026; AIAIC's plan 11.10, items C1a, C1b, C1c and C1d, and 11.11, item E3;
 * AIAIC_BACKEND_CONTRACT.md section 44, "One photo, every check: mode=one", and section 3, "Rating an answer"; with the
 * fix round of the lane's one check, its PLA-01 to PLA-10).
 *
 * Run:  npx tsx tests/aiaic_plant_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=P1,P2 runs only the tests whose names start so), from farmer-s-friend-dashboard-main/.
 *
 * - P1-P7, HER SERVER'S CALLS (`plant.server.ts`), each to a stand-in of AIAIC's plant routes started by this suite:
 *   `mode=one` pinned, no `audience`, `checks` only on photo-first; `X-AIAIC-Channel: farmer_app` and never her account,
 *   her device or the farmer app's key; B-11's one retry; the crisis first (a photo too large still asks AIAIC's crisis
 *   scan of a box that can hold her words); every failure a closed code, never AIAIC's `detail`; photo-first's fields
 *   and switch; her rating and her withdraw (her token only from her session, only to AIAIC's own address).
 * - P8-P11, HER READER (`plant-answer.ts`) on AIAIC's own answers: tests/fixtures/aiaic/plant_one_*.json, each byte for
 *   byte AIAIC's (her storage suite's S45 holds each to its manifest): recorded live since R (16 Dec 2026, lane PL-R)
 *   with the plant push's measured image behind AIAIC's API, but check_failed's three, which stay SYNTHETIC samples
 *   (`.sample.json`, never shown to a farmer): a working image does not fail /check on demand.
 *   Every farmer's answer is a card in her language; what only an operator may see never reaches her card; a line not
 *   in her language turns the card into one fixed sentence; her phone keeps only the card, never `raw`.
 * - P12-P15, HER CARD (`PlantCheck.tsx`), mounted in jsdom in her language, her server functions answered by this suite
 *   with what her reader made of AIAIC's samples: a crisis card first and alone; the tiles, the name and every card in
 *   the answer's order, amber or grey, never green; "not recognised" keeps what she chose; every failure in her words.
 * - P16-P17, HER RATING (C1c): her privacy page's plant line and device list; her rating after her whole answer, one
 *   answer at a time on her step kit, one photo box per check, every refusal in her words, a crisis raised to her whole
 *   plant check; each photo she shared kept on her phone by its check's id for her account (never the photo), and taken
 *   back under her rating or from "Photos you shared" at her plant check's first step.
 * - P18, PHOTO-FIRST (E3): nothing unless AIAIC's switch is on; AIAIC's whole `farmer_view`; a crop named only in her
 *   language; only what AIAIC's `photo_first` allows.
 * - P19-P20, HER WORDS AND HER BOUND (C1d): every `plant.*` line in English, Marathi and Hindi free of D-296's words, of a
 *   promise and of a server, and on Marathi and Hindi of a Latin word (AIAIC's name aside); her 12 MB bound, her line of
 *   the photo's limits and her guide held together with AIAIC's two settings.
 *
 * NOTHING LEAVES THIS MACHINE: the only server any call reaches is this suite's stand-in on 127.0.0.1; every other
 * connection and every other `fetch` is refused and kept, and a test that met one fails. No account, token or photo here
 * is a real one.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
// THE ROUTER'S BROWSER HALF IN JSDOM (as the kit suites): under Node, TanStack Router's `isServer` is true unless NODE_ENV is
// "test", and such a router never listens to its history. The app reads NODE_ENV only for "production".
process.env["NODE_ENV"] = "test";
delete process.env["PLANT_BASE_URL"];
delete process.env["AIAIC_FARMER_APP_KEY"];

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactElement } from "react";

const here = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(here, "..");
const SRC = path.join(APP, "src");
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_plant_suite";

/** `assert.ok` with a message always (given none, Node names another line under tsx). */
const ok: (value: unknown, message: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message);
};

// ------------------------------------------------------------------------------- the guard: nothing leaves

/** The stand-in's port: the one place a call may go (set once the stand-in listens). */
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
/** A Latin letter: never on a Marathi or Hindi card (AIAIC's contract: its mr and hi lines hold none). */
const LATIN = /[A-Za-z]/;
const sha256 = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");
const sourceOf = (rel: string) => fs.readFileSync(path.join(SRC, ...rel.split("/")), "utf-8");
/** A source file's code without its comments (a comment may name what its code never does). */
const codeOf = (rel: string) =>
  sourceOf(rel)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

// ------------------------------------------------------------------------------------------- AIAIC's samples

type Sample = {
  _recorded: {
    route?: string;
    by?: string;
    status?: number;
    form?: Record<string, string>;
    case?: { form?: Record<string, string> };
  };
  synthetic?: boolean;
  status?: number;
  answer: Record<string, unknown>;
};
const SAMPLES = fs
  .readdirSync(FIXTURES)
  .filter((n) => /^plant_one_.+\.json$/.test(n))
  .map((n) => n.replace(/(\.sample)?\.json$/, ""))
  .sort();
/** An answer's file: AIAIC's live recording since R (16 Dec 2026), or the sample that stays (check_failed's). */
const fileOf = (name: string) =>
  fs.existsSync(path.join(FIXTURES, `${name}.json`)) ? `${name}.json` : `${name}.sample.json`;
const sample = (name: string): Sample =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, fileOf(name)), "utf-8")) as Sample;
/** The form an answer was asked with, and its status: a live recording keeps them in `_recorded`, a sample in its case. */
const formOf = (name: string): Record<string, string> =>
  sample(name)._recorded.form ?? sample(name)._recorded.case?.form ?? {};
const statusOf = (name: string): number =>
  sample(name)._recorded.status ?? sample(name).status ?? 0;
const langOf = (name: string) => name.slice(-2) as Lang;
/** A sample's answer, copied (a test that changes it changes only its own copy). */
const answerOf = (name: string) =>
  JSON.parse(JSON.stringify(sample(name).answer)) as Record<string, unknown>;
const rec = (v: unknown) => v as Record<string, unknown>;

/**
 * TODAY'S CARD (B-11), BUILT BY THIS SUITE in the shape of AIAIC's `mode=bioclip` answer (its `farmer_view`: headline,
 * lines, `headline_from`, `not_a_health_check`, `next_step`), from the words of AIAIC's own `mode=one` sample in that
 * language: no recorded `mode=bioclip` answer is among her samples.
 */
function todayAnswer(lang: Lang): Record<string, unknown> {
  const fv = rec(answerOf(`plant_one_farmer_named_${lang}`)["farmer_view"]);
  return {
    mode: "bioclip",
    lang,
    uncalibrated: true,
    farmer_view: {
      lang,
      headline: fv["headline"],
      lines: fv["lines"],
      headline_from: "bioclip",
      not_a_health_check: fv["what_it_checks"],
      next_step: fv["next_step"],
    },
  };
}

// ------------------------------------------------------------------------------------------- the stand-in

type Planned = { status: number; body?: unknown; raw?: string; close?: boolean };
type Heard = {
  method: string;
  path: string;
  query: string;
  headers: http.IncomingHttpHeaders;
  fields: Record<string, string>;
  files: Record<string, { name: string; type: string; sha256: string; size: number }>;
};
/** A stand-in of AIAIC's plant routes on 127.0.0.1: it keeps what each call sent and answers what a test planned. */
const standin = {
  url: "",
  heard: [] as Heard[],
  plan: [] as Planned[],
  unplanned: [] as string[],
};
async function startStandin(): Promise<http.Server> {
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      void (async () => {
        const u = new URL(req.url ?? "/", "http://127.0.0.1");
        const heard: Heard = {
          method: req.method ?? "",
          path: u.pathname,
          query: u.search,
          headers: req.headers,
          fields: {},
          files: {},
        };
        const type = req.headers["content-type"] ?? "";
        if (type.startsWith("multipart/form-data")) {
          const form = await new Request("http://127.0.0.1/", {
            method: "POST",
            headers: { "content-type": type },
            body: Buffer.concat(chunks),
          }).formData();
          for (const [k, v] of form.entries()) {
            if (typeof v === "string") heard.fields[k] = v;
            else {
              const bytes = new Uint8Array(await v.arrayBuffer());
              heard.files[k] = {
                name: v.name,
                type: v.type,
                sha256: sha256(bytes),
                size: bytes.length,
              };
            }
          }
        }
        standin.heard.push(heard);
        const planned = standin.plan.shift();
        if (!planned) {
          standin.unplanned.push(`${heard.method} ${heard.path}`);
          res.writeHead(500, { "content-type": "application/json" });
          res.end(JSON.stringify({ detail: "the stand-in had no answer planned" }));
          return;
        }
        if (planned.close) {
          req.socket.destroy();
          return;
        }
        const text = planned.raw ?? JSON.stringify(planned.body ?? null);
        res.writeHead(planned.status, {
          "content-type": planned.raw === undefined ? "application/json" : "text/html",
        });
        res.end(text);
      })();
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", () => resolve()));
  standinPort = (server.address() as AddressInfo).port;
  standin.url = `http://127.0.0.1:${standinPort}`;
  return server;
}

/** Her server set: the plant service at the stand-in; AIAIC's own address the same origin (`same`) or another. */
function plantAt(same: boolean) {
  process.env["PLANT_BASE_URL"] = `${standin.url}/aqiaic/plant`;
  process.env["AIAIC_BASE_URL"] = same ? standin.url : "http://127.0.0.1:9";
  standin.heard.length = 0;
  standin.plan.length = 0;
  standin.unplanned.length = 0;
}

// ------------------------------------------------------------------------------------------- the photo

/** A made-up photo's bytes (a JPEG's first and last marks around bytes of this suite): no farmer's photo. */
const PHOTO_BYTES = Uint8Array.from([
  0xff,
  0xd8,
  0xff,
  0xe0,
  ...Array.from({ length: 600 }, (_, i) => (i * 37 + 11) % 256),
  0xff,
  0xd9,
]);
const PHOTO_SHA = sha256(PHOTO_BYTES);
const PHOTO_URL = `data:image/jpeg;base64,${Buffer.from(PHOTO_BYTES).toString("base64")}`;
const TOKEN = "eyJ.this-suite.token-of-no-account";
const SIGNED_IN = {
  token: TOKEN,
  username: "practice-farmer",
  displayName: null,
  expiresAt: Date.now() + 3_600_000,
};
/** What never goes with her photo: her account, her device, the farmer app's key or her address. */
const NEVER_SENT = [
  "authorization",
  "cookie",
  "x-aiaic-guest",
  "x-aiaic-app-key",
  "x-aiaic-client-address",
];

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const router = await import("@tanstack/react-router");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  const reader = await import("../src/lib/plant-answer");
  const server = await import("../src/lib/plant.server");
  const fns = await import("../src/lib/plant.functions");
  const identity = await import("../src/lib/aiaic-identity.server");
  const storage = await import("../src/lib/farm-storage");
  const card = await import("../src/components/farm/PlantCheck");
  // photo-first (E3) and her ask form's crop list, wired as her ask form wires them (P18)
  const photoFirst = await import("../src/components/farm/PhotoFirst");
  const bigSelect = await import("../src/components/farm/BigSelect");
  // who is signed in (her plant check's list of the photos she shared asks it) and her account's mark (P6, P7, P11, P17)
  const account = await import("../src/lib/aiaic-account.functions");
  const today = await import("../src/lib/aiaic-today");
  // her bound on a photo (P20)
  const shrink = await import("../src/lib/photo-shrink");
  return {
    account,
    today,
    shrink,
    React,
    createRoot,
    router,
    QueryClient,
    QueryClientProvider,
    runWithStartContext,
    DICTS,
    I18nProvider,
    reader,
    server,
    fns,
    identity,
    storage,
    card,
    photoFirst,
    bigSelect,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

/** jsdom's window as this suite's globals (as the kit suites set them). */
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
  const { React, DICTS, reader, server, identity } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => {
    const w = DICTS[lang][key];
    ok(typeof w === "string" && w.length > 0, `${key} [${lang}] is one of her words`);
    return w as string;
  };
  const read = (name: string, how = { today: false, canShare: false }) =>
    reader.readPlantAnswer(
      { status: statusOf(name), body: answerOf(name) },
      langOf(name),
      "2026-12-09T00:00:00.000Z",
      how,
    );
  const asCard = (name: string) => {
    const r = read(name);
    assert.equal(r.kind, "card", `${name}: her card (${JSON.stringify(r).slice(0, 200)})`);
    return r as Extract<typeof r, { kind: "card" }>;
  };
  /** Every key of a value, at every depth. */
  const keysOf = (v: unknown): string[] =>
    Array.isArray(v)
      ? v.flatMap(keysOf)
      : v && typeof v === "object"
        ? Object.entries(v).flatMap(([k, x]) => [k, ...keysOf(x)])
        : [];
  /** Every string of a value, at every depth. */
  const stringsOf = (v: unknown): string[] =>
    typeof v === "string"
      ? [v]
      : Array.isArray(v)
        ? v.flatMap(stringsOf)
        : v && typeof v === "object"
          ? Object.values(v).flatMap(stringsOf)
          : [];
  const headers = (heard: Heard | undefined, what: string) => {
    ok(heard, `${what}: a call was made`);
    assert.equal(heard.headers["x-aiaic-channel"], "farmer_app", `${what}: the channel (G14)`);
    return heard;
  };
  const noneOf = (heard: Heard, names: string[], what: string) => {
    for (const n of names) assert.equal(heard.headers[n], undefined, `${what}: no ${n} header`);
  };
  const plantCode = codeOf("lib/plant.server.ts");
  /** The mark of an account's username, as her phone keeps a shared photo under it (`accountMark`). */
  const markOf = (username: string) => {
    const m = app.today.accountMark(username);
    ok(m && /^[0-9a-f]{16}$/.test(m), `${username}: a mark of 16 hex digits`);
    return m;
  };

  // ============================================================================ P1-P7: her server's calls

  test("P1 her photo is asked of AIAIC's chains with mode=one pinned by her server, her boxes whole, the photo as plant.jpg, never an audience or checks; X-AIAIC-Channel: farmer_app and never her account, her device, the farmer app's key or her address, even signed in", async () => {
    plantAt(true);
    identity.sessionForTests(SIGNED_IN);
    process.env["AIAIC_FARMER_APP_KEY"] = "k".repeat(40);
    try {
      standin.plan.push({ status: 200, body: answerOf("plant_one_farmer_named_en") });
      const got = await server.checkPlant({
        image: PHOTO_URL,
        crop: "  onion ",
        state: "MH",
        lang: "en",
      });
      assert.equal(got.kind, "card", "her card");
      assert.equal(standin.heard.length, 1, "one call");
      const one = headers(standin.heard[0], "the check");
      assert.equal(
        `${one.method} ${one.path}${one.query}`,
        "POST /aqiaic/plant/analyze",
        "the route",
      );
      assert.deepEqual(
        one.fields,
        { mode: "one", lang: "en", crop: "onion", state: "mh" },
        "mode=one, her language, her crop and her state; no audience, no checks, no crops_listed",
      );
      assert.deepEqual(Object.keys(one.files), ["file"], "the photo, once");
      assert.deepEqual(
        one.files["file"],
        { name: "plant.jpg", type: "image/jpeg", sha256: PHOTO_SHA, size: PHOTO_BYTES.length },
        "her photo's own bytes, under a name of her server's (a name her phone gave may say who she is)",
      );
      noneOf(one, NEVER_SENT, "the check");
      assert.equal(
        got.kind === "card" && got.canShare,
        true,
        "signed in at AIAIC's origin: her photo box may show",
      );
    } finally {
      delete process.env["AIAIC_FARMER_APP_KEY"];
      identity.sessionForTests(null);
    }
    // her phone names no mode, no audience and no token; her server names no audience at all
    for (const file of [
      "lib/plant.functions.ts",
      "components/farm/PlantCheck.tsx",
      "routes/result.tsx",
    ]) {
      const code = codeOf(file);
      ok(!/\bmode\b/.test(code), `${file}: no mode anywhere in its code`);
      ok(!/\baudience\b/.test(code), `${file}: no audience anywhere in its code`);
      ok(!/\btoken\b/i.test(code), `${file}: no token anywhere in its code`);
    }
    ok(!/\baudience\b/.test(plantCode), "plant.server.ts: no audience is ever sent");
    assert.equal(
      [...plantCode.matchAll(/\["mode", "(\w+)"\]/g)].map((m) => m[1]).join(","),
      "one,bioclip",
      "plant.server.ts: mode=one pinned, and bioclip only for B-11",
    );
    assert.equal(
      [...plantCode.matchAll(/"checks"/g)].length,
      1,
      "plant.server.ts: `checks` written once (photo-first's walk)",
    );
    assert.equal(
      [...plantCode.matchAll(/outsideFetch\(/g)].length,
      1,
      "plant.server.ts: one door to AIAIC",
    );
    ok(
      !/\baiaicHeaders\b|\baskerHeaders\b|\bdeviceId\b/.test(plantCode),
      "plant.server.ts: never the headers that carry her device, the key or her address",
    );
  });

  test("P2 B-11: a 422 whose detail names `mode` (AIAIC's live service before its plant deploy) is asked again once with mode=bioclip, the same photo and boxes, and today's card is drawn; never twice, never on another 422, never on photo-first", async () => {
    plantAt(true);
    const LIVE = { detail: "`mode` is `all` (default) or `bioclip`." };
    standin.plan.push({ status: 422, body: LIVE }, { status: 200, body: todayAnswer("mr") });
    const got = await server.checkPlant({
      image: PHOTO_URL,
      crop: "कांदा",
      state: "mh",
      lang: "mr",
    });
    assert.equal(standin.heard.length, 2, "asked again once");
    const [first, second] = standin.heard;
    assert.equal(first?.fields["mode"], "one", "first: mode=one");
    assert.deepEqual(
      second?.fields,
      { mode: "bioclip", lang: "mr", crop: "कांदा", state: "mh" },
      "then mode=bioclip with the same boxes",
    );
    assert.equal(second?.files["file"]?.sha256, PHOTO_SHA, "the same photo");
    headers(second, "the second ask");
    assert.equal(got.kind, "card", "today's card");
    if (got.kind === "card") {
      assert.deepEqual(
        got.today,
        { uncalibrated: true, openModel: true },
        "today's card, said as one",
      );
      assert.deepEqual(got.tiles, [], "no tiles on today's card");
      assert.equal(got.rating, null, "today's card is not rated");
      assert.equal(got.canShare, false, "no photo box on today's card");
      const fv = rec(todayAnswer("mr")["farmer_view"]);
      assert.equal(got.view.headline, fv["headline"], "AIAIC's own headline");
      assert.equal(got.view.what_it_checks, fv["not_a_health_check"], "what it does not check");
    }
    // twice: no third ask
    plantAt(true);
    standin.plan.push({ status: 422, body: LIVE }, { status: 422, body: LIVE });
    const twice = await server.checkPlant({ image: PHOTO_URL, state: "mh", lang: "en" });
    assert.equal(standin.heard.length, 2, "never a third ask");
    assert.deepEqual([twice.kind, twice.kind === "failed" && twice.fail], ["failed", "refused"]);
    // another 422: no retry, her code
    for (const body of [
      { detail: "`crop` is at most 64 characters." },
      { detail: [{ loc: ["body", "crop"], msg: "too long" }] },
      { detail: "the model is not loaded" },
    ]) {
      plantAt(true);
      standin.plan.push({ status: 422, body });
      const other = await server.checkPlant({ image: PHOTO_URL, crop: "onion", lang: "en" });
      assert.equal(standin.heard.length, 1, `${JSON.stringify(body)}: no retry`);
      assert.deepEqual([other.kind, other.kind === "failed" && other.fail], ["failed", "refused"]);
    }
    ok(
      reader.namesMode({ status: 422, body: { detail: [{ loc: ["body", "mode"], msg: "x" }] } }),
      "a 422 whose detail list names mode",
    );
    ok(!reader.namesMode({ status: 400, body: LIVE }), "a 400 is not B-11");
    ok(!reader.namesMode({ fail: "unreachable" }), "no answer is not B-11");
    // photo-first never falls back
    plantAt(true);
    standin.plan.push({ status: 422, body: LIVE });
    const first2 = await server.checkPlant({ image: PHOTO_URL, lang: "en", listed: ["onion"] });
    assert.equal(standin.heard.length, 1, "photo-first: no second ask");
    assert.deepEqual([first2.kind, first2.kind === "failed" && first2.fail], ["failed", "refused"]);
  });

  test("P3 the distress path outranks everything: AIAIC's crisis answer is her crisis card, whatever its status; a photo too large or unreadable still asks AIAIC's crisis scan of a box that can hold her words (no photo sent), and of a state's code alone asks nothing", async () => {
    for (const lang of LANGS) {
      const name = `plant_one_farmer_crisis_${lang}`;
      const typed = formOf(name)["crop"] ?? "";
      ok(typed, `${name}: the words AIAIC's sample was asked with`);
      plantAt(true);
      standin.plan.push({ status: 200, body: answerOf(name) });
      const got = await server.checkPlant({ image: PHOTO_URL, crop: typed, state: "mh", lang });
      assert.equal(got.kind, "crisis", `${lang}: the crisis card`);
      // a photo over her bound: the scan of her boxes, no photo
      plantAt(true);
      standin.plan.push({ status: 200, body: answerOf(name) });
      const big = await server.checkPlant({ image: null, crop: typed, state: "mh", lang });
      assert.equal(big.kind, "crisis", `${lang}: a photo too large still gives the crisis card`);
      assert.equal(standin.heard.length, 1, `${lang}: one scan`);
      assert.deepEqual(standin.heard[0]?.fields, { mode: "one", lang, crop: typed, state: "mh" });
      assert.deepEqual(standin.heard[0]?.files, {}, `${lang}: no photo with the scan`);
      headers(standin.heard[0], `${lang}: the scan`);
      // any status: AIAIC's crisis answer is the crisis card
      plantAt(true);
      standin.plan.push({ status: 422, body: answerOf(name) });
      const odd = await server.checkPlant({ image: PHOTO_URL, crop: typed, lang });
      assert.equal(odd.kind, "crisis", `${lang}: a crisis answer whatever its status`);
    }
    // no crisis in the boxes: her code, after the scan
    plantAt(true);
    standin.plan.push({ status: 422, body: { detail: "A photo is required." } });
    const big = await server.checkPlant({ image: null, crop: "onion", state: "mh", lang: "en" });
    assert.deepEqual([big.kind, big.kind === "failed" && big.fail], ["failed", "too_large"]);
    plantAt(true);
    standin.plan.push({ status: 422, body: { detail: "A photo is required." } });
    const bad = await server.checkPlant({
      image: "data:image/jpeg;base64,@@not-base64@@",
      state: "Maharashtra ",
      lang: "en",
    });
    assert.deepEqual([bad.kind, bad.kind === "failed" && bad.fail], ["failed", "not_readable"]);
    assert.equal(standin.heard[0]?.fields["state"], "maharashtra", "a state in words is scanned");
    // a state's code alone holds no words: nothing is asked
    plantAt(true);
    const none = await server.checkPlant({ image: null, state: "mh", lang: "en" });
    assert.deepEqual([none.kind, none.kind === "failed" && none.fail], ["failed", "too_large"]);
    assert.equal(standin.heard.length, 0, "no call for a state's code alone");
  });

  test("P4 every way a check ends without a card is a closed code said by her words, never AIAIC's detail: 413, 415, 400, 429, 5xx, any other refusal, a tunnel's page, no JSON, no farmer_view, configured false, a dropped connection, no plant address", async () => {
    const SECRET = "AIAIC-DETAIL-NEVER-SHOWN";
    const cases: [Planned, string][] = [
      [{ status: 413, body: { detail: SECRET } }, "too_large"],
      [{ status: 415, body: { detail: SECRET } }, "wrong_type"],
      [{ status: 400, body: { detail: SECRET } }, "not_readable"],
      [{ status: 429, body: { detail: SECRET } }, "too_many"],
      [{ status: 500, body: { detail: SECRET } }, "unreachable"],
      [{ status: 502, body: { detail: SECRET } }, "unreachable"],
      [{ status: 503, body: { detail: SECRET } }, "unreachable"],
      [{ status: 404, body: { detail: SECRET } }, "refused"],
      [{ status: 401, body: { detail: SECRET } }, "refused"],
      [
        { status: 404, raw: "<!doctype html><html>ERR_NGROK_3200 " + SECRET + "</html>" },
        "unreachable",
      ],
      [{ status: 200, raw: "ok " + SECRET }, "unread"],
      [{ status: 200, body: { mode: "one", detail: SECRET } }, "unread"],
      [{ status: 200, body: { configured: false, detail: SECRET } }, "not_set_up"],
      [{ status: 200, close: true }, "unreachable"],
    ];
    for (const [planned, code] of cases) {
      plantAt(true);
      standin.plan.push(planned);
      const got = await server.checkPlant({ image: PHOTO_URL, lang: "en" });
      const what = `${planned.status}${planned.raw ? " (not JSON)" : ""}${planned.close ? " (dropped)" : ""}`;
      assert.deepEqual([got.kind, got.kind === "failed" && got.fail], ["failed", code], what);
      ok(!JSON.stringify(got).includes(SECRET), `${what}: AIAIC's detail is not returned`);
    }
    process.env["PLANT_BASE_URL"] = "ftp://127.0.0.1/aqiaic/plant";
    standin.heard.length = 0;
    const off = await server.checkPlant({ image: PHOTO_URL, lang: "en" });
    assert.deepEqual([off.kind, off.kind === "failed" && off.fail], ["failed", "not_set_up"]);
    assert.equal(standin.heard.length, 0, "no address: no call");
    for (const fail of reader.PLANT_FAILS)
      ok(
        sourceOf("components/farm/PlantCheck.tsx").includes(`${fail}: [`),
        `her card says ${fail} in her words`,
      );
  });

  test("P5 photo-first (E3's server half): mode=one&checks=crop, no crop told, her picker's labels as a JSON list (a label over 64 characters not sent; a list over 8,000 not sent), never a photo box; its switch asked of GET /status?only=photo_first, on only when AIAIC says enabled: true; AIAIC's photo_first block read as it came", async () => {
    plantAt(true);
    identity.sessionForTests(SIGNED_IN);
    try {
      standin.plan.push({ status: 200, body: answerOf("plant_one_farmer_photo_first_fill_en") });
      const listed = ["grape", "onion", "sesamum(sesame,gingelly,til)", "x".repeat(65)];
      const got = await server.checkPlant({
        image: PHOTO_URL,
        crop: "onion",
        state: "mh",
        lang: "en",
        listed,
      });
      const one = headers(standin.heard[0], "photo-first");
      assert.deepEqual(
        one.fields,
        {
          mode: "one",
          lang: "en",
          state: "mh",
          checks: "crop",
          crops_listed: JSON.stringify(["grape", "onion", "sesamum(sesame,gingelly,til)"]),
        },
        "the crop chain alone, no crop told, her labels as a JSON list",
      );
      noneOf(one, NEVER_SENT, "photo-first");
      assert.equal(
        got.kind === "card" && got.canShare,
        false,
        "never a photo box at the first step",
      );
      plantAt(true);
      standin.plan.push({ status: 200, body: answerOf("plant_one_farmer_photo_first_fill_en") });
      await server.checkPlant({
        image: PHOTO_URL,
        lang: "en",
        listed: Array.from({ length: 250 }, (_, i) => `a crop label of this suite, number ${i}`),
      });
      assert.equal(standin.heard[0]?.fields["crops_listed"], undefined, "over 8,000: no list");
      assert.equal(standin.heard[0]?.fields["checks"], "crop", "still the crop chain alone");
    } finally {
      identity.sessionForTests(null);
    }
    // AIAIC's block, as it came, for each of its answers
    for (const lang of LANGS) {
      for (const c of ["fill", "ask", "suggest", "leave"]) {
        const name = `plant_one_farmer_photo_first_${c}_${lang}`;
        const block = rec(answerOf(name)["photo_first"]);
        const got = asCard(name).photoFirst;
        assert.equal(got?.correct, c, `${name}: correct`);
        assert.equal(
          got?.fill,
          (block["fill"] as string | null | undefined) ?? null,
          `${name}: fill`,
        );
        assert.deepEqual(
          got?.choices,
          (block["choices"] as string[] | undefined) ?? [],
          `${name}: choices`,
        );
      }
      const off = `plant_one_farmer_photo_first_off_${lang}`;
      ok(answerOf(off)["photo_first"] == null, `${off}: AIAIC sent no block`);
      assert.equal(asCard(off).photoFirst, null, `${off}: no block, nothing to fill`);
    }
    // the switch
    const switches: [Planned, boolean][] = [
      [{ status: 200, body: { photo_first: { enabled: true, why_not: null } } }, true],
      [{ status: 200, body: { photo_first: { enabled: false, why_not: "switched_off" } } }, false],
      [{ status: 200, body: { photo_first: { enabled: "true" } } }, false],
      [{ status: 200, body: { enabled: true } }, false],
      [{ status: 500, body: { photo_first: { enabled: true } } }, false],
      [{ status: 200, close: true }, false],
    ];
    for (const [planned, on] of switches) {
      plantAt(true);
      identity.sessionForTests(SIGNED_IN);
      try {
        standin.plan.push(planned);
        assert.equal(await server.photoFirstOn(), on, JSON.stringify(planned));
        const one = headers(standin.heard[0], "the switch");
        assert.equal(
          `${one.method} ${one.path}${one.query}`,
          "GET /aqiaic/plant/status?only=photo_first",
        );
        noneOf(one, NEVER_SENT, "the switch");
      } finally {
        identity.sessionForTests(null);
      }
    }
  });

  test("P6 her rating (C1c's server half): check_id, head, verdict, her language; correct_label only with wrong; her photo shared only signed in, ticked, with the notice's version, the same photo; her token only from her session and only to AIAIC's own address; a photo kept comes back with the mark of her session's account (never its username), and with no mark from a guest or another address; every refusal a closed group, AIAIC's sentence only in her language", async () => {
    const checkId = "00000000-0000-4000-8000-000000000001";
    const base = {
      checkId,
      head: "crop_identification" as const,
      share: true,
      noticeVersion: "n-491eb31c6928",
      image: PHOTO_URL,
      state: "MH",
    };
    // signed in, at AIAIC's own address: her token, her photo, the notice's version
    plantAt(true);
    identity.sessionForTests(SIGNED_IN);
    try {
      standin.plan.push({
        status: 200,
        body: { saved: true, photo_kept: true, message: "तुमचे उत्तर मिळाले." },
      });
      const got = await server.ratePlant({
        ...base,
        verdict: "wrong",
        correctLabel: "onion",
        lang: "mr",
      });
      const one = headers(standin.heard[0], "the rating");
      assert.equal(`${one.method} ${one.path}`, "POST /aqiaic/plant/feedback");
      assert.deepEqual(one.fields, {
        check_id: checkId,
        head: "crop_identification",
        verdict: "wrong",
        lang: "mr",
        correct_label: "onion",
        state: "mh",
        share_photo: "true",
        notice_version: "n-491eb31c6928",
      });
      assert.equal(one.files["photo"]?.sha256, PHOTO_SHA, "the same photo her check sent");
      assert.equal(one.files["photo"]?.name, "plant.jpg", "under her server's name");
      assert.equal(one.headers["authorization"], `Bearer ${TOKEN}`, "her token, from her session");
      noneOf(
        one,
        ["cookie", "x-aiaic-guest", "x-aiaic-app-key", "x-aiaic-client-address"],
        "the rating",
      );
      // HER PHOTO KEPT: the mark of the account her session holds comes back with it (the one check's PLA-01), so her
      // phone keeps the check's id for that account alone; never the username itself
      assert.deepEqual(got, {
        kind: "saved",
        message: "तुमचे उत्तर मिळाले.",
        photoKept: true,
        keptFor: markOf("practice-farmer"),
      });
      ok(!JSON.stringify(got).includes("practice-farmer"), "never her username");
      // right: no correct_label; not ticked: no photo, her token still (a signed-in rating is kept under her account)
      plantAt(true);
      standin.plan.push({
        status: 200,
        body: { saved: true, photo_kept: false, message: "Thank you." },
      });
      const unshared = await server.ratePlant({
        ...base,
        share: false,
        verdict: "right",
        correctLabel: "onion",
        lang: "en",
      });
      assert.deepEqual(
        unshared,
        { kind: "saved", message: "Thank you.", photoKept: false },
        "no photo kept: no mark",
      );
      const two = standin.heard[0];
      assert.equal(two?.fields["correct_label"], undefined, "correct_label only with wrong");
      assert.equal(two?.fields["share_photo"], undefined, "not ticked: no share");
      assert.deepEqual(two?.files, {}, "not ticked: no photo");
      assert.equal(
        two?.headers["authorization"],
        `Bearer ${TOKEN}`,
        "her rating under her account",
      );
      // the plant service at another address: no token, no photo; and no account's mark, whatever it answers
      plantAt(false);
      standin.plan.push({ status: 200, body: { saved: true, photo_kept: true } });
      const away = await server.ratePlant({ ...base, verdict: "right", lang: "en" });
      assert.equal(
        standin.heard[0]?.headers["authorization"],
        undefined,
        "another origin: no token",
      );
      assert.deepEqual(standin.heard[0]?.files, {}, "another origin: no photo");
      ok(away.kind === "saved" && away.keptFor === undefined, "another origin: no account's mark");
    } finally {
      identity.sessionForTests(null);
    }
    // a guest: no token, no photo, even ticked; no account's mark, whatever AIAIC answers
    plantAt(true);
    standin.plan.push({ status: 200, body: { saved: true, photo_kept: true } });
    const guestGot = await server.ratePlant({ ...base, verdict: "not_sure", lang: "en" });
    ok(guestGot.kind === "saved" && guestGot.keptFor === undefined, "a guest: no account's mark");
    assert.equal(standin.heard[0]?.headers["authorization"], undefined, "a guest: no token");
    assert.equal(standin.heard[0]?.fields["share_photo"], undefined, "a guest: no share");
    assert.deepEqual(standin.heard[0]?.files, {}, "a guest: no photo");
    // her phone sends no token: the server function's input names none
    ok(
      !/token/i.test(codeOf("lib/plant.functions.ts")),
      "plant.functions.ts: no token in any input",
    );
    // every refusal a closed group; AIAIC's sentence only in her language
    const refusals: [number, unknown, string][] = [
      [
        404,
        { reason_code: "no_such_check", message: "This check can no longer be rated." },
        "expired",
      ],
      [
        401,
        { reason_code: "photo_needs_sign_in", message: "Sign in to share a photo." },
        "sign_in",
      ],
      [409, { reason_code: "rated_by_another_account", message: "x" }, "another_account"],
      [413, { reason_code: "photo_too_large", message: "x" }, "photo"],
      [422, { reason_code: "photo_not_the_one_checked", message: "x" }, "photo"],
      [503, { reason_code: "not_saved", message: "x" }, "not_saved"],
      [404, { reason_code: "no_photo_kept", message: "x" }, "no_photo_kept"],
      [422, { reason_code: "head_not_shown", message: "x" }, "other"],
      [422, { reason_code: "constructor", message: "x" }, "other"],
      [422, { reason_code: "__proto__", message: "x" }, "other"],
      [429, "Too many ratings from this address (20 a minute).", "too_many"],
      [500, null, "unreachable"],
    ];
    for (const [status, detail, code] of refusals) {
      plantAt(true);
      standin.plan.push({ status, body: detail === null ? null : { detail } });
      const got = await server.ratePlant({ ...base, verdict: "right", lang: "en" });
      assert.equal(got.kind === "refused" && got.code, code, `${status} ${JSON.stringify(detail)}`);
    }
    plantAt(true);
    standin.plan.push({
      status: 409,
      body: {
        detail: {
          reason_code: "notice_changed",
          message: "सूचना बदलली आहे.",
          consent_notice: "हा फोटो पण पाठवा.",
          consent_notice_version: "n-2",
        },
      },
    });
    assert.deepEqual(await server.ratePlant({ ...base, verdict: "right", lang: "mr" }), {
      kind: "refused",
      code: "notice_changed",
      message: "सूचना बदलली आहे.",
      notice: { text: "हा फोटो पण पाठवा.", version: "n-2" },
    });
    plantAt(true);
    standin.plan.push({
      status: 404,
      body: { detail: { reason_code: "no_such_check", message: "Expired." } },
    });
    const latin = await server.ratePlant({ ...base, verdict: "right", lang: "hi" });
    assert.deepEqual(latin, { kind: "refused", code: "expired", message: null, notice: null });
    plantAt(true);
    standin.plan.push({ status: 200, close: true });
    const dropped = await server.ratePlant({ ...base, verdict: "right", lang: "en" });
    assert.equal(dropped.kind === "refused" && dropped.code, "unreachable", "a dropped call");
    // a crisis in a rating's boxes: AIAIC's crisis card
    plantAt(true);
    standin.plan.push({ status: 200, body: answerOf("plant_one_farmer_crisis_en") });
    const crisis = await server.ratePlant({ ...base, verdict: "right", lang: "en" });
    assert.equal(crisis.kind, "crisis", "the crisis card");
    for (const code of reader.RATE_REFUSALS) ok(typeof code === "string", code);
  });

  test("P7 her withdraw (C1c's server half): only signed in, only to AIAIC's own address, POST /feedback/withdraw with her token, the check's id, her language; asked only as the account her phone keeps the photo for (its mark), never another (the one check's PLA-01: another account's no_photo_kept would make her phone forget it), the mark never sent on; AIAIC's sentence said; a refusal a closed group, a sign-in to take a photo back its own", async () => {
    const checkId = "00000000-0000-4000-8000-000000000001";
    const signInBack = { kind: "refused", code: "sign_in_back", message: null, notice: null };
    plantAt(true);
    const guest = await server.withdrawPlantPhoto({ checkId, lang: "en" });
    assert.deepEqual(guest, signInBack, "a guest: sign in with the account that shared it");
    assert.equal(standin.heard.length, 0, "a guest: nothing asked");
    identity.sessionForTests(SIGNED_IN);
    try {
      plantAt(false);
      const away = await server.withdrawPlantPhoto({ checkId, lang: "en" });
      assert.deepEqual(away, signInBack, "another origin: nothing asked");
      assert.equal(standin.heard.length, 0, "another origin: no call");
      // ANOTHER ACCOUNT SIGNED IN NOW than the one her phone keeps the photo for: asked of nobody
      plantAt(true);
      const other = await server.withdrawPlantPhoto({
        checkId,
        lang: "en",
        who: markOf("another-farmer"),
      });
      assert.deepEqual(other, signInBack, "another account: sign in with the one that shared it");
      assert.equal(standin.heard.length, 0, "another account: no call");
      plantAt(true);
      standin.plan.push({
        status: 200,
        body: { withdrawn: true, check_id: checkId, photo_removed: true, message: "फोटो काढला." },
      });
      const got = await server.withdrawPlantPhoto({
        checkId,
        lang: "hi",
        state: "MP",
        who: markOf("Practice-Farmer"),
      });
      const one = headers(standin.heard[0], "the withdraw");
      assert.equal(`${one.method} ${one.path}`, "POST /aqiaic/plant/feedback/withdraw");
      assert.deepEqual(
        one.fields,
        { check_id: checkId, lang: "hi", state: "mp" },
        "the account that shared it (its mark read without case): asked, and the mark not sent on",
      );
      assert.equal(one.headers["authorization"], `Bearer ${TOKEN}`, "her token, from her session");
      assert.deepEqual(got, { kind: "withdrawn", message: "फोटो काढला." });
      // AIAIC's own word that a sign-in is needed: her words for taking a photo back
      plantAt(true);
      standin.plan.push({
        status: 401,
        body: { detail: { reason_code: "withdraw_needs_sign_in", message: "Sign in." } },
      });
      const needs = await server.withdrawPlantPhoto({ checkId, lang: "mr" });
      ok(needs.kind === "refused" && needs.code === "sign_in_back", "AIAIC's 401: sign_in_back");
      plantAt(true);
      standin.plan.push({
        status: 404,
        body: { detail: { reason_code: "no_photo_kept", message: "No photo." } },
      });
      const none = await server.withdrawPlantPhoto({ checkId, lang: "en" });
      assert.deepEqual(none, {
        kind: "refused",
        code: "no_photo_kept",
        message: "No photo.",
        notice: null,
      });
    } finally {
      identity.sessionForTests(null);
    }
  });

  // ============================================================================ P8-P11: her reader

  const farmerCards = SAMPLES.filter(
    (n) => n.startsWith("plant_one_farmer_") && !n.includes("_crisis_"),
  );
  const FORBIDDEN = [
    "raw",
    "disease",
    "links",
    "older_heads",
    "withheld",
    "reviewed_before",
    "trace",
    "numbers_read",
    "confidence",
    "audience",
    "observations",
    "requestId",
    "detail",
    "answered_by",
    "unscreened",
    "held_back",
  ];
  /** What her card draws: every line of the view, each correction's name, each record, the notice. */
  const drawn = (c: {
    view: { ask_which: { text: string; members: { key: string; name: string }[] } | null };
    rating: unknown;
  }) => {
    const r = c.rating as {
      rows: { record: string | null; corrections: { name: string }[] }[];
      notice: string | null;
    } | null;
    // a member's key is AIAIC's, sent back as it came, never drawn: its name is
    const which = c.view.ask_which;
    const view = {
      ...c.view,
      ask_which: which ? [which.text, ...which.members.map((m) => m.name)] : null,
    };
    return [
      ...stringsOf(view),
      ...(r?.rows ?? []).flatMap((row) => [
        row.record ?? "",
        ...row.corrections.map((x) => x.name),
      ]),
      r?.notice ?? "",
    ].filter((s) => s && s !== "en" && s !== "mr" && s !== "hi" && s !== "amber" && s !== "grey");
  };

  test("P8 every farmer's answer AIAIC's samples hold is her card in her language (72 cards, 3 crisis cards): no Latin letter on a Marathi or Hindi card, the tiles in the answer's order with each check's own state, amber or grey, and nothing an operator may see", () => {
    assert.equal(SAMPLES.length, 84, "AIAIC's 84 answers");
    // recorded live since R (16 Dec 2026; the location button's three since AUD-13, 17 Dec 2026), each saying so;
    // check_failed's three stay SYNTHETIC samples
    for (const n of SAMPLES) {
      if (fileOf(n).endsWith(".sample.json")) {
        assert.ok(n.startsWith("plant_one_farmer_check_failed_"), `${n}: a sample that R replaced`);
        assert.equal(sample(n).synthetic, true, `${n}: SYNTHETIC`);
      } else {
        assert.equal(
          sample(n)._recorded.by,
          "reports/handover_tools/record_plant_answers.py --one",
          `${n}: recorded live`,
        );
        assert.notEqual(sample(n).synthetic, true, `${n}: a live answer is not synthetic`);
      }
    }
    assert.equal(farmerCards.length, 72, "72 farmer's answers that are cards");
    for (const name of farmerCards) {
      const lang = langOf(name);
      const card = asCard(name);
      assert.equal(card.view.lang, lang, `${name}: her language`);
      if (lang !== "en")
        for (const s of drawn(card))
          ok(!LATIN.test(s), `${name}: no Latin letter on her card: ${s}`);
      const keys = keysOf(card);
      for (const k of FORBIDDEN) ok(!keys.includes(k), `${name}: no ${k} on her card`);
      const chains = rec(answerOf(name)["chains"]);
      const expected = Object.keys(chains).filter((k) => ["crop", "pest", "wilting"].includes(k));
      assert.deepEqual(
        card.tiles.map((t) => t.check),
        expected,
        `${name}: the tiles in the answer's order`,
      );
      for (const t of card.tiles) {
        assert.equal(t.state, rec(chains[t.check])["status"], `${name}: ${t.check}'s state`);
        ok(
          t.tone === null || t.tone === "amber" || t.tone === "grey",
          `${name}: ${t.check} amber or grey`,
        );
      }
      for (const c of [card.view.wilting, card.view.pest])
        ok(
          !c || c.tone === "amber" || c.tone === "grey",
          `${name}: a card amber or grey, never green`,
        );
      for (const row of card.rating?.rows ?? [])
        ok(row.head !== ("crop_disease_check" as never), `${name}: never the disease check's row`);
    }
    for (const lang of LANGS) {
      const r = read(`plant_one_farmer_crisis_${lang}`);
      assert.equal(r.kind, "crisis", `${lang}: AIAIC's crisis answer is her crisis card`);
      if (r.kind === "crisis") {
        const a = answerOf(`plant_one_farmer_crisis_${lang}`);
        const words = lang === "en" ? a : rec(a["labels"]);
        assert.equal(r.crisis.answer, words["answer"], `${lang}: AIAIC's crisis words lead`);
        assert.equal(r.crisis.message, words["message"], `${lang}: AIAIC's message`);
        assert.deepEqual(
          r.crisis.helplines.map((x) => x.phone),
          (a["talk_to_someone"] as { phone: string }[]).map((x) => x.phone),
          `${lang}: the helplines in AIAIC's order`,
        );
        if (lang !== "en")
          for (const s of stringsOf(r.crisis).filter((s) => !/^[0-9+ -]+$/.test(s)))
            ok(!LATIN.test(s), `${lang}: no Latin letter in the crisis words: ${s}`);
      }
    }
  });

  test("P9 an operator's answer is not her card (no farmer_view: the fixed sentence), and what only an operator may see, grafted onto a farmer's answer, changes nothing on her card: the disease chain, the links, older_heads, withheld, numbers_read, reviewed_before, trace, the disease check's row", () => {
    const operators = SAMPLES.filter((n) => n.startsWith("plant_one_operator_"));
    assert.equal(operators.length, 9, "AIAIC's 9 operator's answers");
    for (const name of operators) {
      const r = read(name);
      assert.deepEqual([r.kind, r.kind === "failed" && r.fail], ["failed", "unread"], name);
    }
    for (const lang of LANGS) {
      const op = answerOf(`plant_one_operator_told_${lang}`);
      const opChains = rec(op["chains"]);
      for (const c of ["named", "named_pest", "wilting_level", "merged", "told_not_your_crop"]) {
        const name = `plant_one_farmer_${c}_${lang}`;
        const plain = asCard(name);
        const grafted = answerOf(name);
        const chains = rec(grafted["chains"]);
        for (const [k, v] of Object.entries(chains))
          chains[k] = {
            ...rec(v),
            links: rec(opChains[k] ?? opChains["crop"])["links"],
            unscreened: true,
          };
        chains["disease"] = opChains["disease"];
        Object.assign(grafted, {
          audience: "operator",
          older_heads: op["older_heads"],
          withheld: op["withheld"],
          numbers_read: true,
          reviewed_before: op["reviewed_before"] ?? [{ label: "x" }],
          trace: { request_id: "r-1", at: "2026-12-09T00:00:00Z" },
        });
        const fb = rec(grafted["feedback"]);
        const disease = (rec(op["feedback"])["rateable"] as Record<string, unknown>[]).find(
          (r) => r["head"] === "crop_disease_check",
        );
        ok(disease, `${lang}: the operator's answer holds the disease check's row`);
        fb["rateable"] = [...((fb["rateable"] as unknown[]) ?? []), disease];
        const got = reader.readPlantAnswer(
          { status: 200, body: grafted },
          lang,
          "2026-12-09T00:00:00.000Z",
          { today: false, canShare: false },
        );
        assert.deepEqual(got, plain, `${name}: the same card with an operator's blocks grafted on`);
      }
    }
  });

  test("P10 a line not in her language is not her card: a Latin letter on a Marathi line, a view of another language, a field that is not what the contract names, a tone that is not amber or grey; the card is never drawn in part, one fixed sentence instead", () => {
    const base = "plant_one_farmer_named_mr";
    const broken: [string, (fv: Record<string, unknown>) => void][] = [
      ["a Latin word on a line", (fv) => ((fv["lines"] as string[])[0] = "हे grapes आहे")],
      ["another language", (fv) => (fv["lang"] = "hi")],
      ["a headline that is no string", (fv) => (fv["headline"] = 42)],
      ["no headline", (fv) => delete fv["headline"]],
      ["lines that are no list", (fv) => (fv["lines"] = "एक ओळ")],
      ["a green wilting card", (fv) => (rec(fv["wilting"])["tone"] = "green")],
      ["a pest card's title in English", (fv) => (rec(fv["pest"])["title"] = "Pest")],
      ["a call whose words are English", (fv) => (rec(fv["next_step"])["text"] = "Call the KCC")],
    ];
    for (const [what, change] of broken) {
      const answer = answerOf(base);
      change(rec(answer["farmer_view"]));
      const got = reader.readPlantAnswer({ status: 200, body: answer }, "mr", "t", {
        today: false,
        canShare: false,
      });
      assert.deepEqual([got.kind, got.kind === "failed" && got.fail], ["failed", "unread"], what);
    }
    // asked in Marathi, AIAIC's English answer is not her card; in English it is
    const en = answerOf("plant_one_farmer_named_en");
    const asMr = reader.readPlantAnswer({ status: 200, body: en }, "mr", "t", {
      today: false,
      canShare: false,
    });
    assert.equal(asMr.kind === "failed" && asMr.fail, "unread", "an English view asked in Marathi");
    // a correction with no name in her language is not offered; the label itself never is
    const card = asCard("plant_one_farmer_named_hi");
    for (const row of card.rating?.rows ?? [])
      for (const c of row.corrections) {
        ok(c.key !== row.label, `${row.head}: the answer's own label is no correction`);
        ok(!LATIN.test(c.name), `${row.head}: ${c.key} named in Hindi`);
      }
  });

  test("P11 her phone keeps only her card, read again: never a crisis or a failure, never the rating's check or the photo box; an older card's raw answer goes from her phone on load, and a card it cannot read goes whole; a check's id is kept only in the record of a photo she shared (its account's mark, the answer's head and India's day, never the photo), one per check, newest first, forgotten when taken back and when her account is erased", () => {
    const { savePlantResult, loadPlantResult } = app.storage;
    const KEY = "aiaic.plant";
    window.localStorage.clear();
    const card = asCard("plant_one_farmer_named_mr");
    savePlantResult({ ...card, canShare: true, raw: { secret: 1 } });
    const kept = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Record<string, unknown>;
    ok(kept, "her card is kept");
    assert.deepEqual(
      kept,
      { ...card, rating: null, photoFirst: null, canShare: false },
      "the card read again",
    );
    ok(!("raw" in kept), "no raw");
    assert.deepEqual(loadPlantResult(), kept, "read back as kept");
    // a crisis or a failure is never kept (her last card stays)
    savePlantResult(read("plant_one_farmer_crisis_mr"));
    savePlantResult({ kind: "failed", fail: "unreachable", fetchedAt: "t" });
    assert.deepEqual(
      JSON.parse(window.localStorage.getItem(KEY) ?? "null"),
      kept,
      "nothing else kept",
    );
    window.localStorage.clear();
    savePlantResult(read("plant_one_farmer_crisis_en"));
    assert.equal(window.localStorage.getItem(KEY), null, "a crisis is never kept");
    // an older card (before this lane): its raw answer goes
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        configured: true,
        ok: true,
        raw: { a: 1 },
        observations: [],
        requestId: "r-1",
      }),
    );
    assert.equal(loadPlantResult(), null, "an older card is none");
    assert.equal(window.localStorage.getItem(KEY), null, "and goes from her phone");
    // a card with what it does not name: kept without it
    window.localStorage.setItem(KEY, JSON.stringify({ ...kept, raw: { a: 1 }, extra: "x" }));
    assert.deepEqual(loadPlantResult(), kept, "read again");
    assert.deepEqual(
      JSON.parse(window.localStorage.getItem(KEY) ?? "null"),
      kept,
      "re-kept without raw",
    );
    window.localStorage.setItem(KEY, "{not json");
    assert.equal(loadPlantResult(), null, "unreadable: none");
    assert.equal(window.localStorage.getItem(KEY), null, "and goes");
    window.localStorage.clear();

    // THE PHOTOS SHE SHARED (the one check's PLA-01): her phone keeps a check's id in exactly one place, the record of a
    // photo AIAIC says it kept, with only the account's mark, the answer's head and India's day; never the photo
    const { keepSharedPhoto, loadSharedPhotos, forgetSharedPhoto, forgetSharedPhotosOf } =
      app.storage;
    const SHARED = "aiaic.plant.shared";
    const mine = markOf("practice-farmer");
    const theirs = markOf("another-farmer");
    const [id1, id2, id3] = ["1", "2", "3"].map((n) => `00000000-0000-4000-8000-00000000000${n}`);
    // 22:00 on 8 Dec in UTC is 03:30 on 9 Dec in India
    const night = Date.UTC(2026, 11, 8, 22, 0, 0);
    savePlantResult({ ...card, canShare: true });
    keepSharedPhoto(
      {
        who: mine,
        checkId: id1,
        head: "crop_identification",
        image: PHOTO_URL,
        notice: "x",
      } as never,
      night,
    );
    assert.deepEqual(
      JSON.parse(window.localStorage.getItem(SHARED) ?? "null"),
      [{ who: mine, checkId: id1, head: "crop_identification", day: "2026-12-09" }],
      "only its four fields, India's day: never the photo or the notice",
    );
    const stored = Array.from(
      { length: window.localStorage.length },
      (_, i) => window.localStorage.key(i) ?? "",
    );
    assert.deepEqual(stored.sort(), [KEY, SHARED].sort(), "her card and that record");
    assert.deepEqual(
      stored.filter((k) => (window.localStorage.getItem(k) ?? "").includes(id1)),
      [SHARED],
      "the check's id in that record only (never her card)",
    );
    ok(
      !stored.some((k) => (window.localStorage.getItem(k) ?? "").includes("practice-farmer")),
      "never her username",
    );
    // newest first; one per check (AIAIC keeps one photo of a check)
    keepSharedPhoto({ who: theirs, checkId: id2, head: "pest_check" }, night + 86_400_000);
    keepSharedPhoto({ who: mine, checkId: id1, head: "wilting_check" }, night + 2 * 86_400_000);
    assert.deepEqual(
      loadSharedPhotos().map((p) => [p.checkId, p.who, p.head, p.day]),
      [
        [id1, mine, "wilting_check", "2026-12-11"],
        [id2, theirs, "pest_check", "2026-12-10"],
      ],
      "newest first, one per check",
    );
    // a record that is not one goes on reading: a name for a mark, an id, a head her card has no row for, a day, a photo
    const held = JSON.parse(window.localStorage.getItem(SHARED) ?? "[]") as unknown[];
    window.localStorage.setItem(
      SHARED,
      JSON.stringify([
        ...held,
        { who: "practice-farmer", checkId: id3, head: "pest_check", day: "2026-12-09" },
        { who: mine, checkId: "../x", head: "pest_check", day: "2026-12-09" },
        { who: mine, checkId: id3, head: "crop_disease_check", day: "2026-12-09" },
        { who: mine, checkId: id3, head: "pest_check", day: "9 Dec" },
        { who: mine, checkId: id3, head: "pest_check", day: "2026-12-09", image: PHOTO_URL },
        "a word",
      ]),
    );
    assert.deepEqual(
      loadSharedPhotos().map((p) => p.checkId),
      [id1, id2, id3],
      "each record that is not one goes; a photo beside one is never kept",
    );
    ok(
      !(window.localStorage.getItem(SHARED) ?? "").includes("data:image"),
      "and her phone holds no photo",
    );
    // AIAIC's "taken back" (or "none kept") forgets one; her account erased forgets hers, never another's
    forgetSharedPhoto(id3);
    forgetSharedPhotosOf(mine);
    assert.deepEqual(
      loadSharedPhotos().map((p) => p.checkId),
      [id2],
      "another account's record stays",
    );
    forgetSharedPhotosOf(null);
    assert.equal(loadSharedPhotos().length, 1, "no account: nothing forgotten");
    forgetSharedPhoto(id2);
    assert.equal(window.localStorage.getItem(SHARED), null, "the last one gone: no record left");
    window.localStorage.setItem(SHARED, "{not json");
    assert.deepEqual(loadSharedPhotos(), [], "unreadable: none");
    assert.equal(window.localStorage.getItem(SHARED), null, "and goes");
    window.localStorage.clear();
  });

  // ============================================================================ P12-P15: her card

  const settle = async (ms = 30) => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms));
    });
  };
  const until = async (what: string, done: () => boolean) => {
    for (let i = 0; i < 100; i += 1) {
      if (done()) return;
      await settle(20);
    }
    ok(done(), `in time: ${what}`);
  };
  /** Her phone's record of the photos she shared (`lib/farm-storage.ts`). */
  const SHARED_KEY = "aiaic.plant.shared";
  const sharedKept = () =>
    JSON.parse(window.localStorage.getItem(SHARED_KEY) ?? "[]") as Record<string, unknown>[];
  /** A part of her app in her language, inside a router (its links) and react-query, at `/result`. Her phone's storage
   *  starts empty, or holds `stored` as the record of the photos she shared, or is kept as it is (`"keep"`). */
  const mount = async (
    lang: Lang,
    el: () => ReactElement,
    stored: Record<string, unknown>[] | "keep" | null = null,
  ) => {
    if (stored !== "keep") window.localStorage.clear();
    if (Array.isArray(stored)) window.localStorage.setItem(SHARED_KEY, JSON.stringify(stored));
    const R = app.router;
    const qc = new app.QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, { initialLang: lang, children: el() }),
        }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: ["/result?crop=onion&state=mh"] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await settle();
    return {
      container,
      router,
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };

  // her server functions, answered by this suite (each told apart by its own handler, as her today suite does)
  const handlers = new Map<unknown, string>();
  const asked: { name: string; data: Record<string, unknown> }[] = [];
  let answer: ((name: string, data: Record<string, unknown>) => unknown) | null = null;
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name =
          handlers.get(ctx["extractedFn"]) ?? "a server function this suite does not know";
        asked.push({ name, data: rec(ctx["data"]) });
        if (!answer) throw new Error(`no answer planned for ${name}`);
        return { ...ctx, result: answer(name, rec(ctx["data"])) };
      },
    },
  };
  const inStart = (fn: () => Promise<void>) =>
    app.runWithStartContext({ startOptions: { functionMiddleware: [rpc] } } as never, fn);
  const learn = async () => {
    if (handlers.size) return;
    const named: [string, unknown, unknown][] = [
      ["analyzePlantPhoto", app.fns.analyzePlantPhoto, { image: null, lang: "en" }],
      [
        "ratePlantCheck",
        app.fns.ratePlantCheck,
        {
          checkId: "00000000-0000-4000-8000-000000000001",
          head: "crop_identification",
          verdict: "right",
          share: false,
          lang: "en",
        },
      ],
      [
        "takePlantPhotoBack",
        app.fns.takePlantPhotoBack,
        { checkId: "00000000-0000-4000-8000-000000000001", lang: "en" },
      ],
      ["getPhotoFirst", app.fns.getPhotoFirst, undefined],
      ["checkPhotoFirst", app.fns.checkPhotoFirst, { image: null, lang: "en", listed: [] }],
      // who is signed in: her plant check asks it only when her phone keeps a photo she shared (P17)
      ["whoAmI", app.account.whoAmI, undefined],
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
  /** Her finger: a photo chosen from her gallery (a made-up one). */
  const choosePhoto = async (container: HTMLElement) => {
    const input = container.querySelector<HTMLInputElement>('[data-testid="plant-gallery-file"]');
    ok(input, "her gallery's file box");
    const file = new window.File([PHOTO_BYTES], "my-field-photo.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    await act(async () => {
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  };
  const testids = (root: Element) =>
    [...root.querySelectorAll("[data-testid]")].map((e) => e.getAttribute("data-testid") ?? "");

  test("P12 a crisis answer's card comes first and alone: AIAIC's crisis words leading, in her language, the helplines tap-to-call in AIAIC's order by her own names for them, and nothing else of the check (no tiles, no name, no photo, no again)", async () => {
    await learn();
    for (const lang of LANGS) {
      const crisis = read(`plant_one_farmer_crisis_${lang}`);
      asked.length = 0;
      answer = () => crisis;
      await inStart(async () => {
        const page = await mount(lang, () =>
          h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
        );
        try {
          await choosePhoto(page.container);
          await until(
            "the crisis card",
            () => !!page.container.querySelector('[data-testid="plant-crisis"]'),
          );
          const section = page.container.querySelector('[data-testid="plant-check"]');
          ok(section, "her plant check");
          assert.deepEqual(
            testids(section).filter((t) => t !== "plant-check"),
            ["plant-crisis"],
            `${lang}: the crisis card alone`,
          );
          ok(!section.querySelector("img"), `${lang}: no photo beside it`);
          const card = section.querySelector('[data-testid="plant-crisis"]') as HTMLElement;
          const a = answerOf(`plant_one_farmer_crisis_${lang}`);
          const lead = lang === "en" ? a["answer"] : rec(a["labels"])["answer"];
          assert.equal(
            card.querySelector("h3")?.textContent?.trim(),
            lead,
            `${lang}: AIAIC's crisis words lead`,
          );
          const calls = [...card.querySelectorAll('a[href^="tel:"]')].map((x) => [
            x.getAttribute("href"),
            (x.textContent ?? "").trim(),
          ]);
          assert.deepEqual(
            calls,
            [
              ["tel:14416", `${words(lang, "help.telemanas.name")} (14416)`],
              ["tel:18008914416", `${words(lang, "help.telemanas.name")} (1800-891-4416)`],
              ["tel:18001801551", `${words(lang, "help.kcc.name")} (1800-180-1551)`],
            ],
            `${lang}: AIAIC's helplines in its order, by her names`,
          );
          if (lang !== "en")
            ok(
              !LATIN.test(section.textContent ?? ""),
              `${lang}: no Latin letter: ${section.textContent}`,
            );
          assert.equal(asked.length, 1, `${lang}: one check`);
          assert.deepEqual(
            Object.keys(asked[0]?.data ?? {}).sort(),
            ["crop", "image", "lang", "state"],
            `${lang}: her phone sends her photo, her crop, her state and her language, nothing else`,
          );
        } finally {
          await page.unmount();
        }
      });
    }
    answer = null;
  });

  test("P13 her card in the answer's order: the tiles, the name with the check that named it, the wilting and pest cards (amber or grey, never green), the uncalibrated sentence, what it checks, the call, her rating, her Help; a merged class asks which; today's card names its check by her words; no English sentence of the card's own", async () => {
    for (const lang of LANGS) {
      const card = asCard(`plant_one_farmer_named_${lang}`);
      // her rating's place (C1c, the one check's PLA-03): after her whole answer, before her Help
      const page = await mount(lang, () =>
        h(app.card.PlantAnswer, { card, rating: h("div", { "data-testid": "rating-slot" }) }),
      );
      try {
        const root = page.container.querySelector('[data-testid="plant-card"]');
        ok(root, `${lang}: her card`);
        const order = testids(root).filter((t) =>
          [
            "plant-tiles",
            "plant-crop",
            "plant-answered-by",
            "plant-wilting",
            "plant-pest",
            "plant-uncalibrated",
            "plant-what-it-checks",
            "plant-next-step",
            "plant-call",
            "rating-slot",
            "plant-help",
          ].includes(t),
        );
        const v = card.view;
        const cards = card.tiles.flatMap((t) =>
          t.check === "crop"
            ? ["plant-crop", ...(v.answered_by_text ? ["plant-answered-by"] : [])]
            : (t.check === "wilting" ? v.wilting : v.pest)
              ? [`plant-${t.check}`]
              : [],
        );
        ok(
          cards.length >= 3 && v.uncalibrated && v.what_it_checks,
          `${lang}: a card with every part`,
        );
        assert.deepEqual(
          order,
          [
            "plant-tiles",
            ...cards,
            "plant-uncalibrated",
            "plant-what-it-checks",
            ...(v.next_step ? ["plant-next-step"] : []),
            ...(v.next_step?.phone ? ["plant-call"] : []),
            "rating-slot",
            "plant-help",
          ],
          `${lang}: the answer's order, her rating after it`,
        );
        assert.deepEqual(
          [...root.querySelectorAll('[data-testid^="plant-tile-"]')].map((e) => [
            e.getAttribute("data-testid"),
            e.getAttribute("data-state"),
          ]),
          card.tiles.map((t) => [`plant-tile-${t.check}`, t.state]),
          `${lang}: the tiles, each check's state`,
        );
        assert.equal(
          root.querySelector('[data-testid="plant-answered-by"]')?.textContent,
          card.view.answered_by_text,
          `${lang}: the check that named it, AIAIC's words`,
        );
        for (const el of root.querySelectorAll("[data-tone]")) {
          ok(
            ["amber", "grey", "none"].includes(el.getAttribute("data-tone") ?? ""),
            `${lang}: amber or grey`,
          );
          ok(!/green|success/.test(el.className), `${lang}: never green: ${el.className}`);
        }
        if (lang !== "en")
          ok(
            !LATIN.test((root.textContent ?? "").replace(/AIAIC/g, "")),
            `${lang}: no Latin letter but AIAIC's name: ${root.textContent}`,
          );
      } finally {
        await page.unmount();
      }
      // an amber card is drawn amber: AIAIC's tone, on the card and on its tile
      const mild = asCard(`plant_one_farmer_wilting_mild_${lang}`);
      assert.equal(mild.view.wilting?.tone, "amber", `${lang}: AIAIC's amber wilting card`);
      const am = await mount(lang, () => h(app.card.PlantAnswer, { card: mild }));
      try {
        const w = am.container.querySelector('[data-testid="plant-wilting"]');
        assert.equal(w?.getAttribute("data-tone"), "amber", `${lang}: the wilting card amber`);
        ok(/border-warning/.test(w?.className ?? ""), `${lang}: drawn in the warning colour`);
        assert.equal(
          am.container
            .querySelector('[data-testid="plant-tile-wilting"]')
            ?.getAttribute("data-tone"),
          "amber",
          `${lang}: its tile amber`,
        );
      } finally {
        await am.unmount();
      }
      // a merged class: which one, each member AIAIC's own name
      const merged = asCard(`plant_one_farmer_merged_${lang}`);
      ok(merged.view.ask_which, `${lang}: AIAIC asks which`);
      const chosen: string[] = [];
      const m = await mount(lang, () =>
        h(app.card.PlantAnswer, { card: merged, onWhich: (k: string) => chosen.push(k) }),
      );
      try {
        const buttons = [
          ...m.container.querySelectorAll<HTMLButtonElement>('[data-testid^="plant-which-"]'),
        ];
        assert.deepEqual(
          buttons.map((b) => (b.textContent ?? "").trim()),
          merged.view.ask_which?.members.map((x) => x.name),
          `${lang}: each member by AIAIC's name`,
        );
        await act(async () => buttons[0]?.click());
        assert.deepEqual(chosen, [merged.view.ask_which?.members[0]?.key], `${lang}: her choice`);
      } finally {
        await m.unmount();
      }
      // today's card (B-11): its check named by her words, its uncalibrated sentence hers
      const today = reader.readPlantAnswer({ status: 200, body: todayAnswer(lang) }, lang, "t", {
        today: true,
        canShare: false,
      });
      ok(today.kind === "card", `${lang}: today's card`);
      const t = await mount(lang, () => h(app.card.PlantAnswer, { card: today as never }));
      try {
        assert.equal(
          t.container.querySelector('[data-testid="plant-answered-by"]')?.textContent,
          words(lang, "plant.today.answered_by"),
          `${lang}: today's check named by her words`,
        );
        assert.equal(
          t.container.querySelector('[data-testid="plant-uncalibrated"]')?.textContent,
          words(lang, "plant.today.uncalibrated"),
          `${lang}: today's uncalibrated sentence`,
        );
        ok(!t.container.querySelector('[data-testid="plant-tiles"]'), `${lang}: no tiles today`);
        ok(!/BioCLIP/.test(t.container.textContent ?? ""), `${lang}: no model's name`);
      } finally {
        await t.unmount();
      }
    }
    const code = codeOf("components/farm/PlantCheck.tsx");
    const english = />([^<>{}]*[A-Za-z]{2,}[^<>{}]*)<\//.exec(code);
    ok(
      !english,
      `PlantCheck.tsx: no English sentence of its own (all through t()): ${english?.[1]}`,
    );
    ok(!/\bgreen\b|\bsuccess\b/.test(code), "PlantCheck.tsx: no green and no success colour");
  });

  test("P14 'not recognised' keeps what she chose: her crop and state stay as they were, her photo stays shown, AIAIC's sentence of what to do next is said, and the next photo is asked with the same crop and state", async () => {
    await learn();
    for (const lang of LANGS) {
      const nr = read(`plant_one_farmer_told_not_recognised_${lang}`);
      ok(
        nr.kind === "card" && nr.view.not_recognised_next,
        `${lang}: AIAIC's sentence of what next`,
      );
      asked.length = 0;
      answer = () => nr;
      const results: unknown[] = [];
      await inStart(async () => {
        const page = await mount(lang, () =>
          h(app.card.PlantCheck, {
            crop: "onion",
            state: "mh",
            onResult: (r: unknown) => results.push(r),
          }),
        );
        try {
          await choosePhoto(page.container);
          await until(
            "her card",
            () => !!page.container.querySelector('[data-testid="plant-card"]'),
          );
          assert.equal(
            page.container.querySelector('[data-testid="plant-next"]')?.textContent,
            nr.kind === "card" ? nr.view.not_recognised_next : "",
            `${lang}: what to do next, AIAIC's words`,
          );
          ok(page.container.querySelector("img"), `${lang}: her photo stays shown`);
          assert.equal(
            page.router.state.location.href,
            "/result?crop=onion&state=mh",
            `${lang}: her page as it was`,
          );
          assert.deepEqual(results, [nr], `${lang}: her card given to her page`);
          const again = page.container.querySelector<HTMLButtonElement>(
            '[data-testid="plant-again"]',
          );
          ok(again, `${lang}: again`);
          await act(async () => again.click());
          await choosePhoto(page.container);
          await until(
            "her second card",
            () =>
              asked.length === 2 && !!page.container.querySelector('[data-testid="plant-card"]'),
          );
          for (const a of asked) {
            assert.equal(a.data["crop"], "onion", `${lang}: her crop as she chose it`);
            assert.equal(a.data["state"], "mh", `${lang}: her state as she chose it`);
            assert.equal(a.data["lang"], lang, `${lang}: her language`);
            assert.equal(
              a.data["image"],
              PHOTO_URL,
              `${lang}: her photo, read as her phone read it`,
            );
          }
        } finally {
          await page.unmount();
        }
      });
    }
    answer = null;
  });

  test("P15 every way a check ends without a card is said in her words: each closed code its title and sentence of her dictionaries, never AIAIC's detail; a server function that failed is said as AIAIC not reached", async () => {
    const FAIL_WORDS: Record<string, [string, string]> = {
      not_set_up: ["plant.notconnected.title", "plant.notconnected.body"],
      unreachable: ["plant.fail.title", "plant.failed.body"],
    };
    for (const lang of LANGS)
      for (const fail of reader.PLANT_FAILS) {
        const [title, body] = FAIL_WORDS[fail] ?? ["plant.fail.title", `plant.fail.${fail}`];
        const page = await mount(lang, () => h(app.card.PlantFailed, { fail }));
        try {
          const ps = [...page.container.querySelectorAll('[data-testid="plant-fail"] p')].map(
            (p) => p.textContent,
          );
          assert.deepEqual(ps, [words(lang, title), words(lang, body)], `${lang} ${fail}`);
          if (lang !== "en")
            ok(
              !LATIN.test(ps.join(" ").replace(/AIAIC/g, "")),
              `${lang} ${fail}: no Latin letter but AIAIC's name (as P19)`,
            );
        } finally {
          await page.unmount();
        }
      }
    await learn();
    asked.length = 0;
    answer = () => {
      throw new TypeError("her server did not answer (this suite)");
    };
    await inStart(async () => {
      const page = await mount("mr", () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }));
      try {
        await choosePhoto(page.container);
        await until(
          "her words for it",
          () => !!page.container.querySelector('[data-testid="plant-fail"]'),
        );
        assert.equal(
          page.container.querySelector('[data-testid="plant-fail"]')?.getAttribute("data-fail"),
          "unreachable",
          "said as AIAIC not reached",
        );
      } finally {
        await page.unmount();
      }
    });
    answer = null;
  });
  // ============================================================================ P16-P17: C1c

  test("P16 her privacy page's plant line says only what AIAIC's contract says, with the page's date: the check's photo not kept, its line of fixed words found for nobody, her rating counted (under her account when signed in), her photo kept only when she ticks the box, signed in, until she takes it back (where, by her buttons' words) or erases her account, no backup, a training round not undone; no period, and never that a model learns; her device list names the record of a photo she shared", () => {
    const page = fs
      .readFileSync(path.join(SRC, "content", "policies", "privacy.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    const item = page.split("\n").find((l) => l.startsWith("- **Plant check:**")) ?? "";
    for (const part of [
      "without your account or the device id",
      "AIAIC does not keep the photo of a check",
      "in fixed words only, with nothing you typed, no account and no device id, so that line cannot be found as yours or erased",
      "**Rating an answer** (Right, Wrong or Not sure) counts it with that answer; signed in, the rating is kept under your account",
      "**Your photo is kept only if you share it:** signed in, by ticking the separate box under your rating (it is never ticked for you), beside AIAIC's own words about it",
      "without its hidden details (such as where it was taken)",
      "for checking the plant check and for teaching a next one (a person checks every correction)",
      "until you take it back or erase your account",
      // WHERE SHE TAKES IT BACK (the one check's PLA-01), by her buttons' own words
      `To take it back, signed in with the account that shared it, press "${words("en", "plant.withdraw")}" under your rating, or under "${words("en", "plant.shared.open").replace(/ \(\{count\}\)$/, "")}" at the start of the plant check on the phone you shared it from`,
      "No backup holds it, and a training round already run with it is not undone",
    ])
      ok(item.includes(part), `her plant line says: ${part}`);
    ok(!/\b(days?|weeks?|months?|years?|period|retention)\b/i.test(item), "no period is said");
    ok(!/learns?\b/i.test(item), "never that a model learns");
    // HER DEVICE LIST NAMES THE RECORD HER PHONE KEEPS OF A PHOTO SHE SHARED (PLA-01): what it holds, never the photo,
    // for her account only, when it goes, and that clearing the site's data does not remove the photo AIAIC keeps
    const device =
      page
        .slice(page.indexOf("## On your device"))
        .split("\n")
        .find((l) => l.startsWith("The app keeps in your browser:")) ?? "";
    for (const part of [
      "**A plant photo you shared:** its check's id, the day and which answer you rated with it (never the photo)",
      "with a mark made from your account's username (never the username itself) so that only your account is offered to take it back on this phone",
      "it is forgotten once AIAIC says the photo is taken back (or that it keeps none of yours for that check) and when you erase your account here, and it stays when you sign out",
      "Clearing this site's data removes it from this phone, not the photo AIAIC keeps",
    ])
      ok(device.includes(part), `her device list says: ${part}`);
    for (const lang of LANGS)
      for (const [key, said] of Object.entries(DICTS[lang]))
        if (key.startsWith("plant."))
          ok(!/learns?\b/i.test(said ?? ""), `${lang} ${key}: never that a model learns`);
    const business = sourceOf("lib/business.ts");
    ok(
      business.includes('PAGE_UPDATED = { privacy: "2 January 2027" }'),
      "the page's own date moved with its plant line (9 December 2026), her location's (14 December 2026), push 3's (17 December 2026), then push 13's (2 January 2027, the day its words went live)",
    );
  });

  /** Her finger on a choice, a box or a button of her rating. */
  const press = async (el: Element | null, what: string) => {
    ok(el, what);
    await act(async () => (el as HTMLElement).click());
  };
  const choose = async (select: HTMLSelectElement | null, value: string) => {
    ok(select, "her list of what it is");
    await act(async () => {
      select.value = value;
      select.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  };

  test("P17 her rating (C1c; the one check's PLA-01, PLA-03 and PLA-04): after her whole answer, ONE ANSWER AT A TIME on her step kit, in her card's order: Right, Wrong or Not sure; on Wrong, which one it is (only that answer's own corrections, each in her language, or I don't know); signed in, the photo question alone, once for the whole check (never ticked for her, AIAIC's own words and version beside it, the same photo sent); then Send, and the next answer slides in; a photo kept is kept on her phone by its check's id for her account (never the photo) and taken back under her rating or from Photos you shared at her plant check's first step, for the account signed in only, until AIAIC says taken back or none kept; every refusal in her words, two of them ending the check's rating; a crisis answer to a rating or a take-back is her whole plant check's crisis card alone; nothing to rate where AIAIC lists nothing", async () => {
    await learn();
    type Find = (sel: string) => Element | null;
    const ME = markOf("practice-farmer");
    const signedInAs = (username: string | null) => ({
      signedIn: username !== null,
      username,
      displayName: null,
      signedOutNote: false,
      erasedNote: false,
    });
    /** Her rating's server function as AIAIC answers it: a photo kept only when she shared it, for her account. */
    const rated = (data: Record<string, unknown>) =>
      data["share"] === true
        ? { kind: "saved", message: null, photoKept: true, keptFor: ME }
        : { kind: "saved", message: null, photoKept: false };
    const isOpen = (el: Element | null) => el?.getAttribute("data-state") === "open";
    const nOf = (lang: Lang, n: number, total: number) =>
      words(lang, "aiaic.kit.n_of").replace("{n}", String(n)).replace("{total}", String(total));
    const ratings = () => asked.filter((a) => a.name === "ratePlantCheck").map((a) => a.data);
    const takeBacks = () => asked.filter((a) => a.name === "takePlantPhotoBack").map((a) => a.data);

    // 1. HER WHOLE WALK, in each language: the name's answer (Wrong, which one, her photo shared), then the pest card's
    for (const lang of LANGS) {
      const card = read(`plant_one_farmer_named_${lang}`, { today: false, canShare: true });
      ok(card.kind === "card" && card.rating, `${lang}: a card she may rate, signed in`);
      if (card.kind !== "card" || !card.rating) continue;
      const rating = card.rating;
      assert.deepEqual(
        rating.rows.map((r) => r.head),
        ["crop_identification", "pest_check"],
        `${lang}: AIAIC lists the name's and the pest card's answers`,
      );
      const row = rating.rows.find((r) => r.head === "crop_identification");
      ok(row && row.corrections.length > 0, `${lang}: AIAIC's crop row with its corrections`);
      ok(
        rating.notice && rating.noticeVersion,
        `${lang}: AIAIC's words about sharing, and their version`,
      );
      asked.length = 0;
      answer = (fn, data) =>
        fn === "analyzePlantPhoto"
          ? card
          : fn === "ratePlantCheck"
            ? rated(data)
            : fn === "whoAmI"
              ? signedInAs("practice-farmer")
              : { kind: "withdrawn", message: null };
      await inStart(async () => {
        const page = await mount(lang, () =>
          h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
        );
        try {
          const q: Find = (sel) => page.container.querySelector(sel);
          await choosePhoto(page.container);
          await until("her rating", () => !!q('[data-testid="plant-rate"]'));
          // AFTER HER WHOLE ANSWER, BEFORE HER HELP
          const whole = q('[data-testid="plant-card"]') as HTMLElement;
          assert.deepEqual(
            testids(whole).filter((t) =>
              ["plant-next-step", "plant-rate", "plant-help"].includes(t),
            ),
            ["plant-next-step", "plant-rate", "plant-help"],
            `${lang}: her rating after her whole answer`,
          );
          const section = q('[data-testid="plant-rate"]') as HTMLElement;
          assert.equal(
            section.getAttribute("aria-label"),
            words(lang, "plant.rate.title"),
            `${lang}: her rating, named`,
          );
          const rows = () =>
            [...section.querySelectorAll("[data-row]")].map((r) => [
              r.getAttribute("data-row"),
              r.getAttribute("data-state"),
            ]);
          // ONE ANSWER AT A TIME: the first, and only the first
          assert.deepEqual(
            rows(),
            [["crop_identification", "open"]],
            `${lang}: one answer at a time, the first`,
          );
          const crop = q('[data-testid="plant-rate-crop_identification"]') as HTMLElement;
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-about"]')?.textContent,
            `${words(lang, "plant.rate.about.crop")}${nOf(lang, 1, 2)}`,
            `${lang}: which answer she rates, the first of two`,
          );
          assert.equal(
            crop
              .querySelector('[data-testid="plant-rate-step-verdict"]')
              ?.getAttribute("data-state"),
            "open",
            `${lang}: her verdict asked first`,
          );
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-step-photo"]')?.getAttribute("data-state"),
            "todo",
            `${lang}: the photo question to come`,
          );
          ok(!q('[data-testid="plant-share"]'), `${lang}: no photo box before her answer`);
          ok(!q('[data-testid="plant-rate-send"]'), `${lang}: no Send before her answer`);
          assert.deepEqual(
            [...crop.querySelectorAll("button")]
              .filter((b) =>
                /^plant-rate-(right|wrong|not_sure)$/.test(b.getAttribute("data-testid") ?? ""),
              )
              .map((b) => (b.textContent ?? "").trim()),
            [
              words(lang, "plant.rate.right"),
              words(lang, "plant.rate.wrong"),
              words(lang, "plant.rate.not_sure"),
            ],
            `${lang}: Right, Wrong, Not sure in her words`,
          );
          // WRONG: which one it is, alone
          await press(q('[data-testid="plant-rate-wrong"]'), `${lang}: Wrong`);
          await until("which one it is", () =>
            isOpen(crop.querySelector('[data-testid="plant-rate-step-what"]')),
          );
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-step-verdict-summary"]')?.textContent,
            words(lang, "plant.rate.wrong"),
            `${lang}: her verdict said back`,
          );
          const select = crop.querySelector<HTMLSelectElement>(
            '[data-testid="plant-rate-correction"]',
          );
          ok(select, `${lang}: which one it is`);
          assert.deepEqual(
            [...select.options].map((o) => [o.value, o.textContent]),
            [
              ["", words(lang, "aiaic.kit.choose")],
              ["none", words(lang, "plant.rate.dont_know")],
              ...row.corrections.map((c) => [`c:${c.key}`, c.name]),
            ],
            `${lang}: only that answer's own corrections, each named in her language, or I don't know`,
          );
          ok(!q('[data-testid="plant-share"]'), `${lang}: the photo question still to come`);
          const pick = row.corrections[0];
          ok(pick, `${lang}: a correction to choose`);
          await choose(select, `c:${pick.key}`);
          await press(q('[data-testid="plant-rate-correction-continue"]'), `${lang}: Continue`);
          // THE PHOTO QUESTION, ALONE
          await until("the photo question", () =>
            isOpen(crop.querySelector('[data-testid="plant-rate-step-photo"]')),
          );
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-step-what-summary"]')?.textContent,
            pick.name,
            `${lang}: her correction said back, by its name`,
          );
          const share = q('[data-testid="plant-share"]') as HTMLInputElement | null;
          ok(share, `${lang}: the photo box, signed in`);
          assert.equal(share.checked, false, `${lang}: never ticked for her`);
          assert.equal(
            q('[data-testid="plant-share-notice"]')?.textContent,
            rating.notice,
            `${lang}: AIAIC's own words beside it`,
          );
          assert.equal(share.getAttribute("data-notice-version"), rating.noticeVersion);
          ok(!q('[data-testid="plant-rate-send"]'), `${lang}: Send only after the photo question`);
          await press(share, `${lang}: she ticks it`);
          await press(q('[data-testid="plant-share-continue"]'), `${lang}: Continue`);
          await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-step-photo-summary"]')?.textContent,
            words(lang, "plant.rate.photo_share"),
            `${lang}: her answer to the photo question said back`,
          );
          await press(q('[data-testid="plant-rate-send"]'), `${lang}: Send`);
          await until(
            "her answer counted",
            () => !!crop.querySelector('[data-testid="plant-rate-saved"]'),
          );
          assert.deepEqual(
            ratings(),
            [
              {
                checkId: rating.checkId,
                head: "crop_identification",
                verdict: "wrong",
                correctLabel: pick.key,
                share: true,
                noticeVersion: rating.noticeVersion,
                image: PHOTO_URL,
                lang,
                state: "mh",
              },
            ],
            `${lang}: her answer, its correction, the box she ticked with its version, the same photo; no token`,
          );
          assert.equal(
            crop.querySelector('[data-testid="plant-rate-saved"] p')?.textContent,
            words(lang, "plant.rate.saved_photo"),
            `${lang}: counted, her photo kept`,
          );
          // HER PHONE KEEPS THE PHOTO'S CHECK FOR HER ACCOUNT, NEVER THE PHOTO (PLA-01)
          const kept = sharedKept();
          assert.deepEqual(
            kept.map((p) => [p["who"], p["checkId"], p["head"]]),
            [[ME, rating.checkId, "crop_identification"]],
            `${lang}: her phone keeps the check's id, for her account`,
          );
          assert.deepEqual(
            Object.keys(kept[0] ?? {}).sort(),
            ["checkId", "day", "head", "who"],
            `${lang}: and the day, nothing else`,
          );
          // THE NEXT ANSWER SLIDES IN, WITH NO PHOTO QUESTION (one photo box per check)
          await until("the next answer", () => rows().length === 2);
          assert.deepEqual(
            rows(),
            [
              ["crop_identification", "counted"],
              ["pest_check", "open"],
            ],
            `${lang}: the next answer, once the first is counted`,
          );
          const pest = q('[data-testid="plant-rate-pest_check"]') as HTMLElement;
          assert.equal(
            pest.querySelector('[data-testid="plant-rate-about"]')?.textContent,
            `${words(lang, "plant.rate.about.pest")}${nOf(lang, 2, 2)}`,
            `${lang}: the pest card's answer, the second of two`,
          );
          ok(
            !pest.querySelector('[data-testid="plant-rate-step-photo"]'),
            `${lang}: no second photo question`,
          );
          await press(
            pest.querySelector('[data-testid="plant-rate-not_sure"]'),
            `${lang}: Not sure`,
          );
          await until("Send", () => !!pest.querySelector('[data-testid="plant-rate-send"]'));
          ok(
            !pest.querySelector('[data-testid="plant-rate-correction"]'),
            `${lang}: Not sure: no list`,
          );
          await press(pest.querySelector('[data-testid="plant-rate-send"]'), `${lang}: Send`);
          await until("counted", () => !!pest.querySelector('[data-testid="plant-rate-saved"]'));
          assert.deepEqual(
            ratings()[1],
            {
              checkId: rating.checkId,
              head: "pest_check",
              verdict: "not_sure",
              share: false,
              lang,
              state: "mh",
            },
            `${lang}: the second answer, no photo with it`,
          );
          ok(
            !pest.querySelector('[data-testid="plant-withdraw"]'),
            `${lang}: nothing to take back there`,
          );
          if (lang !== "en")
            ok(
              !LATIN.test((section.textContent ?? "").replace(/AIAIC/g, "")),
              `${lang}: no Latin letter in her rating: ${section.textContent}`,
            );
          // TAKE MY PHOTO BACK, under her rating: her account's mark sent back, the record forgotten on AIAIC's word
          await press(
            crop.querySelector('[data-testid="plant-withdraw"]'),
            `${lang}: Take my photo back`,
          );
          await until(
            "taken back",
            () =>
              crop
                .querySelector('[data-testid="plant-withdraw-said"]')
                ?.getAttribute("data-code") === "withdrawn",
          );
          assert.deepEqual(
            takeBacks(),
            [{ checkId: rating.checkId, lang, state: "mh", who: ME }],
            `${lang}: her check's id, her language, her state and her account's mark`,
          );
          assert.equal(
            crop.querySelector('[data-testid="plant-withdraw-said"]')?.textContent,
            words(lang, "plant.withdrawn"),
          );
          ok(!crop.querySelector('[data-testid="plant-withdraw"]'), `${lang}: no second take-back`);
          assert.equal(
            window.localStorage.getItem(SHARED_KEY),
            null,
            `${lang}: her phone's record forgotten`,
          );
          ok(
            !asked.some((a) => a.name === "whoAmI"),
            `${lang}: nothing shared before: who is signed in never asked`,
          );
        } finally {
          await page.unmount();
        }
      });
    }

    // 2. THREE ANSWERS (the wilting card's too): one at a time, ONE photo question for the whole check, answered by not
    // sharing (nothing kept on her phone)
    const three = read("plant_one_farmer_wilting_mild_en", { today: false, canShare: true });
    ok(three.kind === "card" && three.rating, "three answers to rate");
    const order = ["crop_identification", "pest_check", "wilting_check"];
    asked.length = 0;
    answer = (fn, data) =>
      fn === "analyzePlantPhoto" ? three : fn === "ratePlantCheck" ? rated(data) : null;
    await inStart(async () => {
      const page = await mount("en", () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }));
      try {
        const q: Find = (sel) => page.container.querySelector(sel);
        await choosePhoto(page.container);
        await until("her rating", () => !!q('[data-testid="plant-rate"]'));
        const section = q('[data-testid="plant-rate"]') as HTMLElement;
        const drawnRows = () =>
          [...section.querySelectorAll("[data-row]")].map((r) => r.getAttribute("data-row"));
        let photoQuestions = 0;
        for (const [i, head] of order.entries()) {
          assert.deepEqual(drawnRows(), order.slice(0, i + 1), `up to ${head}, one open at a time`);
          const box = q(`[data-testid="plant-rate-${head}"]`) as HTMLElement;
          assert.equal(box.getAttribute("data-state"), "open", `${head}: open`);
          await press(box.querySelector('[data-testid="plant-rate-right"]'), `${head}: Right`);
          if (box.querySelector('[data-testid="plant-rate-step-photo"]')) {
            photoQuestions += 1;
            await until(
              "the photo question",
              () => !!box.querySelector('[data-testid="plant-share"]'),
            );
            await press(box.querySelector('[data-testid="plant-share-continue"]'), "not ticked");
          }
          await until("Send", () => !!box.querySelector('[data-testid="plant-rate-send"]'));
          await press(box.querySelector('[data-testid="plant-rate-send"]'), `${head}: Send`);
          await until(`${head} counted`, () => box.getAttribute("data-state") === "counted");
        }
        assert.equal(photoQuestions, 1, "one photo question for the whole check");
        assert.deepEqual(
          ratings().map((d) => [d["head"], d["share"]]),
          order.map((x) => [x, false]),
          "each answer once, in her card's order, none with her photo",
        );
        assert.equal(window.localStorage.getItem(SHARED_KEY), null, "not shared: nothing kept");
      } finally {
        await page.unmount();
      }
    });

    // her rating drawn alone, with what it tells her plant check
    const rateAlone = async (
      card: unknown,
      reply: unknown,
      run: (
        q: Find,
        heard: { crises: unknown[]; kept: unknown[]; back: string[] },
      ) => Promise<void>,
    ) => {
      asked.length = 0;
      answer =
        typeof reply === "function"
          ? (reply as (name: string, data: Record<string, unknown>) => unknown)
          : () => reply;
      const heard = { crises: [] as unknown[], kept: [] as unknown[], back: [] as string[] };
      await inStart(async () => {
        const page = await mount("en", () =>
          h(app.card.PlantRate, {
            card: card as never,
            image: PHOTO_URL,
            state: "mh",
            onCrisis: (c: unknown) => heard.crises.push(c),
            onPhotoKept: (p: unknown) => heard.kept.push(p),
            onPhotoBack: (id: string) => heard.back.push(id),
          }),
        );
        try {
          await run((sel) => page.container.querySelector(sel), heard);
        } finally {
          await page.unmount();
        }
      });
    };

    // 3. A GUEST (her token may not go): no photo question; Right sends no correction, no photo, no version
    const guest = read("plant_one_farmer_named_en", { today: false, canShare: false });
    ok(guest.kind === "card" && guest.rating, "a guest's card");
    await rateAlone(
      guest,
      { kind: "saved", message: "Thank you.", photoKept: false },
      async (q, heard) => {
        await press(q('[data-testid="plant-rate-right"]'), "Right");
        await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
        ok(!q('[data-testid="plant-rate-step-photo"]'), "a guest: no photo question");
        ok(!q('[data-testid="plant-rate-correction"]'), "Right: no list");
        await press(q('[data-testid="plant-rate-send"]'), "Send");
        await until("counted", () => !!q('[data-testid="plant-rate-saved"]'));
        assert.deepEqual(asked[0]?.data, {
          checkId: guest.kind === "card" ? guest.rating?.checkId : "",
          head: "crop_identification",
          verdict: "right",
          share: false,
          lang: "en",
          state: "mh",
        });
        assert.equal(
          q('[data-testid="plant-rate-saved"] p')?.textContent,
          "Thank you.",
          "AIAIC's sentence",
        );
        ok(!q('[data-testid="plant-withdraw"]'), "no photo kept: nothing to take back");
        assert.deepEqual(heard.kept, [], "nothing kept on her phone");
      },
    );

    // 4. EVERY REFUSAL IN HER WORDS: expired and another account end the check's rating; after any other her answer can
    // be sent again; the next answer only after this one is counted
    for (const code of reader.RATE_REFUSALS)
      await rateAlone(guest, { kind: "refused", code, message: null, notice: null }, async (q) => {
        await press(q('[data-testid="plant-rate-not_sure"]'), "Not sure");
        await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
        await press(q('[data-testid="plant-rate-send"]'), "Send");
        await until(code, () => !!q('[data-testid="plant-rate-refused"]'));
        const said = q('[data-testid="plant-rate-refused"]');
        assert.equal(said?.getAttribute("data-code"), code);
        assert.equal(
          said?.textContent,
          words("en", `plant.rate.refused.${code}`),
          `${code} in her words`,
        );
        const ends = code === "expired" || code === "another_account";
        assert.equal(
          q('[data-testid="plant-rate-crop_identification"]')?.getAttribute("data-state"),
          ends ? "ended" : "open",
          `${code}: ${ends ? "the check's rating ends" : "her answer stays, to send again"}`,
        );
        ok(
          ends ? !q('[data-testid="plant-rate-flow"]') : !!q('[data-testid="plant-rate-send"]'),
          `${code}: ${ends ? "nothing more to press" : "Send again"}`,
        );
        ok(!q('[data-testid="plant-rate-pest_check"]'), `${code}: no next answer`);
      });

    // 5. THE WORDS ABOUT SHARING CHANGED: the photo question asked again, with the new words, unticked; the new version
    // goes with her next Send
    const signedIn = read("plant_one_farmer_named_en", { today: false, canShare: true });
    ok(signedIn.kind === "card" && signedIn.rating, "a signed-in card");
    let round = 0;
    await rateAlone(
      signedIn,
      (fn: string, data: Record<string, unknown>) => {
        if (fn !== "ratePlantCheck") return null;
        round += 1;
        return round === 1
          ? {
              kind: "refused",
              code: "notice_changed",
              message: null,
              notice: { text: "New words about sharing.", version: "n-2" },
            }
          : rated(data);
      },
      async (q, heard) => {
        await press(q('[data-testid="plant-rate-right"]'), "Right");
        await until("the photo question", () => !!q('[data-testid="plant-share"]'));
        await press(q('[data-testid="plant-share"]'), "she ticks it");
        await press(q('[data-testid="plant-share-continue"]'), "Continue");
        await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
        await press(q('[data-testid="plant-rate-send"]'), "Send");
        await until(
          "the new words",
          () => q('[data-testid="plant-share-notice"]')?.textContent === "New words about sharing.",
        );
        assert.equal(
          q('[data-testid="plant-rate-step-photo"]')?.getAttribute("data-state"),
          "open",
          "the photo question asked again",
        );
        ok(q('[data-testid="plant-rate-step-photo-again"]'), "said as one to check again");
        const share = q('[data-testid="plant-share"]') as HTMLInputElement;
        assert.equal(share.getAttribute("data-notice-version"), "n-2", "their version");
        assert.equal(share.checked, false, "unticked again");
        ok(!q('[data-testid="plant-rate-send"]'), "Send only once she answers it again");
        await press(share, "she ticks it again");
        await press(q('[data-testid="plant-share-continue"]'), "Continue");
        await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
        await press(q('[data-testid="plant-rate-send"]'), "Send");
        await until("counted", () => !!q('[data-testid="plant-rate-saved"]'));
        assert.deepEqual(
          ratings().map((d) => d["noticeVersion"]),
          [signedIn.kind === "card" ? signedIn.rating?.noticeVersion : "", "n-2"],
          "the new words' version with her second Send",
        );
        assert.deepEqual(
          heard.kept,
          [
            {
              who: ME,
              checkId: signedIn.kind === "card" ? signedIn.rating?.checkId : "",
              head: "crop_identification",
            },
          ],
          "her plant check told to keep it, for her account",
        );
      },
    );

    // 6. A CRISIS ANSWER TO HER RATING, OR TO "TAKE MY PHOTO BACK" (PLA-04): her whole plant check is the crisis card,
    // alone, and her phone forgets nothing
    const crisis = read("plant_one_farmer_crisis_en");
    ok(crisis.kind === "crisis", "AIAIC's crisis answer");
    const crisisReply = crisis.kind === "crisis" ? { kind: "crisis", crisis: crisis.crisis } : null;
    const aloneInCheck = (root: HTMLElement, what: string) => {
      const section = root.querySelector('[data-testid="plant-check"]');
      ok(section, `${what}: her plant check`);
      assert.deepEqual(
        testids(section).filter((t) => t !== "plant-check"),
        ["plant-crisis"],
        `${what}: the crisis card alone`,
      );
      ok(!section.querySelector("img"), `${what}: no photo beside it`);
    };
    for (const via of ["rating", "take-back"] as const) {
      asked.length = 0;
      answer = (fn, data) =>
        fn === "analyzePlantPhoto"
          ? signedIn
          : fn === "ratePlantCheck"
            ? via === "rating"
              ? crisisReply
              : rated(data)
            : crisisReply;
      await inStart(async () => {
        const page = await mount("en", () =>
          h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
        );
        try {
          const q: Find = (sel) => page.container.querySelector(sel);
          await choosePhoto(page.container);
          await until("her rating", () => !!q('[data-testid="plant-rate-right"]'));
          await press(q('[data-testid="plant-rate-right"]'), "Right");
          await until("the photo question", () => !!q('[data-testid="plant-share"]'));
          if (via === "take-back") await press(q('[data-testid="plant-share"]'), "she ticks it");
          await press(q('[data-testid="plant-share-continue"]'), "Continue");
          await until("Send", () => !!q('[data-testid="plant-rate-send"]'));
          await press(q('[data-testid="plant-rate-send"]'), "Send");
          if (via === "take-back") {
            await until("Take my photo back", () => !!q('[data-testid="plant-withdraw"]'));
            await press(q('[data-testid="plant-withdraw"]'), "Take my photo back");
          }
          await until("the crisis card", () => !!q('[data-testid="plant-crisis"]'));
          aloneInCheck(page.container, `a crisis answer to her ${via}`);
          assert.equal(
            sharedKept().length,
            via === "take-back" ? 1 : 0,
            `${via}: a crisis forgets nothing her phone keeps`,
          );
        } finally {
          await page.unmount();
        }
      });
    }

    // 7. "PHOTOS YOU SHARED" AT HER PLANT CHECK'S FIRST STEP (PLA-01): the account signed in sees its own records only;
    // taken back, or AIAIC holding none, forgets one; not saved keeps it to ask again
    const THEIRS = markOf("another-farmer");
    const [idA, idB, idC] = ["a", "b", "c"].map((x) => `00000000-0000-4000-8000-00000000000${x}`);
    const records = [
      { who: ME, checkId: idA, head: "crop_identification", day: "2026-12-08" },
      { who: THEIRS, checkId: idC, head: "crop_identification", day: "2026-12-07" },
      { who: ME, checkId: idB, head: "pest_check", day: "2026-12-06" },
    ];
    let me: unknown = signedInAs("practice-farmer");
    let backs: unknown[] = [];
    const firstStepAnswer = (fn: string) => {
      if (fn === "whoAmI") return me;
      if (fn === "takePlantPhotoBack") return backs.shift() ?? null;
      throw new Error(`no answer set for ${fn}`);
    };
    for (const lang of LANGS) {
      asked.length = 0;
      answer = firstStepAnswer;
      backs = [
        { kind: "withdrawn", message: null },
        { kind: "refused", code: "not_saved", message: null, notice: null },
        { kind: "refused", code: "no_photo_kept", message: null, notice: null },
      ];
      await inStart(async () => {
        const page = await mount(
          lang,
          () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
          records,
        );
        try {
          const q: Find = (sel) => page.container.querySelector(sel);
          await until("her photos' list", () => !!q('[data-testid="plant-shared-open"]'));
          ok(
            q('[data-testid="plant-photo-step"] [data-testid="plant-shared-photos"]'),
            `${lang}: at her plant check's first step`,
          );
          const open = q('[data-testid="plant-shared-open"]') as HTMLElement;
          assert.equal(
            open.textContent,
            words(lang, "plant.shared.open").replace("{count}", "2"),
            `${lang}: her two, never another account's`,
          );
          assert.equal(
            open.getAttribute("aria-expanded"),
            "false",
            `${lang}: closed until she opens it`,
          );
          ok(!q('[data-testid="plant-shared"]'), `${lang}: nothing listed before`);
          await press(open, `${lang}: she opens it`);
          assert.equal(
            q('[data-testid="plant-shared-lead"]')?.textContent,
            words(lang, "plant.shared.lead"),
          );
          const items = () => [
            ...page.container.querySelectorAll('[data-testid="plant-shared-item"]'),
          ];
          const listed = () => items().map((i) => i.getAttribute("data-check"));
          assert.deepEqual(
            items().map((i) => [i.getAttribute("data-check"), i.querySelector("p")?.textContent]),
            [
              [idA, words(lang, "plant.shared.item.crop").replace("{day}", "2026-12-08")],
              [idB, words(lang, "plant.shared.item.pest").replace("{day}", "2026-12-06")],
            ],
            `${lang}: each by its day and the answer she rated with it, newest first`,
          );
          if (lang !== "en")
            ok(
              !LATIN.test(
                (q('[data-testid="plant-shared-photos"]')?.textContent ?? "").replace(/AIAIC/g, ""),
              ),
              `${lang}: no Latin letter in her list`,
            );
          const said = () => q('[data-testid="plant-shared-said"]');
          const takeBack = async (what: string, code: string) => {
            await press(
              items()[0]?.querySelector('[data-testid="plant-shared-withdraw"]') ?? null,
              what,
            );
            await until(code, () => said()?.getAttribute("data-code") === code);
          };
          await takeBack(`${lang}: Take my photo back`, "withdrawn");
          assert.equal(said()?.textContent, words(lang, "plant.withdrawn"));
          assert.deepEqual(listed(), [idB], `${lang}: it goes from her list`);
          assert.deepEqual(
            sharedKept().map((p) => p["checkId"]),
            [idC, idB],
            `${lang}: and from her phone; another account's stays`,
          );
          await takeBack(`${lang}: again`, "not_saved");
          assert.equal(said()?.textContent, words(lang, "plant.rate.refused.not_saved"));
          assert.deepEqual(listed(), [idB], `${lang}: not saved: kept, to ask again`);
          await takeBack(`${lang}: once more`, "no_photo_kept");
          assert.equal(said()?.textContent, words(lang, "plant.rate.refused.no_photo_kept"));
          ok(!q('[data-testid="plant-shared-open"]'), `${lang}: none kept: nothing left to list`);
          assert.deepEqual(
            sharedKept().map((p) => p["checkId"]),
            [idC],
            `${lang}: another account's record stays`,
          );
          assert.deepEqual(
            takeBacks(),
            [
              { checkId: idA, lang, state: "mh", who: ME },
              { checkId: idB, lang, state: "mh", who: ME },
              { checkId: idB, lang, state: "mh", who: ME },
            ],
            `${lang}: each asked with her account's mark`,
          );
        } finally {
          await page.unmount();
        }
      });
    }
    // a guest, or another account signed in now: no list, and her phone's records stay
    for (const [who, what] of [
      [null, "a guest"],
      ["third-farmer", "another account"],
    ] as const) {
      me = signedInAs(who);
      asked.length = 0;
      answer = firstStepAnswer;
      await inStart(async () => {
        const page = await mount(
          "en",
          () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
          records,
        );
        try {
          await until("who is signed in, asked", () => asked.some((a) => a.name === "whoAmI"));
          await settle(60);
          ok(
            !page.container.querySelector('[data-testid="plant-shared-photos"]'),
            `${what}: no list`,
          );
          assert.equal(sharedKept().length, 3, `${what}: her phone's records stay`);
        } finally {
          await page.unmount();
        }
      });
    }
    // nothing shared on this phone: who is signed in is never asked
    me = signedInAs("practice-farmer");
    asked.length = 0;
    answer = firstStepAnswer;
    await inStart(async () => {
      const page = await mount("en", () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }));
      try {
        await settle(60);
        ok(
          !asked.some((a) => a.name === "whoAmI"),
          "nothing shared here: who is signed in never asked",
        );
        ok(!page.container.querySelector('[data-testid="plant-shared-photos"]'), "and no list");
      } finally {
        await page.unmount();
      }
    });
    // a crisis answer to Take my photo back from her list: the crisis card alone
    backs = [crisisReply];
    asked.length = 0;
    await inStart(async () => {
      const page = await mount(
        "en",
        () => h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
        records,
      );
      try {
        const q: Find = (sel) => page.container.querySelector(sel);
        await until("her photos' list", () => !!q('[data-testid="plant-shared-open"]'));
        await press(q('[data-testid="plant-shared-open"]'), "she opens it");
        await press(q('[data-testid="plant-shared-withdraw"]'), "Take my photo back");
        await until("the crisis card", () => !!q('[data-testid="plant-crisis"]'));
        aloneInCheck(page.container, "a crisis answer to Take my photo back, from her list");
        assert.equal(sharedKept().length, 3, "a crisis forgets nothing her phone keeps");
      } finally {
        await page.unmount();
      }
    });

    // 8. nothing to rate where AIAIC lists nothing (its service down: no row)
    const down = read("plant_one_farmer_service_down_en");
    ok(down.kind === "card" && !down.rating, "AIAIC lists nothing to rate");
    await rateAlone(down, null, async (q) => {
      ok(!q('[data-testid^="plant-rate"]'), "no rating");
    });
    answer = null;
    window.localStorage.clear();
  });

  // ============================================================================ P18: photo-first (E3)

  /** Her list's own name for a label in English (her ask form's `cropNameIn`), told apart from the label itself. */
  const herName = (label: string) => `(${label})`;
  /** Her list's own name for a label in Marathi or Hindi (made up here, in Devanagari letters only), told apart from the
   *  label itself. */
  const devName = (label: string) =>
    `पीक ${[...label].map((c) => String.fromCharCode(0x0915 + (c.charCodeAt(0) % 26))).join("")}`;
  const nameIn = (lang: Lang) => (lang === "en" ? herName : devName);
  /** Every part of photo-first's answer, by its test id. */
  const PF_PARTS = [
    "pf-headline",
    "pf-answered-by",
    "pf-lines",
    "pf-correct",
    "pf-which",
    "pf-nothing",
    "pf-next",
    "pf-uncalibrated",
    "pf-what-it-checks",
    "pf-next-step",
    "pf-next-step-text",
    "pf-call",
  ];
  /** Her ask form's crop list with photo-first just above it, wired as `routes/ask.tsx` wires them: her list's labels,
   *  its names for them in her language (`nameOf`, none for a label it cannot name so), and its own setter;
   *  `crop-value` is what her form would send. */
  function AskCrop({
    listed,
    start,
    open,
    nameOf,
  }: {
    listed: string[];
    start: string;
    open: boolean;
    nameOf: (label: string) => string | null;
  }) {
    const [crop, setCrop] = React.useState(start);
    return h(
      "div",
      null,
      h(app.photoFirst.PhotoFirst, {
        state: "mh",
        listed,
        nameOf,
        onFill: setCrop,
        startOpen: open,
      }),
      h(app.bigSelect.BigSelect, {
        label: "crop",
        anyLabel: "any crop",
        options: listed,
        display: herName,
        value: crop,
        onChange: setCrop,
      }),
      h("output", { "data-testid": "crop-value" }, crop),
    );
  }
  type Q = (sel: string) => Element | null;
  /** Photo-first opened by her press and her photo chosen from her gallery (a made-up one), until AIAIC's answer, its
   *  failure or its crisis card is drawn. */
  const photoFirstAsk = async (q: Q) => {
    await until("photo-first's button", () => !!q('[data-testid="pf-open"]'));
    await press(q('[data-testid="pf-open"]'), "photo-first's button");
    ok(
      q('[data-testid="pf-camera"]') &&
        q('[data-testid="pf-gallery"]') &&
        q('[data-testid="pf-limits"]'),
      "her two photo buttons and the photo's limits",
    );
    const input = q('[data-testid="pf-gallery-file"]') as HTMLInputElement | null;
    ok(input, "photo-first's gallery box");
    const file = new window.File([PHOTO_BYTES], "my-field-photo.jpg", { type: "image/jpeg" });
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    await act(async () => {
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
    await until("AIAIC's answer", () =>
      ["card", "failed", "crisis"].includes(
        q('[data-testid="photo-first"]')?.getAttribute("data-step") ?? "",
      ),
    );
  };

  test("P18 photo-first (E3) on her ask form's crop list: nothing drawn unless AIAIC's switch says enabled: true (off, a word, a number, not said, AIAIC not reached); on, one button that opens her two photo buttons; her photo asked with her state, her language and her list's labels, no crop told; AIAIC's whole farmer_view in her card's order (the one check's PLA-02: the check that named it, its lines, the uncalibrated sentence, what the check does not do, the next step and its call), and only what its photo_first allows: fill fills only on Correct, by her list's own setter, named only in her language (PLA-08: AIAIC's name, else her list's, else 'the crop named above', never the key or an English name on Marathi or Hindi); ask offers only AIAIC's choices her list holds and can name in her language; suggest, leave and no block fill nothing and say so; a label her list does not hold is never filled; Choose myself closes with her list as it was; a check that failed says so in her words and changes nothing; AIAIC's crisis answer is its card alone", async () => {
    await learn();
    let enabled: unknown = false;
    let checked: unknown = null;
    answer = (fn) => {
      if (fn === "getPhotoFirst") {
        if (enabled === "throw") throw new Error("AIAIC not reached (this suite)");
        return { enabled };
      }
      if (fn === "checkPhotoFirst") {
        if (checked === "throw") throw new Error("AIAIC not reached (this suite)");
        return checked;
      }
      throw new Error(`no answer planned for ${fn}`);
    };
    const LISTED = ["grape", "onion", "tomato"];
    /** Her crop list (onion chosen) with photo-first above it, in her language. */
    const at = async (
      lang: Lang,
      listed: string[],
      run: (q: Q, crop: () => string) => Promise<void>,
      open = false,
      nameOf: (label: string) => string | null = nameIn(lang),
    ) => {
      await inStart(async () => {
        const page = await mount(lang, () => h(AskCrop, { listed, start: "onion", open, nameOf }));
        try {
          const q: Q = (sel) => page.container.querySelector(sel);
          await run(q, () => q('[data-testid="crop-value"]')?.textContent ?? "");
        } finally {
          await page.unmount();
        }
      });
    };
    const step = (q: Q) => q('[data-testid="photo-first"]')?.getAttribute("data-step");

    // 1. the switch: nothing drawn unless AIAIC says enabled: true
    const switches: [unknown, string][] = [
      [false, "off"],
      ["true", "true as a word"],
      [1, "1"],
      [undefined, "not said"],
      ["throw", "AIAIC not reached"],
    ];
    for (const [value, what] of switches) {
      enabled = value;
      asked.length = 0;
      await at(
        "en",
        LISTED,
        async (q, crop) => {
          await settle(60);
          ok(
            asked.some((a) => a.name === "getPhotoFirst"),
            `${what}: the switch asked on her visit`,
          );
          ok(!q('[data-testid="photo-first"]'), `${what}: nothing of photo-first drawn`);
          assert.equal(crop(), "onion", `${what}: her list as it was`);
        },
        true,
      );
      ok(!asked.some((a) => a.name === "checkPhotoFirst"), `${what}: no photo asked`);
    }
    enabled = true;

    // 2. on: one button; opened, her two photo buttons; Choose myself closes it, her list as it was
    asked.length = 0;
    await at("en", LISTED, async (q, crop) => {
      await until("photo-first's button", () => !!q('[data-testid="pf-open"]'));
      assert.equal(step(q), "closed", "closed until she opens it");
      ok(!q('[data-testid="pf-camera"]'), "no photo button before she opens it");
      await press(q('[data-testid="pf-open"]'), "photo-first's button");
      assert.equal(step(q), "photo", "open");
      ok(
        q('[data-testid="pf-camera"]') && q('[data-testid="pf-gallery"]'),
        "her two photo buttons",
      );
      await press(q('[data-testid="pf-myself"]'), "Choose myself");
      assert.equal(step(q), "closed", "closed again");
      assert.equal(crop(), "onion", "her list as it was");
    });
    ok(!asked.some((a) => a.name === "checkPhotoFirst"), "no photo asked");

    // 3. AIAIC's answers in her language (its samples), each doing only what its photo_first allows
    for (const lang of LANGS) {
      for (const c of ["fill", "ask", "suggest", "leave", "off"] as const) {
        const name = `plant_one_farmer_photo_first_${c}_${lang}`;
        const card = asCard(name);
        const pf = card.photoFirst;
        // the labels AIAIC was sent, in the reverse order, so that no label is ever filled by its place on her list
        const listed = String(formOf(name)["crops_listed"] ?? "")
          .split(",")
          .reverse();
        ok(listed.includes("onion"), `${name}: her list holds onion`);
        checked = card;
        asked.length = 0;
        await at(lang, listed, async (q, crop) => {
          await photoFirstAsk(q);
          const sent = asked.filter((a) => a.name === "checkPhotoFirst");
          assert.equal(sent.length, 1, `${name}: her photo asked once`);
          assert.deepEqual(
            sent[0]?.data,
            { image: PHOTO_URL, state: "mh", lang, listed },
            `${name}: her photo, her state, her language and her list's labels, no crop told`,
          );
          assert.equal(
            q('[data-testid="pf-headline"]')?.textContent,
            card.view.headline,
            `${name}: AIAIC's own sentence`,
          );
          assert.equal(
            q('[data-testid="pf-card"]')?.getAttribute("data-correct"),
            pf?.correct ?? "none",
            `${name}: what AIAIC allows`,
          );
          assert.equal(crop(), "onion", `${name}: nothing filled before her press`);
          // AIAIC'S WHOLE farmer_view, IN HER CARD'S ORDER (the one check's PLA-02)
          const v = card.view;
          ok(v.what_it_checks && v.next_step, `${name}: AIAIC's what_it_checks and next_step`);
          const pfCard = q('[data-testid="pf-card"]') as HTMLElement;
          const action =
            pf?.correct === "fill"
              ? "pf-correct"
              : pf?.correct === "ask"
                ? "pf-which"
                : "pf-nothing";
          assert.deepEqual(
            testids(pfCard).filter((t) => PF_PARTS.includes(t)),
            [
              "pf-headline",
              ...(v.answered_by_text ? ["pf-answered-by"] : []),
              ...(v.lines.length ? ["pf-lines"] : []),
              action,
              ...(v.not_recognised && v.not_recognised_next ? ["pf-next"] : []),
              ...(v.uncalibrated ? ["pf-uncalibrated"] : []),
              "pf-what-it-checks",
              "pf-next-step",
              "pf-next-step-text",
              ...(v.next_step.phone ? ["pf-call"] : []),
            ],
            `${name}: every part of AIAIC's answer, in her card's order`,
          );
          assert.equal(
            q('[data-testid="pf-answered-by"]')?.textContent ?? null,
            v.answered_by_text,
            `${name}: the check that named it, AIAIC's words`,
          );
          assert.deepEqual(
            [...pfCard.querySelectorAll('[data-testid="pf-lines"] li')].map((li) => li.textContent),
            v.lines,
            `${name}: its lines`,
          );
          assert.equal(
            q('[data-testid="pf-uncalibrated"]')?.textContent ?? null,
            v.uncalibrated,
            `${name}: the uncalibrated sentence`,
          );
          assert.equal(
            q('[data-testid="pf-what-it-checks"]')?.textContent,
            v.what_it_checks,
            `${name}: what the check does not do`,
          );
          assert.equal(
            q('[data-testid="pf-next-step-text"]')?.textContent,
            v.next_step.text,
            `${name}: what to do next`,
          );
          if (v.next_step.phone) {
            const call = q('[data-testid="pf-call"]');
            assert.equal(
              call?.getAttribute("href"),
              `tel:${v.next_step.phone.replace(/[^0-9+]/g, "")}`,
              `${name}: the call, tap to call`,
            );
            assert.equal(
              (call?.textContent ?? "").trim(),
              `${words(lang, "plant.call")} ${v.next_step.phone}`,
              `${name}: the call, in her words`,
            );
          }
          if (lang !== "en")
            ok(
              !LATIN.test((pfCard.textContent ?? "").replace(/AIAIC/g, "")),
              `${name}: no Latin letter but AIAIC's name: ${pfCard.textContent}`,
            );
          if (pf?.correct === "fill") {
            const correct = q('[data-testid="pf-correct"]');
            ok(correct && pf.fill, `${name}: Correct`);
            assert.equal(correct.getAttribute("data-label"), pf.fill, `${name}: AIAIC's label`);
            assert.equal(
              correct.textContent,
              words(lang, "plant.pf.correct").replace("{name}", nameIn(lang)(pf.fill)),
              `${name}: Correct, naming it in her language (her list's name)`,
            );
            ok(!q('[data-testid="pf-choice"]'), `${name}: nothing else to choose`);
            await press(correct, `${name}: Correct`);
            assert.equal(crop(), pf.fill, `${name}: filled by her list's own setter`);
            assert.equal(step(q), "closed", `${name}: photo-first closed`);
          } else if (pf?.correct === "ask") {
            const offered = [...document.querySelectorAll('[data-testid="pf-choice"]')];
            assert.deepEqual(
              offered.map((b) => b.getAttribute("data-label")),
              pf.choices,
              `${name}: only AIAIC's choices`,
            );
            assert.deepEqual(
              offered.map((b) => b.textContent),
              pf.choices.map(
                (label) =>
                  card.view.ask_which?.members.find((m) => m.key === label)?.name ??
                  nameIn(lang)(label),
              ),
              `${name}: each by AIAIC's own name for it in her language`,
            );
            ok(!q('[data-testid="pf-correct"]'), `${name}: never a guessed one filled`);
            assert.equal(
              q('[data-testid="pf-which"] p')?.textContent,
              card.view.ask_which?.text ?? words(lang, "plant.pf.which"),
              `${name}: which, asked`,
            );
            await press(offered[offered.length - 1] ?? null, `${name}: her choice`);
            assert.equal(crop(), pf.choices[pf.choices.length - 1], `${name}: her choice filled`);
            assert.equal(step(q), "closed", `${name}: photo-first closed`);
          } else {
            ok(
              !q('[data-testid="pf-correct"]') && !q('[data-testid="pf-choice"]'),
              `${name}: nothing to press`,
            );
            const key = c === "suggest" ? "plant.pf.suggest" : "plant.pf.leave";
            const nothing = q('[data-testid="pf-nothing"]');
            assert.equal(nothing?.getAttribute("data-said"), key, `${name}: ${key}`);
            assert.equal(nothing?.textContent, words(lang, key), `${name}: in her words`);
            if (card.view.not_recognised && card.view.not_recognised_next)
              assert.equal(
                q('[data-testid="pf-next"]')?.textContent,
                card.view.not_recognised_next,
                `${name}: AIAIC's sentence of what to do next`,
              );
            await press(q('[data-testid="pf-myself"]'), `${name}: Choose myself`);
            assert.equal(step(q), "closed", `${name}: closed`);
          }
          if (pf?.correct !== "fill" && pf?.correct !== "ask")
            assert.equal(crop(), "onion", `${name}: her list as it was`);
        });
      }
    }

    // 3b. A CROP NAMED ONLY IN HER LANGUAGE (the one check's PLA-08): on a Marathi or Hindi screen, her list with no name
    // in her language, or with an English one: Correct says "the crop named above" (AIAIC's headline names it), never the
    // key; her choices are named by AIAIC's own names, and a choice AIAIC names nowhere in her language is not offered
    for (const lang of ["mr", "hi"] as const)
      for (const [nameOf, what] of [
        [() => null, "no name in her language"],
        [herName, "an English name"],
      ] as const) {
        checked = asCard(`plant_one_farmer_photo_first_fill_${lang}`);
        await at(
          lang,
          ["grape", "onion", "tomato"],
          async (q, crop) => {
            await photoFirstAsk(q);
            const correct = q('[data-testid="pf-correct"]');
            assert.equal(
              correct?.textContent,
              words(lang, "plant.pf.correct_unnamed"),
              `${lang}, ${what}: Correct names the crop above, never its key`,
            );
            ok(
              !LATIN.test((q('[data-testid="pf-card"]')?.textContent ?? "").replace(/AIAIC/g, "")),
              `${lang}, ${what}: no Latin letter on her card`,
            );
            await press(correct, `${lang}, ${what}: Correct`);
            assert.equal(crop(), "grape", `${lang}, ${what}: filled by her list's own setter`);
          },
          false,
          nameOf,
        );
        // AIAIC names one of its two choices (DERIVED in memory: its ask_which without its second member)
        const a = answerOf(`plant_one_farmer_photo_first_ask_${lang}`);
        const aw = rec(rec(a["farmer_view"])["ask_which"]);
        const members = aw["members"] as { key: string; name: string }[];
        aw["members"] = members.slice(0, 1);
        const one = reader.readPlantAnswer(
          { status: 200, body: a },
          lang,
          "2026-12-09T00:00:00.000Z",
          { today: false, canShare: false },
        );
        ok(one.kind === "card", `${lang}: AIAIC's answer naming one choice is her card`);
        checked = one;
        await at(
          lang,
          ["cabbage", "cauliflower", "onion"],
          async (q) => {
            await photoFirstAsk(q);
            assert.deepEqual(
              [...document.querySelectorAll('[data-testid="pf-choice"]')].map((b) => [
                b.getAttribute("data-label"),
                b.textContent,
              ]),
              [[members[0]?.key, members[0]?.name]],
              `${lang}, ${what}: only the choice named in her language, by AIAIC's name`,
            );
          },
          false,
          nameOf,
        );
      }

    // 4. a label her list does not hold is never filled (AIAIC's samples, DERIVED in memory as each line says)
    const derived = (name: string, change: (pf: Record<string, unknown>) => void) => {
      const a = answerOf(name);
      change(rec(a["photo_first"]));
      return reader.readPlantAnswer({ status: 200, body: a }, "en", "2026-12-09T00:00:00.000Z", {
        today: false,
        canShare: false,
      });
    };
    // her list changed after her photo went: AIAIC's fill is not on it
    checked = asCard("plant_one_farmer_photo_first_fill_en");
    await at("en", ["onion", "tomato"], async (q, crop) => {
      await photoFirstAsk(q);
      ok(!q('[data-testid="pf-correct"]'), "a fill her list does not hold: no Correct");
      assert.equal(q('[data-testid="pf-nothing"]')?.getAttribute("data-said"), "plant.pf.suggest");
      assert.equal(crop(), "onion", "nothing filled");
    });
    // a choice her list does not hold ("kale", DERIVED) is not offered
    checked = derived("plant_one_farmer_photo_first_ask_en", (pf) => {
      pf["choices"] = ["cabbage", "kale"];
    });
    await at("en", ["cabbage", "cauliflower", "onion"], async (q) => {
      await photoFirstAsk(q);
      assert.deepEqual(
        [...document.querySelectorAll('[data-testid="pf-choice"]')].map((b) =>
          b.getAttribute("data-label"),
        ),
        ["cabbage"],
        "only a choice her list holds",
      );
    });
    // no list read (list_sent false, DERIVED): never "not on your list"
    checked = derived("plant_one_farmer_photo_first_suggest_en", (pf) => {
      pf["list_sent"] = false;
    });
    await at("en", ["onion", "tomato"], async (q, crop) => {
      await photoFirstAsk(q);
      assert.equal(
        q('[data-testid="pf-nothing"]')?.getAttribute("data-said"),
        "plant.pf.leave",
        "no list read: nothing chosen, never that the crop is not on her list",
      );
      assert.equal(crop(), "onion");
    });

    // 5. a check that failed: said in her words, her list as it was
    const failures: [unknown, string][] = [
      ["throw", "unreachable"],
      [reader.failedResult("too_large", "2026-12-09T00:00:00.000Z"), "too_large"],
    ];
    for (const [plan, fail] of failures) {
      checked = plan;
      await at("en", LISTED, async (q, crop) => {
        await photoFirstAsk(q);
        assert.equal(
          q('[data-testid="plant-fail"]')?.getAttribute("data-fail"),
          fail,
          `${fail}: said`,
        );
        ok(!q('[data-testid="pf-card"]'), `${fail}: no card`);
        assert.equal(crop(), "onion", `${fail}: her list as it was`);
        await press(q('[data-testid="pf-myself"]'), `${fail}: Choose myself`);
        assert.equal(step(q), "closed", `${fail}: closed`);
        assert.equal(crop(), "onion", `${fail}: still as it was`);
      });
    }

    // 6. AIAIC's crisis answer: its card alone
    checked = read("plant_one_farmer_crisis_en");
    await at("en", LISTED, async (q, crop) => {
      await photoFirstAsk(q);
      assert.equal(step(q), "crisis", "the crisis card");
      ok(q('[data-testid="photo-first"] [data-testid="plant-crisis"]'), "AIAIC's crisis card");
      ok(
        !q('[data-testid="pf-myself"]') &&
          !q('[data-testid="pf-card"]') &&
          !q('[data-testid="pf-camera"]'),
        "nothing else of photo-first",
      );
      assert.equal(crop(), "onion", "her list as it was");
    });
    answer = null;
  });

  // ============================================================================ P19-P20: her words and her bound (C1d)

  test("P19 her plant words (the one check's PLA-05, PLA-07 and PLA-09): no plant.* line in English, Marathi or Hindi holds one of D-296's words without its reason (D-323: only 'try again' after a while where AIAIC's photo service did not answer, as at her main), or a promise of a fix, or speaks of a server; no Marathi or Hindi plant.* line holds a Latin word (AIAIC's name and a slot's name aside); every plant.* line is in all three; and an answer her card cannot show tells her what she can do now (ask on her Help tab)", () => {
    // D-296'S WORDS, built from parts so that this test never says them itself (as her trade suite's A66 does): the
    // patterns of the main session's d296_check.py, line for line
    const w = (...parts: string[]) => parts.join("");
    const DEV = "[\\u0900-\\u097F]";
    const D296: [string, RegExp][] = [
      ["p-u-s-h 2", new RegExp(w("\\bpu", "sh[\\s_-]*(?:2|two)[a-z]?(?:-\\d)?\\b"), "i")],
      ["the word for after", new RegExp(w("\\bla", "ter\\b"), "i")],
      [
        "not y-e-t",
        new RegExp(w("\\bnot[\\s_-]+y", "et\\b|\\bnot_y", "et\\b|\\bnotY", "et\\b"), "i"),
      ],
      [
        "not b-u-i-l-t",
        new RegExp(w("\\bnot[\\s_-]*(?:y", "et[\\s_-]*)?bu", "ilt\\b|\\bnotBu", "ilt\\b"), "i"),
      ],
      ["p-e-n-d-i-n-g", new RegExp(w("\\bpen", "ding\\b"), "i")],
      ["p-l-a-n-n-e-d", new RegExp(w("\\bplan", "ned\\b"), "i")],
      ["c-o-m-i-n-g", new RegExp(w("\\b(?:up)?com", "ing\\b"), "i")],
      ["p-u-s-h 2 (mr, hi)", new RegExp(w("पु", "श\\s*(?:2|२)"))],
      [
        "after (mr)",
        new RegExp(w(`(?<!${DEV})नं`, `तर(?!${DEV})|(?:नं`, "तरच्या|पुढील|पुढच्या) ", "टप्प्यात")),
      ],
      ["not y-e-t (mr)", new RegExp(w("(?:अद्याप|अ", `जून)\\s+(?:नाही|नाहीत)(?!${DEV})`))],
      [
        "not b-u-i-l-t (mr)",
        new RegExp(w("(?:तयार केलेले|बनवलेले|बांधलेले|बनवलेली|तयार केलेली) ना", "ही")),
      ],
      ["p-e-n-d-i-n-g (mr)", new RegExp(w("प्रलं", "बित"))],
      ["p-l-a-n-n-e-d (mr, hi)", new RegExp(w("नियो", "जित"))],
      ["c-o-m-i-n-g (mr)", new RegExp(w("लवक", "रच|येणार आ", "हे"))],
      ["after (hi)", new RegExp(w("बाद ", "में|अगले चरण ", "में"))],
      ["not y-e-t (hi)", new RegExp(w("अभी\\s+(?:तक\\s+)?न", "हीं"))],
      ["not b-u-i-l-t (hi)", new RegExp(w("नहीं ब", `ना(?:या|ई|ए)?(?!${DEV})`))],
      ["p-e-n-d-i-n-g (hi)", new RegExp(w(`(?<!${DEV})लं`, "बित"))],
      ["c-o-m-i-n-g (hi)", new RegExp(w("जल्द ", "ही|आने वा", "ल[ाीे]"))],
    ];
    // A PROMISE OF A FIX (the checker's K10 planted "AIAIC will fix this soon")
    const PROMISE: Record<Lang, RegExp> = {
      en: new RegExp(
        w(
          "\\bso",
          "on\\b|\\by",
          "et\\b|\\bwill (?:be )?(?:fix(?:ed)?|add(?:ed)?|ready|available|built|improved?|com",
          "ing)\\b|\\bnext (?:version|release|update)\\b|\\bworking on\\b|\\bstay tuned\\b",
        ),
        "i",
      ),
      mr: new RegExp(w("लवक", "र")),
      hi: new RegExp(w("जल्", "द")),
    };
    // A D-296 WORD STANDS ONLY WITH ITS REASON (D-323), as the main session's D296_DISPOSITIONS.tsv gives it for her
    // app: BY_DESIGN, "a press she may make again after a while", on the one line said when AIAIC's photo service did
    // not answer (as at her main). Every other D-296 word on a plant line fails here.
    const BY_DESIGN: Record<string, Partial<Record<Lang, string>>> = {
      "plant.failed.body": { en: w("again la", "ter."), mr: w("नं", "तर पुन्हा") },
    };
    for (const [key, by] of Object.entries(BY_DESIGN))
      for (const [lang, phrase] of Object.entries(by) as [Lang, string][])
        ok(
          (DICTS[lang][key] ?? "").includes(phrase),
          `${lang} ${key}: a reason given for a line that holds its words`,
        );
    const SERVER = /\bserver\b|सर्व्हर|सर्वर/i;
    const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("plant."));
    ok(keys.length > 80, `her plant words: ${keys.length} lines`);
    for (const lang of ["mr", "hi"] as const)
      assert.deepEqual(
        Object.keys(DICTS[lang])
          .filter((k) => k.startsWith("plant."))
          .sort(),
        [...keys].sort(),
        `${lang}: every plant line in her language too`,
      );
    const found: string[] = [];
    for (const lang of LANGS)
      for (const key of keys) {
        const line = DICTS[lang][key] ?? "";
        const reasoned = BY_DESIGN[key]?.[lang];
        const rest = reasoned ? line.replace(reasoned, "") : line;
        for (const [name, rx] of D296) if (rx.test(rest)) found.push(`${lang} ${key}: ${name}`);
        if (PROMISE[lang].test(line)) found.push(`${lang} ${key}: a promise`);
        if (SERVER.test(line)) found.push(`${lang} ${key}: a server`);
        if (lang !== "en") {
          const latin = (line.replace(/\{[a-z_]+\}/g, "").match(/[A-Za-z]+/g) ?? []).filter(
            (x) => x !== "AIAIC",
          );
          if (latin.length) found.push(`${lang} ${key}: a Latin word (${latin.join(", ")})`);
        }
      }
    assert.deepEqual(found, [], "her plant words");
    // WHAT SHE CAN DO NOW (PLA-05): an answer her card cannot show sends her question to her Help tab, as her card does
    const HELP_TAB: Record<Lang, string> = { en: "Help tab", mr: "मदत टॅब", hi: "मदद टैब" };
    for (const lang of LANGS) {
      ok(
        words(lang, "plant.help_link").includes(HELP_TAB[lang]),
        `${lang}: her Help tab, by its name`,
      );
      ok(
        words(lang, "plant.fail.unread").includes(HELP_TAB[lang]),
        `${lang}: an answer her card cannot show: ask on her Help tab`,
      );
    }
  });

  test("P20 her photo's bound, held with AIAIC's two settings (the one check's PLA-06; AIAIC's status reports neither): her 12 MB (MAX_PHOTO_BYTES, MB of 1,024 x 1,024 bytes, as AIAIC counts them), her line of the photo's limits in each language (12 MB and 40 megapixels) drawn beside her photo buttons, and her bound's own comment and her integration guide naming AIAIC_PLANT_MAX_IMAGE_MB (12) and AIAIC_PLANT_MAX_IMAGE_MPX (40) beside it, so that a change of either on AIAIC's side changes the three together", () => {
    assert.equal(app.shrink.MAX_PHOTO_BYTES, 12 * 1024 * 1024, "her bound: 12 MB");
    for (const lang of LANGS) {
      const line = words(lang, "plant.limits");
      ok(
        /(^|\D)12(\D|$)/.test(line) && /(^|\D)40(\D|$)/.test(line),
        `${lang}: her line says 12 MB and 40 megapixels: ${line}`,
      );
    }
    ok(
      codeOf("components/farm/PhotoPick.tsx").includes('t("plant.limits")'),
      "her photo buttons draw that line",
    );
    const shrink = sourceOf("lib/photo-shrink.ts");
    const at = shrink.indexOf("export const MAX_PHOTO_BYTES");
    const comment = shrink.slice(shrink.lastIndexOf("/**", at), at);
    for (const setting of ["`AIAIC_PLANT_MAX_IMAGE_MB` (12", "`AIAIC_PLANT_MAX_IMAGE_MPX` (40"])
      ok(comment.includes(setting), `her bound's own comment names ${setting})`);
    const guide = fs
      .readFileSync(path.join(APP, "..", "ANNAPOORNA_INTEGRATION.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    const item = guide.split("\n- ").find((x) => x.startsWith("**Her photo's bound")) ?? "";
    for (const part of [
      "`MAX_PHOTO_BYTES`",
      "`AIAIC_PLANT_MAX_IMAGE_MB` (12)",
      "`AIAIC_PLANT_MAX_IMAGE_MPX` (40)",
      "`plant.limits`",
      "P20",
    ])
      ok(item.includes(part), `her guide's item on her bound says ${part}`);
  });

  test("P21 her rating's three answers at phone width (lane PL-R's walk, 16 Dec 2026: drawn three to a row from 350 px, at 360 px 'Wrong' read 'Wro / ng' and the Marathi 'बरोबर' read 'बरोब / र'): the verdicts' group is her kit's three-choice grid, one column under 350 px, two from 350 px and three only from 640 px (`sm`), as her sale's and her storage's three-choice steps are; jsdom draws no layout, so the group's classes are held here, and the walk saw the words whole", async () => {
    await learn();
    const GRID = ["grid", "grid-cols-1", "gap-2", "min-[350px]:grid-cols-2", "sm:grid-cols-3"];
    const at = '[data-testid="plant-rate-step-verdict"] [data-kit="choices"]';
    for (const lang of LANGS) {
      const card = read(`plant_one_farmer_named_${lang}`);
      ok(card.kind === "card" && card.rating, `${lang}: a card she may rate`);
      if (card.kind !== "card" || !card.rating) continue;
      window.localStorage.clear();
      asked.length = 0;
      answer = (fn) =>
        fn === "analyzePlantPhoto"
          ? card
          : fn === "whoAmI"
            ? {
                signedIn: false,
                username: null,
                displayName: null,
                signedOutNote: false,
                erasedNote: false,
              }
            : null;
      await inStart(async () => {
        const page = await mount(lang, () =>
          h(app.card.PlantCheck, { crop: "onion", state: "mh" }),
        );
        try {
          await choosePhoto(page.container);
          await until("her rating's three answers", () => !!page.container.querySelector(at));
          const group = page.container.querySelector(at) as HTMLElement;
          assert.deepEqual(
            [...group.classList],
            GRID,
            `${lang}: the verdicts' group is her kit's three-choice grid`,
          );
          assert.deepEqual(
            testids(group),
            ["plant-rate-right", "plant-rate-wrong", "plant-rate-not_sure"],
            `${lang}: Right, Wrong and Not sure, in that order`,
          );
        } finally {
          await page.unmount();
        }
      });
    }
    for (const file of [
      "components/farm/aiaic/AiaicSellForm.tsx",
      "components/farm/aiaic/storage/StorageSteps.tsx",
    ])
      ok(
        codeOf(file).includes(`"${GRID.join(" ")}"`),
        `${file}: her other three-choice steps draw the same grid`,
      );
  });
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
