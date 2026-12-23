import type { DisplayMode, QuranRibbonDataset, RawSurah, RibbonItem, SurahSummary } from '../types/quran';

export const CANONICAL_BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

/**
 * Removes Arabic diacritics, tatweel, and Uthmani annotation marks for clean searching.
 */
export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\uFEFF]/g, '')
    .replace(/ٱ/g, 'ا')
    .replace(/[إأآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Strips leading "سورة " prefix when building display labels or search tokens.
 */
export function cleanSurahDisplayName(name: string): string {
  return name.replace(/\uFEFF/g, '').trim();
}

/**
 * Standalone Uthmani pause/ornament symbols that should stay attached to their neighbor word
 * in word-by-word scrolling mode so they never float alone on a line.
 */
const STANDALONE_MARK_RE = /^[\u06D6-\u06ED۞۩]+$/;

function splitAyahIntoWords(text: string): string[] {
  const rawTokens = text.trim().split(/\s+/).filter(Boolean);
  const words: string[] = [];

  for (const token of rawTokens) {
    if (STANDALONE_MARK_RE.test(token)) {
      if (words.length > 0) {
        words[words.length - 1] = `${words[words.length - 1]} ${token}`;
      }
      // Leading Rub el Hizb mark ۞ attaches to the following word
      else {
        words.push(token);
      }
      continue;
    }

    if (words.length === 1 && STANDALONE_MARK_RE.test(words[0])) {
      words[0] = `${words[0]} ${token}`;
      continue;
    }

    words.push(token);
  }

  return words;
}

/**
 * Splits off the leading Basmala (first 4 words) from ayah 1 of surahs 2-114 except Surah 9.
 * Surah 1 keeps Basmala as Ayah 1 per Hafs 'an 'Asim tradition.
 */
function stripBasmalaPrefix(surahNumber: number, ayahNumber: number, rawText: string): string {
  const cleaned = rawText.replace(/^\uFEFF/, '').trim();
  if (surahNumber !== 1 && surahNumber !== 9 && ayahNumber === 1) {
    const tokens = cleaned.split(' ');
    if (tokens.length > 4) {
      return tokens.slice(4).join(' ').trim();
    }
  }
  return cleaned;
}

let cachedSurahs: RawSurah[] | null = null;

export async function loadRawQuran(): Promise<RawSurah[]> {
  if (cachedSurahs) {
    return cachedSurahs;
  }
  const response = await fetch('/data/quran-uthmani.json');
  if (!response.ok) {
    throw new Error(`تعذر تحميل ملف القرآن الكريم (${response.status})`);
  }
  const payload = (await response.json()) as { surahs?: RawSurah[] };
  if (!payload.surahs || payload.surahs.length !== 114) {
    throw new Error('بيانات القرآن الكريم غير مكتملة');
  }
  cachedSurahs = payload.surahs;
  return cachedSurahs;
}

export function buildRibbonDataset(rawSurahs: RawSurah[], mode: DisplayMode): QuranRibbonDataset {
  const items: RibbonItem[] = [];
  const surahs: SurahSummary[] = [];
  let totalAyahs = 0;
  let totalWords = 0;

  // Initial breathing room so Al-Fatihah glides gently up from the bottom edge
  items.push({
    kind: 'spacer',
    key: 'opening-spacer',
    surahNumber: 1,
    surahName: cleanSurahDisplayName(rawSurahs[0].name),
    juz: 1,
    size: 'lg',
  });

  for (const surah of rawSurahs) {
    const cleanName = cleanSurahDisplayName(surah.name);
    const startIndex = items.length;
    const firstJuz = surah.ayahs[0]?.j ?? 1;

    surahs.push({
      number: surah.n,
      name: cleanName,
      cleanName: normalizeArabic(cleanName),
      normalizedSearch: normalizeArabic(`${surah.n} ${cleanName} ${surah.type}`),
      type: surah.type,
      ayahCount: surah.ayahs.length,
      firstJuz,
      startIndex,
    });

    items.push({
      kind: 'surah-header',
      key: `h-${surah.n}`,
      surahNumber: surah.n,
      surahName: cleanName,
      type: surah.type,
      ayahCount: surah.ayahs.length,
      juz: firstJuz,
    });

    // Display illuminated Basmala above every surah except Al-Fatihah (where it is Ayah 1) and At-Tawbah
    if (surah.n !== 1 && surah.n !== 9) {
      items.push({
        kind: 'basmala',
        key: `b-${surah.n}`,
        surahNumber: surah.n,
        surahName: cleanName,
        juz: firstJuz,
        text: CANONICAL_BASMALA,
      });
    }

    for (const ayah of surah.ayahs) {
      totalAyahs += 1;
      const text = stripBasmalaPrefix(surah.n, ayah.n, ayah.t);
      const words = splitAyahIntoWords(text);
      totalWords += words.length;

      if (mode === 'ayahs') {
        items.push({
          kind: 'ayah',
          key: `a-${surah.n}-${ayah.n}`,
          surahNumber: surah.n,
          surahName: cleanName,
          ayahNumber: ayah.n,
          juz: ayah.j,
          page: ayah.p,
          text,
        });
      } else {
        for (let i = 0; i < words.length; i++) {
          items.push({
            kind: 'word',
            key: `w-${surah.n}-${ayah.n}-${i}`,
            surahNumber: surah.n,
            surahName: cleanName,
            ayahNumber: ayah.n,
            juz: ayah.j,
            word: words[i],
            endsAyah: i === words.length - 1,
          });
        }
      }
    }

    items.push({
      kind: 'spacer',
      key: `sp-${surah.n}`,
      surahNumber: surah.n,
      surahName: cleanName,
      juz: surah.ayahs[surah.ayahs.length - 1]?.j ?? firstJuz,
      size: 'sm',
    });
  }

  // Closing space before looping seamlessly back to Al-Fatihah
  items.push({
    kind: 'spacer',
    key: 'closing-spacer',
    surahNumber: 114,
    surahName: cleanSurahDisplayName(rawSurahs[113].name),
    juz: 30,
    size: 'lg',
  });

  return {
    items,
    surahs,
    totalAyahs,
    totalWords,
  };
}
