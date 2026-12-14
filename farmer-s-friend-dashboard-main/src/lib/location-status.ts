import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import type { LocateStatus } from "./aiaic-location";
import { getLocateStatus } from "./aiaic-trade.functions";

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
