import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, ChevronRight, ChevronUp, Loader2, RefreshCw } from "lucide-react";
import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useRaiseCrisis, usePress } from "@/lib/aiaic-crisis";
import { useMySharing } from "@/lib/aiaic-hooks";
import { plainNumber } from "@/lib/aiaic-heard";
import { useMe } from "@/lib/aiaic-me";
import { useScanBeforeRefusing } from "@/lib/aiaic-scan";
import { cropsOffered } from "@/lib/aiaic-storage";
import {
  QUANTITY_CHOICES,
  answerLanded,
  cropName as cropNameOf,
  dayOf,
  districtName as districtNameOf,
  newPressKey,
  photoChoice,
  pressKeyHolder,
  problem,
  quintalWords,
  rupees,
  sellNoticeShown,
  startDistrict,
  type AiaicProblem,
  type MineForScreen,
  type ReferencePrice,
  type SellNotice,
} from "@/lib/aiaic-trade";
import { getSalePrice, getTripTalukas, sellProduce } from "@/lib/aiaic-trade.functions";
import {
  accountMark,
  forgetSellStart,
  keepSellAnswers,
  newestLotAt,
  readSellStart,
  sellStillOpen,
  type SellAnswers,
} from "@/lib/aiaic-today";
import { dropCarriedPhoto, keepOnlyFor } from "@/lib/carried-photo";
import { forgetSearches, readSearches, type Search } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import {
  getPlacesCrops,
  getPlacesDistricts,
  type CropItem,
  type DistrictItem,
} from "@/lib/places.functions";
import { cn } from "@/lib/utils";

import { Loading, ModeChip, ProblemCard, WithMine } from "./AiaicBits";
import { CropPicture, SampleLegend, shownWith, useCropPictures } from "./CropPicture";
import {
  AddPhoto,
  keepNotNow,
  notNowRecently,
  PhotoChoiceBlock,
  SendingLine,
  useCarriedEntry,
  useCarriedPhoto,
  useLotPhotoSender,
  type ChoiceSaid,
} from "./LotPhoto";
import {
  BoxStep,
  CheckStep,
  ChoiceButton,
  ChoiceStep,
  ContinueButton,
  DoneNote,
  FieldError,
  Flow,
  Step,
  type CrisisRead,
} from "./kit/StepFlow";
import { FlowContext, readForCrisis, useStepFlow } from "./kit/useStepFlow";
import { TalukaSelect } from "./TalukaSelect";
import { TransportCostCard } from "./TransportCostCard";

/*
 * HER SALE, ONE DECISION A SCREEN (Round 2, R2-3 lane A part A-b, 12 Nov 2026; DESIGN_UPDATE_2026-11-11 C.13 row 1 and
 * D.8; DESIGN 2k's row "Sell a lot"; QK4's default: converted in push 1). The form of 23 Oct 2026 ("few inputs, each a
 * dropdown") is now the step kit's flow, six steps of a fixed count: 1 where (her state, her district from AIAIC's list,
 * her taluka), 2 the crop (her district's list, AIAIC's first page first), 3 how much (chips, or Other: a box), 4 the grade
 * ("Not graded" unless she says), 5 her price (filled from the middle of her district's mandi prices, the range beside it),
 * 6 check and list (each part with Change, and ONE button that says the sale: the quantity, the crop and the price).
 *
 * EVERY CONTROL OF THE FORM IS KEPT, AND EVERY RULE OF ITS PRESS (DESIGN A9; KA12): her district from the link or her
 * profile only when AIAIC's list holds it, never the list's first; the crops of the district she chose; her price checked
 * against her district's mandis twice, by its range drawn beside her price, and by AIAIC itself, which asks her back about
 * a price far from them (`price_far_from_market`, with its range): her yes sends the SAME press, with its same key, saying
 * the price is right; a key held from the press until AIAIC's answer lands (R5P-09); every write through `press` (the
 * crisis card raised, a press never hanging); her records read once, when the page opens (R5P-09). What the kit adds: the
 * next step opens, and the focus moves to it, only when she has finished (a tap, Continue, or the keyboard's Next or Done:
 * QK1's default); a Continue never greyed (pressed too early, it says what is missing beside the question); the step in
 * the address (`?step=`), so the phone's back button goes back one step; and every press that leaves a box has the words
 * typed in it read for distress first (D-105; the boxes keep what is typed, and only a plain number is ever used).
 *
 * THE DAYS ARE NOT ASKED, BY DESIGN (DESIGN 2k's "the days" step; lane A2b, 29 Nov 2026): the owner's direction of
 * 21 Oct 2026 is fewer inputs for her (a step she may skip is still one more screen), and AIAIC takes a listing without
 * `available_from` and `available_to` (both optional in its `SellIn`). Should the owner want the step: one choice of
 * days before the check, sending both, with AIAIC's answer to such a sale recorded first.
 */

type Estate = "mh" | "mp";
type Grade = "none" | "A" | "B" | "C";

//: whole classes (a class built at run time is dropped from the build)
const SELECT =
  "mt-1.5 block min-h-14 w-full rounded-2xl border-2 border-border bg-background px-4 text-lg font-bold text-foreground outline-none focus:border-ring";

function estateOf(state: string | null | undefined): Estate {
  const s = (state ?? "").toLowerCase();
  return s === "mp" || s.includes("madhya") ? "mp" : "mh";
}

// the key of a "List it for sale" press until AIAIC's answer lands, kept outside the form (R5P-09): a form shown again
// while the press is on its way sends the same sale with the same key, and AIAIC lists it once
const SELL_PRESS = pressKeyHolder();

/** The sale's six steps, by the names its address uses (`?step=price`). */
const SELL_STEPS = [
  { id: "where" },
  { id: "crop" },
  { id: "quantity" },
  { id: "grade" },
  { id: "price" },
  { id: "check" },
];

/** The step of the field a refusal of AIAIC's names (`values {field}`, R2-2's AW-17): that step opens again. */
const FIELD_STEP: Readonly<Record<string, string>> = {
  state: "where",
  district: "where",
  taluka: "where",
  crop: "crop",
  quantity_q: "quantity",
  grade: "grade",
  ask_price_per_q: "price",
};
function stepOfRefusal(p: AiaicProblem | null): string | null {
  const values = p?.facts?.["values"];
  const field =
    values && typeof values === "object" && !Array.isArray(values)
      ? (values as Record<string, unknown>)["field"]
      : null;
  return typeof field === "string" ? (FIELD_STEP[field] ?? null) : null;
}

/** A quantity she typed, as a plain number that AIAIC takes (above 0, up to 100,000 quintals); else null. */
function quantityOf(text: string): number | null {
  const n = plainNumber(text);
  return n !== null && n > 0 && n <= 100_000 ? n : null;
}
/** Her price, as a plain number that AIAIC takes (above 0, up to Rs 10,00,000 a quintal); else null. */
function priceOf(text: string): number | null {
  const n = plainNumber(text);
  return n !== null && n > 0 && n <= 1_000_000 ? n : null;
}
/** What her price box is filled with from AIAIC's suggestion (the middle of her district's mandi prices), in whole
 *  rupees; "" when AIAIC suggests none. */
function suggestedText(ref: ReferencePrice | null): string {
  const s = ref?.suggested_ask_per_q;
  return typeof s === "number" ? String(Math.round(s)) : "";
}

/** HER ANSWERS FROM BEFORE (the night run's A1, TRACE's T2-ANN-01 and INT-D2): what her phone keeps of a sale she started
 *  and left (`aiaic-today`'s keeper: her choices only, checked field by field), given back to HER ACCOUNT ONLY (`who`, its
 *  mark: another account's is never given back, and is forgotten, the night audit's AUD-ANN-F1) while AIAIC holds no lot
 *  she listed since (read on AIAIC's own clock, `sellStillOpen`); a start AIAIC's records have overtaken is forgotten here. */
function keptAtOpening(mine: MineForScreen["mine"], who: string | null): SellAnswers | null {
  const start = readSellStart(who);
  if (!start) return null;
  if (!sellStillOpen(start, mine)) {
    forgetSellStart();
    return null;
  }
  return start.answers ?? null;
}

/** The farmer's sale, listed in AIAIC, one decision a screen. The page reads their records only when opened (nothing on
 * it moves): never again by itself under the form (R5P-09). */
export function AiaicSellForm({
  initialCrop,
  initialDistrict,
}: {
  initialCrop?: string | undefined;
  initialDistrict?: string | undefined;
}) {
  // the account signed in (AUD-ANN-F1): her answers are kept for her account and given back to it only; the form opens
  // once it is known (a new account signed in opens a new form)
  const me = useMe();
  const who = me.data?.signedIn ? accountMark(me.data.username) : null;
  return (
    <WithMine pace="opened">
      {(data) =>
        me.isPending ? (
          <Loading />
        ) : (
          <SellStart
            key={who ?? ""}
            who={who}
            data={data}
            initialCrop={initialCrop}
            initialDistrict={initialDistrict}
          />
        )
      }
    </WithMine>
  );
}

/**
 * HER SEARCHES INTO HER SALE (push 3, lane LOC-ANN, LA-SELL): opened with nothing named in its address and none of her
 * answers kept from before, her sale first offers her own searches (`/result` keeps them; her account's alone), newest
 * first, above "Start from scratch" (the form as it opens today) and "Forget my searches". A search chosen opens the form
 * with its state, district and crop through the form's own rules (`startDistrict`; the crop taken once her district's
 * list holds it), so it goes on to the first step still to answer. Each search is said by AIAIC's names in her language.
 */
function SellStart({
  who,
  data,
  initialCrop,
  initialDistrict,
}: {
  who: string | null;
  data: MineForScreen;
  initialCrop?: string | undefined;
  initialDistrict?: string | undefined;
}) {
  const { t, lang } = useI18n();
  const districtsFn = useServerFn(getPlacesDistricts);
  const cropsFn = useServerFn(getPlacesCrops);
  const titleId = useId();
  // read once, as the page opens: none when the address names her crop or district, or a start of hers is kept
  const [searches, setSearches] = useState<Search[]>(() => {
    if (initialCrop || initialDistrict) return [];
    const start = readSellStart(who);
    if (start && sellStillOpen(start, data.mine)) return [];
    return readSearches(who);
  });
  const [from, setFrom] = useState<Search | null>(null);
  const [scratch, setScratch] = useState(false);
  const [forgotten, setForgotten] = useState(false);

  // AIAIC's names: each state's districts, then each district's crops (the form's own reads, under its own keys)
  const states = [...new Set(searches.map((s) => s.state))];
  const districtReads = useQueries({
    queries: states.map((state) => ({
      queryKey: ["places-districts", state, lang],
      queryFn: () => districtsFn({ data: { state, lang } }),
      staleTime: 30 * 60_000,
    })),
  });
  const rowsOf = (state: Estate) => {
    const d = districtReads[states.indexOf(state)]?.data;
    return d?.ok ? d.districts : [];
  };
  const keyOf = (s: Search) => startDistrict(rowsOf(s.state), [s.region]);
  const places = [
    ...new Map(
      searches
        .map((s) => ({ state: s.state, district: keyOf(s) }))
        .filter((p) => p.district)
        .map((p) => [`${p.state}|${p.district}`, p] as const),
    ).values(),
  ];
  const cropReads = useQueries({
    queries: places.map((p) => ({
      queryKey: ["places-crops", p.state, p.district, lang],
      queryFn: () => cropsFn({ data: { district: p.district, state: p.state, lang } }),
      staleTime: 30 * 60_000,
    })),
  });
  const cropShown = (s: Search) => {
    const district = keyOf(s);
    const read =
      cropReads[places.findIndex((p) => p.state === s.state && p.district === district)]?.data;
    const want = s.crop.toLowerCase();
    const hit = (read?.ok ? read.crops : []).find(
      (c) => c.crop === want || c.name_en.toLowerCase() === want,
    );
    return hit?.name ?? cropNameOf(data.cropNames, s.crop);
  };
  const placeShown = (s: Search) => {
    const district = keyOf(s);
    const row = rowsOf(s.state).find((d) => d.key === district);
    return [s.taluka, row?.name ?? districtNameOf(data.districtNames, district || s.region)]
      .filter(Boolean)
      .join(", ");
  };
  const forget = () => {
    forgetSearches(who);
    setSearches([]);
    setForgotten(true);
  };

  if (!from && !scratch && searches.length)
    return (
      <section className="space-y-4" aria-labelledby={titleId} data-testid="sell-searches">
        <h1 className="text-2xl font-black text-foreground sm:text-3xl">{t("aiaic.sell.title")}</h1>
        <h2 id={titleId} className="text-lg font-black text-foreground">
          {t("aiaic.searches.title")}
        </h2>
        <ul className="space-y-2">
          {searches.map((s, i) => (
            <li key={`${s.state}|${s.region}|${s.taluka ?? ""}|${s.crop}`}>
              <button
                type="button"
                onClick={() => setFrom(s)}
                className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 text-left hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                data-testid={`sell-search-${i}`}
              >
                <span className="min-w-0">
                  <span
                    className="block break-words text-base font-bold text-foreground"
                    data-name=""
                  >
                    {cropShown(s)}
                  </span>
                  <span className="block break-words text-sm text-muted-foreground" data-name="">
                    {placeShown(s)}
                  </span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setScratch(true)}
          className="flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-primary/50 px-4 text-base font-bold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          data-testid="sell-scratch"
        >
          {t("aiaic.searches.scratch")}
        </button>
        <p className="text-xs text-muted-foreground">{t("aiaic.searches.note")}</p>
        <button
          type="button"
          onClick={forget}
          className="min-h-11 text-sm font-bold text-foreground/80 underline"
          data-testid="sell-searches-forget"
        >
          {t("aiaic.searches.forget")}
        </button>
      </section>
    );
  return (
    <>
      {forgotten ? (
        <p
          role="status"
          className="mb-3 rounded-xl bg-muted px-3 py-2 text-sm font-semibold text-foreground"
          data-testid="sell-searches-forgotten"
        >
          {t("aiaic.searches.forgotten")}
        </p>
      ) : null}
      <SellForm
        who={who}
        data={data}
        initialCrop={from?.crop ?? initialCrop}
        initialDistrict={from?.region ?? initialDistrict}
        initialState={from?.state}
      />
    </>
  );
}

function SellForm({
  who,
  data,
  initialCrop,
  initialDistrict,
  initialState,
}: {
  who: string | null;
  data: MineForScreen;
  initialCrop?: string | undefined;
  initialDistrict?: string | undefined;
  /** the state of a search she chose (LA-SELL); else her profile's */
  initialState?: Estate | undefined;
}) {
  const { t, lang } = useI18n();
  const activeLang = lang === "mr" || lang === "hi" ? lang : "en";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const districtsFn = useServerFn(getPlacesDistricts);
  const cropsFn = useServerFn(getPlacesCrops);
  const priceFn = useServerFn(getSalePrice);
  const talukasFn = useServerFn(getTripTalukas);
  const sellFn = useServerFn(sellProduce);
  const press = usePress();

  // NO BOX IS BLIND (D-105; the audit of 1 Nov 2026, F12): the words typed in a step's box are read by AIAIC first (its
  // `/safety/check`, which keeps nothing), on its Continue, after a pause, and before any press that leaves it; a crisis
  // gets AIAIC's crisis card, which takes the page (`CrisisFirst`), and nothing moves
  const scan = useScanBeforeRefusing();
  const raise = useRaiseCrisis();
  useEffect(() => {
    if (scan.inCrisis) raise?.(problem("crisis", { crisis: scan.crisis }));
  }, [scan.inCrisis, scan.crisis, raise]);
  const scanNow = useRef(scan);
  scanNow.current = scan;
  const readWords = useCallback<CrisisRead>(
    (words) => readForCrisis(scanNow.current, words, activeLang),
    [activeLang],
  );

  const place = data.mine.profile_place;
  // her answers from before, read once as the form opens (it is drawn only in the browser, once her records are read)
  const [kept] = useState<SellAnswers | null>(() => keptAtOpening(data.mine, who));
  const keptQty = kept?.quantity ?? null;
  const [estate, setEstate] = useState<Estate>(
    kept?.state ?? initialState ?? estateOf(place.state),
  );
  const [district, setDistrict] = useState(kept?.district ?? "");
  // her taluka (28 Oct 2026): her lot's trips start at its main town
  const [taluka, setTaluka] = useState(kept?.taluka ?? "");
  const [crop, setCrop] = useState(kept?.crop ?? "");
  const [qty, setQty] = useState<number | null>(keptQty);
  // what the Other box holds, kept in memory while it is closed: Other pressed again finds it as it was left
  const [qtyText, setQtyText] = useState(
    keptQty !== null && !(QUANTITY_CHOICES as readonly number[]).includes(keptQty)
      ? String(keptQty)
      : "",
  );
  // not graded unless she says: the step is answered from the start, and one tap on its Change gives a grade
  const [grade, setGrade] = useState<Grade>(kept?.grade ?? "none");
  const [priceText, setPriceText] = useState(kept?.price != null ? String(kept.price) : "");
  // her own price from before is her figure: nothing given later overwrites it
  const [priceTouched, setPriceTouched] = useState(kept?.price != null);
  // her price, given on its step's Continue
  const [price, setPrice] = useState<number | null>(kept?.price ?? null);
  const [pressKey, setPressKey] = useState(SELL_PRESS.take);
  const [sending, setSending] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  // AIAIC'S SELL SENTENCE (E-DR11; lane A3, 3 Dec 2026): the version her check step shows and her sale sends, from
  // AIAIC's answer (`sell_notice`); AIAIC's own word of its versions when it refused hers as changed (`changedTo`), said
  // to her and read again before her next press (never sent again by itself)
  const [changedTo, setChangedTo] = useState<SellNotice | null>(null);
  const notice = sellNoticeShown(changedTo ?? data.mine.sell_notice ?? null);
  const [askBack, setAskBack] = useState<Record<string, unknown> | null>(null);
  const [retry, setRetry] = useState(false);
  const [listed, setListed] = useState<string | null>(null);
  const [showTransport, setShowTransport] = useState(false);
  // HER PHOTO WITH HER LOT (push 13): the photo carried from her identification for this crop (the page's memory only),
  // or one she adds on the check step; "Don't add this one" leaves it off this lot. AIAIC's answer of her photo consent
  // is read only once a photo of hers is on this sale, and decides whether it goes with her lot
  const carriedNow = useCarriedPhoto(crop);
  const carriedEntry = useCarriedEntry();
  const [added, setAdded] = useState<string | null>(null);
  const [skipped, setSkipped] = useState(false);
  const photo = skipped ? null : (added ?? carriedNow);
  const sharing = useMySharing(Boolean(photo));
  const choice = sharing.data?.ok ? photoChoice(sharing.data.data) : null;
  const photoNotice = sharing.data?.ok ? (sharing.data.data.photo_notice ?? null) : null;
  const [choiceSaid, setChoiceSaid] = useState<ChoiceSaid>("none");
  const [notNow, setNotNow] = useState(() => notNowRecently(who));
  const sendsPhoto =
    Boolean(photo) && choiceSaid !== "not_now" && (choiceSaid === "yes" || choice?.kind === "on");
  const sender = useLotPhotoSender();
  // the photo that went (or goes) with the listed lot, kept for its panel once the form's own photo is dropped
  const [listedPhoto, setListedPhoto] = useState<string | null>(null);

  const districts = useQuery({
    queryKey: ["places-districts", estate, lang],
    queryFn: () => districtsFn({ data: { state: estate, lang } }),
    staleTime: 30 * 60_000,
  });
  const districtList = useMemo(
    () => (districts.data?.ok ? districts.data.districts : []),
    [districts.data],
  );
  // Her district from the link or her profile when AIAIC's list holds it; else none: she chooses (never silently the
  // list's first district).
  useEffect(() => {
    if (!districtList.length || districtList.some((d) => d.key === district)) return;
    setDistrict(startDistrict(districtList, [initialDistrict, place.district]));
  }, [districtList, district, initialDistrict, place.district]);

  const crops = useQuery({
    queryKey: ["places-crops", estate, district, lang],
    queryFn: () => cropsFn({ data: { district, state: estate, lang } }),
    enabled: Boolean(district),
    staleTime: 30 * 60_000,
  });
  const cropList = useMemo(() => (crops.data?.ok ? crops.data.crops : []), [crops.data]);
  const firstPage = useMemo(() => (crops.data?.ok ? crops.data.firstPage : []), [crops.data]);

  const talukas = useQuery({
    queryKey: ["aiaic-talukas", estate, district],
    queryFn: () => talukasFn({ data: { state: estate, district } }),
    enabled: Boolean(district && taluka),
    staleTime: Infinity,
  });

  const reference = useQuery({
    queryKey: ["aiaic-sale-price", estate, district, crop],
    queryFn: () => priceFn({ data: { crop, state: estate, district } }),
    enabled: Boolean(district && crop),
    staleTime: 10 * 60_000,
  });
  const ref: ReferencePrice | null = reference.data?.ok ? reference.data.data : null;
  // Her price starts from the middle of her district's mandi prices (AIAIC's suggestion); she changes it freely. Until she
  // types, the box takes the suggestion whenever it lands, even after the box appeared (R2-4's VAP404-1: on Try again,
  // a slow read, a crop changed at the check step); once she types, nothing given later overwrites her figure.
  // `priceText` is what her box holds: what she typed, or this suggestion while she has typed nothing.
  useEffect(() => {
    if (priceTouched) return;
    setPriceText(suggestedText(ref));
  }, [ref, priceTouched]);

  // the page is still reading what fills its first steps: no step opens yet, and the address decides nothing. Only when
  // it opens: a list read again later (another state, another language) never closes the step she is in
  const settledOnce = useRef(false);
  // (her crop from before waits for her district's list too: a crop the list no longer holds says "check again" first)
  const settlingNow =
    districts.isPending ||
    Boolean(district && initialCrop && !crop && crops.isPending) ||
    Boolean(kept?.crop && district && crops.isPending);
  if (!settlingNow) settledOnce.current = true;
  const settling = !settledOnce.current && settlingNow;
  const flow = useStepFlow("sell", SELL_STEPS, {
    fixedCount: true,
    settling,
    title: t("aiaic.sell.title"),
    answers: {
      where: district || null,
      crop: crop || null,
      quantity: qty,
      grade,
      price,
      check: null,
    },
  });

  // HER ANSWERS KEPT ON THIS PHONE (A1): each answer she gives is kept beside her start, with the open step, so a reload,
  // a closed tab or her home's Continue opens the first step still to answer with her answers in it, each with Change.
  // Nothing is kept before an answer of her own (her profile's place is AIAIC's), while the page is still reading, or once
  // her lot is listed (it is forgotten then); never a word she typed that is not her answer (`keepSellAnswers`).
  // the note says her answers were kept only when one of HER answers was (a crop, a quantity, a grade or a price): a
  // start kept by her home's Sell my produce keeps the open step and her profile's place, which are not her answers (the
  // Crowe round's AUD-ANN-F12: "Your answers from before were kept" was said when she had answered nothing)
  const [keptNote, setKeptNote] = useState(
    kept !== null &&
      (Boolean(kept.crop) ||
        kept.quantity !== null ||
        kept.price !== null ||
        (kept.grade ?? "none") !== "none"),
  );
  useEffect(() => {
    if (listed || settling) return;
    const own =
      kept !== null || Boolean(crop) || qty !== null || price !== null || grade !== "none";
    if (!own && !readSellStart(who)) return;
    keepSellAnswers(
      who,
      {
        state: estate,
        district: district || null,
        taluka: taluka || null,
        crop: crop || null,
        quantity: qty,
        grade,
        price,
        step: flow.open as SellAnswers["step"],
      },
      // her newest lot as AIAIC said it on this page: a lot listed after it ends this start (SK-ANN-11)
      newestLotAt(data.mine),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [who, listed, settling, kept, estate, district, taluka, crop, qty, grade, price, flow.open]);

  // THE DISTRICT'S OWN CROPS: the link's crop is taken once, when the list holds it; a crop chosen before the district
  // changed, which the new district's list does not hold, is dropped and its step says "check again" (C.6): never silently
  const linkCropTaken = useRef(false);
  useEffect(() => {
    if (!cropList.length || cropList.some((c) => c.crop === crop)) return;
    if (crop) {
      flow.markAgain("crop");
      setCrop("");
      return;
    }
    if (linkCropTaken.current) return;
    linkCropTaken.current = true;
    const want = (initialCrop ?? "").toLowerCase();
    const hit = cropList.find((c) => c.crop === want || c.name_en.toLowerCase() === want);
    if (hit) setCrop(hit.crop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropList, crop, initialCrop]);

  /** Her price was given for another crop or place: it says "check again", and the box starts again from AIAIC's
   *  suggestion for the new one. */
  const priceAgain = () => {
    if (price !== null) flow.markAgain("price");
    setPriceTouched(false);
  };
  const chooseEstate = (next: Estate) => {
    if (next === estate) return;
    if (crop) flow.markAgain("crop");
    priceAgain();
    setEstate(next);
    setDistrict("");
    setTaluka("");
    setCrop("");
  };
  const chooseDistrict = (key: string) => {
    if (key !== district) {
      setTaluka("");
      priceAgain();
    }
    setDistrict(key);
    flow.hold("where");
  };
  const chooseCrop = (next: string) => {
    if (next !== crop) {
      priceAgain();
      // her photo is of the crop she confirmed: another crop chosen drops it (push 13)
      keepOnlyFor(next);
      setAdded(null);
      setSkipped(false);
    }
    setCrop(next);
    void flow.finish();
  };
  const chooseQuantity = (next: number) => {
    setQty(next);
    void flow.finish();
  };
  const chooseGrade = (next: Grade) => {
    setGrade(next);
    void flow.finish();
  };
  const givePrice = (text: string) => {
    const n = priceOf(text);
    if (n === null) return;
    setPriceText(text);
    setPrice(n);
    void flow.finish();
  };

  // ONE PRESS, ONE RECORD (C.8; R2-4's AP4-06): her sale on its way takes no second press, from her sale's button or from
  // her yes to AIAIC's question about her price: a ref set before the first await, so a second tap in the same moment,
  // before React draws "Sending...", sends nothing (as the sharing card's press does); it goes with `sending`, on every way
  // out of the press, a throw included (R2-4's VAP404-4: a `finally`, so no answer, however malformed, leaves it stuck)
  const onItsWay = useRef(false);
  // SHE MAY HAVE LEFT BEFORE THE ANSWER LANDS (R2-4's VFX2-6): the answer is still kept (the press key's holder, her
  // records read again), but the flow's moves of the address (its end; a refused field's step) are made only while her
  // form is on the screen. The flow's `navigate` is the router's: after she left, it would act on the page she is on by
  // then, and drop that page's own `?step=` (the storage page's).
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const send = async (confirmed: boolean) => {
    if (!district || !crop || qty === null || price === null) return;
    if (onItsWay.current) return;
    onItsWay.current = true;
    setSending(true);
    let listedNowOk = false;
    try {
      setRefusal(null);
      setRetry(false);
      SELL_PRESS.sent(pressKey);
      const r = await press(() =>
        sellFn({
          data: {
            key: pressKey,
            state: estate,
            district,
            crop,
            quantity_q: Math.round(qty * 100) / 100,
            ask_price_per_q: Math.round(price * 100) / 100,
            grade: grade === "none" ? null : grade,
            ...(confirmed ? { price_confirmed: true } : {}),
            ...(taluka ? { taluka } : {}),
            ...(notice.version ? { sell_notice_version: notice.version } : {}),
          },
        }),
      );
      SELL_PRESS.answered(pressKey, r);
      if (r.ok) {
        listedNowOk = true;
        listedNow.current = true;
        // her lot is listed: what her phone kept of this sale is forgotten (A1)
        forgetSellStart();
        setKeptNote(false);
        setListed(r.data.listing_id);
        setAskBack(null);
        setPressKey(newPressKey());
        // HER PHOTO GOES WITH HER LOT ONLY ON AIAIC'S YES (push 13): sent now, after the lot is listed; its failure is
        // said on her lot with "Try again", never silent
        setListedPhoto(sendsPhoto ? photo : null);
        if (sendsPhoto && photo) void sender.send(r.data.listing_id, photo);
        if (mounted.current) flow.end();
      } else if (r.problem.code === "price_far_from_market" && !confirmed) {
        // AIAIC kept nothing and no key: the SAME press goes again once she says her price is right.
        const range = r.problem.facts?.["range"];
        setAskBack(range && typeof range === "object" && !Array.isArray(range) ? range : {});
      } else if (r.problem.code === "unknown_sell_notice_version") {
        // AIAIC holds other words now: its versions as its refusal names them, said to her above the new words, which she
        // reads before she presses again; AIAIC kept nothing, so her next press is a new one
        const f = r.problem.facts ?? {};
        const version =
          typeof f["sell_notice_version"] === "string" ? f["sell_notice_version"] : "";
        const versions = Array.isArray(f["versions"])
          ? f["versions"].filter((v): v is string => typeof v === "string")
          : [];
        setChangedTo(version ? { version, versions } : { version: "", versions: [] });
        setPressKey(newPressKey());
      } else {
        setRefusal(r.problem);
        if (answerLanded(r)) setPressKey(newPressKey());
        // no answer came: the same press goes again, with its same key (C.10): the button's "Try again", or her yes
        // again while AIAIC's question about her price is still on the screen
        else setRetry(!confirmed);
        // a refusal that names a field opens that field's step again, with AIAIC's words in it (C.3)
        const step = stepOfRefusal(r.problem);
        if (step && mounted.current) void flow.change(step);
      }
    } finally {
      setSending(false);
      onItsWay.current = false;
    }
    if (listedNowOk) await queryClient.invalidateQueries({ queryKey: ["aiaic-mine"] });
  };

  // HER PRESS IS ANSWERED (C.3): the answer is said where she pressed, with the focus on it; no other card opens
  const doneRef = useRef<HTMLDivElement | null>(null);
  const listedNow = useRef(false);
  useEffect(() => {
    if (!listed || !listedNow.current) return;
    listedNow.current = false;
    doneRef.current?.focus();
  }, [listed]);
  // "List another lot": a person's press, so the step it opens takes the focus
  const anotherNow = useRef(false);
  useEffect(() => {
    if (listed || !anotherNow.current) return;
    anotherNow.current = false;
    flow.focusOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listed, flow.open]);

  const districtName = districtList.find((d) => d.key === district)?.name ?? "";
  const talukaRow = talukas.data?.ok
    ? talukas.data.data.talukas.find((r) => r.taluka === taluka)
    : undefined;
  const talukaName = talukaRow
    ? (talukaRow.names && (talukaRow.names as Record<string, string | undefined>)[lang]) ||
      talukaRow.taluka
    : "";
  const whereLine = [talukaName, districtName, t(`aiaic.sell.state.${estate}`)]
    .filter(Boolean)
    .join(", ");
  const cropLabel = cropList.find((c) => c.crop === crop)?.name ?? "";
  const gradeLabel = grade === "none" ? t("aiaic.sell.grade.none") : t(`grade.GRADE_${grade}`);
  const total = qty !== null && price !== null ? Math.round(qty * price * 100) / 100 : null;
  const refusedAt = refusal ? (stepOfRefusal(refusal) ?? "check") : null;
  const problemIn = (id: string) =>
    refusal && refusedAt === id ? <ProblemCard problem={refusal} kept /> : null;

  if (listed) {
    return (
      <div className="space-y-4">
        <div
          ref={doneRef}
          tabIndex={-1}
          className="space-y-3 rounded-3xl border-2 border-primary bg-card p-5 shadow-lg outline-none"
          data-testid="sell-listed"
        >
          <DoneNote testid="sell-done" next={t("aiaic.sell.done")} />
          {/* her lot's picture (push 13): her photo once AIAIC kept it, hers in memory while it is on its way, else the
              crop's sample; what happened to her photo said beside it, never silent */}
          <div className="flex items-start gap-3" data-testid="sell-listed-picture">
            <CropPicture
              crop={crop}
              size="thumb"
              photo={sender.state.kind === "added" ? sender.state.photo : null}
              carried={sender.state.kind === "sending" ? listedPhoto : null}
              priority
              testid="sell-listed-pic"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-base font-semibold text-foreground" data-testid="sell-listed-line">
                {cropLabel} · {qty !== null ? quintalWords(t, qty) : ""} ·{" "}
                {t("aiaic.lots.price", { price: rupees(price) })}
              </p>
              {listedPhoto ? (
                <SendingLine
                  state={sender.state}
                  onRetry={() => void sender.send(listed, listedPhoto)}
                  testid="sell-photo-sending"
                />
              ) : (
                <p className="text-sm text-muted-foreground" data-testid="sell-listed-sample">
                  {t("aiaic.pic.line.sample")}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate({ to: "/orders" })}
              className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground"
            >
              {t("aiaic.sell.see_offers")}
            </button>
            <button
              type="button"
              onClick={() => {
                // another lot from the same place and crop: its quantity and price are asked again
                anotherNow.current = true;
                setQty(null);
                setQtyText("");
                setPrice(null);
                setPriceTouched(false);
                // another lot: no photo of the last one goes with it (she may add one)
                setAdded(null);
                setSkipped(false);
                setListedPhoto(null);
                sender.reset();
                setListed(null);
              }}
              className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-border bg-card px-4 text-base font-bold text-foreground"
              data-testid="sell-another"
            >
              {t("aiaic.sell.another")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const step = (id: string, title: string, summary: string | null, body: ReactNode) => {
    const p = flow.stepProps(id);
    return (
      <Step
        key={id}
        n={p.n}
        total={p.total}
        state={p.state}
        again={p.again}
        flowTitle={p.flowTitle}
        headingRef={p.headingRef}
        onChange={p.onChange}
        title={title}
        summary={summary}
        testid={`sell-step-${id}`}
      >
        {body}
      </Step>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {t("aiaic.sell.title")}
        </h1>
        {data.mine.practice ? <ModeChip kind="practice" /> : null}
      </div>
      {keptNote ? (
        <p
          role="status"
          className="rounded-xl border-2 border-primary bg-card px-3 py-2 text-base font-bold text-foreground"
          data-testid="sell-kept"
        >
          {t("aiaic.sell.kept")}
        </p>
      ) : null}
      <Flow
        flow={flow}
        label={t("aiaic.sell.step.list")}
        testid="sell-flow"
        listTestid="sell-steps"
      >
        {step(
          "where",
          t("aiaic.sell.step.where"),
          whereLine,
          <>
            {problemIn("where")}
            <PlaceBody
              estate={estate}
              onEstate={chooseEstate}
              district={district}
              districts={{
                rows: districtList,
                reading: districts.isPending,
                failed: districts.isError || districts.data?.ok === false,
                onRetry: () => void districts.refetch(),
              }}
              onDistrict={chooseDistrict}
              taluka={taluka}
              onTaluka={setTaluka}
              onDone={() => void flow.finish()}
            />
          </>,
        )}
        {step(
          "crop",
          t("aiaic.sell.step.crop"),
          cropLabel || null,
          <>
            {problemIn("crop")}
            <CropBody
              crops={{
                rows: cropList,
                reading: Boolean(district) && crops.isPending,
                failed: crops.isError || crops.data?.ok === false,
                onRetry: () => void crops.refetch(),
              }}
              firstPage={firstPage}
              chosen={crop}
              onChoose={chooseCrop}
              carried={carriedEntry}
            />
          </>,
        )}
        {step(
          "quantity",
          t("aiaic.sell.step.quantity"),
          qty !== null ? quintalWords(t, qty) : null,
          <>
            {problemIn("quantity")}
            <QuantityBody
              value={qty}
              typed={qtyText}
              onType={setQtyText}
              onChoose={chooseQuantity}
              read={readWords}
              boxRef={flow.stepProps("quantity").boxRef}
            />
          </>,
        )}
        {step(
          "grade",
          t("aiaic.sell.step.grade"),
          gradeLabel,
          <>
            {problemIn("grade")}
            <ChoiceStep<Grade>
              label={t("aiaic.sell.step.grade")}
              choices={(["none", "A", "B", "C"] as const).map((g) => ({
                value: g,
                label: g === "none" ? t("aiaic.sell.grade.none") : t(`grade.GRADE_${g}`),
                testid: `sell-grade-${g}`,
              }))}
              pressed={(g) => grade === g}
              onChoose={chooseGrade}
              testid="sell-grade"
            />
          </>,
        )}
        {step(
          "price",
          t("aiaic.sell.step.price"),
          price !== null ? t("aiaic.lots.price", { price: rupees(price) }) : null,
          <>
            {problemIn("price")}
            <PriceBody
              reading={reference.isPending && !ref}
              failed={!ref && (reference.isError || reference.data?.ok === false)}
              onRetry={() => void reference.refetch()}
              ref_={ref}
              typed={priceText}
              given={!priceTouched}
              qty={qty}
              onType={(text) => {
                setPriceText(text);
                setPriceTouched(true);
              }}
              onDone={givePrice}
              read={readWords}
              boxRef={flow.stepProps("price").boxRef}
            />
            {/* WHERE TO SELL (push 5): AIAIC's mandis worth her trip, for this crop and district, one tap away; her sale
                keeps its six steps */}
            {crop && district ? (
              <Link
                to="/sell-where"
                search={{ state: estate, region: district, crop }}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-primary/40 px-3 text-sm font-bold text-primary hover:bg-muted"
                data-testid="sell-where-link"
              >
                {t("aiaic.sellwhere.link")}
                <ChevronRight aria-hidden className="size-4 shrink-0" />
              </Link>
            ) : null}
          </>,
        )}
        {step(
          "check",
          t("aiaic.sell.step.check"),
          null,
          <>
            <CheckStep
              testid="sell-check"
              parts={[
                {
                  key: "where",
                  label: t("aiaic.sell.district"),
                  value: whereLine,
                  onChange: () => void flow.change("where"),
                },
                {
                  key: "crop",
                  label: t("aiaic.sell.crop"),
                  // her photo or the crop's sample above its name (push 13)
                  value: (
                    <span className="flex flex-col gap-1.5">
                      <CropPicture
                        crop={crop}
                        size="tile"
                        carried={photo}
                        priority
                        className="max-w-[10rem]"
                        testid="sell-check-pic"
                      />
                      <span>{cropLabel}</span>
                    </span>
                  ),
                  onChange: () => void flow.change("crop"),
                },
                {
                  key: "quantity",
                  label: t("aiaic.sell.quantity"),
                  value: qty !== null ? quintalWords(t, qty) : "",
                  onChange: () => void flow.change("quantity"),
                },
                {
                  key: "grade",
                  label: t("aiaic.sell.grade"),
                  value: gradeLabel,
                  onChange: () => void flow.change("grade"),
                },
                {
                  key: "price",
                  label: t("aiaic.sell.price"),
                  value: t("aiaic.lots.price", { price: rupees(price) }),
                  onChange: () => void flow.change("price"),
                },
                { key: "total", label: t("aiaic.sell.total"), value: rupees(total) },
              ]}
              action={t("aiaic.sell.list_named", {
                qty: qty !== null ? quintalWords(t, qty) : "",
                crop: cropLabel,
                price: rupees(price),
              })}
              onPress={() => send(false)}
              pending={sending}
              retry={retry}
              held={
                askBack
                  ? t("aiaic.sell.far.held")
                  : notice.held
                    ? t("aiaic.sell.notice.unknown")
                    : null
              }
            >
              {/* HER PHOTO (push 13): her one choice once while AIAIC offers it, else where her photo goes; with none,
                  "Add your photo" (optional: her sale lists without one) */}
              <div className="space-y-2 px-1" data-testid="sell-photo">
                {photo ? (
                  <PhotoChoiceBlock
                    choice={choice}
                    notice={photoNotice}
                    reading={sharing.isLoading}
                    said={choiceSaid}
                    notNow={notNow}
                    onSaid={() => setChoiceSaid("yes")}
                    onNotNow={() => {
                      keepNotNow(who);
                      setNotNow(true);
                      setChoiceSaid("not_now");
                    }}
                    onDontAdd={() => {
                      setSkipped(true);
                      setAdded(null);
                      dropCarriedPhoto();
                    }}
                  />
                ) : (
                  <>
                    {skipped ? (
                      <p
                        className="text-sm font-semibold text-foreground"
                        data-testid="sell-photo-left-off"
                      >
                        {t("aiaic.pic.dont_add_done")}
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground" data-testid="sell-photo-lead">
                        {t("aiaic.pic.add_lead")}
                      </p>
                    )}
                    <AddPhoto
                      testid="sell-photo-add"
                      label={t("aiaic.pic.add")}
                      onPhoto={(p) => {
                        setAdded(p);
                        setSkipped(false);
                      }}
                    />
                  </>
                )}
              </div>
              {changedTo ? (
                <p
                  role="status"
                  className="px-1 text-sm font-bold text-foreground"
                  data-testid="sell-notice-changed"
                >
                  {t("aiaic.sell.notice.changed")}
                </p>
              ) : null}
              {notice.held ? null : (
                <p
                  className="px-1 text-xs text-muted-foreground"
                  data-testid="sell-notice"
                  data-version={notice.version ?? ""}
                >
                  {notice.version
                    ? t(`aiaic.sell.notice.${notice.version}`)
                    : t("aiaic.sell.consent")}
                </p>
              )}
              {problemIn("check")}
              {askBack ? (
                <div
                  role="alertdialog"
                  className="space-y-3 rounded-3xl border-2 border-warning bg-warning-soft p-4 text-foreground"
                  data-testid="sell-far"
                >
                  <p className="text-base font-bold">
                    {t("aiaic.sell.far.ask", {
                      price: rupees(price),
                      day: dayOf(String(askBack["price_day"] ?? "")),
                      low: rupees(Number(askBack["lowest_per_q"])),
                      high: rupees(Number(askBack["highest_per_q"])),
                    })}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      aria-disabled={sending ? "true" : undefined}
                      onClick={() => {
                        if (!sending) void send(true);
                      }}
                      className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-primary px-4 font-bold text-primary-foreground"
                      data-testid="sell-far-yes"
                    >
                      {t("aiaic.sell.far.yes", { price: rupees(price) })}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAskBack(null);
                        void flow.change("price");
                      }}
                      className="flex min-h-12 flex-1 items-center justify-center rounded-xl border-2 border-border bg-card px-4 font-bold"
                      data-testid="sell-far-change"
                    >
                      {t("aiaic.sell.far.change")}
                    </button>
                  </div>
                </div>
              ) : null}
            </CheckStep>
            {crop && district && qty !== null ? (
              <div>
                <button
                  type="button"
                  onClick={() => setShowTransport((v) => !v)}
                  aria-expanded={showTransport}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-primary"
                >
                  {showTransport ? (
                    <ChevronUp className="size-4" aria-hidden />
                  ) : (
                    <ChevronDown className="size-4" aria-hidden />
                  )}
                  {t("aiaic.transport.title")}
                </button>
                {showTransport ? (
                  <TransportCostCard
                    className="mt-2"
                    crop={crop}
                    cropLabel={cropLabel}
                    quantityQ={qty}
                    fromState={estate}
                    fromDistrict={district}
                    fromTaluka={taluka || null}
                  />
                ) : null}
              </div>
            ) : null}
          </>,
        )}
      </Flow>
      {flow.open === null ? (
        <p
          role="status"
          className="text-base font-semibold text-muted-foreground"
          data-testid="sell-settling"
        >
          {t("aiaic.store.step.settling")}
        </p>
      ) : null}
    </div>
  );
}

/** A list a step reads from AIAIC, as the step needs it: reading, failed and empty are each said in words. */
type ListRead<T> = { rows: readonly T[]; reading: boolean; failed: boolean; onRetry: () => void };

/** What a list says instead of its choices: reading, failed (with Try again) or empty. Nothing to say: `null`. */
function ListLine<T>({
  read,
  reading,
  failed,
  empty,
  testid,
}: {
  read: ListRead<T>;
  reading: string;
  failed: string;
  empty: string;
  testid: string;
}) {
  const { t } = useI18n();
  if (read.reading)
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-base font-semibold text-muted-foreground"
        data-testid={`${testid}-reading`}
      >
        <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-primary" />
        {reading}
      </p>
    );
  if (read.failed)
    return (
      <div
        role="alert"
        className="space-y-2 rounded-2xl border-2 border-destructive/60 bg-danger-soft p-3"
        data-testid={`${testid}-failed`}
      >
        <p className="text-base font-bold text-foreground">{failed}</p>
        <button
          type="button"
          onClick={read.onRetry}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-destructive px-4 text-sm font-bold text-destructive-foreground"
        >
          <RefreshCw aria-hidden className="size-4" />
          {t("aiaic.retry")}
        </button>
      </div>
    );
  if (read.rows.length === 0)
    return (
      <p className="text-base font-semibold text-foreground" data-testid={`${testid}-empty`}>
        {empty}
      </p>
    );
  return null;
}

/**
 * Step 1, where: her state (two buttons), her district from AIAIC's list (a drop-down: the list is long), her taluka (for
 * the trip's distance). Choosing changes nothing else on the page; Continue finishes the step, and pressed with no
 * district it says so beside the list, with the focus on it (never greyed). Its controls are its own, so it checks
 * itself on that press as the kit's `ChoiceList` does.
 */
function PlaceBody({
  estate,
  onEstate,
  district,
  districts,
  onDistrict,
  taluka,
  onTaluka,
  onDone,
}: {
  estate: Estate;
  onEstate: (e: Estate) => void;
  district: string;
  districts: ListRead<DistrictItem>;
  onDistrict: (key: string) => void;
  taluka: string;
  onTaluka: (taluka: string) => void;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const id = useId();
  const flow = useContext(FlowContext);
  const leave = flow ? flow.leave : (fn: () => void) => fn();
  const [missing, setMissing] = useState(false);
  const list = useRef<HTMLSelectElement | null>(null);
  const go = () => {
    if (district) {
      void leave(onDone);
      return;
    }
    setMissing(true);
    list.current?.focus();
  };
  return (
    <>
      <div
        role="group"
        aria-label={t("aiaic.sell.state")}
        className="grid grid-cols-1 gap-2 min-[350px]:grid-cols-2"
        data-testid="sell-state"
      >
        {(["mh", "mp"] as const).map((e) => (
          <ChoiceButton
            key={e}
            label={t(`aiaic.sell.state.${e}`)}
            pressed={estate === e}
            onClick={() => onEstate(e)}
            testid={`sell-state-${e}`}
          />
        ))}
      </div>
      <label htmlFor={id} className="block text-lg font-bold text-foreground">
        {t("aiaic.sell.district")}
      </label>
      {missing ? (
        <FieldError id={`${id}-error`} testid="sell-district-error">
          {t("aiaic.kit.choose_one")}
        </FieldError>
      ) : null}
      <ListLine
        read={districts}
        reading={t("aiaic.store.where.reading")}
        failed={t("aiaic.store.where.failed")}
        empty={t("aiaic.store.where.empty")}
        testid="sell-districts"
      />
      <select
        id={id}
        ref={list}
        value={district}
        aria-describedby={missing ? `${id}-error` : undefined}
        aria-invalid={missing ? "true" : undefined}
        onChange={(e) => {
          setMissing(false);
          onDistrict(e.target.value);
        }}
        className={SELECT}
        data-testid="sell-district"
      >
        {district ? null : <option value="">{t("aiaic.choose")}</option>}
        {districts.rows.map((d) => (
          <option key={d.key} value={d.key}>
            {d.name}
          </option>
        ))}
      </select>
      {district ? (
        <TalukaSelect
          state={estate}
          district={district}
          value={taluka}
          onChange={onTaluka}
          selectClassName={SELECT}
        />
      ) : null}
      <ContinueButton onClick={go} testid="sell-where-continue" />
    </>
  );
}

/** Step 2, the crop: her district's crops as buttons, AIAIC's first page first. A tap finishes the step. */
function CropBody({
  crops,
  firstPage,
  chosen,
  onChoose,
  carried = null,
}: {
  crops: ListRead<CropItem>;
  firstPage: readonly string[];
  chosen: string;
  onChoose: (crop: string) => void;
  /** her carried photo and the crop it is of (push 13): drawn on that crop's button */
  carried?: { crop: string; photo: string } | null;
}) {
  const { t } = useI18n();
  const [all, setAll] = useState(false);
  const { first, more } = cropsOffered(crops.rows, firstPage, chosen);
  const shown = all ? [...first, ...more] : first;
  // each crop's picture on its button (push 13): her carried photo on the crop she confirmed, else the crop's sample,
  // else "No picture held"; none drawn while AIAIC's pictures are not read (the buttons as before)
  const pics = useCropPictures();
  const photoOf = (crop: string) => (carried && carried.crop === crop ? carried.photo : null);
  const samples = shown.some(
    (c) => shownWith(pics, c.crop, { carried: photoOf(c.crop) }).kind === "sample",
  );
  return (
    <>
      <ListLine
        read={crops}
        reading={t("aiaic.store.crop.reading")}
        failed={t("aiaic.store.crop.failed")}
        empty={t("aiaic.store.crop.empty")}
        testid="sell-crops"
      />
      {samples ? <SampleLegend testid="sell-crops-legend" /> : null}
      {shown.length ? (
        <ChoiceStep
          label={t("aiaic.sell.crop")}
          choices={shown.map((c, i) => ({
            value: c.crop,
            label: c.name,
            testid: `sell-crop-${c.crop}`,
            ...(shownWith(pics, c.crop, { carried: photoOf(c.crop) }).kind !== "nothing"
              ? {
                  picture: (
                    <CropPicture
                      crop={c.crop}
                      size="tile"
                      carried={photoOf(c.crop)}
                      priority={i < 4}
                      testid={`sell-crop-${c.crop}-pic`}
                    />
                  ),
                }
              : {}),
          }))}
          pressed={(c) => c === chosen}
          onChoose={onChoose}
          testid="sell-crops"
          className="grid grid-cols-1 gap-2 min-[350px]:grid-cols-2 sm:grid-cols-3"
        />
      ) : null}
      {more.length ? (
        <button
          type="button"
          onClick={() => setAll((a) => !a)}
          aria-expanded={all}
          className="flex min-h-12 w-full items-center justify-center rounded-2xl border-2 border-border bg-background px-4 text-base font-bold text-foreground hover:bg-muted"
          data-testid="sell-crops-more"
        >
          {all ? t("aiaic.store.crop.less") : t("aiaic.store.crop.more", { n: more.length })}
        </button>
      ) : null}
    </>
  );
}

/** Step 3, how much: the quantities as chips (one tap finishes the step); Other opens one box, with the cursor in it. */
function QuantityBody({
  value,
  typed,
  onType,
  onChoose,
  read,
  boxRef,
}: {
  value: number | null;
  typed: string;
  onType: (text: string) => void;
  onChoose: (q: number) => void;
  read: CrisisRead;
  boxRef: (el: HTMLElement | null) => void;
}) {
  const { t } = useI18n();
  const flow = useContext(FlowContext);
  const leave = flow ? flow.leave : (fn: () => void) => fn();
  const onChip = value !== null && (QUANTITY_CHOICES as readonly number[]).includes(value);
  const [other, setOther] = useState(value !== null && !onChip);
  const box = useRef<HTMLElement | null>(null);
  const opening = useRef(false);
  useEffect(() => {
    if (!opening.current) return;
    opening.current = false;
    box.current?.focus(); // a press on Other: the cursor goes into its box, and a phone opens its keypad
  }, [other]);
  return (
    <>
      <ChoiceStep<number>
        label={t("aiaic.sell.step.quantity")}
        choices={QUANTITY_CHOICES.map((n) => ({
          value: n,
          label: quintalWords(t, n),
          testid: `sell-qty-${n}`,
        }))}
        pressed={(n) => value === n}
        onChoose={onChoose}
        testid="sell-qty"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        <ChoiceButton
          label={t("aiaic.store.qty.other")}
          pressed={other}
          onClick={() => {
            if (other) void leave(() => setOther(false));
            else {
              opening.current = true;
              setOther(true);
            }
          }}
          testid="sell-qty-other"
        />
      </ChoiceStep>
      {other ? (
        <BoxStep
          testid="sell-qty-box"
          boxes={[
            {
              name: "quintals",
              label: t("aiaic.sell.quantity.other"),
              value: typed,
              inputMode: "decimal",
              check: (text) => (quantityOf(text) === null ? "aiaic.store.qty.range" : null),
              testid: "sell-qty-typed",
              errorTestid: "sell-qty-range",
            },
          ]}
          read={read}
          readAfterPause
          boxRef={(el) => {
            box.current = el;
            boxRef(el);
          }}
          onType={(_, text) => onType(text)}
          continueLabel={t("aiaic.store.qty.use")}
          continueTestid="sell-qty-use"
          onDone={(v) => {
            const q = quantityOf(v["quintals"] ?? "");
            if (q !== null) onChoose(q);
          }}
        />
      ) : null}
    </>
  );
}

/**
 * Step 5, her price: her district's mandi prices first (AIAIC's lowest, middle and highest, its source and its day, with
 * her price marked among them), then her box, filled from their middle (AIAIC's suggestion), and the sale's total. While
 * AIAIC's prices are read the step says so; a read that failed says that, with Try again (never as "none held"); none
 * held, it says that; either way the box starts empty.
 *
 * THE PAGE SAYS WHAT HER BOX HOLDS (R2-4's VAP404-1): `typed` is what the box holds (the kit's box takes a value given
 * later until she types, and her typing comes back through `onType`). Her marker and the total are drawn at it, never at
 * the suggestion beside it, and "Filled in from the middle of this district's mandi prices" is said only while the box
 * holds that filled suggestion: not once she has typed, and not over a box AIAIC filled nothing into.
 */
function PriceBody({
  reading,
  failed,
  onRetry,
  ref_,
  typed,
  given,
  qty,
  onType,
  onDone,
  read,
  boxRef,
}: {
  reading: boolean;
  failed: boolean;
  onRetry: () => void;
  ref_: ReferencePrice | null;
  typed: string;
  given: boolean;
  qty: number | null;
  onType: (text: string) => void;
  onDone: (text: string) => void;
  read: CrisisRead;
  boxRef: (el: HTMLElement | null) => void;
}) {
  const { t } = useI18n();
  if (reading)
    return (
      <p
        role="status"
        className="text-sm font-semibold text-muted-foreground"
        data-testid="sell-price-reading"
      >
        {t("aiaic.sell.price.reading")}
      </p>
    );
  const yours = priceOf(typed);
  const filled = Boolean(ref_?.held) && given && typed !== "" && typed === suggestedText(ref_);
  return (
    <>
      {ref_?.held ? (
        <PriceBar ref_={ref_} yours={yours} />
      ) : failed ? (
        <div
          role="alert"
          className="space-y-2 rounded-2xl border-2 border-destructive/60 bg-danger-soft p-3"
          data-testid="sell-price-failed"
        >
          <p className="text-base font-bold text-foreground">{t("aiaic.sell.price.failed")}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-destructive px-4 text-sm font-bold text-destructive-foreground"
          >
            <RefreshCw aria-hidden className="size-4" />
            {t("aiaic.retry")}
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground" data-testid="sell-price-none">
          {t("aiaic.sell.price.none")}
        </p>
      )}
      <BoxStep
        testid="sell-price-box"
        boxes={[
          {
            name: "price",
            label: t("aiaic.sell.price"),
            ...(filled ? { hint: t("aiaic.sell.price.hint") } : {}),
            value: typed,
            given,
            inputMode: "decimal",
            check: (text) => (priceOf(text) === null ? "aiaic.sell.price.range" : null),
            testid: "sell-price-typed",
            errorTestid: "sell-price-error",
          },
        ]}
        read={read}
        readAfterPause
        boxRef={boxRef}
        onType={(_, text) => onType(text)}
        continueLabel={t("aiaic.sell.price.use")}
        continueTestid="sell-price-use"
        onDone={(v) => onDone(v["price"] ?? "")}
      >
        <div
          className="flex items-baseline justify-between rounded-2xl bg-secondary p-3"
          data-testid="sell-total"
        >
          <span className="text-sm font-semibold text-muted-foreground">
            {t("aiaic.sell.total")}
          </span>
          <span className="text-2xl font-black text-foreground">
            {qty !== null && yours !== null ? rupees(Math.round(qty * yours * 100) / 100) : "—"}
          </span>
        </div>
      </BoxStep>
    </>
  );
}

/** Her district's mandi prices on one line: lowest, middle, highest, and where her price sits. */
function PriceBar({ ref_, yours }: { ref_: ReferencePrice; yours: number | null }) {
  const { t } = useI18n();
  const low = ref_.lowest_per_q ?? null;
  const high = ref_.highest_per_q ?? null;
  const mid = ref_.middle_of_all_per_q ?? null;
  if (low === null || high === null) return null;
  const lo = Math.min(low, yours ?? low) * 0.9;
  const hi = Math.max(high, yours ?? high) * 1.1;
  const at = (v: number) => `${((v - lo) / Math.max(hi - lo, 1)) * 100}%`;
  const source = ref_.source_name ?? "Agmarknet";
  const day = dayOf(ref_.price_day ?? "");
  return (
    <div className="space-y-1.5" data-testid="sell-price-range">
      <div className="relative h-10">
        <div className="absolute inset-x-0 top-4 h-2 rounded-full bg-muted" />
        <div
          className="absolute top-4 h-2 rounded-full bg-primary/40"
          style={{ left: at(low), width: `calc(${at(high)} - ${at(low)})` }}
        />
        {mid !== null ? (
          <div className="absolute top-2.5 h-5 w-1 rounded bg-primary" style={{ left: at(mid) }} />
        ) : null}
        {yours !== null ? (
          <div
            className={cn(
              "absolute top-1 size-4 -translate-x-1/2 rounded-full border-2 border-card",
              yours < low * 0.5 || yours > high * 2 ? "bg-destructive" : "bg-foreground",
            )}
            style={{ left: at(yours) }}
            title={t("aiaic.sell.price.yours")}
            data-testid="sell-price-yours"
          />
        ) : null}
      </div>
      <div className="flex justify-between text-[11px] font-semibold text-muted-foreground">
        <span data-testid="sell-price-low">
          {t("aiaic.sell.price.low")} {rupees(low)}
        </span>
        {mid !== null ? (
          <span className="text-primary" data-testid="sell-price-middle">
            {t("aiaic.sell.price.middle")} {rupees(mid)}
          </span>
        ) : null}
        <span data-testid="sell-price-high">
          {t("aiaic.sell.price.high")} {rupees(high)}
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground" data-testid="sell-price-source">
        {/* a count of mandis AIAIC did not send is not said (never 0) */}
        {typeof ref_.mandis_reporting === "number"
          ? t("aiaic.sell.price.source", { n: ref_.mandis_reporting, source, day })
          : t("aiaic.sell.price.source_no_n", { source, day })}
      </p>
    </div>
  );
}
