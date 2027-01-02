/**
 * HER PICTURE PART (push 13, 1 Jan 2027; reports/crop_images_2026-12-31/03_PLAN.md 3.1, 2.1, 2.4): a crop's picture
 * wherever a crop shows, drawn with her earlier look's own parts (her status chip for the marks, her cards' colours, the
 * photo preview's `rounded-2xl border border-border object-cover`). The rule is `pictureFor` (`lib/crop-pictures.ts`):
 * her photo where AIAIC's answer says so (or, on her sell page, the photo in her phone's memory), else the crop's stock
 * picture ALWAYS marked "Sample picture", else "No picture held"; the crop's name always beside it (the caller's own
 * line); never text over a picture.
 *
 * - AIAIC's library is read ONCE, by `CropPicturesProvider` in her app's root (`routes/__root.tsx`), from her own server
 *   (`/crop-pictures/manifest`). With no provider (a page drawn outside her app's root) no stock picture is drawn: her
 *   pages keep their names as before.
 * - `srcset` of the three sizes with a `sizes` for its layout (without `sizes` a browser takes 100vw and fetches the
 *   largest), `width` and `height` (4:3: nothing shifts), `loading="lazy"` but on the first screen (`priority`),
 *   `decoding="async"`; a picture that fails to load draws the placeholder (her photo first falls back to the sample).
 * - The browser's data-saver (`navigator.connection.saveData`, where a browser says it): no stock picture; the names stay.
 * - Each stock picture on the screen is counted for the page's "Picture credits" (the footer's fold).
 */
import { useQuery } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  MANIFEST_PATH,
  myPhotoSrc,
  myPhotoSrcSet,
  pictureFor,
  picturesOf,
  stockOf,
  stockSrc,
  stockSrcSet,
  type CropPictures,
  type HerPhoto,
  type PictureShown,
  type PictureWidth,
} from "@/lib/crop-pictures";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Pictures = { pictures: CropPictures | null; saveData: boolean };
const PicturesContext = createContext<Pictures | null>(null);
/** Counts each stock picture on the screen now, for the page's credits. */
const CountContext = createContext<((id: string) => () => void) | null>(null);
const ShownContext = createContext<readonly string[]>([]);

/** The library as her server sends it, read field by field again; null when her server could not read it. */
async function readLibrary(): Promise<CropPictures | null> {
  const res = await fetch(MANIFEST_PATH, { headers: { accept: "application/json" } });
  if (!res.ok) return null;
  return picturesOf(await res.json());
}

/** AIAIC's library for every page of her app, read once an hour (AIAIC's own `max-age`), and the browser's data-saver. */
export function CropPicturesProvider({ children }: { children: ReactNode }) {
  const read = useQuery({
    queryKey: ["crop-pictures"],
    queryFn: readLibrary,
    staleTime: 60 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const [saveData, setSaveData] = useState(false);
  useEffect(() => {
    try {
      const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
      setSaveData(c?.saveData === true);
    } catch {
      setSaveData(false);
    }
  }, []);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const count = useCallback((id: string) => {
    setCounts((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    return () =>
      setCounts((c) => {
        const n = (c[id] ?? 1) - 1;
        const next = { ...c };
        if (n > 0) next[id] = n;
        else delete next[id];
        return next;
      });
  }, []);
  const value = useMemo(() => ({ pictures: read.data ?? null, saveData }), [read.data, saveData]);
  const shown = useMemo(() => Object.keys(counts).sort(), [counts]);
  return (
    <PicturesContext.Provider value={value}>
      <CountContext.Provider value={count}>
        <ShownContext.Provider value={shown}>{children}</ShownContext.Provider>
      </CountContext.Provider>
    </PicturesContext.Provider>
  );
}

/** The library and the data-saver as the provider holds them (null with no provider). */
export function useCropPictures(): Pictures | null {
  return useContext(PicturesContext);
}

/** What the one rule draws for a crop with what the provider holds (for a list: one read of the context, then each). */
export function shownWith(
  pics: Pictures | null,
  crop: string,
  { photo = null, carried = null }: { photo?: HerPhoto | null; carried?: string | null } = {},
): PictureShown {
  return pictureFor(crop, {
    photo,
    carried,
    pictures: pics?.pictures ?? null,
    saveData: pics?.saveData ?? false,
  });
}

/** What is drawn for a crop here, by the one rule (none with no provider but her own photo). */
export function usePictureShown(
  crop: string,
  { photo = null, carried = null }: { photo?: HerPhoto | null; carried?: string | null } = {},
): PictureShown {
  const ctx = useContext(PicturesContext);
  return pictureFor(crop, {
    photo,
    carried,
    pictures: ctx?.pictures ?? null,
    saveData: ctx?.saveData ?? false,
  });
}

export type PictureSize = "thumb" | "header" | "tile" | "hero";
//: whole classes (a class built at run time is dropped from the build)
const LAYOUT: Record<
  PictureSize,
  { w: number; h: number; sizes: string; want: PictureWidth; box: string }
> = {
  // beside a card's heading: the 160 px file on most phones
  thumb: { w: 64, h: 48, sizes: "64px", want: 160, box: "h-12 w-16 shrink-0" },
  // one small picture heading a page whose subject is one crop
  header: { w: 96, h: 72, sizes: "96px", want: 160, box: "h-[4.5rem] w-24 shrink-0" },
  // on a crop's button: two to a row on a phone, three on a wider screen
  tile: {
    w: 320,
    h: 240,
    sizes: "(min-width: 640px) 12rem, 45vw",
    want: 320,
    box: "aspect-[4/3] w-full",
  },
  // heading her lot or her sale
  hero: {
    w: 640,
    h: 480,
    sizes: "(min-width: 640px) 20rem, 90vw",
    want: 640,
    box: "aspect-[4/3] w-full max-w-[20rem]",
  },
};

/** The mark beside a picture, in her status chip's look: "Sample picture" or "Your photo" (never colour alone). */
export function PictureMark({ shown, testid }: { shown: PictureShown; testid?: string }) {
  const { t } = useI18n();
  if (shown.kind === "sample")
    return (
      <span
        className="inline-flex self-start rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-extrabold text-foreground"
        data-testid={testid}
        data-mark="sample"
      >
        {t("aiaic.pic.sample")}
      </span>
    );
  if (shown.kind === "hers" || shown.kind === "carried")
    return (
      <span
        className="inline-flex self-start rounded-full border border-primary/30 bg-success-soft px-2.5 py-0.5 text-xs font-extrabold text-foreground"
        data-testid={testid}
        data-mark="yours"
      >
        {t("aiaic.pic.yours")}
      </span>
    );
  return null;
}

/**
 * One crop's picture: `crop` is AIAIC's key; `photo` AIAIC's block on her own lot or sale; `carried` a photo in her
 * phone's memory on her sell page; `mark` draws the mark under the picture (false only where the card draws the same
 * mark in its own line: a sample is never shown unmarked).
 */
export function CropPicture({
  crop,
  size,
  photo = null,
  carried = null,
  mark = true,
  priority = false,
  testid = "crop-picture",
  className,
}: {
  crop: string;
  size: PictureSize;
  photo?: HerPhoto | null | undefined;
  carried?: string | null | undefined;
  mark?: boolean;
  priority?: boolean;
  testid?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const ctx = useContext(PicturesContext);
  const count = useContext(CountContext);
  // a file that did not load: her photo falls back to the sample, a sample to the placeholder
  const [failed, setFailed] = useState<"none" | "hers" | "all">("none");
  const first = usePictureShown(crop, { photo: photo ?? null, carried: carried ?? null });
  let shown = first;
  if (failed !== "none" && (first.kind === "hers" || first.kind === "carried")) {
    const stock = ctx && !ctx.saveData ? stockOf(ctx.pictures, crop) : null;
    shown = stock && failed === "hers" ? { kind: "sample", picture: stock } : { kind: "none_held" };
  } else if (failed !== "none" && first.kind === "sample") shown = { kind: "none_held" };
  const loadFailed = failed !== "none" && shown.kind === "none_held" && first.kind !== "none_held";
  const stockId = shown.kind === "sample" ? shown.picture.id : null;
  useEffect(() => {
    if (!stockId || !count) return;
    return count(stockId);
  }, [stockId, count]);
  if (shown.kind === "nothing") return null;
  const l = LAYOUT[size];
  const frame = cn("overflow-hidden rounded-2xl border border-border bg-muted", l.box);
  let picture: ReactNode;
  if (shown.kind === "none_held") {
    picture = (
      <span
        className={cn(frame, "flex items-center justify-center p-1 text-center")}
        data-testid={`${testid}-none`}
        data-picture={loadFailed ? "not_loaded" : "none_held"}
      >
        <span
          className={cn(
            "break-words font-bold text-muted-foreground",
            size === "thumb" || size === "header" ? "text-[10px] leading-tight" : "text-xs",
          )}
        >
          {t(loadFailed ? "aiaic.pic.not_loaded" : "aiaic.pic.none_held")}
        </span>
      </span>
    );
  } else {
    const src =
      shown.kind === "hers"
        ? myPhotoSrc(shown.photo, l.want)
        : shown.kind === "carried"
          ? shown.src
          : stockSrc(shown.picture, l.want);
    const srcSet =
      shown.kind === "hers"
        ? myPhotoSrcSet(shown.photo)
        : shown.kind === "sample"
          ? stockSrcSet(shown.picture)
          : undefined;
    picture = (
      <span
        className={cn(frame, "block")}
        style={
          shown.kind === "sample" && shown.picture.colour
            ? { backgroundColor: shown.picture.colour }
            : undefined
        }
      >
        <img
          src={src}
          {...(srcSet ? { srcSet, sizes: l.sizes } : {})}
          width={l.w}
          height={l.h}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          // a stock picture is decorative beside its name; her own photo says what it is
          alt={shown.kind === "sample" ? "" : t("aiaic.pic.alt_yours")}
          onError={() => setFailed(shown.kind === "sample" ? "all" : "hers")}
          className="h-full w-full object-cover"
          data-testid={`${testid}-img`}
          data-picture={shown.kind}
        />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex flex-col gap-1",
        size === "tile" || size === "hero" ? "w-full" : "",
        className,
      )}
      data-testid={testid}
      data-picture={shown.kind === "none_held" && loadFailed ? "not_loaded" : shown.kind}
      data-size={size}
    >
      {picture}
      {mark ? <PictureMark shown={shown} testid={`${testid}-mark`} /> : null}
    </span>
  );
}

/** The sample's one line, where a page first shows sample pictures (A-PIC3): what a sample is, and that it is not hers. */
export function SampleLegend({
  testid = "crop-picture-legend",
  className = "",
}: {
  testid?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const ctx = useContext(PicturesContext);
  if (!ctx?.pictures || ctx.saveData) return null;
  return (
    <p className={cn("text-sm text-muted-foreground", className)} data-testid={testid}>
      {t("aiaic.pic.sample_legend")}
    </p>
  );
}

/** AIAIC's change words (its library's closed list: `changes`), each in her words. */
const CHANGES: Readonly<Record<string, string>> = {
  "resized to WebP": "aiaic.pic.change.resized",
  "cropped to 4:3 and resized to WebP": "aiaic.pic.change.cropped",
};

/** The source a file's own page is on, by its address's host (the library's closed list of sources). */
function sourceOf(page: string): string | null {
  let host = "";
  try {
    host = new URL(page).host;
  } catch {
    return null;
  }
  if (host === "commons.wikimedia.org") return "Wikimedia Commons";
  if (host === "unsplash.com") return "Unsplash";
  if (host === "www.pexels.com" || host === "pexels.com") return "Pexels";
  return null;
}

/**
 * "PICTURE CREDITS" (the footer's fold, on every page that shows a stock picture): each picture on the screen now, with its
 * title, author, source and licence, as AIAIC's library keeps them (a link to the file's own page and the licence's
 * deed: the licences' "reasonable manner"). Nothing when no stock picture is on the screen.
 */
export function PictureCredits() {
  const { t } = useI18n();
  const ctx = useContext(PicturesContext);
  const shown = useContext(ShownContext);
  const [open, setOpen] = useState(false);
  const credits = (ctx?.pictures?.credits ?? []).filter((c) => shown.includes(c.id));
  if (credits.length === 0) return null;
  return (
    <div className="mx-auto mt-3 max-w-3xl text-left" data-testid="picture-credits">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="mx-auto flex min-h-10 items-center gap-1 rounded-lg px-2 font-semibold text-foreground"
        data-testid="picture-credits-toggle"
      >
        {t("aiaic.pic.credits", { n: credits.length })}
        <ChevronDown
          className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open ? (
        <ul className="mt-1 space-y-1" data-testid="picture-credits-list">
          {credits.map((c) => {
            // the work's title, its author and the licence's short name are names, kept as the source gives them; the
            // words around them are hers
            const source = sourceOf(c.source_page);
            const licence =
              c.licence_name === "Public domain" ? t("aiaic.pic.public_domain") : null;
            const change = CHANGES[c.changes];
            const unnamed = c.author === "(not named on the file page)";
            return (
              <li key={c.id} className="break-words" data-picture-id={c.id}>
                <a
                  href={c.source_page}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="underline"
                  lang="en"
                  translate="no"
                >
                  {c.title}
                </a>
                {", "}
                {unnamed ? (
                  t("aiaic.pic.author_unnamed")
                ) : (
                  <span lang="en" translate="no">
                    {c.author}
                  </span>
                )}
                {source ? (
                  <>
                    {", "}
                    <span lang="en" translate="no">
                      {source}
                    </span>
                  </>
                ) : null}
                {", "}
                {c.licence_url ? (
                  <a
                    href={c.licence_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="underline"
                    {...(licence ? {} : { lang: "en", translate: "no" as const })}
                  >
                    {licence ?? c.licence_name}
                  </a>
                ) : licence ? (
                  licence
                ) : (
                  <span lang="en" translate="no">
                    {c.licence_name}
                  </span>
                )}
                {c.changes ? (
                  change ? (
                    ` (${t(change)})`
                  ) : (
                    <span lang="en">{` (${c.changes})`}</span>
                  )
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
