import {
  BookOpen,
  EyeOff,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import type { DisplayMode } from '../types/quran';
import { toArabicDigits } from '../utils/quran';

interface ControlBarProps {
  visible: boolean;
  isPlaying: boolean;
  mode: DisplayMode;
  speed: number;
  fontSize: number;
  isFullscreen: boolean;
  onTogglePlay: () => void;
  onModeChange: (mode: DisplayMode) => void;
  onSpeedChange: (speed: number) => void;
  onFontSizeChange: (size: number) => void;
  onOpenSurahDrawer: () => void;
  onToggleFullscreen: () => void;
  onHideChrome: () => void;
  onKeepAlive: () => void;
}

export function ControlBar({
  visible,
  isPlaying,
  mode,
  speed,
  fontSize,
  isFullscreen,
  onTogglePlay,
  onModeChange,
  onSpeedChange,
  onFontSizeChange,
  onOpenSurahDrawer,
  onToggleFullscreen,
  onHideChrome,
  onKeepAlive,
}: ControlBarProps) {
  return (
    <div
      onMouseEnter={onKeepAlive}
      onFocus={onKeepAlive}
      className={`fixed bottom-[26px] sm:bottom-[34px] left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-72px)] sm:max-w-[calc(100vw-112px)] transition-all duration-300 ease-out ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-1.5 bg-[#090704]/92 backdrop-blur-md border border-[#d4a843]/45 rounded-lg shadow-[0_12px_36px_rgba(0,0,0,0.88)] overflow-x-auto">
        {/* Play / Pause */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          title={isPlaying ? 'إيقاف مؤقت (مسافة)' : 'تشغيل (مسافة)'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-gradient-to-b from-[#e9c466] to-[#b58325] text-[#080603] hover:from-[#f8e19b] hover:to-[#cfa03e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors shrink-0 cursor-pointer"
        >
          {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
        </button>

        {/* Surah Index */}
        <button
          type="button"
          onClick={onOpenSurahDrawer}
          className="inline-flex h-10 items-center gap-1.5 px-3 rounded-md border border-[#d4a843]/35 bg-[#120d06] text-xs sm:text-sm text-[#f3d88b] hover:border-[#f5db8e] hover:bg-[#1a1308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="h-4 w-4 text-[#d9ab47]" />
          <span>السور</span>
        </button>

        <span aria-hidden="true" className="h-5 w-[1px] bg-[#9c7221]/35 shrink-0" />

        {/* Mode selector: Ayahs vs Word-by-word */}
        <div
          role="group"
          aria-label="نمط العرض"
          className="flex items-center p-0.5 rounded-md bg-[#0f0b05] border border-[#9c7221]/35 shrink-0"
        >
          <button
            type="button"
            onClick={() => onModeChange('ayahs')}
            className={`px-2.5 sm:px-3 h-9 text-xs sm:text-sm rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'ayahs'
                ? 'bg-[#2a1f0d] text-[#f9e5a6] border border-[#d4a843]/55'
                : 'text-[#b79447] hover:text-[#f3d88b]'
            }`}
          >
            آيات
          </button>
          <button
            type="button"
            onClick={() => onModeChange('words')}
            className={`px-2.5 sm:px-3 h-9 text-xs sm:text-sm rounded-[5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'words'
                ? 'bg-[#2a1f0d] text-[#f9e5a6] border border-[#d4a843]/55'
                : 'text-[#b79447] hover:text-[#f3d88b]'
            }`}
          >
            كلمات
          </button>
        </div>

        <span aria-hidden="true" className="hidden md:inline-block h-5 w-[1px] bg-[#9c7221]/35 shrink-0" />

        {/* Speed slider */}
        <div className="hidden md:flex items-center gap-2 shrink-0 px-1">
          <label htmlFor="ribbon-speed" className="text-xs text-[#c7a14f] whitespace-nowrap">
            السرعة
          </label>
          <input
            id="ribbon-speed"
            type="range"
            min={16}
            max={160}
            step={4}
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="gold-slider w-24"
          />
          <span className="w-7 text-center text-xs text-[#f3d88b] tabular-nums">
            {toArabicDigits(speed)}
          </span>
        </div>

        {/* Font Size */}
        <div className="hidden sm:flex items-center gap-1 shrink-0">
          <span aria-hidden="true" className="h-5 w-[1px] bg-[#9c7221]/35 mx-1 shrink-0" />
          <button
            type="button"
            onClick={() => onFontSizeChange(Math.max(22, fontSize - 4))}
            aria-label="تصغير الخط"
            title="تصغير الخط"
            className="inline-flex h-10 w-9 items-center justify-center rounded-md text-[#d9ab47] hover:text-[#fff2c6] hover:bg-[#1a1308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors shrink-0 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs text-[#c7a14f] tabular-nums whitespace-nowrap min-w-[22px] text-center">
            {toArabicDigits(fontSize)}
          </span>
          <button
            type="button"
            onClick={() => onFontSizeChange(Math.min(64, fontSize + 4))}
            aria-label="تكبير الخط"
            title="تكبير الخط"
            className="inline-flex h-10 w-9 items-center justify-center rounded-md text-[#d9ab47] hover:text-[#fff2c6] hover:bg-[#1a1308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <span aria-hidden="true" className="h-5 w-[1px] bg-[#9c7221]/35 shrink-0" />

        {/* Fullscreen toggle */}
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
          title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة (F)'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#d9ab47] hover:text-[#fff2c6] hover:bg-[#1a1308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors shrink-0 cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        {/* Hide controls for uninterrupted display */}
        <button
          type="button"
          onClick={onHideChrome}
          aria-label="إخفاء الشريط"
          title="إخفاء الشريط (H)"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#d9ab47] hover:text-[#fff2c6] hover:bg-[#1a1308] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7e3a1] transition-colors shrink-0 cursor-pointer"
        >
          <EyeOff className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
