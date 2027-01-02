/**
 * WHO RUNS ANNAPOORNA, as its six policy pages and its footer say it (24 Oct 2026).
 *
 * Every value here was given or confirmed by the owner on 24 Oct 2026 (the registered address is the detailed form
 * the owner gave that day). None is a placeholder or a sample: a value that changes is changed here, once, and every
 * page follows.
 *
 * The page texts (`src/content/policies/*.md`) name these values as `{{field}}`; `fillFields` fills them. AIAIC's
 * commission is not held here: it is the AIAIC server's own setting, read live from AIAIC's public
 * `GET /payments/pricing` and said by `commissionSentence`.
 */
import type { AiaicPricing } from "./aiaic-trade";

export const BUSINESS = {
  /** The legal name, as the Ministry of Corporate Affairs registers the LLP. */
  legalName: "BLACKHOLE INFIVERSE LLP",
  /** The LLP identification number (LLPIN). */
  llpin: "ACJ-4060",
  registeredAddress:
    "176/1410, Rd Number 3, near Hathi Circle, above Bright Connection, Motilal Nagar II, Goregaon West, Mumbai, Maharashtra 400104, India",
  supportEmail: "bh@blackholeinfiverse.com",
  /** As people read it, and as a phone dials it. */
  supportPhone: "+91 87790 92024",
  supportPhoneDial: "+918779092024",
  grievanceOfficerName: "Akash Sharma",
  grievanceOfficerEmail: "bh@blackholeinfiverse.com",
  /** The registered office's city: its courts hear disputes under the terms. */
  jurisdictionCity: "Mumbai",
  /** The day the page texts were last changed. */
  lastUpdated: "4 November 2026",
} as const;

/**
 * A PAGE WHOSE WORDS CHANGED SINCE (14 Nov 2026, India's day; AIAIC's audit AE4-03-V3): its own day, so the date at
 * the top of the other pages stays true. The privacy page names the officers of an organisation working with AIAIC
 * and the partners, and what each reads of her sale (its words also changed on 13 Nov, with what buyers see). 17 Nov
 * 2026: its device list names the sale she started and did not finish and the registration's boxes (AUD-ANN-F1);
 * the same day, its partners' line names the adhtiya (a commission agent at the mandi), the partner kind AIAIC added
 * that day, and when an adhtiya sees the buyer (AIAIC's adhtiya re-check RCK-02). 18 Nov 2026: its officers' item says
 * AIAIC's officers' rule as AIAIC now words it ("the payment route", without its timing), and its lines of the earlier
 * provider's payout form go with the form (D-294). 29 Nov 2026 (lane A2b's fix round, the check's A2b-02): its screens'
 * line says a phone number is asked only to pay for a real trip, and its Selling part says her trip: her phone typed once
 * at Pay and given to Cashfree through AIAIC for that payment, kept by neither app, and what the transporter sees.
 * 3 Dec 2026 (lane A3's fix round, the check's A3C-09): its Selling part says her lot's own trip (the lot, the mandi or
 * WDRA-registered warehouse, the day, her "It arrived" and a problem on the road), her "It reached me" kept as her own
 * word, never checked and moving no money, and the version of the listing sentence kept with each lot.
 * 14 Dec 2026 (push 3, lane LOC-ANN, LA-PRIVACY; AIAIC's location notice v2, part C, word for word): its "Your location"
 * section, Geoapify in the European Union with her rounded location, the trip map's OpenStreetMap pictures, the place
 * kept only on this phone in its device list, OpenStreetMap in its sharing list; under "Your rights" the Board's day
 * (the legal read's RC-17), the one month, the identifier a request names and nomination (RC-18).
 * 17 Dec 2026, push 3's own day (its audit's fix round, AUD-12, the owner's default of 14 Dec): her searches are kept
 * only while she is signed in, none while nobody is, so the Help tab's "Forget this phone's questions" no longer
 * names them.
 * 1 Jan 2027, push 13's day (her crop photo with her lot, with her yes; the photo carried for her sale in the tab's
 * memory; her "Not now" kept 30 days on her phone): the words are drafts marked for the lawyer in the page's own text (an
 * HTML comment, which never reaches the page); move this day to the push's real day if it is merged later.
 * 2 Jan 2027: moved to push 13's real day, India's day these words went live (her PR #37, after AIAIC's deploy).
 */
export const PAGE_UPDATED = { privacy: "2 January 2027" } as const;

/** Krishi Sampada (AIAIC), where real sales and their payments are made. Its home page links all its own policies. */
export const AIAIC_SITE_URL = "https://krishisampada.blackholeinfiverse.com/";

/** The fields the page texts may name, as `{{field}}`. */
export type PolicyField =
  | "operator_name"
  | "registered_address"
  | "support_email"
  | "support_phone"
  | "grievance_officer_name"
  | "grievance_officer_email"
  | "jurisdiction_city"
  | "last_updated"
  | "commission_sentence";

/** Each field's value, in the pages' own markdown (an e-mail or a phone number is a link). */
const FIELDS: Record<Exclude<PolicyField, "commission_sentence">, string> = {
  operator_name: `${BUSINESS.legalName} (LLPIN ${BUSINESS.llpin})`,
  registered_address: BUSINESS.registeredAddress,
  support_email: `[${BUSINESS.supportEmail}](mailto:${BUSINESS.supportEmail})`,
  support_phone: `[${BUSINESS.supportPhone}](tel:${BUSINESS.supportPhoneDial})`,
  grievance_officer_name: BUSINESS.grievanceOfficerName,
  grievance_officer_email: `[${BUSINESS.grievanceOfficerEmail}](mailto:${BUSINESS.grievanceOfficerEmail})`,
  jurisdiction_city: BUSINESS.jurisdictionCity,
  last_updated: BUSINESS.lastUpdated,
};

/**
 * THE SLOTS AIAIC'S LOCATION NOTICE NAMES FOR THIS APP (push 3, lane LOC-ANN; the notice's `app_fills`; the legal read's
 * RC-12): the operator's name and address and the grievance officer's name and email as this app's own pages fill them
 * (one place for them), and this app's privacy page as a link in her words (`privacyWords`).
 */
export function noticeFields(privacyWords: string): Record<string, string> {
  return {
    operator_name: FIELDS.operator_name,
    registered_address: FIELDS.registered_address,
    grievance_officer_name: FIELDS.grievance_officer_name,
    grievance_officer_email: FIELDS.grievance_officer_email,
    privacy_link: `[${privacyWords}](/privacy)`,
  };
}

/**
 * A page text with its `{{field}}`s filled. `commission_sentence` is given by the page that names it (the pricing
 * page, from AIAIC's live setting). A field with no value is left as written, so a missing value shows on the page
 * instead of silently dropping words.
 */
export function fillFields(text: string, given: Partial<Record<PolicyField, string>> = {}): string {
  return text.replace(/\{\{([a-z_]+)\}\}/g, (whole, name: string) => {
    const value =
      given[name as PolicyField] ?? (FIELDS as Partial<Record<string, string>>)[name] ?? null;
    return value ?? whole;
  });
}

/** Where the reading of AIAIC's pricing stands. */
export type PricingRead =
  { status: "loading" } | { status: "failed" } | { status: "read"; pricing: AiaicPricing };

function percentWords(percent: number | null, bps: number | null): string | null {
  const p = percent ?? (bps === null ? null : bps / 100);
  if (p === null || !Number.isFinite(p)) return null;
  return `${Number(p.toFixed(2))}%`;
}

/** Said when AIAIC's setting could not be read: when a commission is fixed and where it is shown, never a rate. */
const NOT_READ =
  "AIAIC's current commission could not be read from Krishi Sampada (AIAIC) just now. Any commission is " +
  "fixed when AIAIC makes the payment link, and is shown in the order's amounts before the buyer pays.";

/**
 * The pricing page's `{{commission_sentence}}`: one whole sentence (or two), ending with a full stop, true of AIAIC's
 * setting as its server says it now. While it is being read, or when it cannot be read (an AIAIC server without
 * `GET /payments/pricing`), the sentence says so and says when a commission is fixed and shown; it
 * never guesses a rate.
 */
export function commissionSentence(read: PricingRead): string {
  if (read.status === "loading")
    return "Reading AIAIC's current commission from Krishi Sampada (AIAIC)…";
  if (read.status === "failed") return NOT_READ;
  const c = read.pricing.commission;
  // AIAIC collects, then pays (its own `model`; every Cashfree link since 4 Nov 2026): it then makes no link at all
  if (!c.valid && read.pricing.model === "collect_then_pay")
    return "AIAIC's commission setting is being corrected; until it is, Krishi Sampada (AIAIC) makes no payment link.";
  if (!c.valid)
    return (
      "AIAIC's commission setting is being corrected; until it is, Krishi Sampada (AIAIC) makes no payment " +
      "link that carries a farmer's share."
    );
  // none set: AIAIC's model and today's rate (the owner, 24 Oct 2026: it does not charge one now, but it will)
  if (!c.set)
    return (
      "AIAIC charges a commission on produce sold through it. Its rate, and who pays it, are shown here and on " +
      "every payment before anyone pays. At present the rate is 0%: no commission is charged."
    );
  const rate = percentWords(c.percent, c.bps);
  if (rate === null) return NOT_READ;
  const base = `AIAIC's commission is ${rate} of the agreed price (rounded down to the paisa)`;
  if (c.payer === "buyer")
    return `${base}, paid by the buyer on top of the price, so the farmer receives their full agreed price.`;
  if (c.payer === "farmer")
    return `${base}, taken out of the farmer's share: they receive the agreed price less the commission.`;
  if (c.payer === "split")
    return `${base}, shared between the buyer and the farmer: half is added to what the buyer pays and half is taken out of the farmer's share.`;
  return `${base}. Who pays it is shown on the Pricing Details page of Krishi Sampada (AIAIC).`;
}
