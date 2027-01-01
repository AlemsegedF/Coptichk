import type { Metadata } from "next";
import { books } from "@/lib/books";
import { loadCounts } from "@/lib/server-data";
import Link from "next/link";
import BookGrid from "../components/BookGrid";

export const metadata: Metadata = { title: "Books 圖書館" };

export default function BooksPage() {
  const counts = loadCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Library 圖書館</h1>
        <span>{books.length} books · {total.toLocaleString()} entries</span>
      </div>
      <p className="churchIntro">
        Every book reads in parallel columns — pick any two of English, Arabic,
        繁體中文, 廣東話 (Jyutping) and Coptic where the source book has them.
        中文 / 廣東話 are draft AI translations pending church review.
      </p>
      <BookGrid counts={counts} />
      <section aria-labelledby="more-books-title">
        <div className="sectionHead">
          <h2 id="more-books-title">More 祈禱與學習</h2>
        </div>
        <div className="grid">
          <article className="card">
            <p className="meta">From the Agpeya</p>
            <h3>Short Prayers <span lang="zh-Hant" className="chineseTitle">短禱文</span></h3>
            <p>Curated short prayers for each part of the day, linking into the Agpeya.</p>
            <Link className="btn" href="/short-prayers">Pray →</Link>
          </article>
          <article className="card">
            <p className="meta">Holy Week</p>
            <h3>Pascha <span lang="zh-Hant" className="chineseTitle">逾越節與聖週</span></h3>
            <p><span className="sourceBadge">Source needed 待教會提供</span></p>
            <p>Holy Week texts will be added once the church supplies the Pascha source.</p>
            <Link className="btn btnOutline" href="/pascha">See the days →</Link>
          </article>
          <article className="card">
            <p className="meta">Daily readings</p>
            <h3>Bible / Katameros <span lang="zh-Hant" className="chineseTitle">聖經 / 每日讀經</span></h3>
            <p><span className="sourceBadge">Source needed 待教會提供</span></p>
            <p>Bible text and daily Katameros readings were not in the supplied workbooks and must match the Coptic Reader source — that source still needs to be supplied/confirmed by the church.</p>
            <Link className="btn btnOutline" href="/today">Today 今日 →</Link>
          </article>
        </div>
      </section>
    </main>
  );
}
