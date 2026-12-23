export interface RawAyah {
  /** Ayah number inside the surah (1-based) */
  n: number;
  /** Authentic Uthmani Arabic text */
  t: string;
  /** Juz number (1-30) */
  j: number;
  /** Mushaf page number (1-604) */
  p: number;
}

export interface RawSurah {
  /** Surah number (1-114) */
  n: number;
  /** Arabic surah name with diacritics */
  name: string;
  /** Revelation type in Arabic: مكية | مدنية */
  type: 'مكية' | 'مدنية';
  ayahs: RawAyah[];
}

export interface SurahSummary {
  number: number;
  name: string;
  cleanName: string;
  normalizedSearch: string;
  type: 'مكية' | 'مدنية';
  ayahCount: number;
  firstJuz: number;
  startIndex: number;
}

export type DisplayMode = 'ayahs' | 'words';

export type RibbonItem =
  | {
      kind: 'surah-header';
      key: string;
      surahNumber: number;
      surahName: string;
      type: 'مكية' | 'مدنية';
      ayahCount: number;
      juz: number;
    }
  | {
      kind: 'basmala';
      key: string;
      surahNumber: number;
      surahName: string;
      juz: number;
      text: string;
    }
  | {
      kind: 'ayah';
      key: string;
      surahNumber: number;
      surahName: string;
      ayahNumber: number;
      juz: number;
      page: number;
      text: string;
    }
  | {
      kind: 'word';
      key: string;
      surahNumber: number;
      surahName: string;
      ayahNumber: number;
      juz: number;
      word: string;
      endsAyah: boolean;
    }
  | {
      kind: 'spacer';
      key: string;
      surahNumber: number;
      surahName: string;
      juz: number;
      size: 'sm' | 'lg';
    };

export interface QuranRibbonDataset {
  items: RibbonItem[];
  surahs: SurahSummary[];
  totalAyahs: number;
  totalWords: number;
}
