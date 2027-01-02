"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "yesu.welcome.v1";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** First-use welcome + install prompt. Dismissible and remembered. */
export default function WelcomeCard() {
  const [show, setShow] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(KEY)) setShow(true);
    } catch { setShow(true); }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    try { window.localStorage.setItem(KEY, "seen"); } catch { /* private mode */ }
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice.catch(() => null);
    if (choice?.outcome === "accepted") setInstallEvent(null);
  };

  if (!show) return null;

  return (
    <section className="section" aria-labelledby="welcome-title">
      <article className="card wide welcomeCard">
        <div className="welcomeHead">
          <div>
            <p className="meta">Welcome · 歡迎使用</p>
            <h2 id="welcome-title">Peace be with you — here is how YESU works</h2>
          </div>
          <button type="button" className="toolBtn" onClick={dismiss} aria-label="Dismiss welcome">
            Got it ✓
          </button>
        </div>
        <div className="welcomeGrid">
          <div><span aria-hidden="true">⇄</span><strong>Swipe to read</strong>
            <p>Swipe left / right through readings, like the Coptic Reader. 左右滑動翻頁。</p></div>
          <div><span aria-hidden="true">☰</span><strong>Contents 目錄</strong>
            <p>Tap Contents for section titles and sub-titles, then jump straight there.</p></div>
          <div><span aria-hidden="true">文A</span><strong>Your languages</strong>
            <p>English, عربي, 繁體中文 and 廣東話 Jyutping — pick any two, side by side.</p></div>
          <div><span aria-hidden="true">★</span><strong>Save &amp; continue</strong>
            <p>Bookmark prayers with ☆ Save. YESU remembers where you left off, on this device only.</p></div>
        </div>
        <div className="heroActions">
          <Link className="btn btnGold" href="/book/agpeya" onClick={dismiss}>Start with Agpeya →</Link>
          {!installed && installEvent && (
            <button type="button" className="btn" onClick={install}>Install YESU 安裝應用程式</button>
          )}
          {!installed && !installEvent && (
            <span className="draftNote installHint">
              Tip: use your browser menu → “Add to Home Screen” to install YESU and read offline.
            </span>
          )}
          <button type="button" className="btn btnOutline" onClick={dismiss}>Explore on my own</button>
        </div>
      </article>
    </section>
  );
}
