import { existsSync, readFileSync } from "fs";
import path from "path";
import type { ReaderRecord } from "@/lib/books";

/** Server-only helpers reading data/generated/*.json (never imported by client code). */

export function loadCounts(): Record<string, number> {
  const file = path.join(process.cwd(), "data", "generated", "index.json");
  if (existsSync(file)) {
    try {
      return JSON.parse(readFileSync(file, "utf-8")) as Record<string, number>;
    } catch {
      /* fall through */
    }
  }
  return {};
}

export function loadBookRecords(slug: string): ReaderRecord[] | null {
  const dir = path.join(process.cwd(), "data", "generated");
  const read = (file: string): ReaderRecord[] => {
    try {
      const parsed = JSON.parse(readFileSync(file, "utf-8")) as ReaderRecord[];
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  };
  // Large books may be split into <slug>.part1.json, part2, ... for hosting limits.
  const parts: ReaderRecord[] = [];
  for (let i = 1; ; i++) {
    const part = path.join(dir, `${slug}.part${i}.json`);
    if (!existsSync(part)) break;
    parts.push(...read(part));
  }
  if (parts.length > 0) return parts;
  const file = path.join(dir, `${slug}.json`);
  if (!existsSync(file)) return null;
  const parsed = read(file);
  return parsed.length > 0 ? parsed : null;
}

export interface SynaxariumEntry {
  seq: number | string;
  title: string;
  snippet: string;
}

/** Commemoration headings for one Coptic day, e.g. section "toba-23". */
export function synaxariumForSection(section: string): SynaxariumEntry[] {
  const records = loadBookRecords("synaxarium") ?? [];
  const day = records.filter((r) => r.section_key === section);
  const headings = day
    .map((r) => ({
      seq: r.sequence_index,
      title: (r.text_en ?? r.title_en ?? "").trim(),
      snippet: "",
    }))
    // Heading records are short numbered lines like "1. The Martyrdom of …";
    // full narratives are much longer. Keep the short ones as the day's list.
    .filter((e) => e.title.length > 0 && e.title.length <= 220);
  if (headings.length > 0) return headings;
  return day.slice(0, 6).map((r) => ({
    seq: r.sequence_index,
    title: (r.title_en ?? "Synaxarium").trim(),
    snippet: (r.text_en ?? "").trim().slice(0, 220),
  }));
}
