/**
 * HER SERVER SERVES THE CROP PICTURES AND HER OWN PHOTOS FROM HER OWN ORIGIN (push 13, 1 Jan 2027;
 * reports/crop_images_2026-12-31/03_PLAN.md 5.2, 5.3 and risk 12), answered by `src/server.ts` as its speech route is,
 * before TanStack Start's handler. Her browser never calls AIAIC: her AIAIC address may be plain http (an https page
 * cannot load pictures from it) and her token stays here.
 *
 *   GET /crop-pictures/manifest        AIAIC's `GET /crop-pictures`, read field by field (`picturesOf`): each crop key's
 *                                      three files by name, the keys AIAIC holds none of, the credits. Kept here an hour
 *                                      (AIAIC's own `public, max-age=3600`, said to her browser too), so the file route
 *                                      knows the names; gzip when her browser takes it.
 *   GET /crop-pictures/files/<name>    one library file, ONLY a name the manifest held here names (no open proxy: any
 *                                      other name is the one 404, and AIAIC is not asked); AIAIC's `immutable` cache
 *                                      header, its ETag and `nosniff` kept (a file's name holds its own hash).
 *   GET /my-photos/<photo_id>/<w>      her own photo, asked of AIAIC as HER (`GET /farmer/trade/photos/{id}/{w}` with her
 *                                      token from her httpOnly cookie), `private, no-store`, nothing kept here: each
 *                                      read asks AIAIC again, whose one rule reads her consent at that request. Every
 *                                      refusal (no sign-in, an id or size not AIAIC's shape, AIAIC's 404, AIAIC not
 *                                      answering) is the same 404, so nothing is found out.
 * Every call goes through her one door (`outside-call.server.ts`), each with its time limit. Her token is sent only in
 * the header of her own photo's call: never in an address, a page or a log line (the door notes paths only, ids as `:id`).
 */
import { gzipSync } from "node:zlib";

import { aiaicHeaders, resolveBaseUrl, signInAllowed } from "./aiaic-base.server";
import {
  MANIFEST_PATH,
  MY_PHOTO_PATH,
  PHOTO_ID_RE,
  PICTURE_NAME_RE,
  PICTURE_PATH,
  PICTURE_WIDTHS,
  answerOf,
  picturesOf,
  type CropPictures,
} from "./crop-pictures";
import { herSessionOfCookieHeader } from "./aiaic-identity.server";
import { outsideFetch } from "./outside-call.server";

/** AIAIC's library, asked at most this long (its own answer says `max-age=3600`). */
export const MANIFEST_KEEP_MS = 60 * 60_000;
const MANIFEST_LIMIT_MS = 15_000;
const FILE_LIMIT_MS = 15_000;
const PHOTO_LIMIT_MS = 15_000;
/** What her browser is told of the manifest: AIAIC's own rule for it. */
const MANIFEST_CACHE = "public, max-age=3600";
/** Her photo, and every answer of its route: kept by no browser or proxy. */
const PHOTO_CACHE = "private, no-store";

let kept: { at: number; pictures: CropPictures; json: string; names: Set<string> } | null = null;

/** FOR HER SUITES ONLY: forget the library held here. */
export function forgetPicturesForTests(): void {
  kept = null;
}

/** Every file name the held library names. */
function namesOf(p: CropPictures): Set<string> {
  const names = new Set<string>();
  for (const pic of Object.values(p.pictures)) for (const f of pic.files) names.add(f.name);
  return names;
}

/** AIAIC's library, held or asked again; null when AIAIC did not answer it (said to her browser as not read). */
async function library(): Promise<typeof kept> {
  if (kept && Date.now() - kept.at < MANIFEST_KEEP_MS) return kept;
  const { baseUrl } = resolveBaseUrl();
  let res: Response;
  try {
    res = await outsideFetch("aiaic", `${baseUrl}/crop-pictures?lang=en`, {
      method: "GET",
      headers: aiaicHeaders(),
      limitMs: MANIFEST_LIMIT_MS,
      // the same public read at the same moment is one call (nothing of hers is in it)
      share: true,
    });
  } catch {
    return kept;
  }
  if (res.status !== 200) return kept;
  let pictures: CropPictures | null = null;
  try {
    pictures = picturesOf(JSON.parse(await res.text()));
  } catch {
    pictures = null;
  }
  if (!pictures) return kept;
  kept = {
    at: Date.now(),
    pictures,
    json: JSON.stringify(answerOf(pictures)),
    names: namesOf(pictures),
  };
  return kept;
}

/** The one 404 of these routes, kept by nobody. */
function notFound(): Response {
  return new Response(JSON.stringify({ ok: false }), {
    status: 404,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

function takesGzip(request: Request): boolean {
  return /\bgzip\b/.test(request.headers.get("accept-encoding") ?? "");
}

async function manifest(request: Request): Promise<Response> {
  const lib = await library();
  if (!lib)
    return new Response(JSON.stringify({ ok: false, code: "pictures_not_read" }), {
      status: 503,
      headers: { "content-type": "application/json", "cache-control": "no-store" },
    });
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": MANIFEST_CACHE,
    "x-content-type-options": "nosniff",
    vary: "accept-encoding",
  };
  if (takesGzip(request)) {
    headers["content-encoding"] = "gzip";
    return new Response(gzipSync(Buffer.from(lib.json, "utf-8")), { status: 200, headers });
  }
  return new Response(lib.json, { status: 200, headers });
}

async function pictureFile(request: Request, name: string): Promise<Response> {
  // only a name AIAIC's library names passes: never a path of the request joined to AIAIC's address
  if (!PICTURE_NAME_RE.test(name)) return notFound();
  const lib = await library();
  if (!lib || !lib.names.has(name)) return notFound();
  const { baseUrl } = resolveBaseUrl();
  const asked = request.headers.get("if-none-match");
  let res: Response;
  try {
    res = await outsideFetch("aiaic", `${baseUrl}${PICTURE_PATH}${name}`, {
      method: "GET",
      headers: {
        ...aiaicHeaders(),
        accept: "image/webp",
        ...(asked && /^"[0-9a-f]{64}"$/.test(asked) ? { "if-none-match": asked } : {}),
      },
      limitMs: FILE_LIMIT_MS,
      share: true,
    });
  } catch {
    return notFound();
  }
  const cache = res.headers.get("cache-control") ?? "";
  const etag = res.headers.get("etag");
  if (res.status === 304)
    return new Response(null, {
      status: 304,
      headers: { ...(etag ? { etag } : {}), "cache-control": cache || "no-store" },
    });
  if (res.status !== 200 || !(res.headers.get("content-type") ?? "").startsWith("image/webp"))
    return notFound();
  return new Response(await res.arrayBuffer(), {
    status: 200,
    headers: {
      "content-type": "image/webp",
      // AIAIC's own rule kept as it says it (`public, max-age=31536000, immutable`)
      "cache-control": cache || "no-store",
      ...(etag ? { etag } : {}),
      "x-content-type-options": "nosniff",
    },
  });
}

async function myPhoto(request: Request, photoId: string, w: string): Promise<Response> {
  const mine = () => ({
    "cache-control": PHOTO_CACHE,
    "x-content-type-options": "nosniff",
    vary: "cookie",
  });
  const refused = () =>
    new Response(JSON.stringify({ ok: false }), {
      status: 404,
      headers: { "content-type": "application/json", ...mine() },
    });
  if (!PHOTO_ID_RE.test(photoId) || !PICTURE_WIDTHS.map(String).includes(w)) return refused();
  const her = herSessionOfCookieHeader(request.headers.get("cookie"));
  const { baseUrl } = resolveBaseUrl();
  // her token goes only where it may travel (https, or this machine's private network), as her sale's calls do
  if (!her || !signInAllowed(baseUrl)) return refused();
  let res: Response;
  try {
    res = await outsideFetch("aiaic", `${baseUrl}/farmer/trade/photos/${photoId}/${w}`, {
      method: "GET",
      headers: { ...aiaicHeaders(), accept: "image/webp", authorization: `Bearer ${her.token}` },
      limitMs: PHOTO_LIMIT_MS,
    });
  } catch {
    return refused();
  }
  if (res.status !== 200 || !(res.headers.get("content-type") ?? "").startsWith("image/webp"))
    return refused();
  return new Response(await res.arrayBuffer(), {
    status: 200,
    headers: { "content-type": "image/webp", ...mine() },
  });
}

/** True for a path these routes answer (`src/server.ts` hands them here). */
export function isPictureRoute(pathname: string): boolean {
  return (
    pathname === MANIFEST_PATH ||
    pathname.startsWith(PICTURE_PATH) ||
    pathname.startsWith(MY_PHOTO_PATH)
  );
}

/** The three routes, GET only (and HEAD for the two public ones, answered as a GET without its body). */
export async function answerPictureRoute(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method;
  if (method !== "GET" && method !== "HEAD")
    return new Response(JSON.stringify({ ok: false }), {
      status: 405,
      headers: {
        "content-type": "application/json",
        allow: "GET, HEAD",
        "cache-control": "no-store",
      },
    });
  const path = url.pathname;
  let answer: Response;
  if (path === MANIFEST_PATH) answer = await manifest(request);
  else if (path.startsWith(PICTURE_PATH)) {
    const name = path.slice(PICTURE_PATH.length);
    answer = await pictureFile(request, name);
  } else if (path.startsWith(MY_PHOTO_PATH)) {
    const parts = path.slice(MY_PHOTO_PATH.length).split("/");
    answer =
      parts.length === 2 && method === "GET"
        ? await myPhoto(request, parts[0] ?? "", parts[1] ?? "")
        : notFound();
  } else answer = notFound();
  if (method === "HEAD")
    return new Response(null, { status: answer.status, headers: answer.headers });
  return answer;
}
