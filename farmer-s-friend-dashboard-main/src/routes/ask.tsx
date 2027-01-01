import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { TalukaSelect } from "@/components/farm/aiaic/TalukaSelect";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { Check, MapPin, WifiOff } from "lucide-react";

import { BigSelect } from "@/components/farm/BigSelect";
import { PhotoFirst } from "@/components/farm/PhotoFirst";
import { PickButtons, type PickItem } from "@/components/farm/aiaic/start/StartButtons";
import { StartFromPhoto, type Located } from "@/components/farm/location/StartFromPhoto";
import { keepOnlyFor } from "@/lib/carried-photo";
import {
  CropPicture,
  SampleLegend,
  shownWith,
  useCropPictures,
} from "@/components/farm/aiaic/CropPicture";
import { heldPointAsked } from "@/lib/my-location";
import { FarmGate } from "@/components/farm/aiaic/FarmGate";
import {
  catalogOptions,
  catalogQueryOptions,
  displayName,
  getFilteredOptions,
} from "@/lib/catalog-query";
import { getPlacesDistricts, getPlacesCrops } from "@/lib/places.functions";
import { SERVICE_ICON } from "@/lib/service-icons";
import { plainNumber, useHearWords, useNumberBoxHeard } from "@/lib/aiaic-heard";
import { farmSearchSchema, parseServices } from "@/lib/aiaic-query";
import { START_CROPS_FIRST, startCrops } from "@/lib/aiaic-start";
import { cropIn } from "@/lib/aiaic-storage";
import { getTripTalukas } from "@/lib/aiaic-trade.functions";
import { estateOf } from "@/lib/aiaic-trip";
import { SERVICES, type Service } from "@/lib/aiaic-types";
import { forgetFarmValues, loadFarm, sameName, saveFarm } from "@/lib/farm-storage";
import { useI18n, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ask")({
  validateSearch: farmSearchSchema,
  head: () => ({
    meta: [
      { title: "Your Farm Details — AIAIC Kisan" },
      {
        name: "description",
        content:
          "Enter your district, crop and land size to get today's real agricultural intelligence in simple language.",
      },
      { property: "og:title", content: "Your Farm Details — AIAIC Kisan" },
      {
        property: "og:description",
        content: "District, crop and land size — three simple questions before your advice.",
      },
    ],
  }),
  component: AskPage,
});

function AskPage() {
  const search = Route.useSearch();
  return (
    <FarmGate search={search}>
      <AskForm />
    </FarmGate>
  );
}

/** A land box's text as a plain number, or nothing: words in the address or the saved farm are not put back in the box (F12). */
const landOf = (typed: string | undefined): string => {
  const n = plainNumber(typed ?? "");
  return n !== null && n > 0 ? (typed ?? "").trim() : "";
};

function AskForm() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const search = Route.useSearch();

  const [state, setState] = useState<string>(estateOf(search.state));
  const [region, setRegion] = useState(search.region ?? "");
  // HER TALUKA, RIGHT AFTER HER DISTRICT (28 Oct 2026): only the distance and the transport change
  const [taluka, setTaluka] = useState(search.taluka ?? "");
  const [crop, setCrop] = useState(search.crop ?? "");
  // her choice of a crop: a photo carried for another crop is dropped (it is of that crop only; push 13)
  const chooseCrop = (next: string) => {
    keepOnlyFor(next);
    setCrop(next);
  };
  const [mandi, setMandi] = useState(search.mandi ?? "");
  const [land, setLand] = useState(landOf(search.land));
  const [selected, setSelected] = useState<Service[]>(parseServices(search.services));
  // WHAT THE BUTTON COULD NOT FILL (push 3, lane LOC-ANN; the owner's rule of 10 Dec 2026): each part not found is left
  // empty, with one line at its field, until she fills it
  const [missing, setMissing] = useState<{ place: boolean; crop: boolean } | null>(null);

  // Dynamic places query from confirmed /places/districts endpoint
  const activeLang = (["en", "mr", "hi"].includes(lang) ? lang : "en") as Lang;

  // NO BOX IS BLIND TO A PERSON IN CRISIS (D-105; the audit of 1 Nov 2026, F12). The land box was `type="number"`: words typed there
  // held "", so nothing could hear them. It now keeps what is typed; anything but a plain number is read by AIAIC, after a pause and
  // on the button, and its crisis card takes the whole page. Only a plain number is ever carried on.
  const { words: landWords, heard: readLand } = useNumberBoxHeard(land, activeLang);
  // A list's search box: words that match nothing on the list are read too.
  const hearWords = useHearWords(activeLang);
  // photo-first opens at once when she came by its link (`/ask#photo-first`); AIAIC's switch still decides if it is drawn
  const photoFirstAsked = useRouterState({ select: (s) => s.location.hash === "photo-first" });
  const districtsQuery = useQuery({
    queryKey: ["places-districts", state, activeLang],
    queryFn: () => getPlacesDistricts({ data: { state, lang: activeLang } }),
    staleTime: 5 * 60_000,
  });

  // Dynamic crops query for chosen district from /places/crops
  const cropsQuery = useQuery({
    queryKey: ["places-crops", region, state, activeLang],
    queryFn: () => getPlacesCrops({ data: { district: region, state, lang: activeLang } }),
    enabled: Boolean(region),
    staleTime: 5 * 60_000,
  });

  // The same read as the taluka box's: a taluka goes on only once its district's list holds it (F12).
  const talukasFn = useServerFn(getTripTalukas);
  const talukasQuery = useQuery({
    queryKey: ["aiaic-talukas", state, region],
    queryFn: () => talukasFn({ data: { state, district: region } }),
    enabled: Boolean(region),
    staleTime: Infinity,
  });

  // Built-in catalog options fallback
  const catalogQuery = useQuery(catalogQueryOptions());
  const options = catalogOptions(catalogQuery.data);
  const activeOptions = useMemo(
    () => getFilteredOptions(options, selected.length > 0 ? selected : options.services),
    [options, selected],
  );

  // Compute available districts (prefer dynamic confirmed API)
  const availableDistricts = useMemo(() => {
    if (districtsQuery.data?.ok && districtsQuery.data.districts.length > 0) {
      return districtsQuery.data.districts.map((d) => d.key);
    }
    return activeOptions.regions;
  }, [districtsQuery.data, activeOptions.regions]);

  // Compute available crops (prefer dynamic crops for chosen district)
  const availableCrops = useMemo(() => {
    if (cropsQuery.data?.ok && cropsQuery.data.crops.length > 0) {
      // Prioritize first_page crops then remaining
      return cropsQuery.data.crops.map((c) => c.crop);
    }
    return activeOptions.crops;
  }, [cropsQuery.data, activeOptions.crops]);

  // Lookup display map for translated names
  const districtNameMap = useMemo(() => {
    const map = new Map<string, string>();
    if (districtsQuery.data?.ok) {
      for (const d of districtsQuery.data.districts) {
        map.set(d.key.toLowerCase(), d.name);
      }
    }
    return map;
  }, [districtsQuery.data]);

  const cropNameMap = useMemo(() => {
    const map = new Map<string, string>();
    if (cropsQuery.data?.ok) {
      for (const c of cropsQuery.data.crops) {
        map.set(c.crop.toLowerCase(), c.name);
      }
    }
    return map;
  }, [cropsQuery.data]);

  const formatDistrict = (key: string) =>
    districtNameMap.get(key.toLowerCase()) || displayName(key);
  const formatCrop = (key: string) => cropNameMap.get(key.toLowerCase()) || displayName(key);
  // AIAIC's lists, read: only then her start draws them as buttons, each in AIAIC's words in her language. While a list
  // cannot be read, the page keeps the closed list it had before push 6 (the catalogue's keys, shown only when she opens
  // it), never a fixed list laid out as buttons, so a Marathi or Hindi page never spreads English names across it.
  const districtsRead = Boolean(
    districtsQuery.data?.ok && districtsQuery.data.districts.length > 0,
  );
  const cropsRead = Boolean(cropsQuery.data?.ok && cropsQuery.data.crops.length > 0);

  // HER START AS BUTTONS (push 6, item 1): her district's buttons from AIAIC's list of the state; her district's crops
  // from AIAIC's own place reader, those its own mandis price first (`priced_here`, each with its mandis and newest day),
  // then the rest of the district's list; the catalogue's crops only while the district's list cannot be read
  const districtItems: PickItem[] = availableDistricts.map((key) => ({
    value: key,
    name: formatDistrict(key),
  }));
  const pricedHere = cropsQuery.data?.ok ? (cropsQuery.data.pricedHere ?? null) : null;
  const cropItems: PickItem[] = useMemo(() => {
    if (!(cropsQuery.data?.ok && cropsQuery.data.crops.length > 0)) return [];
    const ordered = startCrops(cropsQuery.data.crops, cropsQuery.data.firstPage, pricedHere);
    const firstUnpriced = pricedHere?.crops.length ? ordered.findIndex((c) => !c.priced) : -1;
    return ordered.map((c, i) => ({
      value: c.value,
      name: c.name,
      line: c.priced
        ? t("aiaic.start.crop.line", { mandis: c.priced.mandis, day: c.priced.day })
        : null,
      lead: i === firstUnpriced ? (pricedHere?.notPricedText ?? null) : null,
    }));
  }, [cropsQuery.data, pricedHere, t]);
  const cropLead =
    cropsQuery.data?.ok && cropsQuery.data.crops.length > 0
      ? pricedHere
        ? pricedHere.crops.length
          ? pricedHere.text
          : (pricedHere.notPricedText ?? pricedHere.text)
        : t("aiaic.start.crop.unknown")
      : null;
  // PHOTO-FIRST NAMES A CROP ONLY IN HER LANGUAGE (the one check's PLA-08): AIAIC's own name from her district's crop
  // list; on English, the list's own title; else none, and its card names the crop by AIAIC's words, never by the key
  // HER DISTRICT'S CROPS WITH THEIR PICTURES (push 13): each crop's sample picture on its button, marked; none drawn
  // while AIAIC's pictures are not read (the buttons as before)
  const pics = useCropPictures();
  const cropPicture = (value: string, index: number) =>
    shownWith(pics, value).kind !== "nothing" ? (
      <CropPicture crop={value} size="tile" priority={index < 4} testid="ask-crop-pic" />
    ) : null;
  const cropNameIn = (key: string): string | null =>
    cropNameMap.get(key.toLowerCase()) ?? (activeLang === "en" ? displayName(key) : null);

  // WHAT THE LISTS DO NOT HOLD IS NOT A CHOICE (the audit of 1 Nov 2026, F12): a value from the address or the saved farm stays only
  // while its list, once read, holds it. Words left on the phone by an older page go with it. `FarmGate` has read the address; WHAT
  // IS DROPPED IS READ FIRST, as on `/storage` (F37): a saved value has passed no gate.
  const onList = (list: readonly string[], value: string) => list.some((o) => sameName(o, value));
  const cropListed = (value: string) =>
    cropsQuery.data?.ok && cropsQuery.data.crops.length > 0
      ? Boolean(cropIn(cropsQuery.data.crops, value))
      : onList(activeOptions.crops, value);
  useEffect(() => {
    if (!region || !districtsQuery.data?.ok || onList(availableDistricts, region)) return;
    void hearWords(region);
    setRegion("");
    setTaluka("");
    forgetFarmValues(["region", "crop", "mandi", "taluka", "talukaOf"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region, districtsQuery.data, availableDistricts]);
  useEffect(() => {
    if (!crop || !cropsQuery.data?.ok || cropListed(crop)) return;
    void hearWords(crop);
    setCrop("");
    forgetFarmValues(["crop"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crop, cropsQuery.data]);
  useEffect(() => {
    if (!mandi || !options.live || onList(activeOptions.mandis, mandi)) return;
    void hearWords(mandi);
    setMandi("");
    forgetFarmValues(["mandi"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mandi, options.live, activeOptions.mandis]);
  useEffect(() => {
    if (!taluka || !talukasQuery.data?.ok) return;
    if (talukasQuery.data.data.talukas.some((r) => sameName(r.taluka, taluka))) return;
    void hearWords(taluka);
    setTaluka("");
    forgetFarmValues(["taluka", "talukaOf"]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taluka, talukasQuery.data]);

  // Prefill from saved farm
  useEffect(() => {
    const saved = loadFarm();
    if (!saved) return;
    if (!search.state && saved.state) setState(estateOf(saved.state));
    if (!search.region && saved.region) setRegion(saved.region);
    if (!search.taluka && saved.taluka && sameName(saved.talukaOf, search.region ?? saved.region))
      setTaluka(saved.taluka);
    if (!search.crop && saved.crop) setCrop(saved.crop);
    if (!search.mandi && saved.mandi) setMandi(saved.mandi);
    if (!search.land && landOf(saved.land)) setLand(landOf(saved.land));
    // words an older build kept in the land box are read, and go: they were left on a phone a family may share until `/result` wrote over
    if (saved.land && !landOf(saved.land)) {
      void hearWords(saved.land);
      forgetFarmValues(["land"]);
    }
    if (!search.services && saved.services) setSelected(parseServices(saved.services));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** "Start from a photo and my location" closed onto the form: what she confirmed, through the form's own setters; a
   *  part not found left empty (no earlier choice comes back in its box), the focus on the first empty field; with both
   *  found, on the district field, now filled (LOC-DESIGN's review, A2: the steps have closed, and the focus is never
   *  left on the page's body). */
  const located = (r: Located) => {
    const p = r.place.status === "found" && r.place.state && r.place.district ? r.place : null;
    const found = r.crop.status === "found" && r.crop.label ? r.crop.label : "";
    if (p?.state && p.district) {
      if (p.state !== state) setMandi("");
      setState(p.state);
      setRegion(p.district);
      setTaluka(p.taluka ?? "");
    } else {
      setRegion("");
      setTaluka("");
    }
    chooseCrop(found);
    setMissing({ place: !p, crop: !found });
    const first = p && !found ? "ask-crop" : "ask-district";
    window.setTimeout(() => {
      const box = document.getElementById(first)?.querySelector<HTMLButtonElement>("button");
      box?.focus();
      box?.scrollIntoView?.({ block: "center" });
    }, 0);
  };

  const toggle = (service: Service) => {
    setSelected((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service],
    );
  };

  const submit = async () => {
    if (landWords) {
      await readLand();
      return;
    }
    const services = selected.length ? selected : [...SERVICES];
    const wantsMarket = services.includes("market");
    // Only what a list holds goes on: a press before a list is read carries nothing it could not stand behind.
    const placeHeld = onList(availableDistricts, region) ? region : "";
    const cropHeld = crop && cropListed(crop) ? crop : "";
    const marketChoice = wantsMarket && mandi && onList(activeOptions.mandis, mandi) ? mandi : "";
    const talukaHeld =
      placeHeld &&
      talukasQuery.data?.ok &&
      talukasQuery.data.data.talukas.some((r) => sameName(r.taluka, taluka))
        ? taluka
        : "";
    const landNumber = plainNumber(land);
    const landHeld = landNumber !== null && landNumber > 0 ? String(landNumber) : "";
    saveFarm({
      ...(placeHeld ? { region: placeHeld } : {}),
      ...(cropHeld ? { crop: cropHeld } : {}),
      ...(marketChoice ? { mandi: marketChoice } : {}),
      ...(landHeld ? { land: landHeld } : {}),
      state,
      services: services.join(","),
      taluka: talukaHeld,
      talukaOf: talukaHeld ? placeHeld : "",
    });
    // the point she confirmed with "Start from a photo and my location" goes with this advice, for its trips only,
    // when it is asked for the place she confirmed; else it is let go (push 3, lane LOC-ANN; the one check's CK-F2)
    heldPointAsked({ state, region: placeHeld, taluka: talukaHeld, crop: cropHeld });
    navigate({
      to: "/result",
      search: {
        ...(placeHeld ? { region: placeHeld } : {}),
        ...(talukaHeld ? { taluka: talukaHeld } : {}),
        ...(cropHeld ? { crop: cropHeld } : {}),
        ...(marketChoice ? { mandi: marketChoice } : {}),
        ...(landHeld ? { land: landHeld } : {}),
        state,
        services: services.join(","),
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-xl px-3.5 pb-20 pt-5 sm:px-4 sm:pb-24 sm:pt-6">
      <h1 className="break-words text-2xl font-extrabold text-foreground sm:text-3xl">
        {t("ask.title")}
      </h1>
      <p className="mt-2 break-words text-base text-foreground/75 sm:text-lg">
        {t("ask.subtitle")}
      </p>

      {!catalogQuery.isPending && !options.live && !districtsQuery.data?.ok ? (
        <p className="mt-4 flex items-start gap-3 rounded-2xl border-2 border-warning bg-warning-soft px-3.5 py-3 text-sm font-semibold text-warning-foreground sm:px-4 sm:text-base">
          <WifiOff aria-hidden className="mt-0.5 size-5 shrink-0" />
          <span className="min-w-0 flex-1 break-words">{t("ask.options.stale")}</span>
        </p>
      ) : null}

      <div className="mt-6 space-y-6 sm:mt-8 sm:space-y-8">
        {/* "START FROM A PHOTO AND MY LOCATION" (push 3, lane LOC-ANN): drawn only while AIAIC's location status says on
            and the page is secure; it fills these fields only through their own setters, with what she confirmed */}
        <StartFromPhoto estate={state === "mp" ? "mp" : "mh"} onDone={located} />

        {/* State Selector: Single column mobile-first */}
        <div>
          <label className="block text-lg font-bold text-foreground sm:text-xl">
            {t("ask.state")}
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2.5">
            <button
              type="button"
              aria-pressed={state === "mh"}
              data-testid="ask-state-mh"
              onClick={() => {
                setState("mh");
                setRegion("");
                setMandi("");
              }}
              className={cn(
                "flex min-h-12 w-full items-center justify-start gap-3 rounded-2xl border-2 px-4 text-base font-bold transition-colors sm:min-h-14 sm:text-lg",
                state === "mh"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <MapPin className="size-5 shrink-0" />
              <span className="min-w-0 flex-1 text-left truncate">{t("state.maharashtra")}</span>
            </button>

            <button
              type="button"
              aria-pressed={state === "mp"}
              data-testid="ask-state-mp"
              onClick={() => {
                setState("mp");
                setRegion("");
                setMandi("");
              }}
              className={cn(
                "flex min-h-12 w-full items-center justify-start gap-3 rounded-2xl border-2 px-4 text-base font-bold transition-colors sm:min-h-14 sm:text-lg",
                state === "mp"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              <MapPin className="size-5 shrink-0" />
              <span className="min-w-0 flex-1 text-left truncate">{t("state.madhyapradesh")}</span>
            </button>
          </div>
        </div>

        {/* District Selector */}
        <div id="ask-district">
          {missing?.place && !region ? (
            <p
              className="mb-2 break-words text-base font-bold text-primary"
              data-testid="ask-fill-place"
            >
              {t("aiaic.location.fill.place")}
            </p>
          ) : null}
          {districtsRead ? (
            <PickButtons
              label={t("ask.district")}
              items={districtItems}
              value={region}
              onChange={(v: string) => {
                setRegion(v);
                setTaluka("");
              }}
              onUnmatched={hearWords}
              findLabel={t("aiaic.start.district.find")}
              testid="ask-districts"
            />
          ) : (
            <BigSelect
              label={t("ask.district")}
              anyLabel={t("ask.district.any")}
              options={availableDistricts}
              display={formatDistrict}
              onUnmatched={hearWords}
              value={region}
              onChange={(v: string) => {
                setRegion(v);
                setTaluka("");
              }}
            />
          )}
        </div>

        {/* Taluka Selector: right after the district (28 Oct 2026) */}
        {region ? (
          <TalukaSelect
            state={state}
            district={region}
            value={taluka}
            onChange={setTaluka}
            selectClassName="mt-2 block min-h-14 w-full rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold"
          />
        ) : null}

        {/* PHOTO-FIRST (lane PL-ANN, 9 Dec 2026; the plan's E3): above the crop list, drawn only while AIAIC's switch
            says it is on; "Correct" fills only a crop this list holds, through the list's own setter, on her press */}
        <PhotoFirst
          state={state}
          listed={availableCrops}
          nameOf={cropNameIn}
          onFill={chooseCrop}
          startOpen={photoFirstAsked}
        />

        {/* Crop Selector */}
        <div id="ask-crop">
          {missing?.crop && !crop ? (
            <p
              className="mb-2 break-words text-base font-bold text-primary"
              data-testid="ask-fill-crop"
            >
              {t("aiaic.location.fill.crop")}
            </p>
          ) : null}
          {cropsRead ? (
            <PickButtons
              label={t("ask.crop")}
              items={cropItems}
              value={crop}
              onChange={chooseCrop}
              onUnmatched={hearWords}
              findLabel={t("aiaic.start.crop.find")}
              testid="ask-crops"
              lead={cropLead}
              firstCount={START_CROPS_FIRST}
              moreKey="aiaic.start.crop.more"
              picture={cropPicture}
              legend={
                cropItems.some((c) => shownWith(pics, c.value).kind === "sample") ? (
                  <SampleLegend testid="ask-crops-legend" className="mt-1" />
                ) : null
              }
            />
          ) : (
            <BigSelect
              label={t("ask.crop")}
              anyLabel={t("ask.crop.any")}
              options={availableCrops}
              display={formatCrop}
              onUnmatched={hearWords}
              value={crop}
              onChange={chooseCrop}
            />
          )}
        </div>

        {/* Mandi (APMC) if Market Service Selected */}
        {selected.includes("market") ? (
          <BigSelect
            label={t("ask.mandi")}
            anyLabel={t("ask.mandi.any")}
            options={activeOptions.mandis}
            display={displayName}
            onUnmatched={hearWords}
            value={mandi}
            onChange={setMandi}
          />
        ) : null}

        {/* Land Size Input */}
        <div>
          <label htmlFor="land" className="block text-lg font-bold text-foreground sm:text-xl">
            {t("ask.land")}
          </label>
          <input
            id="land"
            type="text"
            inputMode="decimal"
            value={land}
            onChange={(e) => setLand(e.target.value)}
            data-testid="ask-land"
            className="mt-2 min-h-14 w-full rounded-2xl border-2 border-input bg-card px-4 text-lg font-semibold text-foreground outline-none focus:border-ring sm:min-h-16 sm:text-xl"
          />
          {landWords ? (
            <p
              role="alert"
              className="mt-1 text-sm font-bold text-destructive"
              data-testid="ask-land-number"
            >
              {t("ask.land.number")}
            </p>
          ) : null}
        </div>

        {/* Services Selection */}
        <fieldset>
          <legend className="text-lg font-bold text-foreground sm:text-xl">
            {t("ask.services")}
          </legend>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {t("ask.services.help")}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            {options.services.map((service) => {
              const active = selected.includes(service);
              const Icon = SERVICE_ICON[service];
              return (
                <button
                  key={service}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(service)}
                  className={cn(
                    "flex min-h-14 items-center gap-3 rounded-2xl border-2 px-3.5 text-left text-base font-bold transition-colors sm:min-h-16 sm:px-4 sm:text-lg",
                    active
                      ? "border-primary bg-success-soft text-foreground"
                      : "border-border bg-card text-foreground/80",
                  )}
                >
                  <Icon
                    aria-hidden
                    className="size-6 shrink-0 text-primary sm:size-7"
                    strokeWidth={2.25}
                  />
                  <span className="min-w-0 flex-1 break-words">{t(`service.${service}`)}</span>
                  {active ? (
                    <Check aria-hidden className="size-6 shrink-0 text-primary sm:size-7" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Form Action Submit Button (In-flow for mobile keyboard safety) */}
        <div className="pt-4">
          <button
            type="button"
            onClick={() => void submit()}
            className="flex min-h-14 w-full items-center justify-center rounded-2xl bg-primary px-6 text-xl font-extrabold text-primary-foreground shadow-md transition-colors hover:bg-primary/90 sm:min-h-16 sm:rounded-3xl sm:text-2xl"
          >
            {t("ask.submit")}
          </button>
        </div>
      </div>
    </div>
  );
}
