/**
 * HER LOCATION: WHAT AIAIC'S LOCATION ROUTES ANSWER, AND THE PURE RULES BOTH SIDES SHARE (push 3, lane LOC-ANN, 14 Dec
 * 2026; AIAIC's contract section 45; the legal read's RC-01, RC-02, RC-07, RC-10, RC-12, RC-32).
 *
 * Read by this app's server (`aiaic-trade.server.ts`, which sends the calls) and by its pages (`my-location.ts`, the
 * button on `/ask`, the transport card): nothing here asks anything or keeps anything.
 */
import type { Json } from "./aiaic-trade";
import type { PlantFail } from "./plant-answer";

/** The languages AIAIC's notice is served in. */
export type NoticeLang = "en" | "mr" | "hi";

/** RC-32's refusal by name: this server sends no point and no start to an address her sign-in may not go to. */
export const LOCATION_NEEDS_HTTPS = "aiaic_location_needs_https";

/** `GET /places/locate/status`'s `live_location`, field by field (null where AIAIC says none). */
export type LocateStatus = {
  enabled: boolean;
  why_not: string | null;
  decimals: number | null;
  rounding_m: number | null;
  coarse_m: number | null;
  kept_days: number | null;
  keep_enabled: boolean | null;
  notice_version: string | null;
};

/** The status when nothing may be asked (switched off, or RC-32's address rule). */
export const LOCATE_OFF: LocateStatus = {
  enabled: false,
  why_not: "live_location_off",
  decimals: null,
  rounding_m: null,
  coarse_m: null,
  kept_days: null,
  keep_enabled: null,
  notice_version: null,
};

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** AIAIC's status answer, kept to its fields: "enabled" only when AIAIC says `true` and names a notice version. */
export function locateStatusOf(raw: unknown): LocateStatus {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const l = r["live_location"] && typeof r["live_location"] === "object" ? r["live_location"] : {};
  const s = l as Record<string, unknown>;
  const version = typeof s["notice_version"] === "string" ? s["notice_version"] : null;
  const enabled = s["enabled"] === true && version !== null;
  return {
    enabled,
    why_not: enabled ? null : typeof s["why_not"] === "string" ? s["why_not"] : "live_location_off",
    decimals: num(s["decimals"]),
    rounding_m: num(s["rounding_m"]),
    coarse_m: num(s["coarse_m"]),
    kept_days: num(s["kept_days"]),
    keep_enabled: typeof s["keep_enabled"] === "boolean" ? s["keep_enabled"] : null,
    notice_version: version,
  };
}

/** A trip's start from her point now (rounded on her phone), as AIAIC's POST forms take it; no device id (her server
 *  names a guest by its X-AIAIC-Guest header, F-03). */
export type PointStart = {
  kind: "point";
  lat: number;
  lon: number;
  accuracy_m?: number | undefined;
  notice_version: string;
  lang: NoticeLang;
  purpose: "use_once" | "keep_phone";
};
/** A trip's start from her account's kept place (signed in). */
export type KeptStart = { kind: "kept" };
export type TripStart = PointStart | KeptStart;

/** Whose location a trip started from, as her page says it (F-04): this phone's, or her kept place. */
export type Whose = "phone" | "kept";
export const whoseOf = (start: TripStart | null | undefined, kept: boolean): Whose | null =>
  !start ? null : start.kind === "kept" || kept ? "kept" : "phone";

/** The fifteen refusals of AIAIC's location routes (her pages say each by what it means for her: her place's row
 *  "not available now", a point that could not be read, or her keep box again; AIAIC's own sentence is kept for the
 *  review page). */
export const LOCATE_REFUSALS = [
  "live_location_off",
  "notice_page_unknown",
  "device_id_needed",
  "purpose_unknown",
  "lang_unknown",
  "notice_changed",
  "point_not_valid",
  "location_record_unavailable",
  "too_many_locates",
  "location_keep_off",
  "farmers_only",
  "place_not_on_list",
  "point_far_from_district",
  "no_kept_location",
  "kept_needs_her_agreement",
] as const;

/** A name AIAIC sends beside a place: `en`, and `mr`/`hi` (its Latin name where no translation is held). */
export type PlaceNames = {
  en?: string;
  mr?: string;
  hi?: string;
  translated?: Record<string, boolean>;
};

export type LocateDistrict = { district_key: string; names?: PlaceNames; from?: string[] };
export type LocateTaluka = {
  district_key: string;
  taluka: string;
  taluka_key?: string;
  names?: PlaceNames;
  from?: string[];
  km?: number | null;
  located_by?: string;
};

/** `POST /places/locate`'s answer, kept to what her confirm step reads. */
export type LocateAnswer = {
  state: "maharashtra" | "madhya pradesh" | "outside" | string;
  state_from?: string | null;
  agree?: { district?: boolean | null; taluka?: boolean | null } | null;
  choices: { districts: LocateDistrict[]; talukas: LocateTaluka[] };
  preselected: {
    state: string;
    district_key: string;
    taluka?: string | null;
    taluka_key?: string | null;
  } | null;
  notes: { code: string; text: string }[];
  point?: { lat: number; lon: number; decimals?: number; rounding_m?: number } | null;
  /** The place services' attribution as their licences word it (shown as written, its link only when https). */
  attribution?: { text: string; url?: string; licence?: string }[];
  notice_version?: string;
  lang?: string;
};

const strOf = (v: unknown): string | undefined => (typeof v === "string" && v ? v : undefined);

/** AIAIC's answer, kept to its fields; null when it is not one. */
export function locateAnswerOf(raw: unknown): LocateAnswer | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const c = (r["choices"] && typeof r["choices"] === "object" ? r["choices"] : {}) as Record<
    string,
    unknown
  >;
  const districts = (Array.isArray(c["districts"]) ? c["districts"] : []).filter(
    (d): d is LocateDistrict =>
      Boolean(d) && typeof (d as LocateDistrict).district_key === "string",
  );
  const talukas = (Array.isArray(c["talukas"]) ? c["talukas"] : []).filter(
    (t): t is LocateTaluka =>
      Boolean(t) &&
      typeof (t as LocateTaluka).district_key === "string" &&
      typeof (t as LocateTaluka).taluka === "string",
  );
  const pre = r["preselected"];
  const notes = (Array.isArray(r["notes"]) ? r["notes"] : []).filter(
    (n): n is { code: string; text: string } =>
      Boolean(n) &&
      typeof (n as { code?: unknown }).code === "string" &&
      typeof (n as { text?: unknown }).text === "string",
  );
  return {
    state: typeof r["state"] === "string" ? r["state"] : "outside",
    state_from: typeof r["state_from"] === "string" ? r["state_from"] : null,
    agree: (r["agree"] as LocateAnswer["agree"]) ?? null,
    choices: { districts, talukas },
    preselected:
      pre &&
      typeof pre === "object" &&
      typeof (pre as { district_key?: unknown }).district_key === "string"
        ? (pre as LocateAnswer["preselected"])
        : null,
    notes,
    point: (r["point"] as LocateAnswer["point"]) ?? null,
    attribution: (Array.isArray(r["attribution"]) ? r["attribution"] : []).flatMap((a: unknown) => {
      const x = a && typeof a === "object" ? (a as Record<string, unknown>) : {};
      const text = strOf(x["text"]);
      const url = strOf(x["url"]);
      const licence = strOf(x["licence"]);
      return text ? [{ text, ...(url ? { url } : {}), ...(licence ? { licence } : {}) }] : [];
    }),
    ...(typeof r["notice_version"] === "string" ? { notice_version: r["notice_version"] } : {}),
    ...(typeof r["lang"] === "string" ? { lang: r["lang"] } : {}),
  };
}

/** Her app's two states, from AIAIC's state names; null outside both. */
export function estateOfLocate(state: string | null | undefined): "mh" | "mp" | null {
  const s = (state ?? "").toLowerCase();
  if (s === "maharashtra" || s === "mh") return "mh";
  if (s === "madhya pradesh" || s === "mp") return "mp";
  return null;
}

/** A place's name in her language from the names AIAIC sends (`fallback` when none). */
export function placeName(names: PlaceNames | undefined, lang: string, fallback: string): string {
  const n = names?.[lang as "en" | "mr" | "hi"];
  return typeof n === "string" && n.trim() ? n : fallback;
}

// ------------------------------------------------------------- the button's rows: why a part was not filled

/** Why the crop was not filled from the photo (each `aiaic.location.crop.<why>`). */
export type CropWhy =
  | "off"
  | "unreadable"
  | "too_large"
  | "not_sure"
  | "not_on_list"
  | "no_list"
  | "no_photo"
  | "myself";
/** Why her place was not found (each `aiaic.location.place.<why>`): the browser's four (`my-location.ts`), or AIAIC's. */
export type PlaceWhy =
  | "not_shared"
  | "cannot_ask"
  | "too_long"
  | "could_not_tell"
  | "outside"
  | "nothing_near"
  | "unavailable"
  | "not_sent"
  | "myself";

/** A plant check that ended without a card, as her crop's row says it. */
export const cropWhyOf = (fail: PlantFail): CropWhy =>
  fail === "too_large"
    ? "too_large"
    : fail === "not_readable" || fail === "wrong_type"
      ? "unreadable"
      : "off";

/** A refusal of `POST /places/locate`, as her place's row says it (AIAIC's own sentence is kept for the review page):
 *  RC-32's refusal is "not sent", a point AIAIC could not read is one her phone could not tell, any other "not available
 *  now". */
export const placeWhyOf = (code: string): PlaceWhy =>
  code === LOCATION_NEEDS_HTTPS
    ? "not_sent"
    : code === "point_not_valid"
      ? "could_not_tell"
      : "unavailable";

// ------------------------------------------------------------------------- AIAIC's notice, shown as served (RC-01)

/** The notice as served (`GET /places/locate/notice`): its layers are AIAIC's words, drawn as they come. */
export type LocationNotice = {
  notice_version: string;
  lang: string;
  native_check?: string;
  layers: Record<string, Json>;
  buttons?: Record<string, string>;
  labels?: Record<string, string>;
  english?: { layers?: Record<string, Json>; buttons?: Record<string, string> } | null;
  app_fills?: string[];
};

const SLOT = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;

function textsOf(v: unknown): string[] {
  if (typeof v === "string") return [v];
  if (Array.isArray(v)) return v.flatMap(textsOf);
  if (v && typeof v === "object") return Object.values(v).flatMap(textsOf);
  return [];
}

/** AIAIC's notice, kept only when it is one: its version, its layers, and every slot it names one this app fills (else
 *  it is treated as one that did not load: `{{` is never shown, RC-12). */
export function noticeOf(raw: unknown, fields: Record<string, string>): LocationNotice | null {
  if (!raw || typeof raw !== "object") return null;
  const n = raw as LocationNotice;
  if (
    typeof n.notice_version !== "string" ||
    !n.notice_version ||
    !n.layers ||
    typeof n.layers !== "object"
  )
    return null;
  const named = new Set(
    textsOf(n.layers)
      .concat(textsOf(n.english ?? {}))
      .flatMap((s) => [...s.matchAll(SLOT)].map((m) => m[1] ?? "")),
  );
  for (const k of named) if (typeof fields[k] !== "string" || !fields[k]) return null;
  return n;
}

/** The words of one served line split at its slots: each part a plain run of words, or a slot's name. */
export function slotParts(text: string): { text?: string; slot?: string }[] {
  return String(text || "")
    .split(/(\{\{\s*[A-Za-z0-9_]+\s*\}\})/g)
    .filter((p) => p !== "")
    .map((p) => {
      const m = /^\{\{\s*([A-Za-z0-9_]+)\s*\}\}$/.exec(p);
      return m?.[1] ? { slot: m[1] } : { text: p };
    });
}

/** The words LOC-ENGINE gives the notice's buttons, in each language (RC-11: her page uses exactly these). */
export const NOTICE_BUTTON_WORDS: Record<NoticeLang, Record<string, string>> = {
  en: {
    choose_myself: "I will choose myself",
    forget: "Forget my location",
    keep: "Keep my location",
    read_in_english: "Read it in English",
    use_my_location: "Use my location",
  },
  mr: {
    choose_myself: "मी स्वतः निवडेन",
    forget: "माझे ठिकाण विसरा",
    keep: "माझे ठिकाण ठेवा",
    read_in_english: "इंग्रजीत वाचा",
    use_my_location: "माझे ठिकाण वापरा",
  },
  hi: {
    choose_myself: "ख़ुद चुनें",
    forget: "मेरा स्थान भूल जाएँ",
    keep: "मेरा स्थान रखें",
    read_in_english: "अंग्रेज़ी में पढ़ें",
    use_my_location: "मेरा स्थान इस्तेमाल करें",
  },
};

// --------------------------------------------------------------------- her kept place on her account (signed in)

/** `GET /farmer/me/location`'s answer, kept to what her pages show (her point stays on her server's answer only to draw
 *  her own trips; it is never written to her phone by this app). */
export type KeptLocation = {
  state: string;
  district_key: string;
  district_names?: PlaceNames;
  taluka?: string | null;
  taluka_key?: string | null;
  taluka_names?: PlaceNames;
  kept_on?: string | null;
  last_used_on?: string | null;
  notice_version?: string | null;
  agree_again?: boolean;
  removed_after_unused_days?: number | null;
};
export type LocationConsent = {
  purpose: string;
  notice_version: string | null;
  shown_in: string | null;
  given_on: string | null;
  last_used_on: string | null;
  ended_on: string | null;
  ended_why: string | null;
};
export type MyLocation = { kept: KeptLocation | null; consents: LocationConsent[] };

/** Her kept place and her location agreements, field by field (her point is not carried to the page). */
export function myLocationOf(raw: unknown): MyLocation {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const k = r["kept_location"];
  let kept: KeptLocation | null = null;
  if (k && typeof k === "object" && typeof (k as KeptLocation).district_key === "string") {
    const x = k as KeptLocation;
    kept = {
      state: String(x.state ?? ""),
      district_key: x.district_key,
      ...(x.district_names ? { district_names: x.district_names } : {}),
      taluka: typeof x.taluka === "string" ? x.taluka : null,
      taluka_key: typeof x.taluka_key === "string" ? x.taluka_key : null,
      ...(x.taluka_names ? { taluka_names: x.taluka_names } : {}),
      kept_on: typeof x.kept_on === "string" ? x.kept_on : null,
      last_used_on: typeof x.last_used_on === "string" ? x.last_used_on : null,
      notice_version: typeof x.notice_version === "string" ? x.notice_version : null,
      agree_again: x.agree_again === true,
      removed_after_unused_days: num(x.removed_after_unused_days),
    };
  }
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  const consents = (Array.isArray(r["consents"]) ? r["consents"] : [])
    .filter((c): c is Record<string, unknown> => Boolean(c) && typeof c === "object")
    .map((c) => ({
      purpose: String(c["purpose"] ?? ""),
      notice_version: str(c["notice_version"]),
      shown_in: str(c["shown_in"]),
      given_on: str(c["given_on"]),
      last_used_on: str(c["last_used_on"]),
      ended_on: str(c["ended_on"]),
      ended_why: str(c["ended_why"]),
    }));
  return { kept, consents };
}
