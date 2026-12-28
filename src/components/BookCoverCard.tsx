import { useState } from 'react';
import { Heart, Star, BookOpen, CheckCircle2 } from 'lucide-react';
import { Story } from '../types/story';

interface BookCoverCardProps {
  story: Story;
  isFavorite: boolean;
  isCompleted: boolean;
  lastPageIndex: number;
  starsEarned: number;
  totalStars: number;
  onOpen: (story: Story) => void;
  onToggleFavorite: (storyId: string) => void;
}

export function BookCoverCard({
  story,
  isFavorite,
  isCompleted,
  lastPageIndex,
  starsEarned,
  totalStars,
  onOpen,
  onToggleFavorite,
}: BookCoverCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const progressPercent = isCompleted
    ? 100
    : lastPageIndex > 0
      ? Math.round(((lastPageIndex + 1) / story.pages.length) * 100)
      : 0;

  return (
    <article className="group flex flex-col">
      {/* Tactile physical storybook cover frame */}
      <div className="relative overflow-hidden rounded-[22px] bg-[#EFE9DC] shadow-[0_10px_28px_-14px_rgba(48,36,20,0.28)] transition-transform duration-200 ease-out group-hover:-translate-y-1">
        <button
          type="button"
          onClick={() => onOpen(story)}
          className="relative block aspect-[4/3] w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/40"
          aria-label={`Buka buku ${story.title}`}
        >
          {!imgFailed ? (
            <img
              src={story.coverImage}
              alt={story.coverAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={{ objectPosition: story.coverPosition || '50% 50%' }}
              className="h-full w-full scale-[1.07] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.11]"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-white"
              style={{ backgroundColor: story.accentColor }}
            >
              <BookOpen className="h-10 w-10 opacity-90" />
              <span className="font-display text-xl font-semibold">{story.title}</span>
            </div>
          )}

          {/* Subtle book spine groove along left edge */}
          <div className="cover-spine-crease pointer-events-none absolute inset-y-0 left-0 w-7" aria-hidden="true" />

          {/* Soft bottom gradient for readable title hint on press */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent"
            aria-hidden="true"
          />

          {/* Completion check indicator (paired with accessible label) */}
          {isCompleted && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-[#FFFEFA]/95 px-2.5 py-1 text-xs font-semibold text-[#0F766E] shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Selesai</span>
            </div>
          )}
        </button>

        {/* Favorite toggle button with >= 44px touch target */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(story.id);
          }}
          aria-label={isFavorite ? `Hapus ${story.title} dari favorit` : `Tambahkan ${story.title} ke favorit`}
          aria-pressed={isFavorite}
          className="absolute right-2.5 top-2.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#FFFEFA]/90 text-[#6E655A] shadow-sm backdrop-blur-sm transition-transform duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E45B47]/40"
        >
          <Heart
            className={`h-5 w-5 transition-colors ${isFavorite ? 'fill-[#E45B47] text-[#E45B47]' : 'text-[#6E655A]'}`}
          />
        </button>
      </div>

      {/* Clean unboxed editorial metadata below cover (zero-pill rule) */}
      <div className="mt-4 flex flex-1 flex-col px-1">
        <div className="flex items-center gap-2 text-xs font-medium text-[#6E655A]">
          <span>{story.category}</span>
          <span aria-hidden="true">·</span>
          <span>{story.ageRange}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{story.pages.length} halaman</span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(story)}
          className="mt-1 text-left focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="font-display text-xl font-semibold leading-snug text-[#231F1A] transition-colors group-hover:text-[#E45B47]">
            {story.title}
          </h3>
        </button>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#6E655A]">{story.subtitle}</p>

        {/* Quiet progress & stars row */}
        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6E655A] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            <span>
              {starsEarned}/{totalStars} bintang
            </span>
          </div>

          <button
            type="button"
            onClick={() => onOpen(story)}
            className="min-h-[40px] whitespace-nowrap shrink-0 text-xs font-semibold text-[#E45B47] transition-colors hover:text-[#D04935]"
          >
            {progressPercent > 0 && !isCompleted
              ? `Lanjut hal. ${lastPageIndex + 1}`
              : isCompleted
                ? 'Baca lagi'
                : 'Baca cerita'}
          </button>
        </div>

        {/* Hairline reading progress track */}
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#ECE5D8]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: story.accentColor,
            }}
          />
        </div>
      </div>
    </article>
  );
}
