"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { books } from "@/lib/books";
import { loadBookmarks, loadRecent, type Bookmark, type RecentRead } from "@/lib/storage";

const bookTitle = (slug: string) => {
  const b = books.find((x) => x.slug === slug);
  return b ? `${b.titleEn} · ${b.titleZh}` : slug;
};

/** Continue-reading + saved-bookmarks strips, from localStorage. */
export default function HomeClient() {
  const [recent, setRecent] = useState<RecentRead[]>([]);
  const [saved, setSaved] = useState<Bookmark[]>([]);

  useEffect(() => {
    const refresh = () => {
      setRecent(loadRecent());
      setSaved(loadBookmarks());
    };
    refresh();
    window.addEventListener("crhk:storage", refresh);
    return () => window.removeEventListener("crhk:storage", refresh);
  }, []);

  if (recent.length === 0 && saved.length === 0) return null;

  return (
    <>
      {recent.length > 0 && (
        <section className="section" aria-labelledby="continue-title">
          <div className="sectionHead">
            <h2 id="continue-title">Continue reading</h2>
            <span lang="zh-Hant">繼續閱讀</span>
          </div>
          <div className="grid">
            {recent.slice(0, 4).map((r) => (
              <article key={r.slug} className="card">
                <p className="meta">{bookTitle(r.slug)}</p>
                <h3>{r.title || r.section}</h3>
                <p className="meta">{r.section} · #{r.seq}</p>
                <Link className="btn" href={`/book/${r.slug}?section=${encodeURIComponent(r.section)}#rec-${r.section}-${r.seq}`}>
                  Continue →
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
      {saved.length > 0 && (
        <section className="section" aria-labelledby="saved-title">
          <div className="sectionHead">
            <h2 id="saved-title">★ Saved</h2>
            <Link className="textLink" href="/bookmarks">View all {saved.length} →</Link>
          </div>
          <div className="grid">
            {saved.slice(0, 4).map((b) => (
              <article key={`${b.slug}-${b.section}-${b.seq}`} className="card">
                <p className="meta">{bookTitle(b.slug)}</p>
                <h3>{b.title || b.section}</h3>
                {b.snippet && <p>{b.snippet}</p>}
                <Link className="btn" href={`/book/${b.slug}?section=${encodeURIComponent(b.section)}#rec-${b.section}-${b.seq}`}>
                  Open →
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
