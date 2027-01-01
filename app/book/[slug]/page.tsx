import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReaderApp from "../../components/ReaderApp";
import { books, sampleRecords, type ReaderRecord } from "@/lib/books";
import { loadBookRecords } from "@/lib/server-data";

export function generateStaticParams() {
  return books.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const book = books.find((b) => b.slug === slug);
  if (!book) return {};
  return {
    title: `${book.titleEn} ${book.titleZh}`,
    description: `${book.note} Read in English, Arabic, 繁體中文 and 廣東話 side by side.`,
  };
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = books.find((b) => b.slug === slug);
  if (!book) notFound();
  const loaded = loadBookRecords(slug);
  const records: ReaderRecord[] =
    loaded ?? sampleRecords.filter((r) => r.book_slug === slug);
  return <ReaderApp bookSlug={slug} records={records} usingSamples={!loaded} />;
}
