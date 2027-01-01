import { existsSync, readFileSync } from "fs";
import path from "path";
import { notFound } from "next/navigation";
import ReaderApp from "../../components/ReaderApp";
import { books, sampleRecords, type ReaderRecord } from "@/lib/books";

export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = books.find((b) => b.slug === slug);
  if (!book) notFound();
  const file = path.join(process.cwd(), "data", "generated", `${slug}.json`);
  let records: ReaderRecord[] = sampleRecords.filter((r) => r.book_slug === slug);
  let usingSamples = true;
  if (existsSync(file)) {
    try {
      const parsed = JSON.parse(readFileSync(file, "utf-8")) as ReaderRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) { records = parsed; usingSamples = false; }
    } catch { /* fall back to samples */ }
  }
  return <ReaderApp bookSlug={slug} records={records} usingSamples={usingSamples} />;
}
