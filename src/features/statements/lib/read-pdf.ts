/**
 * Client-side PDF reading for e-statements.
 *
 * Everything here runs in the browser: the PDF file and its password never
 * leave the user's device. Only the extracted text (or rendered page images
 * for scanned PDFs) is sent to the server for AI parsing.
 */

import type { StatementSource } from "../types";

export type PasswordReason = "need" | "incorrect";

/**
 * Called when the PDF needs a password. Resolve with the password, or `null`
 * if the user cancelled.
 */
export type PasswordRequester = (reason: PasswordReason) => Promise<string | null>;

export class PdfImportCancelledError extends Error {
  constructor() {
    super("Import cancelled");
    this.name = "PdfImportCancelledError";
  }
}

export class PdfReadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfReadError";
  }
}

// Heuristics for "this PDF has no usable text layer" (scanned document)
const MIN_TEXT_CHARS_PER_PAGE = 40;
const MAX_IMAGE_PAGES = 6;
const IMAGE_MAX_WIDTH = 1400;
const IMAGE_QUALITY = 0.72;

type PdfJs = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJs> | null = null;

async function loadPdfJs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = import("pdfjs-dist").then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url
      ).toString();
      return mod;
    });
  }
  return pdfjsPromise;
}

interface TextItemLike {
  str: string;
  transform: number[];
  hasEOL?: boolean;
}

/** Rebuild readable lines from positioned text items (top-to-bottom, left-to-right). */
export function itemsToLines(items: unknown[]): string[] {
  const rows: Array<{ y: number; parts: Array<{ x: number; str: string }> }> = [];
  const Y_TOLERANCE = 3;

  for (const raw of items) {
    const item = raw as Partial<TextItemLike>;
    if (typeof item.str !== "string" || !item.transform) continue;
    if (item.str.trim() === "") continue;

    const x = item.transform[4];
    const y = item.transform[5];
    const row = rows.find((r) => Math.abs(r.y - y) <= Y_TOLERANCE);
    if (row) {
      row.parts.push({ x, str: item.str });
    } else {
      rows.push({ y, parts: [{ x, str: item.str }] });
    }
  }

  rows.sort((a, b) => b.y - a.y); // PDF y-axis grows upwards
  return rows.map((row) => {
    row.parts.sort((a, b) => a.x - b.x);
    // Use wide gaps between columns so the model can tell columns apart
    let line = "";
    let lastX = -Infinity;
    for (const part of row.parts) {
      if (line && part.x - lastX > 12) line += "   ";
      else if (line) line += " ";
      line += part.str.trim();
      lastX = part.x + part.str.length * 4; // rough end of this chunk
    }
    return line.trim();
  });
}

/**
 * Open a PDF (prompting for a password if needed) and turn it into something
 * the server can parse: text for normal PDFs, page images for scanned ones.
 */
export async function readStatementPdf(
  file: File,
  requestPassword: PasswordRequester
): Promise<StatementSource> {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());

  const loadingTask = pdfjs.getDocument({ data });
  let cancelled = false;

  loadingTask.onPassword = (
    updatePassword: (password: string) => void,
    reason: number
  ) => {
    const mapped: PasswordReason =
      reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD ? "incorrect" : "need";

    requestPassword(mapped).then((password) => {
      if (password === null) {
        cancelled = true;
        loadingTask.destroy();
        return;
      }
      updatePassword(password);
    });
  };

  let doc: Awaited<typeof loadingTask.promise>;
  try {
    doc = await loadingTask.promise;
  } catch (error) {
    if (cancelled) throw new PdfImportCancelledError();
    if (error instanceof Error && error.name === "InvalidPDFException") {
      throw new PdfReadError("This file is not a valid PDF.");
    }
    throw new PdfReadError(
      error instanceof Error ? error.message : "Could not open the PDF."
    );
  }

  try {
    const pageTexts: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pageTexts.push(itemsToLines(content.items).join("\n"));
    }

    const totalChars = pageTexts.reduce((n, t) => n + t.replace(/\s/g, "").length, 0);
    const hasTextLayer = totalChars >= MIN_TEXT_CHARS_PER_PAGE * doc.numPages;

    if (hasTextLayer) {
      return {
        kind: "text",
        text: pageTexts.map((t, i) => `--- PAGE ${i + 1} ---\n${t}`).join("\n\n"),
      };
    }

    // Scanned PDF: render pages to images for the vision model
    const images: string[] = [];
    const pageCount = Math.min(doc.numPages, MAX_IMAGE_PAGES);
    for (let i = 1; i <= pageCount; i++) {
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = Math.min(2, IMAGE_MAX_WIDTH / base.width);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new PdfReadError("Canvas is not supported in this browser.");

      await page.render({ canvas, canvasContext: context, viewport }).promise;
      images.push(canvas.toDataURL("image/jpeg", IMAGE_QUALITY).split(",")[1]);
    }

    if (images.length === 0) {
      throw new PdfReadError("The PDF has no pages to read.");
    }
    return { kind: "images", images };
  } finally {
    await loadingTask.destroy();
  }
}
