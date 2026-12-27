/**
 * HER "DELETE MY TRADING HISTORY", AN ORDINARY OPTION OF HER ACCOUNT (push 8, 27 Dec 2026; AIAIC's remaining plan's row 5,
 * contract 17ae: "Her trading history deleted, as an ordinary option, saying what is kept and why").
 *
 * Run:  npx tsx tests/aiaic_history_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file; AIAIC_CHECKOUT=<an
 *       AIAIC checkout> also holds her copies to AIAIC's committed recordings by blob id)
 *
 * - H1 AIAIC'S RECORDINGS, NEVER WRITTEN BY HAND: AIAIC's own answers to her two routes, recorded from AIAIC's real
 *   routes on a *_test database (`record_history_answers.py`, push 8) and committed in AIAIC at
 *   `aiaic-frontend/src/test/recorded_history/`: the plan before she confirms, her press, a later press (nothing held),
 *   and the refusal while a sale is under way (409 `history_waits_for_a_sale`). Her copies are those bytes: each held to
 *   the sha256 below, and, given AIAIC's checkout, to AIAIC's committed blob.
 * - H2 her server reads AIAIC's answers field by field: counts only (never a record's id, name or place); AIAIC's
 *   refusal keeps what it waits for, counted.
 * - H3 her words, in en, mr and hi: every key in each language with the same slots; mr and hi hold no Latin word but
 *   AIAIC's name (machine drafts for a native reader, D10).
 * - H4 her press sends her key and nothing else (the server function's own validator).
 * - H5 the question in her account menu (`TradeHistoryAsk`, the real component, in jsdom under React's `act`), in each
 *   language: her money said first, then what goes and what stays and why with AIAIC's counts, her account staying; one
 *   press sends one key though she presses twice; AIAIC's answer said after with its counts; a sale under way said and
 *   nothing deleted; nothing held said; a lost answer keeps the key for the same press again.
 * Nothing leaves this machine: AIAIC is a closed port; every connection and every fetch is refused by the suite's guard.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
process.env["NODE_ENV"] = "test";
for (const k of [
  "AIAIC_FARMER_USERNAME",
  "AIAIC_FARMER_PASSWORD",
  "AIAIC_FARMER_APP_KEY",
  "AIAIC_VISITOR_ADDRESS_FROM",
])
  delete process.env[k];

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic", "history");
const SUITE = "aiaic_history_suite";
/** AIAIC's recordings as AIAIC committed them (push 8, `aiaic-frontend/src/test/recorded_history/`), by sha256. */
const RECORDED: Record<string, string> = {
  history_plan: "6113732f647437372cb8299e57ee35b38dcfe2d8220793e21a5e992f4aca3393",
  history_erased: "1de2b980cc84802c917214f270c3b27844052e95f269fc0081e6941fe3a70629",
  history_nothing_held: "e5b0faf5a23bba63ea63233273f2103f92b32e56a50c5e1d5b1f8a979a778d25",
  history_waits: "7f564931941983037cd84a683c7036b4ece0165639ff447a703a68656cce42da",
};
/** The keys of her words this push adds (en, mr, hi). */
const KEYS = [
  "aiaic.account.history",
  "aiaic.account.history.confirm",
  "aiaic.account.history.money_first",
  "aiaic.account.history.goes",
  "aiaic.account.history.stays",
  "aiaic.account.history.account_stays",
  "aiaic.account.history.yes",
  "aiaic.account.history.waits",
  "aiaic.account.history.waits_money",
  "aiaic.account.history.waits_sale",
  "aiaic.account.history.waits_trip",
  "aiaic.account.history.waits_then",
  "aiaic.account.history.nothing",
  "aiaic.account.history.done",
  "aiaic.refused.history_waits_for_a_sale",
];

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
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------------- AIAIC's recordings
const lfBytes = (file: string) =>
  Buffer.from(fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n"), "utf-8");
const blobId = (bytes: Buffer) =>
  createHash("sha1")
    .update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`, "utf-8"), bytes]))
    .digest("hex");
function recording(name: string): {
  answer: Record<string, unknown>;
  _recorded: Record<string, unknown>;
} {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(
    fs.existsSync(file),
    `${name}.json is not in her fixtures (copy it from AIAIC's recorded_history/)`,
  );
  assert.equal(
    createHash("sha256").update(lfBytes(file)).digest("hex"),
    RECORDED[name],
    `${name}.json is not AIAIC's recording`,
  );
  return JSON.parse(fs.readFileSync(file, "utf-8")) as {
    answer: Record<string, unknown>;
    _recorded: Record<string, unknown>;
  };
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
let unansweredCalls: () => string[] = () => [];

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
  const { TradeHistoryAsk } = await import("../src/components/farm/AccountChip");
  const fns = await import("../src/lib/aiaic-trade.functions");
  const { refusalOf } = await import("../src/lib/aiaic-trade.server");
  const trade = await import("../src/lib/aiaic-trade");
  const shared = await import("./aiaic_shared_scan");
  return {
    React,
    createRoot,
    QueryClient,
    QueryClientProvider,
    router,
    runWithStartContext,
    DICTS,
    I18nProvider,
    TradeHistoryAsk,
    getMyTradeHistory: fns.getMyTradeHistory,
    deleteMyTradeHistory: fns.deleteMyTradeHistory,
    refusalOf,
    trade,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, trade } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? key;
  const fill = (lang: Lang, key: string, values: Record<string, string | number>) =>
    Object.entries(values).reduce(
      (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
      words(lang, key),
    );

  const PLAN = recording("history_plan");
  const ERASED = recording("history_erased");
  const NOTHING = recording("history_nothing_held");
  const WAITS = recording("history_waits");

  // ------------------------------------------------------------------- H1 to H4: no page
  test("H1 her four copies are AIAIC's recordings, recorded from AIAIC's real routes; given AIAIC's checkout, its committed blobs", async () => {
    for (const r of [PLAN, ERASED, NOTHING, WAITS]) {
      assert.equal(
        r._recorded["by"],
        "engine/tests/history_samples_kit.py (push 8)",
        "made by AIAIC's kit",
      );
      assert.equal(r._recorded["synthetic"], true, "a practice account's: synthetic");
    }
    assert.equal(PLAN._recorded["status"], 200);
    assert.equal(WAITS._recorded["status"], 409);
    const checkout = process.env["AIAIC_CHECKOUT"];
    if (!checkout) return;
    for (const name of Object.keys(RECORDED)) {
      const theirs = execFileSync(
        "git",
        ["-C", checkout, "rev-parse", `HEAD:aiaic-frontend/src/test/recorded_history/${name}.json`],
        { encoding: "utf-8" },
      ).trim();
      assert.equal(
        blobId(lfBytes(path.join(FIXTURES, `${name}.json`))),
        theirs,
        `${name}: AIAIC's blob`,
      );
    }
  });

  test("H2 her server reads AIAIC's answers field by field: counts only, and a refusal's wait counted", async () => {
    const plan = trade.historyPlanOf(PLAN.answer);
    assert.deepEqual(plan, {
      saleRecords: 1,
      listingsToErase: 1,
      offersToErase: 1,
      listingsToKeep: 1,
      ordersToKeep: 1,
      nothingHeld: false,
      waits: false,
      waitingFor: { openOrders: 0, moneyHeld: 0, sendsOnTheirWay: 0, tripsUnderWay: 0 },
    });
    assert.deepEqual(trade.historyErasedOf(ERASED.answer), {
      nothingHeld: false,
      listingsErased: 1,
      offersErased: 1,
      listingsKept: 1,
      ordersKept: 1,
    });
    assert.equal(trade.historyErasedOf(NOTHING.answer).nothingHeld, true);
    const refused = app.refusalOf(409, WAITS.answer);
    assert.equal(refused.code, "history_waits_for_a_sale");
    assert.deepEqual(trade.historyWaitOf(refused.facts?.["waiting_for"]), {
      openOrders: 1,
      moneyHeld: 0,
      sendsOnTheirWay: 0,
      tripsUnderWay: 0,
    });
    // nothing else of AIAIC's answer is kept: no id, no English sentence
    const kept = JSON.stringify([
      trade.historyPlanOf(PLAN.answer),
      trade.historyErasedOf(ERASED.answer),
    ]);
    ok(!/ord_|lst_|frm_|Your name|law/.test(kept), `only counts are kept: ${kept}`);
  });

  test("H3 her words: every key in en, mr and hi, the same slots, and no Latin word in mr or hi but AIAIC", async () => {
    for (const key of KEYS) {
      const slots = (lang: Lang) =>
        [...(DICTS[lang][key] ?? "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      for (const lang of LANGS) ok(DICTS[lang][key], `${key} in ${lang}`);
      assert.deepEqual(slots("mr"), slots("en"), `${key}: mr's slots`);
      assert.deepEqual(slots("hi"), slots("en"), `${key}: hi's slots`);
      for (const lang of ["mr", "hi"] as const) {
        const latin = (DICTS[lang][key] ?? "")
          .replace(/\{\w+\}/g, "")
          .replace(/AIAIC/g, "")
          .match(/[A-Za-z]+/g);
        assert.equal(latin, null, `${key} in ${lang}: ${String(latin)}`);
      }
    }
  });

  test("H4 her press sends her key and nothing else: the server function's own validator", async () => {
    const key = trade.newPressKey();
    const sent = await app.shared.inProcess(app.deleteMyTradeHistory, { key }, "validator");
    assert.deepEqual(sent, { key });
    for (const bad of [{ key: "short" }, { key, user_id: "someone else" }, {}]) {
      let refused = false;
      try {
        await app.shared.inProcess(app.deleteMyTradeHistory, bad, "validator");
      } catch {
        refused = true;
      }
      ok(refused, `refused: ${JSON.stringify(bad)}`);
    }
  });

  // ------------------------------------------------------------------- H5: the question, mounted
  type World = { plan: unknown; press: (() => unknown) | null; keys: string[] };
  const world: World = { plan: null, press: null, keys: [] };
  const handlers = new Map<unknown, string>();
  const named = {
    getMyTradeHistory: app.getMyTradeHistory,
    deleteMyTradeHistory: app.deleteMyTradeHistory,
  };
  const unanswered: string[] = [];
  unansweredCalls = () => unanswered.splice(0);
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        if (name === "getMyTradeHistory") return { ...ctx, result: world.plan };
        if (name === "deleteMyTradeHistory") {
          const sent = (await app.shared.inProcess(
            app.deleteMyTradeHistory,
            ctx["data"],
            "validator",
          )) as {
            key: string;
          };
          world.keys.push(sent.key);
          if (!world.press) throw new Error("no answer came back");
          return { ...ctx, result: world.press() };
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
        () =>
          (fn as (opts: { data: unknown }) => Promise<unknown>)({
            data: { key: "learn-only-key" },
          }),
      );
    }
    assert.equal(handlers.size, Object.keys(named).length, "each server function is told apart");
  };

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
  const tap = async (el: Element | null | undefined, what: string) => {
    ok(el, `there is ${what} to tap`);
    await act(async () => {
      (el as HTMLElement).click();
    });
    await settle();
  };
  const waitFor = async <T>(find: () => T, what: string): Promise<NonNullable<T>> => {
    for (let i = 0; i < 60; i++) {
      const v = find();
      if (v) return v as NonNullable<T>;
      await settle(50);
    }
    assert.fail(`${what}: not there after 3 s`);
  };

  const mount = async (lang: Lang, plan: unknown) => {
    world.plan = plan;
    world.press = null;
    world.keys = [];
    window.localStorage.clear();
    window.localStorage.setItem("aiaic.lang", lang);
    let closed = 0;
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const R = app.router;
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            children: h(app.TradeHistoryAsk, { onClose: () => (closed += 1) }),
          }),
        }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: ["/"] }),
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
    await settle(200);
    const q = (sel: string) => container.querySelector(sel);
    return {
      q,
      text: () =>
        (q('[data-testid="account-history-ask"]')?.textContent ?? "").replace(/\s+/g, " "),
      closed: () => closed,
      done: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };
  const planned = { ok: true, data: trade.historyPlanOf(PLAN.answer) };

  for (const lang of LANGS)
    test(`H5 ${lang}: her money first, then what goes and what stays and why with AIAIC's counts, her account staying; one press sends one key though she presses twice; AIAIC's answer said after`, async () => {
      const p = await mount(lang, planned);
      try {
        const yes = await waitFor(
          () => p.q('[data-testid="account-history-yes"]'),
          "the yes button",
        );
        const said = p.text();
        const plan = trade.historyPlanOf(PLAN.answer);
        const order = [
          words(lang, "aiaic.account.history.confirm"),
          words(lang, "aiaic.account.history.money_first"),
          fill(lang, "aiaic.account.history.goes", {
            listings: plan.listingsToErase,
            offers: plan.offersToErase,
          }),
          fill(lang, "aiaic.account.history.stays", { orders: plan.ordersToKeep }),
          words(lang, "aiaic.account.history.account_stays"),
        ].map((s) => said.indexOf(s));
        ok(
          order.every((i) => i >= 0),
          `each part said: ${JSON.stringify(order)} in ${said}`,
        );
        assert.deepEqual(
          [...order].sort((a, b) => a - b),
          order,
          "her money first, then what goes, what stays, her account",
        );
        world.press = () => ({ ok: true, data: trade.historyErasedOf(ERASED.answer) });
        await act(async () => {
          (yes as HTMLButtonElement).click();
          (yes as HTMLButtonElement).click();
        });
        await settle(200);
        assert.equal(world.keys.length, 1, "one press, one request");
        const done = await waitFor(
          () => p.q('[data-testid="account-history-done"]'),
          "AIAIC's answer said",
        );
        const erased = trade.historyErasedOf(ERASED.answer);
        assert.equal(
          (done.textContent ?? "").trim(),
          fill(lang, "aiaic.account.history.done", {
            listings: erased.listingsErased,
            offers: erased.offersErased,
            orders: erased.ordersKept,
          }),
        );
        await tap(p.q('[data-testid="account-history-close"]'), "OK");
        assert.equal(p.closed(), 1, "OK closes the question");
      } finally {
        await p.done();
      }
    });

  test("H5 a sale under way: said, her money first, nothing deleted; AIAIC's own refusal says the same", async () => {
    const waitsPlan = {
      ok: true,
      data: {
        ...trade.historyPlanOf(PLAN.answer),
        waits: true,
        waitingFor: trade.historyWaitOf(
          (WAITS.answer["detail"] as Record<string, unknown>)["waiting_for"],
        ),
      },
    };
    for (const lang of LANGS) {
      const p = await mount(lang, waitsPlan);
      try {
        const box = await waitFor(
          () => p.q('[data-testid="account-history-waits"]'),
          "the wait said",
        );
        const t = (box.textContent ?? "").replace(/\s+/g, " ");
        ok(
          t.includes(words(lang, "aiaic.account.history.waits_sale")),
          `${lang}: her sale under way: ${t}`,
        );
        ok(
          t.includes(words(lang, "aiaic.account.history.waits_then")),
          `${lang}: nothing deleted: ${t}`,
        );
        ok(!p.q('[data-testid="account-history-yes"]'), "no yes while it waits");
        assert.equal(world.keys.length, 0, "nothing sent");
      } finally {
        await p.done();
      }
    }
    // the refusal AIAIC answers a press with while it waits (its recorded 409), said the same way
    const p = await mount("mr", planned);
    try {
      world.press = () => ({ ok: false, problem: app.refusalOf(409, WAITS.answer) });
      await tap(
        await waitFor(() => p.q('[data-testid="account-history-yes"]'), "the yes button"),
        "yes",
      );
      const box = await waitFor(
        () => p.q('[data-testid="account-history-waits"]'),
        "the wait said",
      );
      ok(
        (box.textContent ?? "").includes(words("mr", "aiaic.account.history.waits_sale")),
        "said from AIAIC's 409",
      );
    } finally {
      await p.done();
    }
  });

  test("H5 nothing held: said as AIAIC answered it; a lost answer keeps its key for the same press again", async () => {
    const p = await mount("hi", {
      ok: true,
      data: trade.historyPlanOf({ ...PLAN.answer, nothing_held: true }),
    });
    try {
      const said = await waitFor(
        () => p.q('[data-testid="account-history-nothing"]'),
        "nothing held said",
      );
      assert.equal((said.textContent ?? "").trim(), words("hi", "aiaic.account.history.nothing"));
    } finally {
      await p.done();
    }
    const q = await mount("en", planned);
    try {
      world.press = null; // the call throws: no answer came back
      const yes = await waitFor(() => q.q('[data-testid="account-history-yes"]'), "the yes button");
      await tap(yes, "yes");
      const alert = await waitFor(() => q.q('[role="alert"]'), "the lost answer said");
      ok((alert.textContent ?? "").length > 0, "a lost answer is said");
      world.press = () => ({ ok: true, data: trade.historyErasedOf(ERASED.answer) });
      await tap(
        await waitFor(() => q.q('[data-testid="account-history-yes"]'), "the yes button again"),
        "yes",
      );
      assert.equal(world.keys.length, 2, "two presses");
      assert.equal(world.keys[0], world.keys[1], "the same press again: the same key");
    } finally {
      await q.done();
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
      ms: 0,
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
