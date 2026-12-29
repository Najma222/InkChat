"use client";

import { Camera, Loader2, Sparkles } from "lucide-react";
import { useRef } from "react";
import type { GenreMode, LanguageCode, VibeMode } from "@/types/inkchat";
import { DoodleFace } from "./DoodleSticker";
import { PRESETS, type Preset } from "./SamplePresets";

const GENRES: [GenreMode, string][] = [
  ["fiction", "Story"],
  ["textbook", "Textbook"],
  ["non-fiction", "Non-fiction"],
  ["history", "History"],
  ["article", "Article"],
];

export const LANGUAGES: [LanguageCode, string][] = [
  ["en-IN", "English"],
  ["hi-IN", "हिन्दी"],
  ["kn-IN", "ಕನ್ನಡ"],
  ["ta-IN", "தமிழ்"],
];

function Choices<T extends string>({ label, options, value, onChange, disabled }: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={v === value}
            onClick={() => onChange(v)}
            className={`min-h-9 rounded-full border-[1.5px] px-3 text-sm font-medium transition ${
              v === value ? "border-ink bg-ink text-white" : "border-zinc-300 bg-white hover:border-ink"
            }`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export interface SourceInputPanelProps {
  text: string;
  setText: (t: string) => void;
  genre: GenreMode;
  setGenre: (g: GenreMode) => void;
  vibe: VibeMode;
  setVibe: (v: VibeMode) => void;
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
  generating: boolean;
  scanning: boolean;
  onPreset: (p: Preset) => void;
  onFile: (f: File) => void;
  onGenerate: () => void;
}

export function SourceInputPanel(p: SourceInputPanelProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const busy = p.generating || p.scanning;
  return (
    <section aria-label="Your reading" className="panel flex flex-col overflow-hidden lg:h-full">
      <div className="scroll-soft flex flex-1 flex-col gap-3.5 p-4 lg:min-h-0 lg:overflow-y-auto">
      <div>
        <h2 className="mb-2 text-sm font-semibold">Try one</h2>
        <div className="grid grid-cols-2 gap-2">
          {PRESETS.map((s) => (
            <button
              key={s.id}
              type="button"
              disabled={busy}
              onClick={() => p.onPreset(s)}
              title={s.hint}
              className="group flex flex-col items-start rounded-xl border-[1.5px] border-ink px-2 py-1.5 text-left transition hover:-translate-y-0.5 disabled:opacity-50"
              style={{ background: s.color + "55" }}
            >
              <DoodleFace archetype={s.mascot} expression="smug" color={s.color} className="h-11 w-11 transition group-hover:rotate-6" />
              <span className="mt-0.5 text-[13px] font-bold leading-tight">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="source" className="text-sm font-semibold">Or bring your own</label>
          <button type="button" className="btn" disabled={busy} onClick={() => fileRef.current?.click()}>
            {p.scanning ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />}
            {p.scanning ? "Reading page…" : "Photo or PDF"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,application/pdf,text/plain"
            className="hidden"
            aria-label="Upload a photo, PDF or text file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) p.onFile(f);
            }}
          />
        </div>
        <textarea
          id="source"
          value={p.text}
          onChange={(e) => p.setText(e.target.value)}
          placeholder="Paste a chapter, textbook page, notes or article…"
          className="scroll-soft h-28 w-full resize-y rounded-xl border-[1.5px] border-zinc-300 bg-paper p-3 text-sm leading-relaxed focus:border-ink focus:outline-none"
        />
      </div>

      <Choices label="What is it?" options={GENRES} value={p.genre} onChange={p.setGenre} disabled={busy} />
      <Choices label="Chat mood" options={[["editorial", "Witty"], ["chaotic", "Chaotic"]]} value={p.vibe} onChange={p.setVibe} disabled={busy} />
      <Choices label="Read it in" options={LANGUAGES} value={p.lang} onChange={p.setLang} disabled={busy} />
      </div>

      <button
        type="button"
        onClick={p.onGenerate}
        disabled={busy || p.text.trim().length < 80}
        className="m-3 mt-2 flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl border-[1.5px] border-ink bg-sun px-4 text-base font-bold shadow-[0_3px_0_#18181B] transition active:translate-y-0.5 active:shadow-none disabled:bg-zinc-100 disabled:text-zinc-500 disabled:shadow-none"
      >
        {p.generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
        {p.generating ? "Gathering the cast…" : "Turn into InkChat ✨"}
      </button>
    </section>
  );
}
