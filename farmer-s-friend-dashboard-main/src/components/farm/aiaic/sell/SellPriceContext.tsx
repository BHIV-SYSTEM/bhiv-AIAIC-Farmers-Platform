import { Gauge } from "lucide-react";

import { sellDay, type SellPool, type SellPriceContext as Context } from "@/lib/aiaic-sell";
import { useI18n } from "@/lib/i18n";

import { StoragePriceChart } from "../storage/StoragePriceChart";
import { wholeRupees } from "../storage/storage-chart";

/*
 * IS THIS PRICE HIGH OR LOW? (push 6, item 2; AIAIC's `price_context`, its contract section 49.2.) After the decision and
 * its reasons: the price AIAIC's answer names, then her district's and her state's prices of the same window of days, each
 * with its average, its highest and its lowest (a real price, with its mandi and its day), where the day's price sits
 * against the average, how many prices, mandis and days stand behind it, and its source; how they are counted; then the
 * district's months and years, the storage page's chart (`StoragePriceChart`). Every figure and every sentence is AIAIC's:
 * a pool AIAIC withheld (too few days, or no price from her district's own mandis) shows AIAIC's sentence and no figure, a
 * pool of one mandi's prices says so, and a block AIAIC could not build is said in one line. Nothing here decides.
 *
 * IN HER EARLIER LOOK (push 6 rebuilt on her live app, 26 Dec 2026, the owner: "keep the old look"): the block is a card of
 * her selling answer (as its list and its trade-off are), its heading with its mark; each pool a box of its own, its
 * labels and figures drawn as her storage page's tiles and her list's rows draw theirs; and the months and years, the
 * storage page's own chart card, stand right after it, as they stand on the storage page.
 */

/**
 * A POOL'S SOURCE IN HER WORDS (push 6's check, P6LB-4, 26 Dec 2026): AIAIC sends each pool's dataset as its own English
 * description (`places/price_ranges.py` SOURCE), not a publisher's title, so on her Marathi and Hindi screens it read in
 * English. Said from her word table where it holds the dataset (the dashboard's own rule, its `SOURCE_WORDS`), as her
 * selling board says the same source; a dataset her table does not hold is said as AIAIC sent it.
 */
const POOL_SOURCE_WORDS: Record<string, string> = {
  'Agmarknet daily mandi prices (data.gov.in "Variety-wise Daily Market Prices" archives)':
    "aiaic.src.agmarknet_daily_prices",
};

function poolSource(t: (key: string) => string, dataset: string): string {
  const key = POOL_SOURCE_WORDS[dataset];
  return key ? t(key) : dataset;
}

function Pool({ pool, lang }: { pool: SellPool | null; lang: string }) {
  const { t } = useI18n();
  if (!pool) return null;
  const title = t(`aiaic.sellwhere.averages.${pool.scope}`, { place: pool.place_shown ?? "" });
  const ends = [
    { key: "high", end: pool.high },
    { key: "low", end: pool.low },
  ] as const;
  return (
    <div
      className="min-w-0 space-y-2 rounded-2xl border-2 border-border bg-background p-3"
      data-testid={`sell-averages-${pool.scope}`}
      data-available={pool.available ? "yes" : "no"}
      lang={pool.lang ?? undefined}
    >
      <h3 className="break-words text-base font-extrabold text-foreground">{title}</h3>
      {pool.first_day && pool.last_day ? (
        <p
          className="break-words text-sm font-semibold text-muted-foreground"
          data-testid="sell-averages-period"
        >
          {t("aiaic.sellwhere.averages.period", {
            from: sellDay(pool.first_day, lang),
            to: sellDay(pool.last_day, lang),
          })}
        </p>
      ) : null}
      {pool.available && pool.average_per_q !== null ? (
        <>
          <p className="text-foreground" data-testid="sell-averages-average">
            <span className="block text-sm font-semibold text-muted-foreground">
              {t("aiaic.sellwhere.averages.average")}
            </span>
            <span className="text-2xl font-extrabold tabular-nums">
              {wholeRupees(pool.average_per_q)}
            </span>{" "}
            <span className="text-base font-semibold">
              {t("aiaic.sellwhere.averages.a_quintal")}
            </span>
          </p>
          <dl className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            {ends.map(({ key, end }) =>
              end ? (
                <div key={key} data-testid={`sell-averages-${key}`}>
                  <dt className="text-sm font-semibold text-muted-foreground">
                    {t(`aiaic.sellwhere.averages.${key}`)}
                  </dt>
                  <dd className="text-lg font-extrabold tabular-nums text-foreground">
                    {wholeRupees(end.price_per_q)}
                  </dd>
                  <dd className="break-words text-sm text-foreground">
                    {t("aiaic.sellwhere.averages.where_when", {
                      mandi: end.mandi_shown,
                      day: sellDay(end.day, lang),
                    })}
                  </dd>
                </div>
              ) : null,
            )}
          </dl>
          {pool.against ? (
            <p
              className="break-words text-base font-bold text-foreground"
              data-testid="sell-averages-against"
              data-code={pool.against.code}
            >
              {pool.against.text}
            </p>
          ) : null}
          {pool.one_mandi && pool.one_mandi_text ? (
            <p
              className="break-words text-base text-foreground"
              data-testid="sell-averages-one-mandi"
            >
              {pool.one_mandi_text}
            </p>
          ) : null}
        </>
      ) : (
        <p
          className="break-words text-base font-semibold text-foreground"
          data-testid="sell-averages-withheld"
          data-code={pool.reason_code ?? undefined}
        >
          {pool.text ?? t("aiaic.sellwhere.averages.withheld")}
        </p>
      )}
      {pool.counts_text ? (
        <p className="break-words text-sm text-foreground" data-testid="sell-averages-counts">
          {pool.counts_text}
        </p>
      ) : null}
      {pool.source ? (
        <p className="break-words text-sm text-muted-foreground" data-testid="sell-averages-source">
          {t("aiaic.sellwhere.averages.source", { source: poolSource(t, pool.source.dataset) })}
        </p>
      ) : null}
    </div>
  );
}

export function SellPriceContext({
  context,
  error,
}: {
  context: Context | null;
  error: string | null;
}) {
  const { t, lang } = useI18n();
  if (!context)
    return error ? (
      <p className="break-words text-base text-foreground" data-testid="sell-averages-none">
        {t("aiaic.sellwhere.averages.none")}
      </p>
    ) : null;
  return (
    <>
      <section
        className="space-y-4 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
        data-testid="sell-averages"
        aria-labelledby="sell-averages-title"
        lang={context.lang ?? undefined}
      >
        <h2
          id="sell-averages-title"
          className="flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl"
        >
          <Gauge aria-hidden className="size-5 shrink-0 text-primary" />
          {context.title ?? t("aiaic.sellwhere.averages.title")}
        </h2>
        {context.purpose ? (
          <p className="break-words text-base text-foreground" data-testid="sell-averages-purpose">
            {context.purpose}
          </p>
        ) : null}
        {context.today?.text ? (
          <p
            className="break-words text-lg font-extrabold text-foreground"
            data-testid="sell-averages-today"
          >
            {context.today.text}
          </p>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <Pool pool={context.district} lang={lang} />
          <Pool pool={context.state} lang={lang} />
        </div>
        {context.method ? (
          <p className="break-words text-sm text-foreground" data-testid="sell-averages-method">
            {context.method}
          </p>
        ) : null}
        {context.history ? null : (
          <p
            className="break-words text-base text-foreground"
            data-testid="sell-averages-no-history"
          >
            {t("aiaic.sellwhere.averages.no_history")}
          </p>
        )}
      </section>
      {context.history ? (
        <div data-testid="sell-averages-history" lang={context.lang ?? undefined}>
          <StoragePriceChart prices={context.history} />
        </div>
      ) : null}
    </>
  );
}
