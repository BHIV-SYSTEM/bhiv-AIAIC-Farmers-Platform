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
 * given to the advice her form asks next, used only on that advice's own pages, and let go as she leaves them (below,
 * "The advice it was found for"); never written to her phone (a kept place is written only with her yes,
 * `farm-storage.ts`'s `writePhonePlace`).
 */
import { useSyncExternalStore } from "react";

import type { NoticeLang, PointStart } from "./aiaic-location";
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
 *  press, the purpose, and the place the lists hold (state, district key, taluka). `kept`: it is her phone's kept copy.
 *  `advice`: the advice it was found for (`adviceKey`), given when her form asks it (`heldPointAsked`); null while she
 *  is still on her form, when no trip takes it. */
export type HeldPoint = {
  point: Point;
  noticeVersion: string;
  lang: NoticeLang;
  purpose: "use_once" | "keep_phone";
  state: "mh" | "mp";
  district: string;
  taluka: string | null;
  kept: boolean;
  advice: string | null;
};

let held: HeldPoint | null = null;
const listeners = new Set<() => void>();
const tell = () => {
  for (const l of [...listeners]) l();
};

/** Hold the place she confirmed (in memory only), for the advice her form asks next. */
export function holdPoint(next: HeldPoint | null): void {
  held = next && next.point ? { ...next, advice: next.advice ?? null } : null;
  tell();
}
/** Forget the held point: a new press or "Back to the form", "Forget my location", sign-out, erasure, Help's forget, a
 *  start refused under a changed notice, and every way she leaves the advice it was found for (`heldPointAsked`,
 *  `keepHeldPointOn`). */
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

// ------------------------------------------------------------------- the advice it was found for
//
// THE ONE CHECK'S CK-F2 (14 Dec 2026). A point she confirmed without "Keep my location" is for the trips of the advice
// it was found for, and for no other (AIAIC's notice and her privacy page keep "to start your next advice and trips"
// for a kept place). Found on her form (`/ask`), it is given to the advice her form asks next, when that advice is for
// the place she confirmed (`heldPointAsked`), and starts only the trips of that advice's own pages: `/result` and its
// details, `/advice/<service>`, for the same state, district and crop (`pointFor`, with the card's `adviceKey`). Her
// sale's and her orders' trips never take it. It is let go when she leaves those pages (any other page, or another
// advice), when her form asks again with no new press, and when her form asks for another place than the one she
// confirmed (a place chosen by hand): her app's root watches the page (`HeldPointScope`, `keepHeldPointOn`). AIAIC's own
// website lets its point go when the page that found it closes (`StartFromLocation.jsx`).

/** An advice as her form asks it and its pages show it (`/result`'s address): its state, district and crop; the taluka
 *  changes only a trip's start, and is matched on its own. A number stands as the text it was (as `addressBox`). */
export type AdviceAddress = {
  state?: unknown;
  region?: unknown;
  taluka?: unknown;
  crop?: unknown;
};
const plain = (v: unknown): string =>
  typeof v === "string" ? v.trim().toLowerCase() : typeof v === "number" ? String(v) : "";
// a state as her pages read it (`aiaic-trip.ts`'s `estateOf`): Madhya Pradesh by its key or name, else Maharashtra
const estateOfText = (v: unknown): "mh" | "mp" => {
  const s = plain(v);
  return s === "mp" || s.includes("madhya") ? "mp" : "mh";
};

/** An advice's key: its state, district and crop as her form sends them to `/result` (never a point). */
export function adviceKey(a: AdviceAddress): string {
  return `${estateOfText(a.state)}|${plain(a.region)}|${plain(a.crop)}`;
}

/** Whether a held point is for this place: its state and district, and, when the place names a taluka, a point matched
 *  to that taluka (a point matched to its district alone is not taken for a taluka she chose herself, as AIAIC's
 *  website). */
function forPlace(h: HeldPoint, estate: string, district: string, taluka: unknown): boolean {
  if (!district || h.state !== estate) return false;
  if (h.district.toLowerCase() !== district.toLowerCase()) return false;
  if (plain(taluka) && plain(h.taluka) !== plain(taluka)) return false;
  return true;
}

/** The held point for a trip: only on a page of the advice it was given to (`place.advice`, that page's `adviceKey`;
 *  none on any other page), and only for its place (its state and district, and its taluka when the card names one). */
export function pointFor(
  h: HeldPoint | null,
  place: {
    estate: string;
    district: string;
    taluka?: string | null | undefined;
    advice?: string | null | undefined;
  },
): HeldPoint | null {
  if (!h || !h.advice || !place.advice || h.advice !== place.advice) return null;
  return forPlace(h, place.estate, place.district, place.taluka) ? h : null;
}

/** HER FORM ASKED ITS ADVICE (`/ask`'s own button): the point she confirmed on this visit of her form is given to that
 *  advice when it is asked for the place she confirmed; a point for another place (a place chosen by hand), or one an
 *  earlier advice already holds (her form asked again with no new press), is let go. */
export function heldPointAsked(asked: AdviceAddress): void {
  if (!held) return;
  const district = typeof asked.region === "string" ? asked.region.trim() : "";
  if (held.advice === null && forPlace(held, estateOfText(asked.state), district, asked.taluka)) {
    held = { ...held, advice: adviceKey(asked) };
    tell();
    return;
  }
  forgetHeldPoint();
}

/** Her advice form's page, as `heldPointPage` says it (an advice's key always holds a "|"). */
export const FORM_PAGE = "form";

/** The page she is on, as the held point reads it: `FORM_PAGE` on her advice form (`/ask`), the advice's key on one of
 *  an advice's own pages (`/result`, `/advice/<service>`), "" on any other page. */
export function heldPointPage(pathname: string, search: unknown): string {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/ask") return FORM_PAGE;
  if (path !== "/result" && !path.startsWith("/advice/")) return "";
  const s = search && typeof search === "object" ? (search as Record<string, unknown>) : {};
  return adviceKey({ state: s["state"], region: s["region"], crop: s["crop"] });
}

/** Let the held point go unless she is where it belongs: a point given to no advice, while she is on her form;
 *  one her form gave to an advice, while she is on that advice's own pages. */
export function keepHeldPointOn(page: string): void {
  if (!held) return;
  if (held.advice === null ? page === FORM_PAGE : page === held.advice) return;
  forgetHeldPoint();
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
    advice: null,
  };
}
