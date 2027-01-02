/**
 * HER TRIP ON HER SALE'S PAGE (29 Nov 2026; lane A2b, item 1: her transport steps; AIAIC's DESIGN 2i, 2n.2, 2n.5,
 * 2n.6, 2n.13; its routes 20, 21, 22 and 31; the pages lane W-T2 built on the same routes are the pattern).
 *
 * ON AN ORDER SHE DELIVERS (its terms), OPEN, WITH NO LIVE TRIP: "Ask AIAIC for transport", one decision a screen (the
 * day she wants it, then a check step and one press). Before her press the check says what DESIGN has her read before she
 * asks: AIAIC's estimate is not a quote, the price is for a vehicle of her own (2n.4, G-11) and AIAIC does not insure
 * produce (2n.12, the owner's Q33 default). AIAIC's answer is said: her trip, the one she asked already, or the buyer's
 * trip on that order (its stage and day only).
 *
 * HER TRIP'S CARD, EVERY LINE FROM AIAIC'S ANSWER (`aiaic-her-trip.ts`): its stage as AIAIC's sign and words, then ONE
 * LINE OF WHAT HAPPENS NOW (lane AD's rule), the price (AIAIC's confirmed price, or its estimate, never a quote) and, as
 * DESIGN has her read them BEFORE PAY (29 Nov 2026, the check's A2b-01): what the price covers (2n.4), what AIAIC holds
 * for her on that sale and what would be left after the trip (2n.13, when AIAIC sends them), the payment's state (lane
 * AD's money rule) and the day and place AIAIC's staff agreed; the warnings to read before she pays or hands over; and
 * what she can press:
 *   - "PAY" only while AIAIC says she can (`pay_possible`): its open link (its own page at Cashfree, TEST said on a test
 *     link), else her press, which makes her link. A REAL trip asks her phone after AIAIC's one sentence in her language,
 *     her phone typed once, in memory only (never in the address, this phone's storage or the page's cache), and no phone
 *     box at all when that sentence did not arrive; a PRACTICE trip asks none. Else AIAIC's reason in her words
 *     (`why_not_pay`), and nothing once paid but the payment's state;
 *   - "I HANDED IT OVER" at the pickup, once the trip is paid (her word confirms the pickup; AIAIC keeps it once);
 *   - "CALL IT OFF" before the pickup, by the stage alone (after the transporter's yes AIAIC's team decides it).
 * Only explanations are behind one closed "Why?": AIAIC's estimate's range, why it gives none, the transporter, the
 * other notes (the insurance line and "a vehicle of your own" said on her ask), the quantity.
 *
 * NO RULE HERE KEEPS HER WORDS FROM THE CRISIS READER: the one box (a real trip's phone) is read by AIAIC's crisis reader
 * on its Continue (the kit's `BoxStep`), and every press goes through `usePress`, which raises AIAIC's crisis card.
 */
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Ban,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  ExternalLink,
  Handshake,
  PackageCheck,
  Route,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";

import {
  askOffered,
  callOffOffered,
  doLine,
  handOverOffered,
  indiaDay,
  lotTripLive,
  lotWordOffered,
  payShown,
  tripMoneyTaken,
  tripOfOrder,
  tripWordsOr as wordsOr,
  TRIP_CALL_OFF_REASONS,
  TRIP_NOTES_SHOWN,
  type HerTrip,
  type PhoneNotice,
  type TripCallOffReason,
  type TripLink,
  type TripPlace,
} from "@/lib/aiaic-her-trip";
import { usePress, useRaiseCrisis } from "@/lib/aiaic-crisis";
import { estateOf } from "@/lib/aiaic-trip";
import { useScanBeforeRefusing } from "@/lib/aiaic-scan";
import {
  answerLanded,
  cropName,
  dayOf,
  districtName,
  lostCallCode,
  newPressKey,
  problem,
  quintalWords,
  rupees,
  type AiaicListing,
  type AiaicOrder,
  type AiaicProblem,
  type MineForScreen,
} from "@/lib/aiaic-trade";
import {
  askMyLotTrip,
  askMyTrip,
  callOffMyTrip,
  getLotWarehouses,
  getNearbyMandis,
  payMyTrip,
  sayHandedOver,
  sayOfMyLotTrip,
} from "@/lib/aiaic-trade.functions";
import { useI18n } from "@/lib/i18n";

import { ModeChip, NotRefreshedLine, ProblemCard } from "./AiaicBits";
import { CropPicture } from "./CropPicture";
import {
  BoxStep,
  CheckStep,
  ChoiceList,
  ChoiceStep,
  DoneNote,
  Flow,
  Step,
  type CrisisRead,
} from "./kit/StepFlow";
import { readForCrisis, useStepFlow } from "./kit/useStepFlow";

type Words = (key: string, vars?: Record<string, string | number>) => string;
type Lang = "en" | "mr" | "hi";

//: AIAIC'S SIGN FOR EACH STAGE (`trips.SIGNS`), one icon each, always beside the stage's words (never by colour alone)
const SIGN_ICON = {
  pause: Ban,
  triangle: TriangleAlert,
  box_with_a_tick: PackageCheck,
  road: Route,
  truck: Truck,
  handshake: Handshake,
  tick_in_a_circle: CircleCheck,
  clipboard: ClipboardList,
} as const;

/** A trip's place in her language: a mandi's, a warehouse's or a collection point's own name as a name, else its
 *  district by AIAIC's words for it (the trip's own, else the names her sale page read). */
function placeWords(p: TripPlace, lang: Lang, names: Record<string, string>): string {
  if (p.name && ["mandi", "warehouse", "collection_point"].includes(p.kind ?? "")) return p.name;
  const own = p.names ? (p.names[lang] ?? p.names.en) : null;
  return own ?? districtName(names, p.district) ?? p.district ?? "—";
}

/** A trip's route in her words (the check's A3C-10, 3 Dec 2026): a mandi's or a warehouse's own name is the English AIAIC
 *  and WDRA send (AIAIC sends no other), so it is marked as English and never translated: her phone's speech and a screen
 *  reader then read it as English, never as her language. Her sentence is drawn with its {from} and {to} left in place,
 *  then each place is put where it stands in her language's order. */
function RouteLine({
  trip,
  lang,
  names,
}: {
  trip: HerTrip;
  lang: Lang;
  names: Record<string, string>;
}) {
  const { t } = useI18n();
  const shown = (p: TripPlace) => {
    const words = placeWords(p, lang, names);
    return p.name && (p.kind === "mandi" || p.kind === "warehouse") ? (
      <span data-name="" lang="en" translate="no">
        {words}
      </span>
    ) : (
      words
    );
  };
  const line = t("aiaic.trip.route", { day: dayOf(trip.wanted_on) });
  return (
    <>
      {line.split(/(\{from\}|\{to\})/).map((part, i) => (
        <Fragment key={i}>
          {part === "{from}" ? shown(trip.from) : part === "{to}" ? shown(trip.to) : part}
        </Fragment>
      ))}
    </>
  );
}

/** What AIAIC's confirmed price covers, in her words (DESIGN 2n.4: loading, tolls, from where), each part by its code
 *  and a plain line for a code this app has no words for. */
function coversWords(t: Words, covers: NonNullable<HerTrip["covers"]>): string {
  return [
    wordsOr(t, `aiaic.trip.covers.loading.${covers.loading}`, "aiaic.trip.covers.other"),
    wordsOr(t, `aiaic.trip.covers.tolls.${covers.tolls}`, "aiaic.trip.covers.other"),
    t("aiaic.trip.covers.from", {
      point: wordsOr(t, `aiaic.trip.point.${covers.from_point}`, "aiaic.trip.point.other"),
    }),
  ].join(" · ");
}

/** A refusal of a trip press in her words when this app holds them for its code; else the card of every refusal (which
 *  also raises AIAIC's crisis card to the page). */
function TripRefusal({ problem, testid }: { problem: AiaicProblem; testid: string }) {
  const { t } = useI18n();
  const key = `aiaic.trip.refused.${problem.code}`;
  const said = t(key);
  if (problem.crisis || said === key) return <ProblemCard problem={problem} />;
  return (
    <p
      role="alert"
      className="rounded-xl border-2 border-destructive/40 bg-danger-soft p-3 text-base font-bold text-destructive"
      data-testid={testid}
      data-code={problem.code}
    >
      {said}
    </p>
  );
}

/** One key per press, kept until AIAIC's answer lands (a lost answer sends the same press again with it). */
function usePressKey() {
  const key = useRef<string>(newPressKey());
  return {
    now: () => key.current,
    after: (r: Parameters<typeof answerLanded>[0]) => {
      if (answerLanded(r)) key.current = newPressKey();
    },
  };
}

/** The page's crisis reader for a box (`readForCrisis` over the page's own scan; a crisis raises AIAIC's card). */
function useCrisisRead(lang: Lang): CrisisRead {
  const scan = useScanBeforeRefusing();
  const raise = useRaiseCrisis();
  useEffect(() => {
    if (scan.inCrisis) raise?.(problem("crisis", { crisis: scan.crisis }));
  }, [scan.inCrisis, scan.crisis, raise]);
  const now = useRef(scan);
  now.current = scan;
  return useCallback<CrisisRead>((words) => readForCrisis(now.current, words, lang), [lang]);
}

// ================================================================================================ her sale's trip

/** Her trip on her sale's page: its card, and her ask where AIAIC takes one. Nothing when the order is not hers to
 *  ask for and she has no trip on it (an order the buyer collects: her ways' tile says so). */
export function SaleTrip({ order, data }: { order: AiaicOrder; data: MineForScreen }) {
  const { t } = useI18n();
  const trips = data.mine.trips ?? [];
  const trip = tripOfOrder(trips, order.order_id);
  const canAsk = askOffered(order, trips);
  const [asking, setAsking] = useState(false);
  if (!trip && !canAsk) return null;
  const crop = cropName(data.cropNames, order.crop);
  return (
    <section
      className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="aiaic-sale-trip"
      aria-labelledby={`aiaic-trip-title-${order.order_id}`}
    >
      {/* the load's picture beside the trip's title (push 13): her photo of its lot where AIAIC says so, else the sample */}
      <div className="flex items-center justify-between gap-3">
        <h2
          id={`aiaic-trip-title-${order.order_id}`}
          className="flex items-center gap-2 text-lg font-extrabold text-foreground"
        >
          <Truck className="size-5" aria-hidden />
          {t("aiaic.trip.title")}
        </h2>
        <CropPicture crop={order.crop} size="thumb" photo={order.photo ?? null} testid="trip-pic" />
      </div>
      {trip ? <TripCard trip={trip} names={data.districtNames} /> : null}
      {canAsk ? (
        asking ? (
          <TripAsk order={order} crop={crop} onClose={() => setAsking(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground"
            data-testid="aiaic-trip-ask-open"
          >
            {t("aiaic.trip.ask.open")}
          </button>
        )
      ) : null}
    </section>
  );
}

// ================================================================================================ her trip's card

export function TripCard({ trip, names }: { trip: HerTrip; names: Record<string, string> }) {
  const { t, lang } = useI18n();
  const l: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const line = doLine(trip);
  const pay = payShown(trip);
  const sign = (trip.stage.sign ?? "clipboard") as keyof typeof SIGN_ICON;
  const Icon = SIGN_ICON[sign] ?? ClipboardList;
  const [off, setOff] = useState(false);
  const shownNotes = trip.notes.filter((n) =>
    (TRIP_NOTES_SHOWN as readonly string[]).includes(n.code),
  );
  const m = trip.her_money;
  return (
    <div
      className="space-y-3"
      data-testid="aiaic-trip"
      data-trip={trip.trip_id}
      data-stage={trip.stage.code}
      data-waiting-on={trip.stage.waiting_on ?? ""}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-primary/40 bg-primary/10 px-3 py-1 text-sm font-extrabold text-foreground"
          data-testid="aiaic-trip-stage"
          data-sign={sign}
        >
          <Icon className="size-4" aria-hidden />
          {wordsOr(t, `aiaic.trip.stage.${trip.stage.code}`, "aiaic.trip.stage.other")}
        </span>
        {trip.synthetic ? <ModeChip kind="practice" /> : null}
      </div>
      <p className="text-base font-extrabold text-foreground" data-testid="aiaic-trip-do">
        {t(line.key, line.values)}
      </p>
      <p className="text-sm font-semibold text-muted-foreground" data-testid="aiaic-trip-route">
        <RouteLine trip={trip} lang={l} names={names} />
      </p>
      {trip.price_inr !== null ? (
        <p className="text-xl font-black text-primary" data-testid="aiaic-trip-price">
          {t("aiaic.trip.price", { price: rupees(trip.price_inr) })}
        </p>
      ) : trip.estimate && trip.estimate.low_rs !== null && trip.estimate.high_rs !== null ? (
        <p className="text-base font-bold text-foreground" data-testid="aiaic-trip-estimate">
          {t("aiaic.trip.estimate", {
            low: rupees(trip.estimate.low_rs),
            high: rupees(trip.estimate.high_rs),
          })}
        </p>
      ) : null}
      {/* WHAT SHE READS BEFORE PAY, ON THE CARD (29 Nov 2026, the check's A2b-01; DESIGN 2n.4, 2n.13, lane AD's money
          rule): what the price covers, her money beside it as facts, the payment's state, the day and place agreed */}
      {trip.covers ? (
        <p className="text-sm font-bold text-foreground" data-testid="aiaic-trip-covers">
          {coversWords(t, trip.covers)}
        </p>
      ) : null}
      {m && (m.holds_inr !== null || m.left_inr !== null) ? (
        <p className="text-sm font-semibold text-foreground" data-testid="aiaic-trip-money">
          {m.holds_inr !== null ? (
            <span data-testid="aiaic-trip-money-holds">
              {t("aiaic.trip.money.holds", { rs: rupees(m.holds_inr) })}
            </span>
          ) : null}
          {m.holds_inr !== null && m.left_inr !== null ? " " : null}
          {m.left_inr !== null ? (
            <span data-testid="aiaic-trip-money-left">
              {t("aiaic.trip.money.left", { rs: rupees(m.left_inr) })}
            </span>
          ) : null}
        </p>
      ) : null}
      <p
        className="text-sm font-semibold text-foreground"
        data-testid="aiaic-trip-payment-state"
        data-state={trip.payment.state}
      >
        {wordsOr(t, `aiaic.trip.payment.${trip.payment.state}`, "aiaic.trip.payment.other")}
      </p>
      {trip.arranged ? (
        <p className="text-sm font-bold text-foreground" data-testid="aiaic-trip-arranged">
          {t(trip.arranged.practice ? "aiaic.trip.arranged_practice" : "aiaic.trip.arranged", {
            day: dayOf(trip.arranged.day),
            point: wordsOr(t, `aiaic.trip.point.${trip.arranged.point}`, "aiaic.trip.point.other"),
          })}
        </p>
      ) : null}
      {shownNotes.length ? (
        <ul className="space-y-1" data-testid="aiaic-trip-warnings">
          {shownNotes.map((n) => (
            <li
              key={n.code}
              className="rounded-xl border-2 border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-bold text-foreground"
              data-note={n.code}
            >
              {wordsOr(
                t,
                `aiaic.trip.note.${n.code}`,
                "aiaic.trip.note.other",
                n.values as Record<string, string | number>,
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {pay.kind === "link" ? <PayAtCashfree link={pay.link} testid="aiaic-trip-pay-link" /> : null}
      {pay.kind === "press" ? (
        <TripPay trip={trip} amount={pay.amount} phone={pay.phone} notice={pay.notice} />
      ) : null}
      {pay.kind === "none" && pay.why ? (
        <p
          className="text-sm font-semibold text-foreground"
          data-testid="aiaic-trip-why-not-pay"
          data-code={pay.why}
        >
          {wordsOr(t, `aiaic.trip.why_not.${pay.why}`, "aiaic.trip.why_not.other")}
        </p>
      ) : null}
      {handOverOffered(trip) ? <TripHandedOver trip={trip} /> : null}
      {lotWordOffered(trip) ? <TripLotWord trip={trip} /> : null}
      {callOffOffered(trip) ? (
        off ? (
          <TripCallOff trip={trip} onClose={() => setOff(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setOff(true)}
            className="min-h-12 rounded-xl border-2 border-border bg-card px-4 text-base font-bold text-foreground"
            data-testid="aiaic-trip-off-open"
          >
            {t("aiaic.trip.off.open")}
          </button>
        )
      ) : null}
      <TripWhy trip={trip} names={names} />
    </div>
  );
}

/** Her open link: its own page at Cashfree (a new tab), its amount, TEST on a test link, and its last day. */
function PayAtCashfree({ link, testid }: { link: TripLink; testid: string }) {
  const { t } = useI18n();
  return (
    <div className="space-y-1" data-testid={testid}>
      <a
        href={link.short_url}
        target="_blank"
        rel="noreferrer noopener"
        className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground"
        data-testid={`${testid}-open`}
      >
        <ExternalLink className="size-5" aria-hidden />
        {t("aiaic.trip.pay.link", { amount: rupees(link.amount_inr) })}
      </a>
      {link.test_mode ? (
        <p
          className="inline-block rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900"
          data-testid={`${testid}-test`}
        >
          {t("aiaic.money.test")}
        </p>
      ) : null}
      {link.expire_by ? (
        <p className="text-sm font-semibold text-muted-foreground" data-testid={`${testid}-until`}>
          {t("aiaic.trip.pay.until", { day: dayOf(link.expire_by) })}
        </p>
      ) : null}
    </div>
  );
}

/** The explanations, behind one closed "Why?" (what she reads before Pay is on the card). */
function TripWhy({ trip, names }: { trip: HerTrip; names: Record<string, string> }) {
  const { t } = useI18n();
  const rest = trip.notes.filter((n) => !(TRIP_NOTES_SHOWN as readonly string[]).includes(n.code));
  return (
    <details className="group rounded-2xl border-2 border-border" data-testid="aiaic-trip-why">
      <summary
        className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-3 text-base font-bold text-foreground"
        data-testid="aiaic-trip-why-open"
      >
        {t("aiaic.kit.why")}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 transition-transform group-open:rotate-180"
          data-testid="aiaic-trip-why-sign"
        />
      </summary>
      <div className="space-y-1.5 px-3 pb-3 text-sm text-foreground">
        {trip.estimate && trip.estimate.low_rs !== null && trip.estimate.high_rs !== null ? (
          <p data-testid="aiaic-trip-why-estimate">
            {t("aiaic.trip.estimate", {
              low: rupees(trip.estimate.low_rs),
              high: rupees(trip.estimate.high_rs),
            })}
          </p>
        ) : trip.estimate_why_not ? (
          <p data-testid="aiaic-trip-no-estimate" data-code={trip.estimate_why_not}>
            {wordsOr(
              t,
              `aiaic.trip.no_estimate.${trip.estimate_why_not}`,
              "aiaic.trip.no_estimate.other",
            )}
          </p>
        ) : null}
        {trip.transporter ? (
          <p data-testid="aiaic-trip-transporter">
            {t("aiaic.trip.transporter")} <span data-name="">{trip.transporter.display_name}</span>
            {trip.transporter.district ? (
              <>
                {" · "}
                {/* its district in her language, as the page names districts (never AIAIC's value as it is) */}
                <span data-name="">{districtName(names, trip.transporter.district)}</span>
              </>
            ) : null}
          </p>
        ) : null}
        {rest.length ? (
          <ul className="space-y-1" data-testid="aiaic-trip-notes">
            {rest.map((n) => (
              <li key={n.code} data-note={n.code}>
                {wordsOr(
                  t,
                  `aiaic.trip.note.${n.code}`,
                  "aiaic.trip.note.other",
                  n.values as Record<string, string | number>,
                )}
              </li>
            ))}
          </ul>
        ) : null}
        {trip.quantity_q !== null ? (
          <p className="text-xs text-muted-foreground" data-testid="aiaic-trip-quantity">
            {quintalWords(t, trip.quantity_q)}
          </p>
        ) : null}
      </div>
    </details>
  );
}

// ================================================================================================ her press of Pay

/** HER "PAY" (route 21): a practice trip's one press; a real trip's phone after AIAIC's one sentence, then the press.
 *  Her link made, its page opens from the button that says its amount. */
function TripPay({
  trip,
  amount,
  phone,
  notice,
}: {
  trip: HerTrip;
  amount: number | null;
  phone: boolean;
  notice: PhoneNotice | null;
}) {
  const { t, lang } = useI18n();
  const l: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const qc = useQueryClient();
  const fn = useServerFn(payMyTrip);
  const press = usePress();
  const key = usePressKey();
  const read = useCrisisRead(l);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<{
    link: TripLink | null;
    status: string | null;
    ended: boolean;
  } | null>(null);
  // her phone, in memory only (this component's state): never in the address, storage or the query cache
  const [typed, setTyped] = useState("");
  // AIAIC's sentence: a newer one AIAIC's refusal named (she reads it, then presses again), else the trip's own
  const [newer, setSentence] = useState<PhoneNotice | null>(null);
  const sentence = newer ?? notice;
  const flow = useStepFlow(
    `trip-pay-${trip.trip_id}`,
    phone ? [{ id: "phone" }, { id: "check" }] : [{ id: "check" }],
    {
      fixedCount: true,
      param: null,
      title: t("aiaic.trip.pay.title"),
    },
  );
  const send = async () => {
    // A REAL TRIP'S PRESS carries her phone with the version of the sentence she read; a PRACTICE trip's press says it is
    // one (no phone asked, no sentence shown), and only it takes her server's practice path (29 Nov 2026, the check's
    // A2b-08). A real trip with no sentence sends nothing (no press is drawn then: below).
    const what = phone
      ? sentence
        ? { phone: typed, notice_version: sentence.version }
        : null
      : { practice: true as const };
    if (!what) return;
    setBusy(true);
    setRefusal(null);
    try {
      const r = await press(() =>
        fn({
          data: {
            key: key.now(),
            trip_id: trip.trip_id,
            shown_in: l,
            ...what,
          },
        }),
      );
      key.after(r);
      if (r.ok) {
        setTyped("");
        setSaid({ link: r.data.link, status: r.data.status, ended: r.data.ended_meanwhile });
        await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
      } else {
        setRefusal(r.problem);
        const n = r.problem.facts?.["notice"];
        if (r.problem.code === "unknown_notice_version" && n && typeof n === "object") {
          const w = (n as Record<string, unknown>)["words"];
          const words = w && typeof w === "object" ? (w as Record<string, unknown>) : {};
          const v = (n as Record<string, unknown>)["version"];
          if (
            typeof v === "string" &&
            typeof words["en"] === "string" &&
            typeof words["mr"] === "string" &&
            typeof words["hi"] === "string"
          )
            setSentence({ version: v, en: words["en"], mr: words["mr"], hi: words["hi"] });
        }
      }
    } finally {
      setBusy(false);
    }
  };
  if (said) {
    if (said.ended)
      return (
        <p
          role="status"
          className="text-base font-bold text-foreground"
          data-testid="aiaic-trip-pay-ended"
        >
          {t("aiaic.trip.pay.ended")}
        </p>
      );
    if (said.link) return <PayAtCashfree link={said.link} testid="aiaic-trip-pay-made" />;
    return (
      <p
        role="status"
        className="text-base font-bold text-foreground"
        data-testid="aiaic-trip-pay-status"
        data-status={said.status ?? ""}
      >
        {t(said.status === "refused" ? "aiaic.trip.pay.refused_link" : "aiaic.trip.pay.no_answer")}
      </p>
    );
  }
  // A REAL TRIP WHOSE SENTENCE DID NOT ARRIVE (29 Nov 2026, the check's A2b-08): her phone is asked only after AIAIC's one
  // sentence (DESIGN 2i), so no phone box and no press; she is told, as her payout form says a notice that did not arrive
  if (phone && !sentence)
    return (
      <p
        role="status"
        className="text-base font-bold text-foreground"
        data-testid="aiaic-trip-pay-no-notice"
      >
        {t("aiaic.trip.refused.phone_notice_missing")}
      </p>
    );
  const action = t("aiaic.trip.pay.press", { amount: rupees(amount) });
  const check = (
    <CheckStep
      testid="aiaic-trip-pay-check"
      action={action}
      pending={busy}
      onPress={send}
      parts={[
        { key: "amount", label: t("aiaic.trip.pay.amount"), value: rupees(amount) },
        ...(phone
          ? [
              {
                key: "phone",
                label: t("aiaic.trip.pay.phone_title"),
                value: typed,
                onChange: () => void flow.change("phone"),
              },
            ]
          : []),
      ]}
    >
      {phone && sentence ? (
        <p
          className="rounded-xl bg-muted p-3 text-sm font-semibold text-foreground"
          data-testid="aiaic-trip-pay-sentence"
        >
          {sentence[l]}
        </p>
      ) : null}
      {refusal ? <TripRefusal problem={refusal} testid="aiaic-trip-pay-refused" /> : null}
    </CheckStep>
  );
  if (!phone)
    return (
      <div data-testid="aiaic-trip-pay" data-phone="no">
        {check}
      </div>
    );
  return (
    <div data-testid="aiaic-trip-pay" data-phone="yes">
      <Flow flow={flow} label={t("aiaic.trip.pay.title")} testid="aiaic-trip-pay-flow">
        <Step
          {...flow.stepProps("phone")}
          testid="aiaic-trip-pay-phone-step"
          title={t("aiaic.trip.pay.phone_title")}
          summary={typed || null}
        >
          {sentence ? (
            <p
              className="mb-2 rounded-xl bg-muted p-3 text-sm font-semibold text-foreground"
              data-testid="aiaic-trip-pay-phone-sentence"
            >
              {sentence[l]}
            </p>
          ) : null}
          <BoxStep
            testid="aiaic-trip-pay-phone"
            read={read}
            boxRef={flow.stepProps("phone").boxRef}
            boxes={[
              {
                name: "phone",
                label: t("aiaic.trip.pay.phone"),
                type: "tel",
                inputMode: "tel",
                autoComplete: "off",
                maxLength: 15,
                value: typed,
                check: (v) =>
                  /^[0-9]{10}$/.test(v.replace(/\s/g, "")) ? null : "aiaic.trip.pay.phone_missing",
              },
            ]}
            onDone={(vals) => {
              setTyped(String(vals["phone"] ?? "").replace(/\s/g, ""));
              void flow.choose("phone", true);
            }}
          />
        </Step>
        <Step
          {...flow.stepProps("check")}
          testid="aiaic-trip-pay-check-step"
          title={t("aiaic.trip.check_title")}
          onChange={null}
        >
          {check}
        </Step>
      </Flow>
    </div>
  );
}

// ================================================================================================ her word

/** "I HANDED IT OVER" (route 22): a check, one press; AIAIC keeps her word once and says when it was given. */
function TripHandedOver({ trip }: { trip: HerTrip }) {
  const { t } = useI18n();
  const fn = useServerFn(sayHandedOver);
  const press = usePress();
  const key = usePressKey();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<{ at: string | null; already: boolean } | null>(null);
  if (said)
    return (
      <div data-testid="aiaic-trip-handed-said" data-already={said.already ? "yes" : "no"}>
        <DoneNote
          testid="aiaic-trip-handed-done"
          day={said.at ? dayOf(said.at) : null}
          next={t(said.already ? "aiaic.trip.handed.again" : "aiaic.trip.handed.next")}
        />
      </div>
    );
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-card px-4 text-base font-extrabold text-foreground"
        data-testid="aiaic-trip-handed-open"
      >
        <PackageCheck className="size-5" aria-hidden />
        {t("aiaic.trip.handed.open")}
      </button>
    );
  return (
    <div data-testid="aiaic-trip-handed">
      <CheckStep
        testid="aiaic-trip-handed-check"
        action={t("aiaic.trip.handed.action")}
        pending={busy}
        onPress={async () => {
          setBusy(true);
          setRefusal(null);
          try {
            const r = await press(() => fn({ data: { key: key.now(), trip_id: trip.trip_id } }));
            key.after(r);
            if (r.ok) setSaid(r.data);
            else setRefusal(r.problem);
          } finally {
            setBusy(false);
          }
        }}
        parts={[
          {
            key: "transporter",
            label: t("aiaic.trip.handed.ask"),
            value: trip.transporter ? (
              <span data-name="">{trip.transporter.display_name}</span>
            ) : (
              "—"
            ),
          },
        ]}
      >
        {refusal ? <TripRefusal problem={refusal} testid="aiaic-trip-handed-refused" /> : null}
      </CheckStep>
      {/* a tap on the wrong button is taken back here, never only by its press or by leaving the page (the kit's Back; the
          check's A3C-04 weighed for this card too, 3 Dec 2026): nothing is sent */}
      <button
        type="button"
        onClick={() => {
          if (busy) return;
          setRefusal(null);
          setOpen(false);
        }}
        className="mt-2 min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
        data-testid="aiaic-trip-handed-close"
      >
        {t("aiaic.trip.ask.close")}
      </button>
    </div>
  );
}

// ==================================================================== her word on her lot's trip (lane A3)

/** AIAIC's kinds of a problem on the road (`store.STEP_FIELDS["delivery_exception"].kind`), each with her words. */
const ROAD_PROBLEMS = [
  "delay",
  "damage",
  "shortage",
  "quality_rejection",
  "dispute",
  "other",
] as const;

/** "IT ARRIVED" AND "A PROBLEM ON THE ROAD" ON HER LOT'S TRIP (route 22; AIAIC's lane R7): after the transporter's yes. Her
 *  "It arrived" records the delivery once AIAIC holds the pickup (before it, AIAIC keeps her word only, and says so); a
 *  problem is told to AIAIC's team with its kind. Each a check and one press; AIAIC's refusals in her words. */
function TripLotWord({ trip }: { trip: HerTrip }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const fn = useServerFn(sayOfMyLotTrip);
  const press = usePress();
  const key = usePressKey();
  const [open, setOpen] = useState<"arrived" | "problem" | null>(null);
  const [kind, setKind] = useState<(typeof ROAD_PROBLEMS)[number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<{
    word: "arrived" | "problem";
    next: string;
    at: string | null;
  } | null>(null);
  if (said)
    return (
      <div data-testid="aiaic-trip-lot-said" data-word={said.word}>
        <DoneNote
          testid="aiaic-trip-lot-done"
          day={said.at ? dayOf(said.at) : null}
          next={said.next}
        />
      </div>
    );
  const send = async (word: "arrived" | "problem") => {
    setBusy(true);
    setRefusal(null);
    try {
      const r = await press(() =>
        fn({
          data: {
            key: key.now(),
            trip_id: trip.trip_id,
            word,
            ...(word === "problem" && kind ? { kind } : {}),
          },
        }),
      );
      key.after(r);
      if (r.ok) {
        const a = r.data;
        setSaid({
          word,
          at: a.at,
          // her It arrived said as AIAIC answered it (the check's A3C-12, 3 Dec 2026): the delivery recorded; else AIAIC's
          // reason why not (`why_not_recorded`): no pickup recorded yet, or the delivery recorded already (by AIAIC's team
          // while her page was open); a reason this app holds no words for says only that her word is kept
          next:
            word === "problem"
              ? t("aiaic.trip.lot.problem.done")
              : a.already
                ? t("aiaic.trip.lot.arrived.again")
                : a.delivery_recorded
                  ? t("aiaic.trip.lot.arrived.done")
                  : a.why_not_recorded === "not_picked_up"
                    ? t("aiaic.trip.lot.arrived.word_only")
                    : a.why_not_recorded === "already_delivered"
                      ? t("aiaic.trip.lot.arrived.already_delivered")
                      : t("aiaic.trip.lot.arrived.kept"),
        });
        await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
      } else setRefusal(r.problem);
    } finally {
      setBusy(false);
    }
  };
  if (!open)
    return (
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setOpen("arrived")}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-card px-4 text-base font-extrabold text-foreground"
          data-testid="aiaic-trip-lot-arrived-open"
        >
          <PackageCheck className="size-5" aria-hidden />
          {t("aiaic.trip.lot.arrived.open")}
        </button>
        <button
          type="button"
          onClick={() => setOpen("problem")}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-border bg-card px-4 text-base font-bold text-foreground"
          data-testid="aiaic-trip-lot-problem-open"
        >
          <TriangleAlert className="size-5" aria-hidden />
          {t("aiaic.trip.lot.problem.open")}
        </button>
      </div>
    );
  return (
    <div data-testid={`aiaic-trip-lot-${open}`}>
      {open === "problem" ? (
        <ChoiceStep<(typeof ROAD_PROBLEMS)[number]>
          label={t("aiaic.trip.lot.problem.kind")}
          testid="aiaic-trip-lot-kinds"
          choices={ROAD_PROBLEMS.map((k) => ({
            value: k,
            label: t(`aiaic.journey.kind.${k}`),
            testid: `aiaic-trip-lot-kind-${k}`,
          }))}
          pressed={(v) => kind === v}
          onChoose={(v) => setKind(v)}
        />
      ) : null}
      {open === "arrived" || kind ? (
        <CheckStep
          testid="aiaic-trip-lot-check"
          action={t(
            open === "arrived" ? "aiaic.trip.lot.arrived.action" : "aiaic.trip.lot.problem.action",
          )}
          pending={busy}
          onPress={() => send(open)}
          parts={[
            {
              key: "what",
              label: t(
                open === "arrived" ? "aiaic.trip.lot.arrived.ask" : "aiaic.trip.lot.problem.kind",
              ),
              value:
                open === "arrived"
                  ? t("aiaic.trip.lot.arrived.open")
                  : t(`aiaic.journey.kind.${kind}`),
            },
          ]}
        >
          {refusal ? <TripRefusal problem={refusal} testid="aiaic-trip-lot-refused" /> : null}
        </CheckStep>
      ) : null}
      {/* BACK TO THE TWO CHOICES (the check's A3C-04, 3 Dec 2026; the kit's Back): a tap on the wrong one is taken back
          here, never only by its press or by leaving the page; nothing is sent */}
      <button
        type="button"
        onClick={() => {
          if (busy) return;
          setRefusal(null);
          setKind(null);
          setOpen(null);
        }}
        className="mt-2 min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
        data-testid="aiaic-trip-lot-close"
      >
        {t("aiaic.trip.ask.close")}
      </button>
    </div>
  );
}

// ================================================================================================ her call-off

/** "CALL IT OFF" (route 31): her reason, a check, one press; after the transporter's yes AIAIC's team decides it. */
function TripCallOff({ trip, onClose }: { trip: HerTrip; onClose: () => void }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const fn = useServerFn(callOffMyTrip);
  const press = usePress();
  const key = usePressKey();
  const flow = useStepFlow(`trip-off-${trip.trip_id}`, [{ id: "reason" }, { id: "check" }], {
    fixedCount: true,
    param: null,
    title: t("aiaic.trip.off.title"),
  });
  const reason = (flow.answers["reason"] as TripCallOffReason | undefined) ?? null;
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<{ asked: boolean; paid: boolean } | null>(null);
  if (said)
    return said.asked ? (
      <p
        role="status"
        className="text-base font-bold text-foreground"
        data-testid="aiaic-trip-off-asked"
      >
        {t("aiaic.trip.off.asked")}
      </p>
    ) : (
      <DoneNote
        testid="aiaic-trip-off-done"
        next={t(said.paid ? "aiaic.trip.do.called_off_paid" : "aiaic.trip.off.done")}
      />
    );
  return (
    <Flow flow={flow} label={t("aiaic.trip.off.title")} testid="aiaic-trip-off">
      <Step
        {...flow.stepProps("reason")}
        testid="aiaic-trip-off-reason"
        title={t("aiaic.trip.off.reason")}
        summary={reason ? t(`aiaic.trip.off.r.${reason}`) : null}
      >
        <ChoiceStep<TripCallOffReason>
          label={t("aiaic.trip.off.reason")}
          testid="aiaic-trip-off-reasons"
          choices={TRIP_CALL_OFF_REASONS.map((r) => ({
            value: r,
            label: t(`aiaic.trip.off.r.${r}`),
            testid: `aiaic-trip-off-r-${r}`,
          }))}
          pressed={(r) => reason === r}
          onChoose={(r) => void flow.choose("reason", r)}
        />
        <button
          type="button"
          onClick={() => void flow.leave(onClose)}
          className="mt-2 min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
          data-testid="aiaic-trip-off-close"
        >
          {t("aiaic.trip.off.keep")}
        </button>
      </Step>
      <Step
        {...flow.stepProps("check")}
        testid="aiaic-trip-off-check-step"
        title={t("aiaic.trip.check_title")}
        onChange={null}
      >
        <CheckStep
          testid="aiaic-trip-off-check"
          action={t("aiaic.trip.off.action")}
          pending={busy}
          onPress={async () => {
            if (!reason) return;
            setBusy(true);
            setRefusal(null);
            try {
              const r = await press(() =>
                fn({ data: { key: key.now(), trip_id: trip.trip_id, reason_code: reason } }),
              );
              key.after(r);
              if (r.ok) {
                setSaid({
                  asked: r.data.asked_of_the_team,
                  paid: r.data.trip ? tripMoneyTaken(r.data.trip) : false,
                });
                await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
              } else setRefusal(r.problem);
            } finally {
              setBusy(false);
            }
          }}
          parts={[
            {
              key: "reason",
              label: t("aiaic.trip.off.reason"),
              value: reason ? t(`aiaic.trip.off.r.${reason}`) : "—",
              onChange: () => void flow.change("reason"),
            },
          ]}
        >
          {trip.stage.code === "assigned" ? (
            <p
              className="text-sm font-semibold text-foreground"
              data-testid="aiaic-trip-off-after-yes"
            >
              {t("aiaic.trip.off.after_yes")}
            </p>
          ) : null}
          {refusal ? <TripRefusal problem={refusal} testid="aiaic-trip-off-refused" /> : null}
        </CheckStep>
      </Step>
    </Flow>
  );
}

// ================================================================================================ her ask

const DAYS = [
  ["tomorrow", 1],
  ["in_three", 3],
  ["in_a_week", 7],
] as const;
/** The days her list offers beyond the three chips (AIAIC decides the range: a day it refuses says its range). */
const LIST_DAYS = 30;

/** "ASK AIAIC FOR TRANSPORT" (route 20): the day, a check, one press. */
function TripAsk({
  order,
  crop,
  onClose,
}: {
  order: AiaicOrder;
  crop: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const fn = useServerFn(askMyTrip);
  const press = usePress();
  const key = usePressKey();
  const flow = useStepFlow(`trip-ask-${order.order_id}`, [{ id: "day" }, { id: "check" }], {
    fixedCount: true,
    param: null,
    title: t("aiaic.trip.ask.title"),
  });
  const day = (flow.answers["day"] as string | undefined) ?? null;
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<Awaited<ReturnType<typeof fn>> | null>(null);
  if (said && said.ok) {
    const a = said.data;
    if (a.made === "other_side")
      return (
        <p
          role="status"
          className="text-base font-bold text-foreground"
          data-testid="aiaic-trip-ask-other-side"
        >
          {t("aiaic.trip.ask.other_side", {
            stage: wordsOr(t, `aiaic.trip.stage.${a.trip.stage.code}`, "aiaic.trip.stage.other"),
            day: dayOf(a.trip.wanted_on),
          })}
        </p>
      );
    return (
      <DoneNote
        testid="aiaic-trip-ask-done"
        day={a.trip.stage.since ? dayOf(a.trip.stage.since) : null}
        next={t(a.made === "already" ? "aiaic.trip.ask.already" : "aiaic.trip.ask.next")}
      />
    );
  }
  const range =
    refusal?.code === "wanted_on_invalid" &&
    refusal.facts?.["range"] &&
    typeof refusal.facts["range"] === "object"
      ? (refusal.facts["range"] as Record<string, unknown>)
      : null;
  return (
    <Flow flow={flow} label={t("aiaic.trip.ask.title")} testid="aiaic-trip-ask">
      <Step
        {...flow.stepProps("day")}
        testid="aiaic-trip-ask-day"
        title={t("aiaic.trip.ask.day")}
        summary={day}
      >
        <ChoiceStep<string>
          label={t("aiaic.trip.ask.day")}
          testid="aiaic-trip-ask-days"
          choices={DAYS.map(([k, n]) => ({
            value: indiaDay(n),
            label: t(`aiaic.trip.ask.day.${k}`),
            testid: `aiaic-trip-ask-day-${k}`,
          }))}
          pressed={(v) => day === v}
          onChoose={(v) => void flow.choose("day", v)}
        >
          <button
            type="button"
            aria-pressed={more}
            onClick={() => setMore((x) => !x)}
            className="min-h-14 rounded-xl border-2 border-border bg-card px-3 text-base font-extrabold"
            data-testid="aiaic-trip-ask-day-more"
          >
            {t("aiaic.trip.ask.day.other")}
          </button>
        </ChoiceStep>
        {more ? (
          <div className="mt-2">
            <ChoiceList
              label={t("aiaic.trip.ask.day_list")}
              testid="aiaic-trip-ask-day-list"
              boxRef={flow.stepProps("day").boxRef}
              options={Array.from({ length: LIST_DAYS }, (_, i) => {
                const v = indiaDay(i + 1);
                return { value: v, label: v };
              })}
              value={day ?? ""}
              onChoose={(v) => void flow.choose("day", v)}
            />
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => void flow.leave(onClose)}
          className="mt-2 min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
          data-testid="aiaic-trip-ask-close"
        >
          {t("aiaic.trip.ask.close")}
        </button>
      </Step>
      <Step
        {...flow.stepProps("check")}
        testid="aiaic-trip-ask-check-step"
        title={t("aiaic.trip.check_title")}
        onChange={null}
      >
        <CheckStep
          testid="aiaic-trip-ask-check"
          action={t("aiaic.trip.ask.action")}
          pending={busy}
          onPress={async () => {
            if (!day) return;
            setBusy(true);
            setRefusal(null);
            try {
              const r = await press(() =>
                fn({ data: { key: key.now(), order_id: order.order_id, wanted_on: day } }),
              );
              key.after(r);
              if (r.ok) {
                setSaid(r);
                await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
              } else setRefusal(r.problem);
            } finally {
              setBusy(false);
            }
          }}
          parts={[
            {
              key: "order",
              label: t("aiaic.trip.ask.order"),
              value: `${crop} · ${quintalWords(t, order.quantity_q)}`,
            },
            {
              key: "day",
              label: t("aiaic.trip.ask.day"),
              value: day ?? "—",
              onChange: () => void flow.change("day"),
            },
          ]}
        >
          {/* WHAT SHE READS BEFORE SHE ASKS (29 Nov 2026, the check's A2b-01): not a quote; a vehicle of her own (DESIGN
              2n.4, G-11: the request screen says it); AIAIC does not insure produce (2n.12, the owner's Q33 default:
              "her app says before she asks"), in AIAIC's own words for its note */}
          <ul
            className="space-y-1 text-sm font-semibold text-foreground"
            data-testid="aiaic-trip-ask-before"
          >
            <li data-testid="aiaic-trip-ask-said">{t("aiaic.trip.ask.said")}</li>
            <li data-testid="aiaic-trip-ask-own-vehicle">{t("aiaic.trip.ask.own_vehicle")}</li>
            <li data-testid="aiaic-trip-ask-not-insured">
              {t("aiaic.trip.note.aiaic_does_not_insure_produce")}
            </li>
          </ul>
          {range && typeof range["from"] === "string" && typeof range["to"] === "string" ? (
            <p
              role="alert"
              className="text-base font-bold text-destructive"
              data-testid="aiaic-trip-ask-range"
            >
              {t("aiaic.trip.ask.day_range", { from: range["from"], to: range["to"] })}
            </p>
          ) : refusal ? (
            <TripRefusal problem={refusal} testid="aiaic-trip-ask-refused" />
          ) : null}
        </CheckStep>
      </Step>
    </Flow>
  );
}

// ============================================================ her lot's own trip (lane A3, 3 Dec 2026; AIAIC's lane R7)

/** HER LOT'S OWN TRIP ON HER LOT'S PAGE: each trip AIAIC holds for this lot (its card, the live one first), else, while the
 *  lot is open, her ask. One trip carries a lot at a time (AIAIC's rule): no ask while one is live. */
export function LotTrip({ lot, data }: { lot: AiaicListing; data: MineForScreen }) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  const trips = (data.mine.trips ?? []).filter(
    (x) => x.for === "lot" && x.listing_id === lot.listing_id,
  );
  const live = trips.filter((x) => lotTripLive(x));
  if (!trips.length && lot.status !== "open") return null;
  return (
    <section className="space-y-3" data-testid="aiaic-lot-trip">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t("aiaic.trip.lot.title")}</h2>
        {trips.length ? (
          <CropPicture
            crop={lot.crop}
            size="thumb"
            photo={lot.photo ?? null}
            testid="lot-trip-pic"
          />
        ) : null}
      </div>
      {[...live, ...trips.filter((x) => !lotTripLive(x))].map((x) => (
        <TripCard key={x.trip_id} trip={x} names={data.districtNames} />
      ))}
      {!live.length && lot.status === "open" ? (
        asking ? (
          <LotTripAsk lot={lot} data={data} onClose={() => setAsking(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-card px-4 text-base font-extrabold text-foreground"
            data-testid="aiaic-lot-trip-ask-open"
          >
            <Truck className="size-5" aria-hidden />
            {t("aiaic.trip.lot.ask_open")}
          </button>
        )
      ) : null}
    </section>
  );
}

/** HER ASK FOR HER LOT'S TRIP (route 20 with her lot): where to (a mandi from AIAIC's own list near her lot's district, by
 *  its name in her language; or a WDRA-registered warehouse of her lot's district from AIAIC's WDRA list, by WDRA's own
 *  name, with AIAIC's caveat in her language: lane A3's builder 3, 3 Dec 2026), the day, a check that says before the press what she reads before she asks (a practice
 *  trip, or that AIAIC arranges real trips only while its owner has opened them; AIAIC's estimate is no quote; a vehicle
 *  of her own; AIAIC does not insure produce), one press. AIAIC's refusals in her words. */
function LotTripAsk({
  lot,
  data,
  onClose,
}: {
  lot: AiaicListing;
  data: MineForScreen;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const l: Lang = lang === "mr" || lang === "hi" ? lang : "en";
  const qc = useQueryClient();
  const fn = useServerFn(askMyLotTrip);
  const nearbyFn = useServerFn(getNearbyMandis);
  const wdraFn = useServerFn(getLotWarehouses);
  const press = usePress();
  const key = usePressKey();
  const mandis = useQuery({
    queryKey: ["aiaic-lot-trip-mandis", lot.state, lot.district],
    // AIAIC's state name of her lot as the nearby route takes it (mh, mp), as her transport card asks it
    queryFn: () =>
      nearbyFn({ data: { state: estateOf(lot.state), district: lot.district, limit: 8 } }),
    staleTime: 5 * 60_000,
  });
  // A READ THAT FAILED IS NEVER SAID AS AIAIC'S LIST (the check's A3C-05, 3 Dec 2026): each list is AIAIC's newest
  // answer, else the last one AIAIC gave on this page (a read again that failed keeps it, said by a quiet line with Try
  // again); a first read that failed is said as the problem it is, with Try again, never as "AIAIC lists no mandi"
  const mandisNow = mandis.data && mandis.data.ok ? mandis.data.data.mandis : null;
  const [mandisHeld, setMandisHeld] = useState<typeof mandisNow>(null);
  useEffect(() => {
    if (mandisNow) setMandisHeld(mandisNow);
  }, [mandisNow]);
  const listed = mandisNow ?? mandisHeld ?? [];
  const mandisFailed =
    mandis.data && !mandis.data.ok
      ? mandis.data.problem
      : mandis.isError
        ? problem(lostCallCode())
        : null;
  // AIAIC's second list (route 20 takes a WDRA registration too): the WDRA-registered warehouses of her lot's district,
  // asked in her language (AIAIC's caveat in her words; each name as WDRA prints it)
  const stores = useQuery({
    queryKey: ["aiaic-lot-trip-warehouses", lot.state, lot.district, l],
    queryFn: () =>
      wdraFn({ data: { state: estateOf(lot.state), district: lot.district, lang: l } }),
    staleTime: 5 * 60_000,
  });
  const storesNow = stores.data && stores.data.ok ? stores.data.data : null;
  const [storesHeld, setStoresHeld] = useState<typeof storesNow>(null);
  useEffect(() => {
    if (storesNow) setStoresHeld(storesNow);
  }, [storesNow]);
  const storesShown = storesNow ?? storesHeld;
  const wdra = storesShown && storesShown.held ? storesShown : null;
  const houses = wdra ? wdra.warehouses : [];
  const storesFailed =
    stores.data && !stores.data.ok
      ? stores.data.problem
      : stores.isError
        ? problem(lostCallCode())
        : null;
  // one card for a list that failed with nothing of it held (its Try again reads each failed list again); a quiet line
  // under a list kept from AIAIC's last answer
  const listFailed =
    !listed.length && mandisFailed
      ? mandisFailed
      : !storesShown && storesFailed
        ? storesFailed
        : null;
  const listStale =
    listed.length > 0 && mandisFailed
      ? mandisFailed
      : storesShown && storesFailed
        ? storesFailed
        : null;
  const readAgain = () => {
    if (mandisFailed) void mandis.refetch();
    if (storesFailed) void stores.refetch();
  };
  const flow = useStepFlow(
    `lot-trip-ask-${lot.listing_id}`,
    [{ id: "place" }, { id: "day" }, { id: "check" }],
    { fixedCount: true, param: null, title: t("aiaic.trip.lot.title") },
  );
  // THE PLACE SHE CHOSE, BY ITS IDENTITY (A3C-05): a mandi by AIAIC's listed name, state and district (route 20's key), a
  // warehouse by its WDRA registration; never by its place in a list, so a list read again never moves her choice
  const mandiKey = (m: (typeof listed)[number]) =>
    `m:${m.mandi}|${m.state}|${m.district_key ?? ""}`;
  const houseKey = (w: (typeof houses)[number]) => `w:${w.id}`;
  const placeAt = (flow.answers["place"] as string | undefined) ?? null;
  const house = houses.find((w) => houseKey(w) === placeAt) ?? null;
  const place = listed.find((m) => mandiKey(m) === placeAt) ?? null;
  const day = (flow.answers["day"] as string | undefined) ?? null;
  // a warehouse by its WDRA registration only; a mandi as AIAIC lists it (route 20); none when the place she chose is no
  // longer in AIAIC's list (her press is then held, and says so)
  const to = house
    ? { kind: "warehouse" as const, wdra_id: house.id }
    : place
      ? {
          kind: "mandi" as const,
          name: place.mandi,
          state: place.state,
          ...(place.district_key ? { district: place.district_key } : {}),
        }
      : null;
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<Awaited<ReturnType<typeof fn>> | null>(null);
  if (said && said.ok)
    return (
      <DoneNote
        testid="aiaic-lot-trip-ask-done"
        day={said.data.trip.stage.since ? dayOf(said.data.trip.stage.since) : null}
        next={t(said.data.made === "already" ? "aiaic.trip.ask.already" : "aiaic.trip.ask.next")}
      />
    );
  const nameOf = (m: (typeof listed)[number]) => m.names?.[l] ?? m.names?.["en"] ?? m.mandi;
  return (
    <Flow flow={flow} label={t("aiaic.trip.lot.title")} testid="aiaic-lot-trip-ask">
      <Step
        {...flow.stepProps("place")}
        testid="aiaic-lot-trip-ask-place"
        title={t("aiaic.trip.lot.place")}
        summary={house ? house.name : place ? nameOf(place) : null}
        summaryLang={house ? "en" : null}
      >
        {mandis.isPending ? (
          <p className="text-sm font-semibold text-muted-foreground">
            {t("aiaic.trip.lot.place_reading")}
          </p>
        ) : listed.length ? (
          <ChoiceStep<string>
            label={t("aiaic.trip.lot.place_mandis")}
            testid="aiaic-lot-trip-ask-places"
            choices={listed.map((m, i) => ({
              value: mandiKey(m),
              label: nameOf(m),
              testid: `aiaic-lot-trip-ask-place-${i}`,
            }))}
            pressed={(v) => placeAt === v}
            onChoose={(v) => void flow.choose("place", v)}
          />
        ) : mandisFailed ? null : (
          <p
            className="text-sm font-semibold text-foreground"
            data-testid="aiaic-lot-trip-ask-no-place"
          >
            {t("aiaic.trip.lot.place_none")}
          </p>
        )}
        {houses.length ? (
          <div className="mt-3 space-y-2" data-testid="aiaic-lot-trip-ask-warehouses">
            <p className="text-sm font-bold text-foreground">
              {t("aiaic.trip.lot.place_warehouses")}
            </p>
            {wdra?.caveat ? (
              <p
                className="text-xs font-semibold text-muted-foreground"
                data-testid="aiaic-lot-trip-ask-wdra-caveat"
              >
                {wdra.caveat}
              </p>
            ) : null}
            {/* push 6, item 8: WDRA's list does not say dry or cold, and AIAIC says so in her language */}
            {wdra?.kind_text ? (
              <p
                className="text-sm font-semibold text-foreground"
                data-testid="aiaic-lot-trip-ask-wdra-kind"
              >
                {wdra.kind_text}
              </p>
            ) : null}
            <ChoiceStep<string>
              label={t("aiaic.trip.lot.place_warehouses")}
              testid="aiaic-lot-trip-ask-warehouse-list"
              choices={houses.map((w, i) => ({
                value: houseKey(w),
                label: w.name,
                lang: "en",
                testid: `aiaic-lot-trip-ask-warehouse-${i}`,
              }))}
              pressed={(v) => placeAt === v}
              onChoose={(v) => void flow.choose("place", v)}
            />
          </div>
        ) : null}
        {listFailed ? (
          <div className="mt-3" data-testid="aiaic-lot-trip-ask-list-failed">
            <ProblemCard problem={listFailed} onRetry={readAgain} />
          </div>
        ) : listStale ? (
          <div className="mt-2" data-testid="aiaic-lot-trip-ask-list-stale">
            <NotRefreshedLine problem={listStale} onRetry={readAgain} />
          </div>
        ) : null}
        <button
          type="button"
          onClick={() => void flow.leave(onClose)}
          className="mt-2 min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
          data-testid="aiaic-lot-trip-ask-close"
        >
          {t("aiaic.trip.ask.close")}
        </button>
      </Step>
      <Step
        {...flow.stepProps("day")}
        testid="aiaic-lot-trip-ask-day"
        title={t("aiaic.trip.ask.day")}
        summary={day}
      >
        <ChoiceStep<string>
          label={t("aiaic.trip.ask.day")}
          testid="aiaic-lot-trip-ask-days"
          choices={DAYS.map(([k, n]) => ({
            value: indiaDay(n),
            label: t(`aiaic.trip.ask.day.${k}`),
            testid: `aiaic-lot-trip-ask-day-${k}`,
          }))}
          pressed={(v) => day === v}
          onChoose={(v) => void flow.choose("day", v)}
        />
      </Step>
      <Step
        {...flow.stepProps("check")}
        testid="aiaic-lot-trip-ask-check-step"
        title={t("aiaic.trip.check_title")}
        onChange={null}
      >
        <CheckStep
          testid="aiaic-lot-trip-ask-check"
          action={t("aiaic.trip.lot.action")}
          pending={busy}
          held={to && day ? null : t("aiaic.trip.lot.place_again")}
          onPress={async () => {
            if (!to || !day) return;
            setBusy(true);
            setRefusal(null);
            try {
              const r = await press(() =>
                fn({
                  data: {
                    key: key.now(),
                    listing_id: lot.listing_id,
                    to,
                    wanted_on: day,
                  },
                }),
              );
              key.after(r);
              if (r.ok) {
                setSaid(r);
                await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
              } else setRefusal(r.problem);
            } finally {
              setBusy(false);
            }
          }}
          parts={[
            {
              key: "place",
              label: t("aiaic.trip.lot.place"),
              value: house ? (
                <span data-name="" lang="en" translate="no">
                  {house.name}
                </span>
              ) : place ? (
                <span data-name="">{nameOf(place)}</span>
              ) : (
                "—"
              ),
              onChange: () => void flow.change("place"),
            },
            {
              key: "day",
              label: t("aiaic.trip.ask.day"),
              value: day ?? "—",
              onChange: () => void flow.change("day"),
            },
          ]}
        >
          <p className="text-sm font-bold text-foreground" data-testid="aiaic-lot-trip-ask-mode">
            {t(data.mine.practice ? "aiaic.trip.lot.practice" : "aiaic.trip.lot.real")}
          </p>
          {house && wdra?.caveat ? (
            <p className="text-sm text-foreground" data-testid="aiaic-lot-trip-ask-check-caveat">
              {wdra.caveat}
            </p>
          ) : null}
          {house && wdra?.kind_text ? (
            <p className="text-sm text-foreground" data-testid="aiaic-lot-trip-ask-check-kind">
              {wdra.kind_text}
            </p>
          ) : null}
          <p className="text-sm text-foreground">{t("aiaic.trip.ask.said")}</p>
          <p className="text-sm text-foreground">{t("aiaic.trip.ask.own_vehicle")}</p>
          <p className="text-sm text-foreground">
            {t("aiaic.trip.note.aiaic_does_not_insure_produce")}
          </p>
          {refusal ? <TripRefusal problem={refusal} testid="aiaic-lot-trip-ask-refused" /> : null}
        </CheckStep>
      </Step>
    </Flow>
  );
}
