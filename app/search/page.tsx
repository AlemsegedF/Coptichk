"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { books } from "@/lib/books";

interface Entry { b: string; s: string; q: number | string; t: string; x: string }

const bookTitle = (slug: string) => {
  const b = books.find((x) => x.slug === slug);
  return b ? `${b.titleEn} · ${b.titleZh}` : slug;
};

/** Global search across all books/languages; index lazy-loaded on first use. */
export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [bookFilter, setBookFilter] = useState("all");
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState("");
  const loadingRef = useRef(false);

  const ensureIndex = () => {
    if (entries || loadingRef.current) return;
    loadingRef.current = true;
    fetch("/api/search-index")
      .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((data: { entries: Entry[] }) => setEntries(data.entries))
      .catch(() => setError("Search index could not be loaded. Check your connection and try again."))
      .finally(() => { loadingRef.current = false; });
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) { setQuery(q); ensureIndex(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!entries || q.length < 2) return [];
    const terms = q.split(/\s+/).filter(Boolean);
    const out: { e: Entry; snippet: string }[] = [];
    for (const e of entries) {
      if (bookFilter !== "all" && e.b !== bookFilter) continue;
      const hay = e.x.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) continue;
      const at = Math.max(0, hay.indexOf(terms[0]) - 60);
      out.push({ e, snippet: e.x.slice(at, at + 220).replace(/\s+/g, " ") });
      if (out.length >= 80) break;
    }
    return out;
  }, [entries, query, bookFilter]);

  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Search 搜尋</h1>
        {entries && <span>{entries.length.toLocaleString()} entries indexed</span>}
      </div>
      <p className="churchIntro">
        Search every book in English, Arabic, Coptic, 繁體中文 and 廣東話 Jyutping.
        Try “Kyrie eleyson”, “يا رب ارحم”, “主啊憐憫” or “zyu2 aa3”.
      </p>
      <div className="searchBar">
        <label className="searchBox grow">
          <span className="srOnly">Search all books</span>
          <input
            type="search" value={query} autoFocus
            placeholder="Search all books… 搜尋所有書卷"
            onFocus={ensureIndex}
            onChange={(e) => { setQuery(e.target.value); ensureIndex(); }}
          />
        </label>
        <label>
          <span className="srOnly">Limit to book</span>
          <select className="sectionSelect" value={bookFilter} onChange={(e) => setBookFilter(e.target.value)}>
            <option value="all">All books</option>
            {books.map((b) => <option key={b.slug} value={b.slug}>{b.titleEn} {b.titleZh}</option>)}
          </select>
        </label>
      </div>

      {error && <p className="notice" role="alert">{error}</p>}
      {query.trim().length >= 2 && !entries && !error && (
        <div aria-live="polite" aria-busy="true">
          <p className="churchIntro">Searching every book… 搜尋中</p>
          {[0,1,2].map((i) => (
            <div key={i} className="card skeletonCard" aria-hidden="true">
              <div className="skeletonLine w40" /><div className="skeletonLine w80" /><div className="skeletonLine w60" />
            </div>
          ))}
        </div>
      )}
      {query.trim().length < 2 && (
        <div className="chipRow" aria-label="Suggested searches">
          {["Kyrie eleyson", "主啊憐憫", "يا رب ارحم", "zyu2 aa3", "Thanksgiving", "感恩"].map((s) => (
            <button key={s} type="button" className="chip" onClick={() => { setQuery(s); ensureIndex(); }}>{s}</button>
          ))}
        </div>
      )}
      {entries && query.trim().length >= 2 && (
        <p className="meta" aria-live="polite">
          {results.length === 80 ? "First 80 results" : `${results.length} result${results.length === 1 ? "" : "s"}`}
        </p>
      )}
      <div className="recordList">
        {results.map(({ e, snippet }) => (
          <article key={`${e.b}-${e.s}-${e.q}`} className="card record">
            <p className="meta">{bookTitle(e.b)} · {e.s} · #{e.q}</p>
            <h3>{e.t}</h3>
            <p className="snippet">{snippet}…</p>
            <Link className="btn" href={`/book/${e.b}?section=${encodeURIComponent(e.s)}#rec-${e.s}-${e.q}`}>
              Open in book →
            </Link>
          </article>
        ))}
      </div>
      {entries && query.trim().length >= 2 && results.length === 0 && (
        <article className="card wide emptyState">
          <p className="emptyGlyph" aria-hidden="true">⌕</p>
          <h3>No results for “{query}”</h3>
          <p>Try fewer words, check the spelling, or search in another language — English, Arabic, 中文 or Jyutping.</p>
          <button type="button" className="btn btnOutline" onClick={() => setQuery("")}>Clear search 清除</button>
        </article>
      )}
    </main>
  );
}
