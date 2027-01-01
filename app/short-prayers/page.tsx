import type { Metadata } from "next";
import Link from "next/link";
import { sectionLabel } from "@/lib/books";
import { loadBookRecords } from "@/lib/server-data";
import { agpeyaHours, shortPrayerGroups, type ShortPrayerRef } from "@/lib/short-prayers";

export const metadata: Metadata = { title: "Short Prayers 短禱文" };
export const revalidate = 3600;

const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** Find the shortest matching Agpeya record for a curated reference. */
function resolve(ref: ShortPrayerRef) {
  const records = loadBookRecords("agpeya") ?? [];
  const matches = records.filter(
    (r) =>
      r.section_key === ref.section &&
      norm(r.title_en ?? "").includes(norm(ref.titleMatch)) &&
      (r.text_en ?? "").trim().length > 0,
  );
  if (matches.length === 0) return null;
  return matches.reduce((a, b) =>
    (a.text_en ?? "").length <= (b.text_en ?? "").length ? a : b,
  );
}

export default function ShortPrayersPage() {
  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Short Prayers <span lang="zh-Hant">短禱文</span></h1>
        <span>Agpeya 時辰祈禱書</span>
      </div>
      <p className="churchIntro">
        A few minutes of prayer, drawn from the Agpeya (Book of Hours). Each
        prayer opens in the reader in English / Arabic / 中文 / 廣東話, where
        you can bookmark it or copy/share it. 中文 / 廣東話 are draft
        translations pending church review.
      </p>

      {shortPrayerGroups.map((group) => {
        const resolved = group.prayers
          .map((ref) => ({ ref, record: resolve(ref) }))
          .filter((x) => x.record !== null);
        if (resolved.length === 0) return null;
        return (
          <section key={group.title} aria-labelledby={`sp-${group.title}`}>
            <div className="sectionHead">
              <h2 id={`sp-${group.title}`}>
                {group.title} <span lang="zh-Hant" className="chineseTitle">{group.titleZh}</span>
              </h2>
            </div>
            <p className="churchIntro">{group.intro}</p>
            <div className="grid">
              {resolved.map(({ ref, record }) => {
                const r = record!;
                const words = (r.text_en ?? "").trim().split(/\s+/).length;
                return (
                  <article key={`${ref.section}-${r.sequence_index}`} className="card">
                    <p className="meta">
                      {sectionLabel(ref.section)} · about {Math.max(1, Math.round(words / 130))} min
                    </p>
                    <h3>
                      {ref.label}{" "}
                      <span lang="zh-Hant" className="chineseTitle">{ref.labelZh}</span>
                    </h3>
                    <p>{ref.note}</p>
                    <Link
                      className="btn"
                      href={`/book/agpeya?section=${ref.section}#rec-${ref.section}-${r.sequence_index}`}
                    >
                      Pray → 祈禱
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      <section aria-labelledby="hours-title">
        <div className="sectionHead">
          <h2 id="hours-title">Pray a full hour <span lang="zh-Hant" className="chineseTitle">完整時辰</span></h2>
        </div>
        <div className="grid">
          {agpeyaHours.map((h) => (
            <article key={h.section} className="card">
              <p className="meta">{h.when}</p>
              <h3>{h.label} <span lang="zh-Hant" className="chineseTitle">{h.labelZh}</span></h3>
              <Link className="btn btnOutline" href={`/book/agpeya?section=${h.section}`}>
                Open hour →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
