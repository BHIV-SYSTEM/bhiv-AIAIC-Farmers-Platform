import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2, MapPin, MinusCircle, XCircle } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { PhotoFirstAnswer } from "@/components/farm/PhotoFirst";
import { PhotoPick } from "@/components/farm/PhotoPick";
import { PlantCrisisCard } from "@/components/farm/PlantCheck";
import {
  cropWhyOf,
  estateOfLocate,
  locateAnswerOf,
  noticeOf,
  placeName,
  placeWhyOf,
  type CropWhy,
  type LocateAnswer,
  type LocateDistrict,
  type LocateTaluka,
  type LocationNotice as Notice,
  type NoticeLang,
  type PlaceWhy,
} from "@/lib/aiaic-location";
import { useMe } from "@/lib/aiaic-me";
import {
  endPlaceOnPhone,
  keepMyLocation,
  keepPlaceOnPhone,
  locateMe,
} from "@/lib/aiaic-trade.functions";
import { displayName } from "@/lib/catalog-query";
import { writePhonePlace } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { buttonDrawn, useLiveLocation, useSecurePage } from "@/lib/location-status";
import { askBrowser, forgetHeldPoint, holdPoint, type Point } from "@/lib/my-location";
import { photoToSend } from "@/lib/photo-shrink";
import { carryPhoto } from "@/lib/carried-photo";
import type { PlantResult } from "@/lib/plant-answer";
import { checkButtonCrop, getButtonCrop } from "@/lib/plant.functions";
import { getPlacesCrops, getPlacesDistricts } from "@/lib/places.functions";

import { LocationNotice, keepWords, useLocationNotice, useNoticeFields } from "./LocationNotice";

/**
 * "START FROM A PHOTO AND MY LOCATION" ON HER ADVICE FORM (push 3, lane LOC-ANN, 14 Dec 2026; the owner's word of 9 Dec
 * 2026 and his rule for the button of 10 Dec 2026; the discovery's D13; the legal read's RC-01, RC-02, RC-08, RC-10, RC-11,
 * RC-12; AIAIC's contract sections 45 and 46). The same steps as AIAIC's own website's button (`StartFromLocation.jsx`).
 *
 * Drawn only while AIAIC's location status says on and the page is secure (on an http page the browser never gives a
 * location: the form is all there is, as before). On every press, one step at a time:
 *   1. THE PHOTO (camera, gallery or a photo dropped on the box), asked only while AIAIC's `button_crop` switch is on, read
 *      at the press; otherwise no photo is asked, and the crop's row says the photo check is not available now;
 *   2. THE PLACE: AIAIC's notice (`LocationNotice.tsx`), the browser's question only on its "Use my location"
 *      (`my-location.ts`), `POST /places/locate` through her server, and the confirm step, where each reading is said for
 *      what it is (AIAIC's notes in her language, where each choice came from) and nothing is used until she confirms;
 *      layer 3's box "Keep my location" stands there, unticked (her account's words signed in, this phone's for a guest);
 *   3. THE CROP, checked with `checks=crop` and `from_button=true` against her confirmed district's crop list, or with no
 *      list when her place was not found (AIAIC then fills nothing), so one failure never hides the other's success.
 *      "Correct" does only what AIAIC's `photo_first` says (`PhotoFirstAnswer`, photo-first's one copy of that rule),
 *      with AIAIC's produce line beside the name; another crop from the list; or "I will choose myself";
 *   4. THE INDICATOR: Crop and Place, each found, not found (its reason, in words that never blame her) or skipped, each
 *      with a mark and a word (never colour alone), each row one sentence for a screen reader;
 *   5. THE FORM: `onDone(located)` gives her page what she confirmed; the page fills its own fields through its own
 *      setters, leaves a part not found empty with one short line, and moves the focus to the first empty field.
 * "Back to the form" closes it at any step with the form as it was. Nothing is retried by itself ("Try again" and the
 * button are hers to press). AIAIC's crisis answer to her photo is its card, first and alone. The point she confirmed is
 * held in this tab's memory only (`holdPoint`), for the trips of the advice her form asks next and only on that advice's
 * pages (`my-location.ts`, "The advice it was found for"); each press, "Try again" and "Back to the form" start with
 * none held.
 */

export type PartStatus = "found" | "failed" | "skipped";
export type CropPart = { status: PartStatus; label?: string; name?: string; why?: CropWhy };
export type PlacePart = {
  status: PartStatus;
  state?: "mh" | "mp";
  /** The district as her form's list keys it (`/places/districts`' `key`). */
  district?: string;
  districtName?: string;
  taluka?: string;
  talukaName?: string;
  why?: PlaceWhy;
};
export type Located = { crop: CropPart; place: PlacePart };

type Phase =
  | "closed"
  | "reading"
  | "photo"
  | "place"
  | "asking"
  | "locating"
  | "confirm"
  | "checking"
  | "crop"
  | "crisis"
  | "done";

type CropItem = { crop: string; name: string };
type Card = Extract<PlantResult, { kind: "card" }>;

/** The browser's failures whose fold tells her how to let her phone share its location. */
const SETTINGS_WHY: readonly PlaceWhy[] = ["not_shared", "cannot_ask"];

const asLang = (lang: string | null | undefined): NoticeLang =>
  lang === "mr" || lang === "hi" ? lang : "en";

export function StartFromPhoto({
  estate,
  onDone,
}: {
  /** Her form's state now: the photo's check is asked with it when her place was not found. */
  estate: "mh" | "mp";
  onDone: (located: Located) => void;
}) {
  const { t, lang } = useI18n();
  const asked = asLang(lang);
  const qc = useQueryClient();
  const status = useLiveLocation();
  const me = useMe();
  const signedIn = me.data?.signedIn === true;
  const heading = useRef<HTMLHeadingElement>(null);
  const buttonCropFn = useServerFn(getButtonCrop);
  const cropFn = useServerFn(checkButtonCrop);
  const locateFn = useServerFn(locateMe);
  const keepAccountFn = useServerFn(keepMyLocation);
  const keepPhoneFn = useServerFn(keepPlaceOnPhone);
  const endPhoneFn = useServerFn(endPlaceOnPhone);

  // a secure page with the browser's location, known only in the browser (her server draws no button)
  const secure = useSecurePage();

  const [phase, setPhase] = useState<Phase>("closed");
  const [photo, setPhoto] = useState<string | null>(null);
  const [crop, setCrop] = useState<CropPart | null>(null);
  const [place, setPlace] = useState<PlacePart | null>(null);
  const [answer, setAnswer] = useState<{ a: LocateAnswer; point: Point; lang: NoticeLang } | null>(
    null,
  );
  // the notice a 409 sent back, shown again in place of the one read (her next press sends its version)
  const [override, setOverride] = useState<Notice | null>(null);
  const [noticeChanged, setNoticeChanged] = useState(false);
  const [keepError, setKeepError] = useState<string | null>(null);
  const [kept, setKept] = useState(false);
  const [confirmKey, setConfirmKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [check, setCheck] = useState<{ card: Card; list: CropItem[] } | null>(null);
  const [crisis, setCrisis] = useState<Extract<PlantResult, { kind: "crisis" }> | null>(null);
  const [another, setAnother] = useState("");

  const read = useLocationNotice(phase !== "closed");
  const fields = useNoticeFields();
  const shownNotice = override ?? read.notice;
  useEffect(() => {
    if (phase !== "closed") heading.current?.focus();
  }, [phase]);

  if (!buttonDrawn(status, secure)) return null;

  const reset = () => {
    forgetHeldPoint();
    setPhoto(null);
    setCrop(null);
    setPlace(null);
    setAnswer(null);
    setOverride(null);
    setNoticeChanged(false);
    setKeepError(null);
    setKept(false);
    setBusy(false);
    setCheck(null);
    setCrisis(null);
    setAnother("");
  };
  /** "Back to the form": nothing filled, and no place held for her trips. */
  const cancel = () => {
    reset();
    setPhase("closed");
  };
  const press = async () => {
    reset();
    setPhase("reading");
    let on = false;
    try {
      on = (await buttonCropFn()).enabled === true;
    } catch {
      on = false;
    }
    if (on) setPhase("photo");
    else {
      setCrop({ status: "failed", why: "off" });
      setPhase("place");
    }
  };
  const takePhoto = async (file: File) => {
    // over 12 MB (null) or unreadable on her phone (""): nothing is sent, and her crop's row says which
    const image = await photoToSend(file);
    if (image === null) setCrop({ status: "failed", why: "too_large" });
    else if (!image) setCrop({ status: "failed", why: "unreadable" });
    else setPhoto(image);
    setPhase("place");
  };

  // ---------------------------------------------------------------------------------------------- her place
  const placeDone = (p: PlacePart) => {
    setPlace(p);
    void runCheck(p);
  };
  const shareLocation = async (shownLang: NoticeLang) => {
    const notice = shownNotice;
    if (!notice) return;
    setNoticeChanged(false);
    setPhase("asking");
    const got = await askBrowser(status.decimals);
    if (!got.ok) return placeDone({ status: "failed", why: got.why });
    setPhase("locating");
    let r: Awaited<ReturnType<typeof locateFn>>;
    try {
      r = await locateFn({
        data: {
          lat: got.point.lat,
          lon: got.point.lon,
          ...(got.point.accuracy_m === undefined ? {} : { accuracy_m: got.point.accuracy_m }),
          notice_version: notice.notice_version,
          lang: shownLang,
          purpose: "use_once",
        },
      });
    } catch {
      return placeDone({ status: "failed", why: "unavailable" });
    }
    if (!r.ok) {
      const fresh =
        r.problem.code === "notice_changed" ? noticeOf(r.problem.facts?.["notice"], fields) : null;
      if (fresh) {
        // her press met a changed notice: shown as AIAIC sent it; her next press asks again (never by itself)
        setOverride(fresh);
        setNoticeChanged(true);
        setPhase("place");
        return;
      }
      return placeDone({ status: "failed", why: placeWhyOf(r.problem.code) });
    }
    const a = locateAnswerOf(r.data);
    if (!a) return placeDone({ status: "failed", why: "unavailable" });
    setAnswer({ a, point: got.point, lang: shownLang });
    setPhase("confirm");
  };
  const confirmPlace = async (p: PlacePart, keep: boolean) => {
    if (!answer || !p.state || !p.district) return;
    const { a } = answer;
    // her point as AIAIC rounded it (its answer's), with the accuracy her phone said
    const point: Point = {
      lat: a.point?.lat ?? answer.point.lat,
      lon: a.point?.lon ?? answer.point.lon,
      ...(answer.point.accuracy_m === undefined ? {} : { accuracy_m: answer.point.accuracy_m }),
    };
    // the version of the words she read beside the box: the notice a refused keep sent again (409), else the one agreed
    const keptVersion =
      override?.notice_version ?? a.notice_version ?? shownNotice?.notice_version ?? "";
    const keptLang = asLang(a.lang ?? answer.lang);
    if (keep) {
      setBusy(true);
      setKeepError(null);
      let refused: { code: string; notice: Notice | null } | null = null;
      try {
        if (signedIn) {
          const r = await keepAccountFn({
            data: {
              lat: point.lat,
              lon: point.lon,
              state: p.state,
              district: p.district,
              ...(p.taluka ? { taluka: p.taluka } : {}),
              notice_version: keptVersion,
              lang: keptLang,
            },
          });
          if (!r.ok)
            refused = {
              code: r.problem.code,
              notice: noticeOf(r.problem.facts?.["notice"], fields),
            };
          else void qc.invalidateQueries({ queryKey: ["aiaic-my-location"] });
        } else {
          const r = await keepPhoneFn({ data: { notice_version: keptVersion, lang: keptLang } });
          if (!r.ok)
            refused = {
              code: r.problem.code,
              notice: noticeOf(r.problem.facts?.["notice"], fields),
            };
          else {
            // only after AIAIC recorded her yes: this phone's copy, her point as AIAIC rounded it
            const wrote = writePhonePlace({
              lat: point.lat,
              lon: point.lon,
              state: p.state,
              district: p.district,
              taluka: p.taluka ?? null,
              notice_version: keptVersion,
            });
            if (!wrote) {
              // nothing kept on her phone: her yes is ended at AIAIC too
              void endPhoneFn().catch(() => undefined);
              refused = { code: "not_written", notice: null };
            }
          }
        }
      } catch {
        refused = { code: "unreachable", notice: null };
      }
      setBusy(false);
      if (refused) {
        // the confirm step again, its box unticked, nothing kept and nothing withdrawn (LOC-WEB's check, F-05)
        if (refused.code === "notice_changed" && refused.notice) setOverride(refused.notice);
        setKeepError(
          refused.code === "notice_changed"
            ? "aiaic.location.keep.again"
            : "aiaic.location.keep.failed",
        );
        setConfirmKey((k) => k + 1);
        return;
      }
      setKept(true);
    }
    holdPoint({
      point,
      noticeVersion: a.notice_version ?? keptVersion,
      lang: keptLang,
      purpose: "use_once",
      state: p.state,
      district: p.district,
      taluka: p.taluka ?? null,
      kept: false,
      // given to the advice her form asks next (`heldPointAsked`): no trip takes it before
      advice: null,
    });
    placeDone(p);
  };
  const answerFails = () =>
    placeDone({
      status: "failed",
      why: answer?.a.state === "outside" ? "outside" : "nothing_near",
    });
  const chooseMyself = () => placeDone({ status: "skipped", why: "myself" });

  // ----------------------------------------------------------------------------------------- the crop, after
  const runCheck = async (p: PlacePart) => {
    if (!photo) {
      setPhase("done");
      return;
    }
    setPhase("checking");
    let list: CropItem[] = [];
    const found = p.status === "found" && Boolean(p.district) && Boolean(p.state);
    if (found) {
      // her confirmed district's crop list, read as her form reads it (the same key: one read for both)
      const crops = await qc
        .fetchQuery({
          queryKey: ["places-crops", p.district, p.state, asked],
          queryFn: () =>
            getPlacesCrops({
              data: { district: p.district ?? "", state: p.state ?? estate, lang: asked },
            }),
          staleTime: 5 * 60_000,
        })
        .catch(() => null);
      list = crops?.ok ? crops.crops.map((c) => ({ crop: c.crop, name: c.name || c.crop })) : [];
    }
    const labels = list.map((c) => c.crop);
    let result: PlantResult;
    try {
      result = await cropFn({
        data: {
          image: photo,
          state: p.state ?? estate,
          lang: asked,
          ...(found ? { listed: labels } : {}),
        },
      });
    } catch {
      result = { kind: "failed", fail: "unreachable", fetchedAt: "" };
    }
    if (result.kind === "crisis") {
      setCrisis(result);
      setPhase("crisis");
      return;
    }
    if (result.kind === "failed") {
      setCrop({ status: "failed", why: cropWhyOf(result.fail) });
      setPhase("done");
      return;
    }
    setCheck({ card: result, list });
    const pf = result.photoFirst;
    const offered =
      (pf?.correct === "fill" && pf.fill !== null && labels.includes(pf.fill)) ||
      (pf?.correct === "ask" && pf.choices.some((c) => labels.includes(c)));
    if (!pf) setCrop({ status: "failed", why: "off" });
    else if (!offered)
      setCrop({
        status: "failed",
        why: pf.correct === "suggest" ? (labels.length ? "not_on_list" : "no_list") : "not_sure",
      });
    setPhase("crop");
  };
  const nameOf = (label: string): string | null =>
    check?.list.find((c) => c.crop === label)?.name ?? (asked === "en" ? displayName(label) : null);
  const chooseCrop = (label: string) => {
    setCrop({ status: "found", label, name: nameOf(label) ?? label });
    setPhase("done");
  };

  const finish = () => {
    const located: Located = {
      crop: crop ?? { status: "skipped", why: "no_photo" },
      place: place ?? { status: "skipped", why: "myself" },
    };
    // HER PHOTO GOES WITH HER TO HER SELL PAGE FOR THE CROP SHE KEPT (push 13): held in this tab's memory only
    if (located.crop.status === "found" && located.crop.label)
      carryPhoto(located.crop.label, photo);
    setPhase("closed");
    onDone(located);
  };

  if (phase === "closed")
    return (
      <section data-testid="loc" data-phase="closed" className="space-y-2">
        <button
          type="button"
          data-testid="loc-open"
          onClick={() => void press()}
          className="flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 border-primary bg-primary px-4 py-3 text-left text-lg font-extrabold text-primary-foreground shadow-md transition hover:bg-primary/90"
        >
          <MapPin aria-hidden className="size-6 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{t("aiaic.location.button")}</span>
        </button>
        <p className="break-words text-sm text-foreground/75">{t("aiaic.location.button_lead")}</p>
      </section>
    );

  const stepTitle =
    phase === "reading" || phase === "photo"
      ? t("aiaic.location.photo.title")
      : phase === "checking" || phase === "crop" || phase === "crisis"
        ? t("aiaic.location.check.title")
        : phase === "done"
          ? t("aiaic.location.result.title")
          : phase === "confirm"
            ? t("aiaic.location.confirm.title")
            : t("aiaic.location.place.title");
  const labels = check?.list.map((c) => c.crop) ?? [];
  // THE NEXT STEP SLIDES IN (the owner's rule of 11 Nov 2026; LOC-DESIGN's review, A1): each step's part, its title and
  // body, is drawn anew when the step changes, with her step kit's own motion (`kit/StepFlow.tsx`), so its slide answers
  // her press once; none under her phone's reduced-motion setting (`motion-safe:`). A status within a step moves
  // nothing: the photo with its reading line, the place with "asking" and "finding", the crop with "checking" and a
  // crisis answer (the crisis card arrives with no motion of its own).
  const view =
    phase === "reading" || phase === "photo"
      ? "photo"
      : phase === "place" || phase === "asking" || phase === "locating"
        ? "place"
        : phase === "checking" || phase === "crop" || phase === "crisis"
          ? "crop"
          : phase;

  return (
    <section
      data-testid="loc"
      data-phase={phase}
      className="space-y-4 rounded-3xl border-2 border-primary/40 bg-card p-4 sm:p-5"
    >
      <div
        key={view}
        data-testid="loc-view"
        data-step={view}
        className="space-y-4 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-200"
      >
        <h2
          ref={heading}
          tabIndex={-1}
          data-testid="loc-step"
          className="flex items-center gap-2 break-words text-lg font-extrabold outline-none sm:text-xl"
        >
          <MapPin aria-hidden className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 flex-1 break-words">{stepTitle}</span>
        </h2>

        {phase === "reading" ? (
          <Working text={t("aiaic.location.photo.checking_on")} testid="loc-reading" />
        ) : null}

        {phase === "photo" ? (
          <div className="space-y-3" data-testid="loc-photo-step">
            <p className="break-words text-sm text-foreground/80 sm:text-base">
              {t("aiaic.location.photo.lead")}
            </p>
            <PhotoPick testid="loc-photo" onPick={(file) => void takePhoto(file)} />
            <button
              type="button"
              data-testid="loc-photo-skip"
              onClick={() => {
                setCrop({ status: "skipped", why: "no_photo" });
                setPhase("place");
              }}
              className="min-h-12 w-full rounded-2xl border-2 border-border bg-card px-4 text-base font-bold hover:bg-muted"
            >
              {t("aiaic.location.photo.skip")}
            </button>
          </div>
        ) : null}

        {phase === "place" || phase === "asking" || phase === "locating" ? (
          <div className="space-y-3" data-testid="loc-place">
            {crop?.why === "off" && !photo ? (
              <p className="break-words text-sm text-foreground/80" data-testid="loc-photo-off">
                {t("aiaic.location.photo.off")}
              </p>
            ) : null}
            {photo ? (
              <p
                className="break-words text-sm font-semibold text-foreground/80"
                data-testid="loc-photo-taken"
              >
                {t("aiaic.location.photo.taken")}
              </p>
            ) : null}
            {noticeChanged ? (
              <p
                role="alert"
                className="break-words text-sm font-semibold"
                data-testid="loc-notice-changed"
              >
                {t("aiaic.location.notice.changed")}
              </p>
            ) : null}
            {shownNotice ? (
              <LocationNotice
                notice={shownNotice}
                busy={phase !== "place"}
                onUse={(shown) => void shareLocation(shown)}
                onChoose={chooseMyself}
              />
            ) : read.failed ? (
              <div className="space-y-2" role="alert" data-testid="loc-notice-failed">
                <p className="break-words text-sm font-semibold">
                  {t("aiaic.location.notice.failed")}
                </p>
                <button
                  type="button"
                  onClick={() => placeDone({ status: "failed", why: "unavailable" })}
                  className="min-h-12 w-full rounded-2xl border-2 border-border bg-card px-4 text-base font-bold hover:bg-muted"
                  data-testid="loc-go-on"
                >
                  {t("aiaic.location.keep.continue")}
                </button>
              </div>
            ) : (
              <Working text={t("aiaic.location.place.reading")} testid="loc-notice-reading" />
            )}
            {phase === "asking" ? (
              <Working text={t("aiaic.location.place.asking")} testid="loc-asking" />
            ) : null}
            {phase === "locating" ? (
              <Working text={t("aiaic.location.place.finding")} testid="loc-locating" />
            ) : null}
          </div>
        ) : null}

        {phase === "confirm" && answer ? (
          <Confirm
            key={confirmKey}
            answer={answer.a}
            keepLabel={
              status.keep_enabled === true && shownNotice ? keepWords(shownNotice, signedIn) : null
            }
            keepError={keepError ? t(keepError) : null}
            busy={busy}
            onUse={(p, keep) => void confirmPlace(p, keep)}
            onChoose={chooseMyself}
            onGoOn={answerFails}
          />
        ) : null}

        {phase === "checking" ? <Working text={t("plant.working")} testid="loc-checking" /> : null}

        {phase === "crisis" && crisis ? (
          <div role="alert" data-testid="loc-crisis">
            <PlantCrisisCard crisis={crisis.crisis} />
          </div>
        ) : null}

        {phase === "crop" && check ? (
          <div className="space-y-3" data-testid="loc-crop">
            <PhotoFirstAnswer
              card={check.card}
              listed={crop ? [] : labels}
              nameOf={nameOf}
              onFill={chooseCrop}
            />
            {!crop && check.list.length > 0 ? (
              <AnotherCrop
                list={check.list}
                value={another}
                onChange={setAnother}
                onUse={chooseCrop}
              />
            ) : null}
            {crop ? (
              <button
                type="button"
                onClick={() => setPhase("done")}
                data-testid="loc-crop-go-on"
                className="min-h-12 w-full rounded-2xl border-2 border-border bg-card px-4 text-base font-bold hover:bg-muted"
              >
                {t("aiaic.location.keep.continue")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCrop({ status: "skipped", why: "myself" });
                  setPhase("done");
                }}
                data-testid="loc-crop-myself"
                className="min-h-12 w-full rounded-2xl border-2 border-border bg-card px-4 text-base font-bold hover:bg-muted"
              >
                {t("aiaic.location.choose_myself")}
              </button>
            )}
          </div>
        ) : null}

        {phase === "done" ? (
          <Indicator
            located={{
              crop: crop ?? { status: "skipped", why: "no_photo" },
              place: place ?? { status: "skipped", why: "myself" },
            }}
            kept={kept}
            onFinish={finish}
            onAgain={() => void press()}
          />
        ) : null}
      </div>
      {phase !== "done" ? (
        <button
          type="button"
          onClick={cancel}
          data-testid="loc-cancel"
          className="min-h-11 text-sm font-bold text-primary underline"
        >
          {t("aiaic.location.cancel")}
        </button>
      ) : null}
    </section>
  );
}

function Working({ text, testid }: { text: string; testid: string }) {
  return (
    <p
      role="status"
      className="flex items-center gap-2 text-base font-semibold"
      data-testid={testid}
    >
      <Loader2 aria-hidden className="size-5 shrink-0 motion-safe:animate-spin" />
      <span className="min-w-0 flex-1 break-words">{text}</span>
    </p>
  );
}

/** "Another crop from the list": her confirmed district's crops, named in her language. */
function AnotherCrop({
  list,
  value,
  onChange,
  onUse,
}: {
  list: CropItem[];
  value: string;
  onChange: (v: string) => void;
  onUse: (label: string) => void;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-base font-bold">
        {t("aiaic.location.check.another")}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-testid="loc-another"
        className="block min-h-14 w-full rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold"
      >
        <option value="">{t("aiaic.location.check.another")}</option>
        {list.map((c) => (
          <option key={c.crop} value={c.crop}>
            {c.name}
          </option>
        ))}
      </select>
      {value ? (
        <button
          type="button"
          onClick={() => onUse(value)}
          data-testid="loc-another-use"
          className="min-h-12 w-full rounded-2xl border-2 border-primary px-4 text-base font-bold text-primary hover:bg-secondary"
        >
          {t("aiaic.location.check.use_another")}
        </button>
      ) : null}
    </div>
  );
}

/**
 * THE CONFIRM STEP: AIAIC's notes in her language and in its order, the districts and talukas AIAIC offers by name with
 * where each came from, pre-selected only as AIAIC pre-selects (both readings agree; never when they differ or the point
 * is coarse), the place services' attribution as their licences word it, layer 3's box unticked, and nothing used until
 * she presses "Use this place". A district's name in her language comes from her form's district list (AIAIC's English
 * name there is its key).
 */
function Confirm({
  answer,
  keepLabel,
  keepError,
  busy,
  onUse,
  onChoose,
  onGoOn,
}: {
  answer: LocateAnswer;
  keepLabel: string | null;
  keepError: string | null;
  busy: boolean;
  onUse: (p: PlacePart, keep: boolean) => void;
  onChoose: () => void;
  onGoOn: () => void;
}) {
  const { t, lang } = useI18n();
  const asked = asLang(lang);
  const qc = useQueryClient();
  const state = estateOfLocate(answer.state);
  const [listed, setListed] = useState<{ key: string; name: string }[]>([]);
  useEffect(() => {
    if (!state) return undefined;
    let live = true;
    void qc
      .fetchQuery({
        queryKey: ["places-districts", state, asked],
        queryFn: () => getPlacesDistricts({ data: { state, lang: asked } }),
        staleTime: 5 * 60_000,
      })
      .then((r) => {
        if (live && r.ok) setListed(r.districts.map((d) => ({ key: d.key, name: d.name })));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [qc, state, asked]);
  const pre = answer.preselected;
  const districts = state ? answer.choices.districts : [];
  const [district, setDistrict] = useState(pre?.district_key ?? "");
  const [taluka, setTaluka] = useState(pre?.taluka ?? "");
  const [keep, setKeep] = useState(false);
  const [missing, setMissing] = useState(false);
  const errorId = useId();
  const dname = useId();
  const tname = useId();
  const ofDistrict = answer.choices.talukas.filter((r) => r.district_key === district);
  const entryOf = (d: LocateDistrict) =>
    listed.find((x) => x.key === d.district_key) ??
    listed.find((x) => x.key.toLowerCase() === d.district_key.toLowerCase()) ??
    null;
  const shownName = (d: LocateDistrict) =>
    entryOf(d)?.name ??
    (asked === "en" ? displayName(d.district_key) : placeName(d.names, asked, d.district_key));
  const from = (row: LocateDistrict | LocateTaluka, withKm: boolean) =>
    (Array.isArray(row.from) ? row.from : [])
      .map((f) => {
        const km = (row as LocateTaluka).km;
        if (f === "aiaic_places")
          return withKm && typeof km === "number"
            ? t("aiaic.location.from.aiaic_places", { km })
            : t("aiaic.location.from.aiaic_places_plain");
        if (f === "geoapify") return t("aiaic.location.from.geoapify");
        if (f === "carved_district") return t("aiaic.location.from.carved_district");
        return t("aiaic.location.from.nearest_district_centre");
      })
      .join("; ");
  const use = () => {
    const d = districts.find((x) => x.district_key === district);
    if (!d || !state) {
      setMissing(true);
      return;
    }
    const r = ofDistrict.find((x) => x.taluka === taluka) ?? null;
    onUse(
      {
        status: "found",
        state,
        district: entryOf(d)?.key ?? d.district_key,
        districtName: shownName(d),
        ...(r ? { taluka: r.taluka, talukaName: placeName(r.names, asked, r.taluka) } : {}),
      },
      keep && keepLabel !== null,
    );
  };
  const attribution = answer.attribution ?? [];
  return (
    <div className="space-y-3" data-testid="loc-confirm">
      {state ? (
        <p className="break-words text-sm font-semibold" data-testid="loc-confirm-state">
          {t("aiaic.location.confirm.state", {
            state: t(state === "mp" ? "state.madhyapradesh" : "state.maharashtra"),
          })}
        </p>
      ) : null}
      <ul className="space-y-1.5" data-testid="loc-notes">
        {answer.notes.map((n) => (
          <li key={n.code} data-code={n.code} className="break-words text-sm text-foreground/85">
            {n.text}
          </li>
        ))}
      </ul>
      {districts.length ? (
        <fieldset className="space-y-2">
          <legend className="text-base font-bold">{t("aiaic.location.confirm.district")}</legend>
          {missing && !district ? (
            <p id={errorId} role="alert" className="text-sm font-bold text-destructive">
              {t("aiaic.location.confirm.pick_district")}
            </p>
          ) : null}
          {districts.map((d) => (
            <label
              key={d.district_key}
              className="flex min-h-12 items-start gap-3 rounded-2xl border-2 border-border px-3.5 py-2.5"
            >
              <input
                type="radio"
                name={dname}
                value={d.district_key}
                checked={district === d.district_key}
                onChange={() => {
                  setDistrict(d.district_key);
                  setTaluka("");
                }}
                aria-describedby={missing && !district ? errorId : undefined}
                className="mt-1 size-5 shrink-0"
                data-testid="loc-district"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-base font-semibold" data-name="">
                  {shownName(d)}
                </span>
                <span className="block break-words text-xs text-muted-foreground">
                  {from(d, false)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}
      {district && ofDistrict.length ? (
        <fieldset className="space-y-2">
          <legend className="text-base font-bold">{t("aiaic.location.confirm.taluka")}</legend>
          <label className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-border px-3.5 py-2">
            <input
              type="radio"
              name={tname}
              value=""
              checked={taluka === ""}
              onChange={() => setTaluka("")}
              className="size-5 shrink-0"
              data-testid="loc-taluka-whole"
            />
            <span className="min-w-0 flex-1 break-words text-base font-semibold">
              {t("aiaic.taluka.whole_district")}
            </span>
          </label>
          {ofDistrict.map((r) => (
            <label
              key={r.taluka}
              className="flex min-h-12 items-start gap-3 rounded-2xl border-2 border-border px-3.5 py-2.5"
            >
              <input
                type="radio"
                name={tname}
                value={r.taluka}
                checked={taluka === r.taluka}
                onChange={() => setTaluka(r.taluka)}
                className="mt-1 size-5 shrink-0"
                data-testid="loc-taluka"
              />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-base font-semibold" data-name="">
                  {placeName(r.names, asked, r.taluka)}
                </span>
                <span className="block break-words text-xs text-muted-foreground">
                  {from(r, true)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}
      {keepLabel && districts.length ? (
        <label
          className="flex min-h-12 items-start gap-3 rounded-2xl border-2 border-border p-3.5"
          data-testid="loc-keep"
        >
          <input
            type="checkbox"
            checked={keep}
            onChange={(e) => setKeep(e.target.checked)}
            className="mt-1 size-5 shrink-0"
            data-testid="loc-keep-box"
          />
          <span className="min-w-0 flex-1 break-words text-base">{keepLabel}</span>
        </label>
      ) : null}
      {keepError ? (
        <p role="alert" className="break-words text-sm font-semibold" data-testid="loc-keep-error">
          {keepError}
        </p>
      ) : null}
      {attribution.length ? (
        <p
          className="break-words text-xs text-muted-foreground"
          data-testid="loc-attribution"
          data-name=""
        >
          {attribution.map((a, i) => (
            <span key={a.text}>
              {i > 0 ? "; " : ""}
              {a.url && /^https:\/\//.test(a.url) ? (
                <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline">
                  {a.text}
                </a>
              ) : (
                a.text
              )}
              {a.licence ? ` (${a.licence})` : ""}
            </span>
          ))}
        </p>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        {districts.length ? (
          <button
            type="button"
            disabled={busy}
            data-testid="loc-confirm-use"
            onClick={use}
            className="min-h-14 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60"
          >
            {busy ? t("aiaic.location.keep.saving") : t("aiaic.location.confirm.yes")}
          </button>
        ) : (
          <button
            type="button"
            data-testid="loc-go-on"
            onClick={onGoOn}
            className="min-h-14 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            {t("aiaic.location.keep.continue")}
          </button>
        )}
        <button
          type="button"
          data-testid="loc-confirm-choose"
          onClick={onChoose}
          className="min-h-14 rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold hover:bg-muted"
        >
          {t("aiaic.location.choose_myself")}
        </button>
      </div>
    </div>
  );
}

const MARK = {
  found: { Icon: CheckCircle2, tone: "text-primary" },
  failed: { Icon: XCircle, tone: "text-destructive" },
  skipped: { Icon: MinusCircle, tone: "text-muted-foreground" },
} as const;

/** One row of the indicator: a mark (hidden from a screen reader) beside the one sentence it reads, which names the part
 *  and what came of it once (push 3's audit, AUD-14: the part's name and the mark's word drawn above the sentence said
 *  "Crop" and "found" twice; the website draws its row the same way). */
function Row({
  which,
  status,
  sentence,
}: {
  which: "crop" | "place";
  status: PartStatus;
  sentence: string;
}) {
  const m = MARK[status];
  return (
    <li
      className="flex items-start gap-2 rounded-2xl border-2 border-border p-3"
      data-testid={`loc-row-${which}`}
      data-status={status}
    >
      <span aria-hidden className={`mt-0.5 inline-flex shrink-0 ${m.tone}`}>
        <m.Icon className="size-5 shrink-0" />
      </span>
      <span
        className="block min-w-0 break-words text-base font-semibold"
        data-testid={`loc-row-${which}-sentence`}
      >
        {sentence}
      </span>
    </li>
  );
}

/** THE INDICATOR (the owner's rule of 10 Dec 2026), then her press to the form, or "Try again". */
function Indicator({
  located,
  kept,
  onFinish,
  onAgain,
}: {
  located: Located;
  kept: boolean;
  onFinish: () => void;
  onAgain: () => void;
}) {
  const { t } = useI18n();
  const { crop, place } = located;
  const cropSentence =
    crop.status === "found"
      ? t("aiaic.location.crop.found", { name: crop.name ?? crop.label ?? "" })
      : t(`aiaic.location.crop.${crop.why ?? (crop.status === "skipped" ? "myself" : "off")}`);
  const placeValue = [
    place.talukaName,
    place.districtName,
    place.state ? t(place.state === "mp" ? "state.madhyapradesh" : "state.maharashtra") : null,
  ]
    .filter(Boolean)
    .join(", ");
  const placeSentence =
    place.status === "found"
      ? t("aiaic.location.place.found", { place: placeValue })
      : t(
          `aiaic.location.place.${place.why ?? (place.status === "skipped" ? "myself" : "unavailable")}`,
        );
  const anyFound = crop.status === "found" || place.status === "found";
  return (
    <div className="space-y-3" data-testid="loc-done">
      <ul className="space-y-2" data-testid="loc-indicator">
        <Row which="crop" status={crop.status} sentence={cropSentence} />
        <Row which="place" status={place.status} sentence={placeSentence} />
      </ul>
      {kept && place.status === "found" ? (
        <p className="break-words text-sm font-semibold" data-testid="loc-kept">
          {t("aiaic.location.keep.kept")}
        </p>
      ) : null}
      {place.why && SETTINGS_WHY.includes(place.why) ? (
        <details className="text-sm" data-testid="loc-settings">
          <summary className="min-h-11 cursor-pointer font-bold text-primary">
            {t("aiaic.location.fail.settings")}
          </summary>
          <p className="mt-1 break-words text-foreground/85">
            {t("aiaic.location.fail.settings_text")}
          </p>
        </details>
      ) : null}
      <div className="grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={onFinish}
          data-testid="loc-finish"
          className="min-h-14 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          {anyFound ? t("aiaic.location.done.fill") : t("aiaic.location.done.to_form")}
        </button>
        <button
          type="button"
          onClick={onAgain}
          data-testid="loc-again"
          className="min-h-14 rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold hover:bg-muted"
        >
          {t("aiaic.location.try_again")}
        </button>
      </div>
    </div>
  );
}
