import type { AiaicProblem, AiaicResult } from "./aiaic-trade";

/*
 * WHERE TO SELL, AS HER PAGE SHOWS IT (push 5, 24 Dec 2026; AIAIC's POST /farmer/sell-where and its `short_list`, AIAIC's
 * contract section 48). AIAIC decides where to sell and builds the short list after the decision: only the mandis worth her
 * trip, its rule and cut-off in one dated sentence, the rest held back (never hidden), the day's chart, the trade-off and the
 * engine's break-even in plain words. Her app's server reads the answer and keeps only what the page shows
 * (`sellWhereShown`): no figure is worked out here, every sentence is AIAIC's in the language asked, the rows stay in
 * AIAIC's order, and the decision's id is carried as AIAIC sent it. No React here: the server reads it too.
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
  };
}

/** The row of the mandi AIAIC's answer names (its verdict's mandi), as the list marks it. */
export const choiceRow = (a: SellWhere): SellRow | null =>
  a.short_list?.rows.find((r) => r.is_aiaic_choice) ??
  a.short_list?.rows.find((r) => r.mandi === a.engine?.chosen) ??
  null;

/** The trade-off lines about the answer's own mandi: said on the board, under the verdict, never twice. */
export const CHOICE_LINES = ["choice_differs", "choice_not_compared"];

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
