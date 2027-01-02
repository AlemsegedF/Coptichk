import { church } from "@/lib/church";

export default function ApkDownload() {
  return (
    <article className="card wide">
      <p className="meta">Install YESU · 安裝應用程式</p>
      <h3>YESU on your home screen 主畫面應用程式</h3>
      <p>
        Install YESU like a real app — full-screen, with its own icon, and
        offline reading. Android: Chrome menu → “Install app”. iPhone: Safari
        Share → “Add to Home Screen”. 將 YESU 加入主畫面，即可離線閱讀。
      </p>
      {church.apkUrl ? (
        <div className="heroActions">
          <a className="btn btnGold" href={church.apkUrl}>Download APK 下載 APK</a>
        </div>
      ) : (
        <p className="draftNote">No app store needed — installation takes a few seconds from your browser.</p>
      )}
    </article>
  );
}
