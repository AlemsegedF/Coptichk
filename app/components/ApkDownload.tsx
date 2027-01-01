import { church } from "@/lib/church";

export default function ApkDownload() {
  return (
    <article className="card wide">
      <p className="meta">Android app · 安卓應用程式</p>
      <h3>Download YESU for Android 下載安卓版</h3>
      <p>
        Install YESU as an app: on Android, use “Add to Home Screen” for the web app,
        or download the Android APK when available.
        在安卓手機可將 YESU 加入主畫面，或下載 APK 安裝。
      </p>
      {church.apkUrl ? (
        <div className="heroActions">
          <a className="btn btnGold" href={church.apkUrl}>Download APK 下載 APK</a>
        </div>
      ) : (
        <p className="draftNote">APK download link coming soon — use Add to Home Screen for now.</p>
      )}
    </article>
  );
}
