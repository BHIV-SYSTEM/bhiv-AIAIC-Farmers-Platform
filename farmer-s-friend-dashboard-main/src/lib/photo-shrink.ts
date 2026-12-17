/**
 * HER PLANT PHOTO, MADE SMALLER ON HER PHONE BEFORE IT IS SENT (lane PL-ANN, 9 Dec 2026; the plan's C1b; as AIAIC's
 * website does, `aiaic-frontend/src/lib/photoShrink.js`, and AIAIC's phone app, `maxWidth: 1600, imageQuality: 85`).
 *
 * A phone camera's photo is 3 to 8 MB; here its long side is at most 1,600 px and it is a JPEG at quality 0.85. The
 * SAME smaller photo is the one checked and the one shared with a rating: AIAIC keeps a shared photo only when its
 * sha256 is the checked photo's. Drawing it again also leaves the photo's metadata on her phone (a phone writes the
 * place a photo was taken into it). A photo this browser cannot read is sent as picked, and AIAIC says what it can read.
 */
export const MAX_SIDE = 1600;
export const QUALITY = 0.85;
const DRAWN = /^image\/(jpeg|png|webp)$/;

/** The photo to send: the picked one, smaller and drawn again as a JPEG, or the picked one when it cannot be read. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  if (!DRAWN.test(file.type) || typeof createImageBitmap !== "function") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", QUALITY),
    );
    return blob ?? file;
  } catch {
    return file;
  }
}

/** The photo as a data URL, for her server and for the preview (kept in memory only, never in her phone's storage). */
export function readAsDataUrl(photo: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read_failed"));
    reader.readAsDataURL(photo);
  });
}

/**
 * Her bound on a photo: a larger one is not sent. A COPY OF AIAIC'S OWN SETTING, NOT READ FROM IT (the one check's
 * PLA-06): AIAIC refuses a photo over `AIAIC_PLANT_MAX_IMAGE_MB` (12 by default, as MB of 1,024 x 1,024 bytes) and one
 * over `AIAIC_PLANT_MAX_IMAGE_MPX` (40 megapixels by default), deployment settings of AIAIC's server that its status does
 * not report. Her `plant.limits` line says both, and her integration guide names both settings beside this bound: a
 * change of either on AIAIC's side changes this bound and that line with it. The plant suite's P20 holds the three
 * together.
 */
export const MAX_PHOTO_BYTES = 12 * 1024 * 1024;

/**
 * The photo to send, made smaller, as a data URL: null when it is still over 12 MB (not sent: her server says so, after
 * AIAIC's crisis scan of her boxes); "" when her phone could not read it (her server says so, after the same scan).
 */
export async function photoToSend(file: File): Promise<string | null> {
  try {
    const smaller = await shrinkPhoto(file);
    return smaller.size > MAX_PHOTO_BYTES ? null : await readAsDataUrl(smaller);
  } catch {
    return "";
  }
}
