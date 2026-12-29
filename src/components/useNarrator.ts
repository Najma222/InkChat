"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "@/types/inkchat";

export interface VoiceLine {
  id: string;
  text: string;
  lang: LanguageCode;
  speaker: string;
}

/** Plays lines with Bulbul voices, and falls back to the browser's voice if that fails. */
export function useNarrator() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const finish = useRef<(() => void) | null>(null);
  const cache = useRef(new Map<string, Promise<string | null>>());

  const halt = useCallback(() => {
    run.current++;
    audio.current?.pause();
    window.speechSynthesis?.cancel();
    finish.current?.();
  }, []);

  const stop = useCallback(() => {
    halt();
    setSpeakingId(null);
    setPlayingAll(false);
    setLoading(false);
  }, [halt]);

  useEffect(() => halt, [halt]);

  const load = useCallback((l: VoiceLine) => {
    const key = `${l.lang}|${l.speaker}|${l.text}`;
    let hit = cache.current.get(key);
    if (!hit) {
      hit = fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: l.text, lang: l.lang, speaker: l.speaker }),
      })
        .then((r) => r.json())
        .then((d) => (d.audioBase64 as string | undefined) ?? null)
        .catch(() => null);
      cache.current.set(key, hit);
      // Do not remember failures, so the next tap tries again.
      hit.then((v) => v ?? cache.current.delete(key));
    }
    return hit;
  }, []);

  const play = useCallback(
    async (lines: VoiceLine[], all: boolean) => {
      halt();
      const me = run.current;
      setPlayingAll(all);
      // One element, unlocked by the tap that started this, keeps mobile browsers happy.
      const el = (audio.current ??= new Audio());
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        setSpeakingId(line.id);
        setLoading(true);
        const pending = load(line);
        if (lines[i + 1]) void load(lines[i + 1]);
        const b64 = await pending;
        if (me !== run.current) return;
        setLoading(false);
        await new Promise<void>((resolve) => {
          finish.current = resolve;
          if (b64) {
            el.src = `data:audio/mpeg;base64,${b64}`;
            el.onended = el.onerror = () => resolve();
            el.play().catch(() => resolve());
          } else if (window.speechSynthesis) {
            const u = new SpeechSynthesisUtterance(line.text);
            u.lang = line.lang;
            u.onend = u.onerror = () => resolve();
            window.speechSynthesis.speak(u);
          } else resolve();
        });
        if (me !== run.current) return;
      }
      setSpeakingId(null);
      setPlayingAll(false);
    },
    [halt, load],
  );

  return { speakingId, loading, playingAll, play, stop };
}
