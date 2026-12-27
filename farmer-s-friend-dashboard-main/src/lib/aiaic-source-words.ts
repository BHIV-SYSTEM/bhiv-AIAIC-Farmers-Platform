/**
 * A SOURCE AIAIC SENDS, SAID IN HER WORDS WHERE HER WORD TABLE HOLDS IT: ONE RULE FOR EVERY PAGE (push 6's verification,
 * V-2, 27 Dec 2026). AIAIC sends its price dataset as its own English description (`places/price_ranges.py` SOURCE,
 * 'Agmarknet daily mandi prices (data.gov.in "Variety-wise Daily Market Prices" archives)'), the same text in every
 * language: it is not a publisher's title. Her selling answer's price pools, the risks answer's price line, her day at a
 * glance's price tile and her crop's facts, her crop card's price line and her price brief all carry it, so on her
 * Marathi and Hindi pages it read in English. The pools' rule of push 6's check (P6LB-4, `SellPriceContext`) is moved
 * here whole, so every page says it alike: a source whose exact text her word table holds is said in her table's words
 * (`aiaic.src.agmarknet_daily_prices`, as her selling board says the same source, and as AIAIC's own dashboard says it
 * from its `SOURCE_WORDS`); any other text, a publisher's own title among them, is said exactly as AIAIC sent it. Nothing
 * is matched by a part of a text, and nothing else is changed: the source stays named.
 */
export const SOURCE_WORDS: ReadonlyMap<string, string> = new Map([
  [
    'Agmarknet daily mandi prices (data.gov.in "Variety-wise Daily Market Prices" archives)',
    "aiaic.src.agmarknet_daily_prices",
  ],
]);

type Words = (key: string) => string;

/** A source as her page says it: her word table's words for a text it holds, else the text as AIAIC sent it. */
export function sourceSaid(t: Words, source: string): string;
export function sourceSaid(t: Words, source: string | null | undefined): string | null | undefined;
export function sourceSaid(t: Words, source: string | null | undefined): string | null | undefined {
  if (!source) return source;
  const key = SOURCE_WORDS.get(source);
  return key ? t(key) : source;
}
