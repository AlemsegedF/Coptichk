import Link from "next/link";
import { books } from "@/lib/books";

const GLYPHS: Record<string, string> = {
  agpeya: "☀", liturgy: "✚", psalmody: "♪", synaxarium: "☩", unction: "✦",
  baptism: "≈", engagement: "○", wedding: "♡", funeral: "✝",
  "home-blessings": "⌂", "bathing-prayer": "✧",
};

export default function BookGrid({ counts }: { counts: Record<string, number> }) {
  return (
    <div className="grid booksGrid">
      {books.map((b) => (
        <article key={b.slug} className="card bookCard">
          <div className="bookCardTop">
            <span className="bookGlyph" aria-hidden="true">{GLYPHS[b.slug] ?? "✚"}</span>
            <p className="meta">
              {counts[b.slug] ? `${counts[b.slug].toLocaleString()} entries` : "Coming soon"}
            </p>
          </div>
          <h3>
            {b.titleEn}{" "}
            <span lang="zh-Hant" className="chineseTitle">{b.titleZh}</span>
          </h3>
          <p lang="ar" dir="rtl" className="arabicTitle">{b.titleAr}</p>
          <p>{b.note}</p>
          <Link className="btn" href={`/book/${b.slug}`} aria-label={`Open ${b.titleEn} ${b.titleZh}`}>
            Open book →
          </Link>
        </article>
      ))}
    </div>
  );
}
