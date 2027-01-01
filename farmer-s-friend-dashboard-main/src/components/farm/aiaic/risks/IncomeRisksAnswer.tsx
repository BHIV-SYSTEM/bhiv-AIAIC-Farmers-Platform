import {
  CloudSun,
  Droplets,
  IndianRupee,
  ShieldAlert,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

import { FactLine } from "@/components/farm/aiaic/brief/BriefParts";
import type { IncomeRisks } from "@/lib/aiaic-brief";
import { useI18n } from "@/lib/i18n";
import { CropPicture } from "@/components/farm/aiaic/CropPicture";

/**
 * THE RISKS TO HER INCOME FROM HER CROP HERE, IN ONE PLACE (push 6, item 7; 25 Dec 2026): AIAIC's `GET /places/income-risks`
 * as her server kept it. AIAIC's title and its line on what this is; that farm scientists have not checked it, first; how
 * many of the facts it looked for AIAIC holds; then each group (price, weather, water, loss in storage) under its own name
 * beside its mark, each fact with whose figure it is, its source and its date (or AIAIC's words on why it has none), a
 * caution said "Careful" in words; a fact not held said as not held; what AIAIC holds nothing of, under AIAIC's heading;
 * and AIAIC's note that none of it is a forecast or advice. Every sentence is AIAIC's, in her language: information, never
 * advice, and nothing here is worked out or decided.
 *
 * IN HER EARLIER LOOK (push 6 rebuilt on her live app, 26 Dec 2026, the owner: "keep the old look"): "not checked" in her
 * caution box, as her answers say it; each group a card of its own with its mark in her green, as her storage answer's
 * cards are; each fact a line of the card (`FactLine`); what AIAIC does not hold, a card too.
 *
 * THE CROP'S STAGE, SAID BEFORE ANY RISK (push 6's walk, its critique C5; the agronomy review's B6-9): AIAIC holds neither
 * the farmer's sowing date nor the crop's stage, and says so first in its list of what it does not hold, so that the rain
 * and water lines are never read as a judgement on the farmer's field. Drawn with that list, at the foot of the page, the
 * line came after the very lines it qualifies; it now stands under how many facts are held, before the groups, and the
 * list below says the rest. Its words are AIAIC's (its code `crop_stage`); nothing is added or left out.
 *
 * THE PAGE'S ONE HEADING AND ONE LINE (push 6's check, P6LB-2, 26 Dec 2026): drawn, this answer is the page (`/risks` draws
 * its own title and line only while no answer is drawn), so AIAIC's title, which names her crop and district, is the
 * page's heading, written as the page's own title is, and AIAIC's line of what this is for is its one line under it.
 */

const GROUP_MARK: Record<string, LucideIcon> = {
  price: IndianRupee,
  weather: CloudSun,
  water: Droplets,
  storage_loss: Warehouse,
};

export function IncomeRisksAnswer({ risks, crop = "" }: { risks: IncomeRisks; crop?: string }) {
  const { t } = useI18n();
  const stage = risks.not_held.find((n) => n.key === "crop_stage") ?? null;
  const notHeld = risks.not_held.filter((n) => n !== stage);
  return (
    <div className="space-y-5" lang={risks.lang} data-testid="risks-answer">
      <div className="space-y-2">
        {/* her crop, as its sample picture beside the page's title (push 13) */}
        <div className="flex items-start gap-3">
          <h1
            className="min-w-0 flex-1 break-words text-2xl font-extrabold text-foreground sm:text-3xl"
            data-testid="risks-title"
          >
            {risks.title}
          </h1>
          {crop ? <CropPicture crop={crop} size="header" priority testid="risks-pic" /> : null}
        </div>
        <p className="break-words text-base text-foreground/80" data-testid="risks-purpose">
          {risks.purpose ?? t("aiaic.risks.purpose")}
        </p>
        {risks.uncalibrated ? (
          <p
            className="flex items-start gap-2 rounded-2xl border-2 border-warning/70 bg-warning-soft px-3 py-2 text-base font-semibold text-foreground"
            data-testid="risks-uncalibrated"
          >
            <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warning-foreground" />
            <span className="min-w-0 break-words">{t("aiaic.risks.uncalibrated")}</span>
          </p>
        ) : null}
        {risks.held !== null && risks.of !== null ? (
          <p className="text-base font-bold text-foreground" data-testid="risks-held">
            {t("aiaic.risks.held", { held: risks.held, of: risks.of })}
          </p>
        ) : null}
        {stage ? (
          <p
            className="break-words border-l-4 border-primary/60 py-1 pl-3 text-base font-semibold text-foreground"
            data-testid="risks-crop-stage"
            data-key={stage.key}
          >
            {stage.sentence}
          </p>
        ) : null}
      </div>

      {risks.groups.map((g) => {
        const Mark = GROUP_MARK[g.key] ?? ShieldAlert;
        return (
          <section
            key={g.key}
            aria-labelledby={`risks-group-${g.key}`}
            className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
            data-testid="risks-group"
            data-group={g.key}
          >
            <h3
              id={`risks-group-${g.key}`}
              className="flex items-center gap-2 text-lg font-extrabold text-foreground sm:text-xl"
            >
              <Mark aria-hidden className="size-5 shrink-0 text-primary" />
              <span>{g.title}</span>
            </h3>
            <ul className="space-y-3">
              {g.facts.map((f) => (
                <FactLine key={f.key} fact={f} testid="risks-fact" />
              ))}
            </ul>
          </section>
        );
      })}

      {notHeld.length ? (
        <section
          aria-labelledby="risks-not-held-title"
          className="space-y-2 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
          data-testid="risks-not-held"
        >
          <h3
            id="risks-not-held-title"
            className="text-lg font-extrabold text-foreground sm:text-xl"
          >
            {risks.not_held_title ?? t("aiaic.risks.not_held")}
          </h3>
          <ul className="space-y-2">
            {notHeld.map((n) => (
              <li
                key={n.key}
                className="break-words border-l-4 border-border py-1 pl-3 text-base text-foreground"
                data-key={n.key}
              >
                {n.sentence}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {risks.note ? (
        <p className="break-words px-1 text-base text-foreground" data-testid="risks-note">
          {risks.note}
        </p>
      ) : null}
    </div>
  );
}
