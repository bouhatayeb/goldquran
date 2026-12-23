import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DisplayMode, RibbonItem } from '../types/quran';
import { AyahRosette, SurahCartouche } from './SurahCartouche';

interface QuranRibbonProps {
  items: RibbonItem[];
  mode: DisplayMode;
  isPlaying: boolean;
  /** Scroll speed in pixels per second */
  speed: number;
  /** Font size in pixels for the main Quranic words */
  fontSize: number;
  /** Trigger object to jump immediately to an item index */
  jumpTarget: { index: number; token: number } | null;
  onActiveChange: (info: {
    surahNumber: number;
    surahName: string;
    juz: number;
    itemIndex: number;
  }) => void;
  onUserInteract: () => void;
  onTogglePlay: () => void;
}

function estimateHeight(item: RibbonItem, fontSize: number, mode: DisplayMode): number {
  switch (item.kind) {
    case 'surah-header':
      return 168;
    case 'basmala':
      return Math.max(88, fontSize * 2.1);
    case 'spacer':
      return item.size === 'lg' ? 420 : 68;
    case 'word':
      return Math.max(88, fontSize * (item.endsAyah ? 2.5 : 1.75));
    case 'ayah': {
      const approxCharsPerLine = mode === 'ayahs' ? Math.max(24, Math.floor(820 / (fontSize * 0.52))) : 16;
      const lines = Math.max(1, Math.ceil(item.text.length / approxCharsPerLine));
      return lines * fontSize * 2.2 + 44;
    }
  }
}

const BUFFER_ABOVE = 10;
const BUFFER_BELOW = 18;

export function QuranRibbon({
  items,
  mode,
  isPlaying,
  speed,
  fontSize,
  jumpTarget,
  onActiveChange,
  onUserInteract,
  onTogglePlay,
}: QuranRibbonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const heightsRef = useRef<Map<number, number>>(new Map());

  // Anchor-based virtual scroll state kept in refs for silky 60-120fps rAF updates
  const anchorIndexRef = useRef(0);
  const anchorOffsetRef = useRef(0);
  const viewportHeightRef = useRef(800);
  const lastFrameRef = useRef<number | null>(null);
  const lastReportedSurahRef = useRef<number>(-1);
  const lastReportedReportTimeRef = useRef<number>(0);

  // Drag / swipe inertia state
  const pointerDownYRef = useRef<number | null>(null);
  const pointerLastYRef = useRef<number | null>(null);
  const pointerMovedRef = useRef(false);

  const [windowAnchor, setWindowAnchor] = useState(0);
  const [measureVersion, setMeasureVersion] = useState(0);

  // Reset measured heights when mode, fontSize, or dataset changes
  useEffect(() => {
    heightsRef.current.clear();
    setMeasureVersion((v) => v + 1);
  }, [items, mode, fontSize]);

  // Track viewport container height
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      viewportHeightRef.current = el.clientHeight || window.innerHeight;
      heightsRef.current.clear();
      setMeasureVersion((v) => v + 1);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const getHeight = useCallback(
    (index: number) => {
      const cached = heightsRef.current.get(index);
      if (cached !== undefined && cached > 0) return cached;
      const item = items[index];
      if (!item) return 100;
      return estimateHeight(item, fontSize, mode);
    },
    [items, fontSize, mode]
  );

  // Compute the current rendered slice indices around windowAnchor
  const { startIndex, endIndex } = useMemo(() => {
    const total = items.length;
    if (total === 0) return { startIndex: 0, endIndex: -1 };
    const start = Math.max(0, windowAnchor - BUFFER_ABOVE);
    const end = Math.min(total - 1, windowAnchor + BUFFER_BELOW);
    return { startIndex: start, endIndex: end };
  }, [items.length, windowAnchor]);

  // Compute vertical transform so the item at `anchorIndex` sits at `-anchorOffset`
  const applyTransform = useCallback(
    (windowStart: number) => {
      const trackEl = trackRef.current;
      if (!trackEl) return;
      const anchor = anchorIndexRef.current;
      let offsetAboveAnchor = 0;
      for (let i = windowStart; i < anchor; i++) {
        offsetAboveAnchor += getHeight(i);
      }
      const translateY = -(offsetAboveAnchor + anchorOffsetRef.current);
      trackEl.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
    },
    [getHeight]
  );

  // Report active surah/juz near the visual center of the viewport
  const reportActiveItem = useCallback(
    (force = false) => {
      const now = performance.now();
      if (!force && now - lastReportedReportTimeRef.current < 220) return;

      const centerTarget = viewportHeightRef.current * 0.45;
      let y = -anchorOffsetRef.current;
      let idx = anchorIndexRef.current;
      while (idx < items.length - 1) {
        const h = getHeight(idx);
        if (y + h >= centerTarget) break;
        y += h;
        idx += 1;
      }

      const item = items[idx];
      if (!item) return;

      if (force || item.surahNumber !== lastReportedSurahRef.current || now - lastReportedReportTimeRef.current > 900) {
        lastReportedSurahRef.current = item.surahNumber;
        lastReportedReportTimeRef.current = now;
        onActiveChange({
          surahNumber: item.surahNumber,
          surahName: item.surahName,
          juz: item.juz,
          itemIndex: idx,
        });
      }
    },
    [getHeight, items, onActiveChange]
  );

  // Advance or rewind scroll position by `deltaPx` cleanly across virtual item boundaries
  const scrollByDelta = useCallback(
    (deltaPx: number) => {
      const total = items.length;
      if (total === 0) return;

      let anchor = anchorIndexRef.current;
      let offset = anchorOffsetRef.current + deltaPx;

      if (deltaPx >= 0) {
        while (offset >= getHeight(anchor)) {
          offset -= getHeight(anchor);
          anchor += 1;
          if (anchor >= total) {
            anchor = 0;
            offset = 0;
            break;
          }
        }
      } else {
        while (offset < 0) {
          if (anchor <= 0) {
            anchor = 0;
            offset = 0;
            break;
          }
          anchor -= 1;
          offset += getHeight(anchor);
        }
      }

      anchorIndexRef.current = anchor;
      anchorOffsetRef.current = offset;

      if (anchor !== windowAnchor) {
        setWindowAnchor(anchor);
      } else {
        const ws = Math.max(0, windowAnchor - BUFFER_ABOVE);
        applyTransform(ws);
      }
    },
    [applyTransform, getHeight, items.length, windowAnchor]
  );

  // Handle explicit jump to a Surah or saved index
  useEffect(() => {
    if (!jumpTarget || items.length === 0) return;
    const clamped = Math.max(0, Math.min(items.length - 1, jumpTarget.index));
    // Place the jumped Surah comfortably below the top medallion so it rises smoothly upward
    anchorIndexRef.current = clamped;
    const vh = viewportHeightRef.current || window.innerHeight;
    anchorOffsetRef.current = clamped <= 2 ? -Math.min(260, vh * 0.28) : -Math.min(130, vh * 0.16);
    setWindowAnchor(clamped);
    lastReportedSurahRef.current = -1;
    requestAnimationFrame(() => {
      applyTransform(Math.max(0, clamped - BUFFER_ABOVE));
      reportActiveItem(true);
    });
  }, [applyTransform, items.length, jumpTarget, reportActiveItem]);

  // Measure actually rendered item heights after layout to eliminate any drift or jumps
  useLayoutEffect(() => {
    const start = Math.max(0, windowAnchor - BUFFER_ABOVE);
    const anchor = anchorIndexRef.current;
    for (let i = startIndex; i <= endIndex; i++) {
      const node = itemRefs.current.get(i);
      if (node) {
        const prev = heightsRef.current.get(i);
        const h = node.getBoundingClientRect().height;
        if (h > 0) {
          if (i === anchor && prev === undefined && anchorOffsetRef.current > 0) {
            const est = estimateHeight(items[i], fontSize, mode);
            anchorOffsetRef.current += h - est;
          }
          heightsRef.current.set(i, h);
        }
      }
    }
    applyTransform(start);
    reportActiveItem(false);
  }, [applyTransform, endIndex, fontSize, items, measureVersion, mode, reportActiveItem, startIndex, windowAnchor]);

  // Core 60-120fps upward scrolling loop (moves from bottom -> top)
  useEffect(() => {
    if (!isPlaying || items.length === 0) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dtSec = Math.min(0.05, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      scrollByDelta(speed * dtSec);
      reportActiveItem(false);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, items.length, reportActiveItem, scrollByDelta, speed]);

  // Mouse wheel manual scroll (works smoothly whether playing or paused)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      onUserInteract();
      scrollByDelta(e.deltaY * 0.9);
      reportActiveItem(false);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [onUserInteract, reportActiveItem, scrollByDelta]);

  // Touch & mouse vertical drag scrolling
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDownYRef.current = e.clientY;
    pointerLastYRef.current = e.clientY;
    pointerMovedRef.current = false;
    onUserInteract();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerLastYRef.current === null) return;
    const dy = pointerLastYRef.current - e.clientY;
    if (pointerDownYRef.current !== null && Math.abs(e.clientY - pointerDownYRef.current) > 8) {
      pointerMovedRef.current = true;
    }
    pointerLastYRef.current = e.clientY;
    if (Math.abs(dy) > 0.5) {
      scrollByDelta(dy);
      reportActiveItem(false);
    }
  };

  const handlePointerUp = () => {
    const wasTap = pointerDownYRef.current !== null && !pointerMovedRef.current;
    pointerDownYRef.current = null;
    pointerLastYRef.current = null;
    pointerMovedRef.current = false;
    if (wasTap) {
      onTogglePlay();
    }
  };

  const renderedItems = useMemo(() => {
    if (endIndex < startIndex) return [];
    const slice: { index: number; item: RibbonItem }[] = [];
    for (let i = startIndex; i <= endIndex; i++) {
      slice.push({ index: i, item: items[i] });
    }
    return slice;
  }, [endIndex, items, startIndex]);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative h-full w-full overflow-hidden ribbon-mask touch-none cursor-grab active:cursor-grabbing"
      aria-live="off"
    >
      {/* Subtle central gilded ribbon aura */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 ${
          mode === 'words'
            ? 'w-full max-w-[420px] border-x border-[#d4a843]/22 bg-gradient-to-r from-transparent via-[#161006]/45 to-transparent'
            : 'w-full max-w-[920px]'
        }`}
      />

      <div
        ref={trackRef}
        className="will-change-transform flex flex-col items-center w-full"
      >
        {renderedItems.map(({ index, item }) => (
          <div
            key={item.key}
            ref={(node) => {
              if (node) {
                itemRefs.current.set(index, node);
              } else {
                itemRefs.current.delete(index);
              }
            }}
            className={`w-full flex flex-col items-center ${
              mode === 'words' ? 'max-w-[420px]' : 'max-w-[860px]'
            }`}
          >
            {item.kind === 'spacer' && (
              <div
                aria-hidden="true"
                style={{ height: item.size === 'lg' ? '48vh' : '64px' }}
              />
            )}

            {item.kind === 'surah-header' && (
              <SurahCartouche
                surahNumber={item.surahNumber}
                surahName={item.surahName}
                type={item.type}
                ayahCount={item.ayahCount}
              />
            )}

            {item.kind === 'basmala' && (
              <div className="w-full py-5 sm:py-7 px-4 text-center">
                <p
                  className="font-quran-script gold-ink leading-[2.1] tracking-wide"
                  style={{ fontSize: `${Math.round(fontSize * 1.12)}px` }}
                >
                  {item.text}
                </p>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-3 flex items-center justify-center gap-3 w-44 opacity-60"
                >
                  <span className="h-[1px] flex-1 bg-gradient-to-l from-[#d4a843] to-transparent" />
                  <span className="h-1.5 w-1.5 rotate-45 border border-[#f5db8e]" />
                  <span className="h-[1px] flex-1 bg-gradient-to-r from-[#d4a843] to-transparent" />
                </div>
              </div>
            )}

            {item.kind === 'ayah' && (
              <article className="w-full py-4 sm:py-5 px-3 sm:px-8 text-center border-b border-[#9c7221]/14">
                <p
                  className="font-quran-script gold-ink-solid leading-[2.25] tracking-[0.01em]"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {item.text}
                  <AyahRosette ayahNumber={item.ayahNumber} />
                </p>
              </article>
            )}

            {item.kind === 'word' && (
              <div className="w-full py-3 sm:py-4 px-4 text-center flex flex-col items-center">
                <span
                  className="font-quran-script gold-ink-solid leading-[1.85]"
                  style={{ fontSize: `${Math.round(fontSize * 1.48)}px` }}
                >
                  {item.word}
                </span>
                {item.endsAyah && (
                  <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[#c7a14f]">
                    <span className="h-[1px] w-10 bg-gradient-to-l from-[#d4a843]/60 to-transparent" />
                    <span style={{ fontSize: `${Math.max(20, Math.round(fontSize * 0.72))}px` }}>
                      <AyahRosette ayahNumber={item.ayahNumber} />
                    </span>
                    <span className="h-[1px] w-10 bg-gradient-to-r from-[#d4a843]/60 to-transparent" />
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
