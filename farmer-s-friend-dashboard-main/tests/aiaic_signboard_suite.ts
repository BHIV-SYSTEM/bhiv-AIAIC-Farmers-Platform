/**
 * HER APP IN THE SIGNBOARD LOOK (push D2, 24 Dec 2026; the owner's choice of DESIGN_PLAN_THEMES.md, section 1): the rules
 * of the look, each held, each written first and run on the code before it (the control).
 *
 * Run:  npx tsx tests/aiaic_signboard_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=G1,P1 runs only the tests whose names start so; AIAIC_SIGNBOARD_TABLE=<file.md> also writes the
 *       contrast table G2 measures)
 *
 * - G: the six colours are her app's tokens (every name the app had kept); every pair of text and ground, and of mark and
 *   ground, measured from the style sheet as written; no soft shadow; corners by a hierarchy.
 * - F: the two faces self-hosted (WOFF2, their licence beside them, only the subsets her screens use, each with its
 *   unicode-range, swap, the body face preloaded, nothing from Google), the display face by language, base size 19 px.
 * - X: her crisis path first and unchanged: its card in the phone's own face (a crisis never waits on a web font, D1-1),
 *   its words and calls as before, and the page's band steps aside while it shows.
 * - P: every route says what it is for: one table, each route of the route tree once, its family of the closed list,
 *   its line in en, mr and hi (mr and hi machine drafts for D10, no English word), drawn once at the top of the page.
 * - H, B, M, N: the header says her app's whole name; the price board is the turmeric sign with the price the largest
 *   thing; every main action turmeric; the bottom menu's words whole.
 * - D2's check (25 Dec 2026), each finding held: P2 and B2 the decision first (her landing's band after its one main
 *   action, where to sell's board first when it opens on her answer), P3 every route read against its own first words,
 *   P4 her landing's line names only what it draws, Y1 no word under 14 px, C1 every label on a fill large, A1 no arrow
 *   after a press's words, W1 the English words spelled in Devanagari listed for D10. The first screens themselves, at a
 *   phone's own sizes, are measured in a browser by `tests/verify_first_screen_on_a_phone.ts`.
 *
 * WHAT IS READ: her own style sheet, route tree, root and components as written, and AIAIC's recorded answers
 * (tests/fixtures/aiaic, never written by hand). NOTHING LEAVES THIS MACHINE: every connection and `fetch` is refused and
 * kept, and a test that met one fails. Each module of the look is loaded inside the test that reads it, so on code
 * without it each test fails on its own (the control), never the whole file at once.
 */
process.env["AIAIC_BASE_URL"] = "http://127.0.0.1:9";
// the router's browser half in jsdom (as the kit suites): under Node a router is a server one unless NODE_ENV is "test"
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
const SUITE = "aiaic_signboard_suite";

const ok: (value: unknown, message: string) => asserts value = (value, message) => {
  assert.equal(Boolean(value), true, message);
};
const read = (rel: string) => fs.readFileSync(path.join(APP, ...rel.split("/")), "utf-8");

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
const DEVANAGARI = /[\u0900-\u097F]/;

// ------------------------------------------------------------------------- the style sheet, as written

/** The declarations of one block of the style sheet (its first block with that head), name to value. */
function blockOf(css: string, head: string): Map<string, string> {
  const at = css.indexOf(`${head} {`);
  ok(at >= 0, `the style sheet has a "${head}" block`);
  const body = css.slice(at + head.length + 2, css.indexOf("\n}", at));
  const out = new Map<string, string>();
  for (const m of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) out.set(m[1]!, m[2]!.trim());
  return out;
}

type RGB = [number, number, number];
const hexRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255) as RGB;
};
/** oklch(L C H) to sRGB (Björn Ottosson's OKLab matrices), clamped: the old sheet's values, for the control. */
function oklchRgb(l: number, c: number, hDeg: number): RGB {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return lin.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  }) as RGB;
}
/** A token's colour, its var() references followed in the same block. */
function colourOf(tokens: Map<string, string>, name: string, seen: string[] = []): RGB {
  const value = tokens.get(name);
  ok(value, `the token ${name} is set`);
  ok(!seen.includes(name), `the token ${name} does not refer to itself`);
  const v = value.trim();
  const ref = /^var\((--[a-z0-9-]+)\)$/.exec(v);
  if (ref) return colourOf(tokens, ref[1]!, [...seen, name]);
  if (/^#[0-9a-f]{3,8}$/i.test(v)) return hexRgb(v);
  const o = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(v);
  if (o) return oklchRgb(Number(o[1]), Number(o[2]), Number(o[3]));
  throw new Error(`${name}: a colour this suite cannot read: ${v}`);
}
const luminance = ([r, g, b]: RGB) => {
  const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const hexOf = (c: RGB) =>
  "#" +
  c
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase();

/** The six colours of the signboard (DESIGN_PLAN_THEMES.md, section 1), each by its job. */
const SIX = {
  "--soil": "#33291F",
  "--limewash": "#F6F9F4",
  "--turmeric": "#E9A800",
  "--sugarcane": "#1F7A3A",
  "--neel": "#2D3E8C",
  "--chilli": "#B8231B",
} as const;
/** The families' accents (DESIGN_PLAN_THEMES.md, section 4), and the app's own pages in neel (as D1's "platform"). */
const FAMILY_ACCENTS = {
  selling: "#E9A800",
  plant: "#3E7D32",
  weather: "#2F6FA3",
  water: "#1B5675",
  storage: "#8C6A2F",
  money: "#1E6B47",
  app: "#2D3E8C",
} as const;

/** Every token name her app had before the look (7b83f3e): none is dropped, so no class of hers loses its colour. */
const OLD_THEME_NAMES =
  "--radius-sm --radius-md --radius-lg --radius-xl --radius-2xl --radius-3xl --radius-4xl --color-background --color-foreground --color-card --color-card-foreground --color-popover --color-popover-foreground --color-primary --color-primary-foreground --color-secondary --color-secondary-foreground --color-muted --color-muted-foreground --color-accent --color-accent-foreground --color-destructive --color-destructive-foreground --color-border --color-input --color-ring --color-ring-offset-background --color-chart-1 --color-chart-2 --color-chart-3 --color-chart-4 --color-chart-5 --color-sidebar --color-sidebar-foreground --color-sidebar-primary --color-sidebar-primary-foreground --color-sidebar-accent --color-sidebar-accent-foreground --color-sidebar-border --color-sidebar-ring --color-success --color-success-soft --color-warning --color-warning-foreground --color-warning-soft --color-danger --color-danger-soft --font-sans --font-display".split(
    " ",
  );
const OLD_ROOT_NAMES =
  "--radius --background --foreground --card --card-foreground --popover --popover-foreground --primary --primary-foreground --secondary --secondary-foreground --muted --muted-foreground --accent --accent-foreground --destructive --destructive-foreground --border --input --ring --success --success-soft --warning --warning-foreground --warning-soft --danger --danger-soft --chart-1 --chart-2 --chart-3 --chart-4 --chart-5 --sidebar --sidebar-foreground --sidebar-primary --sidebar-primary-foreground --sidebar-accent --sidebar-accent-foreground --sidebar-border --sidebar-ring".split(
    " ",
  );

// ------------------------------------------------------------------------------------------- the app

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

async function loadKit() {
  const React = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { renderToString } = await import("react-dom/server");
  const router = await import("@tanstack/react-router");
  const query = await import("@tanstack/react-query");
  const { DICTS, I18nProvider } = await import("../src/lib/i18n");
  return { React, createRoot, renderToString, router, query, DICTS, I18nProvider };
}
type Kit = Awaited<ReturnType<typeof loadKit>>;

/** The route ids of her route tree (`FileRoutesById`, written by the router's generator), the root left out. */
function routeIds(): string[] {
  const tree = read("src/routeTree.gen.ts").replace(/\r/g, "");
  const block = /export interface FileRoutesById \{([\s\S]*?)\n\}/.exec(tree);
  ok(block, "the route tree names its routes by id");
  return [...block[1]!.matchAll(/^\s*'([^']+)':/gm)].map((m) => m[1]!);
}

/** Content words of an English line (a few function words left out), each folded to its stem. */
const STOP = new Set(
  "a an the and or of to in on at for from by with your you it its is are be can what which who how when where this that these those as one each their there here our we us into about after before up so not no do does".split(
    " ",
  ),
);
const contentWords = (s: string) =>
  new Set(
    (s.toLowerCase().match(/[a-z]+/g) ?? [])
      .filter((w) => !STOP.has(w))
      .map((w) => w.replace(/(ing|es|s)$/, ""))
      // the "s" of "AIAIC's" or "day's" folds to nothing: no word
      .filter(Boolean),
  );

// ------------------------------------------------------------- her source as written (D2's check, 25 Dec 2026)

/** Her source files under src, her kit's own parts (`components/ui`) included unless `kit` is false. */
function sourceFiles(kit = true): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name)) out.push(p);
    }
  };
  walk(SRC);
  const ui = `${path.sep}components${path.sep}ui${path.sep}`;
  return kit ? out : out.filter((p) => !p.includes(ui));
}
const isKitPart = (file: string) => file.includes(`${path.sep}components${path.sep}ui${path.sep}`);
const textOf = (file: string) => fs.readFileSync(file, "utf-8").replace(/\r/g, "");
/** Her source as it is drawn: its comments (block, JSX and whole-line ones) blanked, each line kept, so a word a
 *  comment says is never counted as drawn and `where` still names the line. A comment opens after a line's start, a
 *  space or `{ ( ; , =`; a path's `/*` in a string (`accept="image/*"`) opens none. */
const codeOf = (text: string) =>
  text
    .replace(
      /(^|[\s{(;,=])\/\*[\s\S]*?\*\//gm,
      (c, pre: string) => pre + c.slice(pre.length).replace(/[^\n]/g, " "),
    )
    .replace(/^[ \t]*\/\/.*$/gm, (c) => c.replace(/./g, " "));
/** A place in her source: its file under src and its line. */
const where = (file: string, text: string, at: number) =>
  `${path.relative(SRC, file).replaceAll("\\", "/")}:${text.slice(0, at).split("\n").length}`;

/** Each route of her route tree (by its id) and its file under src/routes, as the router's generator wrote them. */
function routeFiles(): Map<string, string> {
  const tree = read("src/routeTree.gen.ts").replace(/\r/g, "");
  const files = new Map(
    [...tree.matchAll(/import \{ Route as (\w+)RouteImport \} from '\.\/routes\/([^']+)'/g)].map(
      (m) => [m[1]!, m[2]!],
    ),
  );
  const block = /export interface FileRoutesById \{([\s\S]*?)\n\}/.exec(tree)?.[1] ?? "";
  return new Map(
    [...block.matchAll(/^\s*'([^']+)': typeof (\w+)Route\b/gm)].map((m) => [
      m[1]!,
      `src/routes/${files.get(m[2]!) ?? "?"}.tsx`,
    ]),
  );
}

/** Where the JSX tag opened at `open` ends (its ">", the quotes and braces of its attributes passed over), and whether it
 *  closes itself. */
function tagEnd(text: string, open: number): { end: number; self: boolean } {
  let depth = 0;
  let quote = "";
  for (let i = open + 1; i < text.length; i++) {
    const c = text[i]!;
    if (quote) {
      if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return { end: i, self: text[i - 1] === "/" };
  }
  return { end: text.length, self: true };
}
/** The source of the JSX element whose opening tag holds `at`, from its "<" to its matching close. */
function elementAt(text: string, at: number): { whole: string; openEnd: number } {
  const open = text.lastIndexOf("<", at);
  const tag = /^<([A-Za-z][\w.]*)/.exec(text.slice(open, open + 80))?.[1];
  if (!tag) return { whole: "", openEnd: 0 };
  const first = tagEnd(text, open);
  if (first.self) return { whole: text.slice(open, first.end + 1), openEnd: first.end + 1 - open };
  const name = tag.replace(".", "\\.");
  const re = new RegExp(`<${name}(?=[\\s>/])|</${name}\\s*>`, "g");
  re.lastIndex = first.end + 1;
  let level = 1;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m[0].startsWith("</")) {
      if (--level === 0)
        return {
          whole: text.slice(open, m.index + m[0].length),
          openEnd: first.end + 1 - open,
        };
    } else {
      const inner = tagEnd(text, m.index);
      if (!inner.self) level++;
      re.lastIndex = inner.end + 1;
    }
  }
  return { whole: text.slice(open), openEnd: first.end + 1 - open };
}
/** Every `className=` of a stretch of source, each with its classes (all the string literals of its expression). */
function classLists(text: string): { at: number; classes: string[] }[] {
  const out: { at: number; classes: string[] }[] = [];
  for (const m of text.matchAll(/className=/g)) {
    const start = m.index! + m[0].length;
    let expr = "";
    if (text[start] === '"') expr = text.slice(start, text.indexOf('"', start + 1) + 1);
    else if (text[start] === "{") {
      let depth = 0;
      let quote = "";
      for (let i = start; i < text.length; i++) {
        const c = text[i]!;
        if (quote) {
          if (c === quote) quote = "";
          continue;
        }
        if (c === '"' || c === "'" || c === "`") quote = c;
        else if (c === "{") depth++;
        else if (c === "}" && --depth === 0) {
          expr = text.slice(start, i + 1);
          break;
        }
      }
    }
    const classes = [...expr.matchAll(/"([^"\n]*)"|`([^`]*)`/g)]
      .flatMap((l) => (l[1] ?? l[2] ?? "").split(/\s+/))
      .filter((c) => c && !c.includes("${"));
    out.push({ at: m.index!, classes });
  }
  return out;
}

/** Her charts that draw their own words in the chart's units (an SVG viewBox: they scale with the chart's width, about 11 to
 *  13 px on a 360 px phone), each named with where the same figures stand in her body size (D2's check, D2-3: a chart's
 *  axis ticks may be named; an open item for D10's walk). A new chart that draws words fails until named here or raised. */
const CHART_UNITS: Record<string, string> = {
  "components/farm/aiaic/PriceBrief.tsx":
    "its axis labels only (the highest and lowest price, the first and last day); the chart is an image named by its sentence",
  "components/farm/aiaic/storage/StoragePriceChart.tsx":
    "its axis labels, month names and the figures it marks; its table holds every figure in her body size",
};

function suite(kit: Kit, window: Window & typeof globalThis) {
  const { React, DICTS } = kit;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? DICTS.en[key] ?? key;
  const settle = async (ms = 30) => {
    await act(async () => {
      await new Promise((r) => setTimeout(r, ms));
    });
  };
  const css = () => read("src/styles.css").replace(/\r/g, "");

  /** A part drawn on the server (as a page writes it) in her language, inside a router and a query client. */
  const serverPage = (el: ReactElement, lang: Lang) => {
    const R = kit.router;
    const router = R.createRouter({
      routeTree: R.createRootRoute(),
      history: R.createMemoryHistory({ initialEntries: ["/"] }),
    });
    const withQueries = h(kit.query.QueryClientProvider, {
      client: new kit.query.QueryClient(),
      children: h(kit.I18nProvider, { initialLang: lang, children: el }),
    });
    return kit
      .renderToString(
        h(R.RouterContextProvider, { router: router as never, children: withQueries }),
      )
      .replaceAll("<!-- -->", "");
  };
  /** A part drawn in jsdom inside a router of its own at an address, in her language. */
  const mountRouted = async (lang: Lang, el: () => ReactElement, at: string, paths: string[]) => {
    const R = kit.router;
    const root = R.createRootRoute({
      component: () => h(kit.I18nProvider, { initialLang: lang, children: el() }),
    });
    const children = paths.map((p) =>
      R.createRoute({ getParentRoute: () => root, path: p, component: () => null }),
    );
    const router = R.createRouter({
      routeTree: root.addChildren(children),
      history: R.createMemoryHistory({ initialEntries: [at] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = kit.createRoot(container);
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

  // ================================================================================ G: the colours

  test("G1 the six colours of the signboard are her app's tokens, each in its job (soil every text, limewash the page, neel her links and second action, chilli wait, warnings and the crisis call, sugarcane good to act, turmeric the board and the main action), mapped into the Tailwind config, and every token name she had is kept", () => {
    const sheet = css();
    const root = blockOf(sheet, ":root");
    const theme = blockOf(sheet, "@theme inline");
    for (const [name, hex] of Object.entries(SIX))
      assert.equal(hexOf(colourOf(root, name)), hex, `${name} is ${hex}`);
    const jobs: [string, keyof typeof SIX][] = [
      ["--background", "--limewash"],
      ["--foreground", "--soil"],
      ["--card-foreground", "--soil"],
      ["--popover-foreground", "--soil"],
      ["--secondary-foreground", "--soil"],
      ["--accent-foreground", "--soil"],
      ["--warning-foreground", "--soil"],
      ["--danger-foreground", "--soil"],
      ["--primary", "--neel"],
      ["--ring", "--neel"],
      ["--destructive", "--chilli"],
      ["--danger", "--chilli"],
      ["--warning", "--chilli"],
      ["--success", "--sugarcane"],
    ];
    for (const [token, six] of jobs)
      assert.equal(hexOf(colourOf(root, token)), SIX[six], `${token} is ${six}`);
    for (const name of ["turmeric", "soil", "limewash", "sugarcane", "neel", "chilli"])
      assert.equal(
        theme.get(`--color-${name}`),
        `var(--${name})`,
        `bg-${name}, text-${name}: mapped`,
      );
    const kept = [
      ...OLD_THEME_NAMES.filter((n) => !theme.has(n)),
      ...OLD_ROOT_NAMES.filter((n) => !root.has(n)),
    ];
    assert.deepEqual(kept, [], "every token name of hers is still set");
    ok(
      theme.has("--color-danger-foreground"),
      "her plant crisis card's text-danger-foreground has a token now",
    );
  });

  test("G2 every pair measured from the style sheet as written: body text 7:1 or more on every ground it sits on, large words and labels on a fill 4.5:1 or more, marks and control edges 3:1 or more (the table, AIAIC_SIGNBOARD_TABLE)", () => {
    const root = blockOf(css(), ":root");
    const grounds = ["--background", "--card", "--popover", "--muted", "--secondary"];
    const soft = ["--accent", "--success-soft", "--warning-soft", "--danger-soft"];
    type Pair = [string, string, number, string];
    const pairs: Pair[] = [];
    for (const g of [...grounds, ...soft]) pairs.push(["--foreground", g, 7, "body text"]);
    for (const g of grounds) pairs.push(["--muted-foreground", g, 7, "body text, quieter"]);
    for (const g of grounds) pairs.push(["--primary", g, 7, "a link's words (neel)"]);
    for (const g of ["--background", "--card", "--danger-soft", "--warning-soft"])
      pairs.push(["--chilli-ink", g, 7, "words in chilli's meaning"]);
    for (const g of ["--background", "--card", "--success-soft"])
      pairs.push(["--sugarcane-ink", g, 7, "words in sugarcane's meaning"]);
    pairs.push(
      ["--card-foreground", "--card", 7, "body text"],
      ["--popover-foreground", "--popover", 7, "body text"],
      ["--secondary-foreground", "--secondary", 7, "body text"],
      ["--accent-foreground", "--accent", 7, "body text"],
      ["--warning-foreground", "--warning-soft", 7, "body text"],
      ["--danger-foreground", "--danger-soft", 7, "body text"],
      ["--primary-foreground", "--primary", 7, "a second action's label on neel"],
      [
        "--soil",
        "--turmeric",
        4.5,
        "the board's words and the main action's label (large: 19 px bold or more)",
      ],
      [
        "--destructive-foreground",
        "--destructive",
        4.5,
        "the crisis call's label on chilli (large: 19 px bold)",
      ],
      ["--limewash", "--sugarcane", 4.5, "a large label on sugarcane"],
      ["--ring", "--background", 3, "the focus ring"],
      ["--ring", "--card", 3, "the focus ring"],
      ["--input", "--background", 3, "a field's edge"],
      ["--input", "--card", 3, "a field's edge"],
    );
    for (const [family] of Object.entries(FAMILY_ACCENTS))
      pairs.push([
        family === "selling" ? "--family-selling-edge" : `--family-${family}`,
        "--card",
        3,
        `the ${family} family's mark (beside its name)`,
      ]);
    const rows: string[] = [
      "| Words or mark | On | Measured | Needs | Use |",
      "|---|---|---|---|---|",
    ];
    const short: string[] = [];
    for (const [fg, bg, need, use] of pairs) {
      const c = contrast(colourOf(root, fg), colourOf(root, bg));
      rows.push(
        `| \`${fg}\` ${hexOf(colourOf(root, fg))} | \`${bg}\` ${hexOf(colourOf(root, bg))} | ${c.toFixed(2)}:1 | ${need}:1 | ${use} |`,
      );
      if (c < need) short.push(`${fg} on ${bg}: ${c.toFixed(2)}:1, needs ${need}:1 (${use})`);
    }
    const out = process.env["AIAIC_SIGNBOARD_TABLE"];
    if (out) fs.writeFileSync(out, rows.join("\n") + "\n", "utf-8");
    assert.deepEqual(short, [], "every pair at its level");
    // the families' accents are the plan's, never a word's colour: no family token is a text colour in her sheet
    for (const [family, hex] of Object.entries(FAMILY_ACCENTS))
      assert.equal(
        hexOf(colourOf(root, `--family-${family}`)),
        hex,
        `the ${family} family is ${hex}`,
      );
  });

  test("G3 bands with plain rules, never floating cards with soft shadows: every shadow of the Tailwind config is none, and corners follow one hierarchy (sections 6 px, controls and inner panels 8 px, stamps 4 to 5 px)", () => {
    const sheet = css();
    const at = sheet.indexOf("@theme {");
    ok(at >= 0, "the sheet has its own @theme block for the shadows");
    const theme = blockOf(sheet, "@theme");
    for (const s of ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"])
      assert.equal(theme.get(`--shadow-${s}`), "0 0 #0000", `shadow-${s} draws no shadow`);
    // the bare `shadow` class is Tailwind's own fixed soft shadow (no token of the config): none in her source
    const bare: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const f = path.join(dir, e.name);
        if (e.isDirectory()) walk(f);
        else if (/\.tsx?$/.test(e.name))
          for (const m of fs.readFileSync(f, "utf-8").matchAll(/"([^"\n]*)"/g))
            if (m[1]!.split(" ").some((c) => /^(?:[a-z0-9\-[\]=._:]+:)?shadow$/.test(c)))
              bare.push(`${path.relative(SRC, f)}: ${m[1]}`);
      }
    };
    walk(SRC);
    assert.deepEqual(bare, [], "no bare shadow class");
    const inline = blockOf(sheet, "@theme inline");
    const px = (n: string) => Number(/^(\d+)px$/.exec(inline.get(n) ?? "")?.[1] ?? NaN);
    assert.equal(px("--radius-3xl"), 6, "a section's corner");
    assert.equal(px("--radius-2xl"), 8, "a control's and an inner panel's corner");
    assert.equal(px("--radius-xl"), 8, "a control's corner");
    ok(px("--radius-md") <= 5 && px("--radius-sm") <= 5, "a stamp's corner");
  });

  test("G4 every colour of her pages is a token of the six (and their inks, tints and families): no stock Tailwind hue class (bg-amber-100, text-sky-700 ...) left in her source, so no colour escapes the measured pairs", () => {
    const HUES =
      "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
    const stock = new RegExp(
      `(?<![\\w-])(?:bg|text|border|ring|fill|stroke|from|to|via|outline|divide|decoration)-(?:${HUES})-\\d{2,3}(?![\\w-])`,
      "g",
    );
    const found: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name)) {
          const text = fs.readFileSync(p, "utf-8");
          for (const m of text.matchAll(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g))
            for (const c of m[0].matchAll(stock)) found.push(`${path.relative(SRC, p)}: ${c[0]}`);
        }
      }
    };
    walk(SRC);
    assert.deepEqual(found, [], "stock hues, each outside the measured palette");
  });

  // ================================================================================ F: the faces

  test("F1 the two faces are her app's own files: WOFF2 with their SIL OFL licence beside them, only the subsets her screens use, each @font-face with its unicode-range and swap, the body face preloaded, nothing from Google's servers, and no font package added", () => {
    const sheet = css();
    const faces = [...sheet.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]!);
    ok(faces.length >= 5, `the faces are declared in her sheet (${faces.length})`);
    const families = new Map<string, number>();
    for (const f of faces) {
      const family = /font-family:\s*"([^"]+)"/.exec(f)?.[1] ?? "";
      families.set(family, (families.get(family) ?? 0) + 1);
      ok(/font-display:\s*swap/.test(f), `${family}: font-display swap`);
      ok(/unicode-range:\s*U\+/.test(f), `${family}: its unicode-range`);
      const url = /src:\s*url\("?(\/fonts\/[^")]+\.woff2)"?\)\s*format\("woff2"\)/.exec(f)?.[1];
      ok(url, `${family}: a WOFF2 file of her own (${f.replace(/\s+/g, " ")})`);
      const file = path.join(APP, "public", ...url.split("/").filter(Boolean));
      ok(fs.existsSync(file), `${url} exists`);
      assert.equal(
        fs.readFileSync(file).subarray(0, 4).toString("latin1"),
        "wOF2",
        `${url} is WOFF2`,
      );
      const licence = path.join(path.dirname(file), "OFL.txt");
      ok(
        fs.existsSync(licence) &&
          fs.readFileSync(licence, "utf-8").includes("SIL OPEN FONT LICENSE Version 1.1"),
        `${url}: the SIL Open Font License beside it`,
      );
    }
    assert.equal(
      families.get("Anek Devanagari"),
      3,
      "Anek: Devanagari, Latin and Latin Extended (the rupee sign without the Devanagari file)",
    );
    assert.equal(families.get("Tiro Devanagari Marathi"), 1, "Tiro Marathi: its Devanagari only");
    assert.equal(families.get("Tiro Devanagari Hindi"), 1, "Tiro Hindi: its Devanagari only");
    ok(
      /font-weight:\s*400 800/.test(faces.find((f) => f.includes("Anek")) ?? ""),
      "Anek: one variable file, 400 to 800",
    );
    const rootFile = read("src/routes/__root.tsx");
    ok(!/fonts\.googleapis|fonts\.gstatic/.test(rootFile), "no face asked of Google's servers");
    const preload = /\{\s*rel: "preload",[^}]*\}/.exec(rootFile)?.[0] ?? "";
    ok(
      preload.includes('href: "/fonts/anek-devanagari/anek-devanagari-devanagari.woff2"'),
      "the body face preloaded",
    );
    ok(
      preload.includes('as: "font"') &&
        preload.includes('type: "font/woff2"') &&
        preload.includes('crossOrigin: "anonymous"'),
      "preloaded as a font, cross-origin anonymous (else it is fetched twice)",
    );
    const pkg = JSON.parse(read("package.json")) as Record<string, Record<string, string>>;
    const names = [
      ...Object.keys(pkg["dependencies"] ?? {}),
      ...Object.keys(pkg["devDependencies"] ?? {}),
    ];
    assert.deepEqual(
      names.filter((n) => /font/i.test(n)),
      [],
      "no font package",
    );
    assert.equal(names.length, 73, "no package added (54 + 19, as before)");
  });

  test("F2 the display face by language: Tiro Devanagari Marathi on Marathi, Tiro Devanagari Hindi on Hindi, Anek on English (Tiro is for Marathi's letterforms, not a serif mood); Tiro never drawn as a false bold; Anek for body, buttons and numbers, prices in tabular figures; base size 19 px", () => {
    const sheet = css();
    const inline = blockOf(sheet, "@theme inline");
    ok((inline.get("--font-sans") ?? "").startsWith('"Anek Devanagari"'), "the body face is Anek");
    assert.equal(
      inline.get("--font-display"),
      "var(--display-face)",
      "the display face follows the language",
    );
    const rule = (sel: string) =>
      new RegExp(`${sel.replace(/[()]/g, "\\$&")}\\s*\\{[^}]*--display-face:\\s*"([^"]+)"`).exec(
        sheet,
      )?.[1];
    assert.equal(rule(":lang(mr)"), "Tiro Devanagari Marathi", "Marathi headlines");
    assert.equal(rule(":lang(hi)"), "Tiro Devanagari Hindi", "Hindi headlines");
    assert.equal(rule(":lang(en)"), "Anek Devanagari", "English headlines");
    ok(/font-synthesis-weight:\s*none/.test(sheet), "no false bold of a one-weight face");
    assert.equal(
      inline.get("--text-base"),
      "1.1875rem",
      "base size 19 px (at her phone's 16 px root)",
    );
  });

  // ================================================================================ X: her crisis path

  test("X1 her crisis cards in the phone's own face (a crisis never waits on a web font, D1-1): the AIAIC card, the plant check's and Help's are drawn crisis-face, a face of system fonts only, outside every layer; their words and calls as before, the call's label 19 px bold on chilli", async () => {
    const sheet = css();
    const rule = /\n\.crisis-face,\s*\n\.crisis-face \*\s*\{([^}]*)\}/.exec(sheet);
    ok(rule, "an unlayered crisis-face rule for the card and all inside it");
    const named = /font-family:\s*([^;]+);/.exec(rule[1]!)?.[1]?.trim() ?? "";
    const ref = /^var\((--[a-z-]+)\)$/.exec(named);
    const stack = ref ? (blockOf(sheet, ":root").get(ref[1]!) ?? "") : named;
    ok(stack && !/Anek|Tiro|Mukta|Baloo/.test(stack), `system fonts only: ${stack}`);
    const declared = [...sheet.matchAll(/@font-face\s*\{[^}]*font-family:\s*"([^"]+)"/g)].map(
      (m) => m[1]!,
    );
    for (const f of declared)
      ok(!stack.includes(f), `no face of her sheet in the crisis face: ${f}`);
    // outside every layer (an unlayered rule outranks Tailwind's base and utilities, whatever their order)
    const at = sheet.indexOf(rule[0]);
    for (const m of sheet.matchAll(/@layer[^{;]*\{/g)) {
      let depth = 0;
      let end = m.index!;
      for (let i = m.index! + m[0].length - 1; i < sheet.length; i++) {
        if (sheet[i] === "{") depth++;
        else if (sheet[i] === "}" && --depth === 0) {
          end = i;
          break;
        }
      }
      ok(at < m.index! || at > end, `the crisis face is not inside ${m[0]}`);
    }
    const { CrisisCard } = await import("../src/components/farm/aiaic/CrisisFirst");
    const { problem } = await import("../src/lib/aiaic-trade");
    const { HelpCrisis } = await import("../src/components/farm/aiaic/HelpCrisis");
    const { PlantCrisisCard } = await import("../src/components/farm/PlantCheck");
    const { readCrisis } = await import("../src/lib/plant-answer");
    for (const lang of LANGS) {
      const card = serverPage(
        h(CrisisCard, { problem: problem("crisis", { crisis: null }) }),
        lang,
      );
      ok(
        /<div role="alert" data-crisis=""[^>]*class="[^"]*\bcrisis-face\b/.test(card),
        `${lang}: the card is crisis-face`,
      );
      ok(
        card.includes(words(lang, "aiaic.crisis.title")) &&
          card.includes(words(lang, "aiaic.crisis.lead")),
        `${lang}: its words`,
      );
      assert.deepEqual(
        [...card.matchAll(/href="(tel:[^"]+)"/g)].map((m) => m[1]),
        ["tel:14416", "tel:18001801551"],
        `${lang}: its calls`,
      );
      for (const a of card.match(/<a [^>]*>/g) ?? [])
        ok(
          /\bbg-destructive\b/.test(a) && /\btext-base\b/.test(a) && /\bfont-bold\b/.test(a),
          `${lang}: a call 19 px bold on chilli: ${a}`,
        );
      const help = serverPage(h(HelpCrisis, { crisis: null, onBack: () => undefined }), lang);
      ok(
        /^<div class="[^"]*\bcrisis-face\b/.test(help),
        `${lang}: Help's crisis page is crisis-face`,
      );
      const raw = JSON.parse(
        fs.readFileSync(path.join(FIXTURES, `plant_one_farmer_crisis_${lang}.json`), "utf-8"),
      ) as { answer: Record<string, unknown> };
      const plant = serverPage(h(PlantCrisisCard, { crisis: readCrisis(raw.answer, lang) }), lang);
      ok(
        /data-testid="plant-crisis"[^>]*class="[^"]*\bcrisis-face\b/.test(plant),
        `${lang}: the plant check's card is crisis-face`,
      );
    }
  });

  test("X2 her crisis comes first: while a crisis card is on her screen the page's band steps aside (the card is the first thing of the page), and comes back when the card goes; the root's band and a page's own band alike", async () => {
    const { PagePurpose } = await import("../src/components/farm/PagePurpose");
    const { CrisisOnScreenScope } = await import("../src/lib/crisis-on-screen");
    const { CrisisCard } = await import("../src/components/farm/aiaic/CrisisFirst");
    const { problem } = await import("../src/lib/aiaic-trade");
    // the root draws /storage's band; where to sell draws its own (D2's check, D2-1)
    for (const [at, placed] of [
      ["/storage", false],
      ["/sell-where", true],
    ] as const) {
      let show: (v: boolean) => void = () => undefined;
      const Page = () => {
        const [crisis, setCrisis] = React.useState(false);
        show = setCrisis;
        return h(
          "main",
          null,
          h(PagePurpose, placed ? { placed: true } : {}),
          crisis
            ? h(CrisisCard, { problem: problem("crisis", { crisis: null }) })
            : h("p", { "data-page": "" }, "the page"),
        );
      };
      const page = await mountRouted("mr", () => h(CrisisOnScreenScope, null, h(Page)), at, [at]);
      try {
        const main = page.container.querySelector("main");
        ok(main, `${at}: the page`);
        ok(
          main.firstElementChild?.getAttribute("data-testid") === "page-purpose",
          `${at}: the band first, with no crisis`,
        );
        await act(async () => show(true));
        await settle();
        ok(
          main.firstElementChild?.hasAttribute("data-crisis"),
          `${at}: the crisis card first: ${main.innerHTML.slice(0, 160)}`,
        );
        assert.equal(
          main.querySelectorAll('[data-testid="page-purpose"]').length,
          0,
          `${at}: no band while the card shows`,
        );
        await act(async () => show(false));
        await settle();
        ok(
          main.firstElementChild?.getAttribute("data-testid") === "page-purpose",
          `${at}: the band back once the card goes`,
        );
      } finally {
        await page.unmount();
      }
    }
  });

  // ================================================================================ P: every page says what it is for

  test("P1 every route of her route tree has its line once, in one table: its family of the closed list, its purpose in en, mr and hi, each one sentence, mr and hi in Devanagari with no English word and marked as machine drafts for D10; no entry names a route she does not have", async () => {
    const { PAGE_PURPOSES, FAMILIES } = await import("../src/lib/page-purpose");
    const ids = routeIds().filter((id) => id !== "__root__");
    ok(ids.length >= 25, `her routes (${ids.length})`);
    const listed = PAGE_PURPOSES.map((p) => p.route);
    assert.deepEqual([...listed].sort(), [...ids].sort(), "each route once, and nothing else");
    assert.deepEqual(
      Object.keys(FAMILIES).sort(),
      Object.keys(FAMILY_ACCENTS).sort(),
      "the closed list of families",
    );
    for (const [family, name] of Object.entries(FAMILIES))
      for (const lang of LANGS) {
        const said = name[lang];
        ok(said, `${family}: named in ${lang}`);
        if (lang !== "en")
          ok(DEVANAGARI.test(said) && !LATIN.test(said), `${family} ${lang}: ${said}`);
      }
    for (const p of PAGE_PURPOSES) {
      ok(
        p.family === "by_service" || p.family in FAMILIES,
        `${p.route}: a family of the list (${p.family})`,
      );
      assert.equal(p.draft, "D10", `${p.route}: mr and hi marked as machine drafts for D10`);
      for (const lang of LANGS) {
        const said = p[lang];
        ok(said && said.length > 20, `${p.route} ${lang}: a line`);
        ok(/[.।]$/.test(said), `${p.route} ${lang}: one sentence, ended: ${said}`);
        ok(!/[.।!?]\s/.test(said.slice(0, -1)), `${p.route} ${lang}: one sentence only: ${said}`);
        if (lang !== "en")
          ok(
            DEVANAGARI.test(said) && !LATIN.test(said),
            `${p.route} ${lang}: no English word: ${said}`,
          );
      }
    }
  });

  test("P2 her root draws the line once, at the top of the page (inside her main region, before the page), in her language with its family's band and name beside its mark; a page that places its own band (her landing after its one main action, where to sell after its decision: D2's check, D2-1 and D2-6) draws it once in its own file and the root's steps aside; /advice/$service's family is its service's", async () => {
    const rootFile = read("src/routes/__root.tsx").replace(/\r/g, "");
    const main = /<main[^>]*>([\s\S]*?)<\/main>/.exec(rootFile)?.[1] ?? "";
    ok(
      main.indexOf("<PagePurpose />") >= 0 &&
        main.indexOf("<PagePurpose />") < main.indexOf("<Outlet />"),
      "drawn in main, before the page",
    );
    ok(/<CrisisOnScreenScope>/.test(rootFile), "her root knows when a crisis card shows");
    const { PAGE_PURPOSES, FAMILIES, purposeOf } = await import("../src/lib/page-purpose");
    const { PagePurpose } = await import("../src/components/farm/PagePurpose");
    // the pages that place their own band, each drawing it once in its own file
    const placing = PAGE_PURPOSES.filter((p) => (p as { drawnByPage?: boolean }).drawnByPage)
      .map((p) => p.route)
      .sort();
    assert.deepEqual(
      placing,
      ["/", "/sell-where"],
      "her landing and where to sell place their own band",
    );
    const files = routeFiles();
    for (const route of placing) {
      const source = codeOf(read(files.get(route) ?? "?").replace(/\r/g, ""));
      assert.equal(
        [...source.matchAll(/<PagePurpose placed \/>/g)].length,
        1,
        `${route}: its page draws its band once`,
      );
    }
    for (const lang of LANGS)
      for (const [at, paths, family] of [
        ["/", ["/"], "app"],
        ["/sell-where", ["/sell-where"], "selling"],
        ["/storage", ["/storage"], "storage"],
        ["/payments", ["/payments"], "money"],
        ["/advice/market", ["/advice/$service"], "selling"],
        ["/advice/water", ["/advice/$service"], "water"],
        ["/advice/weather", ["/advice/$service"], "weather"],
        ["/advice/crop", ["/advice/$service"], "plant"],
        ["/advice/storage", ["/advice/$service"], "storage"],
        ["/about", ["/about"], "app"],
      ] as const) {
        const byPage = placing.includes(paths[0]);
        // the root's band: drawn, or stepped aside for the page's own
        const root = await mountRouted(lang, () => h(PagePurpose), at, [...paths]);
        try {
          assert.equal(
            root.container.querySelectorAll('[data-testid="page-purpose"]').length,
            byPage ? 0 : 1,
            `${lang} ${at}: the root's band ${byPage ? "steps aside for the page's own" : "drawn"}`,
          );
        } finally {
          await root.unmount();
        }
        const page = await mountRouted(
          lang,
          () => h(PagePurpose, byPage ? { placed: true } : {}),
          at,
          [...paths],
        );
        try {
          const band = page.container.querySelectorAll('[data-testid="page-purpose"]');
          assert.equal(band.length, 1, `${lang} ${at}: one band`);
          const b = band[0]!;
          assert.equal(b.getAttribute("data-family"), family, `${lang} ${at}: its family`);
          const entry = PAGE_PURPOSES.find((p) => p.route === paths[0])!;
          const line = b.querySelector('[data-testid="page-purpose-line"]');
          assert.equal(line?.textContent, entry[lang], `${lang} ${at}: its line`);
          assert.equal(line?.getAttribute("lang"), lang, `${lang} ${at}: said in her language`);
          const name = b.querySelector('[data-testid="page-family"]');
          ok(
            name?.textContent?.includes(FAMILIES[family][lang]),
            `${lang} ${at}: the family's name beside its mark`,
          );
          ok(name?.querySelector("[data-family-mark]"), `${lang} ${at}: the mark`);
        } finally {
          await page.unmount();
        }
      }
    assert.equal(
      purposeOf("/advice/$service", "en", { service: "rice" })?.family,
      "app",
      "an unknown service: the app's own family",
    );
  });

  test("P3 each line says what its page is for in words its page's own first line does not: under a third of the line's content words again (D1-6; D2's check, D2-7, read where to sell's band against its lead at 0.42 as the same thing said), read against every route's own heading and lead, named here; a route with none named fails", async () => {
    const { PAGE_PURPOSES } = await import("../src/lib/page-purpose");
    // each route's own first words: a key of her words, every key under a prefix (a heading by its kind), a markdown page's
    // heading and first paragraph, or words its file writes outside her words; a heading that is her own data (her crop's
    // name, her question's topic) has nothing fixed to say again
    const own: Record<string, string[]> = {
      "/": ["app.tagline", "home.lead", "home.what"],
      "/today": ["aiaic.today.title"],
      "/ask": ["ask.title", "ask.subtitle"],
      "/result": ["result.title", "result.for"],
      "/advice/$service": ["prefix:service."],
      "/review": ["review.title", "review.lead"],
      "/sell-where": [
        "aiaic.sellwhere.title",
        "aiaic.sellwhere.purpose",
        "aiaic.sellwhere.board.title_plain",
      ],
      "/storage": ["aiaic.store.title"],
      "/listings": ["nav.listings", "listing.manage.subtitle"],
      "/listing/new": ["listing.create.title", "listing.create.subtitle"],
      "/listing/$listingId": ["prefix:listing.status."],
      "/orders/": ["nav.orders", "order.list.subtitle"],
      "/orders/$orderId": ["text:Procurement Contract", "text:Listing Reference"],
      "/sharing": ["aiaic.share.title", "aiaic.share.sign_in"],
      "/payments": ["payments.title", "payments.subtitle"],
      "/help/": ["aiaic.help.title", "aiaic.help.intro"],
      "/help/$queryId": ["prefix:aiaic.help.topic.", "prefix:aiaic.help.status."],
      "/signin": ["aiaic.account.title_signin", "aiaic.account.intro_signin"],
      "/register": ["aiaic.account.title_register", "aiaic.account.intro_register"],
      "/about": ["md:about.md"],
      "/contact": ["md:contact.md"],
      "/pricing": ["md:pricing.md"],
      "/privacy": ["md:privacy.md"],
      "/refund-policy": ["md:refund.md"],
      "/terms": ["md:terms.md"],
    };
    const ids = routeIds().filter((id) => id !== "__root__");
    assert.deepEqual(
      ids.filter((id) => !own[id]?.length),
      [],
      "every route names its own heading and lead",
    );
    const files = routeFiles();
    const pages = sourceFiles()
      .filter((f) => !/[\\/]lib[\\/]i18n/.test(f))
      .map(textOf)
      .join("\n");
    const firstWords = (route: string, src: string): string[] => {
      if (src.startsWith("md:")) {
        const md = read(`src/content/policies/${src.slice(3)}`).replace(/\r/g, "");
        const head = /^# (.+)$/m.exec(md)?.[1] ?? "";
        const para =
          md
            .split(/\n\n+/)
            .map((p) => p.trim())
            .find((p) => p && !p.startsWith("#") && !p.startsWith("_")) ?? "";
        ok(head && para, `${route}: ${src} has its heading and first paragraph`);
        ok(
          read(files.get(route) ?? "?").includes(`policies/${src.slice(3)}?raw`),
          `${route}: drawn from ${src}`,
        );
        return [head, para];
      }
      if (src.startsWith("prefix:")) {
        const keys = Object.keys(DICTS.en).filter((k) => k.startsWith(src.slice(7)));
        ok(keys.length, `${route}: words under ${src}`);
        ok(pages.includes("`" + src.slice(7) + "${"), `${route}: ${src} drawn by its kind`);
        return keys.map((k) => DICTS.en[k]!);
      }
      if (src.startsWith("text:")) {
        ok(
          read(files.get(route) ?? "?").includes(src.slice(5)),
          `${route}: its file writes ${src}`,
        );
        return [src.slice(5)];
      }
      ok(DICTS.en[src], `${route}: ${src} is one of her words`);
      ok(pages.includes(`"${src}"`), `${route}: ${src} is drawn by a page`);
      return [DICTS.en[src]!];
    };
    const again: string[] = [];
    for (const [route, sources] of Object.entries(own)) {
      const p = PAGE_PURPOSES.find((e) => e.route === route);
      ok(p, `${route}: its line`);
      const mine = contentWords(p.en);
      for (const src of sources)
        for (const said of firstWords(route, src)) {
          const theirs = contentWords(said);
          const shared = [...mine].filter((w) => theirs.has(w));
          if (shared.length * 3 >= mine.size)
            again.push(
              `${route}: "${p.en}" says ${shared.length} of ${mine.size} of ${src} again (${shared.join(", ")})`,
            );
        }
    }
    assert.deepEqual(again, [], "no line says its page's own first line again");
  });

  // ================================================================================ H, B, M, N

  test("H1 her header says her app's whole name in mr, hi and en (push 5's walk saw 'AIAIC शे…' at 360 px): no ellipsis, cut or one-line hold on the name, its first word and the rest stacked on a phone, the small line under it from sm up only", async () => {
    const { TopNav } = await import("../src/components/farm/TopNav");
    for (const lang of LANGS) {
      const html = serverPage(h(TopNav), lang);
      const link = /<a [^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/a>/.exec(html);
      ok(link, `${lang}: the brand`);
      const name = words(lang, "app.name");
      assert.equal(link[1], name, `${lang}: its name, read aloud`);
      const text = link[2]!
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      ok(
        text.startsWith(name.split(" ")[0]!) &&
          text.replace(/\s+/g, " ").includes(name.split(" ").slice(1).join(" ")),
        `${lang}: the whole name on the screen: ${text}`,
      );
      for (const cls of [
        "truncate",
        "text-ellipsis",
        "overflow-hidden",
        "whitespace-nowrap",
        "line-clamp-",
      ])
        ok(!link[0].includes(cls) && !link[2]!.includes(cls), `${lang}: no ${cls} on the name`);
      ok(
        /data-testid="brand-first"[^>]*class="[^"]*\bblock\b[^"]*\bsm:inline\b/.test(link[2]!),
        `${lang}: the first word on its own line on a phone`,
      );
      ok(
        /data-testid="brand-sub"[^>]*class="[^"]*\bhidden\b[^"]*\bsm:block\b/.test(link[2]!),
        `${lang}: the small line from sm up`,
      );
    }
  });

  test("B1 the price board on /sell-where is the turmeric sign: AIAIC's verdict and the mandi's price on turmeric in soil, the price the largest thing on the screen in tabular figures, its sentence whole around it; the one main action turmeric, the storage answer the second action in neel (en, mr, hi)", async () => {
    const { sellWhereShown } = await import("../src/lib/aiaic-sell");
    const { SellWhereAnswer } = await import("../src/components/farm/aiaic/sell/SellWhereAnswer");
    for (const lang of LANGS) {
      const rec = JSON.parse(
        fs.readFileSync(path.join(FIXTURES, `sell_where_her_onion_nashik_${lang}.json`), "utf-8"),
      ) as {
        _recorded: { request: Record<string, unknown> };
        answer: Record<string, any>;
      };
      const html = serverPage(
        h(SellWhereAnswer, {
          answer: sellWhereShown(rec.answer, lang),
          crop: String(rec._recorded.request["crop"]),
          region: String(rec._recorded.request["district"]),
          state: "mh",
        }),
        lang,
      );
      const sign = /<div [^>]*data-testid="sell-board-sign"[^>]*>/.exec(html)?.[0] ?? "";
      ok(
        /\bbg-turmeric\b/.test(sign) && /\btext-soil\b/.test(sign),
        `${lang}: the sign is turmeric with soil letters: ${sign}`,
      );
      const signPart = html.slice(
        html.indexOf('data-testid="sell-board-sign"'),
        html.indexOf('data-testid="sell-board-sure"'),
      );
      ok(signPart.includes('data-testid="sell-verdict"'), `${lang}: AIAIC's verdict on the sign`);
      const chosen = (rec.answer["short_list"]["rows"] as Record<string, any>[]).find(
        (r) => r["is_aiaic_choice"],
      )!;
      const figure = /<span [^>]*data-testid="sell-board-figure"[^>]*>([^<]*)<\/span>/.exec(
        signPart,
      );
      ok(figure, `${lang}: the price's figure on the sign`);
      ok(
        figure[1]!.replace(/[^0-9]/g, "") === String(Math.round(Number(chosen["price_per_q"]))),
        `${lang}: AIAIC's price: ${figure[1]}`,
      );
      ok(
        /\btabular-nums\b/.test(figure[0]) && /\btext-\[4rem\]/.test(figure[0]),
        `${lang}: tabular figures, 4 rem`,
      );
      const sizes = [...html.matchAll(/\btext-\[(\d+(?:\.\d+)?)rem\]|\btext-(\dxl)\b/g)].map((m) =>
        m[1] ? Number(m[1]) : ({ "2xl": 1.75, "3xl": 2, "4xl": 2.5, "5xl": 3 }[m[2]!] ?? 0),
      );
      ok(
        sizes.every((s) => s <= 4),
        `${lang}: nothing larger than the price`,
      );
      const sentence = words(lang, "aiaic.sellwhere.board.price").replace("{price}", figure[1]!);
      const said =
        /data-testid="sell-board-price"[^>]*>([\s\S]*?)<\/p>/
          .exec(signPart)?.[1]
          ?.replace(/<[^>]+>/g, "") ?? "";
      assert.equal(
        said.replace(/\s+/g, " ").trim(),
        sentence.replace(/\s+/g, " ").trim(),
        `${lang}: its sentence whole`,
      );
      const main = /<a [^>]*data-testid="sell-list-crop"[^>]*>/.exec(html)?.[0] ?? "";
      ok(
        /\bbg-turmeric\b/.test(main) &&
          /\btext-soil\b/.test(main) &&
          main.includes('data-primary="true"'),
        `${lang}: the main action turmeric: ${main}`,
      );
      const second = /<a [^>]*data-testid="sell-store-instead"[^>]*>/.exec(html)?.[0] ?? "";
      ok(
        /\bborder-primary\b/.test(second) && /\btext-primary\b/.test(second),
        `${lang}: the second action neel: ${second}`,
      );
    }
  });

  test("M1 every main action of hers is turmeric with soil letters and a soil edge, and a page has one: each element marked data-primary in her source", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx$/.test(e.name)) files.push(p);
      }
    };
    walk(SRC);
    const marked: string[] = [];
    const wrong: string[] = [];
    for (const f of files) {
      const text = fs.readFileSync(f, "utf-8").replace(/\r/g, "");
      for (const m of text.matchAll(/data-primary="true"[\s\S]{0,600}?className="([^"]*)"/g)) {
        marked.push(path.relative(SRC, f));
        if (
          !/\bbg-turmeric\b/.test(m[1]!) ||
          !/\btext-soil\b/.test(m[1]!) ||
          !/\bborder-soil\b/.test(m[1]!)
        )
          wrong.push(`${path.relative(SRC, f)}: ${m[1]}`);
      }
    }
    assert.deepEqual(wrong, [], "turmeric, soil letters, soil edge");
    for (const page of [
      "components/farm/aiaic/sell/SellWhereAnswer.tsx",
      "routes/signin.tsx",
      "routes/index.tsx",
      "routes/ask.tsx",
    ])
      ok(marked.includes(path.join(...page.split("/"))), `${page}: its main action marked`);
  });

  test("N1 the bottom menu's words are whole (push 5's walk saw 'ऑर्डर्स आणि ...' cut at 360 px): no ellipsis on a menu word, each may take two lines, centred under its pictogram", () => {
    const nav = read("src/components/farm/BottomNav.tsx").replace(/\r/g, "");
    const labels = [...nav.matchAll(/<span className="([^"]*)">\s*\{t\("nav\./g)].map((m) => m[1]!);
    assert.equal(labels.length, 5, "the five words");
    for (const cls of labels) {
      ok(!/\btruncate\b|\btext-ellipsis\b|\bwhitespace-nowrap\b/.test(cls), `no cut: ${cls}`);
      ok(
        /\btext-center\b/.test(cls) && /\bleading-tight\b/.test(cls),
        `centred, two lines may stand: ${cls}`,
      );
    }
  });

  test("S1 her two menus are bands with plain rules, never a stack of boxed cards (the critique of D2's walk, DESIGN_PLAN_THEMES section 5): the landing's ways in and the signed-in page's tasks are each one ruled list, no row in a box of its own", () => {
    const rowIsBand = (where: string, cls: string) => {
      ok(!/\brounded(-[a-z0-9]+)?\b/.test(cls), `${where}: no row rounded into a card: ${cls}`);
      ok(!/\bborder-2\b|\bborder\b(?!-)/.test(cls), `${where}: no box drawn round a row: ${cls}`);
      ok(!/\bshadow(-[a-z0-9]+)?\b/.test(cls), `${where}: no shadow: ${cls}`);
    };
    const listIsRuled = (where: string, cls: string | undefined) => {
      ok(cls, `${where}: the list is drawn`);
      ok(
        /\bdivide-y-2\b/.test(cls) && /\bborder-y-2\b/.test(cls),
        `${where}: rules between and round the rows: ${cls}`,
      );
    };
    const home = read("src/routes/index.tsx").replace(/\r/g, "");
    listIsRuled("the landing", /className="([^"]*)"\s*data-testid="home-ways"/.exec(home)?.[1]);
    const from = home.indexOf('data-testid="home-ways"');
    const to = home.indexOf('aria-labelledby="disclaimer-heading"');
    for (const id of [
      "home-sell-where-link",
      "home-storage-link",
      "home-today-link",
      "home-photo-first",
    ]) {
      const m = new RegExp(`className="([^"]*)"[\\s\\S]{0,160}?data-testid="${id}"`).exec(home);
      ok(m, `the landing's ${id}`);
      ok(m.index > from && m.index < to, `${id} is a row of the one list`);
      rowIsBand(id, m[1]!);
    }
    const today = read("src/components/farm/aiaic/TodayHome.tsx").replace(/\r/g, "");
    listIsRuled(
      "her tasks",
      /<ul\s+className="([^"]*)"\s*data-testid="today-tasks"/.exec(today)?.[1],
    );
    const task = /const TASK =\s*"([^"]*)"/.exec(today);
    ok(task, "the task row's class");
    rowIsBand("a task", task[1]!);
    ok([...today.matchAll(/className=\{TASK\}/g)].length >= 6, "every task row is drawn with it");
  });

  // ============================================================ D2's check (25 Dec 2026): what it found, each held

  test("P4 her landing's line names only what her landing draws (D2's check, D2-2): each way in it names (`offers`) is drawn as a press of the landing, with AIAIC's photo switch on and with it off, and it names no photo check, a way drawn only while the switch is on", async () => {
    const { PAGE_PURPOSES } = await import("../src/lib/page-purpose");
    const entry = PAGE_PURPOSES.find((p) => p.route === "/") as
      ((typeof PAGE_PURPOSES)[number] & { offers?: string[] }) | undefined;
    ok(entry, "the landing's line");
    const offers = entry.offers ?? [];
    ok(offers.length > 0, "the line names the ways in it offers (`offers`)");
    // the photo check's own words in each language (plant.pf.open): never in the line
    const PHOTO: Record<Lang, RegExp> = { en: /photo/i, mr: /फोटो|फ़ोटो/, hi: /फ़ोटो|फोटो/ };
    for (const lang of LANGS)
      ok(!PHOTO[lang].test(entry[lang]), `${lang}: the line names no photo check: ${entry[lang]}`);
    const { Route } = await import("../src/routes/index");
    const Home = (Route as unknown as { options: { component: () => ReactElement } }).options
      .component;
    for (const on of [false, true])
      for (const lang of LANGS) {
        // AIAIC's answer to the photo switch, as her server reads it, already in the page's cache (nothing is asked)
        const client = new kit.query.QueryClient({
          defaultOptions: { queries: { retry: false, staleTime: Infinity } },
        });
        client.setQueryData(["plant-photo-first"], { enabled: on });
        const page = await mountRouted(
          lang,
          () => h(kit.query.QueryClientProvider, { client, children: h(Home) }),
          "/",
          ["/", "/ask", "/sell-where", "/storage", "/today", "/result"],
        );
        try {
          const at = `${lang}, the switch ${on ? "on" : "off"}`;
          ok(
            Boolean(page.container.querySelector('[data-testid="home-photo-first"]')) === on,
            `${at}: the photo check drawn only while the switch is on`,
          );
          const presses = [...page.container.querySelectorAll("a, button")].map((e) =>
            (e.textContent ?? "").replace(/\s+/g, " "),
          );
          for (const key of offers)
            ok(
              presses.some((p) => p.includes(words(lang, key))),
              `${at}: "${words(lang, key)}" (${key}) is a press of the landing`,
            );
        } finally {
          await page.unmount();
        }
      }
  });

  test("B2 where to sell opened on her answer draws its decision first, under her header (D2's check, D2-1): the board, then the page's band, its title and lead, her steps and the reasons; opened on a step, or once she has opened one, her steps first and the decision under them; the answer's two parts hold the board and the reasons apart, the whole answer as before", async () => {
    const { sellAnswerFirst, sellWhereShown } = (await import("../src/lib/aiaic-sell")) as {
      sellAnswerFirst?: (open: string | null, moved: boolean) => boolean;
      sellWhereShown: (a: unknown, lang: string) => unknown;
    };
    ok(typeof sellAnswerFirst === "function", "the page's rule, written once (`sellAnswerFirst`)");
    assert.equal(
      sellAnswerFirst("answer", false),
      true,
      "opened on her answer: the decision first",
    );
    assert.equal(sellAnswerFirst("answer", true), false, "she has opened a step: her steps first");
    for (const open of [null, "where", "crop", "quantity"])
      assert.equal(sellAnswerFirst(open, false), false, `${open}: her steps first`);
    const answerMod = (await import("../src/components/farm/aiaic/sell/SellWhereAnswer")) as Record<
      string,
      unknown
    >;
    const Order = answerMod["SellWhereOrder"] as
      ((p: Record<string, unknown>) => ReactElement) | undefined;
    ok(Order, "the page's order, drawn in one place (`SellWhereOrder`)");
    const part = (name: string) => h("i", { "data-part": name });
    for (const answerFirst of [true, false]) {
      const html = serverPage(
        h(Order, {
          answerFirst,
          band: part("band"),
          head: part("head"),
          steps: part("steps"),
          decision: part("decision"),
          reasons: part("reasons"),
        }),
        "en",
      );
      assert.deepEqual(
        [...html.matchAll(/data-part="(\w+)"/g)].map((m) => m[1]),
        answerFirst
          ? ["decision", "band", "head", "steps", "reasons"]
          : ["band", "head", "steps", "decision", "reasons"],
        `${answerFirst ? "opened on her answer" : "her steps"}: the order`,
      );
      // the band runs the page's whole width, as the root draws it: never inside the page's column
      const column = /<div class="mx-auto[^"]*"[^>]*>([\s\S]*?)<\/div>/g;
      for (const m of html.matchAll(column))
        ok(!m[1]!.includes('data-part="band"'), "the band outside the page's column");
    }
    // the page draws through it, its band its own, the rule its own
    const route = read("src/routes/sell-where.tsx").replace(/\r/g, "");
    ok(/<SellWhereOrder\b/.test(route), "the page draws in that order");
    ok(/answerFirst=\{sellAnswerFirst\(step, moved\)\}/.test(route), "by the rule");
    ok(
      /if \(step !== null && step !== "answer"\) setMoved\(true\)/.test(route),
      "a step she opens ends the answer's first place",
    );
    ok(/band=\{<PagePurpose placed \/>\}/.test(route), "its band its own");
    // the answer in two parts: the board alone, the reasons alone; the whole as before
    const { SellWhereAnswer } = answerMod as {
      SellWhereAnswer: (p: Record<string, unknown>) => ReactElement;
    };
    const rec = JSON.parse(
      fs.readFileSync(path.join(FIXTURES, "sell_where_her_onion_nashik_en.json"), "utf-8"),
    ) as { _recorded: { request: Record<string, unknown> }; answer: Record<string, unknown> };
    const props = {
      answer: sellWhereShown(rec.answer, "en"),
      crop: String(rec._recorded.request["crop"]),
      region: String(rec._recorded.request["district"]),
      state: "mh",
    };
    const has = (html: string, id: string) => html.includes(`data-testid="${id}"`);
    const decision = serverPage(h(SellWhereAnswer, { ...props, part: "decision" }), "en");
    ok(has(decision, "sell-board") && has(decision, "sell-answer"), "the decision: the board");
    ok(!has(decision, "sell-list") && !has(decision, "sell-details"), "the decision: no reasons");
    const reasons = serverPage(h(SellWhereAnswer, { ...props, part: "reasons" }), "en");
    ok(!has(reasons, "sell-board") && has(reasons, "sell-list"), "the reasons: no board");
    ok(has(reasons, "sell-details") && has(reasons, "sell-answer-reasons"), "the reasons whole");
    const whole = serverPage(h(SellWhereAnswer, props), "en");
    ok(
      whole.indexOf('data-testid="sell-board"') < whole.indexOf('data-testid="sell-list"') &&
        has(whole, "sell-details"),
      "the whole answer as before",
    );
  });

  test("Y1 no word of hers under 14 px (D2's check, D2-3): no Tailwind size under 14 px (`text-[Npx]`, `text-[Nrem]`, `text-[Nem]`) and no inline font size under 14 px anywhere in src, her kit's parts included; her error words 16 px or more; a chart that draws its own words only where named, with where its figures stand in her body size", () => {
    const small: string[] = [];
    const charts: string[] = [];
    const px = (n: string, unit: string) => Number(n) * (unit === "px" ? 1 : 16);
    for (const file of sourceFiles()) {
      const text = textOf(file);
      for (const m of text.matchAll(/\btext-\[(\d*\.?\d+)(px|rem|em)\]/g))
        if (px(m[1]!, m[2]!) < 14) small.push(`${where(file, text, m.index!)}: ${m[0]}`);
      for (const m of text.matchAll(/fontSize:\s*["']([^"']+)["']/g))
        for (const v of m[1]!.matchAll(/(\d*\.?\d+)(px|rem|em)/g))
          if (px(v[1]!, v[2]!) < 14) small.push(`${where(file, text, m.index!)}: ${m[0]}`);
      // a chart draws its own words in JSX: an SVG `<text>` or a `fontSize=` on one, never in a comment
      if (file.endsWith(".tsx") && /<text\b|\bfontSize=/.test(codeOf(text)))
        charts.push(path.relative(SRC, file).replaceAll("\\", "/"));
    }
    assert.deepEqual(small, [], "no word under 14 px");
    assert.deepEqual(
      charts.sort(),
      Object.keys(CHART_UNITS).sort(),
      "every chart that draws its own words is named (or its words raised)",
    );
    // her error words: 16 px or more (a status chip, `rounded-full`, and an icon's colour, `size-`, are not words of an error)
    const errors: string[] = [];
    for (const file of sourceFiles()) {
      const text = textOf(file);
      for (const { at, classes } of classLists(text)) {
        if (!classes.some((c) => c === "text-destructive" || c === "text-danger-foreground"))
          continue;
        if (classes.includes("rounded-full") || classes.some((c) => /^size-/.test(c))) continue;
        if (classes.includes("text-xs"))
          errors.push(`${where(file, text, at)}: ${classes.join(" ")}`);
      }
    }
    assert.deepEqual(errors, [], "her error words 16 px or more");
  });

  test("C1 every label on a fill under 7:1 is large text, 19 px bold or more, said in its own classes, with nothing smaller or faded inside it (D2's check, D2-8): white on chilli (6.37:1), soil on turmeric (6.81:1), limewash on sugarcane (5.06:1); the board's sign, whose words each carry their own size, the one panel named", () => {
    const has = (classes: string[], re: RegExp) => classes.some((c) => re.test(c));
    const FILLS: { fill: RegExp; label: RegExp; on: string }[] = [
      {
        fill: /^bg-(?:destructive|chilli|danger|warning)$/,
        label: /^text-(?:destructive-foreground|white)$/,
        on: "chilli",
      },
      { fill: /^bg-turmeric$/, label: /^text-soil$/, on: "turmeric" },
      {
        fill: /^bg-(?:sugarcane|success)$/,
        label: /^text-(?:white|limewash|primary-foreground|success-foreground)$/,
        on: "sugarcane",
      },
    ];
    const PX: Record<string, number> = {
      "text-xs": 14,
      "text-sm": 16,
      "text-base": 19,
      "text-lg": 21,
      "text-xl": 24,
    };
    /** The size its classes give a phone (her 16 px root), or null when they give none. */
    const sizeOf = (classes: string[]): number | null => {
      const base = classes.filter((c) => !c.includes(":"));
      for (const c of base) {
        if (c in PX) return PX[c]!;
        if (/^text-[2-9]xl$/.test(c)) return 28;
        const a = /^text-\[(\d*\.?\d+)(px|rem)\]$/.exec(c);
        if (a) return Number(a[1]) * (a[2] === "px" ? 1 : 16);
      }
      return null;
    };
    const large = (classes: string[]) => {
      const size = sizeOf(classes);
      const bold = classes.some((c) => /^font-(?:bold|extrabold|black)$/.test(c));
      return size !== null && (size >= 24 || (size >= 19 && bold));
    };
    const PANELS = ['data-testid="sell-board-sign"'];
    const short: string[] = [];
    let labels = 0;
    for (const file of sourceFiles(false)) {
      const text = textOf(file);
      for (const { at, classes } of classLists(text)) {
        const pair = FILLS.find((f) => has(classes, f.fill) && has(classes, f.label));
        if (!pair) continue;
        labels++;
        const el = elementAt(text, at);
        const opening = el.whole.slice(0, el.openEnd);
        const panel = PANELS.some((p) => opening.includes(p));
        const here = `${where(file, text, at)} (on ${pair.on})`;
        if (!panel && !large(classes))
          short.push(`${here}: ${sizeOf(classes) ?? "no size"} px: ${classes.join(" ")}`);
        // a size set inline would rule over the classes: none on a label on a fill
        const style = /style=\{(\w+)\}/.exec(opening)?.[1];
        if (/style=\{\{[^}]*fontSize/.test(opening)) short.push(`${here}: a font size set inline`);
        if (style) {
          const decl = new RegExp(`const ${style}\\b[^=]*=\\s*\\{([^}]*)\\}`).exec(text)?.[1] ?? "";
          const spreads = [...decl.matchAll(/\.\.\.(\w+)/g)].map((s) => s[1]!);
          const all = [
            decl,
            ...spreads.map(
              (s) => new RegExp(`const ${s}\\b[^=]*=\\s*\\{([^}]*)\\}`).exec(text)?.[1] ?? "",
            ),
          ].join(" ");
          if (/fontSize/.test(all)) short.push(`${here}: a font size set inline (${style})`);
        }
        // nothing smaller, and nothing faded, inside it (a word on its own ground, `bg-`, stands on that ground)
        for (const inner of classLists(el.whole.slice(el.openEnd))) {
          if (inner.classes.some((c) => /^bg-/.test(c))) continue;
          const size = sizeOf(inner.classes);
          if (size !== null && !large(inner.classes))
            short.push(`${here}: a ${size} px word inside: ${inner.classes.join(" ")}`);
          if (inner.classes.some((c) => /^opacity-\d+$/.test(c) && c !== "opacity-100"))
            short.push(`${here}: a faded word inside: ${inner.classes.join(" ")}`);
        }
      }
    }
    ok(labels >= 20, `her labels on a fill, found (${labels})`);
    assert.deepEqual(short, [], "every label on a fill under 7:1 is large");
  });

  test("A1 no arrow after a button's or a link's words (D2's check, D2-9; DESIGN_PLAN_THEMES section 5: arrows on buttons, none, buttons say what happens; the portal's rule, its look's T3): no right-pointing arrow or chevron drawn in her pages, a back arrow kept, an arrow between flow steps only when named so; her kit's parts that draw one are drawn by no page of hers", () => {
    const RIGHT =
      /<(ArrowRight|ArrowUpRight|MoveRight|ArrowRightCircle|CircleArrowRight|ArrowBigRight|ChevronRight|ChevronsRight)\b/g;
    const found: string[] = [];
    const kitParts = new Set<string>();
    for (const file of sourceFiles()) {
      const text = textOf(file);
      for (const m of text.matchAll(RIGHT)) {
        // the portal's one exception: a named arrow between a flow's steps, drawn only before the last
        const before = text.slice(Math.max(0, m.index! - 80), m.index);
        if (/\{\s*\w+\s*<\s*[\w.]+\.length\s*-\s*1\s*&&\s*\(?\s*$/.test(before)) continue;
        if (isKitPart(file)) kitParts.add(path.basename(file).replace(/\.tsx?$/, ""));
        else found.push(`${where(file, text, m.index!)}: ${m[0]}`);
      }
    }
    assert.deepEqual(found, [], "no arrow after a button's or a link's words");
    const drawn: string[] = [];
    for (const file of sourceFiles(false))
      for (const k of kitParts)
        if (textOf(file).includes(`@/components/ui/${k}"`))
          drawn.push(`${path.relative(SRC, file)} draws ui/${k}`);
    assert.deepEqual(drawn, [], "her kit's arrow-drawing parts are drawn by no page");
  });

  test("W1 the English words her Marathi and Hindi lines spell in Devanagari (the Latin-letter rule, P1, cannot see them) are each listed for D10's readers with a plain Marathi and Hindi choice, or recorded as a borrowing kept and why (D2's check, D2-10); every listed word still used", async () => {
    const mod = (await import("../src/lib/page-purpose")) as Record<string, unknown>;
    const { PAGE_PURPOSES, FAMILIES } = mod as {
      PAGE_PURPOSES: { route: string; mr: string; hi: string }[];
      FAMILIES: Record<string, Record<Lang, string>>;
    };
    const listed = mod["BORROWED_WORDS"] as
      | { en: string; spelled: string[]; plain: { mr: string; hi: string }; keep?: string }[]
      | undefined;
    ok(Array.isArray(listed) && listed.length, "the list (`BORROWED_WORDS`)");
    for (const b of listed) {
      ok(b.en && b.spelled.length, `${b.en}: its English and its spellings`);
      ok(
        b.plain.mr && b.plain.hi && DEVANAGARI.test(b.plain.mr) && DEVANAGARI.test(b.plain.hi),
        `${b.en}: a plain Marathi and Hindi choice`,
      );
      ok(!LATIN.test(b.plain.mr) && !LATIN.test(b.plain.hi), `${b.en}: no English in the choices`);
    }
    // English words spelled in Devanagari that her lines may use (a closed lexicon: a word outside it is D10's readers'
    // to find, every line read by them)
    const LEXICON =
      "ॲप ऐप टीम साइन पासवर्ड ऑर्डर फोन फ़ोन बँक बैंक गारंटी फोटो फ़ोटो लिंक पेज मोबाईल मोबाइल स्क्रीन बटण बटन ऑफर ऑफर्स लिस्टिंग पेमेंट अकाउंट डेटा डाटा ॲडमिन एडमिन लॉगिन लॉग पोर्टल टॅब टैब सर्व्हर सर्वर ब्राउझर ब्राउज़र स्विच लॉट टेनंट टेनेंट".split(
        " ",
      );
    const texts = [
      ...PAGE_PURPOSES.flatMap((p) => [p.mr, p.hi]),
      ...Object.values(FAMILIES).flatMap((f) => [f.mr, f.hi]),
    ];
    const wordsOf = (s: string) => s.split(/[\s,.:;।()]+/).filter(Boolean);
    const used = new Set(texts.flatMap(wordsOf));
    const spelled = new Set(listed.flatMap((b) => b.spelled));
    const unlisted = LEXICON.filter(
      (w) => !spelled.has(w) && texts.some((t) => wordsOf(t).some((x) => x.startsWith(w))),
    );
    assert.deepEqual(unlisted, [], "every borrowed word her lines use is listed");
    for (const b of listed)
      ok(
        b.spelled.some((s) => [...used].some((x) => x.startsWith(s))),
        `${b.en}: still used in her lines`,
      );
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
    const kit = await loadKit();
    suite(kit, window);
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
