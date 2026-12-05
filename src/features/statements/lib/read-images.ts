/**
 * Client-side image reading for "Import with AI" (screenshots, photos).
 * Images are downscaled and re-encoded as JPEG in the browser so the payload
 * stays well under the server action body limit (4MB).
 */

import type { StatementSource } from "../types";

export const MAX_IMPORT_IMAGES = 6;

// Base64 characters budget for all images together (server action limit is 4MB)
const MAX_TOTAL_BASE64_CHARS = 3_400_000;

// Progressively smaller settings, used only if the first pass is too large
const PASSES = [
  { maxWidth: 1400, quality: 0.72 },
  { maxWidth: 1200, quality: 0.6 },
  { maxWidth: 1000, quality: 0.5 },
];

function compressImage(file: File, maxWidth: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas is not supported in this browser."));
      // White background so transparent PNG screenshots do not turn black as JPEG
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality).split(",")[1]);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not read image "${file.name}".`));
    };
    img.src = url;
  });
}

export async function readStatementImages(files: File[]): Promise<StatementSource> {
  if (files.length === 0) throw new Error("No images selected.");
  if (files.length > MAX_IMPORT_IMAGES) {
    throw new Error(`Please select at most ${MAX_IMPORT_IMAGES} images.`);
  }

  for (const pass of PASSES) {
    const images: string[] = [];
    for (const file of files) {
      images.push(await compressImage(file, pass.maxWidth, pass.quality));
    }
    const total = images.reduce((n, i) => n + i.length, 0);
    if (total <= MAX_TOTAL_BASE64_CHARS) {
      return { kind: "images", images };
    }
  }

  throw new Error("The images are too large. Try fewer or smaller images.");
}
