"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { books, sectionLabel, type ReaderRecord } from "@/lib/books";
import { translationNote } from "@/lib/church";
import { copticFromGregorian } from "@/lib/coptic-date";
import ShareButton from "./ShareButton";
import {
  applyTheme, bookmarkId, loadBookmarks, loadPrefs, recordRecent,
  savePrefs, toggleBookmark, type Bookmark,
} from "@/lib/storage";

type LangKey = "en" | "ar" | "cop" | "zh" | "yue";
const LANGS: { key: LangKey; label: string; htmlLang: string; dir: "ltr" | "rtl"; cls: string; missing: string }[] = [
  { key: "en", label: "English", htmlLang: "en", dir: "ltr", cls: "", missing: "English text to be supplied by the church." },
  { key: "ar", label: "عربي Arabic", htmlLang: "ar", dir: "rtl", cls: "arabic", missing: "النص العربي ستقدمه الكنيسة." },
  { key: "zh", label: "中文", htmlLang: "zh-Hant", dir: "ltr", cls: "chinese", missing: "繁體中文譯文待教會提供或確認（草稿翻譯，待教會審閱）。" },
  { key: "yue", label: "廣東話 Jyutping", htmlLang: "yue", dir: "ltr", cls: "cantonese", missing: "Gwong2 dung1 waa2 Jyutping dang2 gaau3 wui2 sam2 jyut6 (draft, pending church review)." },
  { key: "cop", label: "Ⲁⲗⲫⲁ Coptic", htmlLang: "cop", dir: "ltr", cls: "coptic", missing: "Coptic text not in this source book." },
];
const PAGE = 60;
const anchorId = (r: ReaderRecord) => `rec-${r.section_key}-${r.sequence_index}`;
const titleOf = (r: ReaderRecord) =>
  r.title_en ?? r.title_zh ?? r.title_ar ?? (r.text_en ?? "").slice(0, 80) ?? r.section_key;

export default function ReaderApp({
  bookSlug, records, usingSamples,
}: {
  bookSlug: string; records: ReaderRecord[]; usingSamples: boolean;
}) {
  const activeBook = books.find((b) => b.slug === bookSlug)!;
  const [primary, setPrimary] = useState<LangKey>("en");
  const [secondary, setSecondary] = useState<LangKey | "none">("ar");
  const [dark, setDark] = useState(false);
  const [present, setPresent] = useState(false);
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<string>("all");
  const [shown, setShown] = useState(PAGE);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [fontScale, setFontScale] = useState(1);
  const [date, setDate] = useState("");
  const [progress, setProgress] = useState(0);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [saved, setSaved] = useState<Bookmark[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastRecentRef = useRef<string>("");

  const available = useMemo(() => {
    const has = (k: LangKey) =>
      records.some((r) => {
        const v = { en: r.text_en ?? r.title_en, ar: r.text_ar ?? r.title_ar, cop: r.text_cop ?? r.title_cop, zh: r.text_zh ?? r.title_zh, yue: r.text_yue ?? r.title_yue }[k];
        return Boolean(v && String(v).trim());
      });
    return LANGS.filter((l) => has(l.key));
  }, [records]);
  const langs: LangKey[] = secondary === "none" || secondary === primary ? [primary] : [primary, secondary];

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
      return [r.title_en, r.text_en, r.title_ar, r.text_ar, r.title_cop, r.text_cop,
        r.title_zh, r.text_zh, r.title_yue, r.text_yue, r.title_yue_text, r.text_yue_text, r.section_key]
        .filter(Boolean).join(" ").toLowerCase().includes(q);
    });
  }, [records, section, query]);

  const remember = useCallback((r: ReaderRecord) => {
    const id = anchorId(r);
    if (lastRecentRef.current === id) return;
    lastRecentRef.current = id;
    recordRecent({ slug: bookSlug, section: r.section_key, seq: r.sequence_index, title: titleOf(r) });
  }, [bookSlug]);

  useEffect(() => {
    const prefs = loadPrefs();
    setFontScale(prefs.fontScale);
    setDark(document.documentElement.dataset.theme === "dark");
    const avail = new Set(available.map((l) => l.key));
    if (avail.has(prefs.primaryLang as LangKey)) setPrimary(prefs.primaryLang as LangKey);
    if (prefs.secondaryLang === "none" || avail.has(prefs.secondaryLang as LangKey)) {
      setSecondary(prefs.secondaryLang as LangKey | "none");
    }
    setSaved(loadBookmarks());
    const params = new URLSearchParams(window.location.search);
    const wantedSection = params.get("section");
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    const target = records.find((r) => anchorId(r) === hash);
    if (wantedSection && records.some((r) => r.section_key === wantedSection)) {
      setSection(wantedSection);
      setShown(PAGE * 4);
    } else if (target) {
      setShown(Math.max(PAGE, records.indexOf(target) + PAGE));
    }
    if (target) {
      setHighlight(hash);
      remember(target);
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ block: "center" });
      }, 350);
    } else if (records[0]) {
      remember(records[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookSlug]);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight") setActiveIdx((i) => (i === null ? i : Math.min(filtered.length - 1, i + 1)));
      if (e.key === "ArrowLeft") setActiveIdx((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, filtered.length]);

  const pickLangs = (p: LangKey, s: LangKey | "none") => {
    setPrimary(p); setSecondary(s);
    savePrefs({ primaryLang: p, secondaryLang: s });
  };
  const changeFont = (delta: number) => {
    const next = Math.min(1.7, Math.max(0.85, +(fontScale + delta).toFixed(2)));
    setFontScale(next); savePrefs({ fontScale: next });
  };
  const isSaved = (r: ReaderRecord) =>
    saved.some((b) => bookmarkId(b) === `${bookSlug}#${r.section_key}#${r.sequence_index}`);
  const onBookmark = (r: ReaderRecord) =>
    setSaved(toggleBookmark({
      slug: bookSlug, section: r.section_key, seq: r.sequence_index,
      title: titleOf(r), snippet: (r.text_en ?? r.text_zh ?? "").replace(/\s+/g, " ").slice(0, 140),
    }));

  /** Title + English + Chinese (draft) text for copy/share. */
  const shareText = (r: ReaderRecord) => {
    const lines = [`${activeBook.titleEn} ${activeBook.titleZh} — ${sectionLabel(r.section_key)}`];
    if (r.title_en) lines.push(r.title_en);
    if (r.text_en) lines.push(r.text_en.trim());
    if (r.title_zh || r.text_zh) {
      lines.push("");
      if (r.title_zh) lines.push(r.title_zh);
      if (r.text_zh) lines.push(r.text_zh.trim());
      lines.push("（中文為草稿翻譯，待教會審閱）");
    }
    return lines.join("\n");
  };
  const shareUrl = (r: ReaderRecord) =>
    typeof window === "undefined"
      ? undefined
      : `${window.location.origin}/book/${bookSlug}?section=${encodeURIComponent(r.section_key)}#${anchorId(r)}`;

  const column = (r: ReaderRecord, lang: LangKey) => {
    const conf = LANGS.find((l) => l.key === lang)!;
    const title = { en: r.title_en, ar: r.title_ar, cop: r.title_cop, zh: r.title_zh, yue: r.title_yue_text ?? r.title_yue }[lang];
    const text = { en: r.text_en, ar: r.text_ar, cop: r.text_cop, zh: r.text_zh, yue: r.text_yue_text ?? r.text_yue }[lang];
    const jyutping = lang === "yue" && r.text_yue_text ? r.text_yue : null;
    const titleJyutping = lang === "yue" && r.title_yue_text ? r.title_yue : null;
    return (
      <div key={lang} lang={conf.htmlLang} dir={conf.dir} className={`langCol ${conf.cls}`}>
        {title && <h3>{title}</h3>}
        {titleJyutping && <p className="jyutping">{titleJyutping}</p>}
        <p className="justified">{text ?? conf.missing}</p>
        {jyutping && <p className="jyutping" aria-label="Jyutping">{jyutping}</p>}
        {lang === "yue" && r.audio_ref_yue && <p className="meta">廣東話 audio: {r.audio_ref_yue}</p>}
        {lang === "en" && r.audio_ref && <p className="meta">Audio: {r.audio_ref}</p>}
      </div>
    );
  };
  const parallel = (r: ReaderRecord, large = false) => (
    <div className={`parallel ${large ? "parallelLarge" : ""} cols-${langs.length}`}>
      {langs.map((l) => column(r, l))}
    </div>
  );

  const copticForDate = useMemo(() => {
    if (!date) return null;
    const [y, m, d] = date.split("-").map(Number);
    return y && m && d ? copticFromGregorian(y, m, d) : null;
  }, [date]);

  const active = activeIdx !== null ? filtered[activeIdx] : null;

  return (
    <main className={present ? "present" : ""} style={{ fontSize: `${fontScale}rem` }}>
      <div className="progressBar" role="progressbar" aria-label="Reading progress"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <span style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="readerToolbar" aria-label="Reader toolbar">
        <button type="button" className="toolBtn menuToggle" aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}>☰ Menu</button>
        <span className="toolbarTitle">
          {activeBook.titleEn} <span lang="zh-Hant">{activeBook.titleZh}</span>
        </span>
        <div className="toolbarGroup" role="group" aria-label="Text size">
          <button type="button" className="toolBtn" onClick={() => changeFont(-0.1)} aria-label="Decrease text size">A−</button>
          <button type="button" className="toolBtn" onClick={() => changeFont(0.1)} aria-label="Increase text size">A+</button>
        </div>
        <button type="button" className="toolBtn" aria-pressed={dark}
          onClick={() => { const n = dark ? "navy" : "dark"; applyTheme(n); setDark(!dark); }}>
          {dark ? "☀ Light" : "☾ Dark"}
        </button>
        <button type="button" className="toolBtn" aria-pressed={present} onClick={() => setPresent(!present)}>
          {present ? "Exit present" : "⛶ Present"}
        </button>
        <Link className="toolBtn" href="/bookmarks">★ Saved</Link>
      </div>

      <div className="readerLayout">
        <aside className={`sideMenu leftMenu ${menuOpen ? "open" : ""}`} aria-label="Book menu">
          <h2>{activeBook.titleEn} <span lang="ar" dir="rtl">{activeBook.titleAr}</span></h2>
          <label className="searchBox">
            <span className="srOnly">Search this book</span>
            <input value={query} type="search" placeholder={`Search ${activeBook.titleEn}…`}
              onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} />
          </label>

          <h3 id="lang-pair-label">Languages 語言</h3>
          <div className="langPair" role="group" aria-labelledby="lang-pair-label">
            <label>First
              <select aria-label="First language" value={primary}
                onChange={(e) => pickLangs(e.target.value as LangKey, secondary)}>
                {available.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
              </select>
            </label>
            <label>Second
              <select aria-label="Second language" value={secondary}
                onChange={(e) => pickLangs(primary, e.target.value as LangKey | "none")}>
                <option value="none">— none —</option>
                {available.filter((l) => l.key !== primary).map((l) => (
                  <option key={l.key} value={l.key}>{l.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="langQuick" role="group" aria-label="Quick language pairs">
            {available.some((l) => l.key === "zh") && (
              <button type="button" onClick={() => pickLangs("en", "zh")}>EN + 中文</button>
            )}
            {available.some((l) => l.key === "yue") && (
              <button type="button" onClick={() => pickLangs("zh", "yue")}>中文 + 廣東話</button>
            )}
            <button type="button" onClick={() => pickLangs("en", "ar")}>EN + عربي</button>
            <button type="button" onClick={() => pickLangs("ar", "en")}>عربي + EN</button>
          </div>
          {(langs.includes("zh") || langs.includes("yue")) && (
            <p className="draftNote" role="note">{translationNote}</p>
          )}

          <label className="datePick">Calendar date → Coptic date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          {copticForDate && (
            <p className="meta">
              {copticForDate.label} ·{" "}
              <Link href={`/book/synaxarium?section=${copticForDate.synaxariumSection}`}>
                Synaxarium for this day →
              </Link>
            </p>
          )}

          <h3>All books</h3>
          <nav className="bookNav" aria-label="All books">
            {books.map((b) => (
              <Link key={b.slug} href={`/book/${b.slug}`} className={b.slug === bookSlug ? "active" : ""}
                aria-current={b.slug === bookSlug ? "page" : undefined}>
                {b.titleEn} <span lang="zh-Hant">{b.titleZh}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <section className="readerMain" id="reader" aria-labelledby="reader-title">
          <div className="sectionHead">
            <h1 id="reader-title" className="readerTitle">
              {activeBook.titleEn}{" "}
              <span lang="ar" dir="rtl" className="arabicTitle">{activeBook.titleAr}</span>{" "}
              <span lang="zh-Hant" className="chineseTitle">{activeBook.titleZh}</span>
            </h1>
            <span aria-live="polite">{filtered.length.toLocaleString()} / {records.length.toLocaleString()}</span>
          </div>
          {usingSamples && <p className="notice" role="note">Sample placeholder only — this workbook has not been imported yet.</p>}
          {filtered.length === 0 && <p className="churchIntro">No entries match “{query}” in this book.</p>}
          <div className="recordList">
            {filtered.slice(0, shown).map((r, i) => (
              <article key={`${r.section_key}-${r.sequence_index}-${i}`}
                className={`card record ${highlight === anchorId(r) ? "highlight" : ""}`}
                id={anchorId(r)}>
                <div className="recordHead">
                  <p className="meta">{sectionLabel(r.section_key)} · #{r.sequence_index} · {r.role}</p>
                  <div className="recordActions">
                    <button type="button" className="toolBtn" aria-pressed={isSaved(r)}
                      aria-label={isSaved(r) ? "Remove bookmark" : "Bookmark this entry"}
                      onClick={() => onBookmark(r)}>
                      {isSaved(r) ? "★ Saved" : "☆ Save"}
                    </button>
                    <ShareButton title={titleOf(r)} text={shareText(r)} url={shareUrl(r)} />
                    <button type="button" className="toolBtn"
                      onClick={() => { setActiveIdx(i); remember(r); }}>
                      ⛶ Present
                    </button>
                  </div>
                </div>
                {parallel(r)}
              </article>
            ))}
          </div>
          {filtered.length > shown && (
            <button type="button" className="loadMore" onClick={() => setShown((s) => s + PAGE)}>
              Show more ({(filtered.length - shown).toLocaleString()} remaining)
            </button>
          )}
        </section>

        <aside className="sideMenu rightMenu" aria-label="Sections">
          <h2>Sections</h2>
          <label className="srOnly" htmlFor="section-select">Choose section</label>
          <select id="section-select" className="sectionSelect" value={section}
            onChange={(e) => { setSection(e.target.value); setShown(PAGE * 2); }}>
            <option value="all">All sections ({records.length.toLocaleString()})</option>
            {sections.map(([key, n]) => (
              <option key={key} value={key}>{sectionLabel(key)} ({n})</option>
            ))}
          </select>
          <div className="sectionList">
            <button type="button" className={section === "all" ? "active" : ""}
              onClick={() => { setSection("all"); setShown(PAGE); }}>
              All ({records.length.toLocaleString()})
            </button>
            {sections.slice(0, 80).map(([key, n]) => (
              <button key={key} type="button" className={section === key ? "active" : ""}
                onClick={() => { setSection(key); setShown(PAGE * 2); }}>
                {sectionLabel(key)} ({n})
              </button>
            ))}
            {sections.length > 80 && <p className="meta">Use the dropdown above for all {sections.length} sections.</p>}
          </div>
        </aside>
      </div>

      {active && (
        <div className="overlay" role="dialog" aria-modal="true"
          aria-label={`${activeBook.titleEn} presentation`}>
          <article className="reader readerPresent">
            <div className="presentBar">
              <p className="meta">{activeBook.titleEn} · {active.section_key} · #{active.sequence_index}</p>
              <div className="recordActions">
                <button type="button" className="toolBtn" disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((i) => (i === null ? i : Math.max(0, i - 1)))}
                  aria-label="Previous entry">← Prev</button>
                <button type="button" className="toolBtn" disabled={activeIdx === filtered.length - 1}
                  onClick={() => setActiveIdx((i) => (i === null ? i : Math.min(filtered.length - 1, i + 1)))}
                  aria-label="Next entry">Next →</button>
                <button type="button" className="toolBtn" aria-pressed={isSaved(active)} onClick={() => onBookmark(active)}>
                  {isSaved(active) ? "★ Saved" : "☆ Save"}
                </button>
                <ShareButton title={titleOf(active)} text={shareText(active)} url={shareUrl(active)} />
                <button type="button" className="toolBtn" onClick={() => setActiveIdx(null)}>Close ×</button>
              </div>
            </div>
            {parallel(active, true)}
          </article>
        </div>
      )}
    </main>
  );
}
