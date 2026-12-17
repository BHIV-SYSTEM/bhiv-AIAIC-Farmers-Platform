/**
 * HER PLANT CHECK'S CALLS TO AIAIC (lane PL-ANN, 9 Dec 2026; the plan's C1a, C1c and E3; AIAIC_BACKEND_CONTRACT.md
 * section 44 and section 3, "Rating an answer"). Server only; every call through her one door (`outsideFetch`), with
 * its own time limit, and none shared (each is a write, or a read photo-first's switch answers alone).
 *
 * - THE CHECK: `POST {PLANT_BASE_URL}/analyze`, `mode=one` pinned here (the browser names no mode), never an
 *   `audience` (so crop disease reaches no farmer), `checks` only on photo-first's walk. Her photo goes without her
 *   account or the device id: the headers are `AIAIC_HEADERS` alone, `X-AIAIC-Channel: farmer_app` among them (G14).
 * - B-11: a 422 whose `detail` names `mode` (AIAIC's live service before its plant deploy) is asked again ONCE with
 *   `mode=bioclip`, and today's card is drawn; any other 422, and the second answer whatever it is, are not.
 * - THE DISTRESS PATH OUTRANKS EVERY LIMIT: her crop and state boxes go to AIAIC whole, whose crisis scan reads them
 *   before any bound of its own; a photo over her 12 MB bound (or one her server cannot read) is not sent, and her
 *   boxes, when one can hold her words (her crop, a state that is not a code), still go to AIAIC's crisis scan first.
 * - THE RATING AND THE WITHDRAW: her token, only from her httpOnly session (`herSession`), and only to the plant
 *   service at AIAIC's own address (the origin her token was given for, https or a private one); never from her phone.
 *   A photo is shared only when she ticked the box, signed in, with the notice's version, and it is the same photo. A
 *   photo kept comes back with the mark of the account that shared it (`keptFor`), and a withdraw asked under another
 *   account's mark is asked of nobody (the one check's PLA-01).
 * - PHOTO-FIRST'S SWITCH: `GET {PLANT_BASE_URL}/status?only=photo_first`; on only when AIAIC says `enabled: true`.
 */
import {
  AIAIC_HEADERS,
  isTunnelErrorBody,
  resolveBaseUrl,
  signInAllowed,
} from "./aiaic-base.server";
import { herSession, type HerSession } from "./aiaic-identity.server";
// the mark of an account her phone keeps a shared photo for (never the username itself)
import { accountMark } from "./aiaic-today";
import { isTimeout, outsideFetch } from "./outside-call.server";
// her bound on a photo, AIAIC's own 12 MB: the one her phone keeps too
import { MAX_PHOTO_BYTES } from "./photo-shrink";
import {
  buttonCropEnabled,
  failedResult,
  namesMode,
  photoFirstEnabled,
  readPlantAnswer,
  readRated,
  refusedRate,
  type PlantFail,
  type PlantHead,
  type PlantHeard,
  type PlantLang,
  type PlantRated,
  type PlantResult,
} from "./plant-answer";

/** Where the plant check is asked when `PLANT_BASE_URL` is not set: AIAIC's own site. */
export const PLANT_FALLBACK_BASE = "https://krishisampada.blackholeinfiverse.com/api/aqiaic/plant";

const CHECK_MS = 45_000; // a farmer's whole check has 40 s at most on AIAIC's side
const PHOTO_FIRST_MS = 20_000; // photo-first's check has a quarter of AIAIC's budget, 15 s by default
const SCAN_MS = 15_000; // a crisis scan of her boxes alone
const RATE_MS = 15_000;
const STATUS_MS = 10_000;
/** The two states' codes: a box holding one of them holds no words of hers, so no crisis scan is asked of it alone. */
const STATE_CODES = new Set(["mh", "mp"]);
/** AIAIC's bounds on `crops_listed`: each label 64 characters, the whole field 8,000. */
const LABEL_MAX = 64;
const CROPS_LISTED_MAX = 8000;

/** The plant service's address, or null when none can be read. */
export function plantBase(): string | null {
  const base = (process.env["PLANT_BASE_URL"] || PLANT_FALLBACK_BASE).replace(/\/+$/, "");
  try {
    const u = new URL(base);
    return u.protocol === "https:" || u.protocol === "http:" ? base : null;
  } catch {
    return null;
  }
}

/**
 * Her session, only when her token may go to the plant service: the service is at AIAIC's own origin (her token was
 * given there), and that address may carry a token (`signInAllowed`). Else null, and no photo box is shown.
 */
function sessionForPlant(base: string): HerSession | null {
  const s = herSession();
  if (!s || !signInAllowed(base)) return null;
  try {
    return new URL(base).origin === new URL(resolveBaseUrl().baseUrl).origin ? s : null;
  } catch {
    return null;
  }
}

/** Her photo's bytes (their own buffer, as a Blob takes them). */
export type PhotoBytes = Uint8Array<ArrayBuffer>;

/** The photo her phone sent: its bytes, or why there are none. */
export function readPhoto(image: string): PhotoBytes | "too_large" | "not_readable" {
  const base64 = image.startsWith("data:") ? image.slice(image.indexOf(",") + 1) : image;
  if (Math.floor((base64.length * 3) / 4) > MAX_PHOTO_BYTES + 2) return "too_large";
  if (!base64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return "not_readable";
  try {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return bytes.length > MAX_PHOTO_BYTES ? "too_large" : bytes;
  } catch {
    return "not_readable";
  }
}

function form(fields: [string, string][], photo?: { field: string; bytes: PhotoBytes }): FormData {
  const body = new FormData();
  for (const [k, v] of fields) body.append(k, v);
  // the file's name is ours: a name her phone gave it may say who she is
  if (photo) body.append(photo.field, new Blob([photo.bytes], { type: "image/jpeg" }), "plant.jpg");
  return body;
}

/** One call to the plant service, through her door. Her token only where a rating or a withdraw needs it. */
async function ask(
  url: string,
  how: { method: "GET" | "POST"; body?: FormData; limitMs: number; token?: string | null },
): Promise<PlantHeard> {
  let response: Response;
  try {
    response = await outsideFetch("plant", url, {
      method: how.method,
      headers: how.token
        ? { ...AIAIC_HEADERS, authorization: `Bearer ${how.token}` }
        : { ...AIAIC_HEADERS },
      ...(how.body ? { body: how.body } : {}),
      limitMs: how.limitMs,
    });
  } catch (error) {
    console.error(
      `[plant] ${new URL(url).pathname}: ${isTimeout(error) ? "past its time limit" : "not reached"}`,
    );
    return { fail: "unreachable" };
  }
  const text = await response.text();
  if (isTunnelErrorBody(text)) return { fail: "unreachable" };
  let body: unknown = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

export type PlantAsk = {
  /** The photo as her phone made it (a data URL or bare base64); null when her phone found it over 12 MB. */
  image: string | null;
  crop?: string | undefined;
  state?: string | undefined;
  lang: PlantLang;
  /** Photo-first's walk: the labels her crop picker lists for her district. */
  listed?: string[] | undefined;
  /** The button on her advice form (push 3, lane LOC-ANN; the owner's rule of 10 Dec 2026): the crop step on every press,
   *  `from_button=true`, with her confirmed district's list, or no list when her place was not found. */
  fromButton?: boolean | undefined;
};

/** Her photo checked: her card, AIAIC's crisis card, or a closed code. */
export async function checkPlant(input: PlantAsk): Promise<PlantResult> {
  const fetchedAt = new Date().toISOString();
  const base = plantBase();
  if (!base) return failedResult("not_set_up", fetchedAt);
  const firstStep = input.listed !== undefined || input.fromButton === true;
  // her typed boxes, whole: AIAIC's crisis scan reads them first (photo-first tells no crop: the walk a farmer gets)
  const boxes: [string, string][] = [];
  const crop = input.crop?.trim();
  const state = input.state?.trim().toLowerCase();
  if (crop && !firstStep) boxes.push(["crop", crop]);
  if (state) boxes.push(["state", state]);
  const asked: [string, string][] = [["mode", "one"], ["lang", input.lang], ...boxes];
  const photo = input.image === null ? "too_large" : readPhoto(input.image);
  if (typeof photo === "string") {
    // a box that can hold her words (her crop; a state that is not one of the two codes) is read by the scan first
    if (boxes.some(([name, value]) => name === "crop" || !STATE_CODES.has(value))) {
      const scan = await ask(`${base}/analyze`, {
        method: "POST",
        body: form(asked),
        limitMs: SCAN_MS,
      });
      const read = readPlantAnswer(scan, input.lang, fetchedAt, { today: false, canShare: false });
      if (read.kind === "crisis") return read;
    }
    return failedResult(photo satisfies PlantFail, fetchedAt);
  }
  if (firstStep) {
    asked.push(["checks", "crop"]);
    // the button's press (AIAIC's contract section 46): its own field, so AIAIC answers it behind `button_crop`'s
    // switch and never photo-first's; with no list when her place was not found (AIAIC then fills nothing)
    if (input.fromButton === true) asked.push(["from_button", "true"]);
    // her picker's labels as a JSON list (a label holding a comma is read whole), each within AIAIC's 64 characters; a
    // list over AIAIC's 8,000 is not sent, and AIAIC then only says the name and fills nothing (`suggest`)
    const listed = JSON.stringify(
      (input.listed ?? []).filter((label) => label.length > 0 && label.length <= LABEL_MAX),
    );
    if (input.listed !== undefined && listed.length <= CROPS_LISTED_MAX)
      asked.push(["crops_listed", listed]);
  }
  const canShare = !firstStep && sessionForPlant(base) !== null;
  const first = await ask(`${base}/analyze`, {
    method: "POST",
    body: form(asked, { field: "file", bytes: photo }),
    limitMs: firstStep ? PHOTO_FIRST_MS : CHECK_MS,
  });
  if (!firstStep && namesMode(first)) {
    // B-11: AIAIC's live service before its plant deploy knows no mode=one: today's card, asked once
    const today = await ask(`${base}/analyze`, {
      method: "POST",
      body: form([["mode", "bioclip"], ["lang", input.lang], ...boxes], {
        field: "file",
        bytes: photo,
      }),
      limitMs: CHECK_MS,
    });
    return readPlantAnswer(today, input.lang, fetchedAt, { today: true, canShare: false });
  }
  return readPlantAnswer(first, input.lang, fetchedAt, { today: false, canShare });
}

export type PlantRate = {
  checkId: string;
  head: PlantHead;
  verdict: "right" | "wrong" | "not_sure";
  /** Only with `wrong`: one of that answer's own corrections. */
  correctLabel?: string | undefined;
  /** She ticked the photo box (shown only signed in). */
  share: boolean;
  noticeVersion?: string | undefined;
  /** The same photo her phone checked, sent again only to be shared. */
  image?: string | null | undefined;
  lang: PlantLang;
  state?: string | undefined;
};

/** Her Right, Wrong or Not sure on one answer of her check. */
export async function ratePlant(input: PlantRate): Promise<PlantRated> {
  const base = plantBase();
  if (!base) return refusedRate("unreachable");
  const session = sessionForPlant(base);
  const fields: [string, string][] = [
    ["check_id", input.checkId],
    ["head", input.head],
    ["verdict", input.verdict],
    ["lang", input.lang],
  ];
  if (input.verdict === "wrong" && input.correctLabel)
    fields.push(["correct_label", input.correctLabel]);
  const state = input.state?.trim().toLowerCase();
  if (state) fields.push(["state", state]);
  let photo: PhotoBytes | null = null;
  if (input.share && session && input.noticeVersion && input.image) {
    const read = readPhoto(input.image);
    if (typeof read !== "string") {
      photo = read;
      fields.push(["share_photo", "true"], ["notice_version", input.noticeVersion]);
    }
  }
  const heard = await ask(`${base}/feedback`, {
    method: "POST",
    body: form(fields, photo ? { field: "photo", bytes: photo } : undefined),
    limitMs: RATE_MS,
    token: session?.token ?? null,
  });
  const rated = readRated(heard, input.lang, "rate");
  // her photo kept: the mark of the account that shared it, so her phone can offer it back to that account alone
  const mark = session ? accountMark(session.username) : null;
  return rated.kind === "saved" && rated.photoKept && mark ? { ...rated, keptFor: mark } : rated;
}

/**
 * Her shared photo taken back: signed in, as the account that shared it. `who`: the mark her phone keeps the photo
 * under; another account signed in now is asked nothing (AIAIC would answer it `no_photo_kept`, and her phone would then
 * forget a photo still kept for the account that shared it).
 */
export async function withdrawPlantPhoto(input: {
  checkId: string;
  lang: PlantLang;
  state?: string | undefined;
  who?: string | undefined;
}): Promise<PlantRated> {
  const base = plantBase();
  if (!base) return refusedRate("unreachable");
  const session = sessionForPlant(base);
  if (!session) return refusedRate("sign_in_back");
  if (input.who !== undefined && input.who !== accountMark(session.username))
    return refusedRate("sign_in_back");
  const fields: [string, string][] = [
    ["check_id", input.checkId],
    ["lang", input.lang],
  ];
  const state = input.state?.trim().toLowerCase();
  if (state) fields.push(["state", state]);
  const heard = await ask(`${base}/feedback/withdraw`, {
    method: "POST",
    body: form(fields),
    limitMs: RATE_MS,
    token: session.token,
  });
  return readRated(heard, input.lang, "withdraw");
}

/** The button's crop step's switch (push 3, lane LOC-ANN): true only while AIAIC says `button_crop.enabled` is true
 *  (`AIAIC_PLANT_BUTTON_CROP`); off, unread or unreachable, false. Read as photo-first's is, kept in no store. */
export async function buttonCropOn(): Promise<boolean> {
  const base = plantBase();
  if (!base) return false;
  return buttonCropEnabled(
    await ask(`${base}/status?only=button_crop`, { method: "GET", limitMs: STATUS_MS }),
  );
}

/** Photo-first's switch: true only while AIAIC says `photo_first.enabled` is true; off, unread or unreachable, false. */
export async function photoFirstOn(): Promise<boolean> {
  const base = plantBase();
  if (!base) return false;
  return photoFirstEnabled(
    await ask(`${base}/status?only=photo_first`, { method: "GET", limitMs: STATUS_MS }),
  );
}
