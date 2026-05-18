import { NextRequest, NextResponse } from "next/server";

// ── Constants ─────────────────────────────────────────────────────────────────
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
};

// ── Route Handler ─────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No file uploaded. Please select a PDF, DOCX, or TXT file." },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 5MB.` },
        { status: 400 }
      );
    }

    // Validate file type
    const fileType = ALLOWED_TYPES[file.type];
    if (!fileType) {
      // Fallback: check by extension
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (!ext || !["pdf", "docx", "txt"].includes(ext)) {
        return NextResponse.json(
          { error: `Unsupported file type "${file.type || file.name}". Use PDF, DOCX, or TXT.` },
          { status: 400 }
        );
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = fileType || file.name.split(".").pop()?.toLowerCase() || "";

    let text = "";

    // ── PDF Parsing ─────────────────────────────────────────────────────────
    if (ext === "pdf") {
      try {
        // pdf-parse v2 uses a class-based API
        const { PDFParse } = await import("pdf-parse");
        const parser = new PDFParse({
          data: new Uint8Array(buffer),
          verbosity: 0,
        });
        const result = await parser.getText();
        text = result.text;
      } catch (parseErr) {
        console.error("[parse-file] PDF parse error:", parseErr);
        return NextResponse.json(
          { error: "Could not read this PDF. It may be scanned/image-based or corrupted." },
          { status: 422 }
        );
      }
    }

    // ── DOCX Parsing ────────────────────────────────────────────────────────
    else if (ext === "docx") {
      try {
        const mammoth = await import("mammoth");
        const result = await mammoth.extractRawText({ buffer });
        text = result.value;
      } catch (parseErr) {
        console.error("[parse-file] DOCX parse error:", parseErr);
        return NextResponse.json(
          { error: "Could not read this DOCX file. It may be corrupted or password-protected." },
          { status: 422 }
        );
      }
    }

    // ── TXT Parsing ─────────────────────────────────────────────────────────
    else if (ext === "txt") {
      text = buffer.toString("utf-8");
    }

    // ── Post-processing ─────────────────────────────────────────────────────
    // Clean up extracted text: collapse excess whitespace, trim
    text = text
      .replace(/\r\n/g, "\n")        // normalize line endings
      .replace(/\n{3,}/g, "\n\n")    // collapse 3+ newlines → 2
      .replace(/[ \t]{2,}/g, " ")    // collapse multi spaces
      .trim();

    if (!text || text.length < 20) {
      return NextResponse.json(
        { error: "The file appears to be empty or contains too little text to generate a study plan." },
        { status: 422 }
      );
    }

    // Cap text to ~8000 chars to stay within LLM context window
    const MAX_CHARS = 8000;
    const truncated = text.length > MAX_CHARS;
    if (truncated) {
      text = text.slice(0, MAX_CHARS);
    }

    return NextResponse.json({
      text,
      fileName: file.name,
      fileType: ext,
      charCount: text.length,
      truncated,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error processing file";
    console.error("[parse-file] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
