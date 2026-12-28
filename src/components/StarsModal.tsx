import { X, Star, CheckCircle2, BookOpen } from 'lucide-react';
import { Story } from '../types/story';

interface StarsModalProps {
  open: boolean;
  stories: Story[];
  discoveredHotspots: Record<string, boolean>;
  completedStories: string[];
  onClose: () => void;
  onOpenStory: (story: Story) => void;
}

export function StarsModal({
  open,
  stories,
  discoveredHotspots,
  completedStories,
  onClose,
  onOpenStory,
}: StarsModalProps) {
  if (!open) return null;

  const totalStars = stories.reduce(
    (sum, s) => sum + s.pages.reduce((ps, p) => ps + p.hotspots.length, 0),
    0,
  );
  const earnedStars = stories.reduce(
    (sum, s) =>
      sum + s.pages.reduce((ps, p) => ps + p.hotspots.filter((h) => discoveredHotspots[h.id]).length, 0),
    0,
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Koleksi Bintang"
      onClick={onClose}
    >
      <div
        className="paper-surface relative w-full max-w-xl rounded-[28px] p-6 shadow-2xl ring-1 ring-[#E5DDD0] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#231F1A] sm:text-3xl">
              Koleksi Bintang
            </h2>
            <p className="mt-1 text-sm text-[#6E655A] tabular-nums">
              {earnedStars} dari {totalStars} bintang terkumpul · {completedStories.length} cerita selesai
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup koleksi bintang"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#EFE9DC] text-[#231F1A] transition-colors hover:bg-[#E2D9C9]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Overall star progress track */}
        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-[#ECE5D8]">
          <div
            className="h-full rounded-full bg-amber-400 transition-all duration-500"
            style={{ width: `${totalStars > 0 ? Math.round((earnedStars / totalStars) * 100) : 0}%` }}
          />
        </div>

        {/* Story-by-story star list */}
        <div className="mt-6 divide-y divide-[#ECE5D8]">
          {stories.map((story) => {
            const total = story.pages.reduce((s, p) => s + p.hotspots.length, 0);
            const found = story.pages.reduce(
              (s, p) => s + p.hotspots.filter((h) => discoveredHotspots[h.id]).length,
              0,
            );
            const done = completedStories.includes(story.id);
            return (
              <div key={story.id} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display truncate text-lg font-semibold text-[#231F1A]">
                      {story.title}
                    </h3>
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0F766E]" />}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-[#6E655A] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                    <span>
                      {found}/{total} bintang
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{story.category}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStory(story);
                  }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#FAF8F3] px-4 text-xs font-semibold text-[#E45B47] ring-1 ring-[#E2D9C9] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Buka</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
