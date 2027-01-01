import { existsSync, readFileSync } from "fs";
import path from "path";
import Link from "next/link";
import { books, services } from "@/lib/books";

function loadCounts(): Record<string, number> {
  const file = path.join(process.cwd(), "data", "generated", "index.json");
  if (existsSync(file)) {
    try { return JSON.parse(readFileSync(file, "utf-8")) as Record<string, number>; } catch { /* samples */ }
  }
  return {};
}

export default function Home() {
  const counts = loadCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const today = new Intl.DateTimeFormat("en-HK", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Hong_Kong",
  }).format(new Date());
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top"><span className="cross" aria-hidden="true">✚</span>
          <span>Coptic Reader <strong>HK</strong></span></a>
        <nav className="quickNav" aria-label="Main">
          <a href="#library">Library</a><a href="#today">Today</a><a href="#church">Church Info</a>
        </nav>
      </header>
      <section className="hero" id="top">
        <p className="eyebrow">{today} · Hong Kong</p>
        <h1>Coptic Reader for Hong Kong</h1>
        <p className="heroText">Free English / Arabic / 繁體中文 / 廣東話 parallel reading for the Coptic church in Hong Kong — Agpeya, Liturgy, Psalmody, Synaxarium and the services of the Church. Languages are shown aligned side by side; you choose which to display.</p>
        {total > 0 && <p className="heroText">{total.toLocaleString()} entries loaded from the church workbooks.</p>}
      </section>
      <section className="section" id="today" aria-labelledby="today-title">
        <div className="sectionHead"><h2 id="today-title">Today / Katameros</h2></div>
        <article className="card wide">
          <p className="meta">Daily readings — coming next</p>
          <h3>Katameros placeholder</h3>
          <p>Daily readings and Bible text were not in the supplied workbooks, so they are not invented here. Per the App Comments, Bible text must match the Coptic Reader App source — that source still needs to be supplied/confirmed. The Synaxarium book below already holds the daily commemorations by Coptic day/month.</p>
          <Link href="/book/synaxarium"><button type="button">Open Synaxarium</button></Link>
        </article>
      </section>
      <section className="section" id="library" aria-labelledby="library-title">
        <div className="sectionHead"><h2 id="library-title">Library — {books.length} books</h2><span>{books.length}</span></div>
        <div className="grid booksGrid">
          {books.map((b) => (
            <article key={b.slug} className="card bookCard">
              <p className="meta">{b.sourceFile}{counts[b.slug] ? ` · ${counts[b.slug].toLocaleString()} entries` : " · sample only"}</p>
              <h3>{b.titleEn} <span lang="ar" dir="rtl" className="arabicTitle">{b.titleAr}</span> <span lang="zh-Hant" className="chineseTitle">{b.titleZh}</span></h3>
              <p>{b.note}</p>
              <Link href={`/book/${b.slug}`}><button type="button">Open {b.titleEn}</button></Link>
            </article>
          ))}
        </div>
      </section>
      <section id="church" className="section church" aria-labelledby="church-title">
        <div className="sectionHead"><h2 id="church-title">Church Info</h2></div>
        <p className="churchIntro">Placeholder church information. Replace with confirmed church name, address, contact details and service times before public launch.</p>
        <div className="grid">
          {services.map((s) => (
            <article key={s.name} className="card service">
              <p className="meta">{s.time}</p><h3>{s.name}</h3><p>{s.note}</p>
            </article>
          ))}
        </div>
      </section>
      <footer><p>Coptic Reader HK — free for church members. Texts, dates and service times require church confirmation and permission check before public launch.</p></footer>
    </main>
  );
}
