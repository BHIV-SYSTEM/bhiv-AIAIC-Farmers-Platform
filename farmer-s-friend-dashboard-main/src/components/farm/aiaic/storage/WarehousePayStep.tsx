import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, ChevronDown, Wallet } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { ProblemCard } from "@/components/farm/aiaic/AiaicBits";
import { CropPicture } from "@/components/farm/aiaic/CropPicture";
import {
  BoxStep,
  CheckStep,
  ChoiceStep,
  ContinueButton,
  DoneNote,
  FieldError,
  Flow,
  Step,
  type CrisisRead,
} from "@/components/farm/aiaic/kit/StepFlow";
import { readForCrisis, useStepFlow } from "@/components/farm/aiaic/kit/useStepFlow";
import {
  PracticeBanner,
  SumLines,
  WarehouseFacts,
  WpayReceiptCard,
  heldReceiptOf,
  useKeyForPress,
  useMyWarehouses,
  useWpayProblemText,
} from "@/components/farm/aiaic/WarehousePay";
import { usePress, useRaiseCrisis } from "@/lib/aiaic-crisis";
import { plainNumber } from "@/lib/aiaic-heard";
import { useMe } from "@/lib/aiaic-me";
import { useScanBeforeRefusing } from "@/lib/aiaic-scan";
import {
  answerLanded,
  dayOf,
  districtName,
  lostCallCode,
  problem,
  rupees,
  type AiaicProblem,
} from "@/lib/aiaic-trade";
import { payMyWarehouse } from "@/lib/aiaic-trade.functions";
import {
  WPAY_QUANTITY_MOST,
  feeWords,
  monthsWords,
  noticeOf,
  quantityWords,
  wpayRefusalKey,
  type WpayNotice,
  type WpayOfferedForScreen,
  type WpayPaid,
  type WpayWarehouse,
} from "@/lib/aiaic-wpay";
import { useI18n } from "@/lib/i18n";

/*
 * PAY THE WAREHOUSE THROUGH AIAIC, AFTER THE STORAGE ANSWER (push 10, 28 Dec 2026; AIAIC's contract section 17af; the
 * remaining plan's row 39). A fold at the end of the storage page's answer, for a signed-in farmer only (a guest has no
 * such step: paying is an account's), read on its opening and never before the answer: nothing here advises storing,
 * and nothing reaches the storage plan's request, so the decision is never changed or forked.
 *
 * WHAT IT SAYS FIRST, ON EVERY SCREEN WHILE THE OWNER'S SWITCH IS OFF: a practice account, AIAIC's "Practice: no money
 * moves" with the Practice chip and that nothing pressed here takes or sends money (pay the warehouse as today); a real
 * account, that AIAIC takes no warehouse money yet, with each warehouse's own fee as information and no press.
 *
 * THE STEPS (the step kit's, in the earlier look): 1 the warehouse (AIAIC's list, each with its own stated fee), 2 the
 * quantity in that warehouse's own unit (quintals from the answer above where it charges by the quintal; whole bags
 * where it charges by the bag: a bag is never guessed from quintals), 3 the months (fewer months is a smaller
 * payment), 4 AIAIC's notice read and agreed (an unticked box holds the way on), 5 the check: AIAIC's sum with every
 * part, then ONE press that names the amount ("Practise paying" on a practice account). EXPLICIT AND INFORMED CONSENT
 * BEFORE ANY MONEY COULD MOVE: the press is made only after the tick, and carries the notice's version and the language
 * it was read in. AIAIC's record comes after, with the steps it waits for and the words that can be said on it.
 *
 * PUSH 10'S FIX ROUND (AIAIC's check of 29 Dec 2026): ONLY UNDER AN ANSWER THAT SAYS STORE (P10-12; AIAIC's fixed rule
 * `her_warehouse_step_only_under_a_store_answer`): under sell now or not sure there is no step at all, so nothing here
 * pushes the storage the answer advised against. Under store, the answer's own best months are chosen first and said,
 * and a warehouse whose monthly rate is above the rate the answer was worked out with is said so (both AIAIC's
 * figures). The check says every month is paid at the press and is not given back once the warehouse is paid (P10-11).
 * A real account whose list AIAIC holds back (the owner's setting, P10-3) reads only that AIAIC takes no warehouse
 * money yet.
 */

const STEPS = [
  { id: "warehouse" },
  { id: "quantity" },
  { id: "months" },
  { id: "notice" },
  { id: "check" },
];

type Unit = "quintal" | "bag";
type Quantity = { unit: Unit; n: number };
type Answers = {
  warehouse: string | null;
  quantity: Quantity | null;
  months: number | null;
  notice: string | null;
};

const lang3 = (lang: string): "en" | "mr" | "hi" => (lang === "mr" || lang === "hi" ? lang : "en");

/** A typed quantity, its digits Devanagari or Latin: a number of the unit, else the error's word key. */
export function quantityTyped(text: string, unit: Unit): { n: number } | { error: string } {
  const n = plainNumber(text);
  const plain = text
    .trim()
    .replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
    .replace(/^0+(?=\d)/, "");
  if (n === null || !/^\d*(\.\d{0,2})?$/.test(plain))
    return { error: "aiaic.wpay.qty.error_number" };
  if (unit === "bag" && !Number.isInteger(n)) return { error: "aiaic.wpay.qty.error_whole" };
  if (n <= 0 || n > WPAY_QUANTITY_MOST) return { error: "aiaic.wpay.qty.error_range" };
  return { n };
}

/** The page's crisis reader for a box (the page's own scan; a crisis raises AIAIC's card to the page). */
function useCrisisRead(lang: "en" | "mr" | "hi"): CrisisRead {
  const scan = useScanBeforeRefusing();
  const raise = useRaiseCrisis();
  useEffect(() => {
    if (scan.inCrisis) raise?.(problem("crisis", { crisis: scan.crisis }));
  }, [scan.inCrisis, scan.crisis, raise]);
  const now = useRef(scan);
  now.current = scan;
  return useCallback<CrisisRead>((words) => readForCrisis(now.current, words, lang), [lang]);
}

/** The fold, for a signed-in farmer once the storage answer is on the page, and only under one that says store. */
export function WarehousePayStep({
  crop,
  cropShown,
  district,
  quantityQ,
  verdict,
  bestMonths = null,
  answerRate = null,
}: {
  /** the crop the answer is for, as AIAIC's lists name it (its key) */
  crop: string;
  /** its name in the reader's language, for the record */
  cropShown: string;
  district: string;
  /** the quintals given in the steps above, or null (an example was priced) */
  quantityQ: number | null;
  /** the storage answer's own verdict (`store`, `sell_now`, `unsure`): the step is drawn under `store` only */
  verdict: string | null | undefined;
  /** the months the answer found best, or null */
  bestMonths?: number | null;
  /** the storage rate a quintal a month the answer was worked out with (its `storage_cost`), or null */
  answerRate?: number | null;
}) {
  const { t } = useI18n();
  const me = useMe();
  const [open, setOpen] = useState(false);
  if (!me.data?.signedIn || !crop || verdict !== "store") return null;
  return (
    <details
      className="group rounded-3xl border-2 border-border bg-card"
      data-testid="store-wpay"
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary
        className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-4 text-base font-bold text-foreground"
        data-testid="store-wpay-open"
      >
        <span className="flex min-w-0 items-center gap-2">
          <Wallet aria-hidden className="size-5 shrink-0 text-primary" />
          <span className="min-w-0 break-words">{t("aiaic.wpay.title")}</span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      {open ? (
        <div className="space-y-3 px-3 pb-4 sm:px-4" data-testid="store-wpay-body">
          <PayBody
            crop={crop}
            cropShown={cropShown}
            district={district}
            quantityQ={quantityQ}
            bestMonths={bestMonths}
            answerRate={answerRate}
          />
        </div>
      ) : null}
    </details>
  );
}

function PayBody({
  crop,
  cropShown,
  district,
  quantityQ,
  bestMonths,
  answerRate,
}: {
  crop: string;
  cropShown: string;
  district: string;
  quantityQ: number | null;
  bestMonths: number | null;
  answerRate: number | null;
}) {
  const { t } = useI18n();
  const first = useMyWarehouses({ district });
  if (first.isPending)
    return (
      <p
        role="status"
        className="text-base font-semibold text-muted-foreground"
        data-testid="store-wpay-reading"
      >
        {t("aiaic.wpay.reading")}
      </p>
    );
  const got = first.data && first.data.ok ? first.data.data : null;
  if (!got) {
    const p = first.data && !first.data.ok ? first.data.problem : problem(lostCallCode("read"));
    if (p.code === "not_found")
      return (
        <p
          role="status"
          className="text-base font-bold text-foreground"
          data-testid="store-wpay-not-on-server"
        >
          {t("aiaic.wpay.not_on_server")}
        </p>
      );
    return <ProblemCard problem={p} onRetry={() => void first.refetch()} />;
  }
  const payable = got.practice || got.real_open;
  return (
    <>
      {got.practice ? (
        <PracticeBanner said={got.practice_said} testid="store-wpay-practice" />
      ) : !got.real_open ? (
        <p
          role="note"
          className="rounded-xl border-2 border-amber-500/40 bg-amber-500/10 px-3 py-2 text-base font-bold text-foreground"
          data-testid="store-wpay-not-open"
          data-code={got.why_not ?? ""}
        >
          {t("aiaic.wpay.not_open")}
        </p>
      ) : null}
      {/* the crop to store, as its sample picture beside its name (push 13, 2.4's A11), where warehouses follow: after
          the practice line, which stays first; a step that says only its line draws none */}
      {!got.fees_held && got.warehouses.length > 0 ? (
        <div className="flex items-center gap-3" data-testid="store-wpay-crop">
          <CropPicture crop={crop} size="header" testid="store-wpay-pic" />
          <p className="min-w-0 break-words text-base font-bold text-foreground">{cropShown}</p>
        </div>
      ) : null}
      {got.fees_held ? null : got.warehouses.length === 0 ? (
        <p className="text-base font-semibold text-foreground" data-testid="store-wpay-none">
          {t("aiaic.wpay.none")}
        </p>
      ) : payable ? (
        <>
          <p className="text-base text-foreground" data-testid="store-wpay-intro">
            {t("aiaic.wpay.intro")}
          </p>
          <PayFlow
            offered={got}
            crop={crop}
            cropShown={cropShown}
            district={district}
            quantityQ={quantityQ}
            bestMonths={bestMonths}
            answerRate={answerRate}
          />
        </>
      ) : (
        <div className="space-y-2" data-testid="store-wpay-info">
          <p className="text-base font-bold text-foreground">{t("aiaic.wpay.not_open_list")}</p>
          {got.warehouses.map((w) => (
            <div key={w.user_id} className="rounded-2xl border-2 border-border p-3">
              <WarehouseFacts
                w={w}
                districtNames={got.districtNames}
                testid="store-wpay-info-warehouse"
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** AIAIC's notice, its lines in the reader's language, its first as the heading (as the payout form draws a notice). */
function NoticeLines({ notice }: { notice: WpayNotice }) {
  const { lang } = useI18n();
  return (
    <div
      className="space-y-1 rounded-xl bg-muted p-3 text-sm text-foreground"
      data-testid="store-wpay-notice"
      data-version={notice.version}
    >
      {notice[lang3(lang)].map((p, i) => (
        <p key={i} className={i === 0 ? "font-extrabold" : ""}>
          {p}
        </p>
      ))}
    </div>
  );
}

function PayFlow({
  offered,
  crop,
  cropShown,
  district,
  quantityQ,
  bestMonths,
  answerRate,
}: {
  offered: WpayOfferedForScreen;
  crop: string;
  cropShown: string;
  district: string;
  quantityQ: number | null;
  bestMonths: number | null;
  answerRate: number | null;
}) {
  const { t, lang } = useI18n();
  const l = lang3(lang);
  const qc = useQueryClient();
  const say = useWpayProblemText();
  const read = useCrisisRead(l);
  const press = usePress();
  const key = useKeyForPress();
  const payFn = useServerFn(payMyWarehouse);
  const agreeId = useId();
  // THE ANSWER'S OWN BEST MONTHS, CHOSEN FIRST (P10-12): changed with one tap like any other step
  const best =
    typeof bestMonths === "number" &&
    Number.isInteger(bestMonths) &&
    bestMonths >= 1 &&
    bestMonths <= offered.months_max
      ? bestMonths
      : null;
  const [a, setA] = useState<Answers>({
    warehouse: null,
    quantity: null,
    months: best,
    notice: null,
  });
  // a newer notice AIAIC's refusal named: shown to be read again, never agreed to by itself
  const [newer, setNewer] = useState<WpayNotice | null>(null);
  const notice = newer ?? offered.notice;
  const [ticked, setTicked] = useState(false);
  const [unticked, setUnticked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [refusal, setRefusal] = useState<AiaicProblem | null>(null);
  const [paid, setPaid] = useState<WpayPaid | null>(null);

  const chosen = offered.warehouses.find((w) => w.user_id === a.warehouse) ?? null;
  const unit: Unit = chosen?.fee?.unit ?? "quintal";
  const bagKg = chosen?.fee?.bag_kg ?? null;
  const quantity = a.quantity && a.quantity.unit === unit ? a.quantity : null;
  const agreed = Boolean(notice && a.notice === notice.version);
  const flow = useStepFlow("wpay", STEPS, {
    fixedCount: true,
    param: null,
    title: t("aiaic.wpay.title"),
    answers: {
      warehouse: a.warehouse,
      quantity,
      months: a.months,
      notice: agreed ? a.notice : null,
      check: null,
    },
  });

  // AIAIC'S SUM for the chosen warehouse, its quantity and the months: asked once all three are given
  const ready = Boolean(chosen && quantity && a.months);
  const sumRead = useMyWarehouses({
    district,
    quantity: ready && quantity ? quantity.n : undefined,
    months: ready && a.months ? a.months : undefined,
    enabled: ready,
  });
  const priced =
    ready && sumRead.data && sumRead.data.ok
      ? (sumRead.data.data.warehouses.find((w) => w.user_id === a.warehouse) ?? null)
      : null;
  const sum = priced?.sum ?? null;

  const chooseWarehouse = (id: string) => {
    const w = offered.warehouses.find((x) => x.user_id === id);
    if (!w) return;
    const u: Unit = w.fee?.unit ?? "quintal";
    setA((x) => ({
      ...x,
      warehouse: id,
      // the quantity kept in the same unit; from the steps above where it charges by the quintal; else asked
      quantity:
        x.quantity && x.quantity.unit === u
          ? x.quantity
          : u === "quintal" && typeof quantityQ === "number" && quantityQ > 0
            ? { unit: u, n: quantityQ }
            : null,
    }));
    setRefusal(null);
    void flow.finish();
  };

  /** What holds the press, said beside it (the button stays in reach): nothing once AIAIC priced it and can take it. */
  let held: string | null = null;
  if (!notice) held = t("aiaic.wpay.no_notice");
  else if (ready && sumRead.isPending) held = t("aiaic.wpay.sum.reading");
  else if (ready && sumRead.data && !sumRead.data.ok) held = say(sumRead.data.problem);
  else if (ready && sumRead.isError) held = say(problem(lostCallCode("read")));
  else if (!priced) held = t("aiaic.wpay.sum_why.other");
  else if (!sum)
    held =
      priced.sum_why === "whole_bags_only"
        ? t("aiaic.wpay.sum_why.whole_bags_only")
        : t("aiaic.wpay.sum_why.other");
  else if (!priced.can_pay) {
    const k = priced.why_not ? wpayRefusalKey(priced.why_not) : null;
    held = k ? t(k) : t("aiaic.wpay.sum_why.other");
  }
  const action = offered.practice
    ? sum
      ? t("aiaic.wpay.press.practice", { amount: rupees(sum.amount_inr) })
      : t("aiaic.wpay.press.practice_plain")
    : sum
      ? t("aiaic.wpay.press.real", { amount: rupees(sum.amount_inr) })
      : t("aiaic.wpay.press.real_plain");

  const send = async () => {
    if (!chosen || !quantity || !a.months || !notice || !agreed) return;
    setBusy(true);
    setRefusal(null);
    try {
      const r = await press(() =>
        payFn({
          data: {
            key: key.now(),
            warehouse_user_id: chosen.user_id,
            crop,
            quantity: quantity.n,
            months: a.months as number,
            agreed: true,
            notice_version: notice.version,
            read_in: l,
          },
        }),
      );
      key.after(r);
      setLost(!answerLanded(r));
      if (r.ok) {
        setPaid(r.data);
        await qc.invalidateQueries({ queryKey: ["aiaic-wpay-mine"] });
        return;
      }
      setRefusal(r.problem);
      if (r.problem.code === "unknown_notice_version" || r.problem.code === "consent_required") {
        // the notice changed while it was read: the new one is shown, the tick goes, and the step opens again
        const n = noticeOf(r.problem.facts?.["notice"]);
        if (n) setNewer(n);
        setTicked(false);
        setA((x) => ({ ...x, notice: null }));
        flow.markAgain("notice");
      }
    } finally {
      setBusy(false);
    }
  };

  if (paid)
    return (
      <div className="space-y-3" data-testid="store-wpay-done">
        <DoneNote
          testid="store-wpay-done-note"
          day={dayOf(paid.payment.steps.paid) || null}
          next={t(paid.payment.practice ? "aiaic.wpay.done.practice" : "aiaic.wpay.done.real")}
        />
        <WpayReceiptCard
          receipt={paid.payment}
          cropNames={{ [crop]: cropShown }}
          districtNames={offered.districtNames}
          testid="store-wpay-receipt"
          onChanged={(p) => setPaid(p)}
        />
        <Link
          to="/payments"
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-5 text-base font-bold text-foreground"
          data-testid="store-wpay-to-payments"
        >
          {t("aiaic.wpay.to_payments")}
          <ArrowRight aria-hidden className="size-5" />
        </Link>
      </div>
    );

  const held2 = heldReceiptOf(refusal);
  const named = (w: WpayWarehouse) => {
    const fee = w.fee ? feeWords(t, w.fee) : "";
    const place = districtName(offered.districtNames, w.district);
    return place
      ? t("aiaic.wpay.choice", { name: w.display_name, district: place, fee })
      : t("aiaic.wpay.choice_plain", { name: w.display_name, fee });
  };
  const months = Array.from({ length: offered.months_max }, (_, i) => i + 1);
  const qtyLabel =
    unit === "bag"
      ? bagKg !== null
        ? t("aiaic.wpay.qty.bag", { kg: bagKg })
        : t("aiaic.wpay.qty.bag_plain")
      : t("aiaic.wpay.qty.quintal");
  return (
    <Flow flow={flow} label={t("aiaic.wpay.flow")} testid="store-wpay-flow">
      <Step
        {...flow.stepProps("warehouse")}
        testid="store-wpay-step-warehouse"
        title={t("aiaic.wpay.step.warehouse")}
        summary={chosen ? chosen.display_name : null}
      >
        <ChoiceStep<string>
          label={t("aiaic.wpay.choose")}
          testid="store-wpay-warehouses"
          className="grid grid-cols-1 gap-2"
          choices={offered.warehouses.map((w) => ({
            value: w.user_id,
            label: named(w),
            testid: `store-wpay-warehouse-${w.user_id}`,
          }))}
          pressed={(v) => v === a.warehouse}
          onChoose={chooseWarehouse}
        />
      </Step>
      <Step
        {...flow.stepProps("quantity")}
        testid="store-wpay-step-quantity"
        title={t("aiaic.wpay.step.quantity")}
        summary={quantity ? quantityWords(t, quantity.n, unit, bagKg) : null}
        why={
          unit === "bag"
            ? t("aiaic.wpay.qty.hint_bag")
            : typeof quantityQ === "number"
              ? t("aiaic.wpay.qty.hint_quintal")
              : null
        }
      >
        <BoxStep
          testid="store-wpay-qty"
          read={read}
          boxRef={flow.stepProps("quantity").boxRef}
          boxes={[
            {
              name: "quantity",
              label: qtyLabel,
              value: quantity
                ? String(quantity.n)
                : unit === "quintal" && typeof quantityQ === "number"
                  ? String(quantityQ)
                  : "",
              given: Boolean(quantity) || (unit === "quintal" && typeof quantityQ === "number"),
              inputMode: unit === "bag" ? "numeric" : "decimal",
              maxLength: 12,
              check: (text) => {
                const got = quantityTyped(text, unit);
                return "error" in got ? got.error : null;
              },
            },
          ]}
          onDone={(v) => {
            const got = quantityTyped(v["quantity"] ?? "", unit);
            if ("error" in got) return;
            setA((x) => ({ ...x, quantity: { unit, n: got.n } }));
            void flow.finish();
          }}
        />
      </Step>
      <Step
        {...flow.stepProps("months")}
        testid="store-wpay-step-months"
        title={t("aiaic.wpay.step.months")}
        summary={a.months ? monthsWords(t, a.months) : null}
        why={
          best
            ? `${t("aiaic.wpay.months.best", { months: monthsWords(t, best) })} ${t("aiaic.wpay.months.hint")}`
            : t("aiaic.wpay.months.hint")
        }
      >
        <ChoiceStep<number>
          label={t("aiaic.wpay.months.ask")}
          testid="store-wpay-months"
          className="grid grid-cols-2 gap-2 sm:grid-cols-3"
          choices={months.map((n) => ({
            value: n,
            label: monthsWords(t, n),
            testid: `store-wpay-month-${n}`,
          }))}
          pressed={(v) => v === a.months}
          onChoose={(v) => {
            setA((x) => ({ ...x, months: v }));
            void flow.finish();
          }}
        />
      </Step>
      <Step
        {...flow.stepProps("notice")}
        testid="store-wpay-step-notice"
        title={t("aiaic.wpay.step.notice")}
        summary={t("aiaic.wpay.agreed")}
      >
        {notice ? (
          <NoticeLines notice={notice} />
        ) : (
          <p className="text-base font-bold text-foreground" data-testid="store-wpay-no-notice">
            {t("aiaic.wpay.no_notice")}
          </p>
        )}
        <label className="flex min-h-12 items-start gap-3 text-base font-semibold text-foreground">
          <input
            type="checkbox"
            className="mt-0.5 size-6 shrink-0"
            checked={ticked}
            disabled={!notice}
            aria-describedby={unticked && !ticked ? agreeId : undefined}
            onChange={(e) => {
              setTicked(e.target.checked);
              if (e.target.checked) setUnticked(false);
            }}
            data-testid="store-wpay-agree"
          />
          {t("aiaic.wpay.agree")}
        </label>
        {unticked && !ticked ? (
          <FieldError id={agreeId} testid="store-wpay-agree-error">
            {t(notice ? "aiaic.wpay.agree_first" : "aiaic.wpay.no_notice")}
          </FieldError>
        ) : null}
        <ContinueButton
          testid="store-wpay-notice-continue"
          onClick={() => {
            if (notice && ticked) {
              setA((x) => ({ ...x, notice: notice.version }));
              void flow.finish();
            } else setUnticked(true);
          }}
        />
      </Step>
      <Step
        {...flow.stepProps("check")}
        testid="store-wpay-step-check"
        title={t("aiaic.wpay.step.check")}
        onChange={null}
      >
        <CheckStep
          testid="store-wpay-check"
          action={action}
          pending={busy}
          retry={lost}
          held={held}
          onPress={send}
          parts={[
            {
              key: "warehouse",
              label: t("aiaic.wpay.part.warehouse"),
              value: chosen ? chosen.display_name : "—",
              onChange: () => void flow.change("warehouse"),
            },
            {
              key: "quantity",
              label: t("aiaic.wpay.part.quantity"),
              value: quantity ? quantityWords(t, quantity.n, unit, bagKg) : "—",
              onChange: () => void flow.change("quantity"),
            },
            {
              key: "months",
              label: t("aiaic.wpay.part.months"),
              value: a.months ? monthsWords(t, a.months) : "—",
              onChange: () => void flow.change("months"),
            },
            {
              key: "notice",
              label: t("aiaic.wpay.part.notice"),
              value: t("aiaic.wpay.agreed"),
              onChange: () => void flow.change("notice"),
            },
            {
              key: "amount",
              label: t("aiaic.wpay.part.amount"),
              value: sum ? rupees(sum.amount_inr) : "—",
            },
          ]}
          answer={
            refusal ? (
              <div className="space-y-2">
                <p
                  className="text-base font-bold text-destructive"
                  data-testid="store-wpay-refused"
                >
                  {say(refusal)}
                </p>
                {held2 ? (
                  <WpayReceiptCard
                    receipt={held2}
                    cropNames={{ [crop]: cropShown }}
                    districtNames={offered.districtNames}
                    testid="store-wpay-held"
                    onChanged={() => {
                      setRefusal(null);
                      void qc.invalidateQueries({ queryKey: ["aiaic-wpay-offered"] });
                    }}
                  />
                ) : null}
              </div>
            ) : null
          }
        >
          {chosen ? (
            <WarehouseFacts
              w={chosen}
              districtNames={offered.districtNames}
              testid="store-wpay-chosen"
              named={false}
            />
          ) : null}
          {sum ? (
            <SumLines sum={sum} fee={chosen?.fee ?? null} bagKg={bagKg} testid="store-wpay-sum" />
          ) : null}
          {best && a.months === best ? (
            <p className="text-sm text-foreground" data-testid="store-wpay-check-best">
              {t("aiaic.wpay.months.best", { months: monthsWords(t, best) })}
            </p>
          ) : null}
          {chosen?.fee?.per_quintal_month_inr != null &&
          typeof answerRate === "number" &&
          chosen.fee.per_quintal_month_inr > answerRate ? (
            <p className="text-sm font-bold text-foreground" data-testid="store-wpay-check-dearer">
              {t("aiaic.wpay.fee_above", {
                its: rupees(chosen.fee.per_quintal_month_inr),
                answer: rupees(answerRate),
              })}
            </p>
          ) : null}
          <p className="text-sm text-foreground" data-testid="store-wpay-check-months-paid">
            {t("aiaic.wpay.check.months_paid_now")}
          </p>
          {offered.practice ? (
            <p
              className="text-sm font-bold text-foreground"
              data-testid="store-wpay-check-practice"
            >
              {offered.practice_said?.[l] ?? t("aiaic.wpay.practice_said")}
            </p>
          ) : null}
        </CheckStep>
      </Step>
    </Flow>
  );
}
