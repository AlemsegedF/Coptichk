"use client";

/** localStorage-backed bookmarks, favourites, recent reading and preferences. */

export interface Bookmark {
  slug: string;
  section: string;
  seq: number | string;
  title: string;
  snippet: string;
  savedAt: number;
}

export interface RecentRead {
  slug: string;
  section: string;
  seq: number | string;
  title: string;
  updatedAt: number;
}

/** Colour themes (CSS variables in globals.css). "navy" is the default;
 *  the old saved values "light"/"dark" still load (light → navy). */
export type ThemeName = "navy" | "cream" | "dark" | "burgundy";

export const THEMES: { name: ThemeName; label: string; labelZh: string; swatch: string }[] = [
  { name: "navy", label: "Navy / Gold", labelZh: "深藍金", swatch: "#0b2545" },
  { name: "cream", label: "Cream / Light", labelZh: "奶油淺色", swatch: "#e8d48b" },
  { name: "dark", label: "Dark", labelZh: "深色", swatch: "#0a1526" },
  { name: "burgundy", label: "Burgundy / Gold", labelZh: "酒紅金", swatch: "#5c1220" },
];

export function normalizeTheme(value: unknown): ThemeName {
  if (value === "cream" || value === "dark" || value === "burgundy" || value === "navy") return value;
  return "navy"; // includes legacy "light"
}

export interface Prefs {
  theme: ThemeName;
  fontScale: number;
  primaryLang: string;
  secondaryLang: string; // "none" for single-language reading
}

const KEYS = {
  bookmarks: "crhk.bookmarks.v1",
  recent: "crhk.recent.v1",
  prefs: "crhk.prefs.v1",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("crhk:storage", { detail: key }));
  } catch {
    /* storage unavailable (private mode etc.) — reading still works */
  }
}

export const bookmarkId = (b: Pick<Bookmark, "slug" | "section" | "seq">) =>
  `${b.slug}#${b.section}#${b.seq}`;

export function loadBookmarks(): Bookmark[] {
  return read<Bookmark[]>(KEYS.bookmarks, []);
}

export function toggleBookmark(b: Omit<Bookmark, "savedAt">): Bookmark[] {
  const list = loadBookmarks();
  const id = bookmarkId(b);
  const next = list.some((x) => bookmarkId(x) === id)
    ? list.filter((x) => bookmarkId(x) !== id)
    : [{ ...b, savedAt: Date.now() }, ...list];
  write(KEYS.bookmarks, next);
  return next;
}

export function removeBookmark(id: string): Bookmark[] {
  const next = loadBookmarks().filter((x) => bookmarkId(x) !== id);
  write(KEYS.bookmarks, next);
  return next;
}

export function loadRecent(): RecentRead[] {
  return read<RecentRead[]>(KEYS.recent, []);
}

/** Most recent book first; one entry per book. */
export function recordRecent(entry: Omit<RecentRead, "updatedAt">) {
  const list = loadRecent().filter((x) => x.slug !== entry.slug);
  write(KEYS.recent, [{ ...entry, updatedAt: Date.now() }, ...list].slice(0, 8));
}

export const defaultPrefs: Prefs = {
  theme: "navy",
  fontScale: 1,
  primaryLang: "en",
  secondaryLang: "ar",
};

export function loadPrefs(): Prefs {
  const prefs = { ...defaultPrefs, ...read<Partial<Prefs>>(KEYS.prefs, {}) };
  prefs.theme = normalizeTheme(prefs.theme);
  return prefs;
}

export function savePrefs(patch: Partial<Prefs>): Prefs {
  const next = { ...loadPrefs(), ...patch };
  write(KEYS.prefs, next);
  return next;
}

/** Apply theme to <html> so every page (not just the reader) follows it. */
export function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  savePrefs({ theme });
}
