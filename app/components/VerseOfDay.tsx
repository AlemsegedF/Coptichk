import { verseOfTheDay } from "@/lib/verses";
import ShareButton from "./ShareButton";

/**
 * Verse of the Day card (home + /today). Rotates by Hong Kong day-of-year.
 * English: World English Bible (public domain). 中文 / Jyutping are draft
 * translations pending church review, labelled as such on the card.
 */
export default function VerseOfDay() {
  const verse = verseOfTheDay();
  const shareText = [
    `“${verse.en}” — ${verse.reference}`,
    `「${verse.zh}」— ${verse.referenceZh}（中文草稿，待教會審閱）`,
    verse.jyutping,
  ].join("\n");

  return (
    <article className="card wide verseCard" aria-labelledby="verse-title">
      <p className="meta" id="verse-title">Verse of the Day · 每日經文</p>
      <blockquote className="verseQuote">
        <p className="verseEn">“{verse.en}”</p>
        <p lang="zh-Hant" className="verseZh">「{verse.zh}」</p>
        <p className="jyutping" aria-label="Jyutping">{verse.jyutping}</p>
      </blockquote>
      <p className="meta">
        {verse.reference} · <span lang="zh-Hant">{verse.referenceZh}</span>
      </p>
      <p className="draftNote">
        English: World English Bible (public domain). 中文 / 廣東話 Jyutping
        為草稿翻譯，待教會審閱 — draft translation, pending church review.
      </p>
      <div className="heroActions">
        <ShareButton
          title={`Verse of the Day — ${verse.reference}`}
          text={shareText}
          label="⧉ Copy / Share verse 分享經文"
          className="btn btnOutline"
        />
      </div>
    </article>
  );
}
