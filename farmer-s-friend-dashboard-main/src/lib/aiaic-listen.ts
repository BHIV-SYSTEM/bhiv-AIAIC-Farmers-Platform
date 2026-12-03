/** LISTEN (lane A3, 3 Dec 2026): the phone's speech names for the page's languages and the voice for one; the part that
 * reads aloud is `components/farm/aiaic/ListenButton.tsx`. */
import type { Lang } from "@/lib/i18n";

/** The page's language as the phone's speech names it. */
export const SPEECH_LANG: Record<Lang, string> = { en: "en-IN", mr: "mr-IN", hi: "hi-IN" };

/** The phone's voice for a language: its own tag first (`mr-IN`), else one of the same language (`mr`). */
export function voiceFor(
  voices: readonly SpeechSynthesisVoice[],
  lang: Lang,
): SpeechSynthesisVoice | null {
  const want = SPEECH_LANG[lang].toLowerCase();
  const tag = (v: SpeechSynthesisVoice) => (v.lang || "").toLowerCase().replace("_", "-");
  return (
    voices.find((v) => tag(v) === want) ??
    voices.find((v) => tag(v).split("-")[0] === want.split("-")[0]) ??
    null
  );
}

/** How long the page waits for the phone to list its voices before it says it has none. */
export const VOICES_WAIT_MS = 1_500;
