"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="pageMain">
      <article className="card wide emptyState">
        <p className="emptyGlyph" aria-hidden="true">✚</p>
        <p className="meta">Something went wrong · 發生錯誤</p>
        <h1 className="pageTitle">Please try again</h1>
        <p>YESU could not load this page. Your bookmarks and reading place are safe on this device.</p>
        <div className="heroActions">
          <button type="button" className="btn btnGold" onClick={reset}>Try again 再試一次</button>
          <Link className="btn btnOutline" href="/">Home 主頁</Link>
        </div>
      </article>
    </main>
  );
}
