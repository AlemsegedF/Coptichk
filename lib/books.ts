export interface Book {
  slug: string;
  titleEn: string;
  titleAr: string;
  titleZh: string;
  sourceFile: string;
  rowsApprox: number;
  note: string;
}

export const books: Book[] = [
  { slug: "agpeya", titleEn: "Agpeya", titleZh: "時辰祈禱書", titleAr: "الأجبية", sourceFile: "Agpeya.xlsx", rowsApprox: 372, note: "The Book of Hours — prayers for every hour of the day and night." },
  { slug: "liturgy", titleEn: "Liturgy", titleZh: "神聖禮儀", titleAr: "القداس", sourceFile: "Liturgy.xlsx", rowsApprox: 1981, note: "Vespers, Matins and the Divine Liturgies of St Basil, St Gregory and St Cyril." },
  { slug: "psalmody", titleEn: "Psalmody", titleZh: "讚美詩集", titleAr: "الإبصلمودية", sourceFile: "Psalmody.xlsx", rowsApprox: 753, note: "Midnight praises and the hymns of the Church." },
  { slug: "synaxarium", titleEn: "Synaxarium", titleZh: "聖人曆", titleAr: "السنكسار", sourceFile: "synexarium.xlsx", rowsApprox: 1770, note: "The saints and feasts of every Coptic day." },
  { slug: "unction", titleEn: "Unction", titleZh: "傅油聖事", titleAr: "مسحة المرضى", sourceFile: "Unction.xlsx", rowsApprox: 2545, note: "Anointing of the sick." },
  { slug: "baptism", titleEn: "Baptism", titleZh: "洗禮", titleAr: "المعمودية", sourceFile: "Baptism.xlsx", rowsApprox: 382, note: "Baptism service." },
  { slug: "engagement", titleEn: "Engagement", titleZh: "訂婚禮", titleAr: "الخطوبة", sourceFile: "Engagment.xlsx", rowsApprox: 118, note: "The engagement service." },
  { slug: "funeral", titleEn: "Funeral", titleZh: "安息禮", titleAr: "الجنازة", sourceFile: "Funeral.xlsx", rowsApprox: 934, note: "Funeral service." },
  { slug: "home-blessings", titleEn: "Home Blessings", titleZh: "家居祝福", titleAr: "مباركة المنازل", sourceFile: "Home Blessings.xlsx", rowsApprox: 188, note: "Blessing of homes." },
  { slug: "bathing-prayer", titleEn: "Bathing Prayer", titleZh: "洗濯祈禱", titleAr: "صلاة الطشت", sourceFile: "Bathing Prayer-صلاة الطشت.xlsx", rowsApprox: 227, note: "Bathing prayer (صلاة الطشت)." },
  { slug: "wedding", titleEn: "Wedding", titleZh: "婚禮", titleAr: "الإكليل", sourceFile: "Wedding Book.xlsx", rowsApprox: 361, note: "Wedding / crowning service." },
];

export interface ReaderRecord {
  book_slug: string;
  section_key: string;
  sequence_index: number;
  role: string;
  title_en: string | null;
  text_en: string | null;
  title_ar: string | null;
  text_ar: string | null;
  title_cop: string | null;
  text_cop: string | null;
  title_zh: string | null;
  text_zh: string | null;
  title_yue: string | null;
  text_yue: string | null;
  title_yue_text?: string | null;
  text_yue_text?: string | null;
  audio_ref: string | null;
  audio_ref_yue: string | null;
  text_fr?: string | null;
  text_ko?: string | null;
  text_pt?: string | null;
}

const sample = (book: Book): ReaderRecord => ({
  book_slug: book.slug,
  section_key: "sample-placeholder",
  sequence_index: 1,
  role: "placeholder",
  title_en: `${book.titleEn} — sample placeholder`,
  text_en: `Sample placeholder only. Place ${book.sourceFile} in data/source/ and run the importer to load the church-supplied English text here. No liturgical text has been invented.`,
  title_ar: `${book.titleAr} — نموذج تجريبي`,
  text_ar: "نص تجريبي فقط. ضع ملف الإكسل الخاص بهذا الكتاب في مجلد المصدر ثم شغّل أداة الاستيراد لتحميل النص العربي المقدَّم من الكنيسة.",
  title_cop: null,
  text_cop: null,
  title_zh: `${book.titleZh} — 範例佔位`,
  text_zh: "僅為範例佔位。繁體中文譯文須由教會提供或確認後才會顯示；不會自行翻譯禮儀文本。",
  title_yue: "Gwong2 dung1 waa2 — si6 faan6 zim3 wai2",
  text_yue: "Jyutping placeholder only. Cantonese wording, Jyutping and audio must be supplied/confirmed by the church.",
  audio_ref: null,
  audio_ref_yue: null,
});

export const sampleRecords: ReaderRecord[] = books.map(sample);

// Church name/address/service times live in lib/church.ts (single edit point).

/** Human-readable section labels (EN · 中文). Synaxarium keys are month-day. */
export const sectionLabels: Record<string, string> = {
  "matins": "Matins 晨禱", "vespers": "Vespers 晚禱",
  "st-basil": "St Basil 聖巴西略禮儀", "st-gregory": "St Gregory 聖額我略禮儀",
  "st-cyril": "St Cyril 聖濟利祿禮儀",
  "3rd": "Third Hour 第三時辰", "6th": "Sixth Hour 第六時辰",
  "9th": "Ninth Hour 第九時辰", "sunset": "Sunset Hour 日落時辰",
  "setar": "Setar (Veil) 帷幕時辰", "midnight": "Midnight Hour 午夜時辰",
  "evening-noom": "Evening Noom 晚間祈禱", "selective": "Selected Prayers 精選祈禱",
  "sheet1": "Full text 全文", "engagement": "Engagement 訂婚禮",
};
export function sectionLabel(key: string): string {
  if (sectionLabels[key]) return sectionLabels[key];
  const m = key.match(/^([a-z]+)-(\d+)$/);
  if (m) return `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}`;
  return key;
}
