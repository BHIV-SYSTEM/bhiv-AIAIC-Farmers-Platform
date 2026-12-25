/**
 * WHAT SHE RECEIVES FROM AIAIC, BEFORE ANYTHING HAPPENS, AND WHERE IT GOES (28 Oct 2026; the owner: "the farmer needs to
 * see the final price clearly that will be received from AIAIC platform once the buyers pays this will increase trust
 * and reliability with clear visibility of what will happen").
 *
 * AIAIC's own figures for her order (`from_aiaic`): her amount, large; how it is worked out (her price, less her part of
 * AIAIC's commission and 18% GST on it); then each step as AIAIC says it (`steps`: a transfer the team recorded by hand
 * is "sent", never "reached"), with a TEST mark when no real money moved. The order's own link decides whether the card
 * shows, not today's setting. Her UPI ID or bank account is given here by her own press, after the notice AIAIC holds
 * (`x_notice`, in her language; its version and the language are said back with her press); it goes to AIAIC's payments
 * provider (since 4 Nov 2026 Cashfree, as AIAIC names it: `x_destination.provider`) and AIAIC keeps only a masked hint.
 * She removes it here by her own press too, and AIAIC asks that provider to delete it (the audit of 28 Oct 2026:
 * MONEY-07, -11; PRIVACY-03, -04, -05, -14). A bank account's name is Cashfree's rule: English letters and spaces
 * only, said as a plain hint by the box, never changed for her (AIAIC's `account_name_letters_only`). NO RULE OF
 * THIS PHONE KEEPS HER WORDS FROM THE DISTRESS SCAN (the audit of 4 Nov 2026, AN-1; the platform's rule D-105): since
 * 29 Nov 2026 her details are on the step kit (`DestinationForm`'s own comment), where Continue reads her words for
 * distress before any refusal of this phone, and her press, as before, has them read first wherever this phone would
 * refuse, as the registration form does; a crisis gets AIAIC's crisis card, anything else the refusal in AIAIC's own code. Words
 * in the account or IFSC box are read too, never a digit typed in either box or a well-formed IFSC (the re-check, RC-3,
 * RC2-4): the account box keeps the spaces she types (they leave the number only when it goes to AIAIC), and the IFSC
 * box cuts nothing off.
 * A press whose bank boxes hold words has them read first even when nothing here would refuse it (AIAIC's own reader
 * misses them once the number's spaces are gone), and the account is held to AIAIC's own rule after the scan, so a
 * press never sends more than AIAIC takes (the re-check, RC2-3).
 */
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Circle, IndianRupee, Loader2 } from "lucide-react";
import { useCallback, useId, useMemo, useRef, useState } from "react";

import { problemShown, useScanBeforeRefusing } from "@/lib/aiaic-scan";
import type {
  AiaicProblem,
  DestinationTyped,
  FromAiaic,
  XDestination,
  XNotice,
} from "@/lib/aiaic-trade";
import {
  dayOf,
  destinationName,
  holdsShown,
  moneySteps,
  pressDestination,
  pressed,
  problem as problemOf,
  providerKey,
  newPressKey,
  sendingSaid,
} from "@/lib/aiaic-trade";
import { usePress } from "@/lib/aiaic-crisis";
import { endMyDestination, giveMyDestination, sayItReachedMe } from "@/lib/aiaic-trade.functions";
import { destinationBoxes, destinationParts } from "@/lib/aiaic-dest-steps";
import { useI18n } from "@/lib/i18n";

import { ProblemCard } from "./AiaicBits";
import {
  BoxStep,
  CheckStep,
  ChoiceStep,
  ContinueButton,
  FieldError,
  Flow,
  Step,
  type CrisisRead,
} from "./kit/StepFlow";
import { readForCrisis, useStepFlow, type StepDef } from "./kit/useStepFlow";

const rupees = (n: number | null | undefined) =>
  n === null || n === undefined
    ? "—"
    : `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// a new key for EVERY press (PRIVACY-05): a corrected detail after a refusal is a new request, never a replay
const newKey = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `ann-${crypto.randomUUID()}`
    : `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
type Problem = Parameters<typeof ProblemCard>[0]["problem"];

function NoticeText({ notice }: { notice: XNotice }) {
  const { lang } = useI18n();
  const paragraphs = notice[lang === "mr" || lang === "hi" ? lang : "en"];
  return (
    <div
      className="space-y-1 rounded-xl bg-muted p-3 text-sm text-foreground"
      data-testid="aiaic-x-notice"
    >
      {paragraphs.map((p, i) => (
        <p key={i} className={i === 0 ? "font-extrabold" : ""}>
          {p}
        </p>
      ))}
    </div>
  );
}

/** Her press to remove her details; each sentence names the provider AIAIC names for them (`providerKey`), else none. */
function RemoveDestination({ provider }: { provider: string | null | undefined }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const fn = useServerFn(endMyDestination);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [said, setSaid] = useState<ReturnType<typeof providerKey> | null>(null);
  const remove = async () => {
    setBusy(true);
    setProblem(null);
    const r = await fn({ data: { key: newKey() } });
    setBusy(false);
    setAsking(false);
    if (r.ok) {
      setSaid(
        providerKey(
          r.data.closure === "done" ? "aiaic.dest.removed" : "aiaic.dest.removed_pending",
          r.data.provider ?? provider,
        ),
      );
      await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
    } else setProblem(r.problem);
  };
  if (said) return <p className="text-sm font-bold text-foreground">{t(said.key, said.values)}</p>;
  const ask = providerKey("aiaic.dest.remove_ask", provider);
  return (
    <div className="space-y-2">
      {asking ? (
        <div
          className="space-y-2 rounded-xl border-2 border-border p-3"
          data-testid="aiaic-dest-remove-ask"
        >
          <p className="text-sm font-semibold text-foreground">{t(ask.key, ask.values)}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void remove()}
              className="flex min-h-11 items-center gap-2 rounded-xl bg-destructive px-3 text-base font-bold text-destructive-foreground disabled:opacity-50"
            >
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {t("aiaic.dest.remove_yes")}
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
            >
              {t("aiaic.dest.keep")}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
          data-testid="aiaic-dest-remove"
        >
          {t("aiaic.dest.remove")}
        </button>
      )}
      {problem ? <ProblemCard problem={problem} /> : null}
    </div>
  );
}

/**
 * HER PAYOUT DETAILS ON THE STEP KIT (29 Nov 2026; lane A2b, item 2: A-D287, ANN-W5; DESIGN_UPDATE_2026-11-11 C.2 to
 * C.11; lane A-b's plan of 12 Nov 2026). Four steps, one decision a screen, a fixed count:
 *   1. KIND: a UPI ID or a bank account (a large amount: the bank first, and the line that a UPI ID cannot take it);
 *   2. HER DETAILS: the kit's boxes (the UPI ID; or the name with Cashfree's rule as its hint, the account, the IFSC). On
 *      Continue the CRISIS READER FIRST (the shared scan, D-105): each box's words as the press reads them today
 *      (`destinationWords`' parts: no digit, and no IFSC in its shape, ever goes to the scan), then each box's own refusal
 *      beside it (`destinationBoxRefusal`: `destinationRefusal`'s rules by box, the same codes); a crisis gets AIAIC's
 *      crisis card and nothing moves;
 *   3. AIAIC'S NOTICE in her language, and her tick (no notice: nothing can be saved, and the step says why);
 *   4. THE CHECK: what AIAIC will be given, each part with Change, then ONE press, "Save where my money goes".
 * THE PRESS IS TODAY'S, UNCHANGED: `send` is the shared `pressDestination` over her form as typed (her words read for
 * distress first wherever this phone would refuse, or her bank boxes hold words), and `give` sends the same body as the
 * one-screen form did, byte for byte (the sell kit suite's KA20P holds it against the bodies recorded from that form),
 * under a new key every press. AIAIC decides; its refusal is said under the check, her details kept.
 * NOTHING SHE TYPED IS LOST: the form keeps each box's text (in memory only) while its step is closed, so Change, a step
 * back, a refusal or a crisis card opens her boxes as she left them; a kind changed opens her details to check again.
 */
export function DestinationForm({
  dest,
  notice,
  largeAmount = false,
}: {
  dest: XDestination | null | undefined;
  notice: XNotice | null | undefined;
  /** AIAIC says her amount is Rs 1,00,000 or more: a UPI ID cannot receive it in one payment (R3-MONEY-C) */
  largeAmount?: boolean;
}) {
  const { t, lang } = useI18n();
  const activeLang = lang === "mr" || lang === "hi" ? lang : "en";
  const qc = useQueryClient();
  const fn = useServerFn(giveMyDestination);
  const scan = useScanBeforeRefusing();
  const formId = useId();
  const noticeVersion = notice ? notice.version : null;
  const steps = useMemo<StepDef[]>(
    () => [
      { id: "kind" },
      // her details were given for the kind chosen: another kind opens them to check again
      { id: "details", fits: (a) => a["details"] === a["kind"] },
      // her tick was on this notice: a new notice opens it again
      { id: "notice", fits: (a) => noticeVersion !== null && a["notice"] === noticeVersion },
      { id: "check" },
    ],
    [noticeVersion],
  );
  const flow = useStepFlow(`dest-${formId}`, steps, {
    fixedCount: true,
    param: null,
    title: t("aiaic.dest.title"),
  });
  const kind: "upi_id" | "bank_account" =
    flow.answers["kind"] === "bank_account" ? "bank_account" : "upi_id";
  const tooLarge = (
    <p className="text-sm font-bold text-warning" data-testid="aiaic-dest-upi-too-large">
      {t("aiaic.dest.upi_one_lakh")}
    </p>
  );
  const [upi, setUpi] = useState("");
  const [name, setName] = useState("");
  const [account, setAccount] = useState("");
  const [ifsc, setIfsc] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [unagreed, setUnagreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [changing, setChanging] = useState(false);
  // THE CRISIS READER HER BOXES ARE READ BY ON CONTINUE (the kit's C.7): the shared scan, each read a new press (the last
  // crisis card goes, as `send` clears it)
  const scanNow = useRef(scan);
  scanNow.current = scan;
  const read = useCallback<CrisisRead>(
    async (words) => {
      scanNow.current.reset();
      return readForCrisis(scanNow.current, words, activeLang);
    },
    [activeLang],
  );
  if (dest && dest.ready && !changing) {
    return (
      <div className="space-y-2 rounded-2xl bg-muted p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-foreground">
            {t(`aiaic.dest.kind.${dest.kind}`)}: <span className="font-black">{dest.hint}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setAgreed(false); // a replacement needs her own fresh press (PRIVACY-14)
              setChanging(true);
            }}
            className="min-h-11 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold"
          >
            {t("aiaic.dest.change")}
          </button>
        </div>
        {largeAmount && dest.kind === "upi_id" ? tooLarge : null}
        <RemoveDestination provider={dest.provider} />
      </div>
    );
  }
  const typed: DestinationTyped = {
    kind,
    upi,
    name,
    account,
    ifsc,
    agreed,
    notice: Boolean(notice),
  };
  const give = async () => {
    if (!notice) return;
    setBusy(true);
    const body =
      kind === "upi_id"
        ? { kind, upi_id: upi.trim() }
        : {
            kind,
            // as Cashfree's rule read it: her words joined by single spaces (AIAIC joins them so too)
            name: destinationName(name),
            // the box keeps her spaces, so her words reach the scan as typed; AIAIC gets the number without them
            account_number: account.replace(/\s/g, ""),
            ifsc: ifsc.trim().toUpperCase(),
          };
    let r: Awaited<ReturnType<typeof fn>>;
    try {
      // a call that throws (this server not reached, an input it refuses) is said as the form's own failure line, AIAIC
      // not answering (`pressed`), and Save never spins for good (the re-check of 4 Nov 2026, RC2-3)
      r = await pressed(() =>
        fn({
          data: {
            key: newKey(),
            agreed: true,
            replace: Boolean(dest),
            notice_version: notice.version,
            read_in: lang === "mr" || lang === "hi" ? lang : "en",
            ...body,
          },
        }),
      );
    } finally {
      setBusy(false);
    }
    if (r.ok) {
      setUpi("");
      setAccount("");
      setIfsc("");
      setName("");
      setAgreed(false);
      setChanging(false);
      flow.reset();
      await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
    } else {
      setProblem(r.problem);
      if (r.problem.code === "unknown_notice_version") {
        // the notice changed while she read it: her tick goes, and the notice opens again for her to read
        setAgreed(false);
        flow.markAgain("notice");
        await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
      }
    }
  };
  // her press (the check step's one button): her words are read for distress BEFORE a refusal is said or the form is
  // sent, as the registration form does (`useScanBeforeRefusing`); a press with only her bank's details goes to AIAIC,
  // whose middleware reads every body first
  const send = async () => {
    setProblem(null);
    scan.reset();
    await pressDestination(typed, {
      refuse: (words, refusal) =>
        scan.refuse(words, activeLang, refusal, (code) => setProblem(problemOf(code))),
      readFirst: (words) => scan.readFirst(words, activeLang, give),
      give,
    });
  };
  // AIAIC's crisis card outranks everything (`ProblemCard` raises it to the page's gate)
  const shown = problemShown(scan, problem);
  // her boxes as the kit draws them, and the check's parts: what AIAIC will be given (module functions, below)
  const boxes = destinationBoxes(t, kind, { upi, name, account, ifsc });
  // her typing, kept by the form while its step is closed (in memory only: never the address, storage or the cache)
  const keep = (box: string, text: string) => {
    if (box === "upi") setUpi(text);
    else if (box === "name") setName(text);
    else if (box === "account") setAccount(text);
    else if (box === "ifsc") setIfsc(text);
  };
  const toDetails = () => void flow.change("details");
  const parts = destinationParts(t, typed).map((p) => ({ ...p, onChange: toDetails }));
  const kindChosen = flow.answers["kind"] ? t(`aiaic.dest.kind.${kind}`) : null;
  return (
    <div
      className="space-y-3 rounded-2xl border-2 border-primary/40 p-3"
      data-testid="aiaic-destination-form"
    >
      <Flow flow={flow} label={t("aiaic.dest.title")} testid="aiaic-dest-flow">
        <Step
          {...flow.stepProps("kind")}
          testid="aiaic-dest-kind-step"
          title={t("aiaic.dest.title")}
          summary={kindChosen}
        >
          <ChoiceStep<"upi_id" | "bank_account">
            label={t("aiaic.dest.title")}
            testid="aiaic-dest-kinds"
            choices={(largeAmount
              ? (["bank_account", "upi_id"] as const)
              : (["upi_id", "bank_account"] as const)
            ).map((k) => ({
              value: k,
              label: t(`aiaic.dest.kind.${k}`),
              testid: `aiaic-dest-kind-${k}`,
            }))}
            pressed={(k) => flow.answers["kind"] === k}
            onChoose={(k) => void flow.choose("kind", k)}
          />
          {largeAmount ? tooLarge : null}
        </Step>
        <Step
          {...flow.stepProps("details")}
          testid="aiaic-dest-details-step"
          title={t("aiaic.dest.step.details")}
          summary={kindChosen}
        >
          {largeAmount && kind === "upi_id" ? tooLarge : null}
          <BoxStep
            key={kind}
            testid="aiaic-dest-boxes"
            read={read}
            boxRef={flow.stepProps("details").boxRef}
            boxes={boxes}
            onType={keep}
            onDone={() => {
              // her details read clean and taken: the last press's crisis card goes, as a new press clears it
              setProblem(null);
              scan.reset();
              void flow.choose("details", kind);
            }}
          />
        </Step>
        <Step
          {...flow.stepProps("notice")}
          testid="aiaic-dest-notice-step"
          title={t("aiaic.dest.step.notice")}
          summary={t("aiaic.dest.agree")}
        >
          {notice ? (
            <NoticeText notice={notice} />
          ) : (
            <p className="text-sm font-bold text-foreground" data-testid="aiaic-dest-no-notice">
              {t("aiaic.dest.no_notice")}
            </p>
          )}
          <label className="mt-2 flex min-h-12 items-start gap-3 text-sm font-semibold text-foreground">
            <input
              type="checkbox"
              className="mt-0.5 size-6 shrink-0"
              checked={agreed}
              disabled={!notice}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            {t("aiaic.dest.agree")}
          </label>
          {unagreed && !agreed ? (
            <FieldError id={`${formId}-agree`} testid="aiaic-dest-agree-error">
              {t(notice ? "aiaic.refused.payout_consent_required" : "aiaic.dest.no_notice")}
            </FieldError>
          ) : null}
          <div className="mt-2">
            <ContinueButton
              testid="aiaic-dest-notice-continue"
              onClick={() => {
                if (notice && agreed) void flow.choose("notice", notice.version);
                else setUnagreed(true);
              }}
            />
          </div>
        </Step>
        <Step
          {...flow.stepProps("check")}
          testid="aiaic-dest-check-step"
          title={t("aiaic.dest.step.check")}
          onChange={null}
        >
          <CheckStep
            testid="aiaic-dest-check"
            action={t("aiaic.dest.save")}
            pending={busy || scan.scanning}
            onPress={send}
            parts={parts}
          />
        </Step>
      </Flow>
      {shown ? <ProblemCard problem={shown} /> : null}
    </div>
  );
}

/**
 * HER "IT REACHED ME" AFTER A HAND TRANSFER (Q37; lane A3, 3 Dec 2026; AIAIC's `from_aiaic.reached_word`): when AIAIC's
 * team paid her by a bank transfer it made by hand, no answer of Cashfree's or her bank's ever comes, so AIAIC lets her
 * say it reached her. Drawn ONLY as AIAIC says (`reached_word`; none: nothing): the press while AIAIC says she can, with
 * the line that it is her own word, never checked by AIAIC, and that it moves no money; after it, her word said as HERS
 * (never as AIAIC's check, never "received" or "confirmed"); while AIAIC's owner's setting is off, that line. Her press
 * sends nothing but itself (its key and her order); a refusal is said in her words.
 */
function ReachedWordPart({
  orderId,
  word,
}: {
  orderId: string;
  word: NonNullable<FromAiaic["reached_word"]>;
}) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const fn = useServerFn(sayItReachedMe);
  const press = usePress();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<AiaicProblem | null>(null);
  const say = async () => {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    const r = await press(() => fn({ data: { key: newPressKey(), order_id: orderId } }));
    setBusy(false);
    if (!r.ok) setProblem(r.problem);
    await qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
  };
  return (
    <div className="mt-3 space-y-2" data-testid="aiaic-reached">
      {word.said ? (
        <p className="text-sm font-bold text-foreground" data-testid="aiaic-reached-said">
          {t("aiaic.reached.said", { day: dayOf(word.said_at) })}
        </p>
      ) : word.can_say ? (
        <>
          <p className="text-sm font-semibold text-foreground">{t("aiaic.reached.ask")}</p>
          <p className="text-sm text-muted-foreground" data-testid="aiaic-reached-note">
            {t("aiaic.reached.note")}
          </p>
          <button
            type="button"
            onClick={() => void say()}
            disabled={busy}
            aria-busy={busy || undefined}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
            data-testid="aiaic-reached-press"
          >
            {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
            {busy ? t("aiaic.kit.sending") : t("aiaic.reached.press")}
          </button>
        </>
      ) : word.why_not === "her_word_off" ? (
        <p className="text-sm font-semibold text-foreground" data-testid="aiaic-reached-off">
          {t("aiaic.reached.off")}
        </p>
      ) : null}
      {problem ? <ProblemCard problem={problem} /> : null}
    </div>
  );
}

export function FromAiaicCard({
  money,
  dest,
  collectThenPay,
  notice,
  calledOff = false,
  orderId,
}: {
  money: FromAiaic | null | undefined;
  dest: XDestination | null | undefined;
  collectThenPay: boolean;
  notice?: XNotice | null | undefined;
  /** her sale was called off (`order_state` cancelled): AIAIC holds nothing for her on it (G-28) */
  calledOff?: boolean;
  /** her order, for her "It reached me" (Q37) */
  orderId?: string | undefined;
}) {
  const { t } = useI18n();
  // the order's own link decides (MONEY-07): a sale already fixed by AIAIC's link shows even after the setting changed
  if (!money || (!collectThenPay && !money.fixed_by_link)) return null;
  const sending = money.sending;
  // each step as AIAIC says it (MONEY-11), with "AIAIC holds your money" between the buyer's payment and AIAIC's send
  // (Round 2, R2-3; DESIGN 2h, A5); an AIAIC that does not say them ticks only what it said: the buyer paid
  const said = money.steps ?? { buyer_paid: money.buyer_paid, sent: false, reached: false };
  const steps = moneySteps(money, calledOff);
  // WHAT AIAIC HOLDS FOR HER NOW, only as AIAIC says it (`holds`): her own amount, never the buyer's total (G-20), and
  // never on a sale called off (G-28)
  const holds = holdsShown(money, calledOff);
  // AIAIC's send in its own state's words, or nothing for a state this app has no words for: never a key (lane A2b)
  const statusKey = sending ? `aiaic.money.status.${sendingSaid(sending)}` : "";
  const statusSaid =
    sending && t(statusKey) !== statusKey ? t(statusKey, { rs: rupees(sending.amount_inr) }) : null;
  return (
    <section
      id="aiaic-from-aiaic"
      className="scroll-mt-24 rounded-3xl border-2 border-primary bg-card p-4"
      data-testid="aiaic-from-aiaic"
    >
      <p className="flex items-center gap-2 text-base font-extrabold text-foreground">
        <IndianRupee className="size-5" aria-hidden />
        {t("aiaic.money.title")}
      </p>
      <p className="mt-1 text-3xl font-black text-primary">{rupees(money.to_her_inr)}</p>
      <p className="text-sm font-semibold text-muted-foreground">
        {t(money.fixed_by_link ? "aiaic.money.fixed" : "aiaic.money.now")}
      </p>
      {holds ? (
        <div
          className="mt-3 space-y-1 rounded-2xl border-2 border-primary/40 bg-primary/10 p-3"
          data-testid="aiaic-money-holds"
          data-waits-for={holds.waits_for}
        >
          <p
            className="text-base font-extrabold text-foreground"
            data-testid="aiaic-money-holds-line"
          >
            {holds.amount_inr !== null
              ? t("aiaic.money.holds.line", { rs: rupees(holds.amount_inr) })
              : t("aiaic.money.holds.line_no_rs")}
          </p>
          <p className="text-sm font-semibold text-foreground" data-testid="aiaic-money-holds-why">
            {t(`aiaic.money.holds.waits_for.${holds.waits_for}`)}
          </p>
          {holds.since ? (
            <p className="text-xs font-semibold text-muted-foreground">
              {t("aiaic.money.holds.since", { day: dayOf(holds.since) })}
            </p>
          ) : null}
        </div>
      ) : null}
      <dl className="mt-3 space-y-1 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="font-semibold text-foreground">{t("aiaic.money.price")}</dt>
          <dd className="font-bold">{rupees(money.price_inr)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="font-semibold text-foreground">
            {t("aiaic.money.commission", { pct: money.commission_percent ?? "—" })}
          </dt>
          <dd className="font-bold">− {rupees(money.commission_inr)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="font-semibold text-foreground">
            {t("aiaic.money.gst", { pct: money.gst_percent ?? "—" })}
          </dt>
          <dd className="font-bold">− {rupees(money.gst_inr)}</dd>
        </div>
        <div className="flex justify-between gap-2 border-t border-border pt-1">
          <dt className="font-extrabold text-foreground">{t("aiaic.money.to_you")}</dt>
          <dd className="font-black">{rupees(money.to_her_inr)}</dd>
        </div>
      </dl>
      <ol className="mt-3 space-y-1.5">
        {steps.map((s) => (
          <li
            key={s.key}
            className="flex items-center gap-2 text-sm font-bold text-foreground"
            data-step={s.key}
            data-state={s.done ? "done" : "todo"}
          >
            {s.done ? (
              <CheckCircle2 className="size-5 text-primary" aria-hidden />
            ) : (
              <Circle className="size-5 text-muted-foreground" aria-hidden />
            )}
            {t(`aiaic.money.step.${s.key}`)}
          </li>
        ))}
      </ol>
      {sending && (statusSaid || sending.utr) ? (
        <p className="mt-2 text-sm font-semibold text-foreground" data-testid="aiaic-money-status">
          {statusSaid}
          {sending.utr ? (
            <span className="ml-1 font-bold">
              {/* the bank reference named in her words (lane A3's builder 3: a fixed English "UTR" stood on her Marathi
                  and Hindi cards); the reference itself is a code, marked so and never translated */}
              {statusSaid ? "· " : ""}
              {t("aiaic.money.utr")}{" "}
              <span lang="en" translate="no">
                {sending.utr}
              </span>
            </span>
          ) : null}
        </p>
      ) : null}
      {/* THE TEAM'S RECORD OF A SMALLER SEND TO HER (lane D1's WI-A11): its amount and day, and the payment company's
          references so she can trace it with her bank, said as the team's record, never as her bank's word */}
      {money.smaller_send ? (
        <div className="mt-2 space-y-1" data-testid="aiaic-money-smaller-send">
          <p className="text-sm font-semibold text-foreground">
            {t("aiaic.money.smaller_send", {
              rs: rupees(money.smaller_send.amount_inr),
              day: money.smaller_send.made_on ?? "—",
            })}
          </p>
          {money.smaller_send.references.length ? (
            <p className="text-xs font-semibold text-muted-foreground">
              {t("aiaic.money.smaller_send_ref")}{" "}
              {money.smaller_send.references.map((r) => (
                <code
                  key={r}
                  className="mr-1 rounded-md bg-muted px-1.5 font-mono font-bold"
                  data-name=""
                >
                  {r}
                </code>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}
      {sending?.test_mode ? (
        <p
          className="mt-1 inline-block rounded-lg bg-warning-soft px-2 py-0.5 text-xs font-extrabold text-foreground"
          data-testid="aiaic-money-test"
        >
          {t("aiaic.money.test")}
        </p>
      ) : null}
      {orderId && money.reached_word ? (
        <ReachedWordPart orderId={orderId} word={money.reached_word} />
      ) : null}
      <div className="mt-3">
        <DestinationForm
          dest={dest}
          notice={notice}
          largeAmount={money.upi_one_lakh_or_more === true && !said.sent}
        />
      </div>
    </section>
  );
}
