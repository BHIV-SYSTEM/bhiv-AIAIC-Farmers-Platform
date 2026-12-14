/**
 * HER LOCATION, ASKED ONLY ON HER PRESS (push 3, lane LOC-ANN, 14 Dec 2026; the owner's word of 9 Dec 2026; the
 * discovery's G1 and G7; the legal read's LL-E E5, RC-02, RC-10, RC-12; AIAIC's contract section 45). The same rules as
 * AIAIC's own website (`myLocation.js`):
 *   - ONLY ON HER PRESS, AFTER AIAIC'S NOTICE: `askBrowser` is called by the notice's own "Use my location", which is
 *     drawn only once the notice and its version have loaded. Nothing here runs as a page loads, and nothing asks again
 *     by itself: one press, one question, no retry, no watch;
 *   - THE BROWSER'S MILDEST QUESTION: `enableHighAccuracy: false`, at most 15 seconds, a reading up to 5 minutes old;
 *   - ROUNDED HERE, BEFORE ANYTHING IS SENT: to the status's `decimals` (3 by default: about 100 m), its accuracy to
 *     whole metres;
 *   - A SECURE PAGE FIRST: on a page that is not (`window.isSecureContext`) the browser never gives a location, so it is
 *     not asked, and the button that would ask is not drawn;
 *   - EACH FAILURE IN PLAIN WORDS THAT NEVER BLAME HER: not shared, this page cannot ask, not in time, the phone could not
 *     tell (`aiaic.location.fail.<why>`), the browser's own settings behind a fold;
 *   - HER POINT ONLY IN A REQUEST'S BODY: to her server's POST functions, which send it to AIAIC in a body (never in an
 *     address, a log line, the saved farm or a search).
 * A point she confirmed is held in this tab's memory only (`holdPoint`), for the trips of the advice it was found for:
 * never written to her phone (a kept place is written only with her yes, `farm-storage.ts`'s `writePhonePlace`).
 */
import { useSyncExternalStore } from "react";

import type { NoticeLang, PointStart, TripStart } from "./aiaic-location";
import type { PhonePlace } from "./farm-storage";

/** The browser's question (the discovery's D5): its mildest reading, within 15 s, one up to 5 minutes old as it is. */
export const GEO_OPTIONS: PositionOptions = Object.freeze({
  enableHighAccuracy: false,
  timeout: 15_000,
  maximumAge: 300_000,
});

/** Why the browser gave no location, a closed list; each has its words (`aiaic.location.fail.<why>`). */
export const BROWSER_FAILURES = ["not_shared", "cannot_ask", "too_long", "could_not_tell"] as const;
export type BrowserFailure = (typeof BROWSER_FAILURES)[number];

/** The decimals used when the status names none it may (AIAIC's default, 3). */
const DEFAULT_DECIMALS = 3;

/** `value` rounded to `decimals` places (0 to 6; AIAIC's default otherwise). */
export function roundTo(value: number, decimals: number | null | undefined): number {
  const d =
    typeof decimals === "number" && Number.isInteger(decimals) && decimals >= 0 && decimals <= 6
      ? decimals
      : DEFAULT_DECIMALS;
  const f = 10 ** d;
  return Math.round(Number(value) * f) / f;
}

/** Whether this page can ask the browser at all: a secure page, with the browser's location there. */
export function canAsk(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      window.isSecureContext === true &&
      typeof navigator !== "undefined" &&
      typeof navigator.geolocation?.getCurrentPosition === "function"
    );
  } catch {
    return false;
  }
}

/** A browser's error as one of `BROWSER_FAILURES` (1: not shared; 3: not in time; anything else: could not tell). */
export function failureOf(error: { code?: number } | null | undefined): BrowserFailure {
  if (error?.code === 1) return "not_shared";
  if (error?.code === 3) return "too_long";
  return "could_not_tell";
}

export type Point = { lat: number; lon: number; accuracy_m?: number };
export type BrowserAnswer = { ok: true; point: Point } | { ok: false; why: BrowserFailure };

/**
 * ASK THE BROWSER, ONCE (her press, after the notice): her point rounded to `decimals` before anything else sees it, or
 * the reason none came. Never rejects; never asks again.
 */
export function askBrowser(decimals: number | null | undefined): Promise<BrowserAnswer> {
  if (!canAsk()) return Promise.resolve({ ok: false, why: "cannot_ask" });
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: BrowserAnswer) => {
      if (!done) {
        done = true;
        resolve(v);
      }
    };
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos?.coords?.latitude);
          const lon = Number(pos?.coords?.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            finish({ ok: false, why: "could_not_tell" });
            return;
          }
          const acc = Number(pos?.coords?.accuracy);
          finish({
            ok: true,
            point: {
              lat: roundTo(lat, decimals),
              lon: roundTo(lon, decimals),
              ...(Number.isFinite(acc) && acc >= 0 ? { accuracy_m: Math.round(acc) } : {}),
            },
          });
        },
        (err) => finish({ ok: false, why: failureOf(err) }),
        GEO_OPTIONS,
      );
    } catch {
      finish({ ok: false, why: "cannot_ask" });
    }
  });
}

// ------------------------------------------------------------ a point she confirmed, in this tab's memory only

/** The place she confirmed from her point: the point (rounded), the notice's version and the language shown at her
 *  press, the purpose, and the place the lists hold (state, district key, taluka). `kept`: it is her phone's kept copy. */
export type HeldPoint = {
  point: Point;
  noticeVersion: string;
  lang: NoticeLang;
  purpose: "use_once" | "keep_phone";
  state: "mh" | "mp";
  district: string;
  taluka: string | null;
  kept: boolean;
};

let held: HeldPoint | null = null;
const listeners = new Set<() => void>();
const tell = () => {
  for (const l of [...listeners]) l();
};

/** Hold the place she confirmed (in memory only). */
export function holdPoint(next: HeldPoint | null): void {
  held = next && next.point ? { ...next } : null;
  tell();
}
/** Forget the held point ("Forget my location", sign-out, a new place chosen by hand). */
export function forgetHeldPoint(): void {
  if (!held) return;
  held = null;
  tell();
}
export const heldPoint = (): HeldPoint | null => held;
const none = (): HeldPoint | null => null;
/** The held point, read again whenever it changes (none while the page is drawn on the server). */
export function useHeldPoint(): HeldPoint | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    heldPoint,
    none,
  );
}

/** The held point when it is for this state and district (and taluka, when both name one). */
export function pointFor(
  h: HeldPoint | null,
  place: { estate: string; district: string; taluka?: string | null | undefined },
): HeldPoint | null {
  if (!h || !place.district || h.state !== place.estate) return null;
  if (h.district.toLowerCase() !== place.district.toLowerCase()) return null;
  if (place.taluka && h.taluka && place.taluka !== h.taluka) return null;
  return h;
}

/** A trip's start from a point she confirmed. */
export function pointStart(h: HeldPoint): PointStart {
  return {
    kind: "point",
    lat: h.point.lat,
    lon: h.point.lon,
    ...(h.point.accuracy_m === undefined ? {} : { accuracy_m: h.point.accuracy_m }),
    notice_version: h.noticeVersion,
    lang: h.lang,
    purpose: h.purpose,
  };
}

/** Her phone's kept copy as a held point (a guest's; each use sends it with the purpose `keep_phone`). */
export function heldFromPhone(p: PhonePlace, lang: NoticeLang): HeldPoint {
  return {
    point: { lat: p.lat, lon: p.lon },
    noticeVersion: p.notice_version,
    lang,
    purpose: "keep_phone",
    state: p.state,
    district: p.district,
    taluka: p.taluka,
    kept: true,
  };
}

/** The start a trip takes: a point she confirmed or her phone's copy, else her account's kept place (signed in). */
export function startFor(h: HeldPoint | null, accountKept: boolean): TripStart | null {
  if (h) return pointStart(h);
  return accountKept ? { kind: "kept" } : null;
}
