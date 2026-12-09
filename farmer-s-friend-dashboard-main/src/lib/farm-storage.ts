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
