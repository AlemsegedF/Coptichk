"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Share via the device share sheet (navigator.share) where available,
 * otherwise copy to the clipboard. `url` defaults to the current page.
 */
export default function ShareButton({
  title, text, url, label = "⧉ Copy / Share", className = "toolBtn",
}: {
  title: string;
  text: string;
  url?: string;
  label?: string;
  className?: string;
}) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const flash = (msg: string) => {
    setFeedback(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(null), 2500);
  };

  const onShare = async () => {
    const shareUrl = url ?? window.location.href;
    const payload = { title, text, url: shareUrl };
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share(payload);
        return;
      } catch (err) {
        // User dismissed the share sheet — do nothing. Other errors fall
        // through to copying.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${shareUrl}`);
      flash("Copied ✓ 已複製");
    } catch {
      flash("Copy failed — select the text manually");
    }
  };

  return (
    <button type="button" className={className} onClick={onShare} aria-live="polite">
      {feedback ?? label}
    </button>
  );
}
