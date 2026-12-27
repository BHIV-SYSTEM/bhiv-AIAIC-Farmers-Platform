import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { useState, type CSSProperties } from "react";

import { asOfLabel } from "@/lib/aiaic-analysis";
import type { Fact } from "@/lib/aiaic-brief";
import { sourceSaid } from "@/lib/aiaic-source-words";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * THE PARTS HER DAY AT A GLANCE AND HER RISKS PAGE SHARE (push 6, items 7 and 9; 25 Dec 2026), IN HER EARLIER LOOK (push 6
 * rebuilt on her live app, 26 Dec 2026, the owner: "keep the old look"): a fact is drawn as her selling answer draws a line
 * of its list (a 4 px rule at its left; her caution colour for a caution, her green for a fact held), its source and its
 * date under it as her answer's board says them ("Source: ..."); a caution says "Careful" in words beside its mark, never
 * by colour alone; the lines to read before acting sit behind her advice page's own counted amber button and open in her
 * caution boxes. Every sentence is AIAIC's, in her language. `style`: the page's own floor for its words where it sets one
 * (her Today page draws every word at 16 px or more, written as a style, so a test reads it on each element).
 */

/**
 * A fact's backing: whose figure it is, its source and its date (or AIAIC's words on why it has none), one to a line. The
 * source is said by her app's one source-words rule (`sourceSaid`, push 6's verification, V-2): AIAIC's English
 * description of its price dataset in her table's words, as her price pools say it; a publisher's title as AIAIC sent it.
 */
export function Backing({
  whose,
  source,
  day,
  dateText,
  style,
  testid,
}: {
  whose?: string | null | undefined;
  source?: string | null | undefined;
  day?: string | null | undefined;
  dateText?: string | null | undefined;
  style?: CSSProperties | undefined;
  testid?: string | undefined;
}) {
  const { t, lang } = useI18n();
  const date = day ? asOfLabel(day, lang) : null;
  if (!whose && !source && !date && !dateText) return null;
  return (
    <div className="space-y-0.5 text-sm text-foreground" style={style} data-testid={testid}>
      {whose ? <p>{t("aiaic.fact.whose", { whose })}</p> : null}
      {source ? (
        <p className="break-words">{t("aiaic.fact.source", { source: sourceSaid(t, source) })}</p>
      ) : null}
      {date ? <p>{t("aiaic.fact.date", { date })}</p> : dateText ? <p>{dateText}</p> : null}
    </div>
  );
}

/** One fact AIAIC holds, or says it does not hold. */
export function FactLine({
  fact,
  style,
  testid = "fact",
}: {
  fact: Fact;
  style?: CSSProperties | undefined;
  testid?: string;
}) {
  const { t } = useI18n();
  if (!fact.held) {
    return (
      <li
        className="border-l-4 border-border py-1 pl-3 text-base text-foreground"
        style={style}
        data-testid={testid}
        data-key={fact.key}
        data-held="false"
      >
        {fact.sentence}
      </li>
    );
  }
  const caution = fact.tone === "caution";
  return (
    <li
      className={cn(
        "space-y-1 border-l-4 py-1 pl-3",
        caution ? "border-warning" : "border-primary/60",
      )}
      style={style}
      data-testid={testid}
      data-key={fact.key}
      data-held="true"
      data-tone={fact.tone}
    >
      {caution ? (
        <p
          className="flex items-center gap-1.5 text-base font-bold text-warning-foreground"
          style={style}
        >
          <AlertTriangle aria-hidden className="size-5 shrink-0 text-warning" />
          <span>{t("aiaic.fact.careful")}</span>
        </p>
      ) : null}
      <p className="break-words text-base text-foreground" style={style}>
        {fact.sentence}
      </p>
      <Backing
        whose={fact.grain_text}
        source={fact.source}
        day={fact.as_of}
        dateText={fact.date_text}
        style={style}
      />
    </li>
  );
}

/**
 * THE LINES TO READ BEFORE ACTING, BEHIND ONE COUNTED BUTTON (the owner's D-138: the verdict first, every warning one
 * press away, the button saying how many). Closed until she presses it; pressed, each line whole, in AIAIC's order.
 */
export function MustRead({
  lines,
  testid,
  style,
  pressStyle,
}: {
  lines: string[];
  testid: string;
  style?: CSSProperties | undefined;
  pressStyle?: CSSProperties | undefined;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!lines.length) return null;
  const n = lines.length;
  return (
    <div className="space-y-2" data-testid={testid}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        data-testid={`${testid}-button`}
        className="flex min-h-12 w-full items-center gap-2 rounded-2xl border-2 border-warning bg-warning-soft px-4 py-2 text-left text-base font-extrabold text-warning-foreground shadow-sm touch-manipulation"
        style={pressStyle}
      >
        <AlertTriangle aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 flex-1 break-words">
          {open
            ? t("aiaic.brief.must_read.hide")
            : t(n === 1 ? "aiaic.brief.must_read.one" : "aiaic.brief.must_read", { n })}
        </span>
        {open ? (
          <ChevronUp aria-hidden className="size-5 shrink-0" />
        ) : (
          <ChevronDown aria-hidden className="size-5 shrink-0" />
        )}
      </button>
      {open ? (
        <ul className="space-y-2" data-testid={`${testid}-lines`}>
          {lines.map((line, i) => (
            <li
              key={i}
              className="break-words rounded-2xl border-2 border-warning bg-warning-soft px-3 py-2 text-base font-semibold text-warning-foreground"
              style={style}
            >
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
