/**
 * Small localStorage helpers. All of these are browser-only and must be called
 * from an effect or an event handler, never during render or SSR.
 */
import { dayOf } from "./aiaic-trade";
import type { ServiceResult } from "./aiaic-types";
import { keptPlantCard, sharedPhotoOf, type PlantCard, type SharedPhoto } from "./plant-answer";

const FARM_KEY = "aiaic.farm";
const CACHE_PREFIX = "aiaic.cache.";
const FEEDBACK_KEY = "aiaic.feedback";

export type SavedFarm = {
  region?: string;
  crop?: string;
  mandi?: string;
  land?: string;
  services?: string;
  state?: string;
  /** The taluka, and the district it is a taluka of: used only while that district is still this farm's. */
  taluka?: string;
  talukaOf?: string;
  /** The quintals the storage page last used, as text; "example" when the step was skipped. */
  storeQuantity?: string;
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadFarm(): SavedFarm | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(FARM_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as SavedFarm;
  } catch {
    return null;
  }
}

/** Two names of one district, whatever their case. */
export const sameName = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/**
 * What a save leaves as it was. Every page saves the whole farm as it knows it, and only the storage page knows the taluka
 * and the quantity, so those stay unless a save names them; and the state stays with its own district, so a link that
 * names no state never turns a Madhya Pradesh farm into a Maharashtra one.
 */
export function farmKept(before: SavedFarm | null, farm: SavedFarm): SavedFarm {
  if (!before) return farm;
  const { taluka, talukaOf, storeQuantity, state } = before;
  return {
    ...(taluka ? { taluka } : {}),
    ...(talukaOf ? { talukaOf } : {}),
    ...(storeQuantity ? { storeQuantity } : {}),
    ...(state && sameName(before.region, farm.region) ? { state } : {}),
    ...farm,
  };
}

export function saveFarm(farm: SavedFarm): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(FARM_KEY, JSON.stringify(farmKept(loadFarm(), farm)));
  } catch {
    /* storage full or blocked — the app still works, just without memory */
  }
}

/** A value of the saved farm a list no longer holds goes: words left by an older page do not stay on a phone a family may share. */
export function forgetFarmValues(keys: readonly (keyof SavedFarm)[]): void {
  if (!canUseStorage()) return;
  const saved = loadFarm();
  if (!saved) return;
  const left = { ...saved };
  for (const key of keys) delete left[key];
  try {
    window.localStorage.setItem(FARM_KEY, JSON.stringify(left));
  } catch {
    /* storage full or blocked */
  }
}

export function clearFarm(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(FARM_KEY);
  } catch {
    /* ignore */
  }
}

export type CachedAdvice = { savedAt: string; results: ServiceResult[] };

export function loadCachedAdvice(key: string): CachedAdvice | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Array.isArray((parsed as CachedAdvice).results) ||
      typeof (parsed as CachedAdvice).savedAt !== "string"
    ) {
      return null;
    }
    return parsed as CachedAdvice;
  } catch {
    return null;
  }
}

export function saveCachedAdvice(key: string, results: ServiceResult[]): void {
  if (!canUseStorage()) return;
  // Only worth keeping if at least one service actually answered.
  if (!results.some((r) => r.ok && r.items.length > 0)) return;
  try {
    const payload: CachedAdvice = { savedAt: new Date().toISOString(), results };
    window.localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export type FeedbackEntry = {
  at: string;
  service: string;
  decisionId?: string;
  useful: boolean;
};

export function saveFeedback(entry: FeedbackEntry): void {
  if (!canUseStorage()) return;
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    const list: FeedbackEntry[] = raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
    list.push(entry);
    window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(list.slice(-200)));
  } catch {
    /* ignore */
  }
}

export function loadFeedback(): FeedbackEntry[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as FeedbackEntry[]) : [];
  } catch {
    return [];
  }
}

const PLANT_KEY = "aiaic.plant";

/**
 * Her last plant card, kept so her review page can show it too (lane PL-ANN, 9 Dec 2026): only the card she was shown,
 * read again by `keptPlantCard` (never a crisis, a failure, the rating's check or the photo box).
 */
export function savePlantResult(result: unknown): void {
  if (!canUseStorage()) return;
  const card = keptPlantCard(result);
  if (!card) return;
  try {
    window.localStorage.setItem(PLANT_KEY, JSON.stringify(card));
  } catch {
    /* ignore */
  }
}

/**
 * Her last plant card, read again on load: what an older card held that `keptPlantCard` does not name (its `raw`,
 * its `observations`) goes from her phone, and a card it cannot read goes whole.
 */
export function loadPlantResult(): PlantCard | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(PLANT_KEY);
    if (!raw) return null;
    let card: PlantCard | null = null;
    try {
      card = keptPlantCard(JSON.parse(raw));
    } catch {
      card = null;
    }
    if (!card) window.localStorage.removeItem(PLANT_KEY);
    else if (JSON.stringify(card) !== raw)
      window.localStorage.setItem(PLANT_KEY, JSON.stringify(card));
    return card;
  } catch {
    return null;
  }
}

const SHARED_KEY = "aiaic.plant.shared";
/** At most this many shared photos are kept on her phone, the newest first. */
const SHARED_MAX = 200;

/**
 * THE PHOTOS SHE SHARED, AS HER PHONE KEEPS THEM (the one check's PLA-01, 9 Dec 2026), so that "Take my photo back" is
 * offered at the start of her plant check after its card has gone: for each, only the account's mark, the check's id, the
 * answer she rated with it and India's day (`SharedPhoto`; never the photo, never a name). One per check (AIAIC keeps one
 * photo of a check). Kept through a sign-out (the photo stays kept for her account), offered only to the account whose
 * mark it carries, forgotten once AIAIC says it is taken back or holds no photo of hers for that check, and when she
 * erases her account here. Read again on every load: a record that is not one goes.
 */
export function loadSharedPhotos(): SharedPhoto[] {
  if (!canUseStorage()) return [];
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SHARED_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  const kept: SharedPhoto[] = [];
  for (const x of Array.isArray(parsed) ? parsed : []) {
    const one = sharedPhotoOf(x);
    if (one && !kept.some((e) => e.checkId === one.checkId) && kept.length < SHARED_MAX)
      kept.push(one);
  }
  if (JSON.stringify(kept) !== raw) writeSharedPhotos(kept);
  return kept;
}

function writeSharedPhotos(list: SharedPhoto[]): void {
  try {
    if (list.length) window.localStorage.setItem(SHARED_KEY, JSON.stringify(list));
    else window.localStorage.removeItem(SHARED_KEY);
  } catch {
    /* storage full or blocked: nothing kept, and nothing offered back */
  }
}

/** A photo AIAIC says it kept, for the account that shared it (`who`, its mark): today's day in India is added. */
export function keepSharedPhoto(photo: Omit<SharedPhoto, "day">, now: number = Date.now()): void {
  if (!canUseStorage()) return;
  const one = sharedPhotoOf({ ...photo, day: dayOf(new Date(now).toISOString()) });
  if (!one) return;
  writeSharedPhotos(
    [one, ...loadSharedPhotos().filter((e) => e.checkId !== one.checkId)].slice(0, SHARED_MAX),
  );
}

/** A photo AIAIC says is taken back, or holds none of hers for that check: it goes from her phone. */
export function forgetSharedPhoto(checkId: string): void {
  if (!canUseStorage()) return;
  writeSharedPhotos(loadSharedPhotos().filter((e) => e.checkId !== checkId));
}

/** Her account erased here (AIAIC deletes her shared photos with it): every record of that account goes. */
export function forgetSharedPhotosOf(who: string | null): void {
  if (!canUseStorage() || !who) return;
  writeSharedPhotos(loadSharedPhotos().filter((e) => e.who !== who));
}

// ------------------------------------------- HER PLACE KEPT ON THIS PHONE, ONLY WITH HER YES (push 3, lane LOC-ANN)

const PLACE_KEY = "aiaic.location";
/** The days a phone's copy is kept unused when AIAIC's status names none (the owner's default D9, AIAIC's 365). */
export const PLACE_KEPT_DAYS = 365;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * HER PLACE ON THIS PHONE (a guest's; the legal read's RC-08, AIAIC's layer 3 "Keep my location only on this phone"):
 * her point as AIAIC rounded it, her state, district (its key on AIAIC's list) and taluka, the notice's version she agreed
 * to, the day it was kept and the day it was last used (India's days, never a moment). Written only after AIAIC recorded
 * her agreement (`POST /places/locate/consent`), never sent to be stored: each use sends it as her point, with the
 * purpose `keep_phone`. Gone once unused for longer than AIAIC's `kept_days` counted from its LAST use (F-02), at "Forget
 * my location", at sign-out, at erasure and by Help's "Forget this phone".
 */
export type PhonePlace = {
  lat: number;
  lon: number;
  state: "mh" | "mp";
  district: string;
  taluka: string | null;
  notice_version: string;
  kept_on: string;
  last_used_on: string;
};

const NAME_RE = /^[^<>{}\n\r\t]{1,80}$/;

/** A phone's copy, field by field; null when it is not one (a record an older page or another hand left goes). */
export function phonePlaceOf(x: unknown): PhonePlace | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  const lat = r["lat"];
  const lon = r["lon"];
  if (typeof lat !== "number" || typeof lon !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
    return null;
  const state = r["state"];
  if (state !== "mh" && state !== "mp") return null;
  const district = r["district"];
  const taluka = r["taluka"] ?? null;
  const version = r["notice_version"];
  const kept = r["kept_on"];
  const used = r["last_used_on"];
  if (typeof district !== "string" || !NAME_RE.test(district)) return null;
  if (taluka !== null && (typeof taluka !== "string" || !NAME_RE.test(taluka))) return null;
  if (typeof version !== "string" || !/^[A-Za-z0-9._-]{1,64}$/.test(version)) return null;
  if (typeof kept !== "string" || !DAY_RE.test(kept)) return null;
  if (typeof used !== "string" || !DAY_RE.test(used)) return null;
  return {
    lat,
    lon,
    state,
    district,
    taluka: taluka as string | null,
    notice_version: version,
    kept_on: kept,
    last_used_on: used,
  };
}

/** Whole days from day `a` to day `b` (YYYY-MM-DD). */
export function daysFrom(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
}

function rawPlace(): unknown {
  try {
    const raw = window.localStorage.getItem(PLACE_KEY);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/**
 * Her phone's copy, read again on every call: a record that is not one goes, and so does a copy unused for longer than
 * `keptDays` (AIAIC's status; `PLACE_KEPT_DAYS` when it names none) counted from its last use, never from the day it was
 * kept (F-02). `expired`: a copy was there and has just gone for its days (her page then ends her agreement, as a guest).
 */
export function readPhonePlace(
  keptDays: number | null = null,
  now: number = Date.now(),
): { place: PhonePlace | null; expired: boolean } {
  if (!canUseStorage()) return { place: null, expired: false };
  const raw = rawPlace();
  if (raw === null) return { place: null, expired: false };
  const place = phonePlaceOf(raw);
  if (!place) {
    forgetPhonePlace();
    return { place: null, expired: false };
  }
  const days = keptDays !== null && keptDays > 0 ? keptDays : PLACE_KEPT_DAYS;
  const today = dayOf(new Date(now).toISOString());
  if (daysFrom(place.last_used_on, today) > days) {
    forgetPhonePlace();
    return { place: null, expired: true };
  }
  return { place, expired: false };
}

/** Her place written on this phone, kept and last used today (India's day); only after AIAIC recorded her yes. */
export function writePhonePlace(
  place: Omit<PhonePlace, "kept_on" | "last_used_on">,
  now: number = Date.now(),
): PhonePlace | null {
  if (!canUseStorage()) return null;
  const today = dayOf(new Date(now).toISOString());
  const one = phonePlaceOf({ ...place, kept_on: today, last_used_on: today });
  if (!one) return null;
  try {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(one));
  } catch {
    return null;
  }
  return one;
}

/** A use of her phone's copy: its last-used day moves to today (its days start again from here). */
export function touchPhonePlace(now: number = Date.now()): void {
  if (!canUseStorage()) return;
  const { place } = readPhonePlace(null, now);
  if (!place) return;
  const today = dayOf(new Date(now).toISOString());
  if (place.last_used_on === today) return;
  try {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify({ ...place, last_used_on: today }));
  } catch {
    /* storage blocked: the copy stays as it was */
  }
}

/** Her phone's copy gone ("Forget my location", sign-out, erasure, Help's "Forget this phone", its days run out). */
export function forgetPhonePlace(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.removeItem(PLACE_KEY);
  } catch {
    /* storage blocked: nothing was kept */
  }
}

// ------------------------------------------------------- HER SEARCHES, FOR "SELL MY YIELD" (push 3, lane LOC-ANN)

const SEARCHES_KEY = "aiaic.searches";
/** Her last searches kept: at most this many, each for at most this many days (the owner's default D14). */
export const SEARCHES_KEPT = 10;
export const SEARCHES_DAYS = 30;

/**
 * ONE ANSWER SHE GOT (`/result`, when it saves her farm): whose (her account's mark; a guest's is never kept), the crop,
 * district (its key), taluka and state the lists held, and India's day: never a moment (F-01), never her point, never a
 * crisis (`/result` writes none on a crisis, as it saves no farm then).
 */
export type Search = {
  who: string | null;
  crop: string;
  region: string;
  taluka: string | null;
  state: "mh" | "mp";
  day: string;
};

export function searchOf(x: unknown): Search | null {
  if (!x || typeof x !== "object") return null;
  const r = x as Record<string, unknown>;
  const who = r["who"] ?? null;
  const crop = r["crop"];
  const region = r["region"];
  const taluka = r["taluka"] ?? null;
  const state = r["state"];
  const day = r["day"];
  if (who !== null && (typeof who !== "string" || !/^[0-9a-f]{16}$/.test(who))) return null;
  if (typeof crop !== "string" || !NAME_RE.test(crop)) return null;
  if (typeof region !== "string" || !NAME_RE.test(region)) return null;
  if (taluka !== null && (typeof taluka !== "string" || !NAME_RE.test(taluka))) return null;
  if (state !== "mh" && state !== "mp") return null;
  if (typeof day !== "string" || !DAY_RE.test(day)) return null;
  return { who: who as string | null, crop, region, taluka: taluka as string | null, state, day };
}

const sameSearch = (a: Search, b: Search) =>
  a.who === b.who &&
  a.state === b.state &&
  sameName(a.crop, b.crop) &&
  sameName(a.region, b.region) &&
  sameName(a.taluka ?? "", b.taluka ?? "");

/** Every search on this phone, read again: a record that is not one goes, and so does one older than its days. */
function loadSearches(now: number): Search[] {
  if (!canUseStorage()) return [];
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SEARCHES_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  const today = dayOf(new Date(now).toISOString());
  const kept: Search[] = [];
  for (const x of Array.isArray(parsed) ? parsed : []) {
    const one = searchOf(x);
    // a guest's search kept before 17 Dec 2026 goes too: none is kept while nobody is signed in (`keepSearch`)
    if (
      !one ||
      one.who === null ||
      daysFrom(one.day, today) > SEARCHES_DAYS ||
      kept.some((k) => sameSearch(k, one))
    )
      continue;
    if (kept.filter((k) => k.who === one.who).length < SEARCHES_KEPT) kept.push(one);
  }
  if (JSON.stringify(kept) !== raw) writeSearches(kept);
  return kept;
}

function writeSearches(list: Search[]): void {
  try {
    if (list.length) window.localStorage.setItem(SEARCHES_KEY, JSON.stringify(list));
    else window.localStorage.removeItem(SEARCHES_KEY);
  } catch {
    /* storage full or blocked: nothing kept, and nothing offered */
  }
}

/** Her searches, newest first: hers only (her account's mark); a guest has none (`keepSearch`). */
export function readSearches(who: string | null, now: number = Date.now()): Search[] {
  return loadSearches(now).filter((s) => s.who === who);
}

/** One answer she got, kept first (the same search again only moves up, with today's day). */
export function keepSearch(
  who: string | null,
  s: { crop: string; region: string; taluka?: string | null | undefined; state: string },
  now: number = Date.now(),
): void {
  if (!canUseStorage()) return;
  // A GUEST'S SEARCH IS KEPT NOWHERE (the owner's default of 14 Dec 2026, data minimisation; push 3's audit, AUD-12):
  // nothing offers it, as selling needs an account, so none is kept while nobody is signed in
  if (who === null) return;
  const one = searchOf({
    who,
    crop: s.crop,
    region: s.region,
    taluka: s.taluka || null,
    state: s.state,
    day: dayOf(new Date(now).toISOString()),
  });
  if (!one) return;
  const rest = loadSearches(now).filter((k) => !sameSearch(k, one));
  const mine = rest.filter((k) => k.who === who).slice(0, SEARCHES_KEPT - 1);
  writeSearches([one, ...mine, ...rest.filter((k) => k.who !== who)]);
}

/** Her searches forgotten ("Forget my searches", sign-out, erasure): hers only, or every one when `who` is undefined. */
export function forgetSearches(who?: string | null): void {
  if (!canUseStorage()) return;
  writeSearches(who === undefined ? [] : loadSearches(Date.now()).filter((s) => s.who !== who));
}
