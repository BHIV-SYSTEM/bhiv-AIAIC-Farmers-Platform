import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { getPhotoFirst } from "./plant.functions";

/**
 * PHOTO-FIRST'S SWITCH (lane PL-ANN, 9 Dec 2026; the plan's E3; AIAIC_BACKEND_CONTRACT.md section 44, "Photo-first"):
 * asked of AIAIC through her server on each visit of a page that draws its button
 * (`GET /aqiaic/plant/status?only=photo_first`), and kept in no store of her phone. On only when AIAIC says
 * `enabled: true`; off, unread, unreachable or still unanswered, it is off and no button is drawn.
 */
export function usePhotoFirstOn(): boolean {
  const ask = useServerFn(getPhotoFirst);
  const query = useQuery({
    queryKey: ["plant-photo-first"],
    queryFn: () => ask(),
    retry: false,
    refetchOnWindowFocus: false,
  });
  return query.data?.enabled === true;
}
