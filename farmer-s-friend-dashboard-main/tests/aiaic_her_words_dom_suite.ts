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
  const { ListenButton } = await import("../src/components/farm/aiaic/ListenButton");
  const listen = await import("../src/lib/aiaic-listen");
  const { ProblemCard } = await import("../src/components/farm/aiaic/AiaicBits");
  const trade = await import("../src/lib/aiaic-trade");
  const { PlantCrisisCard } = await import("../src/components/farm/PlantCheck");
  const { readCrisis } = await import("../src/lib/plant-answer");
  return {
    PlantCrisisCard,
    readCrisis,
    ProblemCard,
    trade,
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
    ListenButton,
    listen,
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
    // the plant check's crisis card (drawn only on AIAIC's crisis answer to a photo; lane PL-ANN, 9 Dec 2026): AIAIC's
    // RECORDED crisis answer, as her reader reads it, its helplines in AIAIC's order, each named by her words
    for (const lang of LANGS) {
      const raw = recorded(`plant_one_farmer_crisis_${lang}.sample`) as {
        _recorded?: { route?: string };
        answer: Record<string, unknown>;
      };
      assert.equal(raw._recorded?.route, "POST /aqiaic/plant/analyze", "AIAIC's recorded answer");
      const card = await mount(lang, () =>
        h(app.PlantCrisisCard, { crisis: app.readCrisis(raw.answer, lang) }),
      );
      try {
        const calls = [...card.container.querySelectorAll('a[href^="tel:"]')].map((a) => [
          a.getAttribute("href"),
          (a.textContent ?? "").trim(),
        ]);
        assert.deepEqual(
          calls,
          [
            ["tel:14416", `${words(lang, "help.telemanas.name")} (14416)`],
            ["tel:18008914416", `${words(lang, "help.telemanas.name")} (1800-891-4416)`],
            ["tel:18001801551", `${words(lang, "help.kcc.name")} (1800-180-1551)`],
          ],
          `${lang}: AIAIC's three helplines in its order, by her words, the same numbers`,
        );
        if (lang !== "en")
          for (const [, text] of calls)
            ok(!LATIN.test(text ?? ""), `${lang}: no English word on a helpline: ${text}`);
      } finally {
        await card.unmount();
      }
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
    // the money page a signed-in farmer reads (AIAIC's records, `AiaicPayments`: the page the Crowe walk read; lane A3,
    // builder 2, 3 Dec 2026): its read-again button too
    const signedIn = sourceOf("components/farm/aiaic/AiaicPayments.tsx");
    const from = signedIn.indexOf("onClick={() => mine.refetch()}");
    ok(from > 0, "her signed-in money page's read-again button");
    const again = signedIn.slice(from, signedIn.indexOf("</button>", from));
    ok(
      again.includes('t("payments.check_again")') && !again.includes('t("aiaic.retry")'),
      `her signed-in money page's button says Check again: ${again}`,
    );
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

  // ============================================================ A-LISTEN (lane A3; the main session's C3)

  /** The phone's speech, stood in for (jsdom has none): the voices it lists, what it was asked to say, its stops. */
  type Said = { text: string; lang: string; voice: unknown };
  const speech = (voices: { lang: string; name: string }[]) => {
    const heard = new Set<() => void>();
    const s = {
      list: voices.slice(),
      spoken: [] as Said[],
      cancels: 0,
      getVoices: () => s.list,
      speak: (u: Said) => {
        s.spoken.push({ text: u.text, lang: u.lang, voice: u.voice });
      },
      cancel: () => {
        s.cancels += 1;
      },
      addEventListener: (k: string, f: () => void) => {
        if (k === "voiceschanged") heard.add(f);
      },
      removeEventListener: (_k: string, f: () => void) => {
        heard.delete(f);
      },
      more: (v: { lang: string; name: string }[]) => {
        s.list.push(...v);
        for (const f of heard) f();
      },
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
  const VOICES = [
    { lang: "en-IN", name: "English (India)" },
    { lang: "mr-IN", name: "Marathi (India)" },
    { lang: "hi-IN", name: "Hindi (India)" },
  ];
  const TEXT = "Onion: AIAIC's team arranged the pickup with the buyer.";

  test("L1 Listen reads the text aloud on her own phone in the page's language (en-IN, mr-IN, hi-IN) with the phone's voice for it; a second press stops it; the button's words are hers", async () => {
    for (const lang of LANGS) {
      const s = speech(VOICES);
      const page = await mount(lang, () => h(app.ListenButton, { text: TEXT }));
      try {
        const button = page.container.querySelector(
          '[data-testid="listen"]',
        ) as HTMLButtonElement | null;
        ok(button, `${lang}: Listen, the phone holding a voice for it`);
        assert.equal(button.textContent, words(lang, "aiaic.listen.play"), `${lang}: its words`);
        await act(async () => button.click());
        assert.equal(s.spoken.length, 1, `${lang}: read aloud once`);
        assert.equal(s.spoken[0]?.text, TEXT, `${lang}: the text itself`);
        assert.equal(
          s.spoken[0]?.lang,
          app.listen.SPEECH_LANG[lang],
          `${lang}: in the page's language`,
        );
        assert.equal(
          (s.spoken[0]?.voice as { lang?: string } | null)?.lang,
          app.listen.SPEECH_LANG[lang],
          `${lang}: by the phone's voice for it`,
        );
        assert.equal(
          button.textContent,
          words(lang, "aiaic.listen.stop"),
          `${lang}: Stop while it reads`,
        );
        const before = s.cancels;
        await act(async () => button.click());
        assert.equal(s.cancels, before + 1, `${lang}: a second press stops it`);
        assert.equal(s.spoken.length, 1, `${lang}: and says nothing more`);
        assert.equal(button.textContent, words(lang, "aiaic.listen.play"), `${lang}: Listen again`);
        if (lang !== "en")
          for (const key of ["aiaic.listen.play", "aiaic.listen.stop", "aiaic.listen.no_voice"])
            ok(!LATIN.test(words(lang, key)), `${lang} ${key}: no English word`);
      } finally {
        await page.unmount();
        noSpeech();
      }
    }
  });

  test("L2 with no voice for the page's language the button is not offered and one line says so in her language; a voice the phone lists a moment later (its voiceschanged) offers it; a phone that lists no voice at all says so once it has waited", async () => {
    const s = speech([{ lang: "en-US", name: "English (US)" }]);
    const page = await mount("mr", () => h(app.ListenButton, { text: TEXT }));
    try {
      ok(
        !page.container.querySelector('[data-testid="listen"]'),
        "mr: no button, no Marathi voice",
      );
      assert.equal(
        page.container.querySelector('[data-testid="listen-no-voice"]')?.textContent,
        words("mr", "aiaic.listen.no_voice"),
        "mr: said in her language",
      );
      await act(async () => s.more([{ lang: "mr-IN", name: "Marathi (India)" }]));
      ok(
        page.container.querySelector('[data-testid="listen"]'),
        "mr: offered once the phone lists a Marathi voice",
      );
    } finally {
      await page.unmount();
      noSpeech();
    }
    speech([]);
    const none = await mount("hi", () => h(app.ListenButton, { text: TEXT }));
    try {
      ok(
        !none.container.querySelector('[data-testid="listen-no-voice"]'),
        "nothing said before the phone's list settles",
      );
      await settle(app.listen.VOICES_WAIT_MS + 200);
      ok(!none.container.querySelector('[data-testid="listen"]'), "hi: no button");
      assert.equal(
        none.container.querySelector('[data-testid="listen-no-voice"]')?.textContent,
        words("hi", "aiaic.listen.no_voice"),
        "hi: no voice at all, said",
      );
    } finally {
      await none.unmount();
      noSpeech();
    }
    // a browser with no speech at all: the same line
    const bare = await mount("en", () => h(app.ListenButton, { text: TEXT }));
    try {
      ok(bare.container.querySelector('[data-testid="listen-no-voice"]'), "no speech: said");
    } finally {
      await bare.unmount();
    }
  });

  test("L3 leaving the page stops the reading: the part taken away (another page opened) or the page hidden", async () => {
    const s = speech(VOICES);
    const page = await mount("hi", () => h(app.ListenButton, { text: TEXT }));
    const before = s.cancels;
    await act(async () =>
      (page.container.querySelector('[data-testid="listen"]') as HTMLButtonElement).click(),
    );
    const started = s.cancels;
    await page.unmount();
    assert.equal(s.cancels, started + 1, "another page opened while it read: stopped");
    ok(started >= before, "the counts read in order");
    const again = await mount("en", () => h(app.ListenButton, { text: TEXT }));
    try {
      await act(async () =>
        (again.container.querySelector('[data-testid="listen"]') as HTMLButtonElement).click(),
      );
      const reading = s.cancels;
      await act(async () => {
        window.dispatchEvent(new window.Event("pagehide"));
      });
      assert.equal(s.cancels, reading + 1, "the page hidden or closed while it read: stopped");
    } finally {
      await again.unmount();
      noSpeech();
    }
  });

  test("L4 nothing leaves the phone and nothing is added to her app: the reader asks no server and no address, imports only React, its icons and her own modules, and her package names no new dependency; her contact path's news (what AIAIC's team did) is drawn with Listen beside its text", () => {
    for (const file of ["components/farm/aiaic/ListenButton.tsx", "lib/aiaic-listen.ts"]) {
      const src = sourceOf(file);
      for (const m of src.matchAll(/^import .* from "([^"]+)";$/gm))
        ok(
          ["react", "lucide-react"].includes(m[1]!) || m[1]!.startsWith("@/lib/"),
          `${file}: imports ${m[1]}`,
        );
      for (const word of [
        "fetch(",
        "createServerFn",
        "useServerFn",
        "XMLHttpRequest",
        "http",
        "Audio(",
      ])
        ok(!src.includes(word), `${file}: no "${word}"`);
    }
    const pkg = JSON.parse(fs.readFileSync(path.join(APP, "package.json"), "utf-8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    ok(
      !names.some((n) => /speech|tts|voice|audio|sound/i.test(n)),
      `no speech or audio dependency: ${names.filter((n) => /speech|tts|voice|audio|sound/i.test(n))}`,
    );
    const chip = sourceOf("components/farm/AccountChip.tsx");
    ok(
      /kind === "trade_contact_action" \? \(\s*<ListenButton\s+text=\{tradeNoticeLine\(t, kind, n\.trade, crops\)\}/.test(
        chip,
      ),
      "her contact path's news drawn with Listen, reading its own line",
    );
  });

  // ====================================== P: the Crowe round's T2-ANN-02 and T1-12 D6 (lane A3, builder 2, 3 Dec 2026)

  /** This phone saying it has no network (`navigator.onLine` false), or its own value again. */
  const phoneOffline = (off: boolean) => {
    if (off)
      Object.defineProperty(window.navigator, "onLine", { configurable: true, get: () => false });
    else delete (window.navigator as unknown as Record<string, unknown>)["onLine"];
  };

  test("P1 a call this phone could not send is said as the phone's when it says it has no network, else as AIAIC not answering; the press keeps its key (nothing landed); the words in en, mr and hi (the Crowe round's T2-ANN-02)", async () => {
    const lost = () => Promise.reject(new TypeError("Failed to fetch"));
    try {
      phoneOffline(true);
      assert.equal(app.trade.lostCallCode(), "phone_offline", "the phone says it has no network");
      const r = await app.trade.pressed(lost);
      ok(!r.ok && r.problem.code === "phone_offline", "a press said as the phone's");
      ok(!app.trade.answerLanded(r), "nothing landed: the same press keeps its key");
      phoneOffline(false);
      assert.equal(
        app.trade.lostCallCode(),
        "aiaic_unavailable",
        "a phone online: a read lost is AIAIC not answering",
      );
      const s = await app.trade.pressed(lost);
      // lane A4 (A4-UNAVAILABLE, 4 Dec 2026): a press lost with the phone online may have reached AIAIC, so it is said as
      // its answer not come back, never "Nothing was changed" (the contact suite's C15 and C16)
      ok(
        !s.ok && s.problem.code === "aiaic_answer_lost",
        "a press lost: its answer did not come back",
      );
      ok(!app.trade.answerLanded(s), "nothing landed: the same press keeps its key");
    } finally {
      phoneOffline(false);
    }
    assert.equal(window.navigator.onLine, true, "the phone's own value back");
    for (const lang of LANGS)
      for (const key of [
        "aiaic.problem.phone_offline",
        "aiaic.account.code.phone_offline",
        "aiaic.problem.kept",
        "aiaic.problem.person",
      ]) {
        const said = DICTS[lang][key] ?? "";
        ok(said && said !== key, `${lang} ${key}: her words`);
        // its blank ({phone}) is filled with digits on the screen
        const shown = said.replace(/\{[a-z_]+\}/g, "");
        if (lang !== "en") ok(!LATIN.test(shown), `${lang} ${key}: no English word: ${said}`);
      }
  });

  test("P2 the problem card says what stays on the page when its form says so, and names a person to call (the operator's support line, as her contact page names it) in her language; never on AIAIC's crisis card, which leads with its own helplines, nor where her next step is to sign in (the Crowe round's T1-12 D6)", async () => {
    const { problem } = app.trade;
    const person = (lang: Lang) =>
      words(lang, "aiaic.problem.person").replace("{phone}", app.BUSINESS.supportPhone);
    for (const lang of LANGS) {
      const card = await mountRouted(lang, () =>
        h(app.ProblemCard, { problem: problem("phone_offline"), kept: true }),
      );
      try {
        const alert = card.container.querySelector('[role="alert"]');
        ok(alert, `${lang}: the card`);
        const text = alert.textContent ?? "";
        ok(text.includes(words(lang, "aiaic.problem.phone_offline")), `${lang}: the phone's words`);
        assert.equal(
          card.container.querySelector('[data-testid="problem-kept"]')?.textContent,
          words(lang, "aiaic.problem.kept"),
          `${lang}: what stays on the page`,
        );
        const call = card.container.querySelector('[data-testid="problem-person"]');
        assert.equal(
          call?.getAttribute("href"),
          `tel:${app.BUSINESS.supportPhoneDial}`,
          `${lang}: a call to the support line`,
        );
        assert.equal(call?.textContent, person(lang), `${lang}: the person's line in her words`);
        if (lang !== "en") ok(!LATIN.test(text), `${lang}: no English word on the card: ${text}`);
      } finally {
        await card.unmount();
      }
    }
    // its form saying nothing of what is kept: no such line; a person to call still
    const plain = await mountRouted("en", () =>
      h(app.ProblemCard, { problem: problem("aiaic_unavailable") }),
    );
    try {
      ok(
        !plain.container.querySelector('[data-testid="problem-kept"]'),
        "no kept line unless its form says so",
      );
      ok(plain.container.querySelector('[data-testid="problem-person"]'), "a person to call");
    } finally {
      await plain.unmount();
    }
    // AIAIC's crisis card: its own helplines lead, never the support line beside them
    const crisis = await mountRouted("en", () =>
      h(app.ProblemCard, {
        problem: problem("crisis", {
          crisis: {
            answer: null,
            message: null,
            helplines: [{ name: "Tele-MANAS", phone: "14416" }],
          },
        }),
      }),
    );
    try {
      ok(crisis.container.querySelector("[data-crisis]"), "the crisis card");
      ok(!crisis.container.querySelector('[data-testid="problem-person"]'), "its helplines alone");
    } finally {
      await crisis.unmount();
    }
    // a guest asked to sign in: signing in is her next step
    const guest = await mountRouted("en", () =>
      h(app.ProblemCard, { problem: problem("sign_in_to_sell") }),
    );
    try {
      ok(guest.container.querySelector('a[href="/signin"]'), "Sign in");
      ok(
        !guest.container.querySelector('[data-testid="problem-person"]'),
        "no call beside Sign in",
      );
    } finally {
      await guest.unmount();
    }
  });

  test("P3 a call that never came back while the phone said it had no network is said without claiming what was or was not sent (the check's A3C-11, 3 Dec 2026: her server may have taken a call whose answer the network lost, and AIAIC may hold it): the phone has no network now, and to press again when it is back; on a press, and on her registration and sign-in; in en, mr and hi", () => {
    const SENT = { en: /\bsent\b/i, mr: /पाठव/, hi: /भेज/ };
    const AGAIN = { en: /press again/i, mr: /पुन्हा दाबा/, hi: /फिर से दबाएँ/ };
    const NETWORK = { en: /no network/i, mr: /नेटवर्क नाही/, hi: /नेटवर्क नहीं/ };
    for (const lang of ["en", "mr", "hi"] as const)
      for (const key of ["aiaic.problem.phone_offline", "aiaic.account.code.phone_offline"]) {
        const said = words(lang, key);
        ok(
          NETWORK[lang].test(said) && AGAIN[lang].test(said),
          `${lang} ${key}: no network now, and press again: "${said}"`,
        );
        ok(!SENT[lang].test(said), `${lang} ${key}: no claim of what was sent: "${said}"`);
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
