import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Star, Hand, Volume2 } from 'lucide-react';
import { STORIES, TOTAL_STARS_AVAILABLE } from './data/stories';
import {
  NarrationSpeed,
  ReaderLayoutMode,
  ReaderStateStorage,
  Story,
  StoryCategory,
} from './types/story';
import { DEFAULT_READER_STATE, loadReaderState, saveReaderState } from './utils/storage';
import { syncCharacterAssetsToMemory } from './data/characters';
import { syncRoomAssetsToMemory } from './data/rooms';
import { playGentleTap, playPageFlip } from './utils/audioEngine';
import { BookCoverCard } from './components/BookCoverCard';
import { StoryReader } from './components/StoryReader';
import { StarsModal } from './components/StarsModal';
import { AdminPanel } from './components/AdminPanel';
import { EmotionsPanel } from './components/EmotionsPanel';
import { DailyLifePanel } from './components/DailyLifePanel';
import { ProphetsPanel } from './components/ProphetsPanel';
import { AmbientLayer } from './components/AmbientLayer';
import { TouchBurst, TouchBurstLayer } from './components/TouchBurstLayer';

type FilterTab = 'Semua' | StoryCategory | 'Favorit';

const FILTER_TABS: FilterTab[] = [
  'Semua',
  'Seri Emosi',
  'Seri Kehidupan',
  'Kisah Nabi',
  'Petualangan',
  'Imajinasi',
  'Alam & Musik',
  'Favorit',
];

export default function App() {
  const [readerState, setReaderState] = useState<ReaderStateStorage>(() => loadReaderState());
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('Semua');
  const [starsOpen, setStarsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [showAllShelf, setShowAllShelf] = useState(false);

  // Sync family character & Rumah Zen room assets into localStorage memory on mount
  useEffect(() => {
    syncCharacterAssetsToMemory();
    syncRoomAssetsToMemory();
  }, []);

  // Playful interactive touch preview right on the hero illustration
  const [heroBursts, setHeroBursts] = useState<TouchBurst[]>([]);
  const heroBurstSeq = useRef(0);
  const heroFrameRef = useRef<HTMLDivElement | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const bookshelfRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    saveReaderState(readerState);
  }, [readerState]);

  const activeStory = useMemo(
    () => STORIES.find((s) => s.id === activeStoryId) || null,
    [activeStoryId],
  );

  const featuredStory = useMemo(() => {
    if (readerState.lastStoryId) {
      const found = STORIES.find((s) => s.id === readerState.lastStoryId);
      if (found) return found;
    }
    return STORIES[1]; // Bima dan Paus Bintang as vibrant twilight showcase
  }, [readerState.lastStoryId]);

  const totalStarsEarned = useMemo(
    () =>
      STORIES.reduce(
        (sum, story) =>
          sum +
          story.pages.reduce(
            (pSum, p) => pSum + p.hotspots.filter((h) => readerState.discoveredHotspots[h.id]).length,
            0,
          ),
        0,
      ),
    [readerState.discoveredHotspots],
  );

  const filteredStories = useMemo(() => {
    if (activeFilter === 'Semua') return STORIES;
    if (activeFilter === 'Favorit') {
      return STORIES.filter((s) => readerState.favorites.includes(s.id));
    }
    return STORIES.filter((s) => s.category === activeFilter);
  }, [activeFilter, readerState.favorites]);

  const openStory = (story: Story) => {
    playPageFlip(readerState.sfxEnabled);
    setReaderState((prev) => ({
      ...prev,
      lastStoryId: story.id,
    }));
    setActiveStoryId(story.id);
  };

  const handleContinueReading = () => {
    openStory(featuredStory);
  };

  const handleToggleFavorite = (storyId: string) => {
    playGentleTap(readerState.sfxEnabled);
    setReaderState((prev) => {
      const exists = prev.favorites.includes(storyId);
      return {
        ...prev,
        favorites: exists ? prev.favorites.filter((id) => id !== storyId) : [...prev.favorites, storyId],
      };
    });
  };

  const handlePageChange = (storyId: string, pageIndex: number) => {
    setReaderState((prev) => ({
      ...prev,
      lastStoryId: storyId,
      lastPageByStory: {
        ...prev.lastPageByStory,
        [storyId]: pageIndex,
      },
    }));
  };

  const handleCompleteStory = (storyId: string) => {
    setReaderState((prev) => ({
      ...prev,
      completedStories: prev.completedStories.includes(storyId)
        ? prev.completedStories
        : [...prev.completedStories, storyId],
      lastPageByStory: {
        ...prev.lastPageByStory,
        [storyId]: 0,
      },
    }));
  };

  const handleDiscoverHotspot = (hotspotId: string) => {
    setReaderState((prev) => ({
      ...prev,
      discoveredHotspots: {
        ...prev.discoveredHotspots,
        [hotspotId]: true,
      },
    }));
  };

  const handleSpeedChange = (speed: NarrationSpeed) => {
    setReaderState((prev) => ({ ...prev, narrationSpeed: speed }));
  };

  const handleToggleSfx = () => {
    setReaderState((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
  };

  const handleToggleAutoTurn = () => {
    setReaderState((prev) => ({ ...prev, autoTurn: !prev.autoTurn }));
  };

  const handleLayoutModeChange = (layoutMode: ReaderLayoutMode) => {
    setReaderState((prev) => ({ ...prev, layoutMode }));
  };

  const handleResetProgress = () => {
    setReaderState((prev) => ({
      ...DEFAULT_READER_STATE,
      narrationSpeed: prev.narrationSpeed,
      sfxEnabled: prev.sfxEnabled,
      autoTurn: prev.autoTurn,
      layoutMode: prev.layoutMode,
    }));
  };

  const scrollToShelf = (tab?: FilterTab) => {
    if (tab) setActiveFilter(tab);
    bookshelfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleHeroTap = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!heroFrameRef.current) return;
    const rect = heroFrameRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;
    playGentleTap(readerState.sfxEnabled);
    const id = (heroBurstSeq.current += 1);
    setHeroBursts((prev) => [
      ...prev.slice(-6),
      { id, xPercent, yPercent, kind: featuredStory.id === 'taman-musik-riri' ? 'notes' : 'stars' },
    ]);
    window.setTimeout(() => {
      setHeroBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1000);
  };

  if (activeStory) {
    return (
      <StoryReader
        story={activeStory}
        initialPageIndex={readerState.lastPageByStory[activeStory.id] || 0}
        isFavorite={readerState.favorites.includes(activeStory.id)}
        discoveredHotspots={readerState.discoveredHotspots}
        narrationSpeed={readerState.narrationSpeed}
        sfxEnabled={readerState.sfxEnabled}
        autoTurn={readerState.autoTurn}
        layoutMode={readerState.layoutMode}
        onClose={() => setActiveStoryId(null)}
        onPageChange={handlePageChange}
        onCompleteStory={handleCompleteStory}
        onDiscoverHotspot={handleDiscoverHotspot}
        onToggleFavorite={handleToggleFavorite}
        onSpeedChange={handleSpeedChange}
        onToggleSfx={handleToggleSfx}
        onToggleAutoTurn={handleToggleAutoTurn}
        onLayoutModeChange={handleLayoutModeChange}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#231F1A]">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#EAE2D3] bg-[#FAF8F3]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Brand logo + wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Rintik Cerita — cabang dari Rintiklab.my.id"
            className="flex shrink-0 items-center gap-2.5 rounded-xl pr-1 text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/30"
          >
            <img
              src="./assets/aistudio/Rintik_Lab_e482ad43.jpeg"
              alt="Logo Rintik Lab"
              className="h-10 w-10 shrink-0 rounded-xl bg-white object-cover shadow-sm ring-1 ring-[#EAE2D3]"
            />
            <span className="flex flex-col leading-none">
              <span className="font-display whitespace-nowrap text-lg font-bold tracking-tight text-[#231F1A] sm:text-xl">
                Rintik Cerita
              </span>
              <span className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-[#6E655A]">
                Rintiklab.my.id
              </span>
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-[#6E655A] sm:flex">
            <button
              type="button"
              onClick={() => scrollToShelf('Semua')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              Rak Buku
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('seri-emosi')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              Seri Emosi
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('seri-kehidupan')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              Kehidupan
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById('kisah-25-nabi')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              25 Nabi
            </button>
            <button
              type="button"
              onClick={() => scrollToShelf('Favorit')}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              Favorit
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#231F1A] hover:underline underline-offset-4"
            >
              Admin
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleContinueReading}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E45B47] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#D04935] whitespace-nowrap shrink-0 sm:px-5 sm:text-sm"
          >
            <BookOpen className="h-4 w-4" />
            <span>{readerState.lastStoryId ? 'Lanjut Membaca' : 'Baca Sekarang'}</span>
          </button>
        </div>

        {/* Compact mobile quick-jump bar (horizontal swipe, zero clutter) */}
        <nav
          aria-label="Lompat ke bagian cerita"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-[#EFE9DC] px-5 py-2 text-xs font-semibold text-[#5C5349] sm:hidden"
        >
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('seri-emosi')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            Seri Emosi
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('seri-kehidupan')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            Harian
          </button>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('kisah-25-nabi')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            25 Nabi
          </button>
          <button
            type="button"
            onClick={() => scrollToShelf('Semua')}
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            Rak Buku
          </button>
          <button
            type="button"
            onClick={() => scrollToShelf('Favorit')}
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            Favorit
          </button>
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="min-h-[34px] shrink-0 whitespace-nowrap rounded-lg bg-[#EFE9DC]/80 px-3 text-[#231F1A] active:bg-[#E4D9C5]"
          >
            Admin
          </button>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
        {/* Hero Spotlight: Warm two-column storybook showcase */}
        <section className="grid items-stretch gap-8 lg:grid-cols-[1.05fr_1.15fr] lg:gap-12">
          <div className="flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-[#0F766E]">
              Pustaka Anak Usia 2–5 Tahun · Bahasa Indonesia
            </p>

            <h1 className="font-display mt-3 text-[clamp(2.25rem,4.4vw,3.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#231F1A]">
              Cerita warna-warni yang hidup di setiap sentuhan.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6E655A] sm:text-lg">
              Nikmati pengalaman membuka buku cerita langsung di tablet dengan ilustrasi cat air yang
              hangat, suara narasi ramah dengan kecepatan yang bisa diatur, dan animasi seru ketika
              halaman disentuh.
            </p>

            {/* Unboxed metadata row */}
            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#6E655A] tabular-nums">
              <span>{STORIES.length} buku cerita</span>
              <span aria-hidden="true">·</span>
              <span>
                {STORIES.reduce((sum, s) => sum + s.pages.length, 0)} halaman interaktif
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-[#0F766E]" />
                Suara narasi &amp; efek sentuh
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleContinueReading}
                className="flex min-h-[52px] items-center gap-2.5 rounded-2xl bg-[#E45B47] px-6 text-base font-semibold text-white shadow-[0_12px_24px_-10px_rgba(228,91,71,0.55)] transition-transform hover:bg-[#D04935] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-5 w-5" />
                <span>Buka {featuredStory.title}</span>
              </button>

              <button
                type="button"
                onClick={() => setStarsOpen(true)}
                className="flex min-h-[48px] items-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0 tabular-nums"
              >
                <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                <span>
                  {totalStarsEarned}/{TOTAL_STARS_AVAILABLE} bintang
                </span>
              </button>
            </div>
          </div>

          {/* Interactive live storybook preview card */}
          <div className="flex flex-col">
            <div
              ref={heroFrameRef}
              onClick={handleHeroTap}
              role="application"
              aria-label={`Pratinjau ilustrasi interaktif ${featuredStory.title}. Sentuh untuk melihat animasi.`}
              className="relative aspect-[4/3] w-full cursor-pointer select-none overflow-hidden rounded-[28px] bg-[#E6F0FA] shadow-[0_24px_60px_-22px_rgba(45,35,20,0.34)] ring-1 ring-[#E2D9C9] lg:h-full lg:aspect-auto"
            >
              {!heroImgFailed ? (
                <img
                  src={featuredStory.coverImage}
                  alt={featuredStory.coverAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  draggable={false}
                  className="animate-ken-burns h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#2563EB] p-6 text-white">
                  <BookOpen className="h-12 w-12" />
                  <span className="font-display text-2xl font-semibold">{featuredStory.title}</span>
                </div>
              )}

              {/* Subtle physical spine crease */}
              <div className="cover-spine-crease pointer-events-none absolute inset-y-0 left-0 w-9" aria-hidden="true" />

              <AmbientLayer theme={featuredStory.id === 'taman-musik-riri' ? 'pond' : 'ocean'} />
              <TouchBurstLayer bursts={heroBursts} />

              {/* Playful tap cue */}
              <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                <Hand className="h-3.5 w-3.5 text-amber-300" />
                <span>Coba sentuh gambar ini</span>
              </div>

              {/* Bottom caption scrim */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-6 pb-5 pt-14 text-white">
                <p className="text-xs font-medium text-amber-200">{featuredStory.category} · Pilihan Hari Ini</p>
                <p className="font-display mt-0.5 text-2xl font-semibold leading-tight">
                  {featuredStory.title}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seri Emosi panel for toddlers 2-5 years starting with Aku Marah */}
        <EmotionsPanel
          stories={STORIES}
          completedStories={readerState.completedStories}
          discoveredHotspots={readerState.discoveredHotspots}
          onOpenStory={openStory}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        {/* Seri Kehidupan & Aktivitas Harian panel starting with Sosis & Baso Bakar Umma */}
        <DailyLifePanel
          stories={STORIES}
          completedStories={readerState.completedStories}
          discoveredHotspots={readerState.discoveredHotspots}
          onOpenStory={openStory}
        />

        {/* Kisah 25 Nabi panel starting with Nabi Adam AS */}
        <ProphetsPanel
          stories={STORIES}
          completedStories={readerState.completedStories}
          discoveredHotspots={readerState.discoveredHotspots}
          onOpenStory={openStory}
        />

        {/* Bookshelf section */}
        <section ref={bookshelfRef} id="rak-buku" className="mt-16 sm:mt-20">
          <div className="flex flex-col gap-5 border-b border-[#E5DDD0] pb-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#231F1A] sm:text-3xl">
                Rak Buku Pilihan
              </h2>
              <p className="mt-1 text-sm text-[#6E655A]">
                Pilih cerita favorit, lalu geser halaman atau dengarkan narasi bersama.
              </p>
            </div>

            {/* Interactive segmented filter tabs */}
            <div
              className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-xl bg-[#EFE9DC] p-1"
              role="tablist"
              aria-label="Filter kategori buku"
            >
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === tab}
                  onClick={() => setActiveFilter(tab)}
                  className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-lg px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                    activeFilter === tab
                      ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                      : 'text-[#6E655A] hover:text-[#231F1A]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {filteredStories.length === 0 ? (
            <div className="mt-10 rounded-[24px] bg-[#FFFEFA] px-6 py-14 text-center ring-1 ring-[#EAE2D3]">
              <BookOpen className="mx-auto h-10 w-10 text-[#C8BCAE]" />
              <h3 className="font-display mt-4 text-xl font-semibold text-[#231F1A]">
                Belum ada buku favorit
              </h3>
              <p className="mt-1 text-sm text-[#6E655A]">
                Ketuk ikon hati pada sampul buku untuk menyimpannya di rak favorit.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter('Semua')}
                className="mt-6 min-h-[44px] rounded-xl bg-[#E45B47] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#D04935]"
              >
                Tampilkan Semua Buku
              </button>
            </div>
          ) : (
            <>
              <div className="mt-5 flex items-center justify-between gap-2 sm:hidden">
                <span className="text-xs font-semibold text-[#6E655A]">
                  {filteredStories.length} buku (geser samping)
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllShelf((prev) => !prev)}
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#E45B47]"
                >
                  <span>{showAllShelf ? 'Ringkas' : 'Lihat semua'}</span>
                  {showAllShelf ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div
                className={`mt-3 gap-5 sm:mt-8 sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 lg:grid-cols-3 lg:gap-9 ${
                  showAllShelf
                    ? 'grid grid-cols-1'
                    : 'no-scrollbar -mx-5 flex overflow-x-auto px-5 pb-2 snap-x snap-mandatory sm:mx-0'
                }`}
              >
                {filteredStories.map((story) => {
                  const totalStars = story.pages.reduce((s, p) => s + p.hotspots.length, 0);
                  const starsEarned = story.pages.reduce(
                    (s, p) =>
                      s + p.hotspots.filter((h) => readerState.discoveredHotspots[h.id]).length,
                    0,
                  );
                  return (
                    <div
                      key={story.id}
                      className={showAllShelf ? '' : 'w-[74vw] max-w-[280px] shrink-0 snap-start sm:w-auto sm:max-w-none'}
                    >
                      <BookCoverCard
                        story={story}
                        isFavorite={readerState.favorites.includes(story.id)}
                        isCompleted={readerState.completedStories.includes(story.id)}
                        lastPageIndex={readerState.lastPageByStory[story.id] || 0}
                        starsEarned={starsEarned}
                        totalStars={totalStars}
                        onOpen={openStory}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Warm calm reading tips row (whitespace-separated editorial strip, no card boxes inside boxes) */}
        <section className="mt-20 grid gap-8 border-t border-[#E5DDD0] pt-12 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-semibold text-[#231F1A]">
              01. Sentuh Setiap Gambar
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655A]">
              Sentuh area gambar untuk melihat animasi seru dan mendengar bunyi lembut, atau ketuk
              label di samping teks untuk menemukan reaksi tokoh.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#231F1A]">
              02. Narasi &amp; Balik Otomatis
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655A]">
              Tekan tombol Bacakan untuk mendengar cerita dengan pilihan kecepatan Pelan, Normal,
              atau Cepat, serta opsi Otomatis tanpa sorotan kata yang mengganggu.
            </p>
          </div>
          <div>
            <p className="font-display text-lg font-semibold text-[#231F1A]">
              03. Nyaman di Tablet
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#6E655A]">
              Geser layar ke kiri atau kanan untuk membalik halaman seperti buku sungguhan, atau
              aktifkan mode Ilustrasi Penuh saat mendongeng sebelum tidur.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5DDD0] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-xs text-[#6E655A] sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <img
              src="./assets/aistudio/Rintik_Lab_e482ad43.jpeg"
              alt="Logo Rintik Lab"
              className="h-8 w-8 shrink-0 rounded-lg bg-white object-cover shadow-sm ring-1 ring-[#EAE2D3]"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-display text-sm font-semibold text-[#231F1A]">
                Rintik Cerita
              </span>
              <span>
                Cabang dari{' '}
                <a
                  href="https://rintiklab.my.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0F766E] underline underline-offset-2 transition-colors hover:text-[#0B5B55]"
                >
                  Rintiklab.my.id
                </a>
              </span>
            </div>
          </div>
          <span className="text-center">
            Dirancang untuk momen membaca hangat bersama anak di tablet.
          </span>
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="min-h-[40px] font-semibold text-[#6E655A] underline underline-offset-4 transition-colors hover:text-[#231F1A]"
          >
            Panel Admin
          </button>
        </div>
      </footer>

      <StarsModal
        open={starsOpen}
        stories={STORIES}
        discoveredHotspots={readerState.discoveredHotspots}
        completedStories={readerState.completedStories}
        onClose={() => setStarsOpen(false)}
        onOpenStory={openStory}
      />

      <AdminPanel
        open={adminOpen}
        stories={STORIES}
        readerState={readerState}
        onClose={() => setAdminOpen(false)}
        onOpenStory={openStory}
        onToggleSfx={handleToggleSfx}
        onToggleAutoTurn={handleToggleAutoTurn}
        onSpeedChange={handleSpeedChange}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
