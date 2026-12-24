import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Bug,
  CheckCircle2,
  CircleHelp,
  Images,
  Leaf,
  Loader2,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  Sprout,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { PhotoPick } from "@/components/farm/PhotoPick";
import {
  ChoiceList,
  ChoiceStep,
  ContinueButton,
  Flow,
  Step,
} from "@/components/farm/aiaic/kit/StepFlow";
import { useStepFlow } from "@/components/farm/aiaic/kit/useStepFlow";
import { useMe } from "@/lib/aiaic-me";
import { accountMark } from "@/lib/aiaic-today";
import { useMarkCrisisOnScreen } from "@/lib/crisis-on-screen";
import { forgetSharedPhoto, keepSharedPhoto, loadSharedPhotos } from "@/lib/farm-storage";
import { useI18n, type Lang } from "@/lib/i18n";
import { photoToSend } from "@/lib/photo-shrink";
import {
  CHECK_OF_HEAD,
  PLANT_CHECKS,
  type PlantCard,
  type PlantCheckName,
  type PlantCrisis,
  type PlantFail,
  type PlantHelpline,
  type PlantRateRefusal,
  type PlantRateRow,
  type PlantResult,
  type PlantTile,
  type PlantTone,
  type SharedPhoto,
} from "@/lib/plant-answer";
import { analyzePlantPhoto, ratePlantCheck, takePlantPhotoBack } from "@/lib/plant.functions";

/**
 * HER PLANT CHECK (lane PL-ANN, 9 Dec 2026; the plan's 11.10, item C1b; AIAIC_BACKEND_CONTRACT.md section 44).
 * Phone-first, one thing at a time: two big buttons (the camera, a saved photo); the photo made smaller on her phone
 * (1,600 px, JPEG 0.85); then AIAIC's answer, every word AIAIC's `farmer_view` in her language, or her own dictionaries':
 * - A CRISIS ANSWER'S CARD FIRST AND ALONE: AIAIC's crisis words leading, the helplines tap-to-call by her own names
 *   for them (`help.*`), and nothing else of the check; a crisis answer to her rating or to "Take my photo back" is
 *   raised here the same way (the one check's PLA-04);
 * - else the visual summary first (the tiles, in the answer's order), then the name with the check that named it
 *   (`answered_by_text`, a backup labelled as one), what it is worth (`lines`), a merged class asked (`ask_which`), the
 *   wilting card and the pest card (amber or grey, never green), the uncalibrated sentence, what this check does not
 *   do, the call, her rating ONE ANSWER AT A TIME (C1c, below; the one check's PLA-03), and a quiet way to her Help tab
 *   (G17);
 * - "not recognised" changes nothing she chose: AIAIC's sentence of what to do next is said, and her crop stays;
 * - at its first step, signed in, the photos she shared that her phone keeps a record of, each with "Take my photo
 *   back" (the one check's PLA-01).
 * Crop disease never reaches her: her server never asks for it, and her reader drops what she may not see.
 */

/** The helplines her dictionaries name, by their digits: Tele-MANAS (14416 and its toll-free number), and the Kisan
 *  Call Centre. */
const HELPLINE_WORDS = new Map<string, string>([
  ["14416", "help.telemanas.name"],
  ["18008914416", "help.telemanas.name"],
  ["18001801551", "help.kcc.name"],
]);
/** Her own list, when AIAIC's crisis answer named no helpline. */
const HELPLINES: PlantHelpline[] = [
  { phone: "14416", name: null },
  { phone: "1800-891-4416", name: null },
  { phone: "1800-180-1551", name: null },
];

/** Each closed code, by her words: its title and its sentence. */
const FAIL_WORDS: Record<PlantFail, readonly [string, string]> = {
  not_set_up: ["plant.notconnected.title", "plant.notconnected.body"],
  too_large: ["plant.fail.title", "plant.fail.too_large"],
  wrong_type: ["plant.fail.title", "plant.fail.wrong_type"],
  not_readable: ["plant.fail.title", "plant.fail.not_readable"],
  too_many: ["plant.fail.title", "plant.fail.too_many"],
  unreachable: ["plant.fail.title", "plant.failed.body"],
  refused: ["plant.fail.title", "plant.fail.refused"],
  unread: ["plant.fail.title", "plant.fail.unread"],
};

const TILE_NAME: Record<PlantCheckName, string> = {
  crop: "plant.tile.crop",
  pest: "plant.tile.pest",
  wilting: "plant.tile.wilting",
};

// whole class names (a class built at run time is dropped from the built stylesheet)
const TONE_CARD: Record<PlantTone, string> = {
  amber:
    "space-y-2 rounded-2xl border-2 border-warning bg-warning-soft p-4 text-warning-foreground sm:p-5",
  grey: "space-y-2 rounded-2xl border-2 border-border bg-muted p-4 text-foreground sm:p-5",
};
const TONE_TILE: Record<PlantTone | "none", string> = {
  amber:
    "flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-warning bg-warning-soft p-2 text-center text-warning-foreground",
  grey: "flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-border bg-muted p-2 text-center text-foreground",
  none: "flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-border bg-card p-2 text-center text-foreground",
};

function tileWords(tile: PlantTile): string {
  if (tile.state === "recognised") return "plant.tile.recognised";
  if (tile.state === "not_available") return "plant.tile.not_available";
  return tile.cannot_tell ? "plant.tile.cannot_tell" : "plant.tile.not_recognised";
}

function TileIcon({ check }: { check: PlantCheckName }) {
  if (check === "pest") return <Bug aria-hidden className="size-6 shrink-0" />;
  if (check === "wilting") return <Sprout aria-hidden className="size-6 shrink-0" />;
  return <Leaf aria-hidden className="size-6 shrink-0" />;
}

/** A number to call, by her word for it (her card's call, and photo-first's). */
export function CallButton({ phone, testid }: { phone: string; testid: string }) {
  const { t } = useI18n();
  return (
    <a
      href={`tel:${phone.replace(/[^0-9+]/g, "")}`}
      data-testid={testid}
      className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 text-base font-bold text-primary-foreground shadow-sm hover:bg-primary/90 sm:inline-flex sm:w-auto sm:px-4"
    >
      <PhoneCall aria-hidden className="size-4 shrink-0" />
      <span>
        {t("plant.call")} {phone}
      </span>
    </a>
  );
}

function Lines({ lines, testid }: { lines: string[]; testid: string }) {
  if (!lines.length) return null;
  return (
    <ul className="space-y-1.5" data-testid={testid}>
      {lines.map((line, i) => (
        <li key={i} className="flex items-start gap-2 text-sm sm:text-base">
          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-current" />
          <span className="min-w-0 flex-1 break-words">{line}</span>
        </li>
      ))}
    </ul>
  );
}

function Said({
  text,
  testid,
  strong = false,
}: {
  text: string | null;
  testid: string;
  strong?: boolean;
}) {
  if (!text) return null;
  return (
    <p
      data-testid={testid}
      className={
        strong ? "break-words text-sm font-bold sm:text-base" : "break-words text-sm sm:text-base"
      }
    >
      {text}
    </p>
  );
}

/** AIAIC's crisis card, first and alone: its words in her language (else hers), the helplines named by her words. */
export function PlantCrisisCard({ crisis }: { crisis: PlantCrisis }) {
  const { t } = useI18n();
  const lines = crisis.helplines.length ? crisis.helplines : HELPLINES;
  // first on her screen: the page's band steps aside while this card shows (push D2)
  useMarkCrisisOnScreen();
  return (
    <div
      role="alert"
      data-crisis=""
      data-testid="plant-crisis"
      className="crisis-face rounded-2xl border-2 border-destructive bg-danger-soft p-4 text-danger-foreground sm:p-5"
    >
      <h3 className="flex items-center gap-2 break-words text-lg font-extrabold sm:text-xl">
        <ShieldAlert aria-hidden className="size-6 shrink-0 text-destructive" />
        <span>{crisis.answer ?? t("plant.crisis.answer")}</span>
      </h3>
      <p className="mt-2 break-words text-base font-semibold">
        {crisis.message ?? t("plant.crisis.message")}
      </p>
      <p className="mt-3 break-words text-base font-bold">
        {crisis.talkNow ?? t("plant.crisis.talk_now")}
      </p>
      <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {lines.map((h) => {
          const digits = h.phone.replace(/[^0-9+]/g, "");
          const known = HELPLINE_WORDS.get(digits);
          return (
            <a
              key={h.phone}
              href={`tel:${digits}`}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-destructive px-3 text-center text-base font-bold text-destructive-foreground shadow hover:opacity-90"
            >
              <PhoneCall aria-hidden className="size-4 shrink-0" />
              <span className="break-words">
                {known ? t(known) : (h.name ?? t("plant.crisis.helpline"))} ({h.phone})
              </span>
            </a>
          );
        })}
      </div>
      <p className="mt-3 break-words text-sm font-semibold">
        {crisis.also ?? t("plant.crisis.also")}
      </p>
      {crisis.privacyNote ? <p className="mt-2 break-words text-xs">{crisis.privacyNote}</p> : null}
    </div>
  );
}

/** A check that ended with no card: her words for its closed code. */
export function PlantFailed({ fail }: { fail: PlantFail }) {
  const { t } = useI18n();
  const [title, body] = FAIL_WORDS[fail];
  return (
    <div
      role="status"
      data-testid="plant-fail"
      data-fail={fail}
      className="rounded-2xl border-2 border-warning bg-warning-soft p-4 text-warning-foreground"
    >
      <p className="break-words text-lg font-bold">{t(title)}</p>
      <p className="mt-1 break-words text-base">{t(body)}</p>
    </div>
  );
}

/**
 * Her card: the tiles first, then each check's answer in the answer's order, then what every answer says, then her
 * rating (`rating`, C1c: after the whole answer, one answer at a time), then her Help. `onWhich`: a merged class's
 * member chosen.
 */
export function PlantAnswer({
  card,
  onWhich,
  rating,
}: {
  card: PlantCard;
  onWhich?: ((key: string) => void) | undefined;
  rating?: ReactNode;
}) {
  const { t } = useI18n();
  const v = card.view;
  const answeredBy =
    v.answered_by_text ?? (card.today?.openModel ? t("plant.today.answered_by") : null);
  const uncalibrated =
    v.uncalibrated ?? (card.today?.uncalibrated ? t("plant.today.uncalibrated") : null);
  const order = card.tiles.length ? card.tiles.map((x) => x.check) : [...PLANT_CHECKS];
  return (
    <div className="space-y-4" lang={v.lang} aria-live="polite" data-testid="plant-card">
      {card.tiles.length ? (
        <ul
          aria-label={t("plant.tiles")}
          className="grid grid-cols-3 gap-2"
          data-testid="plant-tiles"
        >
          {card.tiles.map((tile) => (
            <li
              key={tile.check}
              data-testid={`plant-tile-${tile.check}`}
              data-state={tile.state}
              data-tone={tile.tone ?? "none"}
              className={TONE_TILE[tile.tone ?? "none"]}
            >
              <TileIcon check={tile.check} />
              <span className="block break-words text-sm font-extrabold">
                {t(TILE_NAME[tile.check])}
              </span>
              <span className="block break-words text-xs font-semibold">{t(tileWords(tile))}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {order.map((check) => {
        if (check === "crop")
          return (
            <article
              key="crop"
              data-testid="plant-crop"
              className="space-y-2 rounded-2xl border-2 border-border bg-card p-4 sm:p-5"
            >
              <h3 className="break-words text-xl font-extrabold text-foreground sm:text-2xl">
                {v.headline}
              </h3>
              <Said text={answeredBy} testid="plant-answered-by" strong />
              <Lines lines={v.lines} testid="plant-lines" />
              {v.ask_which && onWhich ? (
                <div className="space-y-2" data-testid="plant-which">
                  <p className="break-words text-base font-bold">{v.ask_which.text}</p>
                  <ChoiceStep
                    label={v.ask_which.text}
                    choices={v.ask_which.members.map((m) => ({
                      value: m.key,
                      label: m.name,
                      testid: `plant-which-${m.key}`,
                    }))}
                    pressed={() => false}
                    onChoose={onWhich}
                  />
                </div>
              ) : null}
              <Said text={v.not_recognised_next} testid="plant-next" strong />
            </article>
          );
        if (check === "wilting" && v.wilting) {
          const w = v.wilting;
          return (
            <article
              key="wilting"
              data-testid="plant-wilting"
              data-tone={w.tone}
              className={TONE_CARD[w.tone]}
            >
              <p className="text-sm font-bold">{w.title}</p>
              <h3 className="break-words text-lg font-extrabold">{w.headline}</h3>
              <Lines lines={w.lines} testid="plant-wilting-lines" />
              <Said text={w.self_check} testid="plant-wilting-self-check" strong />
              <Said text={w.how_often} testid="plant-wilting-how-often" />
              <Said text={w.untested} testid="plant-wilting-untested" />
              <Said text={w.why_line} testid="plant-wilting-why" />
              <Said text={w.uncalibrated} testid="plant-wilting-uncalibrated" strong />
              <Said text={w.not_for_produce} testid="plant-wilting-produce" />
              {w.people ? (
                <div data-testid="plant-wilting-people">
                  <Said text={w.people.text} testid="plant-wilting-people-text" />
                  {w.people.phone ? (
                    <CallButton phone={w.people.phone} testid="plant-wilting-call" />
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        }
        if (check === "pest" && v.pest) {
          const p = v.pest;
          return (
            <article
              key="pest"
              data-testid="plant-pest"
              data-tone={p.tone}
              className={TONE_CARD[p.tone]}
            >
              <p className="text-sm font-bold">{p.title}</p>
              <h3 className="break-words text-lg font-extrabold">{p.headline}</h3>
              <Said text={p.answered_by_text} testid="plant-pest-answered-by" strong />
              <Lines lines={p.lines} testid="plant-pest-lines" />
              <Said text={p.how_often} testid="plant-pest-how-often" />
              <Said text={p.uncalibrated} testid="plant-pest-uncalibrated" strong />
            </article>
          );
        }
        return null;
      })}

      {uncalibrated ? (
        <p
          data-testid="plant-uncalibrated"
          className="break-words rounded-xl border-2 border-warning bg-warning-soft p-3 text-sm font-semibold text-warning-foreground sm:text-base"
        >
          {uncalibrated}
        </p>
      ) : null}
      <Said text={v.what_it_checks} testid="plant-what-it-checks" />
      {v.next_step ? (
        <div
          data-testid="plant-next-step"
          className="rounded-xl border-2 border-primary/30 bg-card p-3.5 sm:p-4"
        >
          <Said text={v.next_step.text} testid="plant-next-step-text" strong />
          {v.next_step.phone ? <CallButton phone={v.next_step.phone} testid="plant-call" /> : null}
        </div>
      ) : null}
      {rating ?? null}
      <Link
        to="/help"
        data-testid="plant-help"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground underline underline-offset-4"
      >
        <CircleHelp aria-hidden className="size-4 shrink-0" />
        {t("plant.help_link")}
      </Link>
    </div>
  );
}

type Verdict = "right" | "wrong" | "not_sure";
const VERDICTS: readonly Verdict[] = ["right", "wrong", "not_sure"];
const VERDICT_WORDS: Record<Verdict, string> = {
  right: "plant.rate.right",
  wrong: "plant.rate.wrong",
  not_sure: "plant.rate.not_sure",
};
/** Each closed group of AIAIC's refusals (`reason_code`), by her words. */
const REFUSED_WORDS: Record<PlantRateRefusal, string> = {
  expired: "plant.rate.refused.expired",
  sign_in: "plant.rate.refused.sign_in",
  sign_in_back: "plant.rate.refused.sign_in_back",
  notice_changed: "plant.rate.refused.notice_changed",
  photo: "plant.rate.refused.photo",
  another_account: "plant.rate.refused.another_account",
  not_saved: "plant.rate.refused.not_saved",
  no_photo_kept: "plant.rate.refused.no_photo_kept",
  other: "plant.rate.refused.other",
  too_many: "plant.rate.refused.too_many",
  unreachable: "plant.rate.refused.unreachable",
};
/** The refusals after which this check takes no rating at all: every other answer to it would be refused the same way. */
const ENDS_RATING: readonly PlantRateRefusal[] = ["expired", "another_account"];
/** The answer each rating is of, by her words. */
const ABOUT_WORDS: Record<PlantCheckName, string> = {
  crop: "plant.rate.about.crop",
  wilting: "plant.rate.about.wilting",
  pest: "plant.rate.about.pest",
};
/** A photo she shared, by the answer she rated with it, in her words. */
const SHARED_WORDS: Record<PlantCheckName, string> = {
  crop: "plant.shared.item.crop",
  wilting: "plant.shared.item.wilting",
  pest: "plant.shared.item.pest",
};
/** On her list of what it is: "I don't know", and the mark before each correction's label (no label is ever taken for
 *  "I don't know"). */
const DONT_KNOW = "none";
const LABEL = "c:";

/**
 * The answers she may rate, one per check, in her card's order: the name's row (the first crop head AIAIC lists), the
 * wilting card's and the pest card's, each only when its answer is drawn on her card.
 */
function rowsInOrder(card: PlantCard): PlantRateRow[] {
  const rating = card.rating;
  if (!rating) return [];
  const v = card.view;
  const order = card.tiles.length ? card.tiles.map((x) => x.check) : [...PLANT_CHECKS];
  const drawn = (check: PlantCheckName) =>
    check === "crop" || (check === "wilting" ? v.wilting !== null : v.pest !== null);
  return order.filter(drawn).flatMap((check) => {
    const row = rating.rows.find((r) => CHECK_OF_HEAD[r.head] === check);
    return row ? [row] : [];
  });
}

/** Her press on "Take my photo back" (`who`: the account her phone keeps it for): a crisis is raised to her plant
 *  check; AIAIC's "taken back", or its word that it holds no photo of hers for that check, forgets her phone's record. */
function useTakeBack(
  state: string,
  onCrisis: (crisis: PlantCrisis) => void,
  onGone: (checkId: string) => void,
) {
  const { lang } = useI18n();
  const asked: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const takeBackFn = useServerFn(takePlantPhotoBack);
  return useMutation({
    mutationFn: async (photo: { checkId: string; who: string | undefined }) =>
      takeBackFn({
        data: {
          checkId: photo.checkId,
          lang: asked,
          state,
          ...(photo.who ? { who: photo.who } : {}),
        },
      }),
    onSuccess: (got, photo) => {
      if (got.kind === "crisis") onCrisis(got.crisis);
      else if (got.kind === "withdrawn" || (got.kind === "refused" && got.code === "no_photo_kept"))
        onGone(photo.checkId);
    },
  });
}

/** What a press on "Take my photo back" got: AIAIC's sentence (else hers), a refusal in her words, or not reached. */
function TakenBackSaid({
  takeBack,
  testid,
}: {
  takeBack: ReturnType<typeof useTakeBack>;
  testid: string;
}) {
  const { t } = useI18n();
  const back = takeBack.data;
  if (back?.kind === "withdrawn")
    return (
      <p className="break-words text-base" role="status" data-testid={testid} data-code="withdrawn">
        {back.message ?? t("plant.withdrawn")}
      </p>
    );
  if (back?.kind !== "refused" && !takeBack.isError) return null;
  return (
    <p
      className="break-words text-base font-semibold"
      role="status"
      data-testid={testid}
      data-code={back?.kind === "refused" ? back.code : "unreachable"}
    >
      {back?.kind === "refused"
        ? (back.message ?? t(REFUSED_WORDS[back.code]))
        : t(REFUSED_WORDS.unreachable)}
    </p>
  );
}

/**
 * HER RATING (lane PL-ANN, 9 Dec 2026; the plan's 11.10, item C1c; AIAIC_BACKEND_CONTRACT.md section 3; the one check's
 * PLA-03): after her whole answer, ONE ANSWER AT A TIME, in her card's order, each on her step kit: Right, Wrong or Not
 * sure; on Wrong, which one it is (that answer's own corrections, each named in her language, or "I don't know");
 * signed in, the photo question alone, once for the whole check (THE PHOTO BOX: never ticked for her, AIAIC's own words
 * beside it, their version sent back with the same photo her check sent); then Send. The next answer slides in once
 * AIAIC has counted this one. A photo kept is kept in her phone's list too (`onPhotoKept`), and taken back under her
 * answer or from that list. Every refusal in her words; AIAIC's crisis answer is raised to her plant check (`onCrisis`).
 */
export function PlantRate({
  card,
  image,
  state,
  onCrisis,
  onPhotoKept,
  onPhotoBack,
}: {
  card: PlantCard;
  /** The photo her check sent (a data URL), or null when none was. */
  image: string | null;
  state: string;
  onCrisis: (crisis: PlantCrisis) => void;
  onPhotoKept: (photo: Omit<SharedPhoto, "day">) => void;
  onPhotoBack: (checkId: string) => void;
}) {
  const { t } = useI18n();
  const rows = useMemo(() => rowsInOrder(card), [card]);
  // the answers AIAIC has counted: the next one opens after them
  const [counted, setCounted] = useState(0);
  if (!card.rating || !rows.length) return null;
  return (
    <section className="space-y-3" data-testid="plant-rate" aria-label={t("plant.rate.title")}>
      {rows.slice(0, counted + 1).map((row, i) => (
        <RateOne
          key={row.head}
          card={card}
          row={row}
          n={i + 1}
          total={rows.length}
          askPhoto={i === 0}
          image={image}
          state={state}
          onCounted={() => setCounted((x) => Math.max(x, i + 1))}
          onCrisis={onCrisis}
          onPhotoKept={onPhotoKept}
          onPhotoBack={onPhotoBack}
        />
      ))}
    </section>
  );
}

/** The photo question: AIAIC's words beside her box, never ticked for her; Continue keeps her answer. */
function PhotoQuestion({
  notice,
  ticked,
  boxRef,
  onAnswer,
}: {
  notice: { text: string; version: string };
  ticked: boolean;
  boxRef: (el: HTMLElement | null) => void;
  onAnswer: (share: boolean) => void;
}) {
  const [on, setOn] = useState(ticked);
  return (
    <>
      <label
        className="flex items-start gap-3 rounded-xl border-2 border-border p-3"
        data-testid="plant-share-box"
      >
        <input
          type="checkbox"
          ref={boxRef}
          checked={on}
          onChange={(e) => setOn(e.target.checked)}
          data-testid="plant-share"
          data-notice-version={notice.version}
          className="mt-1 size-6 shrink-0"
        />
        <span className="break-words text-sm sm:text-base" data-testid="plant-share-notice">
          {notice.text}
        </span>
      </label>
      <ContinueButton onClick={() => onAnswer(on)} testid="plant-share-continue" />
    </>
  );
}

/** One answer's rating, on her step kit: its steps, then what AIAIC said of it. */
function RateOne({
  card,
  row,
  n,
  total,
  askPhoto,
  image,
  state,
  onCounted,
  onCrisis,
  onPhotoKept,
  onPhotoBack,
}: {
  card: PlantCard;
  row: PlantRateRow;
  n: number;
  total: number;
  /** The photo question is asked with this answer: the first she rates (one photo box per check). */
  askPhoto: boolean;
  image: string | null;
  state: string;
  onCounted: () => void;
  onCrisis: (crisis: PlantCrisis) => void;
  onPhotoKept: (photo: Omit<SharedPhoto, "day">) => void;
  onPhotoBack: (checkId: string) => void;
}) {
  const { t, lang } = useI18n();
  const asked: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const rateFn = useServerFn(ratePlantCheck);
  const rating = card.rating;
  const checkId = rating?.checkId ?? "";
  const check = CHECK_OF_HEAD[row.head];
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  // her answer to "then what is it?": a correction's label, or null for "I don't know"
  const [what, setWhat] = useState<{ label: string | null } | null>(null);
  // her answer to the photo question: true only when she ticked the box and pressed Continue
  const [photoSaid, setPhotoSaid] = useState<boolean | null>(null);
  const [notice, setNotice] = useState<{ text: string; version: string } | null>(
    rating?.notice && rating.noticeVersion
      ? { text: rating.notice, version: rating.noticeVersion }
      : null,
  );
  const whatAsked = verdict === "wrong" && row.corrections.length > 0;
  const photoAsked = askPhoto && card.canShare && notice !== null && image !== null;
  const steps = useMemo(
    () => [
      { id: "verdict" },
      ...(whatAsked ? [{ id: "what" }] : []),
      ...(photoAsked ? [{ id: "photo" }] : []),
      { id: "send" },
    ],
    [whatAsked, photoAsked],
  );
  const answers = useMemo(
    () => ({
      verdict,
      what: whatAsked ? what : null,
      photo: photoAsked ? photoSaid : null,
    }),
    [verdict, what, whatAsked, photoSaid, photoAsked],
  );
  const flow = useStepFlow(`plant-rate-${row.head}`, steps, { answers, param: null });
  const takeBack = useTakeBack(state, onCrisis, onPhotoBack);
  const sharing = photoAsked && photoSaid === true && notice !== null && image !== null;
  // ONE PRESS, ONE RATING: a press on its way, in a ref, so a second tap before React draws it sends nothing
  const onItsWay = useRef(false);
  const send = useMutation({
    mutationFn: async (v: Verdict) =>
      rateFn({
        data: {
          checkId,
          head: row.head,
          verdict: v,
          ...(v === "wrong" && whatAsked && what?.label ? { correctLabel: what.label } : {}),
          share: sharing,
          ...(sharing && notice && image ? { noticeVersion: notice.version, image } : {}),
          lang: asked,
          state,
        },
      }),
    onSuccess: (got) => {
      // THE DISTRESS PATH OUTRANKS EVERYTHING: AIAIC's crisis card, raised to her plant check, alone
      if (got.kind === "crisis") onCrisis(got.crisis);
      else if (got.kind === "saved") {
        if (got.photoKept && got.keptFor)
          onPhotoKept({ who: got.keptFor, checkId, head: row.head });
        onCounted();
      } else if (got.kind === "refused" && got.code === "notice_changed") {
        // the words about sharing changed since her check: the new ones, the box unticked, the question asked again
        setNotice(got.notice);
        setPhotoSaid(false);
        flow.markAgain("photo");
      }
    },
    onSettled: () => {
      onItsWay.current = false;
    },
  });
  const sent = send.data;
  const refused = sent?.kind === "refused" ? sent : null;
  const ended = refused !== null && ENDS_RATING.includes(refused.code);
  const whatName = (w: { label: string | null } | null) =>
    w === null
      ? null
      : w.label === null
        ? t("plant.rate.dont_know")
        : (row.corrections.find((c) => c.key === w.label)?.name ?? null);
  return (
    <div
      className="space-y-3 rounded-xl border-2 border-border bg-background p-3 text-foreground sm:p-4"
      data-testid={`plant-rate-${row.head}`}
      data-row={row.head}
      data-state={sent?.kind === "saved" ? "counted" : ended ? "ended" : "open"}
    >
      <p className="break-words text-base font-extrabold" data-testid="plant-rate-about">
        {t(ABOUT_WORDS[check])}
        {total > 1 ? (
          <span className="ml-2 text-sm font-bold text-muted-foreground">
            {t("aiaic.kit.n_of", { n, total })}
          </span>
        ) : null}
      </p>
      {sent?.kind === "saved" ? (
        <div className="space-y-2" role="status" data-testid="plant-rate-saved">
          <p className="flex items-start gap-2 break-words text-base font-bold">
            <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
            <span>
              {sent.message ?? t(sent.photoKept ? "plant.rate.saved_photo" : "plant.rate.saved")}
            </span>
          </p>
          {sent.photoKept &&
          takeBack.data?.kind !== "withdrawn" &&
          !(takeBack.data?.kind === "refused" && takeBack.data.code === "no_photo_kept") ? (
            <button
              type="button"
              data-testid="plant-withdraw"
              aria-disabled={takeBack.isPending ? "true" : undefined}
              onClick={() => {
                if (!takeBack.isPending) takeBack.mutate({ checkId, who: sent.keptFor });
              }}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-3 text-base font-bold text-foreground hover:bg-muted sm:w-auto"
            >
              <Trash2 aria-hidden className="size-4 shrink-0" />
              {t(takeBack.isPending ? "plant.withdrawing" : "plant.withdraw")}
            </button>
          ) : null}
          <TakenBackSaid takeBack={takeBack} testid="plant-withdraw-said" />
        </div>
      ) : ended ? null : (
        <Flow
          flow={flow}
          label={t(ABOUT_WORDS[check])}
          testid="plant-rate-flow"
          listClassName="space-y-2"
        >
          <Step
            {...flow.stepProps("verdict")}
            testid="plant-rate-step-verdict"
            title={t("plant.rate.ask")}
            summary={verdict ? t(VERDICT_WORDS[verdict]) : null}
          >
            {row.record ? (
              <p className="break-words text-sm" data-testid="plant-rate-record">
                {row.record}
              </p>
            ) : null}
            <ChoiceStep<Verdict>
              label={t("plant.rate.ask")}
              className="grid grid-cols-1 gap-2 min-[350px]:grid-cols-2 sm:grid-cols-3"
              choices={VERDICTS.map((v) => ({
                value: v,
                label: t(VERDICT_WORDS[v]),
                testid: `plant-rate-${v}`,
              }))}
              pressed={(v) => v === verdict}
              onChoose={(v) => {
                setVerdict(v);
                void flow.choose("verdict", v);
              }}
            />
          </Step>
          {whatAsked ? (
            <Step
              {...flow.stepProps("what")}
              testid="plant-rate-step-what"
              title={t("plant.rate.what_is_it")}
              summary={whatName(what)}
            >
              <ChoiceList
                label={t("plant.rate.what_is_it")}
                testid="plant-rate-correction"
                boxRef={flow.stepProps("what").boxRef}
                value={what === null ? "" : what.label === null ? DONT_KNOW : LABEL + what.label}
                options={[
                  { value: DONT_KNOW, label: t("plant.rate.dont_know") },
                  ...row.corrections.map((c) => ({ value: LABEL + c.key, label: c.name })),
                ]}
                onChoose={(value) => {
                  const said = { label: value === DONT_KNOW ? null : value.slice(LABEL.length) };
                  setWhat(said);
                  void flow.choose("what", said);
                }}
              />
            </Step>
          ) : null}
          {photoAsked && notice ? (
            <Step
              {...flow.stepProps("photo")}
              testid="plant-rate-step-photo"
              title={t("plant.rate.photo_title")}
              summary={
                photoSaid === null
                  ? null
                  : t(photoSaid ? "plant.rate.photo_share" : "plant.rate.photo_keep")
              }
            >
              <PhotoQuestion
                notice={notice}
                ticked={photoSaid === true}
                boxRef={flow.stepProps("photo").boxRef}
                onAnswer={(share) => {
                  setPhotoSaid(share);
                  void flow.choose("photo", share);
                }}
              />
            </Step>
          ) : null}
          <Step
            {...flow.stepProps("send")}
            testid="plant-rate-step-send"
            title={t("plant.rate.send_title")}
            onChange={null}
          >
            <ContinueButton
              testid="plant-rate-send"
              label={t(send.isPending ? "plant.rate.sending" : "plant.rate.send")}
              busy={send.isPending}
              onClick={() => {
                if (!verdict || onItsWay.current) return;
                onItsWay.current = true;
                send.mutate(verdict);
              }}
            />
          </Step>
        </Flow>
      )}
      {refused || send.isError ? (
        <p
          role="status"
          className="break-words text-base font-semibold"
          data-testid="plant-rate-refused"
          data-code={refused ? refused.code : "unreachable"}
        >
          {refused
            ? (refused.message ?? t(REFUSED_WORDS[refused.code]))
            : t(REFUSED_WORDS.unreachable)}
        </p>
      ) : null}
    </div>
  );
}

/**
 * THE PHOTOS SHE SHARED (the one check's PLA-01): at the first step of her plant check, signed in, each photo her phone
 * keeps a record of for her account (its day and the answer she rated with it; never the photo), each with "Take my
 * photo back", until AIAIC says it is taken back or holds no photo of hers for that check. Closed until she opens it.
 */
function SharedPhotos({
  photos,
  state,
  onCrisis,
  onGone,
}: {
  photos: SharedPhoto[];
  state: string;
  onCrisis: (crisis: PlantCrisis) => void;
  onGone: (checkId: string) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const takeBack = useTakeBack(state, onCrisis, onGone);
  const pressed = takeBack.isPending ? takeBack.variables?.checkId : null;
  if (!photos.length && !takeBack.data && !takeBack.isError) return null;
  return (
    <div className="space-y-2" data-testid="plant-shared-photos">
      {photos.length ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          data-testid="plant-shared-open"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-border bg-background px-4 text-base font-bold text-foreground hover:bg-muted"
        >
          <Images aria-hidden className="size-5 shrink-0" />
          <span className="break-words">{t("plant.shared.open", { count: photos.length })}</span>
        </button>
      ) : null}
      {open && photos.length ? (
        <div
          className="space-y-2 rounded-2xl border-2 border-border bg-card p-3"
          data-testid="plant-shared"
        >
          <p className="break-words text-sm sm:text-base" data-testid="plant-shared-lead">
            {t("plant.shared.lead")}
          </p>
          <ul className="space-y-2">
            {photos.map((p) => (
              <li
                key={p.checkId}
                className="space-y-2 rounded-xl border-2 border-border bg-background p-3"
                data-testid="plant-shared-item"
                data-check={p.checkId}
              >
                <p className="break-words text-base font-bold">
                  {t(SHARED_WORDS[CHECK_OF_HEAD[p.head]], { day: p.day })}
                </p>
                <button
                  type="button"
                  data-testid="plant-shared-withdraw"
                  aria-disabled={takeBack.isPending ? "true" : undefined}
                  onClick={() => {
                    if (!takeBack.isPending) takeBack.mutate({ checkId: p.checkId, who: p.who });
                  }}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-3 text-base font-bold text-foreground hover:bg-muted sm:w-auto"
                >
                  <Trash2 aria-hidden className="size-4 shrink-0" />
                  {t(pressed === p.checkId ? "plant.withdrawing" : "plant.withdraw")}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <TakenBackSaid takeBack={takeBack} testid="plant-shared-said" />
    </div>
  );
}

/** Her plant check on her farm's page. `crop`, `state`: her farm's, sent as she chose them (never changed here). */
export function PlantCheck({
  crop,
  state = "mh",
  onResult,
}: {
  crop?: string | undefined;
  state?: string | undefined;
  onResult?: (result: PlantResult | null) => void;
}) {
  const { t, lang } = useI18n();
  const asked: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const analyze = useServerFn(analyzePlantPhoto);
  const [photo, setPhoto] = useState<string | null>(null);
  // a crisis answer to her rating or to "Take my photo back": raised here, as the check's own crisis is (PLA-04)
  const [crisis, setCrisis] = useState<PlantCrisis | null>(null);
  // the photos she shared, as her phone keeps them (PLA-01): read in an effect (her phone's storage, never at render)
  const [kept, setKept] = useState<SharedPhoto[]>([]);
  useEffect(() => {
    setKept(loadSharedPhotos());
  }, []);

  const mutation = useMutation({
    mutationFn: async (ask: { image: string | null; crop: string | undefined }) =>
      analyze({
        data: {
          image: ask.image,
          lang: asked,
          state: state || "mh",
          ...(ask.crop ? { crop: ask.crop } : {}),
        },
      }),
    onSuccess: (result) => onResult?.(result),
    onError: () => onResult?.(null),
  });

  const pick = async (file: File) => {
    // over 12 MB (null) or unreadable on her phone (""), it is not sent: her server says so, after AIAIC's crisis scan
    const image = await photoToSend(file);
    setPhoto(image || null);
    mutation.mutate({ image, crop });
  };
  const again = () => {
    mutation.reset();
    setPhoto(null);
  };
  const photoKept = (shared: Omit<SharedPhoto, "day">) => {
    keepSharedPhoto(shared);
    setKept(loadSharedPhotos());
  };
  const photoBack = (checkId: string) => {
    forgetSharedPhoto(checkId);
    setKept(loadSharedPhotos());
  };
  const result: PlantResult | undefined = mutation.isError
    ? { kind: "failed", fail: "unreachable", fetchedAt: "" }
    : mutation.data;
  const firstStep = !mutation.isPending && !result;
  // who is signed in, asked only when her phone keeps a photo she shared and her first step is shown
  const me = useMe({ enabled: firstStep && kept.length > 0 });
  const mark = me.data?.signedIn ? accountMark(me.data.username) : null;
  const mine = mark ? kept.filter((p) => p.who === mark) : [];

  // THE DISTRESS PATH OUTRANKS EVERYTHING: AIAIC's crisis card alone, nothing else of the check
  const shownCrisis = result?.kind === "crisis" ? result.crisis : crisis;
  if (shownCrisis)
    return (
      <section aria-label={t("plant.title")} data-testid="plant-check">
        <PlantCrisisCard crisis={shownCrisis} />
      </section>
    );

  return (
    <section
      aria-labelledby="plant-heading"
      data-testid="plant-check"
      className="space-y-4 rounded-2xl border-2 border-border bg-card p-4 sm:rounded-3xl sm:p-5"
    >
      <h2
        id="plant-heading"
        className="flex items-center gap-2 break-words text-lg font-bold text-foreground sm:text-xl"
      >
        <Leaf aria-hidden className="size-5 shrink-0 text-primary sm:size-6" />
        <span className="break-words">{t("plant.title")}</span>
      </h2>

      {firstStep ? (
        <div className="space-y-3" data-testid="plant-photo-step">
          <p className="break-words text-sm text-foreground/80 sm:text-base">{t("plant.lead")}</p>
          <PhotoPick testid="plant" onPick={(file) => void pick(file)} />
          {mark ? (
            <SharedPhotos
              photos={mine}
              state={state || "mh"}
              onCrisis={setCrisis}
              onGone={photoBack}
            />
          ) : null}
        </div>
      ) : null}

      {photo ? (
        <img
          src={photo}
          alt={t("plant.photo.alt")}
          className="max-h-56 w-full rounded-2xl border border-border object-cover"
        />
      ) : null}

      {mutation.isPending ? (
        <p
          role="status"
          className="flex items-center gap-2 text-base font-semibold"
          data-testid="plant-working"
        >
          <Loader2 aria-hidden className="size-5 shrink-0 animate-spin" />
          {t("plant.working")}
        </p>
      ) : null}

      {result?.kind === "failed" ? <PlantFailed fail={result.fail} /> : null}
      {result?.kind === "card" ? (
        <PlantAnswer
          card={result}
          // a merged class: her choice of its members asks again, of the same photo, with that crop told
          onWhich={photo ? (key) => mutation.mutate({ image: photo, crop: key }) : undefined}
          // her rating of the answers AIAIC lists for her, one at a time, with the same photo for its box
          rating={
            <PlantRate
              key={result.rating?.checkId ?? result.fetchedAt}
              card={result}
              image={photo}
              state={state || "mh"}
              onCrisis={setCrisis}
              onPhotoKept={photoKept}
              onPhotoBack={photoBack}
            />
          }
        />
      ) : null}

      {result ? (
        <button
          type="button"
          onClick={again}
          data-testid="plant-again"
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-border bg-background px-4 text-lg font-bold text-foreground hover:bg-muted"
        >
          <RotateCcw aria-hidden className="size-5 shrink-0" />
          {t("plant.again")}
        </button>
      ) : null}
    </section>
  );
}
