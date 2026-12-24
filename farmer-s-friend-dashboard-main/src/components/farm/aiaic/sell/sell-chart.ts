/** The day's chart's plain parts (push 5, 24 Dec 2026): no React here, so they can be read and checked on their own. */
import type { ChartRole, SellPoint, ShortList } from "@/lib/aiaic-sell";

/** The order a mandi's roles are said in, when one mandi is more than one point of the chart. */
export const ROLE_ORDER: readonly ChartRole[] = ["highest", "best", "nearby", "lowest"];

/** One row of the chart: a mandi, every role AIAIC gave it, its price that day (null: AIAIC's sentence says why). */
export type ChartRow = {
  mandi: string;
  mandi_shown: string;
  roles: ChartRole[];
  price_per_q: number | null;
  within_limit: boolean;
  /** The distance AIAIC measured: from each mandi's own town where it holds one, else between district centres. */
  km: number | null;
  missing: SellPoint["missing"];
  text: string | null;
  lang: string | null;
  day: string | null;
  source: SellPoint["source"];
  /** The mandi that leaves her the most after the trip (AIAIC's `best`). */
  best: boolean;
};

/**
 * AIAIC's points as rows: one row per mandi (a mandi that is the highest and the best is one row with both roles), the
 * priced rows from the highest price down (AIAIC's own figures, a ranked list), then the nearer mandis with no price that
 * day, each said in AIAIC's sentence. Nothing is added: a point AIAIC did not send is not drawn.
 */
export function chartRows(chart: ShortList["chart"]): ChartRow[] {
  const points = [chart.highest, ...chart.nearby, chart.best, chart.lowest].filter(
    (p): p is SellPoint => p !== null,
  );
  const rows: ChartRow[] = [];
  for (const p of points) {
    const held = rows.find(
      (r) => r.mandi === p.mandi && (r.price_per_q === null) === (p.price_per_q === null),
    );
    if (held) {
      if (!held.roles.includes(p.role)) held.roles.push(p.role);
      held.best ||= p.role === "best";
      continue;
    }
    rows.push({
      mandi: p.mandi,
      mandi_shown: p.mandi_shown,
      roles: [p.role],
      price_per_q: p.price_per_q,
      within_limit: p.within_limit,
      km: p.straight_km ?? p.district_km,
      missing: p.missing,
      text: p.text,
      lang: p.lang,
      day: p.day,
      source: p.source,
      best: p.role === "best",
    });
  }
  for (const r of rows) r.roles.sort((a, b) => ROLE_ORDER.indexOf(a) - ROLE_ORDER.indexOf(b));
  const priced = rows
    .filter((r) => r.price_per_q !== null)
    .map((r, i) => ({ r, i }))
    .sort((a, b) => (b.r.price_per_q ?? 0) - (a.r.price_per_q ?? 0) || a.i - b.i)
    .map(({ r }) => r);
  return [...priced, ...rows.filter((r) => r.price_per_q === null)];
}

/** Clean tops for the price axis: the first of these (times a power of ten) at or above the highest bar. */
const STEPS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10] as const;

/** The axis's top: a clean figure at or above the highest price drawn, so every bar starts at Rs 0 and fits. */
export function axisMax(highest: number): number {
  if (!(highest > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(highest));
  const step = STEPS.find((s) => s * power >= highest) ?? 10;
  return Number((step * power).toPrecision(12));
}

/** A bar's length, in per cent of the axis (two decimals). */
export const barPct = (price: number, top: number): number =>
  Number(((price / top) * 100).toFixed(2));
