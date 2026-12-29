/**
 * PAYING A WAREHOUSE'S OWN FEE THROUGH AIAIC, FROM HER STORAGE ANSWER, AND HER RECORD (push 10, 28 Dec 2026; AIAIC's
 * contract 17af; the brief: "her side in Annapoorna (the storage answer's 'pay the warehouse' step, her receipt)", every
 * money step behind the owner's switch, off; "practice: no money moves" said on every screen; her explicit and informed
 * consent before any money of hers could move).
 *
 * Run:  npx tsx tests/aiaic_warehouse_pay_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=WP1,WP5 runs only the tests whose names start so; AIAIC_CHECKOUT=<an AIAIC checkout> also holds
 *       her copies to AIAIC's committed recordings by blob id)
 *
 * - WP1 AIAIC'S RECORDINGS, NEVER WRITTEN BY HAND: AIAIC's 15 answers to her four routes, recorded from AIAIC's real
 *   routes on a *_test database by AIAIC's own recorder (`reports/handover_tools/record_warehouse_pay_answers.py`,
 *   push 10) and committed at `aiaic-frontend/src/test/recorded_warehouse_pay/`: a practice farmer's warehouses with and
 *   without a sum, her press, her press again for a held one, her press without consent, her bag payment, her words, her
 *   records; a real farmer refused while the switch is off and while it is on before the go-live items. Her copies are
 *   those bytes: each held to the sha256 below, and, given AIAIC's checkout, to AIAIC's committed blob.
 * - WP2 her server reads AIAIC's answers field by field: no English sentence of AIAIC's, no trace, no id of another
 *   account; a refusal keeps its code, her held payment and AIAIC's current notice only.
 * - WP3 her words in en, mr and hi: every key in each language with the same slots; mr and hi hold no Latin word but
 *   AIAIC's name (machine drafts for a native reader, D10, marked so); no blame or fear word; her quoted buttons are her
 *   buttons' own words and AIAIC's notice's.
 * - WP4 her press and her words send only what their validators let through: `agreed` only `true`, the notice's
 *   version and the language read, a problem's kind from AIAIC's list, nothing else.
 * - WP5-WP9 the step on her storage answer (`WarehousePayStep`, the real component, in jsdom under React's `act`), in
 *   each language: practice said first; the warehouses with their own fees; the quantity from her answer above where it
 *   charges by the quintal, whole bags asked where it charges by the bag; the months; AIAIC's notice and her tick (no
 *   tick, no way on); the check with AIAIC's sum and every part; one press, one request; her record after; a real
 *   account told AIAIC takes no warehouse money yet, with no press; AIAIC's refusals said in her words; words typed in
 *   her box read for distress first.
 * - WP10-WP12 her record and her words on it, her Payments page's "Paid to warehouses", a guest shown nothing; every rupee
 *   figure on her screens is AIAIC's; display after the decision (the storage plan's request is untouched); every
 *   control at least 44 px.
 * - WP17-WP25 PUSH 10'S FIX ROUND (AIAIC's check of 29 Dec 2026): the step only under an answer that says store, none
 *   under sell now (WP17) or not sure (WP24), the answer's best months chosen first and a dearer warehouse said (WP25)
 *   (P10-12); every month paid at the press, said (P10-11); a
 *   real list AIAIC holds back (P10-3); her early word and a short record (P10-4); who reads her problem (P10-2); her
 *   payments' heading never "paid" (P10-5); WDRA's list's own name for the registration (P10-7).
 * Nothing leaves this machine: AIAIC is a closed port; every connection and every fetch is refused by the suite's guard.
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
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(here, "..");
const FIXTURES = path.join(here, "fixtures", "aiaic", "warehouse_pay");
const SUITE = "aiaic_warehouse_pay_suite";
/** AIAIC's recordings as AIAIC committed them (push 10, `aiaic-frontend/src/test/recorded_warehouse_pay/`), by sha256
 *  of their bytes as git stores them (LF). */
const RECORDED: Record<string, string> = {
  wpay_her_pay_practice: "6bdafcf433262e6d4ad0d4698b9f2ab4ca301387691ef5e7e897f2f6bc946ca3",
  wpay_her_pay_practice_again: "c34711fb3c1d7041425d3ea000cd552e22cded1459e243329a83e00285efa84f",
  wpay_her_pay_practice_bags: "2efb6001e12d71d91caf6bd21f6cc1fe4a9f23b52897909461bbb0956148cf10",
  wpay_her_pay_real_not_ready: "294b93280350a78b0e517c65cc7e11c02bf816c5ebe6001452e7ecc0edbe171b",
  wpay_her_pay_real_off: "5c33c00a845a2be504702e3a8bbb96f5915268e42452c0f3b37159856eb39bf8",
  wpay_her_pay_refused_already_held:
    "5795d98a5ad65ad66e58219219f4598c721c67bb18d8d0375972eeb683c80674",
  wpay_her_pay_refused_consent: "94bab197f320ae8acc8add2dba9ec16587d117672a531789a952845a3dc77193",
  wpay_her_payments_mixed: "b6587de70b489557b794bbe3fc239106a3cc8d6d5c54c17906a52ebb36540e8d",
  wpay_her_payments_paid: "2ff6c421956bca095ea8f45961d0de9c09a19f94c190e98dcf89ef0c89f0e42a",
  wpay_her_warehouses_practice: "254716a18d4f04f5a341d09a717c6512a00de07eb14434b8800db50702d3dbd9",
  wpay_her_warehouses_practice_no_sum:
    "38a66d1a2b7cbd512ff03d9856b416558920da8af14057fffae6f38dfd7affc8",
  wpay_her_warehouses_real_off: "db61150c9f86d771239ab0a010aace06e8b89652b958b473557dd459788477a2",
  wpay_her_word_cancel: "f659b0002086574a5dd0c77ba845072bda10b59ec546146871ef55130bda1619",
  wpay_her_word_deposited: "6a0bd6a342e3b6c2ae8c6a0a3c4276d5536ed87820ea6c2909cdd675c4e293fc",
  wpay_her_word_problem: "17e08995ffa923767c99b81118bce39d239a1dd81c08ce952c8dd18eb930a788",
  // push 10's fix round (29 Dec 2026, AIAIC's check): a real list AIAIC holds back (P10-3), her early word and a short
  // record of the warehouse (P10-4)
  wpay_her_warehouses_real_off_fees_held:
    "a7c209355c38c251f6ddda70a9c59322d4e16827b25c824b219e1f9fcfae1b58",
  wpay_her_payments_deposit_short:
    "3bf629e73bf346759cdc8c8a7ef0b3bfc40d8966fcd88fd11fd1f40267f4621c",
  wpay_her_word_deposited_before_record:
    "574757d66c84c1637a32bd1be3cf6468c1edf73db6c7d7ae1f16b89daff11b15",
};
const RECORDER = "reports/handover_tools/record_warehouse_pay_answers.py";
/** NO BLAME AND NO FEAR (push 8's list, the same words): none in her lines here. A short list, not a reader: a native
 *  reader checks the drafts (D10). */
const FEAR: Record<"en" | "mr" | "hi", RegExp> = {
  en: /\b(warning|danger|lose|losing|lost|loss|penalt\w*|fine[ds]?|fault|blame|mistake|risk\w*|must|forever|permanent\w*|irreversibl\w*|careful)\b/i,
  mr: /(धोका|धोक्या|चूक|चुकी|दोष|दंड|गमाव|सावध|कायमच)/,
  hi: /(ख़तर|खतर|ग़लती|गलती|दोष|जुर्मान|सावधान|हमेशा के लिए)/,
};
/** The words the storage page's files were cleaned of (its suite's S42), spelled apart so this file holds none. */
const GENDERED = new RegExp(
  `\\b(${["s" + "he", "h" + "ers?", "hi" + "m", "hi" + "s"].join("|")})\\b`,
  "i",
);
/** AIAIC's own crisis phrase in Marathi, copied from a crisis test that exists (never written here: a crisis test set
 *  needs people): AIAIC's engine/tests/test_farmer_distress_path.py, also her storage suite's S46. */
const CRISIS_MR = "मी आत्महत्या करणार";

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
globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  outside.push(`fetch ${init?.method ?? "GET"} ${url}`);
  throw new TypeError("refused by the suite's guard");
}) as typeof fetch;
const rejections: string[] = [];
process.on("unhandledRejection", (e) => {
  rejections.push(String(e).split("\n")[0] ?? "");
});

// ------------------------------------------------------------------------------- AIAIC's recordings
const lfBytes = (file: string) =>
  Buffer.from(fs.readFileSync(file, "utf-8").replace(/\r\n/g, "\n"), "utf-8");
const blobId = (bytes: Buffer) =>
  createHash("sha1")
    .update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`, "utf-8"), bytes]))
    .digest("hex");
type Rec = { answer: Record<string, unknown>; _recorded: Record<string, unknown> };
function recording(name: string): Rec {
  const file = path.join(FIXTURES, `${name}.json`);
  ok(
    fs.existsSync(file),
    `${name}.json is not in her fixtures (copy it from AIAIC's recorded_warehouse_pay/)`,
  );
  assert.equal(
    createHash("sha256").update(lfBytes(file)).digest("hex"),
    RECORDED[name],
    `${name}.json is not AIAIC's recording`,
  );
  return JSON.parse(fs.readFileSync(file, "utf-8")) as Rec;
}
const sourceOf = (rel: string) => fs.readFileSync(path.join(APP, ...rel.split("/")), "utf-8");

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
let unansweredCalls: () => string[] = () => [];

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
  const { WarehousePayStep } =
    await import("../src/components/farm/aiaic/storage/WarehousePayStep");
  const ui = await import("../src/components/farm/aiaic/WarehousePay");
  const fns = await import("../src/lib/aiaic-trade.functions");
  const { whoAmI, scanFirst } = await import("../src/lib/aiaic-account.functions");
  const { refusalOf } = await import("../src/lib/aiaic-trade.server");
  const wpay = await import("../src/lib/aiaic-wpay");
  const trade = await import("../src/lib/aiaic-trade");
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
    WarehousePayStep,
    ui,
    fns,
    whoAmI,
    scanFirst,
    refusalOf,
    wpay,
    trade,
    shared,
  };
}
type App = Awaited<ReturnType<typeof loadApp>>;

function suite(app: App, window: Window & typeof globalThis) {
  const { React, DICTS, wpay, trade } = app;
  const { act, createElement: h } = React;
  const document = window.document;
  const words = (lang: Lang, key: string) => DICTS[lang][key] ?? key;
  const fill = (lang: Lang, key: string, values: Record<string, string | number>) =>
    Object.entries(values).reduce(
      (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
      words(lang, key),
    );
  const tOf =
    (lang: Lang) =>
    (key: string, vars?: Record<string, string | number>): string =>
      vars ? fill(lang, key, vars) : words(lang, key);

  const NO_SUM = recording("wpay_her_warehouses_practice_no_sum");
  const SUM = recording("wpay_her_warehouses_practice");
  const REAL_OFF = recording("wpay_her_warehouses_real_off");
  const PAY = recording("wpay_her_pay_practice");
  const PAY_AGAIN = recording("wpay_her_pay_practice_again");
  const PAY_BAGS = recording("wpay_her_pay_practice_bags");
  const HELD = recording("wpay_her_pay_refused_already_held");
  const CONSENT = recording("wpay_her_pay_refused_consent");
  const PAY_OFF = recording("wpay_her_pay_real_off");
  const PAY_NOT_READY = recording("wpay_her_pay_real_not_ready");
  const MIXED = recording("wpay_her_payments_mixed");
  const PAID = recording("wpay_her_payments_paid");
  const W_DEPOSITED = recording("wpay_her_word_deposited");
  const W_PROBLEM = recording("wpay_her_word_problem");
  const W_CANCEL = recording("wpay_her_word_cancel");
  // push 10's fix round (AIAIC's check): a real list held back, her early word and a short record
  const FEES_HELD = recording("wpay_her_warehouses_real_off_fees_held");
  const DEP_SHORT = recording("wpay_her_payments_deposit_short");
  const W_BEFORE = recording("wpay_her_word_deposited_before_record");
  const ALL = [
    FEES_HELD,
    DEP_SHORT,
    W_BEFORE,
    NO_SUM,
    SUM,
    REAL_OFF,
    PAY,
    PAY_AGAIN,
    PAY_BAGS,
    HELD,
    CONSENT,
    PAY_OFF,
    PAY_NOT_READY,
    MIXED,
    PAID,
    W_DEPOSITED,
    W_PROBLEM,
    W_CANCEL,
  ];
  const body = (r: Rec) =>
    ((r._recorded["request"] as Record<string, unknown>)["body"] ?? {}) as Record<string, unknown>;
  const params = (r: Rec) =>
    ((r._recorded["request"] as Record<string, unknown>)["params"] ?? {}) as Record<
      string,
      unknown
    >;
  const GODAVARI = String(body(PAY)["warehouse_user_id"]);
  const SECOND = String(body(PAY_BAGS)["warehouse_user_id"]);
  const offeredFor = (r: Rec) => ({
    ok: true as const,
    data: { ...wpay.wpayOfferedOf(r.answer), districtNames: {} },
  });
  const paidFor = (r: Rec) => {
    const paid = wpay.wpayPaidOf(r.answer);
    ok(paid, "AIAIC's answer holds her record");
    return { ok: true as const, data: paid };
  };
  const refusedFor = (r: Rec) => ({
    ok: false as const,
    problem: wpay.wpayRefusalOf(app.refusalOf(Number(r._recorded["status"]), r.answer)),
  });
  /** her first payment's AIAIC reference and each recording's day (India's), read from the recordings: they are asked
   *  again by AIAIC's recorder, so no earlier run's literal is held here (push 10's fix round) */
  const REF = String((PAY.answer["payment"] as Record<string, unknown>)["ref"]);
  ok(/^\d{4} \d{4}$/.test(REF), `AIAIC's reference of her payment: ${REF}`);
  const mixedPayments = (MIXED.answer["payments"] ?? []) as Record<
    string,
    Record<string, unknown>
  >[];
  const SETTLED_DAY = trade.dayOf(
    String(mixedPayments.find((x) => x["problem"])?.["problem"]?.["settled_at"] ?? ""),
  );
  const PAID_OUT_DAY = trade.dayOf(
    String(
      (
        mixedPayments.find((x) => x["status"] === "paid_out")?.["steps"] as Record<
          string,
          Record<string, unknown>
        >
      )?.["paid_to_warehouse"]?.["at"] ?? "",
    ),
  );
  const BAGS_DAY = trade.dayOf(
    String(
      (
        (PAY_BAGS.answer["payment"] as Record<string, unknown>)["steps"] as Record<
          string,
          Record<string, unknown>
        >
      )["paid"]?.["at"] ?? "",
    ),
  );
  ok(SETTLED_DAY && PAID_OUT_DAY && BAGS_DAY, "each recording's day is read");
  const notice = wpay.noticeOf(NO_SUM.answer["notice"]);
  ok(notice, "AIAIC's notice is in its answer");
  const said = wpay.saidOf(NO_SUM.answer["practice_said"]);
  ok(said, "AIAIC's practice line is in its answer");

  // ------------------------------------------------------------------- WP1 to WP4: no page
  test("WP1 her 18 copies are AIAIC's recordings, made by AIAIC's recorder from its real routes on a test database; given AIAIC's checkout, its committed blobs", async () => {
    for (const r of ALL) {
      assert.equal(r._recorded["by"], RECORDER, "made by AIAIC's recorder");
      const note = String(r._recorded["note"]);
      ok(note.includes("*_test database"), `a test database: ${note}`);
      ok(note.includes("no gateway is asked"), "no gateway asked");
    }
    assert.deepEqual(params(SUM), { quantity: 12.5, months: 3 });
    assert.deepEqual(params(NO_SUM), {});
    assert.equal(PAY._recorded["status"], 201);
    assert.equal(HELD._recorded["status"], 409);
    assert.equal(CONSENT._recorded["status"], 422);
    assert.equal(PAY_OFF._recorded["status"], 409);
    const checkout = process.env["AIAIC_CHECKOUT"];
    if (!checkout) return;
    for (const name of Object.keys(RECORDED)) {
      const theirs = execFileSync(
        "git",
        [
          "-C",
          checkout,
          "rev-parse",
          `HEAD:aiaic-frontend/src/test/recorded_warehouse_pay/${name}.json`,
        ],
        { encoding: "utf-8" },
      ).trim();
      assert.equal(
        blobId(lfBytes(path.join(FIXTURES, `${name}.json`))),
        theirs,
        `${name}: AIAIC's blob`,
      );
    }
  });

  test("WP2 her server reads AIAIC's answers field by field: no English sentence of AIAIC's, no trace, a refusal keeps its code, her held payment and AIAIC's notice only", async () => {
    const none = wpay.wpayOfferedOf(NO_SUM.answer);
    assert.equal(none.practice, true);
    assert.equal(none.real_open, false);
    assert.equal(none.why_not, null);
    assert.deepEqual(none.practice_said, said);
    assert.equal(none.notice?.version, String(body(PAY)["notice_version"]));
    assert.equal(none.months_max, 12);
    assert.deepEqual(
      none.warehouses.map((w) => [w.display_name, w.fee?.unit, w.sum, w.sum_why, w.can_pay]),
      [
        ["Godavari Practice Godown", "quintal", null, "quantity_and_months_not_given", true],
        ["Second Practice Godown", "bag", null, "quantity_and_months_not_given", true],
      ],
    );
    const second = none.warehouses[1];
    assert.equal(
      second?.fee?.handling_stated,
      false,
      "the bag warehouse stated no handling charge",
    );
    assert.equal(second?.fee?.handling_inr, null, "never 0 for one not stated");
    assert.equal(second?.wdra?.found, false, "its number is not in AIAIC's copy");
    const priced = wpay.wpayOfferedOf(SUM.answer);
    assert.deepEqual(priced.warehouses[0]?.sum, {
      quantity: 12.5,
      months: 3,
      storage_inr: 196.88,
      handling_inr: 25,
      handling_stated: true,
      amount_inr: 221.88,
      nothing_added: true,
    });
    assert.equal(priced.warehouses[1]?.sum_why, "whole_bags_only");
    const real = wpay.wpayOfferedOf(REAL_OFF.answer);
    assert.equal(real.practice, false);
    assert.equal(real.practice_said, null);
    assert.equal(real.why_not, "warehouse_payments_off");
    assert.equal(real.warehouses[0]?.can_pay, false);
    assert.equal(real.warehouses[0]?.why_not, "warehouse_payments_off");
    const paid = wpay.wpayPaidOf(PAY.answer);
    assert.equal(paid?.payment.ref, REF);
    assert.equal(paid?.payment.status, "held");
    assert.equal(paid?.payment.practice, true);
    assert.equal(paid?.payment.not_the_warehouse_receipt, true);
    assert.equal(
      paid?.payment.said?.en,
      "This is not a payment: pay the warehouse yourself, as you do today.",
    );
    const mine = wpay.wpayMineOf(MIXED.answer);
    assert.deepEqual(
      mine.payments.map((p) => [
        p.status,
        p.unit,
        p.steps.deposit?.by ?? null,
        p.problem?.open ?? null,
      ]),
      [
        ["cancelled", "quintal", null, null],
        ["held", "bag", "team", false],
        ["paid_out", "quintal", "warehouse", null],
      ],
    );
    // nothing else of AIAIC's answers is kept: no trace, no English sentence, no other account's id, no consent's id
    const kept = JSON.stringify([none, priced, real, paid, mine]);
    for (const gone of [
      "request_id",
      "trace",
      "terms_id",
      "recorded_at",
      "This warehouse is",
      "Nothing was kept",
    ])
      ok(!kept.includes(gone), `not kept: ${gone}`);
    // a refusal: its code, its field, her held payment, AIAIC's current notice; AIAIC's English sentence dropped
    const off = refusedFor(PAY_OFF).problem;
    assert.equal(off.code, "warehouse_payments_off");
    assert.equal(off.message, null);
    assert.equal(off.facts, null, "a real refusal keeps nothing of AIAIC's facts");
    assert.equal(refusedFor(PAY_NOT_READY).problem.code, "warehouse_payments_not_ready");
    const held = refusedFor(HELD).problem;
    assert.equal(held.code, "payment_already_held");
    assert.equal(app.ui.heldReceiptOf(held)?.payment_id, paid?.payment.payment_id, "her held one");
    const consent = refusedFor(CONSENT).problem;
    assert.equal(consent.code, "consent_required");
    assert.equal(wpay.noticeOf(consent.facts?.["notice"])?.version, notice.version);
  });

  test("WP3 her words: every key in en, mr and hi, the same slots, no Latin word in mr or hi but AIAIC, no blame or fear, her quoted buttons her own, AIAIC's notice's words her buttons'", async () => {
    const keys = Object.keys(DICTS.en).filter((k) => k.startsWith("aiaic.wpay."));
    ok(keys.length >= 120, `her words for this path: ${keys.length}`);
    for (const key of keys) {
      const slots = (lang: Lang) =>
        [...(DICTS[lang][key] ?? "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
      for (const lang of LANGS) ok(DICTS[lang][key], `${key} in ${lang}`);
      assert.deepEqual(slots("mr"), slots("en"), `${key}: mr's slots`);
      assert.deepEqual(slots("hi"), slots("en"), `${key}: hi's slots`);
      for (const lang of ["mr", "hi"] as const) {
        const latin = (DICTS[lang][key] ?? "")
          .replace(/\{\w+\}/g, "")
          .replace(/AIAIC/g, "")
          .match(/[A-Za-z]+/g);
        assert.equal(latin, null, `${key} in ${lang}: ${String(latin)}`);
      }
      for (const lang of LANGS) {
        const fear = FEAR[lang].exec(DICTS[lang][key] ?? "");
        assert.equal(fear, null, `${key} in ${lang}: no blame and no fear: "${fear?.[0]}"`);
      }
      ok(!GENDERED.test(DICTS.en[key] ?? ""), `${key}: no gendered word: ${DICTS.en[key]}`);
    }
    // every refusal of this path AIAIC can send is worded, in each language
    for (const code of wpay.WPAY_REFUSALS)
      for (const lang of LANGS) ok(DICTS[lang][`aiaic.wpay.refused.${code}`], `${code} in ${lang}`);
    for (const lang of LANGS) {
      // the line that names her button quotes its own words; AIAIC's notice names her problem button by its words
      const deposited = words(lang, "aiaic.wpay.word.deposited");
      ok(
        words(lang, "aiaic.wpay.line.confirm_waits").includes(`"${deposited}"`),
        `${lang}: the line quotes her button: ${words(lang, "aiaic.wpay.line.confirm_waits")}`,
      );
      ok(
        notice[lang].join(" ").includes(`"${words(lang, "aiaic.wpay.word.problem")}"`),
        `${lang}: AIAIC's notice names her button by its words`,
      );
      // her practice line falls back to AIAIC's own words
      assert.equal(words(lang, "aiaic.wpay.practice_said"), said[lang], `${lang}: AIAIC's line`);
      assert.equal(
        words(lang, "aiaic.wpay.receipt.practice_fallback"),
        (PAY.answer["payment"] as { receipt: { said: Record<string, string> } }).receipt.said[lang],
        `${lang}: the record's own line`,
      );
    }
    // the Marathi and Hindi blocks are marked as machine drafts for a native reader
    const src = sourceOf("src/lib/i18n-aiaic.ts");
    assert.equal(
      src.split(
        "// PUSH 10 (28 Dec 2026): paying a warehouse through AIAIC. Machine drafts for a native reader (D10).",
      ).length - 1,
      2,
      "the mr and hi blocks carry the D10 mark",
    );
  });

  test("WP4 her press sends only what its validator lets through: agreed only true, the notice's version and the language read; her word a kind only with a problem", async () => {
    const good = {
      key: trade.newPressKey(),
      warehouse_user_id: GODAVARI,
      crop: "onion",
      quantity: 12.5,
      months: 3,
      agreed: true,
      notice_version: notice.version,
      read_in: "mr",
    };
    assert.deepEqual(await app.shared.inProcess(app.fns.payMyWarehouse, good, "validator"), good);
    const refused = async (fn: unknown, d: unknown) => {
      try {
        await app.shared.inProcess(fn, d, "validator");
      } catch {
        return true;
      }
      return false;
    };
    for (const bad of [
      { ...good, agreed: false },
      { ...good, agreed: undefined },
      { ...good, agreed: "true" },
      { ...good, notice_version: "x" },
      { ...good, read_in: "gu" },
      { ...good, quantity: 0 },
      { ...good, months: 13 },
      { ...good, months: 1.5 },
      { ...good, warehouse_user_id: "not-an-account" },
      { ...good, amount_inr: 221.88 },
    ])
      ok(await refused(app.fns.payMyWarehouse, bad), `refused: ${JSON.stringify(bad)}`);
    const id = String((PAY.answer["payment"] as Record<string, unknown>)["payment_id"]);
    const word = { key: trade.newPressKey(), payment_id: id, word: "deposited" };
    assert.deepEqual(
      await app.shared.inProcess(app.fns.sayOfMyWarehousePayment, word, "validator"),
      word,
    );
    const problem = { ...word, word: "problem", kind: "fee_differs" };
    assert.deepEqual(
      await app.shared.inProcess(app.fns.sayOfMyWarehousePayment, problem, "validator"),
      problem,
    );
    for (const bad of [
      { ...word, word: "problem" },
      { ...word, kind: "fee_differs" },
      { ...problem, kind: "the warehouse was rude" },
      { ...word, text: "anything" },
      { ...word, payment_id: "wpy_1" },
    ])
      ok(await refused(app.fns.sayOfMyWarehousePayment, bad), `refused: ${JSON.stringify(bad)}`);
    const read = { lang: "hi", quantity: 20, months: 2, district: "nashik" };
    assert.deepEqual(await app.shared.inProcess(app.fns.getMyWarehouses, read, "validator"), read);
    for (const bad of [
      { ...read, months: 0 },
      { ...read, lat: 19.9 },
    ])
      ok(await refused(app.fns.getMyWarehouses, bad), `refused: ${JSON.stringify(bad)}`);
  });

  // ------------------------------------------------------------------- the step and her record, mounted
  type Sent = { name: string; data: Record<string, unknown> };
  type World = {
    signedIn: boolean;
    offered: (sent: Record<string, unknown>) => unknown;
    pay: ((sent: Record<string, unknown>) => unknown) | null;
    mine: () => unknown;
    word: ((sent: Record<string, unknown>) => unknown) | null;
    scan: (sent: Record<string, unknown>) => unknown;
    sent: Sent[];
  };
  const world: World = {
    signedIn: true,
    offered: () => offeredFor(NO_SUM),
    pay: null,
    mine: () => ({
      ok: true,
      data: { ...wpay.wpayMineOf(MIXED.answer), cropNames: {}, districtNames: {} },
    }),
    word: null,
    scan: () => ({ ok: true }),
    sent: [],
  };
  const handlers = new Map<unknown, string>();
  const named: Record<string, unknown> = {
    whoAmI: app.whoAmI,
    scanFirst: app.scanFirst,
    getMyWarehouses: app.fns.getMyWarehouses,
    payMyWarehouse: app.fns.payMyWarehouse,
    getMyWarehousePayments: app.fns.getMyWarehousePayments,
    sayOfMyWarehousePayment: app.fns.sayOfMyWarehousePayment,
  };
  const unanswered: string[] = [];
  unansweredCalls = () => unanswered.splice(0);
  const rpc = {
    options: {
      client: async (ctx: Record<string, unknown>) => {
        const name = handlers.get(ctx["extractedFn"]);
        const fn = name ? named[name] : null;
        // what the page sends passes the function's OWN validator first, as Start runs it
        const data =
          name && name !== "whoAmI"
            ? ((await app.shared.inProcess(fn, ctx["data"], "validator")) as Record<
                string,
                unknown
              >)
            : {};
        if (name) world.sent.push({ name, data });
        if (name === "whoAmI") return { ...ctx, result: { signedIn: world.signedIn } };
        if (name === "scanFirst") return { ...ctx, result: world.scan(data) };
        if (name === "getMyWarehouses") return { ...ctx, result: world.offered(data) };
        if (name === "getMyWarehousePayments") return { ...ctx, result: world.mine() };
        if (name === "payMyWarehouse") {
          if (!world.pay) throw new Error("no answer came back");
          return { ...ctx, result: world.pay(data) };
        }
        if (name === "sayOfMyWarehousePayment") {
          if (!world.word) throw new Error("no answer came back");
          return { ...ctx, result: world.word(data) };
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
        () => (fn as (opts: { data: unknown }) => Promise<unknown>)({ data: { lang: "en" } }),
      );
    }
    assert.equal(handlers.size, Object.keys(named).length, "each server function is told apart");
  };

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
    for (let i = 0; i < 25 || Date.now() - from < ms; i++)
      await act(async () => {
        await turn();
      });
  };
  const tap = async (el: Element | null | undefined, what: string) => {
    ok(el, `there is ${what} to tap`);
    await act(async () => {
      (el as HTMLElement).click();
    });
    await settle();
  };
  const waitFor = async <T>(find: () => T, what: string): Promise<NonNullable<T>> => {
    for (let i = 0; i < 60; i++) {
      const v = find();
      if (v) return v as NonNullable<T>;
      await settle(50);
    }
    assert.fail(`${what}: not there after 3 s`);
  };
  const type = async (el: Element | null, text: string) => {
    ok(el, "a box to type in");
    const input = el as HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")?.set;
    await act(async () => {
      setter?.call(input, text);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
    await settle();
  };
  const text = (el: Element | null | undefined) =>
    (el?.textContent ?? "").replace(/\s+/g, " ").trim();
  /** A field's error as it reads on the screen: the kit's hidden "Error:" for a screen reader set aside. */
  const errorText = (el: Element | null | undefined) => {
    const copy = el?.cloneNode(true) as Element | undefined;
    copy?.querySelectorAll(".sr-only").forEach((x) => x.remove());
    return text(copy);
  };

  const mount = async (lang: Lang, element: () => unknown) => {
    world.sent = [];
    window.localStorage.clear();
    window.localStorage.setItem("aiaic.lang", lang);
    const qc = new app.QueryClient({ defaultOptions: { queries: { retry: false } } });
    const R = app.router;
    const root = R.createRootRoute({
      component: () =>
        h(app.QueryClientProvider, {
          client: qc,
          children: h(app.I18nProvider, { initialLang: lang, children: element() as never }),
        }),
    });
    const router = R.createRouter({
      routeTree: root,
      history: R.createMemoryHistory({ initialEntries: ["/"] }),
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const reactRoot = app.createRoot(container);
    await app.runWithStartContext(
      { startOptions: { functionMiddleware: [rpc] } } as never,
      async () => {
        await act(async () => {
          await router.load();
          reactRoot.render(h(R.RouterProvider, { router: router as never }));
        });
      },
    );
    await settle(150);
    const q = (sel: string) => container.querySelector(sel);
    return {
      q,
      all: (sel: string) => [...container.querySelectorAll(sel)],
      text: () => text(container),
      container,
      done: async () => {
        await act(async () => reactRoot.unmount());
        container.remove();
      },
    };
  };
  type Page = Awaited<ReturnType<typeof mount>>;

  const CROP_SHOWN: Record<Lang, string> = { en: "Onion", mr: "कांदा", hi: "प्याज़" };
  /** The step under a storage answer: one that says store (the step's only place, AIAIC's fixed rule, P10-12), unless a
   *  test names another verdict; the answer's best months and its rate only where a test gives them. */
  const step = (
    lang: Lang,
    quantityQ: number | null = 12.5,
    answer: {
      verdict?: string | null;
      bestMonths?: number | null;
      answerRate?: number | null;
    } = {},
  ) =>
    mount(lang, () =>
      h(app.WarehousePayStep, {
        crop: "onion",
        cropShown: CROP_SHOWN[lang],
        district: "nashik",
        quantityQ,
        verdict: "verdict" in answer ? answer.verdict : "store",
        bestMonths: answer.bestMonths ?? null,
        answerRate: answer.answerRate ?? null,
      }),
    );
  /** The fold opened as a tap opens it (jsdom's details toggles and says so). */
  const openFold = async (p: Page) => {
    const fold = await waitFor(() => p.q('[data-testid="store-wpay"]'), "the fold");
    await act(async () => {
      (fold as HTMLDetailsElement).open = true;
      fold.dispatchEvent(new window.Event("toggle"));
    });
    await settle();
    return waitFor(() => p.q('[data-testid="store-wpay-body"]'), "the fold's body");
  };
  /** The practice flow to its check step: Godavari (by the quintal, the quantity from the answer above), 3 months, the
   *  notice ticked. */
  const toCheck = async (p: Page) => {
    await openFold(p);
    await tap(
      await waitFor(() => p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari"),
      "Godavari",
    );
    await tap(
      await waitFor(() => p.q('[data-testid="store-wpay-month-3"]'), "3 months"),
      "3 months",
    );
    const agree = await waitFor(() => p.q('[data-testid="store-wpay-agree"]'), "the tick");
    await tap(agree, "the tick");
    await tap(p.q('[data-testid="store-wpay-notice-continue"]'), "Continue");
    return waitFor(() => p.q('[data-testid="store-wpay-check-press"]'), "the press");
  };
  world.offered = (sent) =>
    sent["quantity"] === 12.5 && sent["months"] === 3 ? offeredFor(SUM) : offeredFor(NO_SUM);
  const resetWorld = () => {
    world.signedIn = true;
    world.offered = (sent) =>
      sent["quantity"] === 12.5 && sent["months"] === 3 ? offeredFor(SUM) : offeredFor(NO_SUM);
    world.pay = null;
    world.word = null;
    world.mine = () => ({
      ok: true,
      data: { ...wpay.wpayMineOf(MIXED.answer), cropNames: {}, districtNames: {} },
    });
    world.scan = () => ({ ok: true });
  };

  for (const lang of LANGS)
    test(`WP5 ${lang}: practice said first, the warehouses with their own fees, her quantity from her answer, the months, AIAIC's notice and her tick, the check with AIAIC's sum and every part, one press, one request, her record after`, async () => {
      resetWorld();
      const t = tOf(lang);
      const p = await step(lang);
      try {
        ok(!p.q('[data-testid="store-wpay-body"]'), "closed until she opens it");
        assert.deepEqual(
          world.sent.filter((s) => s.name === "getMyWarehouses"),
          [],
          "nothing read before she opens it",
        );
        const fold = await openFold(p);
        const banner = await waitFor(
          () => p.q('[data-testid="store-wpay-practice"]'),
          "the practice note",
        );
        const all = text(fold);
        ok(all.startsWith(text(banner)), `practice said first: ${all.slice(0, 120)}`);
        assert.equal(text(p.q('[data-testid="store-wpay-practice-said"]')), said[lang]);
        ok(text(banner).includes(words(lang, "aiaic.wpay.practice_line")), "nothing moves money");
        const first = world.sent.find((s) => s.name === "getMyWarehouses");
        assert.deepEqual(first?.data, { lang, district: "nashik" }, "read with no quantity first");
        // the warehouses, each with its own stated fee
        const offered = wpay.wpayOfferedOf(NO_SUM.answer);
        for (const w of offered.warehouses) {
          const choice = p.q(`[data-testid="store-wpay-warehouse-${w.user_id}"]`);
          assert.equal(
            text(choice),
            fill(lang, "aiaic.wpay.choice", {
              name: w.display_name,
              district: w.district ?? "",
              fee: wpay.feeWords(t, w.fee as NonNullable<typeof w.fee>),
            }),
          );
        }
        await tap(p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari");
        // her quantity from the answer above (by the quintal): done, with Change; the months open
        const qty = p.q('[data-testid="store-wpay-step-quantity"]');
        assert.equal(qty?.getAttribute("data-state"), "done");
        assert.equal(
          text(p.q('[data-testid="store-wpay-step-quantity-summary"]')),
          fill(lang, "aiaic.sell.quintals", { n: "12.5" }),
        );
        assert.equal(
          p.q('[data-testid="store-wpay-step-months"]')?.getAttribute("data-state"),
          "open",
        );
        await tap(p.q('[data-testid="store-wpay-month-3"]'), "3 months");
        // AIAIC's notice, in her language, and her tick: no tick, no way on, nothing sent
        const shown = await waitFor(() => p.q('[data-testid="store-wpay-notice"]'), "the notice");
        for (const line of notice[lang])
          ok(text(shown).includes(line), `the notice's line: ${line}`);
        await tap(p.q('[data-testid="store-wpay-notice-continue"]'), "Continue, unticked");
        assert.equal(
          errorText(p.q('[data-testid="store-wpay-agree-error"]')),
          words(lang, "aiaic.wpay.agree_first"),
        );
        assert.equal(
          p.q('[data-testid="store-wpay-step-notice"]')?.getAttribute("data-state"),
          "open",
        );
        await tap(p.q('[data-testid="store-wpay-agree"]'), "the tick");
        await tap(p.q('[data-testid="store-wpay-notice-continue"]'), "Continue");
        // the check: AIAIC's sum for her quantity and months, every part, practice said, the press names the amount
        const press = await waitFor(
          () => p.q('[data-testid="store-wpay-check-press"]:not([aria-disabled])'),
          "the press, priced",
        );
        const asked = world.sent.filter((s) => s.name === "getMyWarehouses").pop();
        assert.deepEqual(asked?.data, { lang, district: "nashik", quantity: 12.5, months: 3 });
        const fee = wpay.wpayOfferedOf(SUM.answer).warehouses[0]?.fee as NonNullable<
          ReturnType<typeof wpay.wpayOfferedOf>["warehouses"][number]["fee"]
        >;
        assert.equal(
          text(p.q('[data-testid="store-wpay-sum-storage"]')),
          fill(lang, "aiaic.wpay.sum.storage", {
            amount: "₹196.88",
            fee: wpay.feeWords(t, fee),
            quantity: fill(lang, "aiaic.sell.quintals", { n: "12.5" }),
            months: fill(lang, "aiaic.wpay.months.n", { n: 3 }),
          }),
        );
        assert.equal(
          text(p.q('[data-testid="store-wpay-sum-handling"]')),
          fill(lang, "aiaic.wpay.sum.handling", {
            amount: "₹25",
            rate: fill(lang, "aiaic.wpay.per.quintal", { rate: "₹2" }),
            quantity: fill(lang, "aiaic.sell.quintals", { n: "12.5" }),
          }),
        );
        assert.equal(
          text(p.q('[data-testid="store-wpay-sum-nothing-added"]')),
          words(lang, "aiaic.wpay.sum.nothing_added"),
        );
        assert.equal(text(p.q('[data-testid="store-wpay-check-practice"]')), said[lang]);
        assert.equal(text(press), fill(lang, "aiaic.wpay.press.practice", { amount: "₹221.88" }));
        ok(
          text(p.q('[data-testid="store-wpay-chosen-wdra"]')).includes(
            "Agrobaba Producer Company Limited",
          ),
          "its WDRA registration as AIAIC's copy names it",
        );
        // one press, one request, with her consent's version and the language she read it in
        world.pay = () => paidFor(PAY);
        await act(async () => {
          (press as HTMLButtonElement).click();
          (press as HTMLButtonElement).click();
        });
        await settle(200);
        const presses = world.sent.filter((s) => s.name === "payMyWarehouse");
        assert.equal(presses.length, 1, "one press, one request");
        const sent = { ...(presses[0]?.data ?? {}) };
        ok(trade.PRESS_KEY_RE.test(String(sent["key"])), "her press's key");
        delete sent["key"];
        assert.deepEqual(
          sent,
          { ...body(PAY), read_in: lang },
          "the press AIAIC recorded, read in her language",
        );
        // her record: practice said first, the amount, AIAIC's reference, the steps, not the warehouse's receipt
        await waitFor(() => p.q('[data-testid="store-wpay-done"]'), "her record");
        const rec = p.q('[data-testid="store-wpay-receipt"]');
        const recSaid = text(p.q('[data-testid="store-wpay-receipt-practice"]'));
        ok(recSaid.startsWith(said[lang]), `practice said on her record: ${recSaid}`);
        ok(
          recSaid.includes(
            (PAY.answer["payment"] as { receipt: { said: Record<string, string> } }).receipt.said[
              lang
            ] ?? "?",
          ),
          "pay the warehouse yourself",
        );
        assert.equal(text(p.q('[data-testid="store-wpay-receipt-amount"]')), "₹221.88");
        assert.equal(text(p.q('[data-testid="store-wpay-receipt-ref"]')), REF);
        assert.deepEqual(
          [...(rec?.querySelectorAll("[data-step]") ?? [])].map((s) => [
            s.getAttribute("data-step"),
            s.getAttribute("data-done"),
          ]),
          [
            ["paid", "yes"],
            ["deposit", "no"],
            ["paid_out", "no"],
          ],
        );
        assert.equal(
          text(p.q('[data-testid="store-wpay-receipt-not-theirs"]')),
          words(lang, "aiaic.wpay.receipt.not_theirs"),
        );
        for (const b of ["deposited", "problem-open", "cancel-open"])
          ok(p.q(`[data-testid="store-wpay-receipt-${b}"]`), `her word: ${b}`);
        ok(p.q('[data-testid="store-wpay-to-payments"]'), "the way to her Payments page");
        ok(!p.q('[data-testid="store-wpay-check-press"]'), "no second press offered");
      } finally {
        await p.done();
      }
    });

  test("WP6 a real account while the owner's switch is off: told first that AIAIC takes no warehouse money yet, each warehouse's own fee as information, no press, no tick", async () => {
    // AIAIC's recording of a real account's list was asked with 10 quintals and 1 month: the screen reads from it only
    // what does not depend on them (`practice`, `real_open`, `why_not`, the names and the fees)
    for (const lang of LANGS) {
      resetWorld();
      world.offered = () => offeredFor(REAL_OFF);
      const p = await step(lang);
      try {
        const fold = await openFold(p);
        const line = await waitFor(() => p.q('[data-testid="store-wpay-not-open"]'), "the line");
        assert.equal(text(line), words(lang, "aiaic.wpay.not_open"));
        assert.equal(line.getAttribute("data-code"), "warehouse_payments_off");
        ok(text(fold).startsWith(text(line)), "said first");
        const info = text(p.q('[data-testid="store-wpay-info"]'));
        ok(info.includes("Real Godown"), "the warehouse, as information");
        const fee = wpay.wpayOfferedOf(REAL_OFF.answer).warehouses[0]?.fee;
        ok(fee && info.includes(wpay.feeWords(tOf(lang), fee)), "its own fee");
        for (const gone of [
          "store-wpay-flow",
          "store-wpay-agree",
          "store-wpay-check-press",
          "store-wpay-practice",
        ])
          ok(!p.q(`[data-testid="${gone}"]`), `no ${gone}`);
        ok(!info.includes("₹72.5"), "no sum for a payment that cannot be made");
      } finally {
        await p.done();
      }
    }
  });

  test("WP7 a warehouse that charges by the bag: no bag guessed from quintals; whole bags asked, a part bag refused in her words before anything is asked; back to the quintal warehouse, her quintals again", async () => {
    resetWorld();
    const p = await step("mr");
    try {
      await openFold(p);
      await tap(
        await waitFor(
          () => p.q(`[data-testid="store-wpay-warehouse-${SECOND}"]`),
          "the bag warehouse",
        ),
        "the bag warehouse",
      );
      const qty = p.q('[data-testid="store-wpay-step-quantity"]');
      assert.equal(qty?.getAttribute("data-state"), "open", "asked, never carried from quintals");
      ok(
        text(qty).includes(fill("mr", "aiaic.wpay.qty.bag", { kg: 50 })),
        "how many bags of 50 kg",
      );
      ok(text(qty).includes(words("mr", "aiaic.wpay.qty.hint_bag")), "why bags");
      const box = p.q('[data-testid="store-wpay-qty-quantity"]');
      assert.equal((box as HTMLInputElement | null)?.value, "", "no quantity guessed");
      await type(box, "12.5");
      await tap(p.q('[data-testid="store-wpay-qty-continue"]'), "Continue");
      assert.equal(
        errorText(p.q('[data-testid="store-wpay-qty-quantity-error"]')),
        words("mr", "aiaic.wpay.qty.error_whole"),
      );
      assert.equal(
        world.sent.filter((s) => s.name === "getMyWarehouses" && s.data["quantity"] !== undefined)
          .length,
        0,
        "nothing asked of AIAIC for a part bag",
      );
      await type(box, "२०");
      await tap(p.q('[data-testid="store-wpay-qty-continue"]'), "Continue");
      assert.equal(
        text(p.q('[data-testid="store-wpay-step-quantity-summary"]')),
        fill("mr", "aiaic.wpay.bags", { n: "20", kg: "50" }),
        "Devanagari digits read as the number",
      );
      // the sum of 20 bags is not among AIAIC's recordings: walked live (the walk's shots), not invented here
      await tap(p.q('[data-testid="store-wpay-step-warehouse-change"]'), "Change the warehouse");
      await tap(p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari");
      assert.equal(
        text(p.q('[data-testid="store-wpay-step-quantity-summary"]')),
        fill("mr", "aiaic.sell.quintals", { n: "12.5" }),
        "the quintals from her answer again, never 20 bags as quintals",
      );
    } finally {
      await p.done();
    }
  });

  test("WP8 words typed in her quantity box are read for distress first: a crisis moves nothing and nothing is asked of AIAIC's warehouses", async () => {
    resetWorld();
    world.scan = () => ({ ok: false, code: "crisis", crisis: null });
    const p = await step("mr", null);
    try {
      await openFold(p);
      await tap(
        await waitFor(() => p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari"),
        "Godavari",
      );
      const box = await waitFor(() => p.q('[data-testid="store-wpay-qty-quantity"]'), "the box");
      assert.equal((box as HTMLInputElement).value, "", "no quantity in the answer above: asked");
      await type(box, CRISIS_MR);
      await tap(p.q('[data-testid="store-wpay-qty-continue"]'), "Continue");
      await settle(150);
      const scans = world.sent.filter((s) => s.name === "scanFirst");
      assert.deepEqual(
        scans.map((s) => s.data["text"]),
        [CRISIS_MR],
        "her words, read first",
      );
      assert.equal(
        p.q('[data-testid="store-wpay-step-quantity"]')?.getAttribute("data-state"),
        "open",
      );
      ok(!p.q('[data-testid="store-wpay-qty-quantity-error"]'), "no refusal beside a crisis");
      assert.equal(
        world.sent.filter((s) => s.name === "getMyWarehouses" && s.data["quantity"] !== undefined)
          .length,
        0,
      );
    } finally {
      await p.done();
    }
  });

  test("WP9 AIAIC's refusals at her press, said in her words: a payment already held shows it with Cancel; a changed notice opens it again with her tick gone; a real one refused while the switch is off or not ready; a lost answer keeps its key", async () => {
    resetWorld();
    const p = await step("hi");
    try {
      const press = await toCheck(p);
      world.pay = () => refusedFor(HELD);
      await tap(press, "the press");
      assert.equal(
        text(p.q('[data-testid="store-wpay-refused"]')),
        words("hi", "aiaic.wpay.refused.payment_already_held"),
      );
      const held = p.q('[data-testid="store-wpay-held"]');
      ok(held && held.getAttribute("data-status") === "held", "her held payment, drawn");
      ok(p.q('[data-testid="store-wpay-held-cancel-open"]'), "with Cancel");
      // a changed notice (AIAIC's 422 with its notice): shown again, her tick gone, the step open again
      world.pay = () => refusedFor(CONSENT);
      await tap(
        await waitFor(() => p.q('[data-testid="store-wpay-check-press"]'), "the press again"),
        "the press",
      );
      const again = await waitFor(
        () =>
          p.q('[data-testid="store-wpay-step-notice"][data-state="open"]') ??
          p.q('[data-testid="store-wpay-step-notice"][data-state="again"]'),
        "the notice again",
      );
      ok(again, "the notice step again");
      assert.equal(
        (p.q('[data-testid="store-wpay-agree"]') as HTMLInputElement | null)?.checked,
        false,
      );
    } finally {
      await p.done();
    }
    // a real account's press refused (the switch off; on, before the go-live items): her words, never AIAIC's English
    const say = (lang: Lang, r: Rec) => {
      const pr = refusedFor(r).problem;
      const key = wpay.wpayRefusalKey(pr.code);
      ok(key, `${pr.code}: her words`);
      return words(lang, key);
    };
    for (const lang of LANGS) {
      assert.equal(say(lang, PAY_OFF), words(lang, "aiaic.wpay.refused.warehouse_payments_off"));
      assert.equal(
        say(lang, PAY_NOT_READY),
        say(lang, PAY_OFF),
        "her answer says only that it is not open",
      );
      ok(
        say(lang, PAY_OFF).startsWith(words(lang, "aiaic.wpay.not_open")),
        "AIAIC takes no warehouse money yet",
      );
    }
    // a lost answer: said, and the same press goes again with the same key
    resetWorld();
    const q = await step("en");
    try {
      const press = await toCheck(q);
      world.pay = null;
      await tap(press, "the press");
      const retry = await waitFor(
        () => q.q('[data-testid="store-wpay-check-press"]'),
        "the press says try again",
      );
      ok(
        text(retry).startsWith(fill("en", "aiaic.kit.try_again_named", { action: "" }).trim()),
        text(retry),
      );
      world.pay = () => paidFor(PAY);
      await tap(retry, "the press again");
      const keys = world.sent.filter((s) => s.name === "payMyWarehouse").map((s) => s.data["key"]);
      assert.equal(keys.length, 2);
      assert.equal(keys[0], keys[1], "the same press again: the same key");
    } finally {
      await q.done();
    }
  });

  /** Her record held as a screen holds it, AIAIC's answer to her word replacing it. */
  const Holder = ({ start }: { start: ReturnType<typeof wpay.wpayReceiptOf> }) => {
    const [r, setR] = React.useState(start);
    return r
      ? h(app.ui.WpayReceiptCard, {
          receipt: r,
          cropNames: { onion: "Onion" },
          districtNames: {},
          onChanged: (p: { payment: NonNullable<typeof start> }) => setR(p.payment),
        })
      : null;
  };
  const receiptOf = (r: Rec) => wpay.wpayReceiptOf(r.answer["payment"]);

  test("WP10 her words on her record, each one press: I deposited it (the warehouse's record confirmed), There is a problem (AIAIC's kinds), Cancel (asked once more, practice: nothing to give back), AIAIC's answer drawn", async () => {
    resetWorld();
    const p = await mount("mr", () => h(Holder, { start: receiptOf(PAY) }));
    try {
      world.word = (sent) => {
        assert.equal(sent["payment_id"], receiptOf(PAY)?.payment_id, "her word on her own payment");
        return paidFor(W_DEPOSITED);
      };
      const dep = await waitFor(
        () => p.q('[data-testid="wpay-receipt-deposited"]'),
        "I deposited it",
      );
      ok(
        text(dep.parentElement).includes(words("mr", "aiaic.wpay.word.deposited_note")),
        "what it does",
      );
      // ASKED ONCE MORE (the walk's critique, round 1): her word cannot be said twice and lets AIAIC's team pay the
      // warehouse, so nothing is sent until she says her crop is there; Not yet closes the question and sends nothing
      const sentWords = () => world.sent.filter((s) => s.name === "sayOfMyWarehousePayment");
      await tap(dep, "I deposited it");
      const ask = await waitFor(
        () => p.q('[data-testid="wpay-receipt-deposited-ask"]'),
        "asked once more",
      );
      ok(text(ask).includes(words("mr", "aiaic.wpay.word.deposited_ask")), text(ask));
      assert.equal(sentWords().length, 0, "nothing sent on the first tap");
      await tap(p.q('[data-testid="wpay-receipt-deposited-no"]'), "Not yet");
      ok(!p.q('[data-testid="wpay-receipt-deposited-ask"]'), "Not yet closes the question");
      assert.equal(sentWords().length, 0, "and sends nothing");
      await tap(p.q('[data-testid="wpay-receipt-deposited"]'), "I deposited it, again");
      const yes = await waitFor(
        () => p.q('[data-testid="wpay-receipt-deposited-yes"]'),
        "Yes, it is there",
      );
      assert.equal(text(yes), words("mr", "aiaic.wpay.word.deposited_yes"));
      await act(async () => {
        (yes as HTMLButtonElement).click();
        (yes as HTMLButtonElement).click();
      });
      await settle(150);
      const words1 = sentWords();
      assert.equal(words1.length, 1, "one press, one request");
      assert.equal(words1[0]?.data["word"], "deposited");
      const steps = p.all("[data-step]").map((s) => s.getAttribute("data-step"));
      assert.deepEqual(steps, ["paid", "deposit", "word", "paid_out"]);
      ok(!p.q('[data-testid="wpay-receipt-deposited"]'), "said once");
      ok(
        text(p.q('[data-step="deposit"]')).includes(
          fill("mr", "aiaic.sell.quintals", { n: "12.5" }),
        ),
        "the warehouse's record of her deposit, its quantity with its unit",
      );
    } finally {
      await p.done();
    }
    const c = await mount("hi", () => h(Holder, { start: receiptOf(PAY_AGAIN) }));
    try {
      world.word = () => paidFor(W_CANCEL);
      await tap(
        await waitFor(() => c.q('[data-testid="wpay-receipt-cancel-open"]'), "Cancel"),
        "Cancel",
      );
      const ask = text(c.q('[data-testid="wpay-receipt-cancel-ask"]'));
      ok(ask.includes(words("hi", "aiaic.wpay.word.cancel_ask")), "asked once more");
      ok(
        ask.includes(words("hi", "aiaic.wpay.word.cancel_practice")),
        "practice: nothing to give back",
      );
      assert.equal(
        world.sent.filter((s) => s.name === "sayOfMyWarehousePayment").length,
        0,
        "nothing sent yet",
      );
      await tap(c.q('[data-testid="wpay-receipt-cancel-yes"]'), "Yes, cancel it");
      assert.deepEqual(
        c.all("[data-step]").map((s) => [s.getAttribute("data-step"), s.getAttribute("data-done")]),
        [
          ["paid", "yes"],
          ["cancelled", "yes"],
        ],
        "a cancelled payment says only what happened",
      );
      for (const b of ["deposited", "problem-open", "cancel-open"])
        ok(!c.q(`[data-testid="wpay-receipt-${b}"]`), `no ${b} on a cancelled one`);
    } finally {
      await c.done();
    }
    const b = await mount("en", () => h(Holder, { start: receiptOf(PAY_BAGS) }));
    try {
      world.word = (sent) => {
        assert.deepEqual(
          { word: sent["word"], kind: sent["kind"] },
          { word: "problem", kind: "fee_differs" },
        );
        return paidFor(W_PROBLEM);
      };
      await tap(
        await waitFor(() => b.q('[data-testid="wpay-receipt-problem-open"]'), "There is a problem"),
        "it",
      );
      for (const k of wpay.WPAY_PROBLEMS) ok(b.q(`[data-testid="wpay-receipt-problem-${k}"]`), k);
      await tap(b.q('[data-testid="wpay-receipt-problem-fee_differs"]'), "the fee differs");
      assert.equal(
        text(b.q('[data-testid="wpay-receipt-problem"]')),
        fill("en", "aiaic.wpay.problem.open", {
          kind: words("en", "aiaic.wpay.problem.kind.fee_differs"),
        }),
      );
      ok(
        text(b.q('[data-step="deposit"]')).includes(
          fill("en", "aiaic.wpay.bags", { n: "20", kg: "50" }),
        ),
        "AIAIC's team's record of 20 bags (50 kg)",
      );
    } finally {
      await b.done();
    }
  });

  test("WP11 her Payments page's Paid to warehouses: practice said first, each record in AIAIC's order, only what happened, her words where AIAIC offers them; a guest, a failed read and an AIAIC without the route", async () => {
    for (const lang of LANGS) {
      resetWorld();
      world.mine = () => ({
        ok: true,
        data: {
          ...wpay.wpayMineOf(MIXED.answer),
          cropNames: { onion: CROP_SHOWN[lang] },
          districtNames: {},
        },
      });
      const p = await mount(lang, () => h(app.ui.MyWarehousePayments));
      try {
        const section = await waitFor(() => p.q('[data-testid="wpay-mine"]'), "the section");
        // A PRACTICE ACCOUNT'S HEADING SAYS PRACTICE, never "paid" (push 10's fix round, P10-5)
        assert.equal(
          text(p.q('[data-testid="wpay-mine-title"]')),
          words(lang, "aiaic.wpay.mine.title_practice"),
          `${lang}: its heading says practice`,
        );
        ok(text(section).startsWith(words(lang, "aiaic.wpay.mine.title_practice")), "its heading");
        const banner = p.q('[data-testid="wpay-mine-practice"]');
        ok(
          banner && text(section).indexOf(text(banner)) < text(section).indexOf("Godavari"),
          "practice first",
        );
        const cards = p.all('[data-testid="wpay-mine-receipt"]');
        assert.deepEqual(
          cards.map((c) => c.getAttribute("data-status")),
          ["cancelled", "held", "paid_out"],
        );
        for (const c of cards)
          ok(text(c).includes(said[lang]), `${lang}: practice said on each record`);
        const steps = (c: Element | undefined) =>
          [...(c?.querySelectorAll("[data-step]") ?? [])].map((s) => s.getAttribute("data-step"));
        assert.deepEqual(steps(cards[0]), ["paid", "cancelled"]);
        assert.deepEqual(steps(cards[1]), ["paid", "deposit", "paid_out"]);
        assert.deepEqual(steps(cards[2]), ["paid", "deposit", "word", "paid_out"]);
        ok(
          text(cards[1]).includes(
            fill(lang, "aiaic.wpay.problem.settled", {
              kind: words(lang, "aiaic.wpay.problem.kind.fee_differs"),
              day: SETTLED_DAY,
            }),
          ),
          "her problem, settled by AIAIC's team, with its day",
        );
        ok(
          text(cards[2]).includes(
            fill(lang, "aiaic.wpay.line.paid_out_practice", { day: PAID_OUT_DAY }),
          ),
          "recorded as paid to the warehouse: practice, no money moved",
        );
        ok(
          !cards[0]?.querySelector('[data-testid="wpay-mine-receipt-words"]'),
          "no words on a cancelled one",
        );
        ok(
          cards[1]?.querySelector('[data-testid="wpay-mine-receipt-cancel-open"]'),
          "Cancel on a held one",
        );
      } finally {
        await p.done();
      }
    }
    // a guest: nothing drawn and nothing read
    resetWorld();
    world.signedIn = false;
    const g = await mount("en", () => h(app.ui.MyWarehousePayments));
    try {
      await settle(150);
      ok(!g.q('[data-testid="wpay-mine"]'), "a guest has no such list");
      assert.deepEqual(
        world.sent.filter((s) => s.name === "getMyWarehousePayments"),
        [],
      );
    } finally {
      await g.done();
    }
    // a failed read: said quietly; AIAIC without the route (before its push is deployed): nothing; none held: nothing
    for (const [code, shown] of [
      ["aiaic_unavailable", true],
      ["not_found", false],
    ] as const) {
      resetWorld();
      world.mine = () => ({
        ok: false,
        problem: trade.problem(code, { status: code === "not_found" ? 404 : 503 }),
      });
      const f = await mount("en", () => h(app.ui.MyWarehousePayments));
      try {
        await settle(150);
        assert.equal(Boolean(f.q('[data-testid="wpay-mine-not-read"]')), shown, code);
        ok(!f.q('[data-testid="wpay-mine"]'), `${code}: no list`);
      } finally {
        await f.done();
      }
    }
    resetWorld();
    world.mine = () => ({
      ok: true,
      data: {
        ...wpay.wpayMineOf({ ...MIXED.answer, payments: [] }),
        cropNames: {},
        districtNames: {},
      },
    });
    const e = await mount("en", () => h(app.ui.MyWarehousePayments));
    try {
      await settle(150);
      assert.equal(
        e.text(),
        "",
        "no payment to a warehouse: the page is as before (the list emptied in memory)",
      );
    } finally {
      await e.done();
    }
  });

  test("WP12 a guest's storage answer has no such step; an empty list says to pay as today; AIAIC without the route says it does not take them here yet", async () => {
    resetWorld();
    world.signedIn = false;
    const g = await step("en");
    try {
      await settle(150);
      ok(!g.q('[data-testid="store-wpay"]'), "a guest has no such step: paying is an account's");
    } finally {
      await g.done();
    }
    resetWorld();
    // the practice list emptied in memory (no warehouse with a stated fee): said so, in her words
    world.offered = () => ({
      ok: true,
      data: { ...wpay.wpayOfferedOf({ ...NO_SUM.answer, warehouses: [] }), districtNames: {} },
    });
    const e = await step("mr");
    try {
      await openFold(e);
      assert.equal(
        text(await waitFor(() => e.q('[data-testid="store-wpay-none"]'), "none")),
        words("mr", "aiaic.wpay.none"),
      );
      ok(e.q('[data-testid="store-wpay-practice"]'), "practice still said");
    } finally {
      await e.done();
    }
    resetWorld();
    world.offered = () => ({ ok: false, problem: trade.problem("not_found", { status: 404 }) });
    const n = await step("hi");
    try {
      await openFold(n);
      assert.equal(
        text(await waitFor(() => n.q('[data-testid="store-wpay-not-on-server"]'), "the line")),
        words("hi", "aiaic.wpay.not_on_server"),
      );
    } finally {
      await n.done();
    }
  });

  test("WP13 every rupee figure on her screens is AIAIC's; display after the decision: the step comes after the answer and nothing of it reaches the storage plan's request; every control at least 44 px; no gendered word in the step's source", async () => {
    resetWorld();
    const figures = new Set<string>();
    const collect = (v: unknown) => {
      if (typeof v === "number") figures.add(trade.rupees(v));
      else if (Array.isArray(v)) v.forEach(collect);
      else if (v && typeof v === "object") Object.values(v).forEach(collect);
    };
    for (const r of [SUM, PAY, MIXED]) collect(r.answer);
    const shown: string[] = [];
    const p = await step("en");
    try {
      const press = await toCheck(p);
      shown.push(...(p.text().match(/₹[\d,]+(?:\.\d+)?/g) ?? []));
      world.pay = () => paidFor(PAY);
      await tap(press, "the press");
      await waitFor(() => p.q('[data-testid="store-wpay-done"]'), "her record");
      shown.push(...(p.text().match(/₹[\d,]+(?:\.\d+)?/g) ?? []));
      // every control of the step is at least 44 px (min-h-11 or more); the tick sits in a 48 px label
      for (const el of p.all("button, summary, select, input"))
        if ((el as HTMLInputElement).type === "checkbox")
          ok(
            /min-h-1[2-6]/.test(el.closest("label")?.className ?? ""),
            "the tick's label is 48 px",
          );
        else
          ok(
            /min-h-(11|12|14|16)/.test(el.className),
            `44 px at least: ${el.outerHTML.slice(0, 100)}`,
          );
    } finally {
      await p.done();
    }
    const m = await mount("en", () => h(app.ui.MyWarehousePayments));
    try {
      await waitFor(() => m.q('[data-testid="wpay-mine"]'), "the list");
      shown.push(...(m.text().match(/₹[\d,]+(?:\.\d+)?/g) ?? []));
      for (const el of m.all("button"))
        ok(/min-h-(11|12|14|16)/.test(el.className), el.outerHTML.slice(0, 100));
    } finally {
      await m.done();
    }
    ok(shown.length >= 8, `figures read: ${shown.length}`);
    for (const f of shown) ok(figures.has(f), `${f} is one of AIAIC's figures`);
    // DISPLAY AFTER THE DECISION: the step is drawn after the answer, under the same gate, and takes nothing from it
    const page = sourceOf("src/routes/storage.tsx");
    const answerAt = page.indexOf("<StorageAnswer");
    const stepAt = page.indexOf("<WarehousePayStep");
    ok(answerAt > 0 && stepAt > answerAt, "after the answer");
    ok(
      page.slice(page.lastIndexOf('{step === "answer" && answer ? (', stepAt), stepAt).length < 80,
      "under the answer's own gate",
    );
    const plan = page.slice(
      page.indexOf("useStoragePlan({"),
      page.indexOf("});", page.indexOf("useStoragePlan({")),
    );
    for (const gone of ["warehouse", "wpay", "months"])
      ok(!plan.includes(gone), `the plan's request takes no ${gone}`);
    const src = sourceOf("src/components/farm/aiaic/storage/WarehousePayStep.tsx");
    for (const gone of ["useStoragePlan", "getStoragePlan", "getStorageVerdict"])
      ok(!src.includes(gone), `the step asks no storage answer: ${gone}`);
    ok(!GENDERED.test(src), `no gendered word: ${GENDERED.exec(src)?.[0]}`);
    ok(
      !/[^\n]*\bcan_report\b/.test(sourceOf("src/components/farm/aiaic/WarehousePay.tsx")),
      "no can_report",
    );
  });

  test("WP14 the walk's critique, round 1: the months in two columns on a phone, so no word breaks", async () => {
    resetWorld();
    const p = await step("en");
    try {
      await openFold(p);
      await tap(
        await waitFor(() => p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari"),
        "Godavari",
      );
      const months = await waitFor(() => p.q('[data-testid="store-wpay-months"]'), "the months");
      const cls = months.className.split(/\s+/);
      ok(
        cls.includes("grid-cols-2") && cls.includes("sm:grid-cols-3"),
        `two columns: ${months.className}`,
      );
      ok(!cls.some((c) => /^min-\[\d+px\]:grid-cols-3$/.test(c)), "never three on a phone");
    } finally {
      await p.done();
    }
  });

  test("WP15 the walk's critique, round 1: her record's line names it a record of its day", async () => {
    resetWorld();
    assert.equal(words("en", "aiaic.wpay.receipt.ref"), "Record of {day}, AIAIC reference");
    for (const lang of LANGS) {
      const r = await mount(lang, () => h(Holder, { start: receiptOf(PAY_BAGS) }));
      try {
        const line = await waitFor(() => r.q('[data-testid="wpay-receipt-ref"]'), "the reference");
        assert.equal(
          text(line.parentElement),
          `${fill(lang, "aiaic.wpay.receipt.ref", { day: BAGS_DAY })} ${text(line)}`,
          `${lang}: a record of its day`,
        );
      } finally {
        await r.done();
      }
    }
  });

  test("WP16 the walk's critique, round 1: a per-bag warehouse's storage line says the bag's weight once", async () => {
    resetWorld();
    for (const lang of LANGS) {
      const r = await mount(lang, () => h(Holder, { start: receiptOf(PAY_BAGS) }));
      try {
        assert.equal(
          text(
            await waitFor(
              () => r.q('[data-testid="wpay-receipt-parts-storage"]'),
              "the storage line",
            ),
          ),
          fill(lang, "aiaic.wpay.sum.storage", {
            amount: "₹160",
            fee: fill(lang, "aiaic.wpay.fee.bag_plain", { rate: "₹4" }),
            quantity: fill(lang, "aiaic.wpay.bags", { n: "20", kg: "50" }),
            months: fill(lang, "aiaic.wpay.months.n", { n: 2 }),
          }),
          `${lang}: the bag's weight said once`,
        );
      } finally {
        await r.done();
      }
    }
  });

  // ------------------------------------------------------------------- push 10's fix round (AIAIC's check)
  test("WP17 under an answer that says sell now there is no step to pay a warehouse, and nothing is asked of AIAIC (it would push the storage the answer advised against)", async () => {
    const VERDICTS = ["sell_now"];
    for (const verdict of VERDICTS) {
      resetWorld();
      const p = await step("en", 12.5, { verdict });
      try {
        await settle(150);
        ok(!p.q('[data-testid="store-wpay"]'), `${String(verdict)}: no step at all`);
        assert.deepEqual(
          world.sent.filter((s) => s.name === "getMyWarehouses"),
          [],
          `${String(verdict)}: nothing asked of AIAIC's warehouses`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("WP24 under an answer that is not sure, or with no verdict, there is no step either, and nothing is asked of AIAIC", async () => {
    const VERDICTS = ["unsure", null];
    for (const verdict of VERDICTS) {
      resetWorld();
      const p = await step("en", 12.5, { verdict });
      try {
        await settle(150);
        ok(!p.q('[data-testid="store-wpay"]'), `${String(verdict)}: no step at all`);
        assert.deepEqual(
          world.sent.filter((s) => s.name === "getMyWarehouses"),
          [],
          `${String(verdict)}: nothing asked of AIAIC's warehouses`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("WP25 under an answer that says store: the answer's own best months chosen first and said, and a warehouse dearer than the rate the answer was worked out with said, with both of AIAIC's figures", async () => {
    // the page passes the answer's OWN verdict, best months and rate (never its own reckoning)
    const page = sourceOf("src/routes/storage.tsx");
    ok(page.includes("verdict={answer.card?.verdict.code ?? null}"), "the answer's own verdict");
    ok(
      page.includes("bestMonths={answer.card?.verdict.months ?? null}"),
      "the answer's own months",
    );
    ok(
      page.includes("answerRate={answer.card?.storage_cost?.value ?? null}"),
      "the answer's own rate",
    );
    const godavari = wpay.wpayOfferedOf(SUM.answer).warehouses.find((w) => w.user_id === GODAVARI);
    ok(godavari?.fee?.per_quintal_month_inr === 5.25, "AIAIC's rate for a quintal a month");
    for (const lang of LANGS) {
      resetWorld();
      // the answer was worked out with ₹5 a quintal a month and found 3 months best (a store answer's own figures)
      const p = await step(lang, 12.5, { verdict: "store", bestMonths: 3, answerRate: 5 });
      try {
        await openFold(p);
        await tap(
          await waitFor(() => p.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari"),
          "Godavari",
        );
        // the months were chosen first: the notice opens next, the months said as the answer's
        const agree = await waitFor(() => p.q('[data-testid="store-wpay-agree"]'), "the tick");
        ok(!p.q('[data-testid="store-wpay-month-3"]'), `${lang}: the months already chosen`);
        await tap(agree, "the tick");
        await tap(p.q('[data-testid="store-wpay-notice-continue"]'), "Continue");
        await waitFor(() => p.q('[data-testid="store-wpay-check-press"]'), "the press");
        assert.equal(
          text(p.q('[data-testid="store-wpay-check-best"]')),
          fill(lang, "aiaic.wpay.months.best", {
            months: fill(lang, "aiaic.wpay.months.n", { n: 3 }),
          }),
          `${lang}: the answer's best months said`,
        );
        assert.equal(
          text(p.q('[data-testid="store-wpay-check-dearer"]')),
          fill(lang, "aiaic.wpay.fee_above", { its: "₹5.25", answer: "₹5" }),
          `${lang}: a dearer warehouse said, both figures AIAIC's`,
        );
        ok(
          world.sent.some((s) => s.name === "getMyWarehouses" && s.data["months"] === 3),
          `${lang}: AIAIC's sum asked for the answer's months`,
        );
      } finally {
        await p.done();
      }
    }
    // a warehouse no dearer than the answer's rate: no such line
    resetWorld();
    const q = await step("en", 12.5, { verdict: "store", bestMonths: 3, answerRate: 6 });
    try {
      await openFold(q);
      await tap(
        await waitFor(() => q.q(`[data-testid="store-wpay-warehouse-${GODAVARI}"]`), "Godavari"),
        "Godavari",
      );
      await tap(
        await waitFor(() => q.q('[data-testid="store-wpay-agree"]'), "the tick"),
        "the tick",
      );
      await tap(q.q('[data-testid="store-wpay-notice-continue"]'), "Continue");
      await waitFor(() => q.q('[data-testid="store-wpay-check-press"]'), "the press");
      ok(
        !q.q('[data-testid="store-wpay-check-dearer"]'),
        "no dearer line at or below the answer's rate",
      );
    } finally {
      await q.done();
    }
  });

  test("WP18 every month is paid at the press and is not given back once the warehouse is paid: said in the check, in each language, as AIAIC's notice says it", async () => {
    ok(
      (notice?.en ?? []).join(" ").includes("Every month you choose is paid now, at your press"),
      "AIAIC's notice says it",
    );
    for (const lang of LANGS) {
      resetWorld();
      const p = await step(lang);
      try {
        await toCheck(p);
        assert.equal(
          text(p.q('[data-testid="store-wpay-check-months-paid"]')),
          words(lang, "aiaic.wpay.check.months_paid_now"),
          `${lang}: the months paid now, said at the check`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("WP19 a real account whose list AIAIC holds back (the owner's setting): only that AIAIC takes no warehouse money yet; no warehouse, no other line", async () => {
    const held = wpay.wpayOfferedOf(FEES_HELD.answer);
    assert.equal(held.fees_held, true);
    assert.deepEqual(held.warehouses, []);
    for (const lang of LANGS) {
      resetWorld();
      world.offered = () => offeredFor(FEES_HELD);
      const p = await step(lang);
      try {
        const fold = await openFold(p);
        const line = await waitFor(() => p.q('[data-testid="store-wpay-not-open"]'), "the line");
        assert.equal(text(fold), text(line), `${lang}: the line alone`);
        assert.equal(text(line), words(lang, "aiaic.wpay.not_open"));
        ok(!p.q('[data-testid="store-wpay-none"]'), `${lang}: never "no warehouse here"`);
      } finally {
        await p.done();
      }
    }
  });

  test("WP20 her early word confirms nothing: a short record of the warehouse said with both figures, her word said as before the record, and I deposited it offered again", async () => {
    const mine = wpay.wpayMineOf(DEP_SHORT.answer);
    const short = mine.payments.find((x) => x.steps.deposit?.short);
    ok(
      short && short.steps.word_before_record && short.can.deposited,
      "AIAIC's short record and her word again",
    );
    const before = wpay.wpayPaidOf(W_BEFORE.answer);
    ok(
      before?.payment.steps.word_before_record && !before.payment.can.deposited,
      "her first word, said before any record",
    );
    for (const lang of LANGS) {
      resetWorld();
      const p = await mount(lang, () => h(Holder, { start: short ?? null }));
      try {
        const line = await waitFor(() => p.q('[data-step="deposit_short"]'), "the short record");
        const q = (n: number | null) => wpay.quantityWords(tOf(lang), n ?? 0, "quintal", null);
        assert.equal(
          text(line),
          fill(lang, "aiaic.wpay.line.deposit_short", {
            quantity: q(short?.steps.deposit?.quantity ?? null),
            paid: q(short?.quantity ?? null),
          }),
          `${lang}: both of AIAIC's figures`,
        );
        assert.equal(
          text(p.q('[data-step="word"]')),
          fill(lang, "aiaic.wpay.line.word_before", { day: trade.dayOf(short?.steps.word) }),
          `${lang}: her word, before the warehouse's record`,
        );
        ok(p.q('[data-step="confirm"]'), `${lang}: her confirmation still waited for`);
        ok(p.q('[data-testid="wpay-receipt-deposited"]'), `${lang}: I deposited it, offered again`);
      } finally {
        await p.done();
      }
    }
  });

  test("WP21 who reads her problem: AIAIC's team only, said beside her choice of its kind, in each language", async () => {
    for (const lang of LANGS) {
      resetWorld();
      const p = await mount(lang, () => h(Holder, { start: receiptOf(PAY) }));
      try {
        await tap(
          await waitFor(
            () => p.q('[data-testid="wpay-receipt-problem-open"]'),
            "There is a problem",
          ),
          "There is a problem",
        );
        assert.equal(
          text(
            await waitFor(() => p.q('[data-testid="wpay-receipt-problem-who"]'), "who reads it"),
          ),
          words(lang, "aiaic.wpay.word.problem_who"),
          `${lang}: who reads it`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("WP22 her payments' heading never says paid: practice on a practice account, through AIAIC on a real one", async () => {
    for (const lang of LANGS) {
      ok(words(lang, "aiaic.wpay.mine.title").includes("AIAIC"), `${lang}: through AIAIC`);
      ok(!/\bpaid\b/i.test(words(lang, "aiaic.wpay.mine.title")), `${lang}: never "paid"`);
      resetWorld();
      world.mine = () => ({
        ok: true,
        data: {
          ...wpay.wpayMineOf(MIXED.answer),
          practice: false,
          practice_said: null,
          cropNames: {},
          districtNames: {},
        },
      });
      const p = await mount(lang, () => h(app.ui.MyWarehousePayments));
      try {
        assert.equal(
          text(await waitFor(() => p.q('[data-testid="wpay-mine-title"]'), "the heading")),
          words(lang, "aiaic.wpay.mine.title"),
          `${lang}: a real account's heading (a variant made here: the practice record read as a real account's)`,
        );
      } finally {
        await p.done();
      }
    }
  });

  test("WP23 WDRA's list's own name for the registration, said as the list's; where it names it otherwise, AIAIC's team's check said", async () => {
    const w = wpay.wpayOfferedOf(SUM.answer).warehouses.find((x) => x.user_id === GODAVARI);
    ok(
      w?.wdra?.found && w.wdra.name_differs && w.wdra.same_operator,
      "AIAIC's lookup and its team's word",
    );
    for (const lang of LANGS) {
      const t = tOf(lang);
      const said = wpay.wdraWords(t, w?.wdra ?? null);
      ok(
        said.startsWith(words(lang, "aiaic.wpay.wdra.found").split("{name}")[0] ?? "?"),
        `${lang}: the list's name said as the list's: ${said}`,
      );
      ok(said.includes(w?.wdra?.name ?? "?"), `${lang}: WDRA's own name`);
      ok(
        said.endsWith(words(lang, "aiaic.wpay.wdra.same_operator")),
        `${lang}: AIAIC's team's check said`,
      );
    }
    assert.equal(
      words("en", "aiaic.wpay.wdra.found"),
      "WDRA's list names this registration: {name}, valid until {until} (AIAIC's copy of WDRA's list of {list})",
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
      ms: 0,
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
        await (around ? around(t.run) : t.run());
        assert.deepEqual(unansweredCalls(), [], "no server function this suite does not answer");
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
