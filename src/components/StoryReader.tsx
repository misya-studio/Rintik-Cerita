import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Star,
  BookOpen,
  Maximize2,
  Heart,
  RotateCcw,
  Sparkles,
  Hand,
  Repeat,
} from 'lucide-react';
import { NarrationSpeed, ReaderLayoutMode, Story, StoryHotspot } from '../types/story';
import {
  playCelebrationFanfare,
  playGentleTap,
  playPageFlip,
  playSoundEffect,
} from '../utils/audioEngine';
import {
  speakShortText,
  startPageNarration,
  stopNarration,
  tokenizeWords,
} from '../utils/narrator';
import { AmbientLayer } from './AmbientLayer';
import { TouchBurst, TouchBurstLayer } from './TouchBurstLayer';

interface StoryReaderProps {
  story: Story;
  initialPageIndex: number;
  isFavorite: boolean;
  discoveredHotspots: Record<string, boolean>;
  narrationSpeed: NarrationSpeed;
  sfxEnabled: boolean;
  autoTurn: boolean;
  layoutMode: ReaderLayoutMode;
  onClose: () => void;
  onPageChange: (storyId: string, pageIndex: number) => void;
  onCompleteStory: (storyId: string) => void;
  onDiscoverHotspot: (hotspotId: string) => void;
  onToggleFavorite: (storyId: string) => void;
  onSpeedChange: (speed: NarrationSpeed) => void;
  onToggleSfx: () => void;
  onToggleAutoTurn: () => void;
  onLayoutModeChange: (mode: ReaderLayoutMode) => void;
}

const SPEED_OPTIONS: { value: NarrationSpeed; label: string }[] = [
  { value: 'slow', label: 'Pelan' },
  { value: 'normal', label: 'Normal' },
  { value: 'fast', label: 'Cepat' },
];

export function StoryReader({
  story,
  initialPageIndex,
  isFavorite,
  discoveredHotspots,
  narrationSpeed,
  sfxEnabled,
  autoTurn,
  layoutMode,
  onClose,
  onPageChange,
  onCompleteStory,
  onDiscoverHotspot,
  onToggleFavorite,
  onSpeedChange,
  onToggleSfx,
  onToggleAutoTurn,
  onLayoutModeChange,
}: StoryReaderProps) {
  const safeInitial = Math.min(Math.max(0, initialPageIndex), story.pages.length - 1);
  const [pageIndex, setPageIndex] = useState(safeInitial);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [showCelebration, setShowCelebration] = useState(false);

  const [isNarrating, setIsNarrating] = useState(false);
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [tappedWordIndex, setTappedWordIndex] = useState<number | null>(null);

  const [bursts, setBursts] = useState<TouchBurst[]>([]);
  const [bouncingHotspotId, setBouncingHotspotId] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const stopNarrationRef = useRef<(() => void) | null>(null);
  const autoTurnTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const burstSeqRef = useRef(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const page = story.pages[pageIndex];
  const wordSpans = useMemo(() => tokenizeWords(page.text), [page.text]);

  const storyTotalHotspots = useMemo(
    () => story.pages.reduce((sum, p) => sum + p.hotspots.length, 0),
    [story],
  );
  const storyStarsEarned = useMemo(
    () =>
      story.pages.reduce(
        (sum, p) => sum + p.hotspots.filter((h) => discoveredHotspots[h.id]).length,
        0,
      ),
    [story, discoveredHotspots],
  );
  const pageStarsEarned = page.hotspots.filter((h) => discoveredHotspots[h.id]).length;

  const cancelPlayback = useCallback(() => {
    if (autoTurnTimerRef.current !== null) {
      window.clearTimeout(autoTurnTimerRef.current);
      autoTurnTimerRef.current = null;
    }
    if (stopNarrationRef.current) {
      stopNarrationRef.current();
      stopNarrationRef.current = null;
    } else {
      stopNarration();
    }
    setIsNarrating(false);
    setActiveWordIndex(-1);
  }, []);

  const goToPage = useCallback(
    (targetIdx: number, direction: 'next' | 'prev', keepAutoPlaying = false) => {
      cancelPlayback();
      setImgFailed(false);
      setShowCelebration(false);
      setFlipDirection(direction);
      setPageIndex(targetIdx);
      setBursts([]);
      onPageChange(story.id, targetIdx);
      playPageFlip(sfxEnabled);

      if (keepAutoPlaying) {
        window.setTimeout(() => {
          setShouldAutoStart(true);
        }, 420);
      }
    },
    [cancelPlayback, onPageChange, sfxEnabled, story.id],
  );

  const [shouldAutoStart, setShouldAutoStart] = useState(false);

  const handleFinishStory = useCallback(() => {
    cancelPlayback();
    onCompleteStory(story.id);
    setShowCelebration(true);
    playCelebrationFanfare(sfxEnabled);
  }, [cancelPlayback, onCompleteStory, sfxEnabled, story.id]);

  const handleNextPage = useCallback(
    (keepAutoPlaying = false) => {
      if (pageIndex < story.pages.length - 1) {
        goToPage(pageIndex + 1, 'next', keepAutoPlaying);
      } else {
        handleFinishStory();
      }
    },
    [goToPage, handleFinishStory, pageIndex, story.pages.length],
  );

  const handlePrevPage = useCallback(() => {
    if (showCelebration) {
      setShowCelebration(false);
      return;
    }
    if (pageIndex > 0) {
      goToPage(pageIndex - 1, 'prev', false);
    }
  }, [goToPage, pageIndex, showCelebration]);

  const startNarrationForCurrentPage = useCallback(() => {
    cancelPlayback();
    setIsNarrating(true);
    stopNarrationRef.current = startPageNarration({
      text: page.text,
      speed: narrationSpeed,
      onWordChange: (idx) => setActiveWordIndex(idx),
      onFinish: () => {
        setIsNarrating(false);
        setActiveWordIndex(-1);
        stopNarrationRef.current = null;
        if (autoTurn && pageIndex < story.pages.length - 1) {
          autoTurnTimerRef.current = window.setTimeout(() => {
            handleNextPage(true);
          }, 1250);
        }
      },
    });
  }, [autoTurn, cancelPlayback, handleNextPage, narrationSpeed, page.text, pageIndex, story.pages.length]);

  useEffect(() => {
    if (shouldAutoStart) {
      setShouldAutoStart(false);
      startNarrationForCurrentPage();
    }
  }, [shouldAutoStart, startNarrationForCurrentPage]);

  const toggleNarration = useCallback(() => {
    if (isNarrating) {
      cancelPlayback();
    } else {
      startNarrationForCurrentPage();
    }
  }, [cancelPlayback, isNarrating, startNarrationForCurrentPage]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      cancelPlayback();
    };
  }, [cancelPlayback]);

  // Keyboard shortcuts for desktop/tablet keyboards
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextPage(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevPage();
      } else if (e.key === ' ') {
        e.preventDefault();
        toggleNarration();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextPage, handlePrevPage, onClose, toggleNarration]);

  const spawnBurst = useCallback((xPercent: number, yPercent: number, kind: TouchBurst['kind'], reaction?: string) => {
    const id = (burstSeqRef.current += 1);
    setBursts((prev) => [...prev.slice(-7), { id, xPercent, yPercent, kind, reaction }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1900);
  }, []);

  const handleStageTap = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    playGentleTap(sfxEnabled);
    spawnBurst(xPercent, yPercent, page.touchParticle);
  };

  const handleHotspotTap = (hotspot: StoryHotspot, e: ReactMouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const isNew = !discoveredHotspots[hotspot.id];
    playSoundEffect(isNew ? 'starWin' : hotspot.sound, sfxEnabled);
    if (isNew) {
      onDiscoverHotspot(hotspot.id);
    }
    setBouncingHotspotId(hotspot.id);
    window.setTimeout(() => setBouncingHotspotId((curr) => (curr === hotspot.id ? null : curr)), 650);
    spawnBurst(hotspot.x, hotspot.y, hotspot.particle, hotspot.reaction);

    // Speak cheerful reaction if narrator isn't currently reading the main sentence
    if (!isNarrating) {
      speakShortText(hotspot.reaction, narrationSpeed);
    }
  };

  const handleWordTap = (word: string, idx: number) => {
    const cleanWord = word.replace(/[.,!?;:"'()]/g, '');
    if (!cleanWord) return;
    playGentleTap(sfxEnabled);
    setTappedWordIndex(idx);
    window.setTimeout(() => setTappedWordIndex((curr) => (curr === idx ? null : curr)), 600);
    if (!isNarrating) {
      speakShortText(cleanWord, 'slow');
    }
  };

  // Swipe gestures on the open book container
  const onBookPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const onBookPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) handleNextPage(false);
      else handlePrevPage();
    }
  };

  const isImmersive = layoutMode === 'immersive';

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F5F0E6] text-[#231F1A]">
      {/* Compact reader header */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5DDD0] bg-[#FAF8F3]/95 px-4 py-2.5 backdrop-blur-sm sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => {
              cancelPlayback();
              onClose();
            }}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#231F1A] transition-colors hover:bg-[#ECE5D8] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/35 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Rak Buku</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display truncate text-base font-semibold leading-tight sm:text-lg">
              {story.title}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#6E655A] tabular-nums">
              <span>
                Halaman {page.pageNumber} dari {story.pages.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                {storyStarsEarned}/{storyTotalHotspots}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Layout switch: Dua Halaman vs Layar Penuh */}
          <button
            type="button"
            onClick={() => onLayoutModeChange(isImmersive ? 'spread' : 'immersive')}
            className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] px-3 text-xs font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] sm:inline-flex whitespace-nowrap shrink-0"
            aria-label={isImmersive ? 'Tampilkan mode dua halaman' : 'Tampilkan mode ilustrasi penuh'}
          >
            {isImmersive ? <BookOpen className="h-4 w-4 text-[#0F766E]" /> : <Maximize2 className="h-4 w-4 text-[#0F766E]" />}
            <span>{isImmersive ? 'Dua Halaman' : 'Ilustrasi Penuh'}</span>
          </button>

          {/* Favorite button */}
          <button
            type="button"
            onClick={() => onToggleFavorite(story.id)}
            aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            aria-pressed={isFavorite}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] text-[#6E655A] transition-transform active:scale-95"
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#E45B47] text-[#E45B47]' : ''}`} />
          </button>

          {/* Sound effects toggle */}
          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={sfxEnabled ? 'Matikan efek suara sentuh' : 'Nyalakan efek suara sentuh'}
            aria-pressed={sfxEnabled}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] text-[#231F1A] transition-colors hover:bg-[#EFE9DC]"
          >
            {sfxEnabled ? (
              <Volume2 className="h-4 w-4 text-[#0F766E]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#6E655A]" />
            )}
          </button>
        </div>
      </header>

      {/* Main interactive open-book stage */}
      <main
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-3 py-3 sm:px-6 sm:py-5"
        onPointerDown={onBookPointerDown}
        onPointerUp={onBookPointerUp}
      >
        {/* Tablet-friendly left page-turn arrow */}
        <button
          type="button"
          onClick={handlePrevPage}
          disabled={pageIndex === 0 && !showCelebration}
          aria-label="Halaman sebelumnya"
          className="absolute left-2 top-1/2 z-30 hidden min-h-[56px] min-w-[56px] -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFEFA]/92 text-[#231F1A] shadow-lg ring-1 ring-[#E2D9C9] transition-all hover:scale-105 disabled:pointer-events-none disabled:opacity-25 lg:flex"
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        {/* Celebration end-of-story card */}
        {showCelebration ? (
          <div className="paper-surface relative flex w-full max-w-2xl flex-col items-center overflow-hidden rounded-[28px] px-6 py-10 text-center shadow-[0_24px_60px_-20px_rgba(48,36,20,0.3)] ring-1 ring-[#E5DDD0] sm:px-10">
            {/* Gentle falling celebration stars */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={i}
                  className="animate-confetti absolute -top-4 h-3 w-3 rounded-sm"
                  style={{
                    left: `${6 + ((i * 7) % 88)}%`,
                    backgroundColor: ['#F59E0B', '#E45B47', '#0F766E', '#38BDF8', '#EC4899'][i % 5],
                    animationDelay: `${(i % 6) * 0.18}s`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-500 shadow-inner">
              <Sparkles className="h-8 w-8" />
            </div>

            <h2 className="font-display relative z-10 mt-5 text-3xl font-bold text-[#231F1A] sm:text-4xl">
              Hore, Cerita Selesai!
            </h2>
            <p className="relative z-10 mt-2 text-base font-medium text-[#6E655A]">
              Kamu sudah menyelesaikan <span className="text-[#231F1A]">{story.title}</span>.
            </p>

            <div className="relative z-10 mt-6 flex items-center gap-2 rounded-2xl bg-amber-50 px-5 py-3 text-base font-semibold text-amber-800 ring-1 ring-amber-200 tabular-nums">
              <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
              <span>
                {storyStarsEarned} dari {storyTotalHotspots} bintang ditemukan
              </span>
            </div>

            <div className="relative z-10 mt-6 max-w-md rounded-2xl bg-[#FAF8F3] px-5 py-4 text-sm leading-relaxed text-[#4F473E] ring-1 ring-[#EAE2D3]">
              <p className="font-semibold text-[#0F766E]">Pesan Cerita</p>
              <p className="mt-1">{story.moralMessage}</p>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => goToPage(0, 'prev', false)}
                className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] px-5 text-sm font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Baca Lagi</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#E45B47] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#D04935]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Pilih Cerita Lain</span>
              </button>
            </div>
          </div>
        ) : (
          /* Open physical storybook spread */
          <div
            key={page.id}
            className={`relative flex h-full w-full max-w-[1160px] flex-col overflow-hidden rounded-[24px] bg-[#FFFEFA] shadow-[0_24px_64px_-22px_rgba(52,38,22,0.34)] ring-1 ring-[#E2D9C9] ${
              flipDirection === 'next' ? 'animate-page-next' : 'animate-page-prev'
            } ${isImmersive ? '' : 'md:grid md:grid-cols-[1.18fr_1fr]'}`}
          >
            {/* Center book spine fold shadow on spread mode */}
            {!isImmersive && (
              <div
                className="book-spine-shadow pointer-events-none absolute inset-y-0 left-[54.1%] z-20 hidden w-12 -translate-x-1/2 md:block"
                aria-hidden="true"
              />
            )}

            {/* Left / Main Zone: Interactive Colorful Illustrated Page */}
            <div
              ref={stageRef}
              onClick={handleStageTap}
              role="application"
              aria-label={`Ilustrasi interaktif: ${page.imageAlt}. Sentuh gambar untuk melihat animasi.`}
              style={{ backgroundColor: page.matColor }}
              className={`relative cursor-pointer select-none overflow-hidden ${
                isImmersive ? 'h-full w-full' : 'aspect-[4/3] w-full shrink-0 md:aspect-auto md:h-full'
              }`}
            >
              {/* Artwork */}
              {!imgFailed && page.imageUrl ? (
                <img
                  src={page.imageUrl}
                  alt={page.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  draggable={false}
                  style={{
                    objectPosition: page.objectPosition || '50% 50%',
                    transform: `scale(${page.imageScale || 1.07})`,
                  }}
                  className="h-full w-full object-cover transition-transform duration-700"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-[#4F473E]">
                  <BookOpen className="h-12 w-12 opacity-60" />
                  <p className="font-display text-lg font-semibold">{page.chapterTitle}</p>
                </div>
              )}

              {/* Subtle living world animations */}
              <AmbientLayer theme={page.ambientTheme} />

              {/* Tappable character hotspots (collectible discovery stars) */}
              {page.hotspots.map((hotspot) => {
                const isDiscovered = Boolean(discoveredHotspots[hotspot.id]);
                const isBouncing = bouncingHotspotId === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    onClick={(e) => handleHotspotTap(hotspot, e)}
                    aria-label={`${hotspot.label}. Ketuk untuk berinteraksi.`}
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                    className={`absolute z-10 flex min-h-[52px] min-w-[52px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                      isBouncing ? 'animate-hotspot-bounce' : ''
                    }`}
                  >
                    {!isDiscovered && (
                      <span
                        className="animate-hotspot-ring pointer-events-none absolute h-10 w-10 rounded-full border-2 border-amber-200 bg-amber-300/20"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-transform active:scale-90 ${
                        isDiscovered
                          ? 'bg-amber-400/95 text-white ring-2 ring-white/90'
                          : 'bg-[#FFFEFA]/85 text-amber-500 ring-2 ring-amber-300/90 backdrop-blur-[2px]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isDiscovered ? 'fill-white' : 'fill-amber-300/60'}`} />
                    </span>
                  </button>
                );
              })}

              {/* Touch-anywhere animation burst particles & reaction bubbles */}
              <TouchBurstLayer bursts={bursts} />

              {/* Soft touch hint floating top-left */}
              <div className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                <Hand className="h-3.5 w-3.5 text-amber-300" />
                <span>{page.touchHint}</span>
              </div>

              {/* Page star counter top-right */}
              <div className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <span>
                  {pageStarsEarned}/{page.hotspots.length}
                </span>
              </div>

              {/* Immersive mode text scrim overlay */}
              {isImmersive && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/82 via-black/58 to-transparent px-6 pb-6 pt-16 text-white sm:px-10"
                >
                  <p className="text-xs font-medium text-amber-200">{page.chapterTitle}</p>
                  <p className="mt-2 max-w-4xl text-lg leading-relaxed sm:text-2xl">
                    {wordSpans.map((ws) => {
                      const isActive = ws.index === activeWordIndex;
                      const isTapped = ws.index === tappedWordIndex;
                      return (
                        <span key={ws.index}>
                          <button
                            type="button"
                            onClick={() => handleWordTap(ws.word, ws.index)}
                            className={`rounded-md px-0.5 transition-colors ${
                              isActive
                                ? 'bg-amber-300 text-[#231F1A] shadow-sm'
                                : isTapped
                                  ? 'bg-white/30 text-white'
                                  : 'hover:bg-white/15'
                            }`}
                          >
                            {ws.word}
                          </button>{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Right Companion Paper Page: Story Text & Read-Along */}
            {!isImmersive && (
              <div className="paper-surface relative flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-6 py-6 sm:px-9 sm:py-8">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6E655A]">
                    <span>{page.chapterTitle}</span>
                    <span className="tabular-nums">Hal. {page.pageNumber}</span>
                  </div>

                  <div className="my-4 h-px w-full bg-[#ECE5D8]" />

                  {/* Read-along interactive story prose */}
                  <p className="text-[19px] font-medium leading-[1.72] tracking-[-0.005em] text-[#231F1A] sm:text-[22px] lg:text-[24px]">
                    {wordSpans.map((ws) => {
                      const isActive = ws.index === activeWordIndex;
                      const isTapped = ws.index === tappedWordIndex;
                      return (
                        <span key={ws.index}>
                          <button
                            type="button"
                            onClick={() => handleWordTap(ws.word, ws.index)}
                            className={`inline rounded-lg px-1 py-0.5 text-left transition-all duration-150 ${
                              isActive
                                ? 'bg-amber-300/90 text-[#1C1917] shadow-sm scale-[1.03]'
                                : isTapped
                                  ? 'bg-teal-100 text-[#0F766E]'
                                  : 'hover:bg-[#F3ECE0]'
                            }`}
                          >
                            {ws.word}
                          </button>{' '}
                        </span>
                      );
                    })}
                  </p>
                </div>

                {/* Discovery checklist footer inside right page */}
                <div className="mt-8 border-t border-[#ECE5D8] pt-4">
                  <p className="text-xs font-medium text-[#6E655A]">
                    Temukan di halaman ini (sentuh bintang di gambar):
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
                    {page.hotspots.map((h) => {
                      const found = Boolean(discoveredHotspots[h.id]);
                      return (
                        <span
                          key={h.id}
                          className={`inline-flex items-center gap-1.5 ${
                            found ? 'text-[#0F766E]' : 'text-[#8C8175]'
                          }`}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              found ? 'fill-amber-400 text-amber-500' : 'text-[#C8BCAE]'
                            }`}
                          />
                          <span>{h.label}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tablet-friendly right page-turn arrow */}
        {!showCelebration && (
          <button
            type="button"
            onClick={() => handleNextPage(false)}
            aria-label={pageIndex < story.pages.length - 1 ? 'Halaman berikutnya' : 'Selesaikan cerita'}
            className="absolute right-2 top-1/2 z-30 hidden min-h-[56px] min-w-[56px] -translate-y-1/2 items-center justify-center rounded-full bg-[#FFFEFA]/92 text-[#231F1A] shadow-lg ring-1 ring-[#E2D9C9] transition-all hover:scale-105 lg:flex"
          >
            <ChevronRight className="h-7 w-7" />
          </button>
        )}
      </main>

      {/* Bottom thumb-zone narration & page navigation bar */}
      <footer className="shrink-0 border-t border-[#E5DDD0] bg-[#FAF8F3]/95 px-4 py-3 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3">
          {/* Primary narration action + speed control */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleNarration}
              disabled={showCelebration}
              className="flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#E45B47] px-5 text-sm font-semibold text-white shadow-sm transition-transform hover:bg-[#D04935] active:scale-[0.98] disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              {isNarrating ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
              <span>{isNarrating ? 'Jeda Narasi' : 'Bacakan'}</span>
            </button>

            <div
              className="hidden items-center gap-1 rounded-xl bg-[#ECE5D8] p-1 sm:flex"
              role="group"
              aria-label="Kecepatan suara narasi"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSpeedChange(opt.value)}
                  className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    narrationSpeed === opt.value
                      ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                      : 'text-[#6E655A] hover:text-[#231F1A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleAutoTurn}
              aria-pressed={autoTurn}
              className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                autoTurn
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#DFD6C7] bg-[#FFFEFA] text-[#6E655A] hover:text-[#231F1A]'
              }`}
            >
              <Repeat className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Otomatis</span>
            </button>
          </div>

          {/* Interactive page dots */}
          <div className="hidden items-center gap-2 md:flex" role="tablist" aria-label="Pilih halaman">
            {story.pages.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={idx === pageIndex && !showCelebration}
                aria-label={`Halaman ${idx + 1}`}
                onClick={() => goToPage(idx, idx >= pageIndex ? 'next' : 'prev', false)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === pageIndex && !showCelebration
                    ? 'w-8 bg-[#E45B47]'
                    : 'w-2.5 bg-[#D5CBB9] hover:bg-[#B8AA95]'
                }`}
              />
            ))}
          </div>

          {/* Mobile/Tablet bottom prev/next page buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={pageIndex === 0 && !showCelebration}
              aria-label="Halaman sebelumnya"
              className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] text-[#231F1A] transition-colors hover:bg-[#EFE9DC] disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleNextPage(false)}
              disabled={showCelebration}
              aria-label={pageIndex < story.pages.length - 1 ? 'Halaman berikutnya' : 'Selesai'}
              className="flex min-h-[48px] items-center gap-1 rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] px-4 text-sm font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] disabled:opacity-35 whitespace-nowrap shrink-0"
            >
              <span>{pageIndex < story.pages.length - 1 ? 'Lanjut' : 'Selesai'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
