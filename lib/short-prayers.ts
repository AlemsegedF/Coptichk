/**
 * Curated Short Prayers: pointers into Agpeya records, never copies of the
 * texts. Each entry names a section and a title to match in
 * data/generated/agpeya.json (read server-side by /short-prayers); the page
 * links to the record's anchor in the reader. If a title stops matching
 * (e.g. after a re-import), that entry is simply skipped on the page.
 */

export interface ShortPrayerRef {
  section: string;
  /** Case-insensitive substring of the record's English title. */
  titleMatch: string;
  label: string;
  labelZh: string;
  note: string;
}

export interface ShortPrayerGroup {
  title: string;
  titleZh: string;
  intro: string;
  prayers: ShortPrayerRef[];
}

export const shortPrayerGroups: ShortPrayerGroup[] = [
  {
    title: "Start here — any time",
    titleZh: "隨時開始",
    intro: "The prayers that open every hour of the Agpeya, plus two short psalms of praise.",
    prayers: [
      { section: "matins", titleMatch: "Introduction to Every Hour", label: "Introduction to Every Hour", labelZh: "每時辰引言", note: "Opens every hour of prayer." },
      { section: "matins", titleMatch: "The Lord's Prayer", label: "The Lord's Prayer", labelZh: "主禱文", note: "Our Father, who art in heaven…" },
      { section: "sunset", titleMatch: "Psalm 117", label: "Psalm 117", labelZh: "詩篇 117", note: "The shortest psalm — praise the Lord, all nations." },
      { section: "evening-noom", titleMatch: "Psalm 134", label: "Psalm 134", labelZh: "詩篇 134", note: "Bless the Lord by night." },
    ],
  },
  {
    title: "Morning",
    titleZh: "早上",
    intro: "From Matins, the first hour of the day.",
    prayers: [
      { section: "matins", titleMatch: "Come Let Us Kneel Down", label: "Come Let Us Kneel Down", labelZh: "來，讓我們跪下", note: "A short call to begin the day in worship." },
      { section: "matins", titleMatch: "The Prayer of the first hour", label: "Prayer of the First Hour", labelZh: "第一時辰祈禱", note: "The closing prayer of Matins." },
      { section: "matins", titleMatch: "Hail to You", label: "Hail to You", labelZh: "向你致敬", note: "Salutation to the Theotokos." },
    ],
  },
  {
    title: "Through the day",
    titleZh: "日間",
    intro: "The closing prayer of each daytime hour — one for whenever you pause.",
    prayers: [
      { section: "3rd", titleMatch: "The Prayer of the Third Hour", label: "Prayer of the Third Hour", labelZh: "第三時辰祈禱", note: "Mid-morning pause." },
      { section: "6th", titleMatch: "The Prayer of the", label: "Prayer of the Sixth Hour", labelZh: "第六時辰祈禱", note: "Midday pause." },
      { section: "9th", titleMatch: "The Prayer of the Ninth Hour", label: "Prayer of the Ninth Hour", labelZh: "第九時辰祈禱", note: "Afternoon pause." },
      { section: "sunset", titleMatch: "The Prayer of the Eleventh Hour", label: "Prayer of the Eleventh Hour", labelZh: "第十一時辰祈禱", note: "At sunset, giving thanks for the day." },
    ],
  },
  {
    title: "Evening & night",
    titleZh: "晚上與夜間",
    intro: "From the twelfth hour, the Veil (Setar) and the Midnight hour.",
    prayers: [
      { section: "evening-noom", titleMatch: "The Prayer of the Twelfth Hour", label: "Prayer of the Twelfth Hour", labelZh: "第十二時辰祈禱", note: "Before sleep." },
      { section: "setar", titleMatch: "The Prayer of the Veil", label: "Prayer of the Veil (Setar)", labelZh: "帷幕時辰祈禱", note: "A short night prayer of protection." },
      { section: "midnight", titleMatch: "The Midnight Prayer", label: "The Midnight Prayer", labelZh: "午夜祈禱", note: "For waking in the night." },
      { section: "midnight", titleMatch: "Psalm 131", label: "Psalm 131", labelZh: "詩篇 131", note: "A quiet psalm of trust." },
    ],
  },
];

/** The Agpeya hours, for the "pray a full hour" links. */
export const agpeyaHours: { section: string; label: string; labelZh: string; when: string }[] = [
  { section: "matins", label: "Matins — First Hour", labelZh: "晨禱", when: "Morning 早上" },
  { section: "3rd", label: "Third Hour", labelZh: "第三時辰", when: "Mid-morning 上午" },
  { section: "6th", label: "Sixth Hour", labelZh: "第六時辰", when: "Midday 中午" },
  { section: "9th", label: "Ninth Hour", labelZh: "第九時辰", when: "Afternoon 下午" },
  { section: "sunset", label: "Sunset — Eleventh Hour", labelZh: "日落時辰", when: "Sunset 黃昏" },
  { section: "evening-noom", label: "Evening — Twelfth Hour", labelZh: "晚間祈禱", when: "Before sleep 睡前" },
  { section: "setar", label: "Setar (Veil)", labelZh: "帷幕時辰", when: "Night 夜間" },
  { section: "midnight", label: "Midnight Hour", labelZh: "午夜時辰", when: "Midnight 午夜" },
];
