import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { PLANT_HEADS } from "./plant-answer";

export type {
  FarmerView,
  PestCard,
  PlantCard,
  PlantCrisis,
  PlantFail,
  PlantHead,
  PlantLang,
  PlantPhotoFirst,
  PlantRated,
  PlantRateRefusal,
  PlantRateRow,
  PlantRating,
  PlantResult,
  PlantTile,
  SharedPhoto,
  WiltingCard,
} from "./plant-answer";

/**
 * HER PLANT CHECK'S SERVER FUNCTIONS (lane PL-ANN, 9 Dec 2026; the plan's C1a, C1c and E3). Each reads what her phone
 * sends and hands it to `plant.server.ts`, which asks AIAIC (AIAIC_BACKEND_CONTRACT.md section 44). Her phone names no
 * `mode`, no `audience` and no token: her server pins `mode=one` and reads her token from her own session.
 */

const LANG = z.enum(["en", "mr", "hi"]).catch("en");
/**
 * A box AIAIC's crisis scan reads (her crop, her state): sent whole, so no bound of hers answers before AIAIC's crisis
 * words; AIAIC refuses a box over its own bound after its scan. Bounded here only against abuse.
 */
const BOX = z.string().max(4000).optional().catch(undefined);
/** Her photo as her phone made it (a data URL), or null when her phone found it over 12 MB. */
const PHOTO = z.string().max(18_000_000).nullable().catch(null);

const checkInput = z.object({ image: PHOTO, crop: BOX, state: BOX, lang: LANG });

/** Her photo checked by AIAIC's chains (`mode=one`): her card, AIAIC's crisis card, or a closed code. */
export const analyzePlantPhoto = createServerFn({ method: "POST" })
  .validator((data: unknown) => checkInput.parse(data))
  .handler(async ({ data }) => {
    const { checkPlant } = await import("./plant.server");
    return checkPlant({ image: data.image, crop: data.crop, state: data.state, lang: data.lang });
  });

const firstStepInput = z.object({
  image: PHOTO,
  state: BOX,
  lang: LANG,
  /**
   * The labels her crop picker lists for her district: a label over AIAIC's 64 characters, or a list over its 8,000,
   * is not sent (her server drops it), and AIAIC then only says the name; a list that is not one is none.
   */
  listed: z.array(z.string().max(200)).max(400).catch([]),
});

/** Photo-first (E3): her photo at the first step, the crop chain alone (`checks=crop`), with her picker's labels. */
export const checkPhotoFirst = createServerFn({ method: "POST" })
  .validator((data: unknown) => firstStepInput.parse(data))
  .handler(async ({ data }) => {
    const { checkPlant } = await import("./plant.server");
    return checkPlant({
      image: data.image,
      state: data.state,
      lang: data.lang,
      listed: data.listed,
    });
  });

/**
 * THE BUTTON'S PHOTO CHECK (push 3, lane LOC-ANN; the owner's rule of 10 Dec 2026): her photo at the button's first step,
 * the crop chain alone (`checks=crop`, `from_button=true`), with her confirmed district's crop labels, or with none when
 * her place was not found (AIAIC then fills nothing). Behind AIAIC's `button_crop` switch, never photo-first's.
 */
export const checkButtonCrop = createServerFn({ method: "POST" })
  .validator((data: unknown) =>
    z
      .object({
        image: PHOTO,
        state: BOX,
        lang: LANG,
        listed: z.array(z.string().max(200)).max(400).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { checkPlant } = await import("./plant.server");
    return checkPlant({
      image: data.image,
      state: data.state,
      lang: data.lang,
      listed: data.listed,
      fromButton: true,
    });
  });

/** The button's crop step's switch (`button_crop`), asked of AIAIC each visit: true only while AIAIC says it is on. */
export const getButtonCrop = createServerFn({ method: "GET" }).handler(async () => {
  const { buttonCropOn } = await import("./plant.server");
  return { enabled: await buttonCropOn() };
});

/** Photo-first's switch, asked of AIAIC each visit: true only while AIAIC says it is on. */
export const getPhotoFirst = createServerFn({ method: "GET" }).handler(async () => {
  const { photoFirstOn } = await import("./plant.server");
  return { enabled: await photoFirstOn() };
});

const rateInput = z.object({
  checkId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  head: z.enum(PLANT_HEADS),
  verdict: z.enum(["right", "wrong", "not_sure"]),
  correctLabel: z.string().min(1).max(80).optional(),
  share: z.boolean().default(false),
  noticeVersion: z.string().max(40).optional(),
  image: PHOTO.optional(),
  lang: LANG,
  state: BOX,
});

/** Her Right, Wrong or Not sure on one answer AIAIC listed as hers to rate (`feedback.rateable`). */
export const ratePlantCheck = createServerFn({ method: "POST" })
  .validator((data: unknown) => rateInput.parse(data))
  .handler(async ({ data }) => {
    const { ratePlant } = await import("./plant.server");
    return ratePlant({
      checkId: data.checkId,
      head: data.head,
      verdict: data.verdict,
      correctLabel: data.correctLabel,
      share: data.share,
      noticeVersion: data.noticeVersion,
      image: data.image,
      lang: data.lang,
      state: data.state,
    });
  });

const withdrawInput = z.object({
  checkId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  lang: LANG,
  state: BOX,
  /** The mark of the account her phone keeps this photo for (`accountMark`): her server asks AIAIC only as that one. */
  who: z
    .string()
    .regex(/^[0-9a-f]{16}$/)
    .optional(),
});

/** Her shared photo taken back (`POST /aqiaic/plant/feedback/withdraw`), signed in, as the account that shared it. */
export const takePlantPhotoBack = createServerFn({ method: "POST" })
  .validator((data: unknown) => withdrawInput.parse(data))
  .handler(async ({ data }) => {
    const { withdrawPlantPhoto } = await import("./plant.server");
    return withdrawPlantPhoto({
      checkId: data.checkId,
      lang: data.lang,
      state: data.state,
      who: data.who,
    });
  });
