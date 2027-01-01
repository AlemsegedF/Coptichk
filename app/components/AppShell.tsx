"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { loadPrefs } from "@/lib/storage";
import ThemePicker from "./ThemePicker";
import { church } from "@/lib/church";

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/books", label: "Books", icon: "▦" },
  { href: "/today", label: "Today", icon: "☀" },
  { href: "/search", label: "Search", icon: "⌕" },
  { href: "/church", label: "Church", icon: "✚" },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  useEffect(() => {
    // Restore persisted theme (inline script in layout does this pre-paint too).
    const prefs = loadPrefs();
    document.documentElement.dataset.theme = prefs.theme;
    // PWA service worker: app shell + visited pages for offline reading.
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* offline support is progressive enhancement */
      });
    }
  }, []);

  return (
    <>
      <a className="skipLink" href="#main">Skip to content</a>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="YESU 耶穌 — home">
          <span className="cross" aria-hidden="true">✚</span>
          <span>YESU <strong lang="zh-Hant">耶穌</strong></span>
        </Link>
        <nav className="topNav" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(n.href) ? "active" : ""} aria-current={isActive(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <Link href="/bookmarks" className={pathname.startsWith("/bookmarks") ? "active" : ""}>★ Saved</Link>
        </nav>
        <ThemePicker compact />
      </header>
      <div id="main">{children}</div>
      <footer className="siteFooter">
        <p className="footerChurch">{church.name} · <span lang="zh-Hant">{church.nameZh}</span></p>
        <p>
          YESU 耶穌 — free for church members. Texts, dates and service times
          require church confirmation and a permission check before public launch.
          中文 / 廣東話 are draft AI translations pending church review.
        </p>
        <nav aria-label="Footer" className="footerNav">
          <Link href="/books">Books</Link>
          <Link href="/short-prayers">Short Prayers 短禱文</Link>
          <Link href="/pascha">Pascha 聖週</Link>
          <Link href="/quiz">Bible Quiz 聖經問答</Link>
          <Link href="/today">Today</Link>
          <Link href="/search">Search</Link>
          <Link href="/bookmarks">Saved</Link>
          <Link href="/church">Church</Link>
        </nav>
      </footer>
      <a className="floatContact" href={church.whatsappUrl} target="_blank" rel="noreferrer" aria-label="Message Fr Dawoud on WhatsApp">✉ Fr Dawoud</a>
      <nav className="bottomNav" aria-label="Primary">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={isActive(n.href) ? "active" : ""}
            aria-current={isActive(n.href) ? "page" : undefined}
          >
            <span className="bottomIcon" aria-hidden="true">{n.icon}</span>
            <span>{n.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
