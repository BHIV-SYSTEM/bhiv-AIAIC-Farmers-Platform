/**
 * Annapoorna's where-to-sell page (/sell-where, push 5): the rules, held.
 *
 * Run:  npx tsx tests/aiaic_sell_where_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=SW1,SW3 runs only those)
 *
 * - The sell_where_her_*.json fixtures are real: AIAIC's real POST /farmer/sell-where, run in-process from a git archive of
 *   AIAIC's commit named in sell_where_recording_manifest.json, on a *_test database and the committed price slice, by this
 *   repository's own tests/tools/record_her_sell_where_answers.py (each file byte for byte, held by SW13). Never edited.
 * - The page's parts are rendered on the server, as the storage suite does, so what is asserted is what the page writes.
 * - Calls to AIAIC go to a stand-in `fetch`: no request leaves this process and no port is opened.
 * - Every module of the page is loaded inside the test that reads it, so on code without the page each test fails on its
 *   own (the control), never the whole file at once.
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
/** The AIAIC commit the recordings are of (its manifest names it; SW13 holds both). */
const AIAIC_COMMIT = "4e6ed4223ab3b94c28e057fae6ce7da0dbb50329";

const ok: (value: unknown, message?: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message ?? "expected a true value");
};

type Raw = Record<string, any>;
const recording = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, `sell_where_her_${name}.json`), "utf-8")) as {
    _recorded: { request: Raw };
    answer: Raw;
  };
const sourceOf = (file: string) => fs.readFileSync(path.join(APP, file), "utf-8");

// the page's modules, loaded where they are read
const lib = () => import("../src/lib/aiaic-sell");
const ui = () => import("../src/components/farm/aiaic/sell/SellWhereAnswer");
const chartUi = () => import("../src/components/farm/aiaic/sell/SellDayChart");
const geometry = () => import("../src/components/farm/aiaic/sell/sell-chart");
const functions = () => import("../src/lib/aiaic-trade.functions");

/** The answer as this app's server gives it to the page (the door's own trimming), in the language asked. */
async function shown(name: string) {
  const { sellWhereShown } = await lib();
  const rec = recording(name);
  const lang = rec._recorded.request["lang"] as "en" | "mr" | "hi";
  return {
    raw: rec.answer,
    request: rec._recorded.request,
    lang,
    answer: sellWhereShown(rec.answer, lang),
  };
}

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

function page(el: ReactElement, lang: "en" | "mr" | "hi" = "en"): string {
  const withQueries = createElement(QueryClientProvider, {
    client: new QueryClient(),
    children: createElement(I18nProvider, { initialLang: lang, children: el }),
  });
  return renderToString(
    createElement(RouterContextProvider, { router: router as never, children: withQueries }),
  ).replaceAll("<!-- -->", "");
}

const textsOf = (html: string) =>
  [...html.matchAll(/aria-label="([^"]*)"/g), ...html.matchAll(/>([^<>]+)</g)]
    .map((m) => unesc(m[1] ?? "").trim())
    .filter(Boolean);
const plain = (html: string) => unesc(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ");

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

function stringsOf(v: unknown, into: Set<string> = new Set()): Set<string> {
  if (typeof v === "string") into.add(v);
  else if (Array.isArray(v)) v.forEach((x) => stringsOf(x, into));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => stringsOf(x, into));
  return into;
}

/** Latin words a page's frame may say in Marathi or Hindi: names only, as the catalogue's own rule. */
const LATIN_ALLOWED = new Set(["AIAIC", "OpenStreetMap", "contributors"]);

/** The Latin words of a page that are not AIAIC's own sentences or names: the frame's. */
function frameLatin(html: string, answer: unknown): string[] {
  const held = [...stringsOf(answer)]
    .filter((s) => s.length > 1)
    .sort((a, b) => b.length - a.length);
  const left: string[] = [];
  for (const text of textsOf(html)) {
    let rest = text;
    for (const s of held) if (rest.includes(s)) rest = rest.replaceAll(s, " ");
    for (const w of rest.match(/[A-Za-z]{2,}/g) ?? []) if (!LATIN_ALLOWED.has(w)) left.push(w);
  }
  return left;
}

/** Whole rupees as AIAIC's sentences write them (its `fmt_inr`: a half to the even rupee). */
function rupees(n: number): string {
  const floor = Math.floor(n);
  const whole = n - floor === 0.5 ? floor + (floor % 2) : Math.round(n);
  return `₹${whole.toLocaleString("en-IN")}`;
}

async function answerPage(name: string, extra: Record<string, unknown> = {}) {
  const s = await shown(name);
  const { SellWhereAnswer } = await ui();
  const html = page(
    createElement(SellWhereAnswer, {
      answer: s.answer,
      crop: String(s.request["crop"]),
      region: String(s.request["district"]),
      state: String(s.request["state"]) as "mh" | "mp",
      ...extra,
    }),
    s.lang,
  );
  return { ...s, html };
}

const AVAILABLE = [
  "onion_nashik_en",
  "onion_nashik_mr",
  "onion_nashik_hi",
  "onion_nashik_25q_en",
  "onion_dhule_mr",
  "onion_ahilyanagar_en",
  "soybean_betul_hi",
  "onion_sambhajinagar_en",
] as const;
/** Push 5's check (24 Dec 2026): her taluka (P5-1), an answer whose own mandi leaves her nothing (P5-2), her limit widened
 *  from the page's one button (P5-6). */
const FIXED = [
  "onion_nashik_niphad_en",
  "onion_nashik_niphad_mr",
  "tomato_nashik_1q_en",
  "tomato_nashik_2q_mr",
  "banana_nanded_250_en",
] as const;
const ALL_AVAILABLE = [...AVAILABLE, ...FIXED] as const;
const MR_HI = ALL_AVAILABLE.filter((n) => /_(mr|hi)$/.test(n));

/** The page's own words: every text of the page with AIAIC's own sentences and names taken out. A bare ISO day stays: AIAIC
 *  sends it as data (`price_day`), so printed alone it is the frame's writing of a day, not AIAIC's sentence. */
function frameWords(html: string, answer: unknown): string {
  const held = [...stringsOf(answer)]
    .filter((s) => s.length > 1 && !/^\d{4}-\d{2}-\d{2}$/.test(s))
    .sort((a, b) => b.length - a.length);
  return textsOf(html)
    .map((text) =>
      held.reduce((rest, s) => (rest.includes(s) ? rest.replaceAll(s, " ") : rest), text),
    )
    .join(" | ");
}

// ------------------------------------------------------------------- A. the list: worth her trip, the rest one tap away

test("SW1 only the mandis worth her trip are listed; the held-back count is AIAIC's, and all of them are one tap away (a summary that opens the whole list)", async () => {
  for (const name of AVAILABLE) {
    const { html, raw } = await answerPage(name);
    const sl = raw["short_list"];
    const listed = sl["rows"].filter((r: Raw) => r["listed"]);
    const list = partOf(html, "sell-list", "sell-all");
    assert.equal(count(list, "sell-row"), sl["counts"]["listed"], `${name}: the listed rows`);
    assert.equal(listed.length, sl["counts"]["listed"], name);
    for (const r of listed)
      ok(list.includes(esc(r["mandi_shown"])), `${name}: ${r["mandi"]} listed`);
    // the held back: never hidden silently: AIAIC's own count in its own sentence, and the whole list behind one tap
    ok(sl["held_back"]["n"] > 0, `${name}: the recording holds mandis held back`);
    const all = partOf(html, "sell-all");
    ok(/<details[^>]*data-testid="sell-all"/.test(html), `${name}: a native disclosure, one tap`);
    ok(!/<details[^>]*\bopen\b[^>]*data-testid="sell-all"/.test(html), `${name}: closed at first`);
    const summary = /<summary[^>]*data-testid="sell-all-open"[^>]*>([\s\S]*?)<\/summary>/.exec(all);
    ok(summary, `${name}: the tap is the disclosure's own summary`);
    ok(
      plain(summary[1] ?? "").includes(sl["held_back"]["text"]),
      `${name}: AIAIC's sentence, its count`,
    );
    ok(
      (summary[1] ?? "").includes(String(sl["held_back"]["n"])) &&
        (summary[1] ?? "").includes(String(sl["counts"]["full"])),
      `${name}: the count held back and the whole count`,
    );
    assert.equal(
      count(all, "sell-all-row"),
      sl["counts"]["full"],
      `${name}: every mandi in the whole list`,
    );
    assert.equal(sl["rows"].length, sl["counts"]["full"], name);
    // each held-back mandi says why, in the page's words for AIAIC's code
    for (const r of sl["rows"].filter((x: Raw) => !x["listed"])) {
      const why = DICTS.en[`aiaic.sellwhere.held.${r["held_back_because"]}`];
      ok(why, `${name}: words for ${r["held_back_because"]}`);
    }
    const held = allOf(all, "sell-all-row").filter((x) => x.includes('data-held="'));
    assert.equal(held.length, sl["counts"]["held_back"], `${name}: each held-back row marked`);
  }
  const { html } = await answerPage("onion_nashik_en");
  const all = partOf(html, "sell-all");
  ok(
    all.includes(esc(DICTS.en["aiaic.sellwhere.held.below_cut_off"] ?? "?")),
    "below the line, said",
  );
  ok(
    all.includes(esc(DICTS.en["aiaic.sellwhere.held.beyond_limit"] ?? "?")),
    "beyond the limit, said",
  );
  ok(all.includes(esc(DICTS.en["aiaic.sellwhere.held.other_day"] ?? "?")), "another day, said");
  ok(
    all.includes(esc(DICTS.en["aiaic.sellwhere.held.other_variety"] ?? "?")),
    "another variety, said",
  );
});

test("SW2 the verdict comes first, on a board: AIAIC's answer in her language, its price before costs, what she keeps by AIAIC's estimate, how sure, the source and its day, and one main action", async () => {
  for (const name of AVAILABLE) {
    const { html, raw, request, lang } = await answerPage(name);
    const order = ["sell-board", "sell-chart", "sell-list", "sell-trade", "sell-details"].map(
      (id) => html.indexOf(`data-testid="${id}"`),
    );
    ok(
      order.every((v) => v >= 0),
      `${name}: a part is missing: ${order}`,
    );
    assert.deepEqual(
      [...order].sort((a, b) => a - b),
      order,
      `${name}: out of order: ${order}`,
    );
    const board = partOf(html, "sell-board", "sell-chart");
    const action = raw["summary"]["action"];
    ok(plain(board).includes(action["text"]), `${name}: AIAIC's verdict, as it said it`);
    ok(board.includes(`data-code="${action["code"]}"`), name);
    const chosen = raw["short_list"]["rows"].find((r: Raw) => r["is_aiaic_choice"]);
    ok(chosen, `${name}: the answer's mandi is a row`);
    ok(
      partOf(board, "sell-board-price").includes(rupees(chosen["price_per_q"])),
      `${name}: its price`,
    );
    if (chosen["keep_per_q"] !== null)
      ok(
        partOf(board, "sell-board-keep").includes(rupees(chosen["keep_per_q"])),
        `${name}: what she keeps`,
      );
    const sure = partOf(board, "sell-board-sure");
    ok(
      plain(sure).includes(raw["summary"]["confidence"]["shown_text"]),
      `${name}: AIAIC's own word for how sure`,
    );
    const source = plain(partOf(board, "sell-board-source"));
    const named = DICTS[lang][`aiaic.src.${raw["short_list"]["chart"]["best"]["source"]["id"]}`];
    ok(named && source.includes(named), `${name}: her app's name for AIAIC's source`);
    // one main action at the thumb: her sale of this crop, from this district
    assert.equal(count(html, "sell-list-crop"), 1, `${name}: one main action`);
    const main = /<a[^>]*data-testid="sell-list-crop"[^>]*>/.exec(html)?.[0] ?? "";
    ok(main.includes('href="/listing/new?'), `${name}: to her sale`);
    ok(main.includes(`crop=${encodeURIComponent(String(request["crop"]))}`), `${name}: its crop`);
    ok(main.includes("region="), `${name}: its district`);
    assert.equal(
      (html.match(/data-primary="true"/g) ?? []).length,
      1,
      `${name}: only one main action`,
    );
  }
});

test("SW3 the day's chart: every point labelled (its mandi, its role, its price), bars from Rs 0 on one honest axis, the day and the source said, the mandi that leaves her the most marked, one beyond her limit drawn hollow and said", async () => {
  const { chartRows, axisMax } = await geometry();
  for (const name of AVAILABLE) {
    const { html, raw, lang } = await answerPage(name);
    const chart = raw["short_list"]["chart"];
    const part = partOf(html, "sell-chart", "sell-list");
    const rows = chartRows(chart);
    const priced = rows.filter((r) => r.price_per_q !== null);
    assert.equal(
      count(part, "sell-chart-point"),
      priced.length,
      `${name}: one row per mandi drawn`,
    );
    const max = axisMax(Math.max(...priced.map((r) => r.price_per_q ?? 0)));
    ok(
      max >= Math.max(...priced.map((r) => r.price_per_q ?? 0)),
      `${name}: the axis holds every bar`,
    );
    const ticks = allOf(part, "sell-chart-tick").map((x) =>
      plain(x.slice(x.indexOf(">") + 1, x.indexOf("<"))),
    );
    assert.equal(ticks[0], "₹0", `${name}: the axis starts at Rs 0`);
    assert.equal(ticks[ticks.length - 1], rupees(max), `${name}: and ends at its top`);
    for (const r of priced) {
      const at = allOf(part, "sell-chart-point").find((x) =>
        x.includes(`data-mandi="${esc(r.mandi)}"`),
      );
      ok(at, `${name}: ${r.mandi} drawn`);
      ok(at.includes(esc(r.mandi_shown)), `${name}: ${r.mandi} named`);
      ok(at.includes(rupees(r.price_per_q ?? 0)), `${name}: ${r.mandi} its price`);
      for (const role of r.roles)
        ok(
          at.includes(esc(DICTS[lang][`aiaic.sellwhere.chart.role.${role}`] ?? "?")),
          `${name}: ${r.mandi} ${role}`,
        );
      const width = /data-testid="sell-chart-bar"[^>]*style="width:([\d.]+)%/.exec(at)?.[1];
      assert.equal(
        Number(width),
        Number((((r.price_per_q ?? 0) / max) * 100).toFixed(2)),
        `${name}: ${r.mandi} its length`,
      );
      ok(
        at.includes(`data-beyond="${String(!r.within_limit)}"`),
        `${name}: ${r.mandi} within or beyond`,
      );
      if (!r.within_limit)
        ok(
          plain(at).includes(
            (DICTS[lang]["aiaic.sellwhere.chart.beyond"] ?? "?").replace(
              "{km}",
              String(raw["limit_km"]),
            ),
          ),
          `${name}: ${r.mandi} beyond, said`,
        );
    }
    const best = allOf(part, "sell-chart-point").filter((x) => x.includes('data-best="true"'));
    assert.equal(best.length, 1, `${name}: one mandi marked as leaving her the most`);
    ok(
      best[0]?.includes(`data-mandi="${esc(chart["best"]["mandi"])}"`),
      `${name}: the list's best`,
    );
    const title = plain(partOf(part, "sell-chart-title"));
    ok(title.includes(raw["price_day"].slice(0, 4)), `${name}: the day said`);
    // its text alternative: every figure as a table, with its day and source
    const table = partOf(part, "sell-chart-table");
    for (const r of priced)
      ok(
        table.includes(esc(r.mandi_shown)) && table.includes(rupees(r.price_per_q ?? 0)),
        `${name}: ${r.mandi} in the table`,
      );
  }
  // a mandi named in more than one role is one row with each role (apple-like answers: highest = best)
  const { html, raw } = await answerPage("soybean_betul_hi");
  const sirali = allOf(partOf(html, "sell-chart", "sell-list"), "sell-chart-point").find((x) =>
    x.includes(`data-mandi="${esc(raw["short_list"]["chart"]["best"]["mandi"])}"`),
  );
  ok(sirali?.includes('data-roles="highest best"'), "highest and best: one row, both roles");
  // the chart's colours: the app's green for the best, the context gray for the rest (checked with the validator)
  const chartSource = sourceOf("src/components/farm/aiaic/sell/SellDayChart.tsx");
  ok(
    chartSource.includes("bg-primary") && chartSource.includes("bg-muted-foreground/75"),
    "the validated pair",
  );
});

test("SW4 a nearer mandi with no price that day is said in AIAIC's sentence, never drawn as a bar; an answer with every point priced says none", async () => {
  for (const name of ["onion_dhule_mr", "soybean_betul_hi"]) {
    const { html, raw } = await answerPage(name);
    const missing = raw["short_list"]["chart"]["nearby"].filter((p: Raw) => p["missing"]);
    ok(missing.length === 1, `${name}: the recording holds a missing point`);
    const part = partOf(html, "sell-chart", "sell-list");
    const said = allOf(part, "sell-chart-missing");
    assert.equal(said.length, 1, `${name}: said once`);
    ok(plain(said[0] ?? "").includes(missing[0]["text"]), `${name}: AIAIC's sentence`);
    ok((said[0] ?? "").includes(`lang="${missing[0]["lang"]}"`), `${name}: in its language`);
    ok(
      !allOf(part, "sell-chart-point").some((x) =>
        x.includes(`data-mandi="${esc(missing[0]["mandi"])}"`),
      ),
      `${name}: no bar invented for it`,
    );
  }
  const { html } = await answerPage("onion_nashik_en");
  ok(
    !html.includes('data-testid="sell-chart-missing"'),
    "every point priced: nothing said missing",
  );
});

test("SW5 the rule is said in one line, once, dated, in AIAIC's words and language, above the mandis it chose", async () => {
  for (const name of AVAILABLE) {
    const { html, raw } = await answerPage(name);
    const rule = raw["short_list"]["rule"];
    assert.equal(count(html, "sell-rule"), 1, `${name}: one rule line`);
    const line = partOf(html, "sell-rule");
    ok(plain(line.slice(0, line.indexOf("</p>"))).includes(rule["text"]), `${name}: AIAIC's rule`);
    ok(line.includes(`lang="${rule["lang"]}"`), `${name}: its language`);
    assert.equal(plain(html).split(rule["text"]).length - 1, 1, `${name}: said once on the page`);
    const at = html.indexOf('data-testid="sell-rule"');
    ok(at < html.indexOf('data-testid="sell-row"'), `${name}: above the rows`);
    ok(rule["text"].includes(String(rule["cut_off_pct"])), `${name}: the cut-off in the sentence`);
  }
});

test("SW6 each listed mandi shows its price, AIAIC's trip estimate and what she keeps, its figures AIAIC's; a trip AIAIC could not estimate is said; how 'keep' is worked out is AIAIC's sentence, her quantity named when given", async () => {
  for (const name of AVAILABLE) {
    const { html, raw } = await answerPage(name);
    const sl = raw["short_list"];
    const rows = allOf(partOf(html, "sell-list", "sell-all"), "sell-row");
    for (const r of sl["rows"].filter((x: Raw) => x["listed"])) {
      const at = rows.find((x) => x.includes(`data-mandi="${esc(r["mandi"])}"`));
      ok(at, `${name}: ${r["mandi"]}`);
      ok(at.includes(rupees(r["price_per_q"])), `${name}: ${r["mandi"]} price`);
      if (r["trip_per_q"]) {
        ok(
          at.includes(rupees(r["trip_per_q"]["low"])) &&
            at.includes(rupees(r["trip_per_q"]["high"])),
          `${name}: ${r["mandi"]} trip`,
        );
      } else
        ok(at.includes('data-testid="sell-row-no-trip"'), `${name}: ${r["mandi"]} no trip, said`);
      if (r["keep_per_q"] !== null)
        ok(at.includes(rupees(r["keep_per_q"])), `${name}: ${r["mandi"]} keep`);
    }
    const note = plain(partOf(html, "sell-keep-note"));
    ok(note.includes(sl["keep"]["text"]), `${name}: how keep is worked out`);
    if (sl["keep"]["deductions_text"])
      ok(note.includes(sl["keep"]["deductions_text"]), `${name}: deductions`);
  }
  const { raw } = await answerPage("onion_nashik_25q_en");
  assert.equal(raw["short_list"]["keep"]["quantity_q"], 25, "her own quantity");
  ok(raw["short_list"]["keep"]["text"].includes("25"), "named in AIAIC's sentence");
  const ahil = await answerPage("onion_ahilyanagar_en");
  const near = ahil.raw["short_list"]["rows"].find((r: Raw) => r["is_nearest"]);
  assert.equal(near["trip_not_estimated"], "too_near_to_measure", "the recording's own case");
  ok(
    allOf(ahil.html, "sell-row")
      .find((x) => x.includes(`data-mandi="${esc(near["mandi"])}"`))
      ?.includes("sell-row-no-trip"),
    "her nearest, too near to measure: said",
  );
});

test("SW7 the trade-off and the break-even lines are AIAIC's, in order, each in its language; the line on the answer's own mandi stands on the board, not twice", async () => {
  const CHOICE = ["choice_keeps_nothing", "choice_differs", "choice_not_compared"];
  for (const name of ALL_AVAILABLE) {
    const { html, raw } = await answerPage(name);
    const lines = raw["short_list"]["trade_off"] as Raw[];
    const below = lines.filter((l) => !CHOICE.includes(l["code"]));
    const drawn = allOf(partOf(html, "sell-trade", "sell-details"), "sell-trade-line");
    assert.equal(drawn.length, below.length, `${name}: every line`);
    below.forEach((l, i) => {
      ok(plain(drawn[i] ?? "").includes(l["text"]), `${name}: line ${i} (${l["code"]})`);
      ok((drawn[i] ?? "").includes(`lang="${l["lang"]}"`), `${name}: line ${i} language`);
      ok((drawn[i] ?? "").includes(`data-code="${l["code"]}"`), `${name}: line ${i} code`);
    });
    for (const l of lines.filter((x) => CHOICE.includes(x["code"]))) {
      ok(plain(partOf(html, "sell-board-differs")).includes(l["text"]), `${name}: on the board`);
      assert.equal(plain(html).split(l["text"]).length - 1, 1, `${name}: once`);
    }
  }
  const { raw } = await answerPage("onion_dhule_mr");
  ok(
    raw["short_list"]["trade_off"].filter((l: Raw) => l["code"] === "break_even").length === 2,
    "break-even lines held",
  );
});

// ------------------------------------------------------------------------------ B. her languages

test("SW8 no English in Marathi and Hindi: the page's own words are hers in each; Latin stays only inside AIAIC's sentences and names", async () => {
  for (const name of MR_HI) {
    const { html, answer } = await answerPage(name);
    assert.deepEqual(frameLatin(html, answer), [], `${name}: the frame's Latin`);
  }
  // push 5's check: the refusal with the nearest that reported and its one button, and the line of a limit she chose
  const refusal = await shown("banana_nanded_mr");
  const { SellWhereAnswer } = await ui();
  const none = page(
    createElement(SellWhereAnswer, {
      answer: refusal.answer,
      crop: "banana",
      region: "Nanded",
      state: "mh",
      onWiden: () => undefined,
    } as never),
    "mr",
  );
  ok(none.includes('data-testid="sell-none-wider"'), "banana_nanded_mr: its button drawn");
  assert.deepEqual(frameLatin(none, refusal.answer), [], "banana_nanded_mr: the frame's Latin");
  for (const name of ["tomato_nashik_2q_mr", "soybean_betul_hi"] as const) {
    const { html, answer } = await answerPage(name, {
      limitChosen: { km: 250, usual: 150, onBack: () => undefined },
    });
    ok(html.includes('data-testid="sell-limit-chosen"'), `${name}: the limit she chose, drawn`);
    assert.deepEqual(frameLatin(html, answer), [], `${name}: the frame's Latin, with her limit`);
  }
  const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("aiaic.sellwhere."));
  ok(keys.length >= 30, `the page's words: ${keys.length}`);
  for (const lang of ["mr", "hi"] as const)
    for (const k of keys) {
      const line = DICTS[lang][k];
      ok(line && line !== DICTS.en[k], `${lang}: ${k} is its own`);
      const latin = (line ?? "").replace(/\{[a-z_]+\}/g, "").match(/[A-Za-z]{2,}/g) ?? [];
      assert.deepEqual(
        latin.filter((w) => !LATIN_ALLOWED.has(w)),
        [],
        `${lang}: ${k}`,
      );
    }
});

// ------------------------------------------------------------------------------ C. the other answers

test("SW9 no mandi within her limit: AIAIC's reason in its language, no board, chart or list; Try again and the way on", async () => {
  const s = await shown("banana_nanded_en");
  ok(!s.raw["available"], "the recording is a refusal");
  const { SellWhereAnswer } = await ui();
  const html = page(
    createElement(SellWhereAnswer, {
      answer: s.answer,
      crop: "banana",
      region: "Nanded",
      state: "mh",
    }),
  );
  const none = partOf(html, "sell-none");
  ok(plain(none).includes(s.raw["reason"]), "AIAIC's reason");
  ok(none.includes(`lang="${s.raw["reason_lang"]}"`), "its language");
  for (const id of ["sell-board", "sell-chart", "sell-list", "sell-list-crop"])
    ok(!html.includes(`data-testid="${id}"`), `no ${id}`);
  ok(none.includes('href="/storage?'), "the storage answer, one tap");
});

test("SW10 display after the decision: the board says AIAIC's verdict even where the list's best differs, and AIAIC's own line says both; the decision's id is carried, never made here", async () => {
  const { html, raw } = await answerPage("onion_sambhajinagar_en");
  const sl = raw["short_list"];
  ok(
    sl["best"] !== sl["aiaic_choice"],
    "the recording's own case: the best after the trip differs",
  );
  const board = partOf(html, "sell-board", "sell-chart");
  ok(
    plain(partOf(board, "sell-verdict")).includes(raw["summary"]["action"]["text"]),
    "AIAIC's verdict stands",
  );
  const choice = sl["rows"].find((r: Raw) => r["is_aiaic_choice"]);
  ok(
    partOf(board, "sell-board-price").includes(rupees(choice["price_per_q"])),
    "the verdict's mandi's price",
  );
  const line = sl["trade_off"].find((l: Raw) => l["code"] === "choice_differs");
  ok(
    plain(partOf(board, "sell-board-differs")).includes(line["text"]),
    "both said, in AIAIC's words",
  );
  ok(
    html.includes(`data-decision-id="${raw["engine"]["decision_id"]}"`),
    "the decision's id, as AIAIC sent it",
  );
  // nothing on the page re-decides: no sort of the list's own, no verdict word of the page's
  const files = [
    "src/components/farm/aiaic/sell/SellWhereAnswer.tsx",
    "src/components/farm/aiaic/sell/SellDayChart.tsx",
    "src/lib/aiaic-sell.ts",
  ].map(sourceOf);
  for (const f of files) ok(!/decision_id\s*[:=]\s*[`"']/.test(f), "no id made here");
  const lib = sourceOf("src/lib/aiaic-sell.ts");
  ok(!/rows[^\n]*\.sort\(/.test(lib), "the rows in AIAIC's order");
});

test("SW11 the door: POST /farmer/sell-where with only its declared boxes, the answer trimmed to what the page shows, the same question kept, a crisis said as a crisis", async () => {
  const nashik = recording("onion_nashik_en").answer;
  const crisis = recording("crisis_mr").answer;
  const realFetch = globalThis.fetch;
  const base = process.env["AIAIC_BASE_URL"];
  process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:1";
  const asked: { url: URL; init: RequestInit | undefined }[] = [];
  let reply: unknown = nashik;
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
    asked.push({ url: new URL(String(input)), init });
    return new Response(JSON.stringify(reply), { status: 200 });
  }) as typeof fetch;
  try {
    client.resetForTests();
    identity.sessionForTests(null);
    const sellWhere = (client as unknown as Record<string, (q: unknown) => Promise<Raw>>)[
      "sellWhere"
    ];
    ok(typeof sellWhere === "function", "the door exists");
    const q = { crop: "onion", district: "Nashik", state: "mh", lang: "en", quantity_q: 25 };
    const a = await sellWhere(q);
    const b = await sellWhere(q);
    ok(a["ok"] && b["ok"], JSON.stringify(a).slice(0, 200));
    assert.equal(asked.length, 1, "the same question asked once");
    assert.equal(asked[0]?.url.pathname, "/farmer/sell-where");
    assert.equal(asked[0]?.init?.method, "POST");
    assert.deepEqual(JSON.parse(String(asked[0]?.init?.body)), q, "only the declared boxes");
    const data = a["data"] as Raw;
    for (const gone of ["intelligence", "options", "breakeven", "also_in_window", "assumptions"])
      ok(!(gone in data), `${gone}: not sent to the browser`);
    assert.deepEqual(data["short_list"]["rule"]["text"], nashik["short_list"]["rule"]["text"]);
    assert.equal(data["short_list"]["rows"].length, nashik["short_list"]["rows"].length);
    assert.equal(data["engine"]["decision_id"], nashik["engine"]["decision_id"]);
    // push 5's check: her taluka (P5-1) and a limit she widened (P5-6) go as AIAIC's own boxes, only when given
    const wider = { ...q, taluka: "Niphad", radius_km: 250 };
    const w = await sellWhere(wider);
    ok(w["ok"], JSON.stringify(w).slice(0, 200));
    assert.equal(asked.length, 2, "a new question, asked");
    assert.deepEqual(
      JSON.parse(String(asked[1]?.init?.body)),
      wider,
      "her taluka and her limit, sent",
    );
    const blank = await sellWhere({ ...q, quantity_q: 24, taluka: "" });
    ok(blank["ok"], "asked");
    assert.deepEqual(
      JSON.parse(String(asked[2]?.init?.body)),
      { ...q, quantity_q: 24 },
      "a blank taluka: none sent",
    );
    reply = crisis;
    const c = await sellWhere({ ...q, quantity_q: 26 });
    ok(
      !c["ok"] && c["problem"]["code"] === "crisis" && c["problem"]["crisis"],
      "a crisis, said as one",
    );
  } finally {
    globalThis.fetch = realFetch;
    if (base === undefined) delete process.env["AIAIC_BASE_URL"];
    else process.env["AIAIC_BASE_URL"] = base;
    client.resetForTests();
  }
});

test("SW12 the server function's own validator lets through only the declared boxes and refuses the rest", async () => {
  const { getSellWhere } = (await functions()) as unknown as { getSellWhere: unknown };
  ok(getSellWhere, "the server function exists");
  const good = (await inProcess(
    getSellWhere,
    {
      crop: "onion",
      district: "Nashik",
      state: "mh",
      lang: "mr",
      quantity_q: 25,
      message: "x",
      mandi_transport_per_q: { "APMC Nasik": 10 },
      taluka: "  Niphad ",
      radius_km: 900,
    },
    "validator",
  )) as Raw;
  // push 5's check: her taluka (P5-1) and her limit (P5-6), inside AIAIC's own bounds (SellWhereIn: 80 letters, 10-1000 km)
  assert.deepEqual(good, {
    crop: "onion",
    district: "Nashik",
    state: "mh",
    lang: "mr",
    quantity_q: 25,
    taluka: "Niphad",
    radius_km: 900,
  });
  const at = { crop: "onion", district: "Nashik", state: "mh", lang: "en" };
  for (const bad of [
    { crop: "", district: "Nashik", state: "mh", lang: "en" },
    { crop: "onion", district: "Nashik", state: "ka", lang: "en" },
    { crop: "onion", district: "Nashik", state: "mh", lang: "ta" },
    { crop: "onion", district: "Nashik", state: "mh", lang: "en", quantity_q: 0 },
    { crop: "onion", district: "Nashik", state: "mh", lang: "en", quantity_q: 100_001 },
    { ...at, radius_km: 9 },
    { ...at, radius_km: 1001 },
    { ...at, radius_km: "250" },
    { ...at, taluka: "N".repeat(81) },
    { ...at, taluka: 7 },
  ])
    await assert.rejects(() => inProcess(getSellWhere, bad, "validator"), JSON.stringify(bad));
});

test("SW13 every recording here is the file this repository's own recorder wrote, byte for byte, of AIAIC's named commit", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(FIXTURES, "sell_where_recording_manifest.json"), "utf-8"),
  ) as { aiaic_commit: string; files: Record<string, { sha256: string }> };
  assert.equal(manifest.aiaic_commit, AIAIC_COMMIT);
  const files = fs.readdirSync(FIXTURES).filter((n) => n.startsWith("sell_where_her_"));
  assert.deepEqual(files.sort(), Object.keys(manifest.files).sort(), "the same files");
  for (const name of files) {
    const text = fs.readFileSync(path.join(FIXTURES, name), "utf-8").replace(/\r\n/g, "\n");
    assert.equal(
      createHash("sha256").update(text, "utf-8").digest("hex"),
      manifest.files[name]?.sha256,
      name,
    );
    ok(text.includes("record_her_sell_where_answers.py"), `${name}: its recorder named`);
  }
  ok(
    fs.existsSync(path.join(here, "tools", "record_her_sell_where_answers.py")),
    "the recorder is here",
  );
});

// ------------------------------------------------------------------------------ D. the page and the ways to it

/** The real route's first paint, at an address. */
async function firstPaint(address: string): Promise<string> {
  const { Route } = await import("../src/routes/sell-where");
  const root = createRootRoute({
    component: () =>
      createElement(QueryClientProvider, {
        client: new QueryClient(),
        children: createElement(I18nProvider, { children: createElement(Outlet) }),
      }),
  });
  const pageRoute = (Route as unknown as { update: (o: unknown) => unknown }).update({
    id: "/sell-where",
    path: "/sell-where",
    getParentRoute: () => root,
  });
  const inMemory = createRouter({
    routeTree: root.addChildren([pageRoute as never]),
    history: createMemoryHistory({ initialEntries: [address] }),
  });
  await inMemory.load();
  return renderToString(createElement(RouterProvider, { router: inMemory as never })).replaceAll(
    "<!-- -->",
    "",
  );
}

test("SW14 the page says what it is for under its title, keeps her steps (where, crop, how much, the answer), reads a link's address before printing any of it, and is known to the route tree", async () => {
  const html = await firstPaint("/sell-where");
  ok(html.includes(esc(DICTS.en["aiaic.sellwhere.title"] ?? "?")), "its title");
  ok(
    plain(partOf(html, "sell-purpose")).includes(DICTS.en["aiaic.sellwhere.purpose"] ?? "?"),
    "its purpose line",
  );
  ok(
    html.includes('data-testid="sell-flow"') && html.includes('data-testid="sell-settling"'),
    "her steps, reading",
  );
  for (const n of [1, 2, 3, 4]) ok(html.includes(`data-testid="store-step-${n}"`), `step ${n}`);
  // a link's address is read by AIAIC before the page mounts (F12): said as reading, nothing of it printed
  const words = "जगायचे नाही आता संपवायचे आहे";
  for (const key of ["region", "crop", "state", "taluka", "step"]) {
    const link = await firstPaint(`/sell-where?${key}=${encodeURIComponent(words)}`);
    ok(!link.includes(words), `${key}: not printed on the first paint`);
    ok(link.includes(esc(DICTS.en["result.loading"] ?? "?")), `${key}: it says it is reading`);
    ok(!link.includes('data-testid="sell-answer"'), `${key}: nothing shown before AIAIC answers`);
  }
  const tree = sourceOf("src/routeTree.gen.ts");
  ok(tree.includes("'/sell-where': typeof SellWhereRoute"), "the route tree knows it");
  const nav = sourceOf("src/components/farm/BottomNav.tsx");
  ok(nav.includes('currentPath.startsWith("/sell-where")'), "it belongs to the advice tab");
});

test("SW15 the ways to the page: her home, the answer at a glance's Sell at, and her sale's price step each lead to it with her crop and district", async () => {
  const home = sourceOf("src/routes/index.tsx");
  ok(
    home.includes('to="/sell-where"') && home.includes('data-testid="home-sell-where-link"'),
    "her home",
  );
  const glance = sourceOf("src/components/farm/aiaic/AnswerAtAGlance.tsx");
  ok(
    glance.includes('to="/sell-where"') && glance.includes('data-testid="glance-sell-where-link"'),
    "Sell at",
  );
  const sale = sourceOf("src/components/farm/aiaic/AiaicSellForm.tsx");
  const at = sale.indexOf('data-testid="sell-where-link"');
  ok(at > 0, "her sale's price step");
  ok(sale.slice(Math.max(0, at - 700), at).includes('to="/sell-where"'), "leads to the page");
  for (const lang of ["en", "mr", "hi"] as const)
    ok(DICTS[lang]["aiaic.sellwhere.link"], `${lang}: its words`);
});

// ------------------------------------------------------------------------- E. what the walk of 24 Dec found

/** A word of the page, its {slots} filled. */
const wordsOf = (lang: "en" | "mr" | "hi", key: string, slots: Record<string, string> = {}) => {
  const words = DICTS[lang][key];
  ok(words, `${lang}: words for ${key}`);
  return Object.entries(slots).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), words);
};
/** A row's head, as read: its tags, its name and its distance, up to its first figure (the price). */
const headOf = (row: string) => {
  const text = plain(row);
  const at = text.indexOf("₹");
  return at >= 0 ? text.slice(0, at) : text;
};

test("SW16 a mandi's distance is its own only where AIAIC placed the mandi; one placed only at its district's centre is never '0 km'; a trip AIAIC could not estimate says AIAIC's reason; a trip's range reads as the trip card's", async () => {
  for (const name of ["onion_nashik_en", "onion_nashik_mr", "onion_nashik_hi"] as const) {
    const { html, raw, lang } = await answerPage(name);
    const rows: Raw[] = raw["short_list"]["rows"];
    const listed = allOf(partOf(html, "sell-list", "sell-all"), "sell-row");
    const rowOf = (mandi: string) => listed.find((x) => x.includes(`data-mandi="${esc(mandi)}"`));
    // AIAIC's own case: a mandi standing in at its district's centre, in her district, its trip not estimated
    const stand = rows.find((r) => r["listed"] && r["located_by"] === "district_centre");
    ok(stand, `${name}: the recording holds a mandi placed only at its district's centre`);
    assert.equal(stand["straight_km"], null, name);
    assert.equal(stand["district_km"], 0, name);
    assert.equal(stand["trip_not_estimated"], "mandi_not_placed", name);
    const at = rowOf(stand["mandi"]) ?? "";
    ok(
      !headOf(at).includes(wordsOf(lang, "aiaic.sellwhere.chart.km", { km: "0" })),
      `${name}: ${stand["mandi"]} is never 0 km`,
    );
    ok(
      headOf(at).includes(wordsOf(lang, "aiaic.sellwhere.km.own_district")),
      `${name}: ${stand["mandi"]} in her district, said`,
    );
    ok(
      plain(partOf(at, "sell-row-no-trip")).includes(
        wordsOf(lang, "aiaic.sellwhere.row.no_trip.mandi_not_placed"),
      ),
      `${name}: why no trip, AIAIC's reason`,
    );
    // a mandi AIAIC placed: its own distance, as AIAIC measured it
    const placed = rows.find((r) => r["listed"] && r["straight_km"] !== null);
    ok(
      headOf(rowOf(placed["mandi"]) ?? "").includes(
        wordsOf(lang, "aiaic.sellwhere.chart.km", {
          km: String(Math.round(placed["straight_km"])),
        }),
      ),
      `${name}: ${placed["mandi"]} its own distance`,
    );
    // the whole list: a mandi of another district with no place of its own says the distance between district centres
    const far = rows.find((r) => r["straight_km"] === null && (r["district_km"] ?? 0) > 0);
    ok(far, `${name}: the recording holds one`);
    const farRow =
      allOf(partOf(html, "sell-all"), "sell-all-row").find((x) =>
        x.includes(`data-mandi="${esc(far["mandi"])}"`),
      ) ?? "";
    const km = String(Math.round(far["district_km"]));
    ok(
      headOf(farRow).includes(wordsOf(lang, "aiaic.sellwhere.km.districts", { km })),
      `${name}: ${far["mandi"]} between district centres, said`,
    );
    // a trip's range: as the trip card writes one (`TripWaysTiles`), so one page reads one way
    const trip = rows.find((r) => r["listed"] && r["trip_per_q"]);
    ok(
      plain(partOf(rowOf(trip["mandi"]) ?? "", "sell-row-trip")).includes(
        `${rupees(trip["trip_per_q"]["low"])} – ${rupees(trip["trip_per_q"]["high"])}`,
      ),
      `${name}: ${trip["mandi"]} its trip as a range`,
    );
  }
  // her nearest, too near to measure (AIAIC's own case): said in AIAIC's reason
  const ahil = await answerPage("onion_ahilyanagar_en");
  const near = ahil.raw["short_list"]["rows"].find((r: Raw) => r["is_nearest"]);
  const nearRow =
    allOf(ahil.html, "sell-row").find((x) => x.includes(`data-mandi="${esc(near["mandi"])}"`)) ??
    "";
  ok(
    plain(partOf(nearRow, "sell-row-no-trip")).includes(
      wordsOf("en", "aiaic.sellwhere.row.no_trip.too_near_to_measure"),
    ),
    "too near to measure, said",
  );
  // the chart keeps the same rule: the same real point with its own distance taken away (a variation made here, said so)
  const { SellDayChart } = await import("../src/components/farm/aiaic/sell/SellDayChart");
  const { answer } = await shown("onion_nashik_en");
  const chart = answer.short_list?.chart;
  ok(chart, "the chart");
  const nearby = chart.nearby[0];
  ok(nearby && nearby.straight_km !== null && nearby.district_km === 0, "a nearby point placed");
  const unplaced = { ...chart, nearby: [{ ...nearby, straight_km: null }] };
  const drawn = page(
    createElement(SellDayChart, { chart: unplaced, priceDay: "2026-09-24", limitKm: 150 }),
  );
  const point =
    allOf(drawn, "sell-chart-point").find((x) => x.includes(`data-mandi="${esc(nearby.mandi)}"`)) ??
    "";
  ok(!plain(point).includes(wordsOf("en", "aiaic.sellwhere.chart.km", { km: "0" })), "never 0 km");
  ok(
    plain(point).includes(wordsOf("en", "aiaic.sellwhere.km.own_district")),
    "in her district, said",
  );
});

test("SW17 the board names the crop as her app does, '{crop}: ...', so no word of Marathi or Hindi must agree with the crop's gender", async () => {
  for (const lang of ["en", "mr", "hi"] as const) {
    const words = DICTS[lang]["aiaic.sellwhere.board.title"] ?? "";
    ok(words.startsWith("{crop}: "), `${lang}: "${words}"`);
  }
  for (const name of ["onion_nashik_mr", "soybean_betul_hi"] as const) {
    const { html, lang } = await answerPage(name, { cropName: "CROP" });
    ok(
      plain(partOf(html, "sell-board", "sell-verdict")).includes(
        wordsOf(lang, "aiaic.sellwhere.board.title", { crop: "CROP" }),
      ),
      `${name}: the board's title`,
    );
  }
});

test("SW18 the trip card under the answer is said to measure from her own place, the list saying for itself where it measures from (her taluka's town or her district's centre); no card, no line", async () => {
  // push 5's check (P5-1): the list now starts at her taluka when she gives one, so the line no longer says it is the district's
  const OLD: Record<"en" | "mr" | "hi", string> = {
    en: "district's centre",
    mr: "जिल्ह्याच्या केंद्रापासून",
    hi: "ज़िले के केंद्र से",
  };
  for (const lang of ["en", "mr", "hi"] as const) {
    const note = wordsOf(lang, "aiaic.sellwhere.trip_note");
    ok(
      !note.includes(OLD[lang]),
      `${lang}: the line still says the list starts at the district's centre`,
    );
  }
  for (const name of [
    "onion_nashik_en",
    "onion_nashik_mr",
    "onion_nashik_hi",
    "onion_nashik_niphad_en",
  ] as const) {
    const card = createElement("div", { "data-testid": "trip-card-stand-in" });
    const { html, lang } = await answerPage(name, { trip: card });
    assert.equal(count(html, "sell-trip-note"), 1, `${name}: one line`);
    ok(
      plain(partOf(html, "sell-trip-note")).includes(wordsOf(lang, "aiaic.sellwhere.trip_note")),
      `${name}: its words`,
    );
    ok(
      html.indexOf('data-testid="sell-trip-note"') <
        html.indexOf('data-testid="trip-card-stand-in"'),
      `${name}: above the card`,
    );
    const bare = await answerPage(name);
    assert.equal(count(bare.html, "sell-trip-note"), 0, `${name}: no card, no line`);
  }
});

// ------------------------------------------------------------------------- F. what push 5's check found (24 Dec)

type SellLib = {
  sellAskOf: (q: Raw) => Raw;
  sellDay: (day: string | null | undefined, lang: string) => string;
  widerLimitOf: (a: unknown) => number | null;
  sellWhereShown: (raw: unknown, lang: "en" | "mr" | "hi") => Raw;
  CHOICE_LINES: string[];
};
const sellLib = async () => (await lib()) as unknown as SellLib;

test("SW19 her taluka moves where the list measures from (P5-1): her page sends the taluka her district's list holds, AIAIC's list measures from its main town, and the list says where it measures from in AIAIC's own sentence; no word calls a mandi hers", async () => {
  const { sellAskOf } = await sellLib();
  ok(typeof sellAskOf === "function", "the page's one way of writing its question");
  const base = { crop: "onion", district: "Nashik", state: "mh", lang: "en" };
  assert.deepEqual(
    sellAskOf({ ...base, taluka: "Niphad" }),
    { ...base, taluka: "Niphad" },
    "her taluka, sent",
  );
  assert.deepEqual(sellAskOf({ ...base, taluka: "  " }), base, "a blank taluka: none");
  assert.deepEqual(
    sellAskOf({ ...base, taluka: null, quantity_q: null, radius_km: null }),
    base,
    "nothing she did not give",
  );
  // the page sends the taluka as its district's list spells it, and asks only once that list has been read
  const route = sourceOf("src/routes/sell-where.tsx");
  ok(route.includes("taluka: talukaRow?.taluka"), "the list's own taluka");
  ok(/!taluka \|\| !talukasRead\.isPending/.test(route), "asked once her taluka is settled");
  // AIAIC's answer from Niphad: measured from its main town, so the nearest is Lasalgaon's yards, not Nasik's
  const niphad = recording("onion_nashik_niphad_en");
  assert.equal(niphad._recorded.request["taluka"], "Niphad", "the recording's own request");
  const sl = niphad.answer["short_list"];
  assert.equal(sl["start"]["code"], "taluka_town");
  assert.deepEqual(sl["nearest"]["mandis"], [
    "APMC Lasalgaon",
    "Lasalgaon(Niphad)",
    "Lasalgaon(Vinchur)",
  ]);
  assert.deepEqual(
    recording("onion_nashik_en").answer["short_list"]["nearest"]["mandis"],
    ["APMC Nasik"],
    "from the district's centre: Nasik",
  );
  // every list says where it measures from: once, AIAIC's words in its language, under the rule, above the mandis
  for (const name of ALL_AVAILABLE) {
    const { html, raw } = await answerPage(name);
    const start = raw["short_list"]["start"];
    ok(start && start["text"], `${name}: AIAIC's sentence`);
    assert.equal(count(html, "sell-start"), 1, `${name}: said once`);
    const line = partOf(html, "sell-start");
    ok(
      plain(line.slice(0, line.indexOf("</p>"))).includes(start["text"]),
      `${name}: AIAIC's words`,
    );
    ok(line.includes(`lang="${start["lang"]}"`), `${name}: its language`);
    ok(line.includes(`data-code="${start["code"]}"`), `${name}: its code`);
    const at = html.indexOf('data-testid="sell-start"');
    ok(
      html.indexOf('data-testid="sell-rule"') < at && at < html.indexOf('data-testid="sell-row"'),
      `${name}: under the rule, above the mandis`,
    );
  }
  ok(
    plain(partOf((await answerPage("onion_nashik_niphad_mr")).html, "sell-start")).includes(
      "निफाड",
    ),
    "her taluka by its Marathi name",
  );
  // no word of the page calls a mandi hers: the list measures from a town or a district's centre, never her farm
  const HERS: Record<"en" | "mr" | "hi", RegExp> = {
    en: /\byour nearest\b|\bnear(?:er)? (?:to )?you\b/i,
    mr: /तुमची सर्वात जवळची|तुमच्या सर्वात जवळच्या|तुमच्या जवळ/,
    hi: /आपकी सबसे नज़दीकी|आपके सबसे नज़दीकी|आपके पास/,
  };
  for (const lang of ["en", "mr", "hi"] as const)
    for (const k of Object.keys(DICTS.en).filter((x) => x.startsWith("aiaic.sellwhere.")))
      ok(!HERS[lang].test(DICTS[lang][k] ?? ""), `${lang}: ${k} calls a mandi hers`);
  for (const name of ALL_AVAILABLE) {
    const { html, answer, lang } = await answerPage(name);
    const words = frameWords(html, answer);
    ok(
      !HERS[lang].test(words),
      `${name}: the page calls a mandi hers: ${words.match(HERS[lang])?.[0]}`,
    );
  }
});

test("SW20 an answer whose own mandi leaves her nothing after the trip (P5-2): AIAIC says so first, on the board, in the warning band; the board, the rows and the whole list say 'nothing', and no page shows a negative amount", async () => {
  const { CHOICE_LINES } = await sellLib();
  ok(CHOICE_LINES.includes("choice_keeps_nothing"), "a line of the board");
  for (const name of ["tomato_nashik_1q_en", "tomato_nashik_2q_mr"] as const) {
    const { html, raw, lang } = await answerPage(name);
    const sl = raw["short_list"];
    const chosen = sl["rows"].find((r: Raw) => r["is_aiaic_choice"]);
    ok(chosen && chosen["keep_per_q"] < 0, `${name}: the recording's own case`);
    const line = sl["trade_off"][0];
    assert.equal(line["code"], "choice_keeps_nothing", `${name}: AIAIC says it first`);
    const board = partOf(html, "sell-board", "sell-chart");
    const keep = partOf(board, "sell-board-keep");
    ok(keep.includes('data-keeps="nothing"'), `${name}: the board's keep, marked`);
    ok(
      plain(keep.slice(0, keep.indexOf("</p>"))).includes(
        wordsOf(lang, "aiaic.sellwhere.board.keep_none"),
      ),
      `${name}: nothing left, said`,
    );
    const differs = allOf(board, "sell-board-differs");
    ok(
      differs[0]?.includes('data-code="choice_keeps_nothing"'),
      `${name}: AIAIC's line first on the board`,
    );
    ok(plain(differs[0] ?? "").includes(line["text"]), `${name}: in AIAIC's words`);
    const tag = /<p[^>]*data-testid="sell-board-differs"[^>]*>/.exec(board)?.[0] ?? "";
    ok(/role="note"/.test(tag) && /border-warning/.test(tag), `${name}: in the warning band`);
    assert.equal(plain(html).split(line["text"]).length - 1, 1, `${name}: said once`);
    // a mandi that leaves her nothing says so, in the list and in the whole list
    const listed = allOf(partOf(html, "sell-list", "sell-all"), "sell-row");
    for (const r of sl["rows"].filter(
      (x: Raw) => x["listed"] && x["keep_per_q"] !== null && x["keep_per_q"] <= 0,
    )) {
      const at = listed.find((x) => x.includes(`data-mandi="${esc(r["mandi"])}"`)) ?? "";
      ok(
        plain(partOf(at, "sell-row-keep")).includes(
          wordsOf(lang, "aiaic.sellwhere.row.keep_nothing"),
        ),
        `${name}: ${r["mandi"]}, nothing`,
      );
    }
    const all = allOf(partOf(html, "sell-all"), "sell-all-row");
    for (const r of sl["rows"].filter(
      (x: Raw) => x["keep_per_q"] !== null && x["keep_per_q"] <= 0,
    )) {
      const at = all.find((x) => x.includes(`data-mandi="${esc(r["mandi"])}"`)) ?? "";
      ok(
        plain(at).includes(wordsOf(lang, "aiaic.sellwhere.row.keep_nothing_line")),
        `${name}: ${r["mandi"]}, nothing, in the whole list`,
      );
    }
  }
  // no answer's page shows a negative amount, anywhere: the page's whole rupees write one as "₹-4,658", AIAIC's `fmt_inr` as
  // "-₹4,658", the sign against the rupee either way (AIAIC's "₹4,300 − ₹2,650 = ₹1,650" is a difference, spaced, not one)
  const NEGATIVE = /₹[-−]\d|[-−]₹\d/;
  for (const name of ALL_AVAILABLE) {
    const text = plain((await answerPage(name)).html);
    ok(
      !NEGATIVE.test(text),
      `${name}: a negative amount: ${text.match(/.{0,40}(?:₹[-−]|[-−]₹).{0,20}/)?.[0]}`,
    );
  }
});

test("SW21 one day written one way (P5-7): the board's source, the chart's title and its table write the list's day as AIAIC's own sentences do (ISO in English, d/m/yyyy in Marathi and Hindi), so it reads the same as the rule line", async () => {
  const { sellDay } = await sellLib();
  ok(typeof sellDay === "function", "the page's one way of writing a day");
  assert.equal(sellDay("2026-09-24", "en"), "2026-09-24");
  assert.equal(sellDay("2026-09-24", "mr"), "24/9/2026");
  assert.equal(sellDay("2026-09-04", "hi"), "4/9/2026");
  assert.equal(sellDay(null, "en"), "");
  const MONTHS = [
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
  for (const name of ALL_AVAILABLE) {
    const { html, raw, lang, answer } = await answerPage(name);
    const sl = raw["short_list"];
    const day = sl["day"];
    assert.equal(day["iso"], raw["price_day"], `${name}: the list's day is the answer's`);
    assert.equal(sellDay(day["iso"], lang), day["shown"], `${name}: as AIAIC writes it`);
    ok(String(sl["rule"]["text"]).includes(day["shown"]), `${name}: the rule line's day`);
    ok(
      plain(partOf(html, "sell-board-source")).includes(`, ${day["shown"]}`),
      `${name}: the board's source`,
    );
    ok(
      plain(partOf(html, "sell-chart-title")).includes(day["shown"]),
      `${name}: the chart's title`,
    );
    // never the same day in the frame's other form beside it
    const [y, m, d] = String(day["iso"]).split("-").map(Number);
    const other = lang === "en" ? `${d} ${MONTHS[(m ?? 1) - 1]} ${y}` : String(day["iso"]);
    ok(!frameWords(html, answer).includes(other), `${name}: ${other} written too`);
    // the table: each point's day as AIAIC writes it
    const table = plain(partOf(html, "sell-chart-table"));
    const points = [
      sl["chart"]["highest"],
      ...sl["chart"]["nearby"],
      sl["chart"]["best"],
      sl["chart"]["lowest"],
    ];
    for (const p of points.filter((x: Raw | null) => x && x["day"]))
      ok(table.includes(sellDay(p["day"], lang)), `${name}: ${p["mandi"]}, its day`);
  }
});

test("SW22 no mandi within her limit (P5-6): the nearest that did are listed as AIAIC's refusal names them (nearest first, each with its distance, price and day), one button widens her limit to reach the nearest, inside AIAIC's bound, and the wider answer says the limit she chose and the way back", async () => {
  const { widerLimitOf, sellWhereShown, sellDay, sellAskOf } = await sellLib();
  ok(typeof widerLimitOf === "function", "the one wider limit");
  const { SellWhereAnswer } = await ui();
  for (const name of ["banana_nanded_en", "banana_nanded_mr"] as const) {
    const s = await shown(name);
    const near = s.raw["beyond_radius"] as Raw[];
    ok(
      near.length > 0 && s.raw["reason_code"] === "none_within_limit",
      `${name}: the recording's own case`,
    );
    const html = page(
      createElement(SellWhereAnswer, {
        answer: s.answer,
        crop: "banana",
        region: "Nanded",
        state: "mh",
        onWiden: () => undefined,
      } as never),
      s.lang,
    );
    const none = partOf(html, "sell-none");
    const rows = allOf(none, "sell-none-row");
    assert.equal(rows.length, near.length, `${name}: every one AIAIC named`);
    near.forEach((r, i) => {
      const row = rows[i] ?? "";
      ok(
        row.includes(`data-mandi="${esc(r["mandi"])}"`),
        `${name}: ${r["mandi"]}, in AIAIC's order`,
      );
      ok(plain(row).includes(r["mandi_shown"]), `${name}: ${r["mandi"]}, named`);
      ok(
        plain(row).includes(
          wordsOf(s.lang, "aiaic.sellwhere.km.districts", { km: String(Math.round(r["km"])) }),
        ),
        `${name}: ${r["mandi"]}, its distance between district centres`,
      );
      ok(plain(row).includes(rupees(r["gross_price"])), `${name}: ${r["mandi"]}, its price`);
      ok(
        plain(row).includes(sellDay(r["price_day"], s.lang)),
        `${name}: ${r["mandi"]}, its day as AIAIC writes it`,
      );
    });
    ok(
      none.indexOf('data-testid="sell-none-reason"') <
        none.indexOf('data-testid="sell-none-nearest"'),
      `${name}: AIAIC's reason first`,
    );
    // one button: the nearest's distance (226.3 km) up to the next 50 km, inside AIAIC's 1000 km bound
    assert.equal(widerLimitOf(s.answer), 250, name);
    assert.equal(count(none, "sell-none-wider"), 1, `${name}: one button`);
    const button = /<button[^>]*data-testid="sell-none-wider"[^>]*>([\s\S]*?)<\/button>/.exec(none);
    ok(button && /data-km="250"/.test(button[0]), `${name}: 250 km`);
    ok(
      plain(button?.[1] ?? "").includes(
        wordsOf(s.lang, "aiaic.sellwhere.none.wider", { km: "250" }),
      ),
      `${name}: its words`,
    );
    ok(
      plain(none).includes(wordsOf(s.lang, "aiaic.sellwhere.none.wider_note")),
      `${name}: a longer trip costs more, said`,
    );
    const bare = page(
      createElement(SellWhereAnswer, {
        answer: s.answer,
        crop: "banana",
        region: "Nanded",
        state: "mh",
      }),
      s.lang,
    );
    assert.equal(count(bare, "sell-none-wider"), 0, `${name}: no way to widen given, no button`);
    ok(bare.includes('data-testid="sell-none-nearest"'), `${name}: the nearest still listed`);
  }
  // no button where it cannot be followed (variations of the real refusal, made here and said so)
  const refusal = recording("banana_nanded_en").answer;
  const past = { ...refusal, beyond_radius: [{ ...refusal["beyond_radius"][0], km: 1000.4 }] };
  assert.equal(widerLimitOf(sellWhereShown(past, "en")), null, "past AIAIC's bound: none");
  assert.equal(
    widerLimitOf(sellWhereShown({ ...refusal, beyond_radius: [] }, "en")),
    null,
    "none named: none",
  );
  assert.equal(widerLimitOf((await shown("onion_nashik_en")).answer), null, "an answer: none");
  // her page sends the wider limit, and AIAIC compares within it
  assert.deepEqual(
    sellAskOf({ crop: "banana", district: "Nanded", state: "mh", lang: "en", radius_km: 250 }),
    { crop: "banana", district: "Nanded", state: "mh", lang: "en", radius_km: 250 },
  );
  const wide = await answerPage("banana_nanded_250_en", {
    limitChosen: { km: 250, usual: 150, onBack: () => undefined },
  });
  assert.equal(wide.request["radius_km"], 250, "the recording's own request");
  assert.equal(wide.raw["limit_km"], 250, "AIAIC compared within it");
  ok(wide.raw["available"], "and answered");
  const chosen = partOf(wide.html, "sell-limit-chosen");
  ok(
    plain(chosen).includes(
      wordsOf("en", "aiaic.sellwhere.limit.chosen", { km: "250", usual: "150" }),
    ),
    "the limit she chose, said",
  );
  ok(
    plain(partOf(chosen, "sell-limit-back")).includes(
      wordsOf("en", "aiaic.sellwhere.limit.back", { km: "150" }),
    ),
    "and the way back",
  );
  ok(
    wide.html.indexOf('data-testid="sell-board"') <
      wide.html.indexOf('data-testid="sell-limit-chosen"'),
    "under the verdict",
  );
  assert.equal(
    count((await answerPage("banana_nanded_250_en")).html, "sell-limit-chosen"),
    0,
    "none chosen: no line",
  );
  // the page holds the limit she chose for this place and crop only, and sends it
  const route = sourceOf("src/routes/sell-where.tsx");
  ok(
    /setWidened\(null\)[\s\S]{0,80}\[state, region, crop\]/.test(route),
    "a new place or crop starts at the usual limit",
  );
  ok(route.includes("radiusKm: widened?.km"), "the page sends it");
});

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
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
          `  <testcase classname="aiaic_sell_where_suite" name="${xml(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
          (r.ok ? "" : `<failure message="failed">${xml(r.error ?? "")}</failure>`) +
          "</testcase>",
      )
      .join("\n");
    fs.writeFileSync(
      junit,
      `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="aiaic_sell_where_suite" tests="${results.length}" failures="${failed}" errors="0" skipped="0" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
      "utf-8",
    );
  }
  console.log(`\n${results.length - failed} passed, ${failed} failed, of ${results.length}`);
  process.exit(failed ? 1 : 0);
}

void main();
