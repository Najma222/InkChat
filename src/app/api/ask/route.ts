import { NextResponse } from "next/server";
import { chatText, hasKey, parseScript, STICKER_RULES, toSticker } from "@/lib/sarvam";
import { READER_ID, type ChatMessage, type Character, type LanguageCode } from "@/types/inkchat";

export const maxDuration = 60;

const LANG: Record<LanguageCode, string> = {
  "en-IN": "English",
  "hi-IN": "simple conversational Hindi in Devanagari script",
  "kn-IN": "simple conversational Kannada in Kannada script",
  "ta-IN": "simple conversational Tamil in Tamil script",
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const question = String(body.question ?? "").trim().slice(0, 500);
  const cast: Character[] = Array.isArray(body.characters) ? body.characters : [];
  const history: ChatMessage[] = Array.isArray(body.messages) ? body.messages : [];
  const lang: LanguageCode = body.lang in LANG ? body.lang : "en-IN";
  if (!question || !cast.length) return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
  if (!hasKey()) return NextResponse.json({ error: "The cast needs a Sarvam API key to reply." }, { status: 503 });

  const replyable = cast.filter((c) => c.id !== READER_ID);
  try {
    const raw = await chatText(
      `You voice the characters in a group chat about something the reader is reading. The reader asks a question and the characters reply, in character, funny and correct.

Characters:
${replyable.map((c) => `${c.id} = ${c.name} (${c.role})`).join("\n")}

Reply in exactly this format, one item per line:
<character id>: <message>
<another character id>: <message>
STICKER: <mascot> | <expression> | <caption>

Rules:
- 2 or 3 messages from different characters, each one line under 220 characters.
- Really answer the question, using the source. If the source does not cover it, say so and then help with what is generally known.
- Exactly one STICKER line. ${STICKER_RULES}
- Write the messages and the caption in ${LANG[lang]}. Keep the character ids, STICKER, mascot and expression in English exactly as given.`,
      `SOURCE:\n"""\n${String(body.source ?? "").slice(0, 12_000)}\n"""\n\nCHAT SO FAR:\n${history
        .slice(-24)
        .map((m) => `${m.senderId}: ${m.text}`)
        .join("\n")}\n\nThe reader now asks: ${question}`,
      "none",
      25_000,
    );
    const stamp = Date.now();
    const ids = new Map(replyable.flatMap((c) => [[c.name.toLowerCase(), c.id], [c.id, c.id]]));
    const messages: ChatMessage[] = parseScript(raw)
      .lines.filter((l) => ids.has(l.senderId))
      .slice(0, 3)
      .map((l, i) => ({
        id: `r${stamp}-${i}`,
        senderId: ids.get(l.senderId)!,
        text: l.text,
        lang,
        sticker: toSticker(l.sticker, `rs${stamp}-${i}`, (stamp + i) % 12),
      }));
    if (!messages.length) throw new Error("Empty reply");
    return NextResponse.json({ messages });
  } catch (err) {
    console.error("ask", err);
    return NextResponse.json({ error: "The cast went quiet. Try asking again." }, { status: 502 });
  }
}
