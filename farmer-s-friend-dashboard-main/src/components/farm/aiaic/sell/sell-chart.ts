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
  /** AIAIC's straight line from where its list starts (her taluka's main town when she gave one, else her district's
   *  centre: the list's own sentence says which) to the mandi's own town (null: AIAIC did not place the mandi). */
  straight_km: number | null;
  /** AIAIC's distance between the two districts' centres (0: her own district): never the mandi's own. */
  district_km: number | null;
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
      straight_km: p.straight_km,
      district_km: p.district_km,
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

/** A mandi's distance as words to say: a key of the page's words and its figure. */
export type Distance = { key: string; km?: string };

/**
 * A mandi's distance as AIAIC holds it: its own (the straight line from where the list starts) only where AIAIC placed
 * the mandi; one AIAIC placed only at its district's centre has no distance of its own (AIAIC's rule,
 * `costs/short_list.py`), so only the distance between the two districts' centres is said as that, or "in your district"
 * when it is her own: never "0 km" (the walk of 24 Dec 2026 found APMC Devala shown at 0 km).
 */
export function distanceOf(p: {
  straight_km: number | null;
  district_km: number | null;
}): Distance | null {
  if (p.straight_km !== null)
    return { key: "aiaic.sellwhere.chart.km", km: String(Math.round(p.straight_km)) };
  if (p.district_km === null) return null;
  const km = Math.round(p.district_km);
  return km > 0
    ? { key: "aiaic.sellwhere.km.districts", km: String(km) }
    : { key: "aiaic.sellwhere.km.own_district" };
}
