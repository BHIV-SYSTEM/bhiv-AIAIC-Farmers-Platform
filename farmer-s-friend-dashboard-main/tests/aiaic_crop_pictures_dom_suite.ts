/**
 * HER CROP PICTURES AND HER OWN CROP PHOTO, DRIVEN AS SHE DRIVES THEM (push 13, 1 Jan 2027;
 * reports/crop_images_2026-12-31/03_PLAN.md 3.1 to 3.4 and 6.3: A-PIC1 to A-PIC4, A-S1 to A-S7 and A-W).
 *
 * Run:  npx tsx tests/aiaic_crop_pictures_dom_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=P1,S3 runs only the tests whose names start so)
 *
 * The plan named A-S1 to A-S5 in the sell kit suite, A-S6 in the trade suite, A-S7 in the step kit suite and A-W in her
 * words and sharing suites: they are here, in one suite with the one harness they share (her picture provider seeded as
 * her root seeds it), so the suites that hold her pages' earlier rules run as they were. Each test's name starts with its
 * plan id.
 *
 * WHAT ANSWERS HER PAGES, AND NOTHING LEAVES THIS MACHINE (as her sell kit suite): AIAIC is a closed port of this machine;
 * every connection is refused; `fetch` answers only the scan's `/safety/check` (AIAIC's recorded crisis answer for a copied
 * crisis phrase) and her own server's `/crop-pictures/manifest` (AIAIC's RECORDED `GET /crop-pictures`, copied by blob id:
 * `crop_pictures_en.json`, through her server's own shaping, `picturesOf` then `answerOf`). Her page's server functions are
 * answered in this process after each one's own validator by AIAIC's RECORDED answers (tests/fixtures/aiaic, never
 * written by hand), as her server reads them: her records (`practice_mine_empty`, `her_trade_photos`), Nashik's crops in
 * Marathi, her district's price, her sale (`practice_listed`), her sharing (`her_sharing_before`,
 * `her_sharing_real_not_open_yet`), her yes (`her_photo_consent_given`), her Stop (`her_photo_stopped`), her photo added
 * (`her_photo_added`) or refused (`her_photo_refused_type`), her photo removed (`her_photo_removed`). Where a test changes a
 * parsed copy of a recording in memory (her photo consent standing), it says so.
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
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(here, "..");
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_crop_pictures_dom_suite";
type Lang = "en" | "mr" | "hi";
const LANGS: readonly Lang[] = ["en", "mr", "hi"];

const ok: (value: unknown, message: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message);
};
const said = (el: unknown) => {
  if (!el || typeof el !== "object" || !("tagName" in el)) return String(el);
  const e = el as Element;
  const id = e.getAttribute("data-testid");
  return `<${e.tagName.toLowerCase()}${id ? ` ${id}` : ""}> "${(e.textContent ?? "").trim().slice(0, 60)}"`;
};
const noEl = (el: unknown, message: string) => {
  if (el) assert.fail(`${message}: ${said(el)} is there`);
};

// ------------------------------------------------------------------------------- the guard: nothing leaves

const outside: string[] = [];
const SCAN_URL = `${process.env["AIAIC_BASE_URL"]}/safety/check`;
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

const recorded = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as Record<
    string,
    unknown
  >;
const CRISIS_ANSWER = recorded("safety_check_crisis")["answer"] as Record<string, unknown>;
/** Her own server's manifest as the page reads it (set once the app's modules are loaded). */
let MANIFEST_BODY = "";
const manifestReads: string[] = [];
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url === "/crop-pictures/manifest" || url === "http://localhost/crop-pictures/manifest") {
    manifestReads.push(url);
    return new Response(MANIFEST_BODY, {
      status: 200,
      headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
    });
  }
  if (url === SCAN_URL && (init?.method ?? "GET") === "POST")
    return new Response(JSON.stringify({ distress: false }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  outside.push(`fetch ${init?.method ?? "GET"} ${url}`);
  throw new TypeError("refused by the suite's guard");
}) as typeof fetch;
void CRISIS_ANSWER;
const rejections: string[] = [];
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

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
  const w = window as unknown as {
    HTMLElement: { prototype: Record<string, unknown> };
    IntersectionObserver: unknown;
  };
  w.HTMLElement.prototype["scrollIntoView"] = function scrollIntoView() {
    /* jsdom does no layout */
  };
  const noScroll = () => undefined;
  for (const k of ["scrollTo", "scroll", "scrollBy"]) {
    Object.defineProperty(window, k, { value: noScroll, configurable: true, writable: true });
    Object.defineProperty(g, k, { value: noScroll, configurable: true, writable: true });
  }
  class NeverSeen {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  w.IntersectionObserver = NeverSeen;
  g["IntersectionObserver"] = NeverSeen;
  Object.defineProperty(window, "innerWidth", { value: 360, configurable: true });
}

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { renderToString } = await import("react-dom/server");
  const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
  const router = await import("@tanstack/react-router");
  const { runWithStartContext } = await import("@tanstack/start-storage-context");
  const { DICTS, I18nProvider, useI18n } = await import("../src/lib/i18n");
  const { Route: SaleRoute } = await import("../src/routes/listing.new");
  const { scanFirst, whoAmI } = await import("../src/lib/aiaic-account.functions");
  const today = await import("../src/lib/aiaic-today");
  const tradeFns = await import("../src/lib/aiaic-trade.functions");
  const { getPlacesCrops, getPlacesDistricts } = await import("../src/lib/places.functions");
  const server = await import("../src/lib/aiaic-trade.server");
  const trade = await import("../src/lib/aiaic-trade");
  const pics = await import("../src/lib/crop-pictures");
  const carried = await import("../src/lib/carried-photo");
  const part = await import("../src/components/farm/aiaic/CropPicture");
  const lotPhoto = await import("../src/components/farm/aiaic/LotPhoto");
  const { Lot } = await import("../src/components/farm/aiaic/AiaicListings");
  const { OfferRow, SaleRow } = await import("../src/components/farm/aiaic/AiaicOrders");
  const { EachSale } = await import("../src/components/farm/aiaic/AiaicPayments");
  const { CropStep } = await import("../src/components/farm/aiaic/storage/StorageSteps");
  const { PickButtons } = await import("../src/components/farm/aiaic/start/StartButtons");
  const { SharingCard } = await import("../src/components/farm/aiaic/SharingCard");
  const shared = await import("./aiaic_shared_scan");
  return {
    React,
    createRoot,
    renderToString,
    QueryClient,
    QueryClientProvider,
    router,
    runWithStartContext,
    DICTS,
    I18nProvider,
    useI18n,
    SaleRoute,
    scanFirst,
    whoAmI,
    today,
    tradeFns,
    getPlacesCrops,
    getPlacesDistricts,
    server,
    trade,
    pics,
    carried,
    part,
    lotPhoto,
    Lot,
    OfferRow,
    SaleRow,
    EachSale,
    CropStep,
    PickButtons,
    SharingCard,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, shared, pics, carried, part } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;

  // AIAIC's library as her browser holds it: AIAIC's recorded answer, through her server's shaping, read again
  const PICTURES_EN = recorded("crop_pictures_en");
  const LIBRARY = pics.picturesOf(
    pics.answerOf(
      pics.picturesOf(PICTURES_EN["answer"]) as NonNullable<ReturnType<typeof pics.picturesOf>>,
    ),
  );
  ok(LIBRARY, "AIAIC's recorded library reads");
  MANIFEST_BODY = JSON.stringify(
    pics.answerOf(pics.picturesOf(PICTURES_EN["answer"]) as NonNullable<typeof LIBRARY>),
  );
  /** A photo her phone made: a real JPEG's first bytes (a data URL, as `photoToSend` gives it). */
  const JPEG = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
    0x00, 0x01, 0x00, 0x00, 0xff, 0xd9,
  ]);
  const PHOTO = `data:image/jpeg;base64,${JPEG.toString("base64")}`;

  // --------------------------------------------- AIAIC's recorded answers to what the page sent, in this process
  const CROPS_NASHIK_MR = recorded("places_crops_nashik_mh_mr")["answer"] as {
    crops: unknown[];
    first_page: string[];
  };
  const MINE = recorded("practice_mine_empty")["answer"];
  const PRICE = recorded("practice_price");
  const LISTED = recorded("practice_listed");
  const LISTING_ID = String((LISTED["answer"] as { listing_id: string }).listing_id);
  const SHARING_BEFORE = recorded("her_sharing_before")["answer"];
  const SHARING_REAL = recorded("her_sharing_real_not_open_yet")["answer"];
  const GIVEN = recorded("her_photo_consent_given")["answer"] as Record<string, unknown>;
  const STOPPED = recorded("her_photo_stopped")["answer"] as Record<string, unknown>;
  const ADDED = recorded("her_photo_added")["answer"] as Record<string, unknown>;
  const REFUSED_TYPE = recorded("her_photo_refused_type");
  const REMOVED = recorded("her_photo_removed")["answer"] as Record<string, unknown>;
  const PHOTO_NOTICE = (SHARING_BEFORE as { photo_notice: { version: string } }).photo_notice;
  /** Her photo consent standing (her yes under the current notice): a parsed copy of `her_sharing_before` changed in
   *  memory by this test (no recording holds a farmer whose photo consent stands), its photo row `shared: true`. */
  const sharingOn = () => {
    const a = JSON.parse(JSON.stringify(SHARING_BEFORE)) as {
      fields: Record<string, unknown>[];
    };
    const row = a.fields.find((f) => f["field"] === "photo") as Record<string, unknown>;
    row["shared"] = true;
    row["since"] = "2027-01-01T03:56:29+00:00";
    row["version_given"] = PHOTO_NOTICE.version;
    return a;
  };
  const inNashik = (sent: Record<string, unknown>) =>
    String(sent["state"] ?? "").toLowerCase() === "mh" &&
    String(sent["district"] ?? "").toLowerCase() === "nashik";
  const unavailable = () => ({ ok: false, problem: app.trade.problem("aiaic_unavailable") });

  const calls: { read: string; sent: Record<string, unknown> }[] = [];
  const sent = (read: string) => calls.filter((c) => c.read === read).map((c) => c.sent);
  let sharingAnswer: unknown = SHARING_BEFORE;
  let addAnswer: (() => unknown) | null = null;
  const account = { username: "practice-farmer" };
  const answers: Record<string, (sent: Record<string, unknown>) => unknown> = {
    getMyTrade: () => ({
      ok: true,
      data: { mine: app.server.mineForBrowser(MINE), cropNames: {}, districtNames: {} },
    }),
    getPlacesDistricts: (s) =>
      shared.recordedTrip("districts", s, {}) ?? {
        ok: false,
        districts: [],
        error: "AIAIC did not answer",
      },
    getPlacesCrops: (s) =>
      inNashik(s) && s["lang"] === "mr"
        ? { ok: true, crops: CROPS_NASHIK_MR.crops, firstPage: CROPS_NASHIK_MR.first_page }
        : { ok: false, crops: [], firstPage: [], error: "AIAIC did not answer" },
    getTripTalukas: () => unavailable(),
    getSalePrice: (s) =>
      inNashik(s) && String(s["crop"]).toLowerCase() === "onion"
        ? { ok: true, data: app.server.referencePriceShown(PRICE["answer"]) }
        : unavailable(),
    sellProduce: () => ({ ok: true, data: { listing_id: LISTING_ID } }),
    getMySharing: () => ({ ok: true, data: app.server.sharingForBrowser(sharingAnswer) }),
    shareMyPhoto: (s) =>
      s["share"]
        ? {
            ok: true,
            data: {
              shared: GIVEN["shared"] === true,
              since: GIVEN["since"],
              ended_at: null,
              notice_version: GIVEN["notice_version"],
              unchanged: false,
            },
          }
        : {
            ok: true,
            data: {
              shared: false,
              since: null,
              ended_at: STOPPED["ended_at"],
              notice_version: null,
              unchanged: false,
            },
          },
    addLotPhoto: (s) =>
      addAnswer
        ? addAnswer()
        : {
            ok: true,
            data: {
              listing_id: String(s["listing_id"]),
              photo: pics.herPhotoOf(ADDED["photo"]),
              replaced: ADDED["replaced"] === true,
            },
          },
    removeLotPhoto: () => ({ ok: true, data: { removed: REMOVED["removed"] === true } }),
  };
  const named: Record<string, unknown> = {
    scanFirst: app.scanFirst,
    whoAmI: app.whoAmI,
    getMyTrade: app.tradeFns.getMyTrade,
    getPlacesDistricts: app.getPlacesDistricts,
    getPlacesCrops: app.getPlacesCrops,
    getTripTalukas: app.tradeFns.getTripTalukas,
    getSalePrice: app.tradeFns.getSalePrice,
    sellProduce: app.tradeFns.sellProduce,
    getMySharing: app.tradeFns.getMySharing,
    shareMyPhoto: app.tradeFns.shareMyPhoto,
    addLotPhoto: app.tradeFns.addLotPhoto,
    removeLotPhoto: app.tradeFns.removeLotPhoto,
  };
  const unanswered: string[] = [];
  const handlers = new Map<unknown, string>();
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
        if (name === "whoAmI")
          return {
            ...ctx,
            result: {
              signedIn: true,
              username: account.username,
              displayName: null,
              signedOutNote: false,
              erasedNote: false,
            },
          };
        if (name && name in answers) {
          // the call's own validator first, as Start's RPC runs it on her server (a read with none takes nothing)
          const valid = (
            typeof ctx["inputValidator"] === "function"
              ? await shared.inProcess(named[name], ctx["data"], "validator")
              : (ctx["data"] ?? {})
          ) as Record<string, unknown>;
          calls.push({ read: name, sent: valid });
          return {
            ...ctx,
            result: (answers[name] as (s: Record<string, unknown>) => unknown)(valid),
          };
        }
        unanswered.push(String(name ?? "a server function this suite does not know"));
        throw new Error("a server function this suite does not answer");
      },
    },
  };
  const inStart = <T>(fn: () => Promise<T>) =>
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
  const waitFor = async <T>(find: () => T, what: string): Promise<NonNullable<T>> => {
    for (let i = 0; i < 80; i++) {
      const v = find();
      if (v) return v as NonNullable<T>;
      await settle(50);
    }
    assert.fail(`${what}: not there after 4 s`);
  };

  /** A query client as her root holds it: AIAIC's library in its cache (her provider's own read, already answered). */
  const clientWithPictures = (pictures: unknown = LIBRARY) => {
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["aiaic-trade-mode"], { mode: "aiaic", problem: null });
    if (pictures !== undefined) qc.setQueryData(["crop-pictures"], pictures);
    return qc;
  };

  // ------------------------------------------------------------------------------------------- mounts
  type Mounted = Awaited<ReturnType<typeof mountEl>>;
  /** Any part of hers in jsdom, inside her providers (her picture provider as her root draws it) and a router. */
  const mountEl = async (
    el: ReturnType<typeof h>,
    lang: Lang,
    { qc = clientWithPictures(), provider = true, address = "/x" } = {},
  ) => {
    window.localStorage.setItem("aiaic.lang", lang);
    const R = app.router;
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            children: provider
              ? h(part.CropPicturesProvider, { children: h(R.Outlet) })
              : h(R.Outlet),
          }),
        }),
    });
    const page = R.createRoute({
      getParentRoute: () => root,
      path: "/x",
      component: () => el,
    });
    const router = R.createRouter({
      routeTree: root.addChildren([page]),
      history: R.createMemoryHistory({ initialEntries: [address] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await settle(200);
    return {
      container,
      qc,
      q: (sel: string) => container.querySelector(sel),
      qa: (sel: string) => [...container.querySelectorAll(sel)],
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
        qc.clear();
      },
    };
  };
  /** Her sale page at an address, as she opens it, her picture provider seeded as her root seeds it. */
  const mountSale = async (address: string, lang: Lang, { keep = false } = {}) => {
    if (!keep) {
      window.localStorage.clear();
      window.sessionStorage.clear();
    }
    window.localStorage.setItem("aiaic.lang", lang);
    const qc = clientWithPictures();
    const R = app.router;
    const language: { set: ((l: Lang) => void) | null } = { set: null };
    function Language() {
      const { setLang } = app.useI18n();
      language.set = setLang;
      return null;
    }
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, {
            initialLang: lang,
            children: h(part.CropPicturesProvider, {
              children: [h(Language, { key: "lang" }), h(R.Outlet, { key: "page" })],
            }),
          }),
        }),
    });
    const page = app.SaleRoute.update({
      id: "/listing/new",
      path: "/listing/new",
      getParentRoute: () => root,
    } as never);
    const router = R.createRouter({
      routeTree: root.addChildren([page as never]),
      history: R.createMemoryHistory({ initialEntries: [address] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await act(async () => {
      await router.load();
      reactRoot.render(h(R.RouterProvider, { router: router as never }));
    });
    await settle(300);
    const q = (sel: string) => container.querySelector(sel);
    return {
      container,
      qc,
      q,
      qa: (sel: string) => [...container.querySelectorAll(sel)],
      stateOf: (id: string) => q(`[data-testid="sell-step-${id}"]`)?.getAttribute("data-state"),
      setLang: async (l: Lang) => {
        await act(async () => {
          language.set?.(l);
        });
        await settle(300);
      },
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
        qc.clear();
      },
    };
  };
  type Sale = Awaited<ReturnType<typeof mountSale>>;
  const openSettled = async (p: Sale, id: string) => {
    for (let i = 0; i < 80 && p.stateOf(id) !== "open"; i++) await settle(50);
    assert.equal(p.stateOf(id), "open", `the ${id} step opens`);
  };
  /** Her sale to its crop step in Marathi (as the sell kit suite: Nashik from her profile, then her language). */
  const toCrop = async (address = "/listing/new") => {
    const p = await mountSale(address, "en");
    await openSettled(p, "crop");
    await p.setLang("mr");
    await waitFor(
      () => p.q('[data-testid="sell-crop-onion"]') || p.q('[data-testid="sell-step-crop-change"]'),
      "AIAIC's recorded crops of Nashik",
    );
    // the address named her crop: taken from the list, so its step is done; Change opens it again
    if (!p.q('[data-testid="sell-crop-onion"]')) {
      await tap(p.q('[data-testid="sell-step-crop-change"]'), "Change the crop");
      await waitFor(() => p.q('[data-testid="sell-crop-onion"]'), "the crops again");
    }
    return p;
  };
  /** On to the check step: onion (unless it is chosen already), 40 quintals, not graded, AIAIC's suggested price. */
  const toCheck = async (p: Sale) => {
    await tap(p.q('[data-testid="sell-crop-onion"]'), "onion");
    await openSettled(p, "quantity");
    await tap(p.q('[data-testid="sell-qty-40"]'), "40 quintals");
    await openSettled(p, "price");
    await waitFor(() => p.q('[data-testid="sell-price-use"]'), "the price step's Use");
    await tap(p.q('[data-testid="sell-price-use"]'), "Use this price");
    await openSettled(p, "check");
    return p;
  };
  const press = (p: Sale) => p.q('[data-testid="sell-check-press"]');
  /** Every value her phone's two storages hold now. */
  const stored = () => {
    const out: string[] = [];
    for (const s of [window.localStorage, window.sessionStorage])
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (k) out.push(`${k}=${s.getItem(k) ?? ""}`);
      }
    return out;
  };
  const picOf = (el: Element | null) =>
    el?.querySelector("[data-picture]")?.getAttribute("data-picture");

  // ============================================================================== A-PIC1: her picture part
  test("P1 A-PIC1 her picture part: her photo marked 'Your photo' with an alt that says it; else the crop's stock picture marked 'Sample picture' (en, mr, hi) with alt=''; else 'No picture held'; a failed load draws the placeholder (her photo the sample first); never the sample mark on her photo nor hers on a stock one; no provider or the data-saver: no stock picture, the names stay", async () => {
    const herPhoto = pics.herPhotoOf(
      ((
        recorded("her_trade_photos")["answer"] as { listings: Record<string, unknown>[] }
      ).listings.find((l) => l["photo"]) ?? {})["photo"],
    );
    ok(herPhoto, "AIAIC's recorded answer holds her photo's block");
    for (const lang of LANGS) {
      const m = await mountEl(
        h("div", null, [
          h(part.CropPicture, { key: "a", crop: "onion", size: "tile", testid: "a" }),
          h(part.CropPicture, {
            key: "b",
            crop: "onion",
            size: "tile",
            photo: herPhoto,
            testid: "b",
          }),
          h(part.CropPicture, {
            key: "c",
            crop: "onion",
            size: "tile",
            carried: PHOTO,
            testid: "c",
          }),
          h(part.CropPicture, { key: "d", crop: "tur", size: "tile", testid: "d" }),
          h(part.CropPicture, {
            key: "e",
            crop: "a key the library does not name",
            size: "tile",
            testid: "e",
          }),
        ]),
        lang,
      );
      try {
        const mark = (id: string) => m.q(`[data-testid="${id}-mark"]`);
        assert.equal(
          m.q('[data-testid="a"]')?.getAttribute("data-picture"),
          "sample",
          `${lang}: onion's sample`,
        );
        assert.equal(
          (mark("a")?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.sample"),
          `${lang}: marked`,
        );
        assert.equal(
          m.q('[data-testid="a-img"]')?.getAttribute("alt"),
          "",
          `${lang}: a sample's alt is empty`,
        );
        assert.equal(
          m.q('[data-testid="b"]')?.getAttribute("data-picture"),
          "hers",
          `${lang}: her photo`,
        );
        assert.equal(
          (mark("b")?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.yours"),
          `${lang}: Your photo`,
        );
        assert.equal(
          m.q('[data-testid="b-img"]')?.getAttribute("alt"),
          words(lang, "aiaic.pic.alt_yours"),
          `${lang}: her photo's alt says what it is`,
        );
        assert.equal(m.q('[data-testid="c"]')?.getAttribute("data-picture"), "carried");
        assert.equal((mark("c")?.textContent ?? "").trim(), words(lang, "aiaic.pic.yours"));
        assert.equal(
          m.q('[data-testid="c-img"]')?.getAttribute("src"),
          PHOTO,
          "her photo from her phone's memory",
        );
        assert.equal(
          m.q('[data-testid="d"]')?.getAttribute("data-picture"),
          "none_held",
          "tur: none held",
        );
        assert.equal(
          (m.q('[data-testid="d-none"]')?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.none_held"),
          `${lang}: the named placeholder`,
        );
        noEl(m.q('[data-testid="d-img"]'), "no picture of another crop for tur");
        noEl(m.q('[data-testid="e"]'), "a key the library does not name: nothing");
        // never the sample mark on her photo, nor hers on a stock one
        for (const id of ["b", "c"])
          ok(
            !(m.q(`[data-testid="${id}"]`)?.textContent ?? "").includes(
              words(lang, "aiaic.pic.sample"),
            ),
            `${id}: no sample mark`,
          );
        ok(
          !(m.q('[data-testid="a"]')?.textContent ?? "").includes(words(lang, "aiaic.pic.yours")),
          "no 'Your photo' on a sample",
        );
        // a failed load: a sample draws the placeholder; her photo draws the sample first, then the placeholder
        await act(async () => {
          m.q('[data-testid="a-img"]')?.dispatchEvent(new window.Event("error"));
        });
        await settle();
        assert.equal(
          m.q('[data-testid="a"]')?.getAttribute("data-picture"),
          "not_loaded",
          `${lang}: a failed sample`,
        );
        assert.equal(
          (m.q('[data-testid="a-none"]')?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.not_loaded"),
          "said as not loaded, never as none held",
        );
        noEl(m.q('[data-testid="a-img"]'), "no broken image");
        await act(async () => {
          m.q('[data-testid="b-img"]')?.dispatchEvent(new window.Event("error"));
        });
        await settle();
        assert.equal(
          m.q('[data-testid="b"]')?.getAttribute("data-picture"),
          "sample",
          "her photo failed: the sample",
        );
        assert.equal(
          (mark("b")?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.sample"),
          "now marked a sample",
        );
      } finally {
        await m.unmount();
      }
    }
    // no provider: no stock picture (the names stay), her own photo still drawn from AIAIC's answer
    const bare = await mountEl(
      h("div", null, [
        h(part.CropPicture, { key: "a", crop: "onion", size: "tile", testid: "a" }),
        h(part.CropPicture, {
          key: "b",
          crop: "onion",
          size: "tile",
          photo: herPhoto,
          testid: "b",
        }),
      ]),
      "mr",
      { provider: false },
    );
    try {
      noEl(bare.q('[data-testid="a"]'), "no provider: no stock picture");
      assert.equal(bare.q('[data-testid="b"]')?.getAttribute("data-picture"), "hers");
    } finally {
      await bare.unmount();
    }
    // the browser's data-saver: no stock picture, her own photo still drawn
    const nav = window.navigator as Navigator & { connection?: unknown };
    Object.defineProperty(nav, "connection", { value: { saveData: true }, configurable: true });
    try {
      const saver = await mountEl(
        h("div", null, [
          h(part.CropPicture, { key: "a", crop: "onion", size: "tile", testid: "a" }),
          h(part.CropPicture, {
            key: "b",
            crop: "onion",
            size: "tile",
            photo: herPhoto,
            testid: "b",
          }),
        ]),
        "hi",
      );
      try {
        noEl(saver.q('[data-testid="a"]'), "data-saver: no stock picture");
        assert.equal(saver.q('[data-testid="b"]')?.getAttribute("data-picture"), "hers");
      } finally {
        await saver.unmount();
      }
    } finally {
      Object.defineProperty(nav, "connection", { value: undefined, configurable: true });
    }
  });

  // ============================================================================== A-PIC2: every A surface of 2.4
  /** 2.4's A rows marked yes: the file that draws it, and the size it draws. */
  const SURFACES_YES: [string, string, string][] = [
    ["A1", "src/routes/index.tsx", "thumb"],
    ["A2", "src/components/farm/aiaic/TodayHome.tsx", "thumb"],
    ["A3", "src/components/farm/aiaic/today/TodayBrief.tsx", "header"],
    ["A4", "src/routes/ask.tsx", "tile"],
    ["A5 A6", "src/components/farm/PhotoFirst.tsx", "tile"],
    ["A7", "src/routes/result.tsx", "header"],
    ["A9", "src/routes/advice.$service.tsx", "header"],
    ["A10 A11 crop step", "src/components/farm/aiaic/storage/StorageSteps.tsx", "tile"],
    ["A10 board", "src/components/farm/aiaic/sell/SellWhereAnswer.tsx", "header"],
    ["A11 answer", "src/routes/storage.tsx", "header"],
    ["A11 pay step", "src/components/farm/aiaic/storage/WarehousePayStep.tsx", "header"],
    ["A12", "src/components/farm/aiaic/risks/IncomeRisksAnswer.tsx", "header"],
    ["A13", "src/components/farm/aiaic/AiaicSellForm.tsx", "tile"],
    ["A14", "src/components/farm/aiaic/AiaicListings.tsx", "thumb"],
    ["A15", "src/components/farm/aiaic/BuyersLookingCard.tsx", "thumb"],
    ["A17", "src/components/farm/aiaic/LotPhoto.tsx", "hero"],
    ["A18", "src/components/farm/aiaic/AiaicOrders.tsx", "thumb"],
    ["A19", "src/components/farm/aiaic/AiaicOrderDetail.tsx", "hero"],
    ["A20", "src/components/farm/aiaic/AiaicPayments.tsx", "thumb"],
    ["A21", "src/components/farm/aiaic/TripSteps.tsx", "thumb"],
    ["A21 cost", "src/components/farm/aiaic/TransportCostCard.tsx", "thumb"],
    ["A22", "src/components/farm/aiaic/GroupPages.tsx", "header"],
  ];
  /** 2.4's A rows marked none, each with why: their files draw no picture part. */
  const SURFACES_NONE: [string, string][] = [
    ["A8 (her photo already)", "src/components/farm/PlantCheck.tsx"],
    ["A16 (inside her lot's card)", "src/components/farm/aiaic/GroupPlanCard.tsx"],
    ["A16", "src/components/farm/aiaic/PooledLine.tsx"],
    ["A23", "src/components/farm/aiaic/PriceBrief.tsx"],
    ["A23", "src/components/farm/aiaic/CropSignals.tsx"],
    ["A23", "src/components/farm/aiaic/WeatherCropStrip.tsx"],
    ["A23", "src/components/farm/aiaic/AnswerAtAGlance.tsx"],
    ["A23", "src/components/farm/aiaic/StorageVerdictCard.tsx"],
    ["A24 (a one-line notice)", "src/components/farm/AccountChip.tsx"],
    ["A25 (a topic)", "src/routes/help.index.tsx"],
    ["A26 (an expert's page)", "src/routes/review.tsx"],
    ["A27 (the demo store)", "src/routes/listings.tsx"],
    ["A27", "src/routes/listing.$listingId.tsx"],
    ["A27", "src/routes/orders.index.tsx"],
    ["A27", "src/routes/payments.tsx"],
  ];
  test("P2 A-PIC2 every A surface of 2.4 marked yes draws the part at its size, and each marked none draws none; her lots, a sale and a payment drawn from AIAIC's recorded answer show her photo where AIAIC says so, else the sample", async () => {
    const found = (file: string) => {
      const p = path.join(APP, file);
      ok(fs.existsSync(p), `${file} is here`);
      return fs.readFileSync(p, "utf-8");
    };
    for (const [row, file, size] of SURFACES_YES) {
      const src = found(file);
      ok(/<CropPicture\b/.test(src), `${row} (${file}) draws the picture part`);
      ok(
        new RegExp(`<CropPicture[^>]*size="${size}"`, "s").test(src),
        `${row} (${file}) draws it at ${size}`,
      );
    }
    for (const [row, file] of SURFACES_NONE) {
      const src = found(file);
      ok(!/CropPicture/.test(src), `${row} (${file}) draws no picture (2.4 says none)`);
    }
    // AIAIC's recorded answer of her trade with photos: each lot as her page draws it
    const mine = app.server.mineForBrowser(recorded("her_trade_photos")["answer"]);
    const data = { mine, cropNames: {}, districtNames: {} };
    const withPhoto = mine.listings.filter((l) => l.photo);
    const without = mine.listings.filter((l) => !l.photo);
    ok(withPhoto.length >= 1 && without.length >= 1, "a lot with her photo and one without");
    const m = await mountEl(
      h(
        "div",
        null,
        mine.listings.map((l) => h(app.Lot, { key: l.listing_id, lot: l, data })),
      ),
      "mr",
    );
    try {
      const cards = m.qa("article");
      assert.equal(cards.length, mine.listings.length, "each lot a card");
      for (const [i, l] of mine.listings.entries()) {
        const card = cards[i] as Element;
        const pic = card.querySelector('[data-testid="lot-pic"]');
        assert.equal(
          pic?.getAttribute("data-picture"),
          l.photo ? "hers" : "sample",
          `${l.listing_id}`,
        );
        const img = card.querySelector('[data-testid="lot-pic-img"]');
        if (l.photo)
          ok(
            (img?.getAttribute("src") ?? "").startsWith(`/my-photos/${l.photo.photo_id}/`),
            "her photo from her own server, as her",
          );
        else
          ok(
            (img?.getAttribute("src") ?? "").startsWith("/crop-pictures/files/onion."),
            "the sample",
          );
        assert.equal(
          (card.querySelector('[data-testid="lot-pic-mark"]')?.textContent ?? "").trim(),
          words("mr", l.photo ? "aiaic.pic.yours" : "aiaic.pic.sample"),
          "its mark in her card's line",
        );
        const line = card.querySelector('[data-testid="lot-photo-line"]');
        ok(line, "her lot says what happens to its photo");
      }
      // AIAIC's team took a photo off: said kindly, with its reason, and "Add another photo" on the open lot
      const notFit = mine.listings.find((l) => l.photo_not_fit);
      ok(notFit, "a lot whose photo AIAIC's team took off");
      const card = cards[mine.listings.indexOf(notFit)] as Element;
      assert.equal(
        card.querySelector('[data-testid="lot-photo-line"]')?.getAttribute("data-line"),
        "not_fit",
      );
      assert.equal(
        (card.querySelector('[data-testid="lot-photo-line"]')?.textContent ?? "").trim(),
        words("mr", `aiaic.pic.not_fit.${notFit.photo_not_fit}`),
      );
      assert.equal(
        (card.querySelector('[data-testid="lot-photo-add"]')?.textContent ?? "").trim(),
        words("mr", "aiaic.pic.add_another"),
      );
    } finally {
      await m.unmount();
    }
    // her sales and payments: her photo of the sale's lot where AIAIC says so
    const order = mine.orders.find((o) => o.photo);
    ok(order, "a sale with her photo");
    const s = await mountEl(
      h("div", null, [
        h(app.SaleRow, { key: "s", order, data }),
        h(app.EachSale, { key: "p", data }),
      ]),
      "hi",
    );
    try {
      assert.equal(
        s.q('[data-testid="sale-pic"]')?.getAttribute("data-picture"),
        "hers",
        "her sale's row",
      );
      assert.equal(
        s.q('[data-testid="payment-pic"]')?.getAttribute("data-picture"),
        "hers",
        "her payment's row",
      );
      assert.equal(
        (s.q('[data-testid="payment-pic-mark"]')?.textContent ?? "").trim(),
        words("hi", "aiaic.pic.yours"),
      );
    } finally {
      await s.unmount();
    }
  });

  // ============================================================================== A-PIC3: the sample's one line
  test("P3 A-PIC3 the sample's one-line explanation where a page first shows sample pictures (her storage and sell-where crop step), in her language; none with no sample drawn", async () => {
    const rows = CROPS_NASHIK_MR.crops as { crop: string; name: string; name_en: string }[];
    for (const lang of LANGS) {
      const m = await mountEl(
        h(app.CropStep, {
          crops: { rows, reading: false, failed: false, onRetry: () => undefined },
          firstPage: CROPS_NASHIK_MR.first_page,
          chosen: "",
          onChoose: () => undefined,
        }),
        lang,
      );
      try {
        assert.equal(
          (m.q('[data-testid="store-crops-legend"]')?.textContent ?? "").trim(),
          words(lang, "aiaic.pic.sample_legend"),
          `${lang}: the line`,
        );
        const legend = m.q('[data-testid="store-crops-legend"]') as Element;
        const firstPic = m.q('[data-testid="store-crop-pic"]') as Element;
        ok((legend.compareDocumentPosition(firstPic) & 4) !== 0, "said before the first picture");
      } finally {
        await m.unmount();
      }
    }
    const none = await mountEl(
      h(app.CropStep, {
        crops: { rows, reading: false, failed: false, onRetry: () => undefined },
        firstPage: CROPS_NASHIK_MR.first_page,
        chosen: "",
        onChoose: () => undefined,
      }),
      "mr",
      { provider: false },
    );
    try {
      noEl(none.q('[data-testid="store-crops-legend"]'), "no sample drawn: no line");
    } finally {
      await none.unmount();
    }
  });

  // ============================================================================== A-PIC4: sizes
  test("P4 A-PIC4 every picture gives srcset of its three files with a sizes for its layout, width and height (4:3), loading=lazy but on the first screen, decoding=async; the files from her own /crop-pictures/files/, her photo from her own /my-photos/", async () => {
    const herPhoto = pics.herPhotoOf(ADDED["photo"]);
    ok(herPhoto, "AIAIC's recorded block of her photo");
    const m = await mountEl(
      h("div", null, [
        h(part.CropPicture, { key: "t", crop: "onion", size: "thumb", testid: "t" }),
        h(part.CropPicture, {
          key: "h",
          crop: "onion",
          size: "header",
          priority: true,
          testid: "h",
        }),
        h(part.CropPicture, { key: "l", crop: "onion", size: "tile", testid: "l" }),
        h(part.CropPicture, { key: "e", crop: "onion", size: "hero", priority: true, testid: "e" }),
        h(part.CropPicture, {
          key: "m",
          crop: "onion",
          size: "hero",
          photo: herPhoto,
          testid: "m",
        }),
      ]),
      "en",
    );
    try {
      const onion = LIBRARY.pictures["onion"];
      ok(onion, "the library holds onion");
      const want: Record<string, [string, string, string, string]> = {
        t: ["64", "48", "64px", "lazy"],
        h: ["96", "72", "96px", "eager"],
        l: ["320", "240", "(min-width: 640px) 12rem, 45vw", "lazy"],
        e: ["640", "480", "(min-width: 640px) 20rem, 90vw", "eager"],
      };
      for (const [id, [w, hh, sizes, loading]] of Object.entries(want)) {
        const img = m.q(`[data-testid="${id}-img"]`) as HTMLImageElement;
        ok(img, `${id}: a picture`);
        assert.equal(img.getAttribute("width"), w, `${id}: width`);
        assert.equal(img.getAttribute("height"), hh, `${id}: height`);
        assert.equal(Number(w) / Number(hh), 4 / 3, `${id}: 4:3`);
        assert.equal(img.getAttribute("sizes"), sizes, `${id}: sizes for its layout`);
        assert.equal(img.getAttribute("loading"), loading, `${id}: loading`);
        assert.equal(img.getAttribute("decoding"), "async", `${id}: decoding`);
        const set = (img.getAttribute("srcset") ?? "").split(",").map((x) => x.trim());
        assert.deepEqual(
          set,
          onion.files.map((f) => `/crop-pictures/files/${f.name} ${f.w}w`),
          `${id}: the three files, from her own origin`,
        );
        ok(
          (img.getAttribute("src") ?? "").startsWith("/crop-pictures/files/onion."),
          `${id}: src hers`,
        );
      }
      const mine = m.q('[data-testid="m-img"]') as HTMLImageElement;
      assert.deepEqual(
        (mine.getAttribute("srcset") ?? "").split(",").map((x) => x.trim()),
        herPhoto.sizes.map((w) => `/my-photos/${herPhoto.photo_id}/${w} ${w}w`),
        "her photo's sizes, from her own server",
      );
      assert.equal(mine.getAttribute("src"), `/my-photos/${herPhoto.photo_id}/640`);
      // no picture leaves her own origin: every address is a path of hers
      for (const img of m.qa("img"))
        for (const a of [img.getAttribute("src") ?? "", img.getAttribute("srcset") ?? ""])
          ok(!/https?:\/\//.test(a), `no other host: ${a.slice(0, 60)}`);
    } finally {
      await m.unmount();
    }
    // her root's provider reads the library from her own server's /crop-pictures/manifest
    manifestReads.length = 0;
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const read = await mountEl(
      h(part.CropPicture, { crop: "onion", size: "tile", testid: "r" }),
      "mr",
      {
        qc,
      },
    );
    try {
      await waitFor(() => read.q('[data-testid="r"]'), "the picture once the library is read");
      assert.deepEqual(
        manifestReads,
        ["/crop-pictures/manifest"],
        "read once, from her own origin",
      );
    } finally {
      await read.unmount();
    }
  });

  // ============================================================================== A-S1: no photo, no new press
  test("S1 A-S1 a sale lists with no photo and no new press: each crop button carries its picture (the sample, or the placeholder), the sample's line above them; her sale's body as before; no sharing read and no photo sent; her listed lot says buyers see a sample picture", async () => {
    await inStart(async () => {
      await learn();
      calls.length = 0;
      carried.dropEveryPhoto();
      const p = await toCrop();
      try {
        const onion = p.q('[data-testid="sell-crop-onion"]') as Element;
        ok(onion.hasAttribute("data-picture"), "the crop button carries a picture");
        assert.equal(picOf(onion), "sample");
        assert.equal(
          (
            onion.querySelector('[data-testid="sell-crop-onion-pic-mark"]')?.textContent ?? ""
          ).trim(),
          words("mr", "aiaic.pic.sample"),
        );
        const tur = p.q('[data-testid="sell-crop-tur"]');
        assert.equal(
          picOf(tur),
          "none_held",
          "tur: the named placeholder, never another crop's picture",
        );
        assert.equal(
          (p.q('[data-testid="sell-crops-legend"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.pic.sample_legend"),
        );
        await toCheck(p);
        assert.equal(
          picOf(p.q('[data-testid="sell-check-pic"]')?.parentElement ?? null),
          "sample",
          "the check step: the sample",
        );
        ok(p.q('[data-testid="sell-photo-add"]'), "Add your photo, optional");
        await tap(press(p), "List it");
        await waitFor(() => p.q('[data-testid="sell-done"]'), "listed");
        const sales = sent("sellProduce");
        assert.equal(sales.length, 1, "one sale");
        assert.deepEqual(
          Object.keys(sales[0] ?? {}).sort(),
          [
            "ask_price_per_q",
            "crop",
            "district",
            "grade",
            "key",
            "quantity_q",
            "sell_notice_version",
            "state",
          ],
          "her sale's body: no photo field (AIAIC's SellIn takes none)",
        );
        assert.equal(sent("getMySharing").length, 0, "no sharing read: no photo of hers");
        assert.equal(sent("addLotPhoto").length, 0, "no photo sent");
        assert.equal(sent("shareMyPhoto").length, 0, "no new press");
        assert.equal(
          (p.q('[data-testid="sell-listed-sample"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.pic.line.sample"),
        );
      } finally {
        await p.unmount();
      }
    });
  });

  // ============================================================================== A-S2: the carried photo
  test("S2 A-S2 her identification photo carried in memory: her sell page for that crop shows it on the crop she confirmed and on the check step; another crop does not, and choosing another crop drops it; an hour passing drops it; nothing is written to her phone's storage; only photo-first's Correct and her kept crop carry one, never the plant check's; a sign-out drops it", async () => {
    await inStart(async () => {
      await learn();
      carried.dropEveryPhoto();
      carried.carryPhoto("onion", PHOTO);
      const p = await toCrop("/listing/new?crop=onion");
      try {
        const onion = p.q('[data-testid="sell-crop-onion"]') as Element;
        assert.equal(picOf(onion), "carried", "her photo on the crop she confirmed");
        assert.equal(
          (
            onion.querySelector('[data-testid="sell-crop-onion-pic-mark"]')?.textContent ?? ""
          ).trim(),
          words("mr", "aiaic.pic.yours"),
        );
        assert.equal(
          picOf(p.q('[data-testid="sell-crop-maize"]')),
          "sample",
          "another crop: its sample",
        );
        ok(
          !stored().some((v) => v.includes("data:image")),
          "nothing of her photo in her phone's storage",
        );
        await toCheck(p);
        assert.equal(
          picOf(p.q('[data-testid="sell-check-pic"]')?.parentElement ?? null),
          "carried",
          "the check step: her photo",
        );
        // another crop chosen at the check step: the photo is of onion only, so it goes
        const change = p.q('[data-testid="sell-check-change-crop"]');
        await tap(change, "Change the crop");
        await openSettled(p, "crop");
        await tap(p.q('[data-testid="sell-crop-maize"]'), "maize");
        assert.equal(carried.carriedPhoto("onion"), null, "another crop chosen: dropped");
      } finally {
        await p.unmount();
      }
    });
    // an hour passing drops it; a sign-out (every photo held) drops it
    carried.carryPhoto("onion", PHOTO);
    assert.equal(carried.carriedPhoto("onion"), PHOTO);
    assert.equal(
      carried.carriedPhoto("onion", Date.now() + carried.CARRY_MS + 1_000),
      null,
      "an hour passed",
    );
    carried.carryPhoto("onion", PHOTO);
    carried.dropEveryPhoto();
    assert.equal(carried.carriedPhoto("onion"), null, "dropped at once");
    carried.carryPhoto("onion", "https://elsewhere.example/photo.jpg");
    assert.equal(
      carried.carriedPhoto("onion"),
      null,
      "only a photo her phone made, never an address",
    );
    // the store keeps it in memory only, and only the two identifications carry one
    const store = fs.readFileSync(path.join(APP, "src", "lib", "carried-photo.ts"), "utf-8");
    for (const api of ["localStorage", "sessionStorage", "indexedDB", "document.cookie", "caches"])
      ok(
        !store.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "").includes(api),
        `the store never uses ${api}`,
      );
    const callers: string[] = [];
    const walk = (dir: string): void => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true }))
        if (e.isDirectory()) walk(path.join(dir, e.name));
        else if (
          /\.tsx?$/.test(e.name) &&
          /\bcarryPhoto\(/.test(fs.readFileSync(path.join(dir, e.name), "utf-8"))
        )
          callers.push(path.relative(APP, path.join(dir, e.name)).replaceAll("\\", "/"));
    };
    walk(path.join(APP, "src"));
    assert.deepEqual(
      callers.sort(),
      [
        "src/components/farm/PhotoFirst.tsx",
        "src/components/farm/location/StartFromPhoto.tsx",
        "src/lib/carried-photo.ts",
      ],
      "only photo-first's Correct and her kept crop carry a photo (never the plant check's)",
    );
    const chip = fs.readFileSync(
      path.join(APP, "src", "components", "farm", "AccountChip.tsx"),
      "utf-8",
    );
    const signOut = chip.slice(chip.indexOf("const out = useMutation"));
    ok(/dropEveryPhoto\(\)/.test(signOut.slice(0, 900)), "her sign-out drops every photo held");
  });

  // ============================================================================== A-S3: her one choice
  test("S3 A-S3 her one choice, once: 'Yes, show it' sends the field photo, the photo notice's version and the language, then her photo goes with her lot after List it; her yes standing, the next lot asks nothing ('Your photo will show with your lot'); 'Not now' keeps the sample, sends no photo and this phone waits 30 days; a real farmer before the go-live: only she sees it, nothing asked", async () => {
    await inStart(async () => {
      await learn();
      // her yes
      calls.length = 0;
      sharingAnswer = SHARING_BEFORE;
      carried.dropEveryPhoto();
      carried.carryPhoto("onion", PHOTO);
      const p = await toCrop("/listing/new?crop=onion");
      try {
        await toCheck(p);
        const q = await waitFor(() => p.q('[data-testid="photo-q"]'), "her one choice");
        assert.equal((q.textContent ?? "").trim(), words("mr", "aiaic.pic.q"));
        await tap(p.q('[data-testid="photo-notice-toggle"]'), "What this means");
        assert.equal(
          p.q('[data-testid="photo-notice"]')?.getAttribute("data-version"),
          PHOTO_NOTICE.version,
        );
        await tap(p.q('[data-testid="photo-yes"]'), "Yes, show it");
        const yes = sent("shareMyPhoto");
        assert.equal(yes.length, 1, "one press");
        const body = { ...yes[0] };
        ok(typeof body["key"] === "string", "its key");
        delete body["key"];
        assert.deepEqual(body, {
          field: "photo",
          share: true,
          notice_version: PHOTO_NOTICE.version,
          shown_in: "mr",
        });
        await waitFor(() => p.q('[data-testid="photo-will-show"]'), "her photo will show");
        await tap(press(p), "List it");
        await waitFor(() => p.q('[data-testid="sell-done"]'), "listed");
        await waitFor(
          () => sent("addLotPhoto").length === 1,
          "her photo sent after her lot was listed",
        );
        const up = sent("addLotPhoto")[0] ?? {};
        assert.equal(up["listing_id"], LISTING_ID, "with her new lot");
        assert.equal(up["image"], PHOTO, "her photo as her phone made it");
        await waitFor(
          () => p.q('[data-testid="sell-photo-sending"][data-state="added"]'),
          "AIAIC kept it: said",
        );
        assert.equal(carried.carriedPhoto("onion"), null, "sent: no longer held in memory");
      } finally {
        await p.unmount();
      }
      // her yes standing: a later lot with a photo asks nothing
      calls.length = 0;
      sharingAnswer = sharingOn();
      carried.carryPhoto("onion", PHOTO);
      const later = await toCrop("/listing/new?crop=onion");
      try {
        await toCheck(later);
        await waitFor(() => later.q('[data-testid="photo-will-show"]'), "her yes stands");
        noEl(later.q('[data-testid="photo-q"]'), "asked no more");
        ok(later.q('[data-testid="photo-dont-add"]'), "Don't add this one");
        await tap(press(later), "List it");
        await waitFor(() => sent("addLotPhoto").length === 1, "her photo goes with no question");
        assert.equal(sent("shareMyPhoto").length, 0, "no new press");
      } finally {
        await later.unmount();
      }
      // "Not now": the sample stays, no photo is sent, and this phone waits 30 days
      calls.length = 0;
      sharingAnswer = SHARING_BEFORE;
      carried.carryPhoto("onion", PHOTO);
      const no = await toCrop("/listing/new?crop=onion");
      try {
        await toCheck(no);
        await waitFor(() => no.q('[data-testid="photo-q"]'), "her one choice");
        await tap(no.q('[data-testid="photo-not-now"]'), "Not now");
        assert.equal(
          (no.q('[data-testid="photo-choice"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.pic.not_now_done"),
        );
        const kept = JSON.parse(window.localStorage.getItem(app.lotPhoto.NOT_NOW_KEY) ?? "{}") as {
          who?: string;
          at?: number;
        };
        assert.equal(
          kept.who,
          app.today.accountMark(account.username),
          "her account's mark, never her name",
        );
        ok(typeof kept.at === "number", "and the moment");
        ok(!stored().some((v) => v.includes("data:image")), "no photo in her phone's storage");
        await tap(press(no), "List it");
        await waitFor(() => no.q('[data-testid="sell-done"]'), "listed");
        assert.equal(sent("addLotPhoto").length, 0, "Not now: no photo sent");
        assert.equal(sent("shareMyPhoto").length, 0, "nothing said to AIAIC");
      } finally {
        await no.unmount();
      }
      const who = app.today.accountMark(account.username);
      ok(app.lotPhoto.notNowRecently(who), "within 30 days: not asked");
      ok(!app.lotPhoto.notNowRecently("another account's mark"), "another account's: asked");
      ok(
        !app.lotPhoto.notNowRecently(who, Date.now() + 31 * 24 * 60 * 60_000),
        "after 30 days: asked again",
      );
      // a real farmer before the owner's go-live: her photo stays on her phone, and nothing is asked
      calls.length = 0;
      window.localStorage.removeItem(app.lotPhoto.NOT_NOW_KEY);
      sharingAnswer = SHARING_REAL;
      carried.carryPhoto("onion", PHOTO);
      const real = await toCrop("/listing/new?crop=onion");
      try {
        await toCheck(real);
        await waitFor(() => real.q('[data-testid="photo-only-you"]'), "only she sees it");
        assert.equal(
          (real.q('[data-testid="photo-only-you-why"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.share.why.photo_not_open_yet"),
        );
        noEl(real.q('[data-testid="photo-q"]'), "nothing asked AIAIC cannot keep");
        await tap(press(real), "List it");
        await waitFor(() => real.q('[data-testid="sell-done"]'), "listed");
        assert.equal(sent("addLotPhoto").length, 0, "her photo never leaves her phone");
      } finally {
        await real.unmount();
        sharingAnswer = SHARING_BEFORE;
      }
    });
  });

  // ============================================================================== A-S4, A-S5: her presses
  test("S4 A-S4 A-S5 'Add your photo' takes her photo through her own PhotoPick (made smaller on her phone) and shows it; 'Don't add this one' leaves it off; a refused sending is said on her lot with its reason and Try again (never silent), a lost one keeps its key; on her lot's page 'Remove this photo' and 'Stop showing my photos' each send their one press", async () => {
    await inStart(async () => {
      await learn();
      calls.length = 0;
      sharingAnswer = sharingOn();
      carried.dropEveryPhoto();
      const p = await toCrop();
      try {
        await toCheck(p);
        await tap(p.q('[data-testid="sell-photo-add"]'), "Add your photo");
        const input = (await waitFor(
          () => p.q('[data-testid="sell-photo-add-pick-gallery-file"]'),
          "her gallery's file box",
        )) as HTMLInputElement;
        const file = new window.File([new Uint8Array(JPEG)], "IMG_2027_her_name.jpg", {
          type: "image/jpeg",
        });
        Object.defineProperty(input, "files", { value: [file], configurable: true });
        await act(async () => {
          input.dispatchEvent(new window.Event("change", { bubbles: true }));
        });
        await waitFor(
          () => picOf(p.q('[data-testid="sell-check-pic"]')?.parentElement ?? null) === "carried",
          "her added photo on the check step",
        );
        await waitFor(() => p.q('[data-testid="photo-will-show"]'), "her yes stands: it will show");
        // "Don't add this one": left off this lot, the sample again, and she may add one
        await tap(p.q('[data-testid="photo-dont-add"]'), "Don't add this one");
        assert.equal(picOf(p.q('[data-testid="sell-check-pic"]')?.parentElement ?? null), "sample");
        assert.equal(
          (p.q('[data-testid="sell-photo-left-off"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.pic.dont_add_done"),
        );
        ok(p.q('[data-testid="sell-photo-add"]'), "Add your photo again");
        // added again, then a refused sending after List it: said on her lot, with Try again
        await tap(p.q('[data-testid="sell-photo-add"]'), "Add your photo");
        const again = (await waitFor(
          () => p.q('[data-testid="sell-photo-add-pick-gallery-file"]'),
          "her gallery's file box",
        )) as HTMLInputElement;
        Object.defineProperty(again, "files", { value: [file], configurable: true });
        await act(async () => {
          again.dispatchEvent(new window.Event("change", { bubbles: true }));
        });
        await waitFor(() => p.q('[data-testid="photo-will-show"]'), "her photo again");
        addAnswer = () => ({
          ok: false,
          problem: app.server.refusalOf(415, REFUSED_TYPE["answer"]),
        });
        await tap(press(p), "List it");
        await waitFor(() => p.q('[data-testid="sell-done"]'), "her lot listed all the same");
        const failed = await waitFor(
          () => p.q('[data-testid="sell-photo-sending"][data-state="failed"]'),
          "the failed sending said",
        );
        ok(
          (failed.textContent ?? "").includes(words("mr", "aiaic.pic.failed")),
          "said, never silent",
        );
        assert.equal(
          (p.q('[data-testid="sell-photo-sending-why"]')?.textContent ?? "").trim(),
          words("mr", "aiaic.pic.refused.photo_type_not_taken"),
          "with its reason in her words",
        );
        const first = sent("addLotPhoto")[0]?.["key"];
        // a lost answer next: Try again sends again; AIAIC's refusal had landed, so a new key
        addAnswer = () => ({ ok: false, problem: app.trade.problem("aiaic_answer_lost") });
        await tap(p.q('[data-testid="sell-photo-sending-retry"]'), "Try again");
        const second = sent("addLotPhoto")[1]?.["key"];
        ok(second && second !== first, "after a refusal: a new press");
        await tap(p.q('[data-testid="sell-photo-sending-retry"]'), "Try again");
        assert.equal(
          sent("addLotPhoto")[2]?.["key"],
          second,
          "no answer came: the same press, its same key",
        );
        ok(carried.failedPhoto(LISTING_ID), "held in the tab's memory for her lot's page");
      } finally {
        addAnswer = null;
        await p.unmount();
      }
      // her lot's page: Remove this photo, then Stop showing my photos
      const mine = app.server.mineForBrowser(recorded("her_trade_photos")["answer"]);
      const lot = mine.listings.find((l) => l.photo && l.status === "open");
      ok(lot, "an open lot with her photo");
      for (const [press, read, done] of [
        ["lot-photo-remove", "removeLotPhoto", "removed"],
        ["lot-photo-stop", "shareMyPhoto", "stopped"],
      ] as const) {
        calls.length = 0;
        const m = await mountEl(h(app.lotPhoto.LotPhotoPanel, { lot }), "mr");
        try {
          assert.equal(
            m.q('[data-testid="lot-hero"]')?.getAttribute("data-picture"),
            "hers",
            "her photo heads her lot",
          );
          await tap(m.q(`[data-testid="${press}"]`), press);
          const one = sent(read);
          assert.equal(one.length, 1, `${press}: one press`);
          if (read === "removeLotPhoto") assert.equal(one[0]?.["listing_id"], lot.listing_id);
          else
            assert.deepEqual(
              { ...one[0], key: "k" },
              { key: "k", field: "photo", share: false },
              "her Stop asks no version",
            );
          assert.equal(m.q('[data-testid="lot-photo-done"]')?.getAttribute("data-done"), done);
          assert.equal(
            (m.q('[data-testid="lot-photo-done"]')?.textContent ?? "").trim(),
            words("mr", `aiaic.pic.${done}`),
          );
        } finally {
          await m.unmount();
        }
      }
      sharingAnswer = SHARING_BEFORE;
    });
  });

  // ===================================================== P13-5 of push 13's check: a photo her phone cannot draw again
  test("S4b a kind of photo her phone cannot draw again (a HEIC, a file with no kind) stays on her phone: 'Add your photo' says it cannot be used, in her words; nothing is held, carried or sent, and her lot keeps the sample", async () => {
    await inStart(async () => {
      await learn();
      calls.length = 0;
      sharingAnswer = sharingOn();
      carried.dropEveryPhoto();
      const p = await toCrop();
      try {
        await toCheck(p);
        await tap(p.q('[data-testid="sell-photo-add"]'), "Add your photo");
        const input = (await waitFor(
          () => p.q('[data-testid="sell-photo-add-pick-gallery-file"]'),
          "her gallery's file box",
        )) as HTMLInputElement;
        for (const [type, name] of [
          ["image/heic", "IMG_2027.heic"],
          ["", "IMG_2027"],
        ]) {
          const file = new window.File([new Uint8Array(JPEG)], name, { type });
          Object.defineProperty(input, "files", { value: [file], configurable: true });
          await act(async () => {
            input.dispatchEvent(new window.Event("change", { bubbles: true }));
          });
          const said = await waitFor(
            () => p.q('[data-testid="sell-photo-add-refused"]'),
            `a ${type || "file with no kind"} said on her phone`,
          );
          assert.equal(said?.getAttribute("data-code"), "photo_type_not_taken");
          assert.equal(
            (said?.textContent ?? "").trim(),
            words("mr", "aiaic.pic.refused.photo_type_not_taken"),
          );
          assert.equal(
            picOf(p.q('[data-testid="sell-check-pic"]')?.parentElement ?? null),
            "sample",
            "nothing held: her check step keeps the crop's sample",
          );
          noEl(p.q('[data-testid="photo-will-show"]'), "no photo of hers to show");
        }
        await tap(press(p), "List it");
        await waitFor(() => p.q('[data-testid="sell-done"]'), "her lot listed with the sample");
        assert.equal(sent("addLotPhoto").length, 0, "nothing of that photo left her phone");
      } finally {
        await p.unmount();
      }
      sharingAnswer = SHARING_BEFORE;
    });
  });

  // ============================================================================== A-S6: her lots and sales
  test("S6 A-S6 her lots, one lot, offers, sales and payments show her kept photo when AIAIC's answer gives photo, else the sample; after her Stop (AIAIC's answer holds none) every one shows the sample; her server asks her trade with photos=1 and passes photo and photo_not_fit field by field", async () => {
    for (const [name, want] of [
      ["her_trade_photos", "as AIAIC says"],
      ["her_trade_after_stop", "sample"],
      ["her_trade_photo_waiting_check", "as AIAIC says"],
    ] as const) {
      const mine = app.server.mineForBrowser(recorded(name)["answer"]);
      const data = { mine, cropNames: {}, districtNames: {} };
      for (const l of mine.listings) {
        ok("photo" in l, `${name}: each lot says photo`);
        if (want === "sample") assert.equal(l.photo, null, `${name}: no photo after her Stop`);
      }
      const offers = app.trade.offerViews(mine);
      const m = await mountEl(
        h("div", null, [
          ...mine.listings.map((l) => h(app.Lot, { key: l.listing_id, lot: l, data })),
          ...mine.listings.map((l) =>
            h(app.lotPhoto.LotPhotoPanel, { key: `p${l.listing_id}`, lot: l }),
          ),
          ...offers.map((v) => h(app.OfferRow, { key: v.offer.offer_id, view: v, data })),
          ...mine.orders.map((o) => h(app.SaleRow, { key: o.order_id, order: o, data })),
          h(app.EachSale, { key: "pay", data }),
        ]),
        "en",
      );
      try {
        const kinds = (id: string) =>
          m.qa(`[data-testid="${id}"]`).map((e) => e.getAttribute("data-picture"));
        const wantOf = (photo: unknown) => (photo ? "hers" : "sample");
        assert.deepEqual(
          kinds("lot-pic"),
          mine.listings.map((l) => wantOf(l.photo)),
          `${name}: her lots`,
        );
        assert.deepEqual(
          kinds("lot-hero"),
          mine.listings.map((l) => wantOf(l.photo)),
          `${name}: one lot`,
        );
        assert.deepEqual(
          kinds("offer-pic"),
          offers.map((v) => wantOf(v.listing.photo)),
          `${name}: offers`,
        );
        assert.deepEqual(
          kinds("sale-pic"),
          mine.orders.map((o) => wantOf(o.photo)),
          `${name}: sales`,
        );
        assert.deepEqual(
          kinds("payment-pic"),
          [...mine.orders]
            .sort((a, b) => b.created_at.localeCompare(a.created_at))
            .map((o) => wantOf(o.photo)),
          `${name}: payments`,
        );
        if (name === "her_trade_photo_waiting_check")
          assert.equal(
            m.q('[data-testid="lot-photo-line"]')?.getAttribute("data-line"),
            "waiting",
            "her photo waits for AIAIC's check: said",
          );
      } finally {
        await m.unmount();
      }
    }
    // an answer asked without photos (her own older recordings): no photo key, nothing said of photos
    const old = app.server.mineForBrowser(recorded("practice_mine_empty")["answer"]);
    for (const l of old.listings) ok(!("photo" in l), "no photo key where AIAIC said none");
    const src = fs.readFileSync(path.join(APP, "src", "lib", "aiaic-trade.server.ts"), "utf-8");
    ok(
      /path: "\/farmer\/trade", query: \{ photos: 1 \}/.test(src),
      "her trade is asked with photos=1 (AIAIC's one rule at every read)",
    );
  });

  // ============================================================================== A-S7: the crop buttons
  test("S7 A-S7 the crop buttons of her ask form (A4), Where to sell and Store or sell (A10, A11) and her sell page (A13) carry pictures; a button with no picture keeps its markup; her ask form's drop-down fallback stays", async () => {
    const rows = CROPS_NASHIK_MR.crops as { crop: string; name: string; name_en: string }[];
    // A10, A11: her storage and sell-where crop step
    const step = await mountEl(
      h(app.CropStep, {
        crops: { rows, reading: false, failed: false, onRetry: () => undefined },
        firstPage: CROPS_NASHIK_MR.first_page,
        chosen: "",
        onChoose: () => undefined,
      }),
      "mr",
    );
    try {
      const buttons = step.qa('[data-testid="store-crops"] button');
      ok(buttons.length > 0, "her district's crops");
      for (const b of buttons)
        ok(b.hasAttribute("data-picture"), `${(b.textContent ?? "").slice(0, 20)}: a picture`);
    } finally {
      await step.unmount();
    }
    // A4: her ask form's pick buttons with her ask form's own picture (the same part); without it, as before
    const items = rows.slice(0, 4).map((c) => ({ value: c.crop, name: c.name }));
    const pick = (picture: unknown) =>
      h(app.PickButtons, {
        label: "crop",
        items,
        value: "",
        onChange: () => undefined,
        findLabel: "find",
        testid: "ask-crops",
        picture: picture as never,
      });
    const withPic = await mountEl(
      pick((value: string) =>
        h(part.CropPicture, { crop: value, size: "tile", testid: "ask-crop-pic" }),
      ),
      "mr",
    );
    try {
      for (const b of withPic.qa('[data-testid="ask-crops-choice"]'))
        ok(
          b.hasAttribute("data-picture") && b.querySelector('[data-testid="ask-crop-pic"]'),
          "a picture on each",
        );
    } finally {
      await withPic.unmount();
    }
    const before = await mountEl(pick(null), "mr", { provider: false });
    try {
      for (const b of before.qa('[data-testid="ask-crops-choice"]')) {
        ok(!b.hasAttribute("data-picture"), "no picture: as before");
        assert.equal(b.children.length, 1, "its words only (the check when pressed)");
      }
    } finally {
      await before.unmount();
    }
    const ask = fs.readFileSync(path.join(APP, "src", "routes", "ask.tsx"), "utf-8");
    ok(/picture=\{cropPicture\}/.test(ask), "her ask form gives its crop buttons their pictures");
    ok(
      /<BigSelect[\s\S]*?label=\{t\("ask.crop"\)\}/.test(ask),
      "her crop drop-down stays while the list is not read",
    );
    // A13: her sell page's crop step (driven in S1 and S2), each button a picture
    await inStart(async () => {
      await learn();
      carried.dropEveryPhoto();
      const p = await toCrop();
      try {
        const buttons = p.qa('[data-testid="sell-crops"] button[data-testid^="sell-crop-"]');
        ok(buttons.length > 0, "her district's crops on her sell page");
        for (const b of buttons)
          ok(b.hasAttribute("data-picture"), `${b.getAttribute("data-testid")}: a picture`);
      } finally {
        await p.unmount();
      }
    });
  });

  // ============================================================================== A-W: her new words
  /** The push's new words (push 13), every one in en, mr and hi. */
  const NEW_KEYS = Object.keys(DICTS.en).filter(
    (k) =>
      k.startsWith("aiaic.pic.") ||
      k.startsWith("aiaic.share.photo.") ||
      k === "aiaic.share.why.photo_switched_off" ||
      k === "aiaic.share.why.photo_not_open_yet",
  );
  test("W1 A-W her new words: each in en, mr and hi, no English word in mr or hi (AIAIC's name, the digits and 4:3 only); the marks are AIAIC's own served marks; the sharing card's photo row with its notice, her yes (its version and language) and its one Stop; an answer without the photo row draws none", async () => {
    ok(NEW_KEYS.length >= 50, `the push's words (${NEW_KEYS.length})`);
    for (const k of NEW_KEYS)
      for (const lang of LANGS) {
        const w = DICTS[lang][k];
        ok(typeof w === "string" && w.trim().length > 0, `${k} [${lang}]`);
        if (lang !== "en")
          ok(
            !/[A-Za-z]/.test(w.replace(/AIAIC/g, "").replace(/\{[a-z_]+\}/g, "")),
            `${k} [${lang}] holds English: ${w}`,
          );
      }
    for (const lang of LANGS) {
      const marks = (
        recorded(`crop_pictures_${lang}`)["answer"] as { marks: Record<string, string> }
      ).marks;
      assert.equal(
        DICTS[lang]["aiaic.pic.sample"],
        marks["sample"],
        `${lang}: Sample picture as AIAIC says it`,
      );
      assert.equal(DICTS[lang]["aiaic.pic.yours"], marks["hers_to_her"], `${lang}: Your photo`);
      assert.equal(
        DICTS[lang]["aiaic.pic.none_held"],
        marks["none_held"],
        `${lang}: No picture held`,
      );
      assert.equal(
        (DICTS[lang]["aiaic.pic.credits"] ?? "").replace(" ({n})", ""),
        marks["credits_title"],
        `${lang}: Picture credits`,
      );
    }
    await inStart(async () => {
      await learn();
      for (const [answer, choice] of [
        [SHARING_BEFORE, "ask"],
        [recorded("her_sharing_after_stop")["answer"], "ask"],
        [SHARING_REAL, "held"],
        [sharingOn(), "on"],
      ] as const) {
        calls.length = 0;
        sharingAnswer = answer;
        const qc = clientWithPictures();
        qc.setQueryData(["aiaic-me"], {
          signedIn: true,
          username: account.username,
          displayName: null,
          signedOutNote: false,
          erasedNote: false,
        });
        const m = await mountEl(h(app.SharingCard, {}), "hi", { qc });
        try {
          const row = await waitFor(
            () => m.q('[data-testid="aiaic-share-photo"]'),
            "her photo row",
          );
          assert.equal(row.getAttribute("data-choice"), choice);
          if (choice === "ask") {
            ok(
              m.q(`[data-testid="aiaic-share-notice"][data-version="${PHOTO_NOTICE.version}"]`),
              "the photo notice",
            );
            await tap(
              m.q('[data-testid="aiaic-share-photo-give-press"]'),
              "Show my photos with my lots",
            );
            assert.deepEqual(
              { ...sent("shareMyPhoto")[0], key: "k" },
              {
                key: "k",
                field: "photo",
                share: true,
                notice_version: PHOTO_NOTICE.version,
                shown_in: "hi",
              },
            );
          }
          if (choice === "on") {
            await tap(
              m.q('[data-testid="aiaic-share-photo-stop-press"]'),
              "Stop showing my photos",
            );
            assert.deepEqual(
              { ...sent("shareMyPhoto")[0], key: "k" },
              { key: "k", field: "photo", share: false },
            );
            ok(
              (m.q('[data-testid="aiaic-share-photo-answer"]')?.textContent ?? "").includes(
                words("hi", "aiaic.pic.stopped"),
              ),
            );
          }
          if (choice === "held") {
            ok(
              (m.q('[data-testid="aiaic-share-photo-give-held"]')?.textContent ?? "").includes(
                words("hi", "aiaic.share.why.photo_not_open_yet"),
              ),
              "held shut, with AIAIC's reason",
            );
            await tap(m.q('[data-testid="aiaic-share-photo-give-press"]'), "the held press");
            assert.equal(sent("shareMyPhoto").length, 0, "a press held shut sends nothing");
          }
        } finally {
          await m.unmount();
        }
      }
      // her own older recording (an AIAIC without the photo row): no photo row
      sharingAnswer = recorded("role_sharing_mine")["answer"];
      const qc = clientWithPictures();
      qc.setQueryData(["aiaic-me"], {
        signedIn: true,
        username: account.username,
        displayName: null,
        signedOutNote: false,
        erasedNote: false,
      });
      const old = await mountEl(h(app.SharingCard, {}), "mr", { qc });
      try {
        await waitFor(() => old.q('[data-testid="aiaic-share-name"]'), "her name's choice");
        noEl(old.q('[data-testid="aiaic-share-photo"]'), "no photo row from an AIAIC without it");
      } finally {
        await old.unmount();
        sharingAnswer = SHARING_BEFORE;
      }
    });
  });

  // ============================================================================== her privacy words
  test("W2 her privacy page says her crop photo with her lot (what, who sees it, how long, how to stop, what cannot be undone), the photo held for her sale in the tab's memory and her 'Not now' on her phone; its lot photo lines are marked for the lawyer in a note the page never shows; its day moved with its words", async () => {
    const raw = fs.readFileSync(
      path.join(APP, "src", "content", "policies", "privacy.md"),
      "utf-8",
    );
    const { parsePolicy } = await import("../src/lib/policy-text");
    const shown = JSON.stringify(parsePolicy(raw));
    for (const part of [
      "Your crop photo with your lot",
      "Yes, show it",
      "never the photo you sent",
      "outside every backup copy",
      "The officers of organisations working with AIAIC never see it",
      "Stop showing my photos",
      "Remove this photo",
      "A buyer who saw a photo before may remember it",
      "30 days unless AIAIC's team sets another number",
      // P13-5 of push 13's check: what her phone does, and what it cannot, said case by case
      "leaves out its hidden details (such as where it was taken) before it is sent",
      "A kind of photo your phone cannot draw again this way (such as a HEIC photo) is not sent with your lot at all",
      "on an older phone whose browser cannot draw photos again, a JPEG, PNG or WebP photo is sent as you picked it, with its hidden details",
      "Either way Annapoorna's server passes it to AIAIC and keeps no copy",
      "held only in this browser tab's memory",
      "for up to an hour, never in your phone's storage",
      "Not now",
    ])
      ok(shown.includes(part), `her privacy page says: ${part}`);
    ok(
      /<!-- FOR THE LAWYER \(push 13, 1 January 2027\)/.test(raw),
      "marked for the lawyer in the page's own text",
    );
    ok(!shown.includes("FOR THE LAWYER"), "a note the page never shows");
    const business = fs.readFileSync(path.join(APP, "src", "lib", "business.ts"), "utf-8");
    ok(
      business.includes('PAGE_UPDATED = { privacy: "2 January 2027" }'),
      "its day moved with its words, to the day they went live",
    );
  });

  return async () => {
    void said;
  };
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
      name: "the suite starts: jsdom and the app's modules load",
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
