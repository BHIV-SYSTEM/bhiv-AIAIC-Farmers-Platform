/**
 * HER FIRST SCREEN, ON A PHONE'S OWN SCREEN (push D2's check, D2-1 and D2-6, 25 Dec 2026): the decision first, and the
 * one main action clear of her bottom menu, measured in headless Chrome at a phone's own viewport (a phone's real height,
 * never an 800 px frame): 360 x 640, 360 x 740 and 390 x 844, in Marathi, Hindi and English, on a fresh phone.
 *
 * - F1 her landing: the one main action (`data-primary`) stands above her fixed bottom menu (its bottom above the menu's
 *   top), and the point at its centre is the action, never the menu (a thumb there presses the action). The page's own
 *   comment keeps the Crowe rule: "Get my advice" stays where it was on a 360 x 640 phone.
 * - F2 where to sell, opened on her answer (her district and crop in the address, as her landing's and the answer at a
 *   glance's links open it): the turmeric board's top, and its price, stand above the bottom menu's top.
 *
 * Needs the app running against an AIAIC API that answers where to sell for the address below (no sign-in, nothing is
 * written to AIAIC), as her other browser checks do:
 *   ANNAPOORNA_URL=http://127.0.0.1:5180 npx tsx tests/verify_first_screen_on_a_phone.ts
 * AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file; FIRST_SCREEN_SHOTS=<folder> keeps each first screen as a PNG;
 * FIRST_SCREEN_LANGS=mr,hi and FIRST_SCREEN_SIZES=360x640 run a part (a low-memory machine runs it in parts);
 * SELL_WHERE_ADDRESS names another answer to open. Every request to another address than the app's own is refused by
 * the browser and counted; a case that met one says so.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME =
  process.env["CHROME_PATH"] ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE = (process.env["ANNAPOORNA_URL"] ?? "http://127.0.0.1:5180").replace(/\/$/, "");
const PORT = Number(process.env["CDP_PORT"] ?? 9336);
const SELL_WHERE =
  process.env["SELL_WHERE_ADDRESS"] ??
  "/sell-where?state=mh&region=nashik&crop=onion&taluka=Niphad";
const SHOTS = process.env["FIRST_SCREEN_SHOTS"] ?? "";
const SUITE = "verify_first_screen_on_a_phone";

type Lang = "mr" | "hi" | "en";
type Size = { width: number; height: number };
const ALL_LANGS: Lang[] = ["mr", "hi", "en"];
const ALL_SIZES: Size[] = [
  { width: 360, height: 640 },
  { width: 360, height: 740 },
  { width: 390, height: 844 },
];
const pick = <T>(all: T[], env: string | undefined, key: (t: T) => string) => {
  const want = (env ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return want.length ? all.filter((t) => want.includes(key(t))) : all;
};
const LANGS = pick(ALL_LANGS, process.env["FIRST_SCREEN_LANGS"], (l) => l);
const SIZES = pick(ALL_SIZES, process.env["FIRST_SCREEN_SIZES"], (s) => `${s.width}x${s.height}`);

type Json = Record<string, any>;

class Page {
  private next = 1;
  private waiting = new Map<number, (v: Json) => void>();
  private listeners: ((method: string, params: Json) => void)[] = [];
  private constructor(private ws: WebSocket) {
    ws.onmessage = (event) => {
      const m = JSON.parse(String(event.data)) as Json;
      if (m["id"]) {
        this.waiting.get(m["id"])?.(m["error"] ? { error: m["error"] } : m["result"]);
        this.waiting.delete(m["id"]);
      } else for (const l of this.listeners) l(m["method"], m["params"]);
    };
  }
  static open(url: string): Promise<Page> {
    const ws = new WebSocket(url);
    return new Promise((resolve, reject) => {
      ws.onopen = () => resolve(new Page(ws));
      ws.onerror = reject;
    });
  }
  send(method: string, params: Json = {}): Promise<Json> {
    const id = this.next++;
    return new Promise((resolve) => {
      this.waiting.set(id, resolve);
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(listener: (method: string, params: Json) => void) {
    this.listeners.push(listener);
  }
  async js<T>(expression: string): Promise<T> {
    const r = await this.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (r["exceptionDetails"]) throw new Error(JSON.stringify(r["exceptionDetails"]).slice(0, 400));
    return r["result"]["value"] as T;
  }
  close() {
    this.ws.close();
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function until<T>(page: Page, what: string, expression: string, ms = 45000): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const got = await page.js<T>(expression);
    if (got) return got;
    if (Date.now() > end) throw new Error(`waited ${ms} ms for ${what}`);
    await sleep(150);
  }
}

/** A phone of the size, in her language, fresh (no farm kept on it), every other address refused. */
async function openPhone(lang: Lang, size: Size, refused: string[]): Promise<Page> {
  const made = (await (
    await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })
  ).json()) as Json;
  const page = await Page.open(made["webSocketDebuggerUrl"]);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", {
    width: size.width,
    height: size.height,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await page.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  await page.send("Page.addScriptToEvaluateOnNewDocument", {
    source: `try { if (location.origin === ${JSON.stringify(BASE)}) { localStorage.removeItem("aiaic.farm"); localStorage.setItem("aiaic.lang", ${JSON.stringify(lang)}); } } catch (e) {}`,
  });
  await page.send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  page.on((method, params) => {
    if (method !== "Fetch.requestPaused") return;
    const url = String(params["request"]["url"]);
    if (url.startsWith(BASE + "/") || url === BASE)
      void page.send("Fetch.continueRequest", { requestId: params["requestId"] });
    else {
      refused.push(new URL(url).host);
      void page.send("Fetch.failRequest", {
        requestId: params["requestId"],
        errorReason: "BlockedByClient",
      });
    }
  });
  return page;
}

/** Her page hydrated in her language: React has taken over the element (her kept language is read only after hydration, so
 *  the server's first paint is English) and the root element names her language. */
async function hydrated(page: Page, selector: string, lang: Lang) {
  await until(
    page,
    `the page hydrated in ${lang}`,
    `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      return !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber")) && document.documentElement.lang === ${JSON.stringify(lang)};
    })()`,
    60000,
  );
}

/** The page drawn and still: her faces swapped in, two readings of its height alike 600 ms apart. */
async function settle(page: Page) {
  await until(page, "the page to load", `document.readyState === "complete"`);
  await page.js(`document.fonts ? document.fonts.ready.then(() => true) : true`);
  let last = -1;
  for (let i = 0; i < 20; i++) {
    const h = await page.js<number>(`document.documentElement.scrollHeight`);
    if (h === last) break;
    last = h;
    await sleep(600);
  }
}

/** Her fixed bottom menu's top (the screen's bottom if none is drawn). */
const MENU_TOP = `(() => {
  const vh = window.innerHeight;
  const nav = [...document.querySelectorAll("nav")].find((n) => getComputedStyle(n).position === "fixed" && n.getBoundingClientRect().bottom >= vh - 1);
  return nav ? nav.getBoundingClientRect().top : vh;
})()`;

async function shoot(page: Page, name: string) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  const shot = await page.send("Page.captureScreenshot", { format: "png" });
  if (shot["data"])
    fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(shot["data"], "base64"));
}

type Result = { name: string; ok: boolean; ms: number; error?: string; seen?: Json };
const results: Result[] = [];

async function run(name: string, body: () => Promise<{ ok: boolean; why: string; seen: Json }>) {
  const t0 = Date.now();
  try {
    const r = await body();
    results.push({
      name,
      ok: r.ok,
      ms: Date.now() - t0,
      seen: r.seen,
      ...(r.ok ? {} : { error: r.why }),
    });
    console.log(`${r.ok ? "PASS" : "FAIL"} ${name}: ${r.why}`);
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    results.push({ name, ok: false, ms: Date.now() - t0, error });
    console.log(`FAIL ${name}: ${error}`);
  }
}

async function landing(lang: Lang, size: Size) {
  const refused: string[] = [];
  const page = await openPhone(lang, size, refused);
  try {
    await page.send("Page.navigate", { url: `${BASE}/` });
    await until(page, "her landing", `!!document.querySelector('[data-testid="home-ways"]')`);
    await hydrated(page, '[data-testid="home-ways"]', lang);
    await settle(page);
    const seen = await page.js<Json>(`(() => {
      const menuTop = ${MENU_TOP};
      const a = document.querySelector('[data-primary="true"]');
      if (!a) return { found: false, menuTop };
      const r = a.getBoundingClientRect();
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { found: true, menuTop: Math.round(menuTop), top: Math.round(r.top), bottom: Math.round(r.bottom),
        text: (a.textContent || "").trim().slice(0, 60), centreIsTheAction: !!at && a.contains(at),
        centreIs: at ? at.tagName.toLowerCase() + (at.closest("nav") ? " in the menu" : "") : null,
        scrollY: window.scrollY };
    })()`);
    await shoot(page, `landing_${lang}_${size.width}x${size.height}`);
    if (!seen["found"]) return { ok: false, why: "no main action drawn", seen };
    const ok =
      seen["bottom"] <= seen["menuTop"] && seen["centreIsTheAction"] === true && !refused.length;
    return {
      ok,
      why: `"${seen["text"]}" at ${seen["top"]}-${seen["bottom"]}, the menu from ${seen["menuTop"]}; the point at its centre: ${seen["centreIsTheAction"] ? "the action" : seen["centreIs"]}${refused.length ? `; refused: ${[...new Set(refused)].join(", ")}` : ""}`,
      seen: { ...seen, refused: [...new Set(refused)] },
    };
  } finally {
    page.close();
  }
}

async function sellWhere(lang: Lang, size: Size) {
  const refused: string[] = [];
  const page = await openPhone(lang, size, refused);
  try {
    await page.send("Page.navigate", { url: `${BASE}${SELL_WHERE}` });
    const drawn = await until<string>(
      page,
      "her answer (is AIAIC answering where to sell?)",
      `(() => {
        if (document.querySelector('[data-testid="sell-board-sign"]')) return "board";
        for (const id of ["sell-none", "sell-failed", "sell-empty"]) if (document.querySelector('[data-testid="' + id + '"]')) return id;
        if (document.querySelector("[data-crisis]")) return "crisis";
        return "";
      })()`,
      60000,
    );
    if (drawn !== "board")
      return { ok: false, why: `no board: AIAIC's answer drew ${drawn}`, seen: { drawn } };
    await hydrated(page, '[data-testid="sell-board-sign"]', lang);
    await settle(page);
    const seen = await page.js<Json>(`(() => {
      const menuTop = ${MENU_TOP};
      const sign = document.querySelector('[data-testid="sell-board-sign"]').getBoundingClientRect();
      const fig = document.querySelector('[data-testid="sell-board-figure"]');
      const f = fig ? fig.getBoundingClientRect() : null;
      const header = document.querySelector("header");
      return { menuTop: Math.round(menuTop), signTop: Math.round(sign.top), signBottom: Math.round(sign.bottom),
        figureTop: f ? Math.round(f.top) : null, figureBottom: f ? Math.round(f.bottom) : null,
        figure: fig ? fig.textContent.trim() : null, headerBottom: header ? Math.round(header.getBoundingClientRect().bottom) : null,
        scrollY: window.scrollY };
    })()`);
    await shoot(page, `sellwhere_${lang}_${size.width}x${size.height}`);
    const ok =
      seen["signTop"] < seen["menuTop"] &&
      seen["figureBottom"] !== null &&
      seen["figureBottom"] <= seen["menuTop"] &&
      !refused.length;
    return {
      ok,
      why: `the board from ${seen["signTop"]} (header to ${seen["headerBottom"]}), its price ${seen["figure"]} at ${seen["figureTop"]}-${seen["figureBottom"]}, the menu from ${seen["menuTop"]}${refused.length ? `; refused: ${[...new Set(refused)].join(", ")}` : ""}`,
      seen: { ...seen, refused: [...new Set(refused)] },
    };
  } finally {
    page.close();
  }
}

function writeJunit(started: number) {
  const junit = process.env["AIAIC_TEST_JUNIT"];
  if (!junit) return;
  const failed = results.filter((r) => !r.ok).length;
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const cases = results
    .map(
      (r) =>
        `  <testcase classname="${SUITE}" name="${esc(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
        (r.ok ? "" : `<failure message="failed">${esc(r.error ?? "")}</failure>`) +
        `<system-out>${esc(JSON.stringify(r.seen ?? {}))}</system-out></testcase>`,
    )
    .join("\n");
  fs.writeFileSync(
    junit,
    `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="${SUITE}" tests="${results.length}" failures="${failed}" errors="0" skipped="0" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
    "utf-8",
  );
}

async function main() {
  const started = Date.now();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "aiaic_first_screen_"));
  const chrome = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${profile}`,
      "--disable-gpu",
      "--no-first-run",
      "--disable-background-networking",
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let code = 1;
  try {
    let version: Json | null = null;
    for (let i = 0; i < 50 && !version; i++) {
      await sleep(200);
      version = await fetch(`http://127.0.0.1:${PORT}/json/version`)
        .then((r) => r.json() as Promise<Json>)
        .catch(() => null);
    }
    if (!version) throw new Error("Chrome did not answer");
    for (const lang of LANGS)
      for (const size of SIZES) {
        const at = `${lang} ${size.width}x${size.height}`;
        await run(
          `F1 ${at}: her landing's one main action stands clear of the bottom menu (its bottom above the menu's top, the point at its centre the action)`,
          () => landing(lang, size),
        );
        await run(
          `F2 ${at}: where to sell, opened on her answer: the board's top and its price stand above the bottom menu's top`,
          () => sellWhere(lang, size),
        );
      }
    const failed = results.filter((r) => !r.ok).length;
    console.log(`\n${results.length - failed} passed, ${failed} failed, of ${results.length}`);
    code = failed ? 1 : 0;
  } catch (e) {
    console.log(`FAIL the check stopped: ${e instanceof Error ? e.message : String(e)}`);
    results.push({ name: "the check runs: Chrome answers", ok: false, ms: 0, error: String(e) });
  } finally {
    writeJunit(started);
    chrome.kill();
    await sleep(600);
    try {
      fs.rmSync(profile, { recursive: true, force: true });
    } catch {
      /* Chrome may hold a file for a moment: a temp folder */
    }
  }
  process.exit(code);
}

void main();
