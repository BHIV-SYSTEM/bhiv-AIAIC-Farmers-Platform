/**
 * HER OWN PHOTO WITH HER LOT (push 13, 1 Jan 2027; reports/crop_images_2026-12-31/03_PLAN.md 3.2 to 3.4): the parts her
 * sell page and her lot's page draw it with, in her earlier look's own parts (her `PhotoPick`, the photo preview's look,
 * her buttons, `ProblemCard`). Whether her photo goes with a lot, and who sees it, is AIAIC's answer only.
 *
 * - HER ONE CHOICE, ONCE (`PhotoChoice`): the first time a lot of hers has a photo and AIAIC says her photo consent is
 *   offered but not given, "Show this photo with your lot so buyers see your crop?" with AIAIC's own notice folded under
 *   "What this means". "Yes, show it" sends her yes with the notice's version and the language it was shown in (AIAIC's
 *   route 5, field `photo`); "Not now" keeps the sample and this phone asks again only after NOT_NOW_DAYS (a convenience
 *   kept in her browser with her account's mark, never a consent: `notNowRecently`). Her yes stands at AIAIC: her later
 *   lots carry her photo with no question ("Your photo will show with your lot", with "Don't add this one").
 * - NOT OFFERED (a real farmer before the owner's go-live, AIAIC's switches off, no grievance contact named): nothing is
 *   asked that AIAIC cannot keep; "Only you see this photo: it stays on your phone", with AIAIC's reason.
 * - THE SENDING (`useLotPhotoSender`), after her lot is listed: a press through `press`, one key a press (kept while no
 *   answer came, so "Try again" is the same press); a failure is said on her lot with "Try again", never silent, and held
 *   in the page's memory for her lot's page in this visit (`holdFailedPhoto`).
 */
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, Loader2, RefreshCw } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

import { PhotoPick } from "@/components/farm/PhotoPick";
import { usePress } from "@/lib/aiaic-crisis";
import { useMySharing } from "@/lib/aiaic-hooks";
import { useMe } from "@/lib/aiaic-me";
import { accountMark } from "@/lib/aiaic-today";
import {
  answerLanded,
  newPressKey,
  photoChoice,
  problem,
  type AiaicListing,
  type AiaicProblem,
  type AiaicResult,
  type PhotoChoice,
  type XNotice,
} from "@/lib/aiaic-trade";
import { addLotPhoto, removeLotPhoto, shareMyPhoto } from "@/lib/aiaic-trade.functions";
import {
  carriedEntry,
  carriedPhoto,
  carriedVersion,
  dropCarriedPhoto,
  failedPhoto,
  forgetFailedPhoto,
  holdFailedPhoto,
  subscribeCarried,
} from "@/lib/carried-photo";
import { photoLineOf, type HerPhoto, type NotFit } from "@/lib/crop-pictures";
import { useI18n } from "@/lib/i18n";
import { photoToSend } from "@/lib/photo-shrink";
import { cn } from "@/lib/utils";

import { ProblemCard } from "./AiaicBits";
import { CropPicture, PictureMark, usePictureShown } from "./CropPicture";

type Lang = "en" | "mr" | "hi";

/** The photo carried for this crop in the page's memory, as it changes (none on the server). */
export function useCarriedPhoto(crop: string | null | undefined): string | null {
  useSyncExternalStore(subscribeCarried, carriedVersion, () => 0);
  return typeof window === "undefined" ? null : carriedPhoto(crop);
}

/** The photo carried now and its crop, as it changes (none on the server). */
export function useCarriedEntry(): { crop: string; photo: string } | null {
  useSyncExternalStore(subscribeCarried, carriedVersion, () => 0);
  return typeof window === "undefined" ? null : carriedEntry();
}

/** A failed sending of this lot's photo, held in the page's memory for "Try again" in this visit. */
export function useFailedPhoto(
  listingId: string,
): { photo: string; key: string; code: string } | null {
  useSyncExternalStore(subscribeCarried, carriedVersion, () => 0);
  return typeof window === "undefined" ? null : failedPhoto(listingId);
}

// ------------------------------------------------------------------------------------------- "Not now"

/** Where this phone keeps that she pressed "Not now" (her account's mark and the moment: never a photo, never a consent). */
export const NOT_NOW_KEY = "aiaic.photo.not_now";
/** How long "Not now" keeps the question away on this phone. */
export const NOT_NOW_DAYS = 30;

/** True while her "Not now" of the last NOT_NOW_DAYS days stands on this phone, for her account only. */
export function notNowRecently(who: string | null, now: number = Date.now()): boolean {
  if (!who) return false;
  try {
    const raw = window.localStorage.getItem(NOT_NOW_KEY);
    if (!raw) return false;
    const v = JSON.parse(raw) as { who?: unknown; at?: unknown };
    if (v.who !== who || typeof v.at !== "number") return false;
    return now - v.at >= 0 && now - v.at < NOT_NOW_DAYS * 24 * 60 * 60_000;
  } catch {
    return false;
  }
}

/** Her "Not now" kept on this phone (her account's mark and the moment); nothing kept when the phone keeps nothing. */
export function keepNotNow(who: string | null, now: number = Date.now()): void {
  if (!who) return;
  try {
    window.localStorage.setItem(NOT_NOW_KEY, JSON.stringify({ who, at: now }));
  } catch {
    /* a phone that keeps nothing: the question comes again */
  }
}

// ------------------------------------------------------------------------------------------- her words of a refusal

/** The kinds of photo her phone draws again before sending (`photo-shrink.ts`), leaving their hidden details behind. */
const SENDABLE = /^image\/(jpeg|png|webp)$/;

/** AIAIC's refusals of her photo that her app words itself (AIAIC's contract 17ah). */
const PHOTO_REFUSALS = [
  "photo_type_not_taken",
  "photo_too_large",
  "photo_too_many_pixels",
  "photo_not_readable",
  "photo_too_small",
  "photo_consent_needed",
  // the one worker kept answering (push 13's fix round, P13-9): two made at once, and her own pace
  "photo_busy",
  "photo_too_many",
] as const;

/** A refusal of her photo, in her words where this app holds them; else her app's problem card. */
export function PhotoRefused({ problem, testid }: { problem: AiaicProblem; testid: string }) {
  const { t } = useI18n();
  if ((PHOTO_REFUSALS as readonly string[]).includes(problem.code))
    return (
      <p
        role="alert"
        className="break-words rounded-xl border-2 border-destructive/40 bg-destructive/5 px-3 py-2 text-sm font-semibold text-foreground"
        data-testid={testid}
        data-code={problem.code}
      >
        {t(`aiaic.pic.refused.${problem.code}`)}
      </p>
    );
  return (
    <div data-testid={testid} data-code={problem.code}>
      <ProblemCard problem={problem} />
    </div>
  );
}

// ------------------------------------------------------------------------------------------- "Add your photo"

/**
 * "ADD YOUR PHOTO" (her existing `PhotoPick`: the camera, or a photo she took): made smaller on her phone
 * (`photoToSend`, 1,600 px, JPEG, its hidden details left behind), held in memory only; over 12 MB or unreadable on her
 * phone, said, and nothing is held.
 */
export function AddPhoto({
  testid,
  label,
  onPhoto,
}: {
  testid: string;
  label: string;
  onPhoto: (photo: string) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [refusal, setRefusal] = useState<
    "photo_too_large" | "photo_not_readable" | "photo_type_not_taken" | null
  >(null);
  const [working, setWorking] = useState(false);
  const pick = async (file: File) => {
    // A KIND OF PHOTO HER PHONE CANNOT DRAW AGAIN (HEIC, or a file with no kind: P13-5 of push 13's check) stays on her
    // phone: it would go as she picked it, hidden details and all, and AIAIC takes only JPEG, PNG and WebP anyway
    if (!SENDABLE.test(file.type)) return setRefusal("photo_type_not_taken");
    setWorking(true);
    const photo = await photoToSend(file);
    setWorking(false);
    if (photo === null) return setRefusal("photo_too_large");
    if (!photo) return setRefusal("photo_not_readable");
    setRefusal(null);
    setOpen(false);
    onPhoto(photo);
  };
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-primary/50 px-4 text-base font-bold text-primary"
        data-testid={testid}
      >
        {label}
      </button>
    );
  return (
    <div className="space-y-2" data-testid={`${testid}-open`}>
      <PhotoPick testid={`${testid}-pick`} onPick={(file) => void pick(file)} />
      {working ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"
        >
          <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" />
          {t("plant.working")}
        </p>
      ) : null}
      {refusal ? (
        <p
          role="alert"
          className="break-words rounded-xl border-2 border-destructive/40 bg-destructive/5 px-3 py-2 text-sm font-semibold text-foreground"
          data-testid={`${testid}-refused`}
          data-code={refusal}
        >
          {t(`aiaic.pic.refused.${refusal}`)}
        </p>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------------------------------- her one choice

/** AIAIC's photo notice in her language, folded under "What this means" (her yes is to these words). */
function PhotoNotice({ notice, lang }: { notice: XNotice; lang: Lang }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-1 text-sm font-bold text-primary"
        data-testid="photo-notice-toggle"
      >
        <ChevronDown
          className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
          aria-hidden
        />
        {t("aiaic.pic.what")}
      </button>
      {open ? (
        <div
          className="mt-1 space-y-1 rounded-xl bg-muted p-3 text-sm text-foreground"
          data-testid="photo-notice"
          data-version={notice.version}
        >
          {notice[lang].map((p, i) => (
            <p key={i} className={i === 0 ? "font-extrabold" : ""}>
              {p}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** What her one choice came to in this visit (AIAIC's answer to her press, or her "Not now" on this phone). */
export type ChoiceSaid = "none" | "yes" | "not_now";

/**
 * HER ONE CHOICE AND WHAT SHE IS TOLD OF HER PHOTO (a photo of hers is on this sale): the question once while AIAIC
 * offers it; else the line for where her photo goes. `said` and `onSaid` are the page's (the sale sends her photo only
 * on AIAIC's yes).
 */
export function PhotoChoiceBlock({
  choice,
  notice,
  reading,
  said,
  notNow,
  onSaid,
  onNotNow,
  onDontAdd,
}: {
  choice: PhotoChoice | null;
  notice: XNotice | null;
  reading: boolean;
  said: ChoiceSaid;
  notNow: boolean;
  onSaid: () => void;
  onNotNow: () => void;
  onDontAdd: () => void;
}) {
  const { t, lang } = useI18n();
  const shownIn: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const qc = useQueryClient();
  const press = usePress();
  const fn = useServerFn(shareMyPhoto);
  const [key, setKey] = useState(newPressKey);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [noticeNow, setNoticeNow] = useState<XNotice | null>(null);
  const shown = noticeNow ?? notice;
  const yes = async () => {
    if (busy || !shown) return;
    setBusy(true);
    setRefusal(null);
    const r = await press(() =>
      fn({
        data: {
          key,
          field: "photo",
          share: true,
          notice_version: shown.version,
          shown_in: shownIn,
        },
      }),
    );
    setBusy(false);
    if (r.ok && r.data.shared) {
      setKey(newPressKey());
      onSaid();
      await qc.invalidateQueries({ queryKey: ["aiaic-sharing"] });
      return;
    }
    if (r.ok) return setKey(newPressKey());
    if (answerLanded(r)) setKey(newPressKey());
    // AIAIC's words changed since they were read: its newer notice is shown, and her next press sends its version
    const newer = r.problem.facts?.["notice"];
    if (r.problem.code === "unknown_notice_version" && newer && typeof newer === "object") {
      const n = newer as Record<string, unknown>;
      const lines = (v: unknown) =>
        Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 12) : [];
      if (typeof n["version"] === "string")
        setNoticeNow({
          version: n["version"],
          en: lines(n["en"]),
          mr: lines(n["mr"]),
          hi: lines(n["hi"]),
        });
    }
    setRefusal(r.problem);
  };
  const dontAdd = (
    <button
      type="button"
      onClick={onDontAdd}
      className="min-h-11 text-sm font-bold text-foreground/80 underline"
      data-testid="photo-dont-add"
    >
      {t("aiaic.pic.dont_add")}
    </button>
  );
  if (said === "yes" || choice?.kind === "on")
    return (
      <div className="space-y-1" data-testid="photo-choice" data-choice="on">
        <p className="text-sm font-bold text-foreground" data-testid="photo-will-show">
          {t("aiaic.pic.will_show")}
        </p>
        {dontAdd}
      </div>
    );
  if (said === "not_now" || (notNow && choice?.kind === "ask"))
    return (
      <p
        className="text-sm font-semibold text-foreground"
        data-testid="photo-choice"
        data-choice="not_now"
      >
        {t("aiaic.pic.not_now_done")}
      </p>
    );
  if (reading && !choice)
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"
        data-testid="photo-choice"
        data-choice="reading"
      >
        <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" />
        {t("aiaic.share.reading")}
      </p>
    );
  if (choice?.kind === "ask" && shown)
    return (
      <div
        className="space-y-2 rounded-2xl border-2 border-primary/40 bg-card p-3"
        data-testid="photo-choice"
        data-choice="ask"
      >
        <p className="text-base font-extrabold text-foreground" data-testid="photo-q">
          {t("aiaic.pic.q")}
        </p>
        {choice.again && !noticeNow ? (
          <p className="text-sm font-bold text-foreground" data-testid="photo-again">
            {t("aiaic.pic.again")}
          </p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => void yes()}
            aria-disabled={busy ? "true" : undefined}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground"
            data-testid="photo-yes"
          >
            {busy ? t("aiaic.kit.sending") : t("aiaic.pic.yes")}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!busy) onNotNow();
            }}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-border bg-card px-4 text-base font-bold text-foreground"
            data-testid="photo-not-now"
          >
            {t("aiaic.pic.not_now")}
          </button>
        </div>
        <PhotoNotice notice={shown} lang={shownIn} />
        {refusal ? <PhotoRefused problem={refusal} testid="photo-yes-refused" /> : null}
      </div>
    );
  // AIAIC does not offer it now (or said nothing of photos): her photo stays on her phone, and why
  const why =
    choice?.kind === "held" || choice?.kind === "on_held"
      ? choice.why === "photo_not_open_yet" ||
        choice.why === "photo_switched_off" ||
        choice.why === "grievance_contact_not_set"
        ? t(`aiaic.share.why.${choice.why}`)
        : t("aiaic.share.why.other")
      : null;
  return (
    <div className="space-y-1" data-testid="photo-choice" data-choice="only_you">
      <p className="text-sm font-bold text-foreground" data-testid="photo-only-you">
        {t("aiaic.pic.only_you")}
      </p>
      {why ? (
        <p className="text-sm text-muted-foreground" data-testid="photo-only-you-why">
          {why}
        </p>
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------------------------------- the sending

export type Sending =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "added"; photo: HerPhoto | null }
  | { kind: "failed"; problem: AiaicProblem };

/** Her photo sent with her lot (one key a press; the same key again while no answer came), its answer said. */
export function useLotPhotoSender() {
  const fn = useServerFn(addLotPhoto);
  const press = usePress();
  const qc = useQueryClient();
  const [state, setState] = useState<Sending>({ kind: "idle" });
  const send = async (listingId: string, photo: string) => {
    if (state.kind === "sending") return;
    const key = failedPhoto(listingId)?.key ?? newPressKey();
    setState({ kind: "sending" });
    const r = await press(() => fn({ data: { key, listing_id: listingId, image: photo } }));
    if (r.ok) {
      forgetFailedPhoto(listingId);
      dropCarriedPhoto();
      setState({ kind: "added", photo: r.data.photo });
      await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
      return;
    }
    // held in the page's memory for "Try again": the same key while no answer came, a new one after AIAIC's refusal
    holdFailedPhoto(listingId, photo, answerLanded(r) ? newPressKey() : key, r.problem.code);
    setState({ kind: "failed", problem: r.problem });
  };
  /** Another lot started: nothing of this one's sending is said there. */
  const reset = () => setState({ kind: "idle" });
  return { state, send, reset };
}

/** The sending's line on her lot: adding, added, or not added with "Try again" (never silent). */
export function SendingLine({
  state,
  onRetry,
  testid = "photo-sending",
}: {
  state: Sending;
  onRetry: () => void;
  testid?: string;
}) {
  const { t } = useI18n();
  if (state.kind === "sending")
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"
        data-testid={testid}
        data-state="sending"
      >
        <Loader2 aria-hidden className="size-4 shrink-0 animate-spin" />
        {t("aiaic.pic.sending")}
      </p>
    );
  if (state.kind === "added")
    return (
      <p
        role="status"
        className="text-sm font-bold text-foreground"
        data-testid={testid}
        data-state="added"
      >
        {t("aiaic.pic.added")}
      </p>
    );
  if (state.kind === "failed")
    return (
      <div
        role="alert"
        className="space-y-2 rounded-2xl border-2 border-destructive/60 bg-danger-soft p-3"
        data-testid={testid}
        data-state="failed"
      >
        <p className="text-sm font-bold text-foreground">{t("aiaic.pic.failed")}</p>
        {(PHOTO_REFUSALS as readonly string[]).includes(state.problem.code) ? (
          <p className="text-sm font-semibold text-foreground" data-testid={`${testid}-why`}>
            {t(`aiaic.pic.refused.${state.problem.code}`)}
          </p>
        ) : null}
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-destructive px-4 text-sm font-bold text-destructive-foreground"
          data-testid={`${testid}-retry`}
        >
          <RefreshCw aria-hidden className="size-4" />
          {t("aiaic.retry")}
        </button>
      </div>
    );
  return null;
}

// ------------------------------------------------------------------------------------------- her lot's line

/** What her lot says of its photo, from AIAIC's answer alone: who sees it, the check, or why it was taken off. */
export function LotPhotoLine({
  photo,
  notFit,
  testid = "lot-photo-line",
}: {
  photo: HerPhoto | null | undefined;
  notFit: NotFit | null | undefined;
  testid?: string;
}) {
  const { t } = useI18n();
  const line = photoLineOf(photo, notFit);
  const text =
    line.kind === "shown"
      ? t(
          line.buyers && line.partners
            ? "aiaic.pic.line.shown_both"
            : line.buyers
              ? "aiaic.pic.line.shown_buyers"
              : "aiaic.pic.line.shown_partners",
        )
      : line.kind === "waiting"
        ? t("aiaic.pic.line.waiting")
        : line.kind === "team_only"
          ? t("aiaic.pic.line.team_only")
          : line.kind === "not_fit"
            ? t(`aiaic.pic.not_fit.${line.why}`)
            : t("aiaic.pic.line.sample");
  return (
    <p
      className={cn(
        "break-words text-sm",
        line.kind === "not_fit" ? "font-semibold text-foreground" : "text-muted-foreground",
      )}
      data-testid={testid}
      data-line={line.kind}
    >
      {text}
    </p>
  );
}

// ------------------------------------------------------------------------------------------- her lot's page

/**
 * HER LOT'S PHOTO ON ITS PAGE (A17): the hero picture (her photo where AIAIC's answer says so, else the crop's sample),
 * its line, and what she can do: on an open lot with none, "Add your photo" (or "Add another photo" after one was taken
 * off), her one choice when AIAIC asks it, then the sending; a sending that failed in this visit, "Try again"; with her
 * photo, "Remove this photo" (that lot only) and "Stop showing my photos" (all of them, her consent ended: as easy as
 * giving it). Each press through `press`, one key a press.
 */
export function LotPhotoPanel({ lot }: { lot: AiaicListing }) {
  const { t } = useI18n();
  const me = useMe();
  const who = me.data?.signedIn ? accountMark(me.data.username) : null;
  const qc = useQueryClient();
  const press = usePress();
  const removeFn = useServerFn(removeLotPhoto);
  const stopFn = useServerFn(shareMyPhoto);
  const failed = useFailedPhoto(lot.listing_id);
  const [added, setAdded] = useState<string | null>(null);
  const [said, setSaid] = useState<ChoiceSaid>("none");
  const [notNow, setNotNow] = useState(() => notNowRecently(who));
  const [busy, setBusy] = useState<"remove" | "stop" | null>(null);
  const [done, setDone] = useState<"removed" | "stopped" | null>(null);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [key, setKey] = useState(newPressKey);
  const sender = useLotPhotoSender();
  const pending = added ?? failed?.photo ?? null;
  const sharing = useMySharing(Boolean(pending));
  const choice = sharing.data?.ok ? photoChoice(sharing.data.data) : null;
  const notice = sharing.data?.ok ? (sharing.data.data.photo_notice ?? null) : null;
  const sends = Boolean(added) && said !== "not_now" && (said === "yes" || choice?.kind === "on");
  const photo = sender.state.kind === "added" ? sender.state.photo : (lot.photo ?? null);
  const shown = usePictureShown(lot.crop, {
    photo,
    carried: sender.state.kind === "sending" ? pending : added,
  });
  const act = async (what: "remove" | "stop") => {
    if (busy) return;
    setBusy(what);
    setRefusal(null);
    const r: AiaicResult<unknown> =
      what === "remove"
        ? await press(() => removeFn({ data: { key, listing_id: lot.listing_id } }))
        : await press(() => stopFn({ data: { key, field: "photo", share: false } }));
    setBusy(null);
    if (r.ok) {
      setKey(newPressKey());
      setDone(what === "remove" ? "removed" : "stopped");
      sender.reset();
      await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
      if (what === "stop") await qc.invalidateQueries({ queryKey: ["aiaic-sharing"] });
      return;
    }
    if (answerLanded(r)) setKey(newPressKey());
    setRefusal(r.problem);
  };
  const open = lot.status === "open";
  return (
    <div className="mt-3 space-y-2" data-testid="lot-photo-panel">
      {shown.kind !== "nothing" ? (
        <div className="space-y-1">
          <CropPicture
            crop={lot.crop}
            size="hero"
            photo={photo}
            carried={sender.state.kind === "sending" ? pending : added}
            mark={false}
            priority
            testid="lot-hero"
          />
          <PictureMark shown={shown} testid="lot-hero-mark" />
        </div>
      ) : null}
      {sender.state.kind === "idle" && !added ? (
        <LotPhotoLine photo={lot.photo ?? null} notFit={lot.photo_not_fit ?? null} />
      ) : null}
      {done ? (
        <p
          role="status"
          className="rounded-2xl border-2 border-primary bg-card p-3 text-sm font-bold text-foreground"
          data-testid="lot-photo-done"
          data-done={done}
        >
          {t(done === "removed" ? "aiaic.pic.removed" : "aiaic.pic.stopped")}
        </p>
      ) : null}
      {refusal ? <PhotoRefused problem={refusal} testid="lot-photo-refused" /> : null}
      {/* a sending that failed in this visit (her sell page's, or here): said, with "Try again" */}
      {failed && sender.state.kind === "idle" ? (
        <SendingLine
          state={{ kind: "failed", problem: problem(failed.code) }}
          onRetry={() => void sender.send(lot.listing_id, failed.photo)}
          testid="lot-photo-sending"
        />
      ) : null}
      {sender.state.kind !== "idle" ? (
        <SendingLine
          state={sender.state}
          onRetry={() => pending && void sender.send(lot.listing_id, pending)}
          testid="lot-photo-sending"
        />
      ) : null}
      {added && sender.state.kind === "idle" ? (
        <div className="space-y-2">
          <PhotoChoiceBlock
            choice={choice}
            notice={notice}
            reading={sharing.isLoading}
            said={said}
            notNow={notNow}
            onSaid={() => setSaid("yes")}
            onNotNow={() => {
              keepNotNow(who);
              setNotNow(true);
              setSaid("not_now");
            }}
            onDontAdd={() => setAdded(null)}
          />
          {sends ? (
            <button
              type="button"
              onClick={() => void sender.send(lot.listing_id, added)}
              className="flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground"
              data-testid="lot-photo-send"
            >
              {t("aiaic.pic.add")}
            </button>
          ) : null}
        </div>
      ) : null}
      {open && !photo && !added && !failed && sender.state.kind !== "sending" ? (
        <AddPhoto
          testid="lot-photo-add"
          label={t(lot.photo_not_fit ? "aiaic.pic.add_another" : "aiaic.pic.add")}
          onPhoto={(p) => {
            setDone(null);
            setAdded(p);
          }}
        />
      ) : null}
      {photo && !done ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => void act("remove")}
            aria-disabled={busy ? "true" : undefined}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-border bg-card px-4 text-sm font-bold text-foreground"
            data-testid="lot-photo-remove"
          >
            {busy === "remove" ? t("aiaic.kit.sending") : t("aiaic.pic.remove")}
          </button>
          <button
            type="button"
            onClick={() => void act("stop")}
            aria-disabled={busy ? "true" : undefined}
            className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-border bg-card px-4 text-sm font-bold text-foreground"
            data-testid="lot-photo-stop"
          >
            {busy === "stop" ? t("aiaic.kit.sending") : t("aiaic.pic.stop")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
