import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Check, Loader2, X } from "lucide-react";
import { useId, useState } from "react";

import { PhotoPick } from "@/components/farm/PhotoPick";
import { PlantCrisisCard, PlantFailed } from "@/components/farm/PlantCheck";
import { useI18n, type Lang } from "@/lib/i18n";
import { usePhotoFirstOn } from "@/lib/photo-first";
import { photoToSend } from "@/lib/photo-shrink";
import type { PlantCard, PlantResult } from "@/lib/plant-answer";
import { checkPhotoFirst } from "@/lib/plant.functions";

/**
 * PHOTO-FIRST ON HER ASK FORM (lane PL-ANN, 9 Dec 2026; the plan's E3; AIAIC_BACKEND_CONTRACT.md section 44,
 * "Photo-first"): a photo at the first step names her crop, and "Correct" fills her crop list with it. Drawn only while
 * AIAIC's switch says `enabled: true` (`usePhotoFirstOn`, asked on each visit). Her photo goes with her list's labels
 * (`checks=crop` and `crops_listed`, by her server); what "Correct" may do is AIAIC's (`photo_first.correct`), and only
 * a label her list holds is ever filled, by her list's own setter (`onFill`), and only when she presses it:
 * - `fill`: "Correct", naming that crop by her list's own name for it;
 * - `ask`: which of AIAIC's `choices`, only those her list holds (never a guessed one);
 * - `suggest`: AIAIC's sentence names the crop, and nothing is filled;
 * - `leave`, or no block (the switch went off between the status and the photo): nothing is filled.
 * "Choose myself" closes it with her lists as they were; a check that failed says so in her words and changes nothing;
 * AIAIC's crisis answer is its crisis card, alone.
 */
export function PhotoFirst({
  state,
  listed,
  display,
  onFill,
  startOpen = false,
}: {
  /** Her state's code, as her form holds it. */
  state: string;
  /** The labels her crop list offers (her district's, else her app's list), in its order: sent as they are. */
  listed: readonly string[];
  /** Her list's own name for one of its labels. */
  display: (label: string) => string;
  /** Her crop list's own setter. */
  onFill: (label: string) => void;
  /** Open at once: she came by its link (`/ask#photo-first`). */
  startOpen?: boolean;
}) {
  const { t, lang } = useI18n();
  const on = usePhotoFirstOn();
  const check = useServerFn(checkPhotoFirst);
  const heading = useId();
  const [open, setOpen] = useState(startOpen);
  const [photo, setPhoto] = useState<string | null>(null);
  const asked: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const mutation = useMutation({
    mutationFn: async (image: string | null) =>
      check({ data: { image, state: state || "mh", lang: asked, listed: [...listed] } }),
  });
  if (!on) return null;

  const close = () => {
    mutation.reset();
    setPhoto(null);
    setOpen(false);
  };
  const pick = async (file: File) => {
    // over 12 MB (null) or unreadable on her phone (""), it is not sent: her server says so
    const image = await photoToSend(file);
    setPhoto(image || null);
    mutation.mutate(image);
  };
  const fill = (label: string) => {
    onFill(label);
    close();
  };
  const result: PlantResult | undefined = mutation.isError
    ? { kind: "failed", fail: "unreachable", fetchedAt: "" }
    : mutation.data;

  // THE DISTRESS PATH OUTRANKS EVERYTHING: AIAIC's crisis card alone, nothing else of the check
  if (result?.kind === "crisis")
    return (
      <section
        id="photo-first"
        aria-label={t("plant.pf.open")}
        data-testid="photo-first"
        data-step="crisis"
      >
        <PlantCrisisCard crisis={result.crisis} />
      </section>
    );

  if (!open)
    return (
      <section
        id="photo-first"
        aria-label={t("plant.pf.open")}
        data-testid="photo-first"
        data-step="closed"
      >
        <button
          type="button"
          data-testid="pf-open"
          onClick={() => setOpen(true)}
          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 border-primary bg-card px-4 py-2.5 text-left text-lg font-extrabold text-primary transition-colors hover:bg-secondary sm:min-h-16"
        >
          <Camera aria-hidden className="size-6 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{t("plant.pf.open")}</span>
        </button>
      </section>
    );

  const step = mutation.isPending ? "working" : (result?.kind ?? "photo");
  return (
    <section
      id="photo-first"
      aria-labelledby={heading}
      data-testid="photo-first"
      data-step={step}
      className="space-y-3 rounded-2xl border-2 border-primary/40 bg-card p-4 sm:p-5"
    >
      <h2
        id={heading}
        className="flex items-center gap-2 break-words text-lg font-bold text-foreground sm:text-xl"
      >
        <Camera aria-hidden className="size-5 shrink-0 text-primary sm:size-6" />
        <span className="break-words">{t("plant.pf.open")}</span>
      </h2>

      {step === "photo" ? (
        <div className="space-y-3" data-testid="pf-photo-step">
          <p className="break-words text-sm text-foreground/80 sm:text-base">
            {t("plant.pf.lead")}
          </p>
          <PhotoPick testid="pf" onPick={(file) => void pick(file)} />
        </div>
      ) : null}

      {photo ? (
        <img
          src={photo}
          alt={t("plant.photo.alt")}
          className="max-h-40 w-full rounded-2xl border border-border object-cover"
        />
      ) : null}

      {mutation.isPending ? (
        <p
          role="status"
          className="flex items-center gap-2 text-base font-semibold"
          data-testid="pf-working"
        >
          <Loader2 aria-hidden className="size-5 shrink-0 animate-spin" />
          {t("plant.working")}
        </p>
      ) : null}

      {result?.kind === "failed" ? <PlantFailed fail={result.fail} /> : null}
      {result?.kind === "card" ? (
        <PhotoFirstAnswer card={result} listed={listed} display={display} onFill={fill} />
      ) : null}

      <button
        type="button"
        data-testid="pf-myself"
        onClick={close}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-4 text-base font-bold text-foreground transition-colors hover:bg-muted"
      >
        <X aria-hidden className="size-5 shrink-0" />
        <span className="break-words">{t("plant.pf.myself")}</span>
      </button>
    </section>
  );
}

/** AIAIC's answer to her photo (its sentences, in her language), and what "Correct" may do with it. */
function PhotoFirstAnswer({
  card,
  listed,
  display,
  onFill,
}: {
  card: PlantCard;
  listed: readonly string[];
  display: (label: string) => string;
  onFill: (label: string) => void;
}) {
  const { t } = useI18n();
  const v = card.view;
  const pf = card.photoFirst;
  // only a label her list holds now, exactly as AIAIC sent it back (her list may have changed since her photo went)
  const held = (label: string | null): label is string => label !== null && listed.includes(label);
  const fill = pf?.correct === "fill" && held(pf.fill) ? pf.fill : null;
  const choices = pf?.correct === "ask" ? [...new Set(pf.choices.filter(held))] : [];
  // nothing to press: the crop is on no label of her list (AIAIC read her list), or her lists stay as they were
  const nothing = pf?.listSent && pf.correct !== "leave" ? "plant.pf.suggest" : "plant.pf.leave";
  return (
    <div
      className="space-y-3"
      lang={v.lang}
      aria-live="polite"
      data-testid="pf-card"
      data-correct={pf?.correct ?? "none"}
    >
      <h3
        className="break-words text-xl font-extrabold text-foreground sm:text-2xl"
        data-testid="pf-headline"
      >
        {v.headline}
      </h3>
      {v.answered_by_text ? (
        <p className="break-words text-sm font-bold sm:text-base" data-testid="pf-answered-by">
          {v.answered_by_text}
        </p>
      ) : null}
      {v.lines.length ? (
        <ul className="space-y-1.5" data-testid="pf-lines">
          {v.lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2 text-sm sm:text-base">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-current" />
              <span className="min-w-0 flex-1 break-words">{line}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {fill ? (
        <button
          type="button"
          data-testid="pf-correct"
          data-label={fill}
          onClick={() => onFill(fill)}
          className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-5 text-xl font-extrabold text-primary-foreground shadow-md transition hover:bg-primary/90"
        >
          <Check aria-hidden className="size-6 shrink-0" />
          <span className="break-words">{t("plant.pf.correct", { name: display(fill) })}</span>
        </button>
      ) : choices.length ? (
        <div className="space-y-2" data-testid="pf-which">
          <p className="break-words text-base font-bold">
            {v.ask_which?.text ?? t("plant.pf.which")}
          </p>
          {choices.map((label) => (
            <button
              key={label}
              type="button"
              data-testid="pf-choice"
              data-label={label}
              onClick={() => onFill(label)}
              className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-primary bg-card px-4 text-lg font-extrabold text-primary transition hover:bg-secondary"
            >
              <span className="break-words">{display(label)}</span>
            </button>
          ))}
        </div>
      ) : (
        <p
          className="break-words text-base font-semibold"
          data-testid="pf-nothing"
          data-said={nothing}
        >
          {t(nothing)}
        </p>
      )}

      {v.not_recognised && v.not_recognised_next ? (
        <p className="break-words text-sm font-bold sm:text-base" data-testid="pf-next">
          {v.not_recognised_next}
        </p>
      ) : null}
      {v.uncalibrated ? (
        <p
          data-testid="pf-uncalibrated"
          className="break-words rounded-xl border-2 border-warning bg-warning-soft p-3 text-sm font-semibold text-warning-foreground sm:text-base"
        >
          {v.uncalibrated}
        </p>
      ) : null}
    </div>
  );
}
