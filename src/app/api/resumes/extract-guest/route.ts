import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { GUEST_COOKIE_NAME } from "@/lib/guest-store";

export const runtime = "nodejs";
export const maxDuration = 45;

export async function POST(request: Request) {
  const cookieStore = await cookies();
  if (cookieStore.get(GUEST_COOKIE_NAME)?.value !== "1") {
    return NextResponse.json({ error: "Start a guest session or sign in to upload a CV." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Could not read the uploaded file." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a PDF or DOCX file." }, { status: 400 });
  }
  if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) {
    return NextResponse.json({ error: "Choose a PDF or DOCX file." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "The file must be smaller than 10 MB." }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let extracted = "";

    if (file.type === "application/pdf") {
      const pdf = await getDocumentProxy(bytes);
      if (pdf.numPages > 40) {
        await pdf.loadingTask.destroy();
        throw new Error("This PDF is over 40 pages. Please upload a shorter CV.");
      }
      const result = await extractText(pdf, { mergePages: true });
      extracted = result.text;
      await pdf.loadingTask.destroy();
    } else {
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      extracted = result.value;
    }

    extracted = extracted.replace(/\r/g, "\n").replace(/[\t\u00a0 ]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    if (extracted.length < 40) {
      throw new Error("We couldn’t find readable text in this file. Try a text-based PDF or DOCX; scanned image PDFs aren’t supported yet.");
    }
    if (extracted.length > 100_000) extracted = extracted.slice(0, 100_000);

    return NextResponse.json({
      ok: true,
      fileName: file.name,
      sizeBytes: file.size,
      extractedText: extracted,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not extract CV text.";
    return NextResponse.json({ error: message }, { status: 422 });
  }
}
