import {
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  FileText,
  IndianRupee,
  MapPin,
  Snowflake,
  Truck,
  Warehouse,
} from "lucide-react";
import { useState } from "react";

import {
  away,
  keyAssumed as keyAssumedOf,
  sameWarehouse as same,
  useStorageVerdict,
  verdictMark,
  warehousePlaces,
} from "@/lib/aiaic-storage";
import type { StorageVerdict, StorageWarehouse } from "@/lib/aiaic-trade";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import { RouteMap } from "./RouteMap";
import { ConfidenceLine, WholeFigures } from "./storage/StorageTiles";

/**
 * AIAIC's STORAGE VERDICT (GET /storage/verdict, AIAIC_BACKEND_CONTRACT.md section 21): store or sell now in one line,
 * then the public warehouse it names (CWC or MSWC) by name, its distance, its own price for her crop after its farmer
 * rebate, the trip there and what storing comes to after storage, loss and the trip, with its WDRA badge and "under
 * half full" where AIAIC says so. EVERY SENTENCE IS AIAIC'S OWN, in her language; this card adds only its frame's few
 * words. The other warehouses, the rule and the sources sit behind one tap. Nothing is shown until AIAIC answers (an
 * AIAIC server without the route, or any refusal, shows nothing: the rest of the page is the answer). `StorageCardBody`
 * is the card itself, for a page that already holds the answer (the storage page, from its plan).
 */
const TONE = {
  good: "border-primary bg-primary/10 text-primary",
  warn: "border-amber-500/60 bg-amber-50 text-amber-900",
  neutral: "border-border bg-muted text-foreground",
} as const;

/**
 * The verdict's chip by the tone AIAIC gives it, never by its code: a store AIAIC is not sure of is not green (the audit of 1 Nov
 * 2026, F2). A tone this card does not know is shown as "not sure" would be.
 */
const toneOf = (tone: string | undefined) =>
  tone === "good" || tone === "warn" ? TONE[tone] : TONE.neutral;

/**
 * DRY OR COLD, AND WHERE ITS RECORD COMES FROM (push 6, item 8; AIAIC's contract section 49.3): a warehouse says whether it
 * is a dry store (a godown) or a cold store, or that its list does not say, in AIAIC's words beside its mark; and its
 * record (CWC's tariff and the day it took effect, MSWC's own pages and the day they were read, WDRA's list and its day).
 * Drawn as the card's other facts are (a small mark beside the words), the mark in her storage page's green, AT THE SIZE
 * OF THE FACTS BESIDE IT (push 6's walk, its critique C2): drawn larger, the same sentence in every row of the list was
 * each row's loudest line, louder than the warehouse's own name and price. So the lines take their size and colour from
 * where they stand (`className`: the chosen warehouse's facts, a cold store's; a listed row's are its own small facts).
 */
const KIND_MARK = { dry: Warehouse, cold: Snowflake } as const;

export function KindAndRecord({
  type,
  typeText,
  recordText,
  testid = "storage-kind",
  className = "",
}: {
  type?: string | null | undefined;
  typeText?: string | null | undefined;
  recordText?: string | null | undefined;
  testid?: string;
  /** the size and colour of the facts beside it, where its place does not already give them */
  className?: string;
}) {
  if (!typeText && !recordText) return null;
  const Mark = type === "dry" || type === "cold" ? KIND_MARK[type] : CircleHelp;
  return (
    <div className={cn("space-y-1", className)} data-testid={testid} data-kind={type ?? undefined}>
      {typeText ? (
        <p className="flex items-start gap-2 font-semibold">
          <Mark className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 break-words">{typeText}</span>
        </p>
      ) : null}
      {recordText ? (
        <p className="flex items-start gap-2" data-testid={`${testid}-record`}>
          <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="min-w-0 break-words">{recordText}</span>
        </p>
      ) : null}
    </div>
  );
}

function Marks({ w }: { w: StorageWarehouse }) {
  const wdra = w.wdra?.registered ? w.wdra.text : null;
  const half = w.under_half_full?.text ?? null;
  if (!wdra && !half) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {wdra ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          {wdra}
        </span>
      ) : null}
      {half ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-600/40 bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-900">
          <Warehouse className="size-3.5" aria-hidden="true" />
          {half}
        </span>
      ) : null}
    </div>
  );
}

export function StorageVerdictCard({
  crop,
  district,
  state,
  quantityQ,
  taluka,
  className = "",
}: {
  crop: string;
  district: string;
  state?: string | null | undefined;
  quantityQ?: number | undefined;
  taluka?: string | null | undefined;
  className?: string;
}) {
  const card = useStorageVerdict({ crop, district, state, quantityQ, taluka });
  if (!card?.verdict?.text) return null;
  return <StorageCardBody card={card} className={className} />;
}

/**
 * The card, from an answer already read. `unfolded` (the storage page, 31 Oct 2026): the page holds this card behind its own
 * one Details and draws the map itself, so the details are open here and no second map is drawn.
 */
export function StorageCardBody({
  card,
  className = "",
  unfolded = false,
}: {
  card: StorageVerdict;
  className?: string;
  unfolded?: boolean;
}) {
  const { t } = useI18n();
  const [more, setMore] = useState(false);
  const v = card.verdict;
  const w = v.warehouse;
  const km = away(w);
  const places = warehousePlaces(card);
  const assumed = (v.assumptions ?? []).filter((a) => a.text);
  const keyAssumed = keyAssumedOf(v);
  const Mark = verdictMark(v.code);
  return (
    <section
      className={cn("space-y-3 rounded-2xl border-2 border-border bg-card p-4", className)}
      lang={card.lang}
      aria-label={t("aiaic.storage.title")}
    >
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
        {t("aiaic.storage.title")}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-base font-extrabold",
            toneOf(v.tone),
          )}
        >
          <Mark className="size-5" aria-hidden="true" />
          {v.word}
        </span>
        {v.code === "store" && v.months_text ? (
          <span className="text-sm font-bold text-foreground">{v.months_text}</span>
        ) : null}
      </div>
      <p className="text-base font-semibold leading-snug text-foreground">
        <WholeFigures text={v.text} />
      </p>
      {v.confidence ? <ConfidenceLine confidence={v.confidence} /> : null}
      {keyAssumed.length ? (
        <ul className="flex flex-wrap gap-1.5">
          {keyAssumed.map((a) => (
            <li
              key={a.code}
              className="rounded-full border border-amber-500/50 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900"
            >
              {a.text}
            </li>
          ))}
        </ul>
      ) : null}
      {w ? (
        <div className="space-y-2 rounded-xl border border-border bg-muted/50 p-3">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-bold text-foreground">
            <Warehouse className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span>{w.place_shown || w.name_shown || w.name}</span>
            <span className="text-sm font-semibold text-muted-foreground">
              {w.operator_full || w.operator_shown}
            </span>
            {km != null ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-semibold">
                <MapPin className="size-3.5" aria-hidden="true" />
                {t("aiaic.storage.km", { km: Math.round(Number(km)) })}
              </span>
            ) : null}
          </p>
          {w.farmer_rate?.text ? (
            <p className="flex items-start gap-2 text-sm text-foreground">
              <IndianRupee
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>
                {w.farmer_rate.text}
                {w.farmer_rate.rebate_text ? (
                  <span className="block text-xs text-muted-foreground">
                    {w.farmer_rate.rebate_text}
                  </span>
                ) : null}
              </span>
            </p>
          ) : null}
          {w.trip?.text ? (
            <p className="flex items-start gap-2 text-sm text-foreground">
              <Truck className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                {w.trip.text}
                {w.trip.per_quintal_text ? (
                  <span className="block text-xs text-muted-foreground">
                    {w.trip.per_quintal_text}
                  </span>
                ) : null}
              </span>
            </p>
          ) : null}
          {v.net_gain_per_q?.text ? (
            <p className="text-sm text-foreground">
              <span className="text-xs font-bold text-muted-foreground">
                {t("aiaic.storage.net")}:{" "}
              </span>
              <b>
                <WholeFigures text={v.net_gain_per_q.text} />
              </b>
            </p>
          ) : null}
          <KindAndRecord
            type={w.storage_type}
            typeText={w.storage_type_text}
            recordText={w.record?.text}
            testid="storage-chosen-kind"
            className="text-sm text-foreground"
          />
          <Marks w={w} />
        </div>
      ) : null}
      {card.chawl_note ? (
        <p className="break-words text-base text-foreground" data-testid="storage-chawl-note">
          {card.chawl_note}
        </p>
      ) : null}
      {/* THE WAREHOUSES ON A MAP (push 4, the owner: "can we add map there as well with the locations of those"): the
          one the verdict names in orange, the others violet; each where AIAIC places it */}
      {places.length && !unfolded ? (
        <RouteMap
          places={places}
          height={220}
          title={t("aiaic.storage.map")}
          testid="storage-map"
        />
      ) : null}
      {v.uncalibrated ? (
        <p className="text-xs font-semibold text-amber-800">{v.uncalibrated}</p>
      ) : null}
      {unfolded ? null : (
        <button
          type="button"
          onClick={() => setMore((m) => !m)}
          aria-expanded={more}
          className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border-2 border-border bg-background px-3 text-sm font-semibold text-foreground"
        >
          {t("aiaic.storage.details")}
          {more ? (
            <ChevronUp className="size-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-4" aria-hidden="true" />
          )}
        </button>
      )}
      {more || unfolded ? (
        <div className="space-y-3 text-xs text-muted-foreground">
          {card.warehouses.length ? (
            <ul className="space-y-2">
              {card.warehouses.map((x) => (
                <li
                  key={`${x.operator}-${x.name}`}
                  className={cn(
                    "space-y-1 rounded-lg border bg-background p-2",
                    same(x, w) ? "border-primary/50" : "border-border",
                  )}
                >
                  <p className="text-sm font-semibold text-foreground">
                    {x.place_shown || x.name_shown || x.name}
                    <span className="font-normal text-muted-foreground">
                      {" · "}
                      {x.operator_shown}
                      {away(x) != null
                        ? ` · ${t("aiaic.storage.km", { km: Math.round(Number(away(x))) })}`
                        : ""}
                    </span>
                  </p>
                  {x.farmer_rate?.text ? (
                    <p>
                      {x.farmer_rate.text}
                      {x.farmer_rate.rebate_text ? ` (${x.farmer_rate.rebate_text})` : ""}
                    </p>
                  ) : null}
                  {x.trip?.per_quintal_text ? <p>{x.trip.per_quintal_text}</p> : null}
                  <KindAndRecord
                    type={x.storage_type}
                    typeText={x.storage_type_text}
                    recordText={x.record?.text}
                    testid="storage-row-kind"
                  />
                  {x.storing?.word ? (
                    <p>
                      {x.storing.word}
                      {x.storing.net_gain_per_q?.text ? (
                        <>
                          : <WholeFigures text={x.storing.net_gain_per_q.text} />
                        </>
                      ) : null}
                    </p>
                  ) : null}
                  <Marks w={x} />
                </li>
              ))}
            </ul>
          ) : null}
          {card.operators_not_listed.map((o) => (o.text ? <p key={o.operator}>{o.text}</p> : null))}
          {card.wdra_others?.text ? (
            <div className="space-y-1" data-testid="storage-wdra-others">
              <p>{card.wdra_others.text}</p>
              <KindAndRecord
                type="not_said"
                typeText={card.wdra_others.storage_type_text}
                recordText={card.wdra_others.record?.text}
                testid="storage-wdra-kind"
              />
            </div>
          ) : null}
          {v.chosen_by?.text ? <p>{v.chosen_by.text}</p> : null}
          {assumed.length ? (
            <ul className="list-disc space-y-0.5 pl-4">
              {assumed.map((a) => (
                <li key={a.code}>{a.text}</li>
              ))}
            </ul>
          ) : null}
          {card.sources.length ? (
            <ul className="list-disc space-y-0.5 pl-4">
              {card.sources.map((s, i) => (s.text ? <li key={i}>{s.text}</li> : null))}
            </ul>
          ) : null}
          {card.attribution.map((a) => (
            <p key={a.text}>{a.text}</p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
