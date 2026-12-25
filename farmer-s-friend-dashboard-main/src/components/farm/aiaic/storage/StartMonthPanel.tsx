import { CalendarDays, Loader2 } from "lucide-react";

import type { StorageStartMonth } from "@/lib/aiaic-trade";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * IF STORING STARTED IN ANOTHER MONTH (push 6, item 6; AIAIC's `start_month` on GET /storage/plan, its contract
 * section 49.5). The answer above is for today; here the farmer taps the month storing would start, and the plan is asked again
 * with it: AIAIC says that month's usual price in the district, or why it cannot be priced, and what storing from that
 * month did in past years (statewide), or why it holds no such record, with its note (past years, not a forecast, the
 * answer above unchanged). The decision does not change and none is made here: every sentence is AIAIC's.
 *
 * IN THE APP'S EARLIER LOOK (push 6 rebuilt on the live app, 26 Dec 2026, the owner: "keep the old look"): a card of the
 * storage answer, as its cold stores and wastage are; the months are drawn as the loan question's choices (the same kind of
 * press: a tap that asks the plan again), the one tapped in the green wash; AIAIC's answer under the answer's rule line.
 */

/** A month's name in the page's language (the phone's own calendar names: no word of the page's). */
function monthName(month: number, lang: string): string {
  const locale = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  return new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2026, month - 1, 15)),
  );
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export function StartMonthPanel({
  chosen,
  answer,
  reading = false,
  onChoose,
}: {
  /** the month tapped, or none */
  chosen: number | null;
  /** AIAIC's answer for that month (`start_month` of the plan), once read */
  answer: StorageStartMonth | null | undefined;
  /** the plan is being asked again with that month */
  reading?: boolean;
  onChoose: (month: number | null) => void;
}) {
  const { t, lang } = useI18n();
  const said = chosen && answer && answer.month === chosen ? answer : null;
  const record = said?.record ?? null;
  return (
    <section
      className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="store-start-month"
      aria-labelledby="store-start-month-title"
    >
      <h2
        id="store-start-month-title"
        className="flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl"
      >
        <CalendarDays aria-hidden className="size-5 shrink-0 text-primary" />
        {t("aiaic.store.start_month.title")}
      </h2>
      <p className="break-words text-base text-foreground">{t("aiaic.store.start_month.lead")}</p>
      <div
        role="group"
        aria-label={t("aiaic.store.start_month.title")}
        className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-4"
        data-testid="store-start-months"
      >
        {MONTHS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={chosen === m}
            onClick={() => onChoose(chosen === m ? null : m)}
            data-testid={`store-start-month-${m}`}
            className={cn(
              "flex min-h-12 items-center justify-center rounded-2xl border-2 px-2 text-base font-bold touch-manipulation",
              chosen === m
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-foreground",
            )}
          >
            {monthName(m, lang)}
          </button>
        ))}
      </div>
      {chosen && reading ? (
        <p
          role="status"
          className="flex items-center gap-2 text-base font-semibold text-foreground"
          data-testid="store-start-month-reading"
        >
          <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-primary" />
          {t("aiaic.store.start_month.reading")}
        </p>
      ) : null}
      {said ? (
        <div
          className="space-y-3"
          lang={said.lang ?? undefined}
          data-testid="store-start-month-answer"
        >
          <p
            className="break-words border-l-4 border-primary/60 pl-3 text-lg font-bold text-foreground"
            data-testid={said.price ? "store-start-month-price" : "store-start-month-why-not"}
            data-code={said.why_not?.code ?? undefined}
          >
            {said.price?.text ?? said.why_not?.text ?? said.text}
          </p>
          {record ? (
            <div className="space-y-1.5" data-testid="store-start-month-record">
              {record.text ? (
                <p className="break-words text-base font-semibold text-foreground">{record.text}</p>
              ) : null}
              {record.horizons.length ? (
                <ul className="space-y-1">
                  {record.horizons.map((h) => (
                    <li
                      key={h.months}
                      className="break-words border-l-4 border-border pl-3 text-base text-foreground"
                      data-testid="store-start-month-horizon"
                      data-verdict={h.verdict ?? undefined}
                    >
                      {h.text}
                    </li>
                  ))}
                </ul>
              ) : null}
              {record.source ? (
                <p
                  className="break-words text-sm text-muted-foreground"
                  data-testid="store-start-month-source"
                >
                  {t("aiaic.store.start_month.source", { source: record.source })}
                </p>
              ) : null}
            </div>
          ) : said.record_why_not?.text ? (
            <p
              className="break-words text-base text-foreground"
              data-testid="store-start-month-no-record"
              data-code={said.record_why_not.code}
            >
              {said.record_why_not.text}
            </p>
          ) : null}
          {said.note ? (
            <p
              className="break-words text-sm font-semibold text-foreground"
              data-testid="store-start-month-note"
            >
              {said.note}
            </p>
          ) : null}
        </div>
      ) : chosen && !reading && answer === null ? (
        <p className="break-words text-base text-foreground" data-testid="store-start-month-none">
          {t("aiaic.store.start_month.none")}
        </p>
      ) : null}
    </section>
  );
}
