/**
 * THE POINT SHE CONFIRMED STAYS ONLY WITH THE ADVICE IT WAS FOUND FOR (push 3, lane LOC-ANN; the one check's CK-F2,
 * 14 Dec 2026). Her app's root draws this (`routes/__root.tsx`): at every page she opens, the point she confirmed with
 * "Start from a photo and my location" (without "Keep my location") is let go unless she is on her advice form (a point
 * given to no advice) or on the pages of the advice her form gave it to (`/result` and `/advice/<service>` for the same
 * state, district and crop). The rule is `my-location.ts`'s (`heldPointPage`, `keepHeldPointOn`). Draws
 * nothing.
 */
import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

import { heldPointPage, keepHeldPointOn } from "@/lib/my-location";

export function HeldPointScope() {
  const page = useRouterState({
    select: (s) => heldPointPage(s.location.pathname, s.location.search),
  });
  useEffect(() => {
    keepHeldPointOn(page);
  }, [page]);
  return null;
}
