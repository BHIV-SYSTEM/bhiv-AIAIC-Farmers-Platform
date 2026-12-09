import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Bug,
  Camera,
  CircleHelp,
  ImagePlus,
  Leaf,
  Loader2,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldAlert,
  Sprout,
  Trash2,
} from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import { ChoiceStep } from "@/components/farm/aiaic/kit/StepFlow";
import { useI18n, type Lang } from "@/lib/i18n";
import { readAsDataUrl, shrinkPhoto } from "@/lib/photo-shrink";
import {
  PLANT_CHECKS,
  type PlantCard,
  type PlantCheckName,
  type PlantCrisis,
  type PlantFail,
  type PlantHead,
  type PlantHelpline,
  type PlantRateRefusal,
  type PlantResult,
  type PlantTile,
  type PlantTone,
} from "@/lib/plant-answer";
import { analyzePlantPhoto, ratePlantCheck, takePlantPhotoBack } from "@/lib/plant.functions";

/**
 * HER PLANT CHECK (lane PL-ANN, 9 Dec 2026; the plan's C1b; AIAIC_BACKEND_CONTRACT.md section 44). Phone-first, one
 * thing at a time: two big buttons (the camera, a saved photo); the photo made smaller on her phone (1,600 px, JPEG
 * 0.85); then AIAIC's answer, every word AIAIC's `farmer_view` in her language, or her own dictionaries' words:
 * - A CRISIS ANSWER'S CARD FIRST AND ALONE: AIAIC's crisis words leading, the helplines tap-to-call by her own names
 *   for them (`help.*`), and nothing else of the check;
 * - else the visual summary first (the tiles, in the answer's order), then the name with the check that named it
 *   (`answered_by_text`, a backup labelled as one), what it is worth (`lines`), a merged class asked (`ask_which`), the
 *   wilting card and the pest card (amber or grey, never green), the uncalibrated sentence, what this check does not
 *   do, the call, and a quiet way to her Help tab (G17);
 * - "not recognised" changes nothing she chose: AIAIC's sentence of what to do next is said, and her crop stays.
 * Crop disease never reaches her: her server never asks for it, and her reader drops what she may not see.
 */

/** Her bound on a photo (AIAIC's own): a larger one is not sent, and her server still asks AIAIC's crisis scan first. */
const MAX_BYTES = 12 * 1024 * 1024;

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

/** A number to call, by her word for it. */
function CallButton({ phone, testid }: { phone: string; testid: string }) {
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
  return (
    <div
      role="alert"
      data-crisis=""
      data-testid="plant-crisis"
      className="rounded-2xl border-2 border-destructive bg-danger-soft p-4 text-danger-foreground sm:p-5"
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
 * Her card: the tiles first, then each check's answer in the answer's order, then what every answer says.
 * `rate(heads)`: her rating of the answer drawn there (C1c), when there is one; `onWhich`: a merged class's member.
 */
export function PlantAnswer({
  card,
  onWhich,
  rate,
}: {
  card: PlantCard;
  onWhich?: ((key: string) => void) | undefined;
  rate?: ((heads: readonly PlantHead[]) => ReactNode) | undefined;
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
              {rate ? rate(["crop_identification", "bioclip_species"]) : null}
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
              {rate ? rate(["wilting_check"]) : null}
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
              {rate ? rate(["pest_check"]) : null}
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
  notice_changed: "plant.rate.refused.notice_changed",
  photo: "plant.rate.refused.photo",
  another_account: "plant.rate.refused.another_account",
  not_saved: "plant.rate.refused.not_saved",
  no_photo_kept: "plant.rate.refused.no_photo_kept",
  other: "plant.rate.refused.other",
  too_many: "plant.rate.refused.too_many",
  unreachable: "plant.rate.refused.unreachable",
};

/**
 * HER RATING OF ONE ANSWER (lane PL-ANN, 9 Dec 2026; the plan's C1c; AIAIC_BACKEND_CONTRACT.md section 3): Right, Wrong
 * or Not sure, only on a row AIAIC listed as hers to rate (`heads`: the answer drawn there). Wrong offers only that
 * answer's own corrections, each named in her language, or "I don't know". THE PHOTO BOX only when she is signed in and
 * her token may go to the plant service (`canShare`), never ticked for her, AIAIC's own words beside it, their version
 * sent back with the same photo her check sent. After a photo kept, a button takes it back, and AIAIC's sentence says
 * what that does. Every refusal in her language; AIAIC's crisis answer, alone.
 */
export function PlantRate({
  card,
  heads,
  image,
  state,
}: {
  card: PlantCard;
  heads: readonly PlantHead[];
  /** The photo her check sent (a data URL), or null when none was. */
  image: string | null;
  state: string;
}) {
  const { t, lang } = useI18n();
  const asked: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const rateFn = useServerFn(ratePlantCheck);
  const takeBackFn = useServerFn(takePlantPhotoBack);
  const id = useId();
  const rating = card.rating;
  const row = rating?.rows.find((r) => heads.includes(r.head)) ?? null;
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [correction, setCorrection] = useState("");
  const [share, setShare] = useState(false);
  const [notice, setNotice] = useState<{ text: string; version: string } | null>(
    rating?.notice && rating.noticeVersion
      ? { text: rating.notice, version: rating.noticeVersion }
      : null,
  );
  const boxShown = card.canShare && notice !== null && image !== null;
  const send = useMutation({
    mutationFn: async (ask: { verdict: Verdict; correctLabel: string; share: boolean }) =>
      rateFn({
        data: {
          checkId: rating?.checkId ?? "",
          head: row?.head ?? "crop_identification",
          verdict: ask.verdict,
          ...(ask.verdict === "wrong" && ask.correctLabel
            ? { correctLabel: ask.correctLabel }
            : {}),
          share: ask.share,
          ...(ask.share && notice && image ? { noticeVersion: notice.version, image } : {}),
          lang: asked,
          state,
        },
      }),
    onSuccess: (got) => {
      // the words about sharing changed since her check: the new ones, and the box unticked again
      if (got.kind === "refused" && got.code === "notice_changed") {
        setNotice(got.notice);
        setShare(false);
      }
    },
  });
  const takeBack = useMutation({
    mutationFn: async () =>
      takeBackFn({ data: { checkId: rating?.checkId ?? "", lang: asked, state } }),
  });

  if (!rating || !row) return null;
  // THE DISTRESS PATH OUTRANKS EVERYTHING: a crisis in what was sent, AIAIC's crisis card alone
  if (send.data?.kind === "crisis") return <PlantCrisisCard crisis={send.data.crisis} />;
  if (takeBack.data?.kind === "crisis") return <PlantCrisisCard crisis={takeBack.data.crisis} />;
  const sent = send.data;
  const back = takeBack.data;
  return (
    <div
      className="mt-3 space-y-3 rounded-xl border-2 border-border bg-background p-3 text-foreground sm:p-4"
      data-testid={`plant-rate-${row.head}`}
    >
      {sent?.kind === "saved" ? (
        <div className="space-y-2" role="status" data-testid="plant-rate-saved">
          <p className="break-words text-base font-bold">
            {sent.message ?? t(sent.photoKept ? "plant.rate.saved_photo" : "plant.rate.saved")}
          </p>
          {sent.photoKept && back?.kind !== "withdrawn" ? (
            <button
              type="button"
              data-testid="plant-withdraw"
              disabled={takeBack.isPending}
              onClick={() => takeBack.mutate()}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-3 text-base font-bold text-foreground hover:bg-muted sm:w-auto"
            >
              <Trash2 aria-hidden className="size-4 shrink-0" />
              {t(takeBack.isPending ? "plant.withdrawing" : "plant.withdraw")}
            </button>
          ) : null}
          {back?.kind === "withdrawn" ? (
            <p className="break-words text-base" data-testid="plant-withdrawn">
              {back.message ?? t("plant.withdrawn")}
            </p>
          ) : null}
          {back?.kind === "refused" || takeBack.isError ? (
            <p
              className="break-words text-base font-semibold"
              data-testid="plant-withdraw-refused"
              data-code={back?.kind === "refused" ? back.code : "unreachable"}
            >
              {back?.kind === "refused"
                ? (back.message ?? t(REFUSED_WORDS[back.code]))
                : t(REFUSED_WORDS.unreachable)}
            </p>
          ) : null}
        </div>
      ) : (
        <>
          {row.record ? (
            <p className="break-words text-sm" data-testid="plant-rate-record">
              {row.record}
            </p>
          ) : null}
          <p className="break-words text-base font-bold">{t("plant.rate.ask")}</p>
          <ChoiceStep
            label={t("plant.rate.ask")}
            className="grid grid-cols-3 gap-2"
            choices={VERDICTS.map((v) => ({
              value: v,
              label: t(VERDICT_WORDS[v]),
              testid: `plant-rate-${v}`,
            }))}
            pressed={(v) => v === verdict}
            onChoose={(v) => {
              setVerdict(v);
              setCorrection("");
            }}
          />
          {verdict === "wrong" && row.corrections.length ? (
            <div className="space-y-1">
              <label htmlFor={`${id}-what`} className="block text-base font-bold">
                {t("plant.rate.what_is_it")}
              </label>
              <select
                id={`${id}-what`}
                value={correction}
                onChange={(e) => setCorrection(e.target.value)}
                data-testid="plant-rate-correction"
                className="block min-h-14 w-full rounded-2xl border-2 border-border bg-background px-4 text-lg font-bold text-foreground"
              >
                <option value="">{t("plant.rate.dont_know")}</option>
                {row.corrections.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          {verdict && boxShown && notice ? (
            <label
              className="flex items-start gap-3 rounded-xl border-2 border-border p-3"
              data-testid="plant-share-box"
            >
              <input
                type="checkbox"
                checked={share}
                onChange={(e) => setShare(e.target.checked)}
                data-testid="plant-share"
                data-notice-version={notice.version}
                className="mt-1 size-6 shrink-0"
              />
              <span className="break-words text-sm sm:text-base" data-testid="plant-share-notice">
                {notice.text}
              </span>
            </label>
          ) : null}
          {verdict ? (
            <button
              type="button"
              data-testid="plant-rate-send"
              disabled={send.isPending}
              onClick={() =>
                send.mutate({ verdict, correctLabel: correction, share: share && boxShown })
              }
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-bold text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              {send.isPending ? (
                <Loader2 aria-hidden className="size-5 shrink-0 animate-spin" />
              ) : (
                <Send aria-hidden className="size-5 shrink-0" />
              )}
              {t(send.isPending ? "plant.rate.sending" : "plant.rate.send")}
            </button>
          ) : null}
          {sent?.kind === "refused" || send.isError ? (
            <p
              role="status"
              className="break-words text-base font-semibold"
              data-testid="plant-rate-refused"
              data-code={sent?.kind === "refused" ? sent.code : "unreachable"}
            >
              {sent?.kind === "refused"
                ? (sent.message ?? t(REFUSED_WORDS[sent.code]))
                : t(REFUSED_WORDS.unreachable)}
            </p>
          ) : null}
        </>
      )}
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
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);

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

  const pick = async (file: File | undefined) => {
    if (!file) return;
    let image: string | null = "";
    try {
      const smaller = await shrinkPhoto(file);
      // over 12 MB it is not sent: her server says so, after AIAIC's crisis scan of her boxes
      image = smaller.size > MAX_BYTES ? null : await readAsDataUrl(smaller);
    } catch {
      image = ""; // her phone could not read it: her server says so, after the same scan
    }
    setPhoto(image || null);
    mutation.mutate({ image, crop });
  };
  const again = () => {
    mutation.reset();
    setPhoto(null);
  };
  const result: PlantResult | undefined = mutation.isError
    ? { kind: "failed", fail: "unreachable", fetchedAt: "" }
    : mutation.data;

  // THE DISTRESS PATH OUTRANKS EVERYTHING: AIAIC's crisis card alone, nothing else of the check
  if (result?.kind === "crisis")
    return (
      <section aria-label={t("plant.title")} data-testid="plant-check">
        <PlantCrisisCard crisis={result.crisis} />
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

      {!mutation.isPending && !result ? (
        <div className="space-y-3" data-testid="plant-photo-step">
          <p className="break-words text-sm text-foreground/80 sm:text-base">{t("plant.lead")}</p>
          <input
            ref={camera}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            data-testid="plant-camera-file"
            onChange={(event) => {
              void pick(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <input
            ref={gallery}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            data-testid="plant-gallery-file"
            onChange={(event) => {
              void pick(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <button
            type="button"
            data-testid="plant-camera"
            onClick={() => camera.current?.click()}
            className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-5 text-xl font-extrabold text-primary-foreground shadow-md transition hover:bg-primary/90"
          >
            <Camera aria-hidden className="size-6 shrink-0" />
            <span className="break-words">{t("plant.camera")}</span>
          </button>
          <button
            type="button"
            data-testid="plant-gallery"
            onClick={() => gallery.current?.click()}
            className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl border-2 border-primary bg-card px-5 text-xl font-extrabold text-primary transition hover:bg-secondary"
          >
            <ImagePlus aria-hidden className="size-6 shrink-0" />
            <span className="break-words">{t("plant.gallery")}</span>
          </button>
          <p className="break-words text-sm text-muted-foreground" data-testid="plant-limits">
            {t("plant.limits")}
          </p>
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
          // her rating of each answer AIAIC lists for her, with the same photo for its box
          rate={(heads) => (
            <PlantRate
              key={`${result.rating?.checkId ?? result.fetchedAt}:${heads.join(",")}`}
              card={result}
              heads={heads}
              image={photo}
              state={state || "mh"}
            />
          )}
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
