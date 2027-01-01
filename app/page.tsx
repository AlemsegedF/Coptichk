import Link from "next/link";
import { books } from "@/lib/books";
import { church, translationNote } from "@/lib/church";
import { copticTodayHongKong } from "@/lib/coptic-date";
import { loadCounts, synaxariumForSection } from "@/lib/server-data";
import BookGrid from "./components/BookGrid";
import HomeClient from "./components/HomeClient";
import ApkDownload from "./components/ApkDownload";
import ContactFather from "./components/ContactFather";
import VerseOfDay from "./components/VerseOfDay";

export const revalidate = 3600;

export default function Home() {
  const counts = loadCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const coptic = copticTodayHongKong();
  const todayEntries = synaxariumForSection(coptic.synaxariumSection);
  const gregorian = new Intl.DateTimeFormat("en-HK", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Hong_Kong",
  }).format(new Date());

  return (
    <main>
      <section className="hero" id="top">
        <div className="heroInner">
          <p className="eyebrow">{gregorian} · Hong Kong 香港</p>
          <h1>
            YESU <span className="heroGold" lang="zh-Hant">耶穌</span>
          </h1>
          <p className="heroChurch">St. Mark &amp; St. Thomas Coptic Orthodox Church – Hong Kong</p>
          <p className="heroChurch" lang="zh-Hant">{church.name} · {church.nameZh}</p>
          <p className="heroText">{church.tagline}</p>
          <div className="heroActions">
            <Link className="btn btnGold" href="/today">☀ Today · {coptic.label}</Link>
            <Link className="btn btnGhost" href="/book/agpeya">Open Agpeya 時辰祈禱書</Link>
            <Link className="btn btnGhost" href="/search">⌕ Search 搜尋</Link>
          </div>
          {total > 0 && (
            <p className="heroMeta">
              {books.length} books · {total.toLocaleString()} entries loaded from the church workbooks.
              Works offline after your first visit — add it to your home screen.
            </p>
          )}
        </div>
      </section>

      <section className="section"><ContactFather /></section>
      <section className="section"><ApkDownload /></section>
      <HomeClient />

      <section className="section" id="verse" aria-label="Verse of the Day">
        <VerseOfDay />
      </section>

      <section className="section" id="more" aria-labelledby="more-title">
        <div className="sectionHead">
          <h2 id="more-title">Pray &amp; learn 祈禱與學習</h2>
        </div>
        <div className="grid">
          <article className="card">
            <p className="meta">Agpeya · a few minutes</p>
            <h3>Short Prayers <span lang="zh-Hant" className="chineseTitle">短禱文</span></h3>
            <p>Short prayers for morning, through the day, evening and night, drawn from the Agpeya.</p>
            <Link className="btn" href="/short-prayers">Pray →</Link>
          </article>
          <article className="card">
            <p className="meta">Holy Week · source needed</p>
            <h3>Pascha <span lang="zh-Hant" className="chineseTitle">逾越節與聖週</span></h3>
            <p>Holy Week prayers will appear here once the church supplies the Pascha source.</p>
            <Link className="btn btnOutline" href="/pascha">See the days →</Link>
          </article>
          <article className="card">
            <p className="meta">5 questions</p>
            <h3>Bible Quiz <span lang="zh-Hant" className="chineseTitle">聖經問答</span></h3>
            <p>Five short questions from the Verse of the Day collection.</p>
            <Link className="btn btnOutline" href="/quiz">Start quiz →</Link>
          </article>
        </div>
      </section>

      <section className="section" id="today" aria-labelledby="today-title">
        <div className="sectionHead">
          <h2 id="today-title">Today 今日</h2>
          <span>{coptic.label}</span>
        </div>
        <article className="card wide todayCard">
          <p className="meta">Coptic calendar · Synaxarium 聖人曆</p>
          <h3>{coptic.day} {coptic.monthName} {coptic.year} AM</h3>
          {todayEntries.length > 0 ? (
            <ul className="todayList">
              {todayEntries.slice(0, 5).map((e) => (
                <li key={String(e.seq)}>
                  <Link href={`/book/synaxarium?section=${coptic.synaxariumSection}#rec-${coptic.synaxariumSection}-${e.seq}`}>
                    {e.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>No Synaxarium heading found for this Coptic day in the imported data.</p>
          )}
          <p className="draftNote">
            Daily Katameros readings and Bible text were not in the supplied workbooks, so they
            are not invented here — that source still needs to be supplied/confirmed by the church.
          </p>
          <div className="heroActions">
            <Link className="btn" href={`/book/synaxarium?section=${coptic.synaxariumSection}`}>
              Read today&apos;s Synaxarium →
            </Link>
            <Link className="btn btnOutline" href="/today">Today page</Link>
          </div>
        </article>
      </section>

      <section className="section" id="library" aria-labelledby="library-title">
        <div className="sectionHead">
          <h2 id="library-title">Library 圖書館</h2>
          <span>{books.length} books</span>
        </div>
        <BookGrid counts={counts} />
      </section>

      <section className="section" id="church" aria-labelledby="church-title">
        <div className="sectionHead">
          <h2 id="church-title">Church 教會</h2>
          <Link className="textLink" href="/church">Church page →</Link>
        </div>
        <article className="card wide">
          <h3>{church.name} <span lang="zh-Hant" className="chineseTitle">{church.nameZh}</span></h3>
          <p lang="ar" dir="rtl" className="arabicTitle">{church.nameAr}</p>
          <p>{church.address}</p>
          <div className="grid">
            {church.serviceTimes.map((s) => (
              <article key={s.name} className="card service">
                <p className="meta">{s.time}</p>
                <h3>{s.name}</h3>
                {s.note && <p>{s.note}</p>}
              </article>
            ))}
          </div>
          <p className="draftNote" role="note">{translationNote}</p>
        </article>
      </section>
    </main>
  );
}
