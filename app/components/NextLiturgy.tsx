"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { church } from "@/lib/church";

/** Next Divine Liturgy (Wed / Sat / Sun 10:00–12:00 HKT) with live countdown. */
const LITURGY_DAYS = [0, 3, 6]; // Sun, Wed, Sat (JS weekday in HKT)

function hkNow(): Date {
  // Current wall-clock time in Asia/Hong_Kong, as a local Date for maths.
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Hong_Kong" }));
}

function nextLiturgy(from: Date): { start: Date; live: boolean } {
  for (let add = 0; add < 8; add++) {
    const day = new Date(from);
    day.setDate(day.getDate() + add);
    if (!LITURGY_DAYS.includes(day.getDay())) continue;
    const start = new Date(day); start.setHours(10, 0, 0, 0);
    const end = new Date(day); end.setHours(12, 0, 0, 0);
    if (from >= start && from < end) return { start, live: true };
    if (from < start) return { start, live: false };
  }
  return { start: from, live: false };
}

function countdown(ms: number): string {
  const mins = Math.max(0, Math.round(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `in ${d} day${d === 1 ? "" : "s"} ${h}h`;
  if (h > 0) return `in ${h}h ${m}m`;
  return `in ${m} min`;
}

export default function NextLiturgy() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(hkNow());
    const t = window.setInterval(() => setNow(hkNow()), 60000);
    return () => window.clearInterval(t);
  }, []);

  if (!now) {
    return (
      <article className="card liturgyCard" aria-busy="true">
        <p className="meta">Divine Liturgy 聖禮儀</p>
        <div className="skeletonLine w60" aria-hidden="true" />
        <div className="skeletonLine w40" aria-hidden="true" />
        <span className="srOnly">Loading next liturgy…</span>
      </article>
    );
  }

  const { start, live } = nextLiturgy(now);
  const label = new Intl.DateTimeFormat("en-HK", {
    weekday: "long", day: "numeric", month: "long",
  }).format(start);
  const labelZh = new Intl.DateTimeFormat("zh-Hant-HK", {
    weekday: "long", day: "numeric", month: "long",
  }).format(start);

  return (
    <article className="card liturgyCard">
      <p className="meta">
        {live ? <span className="liveDot" aria-hidden="true" /> : null}
        {live ? "Divine Liturgy — now 聖禮儀進行中" : "Next Divine Liturgy 下一台聖禮儀"}
      </p>
      <h3>{label} · 10:00 AM – 12:00 PM</h3>
      <p lang="zh-Hant">{labelZh}上午10時至中午12時</p>
      <p className="liturgyWhen" aria-live="polite">
        {live ? "The Liturgy is on now — the church is open, come and pray."
              : `Begins ${countdown(start.getTime() - now.getTime())} · Kwun Tong 觀塘`}
      </p>
      <p className="draftNote">Wednesday, Saturday &amp; Sunday · Church open all day 教堂全日開放</p>
      <div className="heroActions">
        <Link className="btn btnGold" href="/book/liturgy">Open Liturgy book →</Link>
        <a className="btn btnOutline" href={church.mapUrl} target="_blank" rel="noreferrer">Directions 路線</a>
      </div>
    </article>
  );
}
