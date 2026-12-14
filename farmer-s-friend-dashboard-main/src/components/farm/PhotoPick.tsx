import { Camera, ImagePlus } from "lucide-react";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";

import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The photos her file boxes take, and the only ones a drop takes (push 3, lane LOC-ANN, LA-PHOTO): one list for both. */
const TAKES: readonly string[] = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT = TAKES.join(",");

/**
 * HER TWO BIG BUTTONS FOR A PHOTO (lane PL-ANN, 9 Dec 2026; the plan's C1b and E3): the camera, or a photo she already
 * took. The same two on her plant check, on photo-first and on the button's photo step. `testid` names them
 * (`<testid>-camera`, `<testid>-gallery`, their file boxes `<testid>-camera-file` and `<testid>-gallery-file`, and
 * `<testid>-limits`).
 *
 * A PHOTO DROPPED ON THEM (push 3, lane LOC-ANN, LA-PHOTO): on a computer she may drop a photo on the two buttons
 * (`<testid>-drop`): the first file dropped is taken as a photo she chose, and only when its type is one the file boxes
 * take (JPEG, PNG or WebP); any other is refused by its name (`<testid>-drop-refused`) and never sent. What she gives
 * goes where her chosen photo goes, so it is made smaller as before (`lib/photo-shrink.ts`).
 */
export function PhotoPick({ testid, onPick }: { testid: string; onPick: (file: File) => void }) {
  const { t } = useI18n();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);
  // dragenter and dragleave fire for each button inside too: counted, or the ring flickers as she crosses them
  const depth = useRef(0);
  const picked = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setRefused(null);
    onPick(file);
  };
  const entered = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depth.current += 1;
    setOver(true);
  };
  // without preventDefault here the browser would open the photo in place of her page
  const dragging = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  };
  const left = () => {
    depth.current = Math.max(0, depth.current - 1);
    if (!depth.current) setOver(false);
  };
  const dropped = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    depth.current = 0;
    setOver(false);
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    if (!TAKES.includes(file.type)) {
      setRefused(file.name || file.type || "?");
      return;
    }
    setRefused(null);
    onPick(file);
  };
  const [before, after] = t("plant.photo.drop_refused", { name: "\u0000" }).split("\u0000");
  return (
    <>
      <input
        ref={camera}
        type="file"
        accept={ACCEPT}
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
        accept={ACCEPT}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        data-testid={`${testid}-gallery-file`}
        onChange={picked}
      />
      <div
        data-testid={`${testid}-drop`}
        data-over={over ? "" : undefined}
        onDragEnter={entered}
        onDragOver={dragging}
        onDragLeave={left}
        onDrop={dropped}
        className={cn(
          "space-y-3 rounded-2xl transition",
          over ? "ring-4 ring-primary/50 ring-offset-2 ring-offset-background" : "",
        )}
      >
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
        <p
          className="hidden break-words text-center text-sm font-semibold text-muted-foreground sm:block"
          data-testid={`${testid}-drop-hint`}
        >
          {t("plant.photo.drop")}
        </p>
      </div>
      {refused !== null ? (
        <p
          role="alert"
          className="break-words rounded-xl border-2 border-destructive/40 bg-destructive/5 px-3 py-2 text-sm font-semibold text-foreground"
          data-testid={`${testid}-drop-refused`}
        >
          {before}
          <span data-name="">{refused}</span>
          {after}
        </p>
      ) : null}
      <p className="break-words text-sm text-muted-foreground" data-testid={`${testid}-limits`}>
        {t("plant.limits")}
      </p>
    </>
  );
}
