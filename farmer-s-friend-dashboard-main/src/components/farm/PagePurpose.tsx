import { useRouterState } from "@tanstack/react-router";

import { useCrisisOnScreen } from "@/lib/crisis-on-screen";
import { useI18n } from "@/lib/i18n";
import { purposeOf } from "@/lib/page-purpose";

/*
 * EVERY PAGE SAYS WHAT IT IS FOR (push D2, 24 Dec 2026): the band at the top of her page, drawn once by her root
 * (`routes/__root.tsx`) for the route open: its family's mark beside the family's name (the mark's legend), then the
 * page's purpose in her language (`lib/page-purpose.ts`; the Marathi and Hindi machine drafts for D10). The band is her
 * page's family's: its rule and mark in the family's accent (`styles.css`, `[data-family]`), its words in soil. It steps
 * aside while a crisis card is on her screen, so the card is first.
 *
 * THE DECISION FIRST (push D2's check, D2-1 and D2-6, 25 Dec 2026): a page whose table entry says it places its own band
 * (`drawnByPage`: her landing, after its one main action; where to sell, after its decision when it opens on her answer)
 * draws `<PagePurpose placed />` itself, once, and the root's band (`<PagePurpose />`) steps aside for it. Read from the
 * table, never from the page's state, so the server's first paint and her phone's agree: one band, in one place.
 */
export function PagePurpose({ placed = false }: { placed?: boolean }) {
  const { lang } = useI18n();
  const routeId = useRouterState({ select: (s) => s.matches[s.matches.length - 1]?.routeId });
  const service = useRouterState({
    select: (s) =>
      (s.matches[s.matches.length - 1]?.params as { service?: string } | undefined)?.service,
  });
  const crisis = useCrisisOnScreen();
  const p = purposeOf(routeId, lang, service ? { service } : {});
  if (!p || crisis || p.drawnByPage !== placed) return null;
  return (
    <div data-testid="page-purpose" data-family={p.family} className="page-band">
      <div className="mx-auto w-full max-w-3xl space-y-0.5 px-4 py-2.5">
        <p
          data-testid="page-family"
          className="flex items-center gap-2 text-sm font-bold text-foreground"
        >
          <span data-family-mark="" aria-hidden />
          <span>{p.familyName}</span>
        </p>
        <p
          data-testid="page-purpose-line"
          lang={p.lang}
          data-draft={p.draft}
          className="text-base leading-snug text-foreground"
        >
          {p.line}
        </p>
      </div>
    </div>
  );
}
