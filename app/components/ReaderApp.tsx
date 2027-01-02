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
/** Sub-title shown in Contents: the entry title, else its opening words. */
const subtitleOf = (r: ReaderRecord) => {
  const t = (r.title_en ?? r.title_zh ?? r.title_ar ?? "").trim();
  if (t) return t.length > 90 ? `${t.slice(0, 90)}…` : t;
  const body = (r.text_en ?? r.text_zh ?? r.text_ar ?? "").replace(/\s+/g, " ").trim();
  return body.length > 90 ? `${body.slice(0, 90)}…` : body || `#${r.sequence_index}`;
};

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
  const [mode, setMode] = useState<"page" | "scroll">("page");
  const [entryIdx, setEntryIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [contentsQuery, setContentsQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [sheet, setSheet] = useState<null | "languages" | "settings">(null);
  const [presentControls, setPresentControls] = useState(true);
  const hideTimerRef = useRef<number | undefined>(undefined);
  const presentTimerRef = useRef<number | undefined>(undefined);
  const lastRecentRef = useRef<string>("");
  const touchRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const contentsRef = useRef<HTMLDivElement | null>(null);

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

  const grouped = useMemo(() => {
    const m = new Map<string, { r: ReaderRecord; idx: number }[]>();
    records.forEach((r, idx) => {
      const list = m.get(r.section_key) ?? [];
      list.push({ r, idx });
      m.set(r.section_key, list);
    });
    return [...m.entries()].map(([key, entries]) => ({ key, entries }));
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

  const goTo = useCallback((idx: number, dir: 1 | -1 = 1) => {
    const next = Math.max(0, Math.min(records.length - 1, idx));
    setDirection(dir);
    setEntryIdx(next);
    const r = records[next];
    if (r) {
      remember(r);
      try {
        window.history.replaceState(null, "", `#${anchorId(r)}`);
      } catch { /* hash update is best-effort */ }
    }
  }, [records, remember]);
  const dismissSwipeHint = useCallback(() => {
    setShowSwipeHint(false);
    try {
      window.localStorage.setItem("yesu.swipeHint.v1", "seen");
      window.localStorage.setItem("yesu.immersiveHint.v1", "seen");
    } catch { /* private mode */ }
  }, []);
  const goNext = useCallback(() => { dismissSwipeHint(); goTo(entryIdx + 1, 1); }, [goTo, entryIdx, dismissSwipeHint]);
  const goPrev = useCallback(() => { dismissSwipeHint(); goTo(entryIdx - 1, -1); }, [goTo, entryIdx, dismissSwipeHint]);

  /** Immersive controls: reveal, then auto-retract so the text owns the screen. */
  const anySheetOpen = contentsOpen || menuOpen || sheet !== null;
  const scheduleHide = useCallback(() => {
    window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), 3400);
  }, []);
  const showControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHide();
  }, [scheduleHide]);
  const toggleControls = useCallback(() => {
    setControlsVisible((v) => {
      if (!v) scheduleHide();
      else window.clearTimeout(hideTimerRef.current);
      return !v;
    });
  }, [scheduleHide]);

  // Start visible so the reader is discoverable, then retract.
  useEffect(() => { scheduleHide(); return () => window.clearTimeout(hideTimerRef.current); }, [scheduleHide]);
  // Never auto-hide while a dropdown sheet / drawer / menu is open.
  useEffect(() => {
    if (anySheetOpen) { setControlsVisible(true); window.clearTimeout(hideTimerRef.current); }
    else if (controlsVisible) scheduleHide();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anySheetOpen]);
  // Retract the app shell (top bar, bottom nav, footer) with the controls.
  useEffect(() => {
    document.body.classList.add("yesuReader");
    document.body.classList.toggle("yesuControlsHidden", !controlsVisible);
    return () => document.body.classList.remove("yesuReader", "yesuControlsHidden");
  }, [controlsVisible]);

  const showPresentControls = useCallback(() => {
    setPresentControls(true);
    window.clearTimeout(presentTimerRef.current);
    presentTimerRef.current = window.setTimeout(() => setPresentControls(false), 3400);
  }, []);
  useEffect(() => {
    if (activeIdx !== null) showPresentControls();
    return () => window.clearTimeout(presentTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx === null]);

  /**
   * Gesture map (immersive reader):
   *  swipe left / right      -> next / previous reading (page mode)
   *  tap centre of the text  -> show / hide controls
   *  swipe down from top edge, swipe up from bottom edge -> show controls
   * Edge zones + centre tap mean vertical scrolling of long entries is untouched.
   */
  const gestureHandlers = (opts: {
    onNext?: () => void; onPrev?: () => void; onToggle: () => void; onReveal: () => void;
  }) => ({
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      touchRef.current = { x: t.clientX, y: t.clientY, t: Date.now() };
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const start = touchRef.current;
      touchRef.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const dt = Date.now() - start.t;
      const target = e.target as HTMLElement;
      const interactive = target.closest("button, a, input, select, textarea, label");
      // Edge reveals first: they are deliberate, short, vertical.
      if (start.y <= 36 && dy >= 48 && Math.abs(dy) > Math.abs(dx)) { opts.onReveal(); return; }
      if (start.y >= window.innerHeight - 36 && dy <= -48 && Math.abs(dy) > Math.abs(dx)) { opts.onReveal(); return; }
      // Horizontal page turn.
      if (dt <= 900 && Math.abs(dx) >= 48 && Math.abs(dx) >= Math.abs(dy) * 1.4) {
        if (dx < 0) opts.onNext?.(); else opts.onPrev?.();
        return;
      }
      // Centre tap toggles controls (never on a button/link/input).
      if (!interactive && dt <= 300 && Math.abs(dx) < 12 && Math.abs(dy) < 12) {
        const cx = start.x / window.innerWidth;
        const cy = start.y / window.innerHeight;
        if (cx > 0.18 && cx < 0.82 && cy > 0.12 && cy < 0.88) opts.onToggle();
      }
    },
  });
  const readerGestures = gestureHandlers({
    onNext: mode === "page" ? goNext : undefined,
    onPrev: mode === "page" ? goPrev : undefined,
    onToggle: toggleControls,
    onReveal: showControls,
  });

  const openContents = () => {
    const current = records[entryIdx];
    if (current) setExpanded((prev) => new Set(prev).add(current.section_key));
    setContentsOpen(true);
    window.setTimeout(() => {
      contentsRef.current
        ?.querySelector('[aria-current="true"]')
        ?.scrollIntoView({ block: "center" });
    }, 80);
  };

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
    try { setShowSwipeHint(!window.localStorage.getItem("yesu.immersiveHint.v1")); } catch { setShowSwipeHint(true); }
    const params = new URLSearchParams(window.location.search);
    const wantedSection = params.get("section");
    const hash = decodeURIComponent(window.location.hash.replace(/^#/, ""));
    const target = records.find((r) => anchorId(r) === hash);
    if (target) {
      setEntryIdx(records.indexOf(target));
      setShown(Math.max(PAGE, records.indexOf(target) + PAGE));
    } else if (wantedSection && records.some((r) => r.section_key === wantedSection)) {
      setSection(wantedSection);
      setEntryIdx(records.findIndex((r) => r.section_key === wantedSection));
      setShown(PAGE * 4);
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
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") {
        if (contentsOpen) setContentsOpen(false);
        else if (sheet) setSheet(null);
        else if (menuOpen) setMenuOpen(false);
        else if (activeIdx !== null) setActiveIdx(null);
        else if (controlsVisible) setControlsVisible(false);
        else showControls();
        return;
      }
      if ((e.key === "h" || e.key === "H") && activeIdx === null && !contentsOpen) { toggleControls(); return; }
      if (contentsOpen) return;
      if (activeIdx !== null) {
        if (e.key === "ArrowRight") setActiveIdx((i) => (i === null ? i : Math.min(filtered.length - 1, i + 1)));
        if (e.key === "ArrowLeft") setActiveIdx((i) => (i === null ? i : Math.max(0, i - 1)));
      } else if (mode === "page") {
        if (e.key === "ArrowRight") goNext();
        if (e.key === "ArrowLeft") goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, filtered.length, mode, contentsOpen, goNext, goPrev, sheet, menuOpen, controlsVisible, showControls, toggleControls]);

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
  const current = records[Math.min(entryIdx, records.length - 1)];
  const contentsNeedle = contentsQuery.trim().toLowerCase();

  return (
    <main className={`immersiveReader ${present ? "present" : ""} ${controlsVisible ? "controlsShown" : "controlsHidden"}`}
      style={{ fontSize: `${fontScale}rem` }} {...readerGestures}>
      <div className="progressBar" role="progressbar" aria-label="Reading progress"
        aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.round((mode === "page" && records.length > 1
          ? entryIdx / (records.length - 1) : progress) * 100)}>
        <span style={{ width: `${(mode === "page" && records.length > 1
          ? entryIdx / (records.length - 1) : progress) * 100}%` }} />
      </div>

      <div className="readerToolbar" aria-label="Reader toolbar" aria-hidden={!controlsVisible}>
        <button type="button" className="toolBtn menuToggle" title="Book menu — search, calendar, all books" aria-expanded={menuOpen}
          tabIndex={controlsVisible ? 0 : -1}
          onClick={() => { setSheet(null); setMenuOpen(!menuOpen); }}>☰</button>
        <button type="button" className="toolBtn contentsToggle" title="Contents — section titles and sub-titles" aria-haspopup="dialog"
          aria-expanded={contentsOpen} tabIndex={controlsVisible ? 0 : -1}
          onClick={openContents}>☰ Contents 目錄</button>
        <span className="toolbarTitle">
          {activeBook.titleEn} <span lang="zh-Hant">{activeBook.titleZh}</span>
        </span>
        <button type="button" className="toolBtn" title="Languages 語言" aria-haspopup="dialog"
          aria-expanded={sheet === "languages"} tabIndex={controlsVisible ? 0 : -1}
          onClick={() => { setMenuOpen(false); setSheet(sheet === "languages" ? null : "languages"); }}>
          語言 {primary.toUpperCase()}{secondary !== "none" ? `+${secondary.toUpperCase()}` : ""} ▾
        </button>
        {current && (
          <button type="button" className="toolBtn" aria-pressed={isSaved(current)}
            aria-label={isSaved(current) ? "Remove bookmark" : "Bookmark this reading"}
            tabIndex={controlsVisible ? 0 : -1} onClick={() => onBookmark(current)}>
            {isSaved(current) ? "★" : "☆"}
          </button>
        )}
        <button type="button" className="toolBtn" title="Reading settings 設定" aria-haspopup="dialog"
          aria-expanded={sheet === "settings"} tabIndex={controlsVisible ? 0 : -1}
          onClick={() => { setMenuOpen(false); setSheet(sheet === "settings" ? null : "settings"); }}>
          ⚙ Settings ▾
        </button>
        <button type="button" className="toolBtn hideControlsBtn" title="Hide controls — tap the centre of the text to bring them back"
          tabIndex={controlsVisible ? 0 : -1}
          onClick={() => { setSheet(null); setMenuOpen(false); setControlsVisible(false); }}>
          ⤒ Hide
        </button>
      </div>

      {sheet === "languages" && (
        <div className="sheetBackdrop" onClick={() => setSheet(null)}>
          <div className="readerSheet" role="dialog" aria-modal="true" aria-label="Reading languages 語言"
            onClick={(e) => e.stopPropagation()}>
            <div className="drawerHead">
              <h2>Languages 語言</h2>
              <button type="button" className="toolBtn" onClick={() => setSheet(null)} aria-label="Close languages">Close ×</button>
            </div>
            <div className="langPair" role="group" aria-label="Language pair">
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
              <button type="button" onClick={() => pickLangs("en", "ar")}>EN + عربي</button>
              {available.some((l) => l.key === "zh") && (
                <button type="button" onClick={() => pickLangs("en", "zh")}>EN + 中文</button>
              )}
              {available.some((l) => l.key === "zh") && (
                <button type="button" onClick={() => pickLangs("ar", "zh")}>عربي + 中文</button>
              )}
              {available.some((l) => l.key === "yue") && (
                <button type="button" onClick={() => pickLangs("zh", "yue")}>中文 + 廣東話</button>
              )}
              {available.some((l) => l.key === "cop") && (
                <button type="button" onClick={() => pickLangs("en", "cop")}>EN + Ⲁⲗⲫⲁ</button>
              )}
              <button type="button" onClick={() => pickLangs("en", "none")}>English only</button>
              <button type="button" onClick={() => pickLangs("ar", "none")}>عربي فقط</button>
              {available.some((l) => l.key === "zh") && (
                <button type="button" onClick={() => pickLangs("zh", "none")}>中文</button>
              )}
            </div>
            {(langs.includes("zh") || langs.includes("yue")) && (
              <p className="draftNote" role="note">{translationNote}</p>
            )}
          </div>
        </div>
      )}

      {sheet === "settings" && (
        <div className="sheetBackdrop" onClick={() => setSheet(null)}>
          <div className="readerSheet" role="dialog" aria-modal="true" aria-label="Reading settings 設定"
            onClick={(e) => e.stopPropagation()}>
            <div className="drawerHead">
              <h2>Reading settings 設定</h2>
              <button type="button" className="toolBtn" onClick={() => setSheet(null)} aria-label="Close settings">Close ×</button>
            </div>
            <div className="settingsRows">
              <div className="settingsRow">
                <span>Text size 字體大小</span>
                <div className="toolbarGroup" role="group" aria-label="Text size">
                  <button type="button" className="toolBtn" onClick={() => changeFont(-0.1)} aria-label="Decrease text size">A−</button>
                  <span className="settingsValue">{Math.round(fontScale * 100)}%</span>
                  <button type="button" className="toolBtn" onClick={() => changeFont(0.1)} aria-label="Increase text size">A+</button>
                </div>
              </div>
              <div className="settingsRow">
                <span>Reading mode 閱讀模式</span>
                <div className="toolbarGroup" role="group" aria-label="Reading mode">
                  <button type="button" className="toolBtn" aria-pressed={mode === "page"}
                    title="One reading at a time — swipe left / right" onClick={() => setMode("page")}>⇄ Swipe</button>
                  <button type="button" className="toolBtn" aria-pressed={mode === "scroll"}
                    title="Continuous scrolling list" onClick={() => setMode("scroll")}>↕ Scroll</button>
                </div>
              </div>
              <div className="settingsRow">
                <span>Theme 主題</span>
                <button type="button" className="toolBtn" aria-pressed={dark}
                  onClick={() => { const n = dark ? "navy" : "dark"; applyTheme(n); setDark(!dark); }}>
                  {dark ? "☀ Light" : "☾ Dark"}
                </button>
              </div>
              <div className="settingsRow">
                <span>Presentation 投影</span>
                <button type="button" className="toolBtn" title="Large text for church presentation" aria-pressed={present}
                  onClick={() => { setPresent(!present); setSheet(null); }}>
                  {present ? "Exit present" : "⛶ Present"}
                </button>
              </div>
              <div className="settingsRow">
                <span>Saved readings 收藏</span>
                <Link className="toolBtn" href="/bookmarks">★ Saved</Link>
              </div>
              <p className="draftNote">
                Gestures: swipe ← → to turn pages · tap the centre of the text to show/hide
                controls · swipe down from the top edge or up from the bottom edge to show them.
                左右滑動翻頁 · 輕觸文字中央顯示／隱藏按鈕 · 由頂部向下滑或底部向上滑顯示按鈕。
              </p>
            </div>
          </div>
        </div>
      )}

      {!controlsVisible && (
        <>
          <button type="button" className="edgeHandle edgeHandleTop" onClick={showControls}
            aria-label="Show reading controls 顯示按鈕"><span aria-hidden="true" /></button>
          <button type="button" className="edgeHandle edgeHandleBottom" onClick={showControls}
            aria-label="Show reading controls 顯示按鈕"><span aria-hidden="true" /></button>
        </>
      )}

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
          {usingSamples && <p className="notice" role="note">This book is being prepared with the church and will appear here soon. 此書正準備中，即將推出。</p>}
          {mode === "page" && current && (
            <>
              <div className="swipeArea">
                <article key={entryIdx} id={anchorId(current)}
                  className={`card record pageRecord ${direction === 1 ? "slideNext" : "slidePrev"}`}>
                  <div className="recordHead">
                    <p className="meta">
                      {sectionLabel(current.section_key)} · Reading {entryIdx + 1} of {records.length.toLocaleString()}
                    </p>
                    <div className="recordActions">
                      <button type="button" className="toolBtn" aria-pressed={isSaved(current)}
                        aria-label={isSaved(current) ? "Remove bookmark" : "Bookmark this entry"}
                        onClick={() => onBookmark(current)}>
                        {isSaved(current) ? "★ Saved" : "☆ Save"}
                      </button>
                      <ShareButton title={titleOf(current)} text={shareText(current)} url={shareUrl(current)} />
                      <button type="button" className="toolBtn"
                        onClick={() => { setActiveIdx(entryIdx); remember(current); }}>
                        ⛶ Present
                      </button>
                    </div>
                  </div>
                  {entryIdx > 0 && records[entryIdx - 1].section_key !== current.section_key && (
                    <p className="sectionTransition" role="note">
                      ✚ {sectionLabel(current.section_key)}
                    </p>
                  )}
                  {parallel(current)}
                  {showSwipeHint && (
                    <div className="gestureHint" role="note">
                      <p><strong>Reading gestures 閱讀手勢</strong></p>
                      <p>← Swipe → to turn pages · 左右滑動翻頁</p>
                      <p>Tap the centre of the text to show / hide buttons · 輕觸文字中央顯示／隱藏按鈕</p>
                      <p>Swipe down from the top edge, or up from the bottom edge, to show buttons · 由頂部向下滑／底部向上滑顯示按鈕</p>
                      <button type="button" className="hintDismiss" onClick={dismissSwipeHint}>Got it 知道了</button>
                    </div>
                  )}
                  {entryIdx >= records.length - 1 && (
                    <div className="endOfBook">
                      <p className="emptyGlyph" aria-hidden="true">✚</p>
                      <h3>End of {activeBook.titleEn} 全書完</h3>
                      <p>Peace be with you. Choose another book, or revisit the contents.</p>
                      <div className="heroActions">
                        <button type="button" className="btn" onClick={openContents}>☰ Contents 目錄</button>
                        <Link className="btn btnOutline" href="/books">Library 圖書館</Link>
                        <Link className="btn btnOutline" href="/today">Today 今日</Link>
                      </div>
                    </div>
                  )}
                </article>
              </div>
              <nav className="pageNav" aria-label="Reading navigation" aria-hidden={!controlsVisible}>
                <button type="button" className="pageNavBtn" disabled={entryIdx === 0} tabIndex={controlsVisible ? 0 : -1}
                  onClick={goPrev} aria-label="Previous reading">← Prev</button>
                <button type="button" className="pageNavPos" tabIndex={controlsVisible ? 0 : -1} onClick={openContents}
                  aria-label="Open contents">
                  {sectionLabel(current.section_key)}<br />
                  <span>{entryIdx + 1} / {records.length.toLocaleString()}</span>
                </button>
                <button type="button" className="pageNavBtn" disabled={entryIdx >= records.length - 1} tabIndex={controlsVisible ? 0 : -1}
                  onClick={goNext} aria-label="Next reading">Next →</button>
              </nav>
            </>
          )}
          {mode === "scroll" && filtered.length === 0 && (
            <article className="card wide emptyState">
              <p className="emptyGlyph" aria-hidden="true">⌕</p>
              <h3>No matches in {activeBook.titleEn}</h3>
              <p>Nothing matches “{query}”. Try fewer words, or clear the search to read the whole book.</p>
              <button type="button" className="btn btnOutline" onClick={() => { setQuery(""); setSection("all"); }}>Clear search 清除</button>
            </article>
          )}
          {mode === "scroll" && (
          <>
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
          </>)}
        </section>

        <aside className="sideMenu rightMenu" aria-label="Sections">
          <h2>Sections</h2>
          <button type="button" className="contentsOpenBtn" onClick={openContents}>
            ☰ Contents — titles &amp; sub-titles 目錄
          </button>
          <label className="srOnly" htmlFor="section-select">Choose section</label>
          <select id="section-select" className="sectionSelect" value={section}
            onChange={(e) => {
              setSection(e.target.value); setShown(PAGE * 2);
              const i = records.findIndex((r) => r.section_key === e.target.value);
              if (i >= 0) goTo(i, 1);
            }}>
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


      {contentsOpen && (
        <div className="drawerBackdrop" onClick={() => setContentsOpen(false)}>
          <div className="contentsDrawer" role="dialog" aria-modal="true"
            aria-label={`${activeBook.titleEn} contents`}
            onClick={(e) => e.stopPropagation()}>
            <div className="drawerHead">
              <h2>Contents 目錄 — {activeBook.titleEn}</h2>
              <button type="button" className="toolBtn" onClick={() => setContentsOpen(false)}
                aria-label="Close contents">Close ×</button>
            </div>
            <label className="searchBox">
              <span className="srOnly">Search contents</span>
              <input value={contentsQuery} type="search" autoFocus
                placeholder="Search titles… 搜尋標題"
                onChange={(e) => setContentsQuery(e.target.value)} />
            </label>
            <div className="contentsList" ref={contentsRef}>
              {contentsNeedle && !grouped.some(({ key, entries }) =>
                entries.some(({ r }) => [subtitleOf(r), r.title_zh, r.title_ar, sectionLabel(key)]
                  .filter(Boolean).join(" ").toLowerCase().includes(contentsNeedle))) && (
                <div className="emptyState contentsEmpty">
                  <p className="emptyGlyph" aria-hidden="true">☰</p>
                  <h3>No titles match “{contentsQuery}”</h3>
                  <p>Try another word, or clear the search to see every title.</p>
                  <button type="button" className="btn btnOutline" onClick={() => setContentsQuery("")}>Clear 清除</button>
                </div>
              )}
              {grouped.map(({ key, entries }) => {
                const visible = contentsNeedle
                  ? entries.filter(({ r }) =>
                      [subtitleOf(r), r.title_zh, r.title_ar, sectionLabel(key)]
                        .filter(Boolean).join(" ").toLowerCase().includes(contentsNeedle))
                  : entries;
                if (contentsNeedle && visible.length === 0) return null;
                const isOpen = Boolean(contentsNeedle) || expanded.has(key);
                const hasCurrent = current?.section_key === key;
                return (
                  <div key={key} className="contentsSection">
                    <button type="button" className={`contentsSectionHead ${hasCurrent ? "hasCurrent" : ""}`}
                      aria-expanded={isOpen}
                      onClick={() => setExpanded((prev) => {
                        const n = new Set(prev);
                        if (n.has(key)) n.delete(key); else n.add(key);
                        return n;
                      })}>
                      <span>{isOpen ? "▾" : "▸"} {sectionLabel(key)}</span>
                      <span className="meta">{entries.length}</span>
                    </button>
                    {isOpen && (
                      <div className="contentsEntries">
                        {visible.slice(0, 300).map(({ r, idx }) => (
                          <button key={`${key}-${r.sequence_index}-${idx}`} type="button"
                            className={`contentsEntry ${idx === entryIdx ? "current" : ""}`}
                            aria-current={idx === entryIdx ? "true" : undefined}
                            onClick={() => { goTo(idx, idx >= entryIdx ? 1 : -1); setMode("page"); setContentsOpen(false); }}>
                            <span className="contentsSeq">#{r.sequence_index}</span>
                            <span>{subtitleOf(r)}</span>
                          </button>
                        ))}
                        {visible.length > 300 && (
                          <p className="meta">Showing first 300 — search to narrow.</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {active && (
        <div className="overlay" role="dialog" aria-modal="true"
          aria-label={`${activeBook.titleEn} presentation`}>
          <article className={`reader readerPresent swipeArea ${presentControls ? "controlsShown" : "controlsHidden"}`}
            {...gestureHandlers({
              onNext: () => setActiveIdx((i) => (i === null ? i : Math.min(filtered.length - 1, i + 1))),
              onPrev: () => setActiveIdx((i) => (i === null ? i : Math.max(0, i - 1))),
              onToggle: () => (presentControls ? setPresentControls(false) : showPresentControls()),
              onReveal: showPresentControls,
            })}>
            <div className="presentBar" aria-hidden={!presentControls}>
              <p className="meta">{activeBook.titleEn} · {sectionLabel(active.section_key)} · {(activeIdx ?? 0) + 1} / {filtered.length.toLocaleString()}</p>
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
            {!presentControls && (
              <button type="button" className="edgeHandle edgeHandleBottom presentHandle" onClick={showPresentControls}
                aria-label="Show presentation controls 顯示按鈕"><span aria-hidden="true" /></button>
            )}
          </article>
        </div>
      )}
    </main>
  );
}
