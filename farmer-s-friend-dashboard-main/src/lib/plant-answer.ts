/**
 * HER PLANT CHECK'S ANSWER, READ (lane PL-ANN, 9 Dec 2026; the plan's C1a, C1c and E3; AIAIC_BACKEND_CONTRACT.md
 * section 44, "One photo, every check: mode=one", and section 3, "Rating an answer").
 *
 * Pure: no server, no browser, no dictionary. Her server reads AIAIC's answer with `readPlantAnswer` and returns only
 * what this file keeps; her phone keeps her last card through `keptPlantCard`, which drops on load whatever an older
 * card held that this file does not name (`raw`, `observations`, `requestId` among them). She sees the farmer's answer
 * and nothing else:
 * - `farmer_view`, every word AIAIC's, in her language. A Marathi or Hindi line holds no Latin letter (the contract),
 *   so a view with one, or a view of another language, or one whose field is not what the contract names, is not her
 *   card: one fixed sentence of her dictionaries is said instead (`unread`), as for an answer with no `farmer_view`.
 *   A card is never drawn in part, so a name never comes without what it is worth;
 * - of `chains`, each farmer's check's closed state and nothing more (her tiles): never a name, a confidence, a link's
 *   row, a disease block, `older_heads`, `withheld`, `numbers_read`, `reviewed_before` or `trace`;
 * - of `feedback`, the rows of the farmer's own heads (the name, the pest card, the wilting card, the gate's "not a
 *   plant"), each correction only with its words in her language; never `crop_disease_check`;
 * - a crisis: AIAIC's crisis words in her language, and its helplines' numbers;
 * - every failure a closed code (`PlantFail`), said by her dictionaries, never AIAIC's `detail`;
 * - each photo she shared, as her phone keeps it to take it back (`sharedPhotoOf`): the check's id, the answer she rated
 *   with it, the day and her account's mark; never the photo.
 */

export type PlantLang = "en" | "mr" | "hi";
const LANGS = ["en", "mr", "hi"] as const;

/** Every way a check ends with no card, each said by her dictionaries (`plant.fail.*`, `plant.notconnected.*`). */
export const PLANT_FAILS = [
  "not_set_up", // no plant service is set on her server, or AIAIC's plant check is off (today's card)
  "too_large", // over 12 MB: her phone's and her server's bound, or AIAIC's (413)
  "wrong_type", // a file AIAIC does not read as a photo (415)
  "not_readable", // a photo that could not be read (400, or her server could not read what her phone sent)
  "too_many", // AIAIC's limit of checks from one address (429)
  "unreachable", // no answer: not reached, past its time, a tunnel's page, or AIAIC's side failed (5xx)
  "refused", // any other refusal (a 422 among them)
  "unread", // no farmer_view, or one that is not hers to read (another language, a Latin letter, a broken field)
] as const;
export type PlantFail = (typeof PLANT_FAILS)[number];

/** The farmer's checks, in the order AIAIC sends them (`chains`); the operators' disease check is none of them. */
export const PLANT_CHECKS = ["crop", "pest", "wilting"] as const;
export type PlantCheckName = (typeof PLANT_CHECKS)[number];
const CHECK_STATES = ["recognised", "not_recognised", "not_available"] as const;
export type PlantCheckState = (typeof CHECK_STATES)[number];
/** A card's colour: amber or grey, never green ("no wilting seen" is no proof of health). */
export type PlantTone = "amber" | "grey";
const TONES = ["amber", "grey"] as const;

export type PlantCall = { text: string; phone: string | null };

/** One tile of the visual summary: a check, its closed state, and its card's tone. */
export type PlantTile = {
  check: PlantCheckName;
  state: PlantCheckState;
  cannot_tell: boolean;
  tone: PlantTone | null;
};

export type WiltingCard = {
  tone: PlantTone;
  title: string;
  headline: string;
  lines: string[];
  self_check: string | null;
  how_often: string | null;
  untested: string | null;
  uncalibrated: string | null;
  why_line: string | null;
  not_for_produce: string | null;
  people: PlantCall | null;
};

export type PestCard = {
  tone: PlantTone;
  title: string;
  headline: string;
  answered_by_text: string | null;
  lines: string[];
  how_often: string | null;
  uncalibrated: string | null;
};

/** AIAIC's `farmer_view`, read whole: only these keys, each as the contract names it, in her language. */
export type FarmerView = {
  lang: PlantLang;
  headline: string;
  answered_by_text: string | null;
  lines: string[];
  ask_which: { text: string; members: { key: string; name: string }[] } | null;
  not_recognised: boolean;
  not_recognised_next: string | null;
  wilting: WiltingCard | null;
  pest: PestCard | null;
  what_it_checks: string | null;
  uncalibrated: string | null;
  next_step: PlantCall | null;
};

/** What a farmer may rate (`feedback.rateable`): the name, the pest card, the wilting card, the gate's "not a plant". */
export const PLANT_HEADS = [
  "crop_identification",
  "pest_check",
  "wilting_check",
  "bioclip_species",
] as const;
export type PlantHead = (typeof PLANT_HEADS)[number];
/** The check of her card each head's answer is drawn in: the name (either crop head), the wilting card, the pest card. */
export const CHECK_OF_HEAD: Record<PlantHead, PlantCheckName> = {
  crop_identification: "crop",
  bioclip_species: "crop",
  wilting_check: "wilting",
  pest_check: "pest",
};
export type PlantRateRow = {
  head: PlantHead;
  /** AIAIC's own label of the answer shown: sent back as it came, never drawn. */
  label: string;
  /** `record_text`: what people said of this version of the check, in her language; null when none can be said. */
  record: string | null;
  /** The answer's own corrections that have words in her language (`correction_names`); never free text. */
  corrections: { key: string; name: string }[];
};
export type PlantRating = {
  checkId: string;
  rows: PlantRateRow[];
  /** AIAIC's own words beside the photo box (`consent_notice`) and their version; null: no box is shown. */
  notice: string | null;
  noticeVersion: string | null;
};

/** Photo-first's answer (`photo_first`): what "Correct" may do, decided by AIAIC. */
export type PlantPhotoFirst = {
  correct: "fill" | "ask" | "suggest" | "leave";
  fill: string | null;
  choices: string[];
  /** AIAIC read her picker's list (`list_sent`): `suggest` then says the crop is on none of its labels. */
  listSent: boolean;
  /** The button's answer only (push 3, lane LOC-ANN; contract section 46): AIAIC's line drawn beside every crop the
   *  button names (`produce_line`, code `plant.button.produce_line`), in her language; null when AIAIC sends none. */
  produceLine: string | null;
};
const CORRECT = ["fill", "ask", "suggest", "leave"] as const;

export type PlantHelpline = { phone: string; name: string | null };
/** AIAIC's crisis answer: its words in her language (null: her dictionaries' words are said), and its helplines. */
export type PlantCrisis = {
  answer: string | null;
  message: string | null;
  talkNow: string | null;
  also: string | null;
  privacyNote: string | null;
  helplines: PlantHelpline[];
};

/** Today's card (B-11): AIAIC's live service before its plant deploy reads `mode=bioclip` only. */
export type PlantToday = { uncalibrated: boolean; openModel: boolean };

export type PlantCard = {
  kind: "card";
  view: FarmerView;
  tiles: PlantTile[];
  rating: PlantRating | null;
  photoFirst: PlantPhotoFirst | null;
  today: PlantToday | null;
  /** Her photo box may be shown: she is signed in, and her token may go to the plant service's address. */
  canShare: boolean;
  fetchedAt: string;
};
export type PlantResult =
  | PlantCard
  | { kind: "crisis"; crisis: PlantCrisis; fetchedAt: string }
  | { kind: "failed"; fail: PlantFail; fetchedAt: string };

/** What AIAIC answered, as her server heard it: its status and its JSON (null when none), or why nothing came. */
export type PlantHeard = { status: number; body: unknown } | { fail: PlantFail };

// ------------------------------------------------------------------------------------------------ reading

/** A field that is not what the contract names, or not in her language: the whole card is not drawn. */
class NotHers extends Error {}

const LATIN = /[A-Za-z]/;
const MAX_TEXT = 4000;
const PHONE = /^\+?[0-9][0-9 -]{1,18}[0-9]$/;
const KEY = /^[a-z0-9_]{1,64}$/;
const CHECK_ID = /^[A-Za-z0-9-]{8,64}$/;
const VERSION = /^[A-Za-z0-9._-]{1,40}$/;

function record(v: unknown): Record<string, unknown> | null {
  return v !== null && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

function isOneOf<T extends string>(list: readonly T[], v: unknown): v is T {
  return typeof v === "string" && (list as readonly string[]).includes(v);
}

/** Her own key of a map AIAIC sent, never an inherited one. */
function own(o: Record<string, unknown> | null, key: string): unknown {
  return o && Object.hasOwn(o, key) ? o[key] : undefined;
}

/** A line she can read: a string in her language (on mr and hi, no Latin letter), or null; never anything else. */
function said(lang: PlantLang, v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s || s.length > MAX_TEXT) return null;
  if (lang !== "en" && LATIN.test(s)) return null;
  return s;
}

/** A line of the card: absent is null; present, it is hers or the card is not drawn. */
function line(lang: PlantLang, v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = said(lang, v);
  if (s === null) throw new NotHers();
  return s;
}

function must(lang: PlantLang, v: unknown): string {
  const s = line(lang, v);
  if (s === null) throw new NotHers();
  return s;
}

function lines(lang: PlantLang, v: unknown): string[] {
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v)) throw new NotHers();
  return v.map((x) => must(lang, x));
}

function phoneOf(v: unknown): string | null {
  return typeof v === "string" && PHONE.test(v.trim()) ? v.trim() : null;
}

function call(lang: PlantLang, v: unknown): PlantCall | null {
  if (v === null || v === undefined) return null;
  const o = record(v);
  if (!o) throw new NotHers();
  return { text: must(lang, o["text"]), phone: phoneOf(o["phone"]) };
}

function tone(v: unknown): PlantTone {
  if (!isOneOf(TONES, v)) throw new NotHers();
  return v;
}

function wiltingCard(lang: PlantLang, v: unknown): WiltingCard | null {
  if (v === null || v === undefined) return null;
  const o = record(v);
  if (!o) throw new NotHers();
  return {
    tone: tone(o["tone"]),
    title: must(lang, o["title"]),
    headline: must(lang, o["headline"]),
    lines: lines(lang, o["lines"]),
    self_check: line(lang, o["self_check"]),
    how_often: line(lang, o["how_often"]),
    untested: line(lang, o["untested"]),
    uncalibrated: line(lang, o["uncalibrated"]),
    why_line: line(lang, o["why_line"]),
    not_for_produce: line(lang, o["not_for_produce"]),
    people: call(lang, o["people"]),
  };
}

function pestCard(lang: PlantLang, v: unknown): PestCard | null {
  if (v === null || v === undefined) return null;
  const o = record(v);
  if (!o) throw new NotHers();
  return {
    tone: tone(o["tone"]),
    title: must(lang, o["title"]),
    headline: must(lang, o["headline"]),
    answered_by_text: line(lang, o["answered_by_text"]),
    lines: lines(lang, o["lines"]),
    how_often: line(lang, o["how_often"]),
    uncalibrated: line(lang, o["uncalibrated"]),
  };
}

function askWhich(lang: PlantLang, v: unknown): FarmerView["ask_which"] {
  if (v === null || v === undefined) return null;
  const o = record(v);
  const members = o?.["members"];
  if (!o || !Array.isArray(members) || !members.length) throw new NotHers();
  return {
    text: must(lang, o["text"]),
    members: members.map((m) => {
      const one = record(m);
      const key = one?.["key"];
      if (!one || typeof key !== "string" || !KEY.test(key)) throw new NotHers();
      return { key, name: must(lang, one["name"]) };
    }),
  };
}

/** `farmer_view` (mode=one), or a kept card's view: only the contract's keys, every line in her language. */
function farmerView(lang: PlantLang, v: unknown): FarmerView {
  const o = record(v);
  if (!o) throw new NotHers();
  if (o["lang"] !== undefined && o["lang"] !== lang) throw new NotHers();
  return {
    lang,
    headline: must(lang, o["headline"]),
    answered_by_text: line(lang, o["answered_by_text"]),
    lines: lines(lang, o["lines"]),
    ask_which: askWhich(lang, o["ask_which"]),
    not_recognised: o["not_recognised"] === true,
    not_recognised_next: line(lang, o["not_recognised_next"]),
    wilting: wiltingCard(lang, o["wilting"]),
    pest: pestCard(lang, o["pest"]),
    what_it_checks: line(lang, o["what_it_checks"]),
    uncalibrated: line(lang, o["uncalibrated"]),
    next_step: call(lang, o["next_step"]),
  };
}

/** Today's card (`mode=bioclip`'s `farmer_view`): its headline, lines, what it does not check, its call. */
function todaysView(lang: PlantLang, v: unknown): FarmerView {
  const o = record(v);
  if (!o) throw new NotHers();
  if (o["lang"] !== undefined && o["lang"] !== lang) throw new NotHers();
  return {
    lang,
    headline: must(lang, o["headline"]),
    answered_by_text: null,
    lines: lines(lang, o["lines"]),
    ask_which: null,
    not_recognised: false,
    not_recognised_next: null,
    wilting: null,
    pest: null,
    what_it_checks: line(lang, o["not_a_health_check"]),
    uncalibrated: null,
    next_step: call(lang, o["next_step"]),
  };
}

/** Her tiles: each farmer's check AIAIC sent, in its order, by its closed state; any other block is passed. */
function tiles(chains: unknown, view: FarmerView): PlantTile[] {
  const c = record(chains);
  if (!c) return [];
  const out: PlantTile[] = [];
  for (const [check, block] of Object.entries(c)) {
    if (!isOneOf(PLANT_CHECKS, check) || out.some((t) => t.check === check)) continue;
    const b = record(block);
    const state = b?.["status"];
    if (!b || !isOneOf(CHECK_STATES, state)) continue;
    out.push({
      check,
      state,
      cannot_tell: b["reason_code"] === "cannot_tell",
      tone:
        check === "pest"
          ? (view.pest?.tone ?? null)
          : check === "wilting"
            ? (view.wilting?.tone ?? null)
            : null,
    });
  }
  return out;
}

function ratingOf(lang: PlantLang, v: unknown): PlantRating | null {
  const fb = record(v);
  const checkId = fb?.["check_id"];
  if (!fb || typeof checkId !== "string" || !CHECK_ID.test(checkId)) return null;
  const rows: PlantRateRow[] = [];
  for (const r of Array.isArray(fb["rateable"]) ? fb["rateable"] : []) {
    const row = record(r);
    const head = row?.["head"];
    const label = row?.["label"];
    if (!row || !isOneOf(PLANT_HEADS, head) || rows.some((x) => x.head === head)) continue;
    if (typeof label !== "string" || !label || label.length > 80) continue;
    const names = record(row["correction_names"]);
    const corrections: { key: string; name: string }[] = [];
    for (const key of Array.isArray(row["corrections"]) ? row["corrections"] : []) {
      if (typeof key !== "string" || !key || key.length > 80 || key === label) continue;
      if (corrections.some((c) => c.key === key)) continue;
      const name = said(lang, own(names, key));
      if (name) corrections.push({ key, name });
    }
    rows.push({ head, label, record: said(lang, row["record_text"]), corrections });
  }
  if (!rows.length) return null;
  const notice = said(lang, fb["consent_notice"]);
  const version = fb["consent_notice_version"];
  const versionOk = typeof version === "string" && VERSION.test(version);
  return {
    checkId,
    rows,
    notice: notice && versionOk ? notice : null,
    noticeVersion: notice && versionOk ? version : null,
  };
}

function photoFirstOf(v: unknown): PlantPhotoFirst | null {
  const o = record(v);
  if (!o || !isOneOf(CORRECT, o["correct"])) return null;
  const label = (x: unknown) => typeof x === "string" && x.length > 0 && x.length <= 64;
  const fill = o["fill"];
  return {
    correct: o["correct"],
    fill: label(fill) ? (fill as string) : null,
    choices: Array.isArray(o["choices"]) ? (o["choices"].filter(label) as string[]) : [],
    listSent: o["list_sent"] === true,
    produceLine: produceLineOf(o["produce_line"]),
  };
}

/** AIAIC's produce line (`{code: "plant.button.produce_line", text}`): its text, only with that code. */
function produceLineOf(v: unknown): string | null {
  const o = record(v);
  const text = o?.["text"];
  return o?.["code"] === "plant.button.produce_line" && typeof text === "string" && text.trim()
    ? text
    : null;
}

/**
 * AIAIC's crisis words in her language: on English, its English; on Marathi or Hindi, its `labels` of that language,
 * each with no Latin letter. A word not hers is null, and her dictionaries' crisis words are said in its place. The
 * helplines in AIAIC's order, each with its number; its name only in her language (her card names the helplines it
 * knows by her own words).
 */
export function readCrisis(body: Record<string, unknown>, lang: PlantLang): PlantCrisis {
  const labels = record(body["labels"]);
  const local = lang !== "en" && labels?.["language"] === lang ? labels : null;
  const word = (key: string) =>
    lang === "en" ? said("en", body[key]) : local ? said(lang, local[key]) : null;
  const helplines: PlantHelpline[] = [];
  for (const h of Array.isArray(body["talk_to_someone"]) ? body["talk_to_someone"] : []) {
    const one = record(h);
    const phone = phoneOf(one?.["phone"]);
    if (!one || !phone || helplines.some((x) => x.phone === phone) || helplines.length >= 6)
      continue;
    helplines.push({
      phone,
      name: lang === "en" ? said("en", one["name"]) : said(lang, one["name_local"]),
    });
  }
  return {
    answer: word("answer"),
    message: word("message"),
    talkNow: local ? said(lang, local["talk_now"]) : null,
    also: word("also"),
    privacyNote: word("privacy_note"),
    helplines,
  };
}

/** The closed code of a status AIAIC refused a photo with; never its `detail`. */
function failOfStatus(status: number): PlantFail {
  if (status === 413) return "too_large";
  if (status === 415) return "wrong_type";
  if (status === 400) return "not_readable";
  if (status === 429) return "too_many";
  if (status >= 500) return "unreachable";
  return "refused";
}

export function failedResult(fail: PlantFail, fetchedAt: string): PlantResult {
  return { kind: "failed", fail, fetchedAt };
}

/**
 * B-11: a 422 whose `detail` names `mode` (AIAIC's live service before its plant deploy: "`mode` is `all` (default)
 * or `bioclip`."), and nothing else. Her server then asks once with `mode=bioclip`.
 */
export function namesMode(heard: PlantHeard): boolean {
  if ("fail" in heard || heard.status !== 422) return false;
  const detail = record(heard.body)?.["detail"];
  if (typeof detail === "string") return /\bmode\b/.test(detail);
  if (Array.isArray(detail))
    return detail.some((d) => {
      const loc = record(d)?.["loc"];
      return Array.isArray(loc) && loc.includes("mode");
    });
  return false;
}

/** AIAIC's answer to a photo, read: her card, a crisis, or a closed code. `today`: today's card (B-11). */
export function readPlantAnswer(
  heard: PlantHeard,
  lang: PlantLang,
  fetchedAt: string,
  how: { today: boolean; canShare: boolean },
): PlantResult {
  if ("fail" in heard) return failedResult(heard.fail, fetchedAt);
  const body = record(heard.body);
  // the distress path outranks everything: AIAIC's crisis card, whatever came with it
  if (body?.["distress"] === true)
    return { kind: "crisis", crisis: readCrisis(body, lang), fetchedAt };
  if (heard.status !== 200) return failedResult(failOfStatus(heard.status), fetchedAt);
  if (!body) return failedResult("unread", fetchedAt);
  if (body["configured"] === false) return failedResult("not_set_up", fetchedAt);
  try {
    const view = how.today
      ? todaysView(lang, body["farmer_view"])
      : farmerView(lang, body["farmer_view"]);
    return {
      kind: "card",
      view,
      tiles: how.today ? [] : tiles(body["chains"], view),
      // today's card is rated nowhere (it never was); a farmer's answer by what AIAIC lists for her
      rating: how.today ? null : ratingOf(lang, body["feedback"]),
      photoFirst: how.today ? null : photoFirstOf(body["photo_first"]),
      today: how.today
        ? {
            uncalibrated: body["uncalibrated"] === true,
            openModel: record(body["farmer_view"])?.["headline_from"] === "bioclip",
          }
        : null,
      canShare: how.canShare && !how.today,
      fetchedAt,
    };
  } catch (e) {
    if (e instanceof NotHers) return failedResult("unread", fetchedAt);
    throw e;
  }
}

/** Photo-first's switch, as `GET /aqiaic/plant/status?only=photo_first` says it: on only when `enabled` is true. */
export function photoFirstEnabled(heard: PlantHeard): boolean {
  if ("fail" in heard || heard.status !== 200) return false;
  return record(record(heard.body)?.["photo_first"])?.["enabled"] === true;
}

/** The button's crop step's switch, read as photo-first's (push 3, lane LOC-ANN): only AIAIC's `button_crop.enabled`
 *  true is on. */
export function buttonCropEnabled(heard: PlantHeard): boolean {
  if ("fail" in heard || heard.status !== 200) return false;
  return record(record(heard.body)?.["button_crop"])?.["enabled"] === true;
}

// ------------------------------------------------------------------------------------------------ her phone

/**
 * The card her phone keeps (her review page shows it): the card read again, its view by the same reader, nothing it
 * does not name. Never a crisis, a failure, the rating's check or the photo box. An older card (its `raw`, its
 * `observations`, its `requestId`) is none: null.
 */
export function keptPlantCard(x: unknown): PlantCard | null {
  const r = record(x);
  if (!r || r["kind"] !== "card") return null;
  const fetchedAt = r["fetchedAt"];
  const view = record(r["view"]);
  const lang = view?.["lang"];
  if (typeof fetchedAt !== "string" || fetchedAt.length > 40 || !isOneOf(LANGS, lang)) return null;
  try {
    const kept = farmerView(lang, view);
    const t = record(r["today"]);
    return {
      kind: "card",
      view: kept,
      tiles: (Array.isArray(r["tiles"]) ? r["tiles"] : []).flatMap((x): PlantTile[] => {
        const one = record(x);
        const check = one?.["check"];
        const state = one?.["state"];
        const tn = one?.["tone"];
        return one && isOneOf(PLANT_CHECKS, check) && isOneOf(CHECK_STATES, state)
          ? [
              {
                check,
                state,
                cannot_tell: one["cannot_tell"] === true,
                tone: isOneOf(TONES, tn) ? tn : null,
              },
            ]
          : [];
      }),
      rating: null,
      photoFirst: null,
      today: t
        ? { uncalibrated: t["uncalibrated"] === true, openModel: t["openModel"] === true }
        : null,
      canShare: false,
      fetchedAt,
    };
  } catch (e) {
    if (e instanceof NotHers) return null;
    throw e;
  }
}

// ------------------------------------------------------------------------------------------------ her rating

/** Every way a rating or a withdraw is refused, by groups her dictionaries say (`plant.rate.refused.*`). */
export const RATE_REFUSALS = [
  "expired",
  "sign_in",
  // a withdraw asked by nobody signed in, or by another account than the one that shared the photo
  "sign_in_back",
  "notice_changed",
  "photo",
  "another_account",
  "not_saved",
  "no_photo_kept",
  "other",
  "too_many",
  "unreachable",
] as const;
export type PlantRateRefusal = (typeof RATE_REFUSALS)[number];

/** AIAIC's closed `reason_code`s (plant/feedback.py REFUSAL_CODES, and `not_saved`), by the group she reads. */
const REFUSAL_OF = new Map<string, PlantRateRefusal>([
  ["no_such_check", "expired"],
  ["photo_needs_sign_in", "sign_in"],
  ["withdraw_needs_sign_in", "sign_in_back"],
  ["notice_changed", "notice_changed"],
  ["photo_without_consent", "photo"],
  ["photo_missing", "photo"],
  ["photo_too_large", "photo"],
  ["photo_not_the_one_checked", "photo"],
  ["photo_type", "photo"],
  ["photo_not_readable", "photo"],
  ["rated_by_another_account", "another_account"],
  ["not_saved", "not_saved"],
  ["no_photo_kept", "no_photo_kept"],
]);

export type PlantRated =
  | {
      kind: "saved";
      message: string | null;
      photoKept: boolean;
      /** Her photo kept: the mark of the account that shared it (`accountMark`), set by her server from her session. */
      keptFor?: string;
    }
  | { kind: "withdrawn"; message: string | null }
  | {
      kind: "refused";
      code: PlantRateRefusal;
      /** AIAIC's own sentence, when it is in her language; else her dictionaries say the code. */
      message: string | null;
      /** `notice_changed`: the words about sharing as they are now, and their version. */
      notice: { text: string; version: string } | null;
    }
  | { kind: "crisis"; crisis: PlantCrisis };

export function refusedRate(code: PlantRateRefusal): PlantRated {
  return { kind: "refused", code, message: null, notice: null };
}

/** AIAIC's answer to a rating (`what: "rate"`) or a withdraw (`"withdraw"`), read. */
export function readRated(
  heard: PlantHeard,
  lang: PlantLang,
  what: "rate" | "withdraw",
): PlantRated {
  if ("fail" in heard) return refusedRate(heard.fail === "too_many" ? "too_many" : "unreachable");
  const body = record(heard.body);
  if (body?.["distress"] === true) return { kind: "crisis", crisis: readCrisis(body, lang) };
  if (heard.status === 200 && body) {
    if (what === "rate" && body["saved"] === true)
      return {
        kind: "saved",
        message: said(lang, body["message"]),
        photoKept: body["photo_kept"] === true,
      };
    if (what === "withdraw" && body["withdrawn"] === true)
      return { kind: "withdrawn", message: said(lang, body["message"]) };
  }
  if (heard.status === 429) return refusedRate("too_many");
  const detail = record(body?.["detail"]);
  const reason = detail?.["reason_code"];
  const code: PlantRateRefusal =
    typeof reason === "string"
      ? (REFUSAL_OF.get(reason) ?? "other")
      : heard.status >= 500
        ? "unreachable"
        : "other";
  const text = said(lang, detail?.["message"]);
  const notice = said(lang, detail?.["consent_notice"]);
  const version = detail?.["consent_notice_version"];
  return {
    kind: "refused",
    code,
    message: text,
    notice:
      code === "notice_changed" && notice && typeof version === "string" && VERSION.test(version)
        ? { text: notice, version }
        : null,
  };
}

// ------------------------------------------------------------------------------------------------ her shared photos

/**
 * A PHOTO SHE SHARED, AS HER PHONE KEEPS IT (the one check's PLA-01, 9 Dec 2026): so that she can take it back after its
 * card has gone (AIAIC_BACKEND_CONTRACT.md section 3: "A client must hold the check_id of what it shared to offer this;
 * there is no route that lists a person's shared photos"). Only the account's mark (`accountMark`, a one-way digest of
 * the username, never the username), the check's id, the answer she rated with it and India's day: never the photo,
 * never a name. Offered back only to the account whose mark it carries.
 */
export type SharedPhoto = { who: string; checkId: string; head: PlantHead; day: string };
const MARK = /^[0-9a-f]{16}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A kept record read again: only its four fields, each as this file names it; anything else is none. */
export function sharedPhotoOf(x: unknown): SharedPhoto | null {
  const r = record(x);
  if (!r) return null;
  const { who, checkId, head, day } = r;
  if (typeof who !== "string" || !MARK.test(who)) return null;
  if (typeof checkId !== "string" || !CHECK_ID.test(checkId)) return null;
  if (!isOneOf(PLANT_HEADS, head)) return null;
  if (typeof day !== "string" || !DAY.test(day)) return null;
  return { who, checkId, head, day };
}
