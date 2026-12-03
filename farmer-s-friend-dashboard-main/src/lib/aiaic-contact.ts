/**
 * HER CONTACT CHOICE AFTER A SALE (lane A4, 3 Dec 2026; AIAIC's contract 17e and its design
 * `reports/payments_2026-10-22/CONTACT_PATH_DESIGN_2026-10-22.md` revision 2, sections 1, 2, 6 and 8.2-8.4; the owner's
 * Choice A of 17 Nov 2026, the contact path on, and his "Build it now" of 3 Dec 2026).
 *
 * After her sale binds her (an accepted offer), she chooses on THAT sale how the pickup and the payment are arranged, by
 * her own named press, after AIAIC's notice shown in full in her language: (A) `with_buyer`, she calls the buyer herself
 * (AIAIC shows her the buyer's business number and keeps no number of hers); (B) `aiaic_arranges`, an AIAIC person calls
 * her (she types her mobile number, it is shown back to her, and her press gives it to AIAIC for that sale only). Not
 * choosing is always possible; nothing is chosen for her and nothing is recommended. She stops sharing her number with
 * one press (AIAIC never refuses it) and reports the buyer by AIAIC's closed reasons only (no free text).
 *
 * HER NUMBER IS NEVER KEPT BY THIS APP: it lives in the card's own state while she types it and reads it back, travels
 * once in her press's request body (a POST server function: never a URL) through her server to AIAIC, and the box is
 * emptied when the answer comes. No storage, query cache, log, error message or recording holds it; AIAIC's answers
 * hold none (its write answers carry no number, hint or code; her records carry only its last two digits).
 *
 * This module holds AIAIC's closed lists, the two blocks of `GET /farmer/trade` as her pages read them (field by field
 * and typed, in her language only: `contactPathOf`, `herContactOf`, `contactNoticeOf`; her server applies them), AIAIC's
 * own order reference (`orderRef`, which fills the notice's `{ref}` slot and names her sale on its page: `pageRef`), her
 * number's check and read-back (`mobileDigits`, `grouped`), what her card says of a state (`contactStateParts`), from
 * AIAIC's answer only, and AIAIC's notices of what its team did on the sale (`teamNoticesFor`).
 */
import type { Notice } from "./aiaic-account";
import type { Lang } from "./i18n";

export const CONTACT_CHOICES = ["with_buyer", "aiaic_arranges"] as const;
export type ContactChoice = (typeof CONTACT_CHOICES)[number];
/** AIAIC's states of an order's contact (`contacts.state_of`; contract 17e). */
export const CONTACT_STATES = [
  "off",
  "none",
  "with_buyer",
  "aiaic_waiting",
  "aiaic_tried",
  "aiaic_talking",
  "aiaic_arranged",
  "aiaic_gave_up",
  "number_unreadable",
  "ended",
] as const;
/** A state AIAIC may add, which this app holds no words for, is `other` (said as such, never as its code). */
export type ContactState = (typeof CONTACT_STATES)[number] | "other";
/** Why an option is not offered (AIAIC's `WHY_NOT_OPTION`): the buyer's record and AIAIC's settings only, never hers. */
export const WHY_NOT_OPTION = [
  "path_off_here",
  "buyer_is_a_person",
  "buyer_has_no_business_phone",
  "buyer_shown_to_enough_farmers_today",
] as const;
/** Why she cannot choose on a sale now (AIAIC's `why_not_choose.code`). */
export const WHY_NOT_CHOOSE = [
  "order_closed",
  "contact_path_off",
  "contact_not_configured",
  "aiaic_not_offered",
] as const;
/** Why a share ended (AIAIC's `ended_why`; contract 17e). */
export const ENDED_WHY = [
  "she_stopped",
  "stopped_on_her_word",
  "report_stop",
  "switched",
  "trade_consent_withdrawn",
  "account_erased",
  "order_called_off",
  "buyer_number_removed",
  "sale_over",
  "time_limit",
  "account_unlinked",
  "number_unreadable",
] as const;
/** Her report's reasons: AIAIC's closed list, in its order (`contacts.REPORT_REASONS`). No free text exists. */
export const REPORT_REASONS = [
  "calls_too_often",
  "calls_about_other_things",
  "pressure_on_the_sale",
  "abuse_or_threat",
  "asked_for_otp_or_money",
  "buyer_not_answering",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
/** Every refusal of her three routes (contract 17e), each worded by her card (`aiaic.contact.refused.<code>`). */
export const CONTACT_REFUSALS = [
  "contact_path_off",
  "contact_not_configured",
  "with_buyer_not_offered",
  "aiaic_not_offered",
  "order_closed",
  "notice_changed",
  "phone_not_a_mobile_number",
  "number_required",
  "read_back_required",
  "no_number_for_this_choice",
  "number_on_a_rehearsal",
  "too_many_changes",
  "reason_not_for_this_choice",
  "order_not_found",
] as const;

export type ContactOption = { offered: boolean; why_not: string | null };

/** AIAIC's notice in HER language (its version covers all three): both parts, and the parts for listening. */
export type ContactNotice = {
  version: string;
  /** the language every text here is in (her page's, at the read): sent back as `shown_in` */
  lang: Lang;
  with_buyer: string;
  aiaic_arranges: string;
  parts: string[];
};

/** `contact_path` as her pages read it: AIAIC's own facts, in her language, nothing else. */
export type ContactPath = {
  offered: boolean;
  /** AIAIC's code when the path is not on for her real sales (`contact_path_off`, `contact_not_configured`) */
  why_not: string | null;
  lang: Lang;
  aiaic_line: string | null;
  line_days: string | null;
  line_hours: string | null;
  grievance: string | null;
  emergency: string | null;
  keep_days: number | null;
  max_days: number | null;
  notice: ContactNotice | null;
};

/** An order's `contact` as her pages read it (AIAIC's `view_for_her`), field by field. */
export type HerContact = {
  state: ContactState;
  choice: ContactChoice | null;
  /** a practice account's sale: AIAIC holds no number on it (said in her words, never AIAIC's English) */
  rehearsal: boolean;
  options: Record<ContactChoice, ContactOption>;
  /** her number's last two digits, never her number */
  her_number_hint: string | null;
  /** the four digits a real AIAIC caller says first ((B), while live) */
  call_code: string | null;
  /** the buyer's checked business number, only while her (A) is live */
  buyer_business_phone: string | null;
  given_at: string | null;
  last_call_at: string | null;
  pickup_on: string | null;
  ended_at: string | null;
  ended_why: string | null;
  /** how often AIAIC's staff looked at HER number; null when AIAIC sent no count (unknown, never 0) */
  seen_by_staff: { count: number; last_at: string | null } | null;
  can_choose: boolean;
  why_not_choose: string | null;
  can_stop: boolean;
  can_report: boolean;
};

/** AIAIC's answers to her three presses, field by field (none holds a number, a hint or a code). */
export type ContactChosen = {
  state: string;
  choice: ContactChoice | null;
  given_at: string | null;
};
export type ContactStopped = { stopped: boolean };
export type ContactReported = { report_kept: boolean; stopped_sharing: boolean };

// ------------------------------------------------------------------------------------------------ reading

/** AIAIC's mark for a setting that is not set (`contact_notice.UNSET`): read as none. */
const UNSET = "—";
const NOTICE_VERSION_RE = /^[a-z][a-z0-9]{1,7}-[0-9a-f]{12}$/;
const LINE_RE = /^\+?[0-9]{8,15}$/;
const EMERGENCY_RE = /^\+?[0-9]{3,15}$/;
const HINT_RE = /^[0-9]{2}$/;
const CALL_CODE_RE = /^[0-9]{4}$/;
/** AIAIC's `normalise_business_phone`: ten digits, never starting with 0 or 1. */
const BUYER_PHONE_RE = /^[2-9][0-9]{9}$/;
const CODE_RE = /^[a-z][a-z_]{2,40}$/;
const STAMP_RE = /^\d{4}-\d{2}-\d{2}/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

const objectOf = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
const stampOf = (v: unknown): string | null =>
  typeof v === "string" && STAMP_RE.test(v) ? v : null;
const countOf = (v: unknown): number | null =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000 ? v : null;
function inList<T extends string>(list: readonly T[], v: unknown): T | null {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : null;
}
/** A text AIAIC sends per language, in hers; none for AIAIC's unset mark. */
function saidIn(v: unknown, lang: Lang): string | null {
  const s = objectOf(v)[lang];
  return typeof s === "string" && s.trim() && s.trim() !== UNSET ? s : null;
}
/** A closed code from AIAIC's `{code, why}` (its English `why` stays on her server); an unknown code is `other`. */
function codeOf<T extends string>(list: readonly T[], v: unknown): T | "other" | null {
  const code = objectOf(v)["code"];
  if (typeof code !== "string" || !CODE_RE.test(code)) return null;
  return inList(list, code) ?? "other";
}

/** AIAIC's notice in her language: its version, both parts in full and the parts for listening; null when any of them
 * is missing or unreadable (her card then offers no choice: never a choice without the whole notice). */
export function contactNoticeOf(raw: unknown, lang: Lang): ContactNotice | null {
  const r = objectOf(raw);
  const version =
    typeof r["version"] === "string" && NOTICE_VERSION_RE.test(r["version"]) ? r["version"] : null;
  const a = saidIn(r["with_buyer"], lang);
  const b = saidIn(r["aiaic_arranges"], lang);
  const listed = objectOf(r["parts_for_listening"])[lang];
  const parts = Array.isArray(listed)
    ? listed.filter((p): p is string => typeof p === "string" && p.trim().length > 0)
    : [];
  if (!version || !a || !b || !parts.length) return null;
  return { version, lang, with_buyer: a, aiaic_arranges: b, parts };
}

/** `contact_path`, field by field, in her language (AIAIC's English `why` and the other languages stay on her server). */
export function contactPathOf(raw: unknown, lang: Lang): ContactPath | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const line = r["aiaic_line"];
  const emergency = r["emergency"];
  return {
    offered: r["offered"] === true,
    why_not: codeOf(["contact_path_off", "contact_not_configured"] as const, r["why_not"]),
    lang,
    aiaic_line: typeof line === "string" && LINE_RE.test(line) ? line : null,
    line_days: saidIn(r["line_days"], lang),
    line_hours: saidIn(r["line_hours"], lang),
    grievance: saidIn(r["grievance"], lang),
    emergency: typeof emergency === "string" && EMERGENCY_RE.test(emergency) ? emergency : null,
    keep_days: countOf(r["keep_days"]),
    max_days: countOf(r["max_days"]),
    notice: contactNoticeOf(r["notice"], lang),
  };
}

function optionOf(raw: unknown): ContactOption {
  const r = objectOf(raw);
  const offered = r["offered"] === true;
  return { offered, why_not: offered ? null : codeOf(WHY_NOT_OPTION, r["why_not"]) };
}

/** An order's `contact`, field by field (AIAIC's English `buyer_number_words` and `why` stay on her server). The buyer's
 * business number passes only while her (A) is live, as AIAIC sends it; her number's hint and her call code only under
 * (B). Null when AIAIC sends no block (an AIAIC without the contact path). */
export function herContactOf(raw: unknown): HerContact | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r["state"] !== "string") return null;
  const state: ContactState = inList(CONTACT_STATES, r["state"]) ?? "other";
  const choice = inList(CONTACT_CHOICES, r["choice"]);
  const options = objectOf(r["options"]);
  const seen = objectOf(r["seen_by_staff"]);
  const seenCount = countOf(seen["count"]);
  const hint = r["her_number_hint"];
  const code = r["call_code"];
  const phone = r["buyer_business_phone"];
  const pickup = r["pickup_on"];
  const ended = r["ended_why"];
  return {
    state,
    choice,
    rehearsal: r["rehearsal"] === true,
    options: {
      with_buyer: optionOf(options["with_buyer"]),
      aiaic_arranges: optionOf(options["aiaic_arranges"]),
    },
    her_number_hint:
      choice === "aiaic_arranges" && typeof hint === "string" && HINT_RE.test(hint) ? hint : null,
    call_code:
      choice === "aiaic_arranges" && typeof code === "string" && CALL_CODE_RE.test(code)
        ? code
        : null,
    buyer_business_phone:
      state === "with_buyer" &&
      choice === "with_buyer" &&
      typeof phone === "string" &&
      BUYER_PHONE_RE.test(phone)
        ? phone
        : null,
    given_at: stampOf(r["given_at"]),
    last_call_at: stampOf(r["last_call_at"]),
    pickup_on: typeof pickup === "string" && DAY_RE.test(pickup) ? pickup : null,
    ended_at: stampOf(r["ended_at"]),
    ended_why: state === "ended" ? (inList(ENDED_WHY, ended) ?? "other") : null,
    seen_by_staff:
      seenCount === null ? null : { count: seenCount, last_at: stampOf(seen["last_at"]) },
    can_choose: r["can_choose"] === true,
    why_not_choose: codeOf(WHY_NOT_CHOOSE, r["why_not_choose"]),
    can_stop: r["can_stop"] === true,
    can_report: r["can_report"] === true,
  };
}

// ------------------------------------------------------------------------------------------------ her number

/**
 * HER MOBILE NUMBER, CHECKED AS AIAIC CHECKS IT (`contacts.normalise_mobile`, contract 17e): spaces, hyphens and
 * brackets dropped, a leading +91, 91 (twelve digits) or 0 (eleven digits) dropped, then ten digits whose first is 6, 7, 8
 * or 9; else null (she is asked to check it, and nothing is sent). Never filled in from anything.
 */
export function mobileDigits(raw: string): string | null {
  let s = String(raw ?? "").replace(/[\s\-()]+/g, "");
  if (s.startsWith("+91")) s = s.slice(3);
  else if (s.length === 12 && s.startsWith("91")) s = s.slice(2);
  else if (s.length === 11 && s.startsWith("0")) s = s.slice(1);
  return /^[6-9][0-9]{9}$/.test(s) ? s : null;
}

/** Her ten digits shown back to her in two groups of five ("98765 43210", the design's read-back). */
export function grouped(digits: string): string {
  return `${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/**
 * AIAIC'S OWN REFERENCE FOR AN ORDER (`orderRef` in AIAIC's website and phone app, its re-audit's B4-05): the order id's
 * last 8 hex digits as a number, its last 8 decimal digits, in two groups of four ("9683 0349"), the digits AIAIC's staff
 * see on their dashboard. It fills the `{ref}` slot of AIAIC's notice (served unfilled: the slot is not part of its
 * version). Null for an id it cannot read.
 */
export function orderRef(id: string): string | null {
  const hex = /([0-9a-f]{8})$/i.exec(String(id ?? ""));
  if (!hex || !hex[1]) return null;
  const digits = String(parseInt(hex[1], 16) % 100_000_000).padStart(8, "0");
  return `${digits.slice(0, 4)} ${digits.slice(4)}`;
}

/** HER SALE'S REFERENCE ON ITS OWN PAGE (lane A4's fix round, the check's A4C-07): AIAIC's own (`orderRef`, as AIAIC's
 * website and phone app say an order since B4-05), the number AIAIC's notice names and AIAIC's staff see, so what a caller
 * or the notice quotes is found on her sale's page; an id it cannot read is said as it is. */
export function pageRef(orderId: string): string {
  return orderRef(orderId) ?? orderId;
}

/** AIAIC's notice for one order: its `{ref}` slot filled with AIAIC's reference, in the parts shown and the parts read
 * aloud alike (nothing else of AIAIC's words is changed). */
export function noticeForOrder(notice: ContactNotice, orderId: string): ContactNotice {
  const ref = orderRef(orderId) ?? UNSET;
  const fill = (s: string) => s.split("{ref}").join(ref);
  return {
    ...notice,
    with_buyer: fill(notice.with_buyer),
    aiaic_arranges: fill(notice.aiaic_arranges),
    parts: notice.parts.map(fill),
  };
}

// ------------------------------------------------------------------------------------------------ her words

/** A slot of a sentence: plain words, or a code (a number, a line, a day of AIAIC's) drawn as one, never translated. */
export type Slot = string | { code: string };
/** One sentence her card says: its key and its slots. */
export type Part = { key: string; vars: Record<string, Slot> };

const part = (key: string, vars: Record<string, Slot> = {}): Part => ({ key, vars });

/** India's day of a stamp of AIAIC's (UTC), as YYYY-MM-DD (India is UTC+5:30 all year). */
export function indiaDay(stamp: string | null | undefined): string {
  if (!stamp) return "";
  if (DAY_RE.test(stamp)) return stamp;
  const t = Date.parse(stamp);
  return Number.isNaN(t) ? "" : new Date(t + 330 * 60_000).toISOString().slice(0, 10);
}

/** A share's end, in her words (AIAIC's `ended_why`); a reason her app holds no words for is said generally. */
export function endedKey(why: string | null): string {
  switch (why) {
    case "she_stopped":
    case "stopped_on_her_word":
    case "report_stop":
      return "aiaic.contact.ended.stopped";
    case "order_called_off":
    case "sale_over":
    case "buyer_number_removed":
    case "number_unreadable":
      return `aiaic.contact.ended.${why}`;
    case "time_limit":
      return "aiaic.contact.ended.sale_over";
    default:
      return "aiaic.contact.ended.other";
  }
}

/** Whether her (B) is live, as AIAIC's state says it. */
export function aiaicLive(c: HerContact): boolean {
  return (
    c.choice === "aiaic_arranges" &&
    ["aiaic_waiting", "aiaic_tried", "aiaic_talking", "aiaic_arranged", "aiaic_gave_up"].includes(
      c.state,
    )
  );
}

/** AIAIC's count of its staff's looks at HER number on this sale, in her words: none, once (its day), or how many (the
 * last one's day). */
function seenPart(seen: { count: number; last_at: string | null }): Part {
  if (seen.count === 0) return part("aiaic.contact.seen.none");
  if (seen.count === 1) return part("aiaic.contact.seen.one", { day: indiaDay(seen.last_at) });
  return part("aiaic.contact.seen.many", { n: String(seen.count), day: indiaDay(seen.last_at) });
}

/**
 * WHETHER HER CARD SAYS AIAIC'S COUNT OF ITS STAFF'S LOOKS AT HER NUMBER (lane A4's fix round, the check's A4C-02; AIAIC's
 * notice (B): "your order shows how many times"; her privacy page: "each look recorded and counted on your sale's
 * screen"). AIAIC sends the count in every state; A LOOK IS NEVER HIDDEN: on a real sale every count above 0 is said, in
 * every state, and "not looked at" is said where her number is or was held: her (B) live, her (B)'s number unreadable, and
 * once a share ended (the moment she stopped, by her own press or with a report, is when she may most want to know).
 * Never on a practice sale (AIAIC keeps no number on it); a count AIAIC did not send is unknown, never 0, and unsaid.
 */
function seenSaid(c: HerContact): Part | null {
  const seen = c.seen_by_staff;
  if (!seen || c.rehearsal) return null;
  const held =
    aiaicLive(c) ||
    c.state === "ended" ||
    (c.state === "number_unreadable" && c.choice === "aiaic_arranges");
  return seen.count > 0 || held ? seenPart(seen) : null;
}

/**
 * WHAT HER CARD SAYS OF HER SALE'S CONTACT, FROM AIAIC'S ANSWER ONLY (the design's 8.2 and Appendix B.3): one sentence
 * per fact, each a key of her dictionaries with its slots; never a state worked out here, never a code on the screen.
 * A practice sale says AIAIC keeps no number on it, whatever its state (lane A4's fix round, the check's A4C-09). The
 * buyer's number, her number's last digits, her call code and AIAIC's line are codes (drawn as such by the card); the
 * staff's looks at her number close the lines wherever they are said (`seenSaid`).
 */
export function contactStateParts(c: HerContact, path: ContactPath | null): Part[] {
  const lines = stateLines(c, path);
  const seen = seenSaid(c);
  return seen ? [...lines, seen] : lines;
}

function stateLines(c: HerContact, path: ContactPath | null): Part[] {
  const hint: Slot = { code: c.her_number_hint ?? UNSET };
  switch (c.state) {
    case "off":
      return [
        part(
          c.options.with_buyer.why_not === "buyer_is_a_person" ||
            c.options.aiaic_arranges.why_not === "buyer_is_a_person"
            ? "aiaic.contact.why_not.buyer_is_a_person"
            : "aiaic.contact.state.off",
        ),
      ];
    case "none":
      return [part("aiaic.contact.state.none")];
    case "with_buyer":
      if (c.rehearsal) return [part("aiaic.contact.state.with_buyer_practice")];
      return [
        c.buyer_business_phone
          ? part("aiaic.contact.state.with_buyer", { phone: { code: c.buyer_business_phone } })
          : part("aiaic.contact.state.with_buyer_no_number"),
        part("aiaic.contact.buyer_keeps_it"),
      ];
    case "aiaic_waiting":
    case "aiaic_tried":
    case "aiaic_talking":
    case "aiaic_arranged":
    case "aiaic_gave_up": {
      if (c.rehearsal) return [part("aiaic.contact.state.aiaic_practice")];
      const out: Part[] = [];
      const called = indiaDay(c.last_call_at);
      if (c.state === "aiaic_waiting") {
        out.push(part("aiaic.contact.state.aiaic_waiting", { hint }));
        if (path?.aiaic_line && path.line_days && path.line_hours)
          out.push(
            part("aiaic.contact.line", {
              line: { code: path.aiaic_line },
              days: path.line_days,
              hours: path.line_hours,
            }),
          );
      } else if (c.state === "aiaic_tried")
        out.push(part("aiaic.contact.state.aiaic_tried", { day: called, hint }));
      else if (c.state === "aiaic_talking")
        out.push(part("aiaic.contact.state.aiaic_talking", { day: called }));
      else if (c.state === "aiaic_arranged")
        out.push(
          c.pickup_on
            ? part("aiaic.contact.state.aiaic_arranged", { day: c.pickup_on })
            : part("aiaic.contact.state.aiaic_arranged_no_day"),
        );
      else out.push(part("aiaic.contact.state.aiaic_gave_up", { hint }));
      if (c.call_code) out.push(part("aiaic.contact.call_code", { code: { code: c.call_code } }));
      return out;
    }
    case "number_unreadable":
      return [
        part(
          c.choice === "with_buyer"
            ? "aiaic.contact.state.number_unreadable.with_buyer"
            : "aiaic.contact.state.number_unreadable.aiaic_arranges",
        ),
      ];
    case "ended":
      // a practice sale held no number: never "you stopped sharing your number" nor "deletes it" there
      if (c.rehearsal) return [part("aiaic.contact.ended.practice")];
      return [part(endedKey(c.ended_why), { day: indiaDay(c.ended_at) })];
    default:
      return [part("aiaic.contact.state.other")];
  }
}

/** AIAIC'S NOTICES OF WHAT ITS TEAM DID ON THIS SALE'S CONTACT PATH, for her card (lane A4's fix round, the check's
 * A4C-06): every one AIAIC still lists (its newest 50 notices), read ones too and ones read with newer news of the sale
 * (her server keeps them as no news: `myNotices`), each once, the newest first. */
export function teamNoticesFor(notices: readonly Notice[] | undefined, orderId: string): Notice[] {
  const ids = new Set<number>();
  const at = (n: Notice) => Date.parse(n.at) || 0;
  return (notices ?? [])
    .filter((n) => n.kind === "trade_contact_action" && n.trade?.orderId === orderId)
    .filter((n) => {
      if (ids.has(n.id)) return false;
      ids.add(n.id);
      return true;
    })
    .sort((a, b) => at(b) - at(a) || b.id - a.id);
}

/** Whether her card offers "Report the buyer" on this sale: AIAIC's own word for it (`can_report`), read here, so a
 * screen reads no permission field itself (her money question keeps its own rule: `moneyCard`). */
export function reportOffered(c: HerContact): boolean {
  return c.can_report;
}

/** Whether a report reason is offered on her sale: AIAIC's closed list, "the buyer's number does not answer" only while
 * her (A) is live (AIAIC refuses it otherwise: `reason_not_for_this_choice`). */
export function reasonsFor(c: HerContact): ReportReason[] {
  return REPORT_REASONS.filter(
    (r) => r !== "buyer_not_answering" || (c.choice === "with_buyer" && c.state === "with_buyer"),
  );
}
