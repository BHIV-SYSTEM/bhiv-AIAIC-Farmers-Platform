/**
 * PAYING A WAREHOUSE'S OWN STORAGE FEE THROUGH AIAIC (push 10, 28 Dec 2026; AIAIC's contract section 17af, its routes
 * `GET /farmer/trade/warehouses`, `POST` and `GET /farmer/trade/warehouse-payments`, `POST .../{payment_id}/word`).
 *
 * AIAIC DECIDES EVERYTHING HERE AND THIS APP DRAWS IT: which warehouses can be paid, each warehouse's own stated fee and
 * its WDRA registration as AIAIC's copy of WDRA's list says it, the sum for a quantity and a number of months (every
 * part to the paisa, AIAIC's: nothing is multiplied or added here), whether a payment can be made now and why not, the
 * notice read before any money could move, the record kept after, and each step's moment. Every money step of a real
 * payment is behind the owner's switch (`storage.warehouse_payments`, off): while it is off AIAIC refuses a real one
 * (`warehouse_payments_off`; switched on, `warehouse_payments_not_ready` until its go-live items), and a practice
 * account's payment runs the whole way and says, on every answer, that no money moves (`practice_said`).
 *
 * THE READERS keep, field by field, only what the screens show (strings, numbers and booleans of AIAIC's declared
 * shape): never AIAIC's English sentences (a refusal is worded here from its code), its trace, another account's id or
 * anything AIAIC may add later. A warehouse's account id is kept (the press names it); a payment's id is kept (a word on
 * it names it). The word helpers say each fact in the reader's language from its code and AIAIC's own figures.
 */
import { dayOf, rupees, type AiaicProblem, type Json } from "./aiaic-trade";

export type WpayLang = "en" | "mr" | "hi";
/** One sentence of AIAIC's in each of the three languages (`practice_said`, the record's `said`). */
export type WpaySaid = Record<WpayLang, string>;

/** A warehouse's WDRA registration as AIAIC's copy of WDRA's list says it (found: WDRA's own name and validity), or
 *  that the copy does not hold its number (the copy holds organisation-run warehouses only: never "not registered").
 *  `name_differs`: WDRA's list names it otherwise than the warehouse is named here, and AIAIC's team confirmed they are
 *  the same operator (`same_operator`; AIAIC's check P10-7): her line says whose name the list holds. */
export type WpayWdra = {
  found: boolean;
  wh_id: string | null;
  name: string | null;
  valid_upto: string | null;
  valid_today: boolean | null;
  list_date: string | null;
  name_differs: boolean;
  same_operator: boolean;
};

/** The warehouse's own fee, as it stated it to AIAIC's team. `handling_inr` null with `handling_stated` false: it
 *  stated none (never 0: ask it). */
export type WpayFee = {
  rate_inr: number;
  unit: "quintal" | "bag";
  bag_kg: number | null;
  /** its rate for a quintal a month, AIAIC's arithmetic on its own figures (a bag's rate x 100 / its weight), for the
   *  storage answer's own rate beside it (AIAIC's check P10-12); null where AIAIC gave none */
  per_quintal_month_inr: number | null;
  handling_inr: number | null;
  handling_stated: boolean;
  charged_when: string | null;
  stated_how: string | null;
  stated_on: string | null;
};

/** AIAIC's sum for a quantity (in the fee's own unit) and a number of months, each part to the paisa. */
export type WpaySum = {
  quantity: number;
  months: number;
  storage_inr: number;
  handling_inr: number | null;
  handling_stated: boolean;
  amount_inr: number;
  /** AIAIC says it takes no commission and adds no tax line (`commission_not_set`, `no_tax_line`). */
  nothing_added: boolean;
};

export type WpayWarehouse = {
  user_id: string;
  display_name: string;
  district: string | null;
  practice: boolean;
  wdra: WpayWdra | null;
  fee: WpayFee | null;
  sum: WpaySum | null;
  /** why AIAIC gave no sum: `quantity_and_months_not_given`, `whole_bags_only` */
  sum_why: string | null;
  can_pay: boolean;
  /** why it cannot be paid now (AIAIC's code; its sentence stays with AIAIC) */
  why_not: string | null;
};

/** AIAIC's notice, read before any money could move: its version and its lines in each language. */
export type WpayNotice = { version: string; en: string[]; mr: string[]; hi: string[] };

/** The warehouses AIAIC offers for payment (`GET /farmer/trade/warehouses`). */
export type WpayOffered = {
  practice: boolean;
  practice_said: WpaySaid | null;
  /** real payments can run on AIAIC's server now (the owner's switch on and every go-live item set) */
  real_open: boolean;
  /** why a real account cannot pay now (AIAIC's code), or null */
  why_not: string | null;
  warehouses: WpayWarehouse[];
  /** a real account while real payments are not open, and the owner's setting holds the list back: AIAIC sent no
   *  warehouse, and her screen says only that AIAIC takes no warehouse money yet (AIAIC's check P10-3) */
  fees_held: boolean;
  notice: WpayNotice | null;
  months_max: number;
};

/** A payment as AIAIC's record of it says it: her receipt. AIAIC's record, never the warehouse's own receipt. */
export type WpayReceipt = {
  payment_id: string;
  ref: string | null;
  crop: string;
  quantity: number;
  unit: "quintal" | "bag" | null;
  bag_kg: number | null;
  months: number;
  status: string;
  steps: {
    paid: string | null;
    /** `short`: recorded below the quantity she paid for (AIAIC's check P10-4) */
    deposit: { at: string; by: string | null; quantity: number | null; short: boolean } | null;
    word: string | null;
    /** her "I deposited it" came before the warehouse's record: it confirms nothing, and she says it again once the
     *  record is right (AIAIC's check P10-4) */
    word_before_record: boolean;
    confirmed: { at: string; by: string | null } | null;
    paid_out: string | null;
    cancelled: { at: string; by: string | null } | null;
  };
  problem: { at: string; kind: string | null; settled_at: string | null; open: boolean } | null;
  practice: boolean;
  practice_said: WpaySaid | null;
  warehouse: { display_name: string | null; district: string | null };
  wdra: WpayWdra | null;
  fee: WpayFee | null;
  amount_inr: number | null;
  parts: WpaySum | null;
  can: { deposited: boolean; problem: boolean; cancel: boolean };
  /** AIAIC's words on a practice record ("This is not a payment: pay the warehouse yourself, as you do today.") */
  said: WpaySaid | null;
  /** AIAIC says its record is not the warehouse's receipt (always, by its contract) */
  not_the_warehouse_receipt: boolean;
};

/** Her payments (`GET /farmer/trade/warehouse-payments`), with her crops' and districts' names in her language. */
export type WpayMine = {
  payments: WpayReceipt[];
  practice: boolean;
  practice_said: WpaySaid | null;
  cropNames: Record<string, string>;
  districtNames: Record<string, string>;
};

/** AIAIC's answer to her press: her record, and AIAIC's practice line when it is one. */
export type WpayPaid = { payment: WpayReceipt; practice_said: WpaySaid | null };

/** AIAIC's list of the warehouses she can pay, for her screen: AIAIC's facts, and the warehouses' districts named in her
 *  language by her server (AIAIC's own list of districts). */
export type WpayOfferedForScreen = WpayOffered & { districtNames: Record<string, string> };

/** A warehouse partner's account id, as AIAIC's routes take it. */
export const WPAY_USER_ID_RE =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
/** A payment's id, as AIAIC makes it. */
export const WPAY_PAYMENT_ID_RE = /^wpy_[0-9a-f]{20}$/;
/** The notice's version as AIAIC names it (`wpn-` and 12 hex): read from AIAIC's answer, never pinned here. */
export const WPAY_NOTICE_RE = /^[a-z][a-z0-9]{1,7}-[0-9a-f]{12}$/;
/** Her words on her payment, and the kinds of a problem (AIAIC's closed lists). */
export const WPAY_WORDS = ["deposited", "problem", "cancel"] as const;
export const WPAY_PROBLEMS = ["not_received", "quantity_differs", "fee_differs", "other"] as const;
/** The most AIAIC takes for one quantity (`QUANTITY_MAX`) and the months one payment covers (`MONTHS_MAX`). */
export const WPAY_QUANTITY_MOST = 100_000;
export const WPAY_MONTHS_MOST = 12;

// ------------------------------------------------------------------------------------------------ the readers

const obj = (v: unknown): Record<string, unknown> | null =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const str = (v: unknown): string | null => (typeof v === "string" && v.length > 0 ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** AIAIC's sentence in each language, or null when one is missing. */
export function saidOf(v: unknown): WpaySaid | null {
  const o = obj(v);
  if (!o) return null;
  const en = str(o["en"]);
  const mr = str(o["mr"]);
  const hi = str(o["hi"]);
  return en && mr && hi ? { en, mr, hi } : null;
}

export function wdraOf(v: unknown): WpayWdra | null {
  const o = obj(v);
  if (!o) return null;
  return {
    found: o["found"] === true,
    wh_id: str(o["wh_id"]),
    name: str(o["name"]),
    valid_upto: str(o["valid_upto"]),
    valid_today: typeof o["valid_today"] === "boolean" ? o["valid_today"] : null,
    list_date: str(o["list_date"]),
    name_differs: o["name_differs"] === true,
    same_operator: o["same_operator"] === "confirmed_by_team",
  };
}

export function feeOf(v: unknown): WpayFee | null {
  const o = obj(v);
  if (!o) return null;
  const rate = num(o["rate_inr"]);
  const unit = o["unit"] === "quintal" || o["unit"] === "bag" ? o["unit"] : null;
  if (rate === null || unit === null) return null;
  const stated = o["handling_stated"] === true;
  return {
    rate_inr: rate,
    unit,
    bag_kg: num(o["bag_kg"]),
    per_quintal_month_inr: num(o["per_quintal_month_inr"]),
    handling_inr: stated ? num(o["handling_inr"]) : null,
    handling_stated: stated,
    charged_when: str(o["charged_when"]),
    stated_how: str(o["stated_how"]),
    stated_on: str(o["stated_on"]),
  };
}

export function sumOf(v: unknown): WpaySum | null {
  const o = obj(v);
  if (!o) return null;
  const quantity = num(o["quantity"]);
  const months = num(o["months"]);
  const storage = num(o["storage_inr"]);
  const amount = num(o["amount_inr"]);
  if (quantity === null || months === null || storage === null || amount === null) return null;
  const stated = o["handling_stated"] === true;
  return {
    quantity,
    months,
    storage_inr: storage,
    handling_inr: stated ? num(o["handling_inr"]) : null,
    handling_stated: stated,
    amount_inr: amount,
    nothing_added:
      o["commission_words"] === "commission_not_set" && o["tax_words"] === "no_tax_line",
  };
}

export function noticeOf(v: unknown): WpayNotice | null {
  const o = obj(v);
  if (!o) return null;
  const version = str(o["version"]);
  const lines = (x: unknown): string[] | null =>
    Array.isArray(x) && x.length > 0 && x.every((s) => typeof s === "string" && s.length > 0)
      ? (x as string[])
      : null;
  const en = lines(o["en"]);
  const mr = lines(o["mr"]);
  const hi = lines(o["hi"]);
  return version && WPAY_NOTICE_RE.test(version) && en && mr && hi ? { version, en, mr, hi } : null;
}

function warehouseOf(v: unknown): WpayWarehouse | null {
  const o = obj(v);
  if (!o) return null;
  const id = str(o["user_id"]);
  const name = str(o["display_name"]);
  if (!id || !WPAY_USER_ID_RE.test(id) || !name) return null;
  const terms = obj(o["terms"]);
  const why = obj(o["why_not"]);
  return {
    user_id: id,
    display_name: name,
    district: str(o["district"]),
    practice: o["practice"] === true,
    wdra: wdraOf(terms?.["wdra"]),
    fee: feeOf(terms?.["fee"]),
    sum: sumOf(o["sum"]),
    sum_why: str(o["sum_why"]),
    can_pay: o["can_pay"] === true,
    why_not: why ? str(why["code"]) : null,
  };
}

/** AIAIC's list of the warehouses she can pay, field by field. */
export function wpayOfferedOf(raw: unknown): WpayOffered {
  const o = obj(raw) ?? {};
  const why = obj(o["why_not"]);
  const most = num(o["months_max"]);
  const list = Array.isArray(o["warehouses"]) ? o["warehouses"] : [];
  return {
    practice: o["practice"] === true,
    practice_said: saidOf(o["practice_said"]),
    real_open: o["real_open"] === true,
    why_not: why ? str(why["code"]) : null,
    warehouses: list.map(warehouseOf).filter((w): w is WpayWarehouse => w !== null),
    fees_held: o["fees_held"] === true,
    notice: noticeOf(o["notice"]),
    months_max:
      most !== null && Number.isInteger(most) && most >= 1 && most <= WPAY_MONTHS_MOST
        ? most
        : WPAY_MONTHS_MOST,
  };
}

const atOf = (v: unknown): string | null => str(obj(v)?.["at"]);

/** One payment as AIAIC's record says it, field by field; null for a shape that is not one. */
export function wpayReceiptOf(raw: unknown): WpayReceipt | null {
  const o = obj(raw);
  if (!o) return null;
  const id = str(o["payment_id"]);
  const quantity = num(o["quantity"]);
  const months = num(o["months"]);
  const crop = str(o["crop"]);
  const status = str(o["status"]);
  if (!id || !WPAY_PAYMENT_ID_RE.test(id) || quantity === null || months === null) return null;
  if (!crop || !status) return null;
  const steps = obj(o["steps"]) ?? {};
  const dep = obj(steps["deposit"]);
  const conf = obj(steps["confirmed"]);
  const off = obj(steps["cancelled"]);
  const prob = obj(o["problem"]);
  const wh = obj(o["warehouse"]) ?? {};
  const can = obj(o["can"]) ?? {};
  const rec = obj(o["receipt"]) ?? {};
  const unit = o["unit"] === "quintal" || o["unit"] === "bag" ? o["unit"] : null;
  const depAt = str(dep?.["at"]);
  const confAt = str(conf?.["at"]);
  const offAt = str(off?.["at"]);
  const probAt = str(prob?.["at"]);
  return {
    payment_id: id,
    ref: str(o["ref"]),
    crop,
    quantity,
    unit,
    bag_kg: num(o["bag_kg"]),
    months,
    status,
    steps: {
      paid: atOf(steps["paid"]),
      deposit: depAt
        ? {
            at: depAt,
            by: str(dep?.["by"]),
            quantity: num(dep?.["quantity"]),
            short: dep?.["short"] === true,
          }
        : null,
      word: atOf(steps["her_word"]),
      word_before_record: obj(steps["her_word"])?.["before_record"] === true,
      confirmed: confAt ? { at: confAt, by: str(conf?.["by"]) } : null,
      paid_out: atOf(steps["paid_to_warehouse"]),
      cancelled: offAt ? { at: offAt, by: str(off?.["by"]) } : null,
    },
    problem: probAt
      ? {
          at: probAt,
          kind: str(prob?.["kind"]),
          settled_at: str(prob?.["settled_at"]),
          open: prob?.["open"] === true,
        }
      : null,
    practice: o["practice"] === true,
    practice_said: saidOf(o["practice_said"]),
    warehouse: { display_name: str(wh["display_name"]), district: str(wh["district"]) },
    wdra: wdraOf(o["wdra"]),
    fee: feeOf(o["fee"]),
    amount_inr: num(o["amount_inr"]),
    parts: sumOf(o["parts"]),
    can: {
      deposited: can["deposited"] === true,
      problem: can["problem"] === true,
      cancel: can["cancel"] === true,
    },
    said: saidOf(rec["said"]),
    not_the_warehouse_receipt: rec["not_the_warehouse_receipt"] === true,
  };
}

/** Her payments, newest first as AIAIC sends them, field by field (the names are her server's to add). */
export function wpayMineOf(raw: unknown): Omit<WpayMine, "cropNames" | "districtNames"> {
  const o = obj(raw) ?? {};
  const list = Array.isArray(o["payments"]) ? o["payments"] : [];
  return {
    payments: list.map(wpayReceiptOf).filter((p): p is WpayReceipt => p !== null),
    practice: o["practice"] === true,
    practice_said: saidOf(o["practice_said"]),
  };
}

/** AIAIC's answer to her press or her word: her record, and its practice line. */
export function wpayPaidOf(raw: unknown): WpayPaid | null {
  const o = obj(raw);
  const payment = wpayReceiptOf(o?.["payment"]);
  return payment ? { payment, practice_said: saidOf(o?.["practice_said"]) } : null;
}

/**
 * A REFUSAL OF HER PRESS OR HER WORD, AS HER SCREEN WORDS IT: AIAIC's code and status, the field it names, and only the
 * facts the screen shows: her payment already held (`payment_already_held`: its record, so she sees it), and AIAIC's
 * current notice (`unknown_notice_version`, `consent_required`: shown to be read again, never agreed to by itself).
 * AIAIC's English sentence stays here. A crisis answer is kept whole (it outranks everything).
 */
export function wpayRefusalOf(p: AiaicProblem): AiaicProblem {
  if (p.crisis) return p;
  const facts = p.facts ?? {};
  const kept: Record<string, Json> = {};
  const field = facts["field"];
  if (typeof field === "string") kept["field"] = field;
  const held = wpayReceiptOf(facts["payment"]);
  if (held) kept["payment"] = held as unknown as Json;
  const notice = noticeOf(facts["notice"]);
  if (notice) kept["notice"] = notice as unknown as Json;
  return { ...p, message: null, facts: Object.keys(kept).length ? kept : null };
}

// ---------------------------------------------------------------------------------- her words for AIAIC's facts

type Words = (key: string, vars?: Record<string, string | number>) => string;

/** A number as her screens write one: Indian grouping, at most two places. */
const amount = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** A quantity in the fee's own unit: "12.5 quintals", "20 bags (50 kg)". */
export function quantityWords(
  t: Words,
  q: number,
  unit: "quintal" | "bag" | null,
  bagKg: number | null,
): string {
  if (unit === "bag")
    return bagKg !== null
      ? t(q === 1 ? "aiaic.wpay.bags.one" : "aiaic.wpay.bags", { n: amount(q), kg: amount(bagKg) })
      : t(q === 1 ? "aiaic.wpay.bags_plain.one" : "aiaic.wpay.bags_plain", { n: amount(q) });
  return q === 1 ? t("aiaic.sell.quintals.one") : t("aiaic.sell.quintals", { n: amount(q) });
}

export function monthsWords(t: Words, n: number): string {
  return n === 1 ? t("aiaic.wpay.months.one") : t("aiaic.wpay.months.n", { n });
}

/** The warehouse's storage rate: "₹5.25 a quintal a month", "₹4 a bag (50 kg) a month". */
export function feeWords(t: Words, fee: WpayFee): string {
  if (fee.unit === "bag")
    return fee.bag_kg !== null
      ? t("aiaic.wpay.fee.bag", { rate: rupees(fee.rate_inr), kg: amount(fee.bag_kg) })
      : t("aiaic.wpay.fee.bag_plain", { rate: rupees(fee.rate_inr) });
  return t("aiaic.wpay.fee.quintal", { rate: rupees(fee.rate_inr) });
}

/** One unit's handling charge: "₹2 a quintal", "₹3 a bag". */
function perUnit(t: Words, rate: number, unit: "quintal" | "bag"): string {
  return t(unit === "bag" ? "aiaic.wpay.per.bag" : "aiaic.wpay.per.quintal", {
    rate: rupees(rate),
  });
}

/** Its handling charge, once, or that it stated none (ask it), or that it charges none. */
export function handlingWords(t: Words, fee: WpayFee): string {
  if (!fee.handling_stated || fee.handling_inr === null) return t("aiaic.wpay.handling.not_stated");
  if (fee.handling_inr === 0) return t("aiaic.wpay.handling.none");
  return t("aiaic.wpay.handling.once", { rate: perUnit(t, fee.handling_inr, fee.unit) });
}

/** When it says it charges: its own term, said to her, gating nothing. */
export function chargedWords(t: Words, fee: WpayFee): string | null {
  if (fee.charged_when === "at_deposit") return t("aiaic.wpay.charged.at_deposit");
  if (fee.charged_when === "monthly") return t("aiaic.wpay.charged.monthly");
  if (fee.charged_when === "at_withdrawal") return t("aiaic.wpay.charged.at_withdrawal");
  return null;
}

/** How and when the warehouse stated its fee to AIAIC's team. */
export function statedWords(t: Words, fee: WpayFee): string | null {
  const day = dayOf(fee.stated_on);
  if (!day) return null;
  if (fee.stated_how === "tariff_card") return t("aiaic.wpay.stated.tariff_card", { day });
  if (fee.stated_how === "written_word") return t("aiaic.wpay.stated.written_word", { day });
  if (fee.stated_how === "receipt") return t("aiaic.wpay.stated.receipt", { day });
  return t("aiaic.wpay.stated.other", { day });
}

/** Its WDRA registration as AIAIC's copy of WDRA's list says it, the list's own name for it said as the list's
 *  ("WDRA's list names this registration: ...", AIAIC's check P10-7: a trade name may differ from the registered
 *  business); never "not registered". */
export function wdraWords(t: Words, wdra: WpayWdra | null): string {
  if (!wdra || !wdra.wh_id) return t("aiaic.wpay.wdra.none");
  const list = dayOf(wdra.list_date);
  if (!wdra.found)
    return list
      ? t("aiaic.wpay.wdra.not_in_copy", { wh_id: wdra.wh_id, list })
      : t("aiaic.wpay.wdra.not_in_copy_plain", { wh_id: wdra.wh_id });
  const name = wdra.name ?? wdra.wh_id;
  const until = dayOf(wdra.valid_upto);
  // where the list names it otherwise than the warehouse is named here, AIAIC's team's check is said after it
  const checked =
    wdra.name_differs && wdra.same_operator ? ` ${t("aiaic.wpay.wdra.same_operator")}` : "";
  if (!until) return t("aiaic.wpay.wdra.found_plain", { name, list: list || "—" }) + checked;
  return (
    t(wdra.valid_today === false ? "aiaic.wpay.wdra.found_lapsed" : "aiaic.wpay.wdra.found", {
      name,
      until,
      list: list || "—",
    }) + checked
  );
}

/** One line of her record's steps: what happened (`done`) or the next one it waits for. */
export type WpayStepLine = { id: string; done: boolean; text: string };

/**
 * HER RECORD'S STEPS, IN ORDER: what happened, each with its day; and, while her payment is held, the one or two it waits
 * for (her deposit, her word, the warehouse's payment). A cancelled payment says only what happened (never the steps it
 * will not take).
 */
export function stepLines(t: Words, r: WpayReceipt): WpayStepLine[] {
  const out: WpayStepLine[] = [];
  const held = r.status === "held";
  const q = (n: number | null) => quantityWords(t, n ?? r.quantity, r.unit, r.bag_kg);
  if (r.steps.paid)
    out.push({
      id: "paid",
      done: true,
      text: t(r.practice ? "aiaic.wpay.line.paid_practice" : "aiaic.wpay.line.paid", {
        day: dayOf(r.steps.paid),
      }),
    });
  const dep = r.steps.deposit;
  if (dep)
    out.push({
      id: "deposit",
      done: true,
      text: t(
        dep.by === "team" ? "aiaic.wpay.line.deposit_team" : "aiaic.wpay.line.deposit_warehouse",
        {
          quantity: q(dep.quantity),
          day: dayOf(dep.at),
        },
      ),
    });
  else if (held) out.push({ id: "deposit", done: false, text: t("aiaic.wpay.line.deposit_waits") });
  // A RECORD BELOW WHAT SHE PAID FOR (AIAIC's check P10-4): both AIAIC's figures, said
  if (dep && dep.short && dep.by !== "team")
    out.push({
      id: "deposit_short",
      done: false,
      text: t("aiaic.wpay.line.deposit_short", { quantity: q(dep.quantity), paid: q(r.quantity) }),
    });
  const confirmedByHer = Boolean(r.steps.confirmed) && r.steps.confirmed?.by === "farmer";
  if (r.steps.word)
    out.push({
      id: "word",
      done: true,
      text:
        r.steps.word_before_record && !confirmedByHer
          ? t("aiaic.wpay.line.word_before", { day: dayOf(r.steps.word) })
          : t("aiaic.wpay.line.word", { day: dayOf(r.steps.word) }),
    });
  // her word confirms the warehouse's record only when said after it: asked while it has not
  if (held && dep && dep.by !== "team" && !r.steps.confirmed)
    out.push({ id: "confirm", done: false, text: t("aiaic.wpay.line.confirm_waits") });
  if (r.steps.paid_out)
    out.push({
      id: "paid_out",
      done: true,
      text: t(r.practice ? "aiaic.wpay.line.paid_out_practice" : "aiaic.wpay.line.paid_out", {
        day: dayOf(r.steps.paid_out),
      }),
    });
  else if (held)
    out.push({ id: "paid_out", done: false, text: t("aiaic.wpay.line.paid_out_waits") });
  if (r.steps.cancelled)
    out.push({
      id: "cancelled",
      done: true,
      text: t("aiaic.wpay.line.cancelled", { day: dayOf(r.steps.cancelled.at) }),
    });
  return out;
}

/** The kind of a problem in her words (AIAIC's closed list), else "something else". */
export function problemKindWords(t: Words, kind: string | null): string {
  return (WPAY_PROBLEMS as readonly string[]).includes(kind ?? "")
    ? t(`aiaic.wpay.problem.kind.${kind}`)
    : t("aiaic.wpay.problem.kind.other");
}

/** Her problem on her record: open (the team has not settled it), or settled with its day. */
export function problemWords(t: Words, p: WpayReceipt["problem"]): string | null {
  if (!p) return null;
  const kind = problemKindWords(t, p.kind);
  if (p.open || !p.settled_at) return t("aiaic.wpay.problem.open", { kind });
  return t("aiaic.wpay.problem.settled", { kind, day: dayOf(p.settled_at) });
}

/** AIAIC's codes for why a warehouse cannot be paid now, and why a refusal came, that her screens word themselves. */
export const WPAY_REFUSALS = [
  "consent_required",
  "whole_bags_only",
  "amount_out_of_range",
  "warehouse_not_found",
  "warehouse_not_taking_payments",
  "practice_and_real_never_meet",
  "warehouse_payments_off",
  "warehouse_payments_not_ready",
  "warehouse_fee_not_stated",
  "payment_already_held",
  "payment_not_found",
  "payment_cancelled",
  "already_said",
  "word_before_record",
  "already_paid_out",
  "cannot_cancel_paid",
  "problem_kind_required",
] as const;

/** The word key for one of AIAIC's refusal codes of this path, or null (the app's shared words then say it). */
export function wpayRefusalKey(code: string): string | null {
  return (WPAY_REFUSALS as readonly string[]).includes(code) ? `aiaic.wpay.refused.${code}` : null;
}
