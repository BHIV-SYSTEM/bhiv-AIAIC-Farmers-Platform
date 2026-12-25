import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileText,
  Phone,
  PhoneCall,
  Sparkles,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { buildSimpleAdviceParagraph } from "@/lib/advice-summary";
import type {
  FarmerAdviceCard,
  FarmerAdviceResponse,
  AskAHuman,
} from "@/lib/farmer-advice.functions";
import { useI18n, type Lang } from "@/lib/i18n";
import { SERVICE_ICON } from "@/lib/service-icons";
import { isService, type Service } from "@/lib/aiaic-types";
import { AdviceFace } from "@/components/farm/AdviceFace";
import { VaaniAudioPlayer } from "@/components/farm/VaaniAudioPlayer";
import { cn } from "@/lib/utils";

export function SimpleAdviceHero({
  card,
  response,
  service,
  subject,
  askAHuman,
  children,
  glance,
  everyCard,
  askFor = null,
  defaultExpanded = false,
}: {
  card?: FarmerAdviceCard | undefined;
  response?: FarmerAdviceResponse | undefined;
  service?: Service | undefined;
  subject?: string | undefined;
  askAHuman?: AskAHuman | undefined;
  children?: ReactNode;
  /** The answer at a glance (push 4): drawn right under the paragraph, seen without opening the details. */
  glance?: ReactNode;
  /** /result: every card AIAIC sent; the others' must-read lines are behind one counted button before the verdict. */
  everyCard?: FarmerAdviceCard[] | undefined;
  /** /result asked with no crop, no district or neither (her ask form lets her leave each empty): AIAIC's advice needs
   *  both, so none was asked, and the paragraph asks her to choose what is missing, never that no advice exists "for
   *  this crop and location" (lane PL-R's walk, A-1, 16 Dec 2026). */
  askFor?: "crop" | "place" | "both" | null;
  defaultExpanded?: boolean;
}) {
  const { t, lang } = useI18n();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [othersOpen, setOthersOpen] = useState(false);

  const activeLang = (["en", "mr", "hi"].includes(lang) ? lang : "en") as Lang;
  const summary = buildSimpleAdviceParagraph({
    card,
    response,
    lang: activeLang,
    t,
  });
  const paragraph = askFor ? t(`advice.choose.${askFor}`) : summary.paragraph;

  const ServiceIcon = service ? SERVICE_ICON[service] : Sparkles;
  const kccPhone = askAHuman?.kisan_call_centre?.replace(/[^0-9]/g, "") || "18001801551";
  const teleManasPhone = askAHuman?.tele_manas?.replace(/[^0-9]/g, "") || "14416";

  // THE MUST-READ LINES (AIAIC's `read_these_first`) of the answer drawn here: each whole in its own box, before the
  // verdict and never behind a click (the brief's rule 2). /result draws the first card's verdict here and the other
  // answers below it (the storage answer at a glance among them), and hands every card AIAIC sent (`everyCard`): the
  // other cards' must-read lines are behind ONE amber button that counts them all, before the verdict, closed until she
  // presses it, each card's lines under its service's name (the owner's D-138: verdict first, warnings fold behind one
  // counted button; lane AD's fix round, 24 Nov 2026: before it, they were drawn nowhere on /result, even opened).
  const own = card ?? response?.cards?.[0];
  const mustReads = own?.read_these_first ?? [];
  const others = (everyCard ?? [])
    .filter((c) => c !== own)
    .map((c) => ({ service: c.service, lines: c.read_these_first ?? [] }))
    .filter((g) => g.lines.length > 0);
  const otherCount = others.reduce((n, g) => n + g.lines.length, 0);

  return (
    <div id="simple-advice-hero" className="space-y-4">
      {/* 1. Urgent Warnings — Always Prominent Even When Collapsed */}
      {mustReads.length > 0 || otherCount > 0 ? (
        <section aria-label={t("advice.urgent.title")} className="space-y-2.5">
          {mustReads.map((warning, i) => (
            <MustRead key={i} label={t("advice.readFirst")} text={warning} />
          ))}
          {otherCount > 0 ? (
            <div data-testid="advice-other-warnings">
              <button
                id="toggle-other-warnings-btn"
                type="button"
                onClick={() => setOthersOpen((v) => !v)}
                aria-expanded={othersOpen}
                aria-controls="advice-other-warnings-list"
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 border-warning bg-warning-soft px-4 py-2 text-left text-base font-extrabold text-warning-foreground shadow-sm touch-manipulation sm:min-h-14"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle aria-hidden className="size-5 shrink-0" />
                  <span>
                    {t(
                      otherCount === 1
                        ? "aiaic.face.other_warnings.one"
                        : "aiaic.face.other_warnings",
                      { n: otherCount },
                    )}
                  </span>
                </span>
                {othersOpen ? (
                  <ChevronUp aria-hidden className="size-5 shrink-0" />
                ) : (
                  <ChevronDown aria-hidden className="size-5 shrink-0" />
                )}
              </button>
              {othersOpen ? (
                <div id="advice-other-warnings-list" className="mt-2.5 space-y-2.5">
                  {others.map((group, g) => (
                    <div
                      key={`${group.service}-${g}`}
                      className="space-y-2.5"
                      data-must-read={group.service}
                    >
                      {isService(group.service) ? (
                        <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                          {t(`service.${group.service}`)}
                        </h2>
                      ) : null}
                      {group.lines.map((warning, i) => (
                        <MustRead key={i} label={t("advice.readFirst")} text={warning} />
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {/* 2. Primary Farmer Advice Card (Simple Advice First) */}
      <section
        aria-labelledby="simple-advice-heading"
        className="rounded-3xl border-2 border-primary bg-card p-4 shadow-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground sm:size-10">
              <ServiceIcon className="size-5 sm:size-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-primary">
                {service ? t(`service.${service}`) : t("app.name")}
              </span>
              {subject ? (
                <p className="text-xs font-semibold text-muted-foreground">{subject}</p>
              ) : null}
            </div>
          </div>

          {/* Simple badge */}
          <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
            {t("advice.primaryBadge")}
          </span>
        </div>

        {/* Short, Easy-To-Understand Advice Paragraph */}
        <div className="mt-4">
          <h2 id="simple-advice-heading" className="sr-only">
            {t("detail.recommendation")}
          </h2>
          <p className="break-words text-lg font-bold leading-relaxed text-foreground sm:text-xl">
            {paragraph}
          </p>
        </div>

        {/* How sure AIAIC is, its three cases where it sends them, and the source with its date: the answer's face,
            under the verdict and outside the details (the brief's rule 1; lane AD's fix round) */}
        <AdviceFace card={card ?? response?.cards?.[0]} className="mt-3" />

        {/* The answer at a glance, under the paragraph and outside the details (push 4) */}
        {glance}

        {/* Audio Playback Control Next to Advice */}
        <div className="mt-4 pt-4 border-t border-border">
          <VaaniAudioPlayer text={paragraph} lang={activeLang} />
        </div>

        {/* Human Support Helplines — Always Visible Outside Collapse */}
        <div className="mt-4 grid grid-cols-1 gap-2 pt-3 border-t border-border sm:grid-cols-2">
          <a
            href={`tel:${kccPhone}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-center text-xs font-bold text-foreground hover:bg-muted sm:min-h-12 sm:text-sm touch-manipulation"
          >
            <Phone className="size-4 shrink-0 text-primary" />
            <span>{t("help.kcc.name")} (1800-180-1551)</span>
          </a>
          <a
            href={`tel:${teleManasPhone}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-center text-xs font-bold text-foreground hover:bg-muted sm:min-h-12 sm:text-sm touch-manipulation"
          >
            <PhoneCall className="size-4 shrink-0 text-primary" />
            <span>{t("help.telemanas.name")} (14416)</span>
          </a>
        </div>

        {/* 3. Simple "More details" Expandable Control */}
        <div className="mt-4 pt-3 border-t border-border">
          <button
            id="toggle-advice-details-btn"
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="flex min-h-12 w-full items-center justify-between rounded-2xl bg-secondary px-4 text-base font-bold text-secondary-foreground transition hover:bg-secondary/80 sm:min-h-14 sm:text-lg touch-manipulation"
          >
            <span className="flex items-center gap-2">
              <FileText className="size-5 shrink-0" />
              <span>{isExpanded ? t("advice.details.hide") : t("advice.details.show")}</span>
            </span>
            {isExpanded ? (
              <ChevronUp className="size-5 shrink-0 sm:size-6" />
            ) : (
              <ChevronDown className="size-5 shrink-0 sm:size-6" />
            )}
          </button>
        </div>
      </section>

      {/* 4. Full Relevant Detail (Expanded Section) */}
      {isExpanded && children ? (
        <div
          id="advice-expanded-details"
          className="space-y-6 pt-2 animate-in fade-in duration-200"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

/** One must-read line of AIAIC's, whole, in its own amber box under her word for "read this first". */
function MustRead({ label, text }: { label: string; text: string }) {
  return (
    <div className="rounded-2xl border-2 border-warning bg-warning-soft p-4 text-warning-foreground shadow-sm sm:rounded-3xl sm:p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="size-6 shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold text-xs block uppercase tracking-wider">{label}</span>
          <p className="mt-1 text-base font-bold leading-relaxed">{text}</p>
        </div>
      </div>
    </div>
  );
}
