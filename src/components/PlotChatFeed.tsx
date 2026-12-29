"use client";

import { FastForward, ImageDown, Loader2, Play, SendHorizontal, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { READER_ID, type ChatMessage, type Character, type InkChatSession } from "@/types/inkchat";
import { DoodleFace, DoodleSticker } from "./DoodleSticker";
import { ReadingScene } from "./ReadingScene";

function Avatar({ c, size = "h-9 w-9" }: { c: Character; size?: string }) {
  return (
    <span className={`${size} grid shrink-0 place-items-center overflow-hidden rounded-full border-[1.5px] border-ink`} style={{ background: c.avatarBg }}>
      <DoodleFace archetype={c.avatar} color="#fff" className="h-[88%] w-[88%]" />
    </span>
  );
}

const WAITING = [
  "Casting the characters…",
  "Someone already changed the group icon…",
  "Checking the facts against your page…",
  "Arguing over who gets the best line…",
  "Peeling the stickers…",
  "Writing three sneaky quiz questions…",
];

function Waiting() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % WAITING.length), 3800);
    return () => clearInterval(t);
  }, []);
  return (
    <div role="status">
      <h1 className="text-balance text-2xl font-extrabold">Your book is adding people to the group</h1>
      <p key={i} className="font-hand pop mt-2 text-lg text-zinc-700">{WAITING[i]}</p>
      <p className="mt-3 text-sm text-zinc-600">Good banter takes about 20 seconds.</p>
    </div>
  );
}

function Typing({ c }: { c?: Character }) {
  const mine = c?.id === READER_ID;
  return (
    <div className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`} aria-hidden>
      {c && !mine && <Avatar c={c} />}
      <span className="flex gap-1 rounded-2xl border-[1.5px] border-ink bg-white px-4 py-3">
        {[0, 1, 2].map((i) => (
          <i key={i} className="dot h-1.5 w-1.5 rounded-full bg-ink" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
    </div>
  );
}

export interface PlotChatFeedProps {
  session: InkChatSession | null;
  /** Follow-up messages from "ask the chat". */
  extra: ChatMessage[];
  generating: boolean;
  translating: boolean;
  asking: boolean;
  isSample: boolean;
  speakingId: string | null;
  loadingVoice: boolean;
  playingAll: boolean;
  onSpeak: (id: string, text: string, m: ChatMessage) => void;
  onPlayAll: () => void;
  onStop: () => void;
  onAsk: (q: string) => void;
  onSaveImage: () => void;
}

export function PlotChatFeed(p: PlotChatFeedProps) {
  const { session, extra } = p;
  const total = session?.messages.length ?? 0;
  const [shown, setShown] = useState(0);
  const [question, setQuestion] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const done = shown >= total;

  // Deal the messages out one at a time so it reads like a live chat.
  useEffect(() => {
    if (!session || done || p.playingAll) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setShown((n) => (reduced ? total : n + 1)), reduced ? 0 : shown === 0 ? 350 : 1100);
    return () => clearTimeout(t);
  }, [session, done, shown, total, p.playingAll]);

  useEffect(() => {
    if (p.playingAll) return;
    const el = scroller.current;
    if (session) el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown, extra.length, p.asking, session, p.playingAll]);

  useEffect(() => {
    if (!p.playingAll || !p.speakingId) return;
    document.getElementById(`msg-${p.speakingId}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [p.speakingId, p.playingAll]);

  if (!session || p.generating) {
    return (
      <section aria-label="Chat" className="panel flex min-h-[520px] flex-col items-center justify-center gap-4 p-6 text-center lg:h-full">
        <ReadingScene />
        {p.generating ? (
          <Waiting />
        ) : (
          <div>
            <h1 className="text-balance text-3xl font-extrabold leading-tight">What if your book had a group chat?</h1>
            <p className="mx-auto mt-2 max-w-md text-pretty text-zinc-700">
              Pick a sample, or paste a chapter. The characters and concepts will explain it to each other, and to you.
            </p>
          </div>
        )}
      </section>
    );
  }

  const cast = new Map(session.characters.map((c) => [c.id, c]));
  // "Read aloud" walks the whole chat, so show all of it.
  const messages = [...(p.playingAll ? session.messages : session.messages.slice(0, shown)), ...(done ? extra : [])];
  const next = !done && !p.playingAll ? session.messages[shown] : undefined;

  return (
    <section aria-label="Chat" className="panel flex h-[80vh] min-h-[520px] flex-col overflow-hidden lg:h-full">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-[1.5px] border-ink px-4 py-3">
        <div className="flex -space-x-2.5">
          {session.characters.map((c) => <Avatar key={c.id} c={c} />)}
        </div>
        <div className="min-w-40 flex-1">
          <h1 className="font-bold leading-tight">{session.title}</h1>
          <p className="text-xs text-zinc-600">
            {session.characters.map((c) => c.name).join(", ")}
            {p.isSample && " · ready-made sample"}
          </p>
        </div>
        <div className="flex gap-1.5">
          {!done && !p.playingAll && (
            <button type="button" className="btn" onClick={() => setShown(total)}><FastForward size={15} /> Skip</button>
          )}
          <button type="button" className="btn" onClick={p.playingAll ? p.onStop : p.onPlayAll} disabled={p.translating}>
            {p.playingAll ? <Square size={14} /> : <Play size={15} />} {p.playingAll ? "Stop" : "Read aloud"}
          </button>
          <button type="button" className="btn px-2.5" onClick={p.onSaveImage} disabled={!done} aria-label="Save chat as image" title="Save chat as image">
            <ImageDown size={16} />
          </button>
        </div>
      </header>

      <div ref={scroller} className={`scroll-soft flex-1 overflow-y-auto transition-opacity ${p.translating ? "opacity-40" : ""}`} aria-busy={p.translating}>
        <div id="chat-export" className="flex flex-col gap-3 p-4">
          {messages.map((m, i) => {
            const c = cast.get(m.senderId);
            const mine = m.senderId === READER_ID;
            const first = messages[i - 1]?.senderId !== m.senderId;
            const speaking = p.speakingId === m.id;
            return (
              <article key={m.id} id={`msg-${m.id}`} className={`pop group flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
                {!mine && c && <Avatar c={c} />}
                <div className={`flex max-w-[80%] flex-col ${mine ? "items-end" : "items-start"}`}>
                  {first && !mine && c && (
                    <p className="mb-0.5 px-1 text-xs"><b>{c.name}</b> <span className="text-zinc-600">{c.role}</span></p>
                  )}
                  <div className={`flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                    <p
                      className={`rounded-2xl border-[1.5px] border-ink px-3.5 py-2 text-[15px] leading-snug ${mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md"} ${speaking ? "ring-4 ring-grape/50" : ""}`}
                      style={mine || !c ? undefined : { background: `color-mix(in srgb, ${c.avatarBg} 26%, white)` }}
                    >
                      {m.text}
                    </p>
                    <button
                      type="button"
                      data-no-export
                      aria-label={speaking ? "Stop voice" : "Play voice"}
                      onClick={() => (speaking ? p.onStop() : p.onSpeak(m.id, m.text, m))}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-ink"
                    >
                      {speaking ? (p.loadingVoice ? <Loader2 size={15} className="animate-spin" /> : <Square size={13} />) : <Volume2 size={16} />}
                    </button>
                  </div>
                  {m.sticker && (
                    <button
                      type="button"
                      className="slap rounded-2xl transition hover:scale-105"
                      aria-label={`Play sticker caption: ${m.sticker.caption}`}
                      onClick={() => p.onSpeak(m.sticker!.id, m.sticker!.caption, m)}
                    >
                      <DoodleSticker sticker={m.sticker} elementId={`chat-${m.sticker.id}`} size={158} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
          {next && <Typing c={cast.get(next.senderId)} />}
          {p.asking && <Typing c={session.characters.find((c) => c.id !== READER_ID)} />}
        </div>
      </div>

      <form
        className="flex gap-2 border-t-[1.5px] border-ink p-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!question.trim() || p.asking) return;
          setShown(total);
          p.onAsk(question.trim());
          setQuestion("");
        }}
      >
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={400}
          aria-label="Ask the group chat"
          placeholder="Still confused? Ask the group…"
          className="min-h-11 min-w-0 flex-1 rounded-full border-[1.5px] border-zinc-300 bg-paper px-4 text-[15px] focus:border-ink focus:outline-none"
        />
        <button type="submit" aria-label="Send" disabled={!question.trim() || p.asking} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-ink bg-mint transition hover:brightness-95 disabled:bg-zinc-100 disabled:text-zinc-400">
          <SendHorizontal size={18} />
        </button>
      </form>
    </section>
  );
}
