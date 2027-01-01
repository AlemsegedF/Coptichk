"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { books, type ReaderRecord } from "@/lib/books";

type LangKey = "en" | "ar" | "cop" | "zh" | "yue";
const MODES: { id: string; label: string; langs: LangKey[] }[] = [
  { id: "en-ar", label: "EN + عربي", langs: ["en", "ar"] },
  { id: "ar-en", label: "عربي + EN", langs: ["ar", "en"] },
  { id: "en-cop", label: "EN + Ⲁⲗⲫⲁ", langs: ["en", "cop"] },
  { id: "en-zh", label: "EN + 中文", langs: ["en", "zh"] },
  { id: "ar-zh", label: "عربي + 中文", langs: ["ar", "zh"] },
  { id: "zh-yue", label: "中文 + 廣東話", langs: ["zh", "yue"] },
  { id: "en", label: "EN", langs: ["en"] },
  { id: "ar", label: "عربي", langs: ["ar"] },
  { id: "cop", label: "Ⲁⲗⲫⲁ", langs: ["cop"] },
  { id: "zh", label: "中文", langs: ["zh"] },
  { id: "yue", label: "廣東話", langs: ["yue"] },
];
const PAGE = 100;

export default function ReaderApp({ bookSlug, records, usingSamples }: { bookSlug: string; records: ReaderRecord[]; usingSamples: boolean }) {
  const [modeId, setModeId] = useState("en-ar");
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];
  const [dark, setDark] = useState(false);
  const [present, setPresent] = useState(false);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<string>("all");
  const [shown, setShown] = useState(PAGE);
  const [active, setActive] = useState<ReaderRecord | null>(null);
  const [fontScale, setFontScale] = useState(1);
  const [date, setDate] = useState("");

  const activeBook = books.find((b) => b.slug === bookSlug)!;
  const sections = useMemo(() => {
    const m = new Map<string, number>();
    records.forEach((r) => m.set(r.section_key, (m.get(r.section_key) ?? 0) + 1));
    return [...m.entries()];
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (section !== "all" && r.section_key !== section) return false;
      if (!q) return true;
      return [r.title_en, r.text_en, r.title_ar, r.text_ar, r.text_cop, r.title_zh, r.text_zh, r.title_yue, r.text_yue, r.section_key]
        .filter(Boolean).join(" ").toLowerCase().includes(q);
    });
  }, [records, section, query]);

  const column = (r: ReaderRecord, lang: LangKey) => {
    const conf = {
      en: { title: r.title_en, text: r.text_en, htmlLang: "en", dir: "ltr" as const, cls: "" },
      ar: { title: r.title_ar, text: r.text_ar, htmlLang: "ar", dir: "rtl" as const, cls: "arabic" },
      cop: { title: r.title_cop, text: r.text_cop, htmlLang: "cop", dir: "ltr" as const, cls: "coptic" },
      zh: { title: r.title_zh, text: r.text_zh, htmlLang: "zh-Hant", dir: "ltr" as const, cls: "chinese" },
      yue: { title: r.title_yue, text: r.text_yue, htmlLang: "yue", dir: "ltr" as const, cls: "cantonese" },
    }[lang];
    const placeholder = {
      en: "English text to be supplied by the church.",
      ar: "النص العربي ستقدمه الكنيسة.",
      cop: "Coptic text not in this source book.",
      zh: "繁體中文譯文待教會提供或確認。",
      yue: "Gwong2 dung1 waa2 Jyutping dang2 gaau3 wui2 tai4 gung1.",
    }[lang];
    return (
      <div key={lang} lang={conf.htmlLang} dir={conf.dir} className={`langCol ${conf.cls}`}>
        {conf.title && <h3>{conf.title}</h3>}
        <p className="justified">{conf.text ?? placeholder}</p>
        {lang === "yue" && r.audio_ref_yue && <p className="meta">廣東話 audio: {r.audio_ref_yue}</p>}
      </div>
    );
  };

  const parallel = (r: ReaderRecord, large = false) => (
    <div className={`parallel ${large ? "parallelLarge" : ""} cols-${mode.langs.length}`}>
      {mode.langs.map((l) => column(r, l))}
    </div>
  );

  return (
    <main className={`${dark ? "dark" : ""} ${present ? "present" : ""}`} style={{ fontSize: `${fontScale}rem` }}>
      <header className="topbar">
        <Link className="brand" href="/"><span className="cross" aria-hidden="true">✚</span>
          <span>Coptic Reader <strong>HK</strong></span></Link>
        <div className="controls" aria-label="Display controls">
          <button type="button" onClick={() => setFontScale((s) => Math.max(0.9, +(s - 0.1).toFixed(2)))} aria-label="Decrease text size">A−</button>
          <button type="button" onClick={() => setFontScale((s) => Math.min(1.6, +(s + 0.1).toFixed(2)))} aria-label="Increase text size">A+</button>
          <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? "Light" : "Dark"}</button>
          <button type="button" aria-pressed={present} onClick={() => setPresent(!present)}>{present ? "Exit present" : "Present"}</button>
        </div>
      </header>

      <div className="readerLayout">
        <aside className="sideMenu leftMenu" aria-label="Book menu">
          <Link href="/">⌂ Home</Link>
          <h2>{activeBook.titleEn} Menu</h2>
          <label className="search">
            <span className="srOnly">Search this book</span>
            <input value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
              placeholder={`Search ${activeBook.titleEn}…`} type="search" />
          </label>
          <label className="datePick">Calendar date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          {date && <p className="meta">Date selected: {date}. Coptic-date conversion/Katameros link coming with the lectionary source.</p>}
          <h3>Settings — languages</h3>
          <div className="langs vertical" role="group" aria-label="Reading mode">
            {MODES.map((m) => (
              <button key={m.id} type="button" className={modeId === m.id ? "active" : ""} onClick={() => setModeId(m.id)}>{m.label}</button>
            ))}
          </div>
          <h3>All books</h3>
          <nav className="bookNav">
            {books.map((b) => (
              <Link key={b.slug} href={`/book/${b.slug}`} className={b.slug === bookSlug ? "active" : ""}>
                {b.titleEn} <span lang="ar" dir="rtl">{b.titleAr}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <section className="readerMain" id="reader" aria-labelledby="reader-title">
          <div className="sectionHead">
            <h2 id="reader-title">{activeBook.titleEn} <span lang="ar" dir="rtl">{activeBook.titleAr}</span> <span lang="zh-Hant" className="chineseTitle">{activeBook.titleZh}</span></h2>
            <span>{filtered.length.toLocaleString()} / {records.length.toLocaleString()}</span>
          </div>
          {usingSamples && <p className="notice" role="note">Sample placeholder only — this workbook has not been imported yet.</p>}
          {filtered.length === 0 && <p className="churchIntro">No entries match “{query}” in this book.</p>}
          <div className="recordList">
            {filtered.slice(0, shown).map((r, i) => (
              <article key={`${r.section_key}-${r.sequence_index}-${i}`} className="card record" id={`rec-${r.section_key}-${r.sequence_index}`}>
                <p className="meta">{r.section_key} · {r.sequence_index} · {r.role}</p>
                {parallel(r)}
                <button type="button" onClick={() => setActive(r)}>Open / Present</button>
              </article>
            ))}
          </div>
          {filtered.length > shown && (
            <button type="button" className="loadMore" onClick={() => setShown((s) => s + PAGE)}>
              Show more ({filtered.length - shown} remaining)
            </button>
          )}
        </section>

        <aside className="sideMenu rightMenu" aria-label="Components">
          <h2>Components</h2>
          <button type="button" className={section === "all" ? "active" : ""} onClick={() => { setSection("all"); setShown(PAGE); }}>
            All ({records.length.toLocaleString()})
          </button>
          {sections.map(([key, n]) => (
            <button key={key} type="button" className={section === key ? "active" : ""}
              onClick={() => { setSection(key); setShown(PAGE); }}>
              {key} ({n})
            </button>
          ))}
        </aside>
      </div>

      <footer><p>Coptic Reader HK — free for church members. Texts require church confirmation and permission check before public launch.</p></footer>

      {active && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Reader">
          <article className={`reader ${present ? "readerPresent" : ""}`}>
            <button type="button" className="close" onClick={() => setActive(null)}>Close ×</button>
            <p className="meta">{activeBook.titleEn} · {active.section_key} · {active.sequence_index} · {active.role}</p>
            {parallel(active, true)}
          </article>
        </div>
      )}
    </main>
  );
}
