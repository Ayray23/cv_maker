import { NextResponse } from "next/server";
import { inflateRawSync, inflateSync } from "node:zlib";

export const runtime = "nodejs";
export const maxDuration = 20;

function xmlText(xml: string) {
  return xml
    .replace(/<w:tab\b[^>]*\/>/g, "\t")
    .replace(/<w:br\b[^>]*\/>/g, "\n")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}

function extractDocx(buffer: Buffer) {
  // Read the ZIP central directory and extract word/document.xml without extra packages.
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65558); i--) {
    if (buffer.readUInt32LE(i) !== 0x06054b50) continue;
    const count = buffer.readUInt16LE(i + 10);
    let offset = buffer.readUInt32LE(i + 16);
    for (let n = 0; n < count && offset + 46 <= buffer.length; n++) {
      if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
      const method = buffer.readUInt16LE(offset + 10);
      const compressedSize = buffer.readUInt32LE(offset + 20);
      const nameLength = buffer.readUInt16LE(offset + 28);
      const extraLength = buffer.readUInt16LE(offset + 30);
      const commentLength = buffer.readUInt16LE(offset + 32);
      const localOffset = buffer.readUInt32LE(offset + 42);
      const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
      if (name === "word/document.xml") {
        const localNameLength = buffer.readUInt16LE(localOffset + 26);
        const localExtraLength = buffer.readUInt16LE(localOffset + 28);
        const start = localOffset + 30 + localNameLength + localExtraLength;
        const data = buffer.subarray(start, start + compressedSize);
        const xml = (method === 0 ? data : method === 8 ? inflateRawSync(data, { maxOutputLength: 5 * 1024 * 1024 }) : Buffer.alloc(0)).toString("utf8");
        if (!xml) throw new Error("This Word document uses an unsupported compression method.");
        return xmlText(xml);
      }
      offset += 46 + nameLength + extraLength + commentLength;
    }
    break;
  }
  throw new Error("Could not find readable Word document content.");
}

function decodePdfString(value: string) {
  const escapes: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", "(": "(", ")": ")", "\\": "\\" };
  return value.replace(/\\([nrtbf()\\])/g, (_, c: string) => escapes[c] ?? c)
    .replace(/\\([0-7]{1,3})/g, (_, oct: string) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\\r?\n/g, "");
}

function extractPdf(buffer: Buffer) {
  const source = buffer.toString("latin1");
  const streams: string[] = [source];
  const streamPattern = /<<(?:.|\r|\n)*?>>\s*stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match: RegExpExecArray | null;
  while ((match = streamPattern.exec(source))) {
    const dictionary = match[0].slice(0, match[0].indexOf("stream"));
    if (!/FlateDecode/.test(dictionary)) { streams.push(match[1]); continue; }
    try { streams.push(inflateSync(Buffer.from(match[1], "latin1"), { maxOutputLength: 5 * 1024 * 1024 }).toString("latin1")); } catch { /* Ignore non-text or unsupported PDF streams. */ }
  }
  const pieces: string[] = [];
  for (const stream of streams) {
    const textOperators = /\(((?:\\.|[^\\)])*)\)\s*Tj|\[((?:.|\r|\n)*?)\]\s*TJ/g;
    let op: RegExpExecArray | null;
    while ((op = textOperators.exec(stream))) {
      if (op[1] !== undefined) pieces.push(decodePdfString(op[1]));
      else {
        const strings = op[2].match(/\(((?:\\.|[^\\)])*)\)/g) ?? [];
        pieces.push(strings.map((item) => decodePdfString(item.slice(1, -1))).join(""));
      }
    }
  }
  const text = pieces.join(" ").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ").replace(/\s+/g, " ").trim();
  if (text.length < 30) throw new Error("We could not extract enough text from this PDF. It may be scanned or image-only. Try a DOCX file or paste the CV text instead.");
  return text;
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a PDF or Word document first." }, { status: 400 });
    if (file.size > 8 * 1024 * 1024) return NextResponse.json({ error: "The file is too large. Maximum size is 8 MB." }, { status: 413 });
    const name = file.name.toLowerCase();
    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";
    if (name.endsWith(".docx")) text = extractDocx(buffer);
    else if (name.endsWith(".pdf")) text = extractPdf(buffer);
    else if (name.endsWith(".txt")) text = buffer.toString("utf8");
    else return NextResponse.json({ error: "Supported formats: PDF, DOCX and TXT." }, { status: 415 });
    if (!text.trim()) return NextResponse.json({ error: "No readable text was found in this file." }, { status: 422 });
    return NextResponse.json({ text: text.slice(0, 60000), fileName: file.name, characters: text.length });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not read this document." }, { status: 422 });
  }
}
