"use client";

import JSZip from "jszip";
import { Download, FolderDown, Loader2 } from "lucide-react";
import { useState } from "react";
import {
  ACCENTS,
  ARCHETYPES,
  EXPRESSIONS,
  type DoodleStickerData,
  type InkChatSession,
  type QuizItem,
  type StickerArchetype,
} from "@/types/inkchat";
import { DoodleFace, DoodleSticker, downloadStickerPng, elementToPng, saveUrl } from "./DoodleSticker";

const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "sticker";

function Quiz({ quiz }: { quiz: QuizItem[] }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const answered = Object.keys(picked).length;
  const score = quiz.filter((q, i) => picked[i] === q.correctIndex).length;
  return (
    <div className="flex flex-col gap-4">
      {quiz.map((q, i) => (
        <fieldset key={i}>
          <legend className="mb-1.5 text-sm font-semibold leading-snug">{i + 1}. {q.question}</legend>
          <div className="flex flex-col gap-1.5">
            {q.options.map((o, j) => {
              const locked = picked[i] !== undefined;
              const right = locked && j === q.correctIndex;
              const wrong = locked && j === picked[i] && !right;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={locked}
                  onClick={() => setPicked({ ...picked, [i]: j })}
                  className={`min-h-9 rounded-xl border-[1.5px] px-3 py-1.5 text-left text-sm transition ${
                    right ? "border-ink bg-mint/50 font-semibold" : wrong ? "border-ink bg-coral/40" : locked ? "border-zinc-200 text-zinc-500" : "border-zinc-300 hover:border-ink hover:bg-sun/40"
                  }`}
                >
                  {right ? "✓ " : wrong ? "✗ " : ""}{o}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {answered === quiz.length && (
        <div role="status" className="pop flex items-center gap-3 rounded-xl border-[1.5px] border-ink bg-sun/50 p-3">
          <DoodleFace archetype={score === quiz.length ? "trophy-mic" : "book-buddy"} expression={score === quiz.length ? "genius" : score ? "smug" : "dramatic"} color={score === quiz.length ? "#FFE066" : "#4ECDC4"} className="h-16 w-16 shrink-0" />
          <div>
            <p className="font-bold">{score} out of {quiz.length}</p>
            <p className="text-sm">{score === quiz.length ? "You really read it. Next chapter?" : "Ask the group about the ones you missed."}</p>
            <button type="button" className="mt-1 text-sm font-semibold underline" onClick={() => setPicked({})}>Try again</button>
          </div>
        </div>
      )}
    </div>
  );
}

function StickerMaker({ onError }: { onError: (m: string) => void }) {
  const [archetype, setArchetype] = useState<StickerArchetype>("chai-glass");
  const [expression, setExpression] = useState<DoodleStickerData["expression"]>("genius");
  const [accentColor, setAccent] = useState<string>(ACCENTS[0]);
  const [caption, setCaption] = useState("One more chapter");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-center rounded-xl bg-paper">
        <DoodleSticker sticker={{ id: "maker", archetype, expression, caption: caption || "…", accentColor, tilt: -4 }} elementId="maker-sticker" size={170} />
      </div>
      <input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={40}
        aria-label="Sticker caption"
        className="font-hand min-h-10 rounded-xl border-[1.5px] border-zinc-300 px-3 focus:border-ink focus:outline-none"
      />
      <div className="grid grid-cols-6 gap-1">
        {ARCHETYPES.map((a) => (
          <button key={a} type="button" aria-label={a.replace("-", " ")} aria-pressed={a === archetype} onClick={() => setArchetype(a)} className={`rounded-lg border-[1.5px] p-0.5 ${a === archetype ? "border-ink bg-sun/50" : "border-transparent hover:bg-zinc-100"}`}>
            <DoodleFace archetype={a} expression={expression} color={accentColor} className="w-full" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {EXPRESSIONS.map((e) => (
          <button key={e} type="button" aria-pressed={e === expression} onClick={() => setExpression(e)} className={`min-h-8 rounded-full border-[1.5px] px-2.5 text-xs font-medium capitalize ${e === expression ? "border-ink bg-ink text-white" : "border-zinc-300 hover:border-ink"}`}>{e}</button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        {ACCENTS.map((c, i) => (
          <button key={c} type="button" aria-label={["Yellow", "Coral", "Mint", "Purple"][i]} aria-pressed={c === accentColor} onClick={() => setAccent(c)} className={`h-8 w-8 rounded-full border-[1.5px] border-ink ${c === accentColor ? "ring-2 ring-ink ring-offset-2" : ""}`} style={{ background: c }} />
        ))}
        <button type="button" className="btn ml-auto" onClick={() => downloadStickerPng("maker-sticker", slug(caption)).catch(() => onError("Could not save that sticker."))}>
          <Download size={15} /> Save PNG
        </button>
      </div>
    </div>
  );
}

type Tab = "stickers" | "quiz" | "make";

export function StickerTrayPanel({ session, stickers, onError }: {
  session: InkChatSession | null;
  stickers: DoodleStickerData[];
  onError: (m: string) => void;
}) {
  const [tab, setTab] = useState<Tab>("stickers");
  const [zipping, setZipping] = useState(false);

  async function downloadPack() {
    setZipping(true);
    try {
      const zip = new JSZip();
      for (const [i, s] of stickers.entries()) {
        zip.file(`${i + 1}-${slug(s.caption)}.png`, (await elementToPng(`tray-${s.id}`)).split(",")[1], { base64: true });
      }
      const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }));
      saveUrl(url, "inkchat-stickers.zip");
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      console.error(e);
      onError("Could not build the sticker pack. Try saving them one by one.");
    } finally {
      setZipping(false);
    }
  }

  const tabs: [Tab, string][] = [["stickers", "Stickers"], ["quiz", "Quiz"], ["make", "Make one"]];
  return (
    <section aria-label="Stickers and quiz" className="panel flex flex-col overflow-hidden lg:h-full">
      <div className="flex border-b-[1.5px] border-ink" role="tablist">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`min-h-11 flex-1 text-sm font-semibold ${tab === id ? "bg-sun" : "hover:bg-zinc-50"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="scroll-soft flex-1 overflow-y-auto p-4" role="tabpanel">
        {tab === "make" && <StickerMaker onError={onError} />}

        {tab === "stickers" && (session ? (
          <>
            <div className="grid grid-cols-2 gap-x-1 gap-y-2">
              {stickers.map((s) => (
                <button key={s.id} type="button" title="Save as PNG" aria-label={`Save sticker: ${s.caption}`} onClick={() => downloadStickerPng(`tray-${s.id}`, slug(s.caption)).catch(() => onError("Could not save that sticker."))} className="group relative flex justify-center rounded-xl transition hover:bg-zinc-100">
                  <DoodleSticker sticker={s} elementId={`tray-${s.id}`} size={116} />
                  <Download size={15} className="absolute right-1.5 top-1.5 text-zinc-500 group-hover:text-ink" />
                </button>
              ))}
            </div>
            <button type="button" className="btn mt-3 w-full bg-mint/40" disabled={zipping} onClick={downloadPack}>
              {zipping ? <Loader2 size={15} className="animate-spin" /> : <FolderDown size={16} />} Download Pack (.ZIP)
            </button>
          </>
        ) : (
          <div className="text-center">
            <div className="grid grid-cols-3 gap-2">
              {ARCHETYPES.map((a, i) => <DoodleFace key={a} archetype={a} expression={EXPRESSIONS[i % EXPRESSIONS.length]} color={ACCENTS[i % 4]} className="w-full" />)}
            </div>
            <p className="mt-4 text-sm text-zinc-700">The big moments in your chat land here as stickers you can save.</p>
          </div>
        ))}

        {tab === "quiz" && (session ? (
          <>
            <h2 className="mb-1.5 text-sm font-semibold">Remember this</h2>
            <ul className="mb-5 flex flex-col gap-2">
              {session.takeaways.map((t, i) => (
                <li key={i} className="font-hand rounded-lg px-3 py-2 text-[15px] leading-snug" style={{ background: ACCENTS[i % 4] + "55" }}>{t}</li>
              ))}
            </ul>
            <Quiz quiz={session.quiz} />
          </>
        ) : (
          <p className="text-sm text-zinc-700">Start a chat first. You will get three takeaways and three questions about it.</p>
        ))}
      </div>
    </section>
  );
}
