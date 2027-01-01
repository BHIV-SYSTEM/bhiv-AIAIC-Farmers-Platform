import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Ban,
  CalendarClock,
  CircleCheck,
  Handshake,
  History,
  IndianRupee,
  LogIn,
  LogOut,
  MessageCircleReply,
  PackageCheck,
  PhoneCall,
  RotateCcw,
  Trash2,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  accountWords,
  moneyNoticeLine,
  newsShown,
  tradeNoticeLine,
  tradeNoticeTarget,
  type Notice,
  type TradeNoticeKind,
} from "@/lib/aiaic-account";
import { eraseMyAccount, markNoticeRead, signOutFarmer } from "@/lib/aiaic-account.functions";
import {
  forgetPersonalReads,
  PERSONAL_READS,
  useMine,
  useMyNotices,
  useProblemText,
} from "@/lib/aiaic-hooks";
import { useMe } from "@/lib/aiaic-me";
import { accountMark, forgetSellStart } from "@/lib/aiaic-today";
import {
  answerLanded,
  historyWaitOf,
  historyWaits,
  newPressKey,
  offerViews,
  pressed,
  saleRef,
} from "@/lib/aiaic-trade";
import {
  deleteMyTradeHistory,
  endPlaceOnPhone,
  getMyTradeHistory,
} from "@/lib/aiaic-trade.functions";
import { forgetSearches, forgetSharedPhotosOf } from "@/lib/farm-storage";
import { useI18n } from "@/lib/i18n";
import { ListenButton } from "@/components/farm/aiaic/ListenButton";
import { forgetPhoneCopy, MyLocation } from "@/components/farm/location/KeptPlace";
import { dropEveryPhoto } from "@/lib/carried-photo";

/**
 * THE ACCOUNT CHIP in the top bar (push 4b, 25 Oct 2026): a signed-in farmer's name and Sign out; a guest, Sign in.
 * Her name is shown as AIAIC holds it; her token never reaches this page.
 */
export function AccountChip() {
  const { t } = useI18n();
  const me = useMe();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [eraseAsked, setEraseAsked] = useState(false);
  // her trading history (push 8): its question open in her menu
  const [historyAsked, setHistoryAsked] = useState(false);
  const outFn = useServerFn(signOutFarmer);
  const eraseFn = useServerFn(eraseMyAccount);
  const endPhoneFn = useServerFn(endPlaceOnPhone);
  // her place kept on this phone (and her phone's agreement at AIAIC) and her searches go with her session and with her
  // account (push 3, lane LOC-ANN; the legal read's RC-08, the brief's LA-SELL): the next person on this phone finds none
  const forgetHerPlaceAndSearches = (mark: string | null) => {
    forgetPhoneCopy(() => endPhoneFn());
    if (mark) forgetSearches(mark);
  };
  // her account erased by herself (push 4b audit, R-10): AIAIC's DELETE /farmer/me; the next page says it once
  const erase = useMutation({
    mutationFn: () => eraseFn(),
    onSuccess: async (r) => {
      if (!r.ok) return;
      setOpen(false);
      setEraseAsked(false);
      forgetPersonalReads(qc);
      // a sale she started and left, kept on this phone, ends with her account (AUD-ANN-F1)
      forgetSellStart();
      // and a photo carried to her sell page in this tab's memory (push 13)
      dropEveryPhoto();
      // and so does the list of plant photos she shared (AIAIC deletes them with her account; PLA-01)
      forgetSharedPhotosOf(accountMark(me.data?.username));
      forgetHerPlaceAndSearches(accountMark(me.data?.username));
      await qc.invalidateQueries();
      void navigate({ to: "/" });
    },
  });
  const out = useMutation({
    mutationFn: () => outFn(),
    onSuccess: async () => {
      setOpen(false);
      forgetPersonalReads(qc);
      // signed out: a sale she started and left is no longer kept on this phone for the next person (AUD-ANN-F1)
      forgetSellStart();
      // and no photo she carried in this tab's memory stays for the next person (push 13)
      dropEveryPhoto();
      forgetHerPlaceAndSearches(accountMark(me.data?.username));
      await qc.invalidateQueries();
      void navigate({ to: "/" });
    },
  });
  if (!me.data) return null;
  if (!me.data.signedIn) {
    return (
      <Link
        to="/signin"
        className="flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-sm font-bold text-foreground hover:bg-muted"
        data-testid="account-sign-in"
      >
        <LogIn className="size-4 text-primary shrink-0" aria-hidden />
        <span>{t("aiaic.account.sign_in")}</span>
      </Link>
    );
  }
  const name = me.data.displayName || me.data.username || "";
  return (
    <div className="sm:relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t("aiaic.account.signed_in_as", { name })}
        className="flex min-h-11 min-w-11 max-w-[11rem] items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-bold text-foreground"
        data-testid="account-chip"
      >
        <UserRound className="size-4 text-primary shrink-0" aria-hidden />
        {/* on a phone the icon alone (the brand keeps its room); her name is in the menu and the label */}
        <span className="hidden min-w-0 truncate sm:block" data-name="">
          {name}
        </span>
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-50 bg-black/20" onClick={() => setOpen(false)} />
          {/* as wide as her place's lines need (LOC-DESIGN's review, A4), never wider than her screen less its margins;
              on a phone placed from her header's right group (TopNav), so it stays on her screen; from sm up, from
              this chip. Never taller than her screen less her two bars, and it scrolls itself (push 8's walk: her top
              bar is sticky and her bottom bar fixed, so a page scroll never moves this menu, and at 360x640 the
              question's Yes and Cancel were under her bottom bar) */}
          <div
            className="absolute right-0 top-full z-50 mt-1 max-h-[calc(100dvh-9rem)] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-2xl border-2 border-border bg-card p-2 shadow-lg"
            data-testid="account-menu"
          >
            <p className="px-2 pb-2 text-xs font-semibold text-muted-foreground">
              {t("aiaic.account.signed_in_as", { name })}
            </p>
            <button
              type="button"
              onClick={() => out.mutate()}
              disabled={out.isPending}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-foreground hover:bg-muted"
              data-testid="account-sign-out"
            >
              <LogOut className="size-4" aria-hidden />
              {t("aiaic.account.sign_out")}
            </button>
            {/* her location (push 3, lane LOC-ANN; RC-08, RC-15): her kept place, Forget, her agreements */}
            <div className="mt-1 max-w-72 border-t border-border px-2 pt-2">
              <MyLocation testid="account-location" />
            </div>
            {/* her trading history (push 8; AIAIC's `/farmer/trade/history`): an ordinary option of her account, drawn as
                "Erase my account" is, its question in the same rows and buttons */}
            {historyAsked ? (
              <TradeHistoryAsk onClose={() => setHistoryAsked(false)} />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEraseAsked(false);
                  setHistoryAsked(true);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-destructive hover:bg-muted"
                data-testid="account-history"
              >
                <History className="size-4" aria-hidden />
                {t("aiaic.account.history")}
              </button>
            )}
            {eraseAsked ? (
              <div className="mt-1 space-y-2 border-t border-border px-2 pt-2" role="group">
                <p className="text-sm font-semibold text-foreground">
                  {t("aiaic.account.erase_confirm")}
                </p>
                {erase.data && !erase.data.ok ? (
                  <p role="alert" className="text-sm font-semibold text-destructive">
                    {accountWords(t, erase.data.code)}
                  </p>
                ) : erase.isError ? (
                  <p role="alert" className="text-sm font-semibold text-destructive">
                    {accountWords(t, "aiaic_unavailable")}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => erase.mutate()}
                    disabled={erase.isPending}
                    className="min-h-11 rounded-xl bg-destructive px-3 py-2 text-sm font-extrabold text-destructive-foreground disabled:opacity-60"
                    data-testid="account-erase-yes"
                  >
                    {erase.isPending ? t("aiaic.account.busy") : t("aiaic.account.erase_yes")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEraseAsked(false)}
                    className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground"
                  >
                    {t("aiaic.account.erase_no")}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  erase.reset();
                  setHistoryAsked(false);
                  setEraseAsked(true);
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-destructive hover:bg-muted"
                data-testid="account-erase"
              >
                <Trash2 className="size-4" aria-hidden />
                {t("aiaic.account.erase")}
              </button>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

/**
 * HER "DELETE MY TRADING HISTORY" (push 8, 27 Dec 2026; AIAIC's `/farmer/trade/history`, contract 17ae), in her account
 * menu's own rows and buttons, as "Erase my account" asks: what it would do is read on her press (never before), said
 * with her money first, then what goes, what stays and why (a practice account's: erased whole, no law claimed), and
 * that her account stays; one press to confirm, its key kept until AIAIC's answer lands (a lost answer goes again as the
 * same press: `answerLanded`). The answer after says the same parts with AIAIC's counts of what it did (push 8, builder
 * 2: the brief's "said before she confirms and in the answer after"). HER MONEY, IN EACH CASE (push 8's fix round,
 * P8-7): the question is asked only when nothing waits, so AIAIC holds none of her money and none is still to come, and
 * nothing of it changes; in a wait, money not yet with her (a buyer to pay, AIAIC holding or sending it) still comes to
 * her as before, else it is not touched; then each part the wait is for (her sale not finished, a buyer to pay, AIAIC
 * holding or sending it, her lot's transport), and that nothing was deleted.
 */
export function TradeHistoryAsk({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const qc = useQueryClient();
  const sayProblem = useProblemText();
  const planFn = useServerFn(getMyTradeHistory);
  const eraseFn = useServerFn(deleteMyTradeHistory);
  const key = useRef<string | null>(null);
  // one press, one request: a second tap while it is on its way sends nothing (the button's `disabled` comes a render
  // later)
  const sending = useRef(false);
  // the question's box, kept in view in her account menu (`account-menu`), which scrolls itself
  const group = useRef<HTMLDivElement>(null);
  const plan = useQuery({
    queryKey: ["aiaic-history-plan"],
    queryFn: () => pressed(() => planFn()),
    staleTime: 0,
    gcTime: 0,
  });
  const erase = useMutation({
    mutationFn: () => {
      key.current ??= newPressKey();
      const k = key.current;
      return pressed(() => eraseFn({ data: { key: k } }));
    },
    onSuccess: async (r) => {
      if (answerLanded(r)) key.current = null;
      if (r.ok) {
        // THE SAME PERSON STAYS (push 8's walk: her offer card and her sale's notices stayed on her screen after the
        // deletion, because a removed query's screen keeps its old answer): every screen she has open reads again at
        // once, and only the personal reads no screen shows now are dropped from this phone
        await qc.invalidateQueries();
        for (const k of PERSONAL_READS) qc.removeQueries({ queryKey: [k], type: "inactive" });
      }
    },
  });
  const row = "text-sm font-semibold text-foreground";
  const ok = (
    <button
      type="button"
      onClick={onClose}
      className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground"
      data-testid="account-history-close"
    >
      {t("aiaic.account.dismiss")}
    </button>
  );
  let body: React.ReactNode;
  // which of her question's states is drawn (each change brings its end into view: `group`)
  let stage = "ask";
  const done = erase.data && erase.data.ok ? erase.data.data : null;
  const refused = erase.data && !erase.data.ok ? erase.data.problem : null;
  const got = plan.data && plan.data.ok ? plan.data.data : null;
  if (done) {
    stage = done.nothingHeld ? "done-nothing" : "done";
    // THE ANSWER AFTER says what the question said, in its rows: deleted, her money first, what went, what is kept and
    // why, her account staying, with AIAIC's counts of what it did (push 8, builder 2)
    body = (
      <>
        {done.nothingHeld ? (
          <p role="status" className={row} data-testid="account-history-done">
            {t("aiaic.account.history.nothing")}
          </p>
        ) : (
          <div role="status" className="space-y-2" data-testid="account-history-done">
            <p className={row}>{t("aiaic.account.history.done")}</p>
            <p className="text-sm text-foreground">{t("aiaic.account.history.done_money")}</p>
            <p className="text-sm text-foreground" data-testid="account-history-gone">
              {t("aiaic.account.history.done_goes", {
                listings: String(done.listingsErased),
                offers: String(done.offersErased),
              })}
            </p>
            {/* her practice payments to warehouses, erased whole too (AIAIC's check P10-8) */}
            {done.warehousePaymentsErased > 0 ? (
              <p className="text-sm text-foreground" data-testid="account-history-gone-wpay">
                {t("aiaic.account.history.done_wpay", {
                  n: String(done.warehousePaymentsErased),
                })}
              </p>
            ) : null}
            <p className="text-sm text-foreground" data-testid="account-history-kept">
              {done.rehearsal
                ? t("aiaic.account.history.done_rehearsal", { orders: String(done.ordersErased) })
                : done.ordersKept + done.listingsKept > 0
                  ? t("aiaic.account.history.done_kept", {
                      orders: String(done.ordersKept),
                      lots: String(done.listingsKept),
                    })
                  : t("aiaic.account.history.stays_none")}
            </p>
            <p className="text-sm text-foreground">{t("aiaic.account.history.account_stays")}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2">{ok}</div>
      </>
    );
  } else if (
    (refused && refused.code === "history_waits_for_a_sale") ||
    (!refused && got && got.waits)
  ) {
    stage = "waits";
    // her money first: it is held or on its way, and nothing was deleted
    const waiting = refused ? historyWaitOf(refused.facts?.["waiting_for"]) : got?.waitingFor;
    body = (
      <>
        {waiting && historyWaits(waiting) ? (
          <div role="status" className="space-y-1" data-testid="account-history-waits">
            {/* her money first, always: not yet with her (a buyer to pay, AIAIC holding or sending it: it still comes
                to her), or it is not touched; then each part the wait is for */}
            <p className={row}>
              {waiting.moneyToCome + waiting.moneyHeld + waiting.sendsOnTheirWay > 0
                ? t("aiaic.account.history.waits_money")
                : t("aiaic.account.history.waits_goes_on")}
            </p>
            {waiting.openOrders > 0 ? (
              <p className={row}>{t("aiaic.account.history.waits_sale")}</p>
            ) : null}
            {waiting.moneyToCome > 0 ? (
              <p className={row}>{t("aiaic.account.history.waits_paid")}</p>
            ) : null}
            {waiting.moneyHeld + waiting.sendsOnTheirWay > 0 ? (
              <p className={row}>{t("aiaic.account.history.waits_sending")}</p>
            ) : null}
            {waiting.tripsUnderWay > 0 ? (
              <p className={row}>{t("aiaic.account.history.waits_trip")}</p>
            ) : null}
            <p className="text-sm text-foreground">{t("aiaic.account.history.waits_then")}</p>
          </div>
        ) : (
          <p role="status" className={row} data-testid="account-history-waits">
            {t("aiaic.account.history.waits")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">{ok}</div>
      </>
    );
  } else if (plan.isLoading) {
    stage = "loading";
    body = <p className={row}>{t("aiaic.account.busy")}</p>;
  } else if (!got) {
    stage = "unread";
    body = (
      <>
        <p role="alert" className="text-sm font-semibold text-destructive">
          {plan.data && !plan.data.ok
            ? sayProblem(plan.data.problem)
            : t("aiaic.problem.aiaic_unavailable")}
        </p>
        <div className="flex flex-wrap gap-2">{ok}</div>
      </>
    );
  } else if (got.nothingHeld) {
    stage = "nothing";
    body = (
      <>
        <p role="status" className={row} data-testid="account-history-nothing">
          {t("aiaic.account.history.nothing")}
        </p>
        <div className="flex flex-wrap gap-2">{ok}</div>
      </>
    );
  } else {
    stage = refused ? "ask-refused" : "ask";
    body = (
      <>
        <p className={row}>{t("aiaic.account.history.confirm")}</p>
        <p className="text-sm text-foreground" data-testid="account-history-money">
          {t("aiaic.account.history.money_none")}
        </p>
        <p className="text-sm text-foreground" data-testid="account-history-goes">
          {t("aiaic.account.history.goes", {
            listings: String(got.listingsToErase),
            offers: String(got.offersToErase),
          })}
        </p>
        {got.warehousePaymentsToErase > 0 ? (
          <p className="text-sm text-foreground" data-testid="account-history-goes-wpay">
            {t("aiaic.account.history.goes_wpay", { n: String(got.warehousePaymentsToErase) })}
          </p>
        ) : null}
        <p className="text-sm text-foreground" data-testid="account-history-stays">
          {got.rehearsal
            ? t("aiaic.account.history.rehearsal", { orders: String(got.ordersToErase) })
            : got.ordersToKeep + got.listingsToKeep > 0
              ? t("aiaic.account.history.stays", {
                  orders: String(got.ordersToKeep),
                  lots: String(got.listingsToKeep),
                })
              : t("aiaic.account.history.stays_none")}
        </p>
        <p className="text-sm text-foreground">{t("aiaic.account.history.account_stays")}</p>
        {refused ? (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {sayProblem(refused)}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              if (sending.current) return;
              sending.current = true;
              erase.mutate(undefined, {
                onSettled: () => {
                  sending.current = false;
                },
              });
            }}
            disabled={erase.isPending}
            className="min-h-11 rounded-xl bg-destructive px-3 py-2 text-sm font-extrabold text-destructive-foreground disabled:opacity-60"
            data-testid="account-history-yes"
          >
            {erase.isPending ? t("aiaic.account.busy") : t("aiaic.account.history.yes")}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border-2 border-border px-3 py-2 text-sm font-bold text-foreground"
          >
            {t("aiaic.account.erase_no")}
          </button>
        </div>
      </>
    );
  }
  // HER BUTTONS IN SIGHT (push 8's walk, builder 2): her account menu scrolls itself; each time the question's state
  // changes, the menu is moved just enough to show the question's end (her buttons), never past its first line (her
  // money, said first). A question that fits moves nothing; outside her menu (no `account-menu`), nothing either.
  useEffect(() => {
    const box = group.current;
    const menu = box?.closest<HTMLElement>('[data-testid="account-menu"]');
    if (!box || !menu) return;
    const b = box.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const under = b.bottom - m.bottom;
    if (under > 0) menu.scrollTop += Math.max(0, Math.min(under, b.top - m.top));
  }, [stage]);
  return (
    <div
      ref={group}
      className="mt-1 space-y-2 border-t border-border px-2 pt-2"
      role="group"
      data-testid="account-history-ask"
    >
      {body}
    </div>
  );
}

const TRADE_ICONS = {
  trade_offer: Handshake,
  trade_order_step: PackageCheck,
  trade_order_cancelled: Ban,
  // the buyer has paid in full: AIAIC holds her money (Round 2, R2-3; A6)
  trade_buyer_paid: Wallet,
  // her trip moved (29 Nov 2026, lane A2b; DESIGN 2i "Notices", A6)
  trade_trip: Truck,
  // what AIAIC's team did on her contact path (3 Dec 2026, lane A3)
  trade_contact_action: PhoneCall,
  // a step of her sale marked by AIAIC's team as recorded in error (3 Dec 2026, lane A3; the Crowe round's T2B-09)
  trade_step_corrected: RotateCcw,
} as const;

/**
 * HER NOTICES, said once (push 4b): her registration approved, a reply from AIAIC's team (opening the question), her
 * money, and (30 Oct 2026) HER SALE'S NEWS: an offer on her lot or MORE TIME to answer it, a step on her order, her order
 * called off, (Round 2) her buyer has paid in full and AIAIC holds her money, each with Open; and, for a guest whose session ended, that she was signed out. Marked read when she presses
 * OK or opens it. Read only while AIAIC knows who she is (signed in): a guest has no sale to be told of. New sale news
 * reads her sale again at once, so the page she is on shows what the notice says.
 */
export function AccountNotices() {
  const { t, lang } = useI18n();
  const me = useMe();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const readFn = useServerFn(markNoticeRead);
  const notices = useMyNotices();
  const all = notices.data ?? [];
  // an offer's news only while the offer is open in her records (`newsShown`): her records are read when such news
  // is there, and the news waits for them (never shown, then taken away)
  const offerNews = all.some((n) => n.kind === "trade_offer" && !n.read);
  const mineRead = useMine(Boolean(me.data?.signedIn) && offerNews);
  const mine = mineRead.data;
  const openOffers =
    mine && mine.ok
      ? new Set(
          offerViews(mine.data.mine)
            .filter((v) => v.chip === "open")
            .map((v) => v.offer.offer_id),
        )
      : null;
  const offersKnown = !offerNews || (mine !== undefined && !mineRead.isLoading);
  // a crop the notice could not name: the farmer's sale page's names, when this app has read them (AIAIC's names too)
  const crops = mine && mine.ok ? mine.data.cropNames : {};
  const moneyLine = (m: NonNullable<Notice["money"]>) => moneyNoticeLine(t, m, crops);
  // EACH SALE TOLD APART (the Crowe round's AUD-ANN-F6): a notice of a sale says the sale's short reference, as her home
  // and her money page say it, so two sales of one crop to one buyer never read alike here
  const refOf = (orderId: string | null | undefined) =>
    orderId ? (
      <span className="block font-semibold" data-testid="notice-sale-ref">
        {t("aiaic.notice.sale_ref")}{" "}
        <code className="rounded-md bg-muted px-1.5 font-mono font-bold" data-name="">
          {saleRef(orderId)}
        </code>
      </span>
    ) : null;
  const [gone, setGone] = useState<number[]>([]);
  const [noteSeen, setNoteSeen] = useState(false);
  // new sale news (an id not seen before): her sale is read again now, so an open offer page shows the new last day
  const seen = useRef<Set<number>>(new Set());
  const newsIds = all
    .filter((n) => n.trade && !n.read)
    .map((n) => n.id)
    .join(",");
  useEffect(() => {
    const ids = newsIds ? newsIds.split(",").map(Number) : [];
    if (ids.some((id) => !seen.current.has(id))) {
      for (const id of ids) seen.current.add(id);
      void qc.invalidateQueries({ queryKey: ["aiaic-mine"] });
    }
  }, [newsIds, qc]);
  const done = async (n: Notice) => {
    const ids = [n.id, ...(n.alsoIds ?? [])];
    setGone((g) => [...g, ...ids]);
    for (const id of ids) await readFn({ data: { id } }).catch(() => undefined);
    void qc.invalidateQueries({ queryKey: ["aiaic-notices"] });
  };
  // the offer's or sale's page she is on: its own news waits while she reads it (`newsShown`)
  const path = useRouterState({ select: (s) => s.location.pathname });
  const onPage = /^\/orders\/((?:ofr|ord)_[A-Za-z0-9]+)$/.exec(path)?.[1] ?? null;
  const shown = newsShown(all, openOffers, onPage).filter(
    (n) => !gone.includes(n.id) && (n.kind !== "trade_offer" || offersKnown),
  );
  const note =
    me.data && !me.data.signedIn && (me.data.signedOutNote || me.data.erasedNote) && !noteSeen;
  if (!shown.length && !note) return null;
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-2 px-3.5 pt-2 sm:px-4"
      data-testid="account-notices"
    >
      {note ? (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-2xl border-2 border-border bg-card p-3 text-sm font-semibold"
        >
          <span>
            {t(me.data?.erasedNote ? "aiaic.account.erased" : "aiaic.account.signed_out_note")}
          </span>
          <button
            type="button"
            className="rounded-xl px-3 py-1.5 font-bold hover:bg-muted"
            onClick={() => setNoteSeen(true)}
          >
            {t("aiaic.account.dismiss")}
          </button>
        </div>
      ) : null}
      {shown.map((n) => {
        if (n.trade && n.kind in TRADE_ICONS) {
          const kind = n.kind as TradeNoticeKind;
          const Icon = n.trade.moreTime ? CalendarClock : TRADE_ICONS[kind];
          const target = tradeNoticeTarget(n.trade);
          return (
            <div
              key={n.id}
              role="status"
              className="flex items-center justify-between gap-2 rounded-2xl border-2 border-primary/40 bg-primary/10 p-3 text-sm font-semibold"
              data-testid={`notice-${n.kind}${n.trade.moreTime ? "-more-time" : ""}`}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 break-words">
                  {tradeNoticeLine(t, kind, n.trade, crops)}
                  {refOf(n.trade.orderId)}
                </span>
              </span>
              {/* her contact path's news read aloud on her own phone (lane A3, A-LISTEN; the text stays on screen) */}
              {kind === "trade_contact_action" ? (
                <ListenButton
                  text={tradeNoticeLine(t, kind, n.trade, crops)}
                  testid={`notice-listen-${n.id}`}
                />
              ) : null}
              <button
                type="button"
                className="min-h-11 shrink-0 rounded-xl bg-primary px-4 font-bold text-primary-foreground"
                onClick={() => {
                  void done(n);
                  if (target)
                    void navigate({ to: "/orders/$orderId", params: { orderId: target } });
                }}
                data-testid="notice-trade-open"
              >
                {t("aiaic.account.open")}
              </button>
            </div>
          );
        }
        return (
          <div
            key={n.id}
            role="status"
            className="flex items-center justify-between gap-2 rounded-2xl border-2 border-primary/40 bg-primary/10 p-3 text-sm font-semibold"
            data-testid={`notice-${n.kind}`}
          >
            <span className="flex items-center gap-2">
              {n.kind === "account_approved" ? (
                <CircleCheck className="size-5 text-primary" aria-hidden />
              ) : n.kind === "trade_farmer_paid" ? (
                <IndianRupee className="size-5 text-primary" aria-hidden />
              ) : (
                <MessageCircleReply className="size-5 text-primary" aria-hidden />
              )}
              {n.kind === "trade_farmer_paid" && n.money ? (
                <span className="min-w-0 break-words">
                  {moneyLine(n.money)}
                  {refOf(n.money.orderId)}
                </span>
              ) : (
                t(
                  n.kind === "account_approved"
                    ? "aiaic.account.approved_notice"
                    : "aiaic.account.reply_notice",
                )
              )}
            </span>
            {n.kind === "trade_farmer_paid" && n.money ? (
              <button
                type="button"
                className="min-h-11 shrink-0 rounded-xl bg-primary px-4 font-bold text-primary-foreground"
                onClick={() => {
                  void done(n);
                  void navigate({
                    to: "/orders/$orderId",
                    params: { orderId: (n.money as NonNullable<Notice["money"]>).orderId },
                  });
                }}
                data-testid="notice-money-open"
              >
                {t("aiaic.account.open")}
              </button>
            ) : n.kind === "query_answered" && n.queryId ? (
              <button
                type="button"
                className="min-h-11 shrink-0 rounded-xl bg-primary px-4 font-bold text-primary-foreground"
                onClick={() => {
                  void done(n);
                  void navigate({ to: "/help/$queryId", params: { queryId: n.queryId as string } });
                }}
              >
                {t("aiaic.account.open")}
              </button>
            ) : (
              <button
                type="button"
                className="min-h-11 shrink-0 rounded-xl px-4 font-bold hover:bg-muted"
                onClick={() => void done(n)}
              >
                {t("aiaic.account.dismiss")}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
