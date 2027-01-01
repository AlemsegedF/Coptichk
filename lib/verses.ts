/**
 * Verse of the Day + Bible quiz source.
 *
 * English wording: World English Bible (WEB), which is in the public domain.
 * Some entries quote only part of a verse (marked with … in the reference
 * note where relevant). Traditional Chinese and Jyutping below are DRAFT
 * translations written for this app, pending review and approval by the
 * church — the same status as the 中文 / 廣東話 book texts. Do not treat
 * them as an official Bible translation.
 */

export interface Verse {
  reference: string;
  referenceZh: string;
  en: string;
  zh: string; // draft zh-Hant, pending church review
  jyutping: string; // draft Jyutping for the zh text, pending church review
}

export const verses: Verse[] = [
  {
    reference: "Philippians 4:13",
    referenceZh: "腓立比書 4:13",
    en: "I can do all things through Christ, who strengthens me.",
    zh: "我靠着那加給我力量的，凡事都能做。",
    jyutping: "ngo5 kaau3 zoek6 naa5 gaa1 kap1 ngo5 lik6 loeng6 dik1, faan4 si6 dou1 nang4 zou6.",
  },
  {
    reference: "Psalm 23:1",
    referenceZh: "詩篇 23:1",
    en: "Yahweh is my shepherd: I shall lack nothing.",
    zh: "耶和華是我的牧者，我必不致缺乏。",
    jyutping: "je4 wo4 waa4 si6 ngo5 dik1 muk6 ze2, ngo5 bit1 bat1 zi3 kyut3 fat6.",
  },
  {
    reference: "John 14:27",
    referenceZh: "約翰福音 14:27",
    en: "Peace I leave with you. My peace I give to you.",
    zh: "我留下平安給你們，我將我的平安賜給你們。",
    jyutping: "ngo5 lau4 haa6 ping4 on1 kap1 nei5 mun4, ngo5 zoeng1 ngo5 dik1 ping4 on1 ci3 kap1 nei5 mun4.",
  },
  {
    reference: "Isaiah 41:10",
    referenceZh: "以賽亞書 41:10",
    en: "Don’t you be afraid, for I am with you. Don’t be dismayed, for I am your God.",
    zh: "你不要害怕，因為我與你同在；不要驚惶，因為我是你的神。",
    jyutping: "nei5 bat1 jiu3 hoi6 paa3, jan1 wai6 ngo5 jyu5 nei5 tung4 zoi6; bat1 jiu3 ging1 wong4, jan1 wai6 ngo5 si6 nei5 dik1 san4.",
  },
  {
    reference: "Psalm 46:10",
    referenceZh: "詩篇 46:10",
    en: "Be still, and know that I am God.",
    zh: "你們要休息，要知道我是神。",
    jyutping: "nei5 mun4 jiu3 jau1 sik1, jiu3 zi1 dou6 ngo5 si6 san4.",
  },
  {
    reference: "Proverbs 3:5",
    referenceZh: "箴言 3:5",
    en: "Trust in Yahweh with all your heart, and don’t lean on your own understanding.",
    zh: "你要專心仰賴耶和華，不可倚靠自己的聰明。",
    jyutping: "nei5 jiu3 zyun1 sam1 joeng5 laai6 je4 wo4 waa4, bat1 ho2 ji2 kaau3 zi6 gei2 dik1 cung1 ming4.",
  },
  {
    reference: "Matthew 11:28",
    referenceZh: "馬太福音 11:28",
    en: "Come to me, all you who labor and are heavily burdened, and I will give you rest.",
    zh: "凡勞苦擔重擔的人，可以到我這裏來，我就使你們得安息。",
    jyutping: "faan4 lou4 fu2 daam1 zung6 daam3 dik1 jan4, ho2 ji5 dou3 ngo5 ze5 leoi5 loi4, ngo5 zau6 si2 nei5 mun4 dak1 on1 sik1.",
  },
  {
    reference: "Romans 8:28",
    referenceZh: "羅馬書 8:28",
    en: "We know that all things work together for good for those who love God.",
    zh: "我們曉得萬事都互相效力，叫愛神的人得益處。",
    jyutping: "ngo5 mun4 hiu2 dak1 maan6 si6 dou1 wu6 soeng1 haau6 lik6, giu3 oi3 san4 dik1 jan4 dak1 jik1 cyu3.",
  },
  {
    reference: "Lamentations 3:23",
    referenceZh: "耶利米哀歌 3:23",
    en: "They are new every morning. Great is your faithfulness.",
    zh: "每早晨這都是新的；你的誠實極其廣大。",
    jyutping: "mui5 zou2 san4 ze5 dou1 si6 san1 dik1; nei5 dik1 sing4 sat6 gik6 kei4 gwong2 daai6.",
  },
  {
    reference: "Joshua 1:9",
    referenceZh: "約書亞記 1:9",
    en: "Be strong and courageous… for Yahweh your God is with you wherever you go.",
    zh: "你當剛強壯膽……因為你無論往哪裏去，耶和華你的神必與你同在。",
    jyutping: "nei5 dong1 gong1 koeng4 zong3 daam2… jan1 wai6 nei5 mou4 leon6 wong5 naa5 leoi5 heoi3, je4 wo4 waa4 nei5 dik1 san4 bit1 jyu5 nei5 tung4 zoi6.",
  },
  {
    reference: "Psalm 121:2",
    referenceZh: "詩篇 121:2",
    en: "My help comes from Yahweh, who made heaven and earth.",
    zh: "我的幫助從造天地的耶和華而來。",
    jyutping: "ngo5 dik1 bong1 zo6 cung4 zou6 tin1 dei6 dik1 je4 wo4 waa4 ji4 loi4.",
  },
  {
    reference: "John 8:12",
    referenceZh: "約翰福音 8:12",
    en: "I am the light of the world. He who follows me will not walk in the darkness, but will have the light of life.",
    zh: "我是世界的光。跟從我的，就不在黑暗裏走，必要得着生命的光。",
    jyutping: "ngo5 si6 sai3 gaai3 dik1 gwong1. gan1 cung4 ngo5 dik1, zau6 bat1 zoi6 hak1 am3 leoi5 zau2, bit1 jiu3 dak1 zoek6 sang1 ming6 dik1 gwong1.",
  },
  {
    reference: "Galatians 5:22",
    referenceZh: "加拉太書 5:22",
    en: "But the fruit of the Spirit is love, joy, peace…",
    zh: "聖靈所結的果子，就是仁愛、喜樂、和平。",
    jyutping: "sing3 ling4 so2 git3 dik1 gwo2 zi2, zau6 si6 jan4 oi3, hei2 lok6, wo4 ping4.",
  },
  {
    reference: "1 Corinthians 13:13",
    referenceZh: "哥林多前書 13:13",
    en: "But now faith, hope, and love remain—these three. The greatest of these is love.",
    zh: "如今常存的有信，有望，有愛這三樣，其中最大的是愛。",
    jyutping: "jyu4 gam1 soeng4 cyun4 dik1 jau5 seon3, jau5 mong6, jau5 oi3 ze5 saam1 joeng6, kei4 zung1 zeoi3 daai6 dik1 si6 oi3.",
  },
  {
    reference: "Nehemiah 8:10",
    referenceZh: "尼希米記 8:10",
    en: "…for the joy of Yahweh is your strength.",
    zh: "因靠耶和華而得的喜樂是你們的力量。",
    jyutping: "jan1 kaau3 je4 wo4 waa4 ji4 dak1 dik1 hei2 lok6 si6 nei5 mun4 dik1 lik6 loeng6.",
  },
  {
    reference: "Micah 6:8",
    referenceZh: "彌迦書 6:8",
    en: "…to act justly, to love mercy, and to walk humbly with your God.",
    zh: "行公義，好憐憫，存謙卑的心，與你的神同行。",
    jyutping: "hang4 gung1 ji6, hou3 lin4 man5, cyun4 him1 bei1 dik1 sam1, jyu5 nei5 dik1 san4 tung4 hang4.",
  },
];

/** Day of year (1–366) for a Gregorian date. */
export function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const date = Date.UTC(year, month - 1, day);
  return Math.floor((date - start) / 86_400_000);
}

/** Verse rotating by day-of-year, using the Hong Kong calendar date. */
export function verseOfTheDay(now: Date = new Date()): Verse {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Hong_Kong",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "1");
  const doy = dayOfYear(get("year"), get("month"), get("day"));
  return verses[(doy - 1) % verses.length];
}

export interface QuizQuestion {
  question: string;
  questionZh: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

/** Five static questions drawn from the verses above (no invented texts). */
export const quizQuestions: QuizQuestion[] = [
  {
    question: "“Yahweh is my shepherd: I shall lack nothing.” Which psalm is this?",
    questionZh: "「耶和華是我的牧者，我必不致缺乏」出自哪一篇詩篇？",
    options: ["Psalm 1", "Psalm 23", "Psalm 51", "Psalm 121"],
    answerIndex: 1,
    explanation: "Psalm 23:1 — 詩篇 23:1.",
  },
  {
    question: "“I can do all things through Christ, who strengthens me.” Who wrote this?",
    questionZh: "「我靠着那加給我力量的，凡事都能做」是誰寫的？",
    options: ["St Peter", "St John", "St Paul", "St James"],
    answerIndex: 2,
    explanation: "St Paul, in Philippians 4:13 — 保羅，腓立比書 4:13.",
  },
  {
    question: "Jesus said: “I am the light of the ___.”",
    questionZh: "耶穌說：「我是___的光。」",
    options: ["world 世界", "city 城市", "temple 聖殿", "morning 早晨"],
    answerIndex: 0,
    explanation: "“I am the light of the world” — John 8:12（約翰福音 8:12）.",
  },
  {
    question: "“Be still, and know that I am God” is found in…",
    questionZh: "「你們要休息，要知道我是神」出自……",
    options: ["Proverbs 3", "Psalm 46", "Isaiah 41", "Micah 6"],
    answerIndex: 1,
    explanation: "Psalm 46:10 — 詩篇 46:10.",
  },
  {
    question: "Faith, hope and love remain — which of the three is the greatest?",
    questionZh: "信、望、愛常存，其中最大的是哪一樣？",
    options: ["Faith 信", "Hope 望", "Love 愛", "All equal 一樣大"],
    answerIndex: 2,
    explanation: "“The greatest of these is love” — 1 Corinthians 13:13（哥林多前書 13:13）.",
  },
];
