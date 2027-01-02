import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Check, Loader2, X } from "lucide-react";
import { useId, useState } from "react";

import { PhotoPick } from "@/components/farm/PhotoPick";
import { CallButton, PlantCrisisCard, PlantFailed } from "@/components/farm/PlantCheck";
import { CropPicture } from "@/components/farm/aiaic/CropPicture";
import { carryPhoto } from "@/lib/carried-photo";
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
 * - `fill`: "Correct", naming that crop in her language (AIAIC's own name for it, else her list's), or, with no name in
 *   her language, as "the crop named above" (AIAIC's headline names it): never by its key;
 * - `ask`: which of AIAIC's `choices`, only those her list holds (never a guessed one), each named in her language;
 * - `suggest`: AIAIC's sentence names the crop, and nothing is filled;
 * - `leave`, or no block (the switch went off between the status and the photo): nothing is filled.
 * AIAIC's whole `farmer_view` is drawn, in the order her card draws it: the headline, the check that named it, its
 * lines, what Correct may do, what to do next, the uncalibrated sentence, what the check does not do, and the call (the
 * one check's PLA-02). "Choose myself" closes it with her lists as they were; a check that failed says so in her words
 * and changes nothing; AIAIC's crisis answer is its crisis card, alone.
 */
export function PhotoFirst({
  state,
  listed,
  nameOf,
  onFill,
  startOpen = false,
}: {
  /** Her state's code, as her form holds it. */
  state: string;
  /** The labels her crop list offers (her district's, else her app's list), in its order: sent as they are. */
  listed: readonly string[];
  /** Her list's own name for one of its labels, in her language; null when her list holds none (never the key). */
  nameOf: (label: string) => string | null;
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
    // HER PHOTO GOES WITH HER TO HER SELL PAGE FOR THE CROP SHE CONFIRMED (push 13): held in this tab's memory only,
    // never on her phone's storage (`lib/carried-photo.ts`)
    carryPhoto(label, photo);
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
        <PhotoFirstAnswer card={result} listed={listed} nameOf={nameOf} onFill={fill} />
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

/** A Latin letter: never in a crop's name on a Marathi or Hindi card. */
const LATIN = /[A-Za-z]/;

/** AIAIC's answer to her photo (its sentences, in her language), and what "Correct" may do with it. Shared with the
 *  button on her advice form (push 3, lane LOC-ANN: `StartFromPhoto`), so the fill, ask, suggest and leave rule has one
 *  copy in this app; AIAIC's produce line is drawn whenever AIAIC sends it (it sends one only for the button's photo,
 *  with every block but `leave`), so it stands beside every crop the button names. */
export function PhotoFirstAnswer({
  card,
  listed,
  nameOf,
  onFill,
}: {
  card: PlantCard;
  listed: readonly string[];
  nameOf: (label: string) => string | null;
  onFill: (label: string) => void;
}) {
  const { t } = useI18n();
  const v = card.view;
  const pf = card.photoFirst;
  // only a label her list holds now, exactly as AIAIC sent it back (her list may have changed since her photo went)
  const held = (label: string | null): label is string => label !== null && listed.includes(label);
  // A CROP NAMED ONLY IN HER LANGUAGE (PLA-08): AIAIC's own name for it (its ask's members), else her list's; a name
  // with a Latin letter on a Marathi or Hindi card is none
  const hers = (name: string | null | undefined): string | null =>
    name && (v.lang === "en" || !LATIN.test(name)) ? name : null;
  const nameFor = (label: string): string | null =>
    hers(v.ask_which?.members.find((m) => m.key === label)?.name) ?? hers(nameOf(label));
  const fill = pf?.correct === "fill" && held(pf.fill) ? pf.fill : null;
  const fillName = fill ? nameFor(fill) : null;
  const asked = pf?.correct === "ask" ? [...new Set(pf.choices.filter(held))] : [];
  // a choice with no name in her language is not offered: she cannot tell what it is
  const choices = asked.flatMap((label) => {
    const name = nameFor(label);
    return name ? [{ label, name }] : [];
  });
  // nothing to press: the crop is on no label of her list (AIAIC read her list), or her lists stay as they were
  const nothing =
    pf?.listSent && pf.correct !== "leave" && !(pf.correct === "ask" && asked.length > 0)
      ? "plant.pf.suggest"
      : "plant.pf.leave";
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

      {/* AIAIC's produce line, whenever it sends one (with the button's photo, every block that names a crop: fill, ask
          and suggest, as AIAIC's website draws it), beside the crop the headline names, whether or not a crop can be
          pressed here (the one check's CK-F1) */}
      {pf?.produceLine ? (
        <p className="break-words text-sm font-semibold sm:text-base" data-testid="pf-produce-line">
          {pf.produceLine}
        </p>
      ) : null}
      {/* the crop AIAIC names, as its sample picture, beside "Correct": she compares it with her own photo (push 13) */}
      {fill ? (
        <CropPicture crop={fill} size="tile" className="max-w-[10rem]" testid="pf-sample" />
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
          <span className="break-words">
            {fillName ? t("plant.pf.correct", { name: fillName }) : t("plant.pf.correct_unnamed")}
          </span>
        </button>
      ) : choices.length ? (
        <div className="space-y-2" data-testid="pf-which">
          <p className="break-words text-base font-bold">
            {v.ask_which?.text ?? t("plant.pf.which")}
          </p>
          {choices.map((c) => (
            <button
              key={c.label}
              type="button"
              data-testid="pf-choice"
              data-label={c.label}
              onClick={() => onFill(c.label)}
              className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-primary bg-card px-4 text-lg font-extrabold text-primary transition hover:bg-secondary"
            >
              <span className="break-words">{c.name}</span>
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
      {v.what_it_checks ? (
        <p className="break-words text-sm sm:text-base" data-testid="pf-what-it-checks">
          {v.what_it_checks}
        </p>
      ) : null}
      {v.next_step ? (
        <div
          data-testid="pf-next-step"
          className="rounded-xl border-2 border-primary/30 bg-card p-3.5 sm:p-4"
        >
          <p className="break-words text-sm font-bold sm:text-base" data-testid="pf-next-step-text">
            {v.next_step.text}
          </p>
          {v.next_step.phone ? <CallButton phone={v.next_step.phone} testid="pf-call" /> : null}
        </div>
      ) : null}
    </div>
  );
}
