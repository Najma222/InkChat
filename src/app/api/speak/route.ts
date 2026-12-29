import { NextResponse } from "next/server";
import { hasKey, sarvamJson } from "@/lib/sarvam";

export const maxDuration = 30;

const LANGS = ["en-IN", "hi-IN", "kn-IN", "ta-IN"];
const SPEAKERS = ["shubh", "rahul", "kabir", "anand", "ishita", "priya", "kavya", "ritu"];

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const text = String(body.text ?? "").trim().slice(0, 1000);
  if (!text) return NextResponse.json({ error: "Nothing to read." }, { status: 400 });
  // audioBase64: null tells the client to use the browser's own voice instead.
  if (!hasKey()) return NextResponse.json({ audioBase64: null, source: "mock" });
  try {
    const data = await sarvamJson(
      "/text-to-speech",
      {
        text,
        target_language_code: LANGS.includes(body.lang) ? body.lang : "en-IN",
        speaker: SPEAKERS.includes(body.speaker) ? body.speaker : "shubh",
        model: "bulbul:v3",
        output_audio_codec: "mp3",
      },
      25_000,
    );
    return NextResponse.json({ audioBase64: data.audios[0], source: "sarvam" });
  } catch (err) {
    console.error("speak", err);
    return NextResponse.json({ audioBase64: null, source: "mock" });
  }
}
