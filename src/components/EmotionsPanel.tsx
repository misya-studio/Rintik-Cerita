import { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Clock, Star } from 'lucide-react';
import { EMOTION_BOOKS } from '../data/emotions';
import { CHARACTER_ASSETS } from '../data/characters';
import { ROOM_ASSETS } from '../data/rooms';
import { EmotionBookItem, Story } from '../types/story';

interface EmotionsPanelProps {
  stories: Story[];
  completedStories: string[];
  discoveredHotspots: Record<string, boolean>;
  onOpenStory: (story: Story) => void;
  onOpenAdmin: () => void;
}

export function EmotionsPanel({
  stories,
  completedStories,
  discoveredHotspots,
  onOpenStory,
  onOpenAdmin,
}: EmotionsPanelProps) {
  const [selectedUpcoming, setSelectedUpcoming] = useState<EmotionBookItem | null>(null);
  const [showAllBooks, setShowAllBooks] = useState(false);
  const [showAssetsMobile, setShowAssetsMobile] = useState(false);

  const availableEmotionStories = EMOTION_BOOKS.map((book) => ({
    book,
    story: book.storyId ? stories.find((s) => s.id === book.storyId) || null : null,
  })).filter((item): item is { book: EmotionBookItem; story: Story } => item.story !== null);

  const availableCount = availableEmotionStories.length;

  const handleSelectEmotion = (book: EmotionBookItem) => {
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
    <section id="seri-emosi" className="mt-16 sm:mt-20">
      <div className="flex flex-col gap-2 border-b border-[#E5DDD0] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#231F1A] sm:text-3xl">
            Seri Emosi (2–5 Tahun)
          </h2>
          <p className="mt-1 text-sm text-[#6E655A]">
            Kalimat singkat dan ilustrasi hangat untuk membantu si kecil mengenal perasaannya.
          </p>
        </div>

        <p className="whitespace-nowrap shrink-0 text-xs font-medium text-[#E45B47] tabular-nums">
          {availableCount} dari {EMOTION_BOOKS.length} buku tersedia
        </p>
      </div>

      {/* Featured cards: horizontal swipe on mobile, full grid on tablet/desktop */}
      {availableEmotionStories.length > 0 && (
        <div className="no-scrollbar -mx-5 mt-6 flex gap-4 overflow-x-auto px-5 pb-2 snap-x snap-mandatory sm:mt-7 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
          {availableEmotionStories.map(({ book, story }) => {
            const isCompleted = completedStories.includes(story.id);
            const totalStars = story.pages.reduce((sum, p) => sum + p.hotspots.length, 0);
            const earnedStars = story.pages.reduce(
              (sum, p) => sum + p.hotspots.filter((h) => discoveredHotspots[h.id]).length,
              0,
            );
            const numLabel = String(book.number).padStart(2, '0');

            return (
              <div
                key={story.id}
                className="flex w-[82vw] max-w-[320px] shrink-0 snap-start flex-col overflow-hidden rounded-[24px] bg-[#FFFEFA] shadow-[0_18px_48px_-22px_rgba(48,36,20,0.26)] ring-1 ring-[#E2D9C9] md:w-auto md:max-w-none"
              >
                <button
                  type="button"
                  onClick={() => onOpenStory(story)}
                  aria-label={`Buka buku ${story.title}`}
                  className="group relative block aspect-[4/3] w-full overflow-hidden text-left"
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

                <div className="paper-surface flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div
                      className="flex flex-wrap items-center gap-2 text-xs font-medium"
                      style={{ color: book.accentColor }}
                    >
                      <span className="tabular-nums">{numLabel}. Buku Seri Emosi</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.ageRange}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{story.pages.length} halaman</span>
                    </div>

                    <h3 className="font-display mt-2 text-2xl font-bold text-[#231F1A]">
                      {story.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#6E655A]">
                      {story.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE5D8] pt-4">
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
                      <span>{isCompleted ? 'Baca Lagi' : `Baca ${story.title}`}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Friendly inline notice when tapping an upcoming emotion book */}
      {selectedUpcoming && availableEmotionStories.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FBECE6] px-5 py-3.5 text-sm text-[#231F1A]">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0 text-[#E45B47]" />
            <span>
              Buku <strong className="font-semibold">{selectedUpcoming.title}</strong> segera
              hadir. Yuk baca{' '}
              <strong className="font-semibold">
                {availableEmotionStories
                  .map(({ story }, idx) =>
                    idx === availableEmotionStories.length - 1 && availableEmotionStories.length > 1
                      ? `atau ${story.title}`
                      : story.title,
                  )
                  .join(availableEmotionStories.length > 2 ? ', ' : ' ')}
              </strong>{' '}
              dulu bersama Zen, Maryam, Ayah, dan Umma!
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const target = availableEmotionStories[availableEmotionStories.length - 1].story;
              setSelectedUpcoming(null);
              onOpenStory(target);
            }}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#E45B47] underline underline-offset-4 hover:text-[#D04935]"
          >
            Buka Buku Terbaru
          </button>
        </div>
      )}

      {/* Section label + mobile expand toggle for 10 Emotion books */}
      <div className="mt-6 flex items-center justify-between gap-2 sm:hidden">
        <span className="text-xs font-semibold text-[#6E655A]">
          Daftar 10 Buku (geser samping)
        </span>
        <button
          type="button"
          onClick={() => setShowAllBooks((prev) => !prev)}
          className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#E45B47]"
        >
          <span>{showAllBooks ? 'Ringkas' : 'Lihat semua'}</span>
          {showAllBooks ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Ordered 10-book Emotion Series list (horizontal swipe on mobile unless expanded) */}
      <div
        className={`mt-3 gap-3 sm:mt-6 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-5 ${
          showAllBooks
            ? 'grid grid-cols-2'
            : 'no-scrollbar -mx-5 flex overflow-x-auto px-5 pb-1 snap-x snap-mandatory sm:mx-0'
        }`}
      >
        {EMOTION_BOOKS.map((book) => {
          const isAvailable = Boolean(book.storyId);
          const isDone = book.storyId ? completedStories.includes(book.storyId) : false;
          const isSelectedUpcoming = selectedUpcoming?.number === book.number;
          const numLabel = String(book.number).padStart(2, '0');

          return (
            <button
              key={book.number}
              type="button"
              onClick={() => handleSelectEmotion(book)}
              style={
                isAvailable
                  ? { boxShadow: `0 0 0 2px ${book.accentColor}` }
                  : undefined
              }
              className={`flex min-h-[104px] flex-col items-start justify-between rounded-2xl px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/30 ${
                showAllBooks ? '' : 'w-[172px] shrink-0 snap-start sm:w-auto'
              } ${
                isAvailable
                  ? 'bg-[#FFFEFA] shadow-sm hover:-translate-y-0.5'
                  : isSelectedUpcoming
                    ? 'bg-[#FBECE6] ring-1 ring-[#E8B2A5]'
                    : 'bg-[#F5F0E6]/80 hover:bg-[#EFE9DC]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: isAvailable ? book.accentColor : '#8C8175' }}
                >
                  {numLabel}.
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
                  {book.feelingHint}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile compact toggle for saved family & Rumah Zen assets */}
      <button
        type="button"
        onClick={() => setShowAssetsMobile((prev) => !prev)}
        className="mt-5 flex min-h-[48px] w-full items-center justify-between rounded-2xl bg-[#FAF6EE] px-4 py-3 text-left text-xs font-semibold text-[#231F1A] ring-1 ring-[#E2D9C9] sm:hidden"
      >
        <span>
          Keluarga &amp; Ruangan Rumah Zen ({CHARACTER_ASSETS.length + ROOM_ASSETS.length} aset)
        </span>
        {showAssetsMobile ? (
          <ChevronUp className="h-4 w-4 text-[#0F766E]" />
        ) : (
          <ChevronDown className="h-4 w-4 text-[#0F766E]" />
        )}
      </button>

      {/* Saved family character & Rumah Zen assets (always open on desktop, toggled on mobile) */}
      <div className={showAssetsMobile ? 'block' : 'hidden sm:block'}>
      {/* Saved family character assets strip */}
      <div className="mt-4 rounded-[22px] bg-[#FAF6EE] p-5 ring-1 ring-[#E2D9C9] sm:mt-8 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              Aset Karakter Tersimpan · {CHARACTER_ASSETS.length} tokoh keluarga
            </p>
            <h3 className="font-display mt-0.5 text-xl font-semibold text-[#231F1A]">
              Keluarga Seri Emosi
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#E45B47] underline underline-offset-4 hover:text-[#D04935]"
          >
            Kelola di Panel Admin
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CHARACTER_ASSETS.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={onOpenAdmin}
              className="group flex flex-col text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/30 rounded-xl"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F1E4] ring-1 ring-[#E2D9C9]">
                <img
                  src={asset.referenceImage}
                  alt={asset.referenceAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#231F1A] group-hover:text-[#E45B47]">
                {asset.name}
              </p>
              <p className="text-xs text-[#8C8175]">{asset.ageLabel}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Saved Rumah Zen room assets strip */}
      <div className="mt-6 rounded-[22px] bg-[#FAF6EE] p-5 ring-1 ring-[#E2D9C9] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#0F766E]">
              Aset Ruang Tersimpan · {ROOM_ASSETS.length} area rumah
            </p>
            <h3 className="font-display mt-0.5 text-xl font-semibold text-[#231F1A]">
              Ruangan Rumah Zen
            </h3>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#0F766E] underline underline-offset-4 hover:text-[#0B5B55]"
          >
            Lihat Detail Denah
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {ROOM_ASSETS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={onOpenAdmin}
              className="group flex flex-col text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F766E]/30 rounded-xl"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F1E4] ring-1 ring-[#E2D9C9]">
                <img
                  src={room.referenceImage}
                  alt={room.referenceAlt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.05]"
                />
              </div>
              <p className="mt-2 truncate text-xs font-semibold text-[#231F1A] group-hover:text-[#0F766E]">
                {room.name}
              </p>
            </button>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
