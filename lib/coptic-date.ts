/**
 * Gregorian -> Coptic calendar conversion (Julian Day Number method).
 *
 * Coptic epoch: 1 Tout 1 AM = Julian Day Number 1825030.
 * The Coptic year has 12 months of 30 days plus Nasie (5 days, 6 in a
 * leap year). Leap years are those where year % 4 === 3, which the
 * arithmetic below encodes via the 1461-day four-year cycle.
 *
 * Verified: 11 Sep 2026 -> 1 Tout 1743; 10 Sep 2026 -> 5 Nasie 1742;
 * 1 Jan 2027 -> 23 Kiahk 1743; 7 Jan 2026 -> 29 Kiahk 1742 (Nativity).
 */

export interface CopticDate {
  year: number; // Anno Martyrum
  month: number; // 1-13
  day: number; // 1-30 (1-6 for Nasie)
  monthName: string;
  monthKey: string; // matches Synaxarium section_key prefix, e.g. "toba"
  /** Synaxarium section_key for this day, e.g. "toba-23". */
  synaxariumSection: string;
  label: string; // e.g. "23 Toba 1743 AM"
}

export const COPTIC_MONTHS: { name: string; key: string; arabic: string }[] = [
  { name: "Tout", key: "tout", arabic: "توت" },
  { name: "Baba", key: "baba", arabic: "بابه" },
  { name: "Hator", key: "hator", arabic: "هاتور" },
  { name: "Kiahk", key: "kiahk", arabic: "كيهك" },
  { name: "Toba", key: "toba", arabic: "طوبه" },
  { name: "Amshir", key: "amshir", arabic: "أمشير" },
  { name: "Baramhat", key: "baramhat", arabic: "برمهات" },
  { name: "Baramouda", key: "baramouda", arabic: "برموده" },
  { name: "Bashans", key: "bashans", arabic: "بشنس" },
  { name: "Paona", key: "paona", arabic: "بؤونه" },
  { name: "Epep", key: "epep", arabic: "أبيب" },
  { name: "Mesra", key: "mesra", arabic: "مسرى" },
  { name: "Nasie", key: "nasie", arabic: "النسئ" },
];

const COPTIC_EPOCH_JDN = 1825030;

/** Julian Day Number for a Gregorian calendar date (integer, day starting at noon convention). */
export function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function copticFromGregorian(year: number, month: number, day: number): CopticDate {
  const jdn = gregorianToJdn(year, month, day);
  const copticYear = Math.floor((4 * (jdn - COPTIC_EPOCH_JDN) + 1463) / 1461);
  const yearStart =
    COPTIC_EPOCH_JDN + 365 * (copticYear - 1) + Math.floor(copticYear / 4);
  const dayOfYear = jdn - yearStart; // 0-based
  const copticMonth = Math.floor(dayOfYear / 30) + 1;
  const copticDay = dayOfYear - 30 * (copticMonth - 1) + 1;
  const meta = COPTIC_MONTHS[copticMonth - 1];
  return {
    year: copticYear,
    month: copticMonth,
    day: copticDay,
    monthName: meta.name,
    monthKey: meta.key,
    synaxariumSection: `${meta.key}-${copticDay}`,
    label: `${copticDay} ${meta.name} ${copticYear} AM`,
  };
}

/** Today's date parts in Hong Kong, regardless of server timezone. */
export function hongKongToday(now: Date = new Date()): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? "0");
  return { year: get("year"), month: get("month"), day: get("day") };
}

export function copticTodayHongKong(now: Date = new Date()): CopticDate {
  const { year, month, day } = hongKongToday(now);
  return copticFromGregorian(year, month, day);
}
