/**
 * HER KEPT PLACE, AND "FORGET MY LOCATION" (push 3, lane LOC-ANN, LA-KEEP; the legal read's RC-08 and RC-15; AIAIC's
 * contract sections 45.3, 45.4 and 45.6; as AIAIC's website draws them, `kit/KeptPlace.jsx` and `farmer/MyLocation.jsx`).
 *
 * Signed in, her place is her AIAIC account's (`GET /farmer/me/location`, read through her server whatever the switches
 * say: she can always see and forget it); a guest's is this phone's copy (`lib/farm-storage.ts`), written only after
 * AIAIC recorded her yes. A copy unused for longer than AIAIC's `kept_days`, counted from its last use, goes at every
 * start of her app whoever is signed in (`SweepPhonePlace`, LOC-WEB's check, F-08): with nobody signed in her phone's
 * agreement is ended at AIAIC too; signed in, the copy goes with no withdrawal sent (one sent then would reach her
 * account, not this phone; AIAIC's own daily sweep ends the phone's agreement a year after its last use). "Forget my
 * location" (AIAIC's own button words) stands beside her kept place: signed in, `DELETE /farmer/me/location`; a guest's,
 * one press on the phone, which also ends her phone's agreement. Sign-out and erasure forget the phone's copy too
 * (`AccountChip.tsx`), and Help's "Forget this phone" (AIAIC ends the phone's agreements itself then).
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import { dayLabel } from "@/lib/aiaic-analysis";
import { placeName, type LocationConsent, type PlaceNames } from "@/lib/aiaic-location";
import { useMe } from "@/lib/aiaic-me";
import { endPlaceOnPhone, forgetMyLocation, readMyLocation } from "@/lib/aiaic-trade.functions";
import {
  forgetPhonePlace,
  PLACE_KEPT_DAYS,
  readPhonePlace,
  type PhonePlace,
} from "@/lib/farm-storage";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { keepOffered, useLiveLocation, useSecurePage } from "@/lib/location-status";
import { forgetHeldPoint } from "@/lib/my-location";
import { getPlacesDistricts } from "@/lib/places.functions";

type End = () => Promise<unknown>;

/**
 * Her phone's copy, read with AIAIC's `kept_days` (365 when it names none): a copy unused for longer goes as it is read,
 * and with nobody signed in her phone's agreement is ended at AIAIC too (`end`, `POST /places/locate/consent` with
 * `withdraw: true`); signed in, it goes with no withdrawal.
 */
export function readPhoneCopy(
  keptDays: number | null,
  signedIn: boolean,
  end: End,
): PhonePlace | null {
  const r = readPhonePlace(keptDays);
  if (r.expired && !signedIn) void end().catch(() => undefined);
  return r.place;
}

/**
 * Her phone's copy forgotten ("Forget my location", sign-out, erasure, Help's "Forget this phone") and the point this
 * tab holds for her let go; when a copy was there and `end` is given, her phone's agreement is ended at AIAIC too (a
 * guest's withdrawal, RC-08). True when a copy was there.
 */
export function forgetPhoneCopy(end: End | null): boolean {
  const r = readPhonePlace(null);
  const had = r.place !== null || r.expired;
  forgetPhonePlace();
  forgetHeldPoint();
  if (had && end) void end().catch(() => undefined);
  return had;
}

/** RC-08's sweep on every start of her app (`routes/__root.tsx`), whoever is signed in, once AIAIC's status has
 *  answered: with its `kept_days`, or 365 when it names none (its switch off, or RC-32's address rule), so "removed after
 *  12 months unused" stays true while the button is off. Nothing is read while the status is unknown or unreachable.
 *  Draws nothing. */
export function SweepPhonePlace() {
  const status = useLiveLocation();
  const me = useMe();
  const endFn = useServerFn(endPlaceOnPhone);
  const answered = status !== null;
  const days = status?.kept_days ?? null;
  const signedIn = me.data ? me.data.signedIn : null;
  useEffect(() => {
    if (!answered || signedIn === null) return;
    readPhoneCopy(days, signedIn, () => endFn());
  }, [answered, days, signedIn, endFn]);
  return null;
}

/**
 * "FORGET MY LOCATION" AS ONE PRESS DOES IT, wherever it stands (her account's menu, Help, beside a trip started from her
 * kept place): signed in, AIAIC forgets her account's place (`DELETE /farmer/me/location`) and it is read again
 * everywhere; a guest's, this phone's copy goes and her phone's agreement is ended at AIAIC (RC-08). The point this tab
 * holds for her is let go either way. `onForgotten` runs once it is gone; a refusal leaves everything as it was.
 */
function useForgetKept(onForgotten: () => void) {
  const me = useMe();
  const qc = useQueryClient();
  const forgetFn = useServerFn(forgetMyLocation);
  const endFn = useServerFn(endPlaceOnPhone);
  const signedIn = me.data?.signedIn === true;
  const forget = useMutation({
    mutationFn: () => forgetFn(),
    onSuccess: (r) => {
      if (!r.ok) return;
      qc.setQueryData(["aiaic-my-location"], (d: unknown) => {
        const v = d as { ok?: boolean; data?: Record<string, unknown> } | undefined;
        return v?.ok && v.data ? { ...v, data: { ...v.data, kept: null } } : d;
      });
      void qc.invalidateQueries({ queryKey: ["aiaic-my-location"] });
      forgetHeldPoint();
      onForgotten();
    },
  });
  return {
    press: () => {
      if (signedIn) {
        forget.mutate();
        return;
      }
      forgetPhoneCopy(() => endFn());
      onForgotten();
    },
    pending: forget.isPending,
    failed: forget.isError || (forget.data !== undefined && !forget.data.ok),
  };
}

/**
 * "FORGET MY LOCATION" BESIDE A USE OF HER KEPT PLACE (AIAIC's notice: "press "Forget my location", beside every use of
 * your kept place"; as AIAIC's website, `kit/TransportCard.jsx`): drawn by a card whose trip starts from her kept place
 * (her account's, or this phone's copy). Once she presses it the place is forgotten as everywhere else, the card is told
 * (`onForgotten`: it measures from her district again) and one line says so.
 */
export function ForgetMyLocation({
  testid,
  onForgotten,
}: {
  testid: string;
  onForgotten: () => void;
}) {
  const { t } = useI18n();
  const forget = useForgetKept(onForgotten);
  return (
    <div className="space-y-1" data-testid={testid}>
      <button
        type="button"
        onClick={forget.press}
        disabled={forget.pending}
        className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground disabled:opacity-60"
        data-testid={`${testid}-press`}
      >
        {t("aiaic.location.forget")}
      </button>
      {forget.failed ? (
        <p
          role="alert"
          className="text-sm font-semibold text-destructive"
          data-testid={`${testid}-failed`}
        >
          {t("aiaic.location.forget_failed")}
        </p>
      ) : null}
    </div>
  );
}

/** A place or a code AIAIC sends as written, marked as such (`data-name`): never translated, never read as her words. */
export const SLOT = "\u0000";
export function Marked({ text, value }: { text: string; value: string }) {
  const [before, after = ""] = text.split(SLOT);
  return (
    <>
      {before}
      <span data-name="">{value}</span>
      {after}
    </>
  );
}

/** Her kept place as this page shows it: her account's or this phone's copy, one shape. */
type Shown = {
  state: "mh" | "mp" | null;
  district: string;
  districtNames?: PlaceNames | undefined;
  taluka: string | null;
  talukaNames?: PlaceNames | undefined;
  keptOn: string | null;
  usedOn: string | null;
  days: number | null;
  agreeAgain: boolean;
};

const stateOf = (s: string | null | undefined): "mh" | "mp" | null => {
  const v = (s ?? "").toLowerCase();
  if (v === "mh" || v === "maharashtra") return "mh";
  if (v === "mp" || v === "madhya pradesh") return "mp";
  return null;
};

/** "Niphad, Nashik, Maharashtra": the district by its key from the district list in her language (AIAIC's
 *  `district_names` for Marathi and Hindi while the list is not read; its English entry is the key), the taluka from
 *  AIAIC's names or as her phone's copy holds it, the state in her words. Her trip card's keep-again block says her
 *  phone's copy by it too (`TripStart.tsx`, push 3's audit, AUD-18). */
export function usePlaceWords(
  s: Pick<Shown, "state" | "district" | "districtNames" | "taluka" | "talukaNames"> | null,
): string {
  const { t, lang } = useI18n();
  const asked = lang === "mr" || lang === "hi" ? lang : "en";
  const state = s?.state ?? null;
  const list = useQuery({
    queryKey: ["places-districts", state, asked],
    queryFn: () => getPlacesDistricts({ data: { state: state ?? "mh", lang: asked } }),
    enabled: Boolean(state),
    staleTime: 5 * 60_000,
    retry: 0,
  });
  if (!s) return "";
  const entry = list.data?.ok ? list.data.districts.find((d) => d.key === s.district) : undefined;
  const titled = s.district.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  const district =
    entry?.name ?? (asked !== "en" ? placeName(s.districtNames, asked, titled) : titled);
  const taluka = s.taluka ? placeName(s.talukaNames, asked, s.taluka) : null;
  const words = state ? t(state === "mp" ? "state.madhyapradesh" : "state.maharashtra") : null;
  return [taluka, district, words].filter(Boolean).join(", ");
}

//: the reasons an agreement ends (AIAIC's `ENDED_WHY`), each with its words (`aiaic.location.consent.why.<why>`)
const ENDED = new Set(["forgotten", "swept", "account_erased", "device_forgotten", "superseded"]);
//: what an agreement was for, each with its words (`aiaic.location.purpose.<purpose>`)
const PURPOSES = new Set(["use_once", "keep_account", "keep_phone"]);

/** Every agreement she gave about her location, as AIAIC recorded it (RC-15), behind its title. */
function Consents({ consents, testid }: { consents: LocationConsent[]; testid: string }) {
  const { t, lang } = useI18n();
  const shown = consents.filter((c) => PURPOSES.has(c.purpose));
  return (
    <details className="text-sm" data-testid={`${testid}-consents`}>
      <summary className="min-h-11 cursor-pointer py-2 font-bold text-foreground">
        {t("aiaic.location.consents.title")} ({shown.length})
      </summary>
      {shown.length === 0 ? (
        <p className="text-muted-foreground" data-testid={`${testid}-consents-none`}>
          {t("aiaic.location.consent.none")}
        </p>
      ) : (
        <ul className="space-y-1.5">
          {shown.map((c, i) => (
            <li
              key={`${c.purpose}|${c.notice_version ?? ""}|${c.given_on ?? ""}|${i}`}
              className="text-foreground/80"
              data-testid={`${testid}-consent-${c.purpose}`}
              data-ended={c.ended_on ? "yes" : "no"}
            >
              <span className="font-semibold text-foreground">
                {t(`aiaic.location.purpose.${c.purpose}`)}
              </span>
              {": "}
              <Marked
                text={t("aiaic.location.consent.version", { version: SLOT })}
                value={c.notice_version ?? ""}
              />
              {", "}
              <Marked
                text={t("aiaic.location.consent.when", {
                  language: SLOT,
                  given: dayLabel(c.given_on, lang),
                  used: dayLabel(c.last_used_on ?? c.given_on, lang),
                })}
                value={LANGUAGES.find((l) => l.code === c.shown_in)?.label ?? c.shown_in ?? ""}
              />{" "}
              {c.ended_on
                ? t("aiaic.location.consent.ended_on", {
                    day: dayLabel(c.ended_on, lang),
                    why: t(
                      `aiaic.location.consent.why.${ENDED.has(c.ended_why ?? "") ? (c.ended_why as string) : "forgotten"}`,
                    ),
                  })
                : t("aiaic.location.consent.standing")}
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

/**
 * HER LOCATION WHERE SHE SEES IT. Signed in (her account's menu): the place kept with her AIAIC account, its days, a
 * notice changed since she kept it (`agree_again`, with what she can do), "Forget my location", the line that none is
 * kept, and every agreement she gave about her location (RC-15). A guest (Help): the place kept only on this phone, that
 * anyone who uses the phone can see it, its days and "Forget my location"; nothing at all when this phone keeps none.
 */
export function MyLocation({
  testid = "my-location",
  className = "space-y-2",
}: {
  testid?: string;
  className?: string;
}) {
  const { t, lang } = useI18n();
  const me = useMe();
  const status = useLiveLocation();
  const readFn = useServerFn(readMyLocation);
  const endFn = useServerFn(endPlaceOnPhone);
  const signedIn = me.data?.signedIn === true;
  const guest = me.data ? !me.data.signedIn : false;
  const days = status?.kept_days ?? null;
  // "press Start from a photo and my location and tick the keep box" is said only while both can be drawn here (AIAIC's
  // status on, its keep on, a secure page); otherwise her place's lines say only what is true (the one check's CK-F3)
  const secure = useSecurePage();
  const how = keepOffered(status, secure);
  const account = useQuery({
    queryKey: ["aiaic-my-location"],
    queryFn: () => readFn(),
    enabled: signedIn,
    retry: 0,
    staleTime: 60_000,
  });
  // a guest's copy read once her app knows she is one, and again when AIAIC's days are known (never while drawing)
  const [phone, setPhone] = useState<PhonePlace | null>(null);
  const [forgotten, setForgotten] = useState(false);
  useEffect(() => {
    if (!guest) return;
    setPhone(readPhoneCopy(days, false, () => endFn()));
  }, [guest, days, endFn]);
  const forget = useForgetKept(() => {
    setPhone(null);
    setForgotten(true);
  });
  const mine = signedIn && account.data?.ok ? account.data.data : null;
  const shown: Shown | null =
    signedIn && mine?.kept
      ? {
          state: stateOf(mine.kept.state),
          district: mine.kept.district_key,
          districtNames: mine.kept.district_names,
          taluka: mine.kept.taluka ?? null,
          talukaNames: mine.kept.taluka_names,
          keptOn: mine.kept.kept_on ?? null,
          usedOn: mine.kept.last_used_on ?? null,
          days: mine.kept.removed_after_unused_days ?? null,
          agreeAgain: mine.kept.agree_again === true,
        }
      : guest && phone
        ? {
            state: phone.state,
            district: phone.district,
            taluka: phone.taluka,
            keptOn: phone.kept_on,
            usedOn: phone.last_used_on,
            days: days !== null && days > 0 ? days : PLACE_KEPT_DAYS,
            agreeAgain: false,
          }
        : null;
  const place = usePlaceWords(shown);
  if (!me.data || (guest && !phone && !forgotten)) return null;
  const failed = signedIn && (account.isError || (account.data !== undefined && !account.data.ok));
  const forgetFailed = forget.failed;
  const press = forget.press;
  return (
    <section className={className} data-testid={testid} aria-labelledby={`${testid}-title`}>
      <h2 id={`${testid}-title`} className="text-base font-extrabold text-foreground">
        {t("aiaic.location.kept.title")}
      </h2>
      {forgotten && !shown ? (
        <p
          role="status"
          className="text-sm font-semibold text-foreground"
          data-testid={`${testid}-forgotten`}
        >
          {t("aiaic.location.forgotten")}
        </p>
      ) : null}
      {signedIn && account.isLoading ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t("aiaic.location.kept.loading")}
        </p>
      ) : null}
      {failed ? (
        <p
          role="alert"
          className="text-sm font-semibold text-destructive"
          data-testid={`${testid}-failed`}
        >
          {t("aiaic.location.kept.failed")}
        </p>
      ) : null}
      {shown ? (
        <div
          className="space-y-1"
          data-testid={`${testid}-kept`}
          data-kind={signedIn ? "account" : "phone"}
        >
          <p className="text-sm font-semibold text-foreground">
            <Marked
              text={t(signedIn ? "aiaic.location.kept.account" : "aiaic.location.kept.phone", {
                place: SLOT,
              })}
              value={place}
            />
          </p>
          <p className="text-sm text-foreground/80" data-testid={`${testid}-days`}>
            {t("aiaic.location.kept.days", {
              kept: dayLabel(shown.keptOn, lang),
              used: dayLabel(shown.usedOn ?? shown.keptOn, lang),
            })}
            {shown.days !== null && shown.days > 0
              ? ` ${t("aiaic.location.kept.removed", { days: shown.days })}`
              : ""}
          </p>
          {shown.agreeAgain ? (
            <p
              role="status"
              className="text-sm font-semibold text-foreground"
              data-testid={`${testid}-agree-again`}
              data-how={how ? "yes" : "no"}
            >
              {t(
                how
                  ? "aiaic.location.kept.agree_again"
                  : "aiaic.location.kept.agree_again_no_button",
              )}
            </p>
          ) : null}
          <button
            type="button"
            onClick={press}
            disabled={forget.pending}
            className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground disabled:opacity-60"
            data-testid={`${testid}-forget`}
          >
            {t("aiaic.location.forget")}
          </button>
          {forgetFailed ? (
            <p
              role="alert"
              className="text-sm font-semibold text-destructive"
              data-testid={`${testid}-forget-failed`}
            >
              {t("aiaic.location.forget_failed")}
            </p>
          ) : null}
        </div>
      ) : null}
      {signedIn && mine && !mine.kept && !forgotten ? (
        <p
          className="text-sm text-foreground/80"
          data-testid={`${testid}-none`}
          data-how={how ? "yes" : "no"}
        >
          {t(how ? "aiaic.location.kept.none" : "aiaic.location.kept.none_no_button")}
        </p>
      ) : null}
      {mine ? <Consents consents={mine.consents} testid={testid} /> : null}
    </section>
  );
}
