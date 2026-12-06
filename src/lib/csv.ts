export type CsvValue = string | number | Date | null | undefined;

function escapeCsv(value: CsvValue) {
  const raw = value instanceof Date ? value.toISOString() : String(value ?? "");
  const safe = /^[\s]*[=+@-]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function toCsv(rows: Array<Record<string, CsvValue>>, columns?: string[]) {
  const keys = columns ?? Object.keys(rows[0] ?? {});
  if (keys.length === 0) return "";
  return [keys.map(escapeCsv).join(","), ...rows.map((row) => keys.map((key) => escapeCsv(row[key])).join(","))].join("\r\n");
}

export function downloadCsv(filename: string, content: string) {
  if (typeof window === "undefined") return;
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
