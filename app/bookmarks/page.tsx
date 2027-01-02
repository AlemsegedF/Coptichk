"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { books } from "@/lib/books";
import {
  bookmarkId, loadBookmarks, loadRecent, removeBookmark,
  type Bookmark, type RecentRead,
} from "@/lib/storage";

const bookTitle = (slug: string) => {
  const b = books.find((x) => x.slug === slug);
  return b ? `${b.titleEn} · ${b.titleZh}` : slug;
};

export default function BookmarksPage() {
  const [saved, setSaved] = useState<Bookmark[]>([]);
  const [recent, setRecent] = useState<RecentRead[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSaved(loadBookmarks());
    setRecent(loadRecent());
    setLoaded(true);
  }, []);

  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">★ Saved 收藏</h1>
        <span>{saved.length} bookmark{saved.length === 1 ? "" : "s"}</span>
      </div>
      <p className="churchIntro">
        Your saved prayers and reading place live only on this device — no account needed.
        Tap ☆ Save on any reading to keep it here.
      </p>

      {!loaded && (
        <div aria-busy="true"><div className="card skeletonCard" aria-hidden="true">
          <div className="skeletonLine w40" /><div className="skeletonLine w80" />
        </div><span className="srOnly">Loading saved prayers…</span></div>
      )}
      {loaded && saved.length === 0 && (
        <article className="card wide emptyState">
          <p className="emptyGlyph" aria-hidden="true">★</p>
          <h3>No saved prayers yet 尚未收藏</h3>
          <p>Open any book and tap ☆ Save on a prayer you return to often — it will wait for you here.</p>
          <div className="heroActions">
            <Link className="btn btnGold" href="/book/agpeya">Open Agpeya →</Link>
            <Link className="btn btnOutline" href="/books">Browse books 圖書館</Link>
          </div>
        </article>
      )}

      <div className="recordList">
        {saved.map((b) => (
          <article key={bookmarkId(b)} className="card record">
            <div className="recordHead">
              <p className="meta">{bookTitle(b.slug)} · {b.section} · #{b.seq}</p>
              <button type="button" className="toolBtn"
                aria-label={`Remove bookmark ${b.title}`}
                onClick={() => setSaved(removeBookmark(bookmarkId(b)))}>
                Remove ×
              </button>
            </div>
            <h3>{b.title}</h3>
            {b.snippet && <p className="snippet">{b.snippet}…</p>}
            <Link className="btn" href={`/book/${b.slug}?section=${encodeURIComponent(b.section)}#rec-${b.section}-${b.seq}`}>
              Open →
            </Link>
          </article>
        ))}
      </div>

      {recent.length > 0 && (
        <section aria-labelledby="recent-title">
          <div className="sectionHead"><h2 id="recent-title">Recently read</h2></div>
          <div className="grid">
            {recent.map((r) => (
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
    </main>
  );
}
