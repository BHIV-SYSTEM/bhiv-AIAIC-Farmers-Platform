/**
 * AIAIC's farmer sale, payment and transport answers, as this app reads them, and the pure functions that turn
 * them into what the screens show.
 *
 * The answers are AIAIC's own (its backend contract, sections 17b, 17c, 17d and 19): GET /farmer/trade (her
 * listings with their offers, her orders with their payment and money, her payout account), GET /transport/estimate
 * and GET /transport/nearby-mandis. Only the fields this app reads are typed here; nothing in this file calls the
 * network, so the browser and the server share it, and the tests read it with recorded answers.
 */
import type { ContactPath, HerContact } from "./aiaic-contact";
import type { HerTrip } from "./aiaic-her-trip";
import type { HerPhoto, NotFit } from "./crop-pictures";

// ------------------------------------------------------------------------------------------------ the answers

/** A JSON value (what a server function may send to the browser). */
export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

export type WhyNot = { code: string; why: string } | null;

export type ReferencePrice = {
  held: boolean;
  crop?: string | undefined;
  district?: string | undefined;
  price_day?: string | null | undefined;
  age_days?: number | null | undefined;
  mandis_reporting?: number | null | undefined;
  middle_of_all_per_q?: number | null | undefined;
  lowest_per_q?: number | null | undefined;
  highest_per_q?: number | null | undefined;
  source_name?: string | null | undefined;
  suggested_ask_per_q?: number | null | undefined;
  reason?: string | null | undefined;
};

export type AiaicOffer = {
  offer_id: string;
  listing_id: string;
  price_per_q: number;
  quantity_q: number;
  amount_inr?: number | null | undefined;
  terms_code: string | null;
  delivery_terms?: string | null | undefined;
  valid_until: string | null;
  status: string;
  closed_reason?: string | null | undefined;
  synthetic: boolean;
  expired: boolean;
  can_accept: boolean;
  why_not_accept: WhyNot;
  buyer_type?: string | null | undefined;
  buyer_district?: string | null | undefined;
  buyer_name?: string | null | undefined;
  created_at: string;
  /** The group sale this offer is part of (AIAIC section 27, 27 Oct 2026); null when it is a single buyer's offer. */
  pool_id?: string | null | undefined;
  pool?: AiaicPool | null | undefined;
};

/**
 * A GROUP SALE (AIAIC section 27): one buyer's request filled from many farmers' lots. What she is told: the crop,
 * how much the buyer wants, how much has joined (farmers counted) and what is left, the price, where and when the lots
 * are handed over, how fast the buyer said it pays. Never another farmer's name or lot, never the buyer's record.
 */
export type AiaicPool = {
  pool_id: string;
  crop: string;
  target_q: number;
  joined_q: number;
  joined_farmers: number;
  left_q: number;
  price_per_q: number;
  grade?: string | null | undefined;
  collection_point: string;
  district: string;
  collect_on?: string | null | undefined;
  valid_until?: string | null | undefined;
  pay_within_days?: number | null | undefined;
  status: string;
  simulated?: boolean | undefined;
  /** Group sales near her only: km to its collection district, and whether it is her crop. */
  km?: number | null | undefined;
  her_crop?: boolean | undefined;
};

export type AiaicListing = {
  listing_id: string;
  crop: string;
  variety?: string | null | undefined;
  grade?: string | null | undefined;
  quantity_q: number;
  quantity_left_q: number;
  ask_price_per_q: number | null;
  district: string;
  state: string;
  status: string;
  synthetic: boolean;
  created_at: string;
  updated_at?: string | undefined;
  reference_price?: ReferencePrice | null | undefined;
  offers: AiaicOffer[];
  /** This lot gathered into another sale at a collection point (AIAIC, 27 Oct 2026); null when it was not. */
  pooled_in?: AiaicPooled | null | undefined;
  /** A group's sale plan with this lot (AIAIC section 26, 27 Oct 2026); null when none is being asked. */
  group_plan?: AiaicGroupPlan | null | undefined;
  /** HER PHOTO OF THIS LOT as AIAIC keeps it under her consent (push 13; `GET /farmer/trade?photos=1`, contract 17ah):
   *  her block, or null; none from an answer asked without photos. */
  photo?: HerPhoto | null | undefined;
  /** AIAIC's team took her newest photo of this lot off for not fitting (its closed list), none added since; else null. */
  photo_not_fit?: NotFit | null | undefined;
};

export type AiaicStep = {
  event_id?: string | undefined;
  stage: string;
  status: string;
  simulated?: boolean | undefined;
  created_at: string;
  /** The step's facts she may read (her app's own list per stage, `STEP_DETAIL_KEYS`): weights, grade, place, days. */
  detail?: Record<string, string | number | boolean> | null | undefined;
  /** What a process lost (sorting, drying), as recorded: quintals and the share of what went in. */
  loss?: { q: number; pct: number } | null | undefined;
  /** How the step is known, AIAIC's code (`evidence_kind`, Round 2): `buyer_confirmed` is the buyer's own "It arrived";
   * null when AIAIC sent none or a code not in its list (`EVIDENCE_KINDS`). */
  evidence_kind?: string | null | undefined;
  /** A step AIAIC's team marked as recorded in error (the Crowe round's T2B-09, AIAIC's `correction`, status
   *  `corrected`): why, from AIAIC's closed list (`CORRECTION_REASONS`; a code outside it is none), and when. */
  correction?: { reason: string | null; at: string | null } | null | undefined;
};

/** Why AIAIC's team marked a step as recorded in error (AIAIC's `trade.store.CORRECTION_REASONS`, a closed list). */
export const CORRECTION_REASONS = ["wrong_order", "did_not_happen", "wrong_stage"] as const;

/** A corrected step's reason in her words, or null (none sent, or a code outside AIAIC's list). */
export function correctionWords(
  t: (key: string, vars?: Record<string, string | number>) => string,
  reason: string | null | undefined,
): string | null {
  return reason && (CORRECTION_REASONS as readonly string[]).includes(reason)
    ? t(`aiaic.step.correction.${reason}`)
    : null;
}

/** HOW A STEP IS KNOWN, AIAIC's closed list (its `trade.store.EVIDENCE_KINDS`, Round 2): a code not in it is none. */
export const EVIDENCE_KINDS = [
  "provider_reference",
  "document_reference",
  "operator_observed",
  "partner_observed",
  "buyer_confirmed",
  "simulated",
] as const;
export function evidenceKindOf(v: unknown): string | null {
  return typeof v === "string" && (EVIDENCE_KINDS as readonly string[]).includes(v) ? v : null;
}
/**
 * "THE BUYER SAID IT ARRIVED" (Round 2, R2-3; DESIGN 4.4): the delivery recorded by the buyer's own word "received" (AIAIC's
 * `buyer_confirmed`, a real order's; a practice order's says `simulated`, never this), on her sale's journey and in her
 * step notice alike: only a delivery done, only on AIAIC's own code.
 */
export function buyerSaidItArrived(
  stage: string | null | undefined,
  status: string | null | undefined,
  evidence: string | null | undefined,
): boolean {
  return stage === "delivered" && status === "done" && evidence === "buyer_confirmed";
}

export type AiaicPayment = {
  state: string;
  link_made: boolean;
  not_onward?: string | null | undefined;
  refund_owed_inr?: number | null | undefined;
  /** THE REFUND LINE BY ITS CODE (AIAIC's `refund_said`, lane D1's F1, 30 Nov 2026), read by her server field by field:
   *  `refund_owed` (nothing recorded), `refund_part_recorded` (the team recorded part of the buyer's refund, made in the
   *  payment company's dashboard: the rest owed), `refund_recorded` (all of it recorded), with that record's day; its
   *  references (the payment company's) stay on her server. None from an AIAIC before it, or on a sale not called off
   *  after its buyer paid. */
  refund_note_code?: RefundNoteCode | null | undefined;
};

/** AIAIC's refund codes her app words (AIAIC's `REFUND_NOTES`, a closed list). */
export const REFUND_CODES = ["refund_owed", "refund_part_recorded", "refund_recorded"] as const;
export type RefundNoteCode = {
  code: (typeof REFUND_CODES)[number];
  values: { day: string | null };
};

/**
 * HER SALE CALLED OFF AFTER ITS BUYER PAID: WHAT IS OWED BACK TO THE BUYER (the Crowe round's AUD-ANN-F10; lane D1's
 * refund line; lane A3, 3 Dec 2026), only as AIAIC says it: the amount still owed back (`refund_owed_inr`, never below
 * nothing) and whether AIAIC's team recorded part or all of the buyer's refund, with its day. Null when AIAIC says no
 * refund is owed on the sale (it was not called off after its buyer paid). Never her money: nothing of it is hers.
 */
export type RefundSaid = { owedInr: number; recorded: "part" | "all" | null; day: string | null };
export function refundSaid(payment: AiaicPayment | null | undefined): RefundSaid | null {
  const owed = payment?.refund_owed_inr;
  if (typeof owed !== "number" || !Number.isFinite(owed)) return null;
  const code = payment?.refund_note_code?.code ?? null;
  const recorded =
    code === "refund_recorded" ? "all" : code === "refund_part_recorded" ? "part" : null;
  return {
    owedInr: Math.max(owed, 0),
    recorded,
    day: recorded ? (payment?.refund_note_code?.values.day ?? null) : null,
  };
}

export type AiaicSay = { key: string; values: Record<string, Json> } | null;

/** HER ORDER'S MONEY AS PEOPLE SAID IT (AIAIC's `payout_store.money_for_her`): how its money moves (`route`: none, or
 * direct, paid outside AIAIC), the last thing people said of the payment (`say`, `farmer.money.direct.*`), whether her
 * own word is asked, and why not. What AIAIC sends her is said by her order's own `from_aiaic`. */
export type AiaicMoney = {
  route: string;
  say: AiaicSay;
  can_report: boolean;
  why_not_report: WhyNot;
  reports?:
    | {
        report_id: string;
        said_by: string;
        what: string;
        amount_inr: number | null;
        created_at: string;
      }[]
    | undefined;
};

function finiteOrNull(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/**
 * AIAIC's public pricing facts (`GET /payments/pricing`, no sign-in), as far as this app shows them: the commission
 * as AIAIC's server holds it now, and whether its payment-fee rule is set.
 */
export type AiaicPricing = {
  commission: {
    set: boolean;
    valid: boolean;
    bps: number | null;
    percent: number | null;
    payer: string | null;
  };
  payment_fee_set: boolean;
  /** The payments provider AIAIC uses now ("cashfree" since 4 Nov 2026), and how her money moves ("collect_then_pay":
   * AIAIC collects, then pays her; "route"); null from an AIAIC that does not say. */
  provider: string | null;
  model: string | null;
};

/** AIAIC's pricing answer, field by field; null when it is not one (then the page says it could not be read). */
export function pricingOf(raw: unknown): AiaicPricing | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const c = r["commission"];
  if (!c || typeof c !== "object" || Array.isArray(c)) return null;
  const cr = c as Record<string, unknown>;
  if (typeof cr["set"] !== "boolean" || typeof cr["valid"] !== "boolean") return null;
  const fee = r["payment_fee"];
  return {
    commission: {
      set: cr["set"],
      valid: cr["valid"],
      bps: finiteOrNull(cr["bps"]),
      percent: finiteOrNull(cr["percent"]),
      payer: typeof cr["payer"] === "string" ? cr["payer"] : null,
    },
    payment_fee_set:
      !!fee && typeof fee === "object" && (fee as Record<string, unknown>)["set"] === true,
    provider: typeof r["provider"] === "string" ? r["provider"] : null,
    model: typeof r["model"] === "string" ? r["model"] : null,
  };
}

export type AiaicOrder = {
  order_id: string;
  offer_id: string;
  listing_id: string;
  crop: string;
  quantity_q: number;
  price_per_q: number;
  amount_inr: number;
  terms_code: string | null;
  delivery_terms?: string | null | undefined;
  order_state: string;
  cancel_reason_code?: string | null | undefined;
  payment_state: string;
  synthetic: boolean;
  created_at: string;
  updated_at?: string | undefined;
  buyer_name?: string | null | undefined;
  buyer_type?: string | null | undefined;
  buyer_district?: string | null | undefined;
  fulfilment: AiaicStep[];
  next_steps?: string[] | undefined;
  her_next_step?: string | null | undefined;
  payment: AiaicPayment;
  money?: AiaicMoney | undefined;
  /** Her sale gathered at a collection point with other farmers' produce (AIAIC, 27 Oct 2026); null when not. */
  pooled?: AiaicPooled | null | undefined;
  /** The group sale her order is part of (AIAIC section 27); null when not. */
  pool_id?: string | null | undefined;
  pool?: AiaicPool | null | undefined;
  /** AIAIC's one word for where the order stands, and whom it waits on (`laneOf`); null when AIAIC sent none. */
  lane?: Lane | null | undefined;
  /** HER CONTACT CHOICE ON THIS SALE (lane A4; AIAIC's contract 17e): the state, the options, her number's last two
   *  digits, her call code, the buyer's business number while her (A) is live, the times, AIAIC's staff's looks and what
   *  she may press (`herContactOf`); null when AIAIC sends none. */
  contact?: HerContact | null | undefined;
  /** Her photo of the sale's lot, as AIAIC says it on her order (push 13, `photos=1`); null or none when none. */
  photo?: HerPhoto | null | undefined;
};

export type AiaicMine = {
  tenant_id: string;
  profile_place: { state: string | null; district: string | null };
  practice: boolean;
  practice_note: string | null;
  party: { party_id: string; synthetic: boolean; district: string; state: string } | null;
  listings: AiaicListing[];
  orders: AiaicOrder[];
  /** Her trips, each by her own view (`aiaic-her-trip.ts`; 29 Nov 2026, lane A2b): none when AIAIC sends none. */
  trips?: HerTrip[] | undefined;
  /** THE SELL SENTENCE AIAIC HOLDS (E-DR11; lane A3, 3 Dec 2026): its current version and every version it still takes;
   *  none from an AIAIC without it (her earlier sentence, no version sent). */
  sell_notice?: SellNotice | null | undefined;
  /** AIAIC'S CONTACT PATH FOR HER SALES (lane A4; contract 17e): whether it is on, AIAIC's line with its days and hours,
   *  the grievance contact, the emergency number, how long a number is kept, and the notice in her language with its
   *  version and its parts for listening (`contactPathOf`); null when AIAIC sends none. */
  contact_path?: ContactPath | null | undefined;
};

/** AIAIC's sell sentence (`GET /farmer/trade` `sell_notice`, its E-DR11): the version she must be shown now and every
 *  version AIAIC still takes on a sale (the lot keeps the version of the words she was shown). AIAIC's own English
 *  stays on her server: her app words each version it holds in her language (`aiaic.sell.notice.<version>`). */
export type SellNotice = { version: string; versions: string[] };
/** The versions of the sell sentence her app holds words for (en, mr, hi), newest first. */
export const SELL_NOTICE_WORDS: readonly string[] = ["sell-2", "sell-1"];
/**
 * THE SELL SENTENCE HER CHECK STEP SHOWS, AND THE VERSION HER SALE SENDS (E-DR11; lane A3): AIAIC's current version when
 * her app holds its words; else the newest version AIAIC still takes whose words her app holds (AIAIC keeps on the lot
 * the version she truly read); none when AIAIC sends no sell sentence (an AIAIC without it: her earlier sentence, and no
 * version sent); `held` when AIAIC takes no version her app holds words for (her press is held, said in her words).
 * Decided by AIAIC's answer only.
 */
export function sellNoticeShown(sn: SellNotice | null | undefined): {
  version: string | null;
  held: boolean;
} {
  if (!sn) return { version: null, held: false };
  const takes = new Set(sn.versions.length ? sn.versions : [sn.version]);
  if (takes.has(sn.version) && SELL_NOTICE_WORDS.includes(sn.version))
    return { version: sn.version, held: false };
  const held = SELL_NOTICE_WORDS.find((v) => takes.has(v));
  return held ? { version: held, held: false } : { version: null, held: true };
}

/** What the server adds to her answer: the names of crops and districts in her language, from AIAIC's own lists. */
export type MineForScreen = {
  mine: AiaicMine;
  cropNames: Record<string, string>;
  districtNames: Record<string, string>;
};

// -------------------------------------------------------------------------------------- what the server says

/** Why something did not work, said as facts the screen words in her language (never a raw error text). */
export type AiaicProblem = {
  /** AIAIC's own reason code, or one of this app's (`aiaic_*`, below). */
  code: string;
  /** AIAIC's own sentence, kept for the review page; the screen words `code` instead. */
  message: string | null;
  status: number | null;
  /** The setting a problem of this app's names (a setting's NAME, never its value). */
  setting: string | null;
  /** AIAIC's facts beside a refusal (e.g. the price range of `price_far_from_market`), or this app's own: `sign_in`
   *  beside `aiaic_not_connected` when a farmer can sign in here (lane AN's fix round, AN-05). */
  facts: Record<string, Json> | null;
  /** AIAIC answered with its crisis card instead: the helplines lead, nothing else is shown. */
  crisis: AiaicCrisis | null;
};

export type AiaicCrisis = {
  answer: string | null;
  message: string | null;
  helplines: { name: string; phone: string }[];
};

export type AiaicResult<T> = { ok: true; data: T } | { ok: false; problem: AiaicProblem };

/**
 * Where this app's sales live. `local`: neither AIAIC farmer setting is set AND this is the development server
 * (`demo-store.server.ts`), so the app's own demo store (data/transactions.json) is used. `aiaic`: every sale, offer,
 * order, payment and transport screen reads AIAIC; a problem (a setting missing, a sign-in refused, or a built server
 * without the settings: `aiaic_not_connected`, lane AN item 1) is SAID, and the local store is never used in its place.
 */
export type TradeMode = { mode: "local" } | { mode: "aiaic"; problem: AiaicProblem | null };

/** This app's own problem codes (AIAIC's are its contract's). */
export const APP_PROBLEMS = [
  "aiaic_not_connected",
  "aiaic_setting_missing",
  "aiaic_sign_in_needs_https",
  "aiaic_sign_in_refused",
  "aiaic_sign_in_locked",
  "aiaic_account_not_a_farmer",
  "aiaic_account_not_practice",
  "aiaic_unavailable",
  // a PRESS whose answer did not come back (lane A4, A4-UNAVAILABLE): AIAIC may have taken it, so nothing is claimed of
  // what it recorded (a read lost is `aiaic_unavailable`: a read changes nothing)
  "aiaic_answer_lost",
  "aiaic_timed_out",
  "aiaic_answer_unreadable",
  "aiaic_busy",
  "aiaic_server_busy",
  // a call this phone could not send, the phone saying it has no network (the Crowe round's T2-ANN-02; `lostCallCode`)
  "phone_offline",
] as const;

export function problem(
  code: string,
  extra: Partial<Omit<AiaicProblem, "code">> = {},
): AiaicProblem {
  return {
    code,
    message: extra.message ?? null,
    status: extra.status ?? null,
    setting: extra.setting ?? null,
    facts: extra.facts ?? null,
    crisis: extra.crisis ?? null,
  };
}

// ------------------------------------------------------------------------------------------------ one press

/** AIAIC's Idempotency-Key: 8 to 128 of A-Z a-z 0-9 . _ : - (contract section 17). */
export const PRESS_KEY_RE = /^[A-Za-z0-9._:-]{8,128}$/;

/**
 * A new key for one press of a button: the same key goes again when the SAME press is sent again (a lost answer,
 * or her price confirmed after AIAIC asked it back), so a repeat never makes a second record. Built from
 * `crypto.getRandomValues`, which a page served over plain http has too (`crypto.randomUUID` it has not).
 */
export function newPressKey(): string {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return `ann-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/** Whether AIAIC's answer to a press landed (done, or a refusal AIAIC said): only then may the press's key go. A lost
 * answer (none came back, or AIAIC failed) keeps it, so the same press goes again with the same key. */
export function answerLanded(r: AiaicResult<unknown>): boolean {
  return r.ok || (r.problem.status !== null && r.problem.status < 500);
}

/**
 * A PRESS KEY KEPT OUTSIDE ITS FORM UNTIL AIAIC'S ANSWER LANDS (R5P-09, 28 Oct 2026): a form shown again while its
 * press is on its way (the page opened again, the language changed) starts with the key in flight (`take`), so the same
 * sale pressed again is the same press and AIAIC makes one record. `sent` holds the key; `answered` drops it once the
 * answer landed (`answerLanded`).
 */
export function pressKeyHolder() {
  let inFlight: string | null = null;
  return {
    take: (): string => inFlight ?? newPressKey(),
    sent: (key: string): void => {
      inFlight = key;
    },
    answered: (key: string, r: AiaicResult<unknown>): void => {
      if (inFlight === key && answerLanded(r)) inFlight = null;
    },
  };
}

/**
 * WHOSE IS A CALL THAT NEVER CAME BACK (the Crowe round's T2-ANN-02; lane A3, 3 Dec 2026): this phone's when the browser
 * says it has no network now (`navigator.onLine` false: the phone knows it is offline), said as such (`phone_offline`),
 * never as AIAIC not answering; else AIAIC's. Nothing is sent by itself when the network is back: she presses again (the
 * same press keeps its key: `answerLanded`). A READ lost is `aiaic_unavailable` ("Nothing was changed": a read changes
 * nothing); A PRESS lost is `aiaic_answer_lost` (lane A4, A4-UNAVAILABLE): her server may have taken the call and AIAIC
 * recorded it, so nothing is claimed of what AIAIC recorded; she looks at the page again before pressing again.
 */
export function lostCallCode(
  kind: "read" | "press" = "read",
): "phone_offline" | "aiaic_unavailable" | "aiaic_answer_lost" {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return "phone_offline";
  return kind === "press" ? "aiaic_answer_lost" : "aiaic_unavailable";
}

/**
 * One press's call to this app's server, never left hanging: a call that throws (this server not reached, the page
 * offline, an input this server refuses) is said as a press whose answer did not come back (`aiaic_answer_lost`: it
 * may have reached AIAIC; lane A4), or as this phone having no network when the phone says so (`lostCallCode`), so the
 * screen says it and gives the buttons back. Every press of the AIAIC screens goes through it (`usePress`).
 */
export async function pressed<T>(run: () => Promise<AiaicResult<T>>): Promise<AiaicResult<T>> {
  try {
    return await run();
  } catch {
    return { ok: false, problem: problem(lostCallCode("press")) };
  }
}

/** A press (`pressed`), then AIAIC's crisis card raised to the page: it outranks everything the page shows. */
export async function pressAndRaise<T>(
  run: () => Promise<AiaicResult<T>>,
  raise: ((crisis: AiaicProblem) => void) | null,
): Promise<AiaicResult<T>> {
  const r = await pressed(run);
  if (!r.ok && r.problem.crisis && raise) raise(r.problem);
  return r;
}

// ------------------------------------------------------------------------------------------------ numbers

/** Rupees, Indian grouping, whole rupees unless paise are there: "₹79,600", "₹20,261.36". */
export function rupees(n: number | null | undefined): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  const whole = Math.abs(n - Math.round(n)) < 0.005;
  return `₹${n.toLocaleString("en-IN", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

export function rupeeRange(
  low: number | null | undefined,
  high: number | null | undefined,
): string {
  if (typeof low === "number" && typeof high === "number" && low === high) return rupees(low);
  return `${rupees(low)} – ${rupees(high)}`;
}

export function quintals(n: number | null | undefined): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

/** Her refund line on her sale's page (lane D1's refund line; lane A3, 3 Dec 2026): what is owed back to the buyer, and
 * the team's record of part or all of the buyer's refund with its day, in her words; none when no refund is owed. */
export function refundLines(t: Words, payment: AiaicPayment | null | undefined): string[] {
  const r = refundSaid(payment);
  if (!r) return [];
  const lines: string[] = [];
  if (r.owedInr > 0) lines.push(t("aiaic.pay.refund_owed", { amount: rupees(r.owedInr) }));
  if (r.recorded === "part") lines.push(t("aiaic.pay.refund_part_recorded", { day: r.day ?? "—" }));
  if (r.recorded === "all") lines.push(t("aiaic.pay.refund_recorded", { day: r.day ?? "—" }));
  return lines;
}

/** A sale's short reference: the last six letters and digits of AIAIC's own order id (the night run's A5), the same on her
 * home, her money page and her notices (the Crowe round's AUD-ANN-F6), so two sales of one crop to one buyer are told
 * apart wherever she reads them. */
export function saleRef(orderId: string): string {
  return orderId
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(-6)
    .toUpperCase();
}

/** A day as YYYY-MM-DD from an ISO time or a day (India's day for a time: the answers' times are UTC). */
export function dayOf(iso: string | null | undefined): string {
  if (!iso) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  // India is UTC+5:30 all year.
  return new Date(t + 330 * 60_000).toISOString().slice(0, 10);
}

/** The quantities her dropdown offers (quintals); "another" opens a number box. */
export const QUANTITY_CHOICES = [1, 2, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200] as const;

/** Annapoorna's grades and the grade AIAIC is sent (a trade grade the mandis do not print is set aside there). */
export const GRADE_TO_AIAIC: Record<string, string | null> = {
  GRADE_A: "A",
  GRADE_B: "B",
  GRADE_C: "C",
  UNVERIFIED: null,
};

// ------------------------------------------------------------------------------------------- her sale's steps

export type StepState = "done" | "now" | "todo" | "stopped";
export type SaleStep = {
  key: "agreed" | "paid" | "handover" | "delivered" | "money";
  state: StepState;
};

function stepDone(order: AiaicOrder, stages: string[]): boolean {
  return order.fulfilment.some((s) => stages.includes(s.stage) && s.status === "done");
}

/** Whether her produce was handed over: a pickup, the road or the delivery recorded done by AIAIC. */
export function handedOver(order: AiaicOrder): boolean {
  return stepDone(order, ["pickup", "in_transit", "delivered"]);
}

/**
 * The five steps of one sale, the transaction in order: agreed -> paid by the buyer -> handed over -> delivered ->
 * her money. Each is read from AIAIC's own states, never assumed: "paid" only on the payment provider's verified word
 * (`payment_state`), and "sent" is never "received". Her money: AIAIC collects and then sends it to her (`from_aiaic`,
 * since 4 Nov 2026 through Cashfree Payouts), by AIAIC's own steps (done only once it reached her bank, on the provider's
 * word); a sale AIAIC sends nothing for (paid outside AIAIC, or an AIAIC that says no steps) is to come, or stopped once
 * called off.
 */
export function saleSteps(order: AiaicOrder): SaleStep[] {
  const cancelled = order.order_state === "cancelled";
  const pay = order.payment_state;
  const paid: StepState =
    pay === "paid"
      ? "done"
      : pay === "link_created" || pay === "partially_paid"
        ? cancelled
          ? "stopped"
          : "now"
        : pay === "link_expired" || pay === "link_cancelled"
          ? "stopped"
          : "todo";
  const given = handedOver(order);
  const delivered = order.order_state === "delivered" || stepDone(order, ["delivered"]);
  const handover: StepState = given ? "done" : cancelled ? "stopped" : "now";
  const deliveredState: StepState = delivered
    ? "done"
    : cancelled
      ? "stopped"
      : given
        ? "now"
        : "todo";
  // AIAIC collects, then sends her money (its own steps; an AIAIC that does not say them: only that the buyer paid)
  const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic ?? null;
  const own = fa ? (fa.steps ?? { buyer_paid: fa.buyer_paid, sent: false, reached: false }) : null;
  const money: StepState = own
    ? own.reached
      ? "done"
      : cancelled
        ? "stopped"
        : own.sent || own.buyer_paid
          ? "now"
          : "todo"
    : cancelled
      ? "stopped"
      : "todo";
  return [
    { key: "agreed", state: "done" },
    { key: "paid", state: paid },
    { key: "handover", state: handover },
    { key: "delivered", state: deliveredState },
    { key: "money", state: money },
  ];
}

/** AIAIC's sentences of people's word THAT THE MONEY WAS PAID, on a payment made outside it (`money.say`, each worded by
 *  `aiaic.farmer.money.*`): her word that she got it, the buyer's that he paid. NEVER her word that it has NOT come
 *  (`farmer.money.direct.said_not_yet`: AIAIC keeps the route direct after it, `say` being the last word said): the bar
 *  then says the buyer's payment and her money as not seen by AIAIC, under her money card's "You told us the money has not
 *  come", never as people's word that it was paid (the night audit's AUD-ANN-F3). */
const WORD_SAYS = [
  "farmer.money.direct.said_got",
  "farmer.money.direct.said_got_any",
  "farmer.money.direct.buyer_says",
  "farmer.money.direct.buyer_says_any",
];
/** A step of her sale's bar (`barSteps`): a step's own state, or `told` / `unseen` on a payment made outside AIAIC. */
export type BarStep = { key: SaleStep["key"]; state: StepState | "told" | "unseen" };
/**
 * HER SALE'S BAR (`SaleStepper`): her sale's five steps (`saleSteps`), except ON A PAYMENT MADE OUTSIDE AIAIC (AIAIC's
 * `money.route` "direct", a payment AIAIC never sees: the night run's A3, TRACE's T1-09 = RC2-ANN-6): there the buyer's
 * payment and her money have no state of AIAIC's own, so they are drawn as people's word (`told`, where AIAIC holds a
 * sentence of her word that she got it or the buyer's that he paid, which her money card says) or as unseen by AIAIC
 * (`unseen`: nobody's word, or her word that the money has NOT come, AUD-ANN-F3): never a done payment, and never "to
 * come" beside "You told us you got ...". A step that stopped (a sale called off) stays stopped.
 */
export function barSteps(order: AiaicOrder): BarStep[] {
  const steps = saleSteps(order);
  if (order.money?.route !== "direct") return steps;
  const word = WORD_SAYS.includes(order.money?.say?.key ?? "");
  return steps.map((s) =>
    (s.key === "paid" || s.key === "money") && s.state !== "stopped"
      ? { key: s.key, state: word ? "told" : "unseen" }
      : s,
  );
}

/** THE BUYER'S PAYMENT AND THE DELIVERY RUNNING SIDE BY SIDE (the night run's A2, TRACE's INT-D6): her sale's bar shows
 *  both as "now" where the buyer's payment is under way while her produce is handed over or on its way (AIAIC's payment
 *  is a state of its own, never a step of its delivery chain); the bar then says so in words, never two "now" unsaid.
 *  The two steps' keys, the payment's first; null when they do not run together. */
export function stepsTogether(
  steps: readonly { key: SaleStep["key"]; state: string }[],
): [SaleStep["key"], SaleStep["key"]] | null {
  const paid = steps.find((s) => s.key === "paid");
  const moving = steps.find(
    (s) => (s.key === "handover" || s.key === "delivered") && s.state === "now",
  );
  return paid?.state === "now" && moving ? ["paid", moving.key] : null;
}

/**
 * The payment line's key and values: a link that does not carry her share is said to reach AIAIC's payment account,
 * never hers, ONLY where AIAIC says so for the order (`payment.not_onward`, the server's own sentence), and only once a
 * link was made. Never worked out here: a collect order's money reaches her through AIAIC's own send (the re-check of 28
 * Oct 2026, MONEY-06), which no rule of this app could tell from the link.
 *
 * NO LINK YET, SAID AS AIAIC SAYS IT NOW (the walk of 13 Nov 2026, WF-05: right after she accepted, her page told her to
 * agree the payment with the buyer before she hands over, while AIAIC was making the buyer's link by itself). AIAIC says
 * per order whether a link can still come, in `money.why_not_report` (its `payout_store.her_report_refusal`):
 * `payment_route_is_link` with no link made is a link BEING MADE now (a live link is a made one); `link_still_possible`,
 * AIAIC can still make it, by itself or by its team. Only where AIAIC says no link can be made, the payment being between
 * her and the buyer (`noLinkByAiaic`), is she told to agree it with the buyer before she hands over. Whatever else AIAIC
 * says (a real order on a server that takes no word of a payment outside AIAIC, `direct_payment_not_approved`; a code this
 * app does not know; no money block; a sale called off) is said as the payment's own state ("No payment yet"): never a
 * promise of a link, never "agree it by hand".
 */
export function paymentLine(order: AiaicOrder): { key: string; state: string; notOnward: boolean } {
  const notOnward = order.payment.link_made && Boolean(order.payment.not_onward);
  if (order.payment.link_made)
    return { key: `aiaic.pay.state.${order.payment.state}`, state: order.payment.state, notOnward };
  return { key: noLinkKey(order), state: order.payment.state, notOnward };
}

/**
 * AIAIC SAYS NO LINK CAN BE MADE FOR THIS ORDER, its payment being between her and the buyer (WF-05): AIAIC's
 * `not_handed_over_yet` (no link possible, her produce not handed over yet), her own word of a payment outside AIAIC taken
 * (`can_report`: only where no link can be made), or the payment recorded as made outside AIAIC (`route: direct`).
 */
export function noLinkByAiaic(order: AiaicOrder): boolean {
  const m = order.money;
  return Boolean(
    m &&
    (m.route === "direct" ||
      m.can_report === true ||
      m.why_not_report?.code === "not_handed_over_yet"),
  );
}

/** Her payment line while no link is made (`paymentLine`), from AIAIC's own facts of the order. */
function noLinkKey(order: AiaicOrder): string {
  if (order.order_state !== "cancelled") {
    const code = order.money?.why_not_report?.code ?? null;
    if (code === "payment_route_is_link") return "aiaic.pay.link_being_made";
    if (code === "link_still_possible") return "aiaic.pay.link_by_aiaic";
    if (noLinkByAiaic(order)) return "aiaic.pay.no_link";
  }
  return `aiaic.pay.state.${order.payment.state}`;
}

// --------------------------------------------------------------------------------------- her money, in words

/**
 * A SENTENCE IS NEVER SHOWN WITH A HOLE IN IT (as AIAIC's own web and phone say it, their `WITHOUT`): a fact AIAIC did
 * not send (an amount she did not say, the day of a word nobody dated) is said by the same sentence without it. Each key
 * lists the facts ITS sentence here prints (this app's buyer sentence names no reference, so only his amount).
 */
export const WITHOUT: Readonly<Record<string, readonly [readonly string[], string]>> = {
  "farmer.money.direct.said_got": [["amount", "day"], "farmer.money.direct.said_got_any"],
  "farmer.money.direct.buyer_says": [["amount"], "farmer.money.direct.buyer_says_any"],
};

/** The key a sentence is said with, given the facts AIAIC sent (`WITHOUT`): one missing or empty picks the sentence
 * without it. */
export function keyFor(key: string, values: Readonly<Record<string, unknown>>): string {
  const w = WITHOUT[key];
  if (!w) return key;
  return w[0].some((k) => values[k] === null || values[k] === undefined || values[k] === "")
    ? w[1]
    : key;
}

/** The key her money's sentence is worded from (AIAIC's own key, `farmer.money.direct.*`, under this app's `aiaic.`
 * prefix; the same sentence without a fact AIAIC did not send, `keyFor`), and the values it fills in; null when AIAIC
 * says nothing of her money on this order. */
export function sayKey(say: AiaicSay): { key: string; values: Record<string, string> } | null {
  if (!say || typeof say.key !== "string" || !say.key) return null;
  const values: Record<string, string> = {};
  for (const [k, v] of Object.entries(say.values ?? {})) {
    if (v === null || v === undefined) continue;
    let said: string;
    if (k === "amount" || k === "back" || k === "left") {
      const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
      said = Number.isFinite(n) ? rupees(n) : "";
    } else if (k === "day" || k === "time") said = dayOf(String(v));
    else said = String(v);
    if (said) values[k] = said;
  }
  return { key: `aiaic.${keyFor(say.key, values)}`, values };
}

type Words = (key: string, vars?: Record<string, string | number>) => string;

/** Her money's sentence in her words, from AIAIC's key and facts: rupees, India's day, never a hole. Null when AIAIC
 * says nothing, AND for a key this app has no words for (as `sendingLine`): a deploy in the wrong order, or a sentence of
 * AIAIC's earlier payment provider (`farmer.money.settled`), never prints a raw key (29 Nov 2026, lane A2b; the main
 * session's decision of 26 Nov 2026). Every reader says its own words then: her money card its question or nothing, the
 * Payments page AIAIC's send or nothing, Today her money's state. */
export function moneySaid(t: Words, say: AiaicSay): string | null {
  const said = sayKey(say);
  if (!said || t(said.key) === said.key) return null;
  return t(said.key, said.values);
}

/** Why she cannot accept an offer, in her words (`aiaic.refused.<code>`), else one plain line for a code this app has no
 *  words for: never a key (29 Nov 2026, lane A2b). */
export function whyNotAcceptSaid(t: Words, code: string): string {
  const key = `aiaic.refused.${code}`;
  return t(key) === key ? t("aiaic.offer.why_not.other") : t(key);
}

/**
 * Whether her screen asks "Did the buyer pay you?" with her two buttons: only where AIAIC takes her word
 * (`money.can_report`) AND the money is outside AIAIC (`money.route == "direct"`) or her produce was handed over.
 * Before the handover AIAIC can still make the buyer's payment link: a "Not yet" pressed there would switch the sale to a
 * direct payment, and AIAIC would refuse every link after it (the audit of 24 Oct 2026, ENG-01).
 */
export function asksHerWord(order: AiaicOrder): boolean {
  const m = order.money;
  if (!m || !m.can_report) return false;
  return m.route === "direct" || handedOver(order);
}

/** Her sale's money card: AIAIC's sentence for her money, else, where her word is asked (`asksHerWord`), the question;
 * null when there is nothing to say (no card). */
export function moneyCard(t: Words, order: AiaicOrder): { line: string; asks: boolean } | null {
  const asks = asksHerWord(order);
  const line =
    moneySaid(t, order.money?.say ?? null) ?? (asks ? t("aiaic.farmer.money.direct.ask") : null);
  return line ? { line, asks } : null;
}

// ------------------------------------------------------------------------------------------------ names

/** A crop's name in her language (AIAIC's list), else the crop as AIAIC names it. */
export function cropName(names: Record<string, string>, crop: string): string {
  return names[crop] ?? crop.charAt(0).toUpperCase() + crop.slice(1);
}

/** A district's name in her language (AIAIC's list), else as AIAIC names it. */
export function districtName(names: Record<string, string>, district: string | null | undefined) {
  if (!district) return "";
  return names[district] ?? names[district.toLowerCase()] ?? district;
}

/**
 * A PLACE'S NAMES, as AIAIC sends them beside the place's key (its contract, section 20, of 24 Oct 2026): `{en, mr, hi,
 * translated: {mr, hi}}` on `from`/`to` of GET /transport/estimate, on `mandis[]` of GET /transport/nearby-mandis, and
 * elsewhere. Marathi and Hindi come from OpenStreetMap's own `name:mr` and `name:hi`; a town with no name held there
 * stays in Latin letters inside her words ("Lasalgaon बाजार समिती", `translated: false`), never a guessed spelling, and
 * "APMC" is never in them. A name is only SHOWN: the key (`mandi`, `district_key`) is what is matched and sent back.
 */
export type PlaceNames = {
  en?: string | null | undefined;
  mr?: string | null | undefined;
  hi?: string | null | undefined;
  translated?: { mr?: boolean | undefined; hi?: boolean | undefined } | null | undefined;
};

/** A place's names kept to their declared shape (strings, and booleans under `translated`), or null when AIAIC sent
 * none: what this server passes to the browser. */
export function namesOf(raw: unknown): PlaceNames | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out: PlaceNames = {};
  for (const lang of ["en", "mr", "hi"] as const) {
    const v = r[lang];
    if (typeof v === "string" && v.trim()) out[lang] = v;
  }
  if (!out.en && !out.mr && !out.hi) return null;
  const tr = r["translated"];
  if (tr && typeof tr === "object" && !Array.isArray(tr)) {
    const t = tr as Record<string, unknown>;
    const mr = t["mr"];
    const hi = t["hi"];
    const translated: NonNullable<PlaceNames["translated"]> = {};
    if (typeof mr === "boolean") translated.mr = mr;
    if (typeof hi === "boolean") translated.hi = hi;
    out.translated = translated;
  }
  return out;
}

/**
 * A place as her page says it: AIAIC's name in her language (`names[lang]`), else `fallback`, the name this page showed
 * before AIAIC sent names (when absent: the label or the district, as before).
 */
export function placeShown(
  names: PlaceNames | null | undefined,
  lang: string,
  fallback: string | null | undefined,
): string {
  const said =
    names && typeof names === "object" ? (names as Record<string, unknown>)[lang] : undefined;
  return typeof said === "string" && said.trim() ? said.trim() : (fallback ?? "");
}

/** One row of AIAIC's district list (GET /places/districts): its key and its English name. */
export type DistrictRow = { key: string; name_en: string };

/** Where a district's name (or key) stands in a text as whole words, case and spacing aside; -1 when it is not there. */
function namedAt(text: string, name: string): number {
  const words = name
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return -1;
  const m = new RegExp(`(^|[^a-z])${words.join("[\\s_-]+")}(?![a-z])`).exec(text);
  return m ? m.index + (m[1] ?? "").length : -1;
}

/**
 * The district a sale or a transport card starts from: the first of `wanted` AIAIC's list holds (by its key or English
 * name), else the district the pickup text names first (whole words; the longer name where two start at the same
 * place), else none: "" (she chooses it; never silently the list's first district).
 */
export function startDistrict(
  list: readonly DistrictRow[],
  wanted: readonly (string | null | undefined)[],
  text?: string | null,
): string {
  for (const w of wanted) {
    const want = (w ?? "").trim().toLowerCase();
    if (!want) continue;
    const hit = list.find((d) => d.key === want || d.name_en.toLowerCase() === want);
    if (hit) return hit.key;
  }
  const said = (text ?? "").toLowerCase();
  let best: { key: string; at: number; length: number } | null = null;
  if (said) {
    for (const d of list) {
      for (const name of [d.name_en, d.key]) {
        const at = namedAt(said, name);
        if (at < 0) continue;
        if (!best || at < best.at || (at === best.at && name.length > best.length))
          best = { key: d.key, at, length: name.length };
      }
    }
  }
  return best?.key ?? "";
}

/** "1 quintal" or "{n} quintals", in her language. */
export function quintalWords(t: Words, n: number): string {
  return n === 1 ? t("aiaic.sell.quintals.one") : t("aiaic.sell.quintals", { n: quintals(n) });
}

// ------------------------------------------------------ buyers looking for produce, and a sale gathered with others

/** Her produce gathered at a collection point (AIAIC's aggregation step, 27 Oct 2026): counts and the place only. */
export type AiaicPooled = {
  collection_point: string | null;
  lots: number;
  farmers: number;
  quantity_q: number | null;
  recorded_at: string | null;
  simulated: boolean;
};

/**
 * "Gathered at Lasalgaon with produce from 2 other farmers · 30 quintals in all", in her language: the place as AIAIC's
 * team wrote it, the other farmers counted (never named), the quantity only when the team recorded one.
 */
export function pooledLine(t: Words, p: AiaicPooled): string {
  const others = Math.max((p.farmers || 0) - 1, 0);
  const place = (p.collection_point ?? "").trim();
  const many = others === 0 ? "" : others === 1 ? "_with_one" : "_with";
  const key = place ? `aiaic.pooled.at${many}` : many ? `aiaic.pooled${many}` : "aiaic.pooled.only";
  const head = t(key, { place, n: others });
  return typeof p.quantity_q === "number"
    ? `${head} · ${t("aiaic.pooled.total", { q: quintals(p.quantity_q) })}`
    : head;
}

/** A group's sale plan with her lot (AIAIC section 26): where her district's lots would go, what her lot keeps, how
 * many farmers are in it, and her answer. Never another farmer's name. A plan, not an offer. */
export type AiaicGroupPlan = {
  plan_id: string;
  price_day: string | null;
  crop: string;
  quantity_q: number;
  kept_rs: number | null;
  kept_basis?: string | null | undefined;
  not_sent_q?: number | null | undefined;
  goes_to: {
    mandi: string;
    quantity_q: number;
    gross_price: number;
    km?: number | null | undefined;
    truckloads?: number | null | undefined;
    trip_rs?: number | null | undefined;
  }[];
  with_farmers?: number | undefined;
  group_farmers?: number | undefined;
  group_lots?: number | undefined;
  answer: "waiting" | "joined" | "declined";
  answered_at?: string | null | undefined;
  can_answer: boolean;
  sent_at?: string | undefined;
  simulated?: boolean | undefined;
  note?: string | undefined;
};

/** A buyer's demand AIAIC's team chose to show farmers (AIAIC, 27 Oct 2026): never its name, never an offer. */
export type BuyerDemand = {
  demand_id: string;
  buyer_type: string | null;
  buyer_district: string | null;
  crops: string[];
  min_q: number | null;
  max_q: number | null;
  room_q: number | null;
  max_price_per_q: number | null;
  needed_from: string | null;
  needed_to: string | null;
  grades: string[];
  km: number | null;
  synthetic: boolean;
};

/** The buyers looking near her, with the names of crops and districts in her language. */
export type BuyersLooking = {
  state: string | null;
  district: string | null;
  practice: boolean;
  buyers: BuyerDemand[];
  /** Group sales being gathered near her (AIAIC section 27): her crop first, then the nearest. */
  pools: AiaicPool[];
  cropNames: Record<string, string>;
  districtNames: Record<string, string>;
};

/** How much a buyer takes: "10 to 100 quintals", "Up to 100 quintals", "At least 10 quintals", or null. The most is
 * the room it has left when that is less than its most per purchase. */
export function demandQuantity(t: Words, d: BuyerDemand): string | null {
  const lo = typeof d.min_q === "number" ? d.min_q : null;
  const caps = [d.max_q, d.room_q].filter((x): x is number => typeof x === "number");
  const hi = caps.length ? Math.min(...caps) : null;
  if (lo !== null && hi !== null && hi >= lo)
    return t("aiaic.demand.qty_range", { min: quintals(lo), max: quintals(hi) });
  if (hi !== null) return t("aiaic.demand.qty_up_to", { max: quintals(hi) });
  if (lo !== null) return t("aiaic.demand.qty_from", { min: quintals(lo) });
  return null;
}

/** "Buyer: <name> · A wholesaler from Pune": a buyer of the kind `consumer` is a person and is never named (AIAIC
 * sends no name for one). */
export function buyerLine(
  t: Words,
  names: Record<string, string>,
  kind: string | null | undefined,
  district: string | null | undefined,
  name: string | null | undefined,
): string {
  const kindWord = t(`aiaic.buyer.${kind ?? "consumer"}`);
  const from = t("aiaic.offer.from", { kind: kindWord, district: districtName(names, district) });
  return name ? `${t("aiaic.buyer.named", { name })} · ${from}` : from;
}

// ------------------------------------------------------------------------------------------- an offer's view

export type OfferView = {
  offer: AiaicOffer;
  listing: AiaicListing;
  /** The press she can make now: accept only when AIAIC says it can be accepted (its own rule). */
  canAnswer: boolean;
  chip: "open" | "expired" | "accepted" | "rejected" | "withdrawn";
};

export function offerViews(mine: AiaicMine): OfferView[] {
  const out: OfferView[] = [];
  for (const listing of mine.listings) {
    for (const offer of listing.offers) {
      const chip: OfferView["chip"] =
        offer.status === "open"
          ? offer.expired
            ? "expired"
            : "open"
          : offer.status === "accepted"
            ? "accepted"
            : offer.status === "rejected"
              ? "rejected"
              : "withdrawn";
      out.push({ offer, listing, canAnswer: offer.status === "open" && offer.can_accept, chip });
    }
  }
  return out.sort((a, b) => b.offer.created_at.localeCompare(a.offer.created_at));
}

export function findOffer(mine: AiaicMine, offerId: string): OfferView | null {
  return offerViews(mine).find((v) => v.offer.offer_id === offerId) ?? null;
}

export function findOrder(mine: AiaicMine, orderId: string): AiaicOrder | null {
  return mine.orders.find((o) => o.order_id === orderId) ?? null;
}

/** The order an accepted offer became (an accepted offer's page leads to its order). */
export function orderOfOffer(mine: AiaicMine, offerId: string): AiaicOrder | null {
  return mine.orders.find((o) => o.offer_id === offerId) ?? null;
}

export function listingOfOrder(mine: AiaicMine, order: AiaicOrder): AiaicListing | null {
  return mine.listings.find((l) => l.listing_id === order.listing_id) ?? null;
}

/** Money summed over her orders, for the payments page's bars: what was agreed, what buyers paid (the payment
 * provider's verified word, `payment_state`), what was sent to her and what reached her bank. AIAIC collects and then
 * sends her money (`from_aiaic.steps`, since 4 Nov 2026 through Cashfree Payouts), counted by AIAIC's own facts: sent for
 * a send on its way or a transfer AIAIC's team recorded by hand, in her bank only on the provider's word that it reached
 * it. Called-off orders are left out of "agreed". */
export function moneyTotals(orders: AiaicOrder[]): {
  agreed: number;
  paidByBuyers: number;
  sentToHer: number;
  settled: number;
  orders: number;
} {
  let agreed = 0;
  let paidByBuyers = 0;
  let sentToHer = 0;
  let settled = 0;
  for (const o of orders) {
    if (o.order_state !== "cancelled") agreed += o.amount_inr;
    if (o.payment_state === "paid") paidByBuyers += o.amount_inr;
    // AIAIC collects, then sends her money (its own steps): the send's own amount, else the link's figure for her
    const fa = (o as { from_aiaic?: FromAiaic | null }).from_aiaic;
    const toHer = fa?.sending?.amount_inr ?? fa?.to_her_inr ?? 0;
    // what left by the team's record of a smaller send is that send's amount, never her whole amount (WI-A11)
    if (fa?.steps?.sent === true) sentToHer += fa.smaller_send?.amount_inr ?? toHer;
    if (fa?.steps?.reached === true) settled += toHer;
  }
  const r = (n: number) => Math.round(n * 100) / 100;
  return {
    agreed: r(agreed),
    paidByBuyers: r(paidByBuyers),
    sentToHer: r(sentToHer),
    settled: r(settled),
    orders: orders.length,
  };
}

// ---------------------------------------------------------------------------------- her payout details

const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
/** THE LONGEST UPI ID THIS SERVER TAKES (the validator of `giveMyDestination` reads this very number): her form refuses
 * a longer one after the scan, so no press of hers meets a validator's refusal, which would be said as AIAIC not
 * answering (the re-check of 4 Nov 2026, round 3's observation). */
export const UPI_ID_MOST = 300;

/**
 * NO BOX IS BLIND TO A PERSON IN CRISIS, AND NO NUMBER OF HERS GOES TO THE SCAN (the re-check of 4 Nov 2026, RC-3 and
 * RC2-4; AIAIC's own rule for its boxes, its audit F10). What her account box and her IFSC box hold that cannot be her
 * bank's details, for the distress scan: each box once every digit (of any script), space and hyphen is taken out, when
 * anything is left (her words, with one space kept between them and the digits gone); the IFSC box only when it is not
 * in an IFSC's shape. No digit typed in either box (an account number typed in the IFSC box too), and no IFSC as it
 * should be, is ever sent to the scan.
 */
export function bankBoxWords(
  account: string | null | undefined,
  ifsc: string | null | undefined,
): string[] {
  // digits, spaces and hyphens out, one space kept between her words
  const wordsIn = (box: string) => box.replace(/[\p{Nd}\s-]+/gu, " ").trim();
  const words: string[] = [];
  const left = wordsIn(account ?? "");
  if (left) words.push(left);
  const code = (ifsc ?? "").trim();
  const inCode = wordsIn(code);
  if (inCode && !IFSC_RE.test(code.replace(/\s+/g, "").toUpperCase())) words.push(inCode);
  return words;
}

// ------------------------------------------------------------------------------------------------ transport

export type TransportAttribution = { text: string; url: string };

export type TransportEstimate = {
  from: {
    district: string;
    district_key?: string | undefined;
    state: string;
    lat: number;
    lon: number;
    place_class?: string | null | undefined;
    /** Her district's names (contract section 20); when absent, as before. */
    names?: PlaceNames | null | undefined;
    /** Her taluka, when her trip starts there (28 Oct 2026): its names in each language AIAIC holds */
    taluka?:
      | { taluka: string; names?: { en?: string; mr?: string; hi?: string } | null }
      | null
      | undefined;
    /** `her_point` when her trip started from her location (push 3; AIAIC's contract section 45.5): `lat` and `lon` are
     *  then her rounded point, `rounded_m` its rounding */
    start_kind?: string | null | undefined;
    rounded_m?: number | null | undefined;
  };
  to: {
    mandi: string;
    district?: string | null | undefined;
    /** The mandi's district key: with its state and name, the mandi's identity (`mandiIdentity`; AIAIC 4ed3229 tells
     * two towns of one name apart by it). */
    district_key?: string | undefined;
    state: string;
    lat: number;
    lon: number;
    located_by?: string | undefined;
    /** The mandi's names (contract section 20); `mandi` stays the key. */
    names?: PlaceNames | null | undefined;
  };
  quantity_q: number;
  route_type: {
    key: string | null;
    from_area?: string | null | undefined;
    to_area?: string | null | undefined;
    factor_low: number | null;
    factor_high: number | null;
    applied: boolean;
  };
  distance: {
    km: number;
    method: "road" | "estimate";
    straight_km?: number | undefined;
    provider?: string | undefined;
    mode?: string | undefined;
    minutes?: number | null | undefined;
    why_not_road?: string | undefined;
  };
  route: { type: string; coordinates: [number, number][] } | null;
  vehicle: {
    key: string;
    name: string;
    names: Record<string, string>;
    capacity_kg: number;
    capacity_q: number;
  };
  trips: number;
  rate: {
    kind: "market" | "official";
    n_sources?: number | undefined;
    sources?:
      | {
          key: string;
          name: string;
          url: string;
          page_date: string | null;
          read_on?: string | undefined;
        }[]
      | undefined;
    source?:
      | {
          name: string;
          url: string;
          page_date?: string | null | undefined;
          label?: string | undefined;
        }
      | undefined;
    label?: string | undefined;
    applied_per_km_low?: number | undefined;
    applied_per_km_high?: number | undefined;
  };
  fare_per_trip: { low_rs: number; high_rs: number };
  cost: { low_rs: number; high_rs: number };
  per_quintal: { low_rs: number; high_rs: number };
  notes: {
    code: string;
    text?: string | undefined;
    values?: Record<string, Json> | undefined;
    /** the page a figure in the note comes from (audit of 28 Oct 2026, HONESTY-11) */
    source?: { name: string; date?: string | null; url?: string | null } | undefined;
  }[];
  attribution: TransportAttribution[];
  information_only?: boolean | undefined;
};

export type NearbyMandi = {
  mandi: string;
  state: string;
  district_key?: string | undefined;
  straight_km: number;
  road_km_estimate?: number | undefined;
  /** The mandi's point (OpenStreetMap data, geocoded once by AIAIC): drawn as a dot on the transport card's map. */
  lat?: number | null | undefined;
  lon?: number | null | undefined;
  /** The mandi's names (contract section 20): shown in her language; `mandi` stays the key she sends back. */
  names?: PlaceNames | null | undefined;
};

export type NearbyMandis = {
  mandis: NearbyMandi[];
  attribution: TransportAttribution[];
};

/** The WDRA-registered warehouses of her lot's district, her lot trip's second list (AIAIC's `GET /places/wdra-warehouses`;
 *  lane A3, 3 Dec 2026): each warehouse's WDRA registration id (sent back as route 20's `to.wdra_id`), its name as WDRA
 *  prints it (WDRA's own name: AIAIC sends it in no other language) and its district in her language; and AIAIC's caveat
 *  in her language (the list's date; a registration shows neither space nor that a warehouse takes her crop). `held`
 *  false: AIAIC holds no WDRA list for the state. */
export type LotWarehouses = {
  held: boolean;
  warehouses: { id: string; name: string; district_shown: string | null }[];
  caveat: string | null;
  /** Push 6, item 8: WDRA's export has no column for dry or cold, and AIAIC says so in her language (its
   *  `storage_type_text`, the list's `storage_type` being `not_said`); null when AIAIC's answer says nothing of it. */
  kind_text: string | null;
};

/** The vehicle's name in her language (AIAIC's own names; English when a name is missing). */
export function vehicleName(est: TransportEstimate, lang: string): string {
  const names = est.vehicle.names ?? {};
  return names[lang] ?? names["en"] ?? est.vehicle.name;
}

/** A rate source's short name: the part before its colon, without " blog" ("TruckGuru", "Mukund Logistics"). */
function shortSourceName(name: string): string {
  return (name.split(":")[0] ?? name).replace(/\s+blog$/i, "").trim();
}

/** The line of sources under the fare: each rate source's name and its page date ("undated" when it has none);
 * `official` for MSRTC's own chart (an official rate, said in her words: `sourcesSaid`). */
export function rateSources(est: TransportEstimate): {
  name: string;
  short: string;
  url: string;
  day: string | null;
  official: boolean;
}[] {
  if (est.rate.kind === "official" && est.rate.source) {
    return [
      {
        name: est.rate.source.name,
        short: shortSourceName(est.rate.source.name),
        url: est.rate.source.url,
        day: est.rate.source.page_date ?? null,
        official: true,
      },
    ];
  }
  return (est.rate.sources ?? []).map((s) => ({
    name: s.name,
    short: shortSourceName(s.name),
    url: s.url,
    day: s.page_date ?? null,
    official: false,
  }));
}

/**
 * The sources line's links in her words: MSRTC's official chart as a line of her language with its date (the source's
 * full name, English, only in the link's title), each market source by its short name (a name) with its page date.
 */
export function sourcesSaid(
  t: Words,
  est: TransportEstimate,
): { text: string; title: string; url: string }[] {
  return rateSources(est).map((s) => {
    const day = s.day ? dayOf(s.day) || s.day : t("aiaic.transport.undated");
    return {
      text: s.official
        ? t("aiaic.transport.source.official", { day })
        : `${s.short || s.name} (${day})`,
      title: s.name,
      url: s.url,
    };
  });
}

/**
 * Her trip's notes in her language, and the pages their figures come from, each named once (the audit of 28 Oct 2026,
 * HONESTY-04, -11): her taluka by the name OpenStreetMap holds in her script (else its Latin name, a name); a note this
 * app has no words for is said in English only, never inside Marathi or Hindi.
 */
export function noteLines(
  t: Words,
  est: TransportEstimate,
  lang: "en" | "mr" | "hi",
  /** Whose location the trip started from (push 3, LOC-WEB's check F-04): a note about "your location" is said as this
   *  phone's or her kept place's (`<key>.phone`, `<key>.kept`), where her words hold that variant. */
  whose: "phone" | "kept" | null = null,
): {
  notes: { code: string; text: string }[];
  sources: { key: string; name: string; date?: string | null; url?: string | null }[];
} {
  const sources = new Map<string, { name: string; date?: string | null; url?: string | null }>();
  for (const n of est.notes)
    if (n.source?.name) sources.set(n.source.url ?? n.source.name, n.source);
  const own = est.from.taluka?.names?.[lang];
  const notes: { code: string; text: string }[] = [];
  for (const n of est.notes) {
    const key = `aiaic.transport.note.${n.code}`;
    const values: Record<string, string | number> = {};
    for (const [k, v] of Object.entries(n.values ?? {})) {
      if (typeof v === "number" || typeof v === "string") values[k] = v;
    }
    if (values["taluka"] !== undefined && own) values["taluka"] = own;
    const variant = whose ? t(`${key}.${whose}`, values) : null;
    const said = variant && variant !== `${key}.${whose}` ? variant : t(key, values);
    if (said === key && lang !== "en") continue;
    notes.push({ code: n.code, text: said === key ? (n.text ?? n.code) : said });
  }
  return { notes, sources: [...sources.entries()].map(([key, s]) => ({ key, ...s })) };
}

/** Every attribution the answer carries, OpenStreetMap's first, none dropped (OSM's and Geoapify's terms). */
export function attributionsOf(
  ...lists: (TransportAttribution[] | undefined)[]
): TransportAttribution[] {
  const seen = new Map<string, TransportAttribution>();
  for (const list of lists) {
    for (const a of list ?? []) {
      if (a && typeof a.text === "string" && !seen.has(a.text)) seen.set(a.text, a);
    }
  }
  if (!seen.size) {
    seen.set("© OpenStreetMap contributors", {
      text: "© OpenStreetMap contributors",
      url: "https://www.openstreetmap.org/copyright",
    });
  }
  return [...seen.values()].sort((a, b) =>
    a.text.includes("OpenStreetMap") === b.text.includes("OpenStreetMap")
      ? 0
      : a.text.includes("OpenStreetMap")
        ? -1
        : 1,
  );
}

/**
 * The route's sketch for an inline SVG of `width` x `height`: the road's own line when AIAIC had one from Geoapify,
 * else the straight line between the two ends (drawn dashed: an estimate is never drawn as a road).
 */
export function routeSketch(
  est: TransportEstimate,
  width: number,
  height: number,
  pad = 14,
): { path: string; dashed: boolean; from: [number, number]; to: [number, number] } {
  const road = est.route && est.distance.method === "road" ? est.route.coordinates : null;
  const pts: [number, number][] =
    road && road.length >= 2
      ? road
      : [
          [est.from.lon, est.from.lat],
          [est.to.lon, est.to.lat],
        ];
  const lats = pts.map((p) => p[1]);
  const lons = pts.map((p) => p[0]);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const xs = lons.map((x) => x * k);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...lats);
  const maxY = Math.max(...lats);
  const spanX = Math.max(maxX - minX, 1e-6);
  const spanY = Math.max(maxY - minY, 1e-6);
  const scale = Math.min((width - 2 * pad) / spanX, (height - 2 * pad) / spanY);
  const offX = (width - spanX * scale) / 2;
  const offY = (height - spanY * scale) / 2;
  const at = (p: [number, number]): [number, number] => [
    Math.round((offX + (p[0] * k - minX) * scale) * 10) / 10,
    Math.round((offY + (maxY - p[1]) * scale) * 10) / 10,
  ];
  const xy = pts.map(at);
  const path = xy.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const first = xy[0] ?? [pad, height / 2];
  const last = xy[xy.length - 1] ?? [width - pad, height / 2];
  return { path, dashed: !road, from: first, to: last };
}

/**
 * One warehouse on AIAIC's storage verdict card (GET /storage/verdict, AIAIC_BACKEND_CONTRACT.md section 21). Every
 * sentence (`*.text`) is AIAIC's own, in the language asked; only what the card shows is typed.
 */
export type StorageWarehouse = {
  operator: string;
  operator_shown: string | null;
  operator_full: string | null;
  name: string;
  name_shown: string | null;
  place_shown: string | null;
  km?: number | null;
  farmer_rate: { text: string | null; rebate_text: string | null } | null;
  trip: {
    text: string | null;
    per_quintal_text: string | null;
    distance?: { km: number | null } | null;
  } | null;
  wdra: { registered: boolean; text?: string | null } | null;
  under_half_full: { text: string | null } | null;
  storing?: { word: string | null; net_gain_per_q?: { text: string | null } | null } | null;
  /** Where AIAIC places it (the point it holds for the warehouse), for the card's map; absent: not on the map. */
  point?: { lat: number | null; lon: number | null } | null;
  /** Dry or cold, as AIAIC says it (push 6, item 8: `dry`, `cold` or `not_said`), with its sentence. */
  storage_type?: string | null;
  storage_type_text?: string | null;
  /** Where AIAIC's record of it comes from, and its day, in AIAIC's sentence (a row with no day says it carries none). */
  record?: StorageRecord | null;
};

/** What a warehouse's or a cold store's record is and when it was read (push 6, item 8; contract section 49.3). A cold
 *  store's record also names the year the project was sanctioned (`year_sanctioned`), which its sentence says. */
export type StorageRecord = {
  from: string | null;
  date: string | null;
  text: string | null;
  year_sanctioned?: string | null;
};

/** AIAIC's storage verdict card: store or sell now, and the nearest public warehouses by name (section 21). */
/** How sure AIAIC is of a verdict: its band, the farmer's word for it and a sentence for each reason, in the language asked. */
export type StorageConfidence = {
  band: string;
  text: string;
  label: string;
  reasons: string[];
};

export type StorageVerdict = {
  lang: string;
  /** The quintals the trip was priced for: the farmer's, or AIAIC's labelled example of 10. */
  quantity_q?: number | null;
  verdict: {
    code: string;
    word: string;
    text: string;
    /** The colour AIAIC shows it in (`good`, `warn`, `neutral`): a store below medium confidence is never `good`. */
    tone?: string;
    /** Which way the figures lean, `store` or `sell_now`, said as a directive or as Not sure; what is meant for a farmer who might store reads this, never `code`. */
    leans?: string | null;
    /** How sure AIAIC is of this verdict, and why: always shown with it. */
    confidence?: StorageConfidence | null;
    months_text: string | null;
    /** the months it found best (a store verdict's), as a number: chosen first on her warehouse payment's step */
    months?: number | null;
    warehouse: StorageWarehouse | null;
    net_gain_per_q: { text: string | null } | null;
    chosen_by: { text: string | null } | null;
    uncalibrated: string | null;
    /** What the verdict assumed, each AIAIC's own sentence (e.g. "Assumed: 1% of the crop lost each month ..."). */
    assumptions?: { code: string; text: string | null }[];
  };
  warehouses: StorageWarehouse[];
  operators_not_listed: { operator: string; text: string | null }[];
  wdra_others: {
    text: string | null;
    /** WDRA's list does not say dry or cold: said (push 6, item 8) */
    storage_type_text?: string | null;
    record?: StorageRecord | null;
  } | null;
  /** An onion card says, in one line, that an onion chawl is a farm's own store and is never listed here. */
  chawl_note?: string | null;
  /** `what` names a source's subject (`price`: the price the verdict used, and how it was found: item 5). */
  sources: { text: string | null; what?: string | null; date?: string | null }[];
  /** the storage rate a quintal a month the answer was worked out with (`value`), and whose (`kind`: a published rate,
   *  her own, none): set beside a warehouse's own rate on her payment's step (AIAIC's check P10-12) */
  storage_cost?: { value: number | null; kind: string | null } | null;
  attribution: { text: string; url?: string }[];
};

/** One key tile of a storage plan: every word AIAIC's own, in the language asked (`tone`: good, warn or neutral). */
export type StorageIndicator = {
  key: string;
  label: string;
  value: string;
  note: string | null;
  tone: string;
};

/** A month of the district's prices; a month AIAIC does not hold is left out, never filled. */
export type StorageMonth = {
  month: number;
  name: string;
  short: string;
  usual_rs: number;
  low_rs: number;
  high_rs: number;
  n_years: number;
  years: string;
};

/** A year of the district's prices, oldest first; `partial`: the archives do not reach the end of that year. */
export type StorageYear = {
  year: number;
  partial: boolean;
  average_rs: number;
  high_rs: number;
  high_month: number | null;
  low_rs: number;
  low_month: number | null;
  n_months: number;
  n_days: number;
};

/** The month usually highest or lowest, with AIAIC's sentence for it. */
export type StorageMonthSaid = { month: number; name: string; usual_rs: number; text: string };

export type StoragePrices = {
  now: {
    rs_per_q: number;
    text: string;
    day: string | null;
    against: string | null;
    against_text: string | null;
    /** True for a price from outside the district: it is never drawn on the district's months. */
    outside?: boolean;
    whose_text?: string | null;
  } | null;
  months: StorageMonth[];
  years: StorageYear[];
  best_month: StorageMonthSaid | null;
  lowest_month: StorageMonthSaid | null;
  held: boolean;
  headline: string | null;
  note: string | null;
  sources: { what: string; text: string | null }[];
};

export type StorageWastage = {
  kind: string;
  headline: string | null;
  published: { text: string | null }[];
};

/** A cold-storage project an organisation holds, nearest first (a person's is counted, never named). */
export type StorageColdStore = {
  name: string;
  capacity_text: string | null;
  year_sanctioned: string | null;
  year_text: string | null;
  where_text: string | null;
  /** `cold`, said (push 6, item 8), and its record: the government's cold-chain list and the day it was read. */
  storage_type?: string | null;
  storage_type_text?: string | null;
  record?: StorageRecord | null;
};

/** The cold stores near the district. `rate_text` says AIAIC holds no rate for these stores: it must be shown. */
export type StorageColdStores = {
  headline: string | null;
  near: StorageColdStore[];
  not_named_text: string | null;
  rate_text: string | null;
  caveat: string | null;
  source: string | null;
};

/** AIAIC's question about a loan, in the language asked: a tap on a choice asks the plan again with its `due_in_days`. */
export type StorageLoanAsk = {
  question: string;
  note: string;
  due_in_days: number | null;
  choices: { due_in_days: number; text: string }[];
  clear: string;
};

/**
 * AIAIC's storage plan (GET /storage/plan, AIAIC_BACKEND_CONTRACT.md section 33): everything the step-by-step storage page
 * shows, in one call. `card` is the storage verdict card, unchanged; every sentence and figure is AIAIC's, in the language
 * asked, so this app and AIAIC's dashboard and portal show one answer. Only what the page shows is typed.
 */
export type StoragePlan = {
  lang: string;
  lang_note?: string | null;
  district_shown: string | null;
  crop_shown: string | null;
  card: StorageVerdict | null;
  indicators: StorageIndicator[];
  prices: StoragePrices | null;
  /** The one question that reaches the loan guard: there under a store verdict, or while a loan is set. */
  loan?: StorageLoanAsk | null;
  wastage: StorageWastage | null;
  cold_storages: StorageColdStores | null;
  /** Her storing start month, when she gave one (push 6, item 6): that month's usual price or why not, and the record. */
  start_month?: StorageStartMonth | null;
  pending_native_review: boolean;
};

/** One length of storing from her start month in past years (statewide): AIAIC's sentence, in her language. */
export type StorageStartHorizon = {
  months: number;
  verdict: string | null;
  text: string;
};

/**
 * AIAIC's answer to her storing start month (`start_month` on GET /storage/plan; contract section 49.5): that month's usual
 * price in her district (`price.text`) or why it cannot be priced (`why_not`), what storing from that month did in past
 * years (`record`) or why there is no such record (`record_why_not`), and its note (past years, not a forecast; the answer
 * above does not change). Every sentence is AIAIC's.
 */
export type StorageStartMonth = {
  month: number;
  name: string;
  price: { text: string | null } | null;
  why_not: { code: string; text: string | null } | null;
  record: {
    text: string | null;
    /** the table's own title, as AIAIC names it (English in every language: named in AIAIC's `english_only`) */
    source: string | null;
    /** the same source in her language, saying whose the years are (push 6's check, P6LB-7) */
    source_text?: string | null;
    /** whose the record is: `state` (the whole state's years), and those words in her language */
    grain?: string | null;
    grain_text?: string | null;
    first_year: number | null;
    last_year: number | null;
    horizons: StorageStartHorizon[];
    /** beside the figures (P6LB-1): they are the mandi price's change only, nothing taken off */
    price_only?: { text: string | null } | null;
    /** a crop that shrinks: what it loses in store, by the published figure or that none is held; null for a dry crop */
    loss?: { kind: string; value: string | null; text: string | null } | null;
  } | null;
  record_why_not: { code: string; text: string | null } | null;
  note: string | null;
  lang: string | null;
  text: string | null;
};

// ------------------------------------------------------------------------------- 28 Oct 2026: AIAIC's new answers
type Rs = { low_rs: number; high_rs: number };
/** Her ways to move a load, priced from the same trip (AIAIC section 19, `ways`). */
export type TripWays = {
  alone: { cost: Rs; per_quintal: Rs; fill_pct: number; trips: number };
  shared: {
    when_full: { load_q: number; cost: Rs; per_quintal: Rs };
    when_half_full: { load_q: number; cost: Rs; per_quintal: Rs };
  } | null;
  buyer_collects: { cost: Rs };
  aiaic_arranges: { cost: Rs; shared_cost: Rs | null; on_request?: boolean };
  /** the server's cheapest way: of all (marked), and on her own */
  cheapest?: { on_her_own?: string; of_all?: string; then?: string } | null;
};
/** A taluka of her district (`GET /transport/talukas`). */
export type TalukaRow = {
  taluka: string;
  taluka_key: string;
  names?: { en?: string; mr?: string; hi?: string } | null;
  placed?: boolean;
  located_by?: string;
};
//: The states of AIAIC's send that are still moving (being asked, waiting, on its way).
export const MONEY_MOVING = ["requesting", "queued", "pending", "processing"];

/**
 * The state a send is said in: its own, except one still "requesting" that AIAIC says stopped while it was being asked
 * (`stale`), said as "no_answer" ("AIAIC is checking whether ... was sent"), never "Sending ..." (29 Oct 2026, NEW-2).
 */
export function sendingSaid(sending: FromAiaic["sending"] | null | undefined): string | null {
  if (!sending) return null;
  return sending.status === "requesting" && sending.stale === true ? "no_answer" : sending.status;
}

/** Whether AIAIC's send of the farmer's money is moving on any of their orders (their sale is then read every 5 s). */
export function moneyMoving(got: AiaicResult<MineForScreen> | undefined): boolean {
  if (!got || !got.ok) return false;
  return got.data.mine.orders.some((o) => {
    const fa = (o as { from_aiaic?: FromAiaic | null }).from_aiaic;
    const said = sendingSaid(fa?.sending);
    return said !== null && MONEY_MOVING.includes(said);
  });
}

/**
 * How often a page reads the farmer's sale again by itself (R5P-09, 28 Oct 2026): `money` on the order page, which
 * shows AIAIC's send of their money (every 5 s while it moves, else every 15 s); `live` on the pages of their lots,
 * offers, sales and money (every 15 s); `opened` on the sell form, where nothing moves (only when the page is opened and
 * when the farmer comes back to it).
 */
export type MinePace = "money" | "live" | "opened";

/**
 * HER OWN ACCEPT, READ AGAIN SOON (the walk of 13 Nov 2026, WF-05): AIAIC sends her accept's answer FIRST and makes the
 * buyer's payment link AFTER it (its `farmer_trade_routes.accept` runs the link once the answer is sent), so the read her
 * press makes at once can come before the link, and the order page read her sale again only 15 s later. For
 * `AFTER_ACCEPT_MS` after her own accept in this app (this phone's own clock, never compared with AIAIC's), the order page
 * reads her sale every `AFTER_ACCEPT_EVERY_MS` while that order waits for a link AIAIC may yet make (`linkMayCome`).
 */
export const AFTER_ACCEPT_MS = 60_000;
export const AFTER_ACCEPT_EVERY_MS = 3_000;
/** Her accepts in this app: order id -> this phone's time of AIAIC's answer (only ids and times; nothing of hers). */
const acceptedHere = new Map<string, number>();

/** Her accept of an offer, answered by AIAIC with its order (the offer page's press): kept with this phone's time. */
export function noteAccepted(orderId: string, at: number = Date.now()): void {
  acceptedHere.set(orderId, at);
}

/** The orders she accepted in this app within `AFTER_ACCEPT_MS` of `now`; older ones (or a clock set back) forgotten. */
export function acceptedRecently(now: number = Date.now()): ReadonlyMap<string, number> {
  for (const [id, at] of acceptedHere)
    if (at > now || now - at > AFTER_ACCEPT_MS) acceptedHere.delete(id);
  return new Map(acceptedHere);
}

/**
 * Whether AIAIC may yet make this order's link (WF-05): no link made, her sale not called off, no group sale's order (its
 * link waits for the group's answers, the owner's D-239), and AIAIC has not said none can be made (`noLinkByAiaic`).
 */
export function linkMayCome(order: AiaicOrder): boolean {
  if (order.payment.link_made || order.order_state === "cancelled") return false;
  if (order.pool_id || order.pool) return false;
  return !noLinkByAiaic(order);
}

/** An order she accepted here within `AFTER_ACCEPT_MS` of `now` that, in AIAIC's answer, still waits for its link. */
export function linkAwaited(
  got: AiaicResult<MineForScreen> | undefined,
  accepted: ReadonlyMap<string, number>,
  now: number,
): boolean {
  if (!got || !got.ok || accepted.size === 0) return false;
  return got.data.mine.orders.some((o) => {
    const at = accepted.get(o.order_id);
    return at !== undefined && at <= now && now - at <= AFTER_ACCEPT_MS && linkMayCome(o);
  });
}

/**
 * Milliseconds until the page reads the farmer's sale again by itself (`MinePace`), or `false` for never: on the order
 * page every 5 s while AIAIC's send of her money moves, every `AFTER_ACCEPT_EVERY_MS` for a minute after her own accept
 * while its link may yet come (`linkAwaited`), else every 15 s; `accepted` and `now` are the phone's (given in tests).
 */
export function mineReadEvery(
  pace: MinePace,
  got: AiaicResult<MineForScreen> | undefined,
  accepted: ReadonlyMap<string, number> = acceptedRecently(),
  now: number = Date.now(),
): number | false {
  if (pace === "opened") return false;
  if (pace !== "money") return 15_000;
  if (moneyMoving(got)) return 5_000;
  return linkAwaited(got, accepted, now) ? AFTER_ACCEPT_EVERY_MS : 15_000;
}

/** What a sale page shows from its read of the farmer's records (`mineShown`). */
export type MineShown =
  | { show: "loading" }
  | { show: "problem"; problem: AiaicProblem }
  | { show: "records"; data: MineForScreen; notRefreshed: AiaicProblem | null };

/**
 * WHAT A SALE PAGE SHOWS (R5P-09, 28 Oct 2026: the farmer never loses what they are typing). AIAIC's records once they
 * came; after that, a read again that fails (AIAIC refused or did not answer, the phone lost its network) keeps the
 * records last shown on the screen, with a quiet line saying they could not be refreshed (`notRefreshed`), so a form
 * being filled in is never taken away. Only a first read that fails shows the problem; a crisis answer always does
 * (it outranks everything).
 */
export function mineShown(
  read: { data: AiaicResult<MineForScreen> | undefined; isError: boolean },
  lastShown: MineForScreen | null,
): MineShown {
  const got = read.data;
  if (got && !got.ok && got.problem.crisis) return { show: "problem", problem: got.problem };
  const failed = got && !got.ok ? got.problem : read.isError ? problem("aiaic_unavailable") : null;
  const records = got?.ok ? got.data : lastShown;
  if (records) return { show: "records", data: records, notRefreshed: failed };
  return failed ? { show: "problem", problem: failed } : { show: "loading" };
}

/** What AIAIC sends her for an order, and where its sending is (`from_aiaic`). */
export type FromAiaic = {
  fixed_by_link: boolean;
  to_her_inr: number | null;
  price_inr: number | null;
  commission_inr: number | null;
  gst_inr: number | null;
  commission_percent: number | null;
  gst_percent: number | null;
  buyer_paid: boolean;
  /** her amount is Rs 1,00,000 or more: a UPI ID cannot receive it in one payment (AIAIC says it per order) */
  upi_one_lakh_or_more?: boolean;
  sending: {
    status: string;
    rail: string;
    amount_inr: number;
    utr: string | null;
    updated_at: string;
    test_mode?: boolean;
    /** a send still "requesting" past AIAIC's 90 s: stopped while it was being asked, its answer not known */
    stale?: boolean;
  } | null;
  /** Her steps as AIAIC says them (a hand-recorded transfer is "sent", never "reached"). */
  steps?: { buyer_paid: boolean; sent: boolean; reached: boolean } | null;
  /** What AIAIC holds for her now (Round 2, R2-2's `from_aiaic.holds`): null until the buyer has paid in full, on a sale
   * called off, and once her money left AIAIC; when absent, as before. */
  holds?: Holds | null;
  /** HER WORD AFTER A HAND TRANSFER (Q37; AIAIC's `from_aiaic.reached_word`, lane A3, 3 Dec 2026): present only while
   *  her sale's newest send is the bank transfer AIAIC's team made by hand and recorded with its UTR. When absent, as
   *  before. */
  reached_word?: ReachedWord | null;
  /** THE TEAM'S RECORD OF A SMALLER SEND TO HER (lane D1's WI-A11; AIAIC's `from_aiaic.smaller_send`, lane A3, 3 Dec
   *  2026): a send AIAIC's team made in the payment company's dashboard and recorded, with its amount in all, the day of
   *  the newest and the payment company's references (AIAIC gives them so she can trace it with her bank). Her money
   *  left AIAIC by it (`steps.sent`); AIAIC then holds its own send. Null when none stands (a record marked in error
   *  holds nothing); absent from an AIAIC before it. */
  smaller_send?: SmallerSend | null;
};

export type SmallerSend = { amount_inr: number; made_on: string | null; references: string[] };

/** The team's record of a smaller send to her, in her words (WI-A11), or null when AIAIC holds none. */
export function smallerSendLine(t: Words, order: AiaicOrder): string | null {
  const s = (order as { from_aiaic?: FromAiaic | null }).from_aiaic?.smaller_send ?? null;
  if (!s) return null;
  return t("aiaic.money.smaller_send", { rs: rupees(s.amount_inr), day: s.made_on ?? "—" });
}

/** Her "It reached me" as AIAIC says it may be said (`from_aiaic.reached_word`): `can_say` while AIAIC's owner's setting
 *  lets her say it and she has not; `why_not` AIAIC's closed code (`already_said`, `her_word_off`); `said` once she said it
 *  (HER OWN WORD, never checked by AIAIC: AIAIC's own sentence is English, so her app says it in her words), `said_at`
 *  when. Every state is AIAIC's answer: no rule of hers decides it. */
export type ReachedWord = {
  can_say: boolean;
  why_not: string | null;
  said: boolean;
  said_at: string | null;
};

/** WHY AIAIC STILL HOLDS HER MONEY, AIAIC's closed codes (`from_aiaic.holds.waits_for`, its `farmer_payout.WAITS_FOR`): the
 * pickup to be recorded, her UPI ID or bank account, AIAIC's team's press, a problem reported after the pickup, AIAIC's
 * team to send again, the payments provider preparing it, an answer not known. A code this app does not hold is read as
 * `not_known` (fail closed, as AIAIC itself does). */
export const WAITS_FOR = [
  "pickup",
  "your_details",
  "aiaic_team",
  "problem",
  "aiaic_team_again",
  "provider",
  "not_known",
] as const;
export type WaitsFor = (typeof WAITS_FOR)[number];
/** What AIAIC holds for her: HER OWN amount (G-20: never the buyer's total), since when, and why it waits. */
export type Holds = { amount_inr: number | null; since: string | null; waits_for: WaitsFor };

/** AIAIC's `holds` block, field by field (an unknown `waits_for` is `not_known`); null when it is not one. */
export function holdsOf(raw: unknown): Holds | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const code = typeof r["waits_for"] === "string" ? r["waits_for"] : "";
  return {
    amount_inr:
      typeof r["amount_inr"] === "number" && Number.isFinite(r["amount_inr"])
        ? r["amount_inr"]
        : null,
    since: typeof r["since"] === "string" ? r["since"] : null,
    waits_for: (WAITS_FOR as readonly string[]).includes(code) ? (code as WaitsFor) : "not_known",
  };
}

/**
 * WHAT AIAIC HOLDS FOR HER NOW, ONLY AS AIAIC SAYS IT (Round 2, R2-3; DESIGN 2h, A5): its `holds` block, never worked out
 * here from her steps (why it waits needs AIAIC's facts: the pickup, her details, a dispute). On a sale called off, none,
 * whatever a block says (G-28: its payment goes back to the buyer).
 */
export function holdsShown(money: FromAiaic | null | undefined, calledOff: boolean): Holds | null {
  if (calledOff || !money) return null;
  return money.holds ?? null;
}

/**
 * WHERE HER ORDER STANDS, AIAIC'S ONE WORD (its `trade.store.lane_of`, Round 2, DESIGN 2g: "every answer that carries an
 * order carries its lane, so no page works out a state of its own"), and WHOM IT WAITS ON NOW (its `WAITING_ON`). Read
 * here for her guided home (Crowe EOD, 16 Nov 2026). The money is never in it: the buyer's payment and her money stay
 * their own states. Closed lists, AIAIC's own: a code outside them is no lane (fail closed), a `waiting_on` outside them
 * is none.
 *
 * THE ADHTIYA (17 Nov 2026): AIAIC models the commission agent at the mandi as a partner kind of its own, with the
 * aggregator's two stages; an order assigned to one waits on `partner:adhtiya` until the adhtiya records its gathering
 * (AIAIC's `trade/store.py` WAITING_ON). Listed here so her Today card says whom her sale waits on, never a blank; an
 * AIAIC that does not send it leaves her page as it was.
 */
export const LANE_CODES = [
  "called_off",
  "disputed",
  "reconciled",
  "delivered",
  "on_the_way",
  "being_readied",
  "agreed",
] as const;
export type LaneCode = (typeof LANE_CODES)[number];
export const WAITING_ON = [
  "farmer",
  "buyer",
  "team",
  "partner:aggregator",
  "partner:processor",
  "partner:warehouse",
  "partner:transporter",
  "partner:adhtiya",
] as const;
export type WaitingOn = (typeof WAITING_ON)[number];
export type Lane = {
  code: LaneCode;
  since: string | null;
  waiting_on: WaitingOn | null;
  synthetic: boolean;
};

/** AIAIC's `lane` block, field by field; null when it is not one or its code is not AIAIC's. */
export function laneOf(raw: unknown): Lane | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const code = r["code"];
  if (typeof code !== "string" || !(LANE_CODES as readonly string[]).includes(code)) return null;
  const waiting = r["waiting_on"];
  return {
    code: code as LaneCode,
    since: typeof r["since"] === "string" ? r["since"] : null,
    waiting_on:
      typeof waiting === "string" && (WAITING_ON as readonly string[]).includes(waiting)
        ? (waiting as WaitingOn)
        : null,
    synthetic: r["synthetic"] === true,
  };
}

/**
 * HER MONEY'S FOUR STEPS (DESIGN 2h): the buyer pays (done when paid) -> AIAIC holds your money (done while AIAIC holds
 * it, or once it left AIAIC) -> AIAIC sends your money (done only once it left AIAIC) -> it reaches your bank (done only
 * on AIAIC's `reached`, the payments provider's own word). An AIAIC that does not say its steps ticks only that the buyer
 * paid.
 */
export function moneySteps(
  money: FromAiaic,
  calledOff: boolean,
): { key: "buyer_paid" | "holds" | "sending" | "reached"; done: boolean }[] {
  const said = money.steps ?? { buyer_paid: money.buyer_paid, sent: false, reached: false };
  const held = holdsShown(money, calledOff) !== null;
  return [
    { key: "buyer_paid", done: said.buyer_paid },
    { key: "holds", done: held || said.sent || said.reached },
    { key: "sending", done: said.sent },
    { key: "reached", done: said.reached },
  ];
}
/** The notice she is shown before she gives her UPI ID or bank account (`x_notice`): its version and its paragraphs. */
export type XNotice = { version: string; en: string[]; mr: string[]; hi: string[] };
/** Where her money goes, as a masked hint (`x_destination`). */
export type XDestination = {
  kind: "upi_id" | "bank_account";
  hint: string;
  status: string;
  ready: boolean;
  /** The payments provider her details were given to, as AIAIC names it ("cashfree": since its migration 038 of
   * 26 Nov 2026 AIAIC holds a destination at Cashfree only); absent from an AIAIC that names none. A name, never an id. */
  provider?: string | null | undefined;
};

/**
 * THE PAYMENTS PROVIDER'S NAME, ONLY AS AIAIC NAMES IT (Cashfree is AIAIC's one provider since 15 Nov 2026, D-294). AIAIC's
 * own code to the name her words print; null for a code this app does not name (a history row's provider, an AIAIC that
 * names none), so a payment is never said as another provider's and nothing is guessed.
 */
export function providerName(code: string | null | undefined): string | null {
  return code === "cashfree" ? "Cashfree" : null;
}

/** The key a sentence that names her money's provider is said with: `key` filled with the name AIAIC gave
 * (`providerName`); else the same sentence without a name (`<key>_any`). Since AIAIC's phase A (26 Nov 2026: its
 * migration 038 holds a destination at Cashfree only) no value of an earlier provider reaches her details, so her app
 * holds none (29 Nov 2026, lane A2b); one that came all the same is said without a name, never by it. */
export function providerKey(
  key: string,
  code: string | null | undefined,
): { key: string; values: Record<string, string> } {
  const name = providerName(code);
  if (name) return { key, values: { provider: name } };
  return { key: `${key}_any`, values: {} };
}

/** The name on her bank account as Cashfree's rule reads it (`destinationNameOk`) and as it goes to AIAIC: her words
 * joined by single spaces, as AIAIC joins them. So what her press gives is what was checked, and this server's validator
 * never refuses a name the phone gave (said as AIAIC not answering, which it never was: the re-check of 4 Nov 2026,
 * round 3's observation). */
export function destinationName(name: string): string {
  return name.split(/\s+/).filter(Boolean).join(" ");
}

/** CASHFREE TAKES A NAME OF LETTERS AND SPACES ONLY (AIAIC's `cashfree.name_ok`, as its refusal
 * `account_name_letters_only` says): English letters and single spaces, 2 to 100, a letter first and last. Checked here
 * so she is told at once; AIAIC checks again, and only its answer counts. Never changed for her. */
export function destinationNameOk(name: string): boolean {
  return /^[A-Za-z][A-Za-z ]{0,98}[A-Za-z]$/.test(destinationName(name));
}

/** Her UPI ID or bank account form as typed, before anything is sent (`notice`: AIAIC sent the notice she agrees to). */
export type DestinationTyped = {
  kind: "upi_id" | "bank_account";
  upi: string;
  name: string;
  account: string;
  ifsc: string;
  agreed: boolean;
  notice: boolean;
};

/**
 * NO RULE OF THIS PHONE KEEPS HER WORDS FROM THE DISTRESS SCAN (the audit of 4 Nov 2026, AN-1; the platform's rule
 * D-105: nothing answers a person in crisis before the scan does). The words in her form's boxes: the name on her bank
 * account with what her account and IFSC boxes hold that cannot be her bank's details (`bankBoxWords`, the re-check's
 * RC-3), or what she typed as a UPI ID. Save can be pressed whenever there are any (`destinationSaveOpen`), and a press
 * this phone would refuse has them read for distress first (`pressDestination`).
 */
export function destinationWords(f: DestinationTyped): string {
  return (f.kind === "bank_account" ? [f.name, ...bankBoxWords(f.account, f.ifsc)] : [f.upi])
    .map((b) => b.trim())
    .filter(Boolean)
    .join(". ");
}

/** Save can be pressed whenever her box holds any words: no rule of this phone keeps them from the scan. */
export function destinationSaveOpen(f: DestinationTyped): boolean {
  return destinationWords(f) !== "";
}

/** AIAIC'S OWN RULE FOR THE ACCOUNT NUMBER IT SENDS HER MONEY TO (its trade/farmer_payout.py `_ACCOUNT`): 5 to 35
 * letters and digits. The Cashfree form holds the number to it as AIAIC gets it, its spaces taken out, so her press never
 * sends more than AIAIC takes (the re-check of 4 Nov 2026, RC2-3). */
export const DESTINATION_ACCOUNT_RE = /^[A-Za-z0-9]{5,35}$/;

/**
 * What this phone would refuse her form for, in the form's order, by AIAIC's own codes (worded in en, mr and hi), or
 * null: the form then goes to AIAIC, whose crisis middleware reads every body first. The name by Cashfree's rule
 * (`destinationNameOk`) and 4 characters at least, the account by AIAIC's own rule (`DESTINATION_ACCOUNT_RE`) on the
 * number without its spaces, as AIAIC gets it, the IFSC by its length trimmed, a UPI ID by its @ and by the length this
 * server takes (`UPI_ID_MOST`), then her tick on AIAIC's notice. Said only after her words were read for distress.
 */
export function destinationRefusal(f: DestinationTyped): string | null {
  if (f.kind === "bank_account") {
    if (!destinationNameOk(f.name)) return "account_name_letters_only";
    if (f.name.trim().length < 4) return "account_name_not_valid";
    if (!DESTINATION_ACCOUNT_RE.test(f.account.replace(/\s/g, "")))
      return "account_number_not_valid";
    if (f.ifsc.trim().length !== 11) return "ifsc_not_valid";
  } else if (!f.upi.includes("@") || f.upi.trim().length > UPI_ID_MOST) return "upi_id_not_valid";
  if (!f.notice || !f.agreed) return "payout_consent_required";
  return null;
}

/** ONE BOX'S PART OF `destinationRefusal` (29 Nov 2026, lane A2b: her details on the step kit, where each refusal is said
 *  beside its own box on Continue, after the crisis reader has read her words): the same rule for each box, by the same
 *  code. `destinationRefusal` stays the press's own rule, unchanged; the trade suite's A65 holds the two alike. */
export function destinationBoxRefusal(
  box: "upi" | "name" | "account" | "ifsc",
  text: string,
): string | null {
  if (box === "name") {
    if (!destinationNameOk(text)) return "account_name_letters_only";
    return text.trim().length < 4 ? "account_name_not_valid" : null;
  }
  if (box === "account")
    return DESTINATION_ACCOUNT_RE.test(text.replace(/\s/g, "")) ? null : "account_number_not_valid";
  if (box === "ifsc") return text.trim().length === 11 ? null : "ifsc_not_valid";
  return !text.includes("@") || text.trim().length > UPI_ID_MOST ? "upi_id_not_valid" : null;
}

/** One press of a payout form's Save, as the form wires it: `refuse` (her words to the scan, then the refusal),
 * `readFirst` (her words to the scan, then `give`) and `give` (her form to AIAIC). */
export type PressRun = {
  refuse: (words: string, refusal: string) => Promise<void>;
  readFirst: (words: string) => Promise<void>;
  give: () => Promise<void>;
};

/** One press of Save (D-105): a form this phone would refuse goes to the distress scan first (`refuse`, with her words
 * and the refusal to say if they are not a crisis); a form it would not refuse whose bank boxes hold words goes to the
 * scan first too (`readFirst`: AIAIC gets the account without its spaces, and its own reader misses her words joined;
 * the re-check of 4 Nov 2026, RC2-3); a form whose bank boxes hold only her bank's details goes to AIAIC (`give`), whose
 * middleware reads the name in its body first. */
export async function pressDestination(f: DestinationTyped, run: PressRun): Promise<void> {
  const refusal = destinationRefusal(f);
  if (refusal) return run.refuse(destinationWords(f), refusal);
  if (f.kind === "bank_account" && bankBoxWords(f.account, f.ifsc).length > 0)
    return run.readFirst(destinationWords(f));
  return run.give();
}
/** Her offer weighed against the mandi (`GET /farmer/trade/offers/{id}/compare`). */
/** Which side leaves her more, and by how much (the server's figures: never a sum or a sign worked out here). */
type ForHer = { more: "offer" | "mandi"; per_q: Rs; total: Rs } | null;
export type OfferCompare = {
  verdict: string;
  gap: { per_q: Rs; total: Rs; for_her?: ForHer } | null;
  /** a small load weighed sharing a vehicle too (`depends_on_sharing` when the two disagree) */
  gap_if_shared?: { per_q: Rs; total: Rs; for_her?: ForHer } | null;
  verdict_if_shared?: string | null;
  assumes?: string | null;
  quantity_q?: number | null;
  offer: {
    price_per_q: number;
    terms_code: string | null;
    commission_per_q: number;
    commission?: { gst_percent?: number | null; model?: string | null } | null;
    net_per_q: Rs;
    trip: {
      measured: boolean;
      least_counted?: boolean;
      km?: number | null;
      method?: string | null;
      alone_per_q?: Rs | null;
      shared_per_q?: Rs | null;
    };
  };
  mandis: {
    mandi: string;
    names?: Record<string, string> | null;
    modal_per_q: number;
    price_day: string;
    net_per_q: Rs;
    net_per_q_shared?: Rs | null;
    trip?: { least_counted?: boolean; km?: number | null } | null;
  }[];
  best_mandi: string | null;
  price_day: string | null;
  price_age_days: number | null;
  trip_saved: { km_one_way: number | null; least_counted?: boolean } | null;
};

// ------------------------------------------------------------------- her group sale, step by step (30 Oct 2026)

/**
 * WHY AN OFFER CLOSED, as AIAIC holds it (`trade_offer.closed_reason`, its closed list in AIAIC's migration 017): her lot
 * sold to another offer, her lot taken off sale, a group sale filled by other farmers, a group sale closed (finalized or
 * called off), or a group sale that asked her for another quantity. Each is said in plain words (`aiaic.offer.closed.*`);
 * a code this app does not hold is said as "closed", never as its code.
 */
export const OFFER_CLOSED_REASONS = [
  "lot_sold",
  "listing_withdrawn",
  "pool_filled",
  "pool_closed",
  "pool_resized",
] as const;

/** The words an offer's closing is said with, or null while it is not closed (`status` other than `withdrawn`). A group
 * sale's `pool_closed` says which of AIAIC's two closings it was: finalized (`closed`) or called off (`cancelled`). */
export function closedReasonKey(
  offer: Pick<AiaicOffer, "status" | "closed_reason" | "pool">,
): string | null {
  if (offer.status !== "withdrawn") return null;
  const reason = offer.closed_reason ?? "";
  if (reason === "pool_closed" && offer.pool?.status === "cancelled")
    return "aiaic.offer.closed.pool_called_off";
  if (reason === "pool_closed" && offer.pool?.status === "closed")
    return "aiaic.offer.closed.pool_finalized";
  return (OFFER_CLOSED_REASONS as readonly string[]).includes(reason)
    ? `aiaic.offer.closed.${reason}`
    : "aiaic.offer.closed.other";
}

/** Her group sale's five steps, in the order she lives them (AIAIC's own steps of a group sale, said from her side). */
export const GROUP_STEPS = ["invited", "answered", "finalized", "collection", "paid"] as const;
export type GroupStepKey = (typeof GROUP_STEPS)[number];
/** A group step's state: as a sale's step (`StepState`), and `none`: not part of her sale (she said no, it closed first). */
export type GroupStepState = StepState | "none";
/** What a step says: a key of this app's words and its blanks. A blank named in `GROUP_QTY_SLOTS` is a quantity in
 * quintals (the page says it "1 quintal" or "{n} quintals"); every other blank is said as given. */
export type GroupSay = { key: string; values: Record<string, string | number> };
export type GroupStep = { key: GroupStepKey; state: GroupStepState; say: GroupSay | null };
export const GROUP_QTY_SLOTS: ReadonlySet<string> = new Set(["qty", "joined", "target", "left"]);
/** A blank whose value is a key of this app's words (her sale's reason for a call-off), said in her language. */
export const GROUP_KEY_SLOTS: ReadonlySet<string> = new Set(["reason"]);
/** The reasons AIAIC calls a sale off with (its `CANCEL_REASONS`, kept on the order as `cancel_reason_code`), each with
 * words here (`aiaic.sale.cancel_reason.*`); another code is said without a reason, never as its code. */
export const CANCEL_REASON_CODES = [
  "buyer_called_off",
  "sold_elsewhere",
  "no_transport",
  "quality_did_not_match",
] as const;

/**
 * Her one clear thing to do now: `answer` (Accept or Decline, each with a second press), `wait` (she said yes; AIAIC's
 * team finalizes the group), `bring` (the group is finalized: bring her produce to the collection point on its day),
 * `none` (nothing of hers is waited for). The offer page adds its own: an offer that became her sale leads to the sale.
 */
export type GroupAction = "answer" | "wait" | "bring" | "none";

export type GroupView = {
  pool: AiaicPool;
  steps: GroupStep[];
  /** The step marked as hers now: the first `now`, else where it stopped, else the next to come; null when all done. */
  current: GroupStepKey | null;
  action: GroupAction;
  /** The key numbers: what the buyer wants, what has joined (from how many farmers), what is left, the share joined. */
  gathered: { joined_q: number; target_q: number; left_q: number; farmers: number; pct: number };
  /** She said no: nothing more is hers to do (the page says so, never "all steps done"). */
  declined: boolean;
};

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/**
 * HER GROUP SALE, STEP BY STEP (the owner, 29 Oct 2026: "clear button in UI a farmer ... can follow step by step with
 * clear visibility and key indication"), read ONLY from what AIAIC sends her (`GET /farmer/trade`: her offer and its
 * `pool`, her order and its steps and money), never assumed:
 * 1. INVITED: the buyer's offer for her lot; while it waits, the last day to answer (`valid_until`), said as "more time
 *    given" when AIAIC's notice said so (`moreTime`, its `trade_offer` notice with `more_time: true`).
 * 2. HER ANSWER: yes (her order), no (`rejected`); closed before she answered, in plain words (`closedReasonKey`); her
 *    last day passed (`expired`); or why AIAIC will not take a yes now (`why_not_accept`, its own rule).
 * 3. THE GROUP'S DECISION by AIAIC's team (`pool.status`): finalized (`closed`), or called off (`cancelled`): her own
 *    sale then stays, as AIAIC keeps a group's orders as sales (`pools.close`), and her collection comes next (AIAIC's
 *    own decision rule, `pools.decision`).
 * 4. THE COLLECTION: where and when (`pool.collection_point`, `collect_on`), done when AIAIC recorded her lot collected
 *    (`aggregation` done) or handed over.
 * HER OWN SALE IS READ FIRST (the audit of 30 Oct 2026, AUD-2): AIAIC calls one order of a group off on its own
 * (`cancel_order`), so a sale called off is said once, on the step where her sale stood, with AIAIC's reason
 * (`cancel_reason_code`); it is never "still gathering" or "your own sale stays", and it asks nothing of her.
 * 5. PAID: her money as AIAIC says it (`from_aiaic.steps`: reached), now while the buyer paid and her money moves; the
 *    page adds AIAIC's own sentence for her money.
 */
export function groupView(
  pool: AiaicPool,
  offer: AiaicOffer | null,
  order: AiaicOrder | null,
  opts: { moreTime?: boolean; districtNames?: Record<string, string> } = {},
): GroupView {
  const target = num(pool.target_q);
  const joined = num(pool.joined_q);
  const gathered = {
    joined_q: joined,
    target_q: target,
    left_q: num(pool.left_q),
    farmers: num(pool.joined_farmers),
    pct: target > 0 ? Math.min(100, Math.round((100 * joined) / target)) : 0,
  };
  const yes = order !== null || offer?.status === "accepted";
  const no = !yes && offer?.status === "rejected";
  const closedFirst = !yes && offer?.status === "withdrawn";
  const open = !yes && !no && !closedFirst && offer?.status === "open";
  const expired = open && offer?.expired === true;
  const canAnswer = open && !expired && offer?.can_accept === true;
  const out = !yes && !open; // she said no, or the invitation closed first: the rest is not hers
  const lastDay = dayOf(offer?.valid_until ?? pool.valid_until ?? null);
  const place = (pool.collection_point ?? "").trim();
  const district = districtName(opts.districtNames ?? {}, pool.district);
  const collectDay = dayOf(pool.collect_on ?? null);
  const where = { place: place || district, district, day: collectDay };
  const cancelledSale = order?.order_state === "cancelled";

  const say = (key: string, values: Record<string, string | number> = {}): GroupSay => ({
    key,
    values,
  });
  // her sale called off, with AIAIC's reason when this app has words for it (`groupToo`: the group was called off too)
  const code = order?.cancel_reason_code ?? "";
  const reason = (CANCEL_REASON_CODES as readonly string[]).includes(code)
    ? `aiaic.sale.cancel_reason.${code}`
    : null;
  const herCallOff = (groupToo: boolean): GroupSay =>
    reason
      ? say(groupToo ? "aiaic.gs.called_off_group" : "aiaic.gs.called_off", { reason })
      : say(groupToo ? "aiaic.gs.called_off_group_plain" : "aiaic.gs.called_off_plain");
  const none: Omit<GroupStep, "key"> = { state: "none", say: null };

  // 1. invited
  const invited: Omit<GroupStep, "key"> = {
    state: "done",
    say:
      open && !expired && lastDay
        ? say(opts.moreTime ? "aiaic.gs.invited.more_time" : "aiaic.gs.invited.until", {
            day: lastDay,
          })
        : say("aiaic.gs.invited.done"),
  };

  // 2. her answer
  let answered: Omit<GroupStep, "key">;
  if (yes)
    answered = {
      state: "done",
      say: say("aiaic.gs.answered.yes", { qty: num(order?.quantity_q ?? offer?.quantity_q) }),
    };
  else if (no) answered = { state: "done", say: say("aiaic.gs.answered.no") };
  else if (closedFirst)
    answered = {
      state: "stopped",
      say: say(closedReasonKey(offer as AiaicOffer) ?? "aiaic.offer.closed.other"),
    };
  else if (expired)
    answered = { state: "stopped", say: say("aiaic.gs.answered.expired", { day: lastDay }) };
  else if (canAnswer)
    answered = {
      state: "now",
      // more time given is said where she answers too (the first screen), with the new last day
      say: say(
        !lastDay
          ? "aiaic.gs.answered.waiting"
          : opts.moreTime
            ? "aiaic.gs.answered.more_time"
            : "aiaic.gs.answered.waiting_until",
        { day: lastDay },
      ),
    };
  else
    answered = {
      state: "stopped",
      say: say(
        offer?.why_not_accept
          ? `aiaic.refused.${offer.why_not_accept.code}`
          : "aiaic.offer.closed.other",
      ),
    };

  // 3. the group's decision
  const counts = { joined, target, farmers: gathered.farmers };
  let finalized: Omit<GroupStep, "key">;
  if (out || expired) finalized = none;
  // her sale called off before the group was finalized: said here, once, with AIAIC's reason
  else if (cancelledSale && pool.status !== "closed")
    finalized = { state: "stopped", say: herCallOff(pool.status === "cancelled") };
  else if (pool.status === "closed")
    finalized = { state: "done", say: say("aiaic.gs.finalized.done", counts) };
  // the group called off while her sale stands: decided, and her sale goes on (AIAIC's pools.close)
  else if (pool.status === "cancelled")
    finalized = yes
      ? { state: "done", say: say("aiaic.gs.finalized.called_off_yours") }
      : { state: "stopped", say: say("aiaic.gs.finalized.called_off") };
  else if (yes) finalized = { state: "now", say: say("aiaic.gs.finalized.waiting", counts) };
  else finalized = { state: "todo", say: say("aiaic.gs.finalized.todo", counts) };

  // 4. the collection
  const steps = order?.fulfilment ?? [];
  const lastOf = (stage: string) =>
    [...steps]
      .filter((s) => s.stage === stage)
      .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))[0];
  const collected = lastOf("aggregation");
  const plan = say(
    collectDay ? "aiaic.gs.collection.plan" : "aiaic.gs.collection.plan_no_day",
    where,
  );
  let collection: Omit<GroupStep, "key">;
  if (out || expired) collection = none;
  else if (collected?.status === "done") {
    const at =
      typeof collected.detail?.["collection_point"] === "string"
        ? String(collected.detail["collection_point"])
        : where.place;
    const q = collected.detail?.["quantity_q"];
    collection = {
      state: "done",
      say:
        typeof q === "number"
          ? say("aiaic.gs.collection.done_qty", { place: at, qty: q })
          : say("aiaic.gs.collection.done", { place: at }),
    };
  } else if (order && handedOver(order))
    collection = { state: "done", say: say("aiaic.gs.collection.handed_over") };
  // her sale called off: where it stood (the group finalized first), else no collection
  else if (cancelledSale)
    collection = {
      state: "stopped",
      say: finalized.state === "stopped" ? say("aiaic.gs.collection.not_now") : herCallOff(false),
    };
  else if (collected?.status === "failed")
    collection = { state: "stopped", say: say("aiaic.gs.collection.not_done") };
  // the group decided (finalized, or called off with her sale standing): bring her lot (AIAIC's decision rule)
  else if (yes && pool.status !== "open")
    collection = {
      state: "now",
      say: say(
        collectDay ? "aiaic.gs.collection.bring" : "aiaic.gs.collection.bring_no_day",
        where,
      ),
    };
  else collection = { state: "todo", say: plan };

  // 5. paid: her money
  let paid: Omit<GroupStep, "key">;
  if (out || expired) paid = none;
  else if (!order) {
    const days = pool.pay_within_days;
    paid = {
      state: "todo",
      say:
        days === null || days === undefined
          ? say("aiaic.group.pay_not_said")
          : days === 0
            ? say("aiaic.group.pay_same_day")
            : say("aiaic.group.pay_within", { days: String(days) }),
    };
  } else {
    const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic ?? null;
    const sale = saleSteps(order);
    const buyerPaid =
      sale[1]?.state === "done" || fa?.buyer_paid === true || fa?.steps?.buyer_paid === true;
    const money = sale[4]?.state ?? "todo";
    const days = pool.pay_within_days;
    if (fa?.steps?.reached === true) paid = { state: "done", say: say("aiaic.gs.paid.reached") };
    // her sale called off: where it stood (her lot collected first), else no payment
    else if (cancelledSale)
      paid = {
        state: "stopped",
        say:
          finalized.state === "stopped" || collection.state === "stopped"
            ? say("aiaic.gs.paid.cancelled")
            : herCallOff(false),
      };
    else if (fa?.steps?.sent === true) paid = { state: "now", say: say("aiaic.gs.paid.sent") };
    else if (buyerPaid)
      paid = {
        state: money === "stopped" ? "stopped" : "now",
        say: say("aiaic.gs.paid.buyer_paid"),
      };
    // awaited: with how fast the buyer said it pays, when it said so
    else
      paid = {
        state: "todo",
        say:
          days === null || days === undefined
            ? say("aiaic.gs.paid.waiting")
            : days === 0
              ? say("aiaic.group.pay_same_day")
              : say("aiaic.group.pay_within", { days: String(days) }),
      };
  }

  const all: GroupStep[] = [
    { key: "invited", ...invited },
    { key: "answered", ...answered },
    { key: "finalized", ...finalized },
    { key: "collection", ...collection },
    { key: "paid", ...paid },
  ];
  const current =
    all.find((s) => s.state === "now")?.key ??
    all.find((s) => s.state === "stopped")?.key ??
    all.find((s) => s.state === "todo")?.key ??
    null;
  const action: GroupAction = canAnswer
    ? "answer"
    : cancelledSale
      ? "none"
      : yes && pool.status === "open"
        ? "wait"
        : yes && collection.state === "now"
          ? "bring"
          : "none";
  return { pool, steps: all, current, action, gathered, declined: no };
}

/** A step's sentence in her words: a quantity blank (`GROUP_QTY_SLOTS`) said "1 quintal" or "{n} quintals", a key blank
 * (`GROUP_KEY_SLOTS`) in her language, every other blank as given. */
export function groupSaid(t: Words, say: GroupSay | null): string {
  if (!say) return "";
  // AIAIC's reason she cannot accept, a code this app has no words for: its plain line, never a key (lane A2b)
  if (say.key.startsWith("aiaic.refused.") && t(say.key) === say.key)
    return t("aiaic.offer.why_not.other");
  const values: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(say.values))
    values[k] =
      GROUP_QTY_SLOTS.has(k) && typeof v === "number"
        ? quintalWords(t, v)
        : GROUP_KEY_SLOTS.has(k) && typeof v === "string"
          ? t(v)
          : v;
  return t(say.key, values);
}

/** Whether AIAIC's notices said this offer was given more time (a `trade_offer` notice with `more_time: true`, read or
 * not): the step bar then says "more time given" beside the offer's own last day. */
export function moreTimeGiven(
  notices:
    readonly { trade?: { offerId: string | null; moreTime: boolean } | null }[] | null | undefined,
  offerId: string,
): boolean {
  return (notices ?? []).some((n) => n.trade?.moreTime === true && n.trade.offerId === offerId);
}

/** An offer of a group sale whose answer holds no group facts (`pool_id` without `pool`: an AIAIC that does not send
 * them): the page says so instead of a step bar it cannot fill. */
export function groupFactsMissing(o: {
  pool_id?: string | null;
  pool?: AiaicPool | null;
}): boolean {
  return Boolean(o.pool_id) && !o.pool;
}

/** Her asking price against the buyer's price: the difference in percent, to one decimal (what her offers list says
 * beside "Your price"), or null when she named no price. */
export function askDiffPct(price: number, ask: number | null | undefined): number | null {
  return ask ? Math.round(((price - ask) / ask) * 1000) / 10 : null;
}

/**
 * Whether her one thing to do on a group sale's order is to give AIAIC her UPI ID or bank account: her sale stands
 * (AIAIC attaches her money's facts whatever the order's state, `farmer_payout.her_money`, so a sale called off is
 * never asked; the audit of 30 Oct 2026, AUD-2), AIAIC sends her money (it collects, then pays her; or the link's fee
 * is fixed), it holds no destination of hers (since its migration 038 of 26 Nov 2026 every destination AIAIC holds is
 * Cashfree's, so one it sends is hers to be paid to; the audit of 4 Nov 2026's AN-6 asked again for one given to the
 * earlier provider, which AIAIC no longer holds), and her money has not reached her.
 */
export function needsDestination(order: AiaicOrder, mine: AiaicMine): boolean {
  if (order.order_state === "cancelled") return false;
  const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic ?? null;
  const dest = (mine as { x_destination?: XDestination | null }).x_destination ?? null;
  const collectThenPay = (mine as { collect_then_pay?: boolean }).collect_then_pay === true;
  return Boolean(fa && (collectThenPay || fa.fixed_by_link) && !dest && fa.steps?.reached !== true);
}

/**
 * HER MONEY ON A GROUP SALE'S ORDER, IN AIAIC'S OWN WORDS (one sentence for her order page and her sales list): AIAIC's
 * send while it moves, said in the send's own state; else AIAIC's sentence for her money; else the buyer's payment once
 * a link was made (the line for no link speaks of a handover to come, and a group's lots are handed over first). Null
 * when AIAIC says nothing yet: the step's own words are said then.
 */
export function groupPaidWords(t: Words, order: AiaicOrder): string | null {
  const fa = (order as { from_aiaic?: FromAiaic | null }).from_aiaic ?? null;
  if (fa?.sending || fa?.smaller_send) return sendingLine(t, order);
  return moneyCard(t, order)?.line ?? (order.payment.link_made ? t(paymentLine(order).key) : null);
}

/**
 * AIAIC'S SEND OF HER MONEY ON ONE ORDER, IN THE SEND'S OWN STATE (`aiaic.money.status.<sendingSaid>`, with its amount):
 * the line her group sale's page, her sales list and each sale's card on the Payments page say (the audit of 4 Nov 2026,
 * AN-7: under Cashfree `money.say` is empty while AIAIC sends her money). Null when AIAIC sends nothing on it, or for a
 * state this app has no words for (never a key).
 */
export function sendingLine(t: Words, order: AiaicOrder): string | null {
  // the team's record of a smaller send (WI-A11): her money left AIAIC by it, and AIAIC holds its own send
  const smaller = smallerSendLine(t, order);
  if (smaller) return smaller;
  const sending = (order as { from_aiaic?: FromAiaic | null }).from_aiaic?.sending ?? null;
  if (!sending) return null;
  const key = `aiaic.money.status.${sendingSaid(sending)}`;
  return t(key) === key ? null : t(key, { rs: rupees(sending.amount_inr) });
}

// --------------------------------------------------------------- what buyers see of her, and her one choice (Round 2)

/** WHAT BUYERS READ OF HER NOW, AIAIC's codes (`buyers_see_now`, its `trade.sharing.SEES_NOW`): the terms of her offers
 * and orders, her district (or her state while AIAIC's district switch is off), and while her lots are listed to buyers
 * their crop, quantity left, least sale and days, with the taluka, grade and asking price only while their switches are
 * on. Her name is never in it: that is her own choice. */
export const SEES_NOW = [
  "offer_and_order_terms",
  "district",
  "state",
  "lot_crop",
  "lot_quantity_left",
  "lot_min_lot",
  "lot_days",
  "lot_taluka",
  "lot_grade",
  "lot_asking_price",
] as const;
/** Why AIAIC does not offer her a field now, its codes (`trade.sharing.WHY_NOT`); her app words each one. */
export const SHARE_WHY_NOT = [
  "field_not_held",
  "no_name_held",
  "name_holds_a_number",
  "switched_off",
  "not_open_yet",
  "grievance_contact_not_set",
  // her photo's own (push 13, contract 17ah)
  "photo_switched_off",
  "photo_not_open_yet",
] as const;
/** One personal field as AIAIC says it to her (route 4): offered or why not, what a buyer would read (`held_as`, hers
 * only), whether her yes stands under the current notice, since when, and the notice version she said yes to. */
export type ShareField = {
  field: string;
  offered: boolean;
  why_not: string | null;
  held_as: string | null;
  shared: boolean;
  since: string | null;
  version_given: string | null;
};
/** HER SHARING, AS AIAIC ANSWERS IT (GET /farmer/trade/sharing, contract 17n), kept small. */
export type MySharing = {
  practice: boolean;
  /** the owner has opened names for real farmers (`AIAIC_SHARING_REAL_APPROVED`); before it a practice farmer's buyers
   * read a practice name, never her own */
  real_names_open: boolean;
  /** the notice in en, mr and hi with its version; null when AIAIC sent none (no yes can be given then) */
  notice: XNotice | null;
  fields: ShareField[];
  buyers_see_now: string[];
  /** HER PHOTO'S OWN NOTICE (push 13, contract 17ah: `photo_notice`, version `lpn-`): her yes to showing her crop photos
   *  with her lots is to these words; null from an AIAIC without it. */
  photo_notice?: XNotice | null | undefined;
  /** the owner has opened photos for real farmers (`AIAIC_PHOTOS_REAL_APPROVED`); a practice account takes the whole
   *  path before it */
  real_photos_open?: boolean | undefined;
};
/** AIAIC's answer to her photo's sending (push 13): her block as AIAIC keeps it, and whether it replaced another. */
export type LotPhotoAdded = { listing_id: string; photo: HerPhoto | null; replaced: boolean };
/** AIAIC's answer to her press (route 5): her yes kept (`shared: true`, since, the version) or ended (`ended_at`). */
export type ShareAnswer = {
  shared: boolean;
  since: string | null;
  ended_at: string | null;
  notice_version: string | null;
  unchanged: boolean;
};

/**
 * HER NAME'S CHOICE NOW, FROM AIAIC'S ANSWER ALONE (Round 2, R2-3; DESIGN 2d, A1): `on` while her yes stands under the
 * current notice and AIAIC offers it; `on_held` while her yes stands but AIAIC does not show it now (its team switched
 * names off, or another reason it gives: she can still stop); `ask` while it is offered and her yes does not stand
 * (`again`: she said yes to an older notice, so she is asked again); `held` while AIAIC does not offer it, with its
 * reason's code; `unknown` when the answer names no name field. Never worked out from a switch's default here.
 */
export type NameChoice =
  | { kind: "on"; since: string | null; shownAs: string | null }
  | { kind: "on_held"; why: string; since: string | null }
  | { kind: "ask"; again: boolean; shownAs: string | null }
  | { kind: "held"; why: string }
  | { kind: "unknown" };
export function nameChoice(s: MySharing): NameChoice {
  const f = s.fields.find((x) => x.field === "name");
  if (!f) return { kind: "unknown" };
  const why = f.why_not ?? "not_offered";
  if (f.shared)
    return f.offered
      ? { kind: "on", since: f.since, shownAs: f.held_as }
      : { kind: "on_held", why, since: f.since };
  if (!f.offered) return { kind: "held", why };
  if (!s.notice) return { kind: "held", why: "no_notice" };
  return {
    kind: "ask",
    again: f.version_given !== null && f.version_given !== s.notice.version,
    shownAs: f.held_as,
  };
}
/**
 * HER PHOTO'S CHOICE NOW, FROM AIAIC'S ANSWER ALONE (push 13; contract 17ah): `on` while her yes stands under the photo
 * notice's current version and AIAIC offers it (her photos go with her lots, no question); `on_held` while her yes
 * stands but AIAIC does not show photos now (she can still stop); `ask` while it is offered and her yes does not stand
 * (`again`: she said yes to older words); `held` while AIAIC does not offer it (`photo_not_open_yet` for a real farmer
 * before the owner's go-live, `photo_switched_off`, `grievance_contact_not_set`), so her photo stays on her phone only;
 * `unknown` when the answer holds no photo row (an AIAIC without it). Never worked out from a switch here.
 */
export type PhotoChoice =
  | { kind: "on"; since: string | null }
  | { kind: "on_held"; why: string; since: string | null }
  | { kind: "ask"; again: boolean }
  | { kind: "held"; why: string }
  | { kind: "unknown" };
export function photoChoice(s: MySharing): PhotoChoice {
  const f = s.fields.find((x) => x.field === "photo");
  if (!f) return { kind: "unknown" };
  const why = f.why_not ?? "not_offered";
  if (f.shared)
    return f.offered ? { kind: "on", since: f.since } : { kind: "on_held", why, since: f.since };
  if (!f.offered) return { kind: "held", why };
  if (!s.photo_notice) return { kind: "held", why: "no_notice" };
  return {
    kind: "ask",
    again: f.version_given !== null && f.version_given !== s.photo_notice.version,
  };
}

/** The fields AIAIC holds none of for buyers (`field_not_held`): said plainly, never offered. */
export function fieldsNotHeld(s: MySharing): string[] {
  return s.fields.filter((f) => !f.offered && f.why_not === "field_not_held").map((f) => f.field);
}

// ------------------------------------------------------------------------------------------- her trading history (push 8)

/** What her "Delete my trading history" waits for (AIAIC's `waiting_for` lists, counted here; push 8, 27 Dec 2026): her
 *  sales not finished yet, a buyer's money not yet paid in full (push 8's fix round), the money AIAIC holds for her or
 *  is sending her, her lot's trip on the road. Never their ids. */
export type HistoryWait = {
  openOrders: number;
  moneyToCome: number;
  moneyHeld: number;
  sendsOnTheirWay: number;
  tripsUnderWay: number;
};

/** WHAT DELETING HER TRADING HISTORY WOULD DO NOW (AIAIC's `GET /farmer/trade/history`, contract 17ae), field by field:
 *  counts only. AIAIC's own English sentences stay with AIAIC: her app says each part in her language from its keys. */
export type HistoryPlan = {
  saleRecords: number;
  listingsToErase: number;
  offersToErase: number;
  listingsToKeep: number;
  ordersToKeep: number;
  /** a practice account's rehearsal orders, erased whole (push 8's fix round) */
  ordersToErase: number;
  /** her practice payments to warehouses, erased whole (push 10's fix round, AIAIC's check P10-8) */
  warehousePaymentsToErase: number;
  /** every sale record of hers is a practice account's rehearsal: erased whole, none kept, no law claimed */
  rehearsal: boolean;
  nothingHeld: boolean;
  waits: boolean;
  waitingFor: HistoryWait;
};

/** What her press did (AIAIC's `POST /farmer/trade/history/erase`): what was erased and what is kept, counted. */
export type HistoryErased = {
  nothingHeld: boolean;
  rehearsal: boolean;
  listingsErased: number;
  offersErased: number;
  ordersErased: number;
  /** her practice payments to warehouses, erased whole (push 10's fix round) */
  warehousePaymentsErased: number;
  listingsKept: number;
  ordersKept: number;
};

function countOf(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

function listedOf(v: unknown): number {
  return Array.isArray(v) ? v.length : 0;
}

function fieldsOf(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

/** AIAIC's `waiting_for` (from the plan, or from its 409 `history_waits_for_a_sale`), as counts. */
export function historyWaitOf(v: unknown): HistoryWait {
  const w = fieldsOf(v);
  return {
    openOrders: listedOf(w["open_orders"]),
    moneyToCome: listedOf(w["money_to_come"]),
    moneyHeld: listedOf(w["money_held"]),
    sendsOnTheirWay: listedOf(w["sends_on_their_way"]),
    tripsUnderWay: listedOf(w["trips_under_way"]),
  };
}

/** Whether anything makes her request wait. */
export function historyWaits(w: HistoryWait): boolean {
  return w.openOrders + w.moneyToCome + w.moneyHeld + w.sendsOnTheirWay + w.tripsUnderWay > 0;
}

export function historyPlanOf(answer: unknown): HistoryPlan {
  const a = fieldsOf(answer);
  const waitingFor = historyWaitOf(a["waiting_for"]);
  return {
    saleRecords: countOf(a["sale_records"]),
    listingsToErase: countOf(a["listings_to_erase"]),
    offersToErase: countOf(a["offers_to_erase"]),
    listingsToKeep: countOf(a["listings_to_keep"]),
    ordersToKeep: countOf(a["orders_to_keep"]),
    ordersToErase: countOf(a["orders_to_erase"]),
    warehousePaymentsToErase: countOf(a["warehouse_payments_to_erase"]),
    rehearsal: a["rehearsal"] === true,
    nothingHeld: a["nothing_held"] === true,
    waits: a["waits"] === true || historyWaits(waitingFor),
    waitingFor,
  };
}

export function historyErasedOf(answer: unknown): HistoryErased {
  const a = fieldsOf(answer);
  return {
    nothingHeld: a["nothing_held"] === true,
    rehearsal: a["rehearsal"] === true,
    listingsErased: countOf(a["listings_erased"]),
    offersErased: countOf(a["offers_erased"]),
    ordersErased: countOf(a["orders_erased"]),
    warehousePaymentsErased: countOf(a["warehouse_payments_erased"]),
    listingsKept: countOf(a["listings_kept"]),
    ordersKept: countOf(a["orders_kept"]),
  };
}
