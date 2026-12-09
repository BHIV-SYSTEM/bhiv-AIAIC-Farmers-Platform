import { Camera, ImagePlus } from "lucide-react";
import { useRef, type ChangeEvent } from "react";

import { useI18n } from "@/lib/i18n";

/**
 * HER TWO BIG BUTTONS FOR A PHOTO (lane PL-ANN, 9 Dec 2026; the plan's C1b and E3): the camera, or a photo she already
 * took. The same two on her plant check and on photo-first. `testid` names them (`<testid>-camera`,
 * `<testid>-gallery`, their file boxes `<testid>-camera-file` and `<testid>-gallery-file`, and `<testid>-limits`).
 */
export function PhotoPick({ testid, onPick }: { testid: string; onPick: (file: File) => void }) {
  const { t } = useI18n();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPick(file);
  };
  return (
    <>
      <input
        ref={camera}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid={`${testid}-camera-file`}
        onChange={picked}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid={`${testid}-gallery-file`}
        onChange={picked}
      />
      <button
        type="button"
        data-testid={`${testid}-camera`}
        onClick={() => camera.current?.click()}
        className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-primary px-5 text-xl font-extrabold text-primary-foreground shadow-md transition hover:bg-primary/90"
      >
        <Camera aria-hidden className="size-6 shrink-0" />
        <span className="break-words">{t("plant.camera")}</span>
      </button>
      <button
        type="button"
        data-testid={`${testid}-gallery`}
        onClick={() => gallery.current?.click()}
        className="flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl border-2 border-primary bg-card px-5 text-xl font-extrabold text-primary transition hover:bg-secondary"
      >
        <ImagePlus aria-hidden className="size-6 shrink-0" />
        <span className="break-words">{t("plant.gallery")}</span>
      </button>
      <p className="break-words text-sm text-muted-foreground" data-testid={`${testid}-limits`}>
        {t("plant.limits")}
      </p>
    </>
  );
}
