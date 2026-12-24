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
const AIAIC_COMMIT = "24e7754c611ff366433c9d0707b5aaa2dec3878d";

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
const MR_HI = AVAILABLE.filter((n) => /_(mr|hi)$/.test(n));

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
  const CHOICE = ["choice_differs", "choice_not_compared"];
  for (const name of AVAILABLE) {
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
      radius_km: 900,
    },
    "validator",
  )) as Raw;
  assert.deepEqual(good, {
    crop: "onion",
    district: "Nashik",
    state: "mh",
    lang: "mr",
    quantity_q: 25,
  });
  for (const bad of [
    { crop: "", district: "Nashik", state: "mh", lang: "en" },
    { crop: "onion", district: "Nashik", state: "ka", lang: "en" },
    { crop: "onion", district: "Nashik", state: "mh", lang: "ta" },
    { crop: "onion", district: "Nashik", state: "mh", lang: "en", quantity_q: 0 },
    { crop: "onion", district: "Nashik", state: "mh", lang: "en", quantity_q: 100_001 },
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

test("SW18 the trip card under the answer is said to measure from her own place, while AIAIC's list measures from her district's centre; no card, no line", async () => {
  for (const name of ["onion_nashik_en", "onion_nashik_mr", "onion_nashik_hi"] as const) {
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
