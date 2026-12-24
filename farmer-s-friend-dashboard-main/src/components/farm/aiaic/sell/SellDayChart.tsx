import { BarChart3, ChevronDown } from "lucide-react";

import { sellDay, type ChartRole, type ShortList } from "@/lib/aiaic-sell";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { wholeRupees } from "../storage/storage-chart";
import { axisMax, barPct, chartRows, distanceOf, type ChartRow } from "./sell-chart";

/*
 * THE DAY'S PRICES, ONE CHART (push 5, 24 Dec 2026; AIAIC's `short_list.chart`: the highest price of the day, her nearby
 * mandis, the mandi that leaves her the most after the trip, and the lowest price, all of one day and one source).
 *
 * The form, by the dataviz method: a ranked bar list, one row per mandi, its name and its role in words above its bar, the
 * figure at the bar's end. Every bar starts at Rs 0 on one axis (an honest length), the axis's top a clean figure at or above
 * the highest price, its three ticks written under the bars. The mandi that leaves her the most wears the app's primary
 * colour, the others the context gray. Push 5 checked the pair with the dataviz validator on the card's colour (then the
 * green #1f652f and the gray #828a80: colour-blind dE 16.4, normal 19.7, each >= 3:1 on the card). Push D2's signboard
 * made the primary neel (#2D3E8C, 9.6:1 on the card) and the gray the muted ink at 75% over the card (about #77706A, about
 * 4.9:1): each still >= 3:1, measured; the colour-blind distance of the new pair was not measured again. A mandi beyond her limit is drawn hollow, dashed, and said in words.
 * A nearer mandi with no price that day gets no bar: AIAIC's own sentence says why. The figures wear the ink, never a series
 * colour; identity is in the words, so no reader depends on colour. Under it: the key, and every figure as a table.
 * Every day is written as AIAIC's own sentences write it (`sellDay`: ISO in English, d/m/yyyy in Marathi and Hindi), so the
 * title's day is the rule line's (push 5's check, P5-7).
 */

const roleKey = (role: ChartRole) => `aiaic.sellwhere.chart.role.${role}`;

export function SellDayChart({
  chart,
  priceDay,
  dayShown = null,
  limitKm,
}: {
  chart: ShortList["chart"];
  priceDay: string | null;
  /** The list's day as AIAIC wrote it (`short_list.day.shown`); else written here the same way. */
  dayShown?: string | null;
  limitKm: number | null;
}) {
  const { t, lang } = useI18n();
  const rows = chartRows(chart);
  const priced = rows.filter((r) => r.price_per_q !== null);
  const missing = rows.filter((r) => r.price_per_q === null && r.text);
  const top = axisMax(Math.max(0, ...priced.map((r) => r.price_per_q ?? 0)));
  const source = rows.find((r) => r.source)?.source ?? null;
  // her app's own name for a source it knows (in her language), else AIAIC's name, marked as the name AIAIC sends
  const srcKey = source ? `aiaic.src.${source.id}` : "";
  const ownName = srcKey && t(srcKey) !== srcKey ? t(srcKey) : null;
  const sourceName = ownName ?? source?.name ?? null;
  const day = dayShown || sellDay(priceDay ?? rows.find((r) => r.day)?.day ?? null, lang);
  const beyondAny = priced.some((r) => !r.within_limit);
  // beyond her limit: said as that; else the distance AIAIC holds, said as what it is (never a district's as the mandi's)
  const said = (r: ChartRow) => {
    if (!r.within_limit) return t("aiaic.sellwhere.chart.beyond", { km: String(limitKm ?? "") });
    const d = distanceOf(r);
    return d ? t(d.key, d.km ? { km: d.km } : {}) : "";
  };
  return (
    <section
      className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="sell-chart"
      aria-labelledby="sell-chart-title"
    >
      <div>
        <h2
          id="sell-chart-title"
          className="flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl"
          data-testid="sell-chart-title"
        >
          <BarChart3 aria-hidden className="size-5 shrink-0 text-primary" />
          {t("aiaic.sellwhere.chart.title", { day })}
        </h2>
        {sourceName ? (
          <p className="text-sm text-muted-foreground" data-testid="sell-chart-source">
            {t("aiaic.transport.note.source")}{" "}
            <span data-name="" lang={ownName ? undefined : "en"}>
              {sourceName}
            </span>
          </p>
        ) : null}
      </div>
      {priced.length ? (
        <>
          <ol className="space-y-3" aria-label={t("aiaic.sellwhere.chart.axis")}>
            {priced.map((r) => {
              const price = r.price_per_q ?? 0;
              return (
                <li
                  key={r.mandi}
                  data-testid="sell-chart-point"
                  data-mandi={r.mandi}
                  data-roles={r.roles.join(" ")}
                  data-best={String(r.best)}
                  data-beyond={String(!r.within_limit)}
                  className="space-y-1"
                >
                  <p className="text-sm font-bold text-muted-foreground">
                    {r.roles.map((role) => t(roleKey(role))).join(" · ")}
                  </p>
                  <p className="break-words text-base font-bold text-foreground">
                    {r.mandi_shown}
                    {said(r) ? (
                      <span className="text-sm font-semibold text-muted-foreground">
                        {" "}
                        · {said(r)}
                      </span>
                    ) : null}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="h-6 min-w-0 flex-1">
                      <div
                        data-testid="sell-chart-bar"
                        className={cn(
                          "h-full rounded-r",
                          r.best
                            ? "bg-primary"
                            : r.within_limit
                              ? "bg-muted-foreground/75"
                              : "border-2 border-dashed border-muted-foreground bg-transparent",
                        )}
                        style={{ width: `${barPct(price, top)}%` }}
                      />
                    </div>
                    <span
                      className="w-20 shrink-0 text-right text-base font-extrabold tabular-nums text-foreground"
                      data-testid="sell-chart-value"
                    >
                      {wholeRupees(price)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="flex items-start gap-2" aria-hidden>
            <div className="relative h-5 min-w-0 flex-1 border-t border-border text-xs font-semibold tabular-nums text-muted-foreground">
              <span data-testid="sell-chart-tick" className="absolute left-0 top-0.5">
                {wholeRupees(0)}
              </span>
              <span
                data-testid="sell-chart-tick"
                className="absolute left-1/2 top-0.5 -translate-x-1/2"
              >
                {wholeRupees(top / 2)}
              </span>
              <span data-testid="sell-chart-tick" className="absolute right-0 top-0.5">
                {wholeRupees(top)}
              </span>
            </div>
            <span className="w-20 shrink-0" />
          </div>
          <ul
            className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-foreground/80"
            data-testid="sell-chart-key"
          >
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-3 w-5 rounded-r bg-primary" />
              {t("aiaic.sellwhere.chart.key.best")}
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-3 w-5 rounded-r bg-muted-foreground/75" />
              {t("aiaic.sellwhere.chart.key.other")}
            </li>
            {beyondAny ? (
              <li className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className="inline-block h-3 w-5 rounded-r border-2 border-dashed border-muted-foreground"
                />
                {t("aiaic.sellwhere.chart.key.beyond")}
              </li>
            ) : null}
          </ul>
        </>
      ) : null}
      {missing.map((r) => (
        <p
          key={`missing-${r.mandi}`}
          data-testid="sell-chart-missing"
          lang={r.lang ?? undefined}
          className="break-words rounded-2xl border-2 border-dashed border-border px-3 py-2 text-base text-foreground"
        >
          {r.text}
        </p>
      ))}
      <details
        className="group rounded-2xl border-2 border-border bg-secondary/40"
        data-testid="sell-chart-table"
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 text-sm font-bold text-foreground">
          {t("aiaic.sellwhere.chart.table")}
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="overflow-x-auto px-3 pb-3">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-1 pr-2 font-bold">{t("aiaic.sellwhere.chart.col.mandi")}</th>
                <th className="py-1 pr-2 text-right font-bold">
                  {t("aiaic.sellwhere.chart.col.price")}
                </th>
                <th className="py-1 pr-2 font-bold">{t("aiaic.sellwhere.chart.col.day")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={`${r.mandi}-${r.price_per_q === null ? "none" : "priced"}`}
                  className="border-t border-border"
                >
                  <td className="py-1 pr-2 align-top">
                    <span className="block font-semibold">{r.mandi_shown}</span>
                    <span className="block text-muted-foreground">
                      {r.roles.map((role) => t(roleKey(role))).join(" · ")}
                    </span>
                  </td>
                  <td className="py-1 pr-2 text-right align-top tabular-nums">
                    {r.price_per_q !== null ? wholeRupees(r.price_per_q) : "—"}
                  </td>
                  <td className="py-1 pr-2 align-top">{sellDay(r.day, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
