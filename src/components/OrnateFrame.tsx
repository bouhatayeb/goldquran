import { useId, type ReactNode } from 'react';
import { toArabicDigits } from '../utils/quran';

interface OrnateFrameProps {
  currentSurahName: string;
  currentSurahNumber: number;
  currentJuz: number;
  progressRatio: number;
  chromeVisible: boolean;
  onOpenSurahDrawer: () => void;
  children: ReactNode;
}

const SIDE_RAIL_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="58" height="116" viewBox="0 0 58 116">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#8e651b"/>
        <stop offset="32%" stop-color="#f7e29c"/>
        <stop offset="52%" stop-color="#cf9e36"/>
        <stop offset="100%" stop-color="#855d17"/>
      </linearGradient>
    </defs>
    <rect width="58" height="116" fill="#070503"/>
    <line x1="4" y1="0" x2="4" y2="116" stroke="url(#g)" stroke-width="1.8"/>
    <line x1="10" y1="0" x2="10" y2="116" stroke="#d4a843" stroke-width="0.75" stroke-opacity="0.85"/>
    <line x1="48" y1="0" x2="48" y2="116" stroke="#d4a843" stroke-width="0.75" stroke-opacity="0.85"/>
    <line x1="54" y1="0" x2="54" y2="116" stroke="url(#g)" stroke-width="1.8"/>
    <path d="M29 0 C40 16, 44 26, 44 29 C44 32, 40 42, 29 58 C18 42, 14 32, 14 29 C14 26, 18 16, 29 0 Z" fill="#100b05" stroke="url(#g)" stroke-width="1.15"/>
    <path d="M29 58 C40 74, 44 84, 44 87 C44 90, 40 100, 29 116 C18 100, 14 90, 14 87 C14 84, 18 74, 29 58 Z" fill="#100b05" stroke="url(#g)" stroke-width="1.15"/>
    <path d="M10 0 L48 58 L10 116 M48 0 L10 58 L48 116" fill="none" stroke="#b8892c" stroke-width="0.55" stroke-opacity="0.45"/>
    <g transform="translate(29 29)">
      <rect x="-7.5" y="-7.5" width="15" height="15" fill="#070503" stroke="url(#g)" stroke-width="1.05"/>
      <rect x="-7.5" y="-7.5" width="15" height="15" transform="rotate(45)" fill="#070503" stroke="url(#g)" stroke-width="1.05"/>
      <circle cx="0" cy="0" r="2.9" fill="#f5db8e"/>
      <circle cx="0" cy="0" r="1.1" fill="#070503"/>
    </g>
    <g transform="translate(29 87)">
      <rect x="-7.5" y="-7.5" width="15" height="15" fill="#070503" stroke="url(#g)" stroke-width="1.05"/>
      <rect x="-7.5" y="-7.5" width="15" height="15" transform="rotate(45)" fill="#070503" stroke="url(#g)" stroke-width="1.05"/>
      <circle cx="0" cy="0" r="2.9" fill="#f5db8e"/>
      <circle cx="0" cy="0" r="1.1" fill="#070503"/>
    </g>
    <g transform="translate(29 0)"><circle r="3.2" fill="#070503" stroke="#e4c062" stroke-width="0.9"/><circle r="1.2" fill="#f7e3a1"/></g>
    <g transform="translate(29 58)"><circle r="3.2" fill="#070503" stroke="#e4c062" stroke-width="0.9"/><circle r="1.2" fill="#f7e3a1"/></g>
    <g transform="translate(29 116)"><circle r="3.2" fill="#070503" stroke="#e4c062" stroke-width="0.9"/><circle r="1.2" fill="#f7e3a1"/></g>
    <circle cx="15.5" cy="14" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="42.5" cy="14" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="15.5" cy="44" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="42.5" cy="44" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="15.5" cy="72" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="42.5" cy="72" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="15.5" cy="102" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
    <circle cx="42.5" cy="102" r="1.1" fill="#d9ab47" fill-opacity="0.8"/>
  </svg>`
)}")`;

const HORIZONTAL_BAND_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="30" viewBox="0 0 64 30">
    <rect width="64" height="30" fill="#070503"/>
    <line x1="0" y1="4" x2="64" y2="4" stroke="#e4be60" stroke-width="1.4"/>
    <line x1="0" y1="8.5" x2="64" y2="8.5" stroke="#c39333" stroke-width="0.65" stroke-opacity="0.85"/>
    <line x1="0" y1="21.5" x2="64" y2="21.5" stroke="#c39333" stroke-width="0.65" stroke-opacity="0.85"/>
    <line x1="0" y1="26" x2="64" y2="26" stroke="#e4be60" stroke-width="1.4"/>
    <path d="M0 15 Q8 8.5 16 15 T32 15 T48 15 T64 15" fill="none" stroke="#f5db8e" stroke-width="1.05" stroke-opacity="0.92"/>
    <path d="M0 15 Q8 21.5 16 15 T32 15 T48 15 T64 15" fill="none" stroke="#b8892c" stroke-width="0.85" stroke-opacity="0.72"/>
    <circle cx="0" cy="15" r="2.1" fill="#f7e3a1"/>
    <circle cx="32" cy="15" r="2.1" fill="#f7e3a1"/>
    <circle cx="64" cy="15" r="2.1" fill="#f7e3a1"/>
    <circle cx="16" cy="15" r="1.2" fill="#d9ab47"/>
    <circle cx="48" cy="15" r="1.2" fill="#d9ab47"/>
  </svg>`
)}")`;

/**
 * Corner rosette (8-point Islamic Rub el Hizb star medallion with concentric filigree).
 */
function CornerMedallion({ className }: { className: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 80 80"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff0be" />
          <stop offset="38%" stopColor="#d9ab47" />
          <stop offset="72%" stopColor="#9d7120" />
          <stop offset="100%" stopColor="#f3d789" />
        </linearGradient>
      </defs>
      {/* Solid dark corner backing so frame lines terminate cleanly beneath the rosette */}
      <rect x="0" y="0" width="80" height="80" fill="#050403" />
      <path
        d="M6 78 L6 14 Q6 6 14 6 L78 6"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="1.7"
      />
      <path
        d="M12 78 L12 18 Q12 12 18 12 L78 12"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="0.85"
        strokeOpacity="0.85"
      />
      <path
        d="M6 6 L28 28 M6 32 Q22 22 32 6 M10 52 Q36 42 52 10"
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="0.85"
        strokeOpacity="0.68"
      />
      {/* 8-point Rub el Hizb star centered in corner */}
      <g transform="translate(36 36)">
        <rect
          x="-14"
          y="-14"
          width="28"
          height="28"
          fill="#0c0905"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
        />
        <rect
          x="-14"
          y="-14"
          width="28"
          height="28"
          transform="rotate(45)"
          fill="#0c0905"
          stroke={`url(#${gradId})`}
          strokeWidth="1.3"
        />
        <rect
          x="-8.5"
          y="-8.5"
          width="17"
          height="17"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="0.8"
          strokeOpacity="0.85"
        />
        <rect
          x="-8.5"
          y="-8.5"
          width="17"
          height="17"
          transform="rotate(45)"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="0.8"
          strokeOpacity="0.85"
        />
        <circle cx="0" cy="0" r="4.3" fill={`url(#${gradId})`} fillOpacity="0.95" />
        <circle cx="0" cy="0" r="1.8" fill="#050403" />
      </g>
      <circle cx="62" cy="12" r="1.5" fill="#f0d380" />
      <circle cx="12" cy="62" r="1.5" fill="#f0d380" />
      <circle cx="72" cy="12" r="1.1" fill="#c99935" />
      <circle cx="12" cy="72" r="1.1" fill="#c99935" />
    </svg>
  );
}

/**
 * Ornate repeating vertical Islamic illumination strip (الحاشية الجانبية المزخرفة).
 */
function SideOrnamentRail({ side }: { side: 'right' | 'left' }) {
  const isLeft = side === 'left';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 bottom-0 z-20 w-[26px] sm:w-[40px] lg:w-[58px] ${
        isLeft ? 'left-0' : 'right-0'
      }`}
      style={{
        backgroundImage: SIDE_RAIL_SVG,
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
      }}
    >
      <div
        className={`absolute top-0 bottom-0 w-[1px] bg-gradient-to-b from-[#9c7221]/40 via-[#f1d88a]/75 to-[#9c7221]/40 ${
          isLeft ? 'left-full' : 'right-full'
        }`}
      />
      <div
        className={`absolute top-0 bottom-0 w-9 pointer-events-none ${
          isLeft
            ? 'left-full bg-gradient-to-r from-[#d4a843]/10 to-transparent'
            : 'right-full bg-gradient-to-l from-[#d4a843]/10 to-transparent'
        }`}
      />
    </div>
  );
}

/**
 * Horizontal repeating top/bottom braided gold illumination band.
 */
function HorizontalOrnamentBand({ edge }: { edge: 'top' | 'bottom' }) {
  const isTop = edge === 'top';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 right-0 z-20 h-[20px] sm:h-[26px] lg:h-[30px] ${
        isTop ? 'top-0' : 'bottom-0'
      }`}
      style={{
        backgroundImage: HORIZONTAL_BAND_SVG,
        backgroundRepeat: 'repeat-x',
        backgroundSize: 'auto 100%',
        backgroundPosition: 'center',
      }}
    />
  );
}

export function OrnateFrame({
  currentSurahName,
  currentSurahNumber,
  currentJuz,
  progressRatio,
  chromeVisible,
  onOpenSurahDrawer,
  children,
}: OrnateFrameProps) {
  const clampedProgress = Math.max(0, Math.min(1, progressRatio));

  return (
    <div className="relative h-full w-full overflow-hidden obsidian-canvas">
      {/* Main scrolling ribbon area padded safely inside the ornate frame */}
      <main className="relative z-10 h-full w-full px-[30px] sm:px-[48px] lg:px-[72px] py-[28px] sm:py-[36px]">
        {children}
      </main>

      {/* Ornate illuminated borders (الحواشي المزخرفة) */}
      <HorizontalOrnamentBand edge="top" />
      <HorizontalOrnamentBand edge="bottom" />
      <SideOrnamentRail side="right" />
      <SideOrnamentRail side="left" />

      {/* Ultra-fine golden vertical reading progress indicator along the inner right margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed right-[26px] sm:right-[40px] lg:right-[58px] top-[34px] bottom-[34px] z-30 w-[2px] bg-[#9c7221]/18"
      >
        <div
          className="w-full origin-top bg-gradient-to-b from-[#fff2c6] via-[#d4a843] to-[#f1d88a]"
          style={{
            height: '100%',
            transform: `scaleY(${clampedProgress})`,
          }}
        />
      </div>

      {/* Four ornate corner medallions (الزوايا المذهبة) */}
      <CornerMedallion className="fixed top-0 right-0 z-30 h-[44px] w-[44px] sm:h-[62px] sm:w-[62px] lg:h-[78px] lg:w-[78px]" />
      <CornerMedallion className="fixed top-0 left-0 z-30 h-[44px] w-[44px] sm:h-[62px] sm:w-[62px] lg:h-[78px] lg:w-[78px] -scale-x-100" />
      <CornerMedallion className="fixed bottom-0 right-0 z-30 h-[44px] w-[44px] sm:h-[62px] sm:w-[62px] lg:h-[78px] lg:w-[78px] -scale-y-100" />
      <CornerMedallion className="fixed bottom-0 left-0 z-30 h-[44px] w-[44px] sm:h-[62px] sm:w-[62px] lg:h-[78px] lg:w-[78px] -scale-x-100 -scale-y-100" />

      {/* Top center scalloped gold medallion displaying active Surah & Juz */}
      <header
        className={`fixed top-[4px] sm:top-[6px] left-1/2 -translate-x-1/2 z-40 transition-opacity duration-300 ${
          chromeVisible ? 'opacity-100' : 'opacity-75 hover:opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={onOpenSurahDrawer}
          title="فتح فهرس السور"
          className="group relative flex items-center justify-center gap-3 px-6 sm:px-9 py-1.5 sm:py-2 bg-[#080603] border border-[#d4a843]/75 rounded-b-xl rounded-t-sm shadow-[0_6px_28px_rgba(0,0,0,0.85)] hover:border-[#f7e3a1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-1.5 w-1.5 rotate-45 bg-[#d4a843] opacity-80 group-hover:bg-[#fff2c6] transition-colors"
          />
          <span className="font-quran-script text-sm sm:text-base lg:text-lg text-[#f5db8e] tracking-wide">
            {currentSurahName}
          </span>
          <span aria-hidden="true" className="text-[#9c7221] text-xs">
            ·
          </span>
          <span className="text-xs sm:text-[13px] text-[#c9a554] tabular-nums">
            سورة {toArabicDigits(currentSurahNumber)}
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-[#9c7221] text-xs">
            ·
          </span>
          <span className="hidden sm:inline text-xs sm:text-[13px] text-[#c9a554] tabular-nums">
            الجزء {toArabicDigits(currentJuz)}
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block h-1.5 w-1.5 rotate-45 bg-[#d4a843] opacity-80 group-hover:bg-[#fff2c6] transition-colors"
          />
        </button>
      </header>
    </div>
  );
}
