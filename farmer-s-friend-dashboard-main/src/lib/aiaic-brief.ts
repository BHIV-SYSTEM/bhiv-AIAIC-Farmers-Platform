/**
 * HER DAY AT A GLANCE AND THE RISKS TO HER INCOME, AS HER SCREENS READ THEM (push 6, items 7 and 9; 25 Dec 2026).
 *
 * AIAIC's `GET /view/brief` (its contract, section 10) and `GET /places/income-risks`, kept field by field to what her
 * screens show (her server keeps nothing else of either answer). Every sentence is AIAIC's, in her language; no figure is
 * worked out here and nothing is decided here: each answer was made and recorded by AIAIC's engine before it is shown
 * (display after the decision, never before; a decision's id is read, never made).
 *
 * THE BRIEF: the lines to act on are the engine's own verdicts that may lead (AIAIC's `do`), each said as a "do" (`act`)
 * or a "careful" (`caution`), cautions first, each with how sure, its source and its day, and the lines to read before
 * acting behind one counted button (the owner's D-138). Its tiles: the district's price of her crop, then ONE TILE PER
 * DECISION (two services may stand on one decision: the water and the crop answers are one), each with how sure, its
 * reason, what AIAIC says it leaves out, its source and its day. The UNCALIBRATED line comes first, as every answer
 * carries it. What AIAIC did not answer is said, with its reason.
 *
 * THE RISKS: information, never advice (AIAIC's `decides: false`). Each fact with whose figure it is (her district, the
 * whole state, the crop), its source and its date, or AIAIC's words on why it has no date; a fact held with no source is
 * not drawn (a claim with nothing behind it); a fact not held is said as not held; and what AIAIC holds nothing of.
 */

const recordOf = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const textOf = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const listOf = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const numberOf = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;
const texts = (v: unknown): string[] =>
  listOf(v)
    .map((x) => textOf(recordOf(x)?.["text"]) ?? textOf(x))
    .filter((x): x is string => Boolean(x));

// ---------------------------------------------------------------------------------------------- one fact

/** One fact AIAIC holds (or does not hold) about her crop here: AIAIC's crop-signal item, with its date's words. */
export type Fact = {
  key: string;
  held: boolean;
  /** `caution` only where AIAIC's own rule says so; never "good". */
  tone: "caution" | "info";
  sentence: string;
  /** Whose figure it is (this district, the whole state, the crop), in her language. */
  grain_text: string | null;
  source: string | null;
  /** The day or the years the figure is of. */
  as_of: string | null;
  /** AIAIC's words where a fact has no date (a property of the crop; a page the institute did not date). */
  date_text: string | null;
};

export function factOf(raw: unknown): Fact | null {
  const r = recordOf(raw);
  const key = textOf(r?.["key"]);
  const sentence = textOf(r?.["sentence"]);
  if (!r || !key || !sentence) return null;
  const held = r["held"] === true;
  return {
    key,
    held,
    tone: held && r["tone"] === "caution" ? "caution" : "info",
    sentence,
    grain_text: held ? textOf(r["grain_text"]) : null,
    source: held ? textOf(r["source"]) : null,
    as_of: held ? textOf(r["as_of"]) : null,
    date_text: held ? textOf(r["date_text"]) : null,
  };
}

/** A held fact is drawn only with its source; one not held is said (the crop signals' rule). */
export const factDrawn = (f: Fact): boolean => (f.held ? Boolean(f.source) : true);

const factsOf = (v: unknown): Fact[] =>
  listOf(v)
    .map(factOf)
    .filter((f): f is Fact => Boolean(f) && factDrawn(f as Fact));

// ---------------------------------------------------------------------------------------- the risks answer

export type RiskGroup = { key: string; title: string; facts: Fact[] };

export type IncomeRisks = {
  title: string;
  purpose: string | null;
  crop_name: string;
  district: string;
  as_of: string | null;
  groups: RiskGroup[];
  not_held_title: string | null;
  not_held: { key: string; sentence: string }[];
  /** How many of the facts AIAIC looked for it holds, of how many (AIAIC's count). */
  held: number | null;
  of: number | null;
  note: string | null;
  lang: string;
  uncalibrated: boolean;
  pending_native_review: boolean;
};

/** AIAIC's risks answer as her page shows it, or null when it is not one (no title, crop or district named). */
export function risksOf(raw: unknown): IncomeRisks | null {
  const r = recordOf(raw);
  const title = textOf(r?.["title"]);
  const crop_name = textOf(r?.["crop_name"]);
  const district = textOf(r?.["district"]);
  if (!r || !title || !crop_name || !district) return null;
  const groups: RiskGroup[] = [];
  for (const g of listOf(r["groups"])) {
    const gr = recordOf(g);
    const key = textOf(gr?.["key"]);
    const gTitle = textOf(gr?.["title"]);
    const facts = factsOf(gr?.["items"]);
    if (key && gTitle && facts.length) groups.push({ key, title: gTitle, facts });
  }
  const not_held: { key: string; sentence: string }[] = [];
  for (const n of listOf(r["not_held"])) {
    const nr = recordOf(n);
    const key = textOf(nr?.["key"]);
    const sentence = textOf(nr?.["sentence"]);
    if (key && sentence) not_held.push({ key, sentence });
  }
  return {
    title,
    purpose: textOf(r["purpose"]),
    crop_name,
    district,
    as_of: textOf(r["as_of"]),
    groups,
    not_held_title: textOf(r["not_held_title"]),
    not_held,
    held: numberOf(r["held"]),
    of: numberOf(r["of"]),
    note: textOf(r["note"]),
    lang: textOf(r["lang"]) ?? "en",
    // every answer carries it; an answer that does not say it is checked is read as not checked
    uncalibrated: r["uncalibrated"] !== false,
    pending_native_review: r["pending_native_review"] === true,
  };
}

// ---------------------------------------------------------------------------------------- the Today brief

/** A line to act on: the engine's own verdict, as a "do" (`act`) or a "careful" (`caution`). */
export type BriefLine = {
  text: string;
  tone: "act" | "caution";
  band_text: string | null;
  source: string | null;
  observed_on: string | null;
  decision_id: string | null;
  /** The lines to read before acting, in AIAIC's order. */
  must_read: string[];
};

/** One decision: the services it answers, in AIAIC's order (`services`, their names in her language). */
export type BriefTile = {
  key: string;
  decision_id: string | null;
  services: string[];
  action: string;
  tone: "act" | "caution" | "none";
  band_text: string | null;
  reason: string | null;
  abstained: boolean;
  source: string | null;
  observed_on: string | null;
  /** What AIAIC says the answer leaves out ("prices before your transport"), in her language. */
  held_back_text: string | null;
  must_read: string[];
};

export type BriefPrice =
  | {
      available: true;
      day: string | null;
      price: number;
      reading: string | null;
      band_note: string | null;
      left_out_note: string | null;
      source: string | null;
    }
  | { available: false; reason: string | null };

export type TodayBrief = {
  district: string;
  crop_name: string;
  lang: string;
  /** AIAIC's line that farm scientists have not checked it, in her language: it comes first. */
  uncalibrated: string | null;
  lines: BriefLine[];
  /** AIAIC's line on the verdicts left out of the lines to act on, where some were. */
  left_out_note: string | null;
  tiles: BriefTile[];
  not_answered: { service: string; sentence: string }[];
  price: BriefPrice | null;
  indications: Fact[];
  as_of: string | null;
  note: string | null;
  pending_native_review: boolean;
};

/** Cautions first, each kind in AIAIC's own order. */
export function linesFirstCautions(lines: BriefLine[]): BriefLine[] {
  return [
    ...lines.filter((l) => l.tone === "caution"),
    ...lines.filter((l) => l.tone !== "caution"),
  ];
}

function lineOf(raw: unknown): BriefLine | null {
  const r = recordOf(raw);
  const text = textOf(r?.["text"]);
  if (!r || !text) return null;
  return {
    text,
    tone: r["tone"] === "caution" ? "caution" : "act",
    band_text: textOf(r["band_text"]),
    source: textOf(r["source"]),
    observed_on: textOf(r["observed_on"]),
    decision_id: textOf(r["decision_id"]),
    must_read: texts(r["must_read"]),
  };
}

/** ONE TILE PER DECISION: verdicts that share a decision id are one tile naming every service it answers. */
export function tilesOf(verdicts: unknown): BriefTile[] {
  const out: BriefTile[] = [];
  for (const raw of listOf(verdicts)) {
    const v = recordOf(raw);
    const action = recordOf(v?.["action"]);
    const words = textOf(action?.["text"]);
    const service = textOf(v?.["service"]);
    if (!v || !words || !service) continue;
    const name = textOf(v["service_name"]) ?? service;
    const id = textOf(v["decision_id"]);
    const same = id ? out.find((o) => o.decision_id === id) : undefined;
    if (same) {
      same.services.push(name);
      continue;
    }
    const tone = action?.["tone"];
    out.push({
      key: id ?? service,
      decision_id: id,
      services: [name],
      action: words,
      tone: tone === "caution" ? "caution" : tone === "act" ? "act" : "none",
      band_text: textOf(v["band_text"]),
      reason: textOf(v["reason"]),
      abstained: v["abstained"] === true,
      source: textOf(v["source"]),
      observed_on: textOf(v["observed_on"]),
      held_back_text: textOf(v["held_back_text"]),
      must_read: texts(v["must_read"]),
    });
  }
  return out;
}

function priceOf(raw: unknown): BriefPrice | null {
  const r = recordOf(raw);
  if (!r) return null;
  const price = numberOf(r["price"]);
  if (r["available"] === true && price !== null && price > 0)
    return {
      available: true,
      day: textOf(r["day"]),
      price,
      reading: textOf(r["reading"]),
      band_note: textOf(r["band_note"]),
      left_out_note: textOf(r["left_out_note"]),
      source: textOf(r["source"]),
    };
  return { available: false, reason: textOf(r["reason"]) };
}

/** AIAIC's brief as her page shows it, or null when it is not one (its crop or its district not named). */
export function briefOf(raw: unknown): TodayBrief | null {
  const r = recordOf(raw);
  const district = textOf(r?.["district"]);
  const crop_name = textOf(r?.["crop_name"]);
  if (!r || !district || !crop_name) return null;
  const not_answered: { service: string; sentence: string }[] = [];
  for (const n of listOf(r["not_answered"])) {
    const nr = recordOf(n);
    const service = textOf(nr?.["service"]);
    const sentence = textOf(nr?.["sentence"]);
    if (service && sentence) not_answered.push({ service, sentence });
  }
  return {
    district,
    crop_name,
    lang: textOf(r["lang"]) ?? "en",
    uncalibrated: textOf(r["uncalibrated"]),
    lines: linesFirstCautions(
      listOf(r["do"])
        .map(lineOf)
        .filter((l): l is BriefLine => Boolean(l)),
    ),
    left_out_note: textOf(r["do_left_out_note"]),
    tiles: tilesOf(r["verdicts"]),
    not_answered,
    price: priceOf(r["price"]),
    indications: factsOf(r["crop_indications"]),
    as_of: textOf(r["as_of"]),
    note: textOf(r["note"]),
    pending_native_review: r["pending_native_review"] === true,
  };
}

/** A tile's lines to read are shown on the tile only when no line to act on above already shows that decision's. */
export function tileReadsOwn(tile: BriefTile, lines: BriefLine[]): boolean {
  return (
    Boolean(tile.must_read.length) &&
    !lines.some((l) => l.decision_id && l.decision_id === tile.decision_id)
  );
}
