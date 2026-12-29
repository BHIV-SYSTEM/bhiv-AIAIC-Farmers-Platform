/**
 * HER "DELETE MY TRADING HISTORY", AN ORDINARY OPTION OF HER ACCOUNT (push 8, 27 Dec 2026; AIAIC's remaining plan's row 5,
 * contract 17ae: "Her trading history deleted, as an ordinary option, saying what is kept and why").
 *
 * Run:  npx tsx tests/aiaic_history_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file; AIAIC_CHECKOUT=<an
 *       AIAIC checkout> also holds her copies to AIAIC's committed recordings by blob id)
 *
 * - H1 AIAIC'S RECORDINGS, NEVER WRITTEN BY HAND: AIAIC's own answers to her two routes, recorded from AIAIC's real
 *   routes on a *_test database (`engine/tests/history_samples_kit.py`, push 8 and its fix round) and committed in AIAIC
 *   at `aiaic-frontend/src/test/recorded_history/`: a test farmer's plan before she confirms, her press, a later press
 *   (nothing held); a practice account's plan and press (its rehearsal sales erased whole, none kept: the check's P8-4);
 *   the refusal while a sale is under way (409 `history_waits_for_a_sale`: an open, unpaid order), and while a sale is
 *   complete but its buyer has not paid (`money_to_come` alone: the check's P8-2). Her copies are those bytes: each held
 *   to the sha256 below, and, given AIAIC's checkout, to AIAIC's committed blob.
 * - H2 her server reads AIAIC's answers field by field: counts only (never a record's id, name or place); AIAIC's
 *   refusal keeps what it waits for, counted.
 * - H3 her words, in en, mr and hi: every key in each language with the same slots; mr and hi hold no Latin word but
 *   AIAIC's name (machine drafts for a native reader, D10).
 * - H4 her press sends her key and nothing else (the server function's own validator).
 * - H5 the question in her account menu (`TradeHistoryAsk`, the real component, in jsdom under React's `act`), in each
 *   language: what happens to her money said first (P8-7: her money, never her records), then what goes and what stays
 *   and why with AIAIC's counts (a practice account's: erased whole, no law claimed), her account staying; one press sends
 *   one key though she presses twice; AIAIC's answer said after with its counts; a sale under way said, her money first,
 *   each part it waits for, and nothing deleted; nothing held said; a lost answer keeps the key for the same press
 *   again.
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
/** AIAIC's recordings as AIAIC committed them (push 8, `aiaic-frontend/src/test/recorded_history/`), by sha256; asked
 *  again by AIAIC's kit in push 10's fix round (29 Dec 2026): each answer counts her practice payments to warehouses,
 *  and the practice farmer's case holds one, erased whole (AIAIC's check P10-8). */
const RECORDED: Record<string, string> = {
  history_plan: "be094440124bb988227766f9cc50f7a08b7a097af67e052ebf37234472de5850",
  history_erased: "8ac3c6a4aa192c7e7b71391ae035e4d10209bbff2971e1bb140cbed8b89db4f6",
  history_nothing_held: "c717a573834fed87c8f32cd4a2532d89be794fec06e0a43d76fe45fef13c9958",
  history_waits: "a0c3a841ab835ff9d86764c5b5b7ce4db0e4189e7b6bd3ad138ac0c5a3104a4d",
  history_waits_money: "01aa7368901be2a02c3781a79da37aead24eab0bc7dd77846a132a0dc5f01bc3",
  history_plan_rehearsal: "2be67cb3467b0c346325b3c628f012212ac8e3e8585ac9bc6206fa4df767d34d",
  history_erased_rehearsal: "f56410477657591482ac7e5f5e1c6ab2db7f9dfdf2dfde2683893fb2cbd8ffb0",
};
/** The keys of her words this push adds (en, mr, hi). */
const KEYS = [
  "aiaic.account.history",
  "aiaic.account.history.confirm",
  "aiaic.account.history.money_none",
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
  // push 8, builder 2: the answer after says what went and what is kept and why, as the question does; every wait says
  // her money first; nothing kept is said
  "aiaic.account.history.done_goes",
  "aiaic.account.history.done_kept",
  "aiaic.account.history.stays_none",
  "aiaic.account.history.waits_goes_on",
  // push 8's fix round: what happens to her money in each case (P8-7), a buyer's money still to come and AIAIC's sending
  // (P8-2), a practice account's history erased whole (P8-4)
  "aiaic.account.history.done_money",
  "aiaic.account.history.waits_paid",
  "aiaic.account.history.waits_sending",
  "aiaic.account.history.rehearsal",
  "aiaic.account.history.done_rehearsal",
  // push 10's fix round (P10-8): her practice payments to warehouses, erased whole, before and after
  "aiaic.account.history.goes_wpay",
  "aiaic.account.history.done_wpay",
];
/** Her word for a sale, in each language: her money's lines speak of her money, never of her sale records (P8-7). */
const SALE: Record<"en" | "mr" | "hi", RegExp> = { en: /\bsales?\b/i, mr: /विक्री/, hi: /बिक्री/ };
/** NO BLAME AND NO FEAR (the brief's guardrail: "emotional safety in her words (no blame, no fear; what happens to her
 *  money said first)"): words of warning, danger, loss, fault or penalty, in each language, none in her lines here. A
 *  short list, not a reader: a native reader checks the drafts (D10). */
const FEAR: Record<"en" | "mr" | "hi", RegExp> = {
  en: /\b(warning|danger|lose|losing|lost|loss|penalt\w*|fine[ds]?|fault|blame|mistake|risk\w*|must|forever|permanent\w*|irreversibl\w*|careful)\b/i,
  mr: /(धोका|धोक्या|चूक|चुकी|दोष|दंड|गमाव|सावध|कायमच)/,
  hi: /(ख़तर|खतर|ग़लती|गलती|दोष|जुर्मान|सावधान|हमेशा के लिए)/,
};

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
  const WAITS_MONEY = recording("history_waits_money");
  const PLAN_REHEARSAL = recording("history_plan_rehearsal");
  const ERASED_REHEARSAL = recording("history_erased_rehearsal");
  const ALL = [PLAN, ERASED, NOTHING, WAITS, WAITS_MONEY, PLAN_REHEARSAL, ERASED_REHEARSAL];

  // ------------------------------------------------------------------- H1 to H4: no page
  test("H1 her seven copies are AIAIC's recordings, recorded from AIAIC's real routes; given AIAIC's checkout, its committed blobs", async () => {
    for (const r of ALL) {
      assert.equal(
        r._recorded["by"],
        "engine/tests/history_samples_kit.py (push 8)",
        "made by AIAIC's kit",
      );
      assert.equal(r._recorded["synthetic"], true, "made-up test data: synthetic");
      ok(
        ["test_farmer", "practice_farmer"].includes(String(r._recorded["account"])),
        `whose account: ${String(r._recorded["account"])}`,
      );
    }
    assert.equal(PLAN._recorded["account"], "test_farmer");
    assert.equal(PLAN_REHEARSAL._recorded["account"], "practice_farmer");
    assert.equal(PLAN._recorded["status"], 200);
    assert.equal(WAITS._recorded["status"], 409);
    assert.equal(WAITS_MONEY._recorded["status"], 409);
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
    const none = {
      openOrders: 0,
      moneyToCome: 0,
      moneyHeld: 0,
      sendsOnTheirWay: 0,
      tripsUnderWay: 0,
    };
    const plan = trade.historyPlanOf(PLAN.answer);
    assert.deepEqual(plan, {
      saleRecords: 1,
      listingsToErase: 1,
      offersToErase: 1,
      listingsToKeep: 1,
      ordersToKeep: 1,
      ordersToErase: 0,
      warehousePaymentsToErase: 0,
      rehearsal: false,
      nothingHeld: false,
      waits: false,
      waitingFor: none,
    });
    assert.deepEqual(trade.historyErasedOf(ERASED.answer), {
      nothingHeld: false,
      rehearsal: false,
      listingsErased: 1,
      offersErased: 1,
      ordersErased: 0,
      warehousePaymentsErased: 0,
      listingsKept: 1,
      ordersKept: 1,
    });
    assert.equal(trade.historyErasedOf(NOTHING.answer).nothingHeld, true);
    // A PRACTICE ACCOUNT'S HISTORY (P8-4): her rehearsal sale erased whole, none kept
    assert.deepEqual(trade.historyPlanOf(PLAN_REHEARSAL.answer), {
      saleRecords: 1,
      listingsToErase: 2,
      offersToErase: 2,
      listingsToKeep: 0,
      ordersToKeep: 0,
      ordersToErase: 1,
      // her practice payment to a warehouse, erased whole too (push 10's fix round, P10-8)
      warehousePaymentsToErase: 1,
      rehearsal: true,
      nothingHeld: false,
      waits: false,
      waitingFor: none,
    });
    assert.deepEqual(trade.historyErasedOf(ERASED_REHEARSAL.answer), {
      nothingHeld: false,
      rehearsal: true,
      listingsErased: 2,
      offersErased: 2,
      ordersErased: 1,
      warehousePaymentsErased: 1,
      listingsKept: 0,
      ordersKept: 0,
    });
    // AIAIC'S WAITS, counted (P8-2): an open order not paid waits on both; a complete sale not paid on its money alone
    const refused = app.refusalOf(409, WAITS.answer);
    assert.equal(refused.code, "history_waits_for_a_sale");
    assert.deepEqual(trade.historyWaitOf(refused.facts?.["waiting_for"]), {
      ...none,
      openOrders: 1,
      moneyToCome: 1,
    });
    const unpaid = app.refusalOf(409, WAITS_MONEY.answer);
    assert.deepEqual(trade.historyWaitOf(unpaid.facts?.["waiting_for"]), {
      ...none,
      moneyToCome: 1,
    });
    // nothing else of AIAIC's answer is kept: no id, no English sentence
    const kept = JSON.stringify([
      trade.historyPlanOf(PLAN.answer),
      trade.historyErasedOf(ERASED.answer),
      trade.historyPlanOf(PLAN_REHEARSAL.answer),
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
      for (const lang of LANGS) {
        const fear = FEAR[lang].exec(DICTS[lang][key] ?? "");
        assert.equal(fear, null, `${key} in ${lang}: no blame and no fear: "${fear?.[0]}"`);
      }
    }
    // HER MONEY FIRST in every wait: the wait AIAIC's refusal brings without its facts, and AIAIC's refusal's own words,
    // begin with what happens to her money, the line every wait whose money AIAIC does not hold begins with
    for (const lang of LANGS) {
      const first = words(lang, "aiaic.account.history.waits_goes_on");
      for (const key of ["aiaic.account.history.waits", "aiaic.refused.history_waits_for_a_sale"])
        ok(
          words(lang, key).startsWith(first),
          `${lang} ${key}: her money first: ${words(lang, key)}`,
        );
      assert.equal(
        words(lang, "aiaic.refused.history_waits_for_a_sale"),
        words(lang, "aiaic.account.history.waits"),
        `${lang}: AIAIC's refusal said as her wait is`,
      );
      // HER MONEY'S LINES SPEAK OF HER MONEY (P8-7), never of her sale records ("every sale ... stays" was said to a
      // farmer with no sale)
      for (const key of ["aiaic.account.history.money_none", "aiaic.account.history.done_money"])
        assert.equal(
          SALE[lang].exec(words(lang, key)),
          null,
          `${lang} ${key}: her money, not her sales`,
        );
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

  // `inMenu`: the question inside a panel named as her account menu's (`account-menu`), as AccountChip draws it
  const mount = async (lang: Lang, plan: unknown, inMenu = false) => {
    world.plan = plan;
    world.press = null;
    world.keys = [];
    window.localStorage.clear();
    window.localStorage.setItem("aiaic.lang", lang);
    let closed = 0;
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const R = app.router;
    const ask = () => h(app.TradeHistoryAsk, { onClose: () => (closed += 1) });
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            children: inMenu ? h("div", { "data-testid": "account-menu" }, ask()) : ask(),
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
          words(lang, "aiaic.account.history.money_none"),
          fill(lang, "aiaic.account.history.goes", {
            listings: plan.listingsToErase,
            offers: plan.offersToErase,
          }),
          fill(lang, "aiaic.account.history.stays", {
            orders: plan.ordersToKeep,
            lots: plan.listingsToKeep,
          }),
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
        // THE ANSWER AFTER says what the question said, with AIAIC's counts of what it did (the brief: what is erased and
        // what is kept and why, "said before she confirms and in the answer after"; her money said first): deleted, her
        // money untouched, what went, what is kept and why, her account staying, in that order
        const erased = trade.historyErasedOf(ERASED.answer);
        const after = (done.textContent ?? "").replace(/\s+/g, " ");
        const told = [
          words(lang, "aiaic.account.history.done"),
          words(lang, "aiaic.account.history.done_money"),
          fill(lang, "aiaic.account.history.done_goes", {
            listings: erased.listingsErased,
            offers: erased.offersErased,
          }),
          fill(lang, "aiaic.account.history.done_kept", {
            orders: erased.ordersKept,
            lots: erased.listingsKept,
          }),
          words(lang, "aiaic.account.history.account_stays"),
        ].map((s) => after.indexOf(s));
        ok(
          told.every((i) => i >= 0),
          `each part said after: ${JSON.stringify(told)} in ${after}`,
        );
        assert.deepEqual(
          [...told].sort((a, b) => a - b),
          told,
          "after: deleted, her money, what went, what is kept and why, her account",
        );
        // the reason a sale is kept is said after as before she confirmed: the same sentence closes both lines
        const why = (key: string) =>
          (
            words(lang, key)
              .split(/[.।]\s*/)
              .filter(Boolean)
              .pop() ?? ""
          ).trim();
        ok(why("aiaic.account.history.stays").length > 20, `${lang}: the question's reason`);
        assert.equal(
          why("aiaic.account.history.done_kept"),
          why("aiaic.account.history.stays"),
          `${lang}: the same reason after`,
        );
        ok(
          after.includes(why("aiaic.account.history.done_kept")),
          `${lang}: the reason said after: ${after}`,
        );
        assert.equal(
          p.q('[data-testid="account-history-yes"]'),
          null,
          "no second press offered after",
        );
        await tap(p.q('[data-testid="account-history-close"]'), "OK");
        assert.equal(p.closed(), 1, "OK closes the question");
      } finally {
        await p.done();
      }
    });

  test("H5 a sale under way: said, her money first, each part it waits for, nothing deleted; AIAIC's own refusals say the same", async () => {
    const waiting = (w: Record<string, unknown>) => ({
      ok: true,
      data: {
        ...trade.historyPlanOf(PLAN.answer),
        waits: true,
        waitingFor: trade.historyWaitOf(w),
      },
    });
    const recorded = (r: typeof WAITS) =>
      (r.answer["detail"] as Record<string, unknown>)["waiting_for"] as Record<string, unknown>;
    const one = ["ord_00000000000000000000"];
    // HER MONEY FIRST in every wait (the brief's guardrail; P8-7: what happens to her money): AIAIC holds none of it and
    // none is to come (an open order whose money reached her, or her lot's transport): "not touched, everything goes on
    // as before"; money not yet with her (a buyer to pay, AIAIC holding or sending it): that it still comes to her as
    // before; then each part it waits for, then that nothing was deleted
    const cases: [ReturnType<typeof waiting>, string, string[], string[]][] = [
      [
        waiting({ open_orders: one }),
        "aiaic.account.history.waits_goes_on",
        ["aiaic.account.history.waits_sale"],
        ["aiaic.account.history.waits_paid", "aiaic.account.history.waits_sending"],
      ],
      [
        waiting(recorded(WAITS)),
        "aiaic.account.history.waits_money",
        ["aiaic.account.history.waits_sale", "aiaic.account.history.waits_paid"],
        ["aiaic.account.history.waits_sending", "aiaic.account.history.waits_trip"],
      ],
      [
        waiting(recorded(WAITS_MONEY)),
        "aiaic.account.history.waits_money",
        ["aiaic.account.history.waits_paid"],
        ["aiaic.account.history.waits_sale", "aiaic.account.history.waits_sending"],
      ],
      [
        waiting({ money_held: one, sends_on_their_way: one }),
        "aiaic.account.history.waits_money",
        ["aiaic.account.history.waits_sending"],
        ["aiaic.account.history.waits_sale", "aiaic.account.history.waits_paid"],
      ],
      [
        waiting({ trips_under_way: ["trp_00000000000000000000"] }),
        "aiaic.account.history.waits_goes_on",
        ["aiaic.account.history.waits_trip"],
        ["aiaic.account.history.waits_sale", "aiaic.account.history.waits_paid"],
      ],
    ];
    for (const [plan, money, parts, notSaid] of cases)
      for (const lang of LANGS) {
        const p = await mount(lang, plan);
        try {
          const box = await waitFor(
            () => p.q('[data-testid="account-history-waits"]'),
            "the wait said",
          );
          const t = (box.textContent ?? "").replace(/\s+/g, " ");
          const order = [money, ...parts, "aiaic.account.history.waits_then"].map((k) =>
            t.indexOf(words(lang, k)),
          );
          ok(
            order.every((i) => i >= 0),
            `${lang}: her money, what it waits for, nothing deleted: ${JSON.stringify(order)} in ${t}`,
          );
          assert.equal(order[0], 0, `${lang}: her money said first: ${t}`);
          assert.deepEqual(
            [...order].sort((a, b) => a - b),
            order,
            `${lang}: in that order`,
          );
          const other =
            money === "aiaic.account.history.waits_money"
              ? "aiaic.account.history.waits_goes_on"
              : "aiaic.account.history.waits_money";
          for (const k of [other, ...notSaid])
            ok(!t.includes(words(lang, k)), `${lang}: only the true lines (${k}): ${t}`);
          ok(!p.q('[data-testid="account-history-yes"]'), "no yes while it waits");
          assert.equal(world.keys.length, 0, "nothing sent");
        } finally {
          await p.done();
        }
      }
    // the refusals AIAIC answers a press with while it waits (its recorded 409s), said the same way
    for (const [rec, parts] of [
      [WAITS, ["aiaic.account.history.waits_sale", "aiaic.account.history.waits_paid"]],
      [WAITS_MONEY, ["aiaic.account.history.waits_paid"]],
    ] as const) {
      const p = await mount("mr", planned);
      try {
        world.press = () => ({ ok: false, problem: app.refusalOf(409, rec.answer) });
        await tap(
          await waitFor(() => p.q('[data-testid="account-history-yes"]'), "the yes button"),
          "yes",
        );
        const box = await waitFor(
          () => p.q('[data-testid="account-history-waits"]'),
          "the wait said",
        );
        const t = (box.textContent ?? "").trim();
        ok(
          t.startsWith(words("mr", "aiaic.account.history.waits_money")),
          `her money first, from AIAIC's 409: ${t}`,
        );
        for (const k of parts) ok(t.includes(words("mr", k)), `said from AIAIC's 409 (${k}): ${t}`);
      } finally {
        await p.done();
      }
    }
  });

  test("H5 nothing kept: the question and the answer after say no sale of hers needs keeping, never a kept count of 0", async () => {
    const none = {
      ok: true,
      data: { ...trade.historyPlanOf(PLAN.answer), listingsToKeep: 0, ordersToKeep: 0 },
    };
    for (const lang of LANGS) {
      const p = await mount(lang, none);
      try {
        await waitFor(() => p.q('[data-testid="account-history-yes"]'), "the yes button");
        const stays = p.q('[data-testid="account-history-stays"]');
        assert.equal(
          (stays?.textContent ?? "").trim(),
          words(lang, "aiaic.account.history.stays_none"),
        );
        world.press = () => ({
          ok: true,
          data: { ...trade.historyErasedOf(ERASED.answer), listingsKept: 0, ordersKept: 0 },
        });
        await tap(p.q('[data-testid="account-history-yes"]'), "yes");
        const done = await waitFor(
          () => p.q('[data-testid="account-history-done"]'),
          "AIAIC's answer said",
        );
        const after = (done.textContent ?? "").replace(/\s+/g, " ");
        ok(after.includes(words(lang, "aiaic.account.history.stays_none")), `${lang}: ${after}`);
        ok(
          after.startsWith(words(lang, "aiaic.account.history.done")) &&
            after.includes(words(lang, "aiaic.account.history.done_money")),
          `${lang}: deleted, then her money: ${after}`,
        );
        const keptHead = words(lang, "aiaic.account.history.done_kept").split(":")[0] ?? "";
        ok(
          keptHead.length > 3 && !after.includes(keptHead),
          `${lang}: no kept count of 0: ${after}`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("H5 a practice account: its rehearsal sales are erased whole and said so, before and after, and no law is claimed for one", async () => {
    const law = (lang: Lang) =>
      (
        words(lang, "aiaic.account.history.stays")
          .split(/[.।]\s*/)
          .filter(Boolean)
          .pop() ?? ""
      ).trim();
    const rehearsal = trade.historyPlanOf(PLAN_REHEARSAL.answer);
    const erased = trade.historyErasedOf(ERASED_REHEARSAL.answer);
    for (const lang of LANGS) {
      const p = await mount(lang, { ok: true, data: rehearsal });
      try {
        await waitFor(() => p.q('[data-testid="account-history-yes"]'), "the yes button");
        const stays = (p.q('[data-testid="account-history-stays"]')?.textContent ?? "").trim();
        assert.equal(
          stays,
          fill(lang, "aiaic.account.history.rehearsal", { orders: rehearsal.ordersToErase }),
          `${lang}: the practice line, with AIAIC's count`,
        );
        ok(
          !p.text().includes(law(lang)),
          `${lang}: no law is claimed for a rehearsal: ${p.text()}`,
        );
        // HER PRACTICE PAYMENTS TO WAREHOUSES, said before she confirms, with AIAIC's count (push 10's fix round, P10-8)
        assert.equal(rehearsal.warehousePaymentsToErase, 1);
        assert.equal(
          (p.q('[data-testid="account-history-goes-wpay"]')?.textContent ?? "").trim(),
          fill(lang, "aiaic.account.history.goes_wpay", { n: rehearsal.warehousePaymentsToErase }),
          `${lang}: her practice payments to warehouses said before she confirms`,
        );
        world.press = () => ({ ok: true, data: erased });
        await tap(p.q('[data-testid="account-history-yes"]'), "yes");
        const done = await waitFor(
          () => p.q('[data-testid="account-history-done"]'),
          "AIAIC's answer said",
        );
        const after = (done.textContent ?? "").replace(/\s+/g, " ");
        ok(
          after.includes(
            fill(lang, "aiaic.account.history.done_rehearsal", { orders: erased.ordersErased }),
          ),
          `${lang}: the practice line after: ${after}`,
        );
        ok(!after.includes(law(lang)), `${lang}: no law claimed after: ${after}`);
        assert.equal(
          (p.q('[data-testid="account-history-gone-wpay"]')?.textContent ?? "").trim(),
          fill(lang, "aiaic.account.history.done_wpay", { n: erased.warehousePaymentsErased }),
          `${lang}: her practice payments to warehouses said after`,
        );
      } finally {
        await p.done();
      }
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

  // ------------------------------------------------------------------- H6: her buttons within her reach
  // Her top bar is sticky and her bottom bar fixed, so a page scroll never moves her account menu: a button drawn under
  // the bottom bar is out of her reach (push 8's walk, builder 2: at 360x640 the question's Yes and Cancel were under it,
  // measured by p8b2_reach_probe.cjs). The menu scrolls itself within her screen, and the question is scrolled into view.
  test("H6 her account menu is never taller than her screen between her two bars: it scrolls itself", async () => {
    const src = fs.readFileSync(
      path.join(here, "..", "src", "components", "farm", "AccountChip.tsx"),
      "utf-8",
    );
    const panel = /<div\s+className="([^"]+)"\s+data-testid="account-menu"/.exec(src);
    ok(panel, "her account menu's panel is named account-menu");
    const cls = (panel?.[1] ?? "").split(/\s+/);
    ok(cls.includes("overflow-y-auto"), `it scrolls itself: ${cls.join(" ")}`);
    ok(
      cls.some((c) => /^max-h-\[calc\(100dvh-\d+(\.\d+)?rem\)\]$/.test(c)),
      `never taller than her screen less her two bars: ${cls.join(" ")}`,
    );
  });

  test("H6 the question is scrolled into view in her menu to its end (her buttons), never past its first line (her money)", async () => {
    // a phone's boxes (jsdom draws none): the menu shows 300 px; the question starts 200 px down and is 400 px tall
    const proto = window.Element.prototype;
    const realBox = proto.getBoundingClientRect;
    const realTop = Object.getOwnPropertyDescriptor(proto, "scrollTop");
    const tops = new WeakMap<Element, number>();
    let question = { top: 200, bottom: 600 };
    proto.getBoundingClientRect = function (this: Element) {
      const id = this.getAttribute("data-testid");
      const menu = this.closest('[data-testid="account-menu"]');
      const s = id === "account-history-ask" && menu ? (tops.get(menu) ?? 0) : 0;
      const box =
        id === "account-menu"
          ? { top: 0, bottom: 300 }
          : id === "account-history-ask"
            ? { top: question.top - s, bottom: question.bottom - s }
            : null;
      if (!box) return realBox.call(this);
      return {
        ...box,
        left: 0,
        right: 280,
        width: 280,
        height: box.bottom - box.top,
        x: 0,
        y: box.top,
        toJSON: () => box,
      } as DOMRect;
    };
    Object.defineProperty(proto, "scrollTop", {
      configurable: true,
      get(this: Element) {
        return tops.get(this) ?? 0;
      },
      set(this: Element, v: number) {
        tops.set(this, v);
      },
    });
    try {
      const p = await mount("mr", planned, true);
      try {
        await waitFor(() => p.q('[data-testid="account-history-yes"]'), "the yes button");
        await settle(100);
        assert.equal(
          tops.get(p.q('[data-testid="account-menu"]') as Element) ?? 0,
          200,
          "the menu moved to show the question's end, and stopped at its first line (her money stays in sight)",
        );
      } finally {
        await p.done();
      }
      question = { top: 100, bottom: 280 };
      const q = await mount("mr", planned, true);
      try {
        await waitFor(() => q.q('[data-testid="account-history-yes"]'), "the yes button");
        await settle(100);
        assert.equal(
          tops.get(q.q('[data-testid="account-menu"]') as Element) ?? 0,
          0,
          "a question that fits: the menu is not moved",
        );
      } finally {
        await q.done();
      }
    } finally {
      proto.getBoundingClientRect = realBox;
      if (realTop) Object.defineProperty(proto, "scrollTop", realTop);
      else delete (proto as unknown as Record<string, unknown>)["scrollTop"];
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
