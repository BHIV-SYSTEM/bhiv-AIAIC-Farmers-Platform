import { Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { SPEECH_LANG, VOICES_WAIT_MS, voiceFor } from "@/lib/aiaic-listen";
import { useI18n, type Lang } from "@/lib/i18n";

/**
 * LISTEN: A TEXT READ ALOUD ON HER OWN PHONE (lane A3, 3 Dec 2026; the main session's decision C3 of 29 Nov 2026, the
 * owner's of 24 Oct 2026 that Annapoorna is the farmer-facing app; AIAIC's contract 17e: AIAIC's own phone app does not
 * read her notice aloud, Annapoorna does).
 *
 * The phone's own speech (`window.speechSynthesis` and a `SpeechSynthesisUtterance` in the page's language: `en-IN`,
 * `mr-IN` or `hi-IN`): no dependency, no audio file, and NOTHING SENT ANYWHERE (no server, no fetch). Offered only when
 * the phone lists a voice for the page's language (its `getVoices()`, read again on `voiceschanged`: Chrome fills its list
 * a moment after the page opens); with none, no button and one line saying, in her language, that this phone has no
 * voice for it. The text itself is always shown by the part that draws it. A second press stops the reading; leaving the
 * page (this part taken away, or the page hidden) stops it.
 *
 * PARTS (lane A4, 3 Dec 2026: AIAIC's contact notice, served in parts for listening, `parts_for_listening`): given
 * `parts`, each is read as its own utterance, in order, and the reading ends after the last; Stop cancels them all.
 * `lang`: the language the text is in when it is not the page's (her contact notice keeps the language it was read in).
 */
export function ListenButton({
  text,
  parts,
  lang: textLang,
  testid = "listen",
}: {
  text?: string | undefined;
  parts?: readonly string[] | undefined;
  lang?: Lang | undefined;
  testid?: string;
}) {
  const { t, lang: pageLang } = useI18n();
  const lang = textLang ?? pageLang;
  // undefined: the phone's voices not read yet (nothing is drawn); null: none for this language
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null | undefined>(undefined);
  const [speaking, setSpeaking] = useState(false);
  const speakingRef = useRef(false);

  useEffect(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) {
      setVoice(null);
      return;
    }
    let settled = false;
    const read = (final: boolean) => {
      const voices = synth.getVoices();
      if (!final && voices.length === 0 && !settled) return;
      settled = true;
      setVoice(voiceFor(voices, lang));
    };
    const onChange = () => read(true);
    read(false);
    synth.addEventListener?.("voiceschanged", onChange);
    const wait = window.setTimeout(() => {
      if (!settled) read(true);
    }, VOICES_WAIT_MS);
    return () => {
      window.clearTimeout(wait);
      synth.removeEventListener?.("voiceschanged", onChange);
    };
  }, [lang]);

  // LEAVING THE PAGE STOPS IT: this part taken away (another page opened), or the page hidden or closed
  useEffect(() => {
    const stop = () => {
      if (speakingRef.current) window.speechSynthesis?.cancel();
      speakingRef.current = false;
    };
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  if (voice === undefined) return null;
  if (voice === null)
    return (
      <p className="text-xs text-muted-foreground" data-testid={`${testid}-no-voice`}>
        {t("aiaic.listen.no_voice")}
      </p>
    );

  const press = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speakingRef.current) {
      synth.cancel();
      speakingRef.current = false;
      setSpeaking(false);
      return;
    }
    const said = (parts ?? [text ?? ""]).filter((p) => p.trim().length > 0);
    if (!said.length) return;
    const done = () => {
      speakingRef.current = false;
      setSpeaking(false);
    };
    synth.cancel();
    said.forEach((piece, i) => {
      const u = new SpeechSynthesisUtterance(piece);
      u.lang = SPEECH_LANG[lang];
      u.voice = voice;
      // the reading ends after its last part, or at any part's error
      if (i === said.length - 1) u.onend = done;
      u.onerror = done;
      synth.speak(u);
    });
    speakingRef.current = true;
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={press}
      aria-pressed={speaking}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border-2 border-border bg-card px-3 text-sm font-bold text-foreground hover:bg-muted"
      data-testid={testid}
    >
      {speaking ? (
        <Square className="size-4 shrink-0" aria-hidden />
      ) : (
        <Volume2 className="size-4 shrink-0" aria-hidden />
      )}
      {speaking ? t("aiaic.listen.stop") : t("aiaic.listen.play")}
    </button>
  );
}
