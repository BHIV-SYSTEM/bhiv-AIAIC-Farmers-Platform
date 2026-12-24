import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Loading } from "@/components/farm/aiaic/AiaicBits";
import { FarmGate } from "@/components/farm/aiaic/FarmGate";
import { Flow } from "@/components/farm/aiaic/kit/StepFlow";
import { readForCrisis, useStepFlow } from "@/components/farm/aiaic/kit/useStepFlow";
import {
  SellEmpty,
  SellFailed,
  SellWhereAnswer,
  SellWhereOrder,
} from "@/components/farm/aiaic/sell/SellWhereAnswer";
import {
  CropStep,
  PlaceStep,
  QuantityStep,
  StepRow,
  type ListRead,
} from "@/components/farm/aiaic/storage/StorageSteps";
import { TransportCostCard } from "@/components/farm/aiaic/TransportCostCard";
import { PagePurpose } from "@/components/farm/PagePurpose";
import { useRaiseCrisis } from "@/lib/aiaic-crisis";
import { addressBox, farmSearchSchema } from "@/lib/aiaic-query";
import { useScanBeforeRefusing } from "@/lib/aiaic-scan";
import { sellAnswerFirst, sellAskOf, sellShown } from "@/lib/aiaic-sell";
import {
  choiceFrom,
  cropIn,
  cropStands,
  farmWith,
  regionStands,
  searchOf,
  type StoreChoice,
  type StoreQuantity,
} from "@/lib/aiaic-storage";
import { problem, quintalWords } from "@/lib/aiaic-trade";
import { getSellWhere, getTripTalukas } from "@/lib/aiaic-trade.functions";
import { estateOf } from "@/lib/aiaic-trip";
import { loadFarm, saveFarm, sameName } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { getPlacesCrops, getPlacesDistricts } from "@/lib/places.functions";

/*
 * WHERE TO SELL, STEP BY STEP (push 5, 24 Dec 2026; AIAIC's POST /farmer/sell-where with its short list, AIAIC's contract
 * section 48; the owner, 23 Oct 2026: only the mandis worth her trip, the rule said, the full list one tap away, the day's
 * chart, the trade-off in plain words).
 *
 * The storage page's four steps, the same parts (`StorageSteps`): 1 Where, 2 Crop, 3 How much, 4 The answer. Her saved farm
 * fills them, so a returning farmer lands on the answer, and every change is one tap on its step's Change. The quantity is
 * the one her storage page keeps (her lot); skipped, AIAIC assumes its trip size and says so. No cost is asked: what she keeps
 * is AIAIC's estimate of the trip, said as such (fewer inputs, the owner's rule of 21 Oct 2026). The step in hand is in the
 * address (`?step=`), the focus moves only on a person's move, and a box's words are read for distress before any press
 * leaves it (the step kit's rules).
 *
 * THE ANSWER IS AIAIC'S (`SellWhereAnswer`): no number is computed here. Reading, a failure and an empty answer are each said
 * in words. Her trip to the answer's mandi is drawn on a map by the transport card she knows, under the reasons.
 *
 * THE DECISION FIRST (push D2's check, D2-1, 25 Dec 2026): opened on her answer, the board stands directly under her header
 * and the page's band (drawn by this page, `<PagePurpose placed />`), its title, her steps and the reasons follow it; opened
 * on a step, or once she opens one, her steps come first (`sellAnswerFirst`, the order `SellWhereOrder`).
 */

const sellSearchSchema = farmSearchSchema.extend({ step: addressBox });

export const Route = createFileRoute("/sell-where")({
  validateSearch: sellSearchSchema,
  head: () => ({
    meta: [
      { title: "Where to Sell — AIAIC Kisan" },
      {
        name: "description",
        content:
          "Where to sell your crop: the mandi that leaves you the most after the trip, the day's prices around it, and why.",
      },
      { property: "og:title", content: "Where to Sell — AIAIC Kisan" },
      {
        property: "og:description",
        content:
          "Four short steps to one clear answer, with its rule, its sources and its limits shown.",
      },
    ],
  }),
  component: SellWherePage,
});

function SellWherePage() {
  const search = Route.useSearch();
  return (
    <FarmGate search={search}>
      <SellWhereFlow />
    </FarmGate>
  );
}

/** The flow's four steps, by the names its address uses. */
const SELL_STEPS = [{ id: "where" }, { id: "crop" }, { id: "quantity" }, { id: "answer" }];

/** The address's own boxes as the page writes them, whatever their order: `step` is the flow's, never compared here. */
const sameAddress = (a: Readonly<Record<string, unknown>>, b: Readonly<Record<string, unknown>>) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])]
    .filter((k) => k !== "step")
    .every((k) => (a[k] ?? "") === (b[k] ?? ""));

/**
 * AIAIC's where-to-sell answer for the crop and district: her quantity when she gave one (a skipped one sends none), her
 * taluka when her district's list holds it (AIAIC's list then measures from its main town and says so, push 5's check P5-1),
 * and a limit she widened from the refusal's button (P5-6). The question is written once (`sellAskOf`) and is its own key.
 */
function useSellWhere({
  crop,
  district,
  state,
  quantity,
  taluka,
  radiusKm,
  enabled,
}: {
  crop: string;
  district: string;
  state: string;
  quantity: StoreQuantity | null;
  taluka: string | null;
  radiusKm: number | null;
  enabled: boolean;
}) {
  const { lang } = useI18n();
  const sellFn = useServerFn(getSellWhere);
  const ask = sellAskOf({
    crop,
    district,
    state: estateOf(state),
    lang,
    quantity_q: typeof quantity === "number" ? quantity : null,
    taluka,
    radius_km: radiusKm,
  });
  return useQuery({
    queryKey: ["aiaic-sell-where", ask],
    queryFn: () => sellFn({ data: ask }),
    enabled: enabled && Boolean(crop && district),
    staleTime: 10 * 60_000,
    retry: 0,
  });
}

function SellWhereFlow() {
  const { t, lang } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [choice, setChoice] = useState<StoreChoice>(() => choiceFrom(search, null));
  // the saved farm lives in the browser, so it is read after hydration; until then the page says it is reading
  const [ready, setReady] = useState(false);

  // Words typed where a number was asked: AIAIC reads them for distress, and its crisis card takes the whole page.
  const scan = useScanBeforeRefusing();
  const raise = useRaiseCrisis();
  useEffect(() => {
    if (scan.inCrisis) raise?.(problem("crisis", { crisis: scan.crisis }));
  }, [scan.inCrisis, scan.crisis, raise]);
  const scanNow = useRef(scan);
  scanNow.current = scan;
  const readWords = useCallback(
    (words: string) => readForCrisis(scanNow.current, words, lang),
    [lang],
  );

  useEffect(() => {
    setChoice(choiceFrom(search, loadFarm()));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { state, region, taluka, crop, quantity } = choice;
  const districtsRead = useQuery({
    queryKey: ["places-districts", state, lang],
    queryFn: () => getPlacesDistricts({ data: { state, lang } }),
    staleTime: 5 * 60_000,
  });
  const cropsRead = useQuery({
    queryKey: ["places-crops", region, state, lang],
    queryFn: () => getPlacesCrops({ data: { district: region, state, lang } }),
    enabled: Boolean(region),
    staleTime: 5 * 60_000,
  });
  const talukasRead = useQuery({
    queryKey: ["aiaic-talukas", state, region],
    queryFn: () => getTripTalukas({ data: { state, district: region } }),
    enabled: Boolean(region && taluka),
    staleTime: Infinity,
  });
  const districtRows = districtsRead.data?.ok ? districtsRead.data.districts : [];
  const cropRows = useMemo(
    () => (cropsRead.data?.ok ? cropsRead.data.crops : []),
    [cropsRead.data],
  );
  const firstPage = cropsRead.data?.ok ? cropsRead.data.firstPage : [];
  const talukaRows = talukasRead.data?.ok ? talukasRead.data.data.talukas : null;

  // A district stays only while its state's list holds it, a crop while its district's does, a taluka while its district's
  // does: no step opens on words from the address or the saved farm, and nothing of them is printed or saved (F12).
  const regionStays = regionStands(districtRows, region);
  useEffect(() => {
    if (!ready || regionStays) return;
    setChoice((c) => ({ ...c, region: "", taluka: "", crop: "" }));
  }, [ready, regionStays]);
  useEffect(() => {
    if (taluka && talukaRows && !talukaRows.some((r) => sameName(r.taluka, taluka)))
      setChoice((c) => ({ ...c, taluka: "" }));
  }, [taluka, talukaRows]);
  const cropStays = cropStands(cropRows, crop);
  const settling =
    !ready || !regionStays || !cropStays || Boolean(region && crop && cropsRead.isPending);

  // Saved only once the lists hold all of it: `saveFarm` never keeps words (F12).
  const held =
    Boolean(region) &&
    districtRows.some((d) => sameName(d.key, region)) &&
    (!crop || Boolean(cropIn(cropRows, crop))) &&
    (!taluka || Boolean(talukaRows?.some((r) => sameName(r.taluka, taluka))));
  useEffect(() => {
    if (ready && held) saveFarm(farmWith(loadFarm(), choice));
  }, [ready, choice, held]);
  // The place and crop in the address, the flow's step kept as it stands: replaced in place, so only the flow's own moves add
  // a history entry.
  useEffect(() => {
    if (!ready) return;
    const address = searchOf(choice);
    if (!sameAddress(address, search))
      void navigate({
        to: "/sell-where",
        search: (prev) => ({ ...address, ...(prev.step ? { step: prev.step } : {}) }),
        replace: true,
        resetScroll: false,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, choice, search]);

  const flow = useStepFlow("sell-where", SELL_STEPS, {
    fixedCount: true,
    settling,
    title: t("aiaic.sellwhere.title"),
    answers: { where: region || null, crop: crop || null, quantity, answer: null },
  });
  const step = flow.open;
  // a step she opens, other than the answer, ends the answer's first place for this visit (D2-1)
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (step !== null && step !== "answer") setMoved(true);
  }, [step]);
  const row = (id: string) => {
    const p = flow.stepProps(id);
    return {
      n: p.n,
      total: p.total,
      state: p.state,
      again: p.again,
      flowTitle: p.flowTitle,
      focusRef: p.headingRef,
      onChange: p.onChange,
    };
  };

  // WHAT IS DROPPED IS READ FIRST (F12): a crop dropped because the person changed the district marks its step "check
  // again" (C.6), so the drop is never silent.
  const placeChanged = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || cropStays) return;
    const dropped = crop;
    void scan.refuse(dropped, lang, "", () => undefined);
    setChoice((c) => (c.crop === dropped ? { ...c, crop: "" } : c));
    if (placeChanged.current && sameName(placeChanged.current, region)) flow.markAgain("crop");
    placeChanged.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, cropStays]);

  // A wider limit she chose from the refusal's one button (P5-6): kept for this place and crop only, so a new one starts at
  // AIAIC's usual limit; `usual` is the limit AIAIC said it compared within, for the way back.
  const [widened, setWidened] = useState<{ km: number; usual: number } | null>(null);
  useEffect(() => setWidened(null), [state, region, crop]);

  // Her taluka goes to AIAIC only as her district's list spells it, and the question waits for that list (P5-1): sent
  // without it first, the answer would measure from the district's centre and then change under her.
  const talukaRow = talukaRows?.find((r) => sameName(r.taluka, taluka));
  const read = useSellWhere({
    crop,
    district: region,
    state,
    quantity,
    taluka: talukaRow?.taluka ?? null,
    radiusKm: widened?.km ?? null,
    enabled: ready && step === "answer" && (!taluka || !talukasRead.isPending),
  });
  const shown = sellShown(read);
  const answer = shown.show === "answer" ? shown.answer : null;

  const districtName = districtRows.find((d) => sameName(d.key, region))?.name || "";
  const talukaName = talukaRow ? (talukaRow.names && talukaRow.names[lang]) || taluka : "";
  const whereLine = [
    talukaName,
    districtName,
    t(state === "mp" ? "state.madhyapradesh" : "state.maharashtra"),
  ]
    .filter(Boolean)
    .join(", ");
  const cropName = cropIn(cropRows, crop)?.name || "";
  const assumedQ =
    answer?.short_list?.keep.quantity_given === false ? answer.short_list.keep.quantity_q : null;
  const quantityLine =
    typeof quantity === "number"
      ? quintalWords(t, quantity)
      : typeof assumedQ === "number"
        ? t("aiaic.store.qty.example", { q: quintalWords(t, assumedQ) })
        : t("aiaic.store.qty.example_plain");

  const districts: ListRead<(typeof districtRows)[number]> = {
    rows: districtRows,
    reading: districtsRead.isPending,
    failed: districtsRead.isError || districtsRead.data?.ok === false,
    onRetry: () => void districtsRead.refetch(),
  };
  const crops: ListRead<(typeof cropRows)[number]> = {
    rows: cropRows,
    reading: Boolean(region) && cropsRead.isPending,
    failed: cropsRead.isError || cropsRead.data?.ok === false,
    onRetry: () => void cropsRead.refetch(),
  };

  const chooseState = (next: StoreChoice["state"]) => {
    if (next !== state && crop) flow.markAgain("crop");
    setChoice((c) =>
      c.state === next ? c : { ...c, state: next, region: "", taluka: "", crop: "" },
    );
  };
  const chooseDistrict = (key: string) => {
    if (crop && !sameName(region, key)) placeChanged.current = key;
    setChoice((c) => ({ ...c, region: key, taluka: sameName(c.region, key) ? c.taluka : "" }));
    flow.hold("where");
  };
  const chooseCrop = (next: string) => {
    setChoice((c) => ({ ...c, crop: next }));
    void flow.finish();
  };
  const chooseQuantity = (next: StoreQuantity) => {
    setChoice((c) => ({ ...c, quantity: next }));
    void flow.finish();
  };
  const retry = () => void read.refetch();
  const tripQ =
    typeof quantity === "number" ? quantity : (answer?.short_list?.keep.quantity_q ?? null);

  const answerProps = {
    cropName: cropName || undefined,
    crop,
    region,
    state,
  };
  return (
    <SellWhereOrder
      answerFirst={sellAnswerFirst(step, moved)}
      band={<PagePurpose placed />}
      head={
        <>
          <h1 className="break-words text-2xl font-extrabold text-foreground sm:text-3xl">
            {t("aiaic.sellwhere.title")}
          </h1>
          <p className="mt-1 break-words text-base text-foreground/80" data-testid="sell-purpose">
            {t("aiaic.sellwhere.purpose")}
          </p>
        </>
      }
      steps={
        <>
          <Flow
            flow={flow}
            label={t("aiaic.sellwhere.steps")}
            testid="sell-flow"
            listTestid="sell-steps"
          >
            <StepRow {...row("where")} title={t("aiaic.store.step.where")} summary={whereLine}>
              <PlaceStep
                choice={choice}
                districts={districts}
                districtName={districtName}
                onState={chooseState}
                onDistrict={chooseDistrict}
                onTaluka={(next) => setChoice((c) => ({ ...c, taluka: next }))}
                onNext={() => void flow.finish()}
              />
            </StepRow>
            <StepRow {...row("crop")} title={t("aiaic.store.step.crop")} summary={cropName}>
              <CropStep crops={crops} firstPage={firstPage} chosen={crop} onChoose={chooseCrop} />
            </StepRow>
            <StepRow
              {...row("quantity")}
              title={t("aiaic.store.step.how_much")}
              summary={quantityLine}
            >
              <QuantityStep value={quantity} onChoose={chooseQuantity} onWords={readWords} />
            </StepRow>
            <StepRow {...row("answer")} title={t("aiaic.store.step.answer")} onChange={null} />
          </Flow>
          {step === null ? (
            <p
              role="status"
              className="text-base font-semibold text-muted-foreground"
              data-testid="sell-settling"
            >
              {t("aiaic.store.step.settling")}
            </p>
          ) : null}
        </>
      }
      decision={
        <>
          {step === "answer" && shown.show === "loading" ? (
            <Loading label={t("aiaic.sellwhere.loading")} />
          ) : null}
          {step === "answer" && shown.show === "failed" ? (
            <SellFailed problem={shown.problem} busy={read.isFetching} onRetry={retry} />
          ) : null}
          {step === "answer" && shown.show === "empty" ? (
            <SellEmpty busy={read.isFetching} onRetry={retry} />
          ) : null}
          {step === "answer" && answer ? (
            <SellWhereAnswer
              answer={answer}
              {...answerProps}
              part="decision"
              onWiden={(km) => {
                // the way back is to the limit AIAIC first compared within, however many times she widens it
                const usual = widened?.usual ?? answer.limit_km;
                if (usual !== null) setWidened({ km, usual });
              }}
              limitChosen={widened ? { ...widened, onBack: () => setWidened(null) } : null}
            />
          ) : null}
        </>
      }
      reasons={
        step === "answer" && answer ? (
          <SellWhereAnswer
            answer={answer}
            {...answerProps}
            part="reasons"
            trip={
              answer.available && answer.engine?.chosen && tripQ ? (
                <TransportCostCard
                  crop={crop}
                  cropLabel={cropName || crop}
                  quantityQ={tripQ}
                  fromState={state}
                  fromDistrict={region}
                  fromTaluka={taluka || undefined}
                  toMandi={answer.engine.chosen}
                />
              ) : null
            }
          />
        ) : null
      }
    />
  );
}
