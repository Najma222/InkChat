import "server-only";
import {
  ACCENTS,
  ARCHETYPES,
  EXPRESSIONS,
  type DoodleStickerData,
  type StickerArchetype,
  type StickerExpression,
} from "@/types/inkchat";

const BASE = "https://api.sarvam.ai";

export const hasKey = () => Boolean(process.env.SARVAM_API_KEY);

export async function sarvam(path: string, init: RequestInit = {}, timeoutMs = 45_000) {
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "api-subscription-key": process.env.SARVAM_API_KEY ?? "", ...init.headers },
    signal: AbortSignal.timeout(timeoutMs),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Sarvam ${path} ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res;
}

export const sarvamJson = async (path: string, body: unknown, timeoutMs?: number) =>
  (
    await sarvam(
      path,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
      timeoutMs,
    )
  ).json();

/**
 * Ask Sarvam 105B to write a script. Plain text gives far better dialogue than forced JSON,
 * and parseScript below turns it into strict data.
 * "low" thinks first (about 20 s, best writing); "none" answers in 2 to 3 s.
 */
export async function chatText(system: string, user: string, effort: "low" | "none", timeoutMs: number): Promise<string> {
  const data = await sarvamJson(
    "/v2/chat/completions",
    {
      model: "sarvam-105b",
      max_tokens: effort === "low" ? 16_000 : 3_000,
      temperature: 0.7,
      reasoning_effort: effort,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    },
    timeoutMs,
  );
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty completion");
  return text;
}

export interface Script {
  title: string;
  cast: string[][];
  lines: { senderId: string; text: string; sticker?: string[] }[];
  takeaways: string[];
  quiz: string[][];
}

const clean = (t: string) => t.replace(/\*\*|__|`/g, "").trim();

/** Reads the line format described in the prompts. Unknown lines are ignored. */
export function parseScript(raw: string): Script {
  const out: Script = { title: "", cast: [], lines: [], takeaways: [], quiz: [] };
  const cells = (t: string) => t.split("|").map((c) => c.trim());
  for (const row of raw.split("\n")) {
    const m = clean(row).match(/^[-*\s]*([^:|]{1,40}):\s*(.+)$/);
    if (!m) continue;
    const [, key, value] = m;
    const k = key.trim().toUpperCase();
    if (k === "TITLE") out.title = value;
    else if (k === "CAST") out.cast.push(cells(value));
    else if (k === "TAKEAWAY") out.takeaways.push(value);
    else if (k === "QUIZ") out.quiz.push(cells(value));
    else if (k === "STICKER") {
      const last = out.lines.at(-1);
      if (last) last.sticker = cells(value);
    } else out.lines.push({ senderId: key.trim().toLowerCase(), text: value });
  }
  return out;
}

/** Turn "mascot | expression | caption" into a sticker, avoiding mascots already used in this chat. */
export function toSticker(raw: string[] | undefined, id: string, n: number, used = new Set<string>()): DoodleStickerData | undefined {
  const caption = raw?.at(-1);
  if (!raw || raw.length < 3 || !caption) return undefined;
  let archetype = raw[0] as StickerArchetype;
  if (!ARCHETYPES.includes(archetype) || used.has(archetype)) {
    archetype = ARCHETYPES.find((a, i) => i >= n && !used.has(a)) ?? ARCHETYPES[n % ARCHETYPES.length];
  }
  used.add(archetype);
  const expression = EXPRESSIONS.includes(raw[1] as StickerExpression) ? (raw[1] as StickerExpression) : EXPRESSIONS[n % EXPRESSIONS.length];
  return { id, archetype, expression, caption: caption.slice(0, 48), accentColor: ACCENTS[n % ACCENTS.length], tilt: [-6, 5, -3, 7, -5, 4][n % 6] };
}

export const STICKER_RULES = `Mascots: ${ARCHETYPES.join(", ")}. Expressions: ${EXPRESSIONS.join(", ")}. Vary the mascots and the expressions, and match them to the moment. Captions are 2 to 5 punchy words.`;
