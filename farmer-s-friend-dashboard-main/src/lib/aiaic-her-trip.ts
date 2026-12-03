/**
 * HER TRIP, AS AIAIC SAYS IT (29 Nov 2026; lane A2b, item 1: her transport steps; AIAIC's DESIGN 2i, 2n.2, 2n.5, 2n.6,
 * 2n.10's requester view, 2n.13; its routes 20, 21, 22 and 31).
 *
 * AIAIC arranges a transporter for an order she delivers (its terms: `farmer_delivers`, or a group sale's
 * `collection_point`; an order the buyer collects is the buyer's to ask). Her trips come in `GET /farmer/trade`'s `trips`:
 * each trip she asked by her own view (its stage, places, day, AIAIC's estimate, the confirmed price and what it covers,
 * the payment as AIAIC's server says it can be made, the transporter once it said yes, what AIAIC's staff agreed, the
 * notes by code, her money beside it as facts), and a trip the buyer asked on one of her orders by the other side's view
 * only (`{trip_id, stage, asked_by, wanted_on}`).
 *
 * NOTHING HERE WORKS A STAGE, A PRICE, A PAYMENT OR A REFUSAL OUT: the stage is AIAIC's one rule (`stage {code, since,
 * waiting_on, sign}`, `trips.stage_of`), whether she can pay is AIAIC's (`payment.pay_possible`, `why_not_pay`), and each is
 * said in her words from its code; a code this app has no words for is said by a plain line of its own, never as the code.
 * What she can press follows the trip's stage alone, as the website's pages read the same routes (lane W-T2): her ask on
 * an open order she delivers with no live trip; "Pay" while AIAIC says she can; "I handed it over" at the pickup, once the
 * trip is paid; "Call it off" before the pickup (after the transporter's yes AIAIC's team decides it).
 *
 * HER LOT'S OWN TRIP (to a mandi, before any order; AIAIC's lane R7, built here by lane A3 on 3 Dec 2026): asked from her
 * open lot (a mandi from AIAIC's own list, the day); its card says it as AIAIC does; after the transporter's yes she may
 * say "It arrived" (AIAIC records the delivery once a pickup is recorded) or "a problem" on the road (`lotWordOffered`).
 */
import type { Json } from "./aiaic-trade";

/** AIAIC's trip stages, in its order of precedence (`trips.STAGES`), and their signs (`trips.SIGNS`). */
export const TRIP_STAGES = [
  "called_off",
  "problem",
  "delivered",
  "in_transit",
  "picked_up",
  "assigned",
  "confirmed",
  "requested",
] as const;
export type TripStageCode = (typeof TRIP_STAGES)[number];
export const TRIP_SIGNS = [
  "pause",
  "triangle",
  "box_with_a_tick",
  "road",
  "truck",
  "handshake",
  "tick_in_a_circle",
  "clipboard",
] as const;
export type TripSign = (typeof TRIP_SIGNS)[number];
/** Whom a stage waits on (`trips.STAGE_WAITING_ON`); null once called off. */
export const TRIP_WAITING_ON = ["team", "transporter", "requester"] as const;
/** Her own reasons for calling her trip off (`trips.REQUESTER_CALL_OFF`, route 31). */
export const TRIP_CALL_OFF_REASONS = [
  "not_needed_now",
  "found_my_own",
  "price_too_high",
  "other",
] as const;
export type TripCallOffReason = (typeof TRIP_CALL_OFF_REASONS)[number];
/** Where AIAIC's staff agree the pickup, and from where a price counts (`trips.POINTS`). */
export const TRIP_POINTS = [
  "her_farm",
  "her_village",
  "collection_point",
  "mandi",
  "other",
] as const;
/** A link's states as the trip's payment (`trips.PAYMENT_STATE`'s values, and `no_link`). */
export const TRIP_PAYMENT_STATES = [
  "no_link",
  "link_being_made",
  "link_created",
  "partially_paid",
  "paid",
  "link_expired",
  "link_cancelled",
  "link_refused",
  "link_not_known",
] as const;
/** The payment states in which the trip's link took money (`trips.LINK_TOOK_MONEY`). */
export const TRIP_MONEY_TAKEN = ["partially_paid", "paid"] as const;
/** The order states that take a trip (the order is open: AIAIC refuses a delivered or called-off order by name). */
export const TRIP_ORDER_OPEN = ["accepted", "in_fulfilment"] as const;
/** The handover terms that make the trip hers to ask (`trips._who_may_ask`). */
export const TRIP_HERS_TO_ASK = ["farmer_delivers", "collection_point"] as const;

export type TripStage = {
  code: TripStageCode | string;
  since: string | null;
  waiting_on: string | null;
  sign: string | null;
  late: boolean;
};
export type TripPlace = {
  kind: string | null;
  name: string | null;
  state: string | null;
  district: string | null;
  /** AIAIC's names of the district in each language (`district_names`), when it sends them. */
  names: { en: string | null; mr: string | null; hi: string | null } | null;
};
export type TripEstimate = { low_rs: number | null; high_rs: number | null };
export type TripLink = {
  short_url: string;
  amount_inr: number | null;
  expire_by: string | null;
  test_mode: boolean;
};
/** AIAIC's one sentence before her phone is typed (`trip_links.PHONE_NOTICE`): its version and its words. */
export type PhoneNotice = { version: string; en: string; mr: string; hi: string };
export type TripPayment = {
  state: string;
  link: TripLink | null;
  pay_possible: boolean;
  why_not_pay: string | null;
  phone_needed: boolean;
  phone_notice: PhoneNotice | null;
};
export type TripNote = { code: string; values: Record<string, Json> };
export type TripHerMoney = {
  holds_inr: number | null;
  sale_inr: number | null;
  price_inr: number | null;
  left_inr: number | null;
  price_above_share: boolean;
  share_pct: number | null;
};
/** One trip she asked, by her own view (AIAIC's `requester` reader), field by field. */
export type HerTrip = {
  trip_id: string;
  for: "order" | "lot";
  order_id: string | null;
  listing_id: string | null;
  crop: string;
  quantity_q: number | null;
  from: TripPlace;
  to: TripPlace;
  wanted_on: string | null;
  stage: TripStage;
  estimate: TripEstimate | null;
  estimate_why_not: string | null;
  price_inr: number | null;
  covers: { loading: string | null; tolls: string | null; from_point: string | null } | null;
  payment: TripPayment;
  transporter: { display_name: string; district: string | null } | null;
  arranged: { day: string | null; point: string | null; practice: boolean } | null;
  synthetic: boolean;
  notes: TripNote[];
  her_money: TripHerMoney | null;
};
/** A trip the buyer asked on one of her orders: its stage and its day, nothing more (AIAIC's `other_side` reader). It
 *  names no order, so no card of hers can place it: her app says one only as AIAIC's answer to her ask on that order
 *  (`asked_by_the_other_side`). */
export type OtherSideTrip = {
  trip_id: string;
  stage: TripStage;
  asked_by: string;
  wanted_on: string | null;
};

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const text = (v: unknown): string | null => (typeof v === "string" && v ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const TRIP_ID = /^trp_[0-9a-f]{20}$/;
const ORDER_ID = /^ord_[0-9a-f]{20}$/;
const LISTING_ID = /^lst_[0-9a-f]{20}$/;

function stageOf(raw: unknown): TripStage {
  const s = obj(raw);
  return {
    code: text(s["code"]) ?? "unknown",
    since: text(s["since"]),
    waiting_on: text(s["waiting_on"]),
    sign: text(s["sign"]),
    late: s["late"] === true,
  };
}

function placeOf(raw: unknown): TripPlace {
  const p = obj(raw);
  const n = obj(p["district_names"]);
  const names =
    Object.keys(n).length > 0 ? { en: text(n["en"]), mr: text(n["mr"]), hi: text(n["hi"]) } : null;
  return {
    kind: text(p["kind"]),
    name: text(p["name"]),
    state: text(p["state"]),
    district: text(p["district"]),
    names,
  };
}

function noticeOf(raw: unknown): PhoneNotice | null {
  const n = obj(raw);
  const w = obj(n["words"]);
  const version = text(n["version"]);
  const en = text(w["en"]);
  const mr = text(w["mr"]);
  const hi = text(w["hi"]);
  return version && en && mr && hi ? { version, en, mr, hi } : null;
}

function paymentOf(raw: unknown): TripPayment {
  const p = obj(raw);
  const l = obj(p["link"]);
  const url = text(l["short_url"]);
  const why = obj(p["why_not_pay"]);
  return {
    state: text(p["state"]) ?? "no_link",
    // only an https page is a link to open (AIAIC keeps only one it believed: an https page of Cashfree's)
    link:
      url && url.startsWith("https://")
        ? {
            short_url: url,
            amount_inr: num(l["amount_inr"]),
            expire_by: text(l["expire_by"]),
            test_mode: l["test_mode"] === true,
          }
        : null,
    pay_possible: p["pay_possible"] === true,
    why_not_pay: text(why["code"]),
    phone_needed: p["phone_needed"] === true,
    phone_notice: noticeOf(p["phone_notice"]),
  };
}

function notesOf(raw: unknown): TripNote[] {
  return (Array.isArray(raw) ? raw : [])
    .map((n) => obj(n))
    .filter((n) => typeof n["code"] === "string")
    .map((n) => {
      const values: Record<string, Json> = {};
      for (const [k, v] of Object.entries(obj(n["values"])))
        if (typeof v === "string" || typeof v === "number") values[k] = v;
      return { code: String(n["code"]), values };
    });
}

/** One trip of hers, field by field (only what her screens show leaves this server); null when it names no trip. */
export function herTripOf(raw: unknown): HerTrip | null {
  const t = obj(raw);
  const id = text(t["trip_id"]);
  if (!id || !TRIP_ID.test(id)) return null;
  const e = obj(t["estimate"]);
  const c = obj(t["covers"]);
  const tr = obj(t["transporter"]);
  const ar = obj(t["arranged"]);
  const m = obj(t["her_money"]);
  const order = text(t["order_id"]);
  const listing = text(t["listing_id"]);
  return {
    trip_id: id,
    for: t["for"] === "lot" ? "lot" : "order",
    order_id: order && ORDER_ID.test(order) ? order : null,
    listing_id: listing && LISTING_ID.test(listing) ? listing : null,
    crop: text(t["crop"]) ?? "",
    quantity_q: num(t["quantity_q"]),
    from: placeOf(t["from"]),
    to: placeOf(t["to"]),
    wanted_on: text(t["wanted_on"]),
    stage: stageOf(t["stage"]),
    estimate:
      Object.keys(e).length > 0 ? { low_rs: num(e["low_rs"]), high_rs: num(e["high_rs"]) } : null,
    estimate_why_not: text(t["estimate_why_not"]),
    price_inr: num(t["price_inr"]),
    covers:
      Object.keys(c).length > 0
        ? {
            loading: text(c["loading"]),
            tolls: text(c["tolls"]),
            from_point: text(c["from_point"]),
          }
        : null,
    payment: paymentOf(t["payment"]),
    transporter: text(tr["display_name"])
      ? { display_name: String(tr["display_name"]), district: text(tr["district"]) }
      : null,
    arranged:
      Object.keys(ar).length > 0
        ? { day: text(ar["day"]), point: text(ar["point"]), practice: ar["practice"] === true }
        : null,
    synthetic: t["synthetic"] === true,
    notes: notesOf(t["notes"]),
    her_money:
      Object.keys(m).length > 0
        ? {
            holds_inr: num(m["holds_inr"]),
            sale_inr: num(m["sale_inr"]),
            price_inr: num(m["price_inr"]),
            left_inr: num(m["left_inr"]),
            price_above_share: m["price_above_share"] === true,
            share_pct: num(m["share_pct"]),
          }
        : null,
  };
}

/** A trip by the other side's view (`{trip_id, stage, asked_by, wanted_on}`); null when it names no trip. */
export function otherSideOf(raw: unknown): OtherSideTrip | null {
  const t = obj(raw);
  const id = text(t["trip_id"]);
  if (!id || !TRIP_ID.test(id) || typeof t["asked_by"] !== "string") return null;
  return {
    trip_id: id,
    stage: stageOf(t["stage"]),
    asked_by: String(t["asked_by"]),
    wanted_on: text(t["wanted_on"]),
  };
}

/** HER OWN trips in AIAIC's answer (`trips`, newest first), each by her own view; a buyer's trip on one of her orders
 *  (the other side's view) is left out (see `OtherSideTrip`). When AIAIC sends none: none. */
export function herTripsOf(raw: unknown): HerTrip[] {
  const out: HerTrip[] = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    if (typeof obj(x)["asked_by"] === "string") continue;
    const trip = herTripOf(x);
    if (trip) out.push(trip);
  }
  return out;
}

// ------------------------------------------------------------------------------------------------ what she can do

/** Her trip for this order: the live one (not called off), else her newest (AIAIC lists the newest first). */
export function tripOfOrder(trips: readonly HerTrip[], orderId: string): HerTrip | null {
  const mine = trips.filter((t) => t.order_id === orderId);
  return mine.find((t) => t.stage.code !== "called_off") ?? mine[0] ?? null;
}

/** "Ask AIAIC for transport" is offered on an order she delivers (its terms), open, with no live trip of hers (AIAIC
 *  refuses the rest by name: a pickup recorded, a transporter the team gave the order, the days the owner set). */
export function askOffered(
  order: { order_id: string; terms_code: string | null; order_state: string },
  trips: readonly HerTrip[],
): boolean {
  if (!(TRIP_HERS_TO_ASK as readonly string[]).includes(order.terms_code ?? "")) return false;
  if (!(TRIP_ORDER_OPEN as readonly string[]).includes(order.order_state)) return false;
  const t = tripOfOrder(trips, order.order_id);
  return !t || t.stage.code === "called_off";
}

/** "Call it off" is offered by the trip's stage alone, before the pickup (never by its payment: route 31 takes it
 *  whatever was paid; after the transporter's yes AIAIC's team decides it). */
export function callOffOffered(trip: HerTrip): boolean {
  return ["requested", "confirmed", "assigned"].includes(trip.stage.code);
}

/** "I handed it over" AT THE PICKUP (DESIGN's farmer row, 2n.2): once her trip is paid (AIAIC's payment state `paid`; its
 *  stage then waits on the transporter, the pickup next), and on while the produce is picked up or on its way, never
 *  before payment nor on a trip AIAIC says cannot be paid (29 Nov 2026, the check's A2b-04). Her word confirms the pickup
 *  (AIAIC keeps it once, as her word). Her order's trip only: her lot's trip is lane R7's. */
export function handOverOffered(trip: HerTrip): boolean {
  if (trip.for !== "order") return false;
  if (trip.stage.code === "picked_up" || trip.stage.code === "in_transit") return true;
  return trip.stage.code === "assigned" && trip.payment.state === "paid";
}

/** HER WORD ON HER LOT'S TRIP (lane A3): "It arrived" and "a problem", once a transporter said yes and until the trip is
 *  delivered or called off (AIAIC refuses "It arrived" before the yes: `trip_not_accepted`). Her lot's trip only: on an
 *  order's trip they are the buyer's. */
export function lotWordOffered(trip: HerTrip): boolean {
  return trip.for === "lot" && ["assigned", "picked_up", "in_transit"].includes(trip.stage.code);
}

/** Her live lot's trip: not delivered and not called off (one trip carries a lot at a time). */
export function lotTripLive(trip: HerTrip): boolean {
  return trip.for === "lot" && !["delivered", "called_off"].includes(trip.stage.code);
}

/** The trip's link took money (`trips.LINK_TOOK_MONEY`). */
export function tripMoneyTaken(trip: HerTrip): boolean {
  return (TRIP_MONEY_TAKEN as readonly string[]).includes(trip.payment.state);
}

/** What her card offers to pay with, AS AIAIC'S SERVER SAYS IT: an open link (its own page at Cashfree), her press
 *  (her link is made at it; a real trip asks her phone after AIAIC's one sentence, a practice trip asks none), or
 *  nothing, with AIAIC's reason's code (`why_not_pay`; none once paid: the payment's own state says it). */
export type PayShown =
  | { kind: "link"; link: TripLink }
  | { kind: "press"; amount: number | null; phone: boolean; notice: PhoneNotice | null }
  | { kind: "none"; why: string | null };
export function payShown(trip: HerTrip): PayShown {
  const p = trip.payment;
  if (p.pay_possible) {
    if (p.link) return { kind: "link", link: p.link };
    return {
      kind: "press",
      amount: trip.price_inr,
      phone: p.phone_needed,
      notice: p.phone_needed ? p.phone_notice : null,
    };
  }
  if (tripMoneyTaken(trip) || trip.stage.code === "called_off") return { kind: "none", why: null };
  return { kind: "none", why: p.why_not_pay };
}

/** THE ONE LINE THAT SAYS WHAT HAPPENS NOW (lane AD's rule: what to do in a line; the rest behind "Why?"), from AIAIC's
 *  stage, whom it waits on, and its payment; with its values. */
export function doLine(trip: HerTrip): { key: string; values: Record<string, string | number> } {
  const st = trip.stage.code;
  const pay = payShown(trip);
  if (st === "called_off")
    return {
      key: tripMoneyTaken(trip) ? "aiaic.trip.do.called_off_paid" : "aiaic.trip.do.called_off",
      values: {},
    };
  if (st === "problem") return { key: "aiaic.trip.do.problem", values: {} };
  if (st === "delivered") return { key: "aiaic.trip.do.delivered", values: {} };
  if (st === "picked_up" || st === "in_transit")
    return { key: "aiaic.trip.do.on_the_way", values: {} };
  if (pay.kind === "link" || pay.kind === "press") return { key: "aiaic.trip.do.pay", values: {} };
  if (st === "assigned") {
    // 29 Nov 2026 (the check's A2b-04): "Paid" only for the paid state, and "the day agreed" only once AIAIC's staff
    // agreed one (`arranged.day`; DESIGN 2n.3 step 5: they arrange the day and the point after the payment)
    if (trip.payment.state === "paid")
      return {
        key: trip.arranged?.day ? "aiaic.trip.do.hand_over" : "aiaic.trip.do.paid_next",
        values: {},
      };
    if (trip.payment.state === "partially_paid")
      return { key: "aiaic.trip.do.part_paid", values: {} };
    // AIAIC says this trip cannot be paid (a practice trip on a production server, the owner's approvals, the server's
    // payment rules: `why_not_pay`, said in the line under it), so it stops after the transporter's yes
    if (pay.kind === "none" && pay.why) return { key: "aiaic.trip.do.stopped", values: {} };
    return { key: "aiaic.trip.do.team_after_yes", values: {} };
  }
  if (st === "confirmed")
    return {
      key:
        trip.stage.waiting_on === "transporter"
          ? "aiaic.trip.do.transporter_yes"
          : "aiaic.trip.do.team_transporter",
      values: {},
    };
  if (st === "requested") return { key: "aiaic.trip.do.team_price", values: {} };
  return { key: "aiaic.trip.do.other", values: {} };
}

/** India's calendar day `offset` days from today, as AIAIC reads `wanted_on` (YYYY-MM-DD). */
export function indiaDay(offset: number, now: Date = new Date()): string {
  const d = new Date(now.getTime() + offset * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** A key's words, or the plain line of its family for a code this app has no words for: never the code itself. */
export function tripWordsOr(
  t: (key: string, vars?: Record<string, string | number>) => string,
  key: string,
  other: string,
  vars?: Record<string, string | number>,
) {
  const said = t(key, vars);
  return said && said !== key ? said : t(other, vars);
}

/** The notes said outside "Why?" (each a warning before she pays or hands over); every other note is behind it (AIAIC's
 *  insurance line and "a vehicle of your own" are said on her ask, before she asks: DESIGN 2n.4, 2n.12). */
export const TRIP_NOTES_SHOWN = [
  "trip_price_above_share_of_sale",
  "transporter_takes_no_money_from_you",
] as const;
