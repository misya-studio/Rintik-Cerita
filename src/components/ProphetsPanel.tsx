import { useState } from 'react';
import { BookOpen, CheckCircle2, Star, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { PROPHETS_LIST } from '../data/prophets';
import { ProphetItem, Story } from '../types/story';

interface ProphetsPanelProps {
  stories: Story[];
  completedStories: string[];
  discoveredHotspots: Record<string, boolean>;
  onOpenStory: (story: Story) => void;
}

export function ProphetsPanel({
  stories,
  completedStories,
  discoveredHotspots,
  onOpenStory,
}: ProphetsPanelProps) {
  const [selectedUpcoming, setSelectedUpcoming] = useState<ProphetItem | null>(null);
  const [showAll, setShowAll] = useState(false);

  const adamStory = stories.find((s) => s.id === 'nabi-adam-as') || null;
  const availableCount = PROPHETS_LIST.filter((p) => p.storyId !== null).length;

  const adamCompleted = adamStory ? completedStories.includes(adamStory.id) : false;
  const adamTotalStars = adamStory
    ? adamStory.pages.reduce((sum, p) => sum + p.hotspots.length, 0)
    : 0;
  const adamEarnedStars = adamStory
    ? adamStory.pages.reduce(
        (sum, p) => sum + p.hotspots.filter((h) => discoveredHotspots[h.id]).length,
        0,
      )
    : 0;

  // Show first 10 prophets nicely on tablet/desktop by default with expand toggle for all 25
  const visibleProphets = showAll ? PROPHETS_LIST : PROPHETS_LIST.slice(0, 10);

  const handleSelectProphet = (prophet: ProphetItem) => {
    if (prophet.storyId) {
      const target = stories.find((s) => s.id === prophet.storyId);
      if (target) {
        setSelectedUpcoming(null);
        onOpenStory(target);
      }
      return;
    }
    setSelectedUpcoming(prophet);
  };

  return (
    <section id="kisah-25-nabi" className="mt-16 sm:mt-20">
      <div className="flex flex-col gap-2 border-b border-[#E5DDD0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#231F1A] sm:text-3xl">
            Kisah 25 Nabi
          </h2>
          <p className="mt-1 text-sm text-[#6E655A]">
            Belajar akhlak mulia secara berurutan, dimulai dari kisah Nabi Adam AS.
          </p>
        </div>

        <p className="text-xs font-medium text-[#0F766E] tabular-nums whitespace-nowrap shrink-0">
          {availableCount} dari 25 kisah tersedia
        </p>
      </div>

      {/* Spotlight card for the currently active first prophet: Nabi Adam AS */}
      {adamStory && (
        <div className="mt-7 overflow-hidden rounded-[24px] bg-[#FFFEFA] shadow-[0_18px_48px_-22px_rgba(48,36,20,0.28)] ring-1 ring-[#E2D9C9] lg:grid lg:grid-cols-[1.08fr_1fr] lg:items-stretch">
          <button
            type="button"
            onClick={() => onOpenStory(adamStory)}
            aria-label={`Buka ${adamStory.title}`}
            className="group relative block aspect-[4/3] w-full overflow-hidden text-left lg:aspect-auto lg:h-full"
          >
            <img
              src={adamStory.coverImage}
              alt={adamStory.coverAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full scale-[1.02] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
            />
            <div
              className="cover-spine-crease pointer-events-none absolute inset-y-0 left-0 w-7"
              aria-hidden="true"
            />
          </button>

          <div className="paper-surface flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#0F766E]">
                <span className="tabular-nums">01. Kisah Pertama</span>
                <span aria-hidden="true">·</span>
                <span>{adamStory.ageRange}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{adamStory.pages.length} halaman</span>
              </div>

              <h3 className="font-display mt-2 text-2xl font-bold text-[#231F1A] sm:text-3xl">
                {adamStory.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#6E655A] sm:text-base">
                {adamStory.summary}
              </p>

              <p className="mt-4 text-xs leading-relaxed text-[#6E655A]">
                Ilustrasi menghadirkan pemandangan alam dan cahaya tanpa menggambar sosok nabi,
                sesuai adab bercerita Islami untuk anak.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECE5D8] pt-5">
              <div className="flex items-center gap-3 text-xs font-semibold text-[#6E655A] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                  {adamEarnedStars}/{adamTotalStars} bintang
                </span>
                {adamCompleted && (
                  <span className="inline-flex items-center gap-1 text-[#0F766E]">
                    <CheckCircle2 className="h-4 w-4" />
                    Selesai
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenStory(adamStory)}
                className="flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0D625B] whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-4 w-4" />
                <span>{adamCompleted ? 'Baca Lagi' : 'Mulai Nabi Adam'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gentle inline feedback when tapping an upcoming prophet */}
      {selectedUpcoming && adamStory && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F2ECE0] px-5 py-3.5 text-sm text-[#231F1A]">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-[#8C8175]" />
            <span>
              Kisah <strong className="font-semibold">{selectedUpcoming.name}</strong> segera
              hadir. Yuk baca kisah Nabi Adam AS dulu!
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedUpcoming(null);
              onOpenStory(adamStory);
            }}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#0F766E] underline underline-offset-4 hover:text-[#0D625B]"
          >
            Buka Nabi Adam AS
          </button>
        </div>
      )}

      {/* Mobile hint above horizontal strip */}
      <div className="mt-6 flex items-center justify-between gap-2 sm:hidden">
        <span className="text-xs font-semibold text-[#6E655A]">
          Daftar Nabi (geser samping)
        </span>
      </div>

      {/* Ordered 25 Prophets selector list (horizontal swipe on mobile when collapsed) */}
      <div
        className={`mt-3 gap-3 sm:mt-6 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-5 ${
          showAll
            ? 'grid grid-cols-2'
            : 'no-scrollbar -mx-5 flex overflow-x-auto px-5 pb-1 snap-x snap-mandatory sm:mx-0'
        }`}
      >
        {visibleProphets.map((prophet) => {
          const isAvailable = Boolean(prophet.storyId);
          const isDone = prophet.storyId ? completedStories.includes(prophet.storyId) : false;
          const isSelectedUpcoming = selectedUpcoming?.number === prophet.number;
          const numLabel = String(prophet.number).padStart(2, '0');

          return (
            <button
              key={prophet.number}
              type="button"
              onClick={() => handleSelectProphet(prophet)}
              className={`flex min-h-[76px] flex-col items-start justify-between rounded-2xl px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/30 ${
                showAll ? '' : 'w-[164px] shrink-0 snap-start sm:w-auto'
              } ${
                isAvailable
                  ? 'bg-[#FFFEFA] shadow-sm ring-2 ring-[#0F766E] hover:-translate-y-0.5'
                  : isSelectedUpcoming
                    ? 'bg-[#F2ECE0] ring-1 ring-[#B8AA95]'
                    : 'bg-[#F5F0E6]/80 hover:bg-[#EFE9DC]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    isAvailable ? 'text-[#0F766E]' : 'text-[#8C8175]'
                  }`}
                >
                  {numLabel}.
                </span>
                {isAvailable ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E]">
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Selesai</span>
                      </>
                    ) : (
                      <span>Baca</span>
                    )}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#8C8175]">Segera</span>
                )}
              </div>

              <div className="mt-1.5 w-full">
                <p
                  className={`truncate text-sm font-semibold ${
                    isAvailable ? 'text-[#231F1A]' : 'text-[#5C5349]'
                  }`}
                >
                  {prophet.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#8C8175]">{prophet.titleHint}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Expand/collapse button for all 25 prophets */}
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-[#6E655A] transition-colors hover:bg-[#EFE9DC] hover:text-[#231F1A]"
        >
          {showAll ? (
            <>
              <ChevronUp className="h-4 w-4" />
              <span>Ringkas Daftar Nabi</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              <span>Lihat Semua 25 Nabi</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
