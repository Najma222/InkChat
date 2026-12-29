# InkChat

**Your book, as a group chat.** Built for the Sarvam Year-End Hackathon, Resolution 01: Read More Books.

Dense chapters are easy to put down. Group chats are not. InkChat takes a story, textbook page, history notes or an article and turns it into a chat where the characters, or the concepts themselves, explain it to each other. The big moments drop in as doodle stickers you can keep.

## What it does

- **Any reading, five modes:** story, textbook, non-fiction, history and article. Each one casts the chat differently.
- **Photo or PDF input:** snap a textbook page and it becomes text you can edit.
- **Ask the group:** still confused? Ask, and the characters answer from your source.
- **Four languages:** English, Hindi, Kannada and Tamil for messages, stickers, takeaways and the quiz.
- **Read aloud:** each character has their own voice. Play one message or the whole chat.
- **Doodle stickers:** 12 original mascots with 5 expressions, drawn in SVG code. Save one as PNG, take the pack as a ZIP, or make your own.
- **Quiz:** three takeaways and three questions to check it stuck.

## Sarvam products used

| Feature | Sarvam product | Route |
| --- | --- | --- |
| Writing the chat, stickers and quiz | Sarvam 105B | `/api/generate-plotchat` |
| Answering reader questions | Sarvam 105B | `/api/ask` |
| Reading photos and PDFs | Sarvam Vision (Document AI) | `/api/ocr-page` |
| Translation | Mayura v1 | `/api/translate` |
| Character voices | Bulbul v3 | `/api/speak` |

The API key is only used on the server. If Sarvam cannot be reached, the app says so and falls back: a ready-made sample chat, English text, or the browser's own voice.

## Run it

You need Node 20.9 or newer and a key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/Najma222/InkChat.git
cd InkChat
npm install
echo "SARVAM_API_KEY=your_key_here" > .env.local
npm run dev
```

Open http://localhost:3000. The four samples work without a key.

## Limits

- One chat covers up to 24,000 characters of text.
- Uploads: PDF, JPG, PNG or TXT. PDFs up to 4 MB and 20 pages.
- AI can make mistakes. Check important facts against your book.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4, lucide-react, html-to-image and JSZip.
