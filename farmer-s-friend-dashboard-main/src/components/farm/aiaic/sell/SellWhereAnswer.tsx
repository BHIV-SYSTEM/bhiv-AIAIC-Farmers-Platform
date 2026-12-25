import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  Loader2,
  MapPin,
  RefreshCw,
  RouteIcon,
  Scale,
  Tag,
  Undo2,
  Warehouse,
} from "lucide-react";
import type { ReactNode } from "react";

import { ProblemCard } from "@/components/farm/aiaic/AiaicBits";
import { bandWord } from "@/lib/advice-text";
import { summaryCasesOf } from "@/lib/aiaic-analysis";
import { useProblemText } from "@/lib/aiaic-hooks";
import {
  CHOICE_LINES,
  choiceRow,
  keepOf,
  sellDay,
  widerLimitOf,
  type SellRow,
  type SellWhere,
} from "@/lib/aiaic-sell";
import type { AiaicProblem } from "@/lib/aiaic-trade";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { wholeRupees } from "../storage/storage-chart";
import { SellDayChart } from "./SellDayChart";
import { distanceOf } from "./sell-chart";

/*
 * THE ANSWER TO "WHERE SHOULD I SELL?" (push 5, 24 Dec 2026; the farmers' new direction, the signboard: the decision board
 * first, the reasons as bands with plain rules, one main action at the thumb; today's colour and font tokens).
 *
 *   1. The board: AIAIC's verdict as it said it, in her language; that mandi's price before her costs and what she keeps
 *      there after AIAIC's estimate of the trip; AIAIC's line when the mandi that leaves her the most is another; how sure
 *      AIAIC is (its own word, after its caps, and why it is shown lower); its cases only where they come from data (a fixed
 *      band is never drawn as a range: AIAIC's sentence says it holds none); the source and its day; one main action, her
 *      sale of this crop, and the storage answer one tap away.
 *   2. The day's chart (`SellDayChart`).
 *   3. The mandis worth her trip: AIAIC's rule in one dated line, each listed mandi with its price, AIAIC's trip estimate and
 *      what she keeps; "see all" one tap away, AIAIC's own count in its own sentence, every mandi with why it is held back.
 *   4. Is the longer trip worth it: AIAIC's trade-off and the engine's break-even, its sentences in order.
 *   5. The trip on a map (the page's transport card, passed in, under one line on where each trip is measured from), then
 *      one Details with AIAIC's reasons, sources and limits.
 *
 * DISPLAY AFTER THE DECISION: every decision, sentence and figure is AIAIC's; the rows keep AIAIC's order; the decision's id
 * is carried as AIAIC sent it. This file adds only the frame's few words.
 *
 * PUSH 5'S CHECK (24 Dec 2026): the list says where it measures from, in AIAIC's sentence (her taluka's town or her
 * district's centre, P5-1); a mandi that leaves her nothing after the trip says "nothing", never a negative amount, and
 * AIAIC's line on the answer's own mandi stands first on the board in the warning band (P5-2); every day is written as
 * AIAIC's sentences write it (P5-7); with no mandi within her limit, AIAIC's nearest that reported are listed and one
 * button widens her limit to reach the nearest, the wider answer saying the limit she chose and the way back (P5-6).
 *
 * THE SIGNBOARD (push D2, 24 Dec 2026): the board's top is the turmeric sign, in soil letters: the board's title, AIAIC's
 * verdict in the board's face, the mandi's price as the largest thing on her screen (tabular figures, its sentence whole
 * around it) and what she keeps; how sure, the cases and the source under it on white (small words never sit on
 * turmeric: 6.8:1); her sale of this crop the one main action (turmeric), the storage answer the second (neel).
 */

const ROW_TAGS = [
  ["is_aiaic_choice", "aiaic.sellwhere.row.tag.choice"],
  ["is_best", "aiaic.sellwhere.row.tag.best"],
  ["is_nearest", "aiaic.sellwhere.row.tag.nearest"],
] as const;

/** A trip's range, written as her trip card writes one (`TripWaysTiles`): one figure when both ends are the same. */
const rangeOf = (low: number, high: number) =>
  wholeRupees(low) === wholeRupees(high)
    ? wholeRupees(low)
    : `${wholeRupees(low)} – ${wholeRupees(high)}`;

/** AIAIC's reason for a trip it could not estimate, in the page's words where it has them. */
const NO_TRIP_SAID = new Set(["mandi_not_placed", "too_near_to_measure"]);

function RowFigures({ row }: { row: SellRow }) {
  const { t } = useI18n();
  const keep = keepOf(row.keep_per_q);
  return (
    <dl className="grid grid-cols-3 gap-2 text-sm">
      <div>
        <dt className="font-semibold text-muted-foreground">{t("aiaic.sellwhere.row.price")}</dt>
        <dd
          className="text-base font-extrabold tabular-nums text-foreground"
          data-testid="sell-row-price"
        >
          {row.price_per_q !== null ? wholeRupees(row.price_per_q) : "—"}
        </dd>
      </div>
      <div>
        <dt className="font-semibold text-muted-foreground">{t("aiaic.sellwhere.row.trip")}</dt>
        {row.trip_per_q ? (
          <dd
            className="text-sm font-bold tabular-nums text-foreground"
            data-testid="sell-row-trip"
          >
            {rangeOf(row.trip_per_q.low, row.trip_per_q.high)}
          </dd>
        ) : (
          <dd
            className="text-sm font-semibold text-muted-foreground"
            data-testid="sell-row-no-trip"
          >
            {row.trip_not_estimated && NO_TRIP_SAID.has(row.trip_not_estimated)
              ? t(`aiaic.sellwhere.row.no_trip.${row.trip_not_estimated}`)
              : t("aiaic.sellwhere.row.no_trip")}
          </dd>
        )}
      </div>
      <div>
        <dt className="font-semibold text-muted-foreground">{t("aiaic.sellwhere.row.keep")}</dt>
        <dd
          className="text-base font-extrabold tabular-nums text-foreground"
          data-testid="sell-row-keep"
          data-keeps={keep?.nothing ? "nothing" : undefined}
        >
          {keep === null
            ? "—"
            : keep.per_q !== null
              ? wholeRupees(keep.per_q)
              : t("aiaic.sellwhere.row.keep_nothing")}
        </dd>
      </div>
    </dl>
  );
}

function RowHead({ row }: { row: SellRow }) {
  const { t } = useI18n();
  const distance = distanceOf(row);
  const tags = ROW_TAGS.filter(([k]) => row[k]);
  return (
    <div className="space-y-1">
      {tags.length ? (
        <p className="flex flex-wrap gap-1.5">
          {tags.map(([k, words]) => (
            <span
              key={k}
              data-testid="sell-row-tag"
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-bold",
                k === "is_best"
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-foreground",
              )}
            >
              {t(words)}
            </span>
          ))}
        </p>
      ) : null}
      <p className="break-words text-base font-extrabold text-foreground">
        {row.mandi_shown}
        {distance ? (
          <span className="text-sm font-semibold text-muted-foreground">
            {" "}
            · {t(distance.key, distance.km ? { km: distance.km } : {})}
          </span>
        ) : null}
      </p>
    </div>
  );
}

/** The list's day as AIAIC's own sentences write it (its `short_list.day.shown`, else the same rule here), P5-7. */
const listDayOf = (answer: SellWhere, lang: string): string =>
  (answer.lang === lang ? answer.short_list?.day.shown : null) ??
  sellDay(answer.short_list?.day.iso ?? answer.price_day, lang);

/** The verdict board: AIAIC's answer first, its figures, how sure, the source, one main action. */
function Board({
  answer,
  cropName,
  crop,
  region,
  state,
}: {
  answer: SellWhere;
  cropName?: string | undefined;
  crop: string;
  region: string;
  state: "mh" | "mp";
}) {
  const { t, lang } = useI18n();
  const action = answer.summary?.action ?? null;
  const conf = answer.summary?.confidence ?? null;
  const chosen = choiceRow(answer);
  const differs = answer.short_list?.trade_off.filter((l) => CHOICE_LINES.includes(l.code)) ?? [];
  const cases = summaryCasesOf(answer.summary?.sections);
  // a fixed band is never drawn as a range (the owner's D-138): AIAIC's own sentence says it holds none
  const fixed = cases
    ? null
    : (answer.summary?.sections
        .find((s) => s.id === "summary")
        ?.items.find((i) => i.kind === "case_band" && i.data?.fixed_band) ?? null);
  const point = answer.short_list?.chart.best ?? answer.short_list?.chart.highest ?? null;
  const srcKey = point?.source ? `aiaic.src.${point.source.id}` : "";
  const ownName = srcKey && t(srcKey) !== srcKey ? t(srcKey) : null;
  const sourceName = ownName ?? point?.source?.name ?? null;
  const day = listDayOf(answer, lang);
  const keep = chosen ? keepOf(chosen.keep_per_q) : null;
  // the price's sentence, whole, around its figure: the figure the largest thing on her screen, her words before and
  // after it in her language's own order ("तिथे ₹2,150 प्रति क्विंटल, ...")
  const [priceBefore = "", priceAfter = ""] = t("aiaic.sellwhere.board.price", {
    price: "\u0001",
  }).split("\u0001");
  return (
    <section className="space-y-3" data-testid="sell-board" aria-labelledby="sell-board-title">
      <div
        data-testid="sell-board-sign"
        className="space-y-2 rounded-3xl border-b-[7px] border-soil bg-turmeric p-4 text-soil sm:p-5"
      >
        <p id="sell-board-title" className="text-base font-bold">
          {cropName
            ? t("aiaic.sellwhere.board.title", { crop: cropName })
            : t("aiaic.sellwhere.board.title_plain")}
        </p>
        {action ? (
          <p
            data-testid="sell-verdict"
            data-code={action.code}
            data-tone={action.tone ?? undefined}
            lang={answer.lang}
            className="display-face flex items-start gap-2 break-words text-3xl font-extrabold leading-tight"
          >
            <MapPin aria-hidden className="mt-1 size-7 shrink-0" />
            <span className="min-w-0">{action.text}</span>
          </p>
        ) : null}
        {chosen && chosen.price_per_q !== null ? (
          <p data-testid="sell-board-price" className="text-base font-bold">
            {priceBefore.trim() ? <span className="block">{priceBefore}</span> : null}
            <span
              data-testid="sell-board-figure"
              className="block text-[4rem] font-extrabold leading-none tabular-nums"
            >
              {wholeRupees(chosen.price_per_q)}
            </span>
            {priceAfter.trim() ? <span className="block">{priceAfter}</span> : null}
          </p>
        ) : null}
        {keep && keep.per_q !== null ? (
          <p data-testid="sell-board-keep" className="text-base font-bold">
            {t("aiaic.sellwhere.board.keep", { keep: wholeRupees(keep.per_q) })}
          </p>
        ) : keep?.nothing ? (
          // the trip costs as much as the price or more: said as nothing left, never a negative amount (P5-2)
          <p
            data-testid="sell-board-keep"
            data-keeps="nothing"
            className="flex items-start gap-2 text-base font-bold"
          >
            <AlertTriangle aria-hidden className="mt-1 size-5 shrink-0" />
            <span className="min-w-0 break-words">{t("aiaic.sellwhere.board.keep_none")}</span>
          </p>
        ) : null}
      </div>
      {differs.map((l) => (
        <p
          key={l.code}
          data-testid="sell-board-differs"
          data-code={l.code}
          lang={l.lang ?? undefined}
          role="note"
          className="break-words rounded-2xl border-2 border-warning/70 bg-warning-soft px-3 py-2 text-base font-semibold text-foreground"
        >
          {l.text}
        </p>
      ))}
      <div className="space-y-1 border-t-2 border-border pt-3 text-sm text-foreground">
        {conf ? (
          <p className="font-bold" data-testid="sell-board-sure">
            {t("aiaic.face.sure", {
              band: bandWord(
                {
                  level:
                    conf.shown_band === "high" ||
                    conf.shown_band === "medium" ||
                    conf.shown_band === "low"
                      ? conf.shown_band
                      : "unknown",
                  word: conf.shown_text,
                },
                t,
              ),
            })}
          </p>
        ) : null}
        {conf?.cap_reasons.length ? (
          <p className="text-muted-foreground" data-testid="sell-board-caps" lang={answer.lang}>
            {conf.cap_reasons.join(" ")}
          </p>
        ) : null}
        {cases ? (
          <p className="font-semibold" data-testid="sell-board-cases">
            {[cases.worst, cases.average, cases.best].join(" · ")}
          </p>
        ) : fixed ? (
          <p
            className="text-muted-foreground"
            data-testid="sell-board-cases"
            lang={fixed.lang ?? undefined}
          >
            {fixed.text}
          </p>
        ) : null}
        {sourceName ? (
          <p className="text-muted-foreground" data-testid="sell-board-source">
            {t("aiaic.transport.note.source")}{" "}
            <span data-name="" lang={ownName ? undefined : "en"}>
              {sourceName}
            </span>
            {day ? `, ${day}` : ""}
          </p>
        ) : null}
      </div>
      <Link
        to="/listing/new"
        search={{ crop, region }}
        data-testid="sell-list-crop"
        data-primary="true"
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-soil bg-turmeric px-4 py-3 text-center text-lg font-extrabold text-soil transition-[filter] hover:brightness-95"
      >
        <Tag aria-hidden className="size-5 shrink-0" />
        {t("aiaic.sellwhere.board.list")}
      </Link>
      <Link
        to="/storage"
        search={{ state, region, crop }}
        data-testid="sell-store-instead"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-primary bg-card px-4 text-center text-base font-bold text-primary"
      >
        <Warehouse aria-hidden className="size-5 shrink-0" />
        {t("aiaic.sellwhere.board.store")}
      </Link>
    </section>
  );
}

/** What she keeps, in the whole list's line: AIAIC's figure, or nothing left after the trip (never a negative amount). */
function KeepLine({ keepPerQ }: { keepPerQ: number | null }) {
  const { t } = useI18n();
  const keep = keepOf(keepPerQ);
  if (!keep) return null;
  return keep.per_q !== null ? (
    <span className="tabular-nums">
      {" "}
      · {t("aiaic.sellwhere.row.keep")} {wholeRupees(keep.per_q)}
    </span>
  ) : (
    <span data-keeps="nothing"> · {t("aiaic.sellwhere.row.keep_nothing_line")}</span>
  );
}

/** The mandis worth her trip, the rule, and the whole list one tap away. */
function MandiList({ answer }: { answer: SellWhere }) {
  const { t } = useI18n();
  const sl = answer.short_list;
  if (!sl) return null;
  const listed = sl.rows.filter((r) => r.listed);
  return (
    <section
      className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="sell-list"
      aria-labelledby="sell-list-title"
    >
      <h2 id="sell-list-title" className="text-lg font-extrabold text-foreground sm:text-xl">
        {t("aiaic.sellwhere.list.title")}
      </h2>
      <p
        data-testid="sell-rule"
        lang={sl.rule.lang ?? undefined}
        className="break-words border-l-4 border-primary/60 pl-3 text-sm text-foreground/85"
      >
        {sl.rule.text}
      </p>
      {sl.start ? (
        // where AIAIC measured the list from, in its own sentence: her taluka's main town or her district's centre (P5-1)
        <p
          data-testid="sell-start"
          data-code={sl.start.code}
          lang={sl.start.lang ?? undefined}
          className="flex items-start gap-1.5 break-words text-sm text-muted-foreground"
        >
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="min-w-0">{sl.start.text}</span>
        </p>
      ) : null}
      <ul className="divide-y-2 divide-border">
        {listed.map((r) => (
          <li key={r.mandi} data-testid="sell-row" data-mandi={r.mandi} className="space-y-2 py-3">
            <RowHead row={r} />
            <RowFigures row={r} />
          </li>
        ))}
      </ul>
      {sl.held_back.n > 0 ? (
        <details
          className="group rounded-2xl border-2 border-border bg-secondary/40"
          data-testid="sell-all"
        >
          <summary
            data-testid="sell-all-open"
            className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-base font-bold text-foreground"
          >
            <span lang={sl.held_back.lang ?? undefined} className="min-w-0 break-words">
              {sl.held_back.text}
            </span>
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 transition-transform group-open:rotate-180"
            />
          </summary>
          <ul className="divide-y divide-border px-3 pb-3">
            {sl.rows.map((r) => (
              <li
                key={`${r.group}-${r.mandi}`}
                data-testid="sell-all-row"
                data-mandi={r.mandi}
                data-held={r.held_back_because ?? undefined}
                className="space-y-1 py-2"
              >
                <RowHead row={r} />
                <p className="text-sm text-foreground">
                  <span className="font-bold tabular-nums">
                    {r.price_per_q !== null ? wholeRupees(r.price_per_q) : "—"}
                  </span>
                  <KeepLine keepPerQ={r.keep_per_q} />
                  {r.held_back_because ? (
                    <span
                      className="font-semibold text-muted-foreground"
                      data-testid="sell-all-why"
                    >
                      {" "}
                      · {t(`aiaic.sellwhere.held.${r.held_back_because}`)}
                    </span>
                  ) : null}
                </p>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <p
          data-testid="sell-held-none"
          lang={sl.held_back.lang ?? undefined}
          className="text-sm text-foreground"
        >
          {sl.held_back.text}
        </p>
      )}
      {sl.keep.text ? (
        <p data-testid="sell-keep-note" className="break-words text-sm text-muted-foreground">
          <span lang={sl.keep.lang ?? undefined}>{sl.keep.text}</span>
          {sl.keep.deductions_text ? (
            <span lang={sl.keep.deductions_lang ?? undefined}> {sl.keep.deductions_text}</span>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}

/** Is the longer trip worth it: AIAIC's trade-off and break-even lines, in order (the answer's own mandi's line is on the board). */
function TradeOff({ answer }: { answer: SellWhere }) {
  const { t } = useI18n();
  const lines = answer.short_list?.trade_off.filter((l) => !CHOICE_LINES.includes(l.code)) ?? [];
  if (!lines.length) return null;
  return (
    <section
      className="space-y-2 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="sell-trade"
      aria-labelledby="sell-trade-title"
    >
      <h2
        id="sell-trade-title"
        className="flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl"
      >
        <Scale aria-hidden className="size-5 shrink-0 text-primary" />
        {t("aiaic.sellwhere.trade.title")}
      </h2>
      <ul className="space-y-2">
        {lines.map((l, i) => (
          <li
            key={`${l.code}-${i}`}
            data-testid="sell-trade-line"
            data-code={l.code}
            lang={l.lang ?? undefined}
            className="break-words border-l-4 border-border pl-3 text-base text-foreground"
          >
            {l.text}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** AIAIC's reasons, sources and limits, as its summary says them: one fold, nothing hidden. */
function Details({ answer }: { answer: SellWhere }) {
  const { t } = useI18n();
  const sections = (answer.summary?.sections ?? []).filter((s) => s.items.length);
  if (!sections.length) return null;
  return (
    <details
      className="group rounded-3xl border-2 border-border bg-card"
      data-testid="sell-details"
    >
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-4 text-base font-bold text-foreground">
        {t("aiaic.sellwhere.details")}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="space-y-3 px-4 pb-4">
        {sections.map((s) => (
          <div key={s.id} className="space-y-1">
            <h3 className="text-base font-extrabold text-foreground" lang={answer.lang}>
              {s.title}
            </h3>
            <ul className="space-y-1">
              {s.items.map((i, n) => (
                <li
                  key={`${s.id}-${n}`}
                  lang={i.lang ?? undefined}
                  className="break-words text-sm text-foreground"
                >
                  {i.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}

/**
 * No mandi within her limit reported a price: AIAIC's reason; the nearest that did, as its refusal names them (nearest first,
 * each with the distance it compared with her limit, its price before her costs and its own day); one button that widens
 * her limit to reach the nearest (`widerLimitOf`), beside the storage answer, never pressed for her (P5-6).
 */
function NoneToCompare({
  answer,
  crop,
  region,
  state,
  onWiden,
}: {
  answer: SellWhere;
  crop: string;
  region: string;
  state: "mh" | "mp";
  onWiden?: ((km: number) => void) | undefined;
}) {
  const { t, lang } = useI18n();
  const wider = onWiden ? widerLimitOf(answer) : null;
  return (
    <section
      role="status"
      className="space-y-3 rounded-3xl border-2 border-warning/70 bg-warning-soft p-4 sm:p-5"
      data-testid="sell-none"
    >
      <p className="flex items-start gap-2.5 text-lg font-extrabold text-foreground">
        <AlertCircle aria-hidden className="mt-1 size-5 shrink-0" />
        <span className="min-w-0 break-words">{t("aiaic.sellwhere.none.title")}</span>
      </p>
      {answer.reason ? (
        <p
          className="break-words text-base text-foreground"
          lang={answer.reason_lang ?? undefined}
          data-testid="sell-none-reason"
        >
          {answer.reason}
        </p>
      ) : null}
      {answer.nearest_reported.length ? (
        <div className="space-y-1.5" data-testid="sell-none-nearest">
          <p className="text-base font-bold text-foreground">
            {t("aiaic.sellwhere.none.nearest_title")}
          </p>
          <ol className="divide-y-2 divide-border rounded-2xl border-2 border-border bg-card">
            {answer.nearest_reported.map((r) => (
              <li
                key={`${r.mandi}-${r.day ?? ""}`}
                data-testid="sell-none-row"
                data-mandi={r.mandi}
                className="space-y-0.5 px-3 py-2"
              >
                <p className="break-words text-base font-bold text-foreground">
                  {r.mandi_shown}
                  {r.km !== null ? (
                    <span className="text-sm font-semibold text-muted-foreground">
                      {" "}
                      · {t("aiaic.sellwhere.km.districts", { km: String(Math.round(r.km)) })}
                    </span>
                  ) : null}
                </p>
                {r.price_per_q !== null ? (
                  <p className="text-sm tabular-nums text-foreground">
                    {t("aiaic.sellwhere.none.price_day", {
                      price: wholeRupees(r.price_per_q),
                      day: sellDay(r.day, lang),
                    })}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      {wider !== null && onWiden ? (
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onWiden(wider)}
            data-testid="sell-none-wider"
            data-km={wider}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-4 py-2 text-center text-base font-bold text-foreground"
          >
            <RouteIcon aria-hidden className="size-5 shrink-0 text-primary" />
            {t("aiaic.sellwhere.none.wider", { km: String(wider) })}
          </button>
          <p className="text-sm text-foreground/80" data-testid="sell-none-wider-note">
            {t("aiaic.sellwhere.none.wider_note")}
          </p>
        </div>
      ) : null}
      <Link
        to="/storage"
        search={{ state, region, crop }}
        data-testid="sell-none-storage"
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-5 text-base font-bold text-foreground"
      >
        <Warehouse aria-hidden className="size-5 shrink-0 text-primary" />
        {t("aiaic.sellwhere.board.store")}
      </Link>
    </section>
  );
}

/** The limit she chose with the refusal's button, said under the verdict, with the way back to the usual one (P5-6). */
function LimitChosen({ km, usual, onBack }: { km: number; usual: number; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-border bg-secondary/40 px-3 py-2"
      data-testid="sell-limit-chosen"
    >
      <p className="min-w-0 flex-1 break-words text-sm font-semibold text-foreground">
        {t("aiaic.sellwhere.limit.chosen", { km: String(km), usual: String(usual) })}
      </p>
      <button
        type="button"
        onClick={onBack}
        data-testid="sell-limit-back"
        className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-border bg-background px-3 text-sm font-bold text-foreground hover:bg-muted"
      >
        <Undo2 aria-hidden className="size-4 shrink-0" />
        {t("aiaic.sellwhere.limit.back", { km: String(usual) })}
      </button>
    </div>
  );
}

export function SellWhereAnswer({
  answer,
  cropName,
  crop,
  region,
  state,
  trip = null,
  onWiden,
  limitChosen = null,
  part = "whole",
}: {
  answer: SellWhere;
  /** The crop's name in her language, from the district's list (the board says it). */
  cropName?: string | undefined;
  /** The crop and district as the lists hold them: her sale and the storage answer open on them. */
  crop: string;
  region: string;
  state: "mh" | "mp";
  /** The page's transport card (the trip to the answer's mandi on a map), drawn after the reasons. */
  trip?: ReactNode;
  /** With no mandi within her limit: the page asks again within the wider limit she taps (no way given, no button). */
  onWiden?: ((km: number) => void) | undefined;
  /** The limit she chose with that button, and the usual one she can go back to. */
  limitChosen?: { km: number; usual: number; onBack: () => void } | null;
  /**
   * The whole answer, or one of its two parts (push D2's check, D2-1): the decision (the board, and the limit she chose)
   * and the reasons (the day's chart, the mandis, the trade-off, her trip, the details), so the page can draw its
   * decision first and its reasons after her steps. The two parts together are the whole, in its order.
   */
  part?: "whole" | "decision" | "reasons";
}) {
  const { t, lang } = useI18n();
  if (!answer.available)
    return part === "reasons" ? null : (
      <div className="space-y-4" lang={answer.lang} data-testid="sell-answer">
        {limitChosen ? <LimitChosen {...limitChosen} /> : null}
        <NoneToCompare
          answer={answer}
          crop={crop}
          region={region}
          state={state}
          onWiden={onWiden}
        />
      </div>
    );
  const sl = answer.short_list;
  const decision = (
    <>
      <Board answer={answer} cropName={cropName} crop={crop} region={region} state={state} />
      {limitChosen ? <LimitChosen {...limitChosen} /> : null}
    </>
  );
  const reasons = (
    <>
      {sl ? (
        <SellDayChart
          chart={sl.chart}
          priceDay={answer.price_day}
          dayShown={listDayOf(answer, lang)}
          limitKm={answer.limit_km}
        />
      ) : (
        <p className="text-base text-foreground/80" data-testid="sell-no-list">
          {t("aiaic.sellwhere.no_list")}
        </p>
      )}
      <MandiList answer={answer} />
      <TradeOff answer={answer} />
      {trip ? (
        <div className="space-y-2">
          {/* one page, two measures said: AIAIC's list says where it measures from, her trip card measures from her place */}
          <p
            className="break-words text-sm font-semibold text-muted-foreground"
            data-testid="sell-trip-note"
          >
            {t("aiaic.sellwhere.trip_note")}
          </p>
          {trip}
        </div>
      ) : null}
      <Details answer={answer} />
    </>
  );
  if (part === "reasons")
    return (
      <div className="space-y-4" lang={answer.lang} data-testid="sell-answer-reasons">
        {reasons}
      </div>
    );
  return (
    <div
      className="space-y-4"
      lang={answer.lang}
      data-testid="sell-answer"
      data-decision-id={answer.engine?.decision_id ?? undefined}
    >
      {decision}
      {part === "whole" ? reasons : null}
    </div>
  );
}

/**
 * THE PAGE'S ORDER (push D2's check, D2-1, 25 Dec 2026; DESIGN_PLAN_THEMES.md, section 1: the board directly under her
 * header). Opened on her answer (her place and crop known: a returning farmer, or a link that names them), the decision is
 * first, under her header, and the page's band, its title and lead, her steps and the reasons follow it; opened on a step,
 * or once she has opened one, her steps come first and the decision under them, where she works. The band runs the page's
 * whole width, as her root draws it on other pages; `sellAnswerFirst` (lib/aiaic-sell.ts) is the rule.
 */
export function SellWhereOrder({
  answerFirst,
  band,
  head,
  steps,
  decision,
  reasons,
}: {
  answerFirst: boolean;
  band: ReactNode;
  head: ReactNode;
  steps: ReactNode;
  decision: ReactNode;
  reasons: ReactNode;
}) {
  if (answerFirst)
    return (
      <>
        <div className="mx-auto w-full max-w-3xl px-3.5 pt-4 sm:px-4 sm:pt-6">
          <div className="space-y-4" data-testid="sell-decision-first">
            {decision}
          </div>
        </div>
        <div className="mt-6">{band}</div>
        <div className="mx-auto w-full max-w-3xl px-3.5 pb-20 pt-5 sm:px-4 sm:pt-6">
          {head}
          <div className="mt-4 space-y-4">
            {steps}
            {reasons}
          </div>
        </div>
      </>
    );
  return (
    <>
      {band}
      <div className="mx-auto w-full max-w-3xl px-3.5 pb-20 pt-5 sm:px-4 sm:pt-6">
        {head}
        <div className="mt-4 space-y-4">
          {steps}
          {decision}
          {reasons}
        </div>
      </div>
    </>
  );
}

/** The answer could not be had, or holds nothing: said in words, with Try again and the way to her market advice. */
function NoAnswer({
  title,
  why = null,
  busy,
  onRetry,
  testid,
}: {
  title: string;
  why?: string | null;
  busy: boolean;
  onRetry: () => void;
  testid: string;
}) {
  const { t } = useI18n();
  return (
    <div
      role="alert"
      className="space-y-3 rounded-3xl border-2 border-destructive/60 bg-danger-soft p-4 sm:p-5"
      data-testid={testid}
    >
      <p className="flex items-start gap-2.5 text-lg font-extrabold text-foreground">
        <AlertCircle aria-hidden className="mt-1 size-5 shrink-0 text-destructive" />
        <span className="min-w-0 break-words">{title}</span>
      </p>
      {why ? <p className="break-words text-base font-semibold text-foreground">{why}</p> : null}
      <button
        type="button"
        onClick={onRetry}
        disabled={busy}
        className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-destructive px-5 text-base font-bold text-destructive-foreground disabled:opacity-60"
        data-testid="sell-retry"
      >
        {busy ? (
          <Loader2 aria-hidden className="size-5 animate-spin" />
        ) : (
          <RefreshCw aria-hidden className="size-5" />
        )}
        {t("aiaic.retry")}
      </button>
    </div>
  );
}

/** A failed read. AIAIC's crisis card stands alone; any other failure says so, in the refusal's own words when known. */
export function SellFailed({
  problem,
  busy,
  onRetry,
}: {
  problem: AiaicProblem | null;
  busy: boolean;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const say = useProblemText();
  if (problem?.crisis) return <ProblemCard problem={problem} />;
  const said = problem ? say(problem) : null;
  const known = said !== t("aiaic.problem.other", { code: problem?.code ?? "" });
  return (
    <NoAnswer
      title={t("aiaic.sellwhere.failed")}
      why={known ? said : null}
      busy={busy}
      onRetry={onRetry}
      testid="sell-failed"
    />
  );
}

/** AIAIC answered with nothing to show. */
export function SellEmpty({ busy, onRetry }: { busy: boolean; onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <NoAnswer
      title={t("aiaic.sellwhere.empty")}
      busy={busy}
      onRetry={onRetry}
      testid="sell-empty"
    />
  );
}
