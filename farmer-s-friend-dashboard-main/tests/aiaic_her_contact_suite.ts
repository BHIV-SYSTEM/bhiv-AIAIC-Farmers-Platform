/**
 * HER CONTACT CHOICE AFTER A SALE, FROM AIAIC'S ANSWERS ONLY, DRIVEN AS SHE DRIVES IT (lane A4, 3 Dec 2026; AIAIC's
 * contract 17e; its design `CONTACT_PATH_DESIGN_2026-10-22.md` revision 2, sections 1, 2, 6 and 8).
 *
 * Run:  npx tsx tests/aiaic_her_contact_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=C1,C4 runs only the tests whose names start so)
 *
 * AIAIC'S RECORDINGS (never written by hand): `contact_her_*.json`, recorded by `tests/tools/record_her_sale_answers.py
 * --family contact` from a git archive of the AIAIC commit `contact_recording_manifest.json` names (AIAIC's real routes
 * in-process, on a *_test database; a practice account's sales, and real-flagged TEST sales with the path switched on by
 * AIAIC's own contact kit's test values). Each file is held to the sha256 that manifest names; a file missing, or named by
 * no manifest, fails the suite. No file holds a number of a person: AIAIC's line is a nine-digit test value, her test
 * number was never written, and the test buyer's business number was left out by the recorder (said in each file).
 *
 * WHAT ANSWERS, AND NOTHING LEAVES THIS MACHINE: AIAIC is a closed port of this machine; every connection is refused. HER
 * SERVER'S OWN CALLS (`aiaic-trade.server.ts`) run for real, as her session, and AIAIC's routes they call are answered in
 * this process from the recordings, each request kept (its route, its key, its body) and checked; a request no test
 * queued an answer for fails the test. HER SALE'S PAGE GATE (`WithMine`) and HER CARD (`ContactCard.tsx`) are mounted in
 * jsdom under React's `act`, inside a TanStack Router of its own, and driven as she drives them; her server functions run
 * their OWN validator and handler in this process (`inProcess`), except her records' read, answered with her server's own
 * reader (`mineForBrowser`) over the recording a test names, and who is here (signed in).
 *
 * DERIVED, IN MEMORY, AND SAID IN EACH TEST: the buyer's business number after her (A) (the recorder left it out: a test
 * value, `TEST_BUYER_PHONE`, put in its place, which no real number can be: a Pune code with a subscriber number starting
 * 0); a block AIAIC may send with a field moved where it must not pass (to show it does not); a block without a count.
 * Her own typed number is AIAIC's contact kit's test number (`+91 99887 76610`), as AIAIC's own tests type it.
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
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic");
const APP_DIR = path.join(here, "..");
const SUITE = "aiaic_her_contact_suite";
/** The AIAIC commit her contact recordings come from (AIAIC's push 2b-3, lane M1's fix round's last, 3 Dec 2026). */
const AIAIC_COMMIT = "e716bbbcaab4dd8771812036a29583d94d251012";
/** AIAIC's contact kit's test number, as AIAIC's own tests type it (`contact_test_kit.HER_PHONE_TYPED`). */
const HER_TYPED = "+91 99887 76610";
const HER_DIGITS = "9988776610";
/** A buyer's business number no real line can be (a Pune code, then a subscriber number starting 0): DERIVED. */
const TEST_BUYER_PHONE = "2000000000";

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

/** An answer queued for AIAIC's route: its JSON body; or `text` sent as it is (a proxy's error page); or `throws` (the
 * call lost on its way: no answer at all); `hold`: the answer waits for it (a press still on its way: C9). */
type Queued = {
  method: string;
  path: string;
  status: number;
  body: unknown;
  text?: string;
  throws?: boolean;
  hold?: Promise<void>;
};
type Sent = { method: string; path: string; key: string | null; body: unknown; raw: string };
const aiaic = { queue: [] as Queued[], sent: [] as Sent[] };
/** AIAIC's crisis reader (as her trip suite stands it in): its recorded crisis answer, AIAIC's own phrases, each text read. */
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
    raw: `${url.href} ${raw}`,
  });
  const i = aiaic.queue.findIndex((a) => a.method === method && a.path === url.pathname);
  if (i < 0) {
    outside.push(`no answer queued for ${method} ${url.pathname}`);
    throw new TypeError("no answer queued");
  }
  const [a] = aiaic.queue.splice(i, 1) as [Queued];
  if (a.hold) await a.hold;
  if (a.throws) throw new TypeError("the connection was lost on its way (the suite's stand-in)");
  return new Response(a.text ?? JSON.stringify(a.body), {
    status: a.status,
    headers: { "content-type": a.text === undefined ? "application/json" : "text/html" },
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
    request: { body?: Record<string, unknown>; params?: Record<string, unknown> };
    scene: Record<string, string>;
    note: string;
  };
  answer: Record<string, unknown>;
};
const lfBytes = (file: string) =>
  Buffer.from(fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n"), "utf-8");
const MANIFEST = path.join(FIXTURES, "contact_recording_manifest.json");
function recording(name: string): Recording {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(
    fs.existsSync(file),
    `${name}.json is not in her fixtures: record them again (record_her_sale_answers.py --family contact)`,
  );
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf-8")) as {
    aiaic_commit: string;
    files: Record<string, { sha256?: string }>;
  };
  assert.equal(
    manifest.aiaic_commit,
    AIAIC_COMMIT,
    "her contact recordings are of AIAIC's named commit",
  );
  const held = manifest.files[`${name}.json`]?.sha256;
  ok(held, `${name}.json is in her fixtures but named by no manifest: record it again`);
  assert.equal(
    createHash("sha256").update(lfBytes(file)).digest("hex"),
    held,
    `${name}.json is not the file the contact manifest names`,
  );
  return JSON.parse(fs.readFileSync(file, "utf-8")) as Recording;
}
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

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
  const accountFns = await import("../src/lib/aiaic-account.functions");
  const server = await import("../src/lib/aiaic-trade.server");
  const accountServer = await import("../src/lib/aiaic-account.server");
  const identity = await import("../src/lib/aiaic-identity.server");
  const contact = await import("../src/lib/aiaic-contact");
  const trade = await import("../src/lib/aiaic-trade");
  const listen = await import("../src/lib/aiaic-listen");
  const { ContactCard } = await import("../src/components/farm/aiaic/ContactCard");
  const { WithMine } = await import("../src/components/farm/aiaic/AiaicBits");
  const { CrisisFirst } = await import("../src/components/farm/aiaic/CrisisFirst");
  const { scanFirst } = await import("../src/lib/aiaic-account.functions");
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
    fns,
    accountFns,
    server,
    accountServer,
    identity,
    contact,
    trade,
    listen,
    ContactCard,
    WithMine,
    CrisisFirst,
    scanFirst,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, shared, server, contact: K } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  const fill = (lang: Lang, key: string, values: Record<string, string | number> = {}) =>
    Object.entries(values).reduce(
      (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
      words(lang, key),
    );

  // ------------------------------------------------------------------------------------------- the recordings
  const R = (name: string) => recording(`contact_her_${name}`);
  // AIAIC's recorded crisis answer (the recording her kit suites read) and AIAIC's own crisis phrases (copied, shared)
  scan.crisis = (
    JSON.parse(fs.readFileSync(path.join(FIXTURES, "safety_check_crisis.json"), "utf-8")) as {
      answer: unknown;
    }
  ).answer;
  scan.phrases.push(shared.CRISIS_EN, shared.CRISIS_MR, shared.CRISIS_HI);
  const MINE_NAMES = [
    "practice_mine_none",
    "practice_mine_aiaic_arranges",
    "practice_mine_with_buyer",
    "mine_none",
    "mine_with_buyer",
    "mine_aiaic_waiting",
    "mine_aiaic_tried",
    "mine_aiaic_talking",
    "mine_aiaic_arranged",
    "mine_ended_report_stop",
    "mine_aiaic_gave_up",
    "mine_ended_she_stopped",
    "mine_a_not_offered",
    "mine_consumer",
    "mine_order_closed",
    "mine_path_off",
  ] as const;
  const MINE = Object.fromEntries(MINE_NAMES.map((n) => [n, R(n)])) as Record<
    (typeof MINE_NAMES)[number],
    Recording
  >;
  const orderOf = (r: Recording) => r._recorded.scene["order_id"] ?? "";
  const rawOrder = (r: Recording, id = orderOf(r)) => {
    const o = ((r.answer["orders"] ?? []) as Record<string, unknown>[]).find(
      (x) => x["order_id"] === id,
    );
    ok(o, `the recording holds its scene's order ${id}`);
    return o;
  };
  /** The (A) records with the buyer's number the recorder left out put back as a test value (DERIVED, said). */
  const withBuyerDerived = () => {
    const r = copy(MINE.mine_with_buyer);
    const o = rawOrder(r);
    const c = o["contact"] as Record<string, unknown>;
    ok(
      typeof c["buyer_business_phone"] === "string" &&
        /left out by the recorder/.test(String(c["buyer_business_phone"])),
      "AIAIC's (A) block carried the buyer's number, left out by the recorder",
    );
    c["buyer_business_phone"] = TEST_BUYER_PHONE;
    return r;
  };

  /** Her records holding `orderId` with AIAIC's `none` block (both offered, nothing chosen) in its contact's place: DERIVED
   *  for an order AIAIC's recordings hold only after her choice (each was chosen at once on its own sale), from AIAIC's
   *  recorded `none` block of her first sale (`mine_none`), said in each test that uses it. */
  const beforeHerChoice = (orderId: string) => {
    const from = MINE_NAMES.map((n) => MINE[n]).find(
      (r) =>
        (r.answer["contact_path"] as Record<string, unknown>)["offered"] === true &&
        ((r.answer["orders"] ?? []) as Record<string, unknown>[]).some(
          (o) => o["order_id"] === orderId,
        ),
    );
    ok(from, `a recording of her records holds ${orderId}`);
    const r = copy(from);
    const none = rawOrder(MINE.mine_none)["contact"];
    rawOrder(r, orderId)["contact"] = copy(none);
    r._recorded.scene = { ...r._recorded.scene, order_id: orderId };
    return r;
  };
  const asHer = () =>
    app.identity.sessionForTests({
      token: "suite-token-0001",
      username: "contact-farmer",
      displayName: null,
      expiresAt: Date.now() + 60 * 60_000,
    } as unknown as Parameters<typeof app.identity.sessionForTests>[0]);
  const queue = (r: Recording, orderId = orderOf(r)) => {
    const [method, p] = r._recorded.route.split(" ");
    aiaic.queue.push({
      method: method ?? "POST",
      path: (p ?? "").replace("{order_id}", orderId),
      status: r._recorded.status,
      body: r.answer,
    });
  };

  // ------------------------------------------------- her page's server functions, answered by her server's own
  const handlers = new Map<unknown, string>();
  const named = {
    chooseMyContact: app.fns.chooseMyContact,
    stopSharingMyNumber: app.fns.stopSharingMyNumber,
    reportMyBuyer: app.fns.reportMyBuyer,
    getMyTrade: app.fns.getMyTrade,
    whoAmI: app.accountFns.whoAmI,
    getMyNotices: app.accountFns.getMyNotices,
    // AIAIC's crisis reader as every page asks it (the REAL `scanFirst`, its validator and its handler)
    scanFirst: app.scanFirst,
  };
  /** What her records' read answers now (a recording of AIAIC's `GET /farmer/trade`), and how often it was read. */
  const records = {
    now: null as Recording | null,
    reads: 0,
    notices: null as Recording | null,
    /** her next press's call to her server fails on its way (her server not reached): C16 */
    lostOnItsWay: false,
  };
  const presses: { name: string; sent: unknown }[] = [];
  const unanswered: string[] = [];
  unansweredCalls = () => unanswered.splice(0);
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        const data = ctx["data"] as Record<string, unknown> | undefined;
        if (name === "scanFirst")
          return {
            ...ctx,
            result: await shared.askScanFirst({ data: data as { text: string; lang: Lang } }),
          };
        if (name === "whoAmI")
          return {
            ...ctx,
            result: {
              signedIn: true,
              username: "contact-farmer",
              displayName: null,
              signedOutNote: false,
              erasedNote: false,
            },
          };
        if (name === "getMyNotices") {
          if (!records.notices) return { ...ctx, result: [] };
          queue(records.notices, "");
          // the reader names a crop from AIAIC's catalogue of each state (`everyCropName`): answered with no names here
          for (let i = 0; i < 2; i++)
            aiaic.queue.push({
              method: "GET",
              path: "/catalog",
              status: 200,
              body: { crop_names: {} },
            });
          const got = await app.accountServer.myNotices(String(data?.["lang"] ?? "en"));
          for (let i = aiaic.queue.length - 1; i >= 0; i--)
            if (aiaic.queue[i]?.path === "/catalog") aiaic.queue.splice(i, 1);
          return { ...ctx, result: got };
        }
        if (name === "getMyTrade") {
          records.reads += 1;
          ok(records.now, "her records' read has a recording to answer with");
          const lang = (String(data?.["lang"] ?? "en") as Lang) ?? "en";
          return {
            ...ctx,
            result: {
              ok: true,
              data: {
                mine: server.mineForBrowser(copy(records.now.answer), lang),
                cropNames: {},
                districtNames: {},
              },
            },
          };
        }
        if (name && name in named) {
          presses.push({ name, sent: copy(data) });
          if (records.lostOnItsWay) {
            records.lostOnItsWay = false;
            throw new TypeError("Failed to fetch (her server not reached: the suite's stand-in)");
          }
          const fn = named[name as keyof typeof named];
          return { ...ctx, result: await shared.inProcess(fn as never, data, "handler") };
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
  const tap = async (el: Element | null | undefined, what: string) => {
    ok(el, `there is ${what} to tap`);
    await act(async () => {
      (el as HTMLElement).focus();
    });
    await act(async () => {
      (el as HTMLElement).click();
    });
    await settle();
  };
  const valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")
    ?.set as (this: HTMLInputElement, v: string) => void;
  const type = async (box: HTMLInputElement, text: string) => {
    for (let i = 1; i <= [...text].length; i++)
      await act(async () => {
        valueSetter.call(box, [...text].slice(0, i).join(""));
        box.dispatchEvent(new window.Event("input", { bubbles: true }));
      });
  };

  /** Her sale's page gate with her card, on the records AIAIC's recording holds, her order its scene's. */
  const mount = async (lang: Lang, mine: Recording, orderId = orderOf(mine)) => {
    records.now = mine;
    records.reads = 0;
    presses.length = 0;
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.localStorage.setItem("aiaic.lang", lang);
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const Rt = app.router;
    const page = () =>
      h(app.CrisisFirst, {
        children: h(app.WithMine, {
          pace: "opened",
          children: (data: {
            mine: { orders: { order_id: string }[]; contact_path?: unknown };
          }) => {
            const o = data.mine.orders.find((x) => x.order_id === orderId);
            return o
              ? h(app.ContactCard, { order: o as never, path: data.mine.contact_path as never })
              : h("p", { "data-testid": "no-order" }, "no order");
          },
        } as never),
      });
    const root = Rt.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, { initialLang: lang, children: h(Rt.Outlet) }),
        }),
    });
    const route = Rt.createRoute({ getParentRoute: () => root, path: "/", component: page });
    const history = Rt.createMemoryHistory({ initialEntries: ["/"] });
    const router = Rt.createRouter({ routeTree: root.addChildren([route]), history });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(Rt.RouterProvider, { router: router as never }));
    });
    await settle(200);
    const q = (sel: string) => container.querySelector(sel);
    return {
      container,
      qc,
      q,
      text: () => container.textContent ?? "",
      card: () => container.querySelector('[data-testid="aiaic-contact"]'),
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
        qc.clear();
      },
    };
  };
  type Mounted = Awaited<ReturnType<typeof mount>>;
  const tid = (m: Mounted, id: string) => m.q(`[data-testid="${id}"]`);
  const stateLines = (m: Mounted) =>
    [...m.container.querySelectorAll('[data-testid="aiaic-contact-state"]')].map((e) => ({
      key: e.getAttribute("data-key") ?? "",
      text: (e.textContent ?? "").trim(),
      codes: [...e.querySelectorAll("[data-code]")].map((c) => c.textContent ?? ""),
    }));
  /** A sentence of hers as the card draws it: its slots filled (a code as its own text). */
  const sentence = (lang: Lang, p: { key: string; vars: Record<string, unknown> }) =>
    Object.entries(p.vars).reduce(
      (s, [k, v]) =>
        s.replaceAll(`{${k}}`, typeof v === "string" ? v : String((v as { code: string }).code)),
      words(lang, p.key),
    );
  /** Every text a reader meets on the card (hidden text and spoken attributes too) but a code's own (`data-code`,
   *  `lang="en"`), with AIAIC's own name taken out: what must hold no English word on a Marathi or Hindi screen. */
  const englishOn = (root: Element) => {
    const out: string[] = [];
    const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
    for (let n = walker.nextNode(); n; n = walker.nextNode())
      if ((n.textContent ?? "").trim() && !n.parentElement?.closest('[data-code],[lang="en"]'))
        out.push(...((n.textContent ?? "").match(/[A-Za-z]{2,}/g) ?? []));
    for (const el of root.querySelectorAll("[aria-label],[title],[placeholder]"))
      for (const at of ["aria-label", "title", "placeholder"])
        out.push(...((el.getAttribute(at) ?? "").match(/[A-Za-z]{2,}/g) ?? []));
    return out.filter((w) => w !== "AIAIC");
  };
  /** What the console was given while `run` ran (a number in a log is a number kept). */
  const consoleOf = async (run: () => Promise<void>) => {
    const said: string[] = [];
    const kept = { ...console };
    for (const k of ["log", "info", "warn", "error", "debug"] as const)
      (console as unknown as Record<string, (...a: unknown[]) => void>)[k] = (...a: unknown[]) => {
        said.push(
          a.map((x) => (typeof x === "string" ? x : (JSON.stringify(x) ?? String(x)))).join(" "),
        );
      };
    try {
      await run();
    } finally {
      Object.assign(console, kept);
    }
    return said.join("\n");
  };
  const NUMBER_FORMS = [HER_DIGITS, "99887", "76610", HER_TYPED, "99887 76610"];
  const holdsHerNumber = (s: string) => NUMBER_FORMS.some((n) => s.includes(n));

  // the phone's speech, stood in for (jsdom has none), as her words suite's A-LISTEN tests stand it in
  type Spoken = { text: string; lang: string; voice: unknown };
  const speech = () => {
    const s = {
      spoken: [] as Spoken[],
      cancels: 0,
      getVoices: () => [
        { lang: "en-IN", name: "English (India)" },
        { lang: "mr-IN", name: "Marathi (India)" },
        { lang: "hi-IN", name: "Hindi (India)" },
      ],
      speak: (u: Spoken) => {
        s.spoken.push({ text: u.text, lang: u.lang, voice: u.voice });
      },
      cancel: () => {
        s.cancels += 1;
      },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    };
    class Utterance {
      text: string;
      lang = "";
      voice: unknown = null;
      onend: unknown = null;
      onerror: unknown = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    const g = globalThis as unknown as Record<string, unknown>;
    for (const target of [g, window as unknown as Record<string, unknown>]) {
      target["speechSynthesis"] = s;
      target["SpeechSynthesisUtterance"] = Utterance;
    }
    return s;
  };
  const noSpeech = () => {
    const g = globalThis as unknown as Record<string, unknown>;
    for (const target of [g, window as unknown as Record<string, unknown>]) {
      delete target["speechSynthesis"];
      delete target["SpeechSynthesisUtterance"];
    }
  };
  const fresh = () => {
    aiaic.queue.length = 0;
    aiaic.sent.length = 0;
    scan.read.length = 0;
    records.notices = null;
    asHer();
    noSpeech();
  };

  // ================================================================================== A4-READ

  test("C1 her server passes, field by field and typed, what her pages need from AIAIC's GET /farmer/trade (AIAIC's recordings, contract 17e): contact_path in her language only (its offer, AIAIC's line with its days and hours, the grievance contact, the emergency number, how long a number is kept, the notice with its version and its parts for listening) and each order's contact (state, choice, practice mark, options with why_not codes, her number's last two digits, her call code, the times, the staff's looks, what she may press); nothing else: AIAIC's English, the other languages' texts and the left-out sentence never pass; the buyer's number only while her (A) is live (DERIVED with a test number); a block with no count is unknown, never 0", async () => {
    fresh();
    const PATH_KEYS = [
      "aiaic_line",
      "emergency",
      "grievance",
      "keep_days",
      "lang",
      "line_days",
      "line_hours",
      "max_days",
      "notice",
      "offered",
      "why_not",
    ];
    const NOTICE_KEYS = ["aiaic_arranges", "lang", "parts", "version", "with_buyer"];
    const CONTACT_KEYS = [
      "buyer_business_phone",
      "call_code",
      "can_choose",
      "can_report",
      "can_stop",
      "choice",
      "ended_at",
      "ended_why",
      "given_at",
      "her_number_hint",
      "last_call_at",
      "options",
      "pickup_on",
      "rehearsal",
      "seen_by_staff",
      "state",
      "why_not_choose",
    ];
    for (const name of MINE_NAMES)
      for (const lang of LANGS) {
        const rec = MINE[name];
        const raw = rec.answer["contact_path"] as Record<string, unknown>;
        const mine = server.mineForBrowser(copy(rec.answer), lang);
        const p = mine.contact_path;
        ok(p, `${name} ${lang}: contact_path read`);
        assert.deepEqual(
          Object.keys(p).sort(),
          PATH_KEYS,
          `${name}: contact_path's keys, nothing else`,
        );
        assert.equal(p.lang, lang);
        assert.equal(p.offered, raw["offered"] === true, `${name}: offered as AIAIC says`);
        assert.equal(p.aiaic_line, raw["aiaic_line"] ?? null, `${name}: AIAIC's line`);
        assert.equal(p.emergency, raw["emergency"] ?? null, `${name}: the emergency number`);
        assert.equal(p.keep_days, raw["keep_days"]);
        assert.equal(p.max_days, raw["max_days"]);
        const days = (raw["line_days"] as Record<string, string>)[lang];
        assert.equal(
          p.line_days,
          days === "—" ? null : days,
          `${name}: the line's days in ${lang}`,
        );
        assert.equal(p.grievance, (raw["grievance"] as Record<string, string>)[lang]);
        const n = raw["notice"] as Record<string, Record<string, unknown>>;
        ok(p.notice, `${name}: the notice read`);
        assert.deepEqual(Object.keys(p.notice).sort(), NOTICE_KEYS, `${name}: the notice's keys`);
        assert.equal(p.notice.version, n["version"] as unknown as string);
        assert.equal(
          p.notice.with_buyer,
          n["with_buyer"]?.[lang],
          `${name}: part (A) in ${lang}, whole`,
        );
        assert.equal(
          p.notice.aiaic_arranges,
          n["aiaic_arranges"]?.[lang],
          `${name}: part (B) in ${lang}, whole`,
        );
        assert.deepEqual(
          p.notice.parts,
          n["parts_for_listening"]?.[lang],
          `${name}: the parts for listening in ${lang}`,
        );
        const text = JSON.stringify(p);
        for (const other of LANGS.filter((l) => l !== lang))
          ok(
            !text.includes(String(n["aiaic_arranges"]?.[other]).slice(0, 40)),
            `${name} ${lang}: no ${other} text passes`,
          );
        if (raw["why_not"]) {
          assert.equal(p.why_not, (raw["why_not"] as Record<string, string>)["code"]);
          ok(
            !text.includes((raw["why_not"] as Record<string, string>)["why"] ?? "~"),
            `${name}: AIAIC's English why stays`,
          );
        }
        for (const o of mine.orders) {
          const src = rawOrder(rec, o.order_id)["contact"] as Record<string, unknown>;
          const c = o.contact;
          ok(c, `${name} ${o.order_id}: its contact read`);
          assert.deepEqual(
            Object.keys(c).sort(),
            CONTACT_KEYS,
            `${name}: an order's contact keys, nothing else`,
          );
          assert.equal(c.state, src["state"]);
          assert.equal(c.choice, src["choice"]);
          assert.equal(c.rehearsal, src["rehearsal"] === true);
          for (const opt of ["with_buyer", "aiaic_arranges"] as const) {
            const so = (src["options"] as Record<string, Record<string, unknown>>)[opt]!;
            assert.equal(c.options[opt].offered, so["offered"]);
            assert.equal(
              c.options[opt].why_not,
              (so["why_not"] as Record<string, string> | null)?.["code"] ?? null,
            );
          }
          assert.equal(c.her_number_hint, src["her_number_hint"]);
          assert.equal(c.call_code, src["call_code"]);
          assert.equal(
            c.buyer_business_phone,
            null,
            `${name}: no recording passes a buyer's number`,
          );
          assert.equal(c.can_choose, src["can_choose"]);
          assert.equal(c.can_stop, src["can_stop"]);
          assert.equal(c.can_report, src["can_report"]);
          assert.equal(
            c.why_not_choose,
            (src["why_not_choose"] as Record<string, string> | null)?.["code"] ?? null,
          );
          assert.deepEqual(c.seen_by_staff, src["seen_by_staff"]);
          assert.equal(c.ended_why, src["ended_why"]);
          assert.equal(c.pickup_on, src["pickup_on"]);
          const said = JSON.stringify(c);
          for (const english of [
            src["buyer_number_words"],
            ...Object.values(src["options"] as object).map(
              (x) => (x as { why_not?: { why?: string } }).why_not?.why,
            ),
          ])
            if (typeof english === "string")
              ok(!said.includes(english), `${name}: AIAIC's English stays on her server`);
          ok(
            !said.includes("left out by the recorder"),
            `${name}: the recorder's sentence is no number`,
          );
        }
      }
    // the buyer's business number, only while her (A) is live (DERIVED: the left-out number put back as a test value)
    const a = withBuyerDerived();
    const oa = orderOf(a);
    const readA = server.mineForBrowser(a.answer, "mr").orders.find((o) => o.order_id === oa);
    assert.equal(
      readA?.contact?.buyer_business_phone,
      TEST_BUYER_PHONE,
      "her (A) live: the buyer's number passes",
    );
    const b = copy(MINE.mine_aiaic_waiting);
    const cb = rawOrder(b)["contact"] as Record<string, unknown>;
    cb["buyer_business_phone"] = TEST_BUYER_PHONE;
    const readB = server
      .mineForBrowser(b.answer, "en")
      .orders.find((o) => o.order_id === orderOf(b));
    assert.equal(
      readB?.contact?.buyer_business_phone,
      null,
      "(DERIVED) a buyer's number beside her (B): never passed",
    );
    assert.equal(readB?.contact?.her_number_hint, "10", "her (B): her number's last two digits");
    const ca = rawOrder(a)["contact"] as Record<string, unknown>;
    ca["her_number_hint"] = "10";
    ca["call_code"] = "1234";
    const readA2 = server.mineForBrowser(a.answer, "en").orders.find((o) => o.order_id === oa);
    assert.equal(
      readA2?.contact?.her_number_hint,
      null,
      "(DERIVED) a hint beside her (A): never passed",
    );
    assert.equal(
      readA2?.contact?.call_code,
      null,
      "(DERIVED) a call code beside her (A): never passed",
    );
    delete cb["seen_by_staff"];
    const readC = server
      .mineForBrowser(b.answer, "en")
      .orders.find((o) => o.order_id === orderOf(b));
    assert.equal(readC?.contact?.seen_by_staff, null, "(DERIVED) no count sent: unknown, never 0");
  });

  // ================================================================================== A4-CHOOSE, her server

  test("C2 her server's three presses send AIAIC exactly the bodies AIAIC's recordings took, under her press's key, once: (A) {choice, notice_version, shown_in}; (B) with her ten digits and read_back_confirmed: true; a number without her read-back never leaves her server; (A) never carries one; stop {}; a report by its closed reason; every refusal comes back as AIAIC's code (an option's why_not code; for notice_changed AIAIC's current notice in the language she was shown; too_many_changes as itself, never as AIAIC busy)", async () => {
    fresh();
    const key = "ann-0123456789abcdef01234567";
    const one = async (rec: Recording, run: () => Promise<unknown>) => {
      aiaic.sent.length = 0;
      queue(rec);
      const got = await run();
      assert.equal(aiaic.sent.length, 1, `${rec._recorded.route}: one request`);
      assert.equal(aiaic.sent[0]?.key, key, "under her press's key");
      return got as {
        ok: boolean;
        data?: Record<string, unknown>;
        problem?: { code: string; facts: Record<string, unknown> | null; status: number | null };
      };
    };
    // (A)
    const ca = R("choose_with_buyer");
    const oa = orderOf(ca);
    const bodyA = ca._recorded.request.body as Record<string, unknown>;
    const a = await one(ca, () =>
      server.chooseContact(key, oa, {
        choice: "with_buyer",
        notice_version: String(bodyA["notice_version"]),
        shown_in: bodyA["shown_in"] as Lang,
      }),
    );
    assert.deepEqual(aiaic.sent[0]?.body, bodyA, "(A): the body AIAIC's recording took");
    assert.equal(aiaic.sent[0]?.path, `/farmer/trade/orders/${oa}/contact`);
    assert.deepEqual(a.data, {
      state: "with_buyer",
      choice: "with_buyer",
      given_at: (ca.answer["contact"] as Record<string, string>)["given_at"],
    });
    // (B): her ten digits with her read-back, where the recording says only that a number was sent
    const cbr = R("choose_aiaic_arranges");
    const ob = orderOf(cbr);
    const bodyB = { ...(cbr._recorded.request.body as Record<string, unknown>) };
    ok(bodyB["phone_sent"] === true && !("phone" in bodyB), "the recording never wrote her number");
    const b = await one(cbr, () =>
      server.chooseContact(key, ob, {
        choice: "aiaic_arranges",
        phone: HER_DIGITS,
        read_back_confirmed: true,
        notice_version: String(bodyB["notice_version"]),
        shown_in: bodyB["shown_in"] as Lang,
      }),
    );
    delete bodyB["phone_sent"];
    assert.deepEqual(
      aiaic.sent[0]?.body,
      { ...bodyB, phone: HER_DIGITS },
      "(B): AIAIC's body, her number in it once",
    );
    assert.equal(b.data?.["state"], "aiaic_waiting");
    ok(
      !JSON.stringify(b).includes(HER_DIGITS),
      "AIAIC's answer, as her server passes it, holds no number",
    );
    // a number without her read-back never leaves her server
    aiaic.sent.length = 0;
    const nb = await server.chooseContact(key, ob, {
      choice: "aiaic_arranges",
      phone: HER_DIGITS,
      notice_version: String(bodyB["notice_version"]),
      shown_in: "en",
    });
    assert.equal(aiaic.sent.length, 0, "nothing sent without her read-back");
    ok(!nb.ok && nb.problem.code === "read_back_required", "said as the read-back AIAIC asks for");
    ok(!JSON.stringify(nb).includes(HER_DIGITS), "the refusal holds no number");
    // (A) never carries a number
    queue(ca);
    await server.chooseContact(key, oa, {
      choice: "with_buyer",
      phone: HER_DIGITS,
      read_back_confirmed: true,
      notice_version: String(bodyA["notice_version"]),
      shown_in: "mr",
    });
    ok(!aiaic.sent.some((s) => s.raw.includes(HER_DIGITS)), "(A) sends no number");
    // stop, twice: once something was shared, once nothing
    for (const [name, stopped] of [
      ["stop", true],
      ["stop_nothing_shared", false],
    ] as const) {
      const s = R(name);
      const got = await one(s, () => server.stopSharing(key, orderOf(s)));
      assert.deepEqual(aiaic.sent[0]?.body, {}, "stop: {}");
      assert.deepEqual(got.data, { stopped }, `${name}: AIAIC's answer`);
    }
    // reports
    for (const [name, kept, stoppedSharing] of [
      ["report_buyer_not_answering", true, false],
      ["report_stop_too", true, true],
      ["report_not_kept", false, false],
    ] as const) {
      const r = R(name);
      const body = r._recorded.request.body as {
        reason: string;
        may_speak_to_buyer: boolean;
        stop_sharing?: boolean;
      };
      const got = await one(r, () =>
        server.reportBuyer(key, orderOf(r), {
          reason: body.reason as never,
          may_speak_to_buyer: body.may_speak_to_buyer,
          stop_sharing: body.stop_sharing === true,
        }),
      );
      assert.deepEqual(
        aiaic.sent[0]?.body,
        { ...body, stop_sharing: body.stop_sharing === true },
        `${name}: the body`,
      );
      assert.deepEqual(
        got.data,
        { report_kept: kept, stopped_sharing: stoppedSharing },
        `${name}: AIAIC's answer`,
      );
    }
    // every refusal of her choice, as AIAIC's code
    for (const [name, code] of [
      ["refused_notice_changed", "notice_changed"],
      ["refused_number_required", "number_required"],
      ["refused_not_a_mobile", "phone_not_a_mobile_number"],
      ["refused_no_number_for_this_choice", "no_number_for_this_choice"],
      ["refused_too_many_changes", "too_many_changes"],
      ["refused_with_buyer_not_offered", "with_buyer_not_offered"],
      ["refused_aiaic_not_offered", "aiaic_not_offered"],
      ["refused_order_closed", "order_closed"],
      ["refused_not_configured", "contact_not_configured"],
      ["refused_path_off", "contact_path_off"],
      ["practice_refused_number", "number_on_a_rehearsal"],
    ] as const) {
      const r = R(name);
      const body = r._recorded.request.body as Record<string, unknown>;
      const got = await one(r, () =>
        server.chooseContact(key, orderOf(r), {
          choice: body["choice"] as never,
          ...(body["phone_sent"]
            ? { phone: HER_DIGITS, read_back_confirmed: body["read_back_confirmed"] === true }
            : {}),
          notice_version: String(body["notice_version"]),
          shown_in: (body["shown_in"] as Lang) ?? "en",
        }),
      );
      ok(!got.ok, `${name}: refused`);
      assert.equal(got.problem?.code, code, `${name}: AIAIC's code (status ${r._recorded.status})`);
      assert.equal(got.problem?.status, r._recorded.status);
      ok(!JSON.stringify(got).includes(HER_DIGITS), `${name}: the refusal holds no number`);
      const detail = r.answer["detail"] as Record<string, unknown>;
      if (code === "with_buyer_not_offered" || code === "aiaic_not_offered")
        assert.deepEqual(got.problem?.facts, {
          why_not: (detail["why_not"] as Record<string, string>)["code"],
        });
      else if (code === "notice_changed") {
        const notice = got.problem?.facts?.["notice"] as {
          version: string;
          lang: string;
          aiaic_arranges: string;
        };
        ok(
          notice && typeof notice === "object",
          "notice_changed: AIAIC's current notice comes back with it",
        );
        const sent = detail["notice"] as Record<string, Record<string, string>>;
        assert.equal(
          notice.version,
          sent["version"] as unknown as string,
          "AIAIC's current notice comes back",
        );
        assert.equal(notice.lang, body["shown_in"], "in the language she was shown");
        assert.equal(notice.aiaic_arranges, sent["aiaic_arranges"]?.[String(body["shown_in"])]);
      } else assert.equal(got.problem?.facts, null, `${name}: no other fact passes`);
      ok(
        !JSON.stringify(got).includes(String(detail["message"])),
        `${name}: AIAIC's English sentence stays`,
      );
    }
    // AIAIC's read_back_required (its recording: a number sent without the read-back) is never reached with her number:
    // her server refuses the same way before anything leaves it (above); its words are her card's (C7)
    assert.equal(
      R("refused_read_back_required").answer["detail"] &&
        (R("refused_read_back_required").answer["detail"] as Record<string, string>)["reason_code"],
      "read_back_required",
    );
    // her report while the path is off
    const off = R("report_path_off");
    const got = await one(off, () =>
      server.reportBuyer(key, orderOf(off), {
        reason: "other",
        may_speak_to_buyer: false,
        stop_sharing: false,
      }),
    );
    assert.equal(got.problem?.code, "contact_path_off");
    const wrong = R("refused_reason_not_for_this_choice");
    const got2 = await one(wrong, () =>
      server.reportBuyer(key, orderOf(wrong), {
        reason: "buyer_not_answering",
        may_speak_to_buyer: false,
        stop_sharing: false,
      }),
    );
    assert.equal(got2.problem?.code, "reason_not_for_this_choice");
  });

  // ================================================================================== A4-CHOOSE, her card

  test("C3 on her sale's page, before her choice: the notice in full in her language, both parts as AIAIC wrote them with its reference filled by AIAIC's own rule, its version; Listen reads exactly AIAIC's parts for listening in her language on her phone's own speech, and with no voice says so; the two options as AIAIC offers them, neither chosen for her, their first presses drawn alike (a practice sale's too); Not now closes it and sends nothing (en, mr, hi)", async () => {
    fresh();
    const rec = MINE.mine_none;
    const oid = orderOf(rec);
    const n = rec.answer["contact_path"] as { notice: Record<string, Record<string, unknown>> };
    const ref = K.orderRef(oid);
    ok(ref && /^\d{4} \d{4}$/.test(ref), "AIAIC's reference for the order");
    for (const lang of LANGS) {
      const voices = speech();
      const m = await mount(lang, rec);
      try {
        const choice = tid(m, "aiaic-contact-choice");
        ok(choice, `${lang}: the choice is shown on a sale with nothing chosen`);
        const partA = String(n.notice["with_buyer"]?.[lang])
          .split("{ref}")
          .join(ref ?? "");
        const partB = String(n.notice["aiaic_arranges"]?.[lang])
          .split("{ref}")
          .join(ref ?? "");
        assert.equal(
          tid(m, "aiaic-contact-notice-with_buyer")?.textContent,
          partA,
          `${lang}: part (A) whole`,
        );
        assert.equal(
          tid(m, "aiaic-contact-notice-aiaic_arranges")?.textContent,
          partB,
          `${lang}: part (B) whole, its reference filled`,
        );
        assert.equal(tid(m, "aiaic-contact-notice-with_buyer")?.getAttribute("lang"), lang);
        ok(
          partB.includes(ref ?? "~") && !partB.includes("{ref}"),
          `${lang}: the order's reference in the notice`,
        );
        ok(
          (tid(m, "aiaic-contact-notice-version")?.textContent ?? "").includes(
            String(n.notice["version"]),
          ),
          `${lang}: the notice's version`,
        );
        ok(tid(m, "aiaic-contact-go-with_buyer"), `${lang}: (A)'s press`);
        ok(tid(m, "aiaic-contact-start"), `${lang}: (B)'s first press`);
        // (the check's A4C-05) neither drawn heavier: both first presses carry the same weight
        assert.equal(
          tid(m, "aiaic-contact-go-with_buyer")?.className,
          tid(m, "aiaic-contact-start")?.className,
          `${lang}: both choices' first presses drawn alike (nothing pushed)`,
        );
        ok(
          !m.q("[aria-checked=true],[aria-pressed=true],input:checked"),
          `${lang}: nothing chosen for her`,
        );
        ok(!/recommend/i.test(m.container.innerHTML), `${lang}: nothing recommended`);
        // Listen: AIAIC's parts, filled, in her language, one utterance each
        await tap(tid(m, "aiaic-contact-listen"), "Listen");
        const parts = (n.notice["parts_for_listening"]?.[lang] as string[]).map((p) =>
          p.split("{ref}").join(ref ?? ""),
        );
        assert.deepEqual(
          voices.spoken.map((s) => s.text),
          parts,
          `${lang}: Listen reads AIAIC's parts, nothing else`,
        );
        ok(
          voices.spoken.every((s) => s.lang === app.listen.SPEECH_LANG[lang]),
          `${lang}: in her language`,
        );
        // Not now: closed, nothing sent
        await tap(tid(m, "aiaic-contact-not-now"), "Not now");
        ok(!tid(m, "aiaic-contact-choice"), `${lang}: Not now closes the choice`);
        ok(tid(m, "aiaic-contact-open"), `${lang}: it can be opened again`);
        assert.equal(presses.length, 0, `${lang}: Not now sends nothing`);
        assert.equal(aiaic.sent.length, 0);
      } finally {
        await m.unmount();
      }
    }
    // a practice sale: its two first presses drawn alike too (the check's A4C-05)
    const p = await mount("en", MINE.practice_mine_none);
    try {
      ok(tid(p, "aiaic-contact-go-practice"), "a practice sale's (B) press");
      assert.equal(
        tid(p, "aiaic-contact-go-with_buyer")?.className,
        tid(p, "aiaic-contact-go-practice")?.className,
        "a practice sale's two presses drawn alike",
      );
    } finally {
      await p.unmount();
    }
    // no voice on the phone: no button, and the line that says so
    noSpeech();
    const m = await mount("mr", rec);
    try {
      ok(!tid(m, "aiaic-contact-listen"), "no voice: no Listen");
      ok(
        tid(m, "aiaic-contact-listen-no-voice"),
        "and her line that this phone has no voice for it",
      );
    } finally {
      await m.unmount();
    }
  });

  test("C4 her (A): one press, \"Show me the buyer's number\", sends {choice: with_buyer, notice_version, shown_in: her language} once under its key; AIAIC's answer said; then her card says what AIAIC's records say: the buyer's number (DERIVED test value) as a code with a call link, and that the buyer keeps her number once she calls (en, mr, hi)", async () => {
    fresh();
    const choose = R("choose_with_buyer");
    const after = withBuyerDerived();
    for (const lang of LANGS) {
      aiaic.sent.length = 0;
      const m = await mount(lang, MINE.mine_none, orderOf(choose));
      try {
        queue(choose);
        records.now = after;
        const reads = records.reads;
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press");
        assert.equal(aiaic.sent.length, 1, `${lang}: one request`);
        const sent = aiaic.sent[0]!;
        assert.equal(sent.path, `/farmer/trade/orders/${orderOf(choose)}/contact`);
        assert.deepEqual(
          sent.body,
          {
            choice: "with_buyer",
            notice_version: (choose._recorded.request.body as Record<string, string>)[
              "notice_version"
            ],
            shown_in: lang,
          },
          `${lang}: (A)'s body: the version she was shown and her language`,
        );
        ok(sent.key && app.trade.PRESS_KEY_RE.test(sent.key), `${lang}: under its key`);
        ok(records.reads > reads, `${lang}: her records read again after the press`);
        ok(m.text().includes(words(lang, "aiaic.contact.saved")), `${lang}: AIAIC's answer said`);
        const lines = stateLines(m);
        assert.deepEqual(
          lines.map((l) => l.key),
          ["aiaic.contact.state.with_buyer", "aiaic.contact.buyer_keeps_it"],
        );
        assert.deepEqual(
          lines[0]?.codes,
          [TEST_BUYER_PHONE],
          `${lang}: the buyer's number, a code`,
        );
        assert.equal(
          tid(m, "aiaic-contact-call-buyer")?.getAttribute("href"),
          `tel:${TEST_BUYER_PHONE}`,
        );
        ok(!tid(m, "aiaic-contact-stop"), `${lang}: (A) holds no number of hers to stop`);
        if (lang !== "en")
          assert.deepEqual(englishOn(m.card()!), [], `${lang}: no English on her card`);
      } finally {
        await m.unmount();
      }
    }
  });

  test("C5 her (B): she types her number, Next shows it back in two groups of five, and only \"Yes, give this number to AIAIC\" sends it, once, with read_back_confirmed: true, the notice's version and her language; then the box is empty and her number is nowhere: not in the page, its storage, the query cache (queries and mutations) or anything written to the console; her card then says AIAIC's state: her number's last two digits and her call code as codes, AIAIC's line, the staff's looks, Stop", async () => {
    fresh();
    const choose = R("choose_aiaic_arranges");
    const after = MINE.mine_aiaic_waiting;
    // DERIVED: her (B) sale before her choice (`beforeHerChoice`: AIAIC's recorded none block in its place)
    const before = beforeHerChoice(orderOf(choose));
    for (const lang of ["en", "mr"] as const) {
      aiaic.sent.length = 0;
      const m = await mount(lang, before, orderOf(choose));
      try {
        let logged = "";
        logged = await consoleOf(async () => {
          await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
          const box = tid(m, "aiaic-contact-number") as HTMLInputElement;
          ok(box, "her number box");
          assert.equal(box.type, "tel");
          assert.equal(
            box.getAttribute("autocomplete"),
            "off",
            "the browser asked to remember nothing",
          );
          ok(!box.getAttribute("name") && !box.closest("form"), "a box with no name, in no form");
          await type(box, HER_TYPED);
          ok(!tid(m, "aiaic-contact-give"), "no consent press before her number is shown back");
          await tap(tid(m, "aiaic-contact-next"), "Next");
          assert.equal(aiaic.sent.length, 0, "Next sends nothing");
          assert.equal(
            tid(m, "aiaic-contact-read-back")?.textContent,
            "99887 76610",
            "shown back in two groups of five",
          );
          queue(choose);
          records.now = after;
          await tap(tid(m, "aiaic-contact-give"), "Yes, give this number to AIAIC");
        });
        assert.equal(aiaic.sent.length, 1, `${lang}: one request`);
        assert.deepEqual(
          aiaic.sent[0]?.body,
          {
            choice: "aiaic_arranges",
            notice_version: (choose._recorded.request.body as Record<string, string>)[
              "notice_version"
            ],
            shown_in: lang,
            phone: HER_DIGITS,
            read_back_confirmed: true,
          },
          `${lang}: (B)'s body`,
        );
        // HER NUMBER IS NOWHERE once the answer came
        ok(!tid(m, "aiaic-contact-number"), "the box is gone");
        ok(!holdsHerNumber(m.container.innerHTML), "the page holds no form of her number");
        for (const store of [window.localStorage, window.sessionStorage])
          for (let i = 0; i < store.length; i++) {
            const k = store.key(i) ?? "";
            ok(
              !holdsHerNumber(k + (store.getItem(k) ?? "")),
              "her phone's storage holds no number",
            );
          }
        const cache = JSON.stringify([
          m.qc
            .getQueryCache()
            .getAll()
            .map((q) => [q.queryKey, q.state.data]),
          m.qc
            .getMutationCache()
            .getAll()
            .map((x) => x.state),
        ]);
        ok(!holdsHerNumber(cache), "the query cache holds no number");
        ok(!holdsHerNumber(logged), "nothing written to the console holds her number");
        // AIAIC's state, from its answer
        const lines = stateLines(m);
        assert.deepEqual(
          lines.map((l) => l.key),
          [
            "aiaic.contact.state.aiaic_waiting",
            "aiaic.contact.line",
            "aiaic.contact.call_code",
            "aiaic.contact.seen.none",
          ],
        );
        const c = rawOrder(after)["contact"] as Record<string, string>;
        assert.deepEqual(
          lines[0]?.codes,
          [c["her_number_hint"]],
          "her number's last two digits, a code",
        );
        assert.deepEqual(lines[1]?.codes, ["000000000"], "AIAIC's line, a code");
        assert.deepEqual(lines[2]?.codes, [c["call_code"]], "her call code, a code");
        ok(tid(m, "aiaic-contact-stop"), "Stop, while she shares");
        // opened again, her box is empty: the card did not keep what she typed
        await tap(tid(m, "aiaic-contact-open"), "Change how I am reached");
        await tap(tid(m, "aiaic-contact-start"), "(B)'s first press again");
        assert.equal(
          (tid(m, "aiaic-contact-number") as HTMLInputElement).value,
          "",
          "her box is empty again",
        );
        await tap(tid(m, "aiaic-contact-not-now"), "Not now");
        assert.equal(aiaic.sent.length, 1, "nothing more sent");
      } finally {
        await m.unmount();
      }
    }
  });

  test('C6 her number is checked as AIAIC checks it before it is shown back: a number that is no ten-digit mobile number is said so and nothing is sent; "No, change it" goes back to her box and sends nothing; the consent press never shows before the read-back; "Not now" with her number typed or shown back keeps nothing: opened again, her box is empty', async () => {
    fresh();
    const m = await mount("hi", MINE.mine_none);
    try {
      await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
      const box = tid(m, "aiaic-contact-number") as HTMLInputElement;
      await type(box, "12345");
      await tap(tid(m, "aiaic-contact-next"), "Next");
      ok(tid(m, "aiaic-contact-number-bad"), "said: not a ten-digit mobile number");
      assert.equal(
        tid(m, "aiaic-contact-number-bad")?.textContent,
        words("hi", "aiaic.contact.number_bad"),
      );
      ok(
        !tid(m, "aiaic-contact-read-back") && !tid(m, "aiaic-contact-give"),
        "nothing shown back, no consent press",
      );
      await type(box, HER_TYPED);
      await tap(tid(m, "aiaic-contact-next"), "Next");
      ok(tid(m, "aiaic-contact-give"), "the consent press, after the read-back");
      await tap(tid(m, "aiaic-contact-change-it"), "No, change it");
      ok(tid(m, "aiaic-contact-number") && !tid(m, "aiaic-contact-give"), "back to her box");
      assert.equal(aiaic.sent.length + presses.length, 0, "nothing sent");
      // (the check's A4C-03) "Not now" with her number typed, and again from its read-back: the choice closes, and opened
      // again (by her, or by whoever holds the phone next) her box is empty: the card kept nothing of it
      for (const from of ["her box", "the read-back"] as const) {
        if (from === "the read-back") {
          await tap(tid(m, "aiaic-contact-open"), "the choice opened again");
          await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
          await type(tid(m, "aiaic-contact-number") as HTMLInputElement, HER_TYPED);
          await tap(tid(m, "aiaic-contact-next"), "Next");
          ok(tid(m, "aiaic-contact-read-back"), "her number shown back");
        } else
          assert.equal(
            (tid(m, "aiaic-contact-number") as HTMLInputElement).value,
            HER_TYPED,
            "her number in her box",
          );
        await tap(tid(m, "aiaic-contact-not-now"), `Not now, from ${from}`);
        ok(!tid(m, "aiaic-contact-choice"), `Not now from ${from}: the choice closed`);
        ok(!holdsHerNumber(m.container.innerHTML), `Not now from ${from}: no form of her number`);
        await tap(tid(m, "aiaic-contact-open"), "the choice opened again");
        await tap(tid(m, "aiaic-contact-start"), "(B)'s first press again");
        assert.equal(
          (tid(m, "aiaic-contact-number") as HTMLInputElement).value,
          "",
          `Not now from ${from}: her box is empty when opened again`,
        );
        ok(!tid(m, "aiaic-contact-read-back"), `Not now from ${from}: nothing shown back`);
        if (from === "her box") await tap(tid(m, "aiaic-contact-not-now"), "Not now");
      }
      assert.equal(aiaic.sent.length + presses.length, 0, "nothing sent");
      for (const [typed, digits] of [
        ["+91 99887 76610", HER_DIGITS],
        ["919988776610", HER_DIGITS],
        ["09988776610", HER_DIGITS],
        ["(99887) 76-610", HER_DIGITS],
        ["5988776610", null],
        ["998877661", null],
      ] as const)
        assert.equal(K.mobileDigits(typed), digits, `AIAIC's rule: ${typed}`);
    } finally {
      await m.unmount();
    }
  });

  test("C7 every refusal of her choice is said in her words (en, mr, hi), never as its code or AIAIC's English; notice_changed shows AIAIC's current notice to be read again and nothing is sent again by itself (her next press sends the new version); too_many_changes is said as itself; an option not offered says why", async () => {
    fresh();
    for (const code of K.CONTACT_REFUSALS)
      for (const lang of LANGS) {
        const said = DICTS[lang][`aiaic.contact.refused.${code}`];
        ok(said, `${lang} has words for ${code}`);
        ok(!said.includes(code), `${lang} ${code}: never its code`);
      }
    const changed = R("refused_notice_changed");
    const current = (
      changed.answer["detail"] as Record<string, Record<string, Record<string, string>>>
    )["notice"]!;
    for (const lang of LANGS) {
      aiaic.sent.length = 0;
      // AIAIC's notice as her records held it: an earlier version (DERIVED: the recording's version renamed)
      // DERIVED: her sale before her choice (`beforeHerChoice`), its notice an earlier version AIAIC no longer holds
      const held = beforeHerChoice(orderOf(changed));
      const hn = (held.answer["contact_path"] as Record<string, Record<string, unknown>>)[
        "notice"
      ]!;
      hn["version"] = "ctn-a1b2c3d4e5f6";
      hn["aiaic_arranges"] = {
        en: "Earlier words (order {ref}).",
        mr: "आधीचे शब्द (ऑर्डर {ref}).",
        hi: "पहले के शब्द (ऑर्डर {ref})।",
      };
      const m = await mount(lang, held, orderOf(changed));
      try {
        queue(changed);
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press");
        assert.equal(aiaic.sent.length, 1, `${lang}: one request`);
        assert.equal(
          (aiaic.sent[0]?.body as Record<string, string>)["notice_version"],
          "ctn-a1b2c3d4e5f6",
        );
        const refused = tid(m, "aiaic-contact-refused");
        assert.equal(
          refused?.textContent,
          words(lang, "aiaic.contact.refused.notice_changed"),
          `${lang}: said`,
        );
        const ref = K.orderRef(orderOf(changed)) ?? "";
        assert.equal(
          tid(m, "aiaic-contact-notice-aiaic_arranges")?.textContent,
          String(current["aiaic_arranges"]?.[lang]).split("{ref}").join(ref),
          `${lang}: AIAIC's current notice shown, to be read again`,
        );
        ok(
          (tid(m, "aiaic-contact-notice-version")?.textContent ?? "").includes(
            String(current["version"]),
          ),
          `${lang}: its version`,
        );
        await settle(300);
        assert.equal(aiaic.sent.length, 1, `${lang}: nothing sent again by itself`);
        // her next press sends the version she was shown now
        queue(R("choose_with_buyer"), orderOf(changed));
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press again");
        assert.equal(aiaic.sent.length, 2);
        assert.equal(
          (aiaic.sent[1]?.body as Record<string, string>)["notice_version"],
          current["version"] as unknown as string,
        );
      } finally {
        await m.unmount();
      }
    }
    // too many changes, and an option not offered, said on her card
    for (const lang of LANGS) {
      const busy = R("refused_too_many_changes");
      // DERIVED: her sale before this press (`beforeHerChoice`); AIAIC then refused it, as recorded
      const m = await mount(lang, beforeHerChoice(orderOf(busy)), orderOf(busy));
      try {
        queue(busy);
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press");
        assert.equal(
          tid(m, "aiaic-contact-refused")?.textContent,
          words(lang, "aiaic.contact.refused.too_many_changes"),
        );
        ok(
          !m.text().includes(words(lang, "aiaic.problem.aiaic_busy")),
          `${lang}: never said as AIAIC busy`,
        );
        if (lang !== "en") assert.deepEqual(englishOn(m.card()!), [], `${lang}: no English`);
      } finally {
        await m.unmount();
      }
      const notOffered = R("refused_with_buyer_not_offered");
      // DERIVED: her records said (A) offered (`beforeHerChoice`) and AIAIC refused it at her press, as recorded: her card
      // itself offers no (A) where her records say it is not offered (C8)
      const m2 = await mount(lang, beforeHerChoice(orderOf(notOffered)), orderOf(notOffered));
      try {
        queue(notOffered);
        await tap(tid(m2, "aiaic-contact-go-with_buyer"), "(A)'s press");
        assert.equal(
          tid(m2, "aiaic-contact-refused")?.textContent,
          fill(lang, "aiaic.contact.refused.with_buyer_not_offered", {
            why: words(lang, "aiaic.contact.why_not.buyer_has_no_business_phone"),
          }),
          `${lang}: why (A) is not offered, in her words`,
        );
      } finally {
        await m2.unmount();
      }
    }
  });

  // ================================================================================== A4-STATE

  test("C8 her card says each state from AIAIC's records only (AIAIC's recordings, en, mr, hi): waiting, tried (its day), talking, arranged (the pickup's day), could not reach her, stopped, stopped by her report, a practice sale's (A) and (B) in her words (never AIAIC's English), the path off (no report), a buyer who is a person, (A) not offered with why, a called-off sale (nothing to choose); AIAIC's count of the staff's looks at her number in every state once a look happened, and after her share ended; a practice sale's end in its own words; each of AIAIC's notices of what its team did beside it; no English on a Marathi or Hindi card", async () => {
    fresh();
    const expect: Record<string, string[]> = {
      mine_aiaic_tried: [
        "aiaic.contact.state.aiaic_tried",
        "aiaic.contact.call_code",
        "aiaic.contact.seen.one",
      ],
      mine_aiaic_talking: [
        "aiaic.contact.state.aiaic_talking",
        "aiaic.contact.call_code",
        "aiaic.contact.seen.one",
      ],
      mine_aiaic_arranged: [
        "aiaic.contact.state.aiaic_arranged",
        "aiaic.contact.call_code",
        "aiaic.contact.seen.one",
      ],
      mine_aiaic_gave_up: [
        "aiaic.contact.state.aiaic_gave_up",
        "aiaic.contact.call_code",
        "aiaic.contact.seen.none",
      ],
      // (the check's A4C-02) once her share ended, AIAIC's count of the staff's looks at her number is still said
      mine_ended_she_stopped: ["aiaic.contact.ended.stopped", "aiaic.contact.seen.none"],
      mine_ended_report_stop: ["aiaic.contact.ended.stopped", "aiaic.contact.seen.one"],
      practice_mine_with_buyer: ["aiaic.contact.state.with_buyer_practice"],
      practice_mine_aiaic_arranges: ["aiaic.contact.state.aiaic_practice"],
      mine_path_off: ["aiaic.contact.state.off"],
      mine_consumer: ["aiaic.contact.why_not.buyer_is_a_person"],
      mine_a_not_offered: ["aiaic.contact.state.none"],
      mine_order_closed: [],
    };
    for (const [name, keys] of Object.entries(expect))
      for (const lang of LANGS) {
        const rec = MINE[name as keyof typeof MINE];
        if (name === "mine_aiaic_arranged") records.notices = R("notices");
        const m = await mount(lang, rec);
        try {
          const lines = stateLines(m);
          assert.deepEqual(
            lines.map((l) => l.key),
            keys,
            `${name} ${lang}: its lines`,
          );
          const contact = server
            .mineForBrowser(copy(rec.answer), lang)
            .orders.find((o) => o.order_id === orderOf(rec))!.contact!;
          const path = server.mineForBrowser(copy(rec.answer), lang).contact_path!;
          const parts = K.contactStateParts(contact, path);
          lines.forEach((l, i) =>
            assert.equal(
              l.text,
              sentence(lang, parts[i]!),
              `${name} ${lang}: line ${i} as AIAIC's answer says`,
            ),
          );
          if (name === "mine_aiaic_arranged") {
            ok(
              lines[0]?.text.includes(
                String(
                  rawOrder(rec)["contact"] &&
                    (rawOrder(rec)["contact"] as Record<string, string>)["pickup_on"],
                ),
              ),
              "the pickup's day",
            );
            const notes = tid(m, "aiaic-contact-notices");
            ok(notes, `${lang}: AIAIC's notices of what its team did, beside it`);
            // (the check's A4C-06) every one of the sale's, not only the newest, the newest first
            const rows = (
              R("notices").answer["notifications"] as {
                notification_id: number;
                kind: string;
                body: Record<string, unknown>;
              }[]
            ).filter(
              (r) => r.kind === "trade_contact_action" && r.body["order_id"] === orderOf(rec),
            );
            ok(rows.length >= 2, "AIAIC's recording holds the team's several actions on this sale");
            assert.equal(
              m.container.querySelectorAll('[data-testid="aiaic-contact-notice"]').length,
              rows.length,
              `${lang}: each of the team's actions on this sale`,
            );
          }
          if (name === "mine_path_off")
            ok(!tid(m, "aiaic-contact-report"), "the path off: no report (AIAIC says so)");
          if (name === "mine_order_closed") {
            assert.equal(
              tid(m, "aiaic-contact-why-not-choose")?.textContent,
              words(lang, "aiaic.contact.why_not_choose.order_closed"),
            );
            ok(
              !tid(m, "aiaic-contact-choice") && !tid(m, "aiaic-contact-open"),
              "nothing to choose",
            );
          }
          if (name === "mine_a_not_offered") {
            assert.equal(
              tid(m, "aiaic-contact-why-not-with_buyer")?.textContent,
              words(lang, "aiaic.contact.why_not.buyer_has_no_business_phone"),
            );
            ok(
              !tid(m, "aiaic-contact-go-with_buyer") && tid(m, "aiaic-contact-start"),
              "(A) not offered, (B) offered",
            );
          }
          if (name.startsWith("practice_"))
            ok(
              !m.text().includes("REHEARSAL"),
              "a practice sale in her words, never AIAIC's English",
            );
          if (lang !== "en")
            assert.deepEqual(englishOn(m.card()!), [], `${name} ${lang}: no English on her card`);
          ok(
            !/\b(aiaic_waiting|aiaic_tried|with_buyer|aiaic_arranges|she_stopped|report_stop)\b/.test(
              m.text(),
            ),
            `${name}: never a code on her screen`,
          );
        } finally {
          await m.unmount();
          records.notices = null;
        }
      }
    // THE STAFF'S LOOKS AT HER NUMBER, A LOOK NEVER HIDDEN (the check's A4C-02), and a practice sale's end in its own
    // words (the check's A4C-09): DERIVED in memory from AIAIC's recorded blocks, said here
    const blockOf = (r: Recording) =>
      server.mineForBrowser(copy(r.answer), "en").orders.find((o) => o.order_id === orderOf(r))!
        .contact!;
    const keysOf = (c: ReturnType<typeof blockOf>) =>
      K.contactStateParts(c, null).map((p) => p.key);
    const looked = { count: 2, last_at: "2026-12-03T19:42:35.242930+00:00" };
    // her (A) live after an earlier (B) on the sale that was looked at: the looks are said
    assert.deepEqual(
      keysOf({ ...blockOf(MINE.mine_with_buyer), seen_by_staff: looked }),
      [
        "aiaic.contact.state.with_buyer_no_number",
        "aiaic.contact.buyer_keeps_it",
        "aiaic.contact.seen.many",
      ],
      "(A) live, looks at her number on the sale: said",
    );
    assert.deepEqual(
      keysOf(blockOf(MINE.mine_with_buyer)),
      ["aiaic.contact.state.with_buyer_no_number", "aiaic.contact.buyer_keeps_it"],
      "(A) live, no look: no line of looks (no number of hers held)",
    );
    assert.deepEqual(
      keysOf({ ...blockOf(MINE.mine_ended_she_stopped), seen_by_staff: looked }),
      ["aiaic.contact.ended.stopped", "aiaic.contact.seen.many"],
      "ended, looked at twice: said",
    );
    assert.deepEqual(
      keysOf({ ...blockOf(MINE.mine_ended_she_stopped), seen_by_staff: null }),
      ["aiaic.contact.ended.stopped"],
      "a count AIAIC did not send is unknown: unsaid, never 0",
    );
    const practiceEnded = {
      ...blockOf(MINE.practice_mine_aiaic_arranges),
      state: "ended" as const,
      choice: null,
      her_number_hint: null,
      call_code: null,
      ended_at: "2026-12-03T19:42:31.060184+00:00",
      ended_why: "she_stopped",
      can_stop: false,
      seen_by_staff: looked,
    };
    assert.deepEqual(
      keysOf(practiceEnded),
      ["aiaic.contact.ended.practice"],
      "a practice sale's end: its own line, never a number's, never looks",
    );
    for (const lang of LANGS)
      ok(
        !/delet|हटव|काढून|मिटा/.test(words(lang, "aiaic.contact.ended.practice")),
        `${lang}: a practice sale's end says nothing deleted`,
      );
  });

  // ================================================================================== A4-STOP

  test('C9 "Stop sharing my number" is shown on every record AIAIC says she may stop (a practice (B) too), one press sends {} once under its key with nothing asked first, and AIAIC\'s answer is said: stopped, or nothing shared, or on a practice sale that no number was kept; it is never shown where AIAIC holds nothing of hers to stop; it stays shown and pressable with the choice open and while a choice press is on its way', async () => {
    fresh();
    for (const name of MINE_NAMES) {
      const rec = MINE[name];
      const c = server
        .mineForBrowser(copy(rec.answer), "en")
        .orders.find((o) => o.order_id === orderOf(rec))!.contact!;
      const m = await mount("en", rec);
      try {
        assert.equal(
          Boolean(tid(m, "aiaic-contact-stop")),
          c.can_stop,
          `${name}: Stop shown exactly where AIAIC says she may stop`,
        );
      } finally {
        await m.unmount();
      }
    }
    for (const lang of LANGS)
      for (const [name, key] of [
        ["stop", "aiaic.contact.stopped"],
        ["stop_nothing_shared", "aiaic.contact.not_sharing"],
      ] as const) {
        aiaic.sent.length = 0;
        const answer = R(name);
        const m = await mount(lang, MINE.mine_aiaic_gave_up, orderOf(answer));
        try {
          queue(answer);
          records.now = MINE.mine_ended_she_stopped;
          await tap(tid(m, "aiaic-contact-stop"), "Stop sharing my number");
          assert.equal(
            aiaic.sent.length,
            1,
            `${lang}: one press, one request, nothing asked first`,
          );
          assert.equal(aiaic.sent[0]?.path, `/farmer/trade/orders/${orderOf(answer)}/contact/stop`);
          assert.deepEqual(aiaic.sent[0]?.body, {});
          ok(aiaic.sent[0]?.key && app.trade.PRESS_KEY_RE.test(aiaic.sent[0].key), "under its key");
          ok(m.text().includes(words(lang, key)), `${lang} ${name}: AIAIC's answer said`);
          assert.deepEqual(
            stateLines(m).map((l) => l.key),
            ["aiaic.contact.ended.stopped", "aiaic.contact.seen.none"],
            "then AIAIC's records (the staff's looks at her number still said: A4C-02)",
          );
        } finally {
          await m.unmount();
        }
      }
    // (the check's A4C-03) STOP STAYS IN REACH: on her live (B) with "Change how I am reached" open, and while a choice
    // press is on its way (its answer held), Stop is shown and pressable, and its one press goes at once
    const live = MINE.mine_aiaic_waiting;
    const oid = orderOf(live);
    const m = await mount("en", live);
    let release: () => void = () => undefined;
    try {
      await tap(tid(m, "aiaic-contact-open"), "Change how I am reached");
      ok(tid(m, "aiaic-contact-choice"), "the choice is open on her live (B)");
      const stopNow = () => tid(m, "aiaic-contact-stop") as HTMLButtonElement | null;
      ok(stopNow(), "Stop is shown while the choice is open");
      ok(!stopNow()?.disabled, "and pressable");
      aiaic.sent.length = 0;
      const held = new Promise<void>((done) => {
        release = () => done();
      });
      aiaic.queue.push({
        method: "POST",
        path: `/farmer/trade/orders/${oid}/contact`,
        status: R("choose_with_buyer")._recorded.status,
        body: R("choose_with_buyer").answer,
        hold: held,
      });
      await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press, its answer held on its way");
      ok(
        aiaic.sent.some((s) => s.path === `/farmer/trade/orders/${oid}/contact`),
        "the choice press is on its way",
      );
      ok(stopNow(), "Stop is shown while a choice press is on its way");
      ok(!stopNow()?.disabled, "and never held by that press");
      queue(R("stop"), oid);
      await tap(stopNow(), "Stop sharing my number, the choice press still on its way");
      assert.deepEqual(
        aiaic.sent.map((s) => s.path),
        [`/farmer/trade/orders/${oid}/contact`, `/farmer/trade/orders/${oid}/contact/stop`],
        "her Stop went at once, beside the choice press still on its way",
      );
      release();
      await settle(200);
    } finally {
      release();
      await m.unmount();
    }
    // (the check's A4C-09) on a practice sale's (B), Stop says what is true: AIAIC kept no number, nothing was deleted
    const practice = MINE.practice_mine_aiaic_arranges;
    for (const lang of LANGS) {
      aiaic.sent.length = 0;
      const pm = await mount(lang, practice);
      try {
        ok(tid(pm, "aiaic-contact-stop"), `${lang}: Stop on a practice (B), as AIAIC offers it`);
        queue(R("stop"), orderOf(practice));
        await tap(tid(pm, "aiaic-contact-stop"), "Stop on a practice sale");
        assert.equal(aiaic.sent.length, 1, `${lang}: one request`);
        const said = tid(pm, "aiaic-contact-said")?.textContent ?? "";
        assert.equal(
          said,
          words(lang, "aiaic.contact.stopped_practice"),
          `${lang}: a practice sale's stop in its own words`,
        );
        ok(
          !said.includes(words(lang, "aiaic.contact.stopped")),
          `${lang}: never "AIAIC has deleted it" of a number it never held`,
        );
      } finally {
        await pm.unmount();
      }
    }
  });

  // ================================================================================== A4-REPORT

  test("C10 \"Report the buyer\": AIAIC's closed reasons only (\"the buyer's number does not answer\" only while her (A) is live), no box to type in, her own answer whether AIAIC may speak to the buyer with nothing chosen first, whether to stop sharing too (only while she shares); Send waits for both answers; one request with exactly {reason, may_speak_to_buyer, stop_sharing}; AIAIC's answer said (kept, not kept, stopped too) with the danger line and AIAIC's emergency number as a code", async () => {
    fresh();
    // under (A) (DERIVED test number): every reason; under (B): all but buyer_not_answering
    for (const [rec, expected] of [
      [withBuyerDerived(), [...K.REPORT_REASONS]],
      [MINE.mine_aiaic_waiting, K.REPORT_REASONS.filter((r) => r !== "buyer_not_answering")],
    ] as const) {
      const m = await mount("en", rec);
      try {
        await tap(tid(m, "aiaic-contact-report"), "Report the buyer");
        const form = tid(m, "aiaic-contact-report-form")!;
        const reasons = [
          ...form.querySelectorAll('input[type="radio"][data-testid^="aiaic-contact-reason-"]'),
        ].map((e) => (e as HTMLInputElement).value);
        assert.deepEqual(reasons, expected, "AIAIC's closed reasons, in its order");
        ok(
          !form.querySelector("textarea, input[type=text], input:not([type]), [contenteditable]"),
          "no box to type in",
        );
        ok(!form.querySelector("input:checked"), "nothing chosen for her");
        assert.equal(
          (tid(m, "aiaic-contact-report-send") as HTMLButtonElement).disabled,
          true,
          "Send waits for her answers",
        );
        assert.deepEqual(englishOn(form).length >= 0, true);
      } finally {
        await m.unmount();
      }
    }
    for (const lang of LANGS) {
      aiaic.sent.length = 0;
      const answer = R("report_stop_too");
      const m = await mount(lang, MINE.mine_aiaic_arranged, orderOf(answer));
      try {
        await tap(tid(m, "aiaic-contact-report"), "Report the buyer");
        ok(
          (tid(m, "aiaic-contact-danger")?.textContent ?? "").includes("000"),
          `${lang}: the danger line, AIAIC's emergency number`,
        );
        assert.deepEqual(
          [...tid(m, "aiaic-contact-danger")!.querySelectorAll("[data-code]")].map(
            (e) => e.textContent,
          ),
          ["000"],
        );
        await tap(tid(m, "aiaic-contact-reason-calls_too_often"), "a reason");
        assert.equal(
          (tid(m, "aiaic-contact-report-send") as HTMLButtonElement).disabled,
          true,
          "Send still waits",
        );
        await tap(tid(m, "aiaic-contact-speak-speak"), "Yes: AIAIC may speak to this buyer");
        await tap(tid(m, "aiaic-contact-stop-too"), "Also stop sharing my number");
        queue(answer);
        records.now = MINE.mine_ended_report_stop;
        await tap(tid(m, "aiaic-contact-report-send"), "Send the report");
        assert.equal(aiaic.sent.length, 1, `${lang}: one request`);
        assert.deepEqual(
          aiaic.sent[0]?.body,
          answer._recorded.request.body,
          `${lang}: exactly the reason and her two answers`,
        );
        for (const k of ["aiaic.contact.report.done", "aiaic.contact.report.stopped_too"])
          ok(m.text().includes(words(lang, k)), `${lang}: said: ${k}`);
        ok(
          !m.text().includes(words(lang, "aiaic.contact.report.done_keep_only")),
          "she let AIAIC speak to the buyer",
        );
        ok(tid(m, "aiaic-contact-danger"), `${lang}: the danger line after her report too`);
      } finally {
        await m.unmount();
      }
    }
    // a report over the day's limit: not kept, said so
    const over = R("report_not_kept");
    const m = await mount("mr", withBuyerDerived(), orderOf(over));
    try {
      await tap(tid(m, "aiaic-contact-report"), "Report the buyer");
      await tap(tid(m, "aiaic-contact-reason-abuse_or_threat"), "a reason");
      await tap(tid(m, "aiaic-contact-speak-speak"), "may speak");
      queue(over);
      await tap(tid(m, "aiaic-contact-report-send"), "Send the report");
      ok(m.text().includes(words("mr", "aiaic.contact.report.not_kept")), "not kept: said");
      ok(!m.text().includes(words("mr", "aiaic.contact.report.done")), "never said as kept");
    } finally {
      await m.unmount();
    }
  });

  // ================================================================================== A4-NUMBER

  test("C11 her number is held to one request by construction: the press is a POST server function (its payload in the body, never an address), its validator strict (her ten digits or nothing, no other field) and its refusals never say what was typed; her server sends it only with her read-back and nothing it logs holds it; no recording of hers holds a ten-digit run or a test number", async () => {
    fresh();
    const fnsText = fs.readFileSync(
      path.join(APP_DIR, "src", "lib", "aiaic-trade.functions.ts"),
      "utf-8",
    );
    ok(
      /export const chooseMyContact = createServerFn\(\{ method: "POST" \}\)/.test(fnsText),
      "her choice is a POST server function",
    );
    ok(
      /export const stopSharingMyNumber = createServerFn\(\{ method: "POST" \}\)/.test(fnsText),
      "her stop: POST",
    );
    ok(
      /export const reportMyBuyer = createServerFn\(\{ method: "POST" \}\)/.test(fnsText),
      "her report: POST",
    );
    const base = {
      key: "ann-0123456789abcdef01234567",
      order_id: "ord_0123456789abcdef0123",
      choice: "aiaic_arranges",
      read_back_confirmed: true,
      notice_version: "ctn-1fc1ac2646e4",
      shown_in: "mr",
    };
    const valid = await shared.inProcess(
      app.fns.chooseMyContact,
      { ...base, phone: HER_DIGITS },
      "validator",
    );
    assert.equal((valid as Record<string, string>)["phone"], HER_DIGITS, "her ten digits pass");
    for (const [what, data] of [
      ["typed as she typed it", { ...base, phone: HER_TYPED }],
      ["eleven digits", { ...base, phone: `${HER_DIGITS}1` }],
      ["another field beside it", { ...base, phone: HER_DIGITS, note: "x" }],
      ["a read-back that is not true", { ...base, phone: HER_DIGITS, read_back_confirmed: false }],
    ] as const) {
      let error = "";
      try {
        await shared.inProcess(app.fns.chooseMyContact, data, "validator");
      } catch (e) {
        error = e instanceof Error ? `${e.message}\n${e.stack ?? ""}` : String(e);
      }
      ok(error, `refused: ${what}`);
      ok(!holdsHerNumber(error), `its refusal does not say what was typed: ${what}`);
    }
    // her server: the request and nothing logged
    const choose = R("choose_aiaic_arranges");
    queue(choose);
    const logged = await consoleOf(async () => {
      await server.chooseContact("ann-0123456789abcdef01234567", orderOf(choose), {
        choice: "aiaic_arranges",
        phone: HER_DIGITS,
        read_back_confirmed: true,
        notice_version: "ctn-1fc1ac2646e4",
        shown_in: "mr",
      });
    });
    ok(!holdsHerNumber(logged), "nothing her server logs holds her number");
    ok(
      aiaic.sent.length === 1 && !aiaic.sent[0]!.raw.split(" ")[0]!.includes(HER_DIGITS),
      "never in an address",
    );
    // her recordings
    const TEN = /(?<![0-9a-f])[0-9]{10,}(?![0-9a-f])/;
    const files = fs.readdirSync(FIXTURES).filter((f) => f.startsWith("contact_"));
    ok(files.length >= 42, `her contact recordings (${files.length})`);
    for (const f of files) {
      const text = fs.readFileSync(path.join(FIXTURES, f), "utf-8");
      ok(!TEN.test(text), `${f}: no ten-digit run`);
      for (const n of [HER_DIGITS, "99887", "76610", "2266554433", "22665", "54433"])
        ok(!new RegExp(`(?<![0-9a-f])${n}(?![0-9a-f])`).test(text), `${f}: no test number`);
    }
  });

  // ================================================================================== A4-WORDS

  test("C12 every word of her contact card is in en, mr and hi, and no English word sits in a Marathi or Hindi line (AIAIC's name, and slots, aside); no line speaks of a server; her card's numbers and AIAIC's line are drawn as codes (lang=en, translate=no)", async () => {
    fresh();
    const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("aiaic.contact."));
    ok(keys.length >= 100, `her contact words (${keys.length})`);
    for (const k of keys)
      for (const lang of ["mr", "hi"] as const) {
        const v = DICTS[lang][k];
        ok(v, `${lang} has ${k}`);
        const latin = (v.replace(/\{[a-z_]+\}/g, "").match(/[A-Za-z]{2,}/g) ?? []).filter(
          (w) => w !== "AIAIC",
        );
        assert.deepEqual(latin, [], `${lang} ${k}: no English word`);
      }
    // (the check's A4C-08) her words, never an operator's: no line of her card speaks of a server
    const SERVER: Record<Lang, RegExp> = { en: /\bserver\b/i, mr: /सर्व्हर/, hi: /सर्वर/ };
    for (const k of keys)
      for (const lang of LANGS)
        ok(!SERVER[lang].test(DICTS[lang][k] ?? ""), `${lang} ${k}: no word of a server`);
    for (const part of K.contactStateParts(
      server
        .mineForBrowser(copy(MINE.mine_aiaic_waiting.answer), "hi")
        .orders.find((o) => o.order_id === orderOf(MINE.mine_aiaic_waiting))!.contact!,
      server.mineForBrowser(copy(MINE.mine_aiaic_waiting.answer), "hi").contact_path!,
    ))
      for (const v of Object.values(part.vars))
        if (typeof v === "string")
          ok(!/[A-Za-z]{2,}/.test(v), `${part.key}: a slot of words in her language`);
    const m = await mount("hi", MINE.mine_aiaic_waiting);
    try {
      for (const code of m.container.querySelectorAll("[data-code]")) {
        assert.equal(code.getAttribute("lang"), "en", "a code is marked as such");
        assert.equal(code.getAttribute("translate"), "no", "and never translated");
      }
    } finally {
      await m.unmount();
    }
  });

  // ================================================================================== distress first

  test("C14 her number box is heard first: words typed in it (AIAIC's own crisis phrases, en, mr, hi) are read by the page's crisis reader before anything else, her digits of any script (Devanagari's too) taken out so that no number is ever sent to be read; a crisis raises AIAIC's card to the page (its helplines, the card alone) and nothing is sent to the contact route; a plain mistyped number is never sent to be read", async () => {
    fresh();
    const helplines = (
      (scan.crisis as { talk_to_someone?: { phone: string }[] }).talk_to_someone ?? []
    ).map((x) => x.phone);
    ok(helplines.length > 0, "AIAIC's recorded crisis answer names its helplines");
    const before = beforeHerChoice(orderOf(R("choose_aiaic_arranges")));
    for (const [lang, phrase] of [
      ["en", shared.CRISIS_EN],
      ["mr", shared.CRISIS_MR],
      ["hi", shared.CRISIS_HI],
    ] as const) {
      scan.read.length = 0;
      const m = await mount(lang, before);
      try {
        await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
        await type(tid(m, "aiaic-contact-number") as HTMLInputElement, `${HER_DIGITS} ${phrase}`);
        await tap(tid(m, "aiaic-contact-next"), "Next");
        assert.deepEqual(
          scan.read,
          [phrase],
          `${lang}: her words read first, her digits taken out`,
        );
        ok(!tid(m, "aiaic-contact"), `${lang}: the page shows AIAIC's crisis card alone`);
        for (const phone of helplines)
          ok(m.text().includes(phone), `${lang}: AIAIC's helpline ${phone}`);
        assert.equal(aiaic.sent.length, 0, `${lang}: nothing sent to the contact route`);
      } finally {
        await m.unmount();
      }
    }
    // (the check's A4C-04) her number typed in Devanagari digits (a Marathi or Hindi keyboard's number row) beside words:
    // every digit of any script is taken out before the words are read; a crisis still raises AIAIC's card, and words
    // that are none ask her to check her number (AIAIC's own number rule takes the digits 0-9 only)
    const devanagari = (s: string) =>
      s.replace(/[0-9]/g, (d) => String.fromCharCode(0x0966 + Number(d)));
    for (const [lang, typed, read, crisis] of [
      ["mr", `माझा नंबर ${devanagari(HER_DIGITS)}`, "माझा नंबर", false],
      ["mr", `${devanagari(HER_DIGITS)} ${shared.CRISIS_MR}`, shared.CRISIS_MR, true],
      ["hi", `${devanagari(HER_DIGITS)} ${shared.CRISIS_HI}`, shared.CRISIS_HI, true],
    ] as const) {
      scan.read.length = 0;
      const d = await mount(lang, before);
      try {
        await tap(tid(d, "aiaic-contact-start"), "(B)'s first press");
        await type(tid(d, "aiaic-contact-number") as HTMLInputElement, typed);
        await tap(tid(d, "aiaic-contact-next"), "Next");
        assert.deepEqual(
          scan.read,
          [read],
          `${lang}: her words read, her Devanagari digits taken out`,
        );
        ok(
          scan.read.every((text) => !/\p{N}/u.test(text)),
          `${lang}: no digit of any script sent to be read`,
        );
        if (crisis) ok(!tid(d, "aiaic-contact"), `${lang}: a crisis: AIAIC's card alone`);
        else ok(tid(d, "aiaic-contact-number-bad"), `${lang}: asked to check her number`);
        assert.equal(aiaic.sent.length, 0, `${lang}: nothing sent to the contact route`);
      } finally {
        await d.unmount();
      }
    }
    // a mistyped number holds no words: nothing is read, and she is asked to check it
    scan.read.length = 0;
    const m = await mount("en", before);
    try {
      await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
      await type(tid(m, "aiaic-contact-number") as HTMLInputElement, "99887-766");
      await tap(tid(m, "aiaic-contact-next"), "Next");
      assert.deepEqual(scan.read, [], "a number is never sent to be read");
      ok(tid(m, "aiaic-contact-number-bad"), "she is asked to check it");
    } finally {
      await m.unmount();
    }
  });

  // ================================================================================== A4-UNAVAILABLE

  const SAID_UNCHANGED: Record<Lang, string> = {
    en: "Nothing was changed.",
    mr: "काहीही बदलले नाही.",
    hi: "कुछ भी नहीं बदला।",
  };
  const NOT_KNOWN: Record<Lang, string> = { en: "not known", mr: "माहीत नाही", hi: "पता नहीं" };

  test("C15 a press whose answer did not come back is never said as \"Nothing was changed\" (lane A4, A4-UNAVAILABLE): her server's write lost on its way, met by a proxy's error page, or answered 5xx with no reason of AIAIC's, and her browser's press lost before her server, are each `aiaic_answer_lost`, whose words (en, mr, hi) say it is not known whether it reached AIAIC and to look at the page again; its key is kept (nothing landed); AIAIC's own refusal before any change keeps its own code; a timed-out write keeps its own words; a read lost is still AIAIC not answering, and nothing changed (true of a read)", async () => {
    fresh();
    const key = "ann-0123456789abcdef01234567";
    const choose = R("choose_with_buyer");
    const oid = orderOf(choose);
    const route = `/farmer/trade/orders/${oid}/contact`;
    const body = {
      choice: "with_buyer" as const,
      notice_version: "ctn-1fc1ac2646e4",
      shown_in: "en" as const,
    };
    const lostWrite = async (q: Partial<Queued>) => {
      aiaic.queue.push({ method: "POST", path: route, status: 502, body: null, ...q });
      return server.chooseContact(key, oid, body);
    };
    for (const [how, q] of [
      ["lost on its way", { throws: true }],
      ["a proxy's error page", { status: 502, text: "<html><body>502 Bad Gateway</body></html>" }],
      [
        "a 5xx with no reason of AIAIC's",
        { status: 500, body: { detail: "Internal Server Error" } },
      ],
    ] as const) {
      const r = await lostWrite(q);
      ok(
        !r.ok && r.problem.code === "aiaic_answer_lost",
        `a write ${how}: its answer lost, never "nothing was changed"`,
      );
      ok(!app.trade.answerLanded(r), `a write ${how}: nothing landed, the press keeps its key`);
    }
    const own = await lostWrite({
      status: 503,
      body: { detail: { reason_code: "database_unavailable", message: "AIAIC's own refusal" } },
    });
    ok(
      !own.ok && own.problem.code === "database_unavailable",
      "AIAIC's own refusal keeps its own code",
    );
    aiaic.queue.push({ method: "GET", path: "/farmer/trade", status: 0, body: null, throws: true });
    const read = await server.getMine("en");
    ok(
      !read.ok && read.problem.code === "aiaic_unavailable",
      "a read lost: AIAIC not answering, as before",
    );
    const press = await app.trade.pressed(() => Promise.reject(new TypeError("Failed to fetch")));
    ok(
      !press.ok && press.problem.code === "aiaic_answer_lost",
      "her browser's press lost before her server",
    );
    ok(!app.trade.answerLanded(press), "its key kept");
    assert.equal(app.trade.lostCallCode(), "aiaic_unavailable", "a read's lost call, by default");
    assert.equal(app.trade.lostCallCode("press"), "aiaic_answer_lost", "a press's");
    ok(app.trade.APP_PROBLEMS.includes("aiaic_answer_lost"), "one of this app's own codes");
    for (const lang of LANGS) {
      const lost = words(lang, "aiaic.problem.aiaic_answer_lost");
      ok(lost !== "aiaic.problem.aiaic_answer_lost", `${lang}: her words for it`);
      ok(!lost.includes(SAID_UNCHANGED[lang]), `${lang}: never "Nothing was changed"`);
      ok(lost.includes(NOT_KNOWN[lang]), `${lang}: it says it is not known`);
      ok(
        words(lang, "aiaic.problem.aiaic_unavailable").includes(SAID_UNCHANGED[lang]),
        `${lang}: a read's line keeps it`,
      );
      if (lang !== "en")
        ok(!/[A-Za-z]{2,}/.test(lost.replace(/AIAIC/g, "")), `${lang}: no English word`);
    }
  });

  test('C16 on her card, her press whose answer did not come back is said in those words, never "Nothing was changed" (en, mr, hi), and her same press goes again with its same key', async () => {
    fresh();
    const choose = R("choose_with_buyer");
    const oid = orderOf(choose);
    for (const lang of LANGS) {
      aiaic.sent.length = 0;
      const m = await mount(lang, beforeHerChoice(oid), oid);
      try {
        aiaic.queue.push({
          method: "POST",
          path: `/farmer/trade/orders/${oid}/contact`,
          status: 0,
          body: null,
          throws: true,
        });
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press");
        const text = m.card()?.textContent ?? "";
        ok(
          text.includes(words(lang, "aiaic.problem.aiaic_answer_lost")),
          `${lang}: said as an answer that did not come back`,
        );
        ok(!text.includes(SAID_UNCHANGED[lang]), `${lang}: never "Nothing was changed"`);
        queue(choose);
        await tap(tid(m, "aiaic-contact-go-with_buyer"), "(A)'s press again");
        assert.equal(aiaic.sent.length, 2, `${lang}: her press, then the same press again`);
        assert.equal(aiaic.sent[1]?.key, aiaic.sent[0]?.key, `${lang}: with its same key`);
      } finally {
        await m.unmount();
      }
      // her press lost before her server (the server function's own call fails on its way): the same words
      const m2 = await mount(lang, beforeHerChoice(oid), oid);
      try {
        records.lostOnItsWay = true;
        await tap(tid(m2, "aiaic-contact-go-with_buyer"), "(A)'s press, her server not reached");
        const text = m2.card()?.textContent ?? "";
        ok(
          text.includes(words(lang, "aiaic.problem.aiaic_answer_lost")),
          `${lang}: her server not reached: the same words`,
        );
        ok(!text.includes(SAID_UNCHANGED[lang]), `${lang}: never "Nothing was changed"`);
      } finally {
        records.lostOnItsWay = false;
        await m2.unmount();
      }
    }
  });

  // ================================================================================== a press's key (A4C-01)

  /** A second mobile number for her (B), typed as she would: AIAIC's own tests' value `9000000000`, no person's. */
  const OTHER_TYPED = "90000 00000";
  const OTHER_DIGITS = "9000000000";

  test("C17 a press that carries her number goes under a new key every time (the design's 3.6; the check's A4C-01): after her (B)'s answer did not come back, her (B) with another number, or with the same one, is a new request under a new key, so AIAIC never answers it with her earlier press (its replay keeps no number) and the card's \"Your choice reached AIAIC\" is AIAIC's answer to the number she gave; a kept key goes again only with its own press and only as the next one: a lost Stop goes again under its key, but never after another press; a lost (A)'s key never goes with another choice", async () => {
    fresh();
    const choose = R("choose_aiaic_arranges");
    const oid = orderOf(choose);
    const route = `/farmer/trade/orders/${oid}/contact`;
    const keysTo = (p: string) => aiaic.sent.filter((s) => s.path === p).map((s) => s.key);
    /** Her (B): her number typed, read back, and given; AIAIC's answer queued (`lost`: none comes back). */
    const giveB = async (m: Mounted, typed: string, lost: boolean) => {
      await tap(tid(m, "aiaic-contact-start"), "(B)'s first press");
      await type(tid(m, "aiaic-contact-number") as HTMLInputElement, typed);
      await tap(tid(m, "aiaic-contact-next"), "Next");
      if (lost)
        aiaic.queue.push({ method: "POST", path: route, status: 0, body: null, throws: true });
      else queue(choose);
      await tap(tid(m, "aiaic-contact-give"), "Yes, give this number to AIAIC");
    };
    // (B) lost, then (B) with ANOTHER number: two requests, two keys, each with the number she gave
    for (const [again, digits] of [
      [OTHER_TYPED, OTHER_DIGITS],
      [HER_TYPED, HER_DIGITS],
    ] as const) {
      aiaic.sent.length = 0;
      const m = await mount("en", beforeHerChoice(oid), oid);
      try {
        await giveB(m, HER_TYPED, true);
        ok(
          m.text().includes(words("en", "aiaic.problem.aiaic_answer_lost")),
          "her (B)'s answer did not come back: said so",
        );
        ok(tid(m, "aiaic-contact-choice"), "the choice is still open, her box empty");
        records.now = MINE.mine_aiaic_waiting;
        await giveB(m, again, false);
        const keys = keysTo(route);
        assert.equal(keys.length, 2, `${digits}: her (B), then her (B) again`);
        ok(
          keys.every((k) => k && app.trade.PRESS_KEY_RE.test(k)),
          "each under a key",
        );
        ok(
          keys[0] !== keys[1],
          `${digits}: her (B) again goes under a NEW key, never the lost one's`,
        );
        assert.deepEqual(
          aiaic.sent.map((s) => (s.body as Record<string, unknown>)["phone"]),
          [HER_DIGITS, digits],
          "each request with the number she gave then",
        );
        ok(
          m.text().includes(words("en", "aiaic.contact.saved")),
          "AIAIC's answer to that press said",
        );
      } finally {
        await m.unmount();
      }
    }
    // a lost Stop goes again under its key as the next press; after another press, never
    const live = MINE.mine_aiaic_waiting;
    const stopRoute = `${route}/stop`;
    aiaic.sent.length = 0;
    const m = await mount("en", live);
    try {
      for (let i = 0; i < 2; i++) {
        aiaic.queue.push({ method: "POST", path: stopRoute, status: 0, body: null, throws: true });
        await tap(tid(m, "aiaic-contact-stop"), "Stop, its answer lost");
      }
      await tap(tid(m, "aiaic-contact-open"), "Change how I am reached");
      await giveB(m, HER_TYPED, false);
      queue(R("stop"), oid);
      await tap(tid(m, "aiaic-contact-stop"), "Stop, after her (B) again");
      const keys = keysTo(stopRoute);
      assert.equal(keys.length, 3, "three Stop requests");
      assert.equal(keys[1], keys[0], "the same Stop sent next goes under its same key");
      ok(
        keys[2] !== keys[0],
        "after another press, Stop goes under a new key (never replays the lost one)",
      );
    } finally {
      await m.unmount();
    }
    // a lost (A)'s key never goes with another choice
    const a = R("choose_with_buyer");
    const aid = orderOf(a);
    aiaic.sent.length = 0;
    const m3 = await mount("en", beforeHerChoice(aid), aid);
    try {
      aiaic.queue.push({
        method: "POST",
        path: `/farmer/trade/orders/${aid}/contact`,
        status: 0,
        body: null,
        throws: true,
      });
      await tap(tid(m3, "aiaic-contact-go-with_buyer"), "(A), its answer lost");
      queue(choose, aid);
      await tap(tid(m3, "aiaic-contact-start"), "(B)'s first press");
      await type(tid(m3, "aiaic-contact-number") as HTMLInputElement, HER_TYPED);
      await tap(tid(m3, "aiaic-contact-next"), "Next");
      await tap(tid(m3, "aiaic-contact-give"), "Yes, give this number to AIAIC");
      const keys = keysTo(`/farmer/trade/orders/${aid}/contact`);
      assert.equal(keys.length, 2, "(A), then (B)");
      ok(keys[0] !== keys[1], "another choice never goes under the lost (A)'s key");
    } finally {
      await m3.unmount();
    }
  });

  // ================================================================================== the team's notices (A4C-06)

  test("C18 AIAIC's notices of what its team did stay beside her card (the check's A4C-06): her server keeps each of the sale's, read ones too and ones read with newer news of the sale, as no news (never on her news strip); her card shows each once, the newest first, with its day, as recorded, once read, and after newer news of the sale (AIAIC's recorded notices; the read marks and the newer notice DERIVED in memory, said here)", async () => {
    fresh();
    const acct = await import("../src/lib/aiaic-account");
    const rec = R("notices");
    const oid = orderOf(rec);
    type Row = {
      notification_id: number;
      kind: string;
      read_at: string | null;
      created_at: string;
      body: Record<string, unknown>;
    };
    const rows = rec.answer["notifications"] as Row[];
    const team = rows.filter(
      (r) => r.kind === "trade_contact_action" && r.body["order_id"] === oid,
    );
    ok(team.length >= 2, "AIAIC's recording holds the team's several actions on this sale");
    const said = (lang: Lang) =>
      [...team]
        .sort((x, y) => Date.parse(y.created_at) - Date.parse(x.created_at))
        .map(
          (r) =>
            `${K.indiaDay(r.created_at)} · ${acct.tradeNoticeLine(
              (key, vars) => fill(lang, key, vars ?? {}),
              "trade_contact_action",
              acct.tradeFactsOf("trade_contact_action", r.body)!,
              {},
            )}`,
        );
    const asRead = copy(rec);
    for (const r of asRead.answer["notifications"] as Row[])
      if (r.kind === "trade_contact_action") r.read_at = "2026-12-03T20:00:00+00:00";
    const newer = copy(rec);
    (newer.answer["notifications"] as Row[]).unshift({
      notification_id: 999_201,
      kind: "trade_order_cancelled",
      read_at: null,
      created_at: "2026-12-03T21:00:00+00:00",
      body: { order_id: oid, crop: "onion", reason_code: "buyer_called_off" },
    });
    const readBy = async (r: Recording) => {
      queue(r, "");
      for (let i = 0; i < 2; i++)
        aiaic.queue.push({
          method: "GET",
          path: "/catalog",
          status: 200,
          body: { crop_names: {} },
        });
      const got = await app.accountServer.myNotices("en");
      for (let i = aiaic.queue.length - 1; i >= 0; i--)
        if (aiaic.queue[i]?.path === "/catalog") aiaic.queue.splice(i, 1);
      return got;
    };
    for (const [how, r] of [
      ["as recorded, all unread", rec],
      ["each read (DERIVED)", asRead],
      ["newer news of the sale (DERIVED: its call-off)", newer],
    ] as const) {
      const got = await readBy(r);
      assert.deepEqual(
        K.teamNoticesFor(got, oid).map((n) => n.id),
        [...team]
          .sort((x, y) => Date.parse(y.created_at) - Date.parse(x.created_at))
          .map((x) => x.notification_id),
        `${how}: her server keeps each of the team's notices of the sale, the newest first`,
      );
      const strip = acct.newsShown(got, null).filter((n) => n.kind === "trade_contact_action");
      ok(
        strip.length <= 1 && strip.every((n) => !n.read),
        `${how}: her news strip shows at most the sale's newest, never one kept as no news`,
      );
      if (how !== "as recorded, all unread")
        assert.equal(strip.length, 0, `${how}: none of them is news`);
      for (const lang of ["en", "hi"] as const) {
        records.notices = r;
        const m = await mount(lang, MINE.mine_aiaic_arranged);
        try {
          assert.deepEqual(
            [...m.container.querySelectorAll('[data-testid="aiaic-contact-notice"]')].map(
              (e) => e.textContent ?? "",
            ),
            said(lang),
            `${how} ${lang}: her card says each of them, the newest first, with its day`,
          );
        } finally {
          await m.unmount();
          records.notices = null;
        }
      }
    }
  });

  // ================================================================================== her sale's reference (A4C-07)

  test("C19 her sale's page names the sale by AIAIC's own reference, the one AIAIC's notice names and its staff see (the check's A4C-07): both branches of her sale's page (a sale, a group's sale) say it at their top, never AIAIC's database id; it is the very reference her card fills in the notice", async () => {
    for (const r of [MINE.mine_none, MINE.mine_aiaic_waiting, MINE.practice_mine_none]) {
      const oid = orderOf(r);
      const ref = K.pageRef(oid);
      ok(/^\d{4} \d{4}$/.test(ref), `${oid}: AIAIC's reference, two groups of four digits`);
      assert.equal(ref, K.orderRef(oid), "AIAIC's own rule");
      const cp = server.mineForBrowser(copy(r.answer), "en").contact_path!;
      ok(
        K.noticeForOrder(cp.notice!, oid).aiaic_arranges.includes(ref),
        "the notice names the same reference",
      );
    }
    for (const page of ["AiaicOrderDetail.tsx", "GroupPages.tsx"]) {
      const src = fs.readFileSync(
        path.join(APP_DIR, "src", "components", "farm", "aiaic", page),
        "utf-8",
      );
      const lines = src.split(/\r?\n/).filter((l) => l.includes('"aiaic.sale.ref"'));
      assert.equal(lines.length, 1, `${page}: its one reference line`);
      ok(
        lines.every((l) => l.includes("{ ref: pageRef(order.order_id) }")),
        `${page}: the sale named by AIAIC's own reference, never its database id`,
      );
    }
  });

  // ================================================================================== her privacy page

  test("C13 her privacy page says her contact choice as her app makes it (lane A4, 4 Dec 2026): her screens' line names the second phone box (after a sale, when she chooses an AIAIC person); its paragraph, inside its own item, says both choices, the read-back and her own press, AIAIC keeping it for that sale only and who sees it, Stop, Annapoorna keeping none of it, the last two digits and the caller's four digits, the record of her choice, a practice sale asking none, and a report by fixed reasons; the page's own date moved with its words", async () => {
    const page = fs
      .readFileSync(path.join(APP_DIR, "src", "content", "policies", "privacy.md"), "utf-8")
      .replace(/\r\n/g, "\n");
    const lines = page.split("\n");
    const screens = lines.find((l) => l.startsWith("- On the screens connected to AIAIC")) ?? "";
    ok(
      screens.includes("or after a sale when you choose an AIAIC person to call you about it"),
      "her screens' line: the contact choice's phone box",
    );
    const item = lines.find((l) => l.startsWith("- **What buyers see of you**")) ?? "";
    for (const part of [
      "**How you are reached after a sale**",
      "only if you choose, after AIAIC's words about your number shown there in your language, which your phone can read aloud",
      "AIAIC shows you the buyer's business number on that sale and keeps no number of yours",
      "the buyer sees your number and can keep it",
      "you type your mobile number, it is shown back to you, and your press sends it through Annapoorna's server to AIAIC",
      "keeps it for that sale only",
      "only the AIAIC staff named for these calls see it, each look recorded and counted on your sale's screen",
      'or until you press "Stop sharing my number" there (AIAIC then deletes it at once)',
      "Annapoorna keeps none of it (it is never written in a log, in your phone's storage or in the page's address)",
      "only its last two digits and the four digits a real AIAIC caller says first",
      "AIAIC keeps a record of your choice (which words you were shown, in which language, and when)",
      "A practice sale asks for no number",
      "You can report the buyer there by fixed reasons only",
    ])
      ok(item.includes(part), `her paragraph says: ${part}`);
    const business = fs.readFileSync(path.join(APP_DIR, "src", "lib", "business.ts"), "utf-8");
    ok(
      business.includes('PAGE_UPDATED = { privacy: "2 January 2027" }'),
      "the page's own date: 2 January 2027 (lane A4's 4 December, lane PL-ANN's plant line, lane LOC-ANN's location, push 3's fix round, then push 13's lot photo, live that day)",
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
