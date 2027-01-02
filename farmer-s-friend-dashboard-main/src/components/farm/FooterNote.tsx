import { Link } from "@tanstack/react-router";

import { useI18n } from "@/lib/i18n";

import { PictureCredits } from "./aiaic/CropPicture";

/** The six pages every page links to from its footer (About Us, Contact Us, Pricing Details and the three policies). */
const FOOTER_LINKS = [
  { to: "/about", key: "footer.about" },
  { to: "/contact", key: "footer.contact" },
  { to: "/pricing", key: "footer.pricing" },
  { to: "/terms", key: "footer.terms" },
  { to: "/privacy", key: "footer.privacy" },
  { to: "/refund-policy", key: "footer.refund" },
] as const;

/**
 * Every page's footer (moved here from `routes/__root.tsx` by lane A3, 3 Dec 2026, so a test can draw it). The company
 * that operates the app is named in the reader's language (`footer.company`: its legal name in English, written in
 * Devanagari on a Marathi or Hindi page, lane AD's list of 23 Nov 2026); its English equals `BUSINESS.legalName`, held by a
 * test.
 */
export function FooterNote() {
  const { t } = useI18n();
  return (
    <footer className="border-t-2 border-border px-4 py-5 pb-24 text-center text-xs text-muted-foreground sm:text-sm">
      <nav
        aria-label={t("footer.links")}
        className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-1 gap-y-0.5"
      >
        {FOOTER_LINKS.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="inline-flex min-h-10 items-center rounded-lg px-2 font-semibold text-foreground underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-ring"
            activeProps={{ className: "underline" }}
          >
            {t(l.key)}
          </Link>
        ))}
      </nav>
      <p className="mt-2">{t("footer.operated_by", { name: t("footer.company") })}</p>
      <p className="mt-1">{t("footer.note")}</p>
      {/* the credits of the crop pictures on the screen now (push 13): a press away, on every page that shows one */}
      <PictureCredits />
    </footer>
  );
}
