import { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Clock, Star } from 'lucide-react';
import { DAILY_LIFE_BOOKS } from '../data/dailyLife';
import { DailyLifeBookItem, Story } from '../types/story';

interface DailyLifePanelProps {
  stories: Story[];
  completedStories: string[];
  discoveredHotspots: Record<string, boolean>;
  onOpenStory: (story: Story) => void;
}

export function DailyLifePanel({
  stories,
  completedStories,
  discoveredHotspots,
  onOpenStory,
}: DailyLifePanelProps) {
  const [selectedUpcoming, setSelectedUpcoming] = useState<DailyLifeBookItem | null>(null);
  const [showAllBooks, setShowAllBooks] = useState(false);

  const availableStories = DAILY_LIFE_BOOKS.map((book) => ({
    book,
    story: book.storyId ? stories.find((s) => s.id === book.storyId) || null : null,
  })).filter((item): item is { book: DailyLifeBookItem; story: Story } => item.story !== null);

  const handleSelectBook = (book: DailyLifeBookItem) => {
    if (book.storyId) {
      const target = stories.find((s) => s.id === book.storyId);
      if (target) {
        setSelectedUpcoming(null);
        onOpenStory(target);
      }
      return;
    }
    setSelectedUpcoming(book);
  };

  return (
    <section id="seri-kehidupan" className="mt-16 sm:mt-20">
      <div className="flex flex-col gap-2 border-b border-[#E5DDD0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#231F1A] sm:text-3xl">
            Seri Kehidupan &amp; Aktivitas Harian
          </h2>
          <p className="mt-1 text-sm text-[#6E655A]">
            Momen hangat sehari-hari di Rumah Zen lengkap dengan adab dan doa harian.
          </p>
        </div>

        <p className="whitespace-nowrap shrink-0 text-xs font-medium text-[#D97706] tabular-nums">
          {availableStories.length} dari {DAILY_LIFE_BOOKS.length} buku tersedia
        </p>
      </div>

      {/* Featured card(s): horizontal swipe on mobile, balanced grid on desktop */}
      {availableStories.length > 0 && (
        <div className="no-scrollbar -mx-5 mt-6 flex gap-4 overflow-x-auto px-5 pb-2 snap-x snap-mandatory sm:mt-7 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {availableStories.map(({ book, story }) => {
            const isCompleted = completedStories.includes(story.id);
            const totalStars = story.pages.reduce((sum, p) => sum + p.hotspots.length, 0);
            const earnedStars = story.pages.reduce(
              (sum, p) => sum + p.hotspots.filter((h) => discoveredHotspots[h.id]).length,
              0,
            );
            const numLabel = String(book.number).padStart(2, '0');
            const isSingle = availableStories.length === 1;

            return (
              <div
                key={story.id}
                className={`flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] bg-[#FFFEFA] shadow-[0_18px_48px_-22px_rgba(48,36,20,0.26)] ring-1 ring-[#E2D9C9] md:w-auto md:max-w-none ${
                  isSingle ? 'md:col-span-2 md:grid md:grid-cols-[1.08fr_1fr]' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onOpenStory(story)}
                  aria-label={`Buka buku ${story.title}`}
                  className={`group relative block aspect-[4/3] w-full overflow-hidden text-left ${
                    isSingle ? 'md:h-full md:aspect-auto' : ''
                  }`}
                >
                  <img
                    src={story.coverImage}
                    alt={story.coverAlt}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: story.coverPosition || '50% 45%' }}
                    className="h-full w-full scale-[1.03] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                  />
                  <div
                    className="cover-spine-crease pointer-events-none absolute inset-y-0 left-0 w-7"
                    aria-hidden="true"
                  />
                </button>

                <div className="paper-surface flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div>
                    <div
                      className="flex flex-wrap items-center gap-2 text-xs font-medium"
                      style={{ color: book.accentColor }}
                    >
                      <span className="tabular-nums">{numLabel}. Seri Kehidupan</span>
                      <span aria-hidden="true">·</span>
                      <span>{book.roomLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{story.pages.length} halaman</span>
                    </div>

                    <h3 className="font-display mt-2.5 text-2xl font-bold text-[#231F1A] sm:text-3xl">
                      {story.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#6E655A] sm:text-base">
                      {story.summary}
                    </p>

                    {book.adabNote && (
                      <div className="mt-4 rounded-xl bg-[#FDF6E7] px-4 py-3 text-xs leading-relaxed text-[#6B4F12]">
                        <span className="font-semibold text-[#B45309]">Adab &amp; Doa: </span>
                        {book.adabNote}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE5D8] pt-4">
                    <div className="flex items-center gap-3 text-xs font-semibold text-[#6E655A] tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                        {earnedStars}/{totalStars} bintang
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-[#0F766E]">
                          <CheckCircle2 className="h-4 w-4" />
                          Selesai
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenStory(story)}
                      style={{ backgroundColor: book.accentColor }}
                      className="flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>{isCompleted ? 'Baca Lagi' : 'Baca Cerita'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Friendly inline notice when tapping an upcoming daily-life card */}
      {selectedUpcoming && availableStories.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FDF6E7] px-5 py-3.5 text-sm text-[#231F1A]">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              Buku <strong className="font-semibold">{selectedUpcoming.title}</strong> segera hadir.
              Yuk baca{' '}
              <strong className="font-semibold">
                {availableStories
                  .map(({ story }, idx) =>
                    idx === availableStories.length - 1 && availableStories.length > 1
                      ? `atau ${story.title}`
                      : story.title,
                  )
                  .join(availableStories.length > 2 ? ', ' : ' ')}
              </strong>{' '}
              dulu di Rumah Zen!
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const target = availableStories[availableStories.length - 1].story;
              setSelectedUpcoming(null);
              onOpenStory(target);
            }}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#D97706] underline underline-offset-4 hover:text-[#B45309]"
          >
            Buka Buku Terbaru
          </button>
        </div>
      )}

      {/* Mobile hint + expand toggle for daily-life series */}
      <div className="mt-6 flex items-center justify-between gap-2 sm:hidden">
        <span className="text-xs font-semibold text-[#6E655A]">
          Daftar {DAILY_LIFE_BOOKS.length} Buku (geser samping)
        </span>
        <button
          type="button"
          onClick={() => setShowAllBooks((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#D97706]"
        >
          <span>{showAllBooks ? 'Ringkas' : 'Lihat semua'}</span>
          {showAllBooks ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Ordered Daily Life list (horizontal swipe on mobile unless expanded) */}
      <div
        className={`mt-3 gap-3 sm:mt-6 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 ${
          showAllBooks
            ? 'grid grid-cols-1'
            : 'no-scrollbar -mx-5 flex overflow-x-auto px-5 pb-1 snap-x snap-mandatory sm:mx-0'
        }`}
      >
        {DAILY_LIFE_BOOKS.map((book) => {
          const isAvailable = Boolean(book.storyId);
          const isDone = book.storyId ? completedStories.includes(book.storyId) : false;
          const isSelectedUpcoming = selectedUpcoming?.number === book.number;
          const numLabel = String(book.number).padStart(2, '0');

          return (
            <button
              key={book.number}
              type="button"
              onClick={() => handleSelectBook(book)}
              style={
                isAvailable ? { boxShadow: `0 0 0 2px ${book.accentColor}` } : undefined
              }
              className={`flex min-h-[100px] flex-col items-start justify-between rounded-2xl px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D97706]/30 ${
                showAllBooks ? '' : 'w-[228px] shrink-0 snap-start sm:w-auto'
              } ${
                isAvailable
                  ? 'bg-[#FFFEFA] shadow-sm hover:-translate-y-0.5'
                  : isSelectedUpcoming
                    ? 'bg-[#FDF6E7] ring-1 ring-[#EBD399]'
                    : 'bg-[#F5F0E6]/80 hover:bg-[#EFE9DC]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: isAvailable ? book.accentColor : '#8C8175' }}
                >
                  {numLabel}. {book.roomLabel}
                </span>
                {isAvailable ? (
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold"
                    style={{ color: book.accentColor }}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
                        <span className="text-[#0F766E]">Selesai</span>
                      </>
                    ) : (
                      <span>Baca</span>
                    )}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#8C8175]">Segera</span>
                )}
              </div>

              <div className="mt-2 w-full">
                <p
                  className={`truncate text-base font-semibold ${
                    isAvailable ? 'text-[#231F1A]' : 'text-[#5C5349]'
                  }`}
                >
                  {book.title}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#8C8175]">
                  {book.activityHint}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
