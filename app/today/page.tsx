import type { Metadata } from "next";
import Link from "next/link";
import { COPTIC_MONTHS, copticTodayHongKong } from "@/lib/coptic-date";
import { synaxariumForSection } from "@/lib/server-data";
import VerseOfDay from "../components/VerseOfDay";

export const metadata: Metadata = { title: "Today 今日 — Coptic date & Synaxarium" };
export const revalidate = 1800;

export default function TodayPage() {
  const coptic = copticTodayHongKong();
  const entries = synaxariumForSection(coptic.synaxariumSection);
  const monthMeta = COPTIC_MONTHS[coptic.month - 1];
  const gregorian = new Intl.DateTimeFormat("en-HK", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Hong_Kong",
  }).format(new Date());
  const gregorianZh = new Intl.DateTimeFormat("zh-Hant-HK", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Hong_Kong",
  }).format(new Date());

  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Today 今日</h1>
        <span>{coptic.label}</span>
      </div>

      <article className="card wide todayCard">
        <p className="meta">Coptic date · Asia/Hong_Kong</p>
        <h2 className="todayBig">
          {coptic.day} {coptic.monthName} {coptic.year} <span className="heroGold">AM</span>
        </h2>
        <p>
          <span lang="ar" dir="rtl">{coptic.day} {monthMeta.arabic} {coptic.year}</span>
          {" · "}{gregorian} · <span lang="zh-Hant">{gregorianZh}</span>
        </p>
        <p>
          The Coptic year (Anno Martyrum) begins on 1 Tout — 11 September in most
          years (12 September before a Gregorian leap year). Each month has 30 days,
          plus the short month of Nasie.
        </p>
        <div className="heroActions">
          <Link className="btn" href={`/book/synaxarium?section=${coptic.synaxariumSection}`}>
            Read today&apos;s Synaxarium 聖人曆 →
          </Link>
          <Link className="btn btnOutline" href="/book/agpeya">Agpeya 時辰祈禱書</Link>
        </div>
      </article>

      <VerseOfDay />

      <section aria-labelledby="commemorations-title">
        <div className="sectionHead">
          <h2 id="commemorations-title">Commemorations</h2>
          <span>{entries.length}</span>
        </div>
        {entries.length > 0 ? (
          <div className="grid">
            {entries.map((e) => (
              <article key={String(e.seq)} className="card">
                <p className="meta">{coptic.day} {coptic.monthName}</p>
                <h3>{e.title}</h3>
                {e.snippet && <p>{e.snippet}…</p>}
                <Link className="btn"
                  href={`/book/synaxarium?section=${coptic.synaxariumSection}#rec-${coptic.synaxariumSection}-${e.seq}`}>
                  Read →
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <article className="card wide emptyState"><p className="emptyGlyph" aria-hidden="true">☩</p><h3>Commemorations for this day are being prepared</h3><p>Please open the Synaxarium to read this Coptic day in full.</p><Link className="btn" href={`/book/synaxarium?section=${coptic.synaxariumSection}`}>Open Synaxarium →</Link></article>
        )}
      </section>

      <article className="card wide">
        <p className="meta">Katameros · Daily readings · Bible 聖經</p>
        <p><span className="sourceBadge">Coming soon 即將推出</span></p>
        <h3>Daily Readings — coming soon 每日讀經即將推出</h3>
        <p>
          The Katameros daily readings are being prepared with the church so they
          match the Coptic Reader. Until they arrive, today&apos;s Synaxarium
          commemorations above and the Verse of the Day are here for your prayer.
        </p>
        <div className="heroActions">
          <Link className="btn btnOutline" href="/short-prayers">Short Prayers 短禱文</Link>
          <Link className="btn btnOutline" href="/pascha">Pascha &amp; Holy Week 聖週</Link>
          <Link className="btn btnOutline" href="/quiz">Bible Quiz 聖經問答</Link>
        </div>
      </article>
    </main>
  );
}
