import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState, type ReactNode } from "react";

import {
  noticeOf,
  slotParts,
  type LocationNotice as Notice,
  type NoticeLang,
} from "@/lib/aiaic-location";
import { getLocateNotice } from "@/lib/aiaic-trade.functions";
import { noticeFields } from "@/lib/business";
import { useI18n } from "@/lib/i18n";

/**
 * AIAIC'S NOTICE ABOUT HER LOCATION, SHOWN AS SERVED (push 3, lane LOC-ANN, 14 Dec 2026; the legal read's RC-01, RC-11,
 * RC-12; `GET /places/locate/notice`, AIAIC's contract section 45; the same rules as AIAIC's website's notice).
 *
 * Layer 1 (`farmer`) and layer 2 (`details`) behind its link ("What happens to my location, your rights and how to
 * complain"), each in AIAIC's own words. This app only fills the slots the notice names for it (`app_fills`: the
 * operator's name and address and the grievance officer's name and email from `business.ts`, and this app's privacy
 * page as a link): a notice naming a slot this app does not fill is treated as one that did not load, so `{{` is never
 * shown. In Marathi and Hindi the translation line stands directly under each title with "Read it in English", which
 * shows the same layer of the same version in English and back; the language shown when she presses "Use my location"
 * is the one sent. The notice's version is shown small. "Use my location" is drawn only here, so never before the notice
 * and its version have loaded.
 */

/** The slots this app fills, each as the words it shows. */
export function useNoticeFields(): Record<string, string> {
  const { t } = useI18n();
  return useMemo(() => noticeFields(t("aiaic.location.privacy")), [t]);
}

/** The served notice in her language, read once per language; `notice` null until it loads (or when it cannot). */
export function useLocationNotice(enabled: boolean): {
  notice: Notice | null;
  failed: boolean;
  loading: boolean;
} {
  const { lang } = useI18n();
  const asked: NoticeLang = lang === "mr" || lang === "hi" ? lang : "en";
  const fields = useNoticeFields();
  const ask = useServerFn(getLocateNotice);
  const query = useQuery({
    queryKey: ["aiaic-locate-notice", asked],
    queryFn: () => ask({ data: { lang: asked } }),
    enabled,
    staleTime: 5 * 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const notice = query.data?.ok ? noticeOf(query.data.data, fields) : null;
  return {
    notice,
    failed: enabled && !query.isPending && notice === null,
    loading: enabled && query.isPending,
  };
}

const A_LINK = /^\[([^\]]+)\]\(((?:mailto:[^)\s]+)|\/privacy)\)$/;

/** A served line drawn with its slots filled: a name or an address as its owner wrote it (marked `data-name`), the
 *  grievance officer's email as a link, and this app's privacy page as a link in her words (a new tab, so the step she
 *  is on stays as it is). */
export function Words({ text, fields }: { text: unknown; fields: Record<string, string> }) {
  return (
    <>
      {slotParts(typeof text === "string" ? text : "").map((part, i) => {
        if (part.text !== undefined) return <span key={i}>{part.text}</span>;
        const value = fields[part.slot ?? ""] ?? "";
        const link = A_LINK.exec(value);
        if (!link)
          return (
            <span key={i} data-name="">
              {value}
            </span>
          );
        const privacy = link[2] === "/privacy";
        return (
          <a
            key={i}
            href={link[2]}
            className="break-words font-semibold text-primary underline"
            {...(privacy ? { target: "_blank", rel: "noopener noreferrer" } : { "data-name": "" })}
          >
            {link[1]}
          </a>
        );
      })}
    </>
  );
}

type Layer = {
  title?: string;
  translation_line?: { text?: string; button?: string } | null;
  paragraphs?: string[];
  buttons?: { use?: string; choose?: string };
  more?: string;
  contact?: string;
  sections?: { section: string; heading?: string; paragraphs?: string[]; items?: unknown[] }[];
  policy?: string;
};
const layerOf = (v: unknown): Layer | null => (v && typeof v === "object" ? (v as Layer) : null);

function Line({
  text,
  fields,
  className = "",
  testid,
}: {
  text: unknown;
  fields: Record<string, string>;
  className?: string;
  testid?: string;
}) {
  if (typeof text !== "string" || !text) return null;
  return (
    <p className={`break-words ${className}`} data-testid={testid}>
      <Words text={text} fields={fields} />
    </p>
  );
}

/** Layer 2 (the details), as served: its title, its translation line directly under it (RC-11, LOC-WEB's check F-06),
 *  its sections in their order, and the privacy policy's line. */
function Details({
  layer,
  fields,
  testid,
  translation,
  onEnglish,
}: {
  layer: Layer;
  fields: Record<string, string>;
  testid: string;
  translation: Layer["translation_line"];
  onEnglish: () => void;
}) {
  return (
    <div
      className="space-y-2 rounded-2xl border border-border bg-secondary/30 p-3"
      data-testid={testid}
    >
      <p className="break-words text-base font-extrabold" data-testid={`${testid}-title`}>
        <Words text={layer.title} fields={fields} />
      </p>
      {translation?.text ? (
        <p className="break-words text-sm text-foreground/80" data-testid={`${testid}-translation`}>
          {translation.text}{" "}
          <button
            type="button"
            className="min-h-11 font-bold text-primary underline"
            onClick={onEnglish}
          >
            {translation.button}
          </button>
        </p>
      ) : null}
      {(layer.sections ?? []).map((s) => (
        <section key={s.section} className="space-y-1" data-testid={`${testid}-${s.section}`}>
          {s.heading ? (
            <p className="break-words text-sm font-bold">
              <Words text={s.heading} fields={fields} />
            </p>
          ) : null}
          {(s.paragraphs ?? []).map((p, i) => (
            <Line key={i} text={p} fields={fields} className="text-sm text-foreground/85" />
          ))}
          {Array.isArray(s.items) && s.items.length ? (
            <ul className="list-disc space-y-0.5 pl-5">
              {s.items.map((it, i) => {
                const text = typeof it === "string" ? it : (it as { text?: string } | null)?.text;
                return text ? (
                  <li key={i} className="break-words text-sm text-foreground/85">
                    <Words text={text} fields={fields} />
                  </li>
                ) : null;
              })}
            </ul>
          ) : null}
        </section>
      ))}
      <Line text={layer.policy} fields={fields} className="text-sm" testid={`${testid}-policy`} />
    </div>
  );
}

/**
 * Layer 1 and layer 2 behind its link. `onUse(lang)`: her press of "Use my location", with the language shown at that
 * moment; `onChoose()`: "I will choose myself". `actions(lang, english)`, when given, is drawn in place of those two
 * buttons (the keep box again under a changed notice, LOC-WEB's check F-05).
 */
export function LocationNotice({
  notice,
  onUse,
  onChoose,
  busy = false,
  testid = "loc-notice",
  actions,
}: {
  notice: Notice;
  onUse?: (lang: NoticeLang) => void;
  onChoose?: () => void;
  busy?: boolean;
  testid?: string;
  actions?: (lang: NoticeLang, shown: Notice) => ReactNode;
}) {
  const { t, lang } = useI18n();
  const fields = useNoticeFields();
  const [english, setEnglish] = useState(false);
  const [more, setMore] = useState(false);
  const inEnglish = english && lang !== "en" && Boolean(notice.english?.layers);
  const source: Notice = inEnglish
    ? ({ ...notice, ...notice.english, lang: "en" } as Notice)
    : notice;
  const layer = layerOf(source.layers?.["farmer"]);
  const details = layerOf(source.layers?.["details"]);
  if (!layer) return null;
  const shown: NoticeLang = inEnglish
    ? "en"
    : notice.lang === "mr" || notice.lang === "hi"
      ? notice.lang
      : "en";
  const translation = inEnglish ? null : layer.translation_line;
  return (
    <div className="space-y-2.5" lang={shown} data-testid={testid} data-shown={shown}>
      <p className="break-words text-lg font-extrabold" data-testid={`${testid}-title`}>
        <Words text={layer.title} fields={fields} />
      </p>
      {translation?.text ? (
        <p className="break-words text-sm text-foreground/80" data-testid={`${testid}-translation`}>
          {translation.text}{" "}
          <button
            type="button"
            className="min-h-11 font-bold text-primary underline"
            onClick={() => setEnglish(true)}
            data-testid={`${testid}-english`}
          >
            {translation.button || notice.buttons?.["read_in_english"]}
          </button>
        </p>
      ) : null}
      {inEnglish ? (
        <button
          type="button"
          lang={lang}
          className="min-h-11 text-sm font-bold text-primary underline"
          onClick={() => setEnglish(false)}
          data-testid={`${testid}-own`}
        >
          {t("aiaic.location.notice.read_in_own")}
        </button>
      ) : null}
      {(layer.paragraphs ?? []).map((p, i) => (
        <Line
          key={i}
          text={p}
          fields={fields}
          className="text-sm text-foreground/85 sm:text-base"
        />
      ))}
      {actions ? (
        actions(shown, source)
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onUse?.(shown)}
            data-testid={`${testid}-use`}
            className="min-h-14 rounded-2xl bg-primary px-4 text-lg font-extrabold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60"
          >
            {layer.buttons?.use}
          </button>
          <button
            type="button"
            onClick={onChoose}
            data-testid={`${testid}-choose`}
            className="min-h-14 rounded-2xl border-2 border-border bg-card px-4 text-lg font-bold text-foreground transition hover:bg-muted"
          >
            {layer.buttons?.choose}
          </button>
        </div>
      )}
      {layer.more ? (
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore((v) => !v)}
          data-testid={`${testid}-more`}
          className="min-h-11 text-left text-sm font-bold text-primary underline"
        >
          {more ? t("aiaic.location.notice.less") : <Words text={layer.more} fields={fields} />}
        </button>
      ) : null}
      {more && details ? (
        <Details
          layer={details}
          fields={fields}
          testid={`${testid}-details`}
          translation={inEnglish ? null : details.translation_line}
          onEnglish={() => setEnglish(true)}
        />
      ) : null}
      <Line
        text={layer.contact}
        fields={fields}
        className="text-sm text-foreground/80"
        testid={`${testid}-contact`}
      />
      <p className="text-xs text-muted-foreground" lang={lang} data-testid={`${testid}-version`}>
        {t("aiaic.location.notice.version", { version: "⁣" }).split("⁣")[0]}
        <span data-code="">{notice.notice_version}</span>
        {t("aiaic.location.notice.version", { version: "⁣" }).split("⁣")[1] ?? ""}
      </p>
    </div>
  );
}

/** Layer 3's words, as served: the account's (signed in) or the phone's (a guest's). */
export function keepWords(notice: Notice, signedIn: boolean): string | null {
  const keep = notice.layers?.["keep"];
  if (!keep || typeof keep !== "object") return null;
  const w = (keep as Record<string, unknown>)[signedIn ? "account" : "phone"];
  return typeof w === "string" && w ? w : null;
}
