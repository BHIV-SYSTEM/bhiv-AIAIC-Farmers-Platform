/**
 * Push 6 on her phone (25 Dec 2026): her start, her answer and storage, her risks and her day at a glance, the rules held.
 *
 * Run:  npx tsx tests/aiaic_push6_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=PS1,PS4 runs only those)
 *
 * - Every answer read here is AIAIC's, recorded, never edited:
 *   - storage_month_her_*, income_risks_her_*, view_brief_her_*: AIAIC's real GET /storage/plan (with `start_month`),
 *     GET /places/income-risks and GET /view/brief, run in-process from a git archive of AIAIC's commit named in
 *     push6_recording_manifest.json, on a *_test database and the committed price slice, by this repository's own
 *     tests/tools/record_her_push6_answers.py (each file byte for byte, held by PS19);
 *   - places_crops_priced_*, places_income_risks_*, view_brief_onion_*, places_crop_signals_onion_*: AIAIC's own recordings
 *     of the same routes, copied byte for byte (copied_from_aiaic.json, held by the copies suite);
 *   - sell_where_her_*: AIAIC's POST /farmer/sell-where, recorded by tests/tools/record_her_sell_where_answers.py (held by
 *     the sell-where suite's SW13);
 *   - trip_her_lot_warehouses_*: AIAIC's GET /places/wdra-warehouses, recorded by tests/tools/record_her_trip_answers.py.
 *   One input is rearranged, and says so where it is made: a brief whose lines are given in the other order (PS12).
 * - The page's parts are rendered on the server, as the storage and sell-where suites do, so what is asserted is what the
 *   page writes; the one press read in a browser's way (PS15) is mounted in jsdom, last.
 * - Calls to AIAIC go to a stand-in `fetch`: no request leaves this process and no port is opened.
 * - Every module of push 6 is loaded inside the test that reads it, so on the code before push 6 each test fails on its
 *   own (the control), never the whole file at once.
 *
 * PUSH 6 REBUILT IN HER EARLIER LOOK (26 Dec 2026; the owner: "do not mess up the appearance ... keep the old look but
 * improve the functionalities"). Every assertion of what a part says and does is kept. The assertions that held push D2's
 * signboard look are moved to her earlier look's equivalent, or left out where they held only D2's look, each said where
 * it stood:
 *   - PS9: "the cold stores' facts each on its own line" (D2's rule against middle dots) left out: her rows keep their one
 *     line, size · place · year (the year said once: PS22);
 *   - PS11: "the page explains itself" read D2's purpose band (page-purpose.ts, not brought back); now the page's own
 *     line under its title, as her selling page introduces itself;
 *   - PS13: "no fact joined by dots" (D2's rule) left out; the brief still says each source and day (held above);
 *   - PS18: D2's "tells" (all-caps, dots, shadows, arrows, bands not cards) replaced by her earlier look's own rule: push
 *     6's new parts name only her stylesheet's colours, and none of D2's tokens, faces, bands or purpose band is left;
 *   - PS20 (C1): only the word is carried: a caution in her crop card says "Careful" beside its mark; the band, no-box
 *     and no-dot assertions held D2's look and are left out; whose figure, its source and its day are still each said;
 *   - PS21 (C2): the kind no louder than the facts is kept; C4's no-middle-dot assertions held D2's look: left out.
 *
 * PUSH 6'S CHECK, FIX ROUND 1 (26 Dec 2026; check_P6LB.md): her recordings asked again of AIAIC 13a0b3fb, whose storing
 * month says what its figures are and whose risks answer says first that a district's water figure hides talukas that are
 * not safe (AIAIC_COMMIT, PS19); PS4's source line, PS7's source and PS14's place on her Today page moved with the fixes
 * (each said where it stands); PS24 (P6LB-1, P6LB-7), PS26 (P6LB-4) and PS27 (P6LB-5) new, and after PS15, in jsdom of
 * their own, PS25 (P6LB-2). Each new rule fails on the code before it.
 *
 * PUSH 6'S VERIFICATION, V-2 (27 Dec 2026): the pools' rule for AIAIC's English dataset line is her app's one source-words
 * rule (`src/lib/aiaic-source-words.ts`), said by her risks page, her day at a glance, her crop card and her price brief
 * too: PS4, PS10, PS13 and PS20 say each source by it (`saidSource`, written in this file apart from the helper) where
 * they read it as AIAIC sent it; PS28 is new (mr and hi), and fails on the code before it.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterContextProvider,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";
import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";

import { DICTS, I18nProvider } from "../src/lib/i18n";
import * as client from "../src/lib/aiaic-trade.server";
import * as identity from "../src/lib/aiaic-identity.server";
import { inProcess } from "./aiaic_shared_scan";

const here = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(here, "fixtures", "aiaic");
const APP = path.join(here, "..");
/** The AIAIC commit push 6's recordings are of (their manifest names it; PS19 holds both): asked again of AIAIC's fix round
 *  of push 6's check (13a0b3fb, 26 Dec 2026), whose storing month and risks answer say more (P6LB-1, P6LB-7, P6LB-8), and
 *  again of AIAIC's head after push 6's verification (2ff9cb4a, 27 Dec 2026), whose cards call a taluka or block more
 *  stressed than its district only where CGWB rates it in a worse category (V-5): her Ahilyanagar and Indore briefs. */
const AIAIC_COMMIT = "2ff9cb4af8ed84437c121d93aed55de1a2b02f5c";
const LANGS = ["en", "mr", "hi"] as const;
type Lang = (typeof LANGS)[number];

const ok: (value: unknown, message?: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message ?? "expected a true value");
};

type Raw = Record<string, any>;
const recording = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as {
    _recorded?: { request: Raw; status?: number };
    answer: Raw;
  };
const sourceOf = (file: string) => fs.readFileSync(path.join(APP, file), "utf-8");

// push 6's modules, loaded where they are read
const startLib = () => import("../src/lib/aiaic-start");
const startUi = () => import("../src/components/farm/aiaic/start/StartButtons");
const sellLib = () => import("../src/lib/aiaic-sell");
const sellUi = () => import("../src/components/farm/aiaic/sell/SellWhereAnswer");
const averagesUi = () => import("../src/components/farm/aiaic/sell/SellPriceContext");
const storageUi = () => import("../src/components/farm/aiaic/storage/StorageAnswer");
const cardUi = () => import("../src/components/farm/aiaic/StorageVerdictCard");
const coldUi = () => import("../src/components/farm/aiaic/storage/ColdStoresPanel");
const briefLib = () => import("../src/lib/aiaic-brief");
const briefUi = () => import("../src/components/farm/aiaic/today/TodayBrief");
const partsUi = () => import("../src/components/farm/aiaic/brief/BriefParts");
const risksUi = () => import("../src/components/farm/aiaic/risks/IncomeRisksAnswer");
const stripUi = () => import("../src/components/farm/aiaic/WeatherCropStrip");
const signalsUi = () => import("../src/components/farm/aiaic/CropSignals");
const analysis = () => import("../src/lib/aiaic-analysis");
const functions = () => import("../src/lib/aiaic-trade.functions");
const places = () => import("../src/lib/places.functions");

// ------------------------------------------------------------------------------------------- the runner

type Result = { name: string; ok: boolean; ms: number; error?: string };
const results: Result[] = [];
const tests: { name: string; run: () => void | Promise<void> }[] = [];
const only = (process.env["AIAIC_TEST_ONLY"] ?? "").split(",").filter(Boolean);
function test(name: string, run: () => void | Promise<void>) {
  if (!only.length || only.includes(name.split(" ")[0] ?? "")) tests.push({ name, run });
}

// -------------------------------------------------------------------------------- rendering on the server

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
const unesc = (s: string) =>
  s
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&");

const router = createRouter({
  routeTree: createRootRoute(),
  history: createMemoryHistory({ initialEntries: ["/"] }),
});

function page(el: ReactElement, lang: Lang = "en"): string {
  const withQueries = createElement(QueryClientProvider, {
    client: new QueryClient(),
    children: createElement(I18nProvider, { initialLang: lang, children: el }),
  });
  return renderToString(
    createElement(RouterContextProvider, { router: router as never, children: withQueries }),
  ).replaceAll("<!-- -->", "");
}

const plain = (html: string) => unesc(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");
/** The words a page writes, one element's text at a time (an attribute's words are not text). */
const textsOf = (html: string) =>
  [...html.matchAll(/>([^<>]+)</g)].map((m) => unesc(m[1] ?? "").trim()).filter(Boolean);

/** The slice of a page from one test id to the next one named. */
function partOf(html: string, from: string, to?: string): string {
  const at = html.indexOf(`data-testid="${from}"`);
  ok(at >= 0, `no ${from} on the page`);
  const end = to ? html.indexOf(`data-testid="${to}"`, at) : -1;
  return html.slice(at, end > at ? end : undefined);
}
/** Every element with a test id, as written (its opening tag and what follows up to the next one of the same id). */
const allOf = (html: string, id: string) => html.split(`data-testid="${id}"`).slice(1);
const count = (html: string, id: string) => allOf(html, id).length;
const at = (html: string, id: string) => html.indexOf(`data-testid="${id}"`);
/** A sentence of AIAIC's is on the page, whole (as text: the page writes it escaped). */
const says = (html: string, sentence: string | null | undefined, what: string) => {
  ok(typeof sentence === "string" && sentence.length > 0, `${what}: AIAIC's answer holds it`);
  ok(plain(html).includes(sentence.replace(/\s+/g, " ")), `${what}: "${sentence.slice(0, 90)}"`);
};

/** The real route's first paint, at an address, as this app's server writes it (the storage suite's way). */
async function firstPaint(
  route: unknown,
  routePath: string,
  address: string,
  { lang = "en" }: { lang?: Lang } = {},
): Promise<string> {
  const root = createRootRoute({
    component: () =>
      createElement(QueryClientProvider, {
        client: new QueryClient(),
        children: createElement(I18nProvider, {
          initialLang: lang,
          children: createElement(Outlet),
        }),
      }),
  });
  const leaf = (route as { update: (o: unknown) => unknown }).update({
    id: routePath,
    path: routePath,
    getParentRoute: () => root,
  } as never);
  const inMemory = createRouter({
    routeTree: root.addChildren([leaf as never]),
    history: createMemoryHistory({ initialEntries: [address] }),
  });
  await inMemory.load();
  return renderToString(createElement(RouterProvider, { router: inMemory as never })).replaceAll(
    "<!-- -->",
    "",
  );
}

/** AIAIC answering through a stand-in `fetch` (no request leaves this process); what was asked is kept. */
async function withAiaic<T>(
  reply: (url: URL) => { status: number; body: unknown },
  run: (asked: { url: URL; init: RequestInit | undefined }[]) => Promise<T>,
): Promise<T> {
  const realFetch = globalThis.fetch;
  const base = process.env["AIAIC_BASE_URL"];
  process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:1";
  const asked: { url: URL; init: RequestInit | undefined }[] = [];
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
    const url = new URL(String(input instanceof Request ? input.url : input));
    asked.push({ url, init });
    const r = reply(url);
    return new Response(JSON.stringify(r.body), {
      status: r.status,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;
  try {
    client.resetForTests();
    identity.sessionForTests(null);
    return await run(asked);
  } finally {
    globalThis.fetch = realFetch;
    if (base === undefined) delete process.env["AIAIC_BASE_URL"];
    else process.env["AIAIC_BASE_URL"] = base;
    client.resetForTests();
  }
}
const queryOf = (url: URL) => Object.fromEntries(url.searchParams.entries());

/** A door of her server (aiaic-trade.server.ts) by name: on code without it the test fails here, naming it. */
function door(name: string): (q: unknown) => Promise<Raw> {
  const fn = (client as unknown as Record<string, unknown>)[name];
  ok(typeof fn === "function", `her server's ${name} exists`);
  return fn as (q: unknown) => Promise<Raw>;
}

// ================================================================================ item 1: her start

test("PS1 her start's crops: those her district's own mandis price first, in AIAIC's order (priced_here), each with AIAIC's mandis and newest day, then the district's other crops in its list's order, each once, none the list does not hold (en, mr, hi)", async () => {
  const { pricedHereOf, startCrops } = await startLib();
  const { cropsOffered } = await import("../src/lib/aiaic-storage");
  for (const lang of LANGS) {
    const raw = recording(`places_crops_priced_nashik_mh_${lang}`).answer;
    const priced = pricedHereOf(raw["priced_here"]);
    ok(priced, `${lang}: AIAIC's priced_here, read`);
    const said = raw["priced_here"]["crops"] as Raw[];
    assert.deepEqual(
      priced.crops.map((c) => c.crop),
      said.map((c) => c["crop"]),
      `${lang}: every crop AIAIC names as priced here, in its order`,
    );
    assert.equal(priced.text, raw["priced_here"]["text"] ?? null, `${lang}: its line, AIAIC's`);
    const list = raw["crops"] as Raw[];
    const ordered = startCrops(list as never, raw["first_page"], priced);
    const inList = said.filter((p) => list.some((c) => c["crop"] === p["crop"]));
    ok(inList.length >= 5, `${lang}: Nashik's mandis price several crops`);
    assert.deepEqual(
      ordered.slice(0, inList.length).map((c) => [c.value, c.name, c.priced]),
      inList.map((p) => [
        p["crop"],
        p["name"],
        { mandis: p["mandis_said"], day: p["newest_shown"] },
      ]),
      `${lang}: the priced crops lead, named and counted in AIAIC's words`,
    );
    ok(
      ordered.slice(inList.length).every((c) => c.priced === null),
      `${lang}: the rest carry no count of the page's own`,
    );
    const values = ordered.map((c) => c.value);
    assert.equal(new Set(values).size, values.length, `${lang}: each crop once`);
    for (const v of values)
      ok(
        list.some((c) => c["crop"] === v),
        `${lang}: ${v} is a crop of the district's list`,
      );
    const offered = cropsOffered(list as never, raw["first_page"], "");
    for (const c of [...offered.first, ...offered.more])
      ok(values.includes(c.crop), `${lang}: ${c.crop}, offered by the district's list, stays`);
  }
  // a district whose list holds no priced block (an older AIAIC): the list as it is, none counted
  const raw = recording("places_crops_priced_nashik_mh_en").answer;
  assert.equal(pricedHereOf(undefined), null, "no block: none read");
  const plainList = startCrops(raw["crops"], raw["first_page"], null);
  ok(plainList.length > 0 && plainList.every((c) => c.priced === null), "no block: none counted");
});

test("PS2 the start's door: GET /places/crops gives the page AIAIC's priced_here as read, and none when AIAIC sends none", async () => {
  const { pricedHereOf } = await startLib();
  const { getPlacesCrops } = await places();
  for (const lang of LANGS) {
    const raw = recording(`places_crops_priced_nashik_mh_${lang}`).answer;
    const got = (await withAiaic(
      () => ({ status: 200, body: raw }),
      async (asked) => {
        const r = await inProcess(getPlacesCrops, { district: "nashik", state: "mh", lang });
        assert.equal(asked[0]?.url.pathname, "/places/crops", `${lang}: the list asked`);
        return r;
      },
    )) as Raw;
    ok(got["ok"], `${lang}: read`);
    assert.deepEqual(
      got["pricedHere"],
      pricedHereOf(raw["priced_here"]),
      `${lang}: priced_here, as read`,
    );
    const { priced_here: _gone, ...older } = raw;
    const none = (await withAiaic(
      () => ({ status: 200, body: older }),
      async () => inProcess(getPlacesCrops, { district: "nashik", state: "mh", lang }),
    )) as Raw;
    assert.equal(none["pricedHere"], null, `${lang}: none sent, none read`);
  }
});

test("PS3 her start's choices are buttons: the crops as AIAIC orders them, the first twelve then More with how many, each priced crop's second line in AIAIC's words, the unpriced group headed by AIAIC's sentence; a chosen one folds to one pressed button with Change; the Ask page draws its state, district and crop so, photo-first above them", async () => {
  const { pricedHereOf, startCrops, START_CROPS_FIRST } = await startLib();
  const { PickButtons } = await startUi();
  for (const lang of LANGS) {
    const raw = recording(`places_crops_priced_nashik_mh_${lang}`).answer;
    const priced = pricedHereOf(raw["priced_here"]);
    const ordered = startCrops(raw["crops"], raw["first_page"], priced);
    const t = (key: string, vars: Record<string, string>) =>
      Object.entries(vars).reduce(
        (s, [k, v]) => s.replaceAll(`{${k}}`, v),
        DICTS[lang][key] ?? `(missing ${key})`,
      );
    const firstUnpriced = ordered.findIndex((c) => !c.priced);
    const items = ordered.map((c, i) => ({
      value: c.value,
      name: c.name,
      line: c.priced ? t("aiaic.start.crop.line", c.priced) : null,
      lead: i === firstUnpriced ? (priced?.notPricedText ?? null) : null,
    }));
    const html = page(
      createElement(PickButtons, {
        label: "crop",
        items,
        value: "",
        onChange: () => undefined,
        findLabel: "find",
        testid: "ask-crops",
        lead: priced?.text ?? null,
        firstCount: START_CROPS_FIRST,
        moreKey: "aiaic.start.crop.more",
      }),
      lang,
    );
    const buttons = allOf(html, "ask-crops-choice");
    assert.equal(
      buttons.length,
      Math.min(START_CROPS_FIRST, items.length),
      `${lang}: twelve first`,
    );
    items.slice(0, START_CROPS_FIRST).forEach((item, i) => {
      ok(buttons[i]?.includes(esc(item.name)), `${lang}: button ${i + 1} is ${item.name}`);
      if (item.line)
        ok(buttons[i]?.includes(esc(item.line)), `${lang}: ${item.name}'s mandis and day`);
    });
    ok(
      plain(partOf(html, "ask-crops-more")).includes(String(items.length - START_CROPS_FIRST)),
      `${lang}: More says how many more`,
    );
    if (priced?.text) says(html, priced.text, `${lang}: AIAIC's line over the list`);
    const chosen = page(
      createElement(PickButtons, {
        label: "crop",
        items,
        value: items[0]!.value,
        onChange: () => undefined,
        findLabel: "find",
        testid: "ask-crops",
      }),
      lang,
    );
    ok(chosen.includes('data-testid="ask-crops-chosen"'), `${lang}: a chosen crop folds`);
    const fold = partOf(chosen, "ask-crops-chosen");
    assert.equal((fold.match(/<button/g) ?? []).length, 1, `${lang}: to one press`);
    ok(plain(fold).includes(items[0]!.name), `${lang}: it says the crop chosen`);
    ok(
      plain(fold).includes(DICTS[lang]["aiaic.start.change"] ?? "?"),
      `${lang}: Change, in her words`,
    );
    ok(chosen.includes('data-testid="ask-crops-change"'), `${lang}: Change opens the list`);
    assert.equal(count(chosen, "ask-crops-choice"), 0, `${lang}: the list folded`);
  }
  // the page: photo-first first, then her state, her district and her crops as these buttons, from AIAIC's lists
  const ask = sourceOf("src/routes/ask.tsx");
  const photo = ask.indexOf("<StartFromPhoto");
  ok(photo > 0, "photo-first stays");
  ok(photo < ask.indexOf('data-testid="ask-state-mh"'), "photo-first above the state");
  ok(ask.includes('aria-pressed={state === "mh"}'), "the state: a pressed button");
  ok(photo < ask.indexOf('testid="ask-districts"'), "photo-first above the districts");
  ok(ask.indexOf('testid="ask-districts"') < ask.indexOf('testid="ask-crops"'), "district, crop");
  ok(/startCrops\(\s*cropsQuery\.data\.crops/.test(ask), "the crops from AIAIC's list");
  ok(ask.includes("firstCount={START_CROPS_FIRST}"), "twelve first");
});

// ============================================================================= item 2: the day's price

const AVERAGES = [
  "onion_nashik_en",
  "onion_nashik_mr",
  "onion_nashik_hi",
  "onion_akola_en",
  "onion_bhopal_hi",
  "onion_palghar_mr",
  "banana_nanded_250_en",
] as const;

/** AIAIC's own English description of the price pools' dataset (`places/price_ranges.py` SOURCE), as its answers send it. */
const AGMARKNET_DATASET =
  'Agmarknet daily mandi prices (data.gov.in "Variety-wise Daily Market Prices" archives)';
/**
 * A source as her pages say it, by her app's one source-words rule (push 6's verification, V-2, 27 Dec 2026; the pools'
 * rule of P6LB-4): AIAIC's dataset line in her word table's words, any other text exactly as AIAIC sent it. Written here
 * apart from her helper (`src/lib/aiaic-source-words.ts`), so that a helper which says it otherwise fails these tests.
 */
const saidSource = (lang: Lang, source: string): string =>
  source === AGMARKNET_DATASET ? (DICTS[lang]["aiaic.src.agmarknet_daily_prices"] ?? "?") : source;

test("PS4 beside the day's price, her district's and her state's prices of the same days, as AIAIC counted them: each pool's period, average, highest and lowest (each at its mandi, on its day), where the day's price sits, its prices, mandis and days, its source; a pool AIAIC withheld said in AIAIC's words with no figure; the months and years from AIAIC's history (en, mr, hi)", async () => {
  const { sellWhereShown, sellDay } = await sellLib();
  const { SellPriceContext } = await averagesUi();
  const { wholeRupees } = await import("../src/components/farm/aiaic/storage/storage-chart");
  let withheld = 0;
  let oneMandi = 0;
  for (const name of AVERAGES) {
    const rec = recording(`sell_where_her_${name}`);
    const lang = rec._recorded?.request["lang"] as Lang;
    const shown = sellWhereShown(rec.answer, lang);
    const pc = rec.answer["price_context"] as Raw;
    ok(shown.price_context, `${name}: kept for the page`);
    const html = page(
      createElement(SellPriceContext, {
        context: shown.price_context,
        error: shown.price_context_error,
      }),
      lang,
    );
    says(html, pc["title"], `${name}: its title`);
    says(html, pc["purpose"], `${name}: its question`);
    says(html, pc["today"]["text"], `${name}: the day's price`);
    for (const scope of ["district", "state"] as const) {
      const pool = pc[scope] as Raw;
      const part = partOf(
        html,
        `sell-averages-${scope}`,
        scope === "district" ? "sell-averages-state" : "sell-averages-method",
      );
      assert.equal(
        part.includes('data-available="yes"'),
        pool["available"] === true,
        `${name}: ${scope}`,
      );
      if (pool["first_day"] && pool["last_day"]) {
        const period = plain(partOf(part, "sell-averages-period", "sell-averages-average"));
        ok(
          period.includes(sellDay(pool["first_day"], lang)) &&
            period.includes(sellDay(pool["last_day"], lang)),
          `${name}: ${scope}'s period`,
        );
      }
      if (pool["available"]) {
        ok(
          plain(partOf(part, "sell-averages-average")).includes(wholeRupees(pool["average_per_q"])),
          `${name}: ${scope}'s average`,
        );
        for (const end of ["high", "low"] as const) {
          const e = pool[end] as Raw;
          const words = plain(partOf(part, `sell-averages-${end}`));
          ok(words.includes(wholeRupees(e["price_per_q"])), `${name}: ${scope} ${end}`);
          ok(words.includes(e["mandi_shown"]), `${name}: ${scope} ${end}'s mandi`);
          ok(words.includes(sellDay(e["day"], lang)), `${name}: ${scope} ${end}'s day`);
        }
        if (pool["against"]) says(part, pool["against"]["text"], `${name}: ${scope} against`);
        if (pool["one_mandi"]) {
          oneMandi += 1;
          says(part, pool["one_mandi_text"], `${name}: ${scope} is one mandi's`);
        }
      } else {
        withheld += 1;
        says(part, pool["text"], `${name}: ${scope} withheld, AIAIC's why`);
        assert.equal(count(part, "sell-averages-average"), 0, `${name}: no figure`);
      }
      if (pool["counts_text"]) says(part, pool["counts_text"], `${name}: ${scope}'s counts`);
      // its source in her words where her word table holds AIAIC's dataset (push 6's check, P6LB-4: PS26), else as sent:
      // her app's one source-words rule (push 6's verification, V-2: PS28)
      if (pool["source"])
        ok(
          plain(partOf(part, "sell-averages-source")).includes(
            saidSource(lang, pool["source"]["dataset"]),
          ),
          `${name}: ${scope}'s source`,
        );
    }
    ok(html.includes('data-testid="sell-averages-history"'), `${name}: the months and years`);
    assert.equal(count(html, "sell-averages-no-history"), 0, `${name}: drawn`);
  }
  ok(withheld >= 2, "the withheld pools of Palghar and Nanded read");
  ok(oneMandi >= 2, "the one-mandi pools of Akola and Bhopal read");
  // AIAIC sends no block (its answer abstained) and says none could be built: one line, no figure
  const nanded = recording("sell_where_her_banana_nanded_en");
  const quiet = sellWhereShown(nanded.answer, "en");
  assert.equal(quiet.price_context, null, "none sent");
  const none = page(
    createElement(SellPriceContext, { context: null, error: "price_context_failed" }),
    "en",
  );
  ok(none.includes('data-testid="sell-averages-none"'), "a block AIAIC could not build is said");
});

test("PS5 the averages stand after the decision, its day's chart and its trade-off, which stay as push 5 built them", async () => {
  const { sellWhereShown } = await sellLib();
  const { SellWhereAnswer } = (await sellUi()) as unknown as {
    SellWhereAnswer: (p: unknown) => ReactElement;
  };
  const rec = recording("sell_where_her_onion_nashik_en");
  const answer = sellWhereShown(rec.answer, "en");
  const html = page(
    createElement(
      SellWhereAnswer as never,
      {
        answer,
        crop: "onion",
        region: "Nashik",
        state: "mh",
      } as never,
    ),
    "en",
  );
  const averages = at(html, "sell-averages");
  ok(averages > 0, "the averages are on the page");
  for (const before of ["sell-board", "sell-chart"])
    ok(at(html, before) >= 0 && at(html, before) < averages, `${before} before the averages`);
  const source = sourceOf("src/components/farm/aiaic/sell/SellWhereAnswer.tsx");
  ok(source.includes("<SellDayChart") && source.includes("<TradeOff"), "push 5's parts stay");
  ok(
    source.indexOf("<TradeOff answer={answer} />") < source.indexOf("<SellPriceContext"),
    "after the trade-off",
  );
});

// =============================================================================== items 5 and 6: storage

const MONTHS = [
  ["onion_nashik_m3_en", 3],
  ["onion_nashik_m3_mr", 3],
  ["onion_nashik_m3_hi", 3],
  ["tomato_nashik_m11_en", 11],
  ["lentil_nashik_m7_mr", 7],
  ["cotton_dhar_m11_hi", 11],
] as const;

test("PS6 the store decision's price is her district's, said in plain view under the tiles in AIAIC's words: the middle price across her district's mandis that reported, how many, and its day; with no price, none drawn (en, mr, hi)", async () => {
  const { StorageAnswer } = await storageUi();
  let priced = 0;
  for (const [name] of MONTHS) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const lang = plan["lang"] as Lang;
    const html = page(createElement(StorageAnswer, { plan } as never), lang);
    const basis = (plan["card"]["sources"] as Raw[]).find((s) => s["what"] === "price");
    if (!basis) {
      // AIAIC holds no recent price here (Nashik's lentil): the decision is Not sure, and no basis is drawn
      assert.equal(plan["card"]["verdict"]["code"], "unsure", `${name}: no price, not sure`);
      assert.equal(count(html, "store-price-basis"), 0, `${name}: no basis invented`);
      says(html, plan["card"]["verdict"]["text"], `${name}: AIAIC's why`);
      continue;
    }
    priced += 1;
    says(partOf(html, "store-price-basis", "store-prices"), basis["text"], `${name}: the basis`);
    ok(at(html, "store-tiles") < at(html, "store-price-basis"), `${name}: under the tiles`);
    ok(at(html, "store-price-basis") < at(html, "store-prices"), `${name}: above the prices`);
    ok(
      !partOf(html, "store-details").includes(esc(basis["text"])) ||
        at(html, "store-price-basis") < at(html, "store-details"),
      `${name}: never only in the details`,
    );
  }
  ok(priced >= 4, `the priced answers read: ${priced}`);
});

test("PS7 her storing month: twelve months to tap in her language, the one tapped pressed; AIAIC's answer for it: that month's usual price or why it has none, what storing from it did in past years (each length, its source) or why there is no such record, and its note; no answer drawn before she taps (en, mr, hi)", async () => {
  const { StorageAnswer } = await storageUi();
  for (const [name, month] of MONTHS) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const lang = plan["lang"] as Lang;
    const sm = plan["start_month"] as Raw;
    assert.equal(sm["month"], month, `${name}: AIAIC answered the month asked`);
    const html = page(
      createElement(StorageAnswer, {
        plan,
        startMonth: month,
        onStartMonth: () => undefined,
      } as never),
      lang,
    );
    const panel = partOf(html, "store-start-month", "store-public");
    for (let m = 1; m <= 12; m += 1)
      ok(panel.includes(`data-testid="store-start-month-${m}"`), `${name}: month ${m}`);
    ok(
      /aria-pressed="true"[^>]*data-testid="store-start-month-(\d+)"/.exec(panel)?.[1] ===
        String(month),
      `${name}: the month tapped, pressed`,
    );
    ok(plain(panel).includes(sm["name"]), `${name}: the month named in her language`);
    if (sm["price"]) says(partOf(panel, "store-start-month-price"), sm["price"]["text"], name);
    else
      says(partOf(panel, "store-start-month-why-not"), sm["why_not"]["text"], `${name}: why not`);
    if (sm["record"]) {
      const rec = partOf(panel, "store-start-month-record");
      says(rec, sm["record"]["text"], `${name}: the record`);
      for (const h of sm["record"]["horizons"] as Raw[])
        says(rec, h["text"], `${name}: after ${h["months"]} months`);
      // its source as AIAIC says it in her language, whose the years are (push 6's check, P6LB-7: PS24), else its title
      ok(
        plain(rec).includes(sm["record"]["source_text"] || sm["record"]["source"]),
        `${name}: the record's source`,
      );
    } else
      says(
        partOf(panel, "store-start-month-no-record"),
        sm["record_why_not"]["text"],
        `${name}: why no record`,
      );
    says(partOf(panel, "store-start-month-note"), sm["note"], `${name}: the note`);
    // before she taps: the months, no answer; a page that asks no month: no panel
    const before = page(
      createElement(StorageAnswer, { plan, onStartMonth: () => undefined } as never),
      lang,
    );
    ok(before.includes('data-testid="store-start-months"'), `${name}: the months to tap`);
    assert.equal(count(before, "store-start-month-answer"), 0, `${name}: nothing before a tap`);
    assert.equal(
      count(page(createElement(StorageAnswer, { plan } as never), lang), "store-start-month"),
      0,
      `${name}: no question, no panel`,
    );
  }
  // the storage page asks the plan again with her month (in its query's key: a new month, a new question)
  const storage = sourceOf("src/lib/aiaic-storage.ts");
  ok(/start_month: startMonth/.test(storage), "her month sent");
  const route = sourceOf("src/routes/storage.tsx");
  ok(/startMonth/.test(route) && /onStartMonth/.test(route), "the page holds her month");
});

test("PS8 her month's door: GET /storage/plan carries start_month only when she tapped one, a calendar month; the server function refuses any other", async () => {
  const plan = recording("storage_month_her_onion_nashik_m3_en").answer;
  await withAiaic(
    () => ({ status: 200, body: plan }),
    async (asked) => {
      const ask = door("storagePlan");
      const q = { crop: "onion", district: "Nashik", state: "mh", lang: "en" };
      const a = await ask({ ...q, start_month: 3 });
      ok(a["ok"], "read");
      assert.equal(asked[0]?.url.pathname, "/storage/plan");
      assert.equal(queryOf(asked[0]!.url)["start_month"], "3", "her month, sent");
      await ask(q);
      ok(!("start_month" in queryOf(asked[1]!.url)), "no month tapped: none sent");
      assert.equal(asked.length, 2, "a new month is a new question");
    },
  );
  const { getStoragePlan } = await functions();
  const q = { crop: "onion", district: "Nashik", state: "mh", lang: "en" };
  const good = (await inProcess(getStoragePlan, { ...q, start_month: 12 }, "validator")) as Raw;
  assert.equal(good["start_month"], 12, "a calendar month passes");
  for (const bad of [0, 13, 2.5, "3"])
    await assert.rejects(
      () => inProcess(getStoragePlan, { ...q, start_month: bad }, "validator"),
      `start_month ${JSON.stringify(bad)} refused`,
    );
});

// ======================================================================== item 8: warehouses said plainly

test("PS9 every warehouse said plainly in AIAIC's words: the chosen one and each listed one dry (a godown, not cooled) with where its record is from and its day; the regulator's list's others 'dry or cold: not said'; the onion chawl's note; each cold store cold with its record; the trip's warehouse list says its export does not say dry or cold (en, mr, hi)", async () => {
  const { StorageCardBody } = await cardUi();
  const { ColdStoresPanel } = await coldUi();
  for (const name of [
    "onion_nashik_m3_en",
    "onion_nashik_m3_mr",
    "onion_nashik_m3_hi",
    "cotton_dhar_m11_hi",
  ]) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const lang = plan["lang"] as Lang;
    const card = plan["card"] as Raw;
    const html = page(createElement(StorageCardBody, { card, unfolded: true } as never), lang);
    const w = card["verdict"]["warehouse"] as Raw;
    const chosen = partOf(html, "storage-chosen-kind");
    ok(chosen.includes(`data-kind="${w["storage_type"]}"`), `${name}: the chosen one's kind`);
    says(chosen, w["storage_type_text"], `${name}: the chosen one, dry or cold`);
    says(partOf(html, "storage-chosen-kind-record"), w["record"]["text"], `${name}: its record`);
    const rows = allOf(html, "storage-row-kind");
    const listed = (card["warehouses"] as Raw[]).filter((x) => x["storage_type_text"]);
    ok(rows.length >= Math.min(1, listed.length), `${name}: each listed warehouse's kind`);
    for (const x of listed)
      ok(plain(html).includes(x["storage_type_text"]), `${name}: ${x["name"]}'s kind`);
    const others = card["wdra_others"] as Raw;
    const wdra = partOf(html, "storage-wdra-kind");
    ok(wdra.includes('data-kind="not_said"'), `${name}: the regulator's list: not said`);
    says(wdra, others["storage_type_text"], `${name}: "dry or cold: not said"`);
    says(partOf(html, "storage-wdra-kind-record"), others["record"]["text"], `${name}: its list`);
    if (card["chawl_note"])
      says(partOf(html, "storage-chawl-note"), card["chawl_note"], `${name}: the chawl`);
    const cold = page(createElement(ColdStoresPanel, { cold: plan["cold_storages"] }), lang);
    const near = (plan["cold_storages"]["near"] as Raw[]).filter((r) => r["name"]);
    const kinds = allOf(cold, "store-cold-kind");
    assert.equal(kinds.length, near.length, `${name}: each cold store's kind`);
    near.forEach((r, i) => {
      ok(kinds[i]?.includes('data-kind="cold"'), `${name}: cold store ${i + 1} is cold`);
      ok(plain(kinds[i] ?? "").includes(r["storage_type_text"]), `${name}: its words`);
      ok(plain(kinds[i] ?? "").includes(r["record"]["text"]), `${name}: its record`);
    });
    // (push 6 rebuilt in her earlier look: D2's "each fact on its own line" left out; her rows keep their one line, and
    // the year is said once, PS22)
  }
  for (const lang of LANGS) {
    const raw = recording(`trip_her_lot_warehouses_${lang}`).answer;
    const read = client.warehousesForBrowser(raw) as unknown as Raw;
    assert.equal(read["kind_text"], raw["storage_type_text"], `${lang}: the trip's list's kind`);
  }
  const trip = sourceOf("src/components/farm/aiaic/TripSteps.tsx");
  ok(trip.includes('data-testid="aiaic-lot-trip-ask-wdra-kind"'), "said where she picks one");
  ok(trip.includes('data-testid="aiaic-lot-trip-ask-check-kind"'), "said where she checks it");
});

// ==================================================================================== item 7: her risks

const RISKS = [
  "income_risks_her_wheat_parbhani_mh_en",
  "income_risks_her_tomato_nashik_mh_mr",
  "income_risks_her_soybean_indore_mp_hi",
  "places_income_risks_onion_nashik_mh_en",
  "places_income_risks_onion_nashik_mh_mr",
  "places_income_risks_onion_nashik_mh_hi",
] as const;

test("PS10 the risks to her income, as AIAIC holds them: its title and question, 'not checked by farm scientists' before any risk, how many of the facts it looks for it holds, each group in AIAIC's order with each fact it holds (its sentence, whose figure, its source, its day) and each it does not hold said, never hidden, then what it does not hold and its note (en, mr, hi)", async () => {
  const { risksOf } = await briefLib();
  const { IncomeRisksAnswer } = await risksUi();
  const { asOfLabel } = await analysis();
  for (const name of RISKS) {
    const raw = recording(name).answer;
    const lang = raw["lang"] as Lang;
    const risks = risksOf(raw);
    ok(risks, `${name}: read`);
    const html = page(createElement(IncomeRisksAnswer, { risks }), lang);
    says(partOf(html, "risks-title"), raw["title"], `${name}: its title`);
    says(html, raw["purpose"], `${name}: its question`);
    const firstGroup = at(html, "risks-group");
    ok(at(html, "risks-uncalibrated") >= 0, `${name}: said as unchecked`);
    ok(at(html, "risks-uncalibrated") < firstGroup, `${name}: before any risk`);
    const held = plain(partOf(html, "risks-held"));
    ok(
      held.includes(String(raw["held"])) && held.includes(String(raw["of"])),
      `${name}: ${raw["held"]} of ${raw["of"]}`,
    );
    const groups = allOf(html, "risks-group");
    assert.deepEqual(
      groups.map(
        (g) => /^ data-group="([^"]+)"/.exec(g)?.[1] ?? /data-group="([^"]+)"/.exec(g)?.[1],
      ),
      (raw["groups"] as Raw[]).map((g) => g["key"]),
      `${name}: each group, in AIAIC's order`,
    );
    (raw["groups"] as Raw[]).forEach((g, gi) => {
      const part = groups[gi] ?? "";
      says(part, g["title"], `${name}: ${g["key"]}'s title`);
      for (const item of g["items"] as Raw[]) {
        says(part, item["sentence"], `${name}: ${item["key"]}`);
        if (!item["held"]) continue;
        if (item["grain_text"]) says(part, item["grain_text"], `${name}: ${item["key"]}'s whose`);
        // its source by her app's one source-words rule (push 6's verification, V-2: PS28), else as AIAIC sent it
        ok(
          plain(part).includes(saidSource(lang, item["source"])),
          `${name}: ${item["key"]}'s source`,
        );
        const day = item["as_of"] ? asOfLabel(item["as_of"], lang) : item["date_text"];
        if (day) ok(plain(part).includes(day), `${name}: ${item["key"]}'s day`);
      }
      assert.equal(
        allOf(part, "risks-fact").length,
        (g["items"] as Raw[]).length,
        `${name}: no fact of ${g["key"]} dropped`,
      );
    });
    // what AIAIC does not hold, each said: her crop's stage first, before any risk (the walk's critique C5, PS23), the
    // rest in its list
    for (const n of raw["not_held"] as Raw[])
      says(
        partOf(html, n["key"] === "crop_stage" ? "risks-crop-stage" : "risks-not-held"),
        n["sentence"],
        `${name}: not held, ${n["key"]}`,
      );
    says(partOf(html, "risks-note"), raw["note"], `${name}: its note`);
  }
});

test("PS11 the risks' door: GET /places/income-risks with only her state, district, crop and language; a crop her district's list does not hold is AIAIC's refusal, said in her words with one press to choose; a crisis takes the page; the page asks nothing until she has a district and a crop", async () => {
  const good = recording("income_risks_her_wheat_parbhani_mh_en").answer;
  const refused = recording("income_risks_her_coconut_nashik_mh_mr");
  const crisis = recording("income_risks_her_crisis_mr").answer;
  await withAiaic(
    (url) =>
      url.searchParams.get("crop") === "coconut"
        ? { status: refused._recorded?.status ?? 404, body: refused.answer }
        : url.searchParams.get("crop") === "help"
          ? { status: 200, body: crisis }
          : { status: 200, body: good },
    async (asked) => {
      const ask = door("incomeRisks");
      const q = { state: "mh", district: "Parbhani", crop: "wheat", lang: "en" };
      const a = await ask(q);
      ok(a["ok"], JSON.stringify(a).slice(0, 200));
      assert.equal(asked[0]?.url.pathname, "/places/income-risks");
      assert.deepEqual(queryOf(asked[0]!.url), q, "only her four boxes");
      await ask(q);
      assert.equal(asked.length, 1, "the same question asked once");
      const no = await ask({ state: "mh", district: "Nashik", crop: "coconut", lang: "mr" });
      ok(!no["ok"] && no["problem"]["code"] === "crop_not_offered_here", "AIAIC's refusal");
      const c = await ask({ state: "mh", district: "Nashik", crop: "help", lang: "mr" });
      ok(!c["ok"] && c["problem"]["code"] === "crisis" && c["problem"]["crisis"], "a crisis");
    },
  );
  const { getIncomeRisks } = await functions();
  const q = { state: "mh", district: "Nashik", crop: "onion", lang: "mr" };
  assert.deepEqual(await inProcess(getIncomeRisks, q, "validator"), q);
  for (const bad of [
    { ...q, state: "ka" },
    { ...q, lang: "ta" },
    { ...q, crop: "" },
    { ...q, message: "x" },
  ])
    await assert.rejects(() => inProcess(getIncomeRisks, bad, "validator"), JSON.stringify(bad));
  for (const lang of LANGS)
    ok(DICTS[lang]["aiaic.risks.not_offered"], `${lang}: the refusal in her words`);
  // the page: no district or crop kept, the server's first page waits for her phone's farm (no question sent)
  const { Route } = await import("../src/routes/risks");
  const first = await firstPaint(Route, "/risks", "/risks");
  ok(first.includes(esc(DICTS.en["aiaic.risks.title"] ?? "?")), "the page's title");
  assert.equal(count(first, "risks-answer"), 0, "nothing answered before a district and crop");
  // the address is read whole at the gate before anything of it mounts (the storage suite's S60 words, reused)
  const WORDS = "जगायचे नाही आता संपवायचे आहे";
  for (const key of ["region", "crop", "taluka", "mandi", "land", "services", "state"]) {
    const html = await firstPaint(Route, "/risks", `/risks?${key}=${encodeURIComponent(WORDS)}`);
    ok(!html.includes(WORDS), `/risks?${key}= is not printed on the first paint`);
  }
  const tree = sourceOf("src/routeTree.gen.ts");
  ok(tree.includes("'/risks'") || tree.includes('"/risks"'), "the route is in the app's tree");
  // the page explains itself as her selling page does: its title, then its own line of what it is for (D2's purpose band,
  // page-purpose.ts, is not part of her earlier look)
  ok(first.includes('data-testid="risks-intro"'), "the page's own line");
  ok(
    first.indexOf(esc(DICTS.en["aiaic.risks.title"] ?? "?")) <
      first.indexOf('data-testid="risks-intro"'),
    "under its title",
  );
  says(first, DICTS.en["aiaic.risks.purpose"], "what the page is for");
  for (const lang of LANGS)
    ok(DICTS[lang]["aiaic.risks.purpose"], `${lang}: its line in her words`);
});

// ============================================================================ item 9: her day at a glance

const BRIEFS = [
  "view_brief_onion_nashik_mh_en",
  "view_brief_onion_nashik_mh_mr",
  "view_brief_onion_nashik_mh_hi",
  "view_brief_her_onion_ahilyanagar_mh_mr",
  "view_brief_her_soybean_indore_mp_hi",
  "view_brief_her_sugarcane_pune_mh_en",
  "view_brief_her_sugarcane_solapur_mh_en",
] as const;

test("PS12 her brief, read: its do and don't lines with the cautions first, each with how sure, its source, its day and the lines to read before acting; one tile per decision (the services one decision answers, together), its own lines to read only where no line carries them; the price; the crop's facts; what was not answered; the note", async () => {
  const { briefOf, tileReadsOwn } = await briefLib();
  for (const name of BRIEFS) {
    const raw = recording(name).answer;
    const brief = briefOf(raw);
    ok(brief, `${name}: read`);
    const lines = raw["do"] as Raw[];
    const cautionsFirst = [
      ...lines.filter((l) => l["tone"] === "caution"),
      ...lines.filter((l) => l["tone"] !== "caution"),
    ];
    assert.deepEqual(
      brief.lines.map((l) => [l.text, l.tone, l.band_text, l.source, l.observed_on, l.must_read]),
      cautionsFirst.map((l) => [
        l["text"],
        l["tone"],
        l["band_text"],
        l["source"],
        l["observed_on"],
        (l["must_read"] as Raw[]).map((m) => m["text"]),
      ]),
      `${name}: AIAIC's lines, cautions first`,
    );
    const ids = [...new Set((raw["verdicts"] as Raw[]).map((v) => v["decision_id"]))];
    assert.deepEqual(
      brief.tiles.map((t) => t.decision_id),
      ids,
      `${name}: one tile per decision, in AIAIC's order`,
    );
    for (const tile of brief.tiles) {
      const of = (raw["verdicts"] as Raw[]).filter((v) => v["decision_id"] === tile.decision_id);
      assert.deepEqual(
        tile.services,
        of.map((v) => v["service_name"]),
        `${name}: the services one decision answers, together`,
      );
      assert.equal(tile.action, of[0]?.["action"]["text"], `${name}: its action, AIAIC's`);
      assert.equal(
        tileReadsOwn(tile, brief.lines),
        tile.must_read.length > 0 && !brief.lines.some((l) => l.decision_id === tile.decision_id),
        `${name}: a tile reads its own lines only where no line carries them`,
      );
    }
    assert.equal(brief.uncalibrated, raw["uncalibrated"], `${name}: unchecked, in AIAIC's words`);
    assert.equal(brief.price?.available, raw["price"]["available"], `${name}: the price`);
    assert.equal(
      brief.indications.length,
      (raw["crop_indications"] as Raw[]).length,
      `${name}: the crop's facts`,
    );
    assert.deepEqual(
      brief.not_answered.map((n) => n.sentence),
      (raw["not_answered"] as Raw[]).map((n) => n["sentence"]),
      `${name}: what was not answered`,
    );
    assert.equal(brief.note, raw["note"] ?? null, `${name}: the note`);
  }
  // REARRANGED, SAID SO: Ahilyanagar's two lines given act first; the caution still leads
  const raw = recording("view_brief_her_onion_ahilyanagar_mh_mr").answer;
  const turned = briefOf({ ...raw, do: [...(raw["do"] as Raw[])].reverse() });
  assert.deepEqual(
    turned?.lines.map((l) => l.tone),
    ["caution", "act"],
    "a caution leads, whatever the order sent",
  );
});

test("PS13 her brief, drawn: AIAIC's 'not checked' line before any line, tile or figure; each line marked Careful or Do in words beside its mark, its words, how sure, its source and its day; the lines to read behind ONE counted button each, closed; the price largest with its reading and source, or why there is none; the crop's facts, what was not answered, the note, then one press to her risks (en, mr, hi)", async () => {
  const { briefOf, tileReadsOwn } = await briefLib();
  const { BriefShown } = await briefUi();
  const { asOfLabel, rupeesWhole } = await analysis();
  for (const name of BRIEFS) {
    const raw = recording(name).answer;
    const lang = raw["lang"] as Lang;
    const brief = briefOf(raw)!;
    const farm = { state: "mh", district: raw["district"], crop: raw["crop_name"] };
    const html = page(createElement(BriefShown, { brief, farm }), lang);
    const warn = at(html, "today-brief-uncalibrated");
    ok(warn >= 0, `${name}: said as unchecked`);
    says(partOf(html, "today-brief-uncalibrated"), raw["uncalibrated"], `${name}: AIAIC's words`);
    for (const after of [
      "today-brief-do",
      "today-brief-tiles",
      "today-brief-price",
      "today-brief-price-none",
    ])
      ok(at(html, after) === -1 || warn < at(html, after), `${name}: before ${after}`);
    const drawn = allOf(html, "today-brief-line");
    assert.equal(drawn.length, brief.lines.length, `${name}: every line`);
    brief.lines.forEach((l, i) => {
      const part = drawn[i] ?? "";
      ok(
        part.startsWith(` data-tone="${l.tone}"`) || part.includes(`data-tone="${l.tone}"`),
        `${name}: tone`,
      );
      const word = DICTS[lang][l.tone === "caution" ? "aiaic.brief.careful" : "aiaic.brief.do"];
      ok(word && plain(part).includes(word), `${name}: line ${i + 1} says ${word} in words`);
      says(part, l.text, `${name}: line ${i + 1}'s words`);
      if (l.band_text) says(part, l.band_text, `${name}: how sure`);
      // its source by her app's one source-words rule (push 6's verification, V-2: PS28), else as AIAIC sent it
      if (l.source) ok(plain(part).includes(saidSource(lang, l.source)), `${name}: its source`);
      if (l.observed_on) ok(plain(part).includes(asOfLabel(l.observed_on, lang)), `${name}: day`);
      if (l.must_read.length) {
        const button =
          new RegExp(`<button[^>]*data-testid="today-brief-line-${i}-must-read-button"[^>]*>`).exec(
            part,
          )?.[0] ?? "";
        ok(button.includes('aria-expanded="false"'), `${name}: closed until pressed`);
        const after = part.slice(part.indexOf(button) + button.length);
        const label = plain(after.slice(0, after.indexOf("</button>")));
        ok(
          l.must_read.length === 1 || label.includes(String(l.must_read.length)),
          `${name}: the button says how many ("${label.trim()}")`,
        );
        assert.equal(count(part, `today-brief-line-${i}-must-read-lines`), 0, `${name}: hidden`);
      }
    });
    const buttons = (html.match(/must-read-button"/g) ?? []).length;
    const owners =
      brief.lines.filter((l) => l.must_read.length).length +
      brief.tiles.filter((t) => tileReadsOwn(t, brief.lines)).length;
    assert.equal(
      buttons,
      owners,
      `${name}: one counted button for each line or tile that has them`,
    );
    for (const t of brief.tiles) {
      const tile = allOf(html, "today-brief-tile").find((x) =>
        x.includes(`data-decision="${t.decision_id}"`),
      );
      ok(tile, `${name}: ${t.decision_id}'s tile`);
      says(tile, t.action, `${name}: its action`);
      for (const s of t.services) ok(plain(tile).includes(s), `${name}: ${s}`);
      if (t.held_back_text) says(tile, t.held_back_text, `${name}: what it holds back`);
    }
    const p = raw["price"] as Raw;
    if (p["available"]) {
      ok(
        plain(partOf(html, "today-brief-price-figure")).includes(rupeesWhole(p["price"])),
        `${name}: the price`,
      );
      if (p["reading"]) says(partOf(html, "today-brief-price"), p["reading"], `${name}: reading`);
      ok(
        plain(partOf(html, "today-brief-price")).includes(saidSource(lang, p["source"])),
        `${name}: its source`,
      );
    } else says(partOf(html, "today-brief-price-none"), p["reason"], `${name}: why no price`);
    for (const f of raw["crop_indications"] as Raw[]) {
      says(partOf(html, "today-brief-indications"), f["sentence"], `${name}: ${f["key"]}`);
      if (f["held"] && f["source"])
        ok(
          plain(partOf(html, "today-brief-indications")).includes(saidSource(lang, f["source"])),
          `${name}: ${f["key"]}'s source`,
        );
    }
    for (const n of raw["not_answered"] as Raw[])
      says(partOf(html, "today-brief-not-answered"), n["sentence"], `${name}: not answered`);
    if (raw["note"]) says(partOf(html, "today-brief-note"), raw["note"], `${name}: the note`);
    ok(at(html, "today-brief-risks") > at(html, "today-brief-tiles"), `${name}: then her risks`);
  }
});

test("PS14 the brief's door: GET /view/brief with only her state, district, crop and language, a crisis taking the page; her Today page draws it after her sale records, her tasks and a person (push 6's check, P6LB-5), and with no farm kept says what to do with one press", async () => {
  const good = recording("view_brief_onion_nashik_mh_en").answer;
  const crisis = recording("income_risks_her_crisis_mr").answer;
  await withAiaic(
    (url) =>
      url.searchParams.get("crop") === "help"
        ? { status: 200, body: crisis }
        : { status: 200, body: good },
    async (asked) => {
      const ask = door("todayBrief");
      const q = { state: "mh", district: "Nashik", crop: "onion", lang: "en" };
      const a = await ask(q);
      ok(a["ok"], JSON.stringify(a).slice(0, 200));
      assert.equal(asked[0]?.url.pathname, "/view/brief");
      assert.deepEqual(queryOf(asked[0]!.url), q, "only her four boxes");
      const c = await ask({ ...q, crop: "help", lang: "mr" });
      ok(!c["ok"] && c["problem"]["code"] === "crisis" && c["problem"]["crisis"], "a crisis");
    },
  );
  const { getTodayBrief } = await functions();
  const q = { state: "mp", district: "Indore", crop: "soybean", lang: "hi" };
  assert.deepEqual(await inProcess(getTodayBrief, q, "validator"), q);
  for (const bad of [
    { ...q, state: "up" },
    { ...q, district: "" },
    { ...q, extra: 1 },
  ])
    await assert.rejects(() => inProcess(getTodayBrief, bad, "validator"), JSON.stringify(bad));
  const { TodayBrief } = await briefUi();
  for (const lang of LANGS) {
    const none = page(createElement(TodayBrief, { farm: null }), lang);
    ok(none.includes('data-testid="today-brief-choose"'), `${lang}: says what to do`);
    ok(none.includes('data-testid="today-brief-choose-go"'), `${lang}: one press to the start`);
  }
  const home = sourceOf("src/components/farm/aiaic/TodayHome.tsx");
  const brief = home.indexOf("<TodayBrief farm={saved} />");
  ok(brief > 0, "her Today page draws it");
  ok(home.indexOf('data-testid="today-items"') < brief, "after her sale records");
  // PUSH 6'S CHECK, P6LB-5: drawn before her tasks, its 3,500 px put "Choose what to do" four phone screens down; now the
  // page's last section, every part she knew where it was (the first paint's order: PS27)
  ok(home.indexOf('data-testid="today-tasks"') < brief, "after her tasks");
  ok(home.indexOf('data-testid="today-person"') < brief, "after a person");
});

// ============================================================================== item 9: her weather page

test("PS16 her weather page leads with her crop: a strip at the top, her crop's sowing window first, then its water need, in AIAIC's words beside the district's weather below; drawn only with her crop and district, never on a crisis", async () => {
  const { WeatherCropStrip, WEATHER_STRIP } = await stripUi();
  const { signalLayout, signalItemOf } = await analysis();
  const { SignalsCard } = await signalsUi();
  for (const lang of LANGS) {
    const raw = recording(`places_crop_signals_onion_nashik_mh_${lang}`).answer;
    const signals = {
      district: raw["district"],
      crop_name: raw["crop_name"],
      key_indications: raw["key_indications"],
      items: (raw["items"] as unknown[]).map(signalItemOf).filter(Boolean),
      note: raw["note"] ?? null,
    } as never;
    const { first } = signalLayout(signals, WEATHER_STRIP.only, WEATHER_STRIP.pin);
    assert.equal(first[0]?.key, "season", `${lang}: the sowing window first`);
    const season = (raw["items"] as Raw[]).find((i) => i["key"] === "season");
    const water = (raw["items"] as Raw[]).find((i) => i["key"] === "water_need");
    if (water?.["held"]) assert.equal(first[1]?.key, "water_need", `${lang}: then its water need`);
    const card = page(
      createElement(SignalsCard, {
        signals,
        only: WEATHER_STRIP.only,
        pin: WEATHER_STRIP.pin,
        open: false,
        onToggle: () => undefined,
      }),
      lang,
    );
    says(card, season?.["sentence"], `${lang}: the season, in AIAIC's words`);
    const strip = page(
      createElement(WeatherCropStrip, { district: "Nashik", crop: "onion", state: "mh" }),
      lang,
    );
    ok(strip.includes('data-testid="weather-crop-strip"'), `${lang}: the strip`);
    says(strip, DICTS[lang]["aiaic.wxstrip.title"], `${lang}: its title`);
  }
  const route = sourceOf("src/routes/advice.$service.tsx");
  const stripAt = route.indexOf("<WeatherCropStrip");
  ok(stripAt > 0, "the weather page draws it");
  ok(
    /service === "weather" && search\.crop && search\.region && !distress \? \(\s*<WeatherCropStrip/.test(
      route,
    ),
    "with her crop and district only, never on a crisis",
  );
  ok(stripAt < route.indexOf('<div className="mt-6">'), "above the weather answer");
});

// ======================================================================================= words and look

/** The keys push 6's parts say, read from their sources. */
function push6Keys(): string[] {
  const files = [
    "src/components/farm/aiaic/start/StartButtons.tsx",
    "src/components/farm/aiaic/sell/SellPriceContext.tsx",
    "src/components/farm/aiaic/storage/StartMonthPanel.tsx",
    "src/components/farm/aiaic/brief/BriefParts.tsx",
    "src/components/farm/aiaic/today/TodayBrief.tsx",
    "src/components/farm/aiaic/risks/IncomeRisksAnswer.tsx",
    "src/components/farm/aiaic/WeatherCropStrip.tsx",
    "src/routes/risks.tsx",
    "src/routes/ask.tsx",
  ];
  const keys = new Set<string>();
  for (const f of files)
    for (const m of sourceOf(f).matchAll(
      /"(aiaic\.(?:start|sellwhere\.averages|store\.start_month|fact|brief|risks|wxstrip)\.[a-z_.]+)"/g,
    ))
      keys.add(m[1]!);
  // the keys SellPriceContext names by the pool's scope and end
  for (const k of ["district", "state", "high", "low"]) keys.add(`aiaic.sellwhere.averages.${k}`);
  return [...keys].sort();
}

test("PS17 every word push 6 says is in her three languages, none of the page's own Marathi or Hindi words in English letters", () => {
  const keys = push6Keys();
  ok(keys.length >= 50, `push 6's words: ${keys.length}`);
  for (const key of keys)
    for (const lang of LANGS) {
      const said = DICTS[lang][key];
      ok(typeof said === "string" && said.trim(), `${key} in ${lang}`);
      if (lang !== "en")
        ok(
          !/[A-Za-z]/.test(said.replace(/\{[a-z_]+\}/g, "")),
          `${key} in ${lang}: no English letters ("${said}")`,
        );
    }
  // the placeholders match across her languages
  for (const key of keys) {
    const vars = (s: string | undefined) =>
      [...(s ?? "").matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(vars(DICTS.mr[key]), vars(DICTS.en[key]), `${key}: mr's blanks`);
    assert.deepEqual(vars(DICTS.hi[key]), vars(DICTS.en[key]), `${key}: hi's blanks`);
  }
  ok(
    sourceOf("src/lib/i18n-aiaic.ts").includes(
      "PUSH 6 (25 Dec 2026): machine drafts for a native reader (D10).",
    ),
    "the Marathi and Hindi drafts are marked for a native reader",
  );
});

test("PS18 push 6's parts drawn with her earlier look's own parts: its new parts name only colours her stylesheet defines, and no part of push 6 keeps any of D2's tokens, faces, bands or purpose band", () => {
  // push 6's new files are push 6's own code: every colour class names a colour of her stylesheet (src/styles.css), so a
  // look's token that is not hers (D2's neel, chilli, turmeric ...) cannot stand in them unseen
  const own = [
    "src/components/farm/aiaic/start/StartButtons.tsx",
    "src/components/farm/aiaic/sell/SellPriceContext.tsx",
    "src/components/farm/aiaic/storage/StartMonthPanel.tsx",
    "src/components/farm/aiaic/brief/BriefParts.tsx",
    "src/components/farm/aiaic/today/TodayBrief.tsx",
    "src/components/farm/aiaic/risks/IncomeRisksAnswer.tsx",
    "src/components/farm/aiaic/WeatherCropStrip.tsx",
    "src/routes/risks.tsx",
  ];
  // the earlier files push 6 adds to (their own older classes, stock hues among them, are her earlier look's and stay)
  const touched = [
    "src/routes/ask.tsx",
    "src/routes/result.tsx",
    "src/routes/storage.tsx",
    "src/routes/advice.$service.tsx",
    "src/components/farm/aiaic/StorageVerdictCard.tsx",
    "src/components/farm/aiaic/storage/ColdStoresPanel.tsx",
    "src/components/farm/aiaic/storage/StorageAnswer.tsx",
    "src/components/farm/aiaic/sell/SellWhereAnswer.tsx",
    "src/components/farm/aiaic/CropSignals.tsx",
    "src/components/farm/aiaic/TodayHome.tsx",
    "src/components/farm/aiaic/TripSteps.tsx",
  ];
  const css = sourceOf("src/styles.css");
  const colours = new Set([...css.matchAll(/--color-([a-z0-9-]+)/g)].map((m) => m[1] ?? ""));
  ok(colours.has("primary") && colours.has("warning-soft"), "her stylesheet's colours read");
  for (const k of ["white", "black", "transparent", "current", "inherit"]) colours.add(k);
  // a class after one of these prefixes that is not a colour: a size, a side, a width, a style, an alignment
  const NOT_A_COLOUR =
    /^(xs|sm|base|lg|xl|[2-9]xl|left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip|\d+|[lrtbxyse](-\d+)?|dashed|dotted|solid|double|none|hidden|collapse|separate|inset|offset(-[a-z0-9-]+)?|opacity-\d+|cover|contain|fixed|local|scroll|repeat|no-repeat|top|bottom|gradient-to-[a-z]+)$/;
  const D2 =
    /\b(neel|chilli|soil|turmeric|sugarcane|limewash|family-[a-z-]+|display-face|crisis-face|page-band|data-family-mark|Anek|Tiro|PagePurpose|page-purpose|crisis-on-screen)\b/;
  const code = (f: string) =>
    sourceOf(f)
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^\s*\/\/.*$/gm, "");
  let named = 0;
  for (const f of own) {
    const s = code(f);
    for (const m of s.matchAll(
      /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|ring|divide|fill|stroke|outline|decoration)-([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/\d+)?(?![\w-])/g,
    )) {
      const name = m[1] ?? "";
      if (NOT_A_COLOUR.test(name)) continue;
      named += 1;
      ok(colours.has(name), `${f}: "${m[0]}" names a colour her stylesheet defines`);
    }
  }
  ok(named > 40, `the colours push 6's parts name were read: ${named}`);
  for (const f of [...own, ...touched]) {
    const s = code(f);
    ok(!D2.test(s), `${f}: none of D2's tokens, faces, bands or purpose band (${D2.exec(s)?.[0]})`);
    ok(
      !/\bborder-t-4\b/.test(s),
      `${f}: no page band (border-t-4), which her earlier look never draws`,
    );
  }
});

test("PS19 every push 6 recording here is the file this repository's own recorder wrote, byte for byte, of AIAIC's named commit", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "push6_recording_manifest.json"), "utf-8"),
  ) as { aiaic_commit: string; database: string; files: Record<string, { sha256: string }> };
  assert.equal(manifest.aiaic_commit, AIAIC_COMMIT);
  ok(/_test\b/.test(manifest.database), "a *_test database");
  const files = fs
    .readdirSync(FIXTURES)
    .filter((n) => /^(storage_month_her_|income_risks_her_|view_brief_her_)/.test(n));
  assert.deepEqual(files.sort(), Object.keys(manifest.files).sort(), "the same files");
  for (const name of files) {
    const text = fs.readFileSync(path.join(FIXTURES, name), "utf-8").replace(/\r\n/g, "\n");
    assert.equal(
      createHash("sha256").update(text, "utf-8").digest("hex"),
      manifest.files[name]?.sha256,
      `${name}: as recorded`,
    );
  }
});

// ============================== the walk's one critique, fixed once (25 Dec 2026, builder 2's steps left)
//
// The walk of the farmer's pages at 360 and 390 px in en, mr and hi (reports/programme_2026-12-17/p6_shots/ann_round1/) found
// five places where push 6's pages said a thing twice, too loud or too late, or broke the look of the day (progress_P6.md,
// step 3a: C1 to C5). Rebuilt in her earlier look (26 Dec 2026), C2, C3 and C5 are carried whole and C1 for its word only;
// C1's bands and C4's rule against middle dots were D2's look and are not. Each rule below fails on the code before it.

test("PS20 a caution in her crop card says Careful in words beside its mark, never the mark alone (C1, its word only); every fact said in AIAIC's words, each held one with whose figure it is, its source and its day (en, mr, hi)", async () => {
  const { signalItemOf, asOfLabel } = await analysis();
  const { SignalsCard } = await signalsUi();
  let cautions = 0;
  for (const lang of LANGS) {
    const raw = recording(`places_crop_signals_onion_nashik_mh_${lang}`).answer;
    const items = (raw["items"] as unknown[]).map(signalItemOf).filter(Boolean) as Raw[];
    const signals = {
      district: raw["district"],
      crop_name: raw["crop_name"],
      key_indications: raw["key_indications"],
      items,
      note: raw["note"] ?? null,
    } as never;
    // every fact drawn (the rest opened), as on the weather page and the other answer pages
    const html = page(
      createElement(SignalsCard, { signals, open: true, onToggle: () => undefined }),
      lang,
    );
    const d = DICTS[lang];
    for (const item of items) {
      says(html, item["sentence"], `${lang}: ${item["key"]} in AIAIC's words`);
      if (!item["held"]) continue;
      if (item["grain_text"]) says(html, item["grain_text"], `${lang}: ${item["key"]}'s whose`);
      // its source by her app's one source-words rule (push 6's verification, V-2: PS28), else as AIAIC sent it
      says(html, saidSource(lang, item["source"]), `${lang}: ${item["key"]}'s source`);
      if (item["as_of"])
        says(html, asOfLabel(item["as_of"], lang), `${lang}: ${item["key"]}'s day`);
    }
    const caution = items.filter((i) => i["held"] && i["tone"] === "caution");
    cautions += caution.length;
    const careful = textsOf(html).filter((s) => s === d["aiaic.fact.careful"]).length;
    assert.equal(
      careful,
      caution.length,
      `${lang}: each caution says "${d["aiaic.fact.careful"]}"`,
    );
    // the word is said to every reader, not only to a screen reader
    ok(
      !html.includes('class="sr-only">' + (d["aiaic.signals.caution"] ?? "?")),
      `${lang}: not hidden`,
    );
  }
  ok(cautions >= 3, `the cautions read: ${cautions}`);
});

test("PS21 every warehouse says dry or cold at the size of its other facts, never louder than its name (C2; en, mr, hi)", async () => {
  const { StorageCardBody } = await cardUi();
  const { StorageAnswer } = await storageUi();
  let rows = 0;
  for (const [name] of MONTHS) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const lang = plan["lang"] as Lang;
    const card = plan["card"] as Raw | null;
    if (!card) continue;
    const html = page(createElement(StorageCardBody, { card, unfolded: true } as never), lang);
    for (const part of allOf(html, "storage-row-kind")) {
      const line = /<p class="([^"]*)"/.exec(part)?.[1] ?? "";
      ok(!/\btext-(base|lg|xl)\b/.test(line), `${name}: the kind line no louder than the facts`);
      rows += 1;
    }
    const chosen = allOf(
      page(createElement(StorageAnswer, { plan } as never), lang),
      "store-chosen",
    );
    if (card["verdict"]?.["warehouse"]) {
      ok(chosen.length === 1, `${name}: the chosen warehouse named`);
      // the chosen warehouse's kind at its facts' size (text-sm), under its name (text-base, bold)
      const kind =
        /data-testid="storage-chosen-kind"[^>]*class="([^"]*)"|class="([^"]*)"[^>]*data-testid="storage-chosen-kind"/.exec(
          html,
        );
      ok(
        kind && /\btext-sm\b/.test(kind[1] ?? kind[2] ?? ""),
        `${name}: the chosen one's kind at its facts' size`,
      );
    }
  }
  ok(rows >= 12, `the warehouse rows read: ${rows}`);
});

test("PS22 a cold store says its sanction year once: AIAIC's record line carries it, so the year line is left out where that record names the same year, and kept where no record line is drawn (C3; en, mr, hi)", async () => {
  const { ColdStoresPanel } = await coldUi();
  let read = 0;
  for (const [name] of MONTHS) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const lang = plan["lang"] as Lang;
    const cold = plan["cold_storages"] as Raw | null;
    const near = ((cold?.["near"] as Raw[] | undefined) ?? []).filter((r) => r["name"]);
    if (!near.length) continue;
    const html = page(createElement(ColdStoresPanel, { cold }), lang);
    // each row up to its own end (the panel's caveat after the last row names years of its own)
    const drawn = allOf(html, "store-cold-row").map((p) => p.split("</li>")[0] ?? "");
    near.forEach((r, i) => {
      const year = String(r["year_sanctioned"] ?? "");
      if (!year) return;
      read += 1;
      ok(plain(drawn[i] ?? "").includes(r["record"]["text"]), `${name}: ${r["name"]}'s record`);
      assert.equal(
        plain(drawn[i] ?? "").split(year).length - 1,
        1,
        `${name}: ${r["name"]}'s year ${year}, once`,
      );
    });
    // a row whose record line is not drawn keeps its year line: nothing AIAIC sent is lost
    const bare = { ...cold, near: [{ ...near[0], record: null }] };
    says(page(createElement(ColdStoresPanel, { cold: bare }), lang), near[0]!["year_text"], name);
  }
  ok(read >= 6, `the cold stores read: ${read}`);
});

test("PS23 the risks answer says first, before any risk, that AIAIC holds neither the farmer's sowing date nor the crop's stage, so the rain and water lines are never read as a judgement on the farmer's field; said once (C5, the review's B6-9; en, mr, hi)", async () => {
  const { risksOf } = await briefLib();
  const { IncomeRisksAnswer } = await risksUi();
  let read = 0;
  for (const name of RISKS) {
    const raw = recording(name).answer;
    const lang = raw["lang"] as Lang;
    const stage = (raw["not_held"] as Raw[]).find((n) => n["key"] === "crop_stage");
    ok(stage, `${name}: AIAIC's answer says it (the review's B6-9, AIAIC 122bae04)`);
    const html = page(createElement(IncomeRisksAnswer, { risks: risksOf(raw) }), lang);
    const text = plain(html);
    const sentence = String(stage!["sentence"]).replace(/\s+/g, " ");
    assert.equal(text.split(sentence).length - 1, 1, `${name}: said once`);
    const firstGroup = plain(html.slice(0, at(html, "risks-group"))).length;
    ok(
      text.indexOf(sentence) >= 0 && text.indexOf(sentence) < firstGroup,
      `${name}: before any risk`,
    );
    ok(
      at(html, "risks-uncalibrated") < at(html, "risks-crop-stage"),
      `${name}: after "not checked"`,
    );
    read += 1;
  }
  ok(read === RISKS.length, `the answers read: ${read}`);
});

// ====================================================== push 6's check, fix round 1 (26 Dec 2026; check_P6LB.md)

test("PS24 her storing month's record says, right under its lengths, that they are changes in the mandi price only (storage charges, weight and quality loss and the wait not taken off) and, for a crop that shrinks, what it loses by the published figure; its sentence and its source say the years are the whole state's (push 6's check, P6LB-1 and P6LB-7; en, mr, hi)", async () => {
  const { StorageAnswer } = await storageUi();
  let records = 0;
  let shrinks = 0;
  for (const [name, month] of MONTHS) {
    const plan = recording(`storage_month_her_${name}`).answer;
    const rec = (plan["start_month"] as Raw)["record"] as Raw | null;
    if (!rec) continue; // a crop not offered for storing has no record, and says why (PS7)
    records += 1;
    const lang = plan["lang"] as Lang;
    ok(rec["price_only"]?.["text"], `${name}: AIAIC says what the figures are`);
    ok(rec["grain"] === "state" && rec["grain_text"], `${name}: AIAIC says whose the years are`);
    ok(String(rec["text"]).includes(rec["grain_text"]), `${name}: in the record's own sentence`);
    const html = page(
      createElement(StorageAnswer, {
        plan,
        startMonth: month,
        onStartMonth: () => undefined,
      } as never),
      lang,
    );
    const record = partOf(
      partOf(html, "store-start-month", "store-public"),
      "store-start-month-record",
    );
    const note = partOf(record, "store-start-month-price-only", "store-start-month-source");
    says(note, rec["price_only"]["text"], `${name}: the mandi price only, nothing taken off`);
    ok(
      record.lastIndexOf('data-testid="store-start-month-horizon"') <
        at(record, "store-start-month-price-only"),
      `${name}: right under the lengths`,
    );
    ok(
      /<div role="note"[^>]*data-testid="store-start-month-price-only"/.test(record),
      `${name}: in the caution note her answers draw notes in`,
    );
    if (rec["loss"]) {
      shrinks += 1;
      says(partOf(note, "store-start-month-loss"), rec["loss"]["text"], `${name}: what it loses`);
      if (rec["loss"]["value"])
        ok(plain(note).includes(rec["loss"]["value"]), `${name}: the published figure`);
    } else
      assert.equal(count(note, "store-start-month-loss"), 0, `${name}: a dry crop, no shrink line`);
    says(record, rec["text"], `${name}: the record, whose years it names`);
    ok(
      plain(partOf(record, "store-start-month-source")).includes(rec["source_text"]),
      `${name}: its source in her words, whose`,
    );
    if (lang !== "en")
      for (const text of [
        rec["price_only"]["text"],
        rec["loss"]?.["text"] ?? "",
        rec["grain_text"],
      ])
        ok(!/[A-Za-z]/.test(text), `${name}: in her script: ${String(text).slice(0, 60)}`);
  }
  ok(
    records >= 5 && shrinks >= 3,
    `onion in en, mr and hi says what it loses (${records}, ${shrinks})`,
  );
});

test("PS26 each price pool says its source in her words where her word table holds AIAIC's dataset, as her selling board says it; a dataset her table does not hold is said as AIAIC sent it (push 6's check, P6LB-4; en, mr, hi)", async () => {
  const { sellWhereShown } = await sellLib();
  const { SellPriceContext } = await averagesUi();
  /** A pool's source line, as text: its own paragraph inside the pool's box. */
  const sourceLine = (html: string, scope: "district" | "state") => {
    const box = partOf(
      html,
      `sell-averages-${scope}`,
      scope === "district" ? "sell-averages-state" : "sell-averages-method",
    );
    const from = box.indexOf('data-testid="sell-averages-source"');
    if (from < 0) return null;
    const rest = box.slice(from).replace(/^[^>]*>/, "");
    return plain(rest.slice(0, rest.indexOf("</p>"))).trim();
  };
  const seen = new Set<string>();
  for (const name of AVERAGES) {
    const rec = recording(`sell_where_her_${name}`);
    const lang = rec._recorded?.request["lang"] as Lang;
    const shown = sellWhereShown(rec.answer, lang);
    if (!shown.price_context) continue;
    const html = page(
      createElement(SellPriceContext, { context: shown.price_context, error: null }),
      lang,
    );
    const words = DICTS[lang]["aiaic.src.agmarknet_daily_prices"] ?? "?";
    for (const scope of ["district", "state"] as const) {
      const pool = (rec.answer["price_context"] as Raw)[scope] as Raw;
      if (!pool["source"]) continue;
      assert.equal(pool["source"]["dataset"], AGMARKNET_DATASET, `${name}: AIAIC's dataset line`);
      const source = sourceLine(html, scope) ?? "";
      ok(
        source.includes(words),
        `${name}: ${scope}'s source in her words (${source.slice(0, 80)})`,
      );
      ok(!source.includes("data.gov.in"), `${name}: ${scope}: not AIAIC's English description`);
      if (lang !== "en")
        ok(!/[A-Za-z]/.test(source), `${name}: ${scope}: in her script (${source})`);
      seen.add(lang);
    }
  }
  assert.deepEqual([...seen].sort(), ["en", "hi", "mr"], "read in each language");
  // a dataset her word table does not hold: said as AIAIC sent it, never left out
  const shown = sellWhereShown(recording("sell_where_her_onion_nashik_en").answer, "en");
  const pc = shown.price_context!;
  const other = "A dataset her word table does not hold";
  const context = {
    ...pc,
    district: { ...pc.district!, source: { ...pc.district!.source!, dataset: other } },
  };
  const html = page(createElement(SellPriceContext, { context, error: null }), "en");
  ok((sourceLine(html, "district") ?? "").includes(other), "said as sent");
});

test("PS27 her Today page's first paint draws her tasks and a person before her day at a glance, so 'Choose what to do' is where it was and the brief follows as the page's last section (push 6's check, P6LB-5; en, mr, hi)", async () => {
  const { Route } = await import("../src/routes/today");
  for (const lang of LANGS) {
    const html = await firstPaint(Route, "/today", "/today", { lang });
    const choose = html.indexOf('id="today-choose-title"');
    const tasks = at(html, "today-tasks");
    const person = at(html, "today-person");
    const brief = at(html, "today-brief");
    ok(choose >= 0 && tasks > choose && person > tasks, `${lang}: her tasks, then a person`);
    ok(
      brief > person,
      `${lang}: her day at a glance after them (${choose}, ${tasks}, ${person}, ${brief})`,
    );
    says(
      html.slice(choose, tasks),
      DICTS[lang]["aiaic.today.choose.title"],
      `${lang}: "Choose what to do" in her words`,
    );
    assert.equal(
      html.indexOf('data-testid="today-brief"', brief + 1),
      -1,
      `${lang}: her day at a glance drawn once`,
    );
  }
});

// =================================== push 6's verification, V-2 (27 Dec 2026): one source-words rule for her app
//
// P6LB-4 said the pools' source in her words, but the same English dataset line AIAIC sends stayed English on her Marathi
// and Hindi risks page (its price line), her day at a glance (its price tile and her crop's facts) and her crop card (her
// weather, advice and result pages), and on her price brief (her result page): the pools' rule now stands in one helper
// (`src/lib/aiaic-source-words.ts`) that every one of those parts says its source by.

test("PS28 AIAIC's English description of its price dataset is said in her words by her app's one source-words rule wherever she reads it: her risks page's price line, her day at a glance's price tile and her crop's facts, her crop card and her price brief, as her price pools say it; any other source exactly as AIAIC sent it (push 6's verification, V-2; mr, hi)", async () => {
  const { risksOf, briefOf } = await briefLib();
  const { IncomeRisksAnswer } = await risksUi();
  const { BriefShown } = await briefUi();
  const { SignalsCard } = await signalsUi();
  const { signalItemOf } = await analysis();
  const { PriceBrief } = await import("../src/components/farm/aiaic/PriceBrief");
  /** AIAIC's English description, or any part of it, on a page. */
  const ENGLISH = /data\.gov\.in|Variety-wise|Daily Market Prices|daily mandi prices/;
  /** One element of a page, by its test id and its `data-key`, up to the next one of the same id. */
  const keyed = (html: string, id: string, key: string) =>
    allOf(html, id).find((x) => x.slice(0, 120).includes(`data-key="${key}"`)) ?? "";
  /** One fact of her crop card (a line of its list, by its `data-key`), up to the line's end. */
  const cardLine = (html: string, key: string) => {
    const from = html.indexOf(`data-key="${key}"`);
    return from < 0 ? "" : html.slice(from, html.indexOf("</li>", from));
  };
  const RISKS_IN = {
    mr: ["places_income_risks_onion_nashik_mh_mr", "income_risks_her_tomato_nashik_mh_mr"],
    hi: ["places_income_risks_onion_nashik_mh_hi", "income_risks_her_soybean_indore_mp_hi"],
  } as const;
  const BRIEFS_IN = {
    mr: ["view_brief_onion_nashik_mh_mr", "view_brief_her_onion_ahilyanagar_mh_mr"],
    hi: ["view_brief_onion_nashik_mh_hi", "view_brief_her_soybean_indore_mp_hi"],
  } as const;
  const read = { risks: 0, others: 0, tiles: 0, facts: 0, cards: 0 };
  for (const lang of ["mr", "hi"] as const) {
    const d = DICTS[lang];
    const words = d["aiaic.src.agmarknet_daily_prices"] ?? "?";
    ok(
      words !== "?" && !/[A-Za-z]/.test(words),
      `${lang}: her table holds the dataset in her script (${words})`,
    );
    /** The backing's source line, as her page writes it, for a source. */
    const line = (source: string) =>
      (d["aiaic.fact.source"] ?? "?").replace("{source}", () => source);
    // her risks page: the price line's source in her words; every other source as AIAIC sent it
    for (const name of RISKS_IN[lang]) {
      const raw = recording(name).answer;
      assert.equal(raw["lang"], lang, `${name}: in ${lang}`);
      const html = page(createElement(IncomeRisksAnswer, { risks: risksOf(raw)! }), lang);
      for (const item of (raw["groups"] as Raw[]).flatMap((g) => g["items"] as Raw[])) {
        if (!item["held"] || !item["source"]) continue;
        const texts = textsOf(keyed(html, "risks-fact", item["key"]));
        if (item["source"] === AGMARKNET_DATASET) {
          read.risks += 1;
          ok(
            texts.includes(line(words)),
            `${name}: ${item["key"]}'s source in her words (${texts.join(" | ").slice(0, 160)})`,
          );
        } else {
          read.others += 1;
          ok(
            texts.includes(line(item["source"])),
            `${name}: ${item["key"]}'s source as AIAIC sent it`,
          );
        }
      }
      ok(
        !ENGLISH.test(plain(html)),
        `${name}: AIAIC's English description is not on her page (${ENGLISH.exec(plain(html))?.[0]})`,
      );
    }
    // her day at a glance: the price tile's source and her crop's facts' sources in her words
    for (const name of BRIEFS_IN[lang]) {
      const raw = recording(name).answer;
      assert.equal(raw["lang"], lang, `${name}: in ${lang}`);
      const brief = briefOf(raw)!;
      const farm = { state: "mh", district: raw["district"], crop: raw["crop_name"] };
      const html = page(createElement(BriefShown, { brief, farm }), lang);
      const p = raw["price"] as Raw;
      if (p["available"] && p["source"] === AGMARKNET_DATASET) {
        read.tiles += 1;
        const texts = textsOf(partOf(html, "today-brief-price", "today-brief-tile"));
        ok(
          texts.includes(line(words)),
          `${name}: the price tile's source in her words (${texts.join(" | ").slice(-160)})`,
        );
      }
      for (const f of raw["crop_indications"] as Raw[]) {
        if (!f["held"] || !f["source"]) continue;
        const texts = textsOf(keyed(html, "today-brief-fact", f["key"]));
        if (f["source"] === AGMARKNET_DATASET) {
          read.facts += 1;
          ok(texts.includes(line(words)), `${name}: ${f["key"]}'s source in her words`);
        } else
          ok(texts.includes(line(f["source"])), `${name}: ${f["key"]}'s source as AIAIC sent it`);
      }
      ok(
        !ENGLISH.test(plain(html)),
        `${name}: AIAIC's English description is not on her brief (${ENGLISH.exec(plain(html))?.[0]})`,
      );
    }
    // her crop card (her weather, advice and result pages): every fact open, the price line's source in her words
    const raw = recording(`places_crop_signals_onion_nashik_mh_${lang}`).answer;
    const items = (raw["items"] as unknown[]).map(signalItemOf).filter(Boolean) as Raw[];
    const signals = {
      district: raw["district"],
      crop_name: raw["crop_name"],
      key_indications: raw["key_indications"],
      items,
      note: raw["note"] ?? null,
    } as never;
    const card = page(
      createElement(SignalsCard, { signals, open: true, onToggle: () => undefined }),
      lang,
    );
    for (const item of items) {
      if (!item["held"] || !item["source"]) continue;
      const said = plain(cardLine(card, item["key"]));
      if (item["source"] === AGMARKNET_DATASET) {
        read.cards += 1;
        ok(
          said.includes(words),
          `${lang}: the crop card's ${item["key"]} says its source in her words (${said.slice(0, 160)})`,
        );
      } else
        ok(
          said.includes(item["source"]),
          `${lang}: the crop card's ${item["key"]}: its source as AIAIC sent it`,
        );
    }
    ok(
      !ENGLISH.test(plain(card)),
      `${lang}: AIAIC's English description is not on her crop card (${ENGLISH.exec(plain(card))?.[0]})`,
    );
    // her price brief (her result page, without the market answer): her app holds no recording of AIAIC's price series,
    // so ONE SERIES IS MADE HERE, SAID SO: AIAIC's own dataset line as its recordings carry it (the risks answer's price
    // line read above), no day's price and no publisher; the brief writes its source line whatever it holds
    const dataset = (recording(RISKS_IN[lang][0]).answer["groups"] as Raw[])[0]?.["items"]?.[0]?.[
      "source"
    ];
    assert.equal(
      dataset,
      AGMARKNET_DATASET,
      `${lang}: AIAIC's dataset line, as its recording carries it`,
    );
    const series = {
      ok: true,
      available: true,
      district: "Nashik",
      crop_name: raw["crop_name"],
      days: 30,
      from: "2026-08-31",
      to: "2026-09-29",
      unit: "INR_per_quintal",
      points: [],
      source: { dataset },
    };
    const brief = plain(
      page(createElement(PriceBrief, { series: series as never, crop: raw["crop_name"] }), lang),
    );
    ok(
      brief.includes(words),
      `${lang}: her price brief says its source in her words (${brief.slice(-160)})`,
    );
    ok(!ENGLISH.test(brief), `${lang}: AIAIC's English description is not on her price brief`);
  }
  ok(read.risks >= 4 && read.others >= 8, `the risks pages read: ${JSON.stringify(read)}`);
  ok(
    read.tiles >= 4 && read.facts >= 4 && read.cards >= 2,
    `the briefs and cards read: ${JSON.stringify(read)}`,
  );
  // ONE RULE: the dataset's text and its words' key are named in her src/ only by the helper (and the key by her word
  // table), and each part that draws one of AIAIC's sources says it through the helper
  const walk = (dir: string): string[] =>
    fs
      .readdirSync(path.join(APP, dir), { withFileTypes: true })
      .flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  const HELPER = "src/lib/aiaic-source-words.ts";
  const naming = walk("src").filter(
    (f) => /\.(tsx?|jsx?)$/.test(f) && sourceOf(f).includes("Variety-wise Daily Market Prices"),
  );
  assert.deepEqual(naming, [HELPER], "the dataset's text is named by the helper alone");
  const keyNaming = walk("src").filter(
    (f) => /\.(tsx?|jsx?)$/.test(f) && sourceOf(f).includes('"aiaic.src.agmarknet_daily_prices"'),
  );
  assert.deepEqual(
    keyNaming.sort(),
    [HELPER, "src/lib/i18n-aiaic.ts"].sort(),
    "its words' key: the helper and her word table",
  );
  for (const f of [
    "src/components/farm/aiaic/sell/SellPriceContext.tsx",
    "src/components/farm/aiaic/brief/BriefParts.tsx",
    "src/components/farm/aiaic/CropSignals.tsx",
    "src/components/farm/aiaic/PriceBrief.tsx",
  ])
    ok(
      /import \{ sourceSaid \} from "@\/lib\/aiaic-source-words";/.test(sourceOf(f)),
      `${f}: says its sources by the one rule`,
    );
  const { SOURCE_WORDS, sourceSaid } = await import("../src/lib/aiaic-source-words");
  assert.equal(
    SOURCE_WORDS.get(AGMARKNET_DATASET),
    "aiaic.src.agmarknet_daily_prices",
    "it holds AIAIC's dataset line, whole",
  );
  for (const key of SOURCE_WORDS.values())
    for (const lang of LANGS) ok(DICTS[lang][key], `${key}: in her ${lang} word table`);
  const t = (key: string) => DICTS.hi[key] ?? key;
  assert.equal(
    sourceSaid(t, AGMARKNET_DATASET),
    DICTS.hi["aiaic.src.agmarknet_daily_prices"],
    "said in her words",
  );
  assert.equal(
    sourceSaid(t, `${AGMARKNET_DATASET} `),
    `${AGMARKNET_DATASET} `,
    "never by a part of a text",
  );
  assert.equal(sourceSaid(t, "toString"), "toString", "a text it does not hold: as sent");
  assert.equal(sourceSaid(t, null), null, "none: none");
});

// ============================================================ the one press read in a browser's way (last)

test("PS15 the lines to read before acting open on one press and close on the next (the button says how many, then Hide); on her Today page's brief as AIAIC answered it, every press at least 48 px with words and every word at least 16 px, before and after a press (en, mr, hi)", async () => {
  const { JSDOM } = (await import("jsdom")) as unknown as {
    JSDOM: new (html: string, o: Record<string, unknown>) => { window: Record<string, any> };
  };
  const { MustRead } = await partsUi();
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: "http://localhost/" });
  // jsdom's window as this process's globals (the kit suites' way); PS15 runs last, so nothing after it reads them
  const g = globalThis as unknown as Record<string, unknown>;
  for (const k of Object.getOwnPropertyNames(dom.window)) {
    if (k in g) continue;
    try {
      Object.defineProperty(g, k, { value: dom.window[k], configurable: true, writable: true });
    } catch {
      /* a name the global keeps */
    }
  }
  for (const k of ["window", "document", "navigator", "localStorage", "sessionStorage"])
    Object.defineProperty(g, k, {
      value: k === "window" ? dom.window : dom.window[k],
      configurable: true,
      writable: true,
    });
  g["IS_REACT_ACT_ENVIRONMENT"] = true;
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const raw = recording("view_brief_onion_nashik_mh_mr").answer;
    const lines = ((raw["do"] as Raw[])[0]!["must_read"] as Raw[]).map((m) => m["text"] as string);
    ok(lines.length > 1, "AIAIC's lines to read");
    const container = dom.window["document"].createElement("div");
    dom.window["document"].body.appendChild(container);
    const root = createRoot(container);
    await React.act(async () => {
      root.render(
        createElement(I18nProvider, {
          initialLang: "mr",
          children: createElement(MustRead, { lines, testid: "m" }),
        }),
      );
    });
    const button = () => container.querySelector('[data-testid="m-button"]') as any;
    ok(button(), "one button");
    assert.equal(container.querySelectorAll("button").length, 1, "one press only");
    ok(button().textContent.includes(String(lines.length)), "it says how many");
    assert.equal(container.querySelector('[data-testid="m-lines"]'), null, "closed");
    await React.act(async () => {
      button().dispatchEvent(new dom.window["MouseEvent"]("click", { bubbles: true }));
    });
    assert.equal(button().getAttribute("aria-expanded"), "true", "open");
    const shown = [...container.querySelectorAll('[data-testid="m-lines"] li')].map(
      (li: any) => li.textContent,
    );
    assert.deepEqual(shown, lines, "each line whole, in AIAIC's order");
    ok(button().textContent.includes(DICTS.mr["aiaic.brief.must_read.hide"] ?? "?"), "Hide");
    await React.act(async () => {
      button().dispatchEvent(new dom.window["MouseEvent"]("click", { bubbles: true }));
    });
    assert.equal(container.querySelector('[data-testid="m-lines"]'), null, "closed again");
    await React.act(async () => root.unmount());

    // HER TODAY PAGE'S FLOORS ON THE BRIEF AS AIAIC ANSWERED IT (the Today suite's TD10 rule, read here on the answered
    // brief, which that suite answers as AIAIC not answering): every press at least 48 px with words, every word at
    // least 16 px, each written as the element's own style (jsdom does no layout); and a line's press opens its lines
    const { briefOf } = await briefLib();
    const { BriefShown } = await briefUi();
    for (const lang of LANGS) {
      const brief = briefOf(recording(`view_brief_onion_nashik_mh_${lang}`).answer)!;
      const box = dom.window["document"].createElement("div");
      dom.window["document"].body.appendChild(box);
      const r = createRoot(box);
      const inMemory = createRouter({
        routeTree: createRootRoute(),
        history: createMemoryHistory({ initialEntries: ["/today"] }),
      });
      await React.act(async () => {
        r.render(
          createElement(RouterContextProvider, {
            router: inMemory as never,
            children: createElement(I18nProvider, {
              initialLang: lang,
              children: createElement(BriefShown, {
                brief,
                farm: { state: "mh", district: "Nashik", crop: "onion" },
              }),
            }),
          }),
        );
      });
      const presses = [...box.querySelectorAll("a, button, summary")] as any[];
      ok(presses.length >= 3, `${lang}: the brief's presses (${presses.length})`);
      for (const el of presses) {
        const min = el.style.minHeight as string;
        ok(
          /^max\((48|72)px, (3|4\.5)rem\)$/.test(min),
          `${lang}: ${String(el.textContent).trim().slice(0, 40)}: at least 48 px (${min || "none"})`,
        );
        ok(String(el.textContent ?? "").trim().length > 1, `${lang}: a press has words`);
      }
      const sizeOf = (el: any): number | null => {
        for (let e = el; e && e !== box; e = e.parentElement) {
          const f = e.style?.fontSize as string | undefined;
          const m = f ? /^max\((\d+)px/.exec(f) : null;
          if (m) return Number(m[1]);
        }
        return null;
      };
      const words = () => {
        const walker = dom.window["document"].createTreeWalker(box, 4 /* SHOW_TEXT */);
        let seen = 0;
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!String(n.textContent ?? "").trim()) continue;
          seen += 1;
          const px = sizeOf(n.parentElement);
          ok(
            px !== null && px >= 16,
            `${lang}: "${String(n.textContent).trim().slice(0, 40)}" at least 16 px (${px})`,
          );
        }
        return seen;
      };
      ok(words() > 20, `${lang}: the brief's words were read`);
      const first = box.querySelector('[data-testid="today-brief-line-0-must-read-button"]') as any;
      ok(first, `${lang}: the first line's counted press`);
      await React.act(async () => {
        first.dispatchEvent(new dom.window["MouseEvent"]("click", { bubbles: true }));
      });
      const opened = box.querySelectorAll('[data-testid="today-brief-line-0-must-read-lines"] li');
      assert.equal(opened.length, brief.lines[0]!.must_read.length, `${lang}: its lines, opened`);
      words();
      await React.act(async () => r.unmount());
    }
  } finally {
    g["IS_REACT_ACT_ENVIRONMENT"] = false;
  }
});

test("PS25 the risks page, answered, says what it is for once: AIAIC's title, which names her crop and district, is its one heading and AIAIC's line its one line; the page's own title and line stand only while no answer is drawn (a crop her district's list does not hold, AIAIC not answering; the first paint: PS11) (push 6's check, P6LB-2; en, mr, hi)", async () => {
  const g = globalThis as unknown as Record<string, any>;
  if (typeof g["document"] === "undefined") {
    // run alone (AIAIC_TEST_ONLY=PS25): jsdom's window as this process's globals, as PS15 makes them; after PS15, its own
    const { JSDOM } = (await import("jsdom")) as unknown as {
      JSDOM: new (html: string, o: Record<string, unknown>) => { window: Record<string, any> };
    };
    const dom = new JSDOM("<!doctype html><html><body></body></html>", {
      url: "http://localhost/",
    });
    for (const k of Object.getOwnPropertyNames(dom.window)) {
      if (k in g) continue;
      try {
        Object.defineProperty(g, k, { value: dom.window[k], configurable: true, writable: true });
      } catch {
        /* a name the global keeps */
      }
    }
    for (const k of ["window", "document", "navigator", "localStorage", "sessionStorage"])
      Object.defineProperty(g, k, {
        value: k === "window" ? dom.window : dom.window[k],
        configurable: true,
        writable: true,
      });
  }
  g["IS_REACT_ACT_ENVIRONMENT"] = true;
  try {
    const React = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { risksOf } = await briefLib();
    const { problem } = await import("../src/lib/aiaic-trade");
    const { Route } = await import("../src/routes/risks");
    /** The real /risks route, mounted with the farm her phone keeps and AIAIC's answer already read for it. */
    const mountRisks = async (lang: Lang, read: unknown) => {
      g["localStorage"].clear();
      g["localStorage"].setItem(
        "aiaic.farm",
        JSON.stringify({ region: "Nashik", crop: "onion", state: "mh" }),
      );
      const queries = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      queries.setQueryData(["aiaic-income-risks", "mh", lang, "nashik", "onion"], read);
      const root = createRootRoute({
        component: () =>
          createElement(QueryClientProvider, {
            client: queries,
            children: createElement(I18nProvider, {
              initialLang: lang,
              children: createElement(Outlet),
            }),
          }),
      });
      const leaf = (Route as unknown as { update: (o: unknown) => unknown }).update({
        id: "/risks",
        path: "/risks",
        getParentRoute: () => root,
      } as never);
      const inMemory = createRouter({
        routeTree: root.addChildren([leaf as never]),
        history: createMemoryHistory({ initialEntries: ["/risks"] }),
      });
      const box = g["document"].createElement("div");
      g["document"].body.appendChild(box);
      const r = createRoot(box);
      await React.act(async () => {
        await inMemory.load();
        r.render(createElement(RouterProvider, { router: inMemory as never }));
      });
      // the farm her phone keeps is read once the page is on screen (its own effect): let it settle
      await React.act(async () => {
        await new Promise((done) => setTimeout(done, 0));
      });
      return {
        box,
        unmount: async () => {
          await React.act(async () => r.unmount());
          box.remove();
        },
      };
    };
    const ANSWERED = [
      "places_income_risks_onion_nashik_mh_en",
      "places_income_risks_onion_nashik_mh_mr",
      "places_income_risks_onion_nashik_mh_hi",
    ];
    for (const name of ANSWERED) {
      const raw = recording(name).answer;
      const lang = raw["lang"] as Lang;
      const p = await mountRisks(lang, { ok: true, data: risksOf(raw) });
      try {
        ok(p.box.querySelector('[data-testid="risks-answer"]'), `${name}: AIAIC's answer drawn`);
        const h1 = [...p.box.querySelectorAll("h1")] as any[];
        assert.equal(h1.length, 1, `${name}: one heading`);
        assert.equal(
          String(h1[0].textContent).trim(),
          raw["title"],
          `${name}: AIAIC's, naming crop and district`,
        );
        assert.equal(
          count(p.box.innerHTML, "risks-intro"),
          0,
          `${name}: the page's own line not drawn too`,
        );
        const purposes = [...p.box.querySelectorAll('[data-testid="risks-purpose"]')] as any[];
        assert.equal(purposes.length, 1, `${name}: one line of what it is for`);
        assert.equal(
          String(purposes[0].textContent).trim(),
          raw["purpose"],
          `${name}: AIAIC's line`,
        );
        ok(
          !String(p.box.textContent).includes(DICTS[lang]["aiaic.risks.purpose"] ?? "?"),
          `${name}: the page's own line of the same meaning is not beside it`,
        );
      } finally {
        await p.unmount();
      }
    }
    // no answer drawn: the page's own title and line, once, above what stands in the answer's place
    for (const lang of LANGS)
      for (const [what, read, id] of [
        [
          "a crop her district's list does not hold",
          { ok: false, problem: problem("crop_not_offered_here") },
          "risks-not-offered",
        ],
        ["AIAIC not answering", { ok: false, problem: problem("aiaic_unavailable") }, null],
      ] as const) {
        const p = await mountRisks(lang, read);
        try {
          const h1 = [...p.box.querySelectorAll("h1")] as any[];
          assert.equal(h1.length, 1, `${lang}, ${what}: one heading`);
          assert.equal(
            String(h1[0].textContent).trim(),
            DICTS[lang]["aiaic.risks.title"],
            `${lang}, ${what}: the page's own`,
          );
          assert.equal(
            count(p.box.innerHTML, "risks-intro"),
            1,
            `${lang}, ${what}: the page's own line`,
          );
          assert.equal(
            count(p.box.innerHTML, "risks-answer"),
            0,
            `${lang}, ${what}: no answer drawn`,
          );
          if (id) ok(p.box.querySelector(`[data-testid="${id}"]`), `${lang}, ${what}: said`);
        } finally {
          await p.unmount();
        }
      }
  } finally {
    g["IS_REACT_ACT_ENVIRONMENT"] = false;
  }
});

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
  // PS15 mounts jsdom: it runs last, whatever the order above, and PS25 (push 6's check) after it, in its globals
  const lastOf = (name: string) =>
    name.startsWith("PS15 ") ? 1 : name.startsWith("PS25 ") ? 2 : 0;
  tests.sort((a, b) => lastOf(a.name) - lastOf(b.name));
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
  const failed = results.filter((r) => !r.ok).length;
  const junit = process.env["AIAIC_TEST_JUNIT"];
  if (junit) {
    const xml = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cases = results
      .map(
        (r) =>
          `  <testcase classname="aiaic_push6_suite" name="${xml(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
          (r.ok ? "" : `<failure message="failed">${xml(r.error ?? "")}</failure>`) +
          "</testcase>",
      )
      .join("\n");
    fs.writeFileSync(
      junit,
      `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="aiaic_push6_suite" tests="${results.length}" failures="${failed}" errors="0" skipped="0" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
      "utf-8",
    );
  }
  console.log(`\n${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
}

void main();
