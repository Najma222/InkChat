import JSZip from "jszip";
import { NextResponse } from "next/server";
import { hasKey, sarvam } from "@/lib/sarvam";

export const maxDuration = 60;

const TYPES = ["application/pdf", "image/png", "image/jpeg"];

const clean = (md: string) =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export async function POST(req: Request) {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a photo or PDF first." }, { status: 400 });
  if (!TYPES.includes(file.type)) return NextResponse.json({ error: "Use a PDF, JPG or PNG." }, { status: 415 });
  if (!hasKey()) {
    return NextResponse.json({ error: "Page scanning needs a Sarvam API key. You can paste the text instead." }, { status: 503 });
  }

  try {
    const form = new FormData();
    form.append("file", file, file.name);
    form.append("language", "en-IN");
    form.append("output_format", "md");
    const { job_id } = await (await sarvam("/doc-ai/v1/job/parse", { method: "POST", body: form })).json();

    const deadline = Date.now() + 48_000;
    let status = "pending";
    while (!["completed", "partially_completed", "failed", "rejected"].includes(status)) {
      if (Date.now() > deadline) {
        return NextResponse.json({ error: "That file is taking too long. Try fewer pages." }, { status: 504 });
      }
      await new Promise((r) => setTimeout(r, 2000));
      ({ status } = await (await sarvam(`/doc-ai/v1/job/${job_id}/status`)).json());
    }
    if (status === "failed" || status === "rejected") throw new Error(`Job ${status}`);

    const { url } = await (await sarvam(`/doc-ai/v1/job/${job_id}/download-url`)).json();
    const zip = await JSZip.loadAsync(await (await fetch(url)).arrayBuffer());
    const pages = zip.file(/\.md$/i).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const text = clean((await Promise.all(pages.map((p) => p.async("string")))).join("\n\n"));
    if (!text) return NextResponse.json({ error: "No readable text found on that page." }, { status: 422 });
    return NextResponse.json({ text, source: "sarvam" });
  } catch (err) {
    console.error("ocr-page", err);
    return NextResponse.json({ error: "Could not read that file. Try another photo, or paste the text." }, { status: 502 });
  }
}
