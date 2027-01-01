import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Pascha & Holy Week 逾越節與聖週" };

const DAYS = [
  { name: "Palm Sunday", nameZh: "棕枝主日", note: "The Lord's entry into Jerusalem." },
  { name: "Holy Monday – Wednesday", nameZh: "聖週一至三", note: "Pascha prayers of the first three days." },
  { name: "Covenant Thursday", nameZh: "立約星期四", note: "The Last Supper and the washing of the feet." },
  { name: "Good Friday", nameZh: "受難日", note: "The Sixth and Ninth hours, and the burial." },
  { name: "Bright Saturday", nameZh: "光明星期六", note: "The night of the Apocalypse (Abu Ghalamsis)." },
  { name: "Feast of the Resurrection", nameZh: "復活節", note: "The Paschal Liturgy — Christ is risen!" },
];

/**
 * Placeholder: Pascha / Holy Week texts were not in the supplied workbooks.
 * Nothing is invented here — the church supplies the source, then this page
 * becomes a book like the others.
 */
export default function PaschaPage() {
  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Pascha &amp; Holy Week <span lang="zh-Hant">逾越節與聖週</span></h1>
        <span>Source needed 待教會提供</span>
      </div>

      <article className="card wide">
        <p className="meta">Coming when the source is supplied</p>
        <h2 className="todayBig">Holy Week prayers are on the way</h2>
        <p>
          The Pascha (Holy Week) service book was not among the workbooks
          supplied for this app, so its texts are not invented here. Once the
          church supplies/confirms the Pascha source — like the Bible /
          Katameros source — each day below will open in the same parallel
          reader (English / Arabic / 中文 / 廣東話).
        </p>
        <p lang="zh-Hant">
          聖週祈禱書尚未由教會提供，因此這裏不會自行編寫禮儀文本。教會提供來源後，
          以下每一天都會在同一個平行閱讀器中開啟。
        </p>
        <div className="heroActions">
          <Link className="btn" href="/book/psalmody">Psalmody 讚美詩集 →</Link>
          <Link className="btn btnOutline" href="/short-prayers">Short Prayers 短禱文</Link>
          <Link className="btn btnOutline" href="/church">Ask the church 聯絡教會</Link>
        </div>
      </article>

      <section aria-labelledby="pascha-days">
        <div className="sectionHead">
          <h2 id="pascha-days">The days of Holy Week</h2>
          <span>{DAYS.length}</span>
        </div>
        <div className="grid">
          {DAYS.map((d) => (
            <article key={d.name} className="card">
              <p className="meta">Text to be supplied 待提供</p>
              <h3>{d.name} <span lang="zh-Hant" className="chineseTitle">{d.nameZh}</span></h3>
              <p>{d.note}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
