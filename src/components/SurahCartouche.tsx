import { toArabicDigits } from '../utils/quran';

interface SurahCartoucheProps {
  surahNumber: number;
  surahName: string;
  type: 'مكية' | 'مدنية';
  ayahCount: number;
}

/**
 * Ornate gilded Surah opening cartouche (ترويسة السورة المزخرفة).
 */
export function SurahCartouche({ surahNumber, surahName, type, ayahCount }: SurahCartoucheProps) {
  return (
    <div className="mx-auto my-4 w-full max-w-[680px] px-2">
      <div className="relative flex flex-col items-center justify-center py-5 sm:py-6 px-6 sm:px-12 border border-[#d4a843]/70 bg-[#0b0804]/90 rounded-sm shadow-[0_0_40px_rgba(212,168,67,0.08)]">
        {/* Inner hairline frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] border border-[#b8892c]/45 rounded-xs"
        />

        {/* Right & Left Islamic lotus finial medallions */}
        <svg
          aria-hidden="true"
          viewBox="0 0 36 64"
          className="pointer-events-none absolute right-2 sm:right-3.5 top-1/2 -translate-y-1/2 h-11 sm:h-14 w-auto opacity-90"
        >
          <path
            d="M18 4 C28 16, 32 24, 32 32 C32 40, 28 48, 18 60 C8 48, 4 40, 4 32 C4 24, 8 16, 18 4 Z"
            fill="#140f07"
            stroke="#e8c264"
            strokeWidth="1.2"
          />
          <rect
            x="12"
            y="26"
            width="12"
            height="12"
            fill="none"
            stroke="#f5db8e"
            strokeWidth="0.9"
          />
          <rect
            x="12"
            y="26"
            width="12"
            height="12"
            transform="rotate(45 18 32)"
            fill="none"
            stroke="#f5db8e"
            strokeWidth="0.9"
          />
          <circle cx="18" cy="32" r="2.2" fill="#f7e3a1" />
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 36 64"
          className="pointer-events-none absolute left-2 sm:left-3.5 top-1/2 -translate-y-1/2 h-11 sm:h-14 w-auto opacity-90"
        >
          <path
            d="M18 4 C28 16, 32 24, 32 32 C32 40, 28 48, 18 60 C8 48, 4 40, 4 32 C4 24, 8 16, 18 4 Z"
            fill="#140f07"
            stroke="#e8c264"
            strokeWidth="1.2"
          />
          <rect
            x="12"
            y="26"
            width="12"
            height="12"
            fill="none"
            stroke="#f5db8e"
            strokeWidth="0.9"
          />
          <rect
            x="12"
            y="26"
            width="12"
            height="12"
            transform="rotate(45 18 32)"
            fill="none"
            stroke="#f5db8e"
            strokeWidth="0.9"
          />
          <circle cx="18" cy="32" r="2.2" fill="#f7e3a1" />
        </svg>

        {/* Subtle diamond crest on top and bottom rule */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[4px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] rotate-45 border border-[#f5db8e] bg-[#050403]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[4px] left-1/2 -translate-x-1/2 h-[7px] w-[7px] rotate-45 border border-[#f5db8e] bg-[#050403]"
        />

        <h2 className="font-quran-script gold-ink text-2xl sm:text-3xl lg:text-[2.15rem] leading-relaxed text-center px-6">
          {surahName}
        </h2>
        <div className="mt-1 flex items-center gap-2 text-xs sm:text-[13px] text-[#c7a14f]">
          <span className="tabular-nums">سورة رقم {toArabicDigits(surahNumber)}</span>
          <span aria-hidden="true">·</span>
          <span>{type}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{toArabicDigits(ayahCount)} آية</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Illuminated gold Ayah end rosette (فاصل نهاية الآية).
 */
export function AyahRosette({ ayahNumber }: { ayahNumber: number }) {
  const digits = toArabicDigits(ayahNumber);
  return (
    <span
      className="inline-flex items-center justify-center mx-2 align-middle font-quran-script text-[#f3d789] select-none"
      aria-label={`آية ${digits}`}
    >
      <span className="relative inline-flex items-center justify-center h-[1.45em] min-w-[1.45em] px-1">
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="absolute inset-0 h-full w-full"
        >
          <circle
            cx="20"
            cy="20"
            r="16.5"
            fill="#0d0904"
            stroke="#d9ab47"
            strokeWidth="1.6"
          />
          <circle
            cx="20"
            cy="20"
            r="13"
            fill="none"
            stroke="#f5db8e"
            strokeWidth="0.7"
            strokeDasharray="2 2.2"
          />
          <circle cx="20" cy="2" r="1.8" fill="#f7e3a1" />
          <circle cx="20" cy="38" r="1.8" fill="#f7e3a1" />
          <circle cx="2" cy="20" r="1.4" fill="#d9ab47" />
          <circle cx="38" cy="20" r="1.4" fill="#d9ab47" />
        </svg>
        <span
          className="relative z-10 font-arabic tabular-nums leading-none text-[#f7e3a1]"
          style={{ fontSize: digits.length >= 3 ? '0.42em' : '0.48em' }}
        >
          {digits}
        </span>
      </span>
    </span>
  );
}
