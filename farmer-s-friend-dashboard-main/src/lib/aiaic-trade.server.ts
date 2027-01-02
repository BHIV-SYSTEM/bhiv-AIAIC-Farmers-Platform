/**
 * AIAIC's sale, payment and transport routes, called from THIS SERVER only.
 *
 * - A FARMER SIGNED IN to this app (push 4b, `aiaic-identity.server.ts`) reads and writes HER OWN sale record
 *   (`/farmer/trade/*`, AIAIC's contract sections 17b and 17d) with her own AIAIC token. AIAIC's own rules govern it.
 * - A GUEST is asked to sign in to sell (`sign_in_to_sell`): no sale, offer, order, payment or sale price is read or
 *   written for a guest, and NO CALL IS EVER MADE AS ANOTHER ACCOUNT (28 Oct 2026; the audit's PRIVACY-09: a shared
 *   farmer account had been the fallback). The settings AIAIC_FARMER_USERNAME and AIAIC_FARMER_PASSWORD now only say
 *   that this app is connected to AIAIC's sale service (`tradeMode`); the password is read for its presence and sent
 *   nowhere.
 * - Her token crosses the network only over https, or to an address on this machine or its private network
 *   (`signInAllowed`; `aiaic_sign_in_needs_https` otherwise).
 * - Transport and storage (`/transport/*`, `/storage/*`, sections 19, 21 and 33) need no sign-in: public reads, sent
 *   with who asked (her token, else this device's id: AIAIC keeps a look), and kept here for 30 minutes so the road
 *   routes AIAIC asks Geoapify for are not spent twice on the same trip (a look served from here is not re-recorded).
 * - Nothing here falls back to the local store: when AIAIC is set up and does not answer, that is SAID.
 */
import {
  aiaicHeaders,
  isTunnelErrorBody,
  resolveBaseUrl,
  signInAllowed,
} from "./aiaic-base.server";
import { sellAskOf, sellWhereShown, type SellLang, type SellWhere } from "./aiaic-sell";
import { briefOf, risksOf, type IncomeRisks, type TodayBrief } from "./aiaic-brief";
import {
  askerHeaders,
  deviceId,
  dropHerSession,
  herSession,
  type HerSession,
} from "./aiaic-identity.server";
import {
  evidenceKindOf,
  historyErasedOf,
  historyPlanOf,
  holdsOf,
  laneOf,
  namesOf,
  pricingOf,
  problem,
  CORRECTION_REASONS,
  REFUND_CODES,
  type RefundNoteCode,
  type AiaicCrisis,
  type AiaicMine,
  type AiaicPool,
  type AiaicPricing,
  type Json,
  type AiaicProblem,
  type AiaicResult,
  type BuyerDemand,
  type BuyersLooking,
  type HistoryErased,
  type HistoryPlan,
  type LotWarehouses,
  type MineForScreen,
  type NearbyMandis,
  type ReachedWord,
  type ReferencePrice,
  type SellNotice,
  type SmallerSend,
  type StoragePlan,
  type StorageVerdict,
  type TradeMode,
  type TransportEstimate,
  type TalukaRow,
  type OfferCompare,
  type XDestination,
  type MySharing,
  type ShareAnswer,
  type LotPhotoAdded,
} from "./aiaic-trade";
import {
  herTripOf,
  herTripsOf,
  otherSideOf,
  type HerTrip,
  type OtherSideTrip,
  type TripLink,
} from "./aiaic-her-trip";
import {
  contactNoticeOf,
  contactPathOf,
  herContactOf,
  type ContactChoice,
  type ContactChosen,
  type ContactReported,
  type ContactStopped,
  type ReportReason,
} from "./aiaic-contact";
import {
  LOCATE_OFF,
  LOCATION_NEEDS_HTTPS,
  locateStatusOf,
  myLocationOf,
  type LocateStatus,
  type MyLocation,
  type NoticeLang,
  type TripStart,
} from "./aiaic-location";
import { buildKind, demoStoreAllowed } from "./demo-store.server";
import type { Lang } from "./i18n";
import { isTimeout, outsideFetch } from "./outside-call.server";
import { herPhotoOf, notFitOf } from "./crop-pictures";
import { readPhoto } from "./plant.server";
import {
  wpayMineOf,
  wpayOfferedOf,
  wpayPaidOf,
  wpayRefusalOf,
  type WpayMine,
  type WpayOfferedForScreen,
  type WpayPaid,
} from "./aiaic-wpay";

export const USERNAME_ENV = "AIAIC_FARMER_USERNAME";
export const PASSWORD_ENV = "AIAIC_FARMER_PASSWORD";

const CALL_TIMEOUT_MS = 20_000;
/** A transport or storage answer is kept this long (the road routes AIAIC asks Geoapify for are not spent twice). */
const TRANSPORT_KEEP_MS = 30 * 60_000;
const NAMES_KEEP_MS = 30 * 60_000;

function settingSet(name: string): boolean {
  const v = process.env[name];
  return typeof v === "string" && v.trim().length > 0;
}

/** The rule now lives beside AIAIC's address (`aiaic-base.server.ts`): it holds for her sign-in too. */
export { signInAllowed };

/** Where a GUEST's sales live, from the settings alone (no network): see `TradeMode`. */
export function tradeMode(): TradeMode {
  const hasUser = settingSet(USERNAME_ENV);
  const hasPassword = settingSet(PASSWORD_ENV);
  // THE DEMO STORE IS FOR DEVELOPMENT ONLY (lane AN, item 1): without the settings, a built server says it is not
  // connected to AIAIC's sale service; only the development server keeps the demo store (`demo-store.server.ts`).
  // Where a farmer can sign in here (`signInAllowed`), the line carries her Sign in button (`sign_in`; lane AN's fix
  // round, AN-05): a signed-in farmer's sales are her own in AIAIC whatever these settings say (`tradeModeNow`)
  if (!hasUser && !hasPassword)
    return demoStoreAllowed()
      ? { mode: "local" }
      : {
          mode: "aiaic",
          problem: problem("aiaic_not_connected", {
            facts: signInAllowed(resolveBaseUrl().baseUrl) ? { sign_in: true } : null,
          }),
        };
  if (!hasUser)
    return { mode: "aiaic", problem: problem("aiaic_setting_missing", { setting: USERNAME_ENV }) };
  if (!hasPassword)
    return { mode: "aiaic", problem: problem("aiaic_setting_missing", { setting: PASSWORD_ENV }) };
  if (!signInAllowed(resolveBaseUrl().baseUrl))
    return {
      mode: "aiaic",
      problem: problem("aiaic_sign_in_needs_https", { setting: "AIAIC_BASE_URL" }),
    };
  return { mode: "aiaic", problem: null };
}

/** Where HER sales live now: in AIAIC, as her own record, when she is signed in; else a guest's (`tradeMode`). */
export function tradeModeNow(): TradeMode {
  return herSession() ? { mode: "aiaic", problem: null } : tradeMode();
}

// ------------------------------------------------------------------------------------------------ what is kept

/** Each call's time limit: `CALL_TIMEOUT_MS`, unless a suite run from source shortened it (`callLimitForTests`). */
let callLimitMs = CALL_TIMEOUT_MS;

/** FOR HER SUITES ONLY, run from source: a shorter time limit for each call (null: `CALL_TIMEOUT_MS` again). */
export function callLimitForTests(ms: number | null): void {
  if (buildKind() !== "source")
    throw new Error("callLimitForTests is for the suites run from source only");
  callLimitMs = ms ?? CALL_TIMEOUT_MS;
}

/** For the tests only: forget what was kept. */
export function resetForTests(): void {
  transportKept.clear();
  namesKept.clear();
  pricingKept = null;
}

// ------------------------------------------------------------------------------------------------ one call

type Query = Record<string, string | number | boolean | null | undefined>;
type CallOpts = {
  path: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: Query;
  body?: unknown;
  /** A multipart body (her lot's photo, push 13): sent as it is, its boundary set by the door's fetch. */
  form?: FormData;
  /** The press's Idempotency-Key (writes). */
  key?: string;
  /** A POST that changes nothing of hers (her point in a body, never in an address: lane LOC-ANN): a lost answer is said as
   *  "AIAIC did not answer", as a read's is. */
  read?: boolean;
  /**
   * Who the call is made as (push 4b):
   * - `trade`: her sale. HER OWN token when she is signed in (her own record; AIAIC's rules govern it), else the
   *   server's practice account (a guest's sale screens, as before).
   * - `person`: a public read AIAIC keeps as what she looked at: her token, else this device's id (never both).
   * - `none`: a public list (places, the payment pricing): nobody named.
   */
  as: "trade" | "person" | "none";
};

function crisisOf(body: Record<string, unknown>): AiaicCrisis {
  const lines = Array.isArray(body["talk_to_someone"]) ? body["talk_to_someone"] : [];
  const helplines = lines
    .map((h) => (h && typeof h === "object" ? (h as Record<string, unknown>) : {}))
    .filter((h) => typeof h["phone"] === "string")
    .map((h) => ({ name: String(h["name"] ?? ""), phone: String(h["phone"]) }));
  return {
    answer: typeof body["answer"] === "string" ? body["answer"] : null,
    message: typeof body["message"] === "string" ? body["message"] : null,
    helplines,
  };
}

/**
 * AIAIC's refusal, as facts: `{detail: {reason_code, message, ...facts}}` (its contract), or a plain detail. A 429 is said as what it
 * is, never as "AIAIC did not accept this", which points at what they did (the audit of 1 Nov 2026, F30): `refused` is AIAIC's
 * `X-AIAIC-Refused`, `server_busy` where the heavy slots were full for everyone.
 */
export function refusalOf(status: number, body: unknown, refused?: string | null): AiaicProblem {
  if (status === 429) {
    // AIAIC's own limit on her contact choice (five choices on one sale in a day: `too_many_changes`, contract 17e; lane
    // A4) and on her photos (ten in ten minutes: `photo_too_many`, contract 17ah, push 13's fix round) are said as
    // themselves, never as AIAIC being busy; every other 429 as before
    const busy =
      body && typeof body === "object" ? (body as Record<string, unknown>)["detail"] : undefined;
    const own =
      busy && typeof busy === "object"
        ? (busy as Record<string, unknown>)["reason_code"]
        : undefined;
    if (refused !== "server_busy" && (own === "too_many_changes" || own === "photo_too_many"))
      return problem(own, { status });
    return problem(refused === "server_busy" ? "aiaic_server_busy" : "aiaic_busy", { status });
  }
  const detail =
    body && typeof body === "object" ? (body as Record<string, unknown>)["detail"] : undefined;
  if (detail && typeof detail === "object" && !Array.isArray(detail)) {
    const d = detail as Record<string, unknown>;
    if (typeof d["reason_code"] === "string") {
      const facts: Record<string, Json> = {};
      for (const [k, v] of Object.entries(d))
        if (k !== "reason_code" && k !== "message") facts[k] = v as Json;
      return problem(d["reason_code"], {
        status,
        message: typeof d["message"] === "string" ? d["message"] : null,
        facts: Object.keys(facts).length ? facts : null,
      });
    }
    if (typeof d["error"] === "string") {
      // AIAIC's refusal of a query parameter its route does not read (its contract's rule 2) names them (`unknown`):
      // kept as a fact, so a read that asks a newer AIAIC's parameter can ask again without it (P13-3, push 13's check)
      const unknown = Array.isArray(d["unknown"])
        ? d["unknown"].filter((u): u is string => typeof u === "string")
        : [];
      return problem("refused", {
        status,
        message: d["error"],
        facts: unknown.length ? { unknown } : null,
      });
    }
  }
  if (Array.isArray(detail)) return problem("invalid", { status });
  return problem(status >= 500 ? "aiaic_unavailable" : status === 404 ? "not_found" : "refused", {
    status,
    message: typeof detail === "string" ? detail : null,
  });
}

async function call<T>(opts: CallOpts): Promise<AiaicResult<T>> {
  const { baseUrl } = resolveBaseUrl();
  // her own session, for her sale and her looks (none outside a request, or once AIAIC refused her token)
  let her: HerSession | null = opts.as === "none" ? null : herSession();
  // A SALE CALL IS HERS OR NONE (audit of 28 Oct 2026, PRIVACY-09): it never falls back to a shared account, so her
  // payment details or her sale can never go under another account's record
  if (opts.as === "trade" && !her) return { ok: false, problem: problem("sign_in_to_sell") };
  // A WRITE WHOSE ANSWER DID NOT COME BACK (lane A4, A4-UNAVAILABLE): its call thrown, a proxy's error page, or a 5xx
  // with no reason of AIAIC's: AIAIC may have taken it, so it is never said as "nothing was changed" (a read is: it
  // changes nothing); the same press goes again with its same key (`answerLanded`)
  // (a PUT or a DELETE is a write too: her kept place, lane LOC-ANN)
  const isWrite = (opts.method ?? "GET") !== "GET" && opts.read !== true;
  const lost = isWrite ? "aiaic_answer_lost" : "aiaic_unavailable";
  const url = new URL(`${baseUrl}${opts.path}`);
  for (const [k, v] of Object.entries(opts.query ?? {})) {
    if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  }
  for (let attempt = 0; attempt < 2; attempt++) {
    const headers: Record<string, string> = aiaicHeaders();
    if (her) {
      Object.assign(headers, askerHeaders({ kind: "her", session: her }));
    } else if (opts.as === "person") {
      const id = deviceId();
      if (id) Object.assign(headers, askerHeaders({ kind: "device", id }));
    }
    if (opts.body !== undefined && !opts.form) headers["content-type"] = "application/json";
    if (opts.key) headers["idempotency-key"] = opts.key;
    let res: Response;
    try {
      // one time limit over the whole call, its answer included (lane AN, item 4: `outside-call.server.ts`)
      res = await outsideFetch("aiaic", url, {
        method: opts.method ?? "GET",
        headers,
        ...(opts.form
          ? { body: opts.form }
          : opts.body === undefined
            ? {}
            : { body: JSON.stringify(opts.body) }),
        limitMs: callLimitMs,
        // the same read, running now as the same asker, is shared (item 5); a write never is
        share: (opts.method ?? "GET") === "GET",
      });
    } catch (error) {
      // a call past its limit is said as such: AIAIC may have taken a write it did not answer, so never "nothing was
      // changed"; the same press goes again with its same key (`answerLanded`)
      return {
        ok: false,
        problem: problem(isTimeout(error) ? "aiaic_timed_out" : lost),
      };
    }
    const text = await res.text();
    if (isTunnelErrorBody(text))
      return { ok: false, problem: problem(lost, { status: res.status }) };
    if (res.status === 401 && her) {
      // HER token is no longer taken (expired, or her account is no longer in use): her session is dropped and the app
      // says so once. A public read goes again as this device (its answer does not depend on who asked); her sale is
      // never sent again as anyone else: she is asked to sign in again.
      dropHerSession("signed_out");
      her = null;
      if (opts.as === "person" && attempt === 0) continue;
      return { ok: false, problem: problem("aiaic_signed_out") };
    }
    let json: unknown = null;
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        return { ok: false, problem: problem("aiaic_answer_unreadable", { status: res.status }) };
      }
    }
    if (
      json &&
      typeof json === "object" &&
      (json as Record<string, unknown>)["distress"] === true
    ) {
      // THE CRISIS CARD OUTRANKS EVERYTHING (AIAIC reads every typed box for distress first).
      return {
        ok: false,
        problem: problem("crisis", {
          status: res.status,
          crisis: crisisOf(json as Record<string, unknown>),
        }),
      };
    }
    if (!res.ok) {
      const refused = refusalOf(res.status, json, res.headers.get("x-aiaic-refused"));
      return {
        ok: false,
        problem:
          isWrite && refused.code === "aiaic_unavailable"
            ? problem("aiaic_answer_lost", { status: refused.status })
            : refused,
      };
    }
    return { ok: true, data: json as T };
  }
  return { ok: false, problem: problem("aiaic_unavailable") };
}

// ------------------------------------------------------------------------------------- her records, kept small

function pick<T extends object>(obj: unknown, keys: readonly string[]): T {
  const src = obj && typeof obj === "object" ? (obj as Record<string, unknown>) : {};
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in src) out[k] = src[k];
  return out as T;
}

const OFFER_KEYS = [
  "offer_id",
  "listing_id",
  "price_per_q",
  "quantity_q",
  "amount_inr",
  "terms_code",
  "delivery_terms",
  "valid_until",
  "status",
  "closed_reason",
  "synthetic",
  "expired",
  "can_accept",
  "why_not_accept",
  "buyer_type",
  "buyer_district",
  "buyer_name",
  "created_at",
  "pool_id",
] as const;
const LISTING_KEYS = [
  "listing_id",
  "taluka",
  "crop",
  "variety",
  "grade",
  "quantity_q",
  "quantity_left_q",
  "ask_price_per_q",
  "district",
  "state",
  "status",
  "synthetic",
  "created_at",
  "updated_at",
  "reference_price",
] as const;
const REFERENCE_KEYS = [
  "held",
  "crop",
  "district",
  "price_day",
  "age_days",
  "mandis_reporting",
  "middle_of_all_per_q",
  "lowest_per_q",
  "highest_per_q",
  "source_name",
  "suggested_ask_per_q",
  "reason",
] as const;
const ORDER_KEYS = [
  "order_id",
  "offer_id",
  "listing_id",
  "crop",
  "quantity_q",
  "price_per_q",
  "amount_inr",
  "terms_code",
  "delivery_terms",
  "order_state",
  "cancel_reason_code",
  "payment_state",
  "synthetic",
  "created_at",
  "updated_at",
  "buyer_name",
  "buyer_type",
  "buyer_district",
  "next_steps",
  "her_next_step",
  "pool_id",
] as const;
const STEP_KEYS = ["event_id", "stage", "status", "simulated", "created_at"] as const;
/**
 * THE FACTS OF EACH STEP HER APP SHOWS (27 Oct 2026; the owner: "Pls let me know if farmer is able to see ... processing"),
 * a closed list per stage: quantities, the grade, the place, the days. A note (free text), a certificate's or a vehicle's
 * reference and the lots gathered with hers (other farmers') stay on AIAIC's side.
 */
const STEP_DETAIL_KEYS: Record<string, readonly string[]> = {
  aggregation: ["collection_point", "quantity_q"],
  quality_grading: ["grade", "weight_q", "rejected_q", "sampled", "tested_on", "tested_at_apmc"],
  storage: ["facility", "facility_kind", "quantity_q", "stored_from", "stored_to"],
  processing: ["process", "input_q", "output_q"],
  pickup: ["quantity_q"],
  in_transit: ["expected_on"],
  delivered: ["received_q"],
  delivery_exception: ["kind", "quantity_q"],
  reconciliation: ["delivered_q", "accepted_q", "rejected_q"],
};
function stepOf(x: unknown): Record<string, unknown> {
  const out = pick<Record<string, unknown>>(x, STEP_KEYS);
  const src = x && typeof x === "object" ? (x as Record<string, unknown>) : {};
  const keys = STEP_DETAIL_KEYS[String(src["stage"])] ?? [];
  const detail =
    src["detail"] && typeof src["detail"] === "object"
      ? (src["detail"] as Record<string, unknown>)
      : {};
  const kept: Record<string, unknown> = {};
  for (const k of keys) {
    const v = detail[k];
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") kept[k] = v;
  }
  out["detail"] = kept;
  // HOW THE STEP IS KNOWN (Round 2, R2-3): AIAIC's code from its closed list, else none (`buyer_confirmed`: the buyer's
  // own "It arrived", said to her as such)
  out["evidence_kind"] = evidenceKindOf(src["evidence_kind"]);
  const loss = src["loss"];
  out["loss"] = loss && typeof loss === "object" ? pick(loss, ["q", "pct"] as const) : null;
  // A STEP AIAIC'S TEAM MARKED AS RECORDED IN ERROR (the Crowe round's T2B-09): why (AIAIC's closed list) and when; never
  // who, nor the request's trace
  const fix = src["correction"];
  if (src["status"] === "corrected" && fix && typeof fix === "object") {
    const f = fix as Record<string, unknown>;
    out["correction"] = {
      reason: (CORRECTION_REASONS as readonly string[]).includes(String(f["reason"]))
        ? String(f["reason"])
        : null,
      at: typeof f["at"] === "string" ? f["at"] : null,
    };
  } else out["correction"] = null;
  return out;
}
/** A group sale (AIAIC section 27): counts, the place, the price and the days; never another farmer, never the buyer's record. */
const POOL_KEYS = [
  "pool_id",
  "crop",
  "target_q",
  "joined_q",
  "joined_farmers",
  "left_q",
  "price_per_q",
  "grade",
  "collection_point",
  "district",
  "collect_on",
  "valid_until",
  "pay_within_days",
  "status",
  "simulated",
  "km",
  "her_crop",
] as const;
function poolOf(x: unknown): Record<string, unknown> | null {
  return x && typeof x === "object" ? pick<Record<string, unknown>>(x, POOL_KEYS) : null;
}
/** A sale gathered with others (AIAIC section 25): counts and the place, never another farmer. */
const POOLED_KEYS = [
  "collection_point",
  "lots",
  "farmers",
  "quantity_q",
  "recorded_at",
  "simulated",
] as const;
function pooledOf(x: unknown): Record<string, unknown> | null {
  return x && typeof x === "object" ? pick<Record<string, unknown>>(x, POOLED_KEYS) : null;
}
/** A group's sale plan with her lot (AIAIC section 26): where it would go, what it keeps, her answer. */
const GROUP_PLAN_KEYS = [
  "plan_id",
  "price_day",
  "crop",
  "quantity_q",
  "kept_rs",
  "kept_basis",
  "not_sent_q",
  "with_farmers",
  "group_farmers",
  "group_lots",
  "answer",
  "answered_at",
  "can_answer",
  "sent_at",
  "simulated",
  "note",
] as const;
const GOES_TO_KEYS = ["mandi", "quantity_q", "gross_price", "km", "truckloads", "trip_rs"] as const;
function groupPlanOf(x: unknown): Record<string, unknown> | null {
  if (!x || typeof x !== "object") return null;
  const out = pick<Record<string, unknown>>(x, GROUP_PLAN_KEYS);
  const goes = (x as Record<string, unknown>)["goes_to"];
  out["goes_to"] = Array.isArray(goes) ? goes.map((g) => pick(g, GOES_TO_KEYS)) : [];
  return out;
}
/** Her order's payment, field by field (AIAIC's English `refund_note`, which names the payment company's references,
 * and `refund_recorded` stay on this server: her app words the refund line by its code, `refundNoteCodeOf`). */
const PAYMENT_KEYS = ["state", "link_made", "not_onward", "refund_owed_inr"] as const;
/** The refund line's code (AIAIC's `refund_note_code`, lane D1's F1), field by field: its code from AIAIC's closed list
 * and the record's day; a code outside the list is none; the payment company's references stay on this server. */
function refundNoteCodeOf(raw: unknown): RefundNoteCode | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const code = r["code"];
  if (typeof code !== "string" || !(REFUND_CODES as readonly string[]).includes(code)) return null;
  const values =
    r["values"] && typeof r["values"] === "object" ? (r["values"] as Record<string, unknown>) : {};
  const day = values["day"];
  return {
    code: code as RefundNoteCode["code"],
    values: { day: typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null },
  };
}
/** Her order's money as people said it (AIAIC's `payout_store.money_for_her`): the keys passed on. AIAIC also sends
 * `settlement_state` (the order's own: `not_connected`, `direct`, or a history order's earlier value); nothing here
 * reads it, and it stays on this server. */
const MONEY_KEYS = ["route", "say", "can_report", "why_not_report", "reports"] as const;

/**
 * Only what this app shows leaves the server: the answer is copied field by field (ids of other systems and every later
 * field AIAIC may add stay here; the contact path's two blocks are read field by field by `contactPathOf` and
 * `herContactOf`, lane A4).
 */
const FROM_AIAIC_KEYS = [
  "fixed_by_link",
  "to_her_inr",
  "price_inr",
  "commission_inr",
  "gst_inr",
  "commission_percent",
  "gst_percent",
  "buyer_paid",
  "upi_one_lakh_or_more",
] as const;
const SENDING_KEYS = [
  "status",
  "rail",
  "amount_inr",
  "utr",
  "updated_at",
  "test_mode",
  "stale",
] as const;

/** Her word after a hand transfer as AIAIC says it may be said (Q37, `from_aiaic.reached_word`), field by field: null when
 * AIAIC sends none (her newest send is no hand transfer, or an AIAIC without it). AIAIC's English sentence and its code
 * are read only as "said" (her app words it). */
function reachedWordOf(raw: unknown): ReachedWord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const why = r["why_not"];
  const code = why && typeof why === "object" ? (why as Record<string, unknown>)["code"] : null;
  return {
    can_say: r["can_say"] === true,
    why_not: typeof code === "string" ? code : null,
    said: typeof r["said"] === "string" && r["said"].length > 0,
    said_at: typeof r["said_at"] === "string" ? r["said_at"] : null,
  };
}

/** AIAIC's sell sentence, field by field (E-DR11): its current version and the versions it takes; none when AIAIC sends
 * none or sends it unreadable. */
function sellNoticeOf(raw: unknown): SellNotice | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const version = typeof r["version"] === "string" ? r["version"] : "";
  if (!version) return null;
  const versions = Array.isArray(r["versions"])
    ? r["versions"].filter((v): v is string => typeof v === "string" && v.length > 0)
    : [];
  return { version, versions };
}

/** The team's record of a smaller send to her (AIAIC's `from_aiaic.smaller_send`, WI-A11), field by field: its amount,
 * the day of the newest and the payment company's references; null when AIAIC holds none or sends it unreadable. */
function smallerSendOf(raw: unknown): SmallerSend | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const amount = r["amount_inr"];
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return null;
  const day = r["made_on"];
  const refs = Array.isArray(r["references"])
    ? r["references"].filter(
        (x): x is string => typeof x === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(x),
      )
    : [];
  return {
    amount_inr: amount,
    made_on: typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null,
    references: refs,
  };
}

/** Her steps as AIAIC says them (audit of 28 Oct 2026, MONEY-11): three facts, never worked out here. */
function stepsOf(raw: unknown): { buyer_paid: boolean; sent: boolean; reached: boolean } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  return {
    buyer_paid: r["buyer_paid"] === true,
    sent: r["sent"] === true,
    reached: r["reached"] === true,
  };
}

/** The notice she is shown before she gives her UPI ID or bank account (PRIVACY-03): its version and its paragraphs
 * in each language, strings only. */
function noticeOf(
  raw: unknown,
): { version: string; en: string[]; mr: string[]; hi: string[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const lines = (v: unknown) =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 12) : [];
  if (typeof r["version"] !== "string") return null;
  return { version: r["version"], en: lines(r["en"]), mr: lines(r["mr"]), hi: lines(r["hi"]) };
}
// 4 Nov 2026: `provider`, the name of the payments provider her details went to ("cashfree"), so her words name it
const X_DEST_KEYS = ["kind", "hint", "status", "ready", "provider"] as const;

/** Her records as her pages read them; `lang`: her page's language, the one the contact path's texts are passed in
 * (AIAIC sends all three; her page shows one: lane A4). */
export function mineForBrowser(raw: unknown, lang: Lang = "en"): AiaicMine {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const listings = Array.isArray(r["listings"]) ? r["listings"] : [];
  const orders = Array.isArray(r["orders"]) ? r["orders"] : [];
  const party = r["party"] && typeof r["party"] === "object" ? r["party"] : null;
  const place =
    r["profile_place"] && typeof r["profile_place"] === "object"
      ? (r["profile_place"] as Record<string, unknown>)
      : {};
  const mine: AiaicMine = {
    tenant_id: String(r["tenant_id"] ?? ""),
    profile_place: {
      state: typeof place["state"] === "string" ? place["state"] : null,
      district: typeof place["district"] === "string" ? place["district"] : null,
    },
    practice: r["practice"] === true,
    practice_note: typeof r["practice_note"] === "string" ? r["practice_note"] : null,
    party: party
      ? pick<NonNullable<AiaicMine["party"]>>(party, ["party_id", "synthetic", "district", "state"])
      : null,
    listings: listings.map((l) => {
      const listing = pick<Record<string, unknown>>(l, LISTING_KEYS);
      const ref = (l as Record<string, unknown>)["reference_price"];
      listing["reference_price"] = ref ? pick(ref, REFERENCE_KEYS) : null;
      const offers = (l as Record<string, unknown>)["offers"];
      listing["offers"] = Array.isArray(offers)
        ? offers.map((o) => ({
            ...pick<Record<string, unknown>>(o, OFFER_KEYS),
            pool: poolOf((o as Record<string, unknown>)["pool"]),
          }))
        : [];
      listing["pooled_in"] = pooledOf((l as Record<string, unknown>)["pooled_in"]);
      listing["group_plan"] = groupPlanOf((l as Record<string, unknown>)["group_plan"]);
      // HER PHOTO OF THIS LOT (push 13; `photos=1`, contract 17ah), field by field, only where AIAIC says it
      const src = l as Record<string, unknown>;
      if ("photo" in src) listing["photo"] = herPhotoOf(src["photo"]);
      if ("photo_not_fit" in src) listing["photo_not_fit"] = notFitOf(src["photo_not_fit"]);
      return listing as unknown as AiaicMine["listings"][number];
    }),
    orders: orders.map((o) => {
      const src = o as Record<string, unknown>;
      const order = pick<Record<string, unknown>>(o, ORDER_KEYS);
      order["fulfilment"] = Array.isArray(src["fulfilment"])
        ? src["fulfilment"].map((s) => stepOf(s))
        : [];
      order["payment"] = {
        ...pick(src["payment"], PAYMENT_KEYS),
        // THE REFUND LINE'S CODE (lane D1's F1; lane A3): the team's record of the buyer's refund, part or all, with its day
        refund_note_code: refundNoteCodeOf(
          src["payment"] && typeof src["payment"] === "object"
            ? (src["payment"] as Record<string, unknown>)["refund_note_code"]
            : null,
        ),
      };
      order["pooled"] = pooledOf(src["pooled"]);
      order["pool"] = poolOf(src["pool"]);
      // WHERE IT STANDS AND WHOM IT WAITS ON, AIAIC's own word (Crowe EOD, 16 Nov 2026: her guided home), field by field
      order["lane"] = laneOf(src["lane"]);
      // WHAT AIAIC SENDS HER, AND WHERE IT IS (28 Oct 2026): AIAIC's own figures, field by field
      const fa = src["from_aiaic"];
      if (fa && typeof fa === "object") {
        const m = pick<Record<string, unknown>>(fa, FROM_AIAIC_KEYS);
        const s = (fa as Record<string, unknown>)["sending"];
        m["sending"] = s && typeof s === "object" ? pick(s, SENDING_KEYS) : null;
        m["steps"] = stepsOf((fa as Record<string, unknown>)["steps"]);
        // WHAT AIAIC HOLDS FOR HER NOW (Round 2, R2-2's `holds`): her own amount, since when, why it waits (a closed code)
        m["holds"] = holdsOf((fa as Record<string, unknown>)["holds"]);
        // HER WORD AFTER A HAND TRANSFER (Q37, lane A3): whether AIAIC lets her say it, and whether she did
        m["reached_word"] = reachedWordOf((fa as Record<string, unknown>)["reached_word"]);
        // THE TEAM'S RECORD OF A SMALLER SEND TO HER (WI-A11, lane A3): its amount, day and the payment company's
        // references; who recorded it stays here
        m["smaller_send"] = smallerSendOf((fa as Record<string, unknown>)["smaller_send"]);
        order["from_aiaic"] = m;
      }
      if (src["money"] && typeof src["money"] === "object")
        order["money"] = pick<Record<string, unknown>>(src["money"], MONEY_KEYS);
      // HER CONTACT CHOICE ON THIS SALE (lane A4; contract 17e), field by field: never her number (AIAIC sends none),
      // the buyer's business number only while her (A) is live, AIAIC's English words left here
      order["contact"] = herContactOf(src["contact"]);
      // her photo of the sale's lot (push 13), field by field, only where AIAIC says it
      if ("photo" in src) order["photo"] = herPhotoOf(src["photo"]);
      return order as unknown as AiaicMine["orders"][number];
    }),
  };
  const xd = r["x_destination"];
  Object.assign(mine, {
    x_destination: xd && typeof xd === "object" ? pick(xd, X_DEST_KEYS) : null,
    collect_then_pay: r["collect_then_pay"] === true,
    x_notice: noticeOf(r["x_notice"]),
    // THE SELL SENTENCE AIAIC HOLDS (E-DR11, lane A3): its versions only; AIAIC's English stays here
    sell_notice: sellNoticeOf(r["sell_notice"]),
    // HER TRIPS (29 Nov 2026, lane A2b): each by her own view, field by field (`herTripsOf`); none when AIAIC sends none
    trips: herTripsOf(r["trips"]),
    // AIAIC'S CONTACT PATH (lane A4; contract 17e): its facts and its notice in her language only, field by field
    contact_path: contactPathOf(r["contact_path"], lang),
  });
  return mine;
}

/** Her page's language, as AIAIC's texts are keyed (anything else: English). */
function langOf(lang: string): Lang {
  return lang === "mr" || lang === "hi" ? lang : "en";
}

// --------------------------------------------------------------------------------- names in her language

const namesKept = new Map<string, { at: number; names: Record<string, string> }>();

async function keptNames(
  key: string,
  read: () => Promise<Record<string, string>>,
): Promise<Record<string, string>> {
  const kept = namesKept.get(key);
  if (kept && Date.now() - kept.at < NAMES_KEEP_MS) return kept.names;
  const names = await read();
  if (Object.keys(names).length) namesKept.set(key, { at: Date.now(), names });
  return names;
}

function estateKey(state: string | null | undefined): "mh" | "mp" {
  const s = (state ?? "").toLowerCase();
  return s === "mp" || s.includes("madhya") ? "mp" : "mh";
}

async function cropNamesOf(state: string, district: string, lang: string) {
  return keptNames(`crops:${state}:${district.toLowerCase()}:${lang}`, async () => {
    const r = await call<{ crops?: { crop: string; name: string }[] }>({
      path: "/places/crops",
      query: { district: district.toLowerCase(), state, lang },
      as: "none",
    });
    const out: Record<string, string> = {};
    if (r.ok) for (const c of r.data.crops ?? []) if (c.crop && c.name) out[c.crop] = c.name;
    return out;
  });
}

async function districtNamesOf(state: string, lang: string) {
  return keptNames(`districts:${state}:${lang}`, async () => {
    const r = await call<{ districts?: { key: string; name: string; name_en: string }[] }>({
      path: "/places/districts",
      query: { state, lang },
      as: "none",
    });
    const out: Record<string, string> = {};
    if (r.ok)
      for (const d of r.data.districts ?? []) {
        if (d.name_en && d.name) out[d.name_en] = d.name;
        if (d.key && d.name) out[d.key] = d.name;
      }
    return out;
  });
}

/**
 * EVERY CROP'S NAME IN THE READER'S LANGUAGE, from AIAIC's own catalogue of each state (public `GET /catalog`, its
 * `crop_names`: the names `/places/crops` gives a district's crops), for a line that names a crop with no district
 * beside it: the farmer's money notice (R5P-10, 28 Oct 2026). Kept 30 minutes; a name AIAIC does not send is not made
 * up here (the line then names no crop).
 */
export async function everyCropName(lang: string): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  for (const state of ["mp", "mh"] as const) {
    const held = await keptNames(`catalog:${state}:${lang}`, async () => {
      const r = await call<{ crop_names?: Record<string, unknown> }>({
        path: "/catalog",
        query: { state, lang },
        as: "none",
      });
      const out: Record<string, string> = {};
      if (r.ok)
        for (const [crop, name] of Object.entries(r.data?.crop_names ?? {}))
          if (typeof name === "string" && name) out[crop] = name;
      return out;
    });
    Object.assign(names, held);
  }
  return names;
}

// ------------------------------------------------------------------------------------------------ her sale

/** Whether AIAIC refused a read because its route does not read `param` (400, its `unknown` naming it). */
function namesUnknown(p: AiaicProblem, param: string): boolean {
  const unknown = p.facts?.["unknown"];
  return p.status === 400 && Array.isArray(unknown) && unknown.includes(param);
}

/** GET /farmer/trade, kept small, with the names of her crops and districts in her language. A real farmer's
 * account is refused here, before anything of hers leaves this server. */
export async function getMine(lang: string): Promise<AiaicResult<MineForScreen>> {
  // HER OWN SALE ONLY (28 Oct 2026; real payments): a guest is asked to sign in, never shown a shared account's records
  if (!herSession()) return { ok: false, problem: problem("sign_in_to_sell") };
  // with her photos (push 13): AIAIC's one rule says, at this read, which photo of hers it keeps on each lot and sale
  let r = await call<unknown>({ path: "/farmer/trade", query: { photos: 1 }, as: "trade" });
  // AN AIAIC WITHOUT HER PHOTOS YET (P13-3 of push 13's check: AIAIC at push 12, or one rolled back to it, refuses the
  // parameter its route does not read, 400 naming `photos`): her lots are asked again as before, so they load, each with
  // its crop's sample picture and no photo of hers. Any other refusal is said as it was, never asked again.
  if (!r.ok && namesUnknown(r.problem, "photos"))
    r = await call<unknown>({ path: "/farmer/trade", as: "trade" });
  if (!r.ok) return r;
  const mine = mineForBrowser(r.data, langOf(lang));
  const places = new Map<string, { state: string; district: string }>();
  const add = (state: string | null | undefined, district: string | null | undefined) => {
    if (!district) return;
    const s = estateKey(state);
    places.set(`${s}:${district.toLowerCase()}`, { state: s, district });
  };
  add(mine.profile_place.state, mine.profile_place.district);
  for (const l of mine.listings) add(l.state, l.district);
  const cropNames: Record<string, string> = {};
  for (const p of places.values())
    Object.assign(cropNames, await cropNamesOf(p.state, p.district, lang));
  const districtNames: Record<string, string> = {
    ...(await districtNamesOf("mp", lang)),
    ...(await districtNamesOf("mh", lang)),
  };
  return { ok: true, data: { mine, cropNames, districtNames } };
}

const DEMAND_KEYS = [
  "demand_id",
  "buyer_type",
  "buyer_district",
  "crops",
  "min_q",
  "max_q",
  "room_q",
  "max_price_per_q",
  "needed_from",
  "needed_to",
  "grades",
  "km",
  "synthetic",
] as const;

/**
 * GET /farmer/trade/buyers-looking (AIAIC section 25, 27 Oct 2026): the demand AIAIC's team chose to show farmers
 * near her (her district, her kind of records), never a buyer's name, with the names of crops and districts in her
 * language. A guest reads it as the server's practice account, so that account is checked first, as for her sales.
 */
export async function buyersLooking(lang: string): Promise<AiaicResult<BuyersLooking>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<unknown>({ path: "/farmer/trade/buyers-looking", as: "trade" });
  if (!r.ok) return r;
  const src = r.data && typeof r.data === "object" ? (r.data as Record<string, unknown>) : {};
  const list = Array.isArray(src["buyers"]) ? src["buyers"] : [];
  const buyers = list.map((b) => {
    const d = pick<Record<string, unknown>>(b, DEMAND_KEYS);
    d["crops"] = Array.isArray(d["crops"]) ? d["crops"].map((c) => String(c)) : [];
    d["grades"] = Array.isArray(d["grades"]) ? d["grades"].map((g) => String(g)) : [];
    return d as unknown as BuyerDemand;
  });
  const state = typeof src["state"] === "string" ? src["state"] : null;
  const district = typeof src["district"] === "string" ? src["district"] : null;
  // group sales being gathered near her (AIAIC section 27; when absent, none, as before)
  const pools = (Array.isArray(src["pools"]) ? src["pools"] : [])
    .map((p) => poolOf(p))
    .filter((p): p is Record<string, unknown> => p !== null) as unknown as AiaicPool[];
  const cropNames = district ? await cropNamesOf(estateKey(state), district, lang) : {};
  const districtNames: Record<string, string> = {
    ...(await districtNamesOf("mp", lang)),
    ...(await districtNamesOf("mh", lang)),
  };
  return {
    ok: true,
    data: {
      state,
      district,
      practice: src["practice"] === true,
      buyers,
      pools,
      cropNames,
      districtNames,
    },
  };
}

/** Every sale write is HERS, signed in (28 Oct 2026: real payments; no guest writes through a shared account). */
async function practiceFirst(): Promise<AiaicProblem | null> {
  return herSession() ? null : problem("sign_in_to_sell");
}

export async function getPrice(q: {
  crop: string;
  state: string;
  district: string;
}): Promise<AiaicResult<ReferencePrice>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<unknown>({ path: "/farmer/trade/price", query: q, as: "trade" });
  if (!r.ok) return r;
  return { ok: true, data: referencePriceShown(r.data) };
}

/** What of AIAIC's mandi prices for her sale leaves this server (`GET /farmer/trade/price`): its reference keys only.
 *  Exported so her sale's page test reads AIAIC's recorded answer as this server reads it (R2-3 lane A part A-b). */
export function referencePriceShown(answer: unknown): ReferencePrice {
  return pick<ReferencePrice>(answer, REFERENCE_KEYS);
}

async function write<T>(path: string, key: string, body: unknown): Promise<AiaicResult<T>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  return call<T>({ path, method: "POST", body, key, as: "trade" });
}

export type SellInput = {
  state: string;
  district: string;
  crop: string;
  quantity_q: number;
  ask_price_per_q?: number | undefined;
  grade?: string | null | undefined;
  price_confirmed?: boolean | undefined;
  taluka?: string | undefined;
  /** the version of AIAIC's sell sentence her check step showed her (E-DR11): sent only when AIAIC holds one */
  sell_notice_version?: string | undefined;
};

export async function sell(
  key: string,
  d: SellInput,
): Promise<AiaicResult<{ listing_id: string }>> {
  const body: Record<string, unknown> = {
    crop: d.crop,
    quantity_q: d.quantity_q,
    state: d.state,
    district: d.district,
  };
  if (typeof d.ask_price_per_q === "number") body["ask_price_per_q"] = d.ask_price_per_q;
  if (d.taluka) body["taluka"] = d.taluka;
  if (d.grade) body["grade"] = d.grade;
  if (d.price_confirmed) body["price_confirmed"] = true;
  if (d.sell_notice_version) body["sell_notice_version"] = d.sell_notice_version;
  const r = await write<Record<string, unknown>>("/farmer/trade/listings", key, body);
  if (!r.ok) return r;
  return { ok: true, data: { listing_id: String(r.data["listing_id"] ?? "") } };
}

export async function answerOffer(
  key: string,
  offerId: string,
  answer: "accept" | "reject",
): Promise<AiaicResult<{ order_id: string | null }>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/offers/${encodeURIComponent(offerId)}/${answer}`,
    key,
    {},
  );
  if (!r.ok) return r;
  return {
    ok: true,
    data: { order_id: typeof r.data["order_id"] === "string" ? r.data["order_id"] : null },
  };
}

/** What her "Stop selling this" did beyond her lot (AIAIC's withdrawal answer): the trip AIAIC called off with her lot
 *  (before its pickup: lane R7, C2-06) and whether what she paid for it is owed back to her; null when none was. */
export type StopSold = { trip_called_off: { trip_id: string; refund_owed: boolean } | null };

/** Her lot taken off sale (`POST /farmer/trade/listings/{id}/withdraw`): AIAIC's `trip_called_off` read field by field
 *  (`trip_id`, `refund_owed`), so her page says it after her press (AIAIC's R7C-07; lane A3's builder 3). */
export async function stopSelling(key: string, listingId: string): Promise<AiaicResult<StopSold>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/listings/${encodeURIComponent(listingId)}/withdraw`,
    key,
    {},
  );
  if (!r.ok) return r;
  const off = r.data && typeof r.data === "object" ? r.data["trip_called_off"] : null;
  const o = off && typeof off === "object" ? (off as Record<string, unknown>) : null;
  const tripId = o && typeof o["trip_id"] === "string" && o["trip_id"] ? o["trip_id"] : null;
  return {
    ok: true,
    data: {
      trip_called_off: tripId
        ? { trip_id: tripId, refund_owed: o?.["refund_owed"] === true }
        : null,
    },
  };
}

/** Her answer to a group's sale plan with her lot (AIAIC section 26): she joins, or not this time. */
export async function answerGroupPlan(
  key: string,
  planId: string,
  answer: "joined" | "declined",
): Promise<AiaicResult<true>> {
  const r = await write<unknown>(
    `/farmer/trade/group-plans/${encodeURIComponent(planId)}/answer`,
    key,
    { answer },
  );
  return r.ok ? { ok: true, data: true } : r;
}

/**
 * HER "IT REACHED ME" AFTER A HAND TRANSFER (Q37; AIAIC's `POST /farmer/trade/orders/{order_id}/it-reached-me`, lane A3,
 * 3 Dec 2026): the press itself and nothing else (AIAIC's body takes no field), under her press's key. AIAIC keeps it as
 * HER word, never checks it, and moves no money; its refusals (`no_hand_transfer`, `her_word_off`, `order_not_found`,
 * `no_sale_record`) come back as AIAIC's problem.
 */
export async function sayItReachedMe(key: string, orderId: string): Promise<AiaicResult<true>> {
  const r = await write<unknown>(
    `/farmer/trade/orders/${encodeURIComponent(orderId)}/it-reached-me`,
    key,
    {},
  );
  return r.ok ? { ok: true, data: true } : r;
}

/**
 * WHAT "DELETE MY TRADING HISTORY" WOULD DO NOW (push 8, 27 Dec 2026; AIAIC's `GET /farmer/trade/history`, contract
 * 17ae): read on her press only, under her own sign-in (a guest has no sale history: `sign_in_to_sell`), counted field by
 * field (`historyPlanOf`): never a record's id, name or place.
 */
export async function tradeHistoryPlan(): Promise<AiaicResult<HistoryPlan>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<unknown>({ path: "/farmer/trade/history", as: "trade" });
  return r.ok ? { ok: true, data: historyPlanOf(r.data) } : r;
}

/**
 * HER TRADING HISTORY DELETED, BY HERSELF (push 8; AIAIC's `POST /farmer/trade/history/erase`, on AIAIC's one erasure):
 * her press's key, nothing else. AIAIC's 409 `history_waits_for_a_sale` (a sale under way, her money held or on its way,
 * her lot's trip on the road) comes back as AIAIC's problem with `waiting_for` in its facts; nothing was deleted then.
 */
export async function deleteTradeHistory(key: string): Promise<AiaicResult<HistoryErased>> {
  const r = await write<unknown>("/farmer/trade/history/erase", key, {});
  return r.ok ? { ok: true, data: historyErasedOf(r.data) } : r;
}

// ------------------------------ her payment of a warehouse's own fee (push 10, 28 Dec 2026; AIAIC's contract 17af)

/** The districts of the warehouses her screen names, in her language (AIAIC's own list): only those, never the whole
 *  list; a district AIAIC names in no language is shown as AIAIC wrote it. */
async function districtsNamed(lang: string, districts: (string | null)[]) {
  const wanted = [...new Set(districts.filter((d): d is string => Boolean(d)))];
  const out: Record<string, string> = {};
  if (!wanted.length) return out;
  const all = { ...(await districtNamesOf("mp", lang)), ...(await districtNamesOf("mh", lang)) };
  for (const d of wanted) {
    const named = all[d] ?? all[d.toLowerCase()];
    if (named) out[d] = named;
  }
  return out;
}

/**
 * THE WAREHOUSES SHE CAN PAY THROUGH AIAIC (`GET /farmer/trade/warehouses`): read under her own sign-in only (a guest
 * has none: `sign_in_to_sell`), when she opens the step on her storage answer; with her quantity (in the chosen
 * warehouse's own unit) and the months once she gave them, so AIAIC's sum comes back for them. Field by field
 * (`wpayOfferedOf`): AIAIC's English sentences stay here. Nothing of it is a decision: the storage answer came first.
 */
export async function myWarehouses(q: {
  quantity?: number | undefined;
  months?: number | undefined;
  district?: string | undefined;
  lang: string;
}): Promise<AiaicResult<WpayOfferedForScreen>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<unknown>({
    path: "/farmer/trade/warehouses",
    query: { quantity: q.quantity, months: q.months, district: q.district },
    as: "trade",
  });
  if (!r.ok) return { ok: false, problem: wpayRefusalOf(r.problem) };
  const offered = wpayOfferedOf(r.data);
  const districtNames = await districtsNamed(
    q.lang,
    offered.warehouses.map((w) => w.district),
  );
  return { ok: true, data: { ...offered, districtNames } };
}

/**
 * HER PRESS (`POST /farmer/trade/warehouse-payments`): the warehouse, her crop, her quantity in its own unit, the
 * months, and her agreement: `agreed: true` is the only value this server sends (her press is drawn only after her
 * tick), with the version of AIAIC's notice she read and the language she read it in; one key a press. A practice
 * account's payment is recorded and no money moves, as AIAIC's answer says; a real one while the owner's switch is off,
 * or before its go-live items, is AIAIC's 409, said in her words. Refusals keep only what her screen shows.
 */
export async function payWarehouse(
  key: string,
  d: {
    warehouse_user_id: string;
    crop: string;
    quantity: number;
    months: number;
    notice_version: string;
    read_in: "en" | "mr" | "hi";
  },
): Promise<AiaicResult<WpayPaid>> {
  const r = await write<unknown>("/farmer/trade/warehouse-payments", key, {
    warehouse_user_id: d.warehouse_user_id,
    crop: d.crop,
    quantity: d.quantity,
    months: d.months,
    agreed: true,
    notice_version: d.notice_version,
    read_in: d.read_in,
  });
  if (!r.ok) return { ok: false, problem: wpayRefusalOf(r.problem) };
  const paid = wpayPaidOf(r.data);
  return paid
    ? { ok: true, data: paid }
    : { ok: false, problem: problem("aiaic_answer_unreadable", { status: 201 }) };
}

/** HER WAREHOUSE PAYMENTS (`GET /farmer/trade/warehouse-payments`), each AIAIC's record of it, with her crops' and the
 *  warehouses' districts' names in her language (AIAIC's own lists; a name AIAIC does not send is not made up here). */
export async function myWarehousePayments(lang: string): Promise<AiaicResult<WpayMine>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<unknown>({ path: "/farmer/trade/warehouse-payments", as: "trade" });
  if (!r.ok) return { ok: false, problem: wpayRefusalOf(r.problem) };
  const mine = wpayMineOf(r.data);
  const cropNames: Record<string, string> = {};
  if (mine.payments.length) {
    const every = await everyCropName(lang);
    for (const p of mine.payments) {
      const named = every[p.crop];
      if (named) cropNames[p.crop] = named;
    }
  }
  const districtNames = await districtsNamed(
    lang,
    mine.payments.map((p) => p.warehouse.district),
  );
  return { ok: true, data: { ...mine, cropNames, districtNames } };
}

/**
 * HER WORD ON HER PAYMENT (`POST /farmer/trade/warehouse-payments/{payment_id}/word`): "I deposited it", "There is a
 * problem" with its kind (AIAIC's closed list: no free text can be sent), or "Cancel this payment"; one key a press.
 * A real payment's cancel is a refund, a money step: AIAIC refuses it while the owner's switch is off (said in her
 * words).
 */
export async function sayOfWarehousePayment(
  key: string,
  paymentId: string,
  word: "deposited" | "problem" | "cancel",
  kind?: string | undefined,
): Promise<AiaicResult<WpayPaid>> {
  const r = await write<unknown>(
    `/farmer/trade/warehouse-payments/${encodeURIComponent(paymentId)}/word`,
    key,
    word === "problem" && kind ? { word, kind } : { word },
  );
  if (!r.ok) return { ok: false, problem: wpayRefusalOf(r.problem) };
  const said = wpayPaidOf(r.data);
  return said
    ? { ok: true, data: said }
    : { ok: false, problem: problem("aiaic_answer_unreadable", { status: 200 }) };
}

export async function reportPayment(
  key: string,
  orderId: string,
  what: "received" | "not_received",
): Promise<AiaicResult<true>> {
  const r = await write<unknown>(
    `/farmer/trade/orders/${encodeURIComponent(orderId)}/payment-report`,
    key,
    { what },
  );
  return r.ok ? { ok: true, data: true } : r;
}

// ------------------------------------------------------------------------------- her contact choice (lane A4)

/**
 * A refusal of her contact presses, as her card words it: AIAIC's code and status, with only the facts her card shows,
 * read field by field (an option's `why_not` code; for `notice_changed`, AIAIC's current notice in the language she was
 * shown, so her card shows it to be read again; it is never sent again by itself). AIAIC's English sentence stays here.
 * A crisis answer is kept whole (it outranks everything).
 */
function contactRefusal(p: AiaicProblem, lang: Lang): AiaicProblem {
  if (p.crisis) return p;
  const facts = p.facts ?? {};
  const why = facts["why_not"];
  const code =
    why && typeof why === "object" && !Array.isArray(why)
      ? (why as Record<string, unknown>)["code"]
      : null;
  const notice = p.code === "notice_changed" ? contactNoticeOf(facts["notice"], lang) : null;
  return problem(p.code, {
    status: p.status,
    facts: notice
      ? { notice: notice as unknown as Json }
      : typeof code === "string" && /^[a-z_]{3,40}$/.test(code)
        ? { why_not: code }
        : null,
  });
}

/**
 * HER CONTACT CHOICE ON HER SALE (AIAIC's `POST /farmer/trade/orders/{order_id}/contact`, contract 17e; lane A4): the body
 * built field by field, under her press's key: her choice, the version of the notice she was shown and its language.
 * HER NUMBER goes only with (B) and only with her read-back confirmed: a number without it is refused here, before
 * anything leaves this server (`read_back_required`), and (A) never carries one. The number is used in this one request's
 * body and kept nowhere (no log, no error, no answer holds it; AIAIC's answer carries none).
 */
export async function chooseContact(
  key: string,
  orderId: string,
  d: {
    choice: ContactChoice;
    phone?: string | undefined;
    read_back_confirmed?: boolean | undefined;
    notice_version: string;
    shown_in: Lang;
  },
): Promise<AiaicResult<ContactChosen>> {
  const body: Record<string, unknown> = {
    choice: d.choice,
    notice_version: d.notice_version,
    shown_in: d.shown_in,
  };
  if (d.choice === "aiaic_arranges" && d.phone) {
    if (d.read_back_confirmed !== true)
      return { ok: false, problem: problem("read_back_required") };
    body["phone"] = d.phone;
    body["read_back_confirmed"] = true;
  }
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/orders/${encodeURIComponent(orderId)}/contact`,
    key,
    body,
  );
  if (!r.ok) return { ok: false, problem: contactRefusal(r.problem, d.shown_in) };
  const c =
    r.data["contact"] && typeof r.data["contact"] === "object"
      ? (r.data["contact"] as Record<string, unknown>)
      : {};
  const choice = c["choice"];
  return {
    ok: true,
    data: {
      state: typeof c["state"] === "string" ? c["state"] : "",
      choice: choice === "with_buyer" || choice === "aiaic_arranges" ? choice : null,
      given_at: typeof c["given_at"] === "string" ? c["given_at"] : null,
    },
  };
}

/** Her "Stop sharing my number" (AIAIC's `.../contact/stop`, `{}`): AIAIC never refuses it for a limit or a state; its
 * answer says whether anything was shared (`stopped`). */
export async function stopSharing(
  key: string,
  orderId: string,
): Promise<AiaicResult<ContactStopped>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/orders/${encodeURIComponent(orderId)}/contact/stop`,
    key,
    {},
  );
  if (!r.ok) return { ok: false, problem: contactRefusal(r.problem, "en") };
  return { ok: true, data: { stopped: r.data["stopped"] === true } };
}

/** Her report about the buyer (AIAIC's `.../contact/report`): AIAIC's closed reason, her own answer whether AIAIC may
 * speak to the buyer, and whether to stop sharing too; no free text exists. Its answer: whether the report was kept
 * (not over the day's limit) and whether her sharing stopped. */
export async function reportBuyer(
  key: string,
  orderId: string,
  d: { reason: ReportReason; may_speak_to_buyer: boolean; stop_sharing: boolean },
): Promise<AiaicResult<ContactReported>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/orders/${encodeURIComponent(orderId)}/contact/report`,
    key,
    { reason: d.reason, may_speak_to_buyer: d.may_speak_to_buyer, stop_sharing: d.stop_sharing },
  );
  if (!r.ok) return { ok: false, problem: contactRefusal(r.problem, "en") };
  return {
    ok: true,
    data: {
      report_kept: r.data["report_kept"] === true,
      stopped_sharing: r.data["stopped_sharing"] === true,
    },
  };
}

// ------------------------------------------------------------------------------------------- AIAIC's pricing

const PRICING_KEEP_MS = 5 * 60_000;
let pricingKept: { at: number; answer: AiaicResult<AiaicPricing> } | null = null;

/**
 * GET /payments/pricing (AIAIC's contract, section 17c; public, no sign-in, and it sends no key, person or order):
 * AIAIC's commission as its server holds it now, for the pricing page's sentence. Only those facts leave this server.
 * An answer is kept 5 minutes; a refusal (a 404 where the route is absent) or an unreadable answer is SAID, and
 * asked again next time.
 */
export async function aiaicPricing(): Promise<AiaicResult<AiaicPricing>> {
  if (pricingKept && Date.now() - pricingKept.at < PRICING_KEEP_MS) return pricingKept.answer;
  const r = await call<unknown>({ path: "/payments/pricing", as: "none" });
  if (!r.ok) return r;
  const pricing = pricingOf(r.data);
  if (!pricing) return { ok: false, problem: problem("aiaic_answer_unreadable") };
  const answer = { ok: true as const, data: pricing };
  pricingKept = { at: Date.now(), answer };
  return answer;
}

// ------------------------------------------------------------------------------------------------ transport

const transportKept = new Map<string, { at: number; answer: AiaicResult<unknown> }>();

async function keptTransport<T>(cacheKey: string, read: () => Promise<AiaicResult<T>>) {
  const kept = transportKept.get(cacheKey);
  if (kept && Date.now() - kept.at < TRANSPORT_KEEP_MS) return kept.answer as AiaicResult<T>;
  const answer = await read();
  // Only an answer is kept: a refusal for a cause that can pass (AIAIC down) is asked again next time.
  if (answer.ok) {
    if (transportKept.size > 500) transportKept.clear();
    transportKept.set(cacheKey, { at: Date.now(), answer });
  }
  return answer;
}

export type EstimateInput = {
  mandi: string;
  quantity_q: number;
  district: string;
  state: string;
  mandi_state?: string | undefined;
  mandi_district?: string | undefined;
  from_place: "farm" | "district_centre";
  taluka?: string | undefined;
};

/** GET /transport/estimate: a dated, sourced range (contract section 19); only its declared parameters are sent. With her
 *  start (her point, or her account's kept place: lane LOC-ANN), `POST /transport/estimate` with the same parameters and
 *  the start in its body, asked as her and never kept here (her point is no key of a cache). */
export async function transportEstimate(
  q: EstimateInput,
  start?: TripStart | null,
): Promise<AiaicResult<TransportEstimate>> {
  const query: Query = {
    mandi: q.mandi,
    quantity_q: q.quantity_q,
    district: q.district,
    state: q.state,
    mandi_state: q.mandi_state,
    mandi_district: q.mandi_district,
    taluka: q.taluka,
    from_place: q.from_place,
  };
  if (start) return fromHerStart<TransportEstimate>("/transport/estimate", query, start);
  return keptTransport(`estimate:${JSON.stringify(query)}`, () =>
    call<TransportEstimate>({ path: "/transport/estimate", query, as: "person" }),
  );
}

/** What a storage question asks: the card and the plan read the same boxes. */
export type StorageAsk = {
  crop: string;
  district: string;
  state: string;
  quantity_q?: number | undefined;
  taluka?: string | undefined;
  lang: string;
  /** What the farmer said of a loan: for the plan, and for that one answer. */
  loan_due_in_days?: number | undefined;
  /** The month she would start storing (1 to 12; push 6, item 6): for the plan only. AIAIC's decision does not change. */
  start_month?: number | undefined;
};

const storageQuery = (q: StorageAsk): Query => ({
  crop: q.crop,
  district: q.district,
  state: q.state,
  quantity_q: q.quantity_q,
  taluka: q.taluka,
  lang: q.lang,
});

/**
 * GET /storage/verdict: store or sell now, and the nearest public warehouses by name (contract section 21); only its
 * declared parameters are sent, and an answer is kept for a while, like the transport card's.
 */
export async function storageVerdict(
  q: StorageAsk,
  start?: TripStart | null,
): Promise<AiaicResult<StorageVerdict>> {
  const query = storageQuery(q);
  if (start) return fromHerStart<StorageVerdict>("/storage/verdict", query, start);
  return keptTransport(`storage:${JSON.stringify(query)}`, () =>
    call<StorageVerdict>({ path: "/storage/verdict", query, as: "person" }),
  );
}

/**
 * GET /storage/plan: the storage page's whole answer, the verdict card with the key tiles, the prices by month and by year,
 * the wastage and the cold stores around it (contract section 33). The same boxes as the card, kept the same way: its
 * road distances are the same paid routes. What she said of a loan is used for this answer only, as the page tells her: an answer
 * read with one is not kept here, even for a while.
 */
export async function storagePlan(q: StorageAsk): Promise<AiaicResult<StoragePlan>> {
  const query: Query = {
    ...storageQuery(q),
    ...(q.start_month ? { start_month: q.start_month } : {}),
  };
  if (q.loan_due_in_days)
    return call<StoragePlan>({
      path: "/storage/plan",
      query: { ...query, loan_due_in_days: q.loan_due_in_days },
      as: "person",
    });
  return keptTransport(`storage-plan:${JSON.stringify(query)}`, () =>
    call<StoragePlan>({ path: "/storage/plan", query, as: "person" }),
  );
}

/** The boxes her where-to-sell page sends (AIAIC's `SellWhereIn`): her crop and district, her quantity when she gave one,
 *  her taluka (AIAIC's list then measures from its main town) and a limit she widened (push 5's check, P5-1 and P5-6). */
export type SellAsk = {
  crop: string;
  district: string;
  state: string;
  lang: SellLang;
  quantity_q?: number | undefined;
  taluka?: string | undefined;
  radius_km?: number | undefined;
};

/**
 * POST /farmer/sell-where: where to sell, with AIAIC's short list (push 5, contract section 48). A read: it changes nothing of
 * hers (AIAIC records its decision, as for every answer), sent with only its declared boxes and with who asked, kept for a
 * while like the storage plan (the same question on the same day's prices is the same answer, and is not recorded twice),
 * and kept to what the page shows (`sellWhereShown`): the engine's working stays here.
 */
export async function sellWhere(q: SellAsk): Promise<AiaicResult<SellWhere>> {
  const body = sellAskOf(q);
  const read = await keptTransport(`sell-where:${JSON.stringify(body)}`, () =>
    call<unknown>({ path: "/farmer/sell-where", method: "POST", body, as: "person", read: true }),
  );
  return read.ok ? { ok: true, data: sellWhereShown(read.data, q.lang) } : read;
}

const NEARBY_KEYS = [
  "mandi",
  "state",
  "district_key",
  "straight_km",
  "road_km_estimate",
  "lat",
  "lon",
] as const;

/**
 * GET /transport/nearby-mandis, kept to what the transport card shows: each mandi's key, place and distance, and its
 * names in Marathi and Hindi when AIAIC sends them (contract section 20; when absent, the
 * card says the label, as before), and every credit.
 */
export function nearbyForBrowser(raw: unknown): NearbyMandis {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const mandis = Array.isArray(r["mandis"]) ? r["mandis"] : [];
  return {
    mandis: mandis.map((m) => {
      const row = pick<NearbyMandis["mandis"][number]>(m, NEARBY_KEYS);
      const names = namesOf((m as Record<string, unknown> | null)?.["names"]);
      return names ? { ...row, names } : row;
    }),
    attribution: Array.isArray(r["attribution"])
      ? (r["attribution"] as NearbyMandis["attribution"])
      : [],
  };
}

export async function nearbyMandis(
  q: {
    district: string;
    state: string;
    limit: number;
    taluka?: string | undefined;
  },
  start?: TripStart | null,
): Promise<AiaicResult<NearbyMandis>> {
  const query: Query = { district: q.district, state: q.state, limit: q.limit, taluka: q.taluka };
  if (start) {
    const r = await fromHerStart<Record<string, unknown>>("/transport/nearby-mandis", query, start);
    return r.ok ? { ok: true as const, data: nearbyForBrowser(r.data) } : r;
  }
  return keptTransport(`nearby:${JSON.stringify(query)}`, async () => {
    const r = await call<Record<string, unknown>>({
      path: "/transport/nearby-mandis",
      query,
      as: "none",
    });
    if (!r.ok) return r;
    return { ok: true as const, data: nearbyForBrowser(r.data) };
  });
}

// ------------------------------------------------------------------- her location (push 3, lane LOC-ANN, 14 Dec 2026)

/**
 * RC-32 (the legal read's LL-H): a call that carries her point or a start, or answers with her kept place, goes to AIAIC
 * only while this server may send her sign-in to AIAIC's address (`signInAllowed`: https anywhere, plain http only to a
 * private address); otherwise it is refused here by name, `aiaic_location_needs_https`, and nothing is sent.
 */
export function locationAllowed(): boolean {
  return signInAllowed(resolveBaseUrl().baseUrl);
}
const notSent = (): { ok: false; problem: AiaicProblem } => ({
  ok: false,
  problem: problem(LOCATION_NEEDS_HTTPS),
});

/** The start as AIAIC's POST forms take it: her point (rounded on her phone) with the notice's version, the language
 *  shown at her press and its purpose; or `{kind: "kept"}`. A guest is named by this server's X-AIAIC-Guest header,
 *  never by a device id in a body (contract section 45; LOC-WEB's check, F-03). */
function startBody(start: TripStart): Record<string, unknown> {
  if (start.kind === "kept") return { kind: "kept" };
  return {
    kind: "point",
    lat: start.lat,
    lon: start.lon,
    ...(start.accuracy_m === undefined ? {} : { accuracy_m: start.accuracy_m }),
    notice_version: start.notice_version,
    lang: start.lang,
    purpose: start.purpose,
  };
}

/** A POST form from her start: the GET's parameters (those set) and the start, in the body, asked as her. */
async function fromHerStart<T>(
  path: string,
  query: Query,
  start: TripStart,
): Promise<AiaicResult<T>> {
  if (!locationAllowed()) return notSent();
  const body: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(query))
    if (v !== undefined && v !== null && v !== "") body[k] = v;
  body["start"] = startBody(start);
  return call<T>({ path, method: "POST", body, as: "person", read: true });
}

/** `GET /places/locate/status`, field by field (kept in no store: asked again by each page that draws the button). Under
 *  RC-32's address rule nothing is asked: the button is not drawn, and the form is as before. */
export async function locateStatus(): Promise<AiaicResult<LocateStatus>> {
  if (!locationAllowed())
    return { ok: true, data: { ...LOCATE_OFF, why_not: LOCATION_NEEDS_HTTPS } };
  const r = await call<unknown>({ path: "/places/locate/status", as: "none" });
  return r.ok ? { ok: true, data: locateStatusOf(r.data) } : r;
}

/** `GET /places/locate/notice?lang=`: AIAIC's notice in her language, as served (its words are AIAIC's, RC-01). */
export async function locateNotice(lang: NoticeLang): Promise<AiaicResult<Json>> {
  return call<Json>({ path: "/places/locate/notice", query: { lang }, as: "none" });
}

/** What her press sends: her point rounded on her phone, the notice's version, the language shown at her press and the
 *  purpose (RC-02, RC-10). */
export type LocateAsk = {
  lat: number;
  lon: number;
  accuracy_m?: number | undefined;
  notice_version: string;
  lang: NoticeLang;
  purpose: "use_once" | "keep_phone";
};

/** `POST /places/locate`: her district and taluka from her point, which she checks before anything is used. */
export async function locate(ask: LocateAsk): Promise<AiaicResult<Json>> {
  if (!locationAllowed()) return notSent();
  const body: Record<string, unknown> = {
    lat: ask.lat,
    lon: ask.lon,
    ...(ask.accuracy_m === undefined ? {} : { accuracy_m: ask.accuracy_m }),
    notice_version: ask.notice_version,
    lang: ask.lang,
    purpose: ask.purpose,
  };
  return call<Json>({ path: "/places/locate", method: "POST", body, as: "person", read: true });
}

/** `POST /places/locate/consent` for a guest's place kept on her phone: her yes recorded before her phone writes the copy,
 *  or her yes ended (`withdraw`), always with the same answer. */
export async function locateConsent(
  ask: { notice_version: string; lang: NoticeLang } | { withdraw: true },
): Promise<AiaicResult<Json>> {
  const body =
    "withdraw" in ask
      ? { purpose: "keep_phone", withdraw: true }
      : { purpose: "keep_phone", notice_version: ask.notice_version, lang: ask.lang };
  return call<Json>({ path: "/places/locate/consent", method: "POST", body, as: "person" });
}

/** Her place kept with her account (signed in only): `PUT /farmer/me/location`, as her. */
export async function keepMyPlace(ask: {
  lat: number;
  lon: number;
  state: string;
  district: string;
  taluka?: string | null | undefined;
  notice_version: string;
  lang: NoticeLang;
}): Promise<AiaicResult<Json>> {
  if (!locationAllowed()) return notSent();
  if (!herSession()) return { ok: false, problem: problem("location_needs_sign_in") };
  const body: Record<string, unknown> = {
    lat: ask.lat,
    lon: ask.lon,
    state: ask.state,
    district: ask.district,
    ...(ask.taluka ? { taluka: ask.taluka } : {}),
    notice_version: ask.notice_version,
    lang: ask.lang,
  };
  return call<Json>({ path: "/farmer/me/location", method: "PUT", body, as: "trade" });
}

/** Her kept place and her location agreements (signed in only): `GET /farmer/me/location`, as her; her point is not
 *  carried to the page (`myLocationOf`). */
export async function myPlace(): Promise<AiaicResult<MyLocation>> {
  if (!locationAllowed()) return notSent();
  if (!herSession()) return { ok: false, problem: problem("location_needs_sign_in") };
  const r = await call<unknown>({ path: "/farmer/me/location", as: "trade" });
  return r.ok ? { ok: true, data: myLocationOf(r.data) } : r;
}

/** "Forget my location" (signed in): `DELETE /farmer/me/location`, as her. */
export async function forgetMyPlace(): Promise<AiaicResult<Json>> {
  if (!herSession()) return { ok: false, problem: problem("location_needs_sign_in") };
  return call<Json>({ path: "/farmer/me/location", method: "DELETE", as: "trade" });
}

/** AIAIC's WDRA list kept to what her lot's ask shows (lane A3, 3 Dec 2026), field by field: each warehouse's WDRA id
 *  (digits, as route 20 takes it), its name and its district in her language; AIAIC's caveat in her language. A row
 *  without an id or a name is not offered; nothing else of AIAIC's answer leaves her server. */
export function warehousesForBrowser(raw: unknown): LotWarehouses {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rows = Array.isArray(r["warehouses"]) ? (r["warehouses"] as unknown[]) : [];
  const warehouses: LotWarehouses["warehouses"] = [];
  for (const x of rows) {
    const w = x && typeof x === "object" ? (x as Record<string, unknown>) : {};
    const id = typeof w["id"] === "string" && /^[0-9]{1,12}$/.test(w["id"]) ? w["id"] : null;
    const name = typeof w["name"] === "string" ? w["name"].trim() : "";
    if (!id || !name) continue;
    const shown = w["district_shown"];
    warehouses.push({
      id,
      name,
      district_shown: typeof shown === "string" && shown ? shown : null,
    });
  }
  const caveat = r["caveat"];
  const kind = r["storage_type_text"];
  return {
    held: r["held"] === true,
    warehouses,
    caveat: typeof caveat === "string" && caveat ? caveat : null,
    // push 6, item 8: the list does not say dry or cold, said in her language (AIAIC's words)
    kind_text: typeof kind === "string" && kind ? kind : null,
  };
}

/** GET /places/wdra-warehouses for her lot's district, in her language (a place list: no sign-in), kept a while as the
 *  nearby mandis are. */
export async function lotWarehouses(q: {
  state: string;
  district: string;
  lang: string;
}): Promise<AiaicResult<LotWarehouses>> {
  const query: Query = { state: q.state, district: q.district, lang: q.lang };
  return keptTransport(`wdra:${JSON.stringify(query)}`, async () => {
    const r = await call<Record<string, unknown>>({
      path: "/places/wdra-warehouses",
      query,
      as: "none",
    });
    if (!r.ok) return r;
    return { ok: true as const, data: warehousesForBrowser(r.data) };
  });
}

// ------------------------------------------------------------- push 6, items 7 and 9: her risks and her day at a glance
type PlaceCrop = { state: string; district: string; crop: string; lang: string };

/** GET /places/income-risks: the risks to her income from her crop in her district, in her language (a place answer: no
 *  sign-in), kept a while as the nearby mandis are. A crop her district's list does not hold is AIAIC's refusal
 *  (`crop_not_offered_here`), said by her page in her words; AIAIC's crisis answer takes the page (`call`). */
export async function incomeRisks(q: PlaceCrop): Promise<AiaicResult<IncomeRisks>> {
  const query: Query = { state: q.state, district: q.district, crop: q.crop, lang: q.lang };
  return keptTransport(`risks:${JSON.stringify(query)}`, async () => {
    const r = await call<Record<string, unknown>>({
      path: "/places/income-risks",
      query,
      as: "none",
    });
    if (!r.ok) return r;
    const risks = risksOf(r.data);
    return risks
      ? { ok: true as const, data: risks }
      : { ok: false as const, problem: problem("aiaic_answer_unreadable", { status: 200 }) };
  });
}

/** GET /view/brief: her day at a glance for her district and crop, in her language (a place answer: no sign-in), kept a
 *  while. Only what her Today page shows comes back (`briefOf`). */
export async function todayBrief(q: PlaceCrop): Promise<AiaicResult<TodayBrief>> {
  const query: Query = { state: q.state, district: q.district, crop: q.crop, lang: q.lang };
  return keptTransport(`brief:${JSON.stringify(query)}`, async () => {
    const r = await call<Record<string, unknown>>({ path: "/view/brief", query, as: "none" });
    if (!r.ok) return r;
    const brief = briefOf(r.data);
    return brief
      ? { ok: true as const, data: brief }
      : { ok: false as const, problem: problem("aiaic_answer_unreadable", { status: 200 }) };
  });
}

// ------------------------------------------------------------------------- 28 Oct 2026: talukas, her offer, her money
const TALUKA_KEYS = ["taluka", "taluka_key", "names", "placed", "located_by"] as const;

/** GET /transport/talukas: the talukas of her district, each named in every language. A place list: no sign-in. */
export async function tripTalukas(q: {
  state: string;
  district: string;
}): Promise<AiaicResult<{ talukas: TalukaRow[]; count: number }>> {
  const r = await call<Record<string, unknown>>({
    path: "/transport/talukas",
    query: { state: q.state, district: q.district },
    as: "none",
  });
  if (!r.ok) return r;
  const rows = Array.isArray(r.data["talukas"]) ? (r.data["talukas"] as unknown[]) : [];
  return {
    ok: true,
    data: { talukas: rows.map((x) => pick<TalukaRow>(x, TALUKA_KEYS)), count: rows.length },
  };
}

const CMP_OFFER_KEYS = [
  "price_per_q",
  "terms_code",
  "commission_per_q",
  "commission",
  "net_per_q",
] as const;
const CMP_TRIP_KEYS = [
  "measured",
  "least_counted",
  "km",
  "method",
  "alone_per_q",
  "shared_per_q",
] as const;
const CMP_MANDI_KEYS = [
  "mandi",
  "names",
  "modal_per_q",
  "price_day",
  "net_per_q",
  "net_per_q_shared",
] as const;
const CMP_GAP_KEYS = ["per_q", "total", "for_her"] as const;

/** GET /farmer/trade/offers/{id}/compare: HER offer weighed against the mandi after her trip (her own offer only). */
export async function compareOffer(offerId: string): Promise<AiaicResult<OfferCompare>> {
  if (!herSession()) return { ok: false, problem: problem("sign_in_to_sell") };
  const r = await call<Record<string, unknown>>({
    path: `/farmer/trade/offers/${encodeURIComponent(offerId)}/compare`,
    as: "trade",
  });
  if (!r.ok) return r;
  const d = r.data;
  const rawOffer = (d["offer"] && typeof d["offer"] === "object" ? d["offer"] : {}) as Record<
    string,
    unknown
  >;
  const offer = pick<Record<string, unknown>>(rawOffer, CMP_OFFER_KEYS);
  offer["trip"] = pick(rawOffer["trip"], CMP_TRIP_KEYS);
  const mandis = Array.isArray(d["mandis"])
    ? (d["mandis"] as unknown[]).map((m) => {
        const row = pick<Record<string, unknown>>(m, CMP_MANDI_KEYS);
        // whether her trip there is only the least a trip costs (not measured from her farm)
        const trip = (m as Record<string, unknown>)["trip"];
        row["trip"] =
          trip && typeof trip === "object" ? pick(trip, ["least_counted", "km"] as const) : null;
        return row;
      })
    : [];
  const gap = d["gap"] && typeof d["gap"] === "object" ? pick(d["gap"], CMP_GAP_KEYS) : null;
  const gapShared =
    d["gap_if_shared"] && typeof d["gap_if_shared"] === "object"
      ? pick(d["gap_if_shared"], CMP_GAP_KEYS)
      : null;
  const saved =
    d["trip_saved"] && typeof d["trip_saved"] === "object"
      ? pick(d["trip_saved"], ["km_one_way", "least_counted"] as const)
      : null;
  return {
    ok: true,
    data: {
      verdict: String(d["verdict"] ?? ""),
      gap,
      gap_if_shared: gapShared,
      quantity_q: typeof d["quantity_q"] === "number" ? d["quantity_q"] : null,
      verdict_if_shared: typeof d["verdict_if_shared"] === "string" ? d["verdict_if_shared"] : null,
      assumes: typeof d["assumes"] === "string" ? d["assumes"] : null,
      offer,
      mandis,
      best_mandi: typeof d["best_mandi"] === "string" ? d["best_mandi"] : null,
      price_day: typeof d["price_day"] === "string" ? d["price_day"] : null,
      price_age_days: typeof d["price_age_days"] === "number" ? d["price_age_days"] : null,
      trip_saved: saved,
    } as unknown as OfferCompare,
  };
}

/** POST /farmer/trade/payout-destination: where AIAIC sends HER money, by her own press. Her details go to AIAIC once,
 * over this server's own call; nothing of them is kept here or sent back to the browser but the masked hint. */
export async function giveDestination(
  key: string,
  d: {
    kind: "upi_id" | "bank_account";
    upi_id?: string | undefined;
    name?: string | undefined;
    account_number?: string | undefined;
    ifsc?: string | undefined;
    agreed: boolean;
    replace?: boolean | undefined;
    notice_version: string;
    read_in: "en" | "mr" | "hi";
  },
): Promise<AiaicResult<{ destination: XDestination | null }>> {
  if (!herSession()) return { ok: false, problem: problem("sign_in_to_sell") };
  // her consent as she gave it (PRIVACY-03): the notice's version she was shown and its language
  const body: Record<string, unknown> = {
    kind: d.kind,
    agreed: d.agreed === true,
    replace: d.replace === true,
    notice_version: d.notice_version,
    read_in: d.read_in,
  };
  if (d.kind === "upi_id") body["upi_id"] = d.upi_id;
  else Object.assign(body, { name: d.name, account_number: d.account_number, ifsc: d.ifsc });
  const r = await write<Record<string, unknown>>("/farmer/trade/payout-destination", key, body);
  if (!r.ok) return r;
  const dest = r.data["destination"];
  return {
    ok: true,
    data: {
      destination: dest && typeof dest === "object" ? pick<XDestination>(dest, X_DEST_KEYS) : null,
    },
  };
}

/** POST /farmer/trade/payout-destination/end: she removes her UPI ID or bank account by her own press (audit of 28 Oct
 * 2026, PRIVACY-04); AIAIC asks the payments provider that holds them (since 4 Nov 2026 Cashfree) to delete them.
 * `closure`: `done` once the provider said so, else `to_be_asked` (a person finishes it). `provider`: the provider's
 * name as AIAIC gives it on the ended destination (a name, never an id), or null. */
export async function endDestination(
  key: string,
): Promise<AiaicResult<{ closure: string | null; provider: string | null }>> {
  if (!herSession()) return { ok: false, problem: problem("sign_in_to_sell") };
  const r = await write<Record<string, unknown>>("/farmer/trade/payout-destination/end", key, {});
  if (!r.ok) return r;
  const closure = r.data["closure"];
  const dest = r.data["destination"];
  const provider =
    dest && typeof dest === "object" ? (dest as Record<string, unknown>)["provider"] : null;
  return {
    ok: true,
    data: {
      closure: typeof closure === "string" ? closure : null,
      provider: typeof provider === "string" ? provider : null,
    },
  };
}

// ---------------------------------------------------------- her trip (29 Nov 2026, lane A2b: routes 20, 21, 22, 31)

/** AIAIC's answer to her ask: her trip made, the one she asked already, or the buyer's trip on that order (its stage
 *  and day only: the other side's view). */
export type TripAskAnswer =
  { made: "new" | "already"; trip: HerTrip } | { made: "other_side"; trip: OtherSideTrip };

/** POST /farmer/trade/trips (route 20): her trip for one of her orders, on the day she wants it; one key a press.
 *  AIAIC decides every refusal (an order the buyer collects, a pickup recorded, a day out of its range, ...). */
export async function askForTrip(
  key: string,
  orderId: string,
  wantedOn: string,
): Promise<AiaicResult<TripAskAnswer>> {
  const r = await write<Record<string, unknown>>("/farmer/trade/trips", key, {
    order_id: orderId,
    wanted_on: wantedOn,
  });
  if (!r.ok) return r;
  if (r.data["asked_by_the_other_side"] === true) {
    const other = otherSideOf(r.data["trip"]);
    return other
      ? { ok: true, data: { made: "other_side", trip: other } }
      : { ok: false, problem: problem("aiaic_answer_unreadable") };
  }
  const trip = herTripOf(r.data["trip"]);
  if (!trip) return { ok: false, problem: problem("aiaic_answer_unreadable") };
  return { ok: true, data: { made: r.data["already_asked"] === true ? "already" : "new", trip } };
}

/** AIAIC's answer to her "Pay": her link (its own page at Cashfree, an https page only), whether it was made already,
 *  and the trip ending while its link was being made (`ended_meanwhile`: nothing to pay). A link Cashfree refused or did
 *  not answer for is said by its status. */
export type TripPayAnswer = {
  link: TripLink | null;
  status: string | null;
  already: boolean;
  ended_meanwhile: boolean;
};

function payAnswerOf(raw: Record<string, unknown>): TripPayAnswer {
  const l =
    raw["link"] && typeof raw["link"] === "object" ? (raw["link"] as Record<string, unknown>) : {};
  const url = typeof l["short_url"] === "string" ? l["short_url"] : null;
  return {
    link:
      url && url.startsWith("https://")
        ? {
            short_url: url,
            amount_inr: typeof l["amount_inr"] === "number" ? l["amount_inr"] : null,
            expire_by: typeof l["expire_by"] === "string" ? l["expire_by"] : null,
            test_mode: l["test_mode"] === true,
          }
        : null,
    status: typeof l["status"] === "string" ? l["status"] : null,
    already: raw["already_made"] === true,
    ended_meanwhile: Boolean(raw["ended_meanwhile"]),
  };
}

/**
 * HER "PAY" ON HER TRIP (route 21; one key a press). A REAL TRIP: her phone (typed once, in memory only: never kept,
 * logged or sent back by this server) with the version of AIAIC's one sentence she read and its language; a changed
 * sentence is AIAIC's 409 `unknown_notice_version`, said to her with its new words to read again, never sent again by
 * itself (AIAIC's 422 `shown_in_required` for a real press without its language is said too). A PRACTICE TRIP asks no
 * phone and shows no sentence, so its press is the press alone: ONE request with no version and no language (AIAIC's
 * route 21 takes it at once since its lane D2, ROUTE21, 2 Dec 2026; lane A3, 3 Dec 2026, took away the earlier two
 * requests, a named version `practice` refused and sent again with AIAIC's own). DEPLOY ORDER: AIAIC's route first; an
 * AIAIC before it refuses the practice press (it asks every press for a version), said to her as AIAIC's refusal, no link
 * made and no money moved (practice only).
 * THE PRACTICE PATH IS TAKEN ONLY BY A PRESS HER PAGE SAYS IS PRACTICE (`practice`: AIAIC's answer said the trip asks no
 * phone; 29 Nov 2026, the check's A2b-08): any other press with no sentence's version is refused here, before AIAIC is
 * asked (`phone_notice_missing`), so no version is ever named for a real trip's sentence she was not shown.
 */
export async function payMyTrip(
  key: string,
  tripId: string,
  d: {
    phone?: string | undefined;
    notice_version?: string | undefined;
    practice?: true | undefined;
    shown_in: "en" | "mr" | "hi";
  },
): Promise<AiaicResult<TripPayAnswer>> {
  const path = `/farmer/trade/trips/${encodeURIComponent(tripId)}/pay`;
  if (d.notice_version) {
    const body: Record<string, unknown> = {
      notice_version: d.notice_version,
      shown_in: d.shown_in,
    };
    if (d.phone) body["phone"] = d.phone;
    const r = await write<Record<string, unknown>>(path, key, body);
    return r.ok ? { ok: true, data: payAnswerOf(r.data) } : r;
  }
  if (d.practice !== true) return { ok: false, problem: problem("phone_notice_missing") };
  const r = await write<Record<string, unknown>>(path, key, {});
  return r.ok ? { ok: true, data: payAnswerOf(r.data) } : r;
}

/**
 * HER LOT'S OWN TRIP ASKED (route 20 with her lot: AIAIC's lane R7, 2 Dec 2026; lane A3, 3 Dec 2026): her open lot, where
 * it goes (a mandi from AIAIC's own list, sent by its listed name with its state and district so no two share it; or a
 * WDRA-registered warehouse from AIAIC's WDRA list, sent by its registration alone: lane A3's builder 3), and the day.
 * AIAIC decides the rest: its refusals (`lot_trips_off`, `lot_not_open`, `mandi_not_held` with suggestions,
 * `mandi_ambiguous` with candidates, `warehouse_not_held`, `wanted_on_invalid` with its range, ...) come back as AIAIC's
 * problem.
 */
export async function askForLotTrip(
  key: string,
  listingId: string,
  to:
    | { kind: "mandi"; name: string; state?: string | undefined; district?: string | undefined }
    | { kind: "warehouse"; wdra_id: string },
  wantedOn: string,
): Promise<AiaicResult<TripAskAnswer>> {
  // a mandi by its name as AIAIC lists it (its state and district when two share a name); a warehouse by its WDRA
  // registration only, never a typed name (route 20's rule)
  const place: Record<string, unknown> =
    to.kind === "warehouse"
      ? { kind: "warehouse", wdra_id: to.wdra_id }
      : { kind: "mandi", name: to.name };
  if (to.kind === "mandi" && to.state) place["state"] = to.state;
  if (to.kind === "mandi" && to.district) place["district"] = to.district;
  const r = await write<Record<string, unknown>>("/farmer/trade/trips", key, {
    listing_id: listingId,
    to: place,
    wanted_on: wantedOn,
  });
  if (!r.ok) return r;
  const trip = herTripOf(r.data["trip"]);
  if (!trip) return { ok: false, problem: problem("aiaic_answer_unreadable") };
  return { ok: true, data: { made: r.data["already_asked"] === true ? "already" : "new", trip } };
}

/** HER WORD ON HER LOT'S TRIP (route 22): "It arrived" (AIAIC records the delivery once a pickup is recorded; before it,
 *  her word only: `why_not_recorded`) or "a problem" on the road with its kind; said once (`already`). */
export async function sayOfMyLotTrip(
  key: string,
  tripId: string,
  word: "arrived" | "problem",
  kind?: string | undefined,
): Promise<
  AiaicResult<{
    at: string | null;
    already: boolean;
    delivery_recorded: boolean;
    why_not_recorded: string | null;
  }>
> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/trips/${encodeURIComponent(tripId)}/word`,
    key,
    word === "problem" && kind ? { word, kind } : { word },
  );
  if (!r.ok) return r;
  const w =
    r.data["word"] && typeof r.data["word"] === "object"
      ? (r.data["word"] as Record<string, unknown>)
      : {};
  const why = r.data["why_not_recorded"];
  return {
    ok: true,
    data: {
      at: typeof w["at"] === "string" ? w["at"] : null,
      already: r.data["already_said"] === true,
      delivery_recorded: r.data["delivery_recorded"] === true,
      why_not_recorded: typeof why === "string" ? why : null,
    },
  };
}

/** POST /farmer/trade/trips/{id}/word (route 22): "I handed it over", her confirmation of the pickup, kept by AIAIC once
 *  as her word; said again, AIAIC answers with the first (`already_said`). */
export async function sayHandedOver(
  key: string,
  tripId: string,
): Promise<AiaicResult<{ at: string | null; already: boolean }>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/trips/${encodeURIComponent(tripId)}/word`,
    key,
    { word: "handed_over" },
  );
  if (!r.ok) return r;
  const w =
    r.data["word"] && typeof r.data["word"] === "object"
      ? (r.data["word"] as Record<string, unknown>)
      : {};
  return {
    ok: true,
    data: {
      at: typeof w["at"] === "string" ? w["at"] : null,
      already: r.data["already_said"] === true,
    },
  };
}

/** POST /farmer/trade/trips/{id}/call-off (route 31): before the transporter's yes the trip is called off at once (its
 *  view comes back); after it, AIAIC's team decides (`asked_of_the_team`, 202). */
export async function callOffMyTrip(
  key: string,
  tripId: string,
  reason: string,
): Promise<AiaicResult<{ asked_of_the_team: boolean; trip: HerTrip | null }>> {
  const r = await write<Record<string, unknown>>(
    `/farmer/trade/trips/${encodeURIComponent(tripId)}/call-off`,
    key,
    { reason_code: reason },
  );
  if (!r.ok) return r;
  return {
    ok: true,
    data: {
      asked_of_the_team: r.data["asked_of_the_team"] === true,
      trip: herTripOf(r.data["trip"]),
    },
  };
}

// -------------------------------------------------------------- what buyers see of her, and her one choice (Round 2)

/**
 * HER SHARING AS HER SCREEN READS IT (Round 2, R2-3; AIAIC's routes 4 and 5, contract 17n): field by field, strings and
 * booleans only (the answer's workspace, its trace and every later field AIAIC may add stay here). `held_as` is what a
 * buyer would read of her (her own name as her AIAIC account holds it, or a practice name): shown to her only, on her
 * own card, as her account chip shows her name.
 */
export function sharingForBrowser(raw: unknown): MySharing {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const text = (v: unknown) => (typeof v === "string" && v ? v : null);
  const fields = (Array.isArray(r["fields"]) ? r["fields"] : [])
    .filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === "object")
    .filter((f) => typeof f["field"] === "string")
    .map((f) => ({
      field: String(f["field"]),
      offered: f["offered"] === true,
      why_not: text(f["why_not"]),
      held_as: text(f["held_as"]),
      shared: f["shared"] === true,
      since: text(f["since"]),
      version_given: text(f["version_given"]),
    }));
  const mine: MySharing = {
    practice: r["practice"] === true,
    real_names_open: r["real_names_open"] === true,
    notice: noticeOf(r["notice"]),
    fields,
    buyers_see_now: (Array.isArray(r["buyers_see_now"]) ? r["buyers_see_now"] : []).filter(
      (c): c is string => typeof c === "string",
    ),
  };
  // HER PHOTO'S OWN NOTICE AND THE OWNER'S GO-LIVE (push 13, contract 17ah), only where AIAIC says them
  if ("photo_notice" in r) mine.photo_notice = noticeOf(r["photo_notice"]);
  if ("real_photos_open" in r) mine.real_photos_open = r["real_photos_open"] === true;
  return mine;
}

/** GET /farmer/trade/sharing with HER OWN token: what buyers see of her, and her one choice (her name). */
export async function mySharing(): Promise<AiaicResult<MySharing>> {
  if (!herSession()) return { ok: false, problem: problem("sign_in_to_sell") };
  const r = await call<unknown>({ path: "/farmer/trade/sharing", as: "trade" });
  if (!r.ok) return r;
  return { ok: true, data: sharingForBrowser(r.data) };
}

/**
 * HER ONE PRESS (POST /farmer/trade/sharing, her own token, one key a press): her yes for one field with the version of
 * the notice she was shown and the language it was shown in, or her stop, which asks no version (stopping is as easy as
 * giving). Only AIAIC's answer says it is on or off.
 */
export async function shareMyField(
  key: string,
  body: {
    field: "name" | "photo";
    share: boolean;
    notice_version?: string | undefined;
    shown_in?: string | undefined;
  },
): Promise<AiaicResult<ShareAnswer>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<Record<string, unknown>>({
    path: "/farmer/trade/sharing",
    method: "POST",
    body,
    key,
    as: "trade",
  });
  if (!r.ok) return r;
  const a = r.data && typeof r.data === "object" ? r.data : {};
  const text = (v: unknown) => (typeof v === "string" && v ? v : null);
  return {
    ok: true,
    data: {
      shared: a["shared"] === true,
      since: text(a["since"]),
      ended_at: text(a["ended_at"]),
      notice_version: text(a["notice_version"]),
      unchanged: a["unchanged"] === true,
    },
  };
}

// ------------------------------------------------------------------ her photo of her lot (push 13, contract 17ah)

/**
 * HER PHOTO SENT WITH HER LOT, after "List it" (POST /farmer/trade/listings/{id}/photo, her own token, one key a press):
 * the photo her phone made smaller, as a multipart file named `photo.jpg` (a name her phone gave it may say who she is),
 * the same 12 MB bound as her plant photo's. Only AIAIC's answer says it is kept: under her photo consent, re-made by
 * AIAIC with no hidden details, never her original.
 */
export async function addListingPhoto(
  key: string,
  listingId: string,
  image: string,
): Promise<AiaicResult<LotPhotoAdded>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const bytes = readPhoto(image);
  if (bytes === "too_large") return { ok: false, problem: problem("photo_too_large") };
  if (bytes === "not_readable") return { ok: false, problem: problem("photo_not_readable") };
  const form = new FormData();
  form.append("photo", new Blob([bytes], { type: "image/jpeg" }), "photo.jpg");
  const r = await call<Record<string, unknown>>({
    path: `/farmer/trade/listings/${encodeURIComponent(listingId)}/photo`,
    method: "POST",
    form,
    key,
    as: "trade",
  });
  if (!r.ok) return r;
  const a = r.data && typeof r.data === "object" ? r.data : {};
  return {
    ok: true,
    data: {
      listing_id: typeof a["listing_id"] === "string" ? a["listing_id"] : listingId,
      photo: herPhotoOf(a["photo"]),
      replaced: a["replaced"] === true,
    },
  };
}

/** HER "REMOVE THIS PHOTO" (DELETE /farmer/trade/listings/{id}/photo): that lot's photo only; her consent stays. */
export async function removeListingPhoto(
  key: string,
  listingId: string,
): Promise<AiaicResult<{ removed: boolean }>> {
  const refused = await practiceFirst();
  if (refused) return { ok: false, problem: refused };
  const r = await call<Record<string, unknown>>({
    path: `/farmer/trade/listings/${encodeURIComponent(listingId)}/photo`,
    method: "DELETE",
    key,
    as: "trade",
  });
  if (!r.ok) return r;
  return { ok: true, data: { removed: r.data?.["removed"] === true } };
}
