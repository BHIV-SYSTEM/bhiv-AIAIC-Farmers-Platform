/**
 * CROP PICTURES WHEREVER A CROP SHOWS (push 13, 1 Jan 2027; reports/crop_images_2026-12-31/03_PLAN.md 3.1, 5.2, 5.5):
 * the one rule her app draws a crop's picture by, and the shapes it reads. Nothing here decides anything of a sale: a
 * picture never changes an answer, a grade or a price.
 *
 * WHICH PICTURE, IN THIS ORDER (3.1):
 *   1. HER OWN PHOTO, only where AIAIC's answer says so (`photo` on her own lot or sale: she added it and AIAIC keeps it
 *      under her consent) or, on her sell page only, the photo she carries or adds in this visit (her phone's memory):
 *      marked "Your photo"; its `alt` says what it is. The page never decides it itself: no `photo`, no photo.
 *   2. ELSE THE CROP'S STOCK PICTURE from AIAIC's one library (`GET /crop-pictures`, served to her browser by her own
 *      server), by the crop key: ALWAYS marked "Sample picture" in words, on its own background under the picture, never
 *      over it; `alt=""`, because the name beside it says the crop.
 *   3. ELSE the named placeholder "No picture held" (a crop AIAIC holds no picture of), never another crop's picture, never
 *      an empty box or a broken image (a picture that fails to load draws it too).
 *   With the library not read (her server or AIAIC not answering), or the browser's data-saver on, no stock picture is
 *   drawn and the names stay as before: nothing is said that is not known.
 *
 * ONE LIBRARY, IN AIAIC (5.5): this app holds no picture file. Her browser reads the pictures from her own origin only
 * (`/crop-pictures/manifest`, `/crop-pictures/files/<name>`, `/my-photos/<photo_id>/<w>`: `src/server.ts`), never from
 * AIAIC directly: her AIAIC address may be plain http, and her token stays on her server.
 */

/** Her server's routes for the pictures (`src/server.ts`, as its `/api/tts` route). */
export const MANIFEST_PATH = "/crop-pictures/manifest";
export const PICTURE_PATH = "/crop-pictures/files/";
export const MY_PHOTO_PATH = "/my-photos/";

/** A library file's name as AIAIC makes it (`<picture_id>.<sha256[:10]>.<w>.webp`): nothing else passes her server. */
export const PICTURE_NAME_RE = /^[a-z0-9_]{1,80}\.[0-9a-f]{10}\.(160|320|640)\.webp$/;
/** Her photo's id as AIAIC makes it (`lph_` and 20 hex). */
export const PHOTO_ID_RE = /^lph_[0-9a-f]{20}$/;
/** The three sizes AIAIC keeps of every picture and of her photo, 4:3. */
export const PICTURE_WIDTHS = [160, 320, 640] as const;
export type PictureWidth = (typeof PICTURE_WIDTHS)[number];
/** The library's keys are AIAIC's catalogue keys (`onion`, `almond(badam)`, `pea pod/pea cod/हरी मटर`): looked up by
 *  name only, never put in an address. */
function keyOk(key: string): boolean {
  if (key.length < 1 || key.length > 120 || /[<>"\\]/.test(key)) return false;
  for (const c of key) if ((c.codePointAt(0) ?? 0) < 32) return false;
  return true;
}

export type PictureFile = { w: PictureWidth; h: number; name: string };
export type StockPicture = { id: string; colour: string | null; files: PictureFile[] };
export type PictureCredit = {
  id: string;
  title: string;
  author: string;
  licence_name: string;
  licence_url: string | null;
  source_page: string;
  changes: string;
};
/** AIAIC's library as her server passes it to her browser (field by field; its paths made her own origin's). */
export type CropPictures = {
  version: string;
  pictures: Record<string, StockPicture>;
  none_held: string[];
  credits: PictureCredit[];
};

/** Her photo as AIAIC says it on her own lot or sale (`photo`, contract 17ah): her block, read field by field. */
export type HerPhoto = {
  photo_id: string;
  sizes: PictureWidth[];
  /** true once AIAIC's team found it fits; false while it waits for that check; null while no check is asked */
  checked: boolean | null;
  shown_to_buyers: boolean;
  shown_to_partners: boolean;
};

/** Why AIAIC's team took her photo off a lot (`photo_not_fit`, contract 17ah's closed list). */
export const NOT_FIT = ["shows_a_person", "house_or_number", "another_crop", "not_clear"] as const;
export type NotFit = (typeof NOT_FIT)[number];

const text = (v: unknown, most = 400): string | null =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, most) : null;

/** One file path of AIAIC's answer (`/crop-pictures/files/<name>`) as her own origin's name, or null. */
function fileName(path: unknown): string | null {
  if (typeof path !== "string" || !path.startsWith(PICTURE_PATH)) return null;
  const name = path.slice(PICTURE_PATH.length);
  return PICTURE_NAME_RE.test(name) ? name : null;
}

/**
 * AIAIC's `GET /crop-pictures` answer read field by field (her server, before anything reaches her browser): each key's
 * three files by their names, the keys held as "none held", the credits. Anything else AIAIC may add stays on her server.
 * Null when it holds no version (not AIAIC's library).
 */
export function picturesOf(raw: unknown): CropPictures | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const version = text(r["version"], 80);
  if (!version || !/^[0-9a-f]{16,64}$/.test(version)) return null;
  const pictures: Record<string, StockPicture> = {};
  const given = r["pictures"] && typeof r["pictures"] === "object" ? r["pictures"] : {};
  for (const [key, p] of Object.entries(given as Record<string, unknown>)) {
    if (!keyOk(key) || !p || typeof p !== "object") continue;
    const pic = p as Record<string, unknown>;
    const id = text(pic["picture_id"], 80);
    if (!id || !/^[a-z0-9_]{1,80}$/.test(id)) continue;
    const files: PictureFile[] = [];
    for (const f of Array.isArray(pic["files"]) ? pic["files"] : []) {
      if (!f || typeof f !== "object") continue;
      const file = f as Record<string, unknown>;
      const w = file["w"];
      const h = file["h"];
      const name = fileName(file["path"]);
      if (!name || !(PICTURE_WIDTHS as readonly unknown[]).includes(w)) continue;
      if (typeof h !== "number" || !Number.isFinite(h) || h <= 0) continue;
      if (!name.endsWith(`.${w}.webp`)) continue;
      files.push({ w: w as PictureWidth, h, name });
    }
    if (files.length === 0) continue;
    files.sort((a, b) => a.w - b.w);
    const colour = text(pic["avg_colour"], 7);
    pictures[key] = { id, colour: colour && /^#[0-9a-f]{6}$/i.test(colour) ? colour : null, files };
  }
  const none_held = (Array.isArray(r["none_held"]) ? r["none_held"] : [])
    .filter((k): k is string => typeof k === "string" && keyOk(k))
    .filter((k) => !(k in pictures));
  const credits: PictureCredit[] = [];
  for (const c of Array.isArray(r["credits"]) ? r["credits"] : []) {
    if (!c || typeof c !== "object") continue;
    const x = c as Record<string, unknown>;
    const id = text(x["picture_id"], 80);
    const title = text(x["title"]);
    const author = text(x["author"]);
    const licence = text(x["licence_name"], 80);
    const page = text(x["source_page"], 600);
    if (!id || !title || !author || !licence || !page || !page.startsWith("https://")) continue;
    const url = text(x["licence_url"], 300);
    credits.push({
      id,
      title,
      author,
      licence_name: licence,
      // the licence's deed as the file's page gives it (a few still say http://creativecommons.org)
      licence_url: url && /^https?:\/\/creativecommons\.org\//.test(url) ? url : null,
      source_page: page,
      changes: text(x["changes"], 200) ?? "",
    });
  }
  return { version, pictures, none_held, credits };
}

/** The library as her server passes it on: AIAIC's own shape with only what `picturesOf` kept (her browser reads it
 *  again with `picturesOf`), each file's path on her own origin. */
export function answerOf(p: CropPictures): Record<string, unknown> {
  return {
    version: p.version,
    pictures: Object.fromEntries(
      Object.entries(p.pictures).map(([key, pic]) => [
        key,
        {
          picture_id: pic.id,
          avg_colour: pic.colour,
          files: pic.files.map((f) => ({ w: f.w, h: f.h, path: `${PICTURE_PATH}${f.name}` })),
        },
      ]),
    ),
    none_held: p.none_held,
    credits: p.credits.map((c) => ({
      picture_id: c.id,
      title: c.title,
      author: c.author,
      licence_name: c.licence_name,
      licence_url: c.licence_url,
      source_page: c.source_page,
      changes: c.changes,
    })),
  };
}

/** Her photo's block on a row of her own (AIAIC's `photo`), field by field; null when AIAIC sends none or not this. */
export function herPhotoOf(raw: unknown): HerPhoto | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = r["photo_id"];
  if (typeof id !== "string" || !PHOTO_ID_RE.test(id)) return null;
  const sizes = (Array.isArray(r["sizes"]) ? r["sizes"] : []).filter((w): w is PictureWidth =>
    (PICTURE_WIDTHS as readonly unknown[]).includes(w),
  );
  if (sizes.length === 0) return null;
  const checked = r["checked"];
  return {
    photo_id: id,
    sizes: [...new Set(sizes)].sort((a, b) => a - b),
    checked: checked === true ? true : checked === false ? false : null,
    shown_to_buyers: r["shown_to_buyers"] === true,
    shown_to_partners: r["shown_to_partners"] === true,
  };
}

/** AIAIC's finding about her lot's photo, from its closed list; anything else is none. */
export function notFitOf(raw: unknown): NotFit | null {
  return typeof raw === "string" && (NOT_FIT as readonly string[]).includes(raw)
    ? (raw as NotFit)
    : null;
}

/** What is drawn for one crop: her photo, a sample, the placeholder, or nothing (names only). */
export type PictureShown =
  | { kind: "hers"; photo: HerPhoto }
  | { kind: "carried"; src: string }
  | { kind: "sample"; picture: StockPicture }
  | { kind: "none_held" }
  | { kind: "nothing" };

/** The library's entry for a crop key: the key as AIAIC sends it, else in small letters. */
export function stockOf(pictures: CropPictures | null, crop: string): StockPicture | null {
  if (!pictures || !crop) return null;
  return pictures.pictures[crop] ?? pictures.pictures[crop.trim().toLowerCase()] ?? null;
}

/**
 * THE ONE RULE (3.1), for one crop on one surface: her photo when AIAIC's answer holds one (or, on her sell page, the
 * photo in her phone's memory); else the stock picture; else the placeholder for a key AIAIC says it holds none of; else
 * nothing (the library not read, the data-saver on, or a key the library does not name).
 */
export function pictureFor(
  crop: string,
  {
    photo = null,
    carried = null,
    pictures,
    saveData,
  }: {
    photo?: HerPhoto | null | undefined;
    carried?: string | null | undefined;
    pictures: CropPictures | null;
    saveData: boolean;
  },
): PictureShown {
  if (photo) return { kind: "hers", photo };
  if (carried && carried.startsWith("data:image/")) return { kind: "carried", src: carried };
  if (!pictures || saveData) return { kind: "nothing" };
  const stock = stockOf(pictures, crop);
  if (stock) return { kind: "sample", picture: stock };
  const key = crop.trim().toLowerCase();
  if (pictures.none_held.includes(crop) || pictures.none_held.includes(key))
    return { kind: "none_held" };
  return { kind: "nothing" };
}

/** A stock picture's `srcset` from her own origin, its three sizes. */
export function stockSrcSet(picture: StockPicture): string {
  return picture.files.map((f) => `${PICTURE_PATH}${f.name} ${f.w}w`).join(", ");
}

/** The stock file nearest the width a layout asks (the `src` a browser without `srcset` takes). */
export function stockSrc(picture: StockPicture, want: PictureWidth): string {
  const file =
    picture.files.find((f) => f.w === want) ??
    picture.files.find((f) => f.w > want) ??
    picture.files[picture.files.length - 1];
  return `${PICTURE_PATH}${file?.name ?? ""}`;
}

/** Her photo's address on her own origin, one size (her server asks AIAIC as her). */
export function myPhotoSrc(photo: HerPhoto, want: PictureWidth): string {
  const w = photo.sizes.includes(want)
    ? want
    : (photo.sizes.find((s) => s > want) ?? photo.sizes[photo.sizes.length - 1] ?? 320);
  return `${MY_PHOTO_PATH}${photo.photo_id}/${w}`;
}

/** Her photo's `srcset`, the sizes AIAIC keeps of it. */
export function myPhotoSrcSet(photo: HerPhoto): string {
  return photo.sizes.map((w) => `${MY_PHOTO_PATH}${photo.photo_id}/${w} ${w}w`).join(", ");
}

/**
 * WHAT HER LOT'S PHOTO LINE SAYS (3.2's "What she sees about it"), from AIAIC's answer alone: shown to buyers (and
 * partners), waiting for AIAIC's check, seen only by her and AIAIC's team, taken off for not fitting (kindly, with its
 * reason), or none.
 */
export type PhotoLine =
  | { kind: "shown"; buyers: boolean; partners: boolean }
  | { kind: "waiting" }
  | { kind: "team_only" }
  | { kind: "not_fit"; why: NotFit }
  | { kind: "none" };
export function photoLineOf(
  photo: HerPhoto | null | undefined,
  notFit: NotFit | null | undefined,
): PhotoLine {
  if (photo) {
    if (photo.shown_to_buyers || photo.shown_to_partners)
      return { kind: "shown", buyers: photo.shown_to_buyers, partners: photo.shown_to_partners };
    if (photo.checked === false) return { kind: "waiting" };
    return { kind: "team_only" };
  }
  if (notFit) return { kind: "not_fit", why: notFit };
  return { kind: "none" };
}
