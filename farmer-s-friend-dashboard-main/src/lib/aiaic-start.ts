/**
 * HER START'S CROPS AS BUTTONS (push 6, item 1; AIAIC's contract section 49.1): the crops of her district that its own
 * mandis price, in the prices AIAIC holds, the most widely traded first, each with how many mandis priced it and its newest
 * day: AIAIC's `priced_here` on `GET /places/crops`, read here and kept to what the start shows. Never a fixed list: the
 * district's own list (the same answer's `crops`) gives the rest, in its own order, so every crop AIAIC answers for the
 * district stays one tap away. A crop AIAIC does not name is never added, and nothing here is worked out: the counts,
 * the days and the sentences are AIAIC's.
 */
import type { CropItem } from "@/lib/places.functions";
import { cropsOffered } from "@/lib/aiaic-storage";
import { sameName } from "@/lib/farm-storage";

/** One crop of her district that its own mandis price, as AIAIC says it (its name and its counts in her language). */
export type PricedCrop = {
  crop: string;
  name: string;
  name_en: string;
  mandis: number;
  mandis_said: string;
  newest_day: string;
  newest_shown: string;
};

/** AIAIC's `priced_here`, kept to what her start shows. `text` heads the list; `notPricedText` names the crops grown here
 *  that no mandi of the district priced. */
export type PricedHere = {
  crops: PricedCrop[];
  notPricedText: string | null;
  text: string | null;
  lang: string | null;
};

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

/** AIAIC's `priced_here` as her start reads it, or null when the answer holds none (an older AIAIC, or a block that
 *  failed): then her start says it does not know which crops are priced, and offers the district's list as it is. */
export function pricedHereOf(raw: unknown): PricedHere | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r["crops"])) return null;
  const crops: PricedCrop[] = [];
  for (const c of r["crops"] as unknown[]) {
    if (!c || typeof c !== "object") continue;
    const o = c as Record<string, unknown>;
    const crop = str(o["crop"]);
    const name = str(o["name"]);
    const mandis = typeof o["mandis"] === "number" ? o["mandis"] : null;
    const said = str(o["mandis_said"]);
    const day = str(o["newest_day"]);
    const shown = str(o["newest_shown"]);
    if (!crop || !name || mandis === null || !said || !day || !shown) continue;
    crops.push({
      crop,
      name,
      name_en: str(o["name_en"]) ?? name,
      mandis,
      mandis_said: said,
      newest_day: day,
      newest_shown: shown,
    });
  }
  return {
    crops,
    notPricedText: str(r["not_priced_text"]),
    text: str(r["text"]),
    lang: str(r["lang"]),
  };
}

/** A crop button of her start: its value is the crop as the district's list holds it (so the form sends what the list
 *  holds), its second line AIAIC's mandis and newest day, or none for a crop no mandi of the district priced. */
export type StartCrop = {
  value: string;
  name: string;
  priced: { mandis: string; day: string } | null;
};

/** How many crop buttons stand before "More crops". The same twelve as the storage page's. */
export const START_CROPS_FIRST = 12;

/**
 * The district's crops as her start offers them: first those its own mandis price, in AIAIC's order; then the district's
 * other crops in its list's order (its first page first, one button a product). A priced crop the district's list does
 * not hold is left out (the form sends only what the list holds); none of the list is left out.
 */
export function startCrops(
  crops: readonly CropItem[],
  firstPage: readonly string[],
  priced: PricedHere | null,
): StartCrop[] {
  const out: StartCrop[] = [];
  const taken = new Set<CropItem>();
  for (const p of priced?.crops ?? []) {
    const held = crops.find((c) => sameName(c.crop, p.crop) && !taken.has(c));
    if (!held) continue;
    taken.add(held);
    out.push({
      value: held.crop,
      name: p.name,
      priced: { mandis: p.mandis_said, day: p.newest_shown },
    });
  }
  const { first, more } = cropsOffered(crops, firstPage, "");
  for (const c of [...first, ...more]) {
    if (taken.has(c) || out.some((o) => sameName(o.value, c.crop))) continue;
    out.push({ value: c.crop, name: c.name, priced: null });
  }
  return out;
}
