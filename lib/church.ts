/**
 * Church details from the public Facebook Page facebook.com/coptichk,
 * viewed 1 Jan 2027. Service times were not publicly visible and remain
 * "to be confirmed" placeholders.
 */

export interface ServiceTime {
  name: string;
  time: string;
  note?: string;
}

export const church = {
  name: "St. Mark and St. Thomas Coptic Orthodox Church – Hong Kong",
  pageName: "St. Thomas Coptic Church HK 科普特正教香港分會",
  nameZh: "聖馬可和聖多馬科普特正教教堂",
  nameAr: "",
  priest: "Fr Dawoud Hanna (Dawoud Hanna)",
  tagline:
    "Free English / Arabic / 繁體中文 / 廣東話 parallel reading for the Coptic community in Hong Kong.",
  address:
    "Workshop Unit No.3, 4/F, Hung To Industrial Building, No.80 Hung To Road, Kwun Tong, Kowloon",
  addressZh: "觀塘鴻圖道80號 鴻圖工業大廈 4樓3室",
  directions: "",
  email: "fr.dawoud.hk@gmail.com",
  phone: "+852 5743 5749",
  facebookUrl: "https://www.facebook.com/coptichk",
  websiteUrl: "https://yesu25.com/cn/home-cn/",
  instagramUrl: "https://www.instagram.com/st._thomas_coptic_church_hk",
  instagramHandle: "@st._thomas_coptic_church_hk",
  youtubeUrl: "https://www.youtube.com/@SMCOA",
  whatsappUrl:
    "https://wa.me/85257435749?text=" +
    encodeURIComponent("Hello Fr Dawoud, peace be with you. I am writing from the YESU app. / 神父您好，願平安與您同在。我透過 YESU 應用程式聯絡您。"),
  smsUrl: "sms:+85257435749",
  apkUrl: process.env.NEXT_PUBLIC_APK_URL ?? "",
  bioLine: "Where everyone is accepted & loved ♥️",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=22.308171,114.223939",
  about:
    "St. Mark and St. Thomas Coptic Orthodox Church – Hong Kong (聖馬可和聖多馬科普特正教教堂), served by Fr Dawoud Hanna in Kwun Tong, Kowloon. The church livestreams the Divine Liturgy and evening prayer. Details from the church's public Facebook page (facebook.com/coptichk), viewed 1 January 2027.",
  sourceNote:
    "Church name, address and contact details from the public Facebook page facebook.com/coptichk, viewed 1 January 2027. Please confirm service times with the church.",
  officialAppNote:
    "YESU 耶穌 — Liturgies, Agpeya, Daily Reading and the services of the Church, for St. Mark & St. Thomas Coptic Orthodox Church – Hong Kong.",
  serviceTimes: [
    {
      name: "Divine Liturgy",
      time: "Time to be confirmed",
      note: "Livestreamed by the church. Regular service times were not publicly listed — please check the Facebook page or contact Fr Dawoud.",
    },
    {
      name: "Evening Prayer",
      time: "Time to be confirmed",
      note: "Livestreamed by the church. Please check the Facebook page for the latest schedule.",
    },
  ] as ServiceTime[],
};

/** Shown wherever Chinese/Cantonese text appears. */
export const translationNote =
  "中文 / 廣東話 texts are draft AI translations pending review and approval by the church. Please treat the English and Arabic as the reference texts until the church confirms the Chinese and Cantonese wording.";
