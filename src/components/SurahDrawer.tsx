import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { SurahSummary } from '../types/quran';
import { normalizeArabic, toArabicDigits } from '../utils/quran';

interface SurahDrawerProps {
  open: boolean;
  surahs: SurahSummary[];
  activeSurahNumber: number;
  totalAyahs: number;
  totalWords: number;
  onSelectSurah: (surah: SurahSummary) => void;
  onClose: () => void;
}

export function SurahDrawer({
  open,
  surahs,
  activeSurahNumber,
  totalAyahs,
  totalWords,
  onSelectSurah,
  onClose,
}: SurahDrawerProps) {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      const timer = setTimeout(() => searchInputRef.current?.focus(), 140);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(query);
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.normalizedSearch.includes(q) ||
        toArabicDigits(s.number).includes(query.trim()) ||
        String(s.number) === query.trim()
    );
  }, [query, surahs]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-start" role="dialog" aria-modal="true" aria-label="فهرس سور القرآن الكريم">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="إغلاق الفهرس"
        onClick={onClose}
        className="absolute inset-0 bg-black/72 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Slide-over ornate panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[380px] flex-col bg-[#080603] border-l border-[#d4a843]/55 shadow-[0_0_60px_rgba(0,0,0,0.95)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-6 pb-4 border-b border-[#9c7221]/35">
          <div>
            <h2 className="font-quran-script text-2xl gold-ink">فهرس السور</h2>
            <p className="mt-1 text-xs text-[#b89548] tabular-nums">
              ١١٤ سورة · {toArabicDigits(totalAyahs)} آية · {toArabicDigits(totalWords)} كلمة
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#d9ab47] hover:text-[#fff2c6] hover:bg-[#191208] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="px-5 py-3.5 border-b border-[#9c7221]/25">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#a98438]"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم السورة أو رقمها..."
              className="w-full h-10 pr-10 pl-3 rounded-md bg-[#110c05] border border-[#9c7221]/45 text-sm text-[#f5db8e] placeholder:text-[#7f642c] focus:outline-none focus:border-[#f3d789] transition-colors"
            />
          </div>
        </div>

        {/* Surah list */}
        <div className="flex-1 overflow-y-auto gold-scroll px-3 py-2">
          {filteredSurahs.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#9f803c]">
              لا توجد سورة مطابقة للبحث
            </div>
          ) : (
            <ul className="divide-y divide-[#9c7221]/15">
              {filteredSurahs.map((surah) => {
                const isActive = surah.number === activeSurahNumber;
                return (
                  <li key={surah.number}>
                    <button
                      type="button"
                      onClick={() => onSelectSurah(surah)}
                      className={`w-full flex items-center justify-between gap-3 px-3 py-3 text-right rounded-md transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#21180a] text-[#fff1c2]'
                          : 'text-[#e8c973] hover:bg-[#140e06]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border text-xs tabular-nums ${
                            isActive
                              ? 'border-[#f5db8e] bg-[#2f220d] text-[#fff2c6]'
                              : 'border-[#9c7221]/45 bg-[#0e0a04] text-[#c7a14f]'
                          }`}
                        >
                          {toArabicDigits(surah.number)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-quran-script text-lg leading-tight truncate">
                            {surah.name}
                          </div>
                          <div className="mt-0.5 text-xs text-[#a9863c] tabular-nums">
                            {surah.type} · {toArabicDigits(surah.ayahCount)} آية · الجزء {toArabicDigits(surah.firstJuz)}
                          </div>
                        </div>
                      </div>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rotate-45 bg-[#f5db8e] shrink-0"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
