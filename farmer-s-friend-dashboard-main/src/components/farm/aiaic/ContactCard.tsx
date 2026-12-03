import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Flag, Loader2, PhoneCall, PhoneOff, ShieldAlert } from "lucide-react";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";

import { tradeNoticeLine } from "@/lib/aiaic-account";
import {
  aiaicLive,
  contactStateParts,
  grouped,
  indiaDay,
  mobileDigits,
  noticeForOrder,
  orderRef,
  reasonsFor,
  reportOffered,
  teamNoticesFor,
  type ContactChoice,
  type ContactNotice,
  type ContactPath,
  type HerContact,
  type ReportReason,
  type Slot,
} from "@/lib/aiaic-contact";
import { usePress, useRaiseCrisis } from "@/lib/aiaic-crisis";
import { useMyNotices } from "@/lib/aiaic-hooks";
import { useScanBeforeRefusing } from "@/lib/aiaic-scan";
import {
  answerLanded,
  newPressKey,
  problem,
  type AiaicOrder,
  type AiaicProblem,
  type AiaicResult,
} from "@/lib/aiaic-trade";
import { chooseMyContact, reportMyBuyer, stopSharingMyNumber } from "@/lib/aiaic-trade.functions";
import { useI18n, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { ProblemCard } from "./AiaicBits";
import { ListenButton } from "./ListenButton";
import { readForCrisis } from "./kit/useStepFlow";

/** The page's crisis reader for her number box (as her trip's phone box: `readForCrisis` over the page's own scan; a
 * crisis raises AIAIC's card to the page's gate, which then shows it alone). */
function useCrisisRead(lang: Lang) {
  const scan = useScanBeforeRefusing();
  const raise = useRaiseCrisis();
  useEffect(() => {
    if (scan.inCrisis) raise?.(problem("crisis", { crisis: scan.crisis }));
  }, [scan.inCrisis, scan.crisis, raise]);
  const now = useRef(scan);
  now.current = scan;
  return useCallback((words: string) => readForCrisis(now.current, words, lang), [lang]);
}

/**
 * HER CONTACT CHOICE ON HER SALE (lane A4, 3 Dec 2026; AIAIC's contract 17e; the design's sections 1.1, 2, 6.1 and 8):
 * how the pickup and the payment are arranged, chosen by her own named press after AIAIC's notice, shown in full in her
 * language with its version (and read aloud on her own phone, `ListenButton`, from AIAIC's parts for listening).
 *
 * - (A) "Show me the buyer's number": one press, no number of hers. (B) she types her mobile number, it is shown back to
 *   her in two groups of five, and "Yes, give this number to AIAIC" sends it once with her read-back, under a NEW key
 *   every time (the design's 3.6: a changed number never meets an old key; `keyFor`). On a practice sale AIAIC holds no
 *   number: (B) asks for none.
 * - NEITHER IS CHOSEN FOR HER: no option is marked or ordered by anything but AIAIC's answer, and both choices' first
 *   presses are drawn alike (`CHOICE_PRESS`); "Not now" closes the choice, empties her box and sends nothing. An option
 *   AIAIC does not offer says why, in her words.
 * - HER NUMBER lives only in this card's own state while she types and reads it back, and is emptied when the answer
 *   comes, whatever it is (never storage, a query cache, a log, an error message or a recording). The box is in no form,
 *   has no name and asks the browser to remember nothing (`autoComplete="off"`).
 * - THE STATE IS AIAIC'S: every line after her press is read from AIAIC's answer (`contactStateParts`), with AIAIC's
 *   notices of what its team did on this sale beside it, read ones too (`teamNoticesFor`). "Stop sharing my number" is
 *   one press, shown whenever AIAIC says she may stop (the choice open or not), never held by another press. "Report the
 *   buyer": AIAIC's closed reasons only, her own answer whether AIAIC may speak to the buyer, and whether to stop sharing
 *   too; no free text. A practice sale is said as one: AIAIC kept no number for it, so nothing is said deleted.
 * - A refusal is said in her words (`aiaic.contact.refused.<code>`); `notice_changed` shows AIAIC's current notice to be
 *   read again, and nothing is sent again by itself.
 */
export function ContactCard({
  order,
  path,
  crops = {},
}: {
  order: AiaicOrder;
  path: ContactPath | null | undefined;
  crops?: Record<string, string>;
}) {
  const c = order.contact ?? null;
  // an AIAIC that sends no contact block: nothing is drawn (her page said nothing of it before)
  if (!c) return null;
  return <ContactCardFor order={order} c={c} path={path ?? null} crops={crops} />;
}

/** Each choice's first press, drawn alike (the design's 6.4 and 6.5: the same two choices, nothing ranked, recommended
 * or pushed; lane A4's fix round, the check's A4C-05): "Show me the buyer's number", "An AIAIC person calls me" and a
 * practice sale's (B) carry the same weight. */
const CHOICE_PRESS =
  "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-primary bg-card px-4 text-base font-bold text-primary disabled:opacity-60";

/** A sentence with its slots: plain words, or a code (a number, AIAIC's line) marked as one, never translated. */
export function Said({ text, vars = {} }: { text: string; vars?: Record<string, Slot> }) {
  const pieces = text.split(/(\{[a-z_]+\})/);
  return (
    <>
      {pieces.map((piece, i) => {
        const m = /^\{([a-z_]+)\}$/.exec(piece);
        const slot = m && m[1] ? vars[m[1]] : undefined;
        if (slot === undefined) return <Fragment key={i}>{piece}</Fragment>;
        if (typeof slot === "string") return <Fragment key={i}>{slot}</Fragment>;
        return (
          <span key={i} lang="en" translate="no" data-code className="font-mono font-bold">
            {slot.code}
          </span>
        );
      })}
    </>
  );
}

/** AIAIC's notice text as AIAIC wrote it, its numbers (AIAIC's line, the order's reference, the emergency number) and the
 * grievance contact AIAIC filled in marked as codes, never translated; nothing else changed. */
function Marked({ text, codes }: { text: string; codes: string[] }) {
  const list = [...new Set(codes.filter((x) => x.trim().length > 0))].sort(
    (a, b) => b.length - a.length,
  );
  if (!list.length) return <>{text}</>;
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const rx = new RegExp(`(${list.map(escape).join("|")})`, "g");
  return (
    <>
      {text.split(rx).map((piece, i) =>
        list.includes(piece) ? (
          <span key={i} lang="en" translate="no" data-code>
            {piece}
          </span>
        ) : (
          <Fragment key={i}>{piece}</Fragment>
        ),
      )}
    </>
  );
}

/** AIAIC's current notice from a `notice_changed` refusal (her server read it field by field in her language). */
function noticeOfProblem(p: AiaicProblem | null): ContactNotice | null {
  const n = p?.code === "notice_changed" ? p.facts?.["notice"] : null;
  if (!n || typeof n !== "object" || Array.isArray(n)) return null;
  const r = n as Record<string, unknown>;
  const parts = Array.isArray(r["parts"]) ? r["parts"].filter((x) => typeof x === "string") : [];
  if (
    typeof r["version"] !== "string" ||
    typeof r["with_buyer"] !== "string" ||
    typeof r["aiaic_arranges"] !== "string" ||
    (r["lang"] !== "en" && r["lang"] !== "mr" && r["lang"] !== "hi") ||
    !parts.length
  )
    return null;
  return {
    version: r["version"],
    lang: r["lang"],
    with_buyer: r["with_buyer"],
    aiaic_arranges: r["aiaic_arranges"],
    parts: parts as string[],
  };
}

function ContactCardFor({
  order,
  c,
  path,
  crops,
}: {
  order: AiaicOrder;
  c: HerContact;
  path: ContactPath | null;
  crops: Record<string, string>;
}) {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const press = usePress();
  const crisisRead = useCrisisRead(lang);
  const chooseFn = useServerFn(chooseMyContact);
  const stopFn = useServerFn(stopSharingMyNumber);
  const reportFn = useServerFn(reportMyBuyer);
  const notices = useMyNotices();

  // the choice is open on a sale she has not chosen for; "Not now" closes it (nothing sent, nothing kept)
  const [open, setOpen] = useState(c.state === "none" && c.can_choose);
  // (B): her number box, what she typed, and the digits shown back to her: THIS CARD'S OWN STATE ONLY
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [readBack, setReadBack] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [refused, setRefused] = useState<AiaicProblem | null>(null);
  const [said, setSaid] = useState<string[]>([]);
  // A KEPT KEY GOES AGAIN ONLY WITH ITS OWN PRESS, AND ONLY AS THE NEXT ONE (the design's 3.6; lane A4's fix round, the
  // check's A4C-01): a press whose answer did not come back keeps its key for the very same press sent next (the same
  // choice, notice and language; Stop; the same report), so AIAIC answers it once, never twice; any other press drops it.
  // A press that carries her number never keeps one: each goes under a new key, so a changed number never meets an old
  // key (AIAIC's replay keeps no number, so an old key would answer with her earlier press and drop the new number).
  const [held, setHeld] = useState<{ press: string; key: string } | null>(null);
  const keyFor = (press: string | null) =>
    press !== null && held?.press === press ? held.key : newPressKey();
  const afterPress = (press: string | null, key: string, r: AiaicResult<unknown>) =>
    setHeld(press !== null && !answerLanded(r) ? { press, key } : null);
  // her report: AIAIC's closed reasons, her two answers, nothing typed
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [speak, setSpeak] = useState<boolean | null>(null);
  const [stopToo, setStopToo] = useState(false);
  const [sending, setSending] = useState(false);

  // the notice shown: AIAIC's current one after a `notice_changed`, else the one her records carry
  const fresh = noticeOfProblem(refused);
  const base = fresh ?? path?.notice ?? null;
  const notice = base ? noticeForOrder(base, order.order_id) : null;
  const codes = [
    path?.aiaic_line ?? "",
    orderRef(order.order_id) ?? "",
    path?.emergency ?? "",
    path?.grievance && /[A-Za-z0-9]/.test(path.grievance) ? path.grievance : "",
  ];
  const parts = c.state === "none" && !c.can_choose ? [] : contactStateParts(c, path);
  const contactNotices = teamNoticesFor(notices.data, order.order_id);
  const line =
    path?.aiaic_line && path.line_days && path.line_hours && !c.rehearsal
      ? { line: { code: path.aiaic_line }, days: path.line_days, hours: path.line_hours }
      : null;

  const reread = () => qc.invalidateQueries({ queryKey: ["aiaic-mine"] });

  /** Her choice, sent once under the press's key: her number only for (B) on a real sale, after her read-back, under a
   * new key every time (`keyFor`). */
  const choose = async (choice: ContactChoice, phone: string | null) => {
    if (!notice || busy) return;
    setBusy(true);
    setRefused(null);
    setSaid([]);
    const what = phone ? null : `choose ${choice} ${notice.version} ${notice.lang}`;
    const key = keyFor(what);
    const r = await press(() =>
      chooseFn({
        data: {
          key,
          order_id: order.order_id,
          choice,
          ...(phone ? { phone, read_back_confirmed: true as const } : {}),
          notice_version: notice.version,
          shown_in: notice.lang,
        },
      }),
    );
    // HER NUMBER LEAVES THIS CARD WITH THE ANSWER, whatever the answer is
    setTyped("");
    setReadBack(null);
    setTyping(false);
    setBad(false);
    setBusy(false);
    afterPress(what, key, r);
    if (r.ok) {
      setSaid(["aiaic.contact.saved"]);
      setOpen(false);
    } else setRefused(r.problem);
    await reread();
  };

  /** "Next": her number checked as AIAIC checks it, then shown back to her; nothing is sent. Anything else she typed may
   * be words: AIAIC's crisis reader hears them first (distress outranks everything), every digit of any script taken out
   * first (Devanagari's too: lane A4's fix round, the check's A4C-04) so that a number is never sent to be read; a crisis
   * raises AIAIC's card to the page, else she is asked to check her number. */
  const next = async () => {
    const digits = mobileDigits(typed);
    if (digits) {
      setBad(false);
      setReadBack(digits);
      return;
    }
    const words = typed.replace(/\p{N}/gu, " ").replace(/\s+/g, " ").trim();
    if (/\p{L}/u.test(words) && (await crisisRead(words))) {
      setTyped("");
      return;
    }
    setBad(true);
  };

  /** "Stop sharing my number": one press; AIAIC never refuses it; its own state, never held by another press. On a
   * practice sale AIAIC kept no number, so nothing is said deleted (lane A4's fix round, the check's A4C-09). */
  const stop = async () => {
    if (stopping) return;
    setStopping(true);
    setRefused(null);
    setSaid([]);
    const key = keyFor("stop");
    const r = await press(() => stopFn({ data: { key, order_id: order.order_id } }));
    setStopping(false);
    afterPress("stop", key, r);
    if (r.ok)
      setSaid([
        !r.data.stopped
          ? "aiaic.contact.not_sharing"
          : c.rehearsal
            ? "aiaic.contact.stopped_practice"
            : "aiaic.contact.stopped",
      ]);
    else setRefused(r.problem);
    await reread();
  };

  /** Her report: a reason from AIAIC's list and her own answer whether AIAIC may speak to the buyer. */
  const sendReport = async () => {
    if (!reason || speak === null || sending) return;
    setSending(true);
    setRefused(null);
    setSaid([]);
    const stopSharing = c.can_stop && stopToo;
    const what = `report ${reason} ${speak} ${stopSharing}`;
    const key = keyFor(what);
    const r = await press(() =>
      reportFn({
        data: {
          key,
          order_id: order.order_id,
          reason,
          may_speak_to_buyer: speak,
          stop_sharing: stopSharing,
        },
      }),
    );
    setSending(false);
    afterPress(what, key, r);
    if (r.ok) {
      const lines: string[] = [];
      if (r.data.report_kept) {
        lines.push("aiaic.contact.report.done");
        if (!speak) lines.push("aiaic.contact.report.done_keep_only");
      } else lines.push("aiaic.contact.report.not_kept");
      if (r.data.stopped_sharing) lines.push("aiaic.contact.report.stopped_too");
      setSaid(lines);
      setReporting(false);
      setReason(null);
      setSpeak(null);
      setStopToo(false);
    } else setRefused(r.problem);
    await reread();
  };

  const offered = (choice: ContactChoice) => c.options[choice].offered;
  const whyNot = (choice: ContactChoice) =>
    t(`aiaic.contact.why_not.${c.options[choice].why_not ?? "other"}`);
  const danger = path?.emergency ? (
    <p className="text-sm font-bold text-foreground" data-testid="aiaic-contact-danger">
      <Said
        text={t("aiaic.contact.report.danger")}
        vars={{ emergency: { code: path.emergency } }}
      />
    </p>
  ) : null;

  return (
    <section
      className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
      data-testid="aiaic-contact"
      data-state={c.state}
    >
      <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
        <PhoneCall className="size-5 text-primary" aria-hidden />
        {t("aiaic.contact.title")}
      </h2>

      {parts.map((p) => (
        <p
          key={p.key}
          className="break-words text-base font-semibold text-foreground"
          data-testid="aiaic-contact-state"
          data-key={p.key}
        >
          <Said text={t(p.key)} vars={p.vars} />
        </p>
      ))}
      {c.state === "with_buyer" && c.buyer_business_phone ? (
        <a
          href={`tel:${c.buyer_business_phone}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-primary px-4 font-bold text-primary"
          data-testid="aiaic-contact-call-buyer"
        >
          <PhoneCall className="size-4" aria-hidden />
          <span lang="en" translate="no" data-code>
            {c.buyer_business_phone}
          </span>
        </a>
      ) : null}
      {!c.can_choose && c.why_not_choose && c.state !== "off" ? (
        <p
          className="text-sm font-semibold text-foreground"
          data-testid="aiaic-contact-why-not-choose"
        >
          {t(`aiaic.contact.why_not_choose.${c.why_not_choose}`)}
        </p>
      ) : null}

      {said.length ? (
        <div role="status" className="space-y-1" data-testid="aiaic-contact-said">
          {said.map((k) => (
            <p key={k} className="text-sm font-bold text-primary" data-key={k}>
              {t(k)}
            </p>
          ))}
          {said.some((k) => k.startsWith("aiaic.contact.report.")) ? danger : null}
        </div>
      ) : null}
      {refused ? <ContactProblem problem={refused} /> : null}

      {open && c.can_choose ? (
        <div className="space-y-3" data-testid="aiaic-contact-choice">
          <p className="text-base font-bold text-foreground">{t("aiaic.contact.ask")}</p>
          {notice ? (
            <div className="flex flex-wrap items-center gap-2">
              <p
                className="text-xs text-muted-foreground"
                data-testid="aiaic-contact-notice-version"
              >
                <Said
                  text={t("aiaic.contact.notice")}
                  vars={{ version: { code: notice.version } }}
                />
              </p>
              <ListenButton parts={notice.parts} lang={notice.lang} testid="aiaic-contact-listen" />
            </div>
          ) : (
            <p
              className="text-sm font-semibold text-foreground"
              data-testid="aiaic-contact-no-notice"
            >
              {t("aiaic.contact.no_notice")}
            </p>
          )}

          {/* (A) she calls the buyer herself: AIAIC keeps no number of hers */}
          <div
            className={cn(
              "space-y-2 rounded-2xl border-2 p-3",
              offered("with_buyer") ? "border-border" : "border-dashed border-border opacity-80",
            )}
            data-testid="aiaic-contact-opt-with_buyer"
          >
            <h3 className="text-base font-extrabold text-foreground">
              {t("aiaic.contact.opt.with_buyer")}
            </h3>
            <p className="text-sm text-foreground">{t("aiaic.contact.opt.with_buyer.what")}</p>
            {notice ? (
              <p
                lang={notice.lang}
                className="whitespace-pre-line break-words rounded-xl bg-muted p-2.5 text-sm text-foreground"
                data-testid="aiaic-contact-notice-with_buyer"
              >
                <Marked text={notice.with_buyer} codes={codes} />
              </p>
            ) : null}
            {offered("with_buyer") ? (
              <button
                type="button"
                disabled={busy || !notice}
                onClick={() => void choose("with_buyer", null)}
                className={CHOICE_PRESS}
                data-testid="aiaic-contact-go-with_buyer"
              >
                {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                {t("aiaic.contact.opt.with_buyer.go")}
              </button>
            ) : (
              <p
                className="text-sm font-semibold text-muted-foreground"
                data-testid="aiaic-contact-why-not-with_buyer"
              >
                {whyNot("with_buyer")}
              </p>
            )}
          </div>

          {/* (B) an AIAIC person calls her: her number typed, shown back, and given by her own press */}
          <div
            className={cn(
              "space-y-2 rounded-2xl border-2 p-3",
              offered("aiaic_arranges")
                ? "border-border"
                : "border-dashed border-border opacity-80",
            )}
            data-testid="aiaic-contact-opt-aiaic_arranges"
          >
            <h3 className="text-base font-extrabold text-foreground">
              {t("aiaic.contact.opt.aiaic")}
            </h3>
            <p className="text-sm text-foreground">
              {t(c.rehearsal ? "aiaic.contact.opt.aiaic.practice" : "aiaic.contact.opt.aiaic.what")}
            </p>
            {line ? (
              <p className="text-sm text-foreground" data-testid="aiaic-contact-line">
                <Said text={t("aiaic.contact.line")} vars={line} />
              </p>
            ) : null}
            {notice ? (
              <p
                lang={notice.lang}
                className="whitespace-pre-line break-words rounded-xl bg-muted p-2.5 text-sm text-foreground"
                data-testid="aiaic-contact-notice-aiaic_arranges"
              >
                <Marked text={notice.aiaic_arranges} codes={codes} />
              </p>
            ) : null}
            {!offered("aiaic_arranges") ? (
              <p
                className="text-sm font-semibold text-muted-foreground"
                data-testid="aiaic-contact-why-not-aiaic_arranges"
              >
                {whyNot("aiaic_arranges")}
              </p>
            ) : c.rehearsal ? (
              <button
                type="button"
                disabled={busy || !notice}
                onClick={() => void choose("aiaic_arranges", null)}
                className={CHOICE_PRESS}
                data-testid="aiaic-contact-go-practice"
              >
                {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                {t("aiaic.contact.opt.aiaic.go_practice")}
              </button>
            ) : !typing ? (
              <button
                type="button"
                disabled={busy || !notice}
                onClick={() => {
                  setTyping(true);
                  setReadBack(null);
                  setBad(false);
                }}
                className={CHOICE_PRESS}
                data-testid="aiaic-contact-start"
              >
                {t("aiaic.contact.opt.aiaic.start")}
              </button>
            ) : readBack === null ? (
              <div className="space-y-2">
                <label className="block space-y-1 text-sm font-bold text-foreground">
                  <span>{t("aiaic.contact.number")}</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={20}
                    value={typed}
                    onChange={(e) => {
                      setTyped(e.target.value);
                      setBad(false);
                    }}
                    className="block min-h-12 w-full rounded-xl border-2 border-border bg-background px-3 text-lg"
                    data-testid="aiaic-contact-number"
                  />
                </label>
                {bad ? (
                  <p
                    role="alert"
                    className="text-sm font-bold text-destructive"
                    data-testid="aiaic-contact-number-bad"
                  >
                    {t("aiaic.contact.number_bad")}
                  </p>
                ) : null}
                <button
                  type="button"
                  disabled={busy || typed.trim().length === 0}
                  onClick={() => void next()}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
                  data-testid="aiaic-contact-next"
                >
                  {t("aiaic.contact.next")}
                </button>
              </div>
            ) : (
              <div className="space-y-2" data-testid="aiaic-contact-read-back-step">
                <p className="text-sm font-bold text-foreground">{t("aiaic.contact.read_back")}</p>
                <p
                  lang="en"
                  translate="no"
                  data-code
                  className="font-mono text-3xl font-black tracking-wider text-foreground"
                  data-testid="aiaic-contact-read-back"
                >
                  {grouped(readBack)}
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void choose("aiaic_arranges", readBack)}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
                    data-testid="aiaic-contact-give"
                  >
                    {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                    {t("aiaic.contact.give")}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setReadBack(null)}
                    className="inline-flex min-h-12 items-center justify-center rounded-2xl border-2 border-border bg-card px-4 font-bold"
                    data-testid="aiaic-contact-change-it"
                  >
                    {t("aiaic.contact.change_it")}
                  </button>
                </div>
              </div>
            )}
          </div>

          <p
            className="flex items-start gap-2 text-sm font-semibold text-foreground"
            data-testid="aiaic-contact-never-asked"
          >
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <span>{t("aiaic.contact.never_asked")}</span>
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setOpen(false);
              setTyping(false);
              setTyped("");
              setReadBack(null);
              setBad(false);
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-border bg-card px-4 text-sm font-bold"
            data-testid="aiaic-contact-not-now"
          >
            {t("aiaic.contact.not_now")}
          </button>
        </div>
      ) : c.can_choose ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-primary bg-card px-4 text-sm font-bold text-primary"
          data-testid="aiaic-contact-open"
        >
          {t(c.state === "none" ? "aiaic.contact.open" : "aiaic.contact.change")}
        </button>
      ) : null}

      {aiaicLive(c) || c.state === "with_buyer" ? (
        <p
          className="flex items-start gap-2 text-sm text-foreground"
          data-testid="aiaic-contact-never-asked-live"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          <span>{t("aiaic.contact.never_asked")}</span>
        </p>
      ) : null}

      {c.can_stop ? (
        <button
          type="button"
          disabled={stopping}
          onClick={() => void stop()}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-destructive px-4 text-base font-bold text-destructive-foreground disabled:opacity-60"
          data-testid="aiaic-contact-stop"
        >
          {stopping ? (
            <Loader2 className="size-5 animate-spin" aria-hidden />
          ) : (
            <PhoneOff className="size-5" aria-hidden />
          )}
          {t("aiaic.contact.stop")}
        </button>
      ) : null}

      {reportOffered(c) ? (
        reporting ? (
          <div
            className="space-y-3 rounded-2xl border-2 border-border p-3"
            data-testid="aiaic-contact-report-form"
          >
            <h3 className="text-base font-extrabold text-foreground">
              {t("aiaic.contact.report.title")}
            </h3>
            {danger}
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-bold text-foreground">
                {t("aiaic.contact.report.why")}
              </legend>
              {reasonsFor(c).map((r) => (
                <label key={r} className="flex min-h-11 items-center gap-2 text-sm text-foreground">
                  <input
                    type="radio"
                    name={`aiaic-contact-reason-${order.order_id}`}
                    value={r}
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="size-5"
                    data-testid={`aiaic-contact-reason-${r}`}
                  />
                  {t(`aiaic.contact.report.reason.${r}`)}
                </label>
              ))}
            </fieldset>
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-bold text-foreground">
                {t("aiaic.contact.report.speak_q")}
              </legend>
              {(
                [
                  [false, "aiaic.contact.report.keep_only", "keep"],
                  [true, "aiaic.contact.report.may_speak", "speak"],
                ] as const
              ).map(([value, key, id]) => (
                <label
                  key={id}
                  className="flex min-h-11 items-center gap-2 text-sm text-foreground"
                >
                  <input
                    type="radio"
                    name={`aiaic-contact-speak-${order.order_id}`}
                    checked={speak === value}
                    onChange={() => setSpeak(value)}
                    className="size-5"
                    data-testid={`aiaic-contact-speak-${id}`}
                  />
                  {t(key)}
                </label>
              ))}
              <p className="text-xs text-muted-foreground">
                {t("aiaic.contact.report.speak_note")}
              </p>
            </fieldset>
            {c.can_stop ? (
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={stopToo}
                  onChange={(e) => setStopToo(e.target.checked)}
                  className="size-5"
                  data-testid="aiaic-contact-stop-too"
                />
                {t("aiaic.contact.report.stop_too")}
              </label>
            ) : null}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                disabled={!reason || speak === null || sending}
                onClick={() => void sendReport()}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-base font-bold text-primary-foreground disabled:opacity-60"
                data-testid="aiaic-contact-report-send"
              >
                {sending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : null}
                {t("aiaic.contact.report.send")}
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => setReporting(false)}
                className="inline-flex min-h-12 items-center justify-center rounded-2xl border-2 border-border bg-card px-4 font-bold"
                data-testid="aiaic-contact-report-close"
              >
                {t("aiaic.contact.report.close")}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReporting(true)}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary underline"
            data-testid="aiaic-contact-report"
          >
            <Flag className="size-4" aria-hidden />
            {t("aiaic.contact.report")}
          </button>
        )
      ) : null}

      {contactNotices.length ? (
        <ul className="space-y-1.5" data-testid="aiaic-contact-notices">
          {contactNotices.map((n) =>
            n.trade ? (
              <li
                key={n.id}
                className="rounded-xl bg-muted p-2.5 text-sm text-foreground"
                data-testid="aiaic-contact-notice"
              >
                {indiaDay(n.at) ? `${indiaDay(n.at)} · ` : ""}
                {tradeNoticeLine(t, "trade_contact_action", n.trade, crops)}
              </li>
            ) : null,
          )}
        </ul>
      ) : null}

      {path?.offered && line && (c.can_stop || reportOffered(c)) ? (
        <p className="text-xs text-muted-foreground" data-testid="aiaic-contact-help-line">
          <Said text={t("aiaic.contact.help_line")} vars={line} />
        </p>
      ) : null}
    </section>
  );
}

/** A refusal of her contact presses in her words: the card's own sentence for each of AIAIC's codes (an option not
 * offered says why), else the app's problem card (a lost press, AIAIC not answering, her phone offline). */
function ContactProblem({ problem }: { problem: AiaicProblem }) {
  const { t } = useI18n();
  const key = `aiaic.contact.refused.${problem.code}`;
  const own = t(key);
  if (problem.crisis || own === key) return <ProblemCard problem={problem} />;
  const why =
    typeof problem.facts?.["why_not"] === "string" ? String(problem.facts["why_not"]) : "other";
  return (
    <p
      role="alert"
      className="rounded-2xl border-2 border-destructive/60 bg-danger-soft p-3 text-sm font-bold text-foreground"
      data-testid="aiaic-contact-refused"
      data-refused={problem.code}
    >
      {t(key, { why: t(`aiaic.contact.why_not.${why}`) })}
    </p>
  );
}
