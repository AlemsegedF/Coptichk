"use client";

import { useEffect, useState } from "react";
import { THEMES, applyTheme, loadPrefs, normalizeTheme, type ThemeName } from "@/lib/storage";

/**
 * Theme picker. `compact` renders a small select for the top bar; the full
 * version renders swatch buttons (used in Church → Settings / About).
 * Choice persists in localStorage via lib/storage prefs.
 */
export default function ThemePicker({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<ThemeName>("navy");

  useEffect(() => {
    const current = normalizeTheme(document.documentElement.dataset.theme ?? loadPrefs().theme);
    setTheme(current);
    const onStorage = () => setTheme(loadPrefs().theme);
    window.addEventListener("crhk:storage", onStorage);
    return () => window.removeEventListener("crhk:storage", onStorage);
  }, []);

  const pick = (next: ThemeName) => {
    applyTheme(next);
    setTheme(next);
  };

  if (compact) {
    return (
      <label className="themeSelectWrap">
        <span className="srOnly">Colour theme 主題</span>
        <select
          className="themeSelect"
          aria-label="Colour theme 主題"
          value={theme}
          onChange={(e) => pick(e.target.value as ThemeName)}
        >
          {THEMES.map((t) => (
            <option key={t.name} value={t.name}>
              {t.label} {t.labelZh}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div className="themeGrid" role="group" aria-label="Colour theme 主題">
      {THEMES.map((t) => (
        <button
          key={t.name}
          type="button"
          className={`themeSwatch${theme === t.name ? " active" : ""}`}
          aria-pressed={theme === t.name}
          onClick={() => pick(t.name)}
        >
          <span className="themeDot" style={{ background: t.swatch }} aria-hidden="true" />
          <span>
            {t.label}
            <span lang="zh-Hant" className="themeZh"> {t.labelZh}</span>
          </span>
          {theme === t.name && <span aria-hidden="true">✓</span>}
        </button>
      ))}
    </div>
  );
}
