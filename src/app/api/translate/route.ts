import { NextResponse } from "next/server";
import { hasKey, sarvamJson } from "@/lib/sarvam";

export const maxDuration = 60;

const TARGETS = ["hi-IN", "kn-IN", "ta-IN"];
const LIMIT = 900; // Mayura accepts 1000 characters per request.

const translate = async (input: string, target: string): Promise<string> =>
  (
    await sarvamJson(
      "/translate",
      {
        input,
        source_language_code: "en-IN",
        target_language_code: target,
        model: "mayura:v1",
        mode: "classic-colloquial",
      },
      20_000,
    )
  ).translated_text;

/** Send several lines in one request; if the lines do not come back one to one, redo them singly. */
async function translateBatch(lines: string[], target: string): Promise<string[]> {
  if (lines.length > 1) {
    const out = (await translate(lines.join("\n"), target)).split("\n").map((l) => l.trim()).filter(Boolean);
    if (out.length === lines.length) return out;
  }
  return Promise.all(lines.map((l) => translate(l, target)));
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const texts: string[] = (Array.isArray(body.texts) ? body.texts : [])
    .slice(0, 80)
    .map((t: unknown) => String(t).replace(/\s+/g, " ").trim().slice(0, LIMIT) || "-");
  if (!TARGETS.includes(body.target) || !texts.length) {
    return NextResponse.json({ error: "Nothing to translate." }, { status: 400 });
  }
  if (!hasKey()) return NextResponse.json({ translations: texts, source: "mock" });

  const batches: string[][] = [];
  let size = 0;
  for (const t of texts) {
    if (!batches.length || size + t.length + 1 > LIMIT) {
      batches.push([]);
      size = 0;
    }
    batches[batches.length - 1].push(t);
    size += t.length + 1;
  }
  try {
    const done = await Promise.all(batches.map((b) => translateBatch(b, body.target)));
    return NextResponse.json({ translations: done.flat(), source: "sarvam" });
  } catch (err) {
    console.error("translate", err);
    return NextResponse.json({ translations: texts, source: "mock" });
  }
}
