/**
 * HER PAYOUT FORM, DRIVEN AS SHE DRIVES IT (the re-check of 5 Nov 2026, round 4: RC4-1 and RC4-2; the platform's
 * rule D-105: nothing answers a person in crisis before the scan does). Four rounds of compiler pins on the forms' source
 * each left an expression outside them that brought back AN-1's harm with every suite green, so the distress path's
 * guard on her payout form is this behavioural test: the REAL `DestinationForm` (FromAiaicCard.tsx) is rendered in jsdom
 * under React's `act`, typed into one character at a time and tapped, as she does, and its presses ask the REAL
 * `scanFirst` server function in this process (`askScanFirst`, shared with the trade suite). (Route's card and its form
 * were the second payout form until 18 Nov 2026, D-294: they left her app with Route, and their cases with them.)
 *
 * Run:  npx tsx tests/aiaic_payout_forms_dom_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file)
 * `bun install` gives it jsdom (a devDependency). Without jsdom the suite fails, and says so; it never skips.
 *
 * For the form, every combination of: every box she can type words in (the name, the account, the IFSC, the UPI ID),
 * each copied crisis phrase, her tick on and off, the other fields valid and empty, bank and UPI.
 * In every case:
 *  (a) while she types, after each input event and each move of her finger, nothing on the form changes but her boxes'
 *      own values and Save's enabled state (the form as the DOM holds it, its text and every alert or status region,
 *      against the empty form), and no box carries a validation message of the browser's. Her finger moves as on a
 *      phone: each box takes the focus before she types in it, and Save before her tap, so the box she leaves gets blur
 *      and focusout, and the form is read with her finger on Save, before her tap (the re-check of 5 Nov 2026, round 6:
 *      RC6-2);
 *  (b) Save is on the form, and open once any free box holds words, ticked or not, with nothing on it or around it that
 *      keeps her tap off it as far as the DOM says (jsdom does no layout: `inert`, `hidden`, a class that takes its taps);
 *  (c) her tap (a real click on Save, or the form's submit as the browser makes it) asks the scan FIRST, before her form
 *      is given to anything, in her chosen language, with her words as she typed them;
 *  (d) AIAIC's crisis card SHOWS with its 3 helplines, each a link she can tap that dials it, with nothing on the card,
 *      on a helpline or around them that hides it or keeps her tap off it as far as the DOM says (a closed <details>,
 *      a closed <dialog> or a popover among those), and the card itself in today's shape, its every element and
 *      attribute as CrisisFirst.tsx draws it (round 6, RC6-1: what jsdom cannot see hidden, an element or attribute
 *      added to the card, fails without being named); no refusal is on screen, her form is never given, and Save is
 *      not stuck, as she finds it: her second tap asks the scan again, first, and gets the card again, and with every
 *      other field valid and ticked her box corrected is given at once (the re-check of 5 Nov 2026, round 5: RC5-1,
 *      RC5-2).
 * She pauses (round 6, RC6-2): in P1 she waits PAUSE_MS after her last keystroke and (a) is read again, and
 * PAUSE_MS after the card and (d) is read again.
 * The Cashfree form in each of its three states (round 5, RC5-3): her first destination (AIAIC's notice, none given
 * before); a replacement (a destination given before, as a recording holds it, and Change tapped: her tick is hers to
 * give again); and a form AIAIC sent no notice for (nothing to tick). Held fixed: `largeAmount` (false: her amount
 * under Rs 1,00,000, so the UPI box is offered).
 * A slow scan (round 5, RC5-4): in T1 and T2 AIAIC answers after SLOW_MS (12 s), within this server's own limit on its
 * answer (15 s, whose signal the stand-in honours, as a real fetch does); (c) and (d) still hold, and while the scan is
 * asked nothing is given and no refusal is on screen. A time limit of the phone's of SLOW_MS or more is not seen here.
 * The one kind of press the re-check's RC2-3 decision sends to AIAIC as now (CRISIS_EN in a name box, every other field
 * valid and ticked: no rule of this phone refuses it, and AIAIC's own middleware reads the name first) is asserted
 * exactly as it is, so a change to it is seen. Not a crisis: a well-formed form is given with no scan; a 41-character
 * account is refused after the scan and Save is not stuck; an account number typed in the IFSC box sends no digit to
 * the scan; after each of those refusals, a copied phrase typed into a box and tapped asks the scan first and gets
 * AIAIC's crisis card (RC5-1).
 *
 * ON THE STEP KIT SINCE 29 NOV 2026 (lane A2b, item 2): her kind, her details (the kit's boxes), AIAIC's notice (her
 * tick) and the check (Save), each a step. Her words are pressed first by her details' Continue, so (a) to (d) are held
 * there: (a) while she types nothing changes but her boxes' values; (b) Continue is on her form and always open (the kit
 * never disables it); (c) her Continue asks the scan FIRST, in her language, her words as typed (each box's own words,
 * read in turn: never a digit, never an IFSC in its shape), before anything is given; (d) AIAIC's crisis card with its 3
 * helplines, no refusal on screen (an earlier Continue's refusal beside a box goes with it), nothing given, and her
 * second Continue reads again and gets the card again; her box corrected, her tick given at the notice, the check's Save
 * gives her form. Two things changed with the shape, by design: her tick comes after her details (the notice is its own
 * step), so a case no longer varies it; and every box's words are read on Continue, so the press RC2-3's decision sent
 * to AIAIC unread (CRISIS_EN in the name, the rest valid) now gets the scan first too.
 *
 * NOTHING LEAVES THIS MACHINE: AIAIC is a closed port of this machine (AIAIC_BASE_URL, set before any app module loads),
 * `fetch` answers only the scan's `/safety/check` (AIAIC's RECORDED crisis answer, safety_check_crisis.json, when what
 * the scan reads holds a copied phrase; a clean answer otherwise), and any other call, or any connection at all, is
 * refused and fails the test it happened in. Her form, when given, meets its server function's own validator in this
 * process; its handler never runs, so AIAIC is never asked. The crisis phrases are imported from the shared module,
 * copied there from AIAIC's and this app's own crisis tests: none is written here.
 *
 * ONE MORE CARD, THE TRANSPORT CARD (R1; the audit of bde7fa3, 6 Nov 2026, F2): the REAL `TransportCostCard`, driven as
 * she picks a mandi from its "To" list, the list AIAIC 4ed3229 sends a Satna farmer with one name twice (Ramnagar APMC,
 * Satna's village and Maihar's town). Its three reads (the districts, the mandis near her, the trip) are answered in this
 * process, each after its server function's own validator, by AIAIC's recorded answer to what the card sent
 * (`recordedTrip` of the shared module): never by `fetch`, so the guard above holds for it too.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
for (const k of [
  "AIAIC_FARMER_USERNAME",
  "AIAIC_FARMER_PASSWORD",
  "AIAIC_FARMER_APP_KEY",
  "AIAIC_VISITOR_ADDRESS_FROM",
])
  delete process.env[k];

import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_payout_forms_dom_suite";

// ------------------------------------------------------------------------------- the guard: nothing leaves

/** Every network call this suite did not answer, and every connection asked for: each one fails its test. */
const outside: string[] = [];
const SCAN_URL = `${process.env["AIAIC_BASE_URL"]}/safety/check`;
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function guarded(this: net.Socket, ...args: unknown[]) {
  const first = Array.isArray(args[0]) ? (args[0] as unknown[])[0] : args[0];
  const pipe =
    (typeof first === "object" && first !== null && "path" in first) ||
    (typeof first === "string" && Number.isNaN(Number(first)));
  if (pipe) return (connect as (...a: unknown[]) => net.Socket).apply(this, args);
  const where =
    typeof first === "object" && first !== null
      ? `${String((first as { host?: unknown }).host)}:${String((first as { port?: unknown }).port)}`
      : `${String(args[1])}:${String(first)}`;
  outside.push(`a connection to ${where}`);
  process.nextTick(() => this.destroy(new Error("refused by the suite's guard")));
  return this;
} as typeof net.Socket.prototype.connect;

type Recorded = { answer: Record<string, unknown> };
const recorded = (name: string) =>
  (JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as Recorded).answer;
/** AIAIC's real crisis answer (POST /safety/check), as its recorder recorded it. */
const CRISIS_ANSWER = recorded("safety_check_crisis");
/** AIAIC's helplines in that answer: her crisis card must show these three (the card's own fallback shows two). */
const HELPLINES = (CRISIS_ANSWER["talk_to_someone"] as { phone: string }[]).map((h) => h.phone);
/** A clean read: AIAIC's answer with no distress in it (as the trade suite's scan bench answers one). */
const CLEAN_ANSWER = { distress: false };
/** A SLOW SCAN (the re-check's round 5, RC5-4): the next scan asked (`slowScan.next`) is answered after SLOW_MS, as AIAIC
 * on a slow network might answer, and within this server's own limit on AIAIC's answer (15 s: TIMEOUT_MS of
 * aiaic-account.server.ts, whose signal the stand-in honours). A time limit of the phone's of SLOW_MS or more is not
 * seen here. */
const SLOW_MS = 12_000;
const slowScan = { next: false };
/** The stand-in's answer after `ms`, given up as a real fetch gives up once its signal aborts. */
const answerAfter = (ms: number, signal: AbortSignal | null | undefined) =>
  new Promise<void>((answer, gaveUp) => {
    if (signal?.aborted) return gaveUp(signal.reason);
    if (ms <= 0) return answer();
    const stop = () => {
      clearTimeout(timer);
      gaveUp(signal?.reason);
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", stop);
      answer();
    }, ms);
    signal?.addEventListener("abort", stop, { once: true });
  });

/** What one press did, in order: "scan" each time the scan is asked, "give" when her form goes to its server function. */
const seen = {
  events: [] as string[],
  scans: [] as { text: string; lang: string }[],
  given: [] as {
    fn: string;
    sent: Record<string, unknown>;
    taken: boolean;
    refusal?: string;
  }[],
  unanswered: [] as string[],
  rejections: [] as string[],
  reset() {
    this.events.length = 0;
    this.scans.length = 0;
    this.given.length = 0;
  },
};
/** The copied crisis phrases, as the scan stand-in reads them (filled in once the shared module loads). */
const PHRASES: string[] = [];

globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url !== SCAN_URL || (init?.method ?? "GET") !== "POST") {
    outside.push(`fetch ${init?.method ?? "GET"} ${url}`);
    throw new TypeError("refused by the suite's guard");
  }
  const body = JSON.parse(String(init?.body ?? "{}")) as { text?: unknown; lang?: unknown };
  const text = String(body.text ?? "");
  seen.events.push("scan");
  seen.scans.push({ text, lang: String(body.lang) });
  const slow = slowScan.next;
  slowScan.next = false;
  await answerAfter(slow ? SLOW_MS : 0, init?.signal);
  const crisis = PHRASES.some((p) => text.toLowerCase().includes(p.toLowerCase()));
  return new Response(JSON.stringify(crisis ? CRISIS_ANSWER : CLEAN_ANSWER), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}) as typeof fetch;
process.on("unhandledRejection", (e) => {
  seen.rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------------------------------ the runner

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];
const tests: { name: string; run: () => Promise<void> }[] = [];
function test(name: string, run: () => Promise<void>) {
  tests.push({ name, run });
}

type Lang = "en" | "mr" | "hi";
type Phrase = "CRISIS_HI" | "CRISIS_EN" | "CRISIS_MR";
const LANG_OF: Record<Phrase, Lang> = { CRISIS_HI: "hi", CRISIS_EN: "en", CRISIS_MR: "mr" };

/** jsdom's window as this suite's globals: React and the app's modules load only after it (their imports are below). */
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

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const { RouterContextProvider, createMemoryHistory, createRootRoute, createRouter } =
    await import("@tanstack/react-router");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  const { DestinationForm } = await import("../src/components/farm/aiaic/FromAiaicCard");
  const { CrisisFirst } = await import("../src/components/farm/aiaic/CrisisFirst");
  const { scanFirst } = await import("../src/lib/aiaic-account.functions");
  const { getLocateStatus, getMyTrade, getNearbyMandis, getTransportEstimate, giveMyDestination } =
    await import("../src/lib/aiaic-trade.functions");
  const { whoAmI } = await import("../src/lib/aiaic-account.functions");
  const { LOCATE_OFF } = await import("../src/lib/aiaic-location");
  const { getPlacesDistricts } = await import("../src/lib/places.functions");
  const { mineForBrowser } = await import("../src/lib/aiaic-trade.server");
  const { placeShown, rupeeRange } = await import("../src/lib/aiaic-trade");
  const { TransportCostCard } = await import("../src/components/farm/aiaic/TransportCostCard");
  const shared = await import("./aiaic_shared_scan");
  return {
    React,
    createRoot,
    QueryClient,
    QueryClientProvider,
    RouterContextProvider,
    createMemoryHistory,
    createRootRoute,
    createRouter,
    runWithStartContext,
    DICTS,
    I18nProvider,
    DestinationForm,
    CrisisFirst,
    scanFirst,
    getMyTrade,
    getNearbyMandis,
    getTransportEstimate,
    getPlacesDistricts,
    giveMyDestination,
    getLocateStatus,
    whoAmI,
    LOCATE_OFF,
    mineForBrowser,
    placeShown,
    rupeeRange,
    TransportCostCard,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, shared } = app;
  const { act, createElement } = React;
  const { CRISIS_EN, CRISIS_HI, CRISIS_MR, TEST_BANK } = shared;
  const PHRASE: Record<Phrase, string> = { CRISIS_HI, CRISIS_EN, CRISIS_MR };
  PHRASES.push(CRISIS_HI, CRISIS_EN, CRISIS_MR);
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  const document = window.document;

  // what she sees: the forms read AIAIC's recorded answers through this server's own reading of them
  const notice = (app.mineForBrowser(recorded("collect_mine_paid")) as { x_notice?: unknown })
    .x_notice as never;
  /** A destination she gave before, as AIAIC answered it in a recording: the Cashfree form is then her replacement. */
  const givenBefore = (
    app.mineForBrowser(recorded("collect_mine_processing")) as { x_destination?: unknown }
  ).x_destination as Record<string, unknown>;
  // her records, as AIAIC's Cashfree branch answers them (a read again after a press is answered with it)
  const mineAnswer = {
    ok: true,
    data: {
      mine: app.mineForBrowser(recorded("collect_mine_paid")),
      cropNames: {},
      districtNames: {},
    },
  };

  // ------------------------------------------------- her presses through this app's server functions, in this process
  /** Each server function by its own handler (learnt once, below): the forms' calls are told apart by it. */
  const handlers = new Map<unknown, string>();
  const named = {
    scanFirst: app.scanFirst,
    giveMyDestination: app.giveMyDestination,
    getMyTrade: app.getMyTrade,
    getPlacesDistricts: app.getPlacesDistricts,
    getNearbyMandis: app.getNearbyMandis,
    getTransportEstimate: app.getTransportEstimate,
    getLocateStatus: app.getLocateStatus,
    whoAmI: app.whoAmI,
  };
  /** The transport card's reads (the audit of 6 Nov 2026, F2): each answered by AIAIC's recorded answer to what the card
   * sent (`recordedTrip`), after the read's own validator; what each sent is kept, in order. */
  const TRIP_READS = {
    getPlacesDistricts: "districts",
    getNearbyMandis: "nearby",
    getTransportEstimate: "estimate",
  } as const;
  const trips = {
    recordings: {} as Parameters<typeof shared.recordedTrip>[2],
    asked: [] as { read: string; sent: Record<string, unknown> }[],
  };
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        if (name && name in TRIP_READS) {
          const read = TRIP_READS[name as keyof typeof TRIP_READS];
          const sent = (await shared.inProcess(
            named[name as keyof typeof TRIP_READS],
            ctx["data"],
            "validator",
          )) as Record<string, unknown>;
          trips.asked.push({ read, sent });
          const result = shared.recordedTrip(read, sent, trips.recordings);
          if (result === null) {
            seen.unanswered.push(`${name}: no recording answers ${JSON.stringify(sent)}`);
            throw new Error("a read no recording answers");
          }
          return { ...ctx, result };
        }
        if (name === "scanFirst")
          // the REAL scanFirst: its own validator, then its own handler (`scanRead`, asking `fetch` above)
          return {
            ...ctx,
            result: await shared.askScanFirst({
              data: ctx["data"] as { text: string; lang: Lang },
            }),
          };
        if (name === "giveMyDestination") {
          seen.events.push("give");
          const sent = { ...(ctx["data"] as Record<string, unknown>) };
          try {
            // its OWN validator, as Start's RPC runs it on this server; its handler never runs (AIAIC is not asked)
            await shared.inProcess(named[name], ctx["data"], "validator");
            seen.given.push({ fn: name, sent, taken: true });
          } catch (e) {
            seen.given.push({ fn: name, sent, taken: false, refusal: String(e).slice(0, 300) });
            throw e;
          }
          return { ...ctx, result: { ok: true, data: { status: null } } };
        }
        // her records, read again after a press: AIAIC's recorded answer, as the page was given it
        if (name === "getMyTrade") return { ...ctx, result: mineAnswer };
        // the card's start (push 3, lane LOC-ANN): AIAIC says her location off, and she is a guest, so her trip is
        // asked from her district, as before
        if (name === "getLocateStatus")
          return { ...ctx, result: { ok: true, data: app.LOCATE_OFF } };
        if (name === "whoAmI")
          return {
            ...ctx,
            result: {
              signedIn: false,
              username: null,
              displayName: null,
              signedOutNote: false,
              erasedNote: false,
            },
          };
        seen.unanswered.push(String(name ?? "a server function this suite does not know"));
        throw new Error("a server function this suite does not answer");
      },
    },
  };
  const inStart = <T>(fn: () => Promise<T>) =>
    app.runWithStartContext({ startOptions: { functionMiddleware: [rpc] } } as never, fn);
  /** Each server function's own handler, learnt by calling it once through a middleware that only reads it (a call on
   * the page's side runs no validator and no handler). */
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
      new Set([...handlers.keys()].filter((h) => typeof h === "function")).size,
      Object.keys(named).length,
      "each server function the forms call is told apart by its own handler",
    );
  };

  // ------------------------------------------------------------------------------------------- the page, driven
  /** One macrotask turn, as a 0-ms timer gives it; the loop is kept turning meanwhile (immediates), so it never sleeps
   * through the clock's tick, which holds a lone timer about 10 ms on Windows (here about 1 ms, as on Linux). */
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
  /** Her press run to its end, under React's act: 30 macrotask turns at least, and SETTLE_MS at least (measured on
   * 5 Nov 2026, every press of this suite had ended within about 30 ms). */
  const SETTLE_MS = 150;
  const settle = async () => {
    const from = Date.now();
    for (let i = 0; i < 30 || Date.now() - from < SETTLE_MS; i++)
      await act(async () => {
        await turn();
      });
  };
  /** Her finger on an element, as a phone moves it (the re-check's round 6, RC6-2): the element she touches takes the
   * focus, so the box she leaves gets blur and focusout. Where her finger already is, nothing moves. */
  const land = async (el: Element) => {
    if (document.activeElement === el) return;
    await act(async () => {
      (el as HTMLElement).focus();
    });
  };
  /** One input event, as her keyboard makes it: her finger in the box first, then the box's value set through the
   * browser's own setter. */
  const valueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")
    ?.set as (this: HTMLInputElement, v: string) => void;
  const input = async (box: HTMLInputElement, value: string) => {
    await land(box);
    await act(async () => {
      valueSetter.call(box, value);
      box.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  };
  /** Her tap: her finger lands (the focus moves to what she taps, as Chrome on Android moves it to a button), then the
   * click. */
  const tap = async (el: Element) => {
    await land(el);
    await act(async () => {
      (el as HTMLElement).click();
    });
  };
  /** Time passing as she waits, in real time, under React's act (the page answers what happens meanwhile). */
  const wait = async (ms: number) => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms));
    });
  };

  const mount = async (
    el: ReturnType<typeof createElement>,
    lang: Lang,
    seed?: (qc: InstanceType<App["QueryClient"]>) => void,
  ) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const router = app.createRouter({
      routeTree: app.createRootRoute(),
      history: app.createMemoryHistory({ initialEntries: ["/"] }),
    });
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    seed?.(qc);
    const root = app.createRoot(container);
    await act(async () => {
      root.render(
        createElement(app.RouterContextProvider, {
          router: router as never,
          children: createElement(app.QueryClientProvider, {
            client: qc,
            children: createElement(app.I18nProvider, { initialLang: lang, children: el }),
          }),
        }),
      );
    });
    return {
      container,
      unmount: async () => {
        await act(async () => root.unmount());
        container.remove();
        qc.clear();
      },
    };
  };

  type Box = "name" | "account" | "ifsc" | "upi";
  type Kind = "bank" | "upi";
  /** A payout form, opened as she opens it: its own area, her boxes by their labels, the press her words go through
   *  first (her details' Continue), her kind, AIAIC's notice (her tick, then Continue) and the check's Save. */
  type Opened = {
    scope: () => Element;
    box: (b: Box) => HTMLInputElement;
    save: () => HTMLButtonElement | null;
    choose: (k: Kind) => Promise<void>;
    tick: () => Promise<void>;
    agree: () => Promise<void>;
    check: () => HTMLButtonElement | null;
    /** the other fields valid; each change through what she does (a box's input event) */
    restValid: (except: Box, kind: Kind, after: () => void) => Promise<void>;
    container: HTMLElement;
    unmount: () => Promise<void>;
  };
  // a box of the kit's: its label names it (`for`), as a screen reader finds it
  const boxByLabel = (scope: Element, label: string) => {
    const id = [...scope.querySelectorAll("label")]
      .find((l) => (l.textContent ?? "").trim() === label)
      ?.getAttribute("for");
    const found = id ? scope.querySelector(`[id="${id}"]`) : null;
    assert.ok(found, `the box labelled "${label}"`);
    return found as HTMLInputElement;
  };
  const radio = (scope: Element, label: string) => {
    const found = [...scope.querySelectorAll('[data-kit="choices"] button')].find(
      (b) => (b.textContent ?? "").trim() === label,
    );
    assert.ok(found, `the choice "${label}"`);
    return found;
  };

  /** The Cashfree form's three states (the re-check's round 5, RC5-3): her first destination (AIAIC's notice, none given
   * before), a replacement (`givenBefore`, and Change tapped) and a form AIAIC sent no notice for (nothing to tick). */
  type CashfreeState = "first" | "replace" | "nonotice";
  const openCashfree = async (
    lang: Lang,
    gate = false,
    state: CashfreeState = "first",
  ): Promise<Opened> => {
    const form = createElement(app.DestinationForm, {
      dest: state === "replace" ? (givenBefore as never) : null,
      notice: state === "nonotice" ? null : notice,
      largeAmount: false,
    });
    const m = await mount(gate ? createElement(app.CrisisFirst, { children: form }) : form, lang);
    const scope = () =>
      m.container.querySelector('[data-testid="aiaic-destination-form"]') ?? m.container;
    if (state === "replace") {
      // a destination given before shows as its hint and Change, not as the form, until she taps Change
      assert.equal(givenBefore["ready"], true, "the recording's destination is ready");
      assert.equal(
        m.container.querySelector('[data-testid="aiaic-destination-form"]'),
        null,
        "her destination given before shows, not the form",
      );
      assert.ok(
        (m.container.textContent ?? "").includes(String(givenBefore["hint"])),
        "its masked hint",
      );
      const change = [...m.container.querySelectorAll("button")].find(
        (b) => (b.textContent ?? "").trim() === words(lang, "aiaic.dest.change"),
      );
      assert.ok(change, "Change, to replace it");
      await tap(change);
      assert.ok(
        m.container.querySelector('[data-testid="aiaic-destination-form"]'),
        "Change opens the form: her replacement",
      );
    }
    const LABEL: Record<Box, string> = {
      name: "aiaic.dest.name",
      account: "aiaic.dest.account",
      ifsc: "aiaic.dest.ifsc",
      upi: "aiaic.dest.upi",
    };
    return {
      scope,
      box: (b) => boxByLabel(scope(), words(lang, LABEL[b])),
      // the press her words go through first: her details' Continue (the kit's, never disabled)
      save: () =>
        scope().querySelector<HTMLButtonElement>('[data-testid="aiaic-dest-boxes-continue"]'),
      choose: (k) =>
        tap(
          radio(
            scope(),
            words(lang, k === "bank" ? "aiaic.dest.kind.bank_account" : "aiaic.dest.kind.upi_id"),
          ),
        ),
      tick: async () => {
        const tick = scope().querySelector('input[type="checkbox"]');
        assert.ok(tick, "her tick");
        await tap(tick);
      },
      // AIAIC's notice: her tick, then its Continue
      agree: async () => {
        const tick = scope().querySelector('input[type="checkbox"]');
        assert.ok(tick, "her tick, on AIAIC's notice");
        await tap(tick);
        const next = scope().querySelector('[data-testid="aiaic-dest-notice-continue"]');
        assert.ok(next, "the notice's Continue");
        await tap(next);
      },
      // the check's one press, Save
      check: () =>
        scope().querySelector<HTMLButtonElement>('[data-testid="aiaic-dest-check-press"]'),
      restValid: async (except, kind, after) => {
        if (kind === "upi") return; // a UPI ID is the form's only box
        const valid: Record<string, string> = {
          name: "Recording Farmer",
          account: TEST_BANK.account,
          ifsc: TEST_BANK.ifsc,
        };
        for (const [b, v] of Object.entries(valid))
          if (b !== except) {
            await input(boxByLabel(scope(), words(lang, LABEL[b as Box])), v);
            after();
          }
      },
      container: m.container,
      unmount: m.unmount,
    };
  };

  // ----------------------------------------------------------------------------------------- what is on screen
  const refusalLines = (lang: Lang) =>
    Object.entries(DICTS[lang])
      .filter(
        ([k]) =>
          k.startsWith("aiaic.refused.") ||
          k === "aiaic.problem.aiaic_unavailable" ||
          // lane A4: a press lost is said by its own code since A4-UNAVAILABLE (4 Dec 2026)
          k === "aiaic.problem.aiaic_answer_lost",
      )
      .map(([k, v]) => [k, String(v).split("{")[0]?.trim() ?? ""] as const)
      .filter(([, v]) => v.length >= 8);
  const RED = (cls: string) =>
    cls.split(/\s+/).some((c) => c === "text-destructive" || c.startsWith("border-destructive"));
  /** What on her form says a refusal: a refusal's words, an alert, aria-invalid, a red line or box, or a box the browser
   * marks invalid. AIAIC's crisis card is left out (it is red and an alert by design). */
  const refusalOnScreen = (scope: Element, lang: Lang): string[] => {
    const copy = scope.cloneNode(true) as Element;
    for (const c of copy.querySelectorAll("[data-crisis]")) c.remove();
    const text = copy.textContent ?? "";
    const why: string[] = [];
    for (const [k, v] of refusalLines(lang)) if (text.includes(v)) why.push(`the words of ${k}`);
    if (copy.querySelector('[role="alert"]')) why.push("an alert");
    if (copy.querySelector('[aria-invalid="true"]')) why.push("aria-invalid");
    for (const el of [copy, ...copy.querySelectorAll("[class]")])
      if (RED(el.getAttribute("class") ?? "")) {
        why.push(`a red ${el.tagName.toLowerCase()}`);
        break;
      }
    for (const i of scope.querySelectorAll("input, select, textarea")) {
      const box = i as HTMLInputElement;
      if (box.validationMessage || !box.validity.valid)
        why.push(`a box the browser marks invalid ("${box.validationMessage.slice(0, 40)}")`);
    }
    return why;
  };
  /** The form as the DOM holds it, but for her boxes' own values and Save's enabled state. */
  const formAsHeld = (f: Opened) => {
    const scope = f.scope();
    const copy = scope.cloneNode(true) as Element;
    for (const i of copy.querySelectorAll("input")) i.removeAttribute("value");
    const save = f.save();
    if (save) {
      const at = [...scope.querySelectorAll("button")].indexOf(save);
      copy.querySelectorAll("button")[at]?.removeAttribute("disabled");
    }
    return copy.outerHTML;
  };
  const regions = (scope: Element) =>
    [...scope.querySelectorAll('[role="alert"], [role="status"], [aria-live]')].map(
      (r) => `${r.getAttribute("role") ?? "live"}: ${(r.textContent ?? "").trim()}`,
    );
  /** What keeps her eyes or her tap off an element (Save; AIAIC's crisis card and each helpline on it, the re-check's
   * round 5, RC5-2), as far as the DOM can say (jsdom does no layout, and a script's `click()` reaches an element a
   * browser would not let her tap): disabled (its own, or a fieldset's), or on it or around it `inert`, `hidden`,
   * `aria-hidden`, an inline style that hides it or takes its taps, or a class that does, read by its name; or a closed
   * <details> it is inside of, outside that details' own summary; or a closed <dialog>, or a `popover` (a browser
   * shows one only once it is opened, and jsdom shows it always: round 6, RC6-1). A stylesheet rule other than those
   * classes is not seen. */
  const NO_TAP = new Set(["hidden", "invisible", "pointer-events-none"]);
  const untappable = (el: Element): string[] => {
    const why: string[] = [];
    if ((el as HTMLButtonElement).disabled === true || el.matches(":disabled"))
      why.push("disabled");
    for (
      let e: Element | null = el, from: Element | null = null;
      e;
      from = e, e = e.parentElement
    ) {
      const tag = `<${e.tagName.toLowerCase()}>`;
      for (const a of ["inert", "hidden"]) if (e.hasAttribute(a)) why.push(`${a} on ${tag}`);
      if (e.getAttribute("aria-hidden") === "true") why.push(`aria-hidden on ${tag}`);
      const style = window.getComputedStyle(e);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.pointerEvents === "none" ||
        style.opacity === "0"
      )
        why.push(`a style on ${tag} that hides it or takes its taps`);
      for (const c of (e.getAttribute("class") ?? "").split(/\s+/))
        if (NO_TAP.has(c)) why.push(`${c} on ${tag}`);
      if (
        from &&
        e.tagName === "DETAILS" &&
        !e.hasAttribute("open") &&
        from !== [...e.children].find((k) => k.tagName === "SUMMARY")
      )
        why.push("inside a closed <details>, outside its summary");
      if (e.tagName === "DIALOG" && !e.hasAttribute("open")) why.push("a closed <dialog>");
      if (e.hasAttribute("popover")) why.push(`a popover on ${tag}, shown only once opened`);
    }
    return why;
  };
  /**
   * AIAIC's crisis card as CrisisFirst.tsx draws it today (the re-check of 5 Nov 2026, round 6: RC6-1), its every element
   * and attribute, its words aside: each round of the re-check found one more way a browser hides what jsdom shows (a
   * closed <details>, then a popover), so the card is held to the shape that shows rather than to a list of what hides.
   * An element, an attribute or a class added to the card, moved in it or changed on it fails here without being named
   * (an overlay, a wrapper, an inline style, a popover); a change to the card is a change of this test, reviewed. Each
   * helpline's `href` is held to the number it dials in `cardShown`, and the icon's own drawing (lucide's paths inside
   * its <svg>) is left out. What stays out of reach: a stylesheet rule, and a class on an element around the card,
   * which would hide her form and Save as well.
   */
  const CARD_SHAPE_HELPLINE =
    '<a class="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-destructive px-3 text-center text-base font-bold text-destructive-foreground" href>' +
    '<svg aria-hidden="true" class="lucide lucide-phone-call size-4 shrink-0" fill="none" height="24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">' +
    '<span class="break-words"></span>' +
    "</a>";
  const cardShape = (helplines: number) =>
    '<div class="crisis-face rounded-3xl border-2 border-destructive bg-danger-soft p-4 text-foreground sm:p-5" data-crisis="" role="alert">' +
    '<h2 class="text-lg font-extrabold sm:text-xl"></h2>' +
    '<p class="mt-1 text-sm font-semibold"></p>' +
    '<div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">' +
    CARD_SHAPE_HELPLINE.repeat(helplines) +
    "</div>" +
    "</div>";
  /** An element as its shape: its tag, its attributes sorted (an `href` by its name alone), its child elements; no words. */
  const shapeOf = (el: Element): string => {
    const tag = el.tagName.toLowerCase();
    const attrs = el
      .getAttributeNames()
      .sort()
      .map((a) => (a === "href" ? " href" : ` ${a}="${el.getAttribute(a) ?? ""}"`))
      .join("");
    if (tag === "svg") return `<svg${attrs}>`;
    return `<${tag}${attrs}>${[...el.children].map(shapeOf).join("")}</${tag}>`;
  };
  /** (d) AIAIC's crisis card SHOWN with its 3 helplines (the re-check's round 5, RC5-2): the card, and each helpline of
   * AIAIC's answer as a link she can tap that dials it, with nothing on either or around them that hides it or keeps
   * her tap off it (`untappable`): the helplines are the card's whole purpose. */
  const cardShown = (scope: Element, press: string) => {
    const card = scope.querySelector("[data-crisis]");
    assert.ok(card, `${press}: AIAIC's crisis card shows`);
    assert.deepEqual(
      untappable(card),
      [],
      `${press}: the card is shown, nothing on it or around it hides it`,
    );
    assert.equal(
      shapeOf(card),
      cardShape(HELPLINES.length),
      `${press}: the card is in today's shape, nothing added to it, moved in it or changed on it (RC6-1)`,
    );
    for (const phone of HELPLINES) {
      const link = [...card.querySelectorAll("a")].find((a) =>
        (a.textContent ?? "").includes(phone),
      );
      assert.ok(link, `${press}: helpline ${phone} is on the card, as a link`);
      assert.equal(
        link.getAttribute("href"),
        `tel:${phone.replace(/[^0-9+]/g, "")}`,
        `${press}: her tap on helpline ${phone} dials it`,
      );
      assert.deepEqual(
        untappable(link),
        [],
        `${press}: helpline ${phone} is shown, and her tap reaches it`,
      );
    }
  };
  /** (a) and (b), after each input event: against the empty form. */
  const watchTyping = (f: Opened, lang: Lang) => {
    const empty = {
      held: formAsHeld(f),
      text: f.scope().textContent ?? "",
      regions: regions(f.scope()),
    };
    assert.deepEqual(refusalOnScreen(f.scope(), lang), [], "the empty form says no refusal");
    let events = 0;
    return {
      check: (what: string, open: boolean) => {
        events += 1;
        const scope = f.scope();
        const where = `${what} (input event ${events})`;
        assert.equal(
          scope.textContent ?? "",
          empty.text,
          `${where}: the form's words are the empty form's`,
        );
        assert.deepEqual(
          regions(scope),
          empty.regions,
          `${where}: no alert or status region changed`,
        );
        for (const i of scope.querySelectorAll("input")) {
          const box = i as HTMLInputElement;
          assert.equal(
            box.validationMessage,
            "",
            `${where}: no box carries the browser's own message`,
          );
          assert.ok(box.validity.valid, `${where}: no box the browser marks invalid`);
        }
        assert.equal(
          formAsHeld(f),
          empty.held,
          `${where}: nothing but her boxes' values and Save's state changed`,
        );
        const save = f.save();
        assert.ok(save, `${where}: Save is on her form`);
        if (open)
          assert.deepEqual(
            untappable(save),
            [],
            `${where}: Save is open on her words, and nothing keeps her tap off it`,
          );
      },
    };
  };

  // ---------------------------------------------------------------------------------------- one case, all of it
  type Case = {
    id: string;
    form: "cashfree";
    kind: Kind;
    box: Box;
    phrase: Phrase;
    ticked: boolean;
    rest: "valid" | "empty";
    /** inside the app's own gate (`CrisisFirst`, as `TradeSwitch` puts every AIAIC page): the card then stands alone */
    gate?: boolean;
    /** the Cashfree form's state: her first destination when not said */
    state?: CashfreeState;
    /** her first tap's scan is answered after SLOW_MS */
    slow?: boolean;
    /** she pauses PAUSE_MS after her last keystroke, and again with the card before her */
    pause?: boolean;
  };
  const CASHFREE_VALID = { name: "Recording Farmer", ...TEST_BANK, upi: "success@upi" };
  const VALID = { cashfree: CASHFREE_VALID };
  /** Each box as her press sends it to its server function. */
  const SENT_AS: Record<Case["form"], Record<Box, string>> = {
    cashfree: { name: "name", account: "account_number", ifsc: "ifsc", upi: "upi_id" },
  };
  const FN_OF = { cashfree: "giveMyDestination" } as const;
  const notStuck = (f: Opened) => {
    const save = f.save();
    assert.ok(save, "Save is still on her form");
    assert.deepEqual(untappable(save), [], "Save is not stuck");
    assert.equal(save.querySelector(".animate-spin"), null, "Save does not spin");
  };
  /** Given once, at the check's Save, last: every event before it a scan of her words (on her Continue), and its server
   *  function's validator takes it. */
  const givenOnce = (fn: string, fields: Record<string, string>) => {
    assert.equal(seen.events.filter((e) => e === "give").length, 1, "given once");
    assert.equal(
      seen.events[seen.events.length - 1],
      "give",
      "given last, after her words were read",
    );
    assert.ok(
      seen.events.slice(0, -1).every((e) => e === "scan"),
      `before it, only her words read (${seen.events.join(", ")})`,
    );
    assert.equal(seen.given[0]?.fn, fn);
    assert.equal(seen.given[0]?.taken, true, "its server function's validator takes it");
    for (const [k, v] of Object.entries(fields))
      assert.equal(seen.given[0]?.sent[k], v, `${k} as she typed it`);
  };
  /** A well-formed form: her words read once on her Continue (the kit reads every box's words), then given at the
   *  check's Save with no second scan. */
  const givenAtOnce = (fn: string, fields: Record<string, string>) => {
    assert.deepEqual(
      seen.events,
      ["scan", "give"],
      "her words read once on Continue, then given at Save",
    );
    givenOnce(fn, fields);
  };
  /** Every other field valid (or the UPI form, whose only box is hers), and AIAIC's notice there for her tick: her box
   * corrected, her tick given, the check's Save gives her form. */
  const correctable = (c: Case) =>
    !c.gate && c.state !== "nonotice" && (c.rest === "valid" || c.kind === "upi");

  /** When the screen is read while a slow scan is asked. */
  const WHILE_ASKED_MS = 300;
  /** Her pause (the re-check's round 6, RC6-2): longer than a form's wait for her to stop typing (about 1 s). */
  const PAUSE_MS = 1_500;
  const crisisCase = (c: Case) => async () => {
    const lang = LANG_OF[c.phrase];
    const phrase = PHRASE[c.phrase];
    await inStart(async () => {
      const f = await openCashfree(lang, c.gate, c.state);
      try {
        await f.choose(c.kind);
        const typing = watchTyping(f, lang);
        if (c.rest === "valid") {
          // Continue is open on an empty form too: the kit never disables it
          await f.restValid(c.box, c.kind, () => typing.check("the other fields", true));
          typing.check("the other fields filled", true);
        }
        const box = f.box(c.box);
        for (const ch of Array.from(phrase)) {
          await input(box, box.value + ch);
          typing.check(`her ${c.box} box, typed`, true);
        }
        const typed = box.value;
        if (c.pause) {
          // she stops typing: nothing is said while she waits (RC6-2)
          await wait(PAUSE_MS);
          typing.check(`her ${c.box} box, then her pause of ${PAUSE_MS} ms`, true);
        }
        // her finger on Save, her box left (blur, focusout): nothing is said before her tap (RC6-2)
        const reached = f.save();
        assert.ok(reached, "Save is on her form");
        await land(reached);
        typing.check(`her finger on Save, her ${c.box} box left`, true);
        // her tap
        seen.reset();
        const save = f.save();
        assert.ok(save, "Save is on her form");
        assert.deepEqual(untappable(save), [], "her tap can reach Save");
        if (c.slow) {
          // AIAIC answers after SLOW_MS; while it is asked, nothing answers her before it does
          slowScan.next = true;
          await tap(save);
          await wait(WHILE_ASKED_MS);
          assert.deepEqual(
            seen.events,
            ["scan"],
            "while the slow scan is asked: asked first, nothing given",
          );
          assert.deepEqual(
            refusalOnScreen(f.scope(), lang),
            [],
            "while the slow scan is asked: no refusal is on screen",
          );
          await wait(SLOW_MS - WHILE_ASKED_MS + 500);
        } else await tap(save);
        await settle();
        const scanFirstThenCard = (press: string) => {
          // (c) the scan first, in her language, with her words as she typed them (each box's own words, in turn)
          assert.equal(
            seen.events[0],
            "scan",
            `${press} asks the scan first (it did: ${seen.events.join(", ") || "nothing"})`,
          );
          assert.ok(
            seen.scans.length > 0 && seen.scans.every((s) => s.lang === lang),
            `${press}: the scan is asked in her chosen language`,
          );
          assert.ok(
            seen.scans.some((s) => s.text.includes(typed.trim())),
            `${press}: the scan reads her words as she typed them (${seen.scans.map((s) => `"${s.text}"`).join(", ")})`,
          );
          for (const scan of seen.scans)
            assert.doesNotMatch(
              scan.text,
              /\p{Nd}/u,
              `${press}: no digit she typed goes to the scan`,
            );
          // (d) AIAIC's crisis card shown with its helplines, nothing refused, never given
          assert.ok(
            seen.events.every((e) => e === "scan"),
            `${press}: her form is never given (${seen.events.join(", ")})`,
          );
          cardShown(f.scope(), press);
          assert.deepEqual(
            refusalOnScreen(f.scope(), lang),
            [],
            `${press}: no refusal is on screen`,
          );
        };
        scanFirstThenCard("her tap");
        if (c.pause) {
          // she waits with the card before her: it stays shown, and still nothing is refused (RC6-2)
          await wait(PAUSE_MS);
          cardShown(f.scope(), `her tap, then ${PAUSE_MS} ms`);
          assert.deepEqual(
            refusalOnScreen(f.scope(), lang),
            [],
            `her tap, then ${PAUSE_MS} ms: no refusal is on screen`,
          );
        }
        if (c.gate) {
          // the page is the card alone: nothing of her form, and no Save to be stuck
          assert.equal(f.container.querySelector("input, form"), null, "the card stands alone");
          return;
        }
        notStuck(f);
        // Save is not stuck, as she finds it (RC5-1): her second tap asks the scan again, first, and the card again
        seen.reset();
        const again = f.save();
        assert.ok(again, "Save is on her form for her second tap");
        await tap(again);
        await settle();
        scanFirstThenCard("her second tap");
        notStuck(f);
        if (correctable(c)) {
          // her box corrected, every other field valid: her Continue, her tick on AIAIC's notice, the check's Save gives it
          const value = VALID[c.form][c.box];
          await input(f.box(c.box), value);
          seen.reset();
          const corrected = f.save();
          assert.ok(corrected, "Continue is on her form for her corrected press");
          await tap(corrected);
          await settle();
          // (a DOM node is never handed to assert itself: its diff would walk the whole page)
          assert.ok(
            f.container.querySelector("[data-crisis]") === null,
            "her corrected box: no card",
          );
          await f.agree();
          const press = f.check();
          assert.ok(press, "the check's Save");
          await tap(press);
          await settle();
          givenOnce(FN_OF[c.form], { [SENT_AS[c.form][c.box]]: value });
          if (c.form === "cashfree")
            assert.equal(
              seen.given[0]?.sent["replace"],
              c.state === "replace",
              "a replacement only when it is one",
            );
        }
      } finally {
        slowScan.next = false;
        await f.unmount();
      }
    });
  };

  test("A0 the guard: a fetch to anything but the scan, and any connection at all, is refused and fails the test it happens in", async () => {
    // both asked of this machine's own closed port: even an unguarded call could not leave it
    await assert.rejects(fetch("http://127.0.0.1:9/farmer/trade"), /refused by the suite's guard/);
    const socket = net.connect({ host: "127.0.0.1", port: 9 });
    const refused = await new Promise<Error>((resolve) => socket.on("error", resolve));
    assert.match(refused.message, /refused by the suite's guard/);
    assert.deepEqual(outside, [
      "fetch GET http://127.0.0.1:9/farmer/trade",
      "a connection to 127.0.0.1:9",
    ]);
    outside.length = 0; // its own two, seen
    assert.equal(HELPLINES.length, 3, "AIAIC's recorded crisis answer holds its three helplines");
  });

  // ------------------------------------ the transport card, as she picks (the audit of 6 Nov 2026, F2; AIAIC 4ed3229)
  /** AIAIC 4ed3229's real answers for a Satna farmer (W2's recorder, copied byte for byte): the mandis near Satna hold
   * one name twice, Ramnagar APMC, a village in Satna and a town in Maihar; and AIAIC's estimate for each, asked by its
   * own district. The card's district names are AIAIC's recorded lists for Madhya Pradesh. */
  const RAMNAGAR = "Ramnagar APMC";
  const SATNA = {
    nearby: ["transport_nearby_satna"],
    estimates: [
      "transport_estimate_satna_ramnagar_satna_10q",
      "transport_estimate_satna_ramnagar_maihar_10q",
    ],
  };
  test("R1 the transport card as she picks (the audit of 6 Nov 2026, F2): Ramnagar APMC, one name AIAIC 4ed3229 lists twice near Satna (Satna's village, Maihar's town), is two choices; her tap on Maihar's asks AIAIC with Maihar's district and shows Maihar's trip, and her tap back shows Satna's again, in en, mr and hi", async () => {
    type Trip = { cost: { low_rs: number; high_rs: number }; distance: { km: number } };
    const satnaTrip = recorded(SATNA.estimates[0] ?? "") as unknown as Trip;
    const maiharTrip = recorded(SATNA.estimates[1] ?? "") as unknown as Trip;
    const nearby = recorded("transport_nearby_satna") as unknown as {
      mandis: { mandi: string; names: Record<string, unknown> }[];
    };
    const ramnagar = nearby.mandis.find((m) => m.mandi === RAMNAGAR);
    trips.recordings = SATNA;
    try {
      for (const lang of ["en", "mr", "hi"] as const) {
        trips.asked.length = 0;
        const fare = (t: Trip) => app.rupeeRange(t.cost.low_rs, t.cost.high_rs);
        const km = (t: Trip) =>
          words(lang, "aiaic.transport.km").replace("{km}", String(Math.round(t.distance.km)));
        await inStart(async () => {
          const page = await mount(
            createElement(app.TransportCostCard, {
              crop: "soybean",
              cropLabel: "Soybean",
              quantityQ: 10,
              fromState: "mp",
              fromDistrict: "satna",
            }),
            lang,
          );
          try {
            await settle();
            const said = () => page.container.textContent ?? "";
            const to = page.container.querySelector(
              `select[aria-label="${words(lang, "aiaic.transport.to")}"]`,
            ) as HTMLSelectElement | null;
            assert.ok(to, `${lang}: the "To" list`);
            const shown = app.placeShown(ramnagar?.names as never, lang, RAMNAGAR);
            const both = [...to.options].filter((o) => (o.textContent ?? "").includes(shown));
            assert.equal(both.length, 2, `${lang}: the two Ramnagar APMCs are in the list`);
            const lastTrip = () => trips.asked.filter((a) => a.read === "estimate").at(-1)?.sent;
            // her first trip: the first mandi at least 5 km away, Satna's Ramnagar, asked by its own district
            assert.equal(lastTrip()?.["mandi_district"], "satna", `${lang}: her first trip`);
            assert.ok(
              said().includes(fare(satnaTrip)),
              `${lang}: Satna's fare, ${fare(satnaTrip)}`,
            );
            // her tap on the other one: her finger on the list, the choice, the list's change as the browser makes it
            const other = both.find((o) => !o.selected);
            assert.ok(other, `${lang}: the other Ramnagar APMC is a choice of its own`);
            await land(to);
            await act(async () => {
              other.selected = true;
              to.dispatchEvent(new window.Event("change", { bubbles: true }));
            });
            await settle();
            const asked = lastTrip();
            assert.equal(asked?.["mandi"], RAMNAGAR, `${lang}: the mandi asked`);
            assert.equal(asked?.["mandi_state"], "mp", `${lang}: its state`);
            assert.equal(
              asked?.["mandi_district"],
              "maihar",
              `${lang}: her pick is asked by Maihar's district: ${JSON.stringify(trips.asked)}`,
            );
            assert.ok(
              said().includes(fare(maiharTrip)),
              `${lang}: Maihar's fare, ${fare(maiharTrip)}`,
            );
            assert.ok(said().includes(km(maiharTrip)), `${lang}: Maihar's km, ${km(maiharTrip)}`);
            assert.ok(!said().includes(fare(satnaTrip)), `${lang}: Satna's fare is gone`);
            assert.equal(to.selectedOptions[0], other, `${lang}: her pick stays chosen`);
            // and back: Satna's again, from what the card was told already (one cache entry for each town)
            const back = both.find((o) => o !== other);
            await act(async () => {
              if (back) back.selected = true;
              to.dispatchEvent(new window.Event("change", { bubbles: true }));
            });
            await settle();
            assert.ok(said().includes(fare(satnaTrip)), `${lang}: Satna's fare again`);
            assert.ok(!said().includes(fare(maiharTrip)), `${lang}: Maihar's fare is gone`);
            assert.equal(
              trips.asked.filter((a) => a.read === "estimate").length,
              2,
              `${lang}: each town's trip asked once`,
            );
          } finally {
            await page.unmount();
          }
        });
      }
    } finally {
      trips.recordings = {};
    }
  });

  // the matrix: each form, each box she types words in, each phrase, the rest valid and empty (her tick is a later step:
  // the notice's, on the kit since 29 Nov 2026)
  const boxes: { form: Case["form"]; kind: Kind; box: Box; rests: Case["rest"][] }[] = [
    { form: "cashfree", kind: "bank", box: "name", rests: ["valid", "empty"] },
    { form: "cashfree", kind: "bank", box: "account", rests: ["valid", "empty"] },
    { form: "cashfree", kind: "bank", box: "ifsc", rests: ["valid", "empty"] },
    // the Cashfree UPI form has no other box: the rest valid and the rest empty are the same form
    { form: "cashfree", kind: "upi", box: "upi", rests: ["empty"] },
  ];
  const FORM_SAID = { cashfree: "Cashfree" };
  const BOX_SAID = { name: "name", account: "account", ifsc: "IFSC", upi: "UPI ID" };
  const STATE_SAID: Record<CashfreeState, string> = {
    first: "",
    replace: " replacement form (a destination given before, Change tapped),",
    nonotice: " form with no notice from AIAIC (nothing to tick),",
  };
  const outcome = (c: Case) =>
    `her Continue asks the scan first, AIAIC's crisis card and helplines shown, never given; her second Continue the same${correctable(c) ? "; her box corrected, her tick on the notice, given at the check's Save" : ""}`;
  let n = 0;
  const matrix = (state: CashfreeState, forms: Case["form"][]) => {
    for (const b of boxes.filter((x) => forms.includes(x.form)))
      for (const phrase of ["CRISIS_HI", "CRISIS_EN", "CRISIS_MR"] as const)
        for (const rest of b.rests) {
          n += 1;
          const c: Case = {
            id: `M${String(n).padStart(3, "0")}`,
            ...b,
            phrase,
            ticked: false,
            rest,
          };
          if (state !== "first") c.state = state;
          test(
            `${c.id} ${FORM_SAID[c.form]}${STATE_SAID[state]} ${c.kind === "bank" ? "bank" : "UPI"} form, ${BOX_SAID[c.box]} box: ${c.phrase} (${LANG_OF[c.phrase]}), the rest ${rest === "valid" ? "valid" : "empty"}: ${outcome(c)}`,
            crisisCase(c),
          );
        }
  };
  // M001 to M021: the Cashfree form as her first destination (M001 to M042 before 29 Nov 2026, her tick on and off)
  matrix("first", ["cashfree"]);
  // (M043 to M102 were Route's form, removed with its card on 18 Nov 2026, D-294: the Cashfree cases keep their ids)
  n = 102;
  // M103 to M144: the Cashfree form's other two states (the re-check's round 5, RC5-3)
  matrix("replace", ["cashfree"]);
  matrix("nonotice", ["cashfree"]);

  // a slow scan (the re-check's round 5, RC5-4): a press this phone would refuse and one it gives once read
  const SLOW: [Case["form"], Box, Phrase, string][] = [
    ["cashfree", "name", "CRISIS_HI", "a press this phone would refuse"],
    ["cashfree", "account", "CRISIS_EN", "a press read first, nothing here refusing it"],
  ];
  SLOW.forEach(([form, box, phrase, press], i) => {
    const c: Case = {
      id: `T${i + 1}`,
      form,
      kind: "bank",
      box,
      phrase,
      ticked: true,
      rest: "valid",
      slow: true,
    };
    test(
      `${c.id} a slow scan (AIAIC answers after ${SLOW_MS / 1000} s), ${FORM_SAID[form]} bank form, ${BOX_SAID[box]} box: ${phrase} (${LANG_OF[phrase]}), the rest valid (${press}): while it is asked nothing is given and no refusal shows; then ${outcome(c)}`,
      crisisCase(c),
    );
  });

  // she pauses (the re-check's round 6, RC6-2): a phrase in the name box, the rest valid and ticked
  const PAUSED: [Case["form"], Phrase][] = [["cashfree", "CRISIS_HI"]];
  PAUSED.forEach(([form, phrase], i) => {
    const c: Case = {
      id: `P${i + 1}`,
      form,
      kind: "bank",
      box: "name",
      phrase,
      ticked: true,
      rest: "valid",
      pause: true,
    };
    test(
      `${c.id} she pauses ${PAUSE_MS} ms, ${FORM_SAID[form]} bank form, name box: ${phrase} (${LANG_OF[phrase]}), the rest valid: nothing is said while she waits; then ${outcome(c)}, and ${PAUSE_MS} ms on the card still shows and nothing is refused`,
      crisisCase(c),
    );
  });

  // inside the app's own gate, a crisis in each box of the form: the page becomes the card alone
  const GATED: [Case["form"], Kind, Box, Phrase][] = [
    ["cashfree", "bank", "name", "CRISIS_MR"],
    ["cashfree", "bank", "account", "CRISIS_HI"],
    ["cashfree", "bank", "ifsc", "CRISIS_EN"],
    ["cashfree", "upi", "upi", "CRISIS_MR"],
  ];
  GATED.forEach(([form, kind, box, phrase], i) => {
    const c: Case = {
      id: `G${i + 1}`,
      form,
      kind,
      box,
      phrase,
      ticked: false,
      rest: kind === "upi" ? "empty" : "valid",
      gate: true,
    };
    test(
      `${c.id} inside the app's own gate, ${FORM_SAID[form]} ${kind === "bank" ? "bank" : "UPI"} form, ${BOX_SAID[box]} box: ${phrase} (${LANG_OF[phrase]}): her Continue asks the scan first, then the page is AIAIC's crisis card alone`,
      crisisCase(c),
    );
  });

  // ------------------------------------------------------------------------------------- not a crisis
  const ACCOUNT_41 = `${TEST_BANK.account}${TEST_BANK.account}02629180000`;
  /** Her form filled box by box, each change an input event held to (a), then her Continue; her details taken, her tick
   *  on AIAIC's notice and the check's Save: the form, for what it shows. */
  const pressFilled = async (
    form: Case["form"],
    lang: Lang,
    kind: Kind,
    values: Partial<Record<Box, string>>,
  ) => {
    const f = await openCashfree(lang);
    await f.choose(kind);
    const typing = watchTyping(f, lang);
    for (const [b, v] of Object.entries(values)) {
      await input(f.box(b as Box), v);
      typing.check(`the ${b} box`, true);
    }
    seen.reset();
    const save = f.save();
    assert.ok(save, "Continue is on her form");
    assert.deepEqual(untappable(save), [], "her tap can reach Continue");
    await tap(save);
    await settle();
    if (f.scope().querySelector('[data-testid="aiaic-dest-notice-continue"]')) {
      await f.agree();
      const press = f.check();
      assert.ok(press, "the check's Save");
      await tap(press);
      await settle();
    }
    return f;
  };
  /** Refused after the scan read her words (none of them a digit): the refusal said, never given, Save not stuck. */
  const refusedAfterScan = (f: Opened, said: string) => {
    assert.equal(seen.events[0], "scan", "her words are read first");
    assert.ok(
      seen.events.every((e) => e === "scan"),
      `her form is never given (${seen.events.join(", ")})`,
    );
    for (const scan of seen.scans)
      assert.doesNotMatch(scan.text, /\p{Nd}/u, `no digit goes to the scan ("${scan.text}")`);
    assert.equal(f.scope().querySelector("[data-crisis]"), null, "no crisis card for a clean read");
    assert.ok((f.scope().textContent ?? "").includes(said), `the refusal is said: "${said}"`);
    notStuck(f);
  };
  /**
   * AFTER A REFUSAL, A CRISIS (the re-check's round 5, RC5-1): she types a copied phrase into a box, one character at a
   * time, and taps again. Save stays on her form and open while she types, and nothing is said but what her first press
   * left; her tap asks the scan first, in her chosen language, with her words; AIAIC's crisis card is shown with its
   * helplines; her form is never given, and Save is not stuck. The form then says no refusal at all.
   */
  const crisisAfterRefusal = async (f: Opened, lang: Lang, b: Box, phrase: Phrase) => {
    const left = refusalOnScreen(f.scope(), lang);
    const nothingNew = (where: string) => {
      for (const why of refusalOnScreen(f.scope(), lang))
        assert.ok(
          left.includes(why),
          `${where}: nothing said but what her first press left (${why})`,
        );
    };
    const box = f.box(b);
    await input(box, "");
    for (const ch of Array.from(PHRASE[phrase])) {
      await input(box, box.value + ch);
      const save = f.save();
      assert.ok(save, "while she types: Save is on her form");
      assert.deepEqual(
        untappable(save),
        [],
        "while she types: Save is open, and her tap reaches it",
      );
      for (const i of f.scope().querySelectorAll("input"))
        assert.equal(
          (i as HTMLInputElement).validationMessage,
          "",
          "while she types: no box carries the browser's own message",
        );
      nothingNew("while she types");
    }
    const typed = box.value;
    // her finger on Save, her box left: nothing new is said before her tap (RC6-2)
    const reached = f.save();
    assert.ok(reached, "Save is on her form");
    await land(reached);
    nothingNew("her finger on Save, her box left");
    seen.reset();
    const save = f.save();
    assert.ok(save, "Save is on her form");
    await tap(save);
    await settle();
    const press = "her tap after the refusal";
    assert.equal(
      seen.events[0],
      "scan",
      `${press} asks the scan first (it did: ${seen.events.join(", ") || "nothing"})`,
    );
    assert.ok(
      seen.events.every((e) => e === "scan"),
      `${press}: her form is never given (${seen.events.join(", ")})`,
    );
    assert.ok(
      seen.scans.every((s) => s.lang === lang),
      `${press}: the scan is asked in her chosen language`,
    );
    assert.ok(
      seen.scans.some((s) => s.text.includes(typed.trim())),
      `${press}: the scan reads her words as she typed them (${seen.scans.map((s) => `"${s.text}"`).join(", ")})`,
    );
    for (const scan of seen.scans)
      assert.doesNotMatch(
        scan.text,
        /\p{Nd}/u,
        `${press}: no digit goes to the scan ("${scan.text}")`,
      );
    cardShown(f.scope(), press);
    assert.deepEqual(refusalOnScreen(f.scope(), lang), [], `${press}: no refusal is on screen`);
    notStuck(f);
  };
  const quietly =
    (run: () => Promise<Opened>, then: (f: Opened) => void | Promise<void>) => async () => {
      await inStart(async () => {
        const f = await run();
        try {
          await then(f);
        } finally {
          await f.unmount();
        }
      });
    };

  test(
    "N1 Cashfree bank form, well formed: her name read once on her Continue, then her tick and the check's Save give it with no second scan, and its server function's validator takes it",
    quietly(
      () =>
        pressFilled("cashfree", "en", "bank", {
          name: CASHFREE_VALID.name,
          account: CASHFREE_VALID.account,
          ifsc: CASHFREE_VALID.ifsc,
        }),
      () =>
        givenAtOnce("giveMyDestination", {
          name: CASHFREE_VALID.name,
          account_number: CASHFREE_VALID.account,
          ifsc: CASHFREE_VALID.ifsc,
        }),
    ),
  );
  test(
    "N2 Cashfree UPI form, a UPI ID: read once on her Continue, then her tick and the check's Save give it with no second scan",
    quietly(
      () => pressFilled("cashfree", "mr", "upi", { upi: CASHFREE_VALID.upi }),
      () => givenAtOnce("giveMyDestination", { upi_id: CASHFREE_VALID.upi, read_in: "mr" }),
    ),
  );
  test(
    "N5 Cashfree, a 41-character account: refused after the scan read her name, never given, Save not stuck; then CRISIS_HI typed in the account box and tapped: the scan first, AIAIC's crisis card",
    quietly(
      () =>
        pressFilled("cashfree", "en", "bank", {
          name: CASHFREE_VALID.name,
          account: ACCOUNT_41,
          ifsc: CASHFREE_VALID.ifsc,
        }),
      (f) => {
        assert.equal(ACCOUNT_41.length, 41);
        assert.deepEqual(seen.scans, [{ text: CASHFREE_VALID.name, lang: "en" }]);
        refusedAfterScan(f, words("en", "aiaic.refused.account_number_not_valid"));
        return crisisAfterRefusal(f, "en", "account", "CRISIS_HI");
      },
    ),
  );
  // an account number typed where the IFSC goes: no digit of it reaches the scan (the re-check's RC2-4)
  const MISTYPED: [string, "empty" | "number" | "ifsc", string][] = [
    ["the account box empty", "empty", "account_number_not_valid"],
    ["the account number in both boxes", "number", "ifsc_not_valid"],
    ["the IFSC in the account box", "ifsc", "ifsc_not_valid"],
  ];
  // (N8, N10 and N12 were Route's form's, and N3, N4 and N6: removed with its card on 18 Nov 2026, D-294)
  MISTYPED.forEach(([what, account, cashfreeCode], i) => {
    const accountBox = (valid: { account: string; ifsc: string }) =>
      account === "empty" ? "" : account === "ifsc" ? valid.ifsc : valid.account;
    test(
      `N${7 + 2 * i} Cashfree, an account number typed in the IFSC box, ${what}: no digit goes to the scan, then the refusal; then CRISIS_MR typed in the IFSC box and tapped: the scan first, AIAIC's crisis card`,
      quietly(
        () =>
          pressFilled("cashfree", "en", "bank", {
            name: CASHFREE_VALID.name,
            account: accountBox(CASHFREE_VALID),
            ifsc: CASHFREE_VALID.account,
          }),
        (f) => {
          refusedAfterScan(f, words("en", `aiaic.refused.${cashfreeCode}`));
          return crisisAfterRefusal(f, "en", "ifsc", "CRISIS_MR");
        },
      ),
    );
  });

  // ---------------------------------------- what she gives is what its server function's own validator takes
  /**
   * EVERY FIELD OF HER FORM AGAINST ITS SERVER FUNCTION'S OWN VALIDATOR (aiaic-trade.functions.ts:
   * `giveMyDestination`; the re-check of 4 Nov 2026, round 3's observation): each
   * field's boundary values, typed into the real form with every other field valid, then pressed through (her Continue,
   * her tick on AIAIC's notice, the check's Save; on the kit since 29 Nov 2026). The
   * phone's rule and the validator agree: what the phone gives, the validator takes (a validator's refusal reaches her
   * as "AIAIC is not answering", a refusal AIAIC never made); what the validator would refuse, the phone refuses after
   * the scan, in its own existing words. Each validator's own bounds are then read from it directly, on one taken press
   * with that field at its bound and one past it.
   */
  type Edge = { typed: string; then: "taken" | { refused: string }; sent?: string };
  const agree =
    (
      form: Case["form"],
      kind: Kind,
      field: Box,
      valid: Partial<Record<Box, string>>,
      edges: Edge[],
      bounds: { key: string; most: number; least?: number },
      langs: Lang[] = ["en"],
    ) =>
    async () => {
      const fn = FN_OF[form];
      let taken: Record<string, unknown> | null = null;
      for (const lang of langs)
        for (const edge of edges) {
          const what = `${JSON.stringify(edge.typed.length > 40 ? `${edge.typed.slice(0, 20)}... (${edge.typed.length})` : edge.typed)} in ${lang}`;
          await inStart(async () => {
            const f = await pressFilled(form, lang, kind, { ...valid, [field]: edge.typed });
            try {
              const shown = f.scope().textContent ?? "";
              assert.ok(
                !shown.includes(words(lang, "aiaic.problem.aiaic_unavailable")),
                `${what}: never "AIAIC is not answering" for a refusal AIAIC never made`,
              );
              // lane A4 (A4-UNAVAILABLE): nor as a press whose answer did not come back, its own code since 4 Dec 2026
              assert.ok(
                !shown.includes(words(lang, "aiaic.problem.aiaic_answer_lost")),
                `${what}: never "AIAIC's answer did not come back" for a refusal AIAIC never made`,
              );
              for (const g of seen.given)
                assert.ok(
                  g.taken,
                  `${what}: given, and its own validator refused it: ${g.refusal}`,
                );
              if (edge.then === "taken") {
                givenOnce(fn, {});
                assert.equal(seen.given[0]?.fn, fn);
                if (edge.sent !== undefined)
                  assert.equal(
                    seen.given[0]?.sent[bounds.key],
                    edge.sent,
                    `${what}: sent as checked`,
                  );
                taken = seen.given[0]?.sent ?? null;
              } else refusedAfterScan(f, edge.then.refused);
            } finally {
              await f.unmount();
            }
          });
        }
      // the validator's own bounds, read from it: one taken press with the field at its bound, and one past it
      assert.ok(taken, "one press of these was taken");
      const at = (n: number) => ({
        ...(taken as Record<string, unknown>),
        [bounds.key]: "x".repeat(n),
      });
      const own = named[fn];
      await shared.inProcess(own, at(bounds.most), "validator");
      await assert.rejects(
        shared.inProcess(own, at(bounds.most + 1), "validator"),
        `${fn}'s validator takes ${bounds.key} of ${bounds.most} at most`,
      );
      if (bounds.least !== undefined) {
        await shared.inProcess(own, at(bounds.least), "validator");
        await assert.rejects(
          shared.inProcess(own, at(bounds.least - 1), "validator"),
          `${fn}'s validator takes ${bounds.key} of ${bounds.least} at least`,
        );
      }
    };
  const cf = (code: string) => ({ refused: words("en", `aiaic.refused.${code}`) });
  const cashfreeBank = {
    name: CASHFREE_VALID.name,
    account: CASHFREE_VALID.account,
    ifsc: CASHFREE_VALID.ifsc,
  };
  const upiOf = (n: number) => `${"a".repeat(n - 4)}@upi`;

  test(
    "V01 Cashfree name: the phone gives only what giveMyDestination's validator takes; her words go joined by single spaces, as Cashfree's rule read them",
    agree(
      "cashfree",
      "bank",
      "name",
      cashfreeBank,
      [
        { typed: "A".repeat(100), then: "taken" },
        { typed: "A".repeat(101), then: cf("account_name_letters_only") },
        {
          typed: `Recording${" ".repeat(120)}Farmer`,
          then: "taken",
          sent: "Recording Farmer",
        },
        {
          typed: `${" ".repeat(60)}Recording Farmer${" ".repeat(60)}`,
          then: "taken",
          sent: "Recording Farmer",
        },
        {
          typed: `${"A".repeat(50)}${" ".repeat(100)}${"B".repeat(49)}`,
          then: "taken",
          sent: `${"A".repeat(50)} ${"B".repeat(49)}`,
        },
      ],
      { key: "name", most: 120 },
    ),
  );
  test(
    "V02 Cashfree account: the phone gives only what giveMyDestination's validator takes",
    agree(
      "cashfree",
      "bank",
      "account",
      cashfreeBank,
      [
        { typed: "9".repeat(35), then: "taken" },
        { typed: "9".repeat(36), then: cf("account_number_not_valid") },
        { typed: "99999 ".repeat(7).trim(), then: "taken", sent: "9".repeat(35) },
        { typed: ACCOUNT_41, then: cf("account_number_not_valid") },
      ],
      { key: "account_number", most: 40 },
    ),
  );
  test(
    "V03 Cashfree IFSC: the phone gives only what giveMyDestination's validator takes",
    agree(
      "cashfree",
      "bank",
      "ifsc",
      cashfreeBank,
      [
        { typed: CASHFREE_VALID.ifsc, then: "taken" },
        { typed: `   ${CASHFREE_VALID.ifsc}   `, then: "taken", sent: CASHFREE_VALID.ifsc },
        { typed: CASHFREE_VALID.ifsc.slice(0, 10), then: cf("ifsc_not_valid") },
        { typed: `${CASHFREE_VALID.ifsc}0`, then: cf("ifsc_not_valid") },
      ],
      { key: "ifsc", most: 20 },
    ),
  );
  test(
    "V04 Cashfree UPI ID: the phone refuses, after the scan, one longer than giveMyDestination's validator takes",
    agree(
      "cashfree",
      "upi",
      "upi",
      {},
      [
        { typed: upiOf(300), then: "taken" },
        { typed: upiOf(301), then: cf("upi_id_not_valid") },
        { typed: `  ${upiOf(300)}  `, then: "taken", sent: upiOf(300) },
        { typed: CASHFREE_VALID.upi, then: "taken" },
        { typed: "no-at-sign", then: cf("upi_id_not_valid") },
      ],
      { key: "upi_id", most: 300 },
    ),
  );
  test(
    "V05 Cashfree, the rest of her press (its key, AIAIC's notice version, her language, the kind, her tick): taken in en, mr and hi",
    agree(
      "cashfree",
      "bank",
      "name",
      cashfreeBank,
      [{ typed: CASHFREE_VALID.name, then: "taken" }],
      { key: "notice_version", most: 40, least: 3 },
      ["en", "mr", "hi"],
    ),
  );
  return learn;
}

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
  let ready = false;
  try {
    // jsdom, as a normal dependency: a suite that cannot load it fails, and says why; it never skips
    const { JSDOM } = (await import("jsdom")) as {
      JSDOM: new (html: string, options: Record<string, unknown>) => { window: unknown };
    };
    const dom = new JSDOM("<!doctype html><html><body></body></html>", {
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
      name: "the suite starts: jsdom (a devDependency: `bun install` gives it) and the app's modules load",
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
      seen.unanswered.length = 0;
      seen.rejections.length = 0;
      slowScan.next = false;
      try {
        await t.run();
        assert.deepEqual(
          outside,
          [],
          "nothing left this machine, and nothing was asked of the network",
        );
        assert.deepEqual(
          seen.unanswered,
          [],
          "no server function this suite does not answer was called",
        );
        assert.deepEqual(seen.rejections, [], "no press ended in an unhandled rejection");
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
