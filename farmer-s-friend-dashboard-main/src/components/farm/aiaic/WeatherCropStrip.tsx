import { FOR_SERVICE } from "@/lib/aiaic-analysis";
import { useI18n } from "@/lib/i18n";

import { CropSignals } from "./CropSignals";

/*
 * HER CROP AND THE WEATHER, AT THE TOP OF HER WEATHER PAGE (push 6, item 9): her crop's own sowing window first, then its
 * water need (AIAIC's FOR_SERVICE.weather, the season pinned to lead), beside the district's weather the page answers
 * below (the same for every crop there). Every fact, its source and its date are AIAIC's (`GET /places/crop-signals`);
 * the page adds its title and one line. The page draws it only when she named her crop and district, never on a crisis.
 * In her earlier look (26 Dec 2026): its title and line as her pages' section headings, the facts in her crop card
 * (`CropSignals`, the card her result and answer pages draw), so no card stands inside another.
 */

/** Which of AIAIC's crop facts lead the strip, and the one that leads whether held or not (the season). */
export const WEATHER_STRIP = { only: FOR_SERVICE.weather, pin: ["season"] } as const;

export function WeatherCropStrip({
  district,
  crop,
  state,
}: {
  district: string;
  crop: string;
  state?: string | null | undefined;
}) {
  const { t } = useI18n();
  return (
    <section
      aria-labelledby="weather-crop-strip-title"
      className="mt-4 space-y-2"
      data-testid="weather-crop-strip"
    >
      <h2
        id="weather-crop-strip-title"
        className="text-lg font-extrabold text-foreground sm:text-xl"
      >
        {t("aiaic.wxstrip.title")}
      </h2>
      <p className="break-words text-base text-foreground/80" data-testid="weather-crop-strip-lead">
        {t("aiaic.wxstrip.lead")}
      </p>
      <CropSignals
        district={district}
        crop={crop}
        state={state}
        only={WEATHER_STRIP.only}
        pin={WEATHER_STRIP.pin}
      />
    </section>
  );
}
