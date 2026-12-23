import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ControlBar } from './components/ControlBar';
import { OrnateFrame } from './components/OrnateFrame';
import { QuranRibbon } from './components/QuranRibbon';
import { SurahDrawer } from './components/SurahDrawer';
import type { DisplayMode, RawSurah, SurahSummary } from './types/quran';
import { buildRibbonDataset, loadRawQuran, toArabicDigits } from './utils/quran';

const STORAGE_KEY = 'mishkat-quran-settings-v1';

interface SavedSettings {
  mode: DisplayMode;
  speed: number;
  fontSize: number;
  surahNumber: number;
}

const DEFAULT_SETTINGS: SavedSettings = {
  mode: 'ayahs',
  speed: 44,
  fontSize: 34,
  surahNumber: 1,
};

function loadSettings(): SavedSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SavedSettings>;
    return {
      mode: parsed.mode === 'words' ? 'words' : 'ayahs',
      speed: typeof parsed.speed === 'number' ? Math.max(16, Math.min(160, parsed.speed)) : DEFAULT_SETTINGS.speed,
      fontSize: typeof parsed.fontSize === 'number' ? Math.max(22, Math.min(64, parsed.fontSize)) : DEFAULT_SETTINGS.fontSize,
      surahNumber:
        typeof parsed.surahNumber === 'number' && parsed.surahNumber >= 1 && parsed.surahNumber <= 114
          ? parsed.surahNumber
          : 1,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const initialSettings = useMemo(() => loadSettings(), []);
  const prefersReducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const [rawSurahs, setRawSurahs] = useState<RawSurah[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [mode, setMode] = useState<DisplayMode>(initialSettings.mode);
  const [speed, setSpeed] = useState<number>(initialSettings.speed);
  const [fontSize, setFontSize] = useState<number>(initialSettings.fontSize);
  const [isPlaying, setIsPlaying] = useState<boolean>(!prefersReducedMotion);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [manuallyHidden, setManuallyHidden] = useState(false);

  const [activeInfo, setActiveInfo] = useState({
    surahNumber: initialSettings.surahNumber,
    surahName: 'سُورَةُ ٱلْفَاتِحَةِ',
    juz: 1,
    itemIndex: 0,
  });

  const [jumpTarget, setJumpTarget] = useState<{ index: number; token: number } | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const activeSurahRef = useRef<number>(initialSettings.surahNumber);

  // Load complete authentic Uthmani Quran JSON locally
  useEffect(() => {
    let cancelled = false;
    setLoadError(null);

    loadRawQuran()
      .then((data) => {
        if (!cancelled) {
          setRawSurahs(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'حدث خطأ أثناء تحميل القرآن الكريم');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // Build virtualized ribbon items whenever raw data or display mode changes
  const dataset = useMemo(() => {
    if (!rawSurahs) return null;
    return buildRibbonDataset(rawSurahs, mode);
  }, [rawSurahs, mode]);

  // Jump cleanly to the active/saved Surah when dataset first mounts or mode switches
  useEffect(() => {
    if (!dataset) return;
    const targetSurah =
      dataset.surahs.find((s) => s.number === activeSurahRef.current) ?? dataset.surahs[0];
    if (targetSurah) {
      setActiveInfo((prev) => ({
        ...prev,
        surahNumber: targetSurah.number,
        surahName: targetSurah.name,
        juz: targetSurah.firstJuz,
        itemIndex: targetSurah.startIndex,
      }));
      setJumpTarget({
        index: targetSurah.startIndex,
        token: Date.now() + Math.random(),
      });
    }
  }, [dataset]);

  // Persist user preferences gently to localStorage
  useEffect(() => {
    try {
      const payload: SavedSettings = {
        mode,
        speed,
        fontSize,
        surahNumber: activeInfo.surahNumber,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [mode, speed, fontSize, activeInfo.surahNumber]);

  // Schedule auto-hide for the control bar during uninterrupted playback
  const resetHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    if (drawerOpen || !isPlaying || manuallyHidden) return;
    hideTimerRef.current = window.setTimeout(() => {
      setChromeVisible(false);
    }, 3800);
  }, [drawerOpen, isPlaying, manuallyHidden]);

  const revealChrome = useCallback(() => {
    setManuallyHidden(false);
    setChromeVisible(true);
    resetHideTimer();
  }, [resetHideTimer]);

  useEffect(() => {
    resetHideTimer();
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, [resetHideTimer]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked inside restricted iframes; fail gracefully
    }
  }, []);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) {
        setChromeVisible(true);
      }
      return next;
    });
  }, []);

  const handleSelectSurah = useCallback((surah: SurahSummary) => {
    activeSurahRef.current = surah.number;
    setActiveInfo({
      surahNumber: surah.number,
      surahName: surah.name,
      juz: surah.firstJuz,
      itemIndex: surah.startIndex,
    });
    setJumpTarget({ index: surah.startIndex, token: Date.now() + Math.random() });
    setDrawerOpen(false);
    revealChrome();
  }, [revealChrome]);

  const handleActiveChange = useCallback(
    (info: { surahNumber: number; surahName: string; juz: number; itemIndex: number }) => {
      activeSurahRef.current = info.surahNumber;
      setActiveInfo(info);
    },
    []
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') {
          setDrawerOpen(false);
        }
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        handleTogglePlay();
        revealChrome();
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSpeed((s) => Math.min(160, s + 8));
        revealChrome();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSpeed((s) => Math.max(16, s - 8));
        revealChrome();
      } else if (e.key.toLowerCase() === 'f') {
        void toggleFullscreen();
      } else if (e.key.toLowerCase() === 'h') {
        setManuallyHidden((prev) => {
          const next = !prev;
          setChromeVisible(!next);
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePlay, revealChrome, toggleFullscreen]);

  const progressRatio = dataset && dataset.items.length > 1
    ? activeInfo.itemIndex / (dataset.items.length - 1)
    : 0;

  return (
    <div
      className="h-full w-full overflow-hidden bg-[#050403]"
      onMouseMove={() => {
        if (!manuallyHidden) {
          revealChrome();
        }
      }}
      onClick={() => {
        if (manuallyHidden) {
          revealChrome();
        }
      }}
    >
      <OrnateFrame
        currentSurahName={activeInfo.surahName}
        currentSurahNumber={activeInfo.surahNumber}
        currentJuz={activeInfo.juz}
        progressRatio={progressRatio}
        chromeVisible={chromeVisible}
        onOpenSurahDrawer={() => {
          setDrawerOpen(true);
          setChromeVisible(true);
        }}
      >
        {loadError ? (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <h1 className="font-quran-script text-3xl gold-ink">تعذر تحميل القرآن الكريم</h1>
            <p className="mt-3 max-w-md text-sm text-[#c7a14f]">{loadError}</p>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="mt-6 px-6 py-2.5 rounded-md bg-gradient-to-b from-[#e9c466] to-[#b58325] text-[#080603] text-sm font-bold hover:from-[#f8e19b] hover:to-[#cfa03e] transition-colors cursor-pointer"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : !dataset ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-6 text-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 80 80"
              className="h-16 w-16 animate-spin"
              style={{ animationDuration: '9s' }}
            >
              <rect
                x="16"
                y="16"
                width="48"
                height="48"
                fill="none"
                stroke="#d9ab47"
                strokeWidth="1.6"
              />
              <rect
                x="16"
                y="16"
                width="48"
                height="48"
                transform="rotate(45 40 40)"
                fill="none"
                stroke="#f5db8e"
                strokeWidth="1.6"
              />
              <circle cx="40" cy="40" r="6" fill="#d9ab47" />
            </svg>
            <div className="space-y-1">
              <p className="font-quran-script text-2xl gold-ink">جارٍ تهيئة المصحف الشريف</p>
              <p className="text-xs text-[#b59144] tabular-nums">
                {toArabicDigits(114)} سورة · {toArabicDigits(6236)} آية بالرسم العثماني
              </p>
            </div>
          </div>
        ) : (
          <QuranRibbon
            items={dataset.items}
            mode={mode}
            isPlaying={isPlaying && !drawerOpen}
            speed={speed}
            fontSize={fontSize}
            jumpTarget={jumpTarget}
            onActiveChange={handleActiveChange}
            onUserInteract={() => {
              if (!manuallyHidden) revealChrome();
            }}
            onTogglePlay={() => {
              if (manuallyHidden) {
                revealChrome();
              } else {
                handleTogglePlay();
                revealChrome();
              }
            }}
          />
        )}
      </OrnateFrame>

      {dataset && (
        <>
          <ControlBar
            visible={chromeVisible && !drawerOpen}
            isPlaying={isPlaying}
            mode={mode}
            speed={speed}
            fontSize={fontSize}
            isFullscreen={isFullscreen}
            onTogglePlay={handleTogglePlay}
            onModeChange={(nextMode) => {
              setMode(nextMode);
              revealChrome();
            }}
            onSpeedChange={(nextSpeed) => {
              setSpeed(nextSpeed);
              resetHideTimer();
            }}
            onFontSizeChange={(nextSize) => {
              setFontSize(nextSize);
              resetHideTimer();
            }}
            onOpenSurahDrawer={() => {
              setDrawerOpen(true);
              setChromeVisible(true);
            }}
            onToggleFullscreen={() => void toggleFullscreen()}
            onHideChrome={() => {
              setManuallyHidden(true);
              setChromeVisible(false);
            }}
            onKeepAlive={resetHideTimer}
          />

          <SurahDrawer
            open={drawerOpen}
            surahs={dataset.surahs}
            activeSurahNumber={activeInfo.surahNumber}
            totalAyahs={dataset.totalAyahs}
            totalWords={dataset.totalWords}
            onSelectSurah={handleSelectSurah}
            onClose={() => {
              setDrawerOpen(false);
              revealChrome();
            }}
          />
        </>
      )}
    </div>
  );
}
