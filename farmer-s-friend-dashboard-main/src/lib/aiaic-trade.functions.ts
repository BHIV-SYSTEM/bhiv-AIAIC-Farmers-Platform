import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  PRESS_KEY_RE,
  UPI_ID_MOST,
  type AiaicPricing,
  type AiaicResult,
  type BuyersLooking,
  type HistoryErased,
  type HistoryPlan,
  type Json,
  type LotPhotoAdded,
  type LotWarehouses,
  type MineForScreen,
  type MySharing,
  type ShareAnswer,
  type NearbyMandis,
  type ReferencePrice,
  type StoragePlan,
  type StorageVerdict,
  type TradeMode,
  type TransportEstimate,
} from "./aiaic-trade";
import type { LocateStatus, MyLocation } from "./aiaic-location";
import {
  WPAY_MONTHS_MOST,
  WPAY_NOTICE_RE,
  WPAY_PAYMENT_ID_RE,
  WPAY_PROBLEMS,
  WPAY_QUANTITY_MOST,
  WPAY_USER_ID_RE,
  WPAY_WORDS,
  type WpayMine,
  type WpayOfferedForScreen,
  type WpayPaid,
} from "./aiaic-wpay";
import type { SellWhere } from "./aiaic-sell";
import type { IncomeRisks, TodayBrief } from "./aiaic-brief";
import {
  REPORT_REASONS,
  type ContactChosen,
  type ContactReported,
  type ContactStopped,
} from "./aiaic-contact";

/**
 * The browser's door to AIAIC's sale, payment and transport routes. Every call runs on this server
 * (`aiaic-trade.server.ts`): the AIAIC farmer account's password and token never reach the browser, and only
 * what the screens show comes back.
 */

const lang = z.enum(["en", "mr", "hi"]);
const state = z.enum(["mh", "mp"]);
const district = z.string().trim().min(1).max(64);
const pressKey = z.string().regex(PRESS_KEY_RE);
const offerId = z.string().regex(/^ofr_[0-9a-f]{20}$/);
const listingId = z.string().regex(/^lst_[0-9a-f]{20}$/);
const orderId = z.string().regex(/^ord_[0-9a-f]{20}$/);
const planId = z.string().regex(/^gpl_[0-9a-f]{20}$/);
const tripId = z.string().regex(/^trp_[0-9a-f]{20}$/);
const money = z.number().positive().max(1_000_000);
/** The notice's version as AIAIC names it (`n-` and hex; never pinned here: read from AIAIC's status and notice). */
const noticeVersion = z.string().regex(/^[A-Za-z0-9._-]{1,64}$/);
/** HER START (push 3, lane LOC-ANN): her point, rounded on her phone, with the notice's version, the language shown at her
 *  press and the purpose; or her account's kept place. Only ever in a POST's body (RC-07: no GET function here takes a
 *  `lat`, a `lon` or a `start`, `aiaic_location_suite.ts` L4). */
const tripStart = z.union([
  z
    .object({
      kind: z.literal("point"),
      lat: z.number().min(-90).max(90),
      lon: z.number().min(-180).max(180),
      accuracy_m: z.number().min(0).max(1_000_000).optional(),
      notice_version: noticeVersion,
      lang,
      purpose: z.enum(["use_once", "keep_phone"]),
    })
    .strict(),
  z.object({ kind: z.literal("kept") }).strict(),
]);
const qty = z.number().positive().max(100_000);

export const getTradeMode = createServerFn({ method: "GET" }).handler(
  async (): Promise<TradeMode> => {
    // a signed-in farmer's sales are her own record in AIAIC; a guest's, the server's settings (push 4b)
    const { tradeModeNow } = await import("./aiaic-trade.server");
    return tradeModeNow();
  },
);

export const getMyTrade = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ lang }).parse(d))
  .handler(async ({ data }): Promise<AiaicResult<MineForScreen>> => {
    const { getMine } = await import("./aiaic-trade.server");
    return getMine(data.lang);
  });

/** Buyers looking for produce near her (AIAIC section 25): the demand AIAIC's team chose to show farmers. */
export const getBuyersLooking = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ lang }).parse(d))
  .handler(async ({ data }): Promise<AiaicResult<BuyersLooking>> => {
    const { buyersLooking } = await import("./aiaic-trade.server");
    return buyersLooking(data.lang);
  });

export const getSalePrice = createServerFn({ method: "GET" })
  .validator((d: unknown) =>
    z.object({ crop: z.string().trim().min(1).max(64), state, district }).parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<ReferencePrice>> => {
    const { getPrice } = await import("./aiaic-trade.server");
    return getPrice(data);
  });

export const sellProduce = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        state,
        district,
        crop: z.string().trim().min(1).max(64),
        quantity_q: qty,
        ask_price_per_q: money.optional(),
        grade: z.enum(["A", "B", "C"]).nullable().optional(),
        price_confirmed: z.boolean().optional(),
        taluka: z.string().trim().max(80).optional(),
        // the sell sentence's version she was shown (E-DR11, lane A3)
        sell_notice_version: z.string().trim().min(1).max(40).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<{ listing_id: string }>> => {
    const { sell } = await import("./aiaic-trade.server");
    const { key, ...rest } = data;
    return sell(key, rest);
  });

export const answerOffer = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ key: pressKey, offer_id: offerId, answer: z.enum(["accept", "reject"]) }).parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<{ order_id: string | null }>> => {
    const { answerOffer: answer } = await import("./aiaic-trade.server");
    return answer(data.key, data.offer_id, data.answer);
  });

export const stopSelling = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey, listing_id: listingId }).parse(d))
  .handler(async ({ data }) => {
    const { stopSelling: stop } = await import("./aiaic-trade.server");
    return stop(data.key, data.listing_id);
  });

/** Her answer to a group's sale plan with her lot (AIAIC section 26). */
export const answerGroupPlan = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ key: pressKey, plan_id: planId, answer: z.enum(["joined", "declined"]) }).parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<true>> => {
    const { answerGroupPlan: answer } = await import("./aiaic-trade.server");
    return answer(data.key, data.plan_id, data.answer);
  });

export const reportPayment = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({ key: pressKey, order_id: orderId, what: z.enum(["received", "not_received"]) })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<true>> => {
    const { reportPayment: report } = await import("./aiaic-trade.server");
    return report(data.key, data.order_id, data.what);
  });

/** Her "It reached me" after AIAIC's team's hand transfer (Q37): her press, its key and her order, nothing else. */
export const sayItReachedMe = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey, order_id: orderId }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<true>> => {
    const { sayItReachedMe: say } = await import("./aiaic-trade.server");
    return say(data.key, data.order_id);
  });

/** WHAT "DELETE MY TRADING HISTORY" WOULD DO NOW (push 8): counts only, read on her press. */
export const getMyTradeHistory = createServerFn({ method: "GET" }).handler(
  async (): Promise<AiaicResult<HistoryPlan>> => {
    const { tradeHistoryPlan } = await import("./aiaic-trade.server");
    return tradeHistoryPlan();
  },
);

/** Her trading history deleted (push 8): her press's key, nothing else. */
export const deleteMyTradeHistory = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<HistoryErased>> => {
    const { deleteTradeHistory } = await import("./aiaic-trade.server");
    return deleteTradeHistory(data.key);
  });

// ------------------------------ her payment of a warehouse's own fee (push 10, 28 Dec 2026; AIAIC's contract 17af)

const wpayQuantity = z.number().positive().max(WPAY_QUANTITY_MOST);
const wpayMonths = z.number().int().min(1).max(WPAY_MONTHS_MOST);

/** The warehouses she can pay through AIAIC, read when she opens the step on her storage answer; with her quantity (in
 *  the chosen warehouse's own unit) and the months once given, for AIAIC's sum. No person's data: a GET's address. */
export const getMyWarehouses = createServerFn({ method: "GET" })
  .validator((d: unknown) =>
    z
      .object({
        quantity: wpayQuantity.optional(),
        months: wpayMonths.optional(),
        district: district.optional(),
        lang,
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<WpayOfferedForScreen>> => {
    const { myWarehouses } = await import("./aiaic-trade.server");
    return myWarehouses(data);
  });

/**
 * HER PRESS: one warehouse's own fee for her quantity and months, AFTER HER CONSENT. `agreed` takes only `true` (her
 * tick: a press without it is refused here, before AIAIC is asked), with the version of AIAIC's notice she read and the
 * language she read it in. A POST: its payload travels in the body. The validator is strict (no other field).
 */
export const payMyWarehouse = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        warehouse_user_id: z.string().regex(WPAY_USER_ID_RE),
        crop: z.string().trim().min(1).max(64),
        quantity: wpayQuantity,
        months: wpayMonths,
        agreed: z.literal(true),
        notice_version: z.string().regex(WPAY_NOTICE_RE),
        read_in: lang,
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<WpayPaid>> => {
    const { payWarehouse } = await import("./aiaic-trade.server");
    const { key, agreed: _agreed, ...rest } = data;
    return payWarehouse(key, rest);
  });

/** Her warehouse payments, each AIAIC's record of it, with her crops' and districts' names in her language. */
export const getMyWarehousePayments = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ lang }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<WpayMine>> => {
    const { myWarehousePayments } = await import("./aiaic-trade.server");
    return myWarehousePayments(data.lang);
  });

/** Her word on her payment: "I deposited it", "There is a problem" with its kind (AIAIC's list only), or "Cancel". */
export const sayOfMyWarehousePayment = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        payment_id: z.string().regex(WPAY_PAYMENT_ID_RE),
        word: z.enum(WPAY_WORDS),
        kind: z.enum(WPAY_PROBLEMS).optional(),
      })
      .strict()
      .refine((v) => (v.word === "problem") === (v.kind !== undefined), {
        message: "a problem says its kind; no other word carries one",
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<WpayPaid>> => {
    const { sayOfWarehousePayment } = await import("./aiaic-trade.server");
    return sayOfWarehousePayment(data.key, data.payment_id, data.word, data.kind);
  });

/** AIAIC's contact notice's version (`ctn-` and 12 hex, or another edition's prefix). */
const contactNoticeVersion = z.string().regex(/^[a-z][a-z0-9]{1,7}-[0-9a-f]{12}$/);

/**
 * HER CONTACT CHOICE ON HER SALE (lane A4; AIAIC's contract 17e): her press's key, her order, her choice, the version of
 * the notice she was shown and its language; for (B) her number (the ten digits she read back) with her read-back. A
 * POST: its payload travels in the request's BODY, never in an address (a GET server function's goes in the URL). The
 * validator is strict (no other field), and its errors name a field, never what was typed.
 */
export const chooseMyContact = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        order_id: orderId,
        choice: z.enum(["with_buyer", "aiaic_arranges"]),
        phone: z
          .string()
          .regex(/^[0-9]{10}$/)
          .optional(),
        read_back_confirmed: z.literal(true).optional(),
        notice_version: contactNoticeVersion,
        shown_in: lang,
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<ContactChosen>> => {
    const { chooseContact } = await import("./aiaic-trade.server");
    const { key, order_id, ...rest } = data;
    return chooseContact(key, order_id, rest);
  });

/** Her "Stop sharing my number" (lane A4): her press's key and her order, nothing else. */
export const stopSharingMyNumber = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey, order_id: orderId }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<ContactStopped>> => {
    const { stopSharing } = await import("./aiaic-trade.server");
    return stopSharing(data.key, data.order_id);
  });

/** Her report about the buyer (lane A4): AIAIC's closed reasons only, her two answers; no free text can be sent. */
export const reportMyBuyer = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        order_id: orderId,
        reason: z.enum(REPORT_REASONS),
        may_speak_to_buyer: z.boolean(),
        stop_sharing: z.boolean(),
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<ContactReported>> => {
    const { reportBuyer } = await import("./aiaic-trade.server");
    const { key, order_id, ...rest } = data;
    return reportBuyer(key, order_id, rest);
  });

/** AIAIC's commission as its server holds it now (its public GET /payments/pricing), for the pricing page. */
export const getAiaicPricing = createServerFn({ method: "GET" }).handler(
  async (): Promise<AiaicResult<AiaicPricing>> => {
    const { aiaicPricing } = await import("./aiaic-trade.server");
    return aiaicPricing();
  },
);

/** A trip's estimate (`/transport/estimate`): a POST since push 3 (lane LOC-ANN, RC-07), so her start goes only in its
 *  body; without a start AIAIC is asked as before (its GET, kept here for a while). */
export const getTransportEstimate = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        mandi: z.string().trim().min(1).max(120),
        quantity_q: qty,
        district,
        state,
        mandi_state: state.optional(),
        mandi_district: z.string().trim().max(64).optional(),
        from_place: z.enum(["farm", "district_centre"]).default("farm"),
        taluka: z.string().trim().max(80).optional(),
        start: tripStart.optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<TransportEstimate>> => {
    const { transportEstimate } = await import("./aiaic-trade.server");
    const { start, ...q } = data;
    return transportEstimate(q, start ?? null);
  });

/** The boxes of a storage question: AIAIC reads the card and the plan by the same ones (contract sections 21 and 33). */
const storageAsk = z.object({
  crop: z.string().trim().min(1).max(80),
  district,
  state,
  quantity_q: qty.optional(),
  lang,
  taluka: z.string().trim().max(80).optional(),
  loan_due_in_days: z.number().int().positive().max(3650).optional(),
});

/** AIAIC's storage verdict card (`/storage/verdict`): store or sell now and the nearest warehouses by name. A POST since
 *  push 3 (lane LOC-ANN, RC-07): it can carry her start, only in its body. */
export const getStorageVerdict = createServerFn({ method: "POST" })
  .validator((d: unknown) => storageAsk.extend({ start: tripStart.optional() }).parse(d))
  .handler(async ({ data }): Promise<AiaicResult<StorageVerdict>> => {
    const { storageVerdict } = await import("./aiaic-trade.server");
    const { start, ...q } = data;
    return storageVerdict(q, start ?? null);
  });

/** AIAIC's storage plan (GET /storage/plan): the storage page's whole answer, in one call. */
export const getStoragePlan = createServerFn({ method: "GET" })
  // her storing start month (push 6, item 6): the plan only, a calendar month (AIAIC refuses any other with a 422)
  .validator((d: unknown) =>
    storageAsk.extend({ start_month: z.number().int().min(1).max(12).optional() }).parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<StoragePlan>> => {
    const { storagePlan } = await import("./aiaic-trade.server");
    return storagePlan(data);
  });

/** AIAIC's where-to-sell answer (POST /farmer/sell-where, push 5): her crop and district, her quantity when given; the
 *  answer kept to what the page shows. Only these boxes pass: no free words, no distance of the page's own. */
export const getSellWhere = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        crop: z.string().trim().min(1).max(80),
        district,
        state,
        lang,
        quantity_q: qty.optional(),
        // push 5's check: her taluka (P5-1) and a limit she widened (P5-6), inside AIAIC's own bounds (SellWhereIn)
        taluka: z.string().trim().max(80).optional(),
        radius_km: z.number().min(10).max(1000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<SellWhere>> => {
    const { sellWhere } = await import("./aiaic-trade.server");
    return sellWhere(data);
  });

/** The mandis near her (`/transport/nearby-mandis`): a POST since push 3 (lane LOC-ANN, RC-07), her start only in its
 *  body. */
export const getNearbyMandis = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        district,
        state,
        limit: z.number().int().min(1).max(50).default(15),
        taluka: z.string().trim().max(80).optional(),
        start: tripStart.optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<NearbyMandis>> => {
    const { nearbyMandis } = await import("./aiaic-trade.server");
    const { start, ...q } = data;
    return nearbyMandis(q, start ?? null);
  });

// ------------------------------------------------------------------- her location (push 3, lane LOC-ANN, 14 Dec 2026)

/** AIAIC's location status (`GET /places/locate/status`): the button is drawn only while it says enabled. No input. */
export const getLocateStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<AiaicResult<LocateStatus>> => {
    const { locateStatus } = await import("./aiaic-trade.server");
    return locateStatus();
  },
);

/** AIAIC's notice about her location, in her language, as served (RC-01). */
export const getLocateNotice = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ lang }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<Json>> => {
    const { locateNotice } = await import("./aiaic-trade.server");
    return locateNotice(data.lang);
  });

/** Her press: her point (rounded on her phone) to AIAIC, in a body, for her district and taluka (RC-02, RC-07). */
export const locateMe = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        lat: z.number().min(-90).max(90),
        lon: z.number().min(-180).max(180),
        accuracy_m: z.number().min(0).max(1_000_000).optional(),
        notice_version: noticeVersion,
        lang,
        purpose: z.enum(["use_once", "keep_phone"]),
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<Json>> => {
    const { locate } = await import("./aiaic-trade.server");
    return locate(data);
  });

/** A guest's "Keep my location only on this phone": her yes recorded by AIAIC first (her phone writes its copy after). */
export const keepPlaceOnPhone = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ notice_version: noticeVersion, lang }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<Json>> => {
    const { locateConsent } = await import("./aiaic-trade.server");
    return locateConsent(data);
  });

/** A guest's phone copy forgotten: her yes ended at AIAIC (always the same answer). */
export const endPlaceOnPhone = createServerFn({ method: "POST" }).handler(
  async (): Promise<AiaicResult<Json>> => {
    const { locateConsent } = await import("./aiaic-trade.server");
    return locateConsent({ withdraw: true });
  },
);

/** "Keep my location" with her account (signed in): `PUT /farmer/me/location`. */
export const keepMyLocation = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        lat: z.number().min(-90).max(90),
        lon: z.number().min(-180).max(180),
        state,
        district,
        taluka: z.string().trim().max(80).optional(),
        notice_version: noticeVersion,
        lang,
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<Json>> => {
    const { keepMyPlace } = await import("./aiaic-trade.server");
    return keepMyPlace({
      ...data,
      state: data.state === "mp" ? "madhya pradesh" : "maharashtra",
    });
  });

/** Her kept place and her location agreements (signed in): a POST, so its answer is never kept by a browser's cache. */
export const readMyLocation = createServerFn({ method: "POST" }).handler(
  async (): Promise<AiaicResult<MyLocation>> => {
    const { myPlace } = await import("./aiaic-trade.server");
    return myPlace();
  },
);

/** "Forget my location" (signed in): `DELETE /farmer/me/location`. */
export const forgetMyLocation = createServerFn({ method: "POST" }).handler(
  async (): Promise<AiaicResult<Json>> => {
    const { forgetMyPlace } = await import("./aiaic-trade.server");
    return forgetMyPlace();
  },
);

/** The WDRA-registered warehouses of her lot's district, in her language (lane A3, 3 Dec 2026): her lot trip's second
 *  list. A place list: no sign-in. */
export const getLotWarehouses = createServerFn({ method: "GET" })
  .validator((d: unknown) =>
    z
      .object({ state, district, lang: z.enum(["en", "mr", "hi"]) })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<LotWarehouses>> => {
    const { lotWarehouses } = await import("./aiaic-trade.server");
    return lotWarehouses(data);
  });

/** Her crop in her district, as her pages ask AIAIC's place answers (push 6): the names her lists hold. */
const placeCrop = z
  .object({ state, district, crop: z.string().trim().min(1).max(64), lang })
  .strict();

/** The risks to her income from her crop in her district (push 6, item 7: `GET /places/income-risks`). No sign-in. */
export const getIncomeRisks = createServerFn({ method: "GET" })
  .validator((d: unknown) => placeCrop.parse(d))
  .handler(async ({ data }): Promise<AiaicResult<IncomeRisks>> => {
    const { incomeRisks } = await import("./aiaic-trade.server");
    return incomeRisks(data);
  });

/** Her day at a glance for her district and crop (push 6, item 9: `GET /view/brief`). No sign-in. */
export const getTodayBrief = createServerFn({ method: "GET" })
  .validator((d: unknown) => placeCrop.parse(d))
  .handler(async ({ data }): Promise<AiaicResult<TodayBrief>> => {
    const { todayBrief } = await import("./aiaic-trade.server");
    return todayBrief(data);
  });

// ------------------------------------------------------------------------- 28 Oct 2026: talukas, her offer, her money
/** The talukas of a district (AIAIC's official list), for the dropdown right after the district. */
export const getTripTalukas = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ state, district }).parse(d))
  .handler(async ({ data }) => {
    const { tripTalukas } = await import("./aiaic-trade.server");
    return tripTalukas(data);
  });

/** HER offer weighed against the mandi, after her trip. */
export const compareMyOffer = createServerFn({ method: "GET" })
  .validator((d: unknown) => z.object({ offer_id: offerId }).parse(d))
  .handler(async ({ data }) => {
    const { compareOffer } = await import("./aiaic-trade.server");
    return compareOffer(data.offer_id);
  });

/** Where AIAIC sends her money: her UPI ID or bank account, by her own press. */
export const giveMyDestination = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        kind: z.enum(["upi_id", "bank_account"]),
        upi_id: z.string().trim().max(UPI_ID_MOST).optional(),
        name: z.string().trim().max(120).optional(),
        account_number: z.string().trim().max(40).optional(),
        ifsc: z.string().trim().max(20).optional(),
        agreed: z.literal(true),
        replace: z.boolean().optional(),
        notice_version: z.string().trim().min(3).max(40),
        read_in: z.enum(["en", "mr", "hi"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { giveDestination } = await import("./aiaic-trade.server");
    const { key, ...rest } = data;
    return giveDestination(key, rest);
  });

/** What buyers see of her, and her one choice, her name (Round 2, R2-3; AIAIC's route 4). */
export const getMySharing = createServerFn({ method: "GET" }).handler(
  async (): Promise<AiaicResult<MySharing>> => {
    const { mySharing } = await import("./aiaic-trade.server");
    return mySharing();
  },
);

/**
 * Her press to show her name to buyers, or to stop (AIAIC's route 5): her yes goes with the notice's version and the
 * language it was shown in; her stop with neither. Only her name is offered: AIAIC holds no phone number or village of
 * hers for buyers.
 */
export const shareMyName = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        field: z.literal("name"),
        share: z.boolean(),
        notice_version: z.string().trim().min(3).max(40).optional(),
        shown_in: lang.optional(),
      })
      .refine((v) => (v.share ? Boolean(v.notice_version && v.shown_in) : !v.notice_version), {
        message: "a yes says the notice's version and language; a stop says neither",
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<ShareAnswer>> => {
    const { shareMyField } = await import("./aiaic-trade.server");
    const { key, ...body } = data;
    return shareMyField(key, body);
  });

// ------------------------------------------------- her trip (29 Nov 2026, lane A2b: AIAIC's routes 20, 21, 22, 31)
/** Her ask: AIAIC's transport for one of her orders, on the day she wants it (India's calendar: AIAIC decides the
 *  range). */
export const askMyTrip = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        order_id: orderId,
        wanted_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { askForTrip } = await import("./aiaic-trade.server");
    return askForTrip(data.key, data.order_id, data.wanted_on);
  });

/** Her "Pay" on her trip: a real trip's phone (digits only; AIAIC decides it) with the version of AIAIC's sentence she
 *  read and its language; a practice trip's press carries neither and says it is one (`practice`: AIAIC's answer said
 *  the trip asks no phone), so only it takes her server's practice path (29 Nov 2026, the check's A2b-08). */
export const payMyTrip = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        trip_id: tripId,
        phone: z
          .string()
          .regex(/^[0-9]{6,15}$/)
          .optional(),
        notice_version: z.string().trim().min(4).max(40).optional(),
        practice: z.literal(true).optional(),
        shown_in: lang,
      })
      .refine((v) => (v.phone ? Boolean(v.notice_version) : true), {
        message: "a phone goes only with the sentence she read",
      })
      .refine(
        (v) =>
          v.practice === true
            ? !v.phone && !v.notice_version
            : Boolean(v.phone && v.notice_version),
        { message: "a practice press carries no phone and no sentence; any other carries both" },
      )
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { payMyTrip: pay } = await import("./aiaic-trade.server");
    const { key, trip_id, ...rest } = data;
    return pay(key, trip_id, rest);
  });

/** Her lot's own trip asked (lane A3): her lot, where it goes (a mandi from AIAIC's list by its name, state and district,
 *  or a warehouse of AIAIC's WDRA list by its registration) and the day. */
export const askMyLotTrip = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        listing_id: z.string().regex(/^lst_[0-9a-f]{20}$/),
        // a mandi from AIAIC's nearby list, or a warehouse of AIAIC's WDRA list by its registration (route 20)
        to: z.discriminatedUnion("kind", [
          z
            .object({
              kind: z.literal("mandi"),
              name: z.string().trim().min(1).max(120),
              state: z.string().trim().max(80).optional(),
              district: z.string().trim().max(80).optional(),
            })
            .strict(),
          z
            .object({ kind: z.literal("warehouse"), wdra_id: z.string().regex(/^[0-9]{1,12}$/) })
            .strict(),
        ]),
        wanted_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { askForLotTrip } = await import("./aiaic-trade.server");
    return askForLotTrip(data.key, data.listing_id, data.to, data.wanted_on);
  });

/** Her word on her lot's trip (lane A3): "It arrived", or "a problem" with its kind (AIAIC's list). */
export const sayOfMyLotTrip = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        trip_id: tripId,
        word: z.enum(["arrived", "problem"]),
        kind: z
          .enum(["delay", "damage", "shortage", "quality_rejection", "dispute", "other"])
          .optional(),
      })
      .strict()
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { sayOfMyLotTrip: say } = await import("./aiaic-trade.server");
    return say(data.key, data.trip_id, data.word, data.kind);
  });

/** "I handed it over": her word on her trip, kept by AIAIC once. */
export const sayHandedOver = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey, trip_id: tripId }).parse(d))
  .handler(async ({ data }) => {
    const { sayHandedOver: say } = await import("./aiaic-trade.server");
    return say(data.key, data.trip_id);
  });

/** She calls her trip off, with her reason from AIAIC's list. */
export const callOffMyTrip = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        trip_id: tripId,
        reason_code: z.enum(["not_needed_now", "found_my_own", "price_too_high", "other"]),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { callOffMyTrip: off } = await import("./aiaic-trade.server");
    return off(data.key, data.trip_id, data.reason_code);
  });

/** She removes her UPI ID or bank account by her own press (audit of 28 Oct 2026, PRIVACY-04). */
export const endMyDestination = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey }).parse(d))
  .handler(async ({ data }) => {
    const { endDestination } = await import("./aiaic-trade.server");
    return endDestination(data.key);
  });

// --------------------------------------------------- her photo with her lot (push 13; AIAIC's contract 17ah)

/** Her photo as her phone made it (a data URL of an image: her phone's redraw, or a kind it could not draw, which AIAIC
 *  answers 415 for); at most 18,000,000 characters, as her plant photo. */
const lotPhoto = z
  .string()
  .max(18_000_000)
  .regex(/^data:image\/[a-z0-9.+-]{1,20};base64,[A-Za-z0-9+/]+={0,2}$/);

/**
 * HER ONE CHOICE FOR HER PHOTOS (AIAIC's route 5 with the field `photo`): her yes goes with the photo notice's version and
 * the language it was shown in; her stop with neither (stopping is as easy as giving). Only AIAIC's answer says it is on.
 */
export const shareMyPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z
      .object({
        key: pressKey,
        field: z.literal("photo"),
        share: z.boolean(),
        notice_version: z.string().trim().min(3).max(40).optional(),
        shown_in: lang.optional(),
      })
      .strict()
      .refine((v) => (v.share ? Boolean(v.notice_version && v.shown_in) : !v.notice_version), {
        message: "a yes says the notice's version and language; a stop says neither",
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<ShareAnswer>> => {
    const { shareMyField } = await import("./aiaic-trade.server");
    const { key, ...body } = data;
    return shareMyField(key, body);
  });

/** Her photo sent with her lot after "List it", or again from her lot's page (one key a press). */
export const addLotPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) =>
    z.object({ key: pressKey, listing_id: listingId, image: lotPhoto }).strict().parse(d),
  )
  .handler(async ({ data }): Promise<AiaicResult<LotPhotoAdded>> => {
    const { addListingPhoto } = await import("./aiaic-trade.server");
    return addListingPhoto(data.key, data.listing_id, data.image);
  });

/** Her "Remove this photo" on one lot (her photo consent stays for her next lots). */
export const removeLotPhoto = createServerFn({ method: "POST" })
  .validator((d: unknown) => z.object({ key: pressKey, listing_id: listingId }).strict().parse(d))
  .handler(async ({ data }): Promise<AiaicResult<{ removed: boolean }>> => {
    const { removeListingPhoto } = await import("./aiaic-trade.server");
    return removeListingPhoto(data.key, data.listing_id);
  });
