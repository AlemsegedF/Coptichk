import Link from "next/link";

export default function NotFound() {
  return (
    <main className="pageMain">
      <article className="card wide emptyState">
        <p className="emptyGlyph" aria-hidden="true">✚</p>
        <p className="meta">Page not found · 找不到頁面</p>
        <h1 className="pageTitle">This page could not be found</h1>
        <p>
          The link may have moved. Return home, browse the library, or search
          every book in English, Arabic, 中文 and 廣東話.
        </p>
        <div className="heroActions">
          <Link className="btn btnGold" href="/">Home 主頁</Link>
          <Link className="btn" href="/books">Library 圖書館</Link>
          <Link className="btn btnOutline" href="/search">Search 搜尋</Link>
        </div>
      </article>
    </main>
  );
}
