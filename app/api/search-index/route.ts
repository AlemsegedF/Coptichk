import { NextResponse } from "next/server";
import { books, type ReaderRecord } from "@/lib/books";
import { loadBookRecords } from "@/lib/server-data";

/**
 * Lazy global search index, built server-side from data/generated/*.json.
 * Titles + first ~200 chars per language only; Synaxarium contributes
 * titles/headings only (its full narratives stay out of the index).
 * Short keys keep the payload small: b=book, s=section, q=sequence,
 * t=display title, x=searchable text (all languages incl. 中文/Jyutping).
 */
export const dynamic = "force-static";

const SNIPPET = 200;

function clip(v: string | null | undefined, n = SNIPPET): string {
  return v ? v.replace(/\s+/g, " ").trim().slice(0, n) : "";
}

export function GET() {
  const entries: { b: string; s: string; q: number | string; t: string; x: string }[] = [];
  for (const book of books) {
    const records: ReaderRecord[] = loadBookRecords(book.slug) ?? [];
    for (const r of records) {
      const isSynaxarium = book.slug === "synaxarium";
      const titles = [r.title_en, r.title_ar, r.title_cop, r.title_zh, r.title_yue]
        .map((v) => clip(v, 160))
        .filter(Boolean);
      const bodies = isSynaxarium
        ? [clip(r.text_en, 160)] // heading line only, not the full narrative
        : [r.text_en, r.text_ar, r.text_cop, r.text_zh, r.text_yue].map((v) => clip(v));
      const x = [...titles, ...bodies, r.section_key].filter(Boolean).join(" \n ");
      if (!x) continue;
      entries.push({
        b: book.slug,
        s: r.section_key,
        q: r.sequence_index,
        t: clip(r.title_en ?? r.title_zh ?? r.text_en ?? r.title_ar ?? book.titleEn, 120),
        x,
      });
    }
  }
  return NextResponse.json(
    { generatedAt: new Date().toISOString(), count: entries.length, entries },
    { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } },
  );
}
