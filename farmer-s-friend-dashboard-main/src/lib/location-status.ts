import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import type { LocateStatus } from "./aiaic-location";
import { getLocateStatus } from "./aiaic-trade.functions";
import { canAsk } from "./my-location";

/**
 * AIAIC'S LOCATION STATUS (push 3, lane LOC-ANN; AIAIC's contract section 45): asked of AIAIC through her server on each
 * visit of a page that draws a location button (`GET /places/locate/status`), as photo-first's switch is
 * (`photo-first.ts`), and kept in no store of her phone. Null until it is answered; off, unread or unreachable, it is
 * off: no button is drawn and every page is as before. Her server says it off by itself under RC-32's address rule.
 */
export function useLiveLocation(): LocateStatus | null {
  const ask = useServerFn(getLocateStatus);
  const query = useQuery({
    queryKey: ["aiaic-locate-status"],
    queryFn: () => ask(),
    retry: false,
    refetchOnWindowFocus: false,
  });
  return query.data?.ok ? query.data.data : null;
}

/** AIAIC's status and whether its read has ended (`settled`: answered, refused or unreachable): a trip waits only while
 *  it is being read, never on a status that could not be read (push 3, lane LOC-ANN, LA-START). */
export function useLiveLocationRead(): { status: LocateStatus | null; settled: boolean } {
  const ask = useServerFn(getLocateStatus);
  const query = useQuery({
    queryKey: ["aiaic-locate-status"],
    queryFn: () => ask(),
    retry: false,
    refetchOnWindowFocus: false,
  });
  return { status: query.data?.ok ? query.data.data : null, settled: !query.isPending };
}

/** On only while AIAIC says `enabled: true` and names its notice's version. */
export function useLiveLocationOn(): boolean {
  return useLiveLocation()?.enabled === true;
}

/** Whether this page is secure with the browser's location (`canAsk`), known only in the browser: false on her server
 *  and until the page has mounted, so the server's drawing and the browser's first one agree. */
export function useSecurePage(): boolean {
  const [secure, setSecure] = useState(false);
  useEffect(() => setSecure(canAsk()), []);
  return secure;
}

/**
 * THE BUTTON "START FROM A PHOTO AND MY LOCATION" IS DRAWN only while AIAIC's status says on and the page is secure (on
 * an http page the browser never gives a location: the form is all there is); its keep box only while the status also
 * says `keep_enabled`. One rule for the button and for every line that tells her to press it (the one check's CK-F3).
 */
export function buttonDrawn(status: LocateStatus | null, secure: boolean): status is LocateStatus {
  return status?.enabled === true && secure;
}
export function keepOffered(status: LocateStatus | null, secure: boolean): boolean {
  return buttonDrawn(status, secure) && status.keep_enabled === true;
}
