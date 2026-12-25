import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Camera, ListChecks, MapPin, RotateCcw, Warehouse } from "lucide-react";
import { useEffect, useState } from "react";

import { LanguageSwitcher } from "@/components/farm/LanguageSwitcher";
import { PagePurpose } from "@/components/farm/PagePurpose";
import { useAddressNames } from "@/lib/aiaic-address";
import { loadFarm, type SavedFarm } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { usePhotoFirstOn } from "@/lib/photo-first";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AIAIC Kisan — Simple Farm Advice from Real Data" },
      {
        name: "description",
        content:
          "Plain-language crop, water, weather and mandi price guidance for Maharashtra farmers, built on real government data with honest confidence and sources.",
      },
      { property: "og:title", content: "AIAIC Kisan — Simple Farm Advice from Real Data" },
      {
        property: "og:description",
        content:
          "Enter your district and crop to see today's real agricultural intelligence in simple words, with sources and limitations shown clearly.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const { t, lang } = useI18n();
  const [saved, setSaved] = useState<SavedFarm | null>(null);
  // The saved crop and district as the lists call them: never the raw keys, and nothing the lists do not hold (F11, F12).
  const place = useAddressNames(saved ?? {}, lang as "en" | "mr" | "hi");
  // photo-first's switch, asked of AIAIC on each visit: its link is drawn only while AIAIC says it is on
  const photoFirst = usePhotoFirstOn();

  // Saved farm lives in the browser, so read it after hydration.
  useEffect(() => {
    const farm = loadFarm();
    if (farm && (farm.region || farm.crop)) setSaved(farm);
  }, []);

  return (
    <>
      <div className="mx-auto w-full max-w-xl px-3.5 pt-5 sm:px-4 sm:pt-6">
        <header className="text-center">
          <p className="text-sm font-bold text-primary sm:text-base">{t("app.name")}</p>
          <h1 className="mt-2 break-words text-2xl font-extrabold leading-tight text-foreground sm:text-3xl">
            {t("app.tagline")}
          </h1>
          <p className="mt-3 break-words text-base leading-relaxed text-foreground/80 sm:text-lg">
            {t("home.lead")}
          </p>
          <p className="mt-2 break-words text-sm leading-relaxed text-foreground/75 sm:text-base">
            {t("home.what")}
          </p>
        </header>

        <div className="mt-6 sm:mt-8">
          <LanguageSwitcher />
        </div>

        {saved ? (
          <Link
            to="/result"
            search={{
              ...(saved.region ? { region: saved.region } : {}),
              ...(saved.crop ? { crop: saved.crop } : {}),
              ...(saved.land ? { land: saved.land } : {}),
              ...(saved.services ? { services: saved.services } : {}),
              ...(saved.state ? { state: saved.state } : {}),
            }}
            data-primary="true"
            className="mt-6 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-soil bg-turmeric px-4 py-3 text-center text-lg font-extrabold text-soil transition-[filter] hover:brightness-95 sm:min-h-16 sm:px-6 sm:text-xl"
          >
            <RotateCcw aria-hidden className="size-5 shrink-0 sm:size-6" />
            <span className="min-w-0 flex-1 truncate">
              {t("home.continue")}
              <span className="block truncate text-base font-bold">
                {[place.crop, place.district].filter(Boolean).join(" • ")}
              </span>
            </span>
          </Link>
        ) : null}

        {/* one main action: with a saved farm, its answer (above) is the main one, and a new farm the second (neel) */}
        {saved ? (
          <Link
            to="/ask"
            className="mt-3 flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-primary bg-card px-4 py-3 text-center text-xl font-extrabold text-primary transition-colors hover:bg-secondary sm:min-h-16 sm:px-6 sm:text-2xl"
          >
            {t("home.cta")}
          </Link>
        ) : (
          <Link
            to="/ask"
            data-primary="true"
            className="mt-6 flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-soil bg-turmeric px-4 py-3 text-center text-xl font-extrabold text-soil transition-[filter] hover:brightness-95 sm:mt-8 sm:min-h-16 sm:px-6 sm:text-2xl"
          >
            {t("home.cta")}
          </Link>
        )}
      </div>

      {/* THE PAGE'S BAND AFTER ITS ONE MAIN ACTION (push D2's check, D2-6): drawn by this page, not at the top by her root, so
        "Get my advice" stands where it stood on a 360 x 640 phone, clear of her bottom menu; the band then says what the
        ways in under it are for */}
      <div className="mt-6 sm:mt-8">
        <PagePurpose placed />
      </div>

      <div className="mx-auto w-full max-w-xl px-3.5 pb-16 sm:px-4">
        {/* HER WAYS IN, one ruled band (push D2, the signboard look): a row each, plain rules between them, no box per row;
        no arrow after a row's words (push D2's check, D2-9: the words say where it goes) */}
        <div
          className="mt-4 divide-y-2 divide-border border-y-2 border-border"
          data-testid="home-ways"
        >
          {/* Where to sell, step by step (push 5): a saved farm opens straight on its answer */}
          <Link
            to="/sell-where"
            className="flex min-h-14 w-full items-center gap-3 bg-card px-4 py-2.5 transition-colors hover:bg-secondary sm:min-h-16"
            data-testid="home-sell-where-link"
          >
            <MapPin aria-hidden className="size-6 shrink-0 text-primary sm:size-7" />
            <span className="min-w-0 flex-1">
              <span className="block break-words text-lg font-extrabold text-foreground sm:text-xl">
                {t("aiaic.sellwhere.title")}
              </span>
              <span className="block break-words text-sm text-muted-foreground sm:text-base">
                {t("aiaic.sellwhere.home_tip")}
              </span>
            </span>
          </Link>

          {/* Store or sell now, step by step: a saved farm opens straight on its answer */}
          <Link
            to="/storage"
            className="flex min-h-14 w-full items-center gap-3 bg-card px-4 py-2.5 transition-colors hover:bg-secondary sm:min-h-16"
            data-testid="home-storage-link"
          >
            <Warehouse aria-hidden className="size-6 shrink-0 text-primary sm:size-7" />
            <span className="min-w-0 flex-1">
              <span className="block break-words text-lg font-extrabold text-foreground sm:text-xl">
                {t("aiaic.store.home")}
              </span>
              <span className="block break-words text-sm text-muted-foreground sm:text-base">
                {t("aiaic.store.home_tip")}
              </span>
            </span>
          </Link>

          {/* HER GUIDED HOME (Crowe EOD, 16 Nov 2026): one card to "What would you like to do today?", AFTER the landing's own
          two actions, so the first screen she knew is unchanged ("Get my advice" stays where it was on a 360 x 640 phone);
          everything else of this page stays as it was */}
          <Link
            to="/today"
            className="flex w-full items-center gap-3 bg-card px-4 py-3 transition-colors hover:bg-secondary focus:outline-none focus:ring-4 focus:ring-inset focus:ring-ring"
            style={{ minHeight: "max(72px, 4.5rem)" }}
            data-testid="home-today-link"
          >
            <ListChecks aria-hidden className="size-8 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span
                className="block break-words font-extrabold text-foreground"
                style={{ fontSize: "max(18px, 1.125rem)" }}
              >
                {t("aiaic.today.title")}
              </span>
              <span
                className="block break-words text-foreground"
                style={{ fontSize: "max(16px, 1rem)" }}
              >
                {t("aiaic.today.entry_tip")}
              </span>
            </span>
          </Link>

          {/* PHOTO-FIRST (lane PL-ANN, 9 Dec 2026; the plan's E3): drawn only while AIAIC's switch says it is on, after the
          landing's own actions so the first screen she knew is unchanged; it opens her ask form on its photo button */}
          {photoFirst ? (
            <Link
              to="/ask"
              hash="photo-first"
              className="flex min-h-14 w-full items-center gap-3 bg-card px-4 py-2.5 transition-colors hover:bg-secondary sm:min-h-16"
              data-testid="home-photo-first"
            >
              <Camera aria-hidden className="size-6 shrink-0 text-primary sm:size-7" />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-lg font-extrabold text-foreground sm:text-xl">
                  {t("plant.pf.open")}
                </span>
                <span className="block break-words text-sm text-muted-foreground sm:text-base">
                  {t("plant.pf.lead")}
                </span>
              </span>
            </Link>
          ) : null}
        </div>

        <section
          aria-labelledby="disclaimer-heading"
          className="mt-8 rounded-2xl border-2 border-warning bg-warning-soft p-4 sm:mt-10 sm:rounded-3xl sm:p-5"
        >
          <h2
            id="disclaimer-heading"
            className="flex items-center gap-2 text-lg font-extrabold text-warning-foreground sm:text-xl"
          >
            <AlertTriangle aria-hidden className="size-5 shrink-0 sm:size-6" />
            <span>{t("home.demo.title")}</span>
          </h2>
          <p className="mt-2 break-words text-sm leading-relaxed text-warning-foreground sm:text-base">
            {t("home.demo.body")}
          </p>
        </section>
      </div>
    </>
  );
}
