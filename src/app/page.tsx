"use client";

import { useEffect, useRef, useState } from "react";
import { DoodleFace, elementToPng, saveUrl } from "@/components/DoodleSticker";
import { PlotChatFeed } from "@/components/PlotChatFeed";
import type { Preset } from "@/components/SamplePresets";
import { LANGUAGES, SourceInputPanel } from "@/components/SourceInputPanel";
import { StickerTrayPanel } from "@/components/StickerTrayPanel";
import { useNarrator, type VoiceLine } from "@/components/useNarrator";
import { READER_ID, type ChatMessage, type GenreMode, type InkChatSession, type LanguageCode, type VibeMode } from "@/types/inkchat";

const post = (url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function translateSession(s: InkChatSession, target: LanguageCode): Promise<InkChatSession | null> {
  const texts = [
    s.title,
    ...s.messages.flatMap((m) => (m.sticker ? [m.text, m.sticker.caption] : [m.text])),
    ...s.takeaways,
    ...s.quiz.flatMap((q) => [q.question, ...q.options]),
  ];
  const data = await (await post("/api/translate", { texts, target })).json();
  if (data.source !== "sarvam" || data.translations.length !== texts.length) return null;
  const out: string[] = [...data.translations];
  const next = () => out.shift()!;
  return {
    ...s,
    title: next(),
    messages: s.messages.map((m) => ({ ...m, text: next(), sticker: m.sticker && { ...m.sticker, caption: next() } })),
    takeaways: s.takeaways.map(next),
    quiz: s.quiz.map((q) => ({ ...q, question: next(), options: q.options.map(next) })),
  };
}

/** Phone photos are huge; shrink them before upload. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 1_500_000) return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = bmp.width * k;
  canvas.height = bmp.height * k;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
  return blob ? new File([blob], "page.jpg", { type: "image/jpeg" }) : file;
}

export default function Home() {
  const [text, setText] = useState("");
  const [genre, setGenre] = useState<GenreMode>("fiction");
  const [vibe, setVibe] = useState<VibeMode>("editorial");
  const [lang, setLang] = useState<LanguageCode>("en-IN");

  const [versions, setVersions] = useState<Partial<Record<LanguageCode, InkChatSession>>>({});
  const [source, setSource] = useState("");
  const [isSample, setIsSample] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const [extra, setExtra] = useState<ChatMessage[]>([]);

  const [generating, setGenerating] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);
  /** Counts sessions, so slow replies for an old chat are ignored. */
  const epoch = useRef(0);
  const voice = useNarrator();

  const base = versions["en-IN"] ?? null;
  const session = versions[lang] ?? base;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  async function translateTo(target: LanguageCode, from: InkChatSession) {
    const mine = epoch.current;
    setTranslating(true);
    const done = await translateSession(from, target).catch(() => null);
    if (mine !== epoch.current) return;
    setTranslating(false);
    if (done) setVersions((v) => ({ ...v, [target]: done }));
    else {
      setLang("en-IN");
      setToast("Translation is not available right now, so the chat stays in English.");
    }
  }

  async function openSession(s: InkChatSession, src: string, sample: boolean) {
    epoch.current++;
    voice.stop();
    setAsking(false);
    setTranslating(false);
    setExtra([]);
    setSource(src);
    setIsSample(sample);
    setVersions({ "en-IN": s });
    setSessionKey(epoch.current);
    showChat();
    if (lang !== "en-IN") await translateTo(lang, s);
  }

  /** On phones the chat sits below the form, so jump to it. */
  function showChat() {
    if (window.innerWidth < 1024) setTimeout(() => chatRef.current?.scrollIntoView(), 80);
  }

  function changeLang(l: LanguageCode) {
    voice.stop();
    setLang(l);
    if (base && !versions[l]) void translateTo(l, base);
  }

  function pickPreset(p: Preset) {
    setText(p.sourceText);
    setGenre(p.session.genreMode);
    void openSession(p.session, p.sourceText, true);
  }

  async function generate() {
    voice.stop();
    setGenerating(true);
    showChat();
    try {
      const res = await post("/api/generate-plotchat", { text, genreMode: genre, vibe });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const mock = data.source === "mock";
      if (mock) setToast("Sarvam did not answer, so here is a sample chat. Your text is still on the left; try again in a moment.");
      else if (data.truncated) setToast("That was a long one! This chat covers the first 24,000 characters.");
      void openSession(data.session, text, mock);
    } catch (e) {
      setToast((e instanceof Error && e.message) || "Something went wrong. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function scan(file: File) {
    if (file.type === "text/plain") return setText(await file.text());
    setScanning(true);
    try {
      const form = new FormData();
      const small = await shrink(file);
      if (small.size > 4_300_000) throw new Error("That file is over 4 MB. Try a shorter PDF or a photo of one page.");
      form.append("file", small);
      const res = await fetch("/api/ocr-page", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setText(data.text);
      setToast("Page read. Check the text, pick what it is, then turn it into a chat.");
    } catch (e) {
      setToast((e instanceof Error && e.message) || "Could not read that file.");
    } finally {
      setScanning(false);
    }
  }

  async function ask(question: string) {
    if (!session) return;
    const mine = epoch.current;
    const q: ChatMessage = { id: `q${Date.now()}`, senderId: READER_ID, text: question, lang };
    setExtra((x) => [...x, q]);
    setAsking(true);
    try {
      const res = await post("/api/ask", { question, characters: session.characters, messages: [...session.messages, ...extra], source, lang });
      const data = await res.json();
      if (mine !== epoch.current) return;
      if (!res.ok) throw new Error(data.error);
      setExtra((x) => [...x, ...data.messages]);
    } catch (e) {
      if (mine === epoch.current) setToast((e instanceof Error && e.message) || "The cast went quiet. Try again.");
    } finally {
      if (mine === epoch.current) setAsking(false);
    }
  }

  const all = session ? [...session.messages, ...extra] : [];
  const line = (id: string, t: string, m: ChatMessage): VoiceLine => ({
    id,
    text: t,
    lang: m.lang ?? (versions[lang] ? lang : "en-IN"),
    speaker: session?.characters.find((c) => c.id === m.senderId)?.speaker ?? "shubh",
  });

  return (
    <div className="mx-auto flex max-w-[1500px] flex-col gap-3 p-3 lg:h-dvh lg:p-4">
      <header className="flex items-center gap-2 px-1">
        <DoodleFace archetype="book-buddy" expression="genius" color="#FFE066" className="h-11 w-11" />
        <span className="text-2xl font-extrabold tracking-tight">InkChat</span>
        <span className="font-hand ml-2 hidden text-lg text-zinc-700 sm:inline">your book, as a group chat</span>
        <span className="ml-auto text-xs text-zinc-600">Powered by Sarvam AI</span>
      </header>

      <main className="grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[310px_minmax(0,1fr)_320px]">
        <SourceInputPanel
          {...{ text, setText, genre, setGenre, vibe, setVibe, lang, generating, scanning }}
          setLang={changeLang}
          onPreset={pickPreset}
          onFile={scan}
          onGenerate={generate}
        />
        <div ref={chatRef} className="scroll-mt-3 lg:min-h-0">
          <PlotChatFeed
            key={sessionKey}
            {...{ session, extra, generating, translating, asking, isSample }}
            speakingId={voice.speakingId}
            loadingVoice={voice.loading}
            playingAll={voice.playingAll}
            onSpeak={(id, t, m) => void voice.play([line(id, t, m)], false)}
            onPlayAll={() => void voice.play(all.map((m) => line(m.id, m.text, m)), true)}
            onStop={voice.stop}
            onAsk={ask}
            onSaveImage={() =>
              elementToPng("chat-export", "#FAF9F6")
                .then((url) => saveUrl(url, "inkchat.png"))
                .catch(() => setToast("Could not save the image."))
            }
          />
        </div>
        <div className="lg:min-h-0">
          <StickerTrayPanel key={sessionKey} session={session} stickers={all.flatMap((m) => m.sticker ?? [])} onError={setToast} />
        </div>
      </main>

      {(toast || translating) && (
        <div role="status" className="pop fixed bottom-5 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-xl border-[1.5px] border-ink bg-ink px-4 py-2.5 text-sm font-medium text-white">
          {translating ? `Translating to ${LANGUAGES.find(([l]) => l === lang)?.[1]}…` : toast}
        </div>
      )}
    </div>
  );
}
