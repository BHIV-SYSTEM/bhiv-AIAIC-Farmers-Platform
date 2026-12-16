/**
 * WHERE HER TRIP STARTS (push 3, lane LOC-ANN, LA-START; AIAIC's contract section 45.5; the legal read's RC-08; LOC-WEB's
 * check, F-04 and F-05; as AIAIC's website, `kit/KeptPlace.jsx`'s `useTripStart` and `KeepAgain`).
 *
 * The point she confirmed with the button for the advice this card's page shows (held in this tab's memory only, and
 * only on that advice's own pages: `my-location.ts`, "The advice it was found for"; the one check's CK-F2), else her
 * kept place: signed in, her account's (`{kind: "kept"}`); a guest, this phone's copy (its point sent with the purpose
 * `keep_phone` and the version she agreed to). Each only for the district (and the taluka, when the card names one) it
 * was matched to; a kept place whose notice changed (`agree_again`) is not used, and none is used while AIAIC's status
 * says off. Each trip's line, note and refusal says whose location it started from (F-04): this phone's, or her kept
 * place.
 */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import {
  estateOfLocate,
  noticeOf,
  NOTICE_BUTTON_WORDS,
  type LocationNotice as Notice,
  type NoticeLang,
  type PlaceNames,
  type TripStart,
  type Whose,
} from "@/lib/aiaic-location";
import { useMe } from "@/lib/aiaic-me";
import { endPlaceOnPhone, keepPlaceOnPhone, readMyLocation } from "@/lib/aiaic-trade.functions";
import { touchPhonePlace, writePhonePlace, type PhonePlace } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { useLiveLocationRead } from "@/lib/location-status";
import {
  heldFromPhone,
  pointFor,
  pointStart,
  useHeldPoint,
  type HeldPoint,
} from "@/lib/my-location";

import { Marked, readPhoneCopy, SLOT, usePlaceWords } from "./KeptPlace";
import { keepWords, LocationNotice, useNoticeFields } from "./LocationNotice";

/** A trip's start: `tag` tells its answers apart (never the point's numbers); `whose` says it (F-04); `phone` is a
 *  guest's copy when the start is it; `used()` once AIAIC answered from it (the copy's last use, or her account's read
 *  again). */
export type HerStart = {
  tag: string;
  start: TripStart;
  whose: Whose;
  phone: PhonePlace | null;
  district: string;
  taluka: string | null;
  talukaNames?: PlaceNames | undefined;
  used: (() => void) | null;
};
/** Her start still being read (her status, who she is, her account's place, this phone's copy): a trip waits for it
 *  rather than asking twice. */
export const START_READING = Object.freeze({ reading: true as const });
export type StartState = HerStart | typeof START_READING | null;

// each point she confirmed, numbered in this tab (a new press, a new trip; the number is never sent)
const ids = new WeakMap<HeldPoint, number>();
let next = 0;
const idOf = (h: HeldPoint): number => {
  const known = ids.get(h);
  if (known !== undefined) return known;
  next += 1;
  ids.set(h, next);
  return next;
};
const same = (a: string | null | undefined, b: string | null | undefined) =>
  (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/** Her trip's start for the district (and taluka) a card asks from. `reread` reads this phone's copy again. `advice`:
 *  the advice the card's page shows (`adviceKey`; none on a page of no advice, such as her sale or her orders): only
 *  with it may the point she confirmed for that advice start the trip. */
export function useTripStart(p: {
  estate: "mh" | "mp";
  district: string;
  taluka?: string | null | undefined;
  reread?: number;
  advice?: string | null | undefined;
}): StartState {
  const { lang } = useI18n();
  const qc = useQueryClient();
  const live = useLiveLocationRead();
  const me = useMe();
  const held = useHeldPoint();
  const readFn = useServerFn(readMyLocation);
  const endFn = useServerFn(endPlaceOnPhone);
  const signedIn = me.data?.signedIn === true;
  const guest = me.data ? !me.data.signedIn : false;
  const on = live.status?.enabled === true;
  const days = live.status?.kept_days ?? null;
  const account = useQuery({
    queryKey: ["aiaic-my-location"],
    queryFn: () => readFn(),
    enabled: signedIn && on,
    retry: 0,
    staleTime: 60_000,
  });
  // this phone's copy as read at `reread` (read again when the card asks: a copy kept again under a new notice)
  const reread = p.reread ?? 0;
  const [phoneRead, setPhoneRead] = useState<{ at: number; place: PhonePlace | null } | null>(null);
  useEffect(() => {
    if (!live.settled || me.isPending) return;
    setPhoneRead({
      at: reread,
      place: guest && on ? readPhoneCopy(days, false, () => endFn()) : null,
    });
  }, [live.settled, me.isPending, guest, on, days, endFn, reread]);
  if (!p.district) return null;
  if (!live.settled || me.isPending) return START_READING;
  if (!on || !me.data) return null;
  const district = p.district.toLowerCase();
  const point = pointFor(held, { estate: p.estate, district, taluka: p.taluka, advice: p.advice });
  if (point)
    return {
      tag: `point-${idOf(point)}`,
      start: pointStart(point),
      whose: "phone",
      phone: null,
      district: point.district,
      taluka: point.taluka,
      used: null,
    };
  if (signedIn) {
    if (account.isPending) return START_READING;
    const k = account.data?.ok ? account.data.data.kept : null;
    if (!k || k.agree_again || estateOfLocate(k.state) !== p.estate || k.district_key !== district)
      return null;
    if (p.taluka && k.taluka && !same(p.taluka, k.taluka)) return null;
    return {
      tag: "kept",
      start: { kind: "kept" },
      whose: "kept",
      phone: null,
      district: k.district_key,
      taluka: k.taluka ?? null,
      talukaNames: k.taluka_names,
      used: () => void qc.invalidateQueries({ queryKey: ["aiaic-my-location"] }),
    };
  }
  if (!phoneRead || phoneRead.at !== reread) return START_READING;
  const phone = phoneRead.place;
  if (!phone || phone.state !== p.estate || phone.district !== district) return null;
  if (p.taluka && phone.taluka && !same(p.taluka, phone.taluka)) return null;
  const asked: NoticeLang = lang === "mr" || lang === "hi" ? lang : "en";
  return {
    tag: `phone-${phone.notice_version}-${phone.kept_on}-${reread}`,
    start: pointStart(heldFromPhone(phone, asked)),
    whose: "kept",
    phone,
    district: phone.district,
    taluka: phone.taluka,
    used: () => touchPhonePlace(),
  };
}

/**
 * HER PHONE'S COPY, REFUSED UNDER A CHANGED NOTICE (RC-08: "a 409 `notice_changed` on a use shows the notice and the box
 * again, unticked, and keeps nothing until she ticks it"; LOC-WEB's check, F-05). Drawn by the trip card where she met
 * the refusal, once the copy is off her phone (no withdrawal sent): AIAIC's new notice as served (the 409's own), the
 * keep box unticked, AIAIC's own "Keep my location" (pressable once ticked) and "I will choose myself". On her press her
 * phone's agreement to the new notice is recorded first, in the language shown, and only then is the copy written again
 * with the same place; a refused keep keeps nothing and shows the box unticked again with AIAIC's newer notice.
 */
export function KeepAgain({
  phone,
  notice,
  onKept,
  onClose,
}: {
  phone: PhonePlace;
  notice: Notice;
  onKept: () => void;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const fields = useNoticeFields();
  const keepFn = useServerFn(keepPlaceOnPhone);
  const endFn = useServerFn(endPlaceOnPhone);
  const [shown, setShown] = useState<Notice>(notice);
  const [ticked, setTicked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [again, setAgain] = useState(false);
  const label = keepWords(shown, false);
  const page: NoticeLang = lang === "mr" || lang === "hi" ? lang : "en";
  // the place that was taken off her phone, said as her kept place is said (the website's `loc.trip.keep_again.place`)
  const place = usePlaceWords({
    state: phone.state,
    district: phone.district,
    taluka: phone.taluka,
  });
  const keep = async (shownIn: NoticeLang) => {
    setBusy(true);
    let kept = false;
    try {
      const r = await keepFn({ data: { notice_version: shown.notice_version, lang: shownIn } });
      if (r.ok) {
        kept =
          writePhonePlace({
            lat: phone.lat,
            lon: phone.lon,
            state: phone.state,
            district: phone.district,
            taluka: phone.taluka,
            notice_version: shown.notice_version,
          }) !== null;
        // nothing written on her phone: her yes is ended at AIAIC too (as the button does)
        if (!kept) void endFn().catch(() => undefined);
      } else if (r.problem.code === "notice_changed") {
        const newer = noticeOf(r.problem.facts?.["notice"], fields);
        if (newer) setShown(newer);
      }
    } catch {
      /* nothing kept */
    }
    setBusy(false);
    if (kept) {
      onKept();
      return;
    }
    setAgain(true);
    setTicked(false);
  };
  return (
    <div
      className="space-y-2 rounded-2xl border-2 border-amber-500/40 bg-amber-500/5 p-3"
      data-testid="trip-keep-again"
    >
      <p role="status" className="text-sm font-semibold text-foreground">
        {t("aiaic.location.notice.changed")}
      </p>
      {/* HER COPY WAS TAKEN OFF HER PHONE, SAID (push 3's audit, AUD-18; the website's block says it) */}
      {place ? (
        <p className="text-sm text-foreground" data-testid="trip-keep-again-place">
          <Marked text={t("aiaic.location.keep_again.place", { place: SLOT })} value={place} />
        </p>
      ) : null}
      <LocationNotice
        notice={shown}
        testid="trip-keep-notice"
        actions={(shownIn) => (
          <div className="space-y-2">
            {label ? (
              <label className="flex min-h-11 items-start gap-2 text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 shrink-0"
                  checked={ticked}
                  onChange={(e) => setTicked(e.target.checked)}
                  data-testid="trip-keep-box"
                />
                <span>{label}</span>
              </label>
            ) : null}
            {again ? (
              <p
                role="alert"
                className="text-sm font-semibold text-destructive"
                data-testid="trip-keep-error"
              >
                {t("aiaic.location.keep.again")}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!ticked || busy || !label}
                onClick={() => void keep(shownIn)}
                className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-extrabold text-primary-foreground disabled:opacity-50"
                data-testid="trip-keep-yes"
              >
                {NOTICE_BUTTON_WORDS[page]["keep"]}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground"
                data-testid="trip-keep-choose"
              >
                {t("aiaic.location.choose_myself")}
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
