import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { WORDS_PAUSE_MS } from "@/lib/aiaic-heard";
import { sameName } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/*
 * HER START'S CHOICES AS BUTTONS (push 6, item 1; the owner's row 15: "the state, her district and her district's crops
 * as buttons"). A list AIAIC holds, each choice a big button she taps; a chosen one folds to one pressed button that says
 * it and opens the list again ("Change"), so the next question stands under her thumb. A box above the buttons narrows
 * them for a long list; words in it that match nothing are read by AIAIC after a pause (`onUnmatched`, D-105: no box is
 * blind to a person in crisis). A crop's second line is AIAIC's (how many of her district's mandis priced it, its newest
 * day); a line that heads a group (the crops no mandi of hers priced) is AIAIC's sentence. Nothing here is worked out.
 *
 * IN HER EARLIER LOOK (push 6 rebuilt on her live app, 26 Dec 2026, the owner: "keep the old look"): each choice is drawn as
 * her start's state buttons are (a rounded box with a 2 px edge on the card; the one chosen in her green wash, its words
 * in her green) with her "What do you want to know?" toggles' check; the chosen one folded keeps that look with her step
 * kit's "Change" pill; the find box is her list's search box; "More" is her lists' fold, with its chevron.
 */

export type PickItem = {
  /** what the form keeps and sends: the list's own value */
  value: string;
  /** its name in her language, as AIAIC's list gives it */
  name: string;
  /** a second line under the name (AIAIC's counts), or none */
  line?: string | null;
  /** a line said before this item, heading the group it starts (AIAIC's sentence), or none */
  lead?: string | null;
};

const PRESS =
  "flex min-h-14 w-full items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2 text-left text-base font-bold transition-colors touch-manipulation sm:text-lg";
/** A choice with a crop's picture at its top (push 13): the same box, its picture, then its words. */
const PRESS_PICTURE =
  "flex min-h-14 w-full flex-col items-stretch gap-1.5 rounded-2xl border-2 p-2 text-left text-base font-bold transition-colors touch-manipulation sm:text-lg";

export function PickButtons({
  label,
  items,
  value,
  onChange,
  onUnmatched,
  findLabel,
  testid,
  lead = null,
  firstCount = null,
  moreKey = null,
  picture = null,
  legend = null,
  children = null,
}: {
  label: string;
  items: readonly PickItem[];
  value: string;
  onChange: (value: string) => void;
  /** Words in the box that match nothing on the list, after a pause: the page has AIAIC read them (D-105). */
  onUnmatched?: ((words: string) => void) | undefined;
  /** the box's name (its label for a screen reader, its placeholder) */
  findLabel: string;
  testid: string;
  /** AIAIC's line about the list, above its buttons */
  lead?: string | null;
  /** how many buttons stand before "More" (all of them when null) */
  firstCount?: number | null;
  /** her words' key for "More ({n})" */
  moreKey?: string | null;
  /** a crop's picture for a choice (push 13: her district's crops), or null where none is drawn */
  picture?: ((value: string, index: number) => ReactNode | null) | null;
  /** what the pictures are (push 13: the sample's line), after AIAIC's line, in the open list only */
  legend?: ReactNode;
  /** a line of the page's own above the list (what the photo button could not fill) */
  children?: ReactNode;
}) {
  const { t } = useI18n();
  const held = items.find((i) => sameName(i.value, value)) ?? null;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const chosenRef = useRef<HTMLButtonElement | null>(null);
  const moved = useRef(false);

  const q = query.trim().toLowerCase();
  const matching = q
    ? items.filter((i) => i.name.toLowerCase().includes(q) || i.value.toLowerCase().includes(q))
    : items;
  const unmatched = q !== "" && matching.length === 0;
  useEffect(() => {
    if (!unmatched || !onUnmatched) return undefined;
    const id = setTimeout(() => onUnmatched(query), WORDS_PAUSE_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, unmatched]);

  // a tap that folds the list moves her focus to what now stands (the pressed choice), never to the page's body
  const folded = Boolean(held) && !open;
  useEffect(() => {
    if (!moved.current || !folded) return;
    moved.current = false;
    chosenRef.current?.focus({ preventScroll: true });
  }, [folded]);

  const choose = (v: string) => {
    moved.current = true;
    onChange(v);
    setOpen(false);
    setQuery("");
    setAll(false);
  };

  if (held && !open)
    return (
      <div data-testid={`${testid}-chosen`}>
        <p className="text-xl font-bold text-foreground">{label}</p>
        {children}
        <button
          ref={chosenRef}
          type="button"
          aria-expanded={false}
          onClick={() => setOpen(true)}
          data-testid={`${testid}-change`}
          className={cn(PRESS, "mt-2 border-primary bg-primary/10 text-primary")}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Check aria-hidden className="size-6 shrink-0 text-primary" />
            <span className="min-w-0 break-words">{held.name}</span>
          </span>
          <span className="inline-flex min-h-11 shrink-0 items-center rounded-xl border-2 border-border bg-background px-3.5 text-sm font-bold text-foreground">
            {t("aiaic.start.change")}
          </span>
        </button>
      </div>
    );

  const cut = !q && !all && firstCount !== null && items.length > firstCount;
  const shown: PickItem[] = cut ? items.slice(0, firstCount ?? items.length) : [...matching];
  // a chosen one past the cut stays in view
  if (cut && held && !shown.includes(held)) shown.push(held);
  return (
    <div data-testid={testid}>
      <p className="text-xl font-bold text-foreground">{label}</p>
      {children}
      {lead ? (
        <p
          className="mt-1 break-words text-base text-muted-foreground"
          data-testid={`${testid}-lead`}
        >
          {lead}
        </p>
      ) : null}
      {legend}
      {items.length > 8 ? (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={findLabel}
          aria-label={findLabel}
          data-testid={`${testid}-find`}
          className="mt-2 min-h-14 w-full rounded-xl border-2 border-input bg-background px-4 text-lg text-foreground outline-none focus:border-ring"
        />
      ) : null}
      <div
        role="group"
        aria-label={label}
        className="mt-2 grid grid-cols-1 gap-2 min-[350px]:grid-cols-2"
        data-testid={`${testid}-buttons`}
      >
        {shown.map((i, index) => {
          const pressed = sameName(i.value, value);
          const pic = picture ? picture(i.value, index) : null;
          return [
            i.lead && !q ? (
              <p
                key={`lead-${i.value}`}
                className="col-span-full mt-1 break-words text-base font-semibold text-foreground"
                data-testid={`${testid}-group-lead`}
              >
                {i.lead}
              </p>
            ) : null,
            <button
              key={i.value}
              type="button"
              aria-pressed={pressed}
              onClick={() => choose(i.value)}
              data-testid={`${testid}-choice`}
              data-value={i.value}
              data-picture={pic ? "" : undefined}
              className={cn(
                pic ? PRESS_PICTURE : PRESS,
                pressed
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              {pic ? (
                <>
                  {pic}
                  <span className="flex items-center justify-between gap-2 px-1.5">
                    <ChoiceWords item={i} testid={testid} />
                    {pressed ? (
                      <Check aria-hidden className="size-6 shrink-0 text-primary" />
                    ) : null}
                  </span>
                </>
              ) : (
                <>
                  <ChoiceWords item={i} testid={testid} />
                  {pressed ? <Check aria-hidden className="size-6 shrink-0 text-primary" /> : null}
                </>
              )}
            </button>,
          ];
        })}
      </div>
      {unmatched ? (
        <p className="mt-2 px-2 py-3 text-lg text-muted-foreground" data-testid={`${testid}-none`}>
          {t("ask.noresults")}
        </p>
      ) : null}
      {cut && moreKey ? (
        <button
          type="button"
          aria-expanded={false}
          onClick={() => setAll(true)}
          data-testid={`${testid}-more`}
          className="mt-2 flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 border-border bg-secondary/40 px-3 py-2 text-left text-base font-bold text-foreground touch-manipulation"
        >
          <span className="min-w-0 break-words">
            {t(moreKey, { n: items.length - (firstCount ?? 0) })}
          </span>
          <ChevronDown aria-hidden className="size-5 shrink-0" />
        </button>
      ) : null}
    </div>
  );
}

/** A choice's words: its name, and AIAIC's second line under it when there is one. */
function ChoiceWords({ item: i, testid }: { item: PickItem; testid: string }) {
  return (
    <span className="min-w-0">
      <span className="block break-words">{i.name}</span>
      {i.line ? (
        <span
          className="block break-words text-sm font-semibold text-muted-foreground sm:text-base"
          data-testid={`${testid}-choice-line`}
        >
          {i.line}
        </span>
      ) : null}
    </span>
  );
}
