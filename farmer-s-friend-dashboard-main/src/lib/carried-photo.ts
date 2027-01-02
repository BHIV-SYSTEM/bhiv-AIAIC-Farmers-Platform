/**
 * HER IDENTIFICATION PHOTO, CARRIED TO HER SELL PAGE IN THE PAGE'S MEMORY ONLY (push 13, 1 Jan 2027;
 * reports/crop_images_2026-12-31/03_PLAN.md 3.2). When she presses "Correct" on photo-first, or "Start from a photo and
 * my location" names a crop she keeps, the photo she took for it (already made smaller on her phone, its hidden details
 * left behind by the redraw: `photo-shrink.ts`) is held HERE, in this tab's memory, keyed by the crop key she confirmed,
 * so her sell page for that crop can show it and, with her one yes, send it with her lot.
 *
 * - NEVER WRITTEN TO HER PHONE'S STORAGE (no localStorage, sessionStorage, cookie or cache): a shared phone would show it
 *   to the next person. A reload, a sign-out, another crop chosen or CARRY_MS passing drops it.
 * - NEVER THE PLANT CHECK'S PHOTO: that one is taken to check a sick plant (often a leaf); shown on a lot it would
 *   mislead a buyer. Only `PhotoFirst.tsx` and `StartFromPhoto.tsx` call `carryPhoto` (a test holds it).
 * - Her photo of the crop SHE chose (her "Correct" or her own pick), never the check's label alone.
 *
 * The same memory holds a lot's photo whose sending failed after "List it" (`failedPhoto`), so her lot's page can say it
 * and send it again in this visit; dropped the same ways.
 */

/** How long a carried photo is held: an hour (her identification and her sale are one visit). */
export const CARRY_MS = 60 * 60_000;

type Carried = { crop: string; photo: string; at: number };
let carried: Carried | null = null;
/** A lot's photo that did not reach AIAIC after "List it": its photo, the press's key and why, by the listing's id. */
const failed = new Map<string, { photo: string; key: string; code: string; at: number }>();
let version = 0;
const listeners = new Set<() => void>();

function changed(): void {
  version += 1;
  for (const l of listeners) l();
}

/** Only a photo her phone made (a data URL of an image), never an address. */
function isPhoto(photo: string): boolean {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(photo);
}

/** Held for her sell page: the photo she took for the crop she confirmed (photo-first's Correct, or her kept crop). */
export function carryPhoto(crop: string, photo: string | null | undefined): void {
  const key = crop.trim();
  if (!key || !photo || !isPhoto(photo)) return;
  carried = { crop: key, photo, at: Date.now() };
  changed();
}

/** The photo carried for this crop, while it is held; else null. */
export function carriedPhoto(
  crop: string | null | undefined,
  now: number = Date.now(),
): string | null {
  if (!carried || !crop) return null;
  if (now - carried.at > CARRY_MS) {
    carried = null;
    changed();
    return null;
  }
  return carried.crop === crop.trim() ? carried.photo : null;
}

/** The photo carried now and the crop it is of, while it is held; else null (her crop step draws it on that crop). */
export function carriedEntry(now: number = Date.now()): { crop: string; photo: string } | null {
  if (!carried) return null;
  return carriedPhoto(carried.crop, now) ? { crop: carried.crop, photo: carried.photo } : null;
}

/** Another crop chosen: a photo carried for a different crop is dropped (it is of that crop only). */
export function keepOnlyFor(crop: string): void {
  if (carried && carried.crop !== crop.trim()) {
    carried = null;
    changed();
  }
}

/** Dropped: a sign-out, an erased account, "Don't add this one", or her photo sent with her lot. */
export function dropCarriedPhoto(): void {
  if (!carried) return;
  carried = null;
  changed();
}

/** A lot's photo whose sending failed after "List it", held for "Try again" in this visit. */
export function holdFailedPhoto(listingId: string, photo: string, key: string, code: string): void {
  if (!isPhoto(photo)) return;
  failed.set(listingId, { photo, key, code, at: Date.now() });
  changed();
}

export function failedPhoto(
  listingId: string,
  now: number = Date.now(),
): { photo: string; key: string; code: string } | null {
  const f = failed.get(listingId);
  if (!f) return null;
  if (now - f.at > CARRY_MS) {
    failed.delete(listingId);
    changed();
    return null;
  }
  return { photo: f.photo, key: f.key, code: f.code };
}

export function forgetFailedPhoto(listingId: string): void {
  if (failed.delete(listingId)) changed();
}

/** Everything held here dropped at once (a sign-out, an erased account). */
export function dropEveryPhoto(): void {
  carried = null;
  failed.clear();
  changed();
}

/** For React's `useSyncExternalStore`: a change of what is held. */
export function subscribeCarried(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function carriedVersion(): number {
  return version;
}
