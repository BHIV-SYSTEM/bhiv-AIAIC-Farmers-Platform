import { dayLabel } from "./aiaic-analysis";
import type { AiaicProblem, AiaicResult, StoragePrices } from "./aiaic-trade";

/*
 * WHERE TO SELL, AS HER PAGE SHOWS IT (push 5, 24 Dec 2026; AIAIC's POST /farmer/sell-where and its `short_list`, AIAIC's
 * contract section 48). AIAIC decides where to sell and builds the short list after the decision: only the mandis worth her
 * trip, its rule and cut-off in one dated sentence, the rest held back (never hidden), the day's chart, the trade-off and the
 * engine's break-even in plain words. Her app's server reads the answer and keeps only what the page shows
 * (`sellWhereShown`): no figure is worked out here, every sentence is AIAIC's in the language asked, the rows stay in
 * AIAIC's order, and the decision's id is carried as AIAIC sent it. No React here: the server reads it too.
 *
 * PUSH 5'S CHECK (24 Dec 2026): her taluka goes to AIAIC, whose list then measures from its main town and says where it
 * measures from (`start`, P5-1); the answer's own mandi that leaves her nothing after the trip is AIAIC's first line, said on
 * the board (`choice_keeps_nothing`, P5-2); one day is written one way, AIAIC's (`sellDay`, P5-7); and when no mandi within
 * her limit reported, AIAIC's nearest that did are kept and one wider limit is offered (`widerLimitOf`, P5-6).
 *
 * PUSH 6 (25 Dec 2026, item 2; AIAIC's contract section 49.2): AIAIC sets the price its answer names beside her district's
 * and her state's average, highest and lowest of a window of days (`price_context`), each with its reports, days, mandis
 * and source, and the district's months and years (`history`, the storage page's shape). Read after the decision and kept
 * as AIAIC sent it (`priceContextOf`): a block AIAIC could not build is `null` with its reason's code, a pool with too few
 * days or no price says so in AIAIC's sentence, and no average, high or low is ever worked out here.
 */

export type SellLang = "en" | "mr" | "hi";
export type ChartRole = "highest" | "nearby" | "best" | "lowest";

/** A point of the day's chart: a mandi's price that day, or a nearer mandi with none that day (`missing`, said in `text`). */
export type SellPoint = {
  role: ChartRole;
  mandi: string;
  mandi_shown: string;
  district: string | null;
  price_per_q: number | null;
  day: string | null;
  source: { id: string; name: string } | null;
  within_limit: boolean;
  straight_km: number | null;
  district_km: number | null;
  missing: "other_day" | "other_variety" | null;
  last_day: string | null;
  text: string | null;
  lang: string | null;
  keep_per_q: number | null;
};

/** A mandi of the full list, in AIAIC's order (listed first, then the held back, each group in AIAIC's order). */
export type SellRow = {
  mandi: string;
  mandi_shown: string;
  district: string | null;
  group: string;
  price_per_q: number | null;
  price_day: string | null;
  district_km: number | null;
  straight_km: number | null;
  trip_per_q: { low: number; high: number; used: number; basis: string } | null;
  trip_not_estimated: string | null;
  keep_per_q: number | null;
  listed: boolean;
  listed_because: string[];
  held_back_because: string | null;
  is_nearest: boolean;
  is_best: boolean;
  is_aiaic_choice: boolean;
};

/** One of AIAIC's sentences, with the language it is in (a line AIAIC holds no row for stays English and says so). */
export type SellLine = { code: string; text: string; lang: string | null };

export type ShortList = {
  rule: {
    code: string;
    compares: string;
    cut_off_pct: number | null;
    line_per_q: number | null;
    text: string;
    lang: string | null;
  };
  held_back: { n: number; text: string; lang: string | null };
  counts: { listed: number; held_back: number; full: number };
  keep: {
    basis: string;
    quantity_q: number | null;
    quantity_given: boolean;
    text: string | null;
    lang: string | null;
    deductions_text: string | null;
    deductions_lang: string | null;
  };
  /** The list's day: `shown` as AIAIC's own sentences write it, so the page writes the same day the same way (P5-7). */
  day: { iso: string | null; shown: string | null };
  /** Where AIAIC measured the list from, in its own sentence: her taluka's main town, or her district's centre (P5-1). */
  start: { code: string; text: string; lang: string | null; taluka: string | null } | null;
  best: string | null;
  aiaic_choice: string | null;
  rows: SellRow[];
  chart: {
    highest: SellPoint | null;
    nearby: SellPoint[];
    best: SellPoint | null;
    lowest: SellPoint | null;
  };
  trade_off: SellLine[];
};

/** What an item's data keeps: only what the page reads (a case's band and figure; a source's day). */
export type SellItemData = {
  fixed_band: string | null;
  case: string | null;
  value: number | null;
  observed_on: string | null;
};

export type SellSummaryItem = {
  kind: string;
  text: string;
  lang: string | null;
  priority: boolean;
  data: SellItemData | null;
};

export type SellWhere = {
  /** The language the page asked in. */
  lang: SellLang;
  available: boolean;
  price_day: string | null;
  limit_km: number | null;
  /** AIAIC's reason when it could not compare (`available` false), in its language. */
  reason: string | null;
  reason_code: string | null;
  reason_lang: string | null;
  engine: {
    decision_id: string | null;
    abstained: boolean;
    recommendation: string | null;
    confidence_band: string | null;
    chosen: string | null;
  } | null;
  summary: {
    action: { code: string; text: string; tone: string | null } | null;
    confidence: {
      shown_band: string | null;
      shown_text: string | null;
      cap_reasons: string[];
    } | null;
    sections: { id: string; title: string; items: SellSummaryItem[] }[];
  } | null;
  short_list: ShortList | null;
  /** Why AIAIC could not build the list (the error's kind): the answer stands without it. */
  short_list_error: string | null;
  /** AIAIC's nearest mandis that reported beyond her limit, nearest first, when none within it did (`beyond_radius`). */
  nearest_reported: SellNearest[];
  /** The price this answer names beside her district's and her state's averages (push 6, item 2), or null. */
  price_context: SellPriceContext | null;
  /** Why AIAIC could not set the price beside the averages (the error's kind): the answer stands without it. */
  price_context_error: string | null;
};

/** One end of a pool: a real price, its mandi and its day, as AIAIC names them. */
export type SellPoolEnd = {
  price_per_q: number;
  mandi_shown: string;
  district: string | null;
  day: string;
};

/** Her district's or her state's prices of the window, as AIAIC counted them. `available` false: no average, high or low,
 *  and `text` says why (too few days, or no price); `one_mandi`: the pool is one mandi's prices, said in `one_mandi_text`. */
export type SellPool = {
  scope: "district" | "state";
  place_shown: string | null;
  available: boolean;
  reason_code: string | null;
  reports: number | null;
  days: number | null;
  mandis: number | null;
  first_day: string | null;
  last_day: string | null;
  average_per_q: number | null;
  high: SellPoolEnd | null;
  low: SellPoolEnd | null;
  against: { code: "above" | "below" | "same"; gap_per_q: number | null; text: string } | null;
  one_mandi: boolean;
  one_mandi_text: string | null;
  counts_text: string | null;
  source: { dataset: string; publisher: string | null; licence: string | null } | null;
  text: string | null;
  lang: string | null;
};

export type SellPriceContext = {
  title: string | null;
  purpose: string | null;
  window: { days: number | null; from: string | null; to: string | null };
  today: {
    basis: string | null;
    mandi_shown: string | null;
    price_per_q: number | null;
    day: string | null;
    in_her_district: boolean;
    text: string | null;
  } | null;
  district: SellPool | null;
  state: SellPool | null;
  method: string | null;
  history: StoragePrices | null;
  lang: string | null;
};

/** A mandi beyond her limit that reported, as AIAIC's refusal names it: its price before her costs, its own day, and the
 *  distance AIAIC compared with her limit (between the two districts' centres). */
export type SellNearest = {
  mandi: string;
  mandi_shown: string;
  district: string | null;
  price_per_q: number | null;
  day: string | null;
  km: number | null;
};

// ------------------------------------------------------------------------------------------- reading the answer

const rec = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const ROLES: readonly ChartRole[] = ["highest", "nearby", "best", "lowest"];

function pointOf(v: unknown): SellPoint | null {
  const p = rec(v);
  const mandi = str(p?.["mandi"]);
  if (!p || !mandi) return null;
  const role = ROLES.find((r) => r === p["role"]) ?? "nearby";
  const source = rec(p["source"]);
  const missing =
    p["missing"] === "other_day" || p["missing"] === "other_variety" ? p["missing"] : null;
  return {
    role,
    mandi,
    mandi_shown: str(p["mandi_shown"]) ?? mandi,
    district: str(p["district"]),
    price_per_q: missing ? null : num(p["price_per_q"]),
    day: str(p["day"]),
    source:
      source && str(source["id"])
        ? { id: String(source["id"]), name: str(source["name"]) ?? String(source["id"]) }
        : null,
    within_limit: p["within_limit"] !== false,
    straight_km: num(p["straight_km"]),
    district_km: num(p["district_km"]),
    missing,
    last_day: str(p["last_day"]),
    text: str(p["text"]),
    lang: str(p["lang"]),
    keep_per_q: num(p["keep_per_q"]),
  };
}

function rowOf(v: unknown): SellRow | null {
  const r = rec(v);
  const mandi = str(r?.["mandi"]);
  if (!r || !mandi) return null;
  const trip = rec(r["trip_per_q"]);
  const low = num(trip?.["low"]);
  const high = num(trip?.["high"]);
  const used = num(trip?.["used"]);
  return {
    mandi,
    mandi_shown: str(r["mandi_shown"]) ?? mandi,
    district: str(r["district"]),
    group: str(r["group"]) ?? "",
    price_per_q: num(r["price_per_q"]),
    price_day: str(r["price_day"]),
    district_km: num(r["district_km"]),
    straight_km: num(r["straight_km"]),
    trip_per_q:
      low !== null && high !== null && used !== null
        ? { low, high, used, basis: str(trip?.["basis"]) ?? "" }
        : null,
    trip_not_estimated: str(r["trip_not_estimated"]),
    keep_per_q: num(r["keep_per_q"]),
    listed: r["listed"] === true,
    listed_because: list(r["listed_because"]).filter((x): x is string => typeof x === "string"),
    held_back_because: str(r["held_back_because"]),
    is_nearest: r["is_nearest"] === true,
    is_best: r["is_best"] === true,
    is_aiaic_choice: r["is_aiaic_choice"] === true,
  };
}

const lineOf = (v: unknown): SellLine | null => {
  const l = rec(v);
  const text = str(l?.["text"]);
  return text ? { code: str(l?.["code"]) ?? "", text, lang: str(l?.["lang"]) } : null;
};

function shortListOf(v: unknown): ShortList | null {
  const s = rec(v);
  const rule = rec(s?.["rule"]);
  const held = rec(s?.["held_back"]);
  const ruleText = str(rule?.["text"]);
  const heldText = str(held?.["text"]);
  if (!s || !rule || !ruleText || !held || !heldText) return null;
  const counts = rec(s["counts"]);
  const keep = rec(s["keep"]);
  const chart = rec(s["chart"]);
  const day = rec(s["day"]);
  const start = rec(s["start"]);
  const startText = str(start?.["text"]);
  return {
    rule: {
      code: str(rule["code"]) ?? "",
      compares: str(rule["compares"]) ?? "",
      cut_off_pct: num(rule["cut_off_pct"]),
      line_per_q: num(rule["line_per_q"]),
      text: ruleText,
      lang: str(rule["lang"]),
    },
    held_back: { n: num(held["n"]) ?? 0, text: heldText, lang: str(held["lang"]) },
    counts: {
      listed: num(counts?.["listed"]) ?? 0,
      held_back: num(counts?.["held_back"]) ?? 0,
      full: num(counts?.["full"]) ?? 0,
    },
    keep: {
      basis: str(keep?.["basis"]) ?? "",
      quantity_q: num(keep?.["quantity_q"]),
      quantity_given: keep?.["quantity_given"] === true,
      text: str(keep?.["text"]),
      lang: str(keep?.["lang"]),
      deductions_text: str(keep?.["deductions_text"]),
      deductions_lang: str(keep?.["deductions_lang"]),
    },
    day: { iso: str(day?.["iso"]), shown: str(day?.["shown"]) },
    start:
      start && startText
        ? {
            code: str(start["code"]) ?? "",
            text: startText,
            lang: str(start["lang"]),
            taluka: str(rec(start["taluka"])?.["taluka"]),
          }
        : null,
    best: str(s["best"]),
    aiaic_choice: str(s["aiaic_choice"]),
    rows: list(s["rows"])
      .map(rowOf)
      .filter((r): r is SellRow => r !== null),
    chart: {
      highest: pointOf(chart?.["highest"]),
      nearby: list(chart?.["nearby"])
        .map(pointOf)
        .filter((p): p is SellPoint => p !== null),
      best: pointOf(chart?.["best"]),
      lowest: pointOf(chart?.["lowest"]),
    },
    trade_off: list(s["trade_off"])
      .map(lineOf)
      .filter((l): l is SellLine => l !== null),
  };
}

function summaryOf(v: unknown): SellWhere["summary"] {
  const s = rec(v);
  if (!s) return null;
  const action = rec(s["action"]);
  const conf = rec(s["confidence"]);
  return {
    action:
      action && str(action["text"])
        ? {
            code: str(action["code"]) ?? "",
            text: String(action["text"]),
            tone: str(action["tone"]),
          }
        : null,
    confidence: conf
      ? {
          shown_band: str(conf["shown_band"]),
          shown_text: str(conf["shown_text"]),
          cap_reasons: list(conf["cap_reasons"]).filter((x): x is string => typeof x === "string"),
        }
      : null,
    sections: list(s["sections"]).flatMap((sec) => {
      const one = rec(sec);
      const id = str(one?.["id"]);
      if (!one || !id) return [];
      const items = list(one["items"]).flatMap((it) => {
        const i = rec(it);
        const text = str(i?.["text"]);
        if (!i || !text) return [];
        const data = rec(i["data"]);
        return [
          {
            kind: str(i["kind"]) ?? "text",
            text,
            lang: str(i["lang"]),
            priority: i["priority"] === true,
            data: data
              ? {
                  fixed_band: str(data["fixed_band"]),
                  case: str(data["case"]),
                  value: num(data["value"]),
                  observed_on: str(data["observed_on"]),
                }
              : null,
          },
        ];
      });
      return [{ id, title: str(one["title"]) ?? "", items }];
    }),
  };
}

/**
 * AIAIC's answer kept to what her page shows: its verdict and how sure, its short list, AIAIC's reason when it could not
 * compare. The engine's working (its options, its intelligence record, its assumptions) stays on this server. The rows keep
 * AIAIC's order; nothing is computed.
 */
export function sellWhereShown(raw: unknown, lang: SellLang): SellWhere {
  const r = rec(raw) ?? {};
  const engine = rec(r["engine"]);
  const detail = rec(engine?.["recommendation_detail"]);
  return {
    lang,
    available: r["available"] === true,
    price_day: str(r["price_day"]),
    limit_km: num(r["limit_km"]),
    reason: str(r["reason"]),
    reason_code: str(r["reason_code"]),
    reason_lang: str(r["reason_lang"]),
    engine: engine
      ? {
          decision_id: str(engine["decision_id"]),
          abstained: engine["abstained"] === true,
          recommendation: str(engine["recommendation"]),
          confidence_band: str(engine["confidence_band"]),
          chosen: str(detail?.["chosen"]),
        }
      : null,
    summary: summaryOf(r["summary"]),
    short_list: shortListOf(r["short_list"]),
    short_list_error: str(r["short_list_error"]),
    price_context: priceContextOf(r["price_context"]),
    price_context_error: str(r["price_context_error"]),
    nearest_reported: list(r["beyond_radius"]).flatMap((v) => {
      const n = rec(v);
      const mandi = str(n?.["mandi"]);
      if (!n || !mandi) return [];
      return [
        {
          mandi,
          mandi_shown: str(n["mandi_shown"]) ?? mandi,
          district: str(n["district"]),
          price_per_q: num(n["gross_price"]),
          day: str(n["price_day"]),
          km: num(n["km"]),
        },
      ];
    }),
  };
}

function poolEndOf(v: unknown): SellPoolEnd | null {
  const e = rec(v);
  const price = num(e?.["price_per_q"]);
  const day = str(e?.["day"]);
  const mandi = str(e?.["mandi_shown"]) ?? str(e?.["mandi"]);
  return e && price !== null && day && mandi
    ? { price_per_q: price, mandi_shown: mandi, district: str(e["district"]), day }
    : null;
}

function poolOf(v: unknown, scope: "district" | "state"): SellPool | null {
  const b = rec(v);
  if (!b) return null;
  const against = rec(b["against"]);
  const code = against?.["code"];
  const source = rec(b["source"]);
  const available = b["available"] === true;
  return {
    scope,
    place_shown: str(b["place_shown"]),
    available,
    reason_code: str(b["reason_code"]),
    reports: num(b["reports"]),
    days: num(b["days"]),
    mandis: num(b["mandis"]),
    first_day: str(b["first_day"]),
    last_day: str(b["last_day"]),
    // a pool AIAIC withheld shows no figure, whatever the block holds
    average_per_q: available ? num(b["average_per_q"]) : null,
    high: available ? poolEndOf(b["high"]) : null,
    low: available ? poolEndOf(b["low"]) : null,
    against:
      available &&
      against &&
      (code === "above" || code === "below" || code === "same") &&
      str(against["text"])
        ? { code, gap_per_q: num(against["gap_per_q"]), text: str(against["text"]) ?? "" }
        : null,
    one_mandi: b["one_mandi"] === true,
    one_mandi_text: str(b["one_mandi_text"]),
    counts_text: str(b["counts_text"]),
    source: str(source?.["dataset"])
      ? {
          dataset: str(source?.["dataset"]) ?? "",
          publisher: str(source?.["publisher"]),
          licence: str(source?.["licence"]),
        }
      : null,
    text: str(b["text"]),
    lang: str(b["lang"]),
  };
}

/** The months and years AIAIC sends with the averages, in the storage page's shape; null when it sends none. */
function historyOf(v: unknown): StoragePrices | null {
  const h = rec(v);
  if (!h || !Array.isArray(h["months"]) || !Array.isArray(h["years"])) return null;
  return h as unknown as StoragePrices;
}

/** AIAIC's `price_context`, kept to what her page shows, or null when the answer holds none. */
export function priceContextOf(v: unknown): SellPriceContext | null {
  const c = rec(v);
  if (!c) return null;
  const today = rec(c["today"]);
  const win = rec(c["window"]);
  const method = rec(c["method"]);
  return {
    title: str(c["title"]),
    purpose: str(c["purpose"]),
    window: { days: num(win?.["days"]), from: str(win?.["from"]), to: str(win?.["to"]) },
    today: today
      ? {
          basis: str(today["basis"]),
          mandi_shown: str(today["mandi_shown"]) ?? str(today["mandi"]),
          price_per_q: num(today["price_per_q"]),
          day: str(today["day"]),
          in_her_district: today["in_her_district"] === true,
          text: str(today["text"]),
        }
      : null,
    district: poolOf(c["district"], "district"),
    state: poolOf(c["state"], "state"),
    method: str(method?.["text"]),
    history: historyOf(c["history"]),
    lang: str(c["lang"]),
  };
}

/** What her page asks, in AIAIC's own boxes (`SellWhereIn`): her quantity, her taluka (one her district's list holds) and a
 *  limit she widened, each only when given. The page and her app's server both write the question with this. */
export function sellAskOf(q: {
  crop: string;
  district: string;
  state: string;
  lang: SellLang;
  quantity_q?: number | null | undefined;
  taluka?: string | null | undefined;
  radius_km?: number | null | undefined;
}) {
  const taluka = (q.taluka ?? "").trim();
  return {
    crop: q.crop,
    district: q.district,
    state: q.state,
    lang: q.lang,
    ...(q.quantity_q ? { quantity_q: q.quantity_q } : {}),
    ...(taluka ? { taluka } : {}),
    ...(q.radius_km ? { radius_km: q.radius_km } : {}),
  };
}

/** A day as AIAIC's own sentences write it (its `fmt_day`): ISO in English, d/m/yyyy in Marathi and Hindi. The page writes
 *  every day this way, so the rule line's day and the frame's are one (push 5's check, P5-7). */
export function sellDay(day: string | null | undefined, lang: string): string {
  if (!day) return "";
  return lang === "en" ? day.slice(0, 10) : dayLabel(day, lang);
}

/** AIAIC's own bound on her limit (`SellWhereIn.radius_km`: 10 to 1000 km). */
export const LIMIT_KM_MAX = 1000;

/**
 * The one wider limit her page offers when no mandi within hers reported (AIAIC's `none_within_limit`, whose reason asks
 * her to widen it): the distance of the nearest mandi that did, up to the next 50 km, so that mandi is compared; never past
 * AIAIC's bound. null: not that refusal, no limit or no mandi named, or the nearest past the bound. A step of the page's,
 * not a rule of the decision: AIAIC decides with whatever limit she sends, and its answer says what she keeps after the
 * longer trip.
 */
export function widerLimitOf(a: SellWhere): number | null {
  if (a.available || a.reason_code !== "none_within_limit" || a.limit_km === null) return null;
  const km = a.nearest_reported.map((r) => r.km).filter((k): k is number => k !== null && k > 0);
  if (!km.length) return null;
  const wider = Math.ceil(Math.min(...km) / 50) * 50;
  return wider > a.limit_km && wider <= LIMIT_KM_MAX ? wider : null;
}

/** The row of the mandi AIAIC's answer names (its verdict's mandi), as the list marks it. */
export const choiceRow = (a: SellWhere): SellRow | null =>
  a.short_list?.rows.find((r) => r.is_aiaic_choice) ??
  a.short_list?.rows.find((r) => r.mandi === a.engine?.chosen) ??
  null;

/** The trade-off lines about the answer's own mandi: said on the board, under the verdict, never twice; the one that says it
 *  leaves her nothing after the trip comes first, as AIAIC orders it (push 5's check, P5-2). */
export const CHOICE_LINES = ["choice_keeps_nothing", "choice_differs", "choice_not_compared"];

/** What she keeps at a mandi, as the page says it: AIAIC's figure when it leaves her something; "nothing" when the trip
 *  costs as much as the price or more (never a negative amount, P5-2); null when AIAIC worked none out. */
export const keepOf = (keep: number | null): { nothing: boolean; per_q: number | null } | null =>
  keep === null
    ? null
    : keep > 0
      ? { nothing: false, per_q: keep }
      : { nothing: true, per_q: null };

export type SellShown =
  | { show: "loading" }
  | { show: "failed"; problem: AiaicProblem | null }
  | { show: "empty" }
  | { show: "answer"; answer: SellWhere };

/** What the page shows from its read: never a blank. `problem` null: this app's own server could not be read. */
export function sellShown(read: {
  data: AiaicResult<SellWhere> | undefined;
  isError: boolean;
}): SellShown {
  if (!read.data) return read.isError ? { show: "failed", problem: null } : { show: "loading" };
  if (!read.data.ok) return { show: "failed", problem: read.data.problem };
  const a = read.data.data;
  const holds = a.available ? Boolean(a.summary?.action || a.short_list) : Boolean(a.reason);
  return holds ? { show: "answer", answer: a } : { show: "empty" };
}
