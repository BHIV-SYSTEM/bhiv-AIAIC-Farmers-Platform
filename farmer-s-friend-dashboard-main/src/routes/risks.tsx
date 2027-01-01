import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type ReactNode } from "react";

import { Loading, ProblemCard } from "@/components/farm/aiaic/AiaicBits";
import { FarmGate } from "@/components/farm/aiaic/FarmGate";
import { IncomeRisksAnswer } from "@/components/farm/aiaic/risks/IncomeRisksAnswer";
import { estateOf } from "@/lib/aiaic-analysis";
import { farmSearchSchema } from "@/lib/aiaic-query";
import { problem } from "@/lib/aiaic-trade";
import { getIncomeRisks } from "@/lib/aiaic-trade.functions";
import { loadFarm } from "@/lib/farm-storage";
import { useI18n, type Lang } from "@/lib/i18n";

/*
 * THE RISKS TO HER INCOME FROM HER CROP HERE (push 6, item 7; 25 Dec 2026; AIAIC's `GET /places/income-risks`).
 *
 * Her district and crop come from the address (her Today page's and her results page's links carry them), else from the
 * farm her phone keeps (the one her other pages use). Neither: the page says what to do, with one press to the start.
 * The address is read by AIAIC for distress first (`FarmGate`), and AIAIC's crisis answer takes the whole page. A crop
 * her district's list does not hold is said in her words, with one press to choose another; AIAIC not answering is said
 * with Try again and a person to call (`ProblemCard`). THE ANSWER IS AIAIC'S (`IncomeRisksAnswer`): nothing is worked out
 * or decided here.
 *
 * THE PAGE EXPLAINS ITSELF AS HER SELLING PAGE DOES (push 6 rebuilt in her earlier look, 26 Dec 2026): its title, then one
 * line of what it is for, in her language, before anything else; what to do when it cannot answer is said in her card with
 * her one primary press.
 *
 * ONE TITLE AND ONE LINE, NEVER TWO (push 6's check, P6LB-2, 26 Dec 2026): the page's own title and line stood above
 * AIAIC's title and AIAIC's line of the same meaning, so the first phone screen said what the page is for twice and its
 * first risk began at the screen's foot. The page's own title and line (`PageHead`) stand for the first paint and for every
 * state with no answer drawn (reading, choose, not offered, a problem); once AIAIC's answer is drawn, AIAIC's title (which
 * names her crop and district) is the page's one heading and AIAIC's line its one line (`IncomeRisksAnswer`).
 */

export const Route = createFileRoute("/risks")({
  validateSearch: farmSearchSchema,
  head: () => ({
    meta: [
      { title: "Risks to your income — AIAIC Kisan" },
      {
        name: "description",
        content:
          "The price, weather, water and storage losses that can cut what you earn from your crop in your district, each with its source and date.",
      },
    ],
  }),
  component: RisksPage,
});

function RisksPage() {
  const search = Route.useSearch();
  return (
    <FarmGate search={search}>
      <div className="mx-auto w-full max-w-3xl px-3.5 pb-20 pt-5 sm:px-4 sm:pt-6">
        <RisksRead />
      </div>
    </FarmGate>
  );
}

/** The page's own title and line, above whatever stands in place of AIAIC's answer (the first paint, PS11's rule). */
function PageHead({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <>
      <h1 className="break-words text-2xl font-extrabold text-foreground sm:text-3xl">
        {t("aiaic.risks.title")}
      </h1>
      <p className="mt-1 break-words text-base text-foreground/80" data-testid="risks-intro">
        {t("aiaic.risks.purpose")}
      </p>
      <div className="mt-4">{children}</div>
    </>
  );
}

function RisksRead() {
  const { t, lang } = useI18n();
  const search = Route.useSearch();
  const activeLang = (["en", "mr", "hi"].includes(lang) ? lang : "en") as Lang;
  // the farm her phone keeps is read after hydration (the server's first page and the browser's must match)
  const [kept, setKept] = useState<{ region?: string; crop?: string; state?: string } | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setKept(loadFarm());
    setReady(true);
  }, []);
  const fromAddress = Boolean(search.region && search.crop);
  const district = fromAddress ? (search.region ?? "") : (kept?.region ?? "");
  const crop = fromAddress ? (search.crop ?? "") : (kept?.crop ?? "");
  const state = estateOf(fromAddress ? search.state : kept?.state);
  const asked = Boolean(district && crop);
  const fn = useServerFn(getIncomeRisks);
  const q = useQuery({
    queryKey: ["aiaic-income-risks", state, activeLang, district.toLowerCase(), crop.toLowerCase()],
    queryFn: () => fn({ data: { state, district, crop, lang: activeLang } }),
    enabled: asked,
    staleTime: 5 * 60_000,
    retry: 0,
  });

  if (!asked) {
    if (!ready)
      return (
        <PageHead>
          <Loading />
        </PageHead>
      );
    return (
      <PageHead>
        <div
          className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
          data-testid="risks-choose"
        >
          <p className="break-words text-base font-semibold text-foreground">
            {t("aiaic.risks.choose")}
          </p>
          <Link
            to="/ask"
            className="flex min-h-14 items-center justify-center rounded-2xl bg-primary px-6 text-lg font-bold text-primary-foreground"
            data-testid="risks-choose-go"
          >
            {t("aiaic.brief.choose.go")}
          </Link>
        </div>
      </PageHead>
    );
  }
  if (q.isPending)
    return (
      <PageHead>
        <Loading />
      </PageHead>
    );
  const answer = q.data;
  if (!answer || !answer.ok) {
    if (answer && answer.problem.code === "crop_not_offered_here")
      return (
        <PageHead>
          <div
            className="space-y-3 rounded-3xl border-2 border-border bg-card p-4 sm:p-5"
            data-testid="risks-not-offered"
          >
            <p className="break-words text-base font-semibold text-foreground">
              {t("aiaic.risks.not_offered")}
            </p>
            <Link
              to="/ask"
              className="flex min-h-14 items-center justify-center rounded-2xl bg-primary px-6 text-lg font-bold text-primary-foreground"
              data-testid="risks-choose-go"
            >
              {t("aiaic.brief.choose.go")}
            </Link>
          </div>
        </PageHead>
      );
    return (
      <PageHead>
        <ProblemCard
          problem={answer ? answer.problem : problem("aiaic_unavailable")}
          onRetry={() => void q.refetch()}
        />
      </PageHead>
    );
  }
  // AIAIC's answer drawn: its title is the page's one heading and its line the page's one line (P6LB-2)
  return <IncomeRisksAnswer risks={answer.data} crop={crop} />;
}
