import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CircleCheck, RefreshCw, ShieldAlert, Sprout } from "lucide-react";
import { useEffect, type CSSProperties } from "react";

import { Backing, FactLine, MustRead } from "@/components/farm/aiaic/brief/BriefParts";
import { estateOf, rupeesWhole } from "@/lib/aiaic-analysis";
import {
  tileReadsOwn,
  type BriefLine,
  type BriefTile,
  type TodayBrief as Brief,
} from "@/lib/aiaic-brief";
import { useRaiseCrisis } from "@/lib/aiaic-crisis";
import { getTodayBrief } from "@/lib/aiaic-trade.functions";
import type { SavedFarm } from "@/lib/farm-storage";
import { useI18n, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CropPicture } from "@/components/farm/aiaic/CropPicture";

/**
 * HER DAY AT A GLANCE ON HER GUIDED HOME (push 6, item 9; 25 Dec 2026): AIAIC's `GET /view/brief` for the district and
 * crop her phone keeps (`loadFarm`, the farm her other pages use), read through her server (`getTodayBrief`, which keeps
 * only what is drawn here). Its order: what it is; AIAIC's line that farm scientists have not checked it, first; the lines
 * to act on, a "careful" before a "do", each with how sure, its source and its day, and its lines to read before acting
 * behind one counted button (D-138); then the district's price of her crop and one tile per decision; her crop's own
 * facts; what AIAIC did not answer, with its reason; AIAIC's note; and the risks to her income, one press away.
 *
 * NOTHING IS DECIDED HERE: each line is the engine's own verdict, made and recorded before it is shown. No farm kept:
 * the section says what to do (choose her district and crop) with one press to the start. AIAIC not answering: said in
 * one line with Try again; a crop her district's list does not hold: said in her words; AIAIC's crisis answer takes the
 * whole page (`CrisisFirst`). Her guided home's floors hold on every word and press (`BODY`, `TARGET`: 16 px words and
 * 48 px presses, written as styles, as `TodayHome` writes them).
 *
 * IN HER EARLIER LOOK (push 6 rebuilt on her live app, 26 Dec 2026, the owner: "keep the old look"): the section stands as
 * her Today page's other sections do (its heading, then its cards); each line to act on and each tile is one of her Today
 * cards (rounded, a 2 px edge: her caution colours for a "Careful", her green edge for a "Do" or an answer to act on); AIAIC's
 * "not checked" line and what a tile holds back sit in her caution box; the presses are her Today page's own.
 */

const TARGET: CSSProperties = { minHeight: "max(48px, 3rem)" };
const BODY: CSSProperties = { fontSize: "max(16px, 1rem)" };
const LEAD: CSSProperties = { fontSize: "max(19px, 1.2rem)" };
const H2: CSSProperties = { fontSize: "max(21px, 1.3rem)" };
const H3: CSSProperties = { fontSize: "max(19px, 1.2rem)" };
const FIGURE: CSSProperties = { fontSize: "max(32px, 2rem)" };
const PRESS_STYLE: CSSProperties = { ...TARGET, ...BODY };
// her Today page's own presses (`TodayHome`: PRESS and QUIET)
const PRESS =
  "flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2 text-center focus:outline-none focus:ring-4 focus:ring-ring";
const QUIET = `${PRESS} border-2 border-border bg-card font-bold text-foreground hover:bg-secondary`;
/** her Today page's card, and the edge of each kind of card (`TodayHome`'s TONE) */
const CARD = "space-y-1.5 rounded-3xl border-2 p-4";

export function TodayBrief({ farm }: { farm: SavedFarm | null }) {
  const { t, lang } = useI18n();
  const activeLang = (["en", "mr", "hi"].includes(lang) ? lang : "en") as Lang;
  const fn = useServerFn(getTodayBrief);
  const state = estateOf(farm?.state);
  const district = farm?.region ?? "";
  const crop = farm?.crop ?? "";
  const asked = Boolean(district && crop);
  const q = useQuery({
    queryKey: ["aiaic-today-brief", state, activeLang, district.toLowerCase(), crop.toLowerCase()],
    queryFn: () => fn({ data: { state, district, crop, lang: activeLang } }),
    enabled: asked,
    staleTime: 5 * 60_000,
    retry: 0,
  });
  const raise = useRaiseCrisis();
  const answer = q.data;
  const crisis = answer && !answer.ok && answer.problem.crisis ? answer.problem : null;
  useEffect(() => {
    if (crisis && raise) raise(crisis);
  }, [crisis, raise]);

  return (
    <section
      aria-labelledby="today-brief-title"
      className="mt-7 space-y-3"
      data-testid="today-brief"
      style={BODY}
    >
      <h2 id="today-brief-title" className="font-extrabold text-foreground" style={H2}>
        {t("aiaic.brief.title")}
      </h2>
      {!asked ? (
        <>
          <p
            className="break-words rounded-3xl border-2 border-dashed border-border bg-card p-4 font-semibold text-foreground"
            style={BODY}
            data-testid="today-brief-choose"
          >
            {t("aiaic.brief.choose")}
          </p>
          <Link to="/ask" className={QUIET} style={PRESS_STYLE} data-testid="today-brief-choose-go">
            {t("aiaic.brief.choose.go")}
          </Link>
        </>
      ) : q.isPending ? (
        <p role="status" className="font-semibold text-foreground" style={BODY}>
          {t("aiaic.loading")}
        </p>
      ) : crisis ? null : !answer || !answer.ok ? (
        <div className="space-y-2" data-testid="today-brief-failed">
          <p className="break-words font-semibold text-foreground" style={BODY}>
            {answer && !answer.ok && answer.problem.code === "crop_not_offered_here"
              ? t("aiaic.brief.not_offered")
              : t("aiaic.brief.failed")}
          </p>
          {answer && !answer.ok && answer.problem.code === "crop_not_offered_here" ? (
            <Link
              to="/ask"
              className={QUIET}
              style={PRESS_STYLE}
              data-testid="today-brief-choose-go"
            >
              {t("aiaic.brief.choose.go")}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => void q.refetch()}
              className={QUIET}
              style={PRESS_STYLE}
              data-testid="today-brief-retry"
            >
              <RefreshCw aria-hidden className="size-5 shrink-0" />
              {t("aiaic.retry")}
            </button>
          )}
        </div>
      ) : (
        <BriefShown brief={answer.data} farm={{ state, district, crop }} />
      )}
    </section>
  );
}

/** The brief itself, from AIAIC's answer as her server kept it (no request of its own): what the suites mount. */
export function BriefShown({
  brief,
  farm,
}: {
  brief: Brief;
  farm: { state: string; district: string; crop: string };
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-4" lang={brief.lang} data-testid="today-brief-shown">
      {/* her crop, as its sample picture beside the brief's title (push 13) */}
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold text-foreground" style={LEAD} data-testid="today-brief-for">
          {t("aiaic.brief.for", { crop: brief.crop_name, district: brief.district })}
        </p>
        <CropPicture crop={farm.crop} size="header" priority testid="today-brief-pic" />
      </div>
      <p className="break-words text-foreground" style={BODY} data-testid="today-brief-purpose">
        {t("aiaic.brief.purpose")}
      </p>
      {brief.uncalibrated ? (
        <p
          className="flex items-start gap-2 rounded-2xl border-2 border-warning bg-warning-soft px-3 py-2 font-semibold text-warning-foreground"
          style={BODY}
          data-testid="today-brief-uncalibrated"
        >
          <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <span className="min-w-0 break-words">{brief.uncalibrated}</span>
        </p>
      ) : null}

      <section
        aria-labelledby="today-brief-do-title"
        className="space-y-2"
        data-testid="today-brief-do"
      >
        <h3 id="today-brief-do-title" className="font-extrabold text-foreground" style={H3}>
          {t("aiaic.brief.do_title")}
        </h3>
        {brief.lines.length ? (
          <ul className="space-y-3">
            {brief.lines.map((line, i) => (
              <DoLine key={`${line.decision_id ?? "line"}-${i}`} line={line} at={i} />
            ))}
          </ul>
        ) : (
          <p
            className="break-words text-foreground"
            style={BODY}
            data-testid="today-brief-no-lines"
          >
            {t("aiaic.brief.no_lines")}
          </p>
        )}
        {brief.left_out_note ? (
          <p
            className="break-words text-foreground"
            style={BODY}
            data-testid="today-brief-left-out"
          >
            {brief.left_out_note}
          </p>
        ) : null}
      </section>

      <section
        aria-labelledby="today-brief-tiles-title"
        className="space-y-2"
        data-testid="today-brief-tiles"
      >
        <h3 id="today-brief-tiles-title" className="font-extrabold text-foreground" style={H3}>
          {t("aiaic.brief.tiles_title")}
        </h3>
        <ul className="space-y-3">
          <PriceTile brief={brief} />
          {brief.tiles.map((tile) => (
            <DecisionTile key={tile.key} tile={tile} readsOwn={tileReadsOwn(tile, brief.lines)} />
          ))}
        </ul>
      </section>

      {brief.indications.length ? (
        <section className="space-y-2" data-testid="today-brief-indications">
          <h3 className="flex items-center gap-2 font-extrabold text-foreground" style={H3}>
            <Sprout aria-hidden className="size-5 shrink-0 text-primary" />
            <span>{t("aiaic.brief.indications", { crop: brief.crop_name })}</span>
          </h3>
          <ul className="space-y-2">
            {brief.indications.map((f) => (
              <FactLine key={f.key} fact={f} style={BODY} testid="today-brief-fact" />
            ))}
          </ul>
        </section>
      ) : null}

      {brief.not_answered.length ? (
        <section className="space-y-1" data-testid="today-brief-not-answered">
          <h3 className="font-extrabold text-foreground" style={H3}>
            {t("aiaic.brief.not_answered")}
          </h3>
          <ul className="space-y-1">
            {brief.not_answered.map((n) => (
              <li key={n.service} className="break-words text-foreground" style={BODY}>
                {n.sentence}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {brief.note ? (
        <p className="break-words text-foreground" style={BODY} data-testid="today-brief-note">
          {brief.note}
        </p>
      ) : null}

      <Link
        to="/risks"
        search={{ region: farm.district, crop: farm.crop, state: farm.state }}
        className={QUIET}
        style={PRESS_STYLE}
        data-testid="today-brief-risks"
      >
        <AlertTriangle aria-hidden className="size-5 shrink-0" />
        {t("aiaic.brief.risks_link", { crop: brief.crop_name })}
      </Link>
    </div>
  );
}

/** A line to act on: "Careful" or "Do" in words beside its mark, the engine's own words, how sure, source and day. */
function DoLine({ line, at }: { line: BriefLine; at: number }) {
  const { t } = useI18n();
  const careful = line.tone === "caution";
  const Mark = careful ? AlertTriangle : CircleCheck;
  return (
    <li
      className={cn(CARD, careful ? "border-warning bg-warning-soft" : "border-primary bg-card")}
      data-testid="today-brief-line"
      data-tone={line.tone}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-bold",
          careful ? "text-warning-foreground" : "text-foreground",
        )}
        style={BODY}
      >
        <Mark
          aria-hidden
          className={cn("size-5 shrink-0", careful ? "text-warning-foreground" : "text-primary")}
        />
        <span>{t(careful ? "aiaic.brief.careful" : "aiaic.brief.do")}</span>
      </p>
      <p
        className="break-words font-extrabold text-foreground"
        style={LEAD}
        data-testid="today-brief-line-text"
      >
        {line.text}
      </p>
      {line.band_text ? (
        <p className="font-semibold text-foreground" style={BODY}>
          {line.band_text}
        </p>
      ) : null}
      <Backing source={line.source} day={line.observed_on} style={BODY} />
      <MustRead
        lines={line.must_read}
        testid={`today-brief-line-${at}-must-read`}
        style={BODY}
        pressStyle={PRESS_STYLE}
      />
    </li>
  );
}

/** The district's price of her crop: the figure largest, AIAIC's reading of it, its notes, source and day. */
function PriceTile({ brief }: { brief: Brief }) {
  const { t } = useI18n();
  const p = brief.price;
  const label = t("aiaic.brief.price", { crop: brief.crop_name, district: brief.district });
  if (!p || !p.available)
    return (
      <li className={cn(CARD, "border-border bg-card")} data-testid="today-brief-price-none">
        <p className="font-bold text-foreground" style={BODY}>
          {label}
        </p>
        <p className="break-words text-foreground" style={BODY}>
          {p?.reason ?? t("aiaic.brief.price_none")}
        </p>
      </li>
    );
  return (
    <li className={cn(CARD, "border-border bg-card")} data-testid="today-brief-price">
      <p className="font-bold text-foreground" style={BODY}>
        {label}
      </p>
      <p
        className="font-extrabold tabular-nums text-foreground"
        style={FIGURE}
        data-testid="today-brief-price-figure"
      >
        {rupeesWhole(p.price)}{" "}
        <span className="font-bold" style={BODY}>
          {t("aiaic.brief.a_quintal")}
        </span>
      </p>
      {p.reading ? (
        <p className="break-words text-foreground" style={BODY}>
          {p.reading}
        </p>
      ) : null}
      {p.band_note ? (
        <p className="break-words text-foreground" style={BODY}>
          {p.band_note}
        </p>
      ) : null}
      {p.left_out_note ? (
        <p className="break-words text-foreground" style={BODY}>
          {p.left_out_note}
        </p>
      ) : null}
      <Backing source={p.source} day={p.day} style={BODY} />
    </li>
  );
}

/** One decision: the services it answers, its action, how sure, its reason, what it leaves out, source and day. */
function DecisionTile({ tile, readsOwn }: { tile: BriefTile; readsOwn: boolean }) {
  return (
    <li
      className={cn(
        CARD,
        "bg-card",
        tile.tone === "caution"
          ? "border-warning"
          : tile.tone === "act"
            ? "border-primary"
            : "border-border",
      )}
      data-testid="today-brief-tile"
      data-decision={tile.decision_id ?? undefined}
      data-tone={tile.tone}
    >
      <p className="font-bold text-foreground" style={BODY}>
        {tile.services.join(", ")}
      </p>
      <p className="break-words font-extrabold text-foreground" style={LEAD}>
        {tile.action}
      </p>
      {tile.band_text ? (
        <p className="font-semibold text-foreground" style={BODY}>
          {tile.band_text}
        </p>
      ) : null}
      {tile.reason ? (
        <p className="break-words text-foreground" style={BODY}>
          {tile.reason}
        </p>
      ) : null}
      {tile.held_back_text ? (
        <p
          className="break-words rounded-2xl border-2 border-warning/70 bg-warning-soft px-3 py-2 font-semibold text-foreground"
          style={BODY}
          data-testid="today-brief-tile-held-back"
        >
          {tile.held_back_text}
        </p>
      ) : null}
      <Backing source={tile.source} day={tile.observed_on} style={BODY} />
      {readsOwn ? (
        <MustRead
          lines={tile.must_read}
          testid={`today-brief-tile-${tile.key}-must-read`}
          style={BODY}
          pressStyle={PRESS_STYLE}
        />
      ) : null}
    </li>
  );
}
