import { church } from "@/lib/church";

export default function ContactFather({ compact = false }: { compact?: boolean }) {
  return (
    <article className="card wide contactFather">
      <p className="meta">Message the church father · 聯絡神父</p>
      <h3>Message Fr Dawoud 直接訊息神父</h3>
      {!compact && (
        <p>
          Text {church.priest} directly — WhatsApp, SMS, call or email.
          直接以 WhatsApp、短訊、電話或電郵聯絡神父。
        </p>
      )}
      <div className="heroActions">
        <a className="btn btnGold" href={church.whatsappUrl} target="_blank" rel="noreferrer">
          WhatsApp Fr Dawoud
        </a>
        <a className="btn" href={church.smsUrl}>SMS 短訊</a>
        <a className="btn btnOutline" href={`tel:${church.phone.replace(/\s/g, "")}`}>Call {church.phone}</a>
        <a className="btn btnOutline" href={`mailto:${church.email}`}>Email 電郵</a>
      </div>
      <p className="draftNote">
        Number shown is the church phone from its public pages; please confirm it is
        Fr Dawoud&apos;s WhatsApp number.
      </p>
    </article>
  );
}
