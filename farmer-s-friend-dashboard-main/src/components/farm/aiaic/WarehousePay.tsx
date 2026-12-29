import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";

import { usePress } from "@/lib/aiaic-crisis";
import { useProblemText } from "@/lib/aiaic-hooks";
import { useMe } from "@/lib/aiaic-me";
import {
  answerLanded,
  cropName,
  dayOf,
  districtName,
  newPressKey,
  rupees,
  type AiaicProblem,
  type AiaicResult,
} from "@/lib/aiaic-trade";
import {
  getMyWarehousePayments,
  getMyWarehouses,
  sayOfMyWarehousePayment,
} from "@/lib/aiaic-trade.functions";
import {
  WPAY_PROBLEMS,
  chargedWords,
  feeWords,
  handlingWords,
  monthsWords,
  problemKindWords,
  problemWords,
  quantityWords,
  statedWords,
  stepLines,
  wdraWords,
  wpayRefusalKey,
  wpayReceiptOf,
  type WpayFee,
  type WpayMine,
  type WpayOfferedForScreen,
  type WpayPaid,
  type WpayReceipt,
  type WpaySaid,
  type WpaySum,
  type WpayWarehouse,
} from "@/lib/aiaic-wpay";
import { useI18n } from "@/lib/i18n";

import { ModeChip } from "./AiaicBits";

/*
 * PAYING A WAREHOUSE'S OWN STORAGE FEE THROUGH AIAIC: THE PARTS THE STORAGE ANSWER'S STEP AND THE PAYMENTS PAGE SHARE
 * (push 10, 28 Dec 2026; AIAIC's contract section 17af). Display only: which warehouse can be paid, its own fee and its
 * WDRA registration, the sum and every part of it, whether a payment can be made and why not, and each step of the
 * record are AIAIC's; the words for them are this app's, in the reader's language, from AIAIC's codes and figures.
 *
 * PRACTICE IS SAID ON EVERY SCREEN while the owner's switch is off: a practice account's every answer carries AIAIC's
 * "Practice: no money moves" (`PracticeBanner`, and the record's own line: "This is not a payment: pay the warehouse
 * yourself, as you do today"); a real account is told AIAIC takes no warehouse money yet. Drawn with the earlier look's
 * own parts: the sale card's frame (`rounded-3xl border-2 border-border bg-card`), the Practice chip (`ModeChip`), the
 * trip card's amber note, the step kit's buttons.
 */

type Lang3 = "en" | "mr" | "hi";
const lang3 = (lang: string): Lang3 => (lang === "mr" || lang === "hi" ? lang : "en");

/** The warehouses AIAIC offers for payment: read on the step's opening, and again with a quantity and months for the
 *  sum (each its own read, kept 15 s). */
export function useMyWarehouses({
  district,
  quantity,
  months,
  enabled = true,
}: {
  district?: string | undefined;
  quantity?: number | undefined;
  months?: number | undefined;
  enabled?: boolean;
}) {
  const { lang } = useI18n();
  const fn = useServerFn(getMyWarehouses);
  return useQuery<AiaicResult<WpayOfferedForScreen>>({
    queryKey: ["aiaic-wpay-offered", district ?? null, quantity ?? null, months ?? null, lang],
    queryFn: () =>
      fn({
        data: {
          lang,
          ...(district ? { district } : {}),
          ...(quantity !== undefined ? { quantity } : {}),
          ...(months !== undefined ? { months } : {}),
        },
      }),
    enabled,
    staleTime: 15_000,
    retry: 0,
  });
}

/** Her warehouse payments, each AIAIC's record of it. */
export function useMyWarehousePayments(enabled = true) {
  const { lang } = useI18n();
  const fn = useServerFn(getMyWarehousePayments);
  return useQuery<AiaicResult<WpayMine>>({
    queryKey: ["aiaic-wpay-mine", lang],
    queryFn: () => fn({ data: { lang } }),
    enabled,
    staleTime: 10_000,
    retry: 0,
  });
}

/** One sentence for a refusal of this path: this app's own words for AIAIC's code, else the app's shared words. */
export function useWpayProblemText() {
  const { t } = useI18n();
  const shared = useProblemText();
  return (p: AiaicProblem): string => {
    const key = wpayRefusalKey(p.code);
    return key ? t(key) : shared(p);
  };
}

/** A press's key, kept until AIAIC's answer lands (a lost answer: the same press goes again with the same key). */
export function useKeyForPress() {
  const key = useRef<string>(newPressKey());
  return {
    now: () => key.current,
    after: (r: AiaicResult<unknown>) => {
      if (answerLanded(r)) key.current = newPressKey();
    },
  };
}

/** The amber note every practice screen of this path opens with: the Practice chip, AIAIC's "Practice: no money
 *  moves", and that nothing pressed here takes or sends money. */
export function PracticeBanner({
  said,
  testid,
}: {
  said: WpaySaid | null | undefined;
  testid: string;
}) {
  const { t, lang } = useI18n();
  return (
    <div
      role="note"
      className="space-y-1 rounded-xl border-2 border-amber-500/40 bg-amber-500/10 px-3 py-2"
      data-testid={testid}
    >
      <p className="flex flex-wrap items-center gap-1.5 text-base font-extrabold text-foreground">
        <ModeChip kind="practice" />
        <span data-testid={`${testid}-said`}>
          {said?.[lang3(lang)] ?? t("aiaic.wpay.practice_said")}
        </span>
      </p>
      <p className="text-sm font-semibold text-foreground">{t("aiaic.wpay.practice_line")}</p>
    </div>
  );
}

/** A warehouse's own facts, as AIAIC holds them: its fee, its handling charge (or that it stated none: ask it), when it
 *  charges, how it stated it, and its WDRA registration as AIAIC's copy of WDRA's list says it. */
export function WarehouseFacts({
  w,
  districtNames,
  testid,
  named = true,
}: {
  w: Pick<WpayWarehouse, "display_name" | "district" | "fee" | "wdra">;
  districtNames: Record<string, string>;
  testid: string;
  /** its name and place as the facts' first line (a check step that names it already passes false) */
  named?: boolean;
}) {
  const { t } = useI18n();
  const fee = w.fee;
  const where = [w.display_name, districtName(districtNames, w.district)]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="space-y-1 text-sm text-foreground" data-testid={testid}>
      {named ? (
        <p className="break-words text-base font-extrabold text-foreground">{where}</p>
      ) : null}
      {fee ? (
        <>
          <p className="font-bold" data-testid={`${testid}-fee`}>
            {feeWords(t, fee)}
          </p>
          <p data-testid={`${testid}-handling`}>{handlingWords(t, fee)}</p>
          <FeeTerms fee={fee} />
        </>
      ) : null}
      <p className="break-words" data-testid={`${testid}-wdra`}>
        {wdraWords(t, w.wdra)}
      </p>
    </div>
  );
}

function FeeTerms({ fee }: { fee: WpayFee }) {
  const { t } = useI18n();
  const said = [chargedWords(t, fee), statedWords(t, fee)].filter(Boolean).join(" ");
  return said ? <p className="text-muted-foreground">{said}</p> : null;
}

/** AIAIC's sum with every part: storage (the warehouse's rate × quantity × months), handling where it stated one, and
 *  that AIAIC adds no commission and no tax. Every figure AIAIC's. */
export function SumLines({
  sum,
  fee,
  bagKg,
  testid,
}: {
  sum: WpaySum;
  fee: WpayFee | null;
  bagKg: number | null;
  testid: string;
}) {
  const { t } = useI18n();
  const unit = fee?.unit ?? "quintal";
  const q = quantityWords(t, sum.quantity, unit, bagKg);
  return (
    <div className="space-y-1 text-sm text-foreground" data-testid={testid}>
      {fee ? (
        <p data-testid={`${testid}-storage`}>
          {t("aiaic.wpay.sum.storage", {
            amount: rupees(sum.storage_inr),
            // the rate as a multiplier: a bag's weight is said once, with the quantity (the walk's critique, round 1)
            fee:
              unit === "bag"
                ? t("aiaic.wpay.fee.bag_plain", { rate: rupees(fee.rate_inr) })
                : feeWords(t, fee),
            quantity: q,
            months: monthsWords(t, sum.months),
          })}
        </p>
      ) : null}
      {sum.handling_stated &&
      sum.handling_inr !== null &&
      fee &&
      fee.handling_inr !== null &&
      fee.handling_inr > 0 ? (
        <p data-testid={`${testid}-handling`}>
          {t("aiaic.wpay.sum.handling", {
            amount: rupees(sum.handling_inr),
            rate: t(unit === "bag" ? "aiaic.wpay.per.bag" : "aiaic.wpay.per.quintal", {
              rate: rupees(fee.handling_inr),
            }),
            quantity: q,
          })}
        </p>
      ) : fee ? (
        <p data-testid={`${testid}-handling`}>{handlingWords(t, fee)}</p>
      ) : null}
      {sum.nothing_added ? (
        <p className="font-semibold" data-testid={`${testid}-nothing-added`}>
          {t("aiaic.wpay.sum.nothing_added")}
        </p>
      ) : null}
    </div>
  );
}

/**
 * HER RECORD OF ONE PAYMENT (AIAIC's record, never the warehouse's receipt): the warehouse and the amount, practice said
 * first on a practice one, AIAIC's reference, what it is for, the fee and AIAIC's parts, its WDRA registration, each step
 * that happened (and the one it waits for), her problem, and her words on it. `onChanged`: AIAIC's answer to her word,
 * for a screen that holds the record itself (the storage answer's step); the Payments page reads its list again.
 */
export function WpayReceiptCard({
  receipt: r,
  cropNames,
  districtNames,
  testid = "wpay-receipt",
  onChanged = null,
}: {
  receipt: WpayReceipt;
  cropNames: Record<string, string>;
  districtNames: Record<string, string>;
  testid?: string;
  onChanged?: ((paid: WpayPaid) => void) | null;
}) {
  const { t, lang } = useI18n();
  const l = lang3(lang);
  const where = [r.warehouse.display_name, districtName(districtNames, r.warehouse.district)]
    .filter(Boolean)
    .join(", ");
  const problem = problemWords(t, r.problem);
  return (
    <article
      className="space-y-2 rounded-3xl border-2 border-border bg-card p-4"
      data-testid={testid}
      data-payment={r.payment_id}
      data-status={r.status}
    >
      <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-muted-foreground">
        {r.practice ? <ModeChip kind="practice" /> : null}
        <span>{t("aiaic.wpay.receipt.title")}</span>
      </p>
      {r.practice ? (
        <p
          className="rounded-xl border-2 border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm font-bold text-foreground"
          data-testid={`${testid}-practice`}
        >
          {r.practice_said?.[l] ?? t("aiaic.wpay.practice_said")}{" "}
          {r.said?.[l] ?? t("aiaic.wpay.receipt.practice_fallback")}
        </p>
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 break-words font-extrabold text-foreground">{where}</p>
        <p className="shrink-0 text-lg font-black text-foreground" data-testid={`${testid}-amount`}>
          {rupees(r.amount_inr)}
        </p>
      </div>
      {r.ref ? (
        <p className="break-words text-sm font-semibold text-foreground">
          {t("aiaic.wpay.receipt.ref", { day: dayOf(r.steps.paid) })}{" "}
          <code
            className="rounded-md bg-muted px-1.5 font-mono font-bold text-foreground"
            data-name=""
            data-testid={`${testid}-ref`}
          >
            {r.ref}
          </code>
        </p>
      ) : null}
      <p className="text-sm font-semibold text-foreground" data-testid={`${testid}-what`}>
        {t("aiaic.wpay.receipt.what", {
          crop: cropName(cropNames, r.crop),
          quantity: quantityWords(t, r.quantity, r.unit, r.bag_kg),
          months: monthsWords(t, r.months),
        })}
      </p>
      {r.parts ? (
        <SumLines sum={r.parts} fee={r.fee} bagKg={r.bag_kg} testid={`${testid}-parts`} />
      ) : null}
      <p className="break-words text-sm text-foreground" data-testid={`${testid}-wdra`}>
        {wdraWords(t, r.wdra)}
      </p>
      <ul className="space-y-1" data-testid={`${testid}-steps`}>
        {stepLines(t, r).map((s) => (
          <li
            key={s.id}
            className="flex items-start gap-2 text-sm font-semibold text-foreground"
            data-step={s.id}
            data-done={s.done ? "yes" : "no"}
          >
            {s.done ? (
              <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
            ) : (
              <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            )}
            <span
              className={
                s.done ? "min-w-0 break-words" : "min-w-0 break-words text-muted-foreground"
              }
            >
              {s.text}
            </span>
          </li>
        ))}
      </ul>
      {problem ? (
        <p className="text-sm font-bold text-foreground" data-testid={`${testid}-problem`}>
          {problem}
        </p>
      ) : null}
      {r.not_the_warehouse_receipt ? (
        <p className="text-sm text-muted-foreground" data-testid={`${testid}-not-theirs`}>
          {t("aiaic.wpay.receipt.not_theirs")}
        </p>
      ) : null}
      <HerWords receipt={r} testid={testid} onChanged={onChanged} />
    </article>
  );
}

/** Her words on her payment, each one press: "I deposited it" (with what it does), "There is a problem" (its kind from
 *  AIAIC's list), "Cancel this payment" (asked once more, with what happens to her money). */
function HerWords({
  receipt: r,
  testid,
  onChanged,
}: {
  receipt: WpayReceipt;
  testid: string;
  onChanged: ((paid: WpayPaid) => void) | null;
}) {
  const { t } = useI18n();
  const say = useWpayProblemText();
  const qc = useQueryClient();
  const fn = useServerFn(sayOfMyWarehousePayment);
  const press = usePress();
  const key = useKeyForPress();
  const [asking, setAsking] = useState<null | "deposited" | "problem" | "cancel">(null);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState(false);
  // ONE PRESS, ONE REQUEST: a second tap while the first is on its way sends nothing (`disabled` comes a render later)
  const onItsWay = useRef(false);
  const send = async (word: "deposited" | "problem" | "cancel", kind?: string) => {
    if (onItsWay.current) return;
    onItsWay.current = true;
    setBusy(true);
    setRefusal(null);
    setSaid(false);
    try {
      const r2 = await press(() =>
        fn({
          data: {
            key: key.now(),
            payment_id: r.payment_id,
            word,
            ...(word === "problem" && kind ? { kind: kind as (typeof WPAY_PROBLEMS)[number] } : {}),
          },
        }),
      );
      key.after(r2);
      if (r2.ok) {
        setAsking(null);
        setSaid(true);
        onChanged?.(r2.data);
        await qc.invalidateQueries({ queryKey: ["aiaic-wpay-mine"] });
      } else setRefusal(r2.problem);
    } finally {
      onItsWay.current = false;
      setBusy(false);
    }
  };
  const can = r.can;
  if (!can.deposited && !can.problem && !can.cancel && !refusal && !said) return null;
  const button =
    "inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-border bg-background px-4 text-base font-bold text-foreground hover:bg-muted disabled:opacity-60";
  return (
    <div className="space-y-2 border-t-2 border-border pt-3" data-testid={`${testid}-words`}>
      {said ? (
        <p role="status" className="text-sm font-bold text-primary" data-testid={`${testid}-said`}>
          {t("aiaic.wpay.word.said")}
        </p>
      ) : null}
      {refusal ? (
        <p
          role="alert"
          className="text-sm font-bold text-destructive"
          data-testid={`${testid}-refused`}
        >
          {say(refusal)}
        </p>
      ) : null}
      {can.deposited && asking === "deposited" ? (
        // ASKED ONCE MORE (the walk's critique, round 1): her word cannot be said twice and lets AIAIC's team pay the
        // warehouse, so it is sent only once she says her crop is there
        <div className="space-y-2" data-testid={`${testid}-deposited-ask`}>
          <p className="text-base font-bold text-foreground">
            {t("aiaic.wpay.word.deposited_ask")}
          </p>
          <p className="text-sm text-muted-foreground">{t("aiaic.wpay.word.deposited_note")}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void send("deposited")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
              data-testid={`${testid}-deposited-yes`}
            >
              {t("aiaic.wpay.word.deposited_yes")}
            </button>
            <button
              type="button"
              onClick={() => setAsking(null)}
              className={button}
              data-testid={`${testid}-deposited-no`}
            >
              {t("aiaic.wpay.word.not_yet")}
            </button>
          </div>
        </div>
      ) : can.deposited && asking === null ? (
        <div className="space-y-1">
          <button
            type="button"
            disabled={busy}
            onClick={() => setAsking("deposited")}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-base font-extrabold text-primary-foreground disabled:opacity-60"
            data-testid={`${testid}-deposited`}
          >
            {t("aiaic.wpay.word.deposited")}
          </button>
          <p className="text-sm text-muted-foreground">{t("aiaic.wpay.word.deposited_note")}</p>
        </div>
      ) : null}
      {asking === "problem" ? (
        <div className="space-y-2" data-testid={`${testid}-problem-ask`}>
          <p className="text-base font-bold text-foreground">{t("aiaic.wpay.word.problem_ask")}</p>
          {/* WHO READS IT (AIAIC's check P10-2): AIAIC's team only; the warehouse is never told what she said */}
          <p className="text-sm text-foreground" data-testid={`${testid}-problem-who`}>
            {t("aiaic.wpay.word.problem_who")}
          </p>
          {r.status === "paid_out" ? (
            <p className="text-sm text-foreground">{t("aiaic.wpay.word.problem_paid")}</p>
          ) : null}
          <div className="grid grid-cols-1 gap-2 min-[350px]:grid-cols-2">
            {WPAY_PROBLEMS.map((k) => (
              <button
                key={k}
                type="button"
                disabled={busy}
                onClick={() => void send("problem", k)}
                className={button}
                data-testid={`${testid}-problem-${k}`}
              >
                {problemKindWords(t, k)}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setAsking(null)}
            className={button}
            data-testid={`${testid}-problem-back`}
          >
            {t("aiaic.wpay.word.keep")}
          </button>
        </div>
      ) : asking === "cancel" ? (
        <div className="space-y-2" data-testid={`${testid}-cancel-ask`}>
          <p className="text-base font-bold text-foreground">{t("aiaic.wpay.word.cancel_ask")}</p>
          <p className="text-sm text-foreground">
            {t(r.practice ? "aiaic.wpay.word.cancel_practice" : "aiaic.wpay.word.cancel_real")}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void send("cancel")}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-destructive px-4 text-base font-bold text-destructive-foreground disabled:opacity-60"
              data-testid={`${testid}-cancel-yes`}
            >
              {t("aiaic.wpay.word.cancel_yes")}
            </button>
            <button
              type="button"
              onClick={() => setAsking(null)}
              className={button}
              data-testid={`${testid}-cancel-keep`}
            >
              {t("aiaic.wpay.word.keep")}
            </button>
          </div>
        </div>
      ) : asking === "deposited" ? null : (
        <div className="flex flex-wrap gap-2">
          {can.problem ? (
            <button
              type="button"
              onClick={() => setAsking("problem")}
              className={button}
              data-testid={`${testid}-problem-open`}
            >
              {t("aiaic.wpay.word.problem")}
            </button>
          ) : null}
          {can.cancel ? (
            <button
              type="button"
              onClick={() => setAsking("cancel")}
              className={button}
              data-testid={`${testid}-cancel-open`}
            >
              {t("aiaic.wpay.word.cancel")}
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** A record AIAIC's refusal carried (her payment already held for that warehouse), drawn as her record. */
export function heldReceiptOf(problem: AiaicProblem | null): WpayReceipt | null {
  return problem ? wpayReceiptOf(problem.facts?.["payment"]) : null;
}

/**
 * HER PAYMENTS TO WAREHOUSES ON HER PAYMENTS PAGE: each AIAIC's record, newest first, with her words on it; practice
 * said first on a practice account. Drawn only once she has one (her sales' money above is unchanged), and read only
 * while she is signed in. A read that fails says so quietly, with Try again; an AIAIC without the route (before its
 * push is deployed: `not_found`) shows nothing.
 */
export function MyWarehousePayments() {
  const { t } = useI18n();
  const me = useMe();
  const signedIn = Boolean(me.data?.signedIn);
  const q = useMyWarehousePayments(signedIn);
  if (!signedIn || q.isPending) return null;
  const failed = q.isError
    ? "aiaic_unavailable"
    : q.data && !q.data.ok
      ? q.data.problem.code
      : null;
  if (failed) {
    if (["not_found", "sign_in_to_sell", "aiaic_signed_out"].includes(failed)) return null;
    return (
      <p
        role="status"
        className="flex flex-wrap items-center gap-x-2 px-1 text-sm font-semibold text-muted-foreground"
        data-testid="wpay-mine-not-read"
      >
        <span className="min-w-0 break-words">{t("aiaic.wpay.mine.not_read")}</span>
        <button
          type="button"
          onClick={() => void q.refetch()}
          className="inline-flex min-h-11 items-center gap-1 font-bold text-primary"
        >
          <RefreshCw aria-hidden className="size-4" />
          {t("aiaic.retry")}
        </button>
      </p>
    );
  }
  const d = q.data && q.data.ok ? q.data.data : null;
  if (!d || d.payments.length === 0) return null;
  return (
    <section className="space-y-3" data-testid="wpay-mine">
      {/* A PRACTICE RECORD NEVER READS AS PAID (AIAIC's check P10-5): a practice account's heading says practice */}
      <h2 className="text-lg font-bold text-foreground" data-testid="wpay-mine-title">
        {d.practice ? t("aiaic.wpay.mine.title_practice") : t("aiaic.wpay.mine.title")}
      </h2>
      {d.practice ? <PracticeBanner said={d.practice_said} testid="wpay-mine-practice" /> : null}
      {d.payments.map((p) => (
        <WpayReceiptCard
          key={p.payment_id}
          receipt={p}
          cropNames={d.cropNames}
          districtNames={d.districtNames}
          testid="wpay-mine-receipt"
        />
      ))}
    </section>
  );
}
