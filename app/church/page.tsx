import type { Metadata } from "next";
import Link from "next/link";
import { church, translationNote } from "@/lib/church";
import ApkDownload from "../components/ApkDownload";
import ContactFather from "../components/ContactFather";
import ThemePicker from "../components/ThemePicker";

export const metadata: Metadata = { title: "Church 教會" };

export default function ChurchPage() {
  return (
    <main className="pageMain">
      <div className="sectionHead">
        <h1 className="pageTitle">Church 教會</h1>
      </div>

      <article className="card wide">
        <p className="meta">Welcome · 歡迎 · أهلاً وسهلاً</p>
        <h2 className="todayBig">{church.name}</h2>
        <p lang="zh-Hant" className="chineseTitle churchNameZh">{church.nameZh}</p>
        <p lang="ar" dir="rtl" className="arabicTitle">{church.nameAr}</p>
        <p>{church.about}</p>
        <p className="meta">Parish priest · {church.priest}</p>
        <p>{church.bioLine}</p>
      </article>

      <ContactFather />

      <ApkDownload />

      <section aria-labelledby="services-title">
        <div className="sectionHead"><h2 id="services-title">Service times</h2></div>
        <div className="grid">
          {church.serviceTimes.map((s) => (
            <article key={s.name} className="card service">
              <p className="meta">{s.time}</p>
              <h3>{s.name}</h3>
              {s.note && <p>{s.note}</p>}
            </article>
          ))}
        </div>
      </section>

      <article className="card wide">
        <p className="meta">Visit · Contact</p>
        <h3>Find us</h3>
        <p>{church.address}</p>
        <p lang="zh-Hant">{church.addressZh}</p>
        {church.directions && <p>{church.directions}</p>}
        <div className="heroActions">
          {church.mapUrl && (
            <a className="btn" href={church.mapUrl} target="_blank" rel="noreferrer">Open in Maps →</a>
          )}
          {church.facebookUrl && (
            <a className="btn btnOutline" href={church.facebookUrl} target="_blank" rel="noreferrer">
              Facebook page →
            </a>
          )}
          {church.email && <a className="btn btnOutline" href={`mailto:${church.email}`}>{church.email}</a>}
          {church.phone && <a className="btn btnOutline" href={`tel:${church.phone.replace(/\s/g, "")}`}>{church.phone}</a>}
          {church.instagramUrl && (
            <a className="btn btnOutline" href={church.instagramUrl} target="_blank" rel="noreferrer">Instagram {church.instagramHandle} →</a>
          )}
          {church.youtubeUrl && (
            <a className="btn btnOutline" href={church.youtubeUrl} target="_blank" rel="noreferrer">YouTube →</a>
          )}
          {church.websiteUrl && (
            <a className="btn btnOutline" href={church.websiteUrl} target="_blank" rel="noreferrer">Church website →</a>
          )}
        </div>
        {!church.facebookUrl && !church.email && !church.phone && (
          <p className="draftNote">
            Contact details are placeholders — they will be filled in from the church&apos;s
            official Facebook page (single file: <code>lib/church.ts</code>).
          </p>
        )}
      </article>


      <section aria-labelledby="qa-title">
        <div className="sectionHead"><h2 id="qa-title">Questions &amp; answers 常見問題</h2></div>
        <div className="qaList">
          <details className="qaItem">
            <summary>When are the services? 聚會時間？</summary>
            <p>
              {church.serviceTimes.map((s) => `${s.name}: ${s.time}.`).join(" ")}
              {" "}Regular times were not publicly listed when this page was
              prepared — please check the church Facebook page or contact{" "}
              {church.priest} for the latest schedule before visiting.
            </p>
          </details>
          <details className="qaItem">
            <summary>Which languages can I read in? 有哪些語言？</summary>
            <p>
              Every book reads in parallel columns: English, Arabic (عربي),
              繁體中文 and 廣東話 (Jyutping) side by side — pick any two in the
              reader — plus Coptic where the source book has it (currently the
              Unction). A language appears in the picker only when that book
              actually contains it.
            </p>
          </details>
          <details className="qaItem">
            <summary>Are the Chinese and Cantonese texts final? 中文譯文是定稿嗎？</summary>
            <p role="note">{translationNote}</p>
          </details>
          <details className="qaItem">
            <summary>How do I install the app? 如何安裝？</summary>
            <p>
              This is a web app — no app store needed. On iPhone/iPad, open it
              in Safari, tap Share, then “Add to Home Screen”. On Android,
              open it in Chrome and tap “Install app” / “Add to Home screen”.
              After your first visit, books you have opened keep working
              offline.
            </p>
          </details>
          <details className="qaItem">
            <summary>Where are the Bible, daily readings and Holy Week prayers?</summary>
            <p>
              Bible text, Katameros daily readings and the Pascha (Holy Week)
              book were not in the workbooks supplied for this app, so they
              are labelled “source needed” rather than invented — see{" "}
              <Link href="/today">Today 今日</Link> and{" "}
              <Link href="/pascha">Pascha 聖週</Link>. They will be added once
              the church supplies/confirms those sources.
            </p>
          </details>
          <details className="qaItem">
            <summary>Is my reading private? 我的閱讀資料會上傳嗎？</summary>
            <p>
              Bookmarks, continue-reading, language pair, text size and colour
              theme are stored only on this device (browser local storage).
              Nothing is uploaded and there is no account.
            </p>
          </details>
        </div>
      </section>

      <article className="card wide">
        <p className="meta">Settings · 設定</p>
        <h3>Colour theme 主題</h3>
        <p>
          Choose Navy / Gold (default), Cream / Light, Dark, or Burgundy /
          Gold. The choice is saved on this device and applies everywhere,
          including the reader. You can also switch quickly from the theme
          menu at the top of every page.
        </p>
        <ThemePicker />
      </article>

      <article className="card wide">
        <p className="meta">About this app · Settings note</p>
        <h3>Translations &amp; texts</h3>
        <p role="note">{translationNote}</p>
        <p>{church.officialAppNote}</p>
        <p className="draftNote">{church.sourceNote}</p>
        <p>
          English and Arabic texts come from the church-supplied workbooks. Reading
          preferences (language pair, text size, dark mode), bookmarks and
          continue-reading are stored only on this device. The app can be installed
          from the browser menu (&ldquo;Add to Home Screen&rdquo;) and keeps visited
          books available offline.
        </p>
      </article>
    </main>
  );
}
