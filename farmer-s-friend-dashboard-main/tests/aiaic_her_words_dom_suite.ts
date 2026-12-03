/**
 * HER WORDS, HELD (lane A3, 3 Dec 2026): what lane A3 changed in her app's words, each rule driven as she meets it.
 *
 * Run:  npx tsx tests/aiaic_her_words_dom_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=W1,W2 runs only the tests whose names start so)
 *
 * - W1-W5, lane AD's list of 23 Nov 2026 (AD-LEFT): every key her source asks for is in her three dictionaries (four were
 *   not: her offers and listings pages drew the key's name); the bottom menu, the two helplines and the operator's name
 *   in her language; her root `<html lang>` said from her stored choice, not only from a tap.
 *
 * WHAT IS MOUNTED: her real components, in jsdom under React's `act`, inside a TanStack Router of its own (memory history)
 * where they need one, in her language. AIAIC's recorded answers (tests/fixtures/aiaic, never written by hand) are read
 * where a part draws one. NOTHING LEAVES THIS MACHINE: AIAIC is a closed port of this machine (AIAIC_BASE_URL); every
 * connection and every `fetch` is refused and kept, and a test that met one fails.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
// THE ROUTER'S BROWSER HALF IN JSDOM (as the kit suites): under Node, TanStack Router's `isServer` is true unless NODE_ENV is
// "test", and such a router never listens to its history. The app reads NODE_ENV only for "production".
process.env["NODE_ENV"] = "test";

import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { ReactElement } from "react";

const here = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(here, "..");
const SRC = path.join(APP, "src");
const FIXTURES = path.join(here, "fixtures", "aiaic");
const SUITE = "aiaic_her_words_dom_suite";

/** `assert.ok` with a message always (given none, Node names another line under tsx). */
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
globalThis.fetch = (async (input: string | URL | Request) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  outside.push(`fetch ${url}`);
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
/** A word of English (two Latin letters or more): never on a Marathi or Hindi screen. */
const LATIN = /[A-Za-z]{2,}/;
const recorded = (name: string) =>
  JSON.parse(fs.readFileSync(path.join(FIXTURES, `${name}.json`), "utf-8")) as Record<
    string,
    unknown
  >;
const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(p);
    return /\.tsx?$/.test(e.name) ? [p] : [];
  });
const sourceOf = (rel: string) => fs.readFileSync(path.join(SRC, ...rel.split("/")), "utf-8");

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

async function loadApp() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const router = await import("@tanstack/react-router");
  const { DICTS, I18nProvider, useI18n } = await import("../src/lib/i18n");
  const { BottomNav } = await import("../src/components/farm/BottomNav");
  const { FooterNote } = await import("../src/components/farm/FooterNote");
  const { SimpleAdviceHero } = await import("../src/components/farm/SimpleAdviceHero");
  const { farmerAdviceOf } = await import("../src/lib/farmer-advice.functions");
  const { BUSINESS } = await import("../src/lib/business");
  return {
    React,
    createRoot,
    router,
    DICTS,
    I18nProvider,
    useI18n,
    BottomNav,
    FooterNote,
    SimpleAdviceHero,
    farmerAdviceOf,
    BUSINESS,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

// ------------------------------------------------------------------------------------------------ the suite

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  const settle = async (ms = 30) => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms));
    });
  };

  /** A part of her app drawn alone in her language (no router). */
  const mount = async (lang: Lang, el: () => ReactElement) => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = app.createRoot(container);
    await act(async () => {
      root.render(h(app.I18nProvider, { initialLang: lang, children: el() }));
    });
    await settle();
    return {
      container,
      unmount: async () => {
        await act(async () => root.unmount());
        container.remove();
      },
    };
  };
  /** A part of her app that needs a router (its links), drawn at an address in her language. */
  const mountRouted = async (lang: Lang, el: () => ReactElement, at = "/") => {
    const R = app.router;
    const root = R.createRootRoute({
      component: () => h(app.I18nProvider, { initialLang: lang, children: el() }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: [at] }),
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
      unmount: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };

  // =============================================================================== W: AD-LEFT (lane AD's list)

  test("W1 every key her source asks for by name is in her en, mr and hi dictionaries (lane AD's four: her listings and offers pages drew the key's name), and her offers page has no English sentence of its own in place of one", () => {
    const missing: string[] = [];
    let asked = 0;
    for (const file of sourceFiles(SRC)) {
      const text = fs.readFileSync(file, "utf-8");
      for (const m of text.matchAll(/\bt\(\s*"([a-zA-Z0-9_.-]+)"/g)) {
        asked += 1;
        for (const lang of LANGS)
          if (!(m[1]! in DICTS[lang]))
            missing.push(`${path.relative(SRC, file)}: ${m[1]} (${lang})`);
      }
    }
    ok(asked > 1000, `her source asks for ${asked} keys by name: the scan reads her pages`);
    assert.deepEqual(missing, [], "every key asked for by name is in all three dictionaries");
    for (const key of [
      "failure.request_failed.title",
      "order.list.subtitle",
      "order.empty.title",
      "order.empty.body",
    ])
      for (const lang of LANGS) {
        const said = DICTS[lang][key] ?? "";
        ok(said && said !== key, `${lang} ${key}: her words`);
        if (lang !== "en") ok(!LATIN.test(said), `${lang} ${key}: no English word: ${said}`);
      }
    ok(
      !/t\("order\.list\.subtitle"\)\s*\|\|/.test(sourceOf("routes/orders.index.tsx")),
      "the offers page draws her words for its subtitle, never an English sentence of its own beside them",
    );
  });

  test("W2 the bottom menu is named in her language (its aria-label, read aloud by a screen reader): never English on a Marathi or Hindi screen", async () => {
    for (const lang of LANGS) {
      const page = await mountRouted(lang, () => h(app.BottomNav));
      try {
        const nav = page.container.querySelector("nav");
        ok(nav, `${lang}: the menu`);
        const label = nav.getAttribute("aria-label") ?? "";
        assert.equal(label, words(lang, "nav.menu"), `${lang}: the menu's name is her word`);
        if (lang === "en") assert.equal(label, "Main menu", "en: the menu's name");
        else
          ok(label && !LATIN.test(label), `${lang}: no English word in the menu's name: ${label}`);
      } finally {
        await page.unmount();
      }
    }
  });

  test("W3 the Kisan Call Centre and Tele-MANAS are named in her language on her advice card and the plant check's distress card, their numbers and calls unchanged", async () => {
    for (const lang of LANGS)
      for (const key of ["help.kcc.name", "help.telemanas.name"]) {
        const said = DICTS[lang][key] ?? "";
        ok(said, `${lang} ${key}: her words`);
        if (lang !== "en") ok(!LATIN.test(said), `${lang} ${key}: no English word: ${said}`);
      }
    assert.equal(DICTS.en["help.kcc.name"], "Kisan Call Centre", "en: the helpline's name");
    assert.equal(DICTS.en["help.telemanas.name"], "Tele-MANAS", "en: the helpline's name");
    // her advice card, handed AIAIC's RECORDED answer as her own server reads it
    const raw = recorded("farmer_advice_onion_nashik_mr_named") as {
      _recorded?: { route?: string };
      answer: unknown;
    };
    assert.equal(raw._recorded?.route, "GET /farmer/advice", "AIAIC's recorded advice answer");
    const read = app.farmerAdviceOf(raw.answer, "2026-11-23T00:00:00.000Z");
    const card = (read.cards ?? [])[0];
    ok(card, "a card of AIAIC's recorded answer");
    for (const lang of LANGS) {
      const hero = await mount(lang, () =>
        h(app.SimpleAdviceHero, {
          card: card as never,
          askAHuman: read.ask_a_human as never,
          children: h("p", null, "the details"),
        }),
      );
      try {
        const calls = [...hero.container.querySelectorAll('a[href^="tel:"]')].map((a) => [
          a.getAttribute("href"),
          (a.textContent ?? "").trim(),
        ]);
        assert.deepEqual(
          calls,
          [
            ["tel:18001801551", `${words(lang, "help.kcc.name")} (1800-180-1551)`],
            ["tel:14416", `${words(lang, "help.telemanas.name")} (14416)`],
          ],
          `${lang}: the two helplines in her words, the same numbers`,
        );
        if (lang !== "en")
          for (const [, text] of calls)
            ok(!LATIN.test(text ?? ""), `${lang}: no English word on a helpline: ${text}`);
      } finally {
        await hero.unmount();
      }
    }
    // the plant check's distress card (drawn only on AIAIC's distress answer to a photo): its two calls by her words
    const plant = sourceOf("components/farm/PlantCheck.tsx");
    for (const [tel, key, number] of [
      ['href="tel:18001801551"', 't("help.kcc.name")', "(1800-180-1551)"],
      ['href="tel:14416"', 't("help.telemanas.name")', "(14416)"],
    ] as const) {
      const at = plant.indexOf(tel);
      ok(at > 0, `the plant check calls ${tel}`);
      const link = plant.slice(at, plant.indexOf("</a>", at));
      ok(
        link.includes(key) && link.includes(number),
        `the plant check names ${tel} by ${key}: ${link}`,
      );
    }
    for (const file of ["components/farm/PlantCheck.tsx", "components/farm/SimpleAdviceHero.tsx"])
      ok(
        !/>\s*(Kisan Call Centre|Tele-MANAS)\b/.test(sourceOf(file)),
        `${file}: no helpline named in English in the page's own text`,
      );
  });

  test("W4 every page's footer names the operator in her language: its legal name in English, written in Devanagari on a Marathi or Hindi page", async () => {
    assert.equal(
      DICTS.en["footer.company"],
      app.BUSINESS.legalName,
      "en: the operator's legal name, as the policy pages hold it",
    );
    for (const lang of LANGS) {
      const page = await mountRouted(lang, () => h(app.FooterNote));
      try {
        const lines = [...page.container.querySelectorAll("footer p")].map(
          (p) => p.textContent ?? "",
        );
        const by = words(lang, "footer.operated_by").replaceAll(
          "{name}",
          words(lang, "footer.company"),
        );
        assert.equal(lines[0], by, `${lang}: the operator's line`);
        if (lang !== "en") ok(!LATIN.test(lines[0] ?? ""), `${lang}: no English word: ${lines[0]}`);
      } finally {
        await page.unmount();
      }
    }
  });

  test("W5 her root <html lang> names the page's language from her stored choice (read after the first draw), not only from a tap; a tap changes it; a stored value that is no language leaves English", async () => {
    const probe: { setLang: ((l: Lang) => void) | null } = { setLang: null };
    const Probe = () => {
      probe.setLang = app.useI18n().setLang;
      return null;
    };
    for (const [stored, want] of [
      ["mr", "mr"],
      ["hi", "hi"],
      ["en", "en"],
      ["xx", "en"],
    ] as const) {
      window.localStorage.clear();
      window.localStorage.setItem("aiaic.lang", stored);
      document.documentElement.lang = "en";
      const page = await mount("en", () => h(Probe));
      try {
        assert.equal(document.documentElement.lang, want, `stored "${stored}": <html lang>`);
        await act(async () => probe.setLang?.("hi"));
        assert.equal(
          document.documentElement.lang,
          "hi",
          `stored "${stored}", then a tap on Hindi`,
        );
        await act(async () => probe.setLang?.("mr"));
        assert.equal(
          document.documentElement.lang,
          "mr",
          `stored "${stored}", then a tap on Marathi`,
        );
      } finally {
        await page.unmount();
      }
    }
    window.localStorage.clear();
    document.documentElement.lang = "en";
  });

  // ================================================================ the Crowe round's items (CROWE-ANN, part 1)

  test("W6 her money page's button that reads her sales again says Check again in her language, never Try again when nothing failed (the Crowe round's T2-ANN-07)", () => {
    const page = sourceOf("routes/payments.tsx");
    const at = page.indexOf("onClick={() => query.refetch()}");
    ok(at > 0, "the money page's read-again button");
    const button = page.slice(at, page.indexOf("</button>", at));
    ok(button.includes('t("payments.check_again")'), `the button says Check again: ${button}`);
    ok(!button.includes("result.retry"), "never Try again on it");
    for (const lang of LANGS) {
      const said = DICTS[lang]["payments.check_again"] ?? "";
      ok(said && said !== DICTS[lang]["result.retry"], `${lang}: its own words, not Try again`);
      if (lang !== "en") ok(!LATIN.test(said), `${lang}: no English word: ${said}`);
    }
  });

  test("W7 her offers page shows no developer's words: no file name, no team member, no backend (the Crowe round's T1-12 D3)", () => {
    const page = sourceOf("routes/orders.index.tsx");
    for (const word of [
      "transactions.json",
      "Backend persistence",
      "owned by",
      "Hemanth",
      "gateway integration",
    ])
      ok(!page.includes(word), `the offers page holds no "${word}"`);
  });

  test("W8 her empty lists say the next thing to do (the Crowe round's T1-12 D4): no offer says to list her produce, no sale and no money say a sale comes from accepting an offer, in en, mr and hi", () => {
    const next: Record<string, Record<Lang, string>> = {
      "aiaic.offers.empty": {
        en: "Sell my produce",
        mr: words("mr", "aiaic.sell.title"),
        hi: words("hi", "aiaic.sell.title"),
      },
      "aiaic.sales.empty": {
        en: "accept a buyer's offer",
        mr: "ऑफर स्वीकारली",
        hi: "ऑफ़र स्वीकार",
      },
      "aiaic.payments.empty": {
        en: "accept a buyer's offer",
        mr: "ऑफर स्वीकारली",
        hi: "ऑफ़र स्वीकार",
      },
    };
    for (const [key, byLang] of Object.entries(next))
      for (const lang of LANGS) {
        const said = DICTS[lang][key] ?? "";
        ok(said.includes(byLang[lang]), `${lang} ${key} says the next thing: ${said}`);
        if (lang !== "en") ok(!LATIN.test(said), `${lang} ${key}: no English word: ${said}`);
      }
  });

  return () => undefined;
}

// ------------------------------------------------------------------------------------------------ run

async function main() {
  const started = Date.now();
  let ready = false;
  try {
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
        assert.deepEqual(rejections, [], "nothing ended in an unhandled rejection");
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
