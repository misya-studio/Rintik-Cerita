import { useState } from 'react';
import {
  X,
  Copy,
  Check,
  BookOpen,
  Star,
  RotateCcw,
  Users,
  Library,
  Database,
  Maximize2,
  Volume2,
  VolumeX,
  Repeat,
  Home,
  FileDown,
  Loader2,
} from 'lucide-react';
import { CHARACTER_ASSETS, loadCharacterNotes, saveCharacterNotes } from '../data/characters';
import { ROOM_ASSETS, loadRoomNotes, saveRoomNotes } from '../data/rooms';
import { NarrationSpeed, ReaderStateStorage, Story } from '../types/story';
import { exportStoryToPdf } from '../utils/exportPdf';

interface AdminPanelProps {
  open: boolean;
  stories: Story[];
  readerState: ReaderStateStorage;
  onClose: () => void;
  onOpenStory: (story: Story) => void;
  onToggleSfx: () => void;
  onToggleAutoTurn: () => void;
  onSpeedChange: (speed: NarrationSpeed) => void;
  onResetProgress: () => void;
}

type AdminTab = 'karakter' | 'ruangan' | 'katalog' | 'memori';

interface LightboxPreview {
  name: string;
  subtitle: string;
  detail: string;
  image: string;
  alt: string;
}

export function AdminPanel({
  open,
  stories,
  readerState,
  onClose,
  onOpenStory,
  onToggleSfx,
  onToggleAutoTurn,
  onSpeedChange,
  onResetProgress,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('karakter');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<LightboxPreview | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>(() => loadCharacterNotes());
  const [roomNotes, setRoomNotes] = useState<Record<string, string>>(() => loadRoomNotes());
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportingStoryId, setExportingStoryId] = useState<string | null>(null);

  if (!open) return null;

  const totalPages = stories.reduce((sum, s) => sum + s.pages.length, 0);
  const totalStarsAvailable = stories.reduce(
    (sum, s) => sum + s.pages.reduce((ps, p) => ps + p.hotspots.length, 0),
    0,
  );
  const totalStarsEarned = stories.reduce(
    (sum, s) =>
      sum +
      s.pages.reduce(
        (ps, p) => ps + p.hotspots.filter((h) => readerState.discoveredHotspots[h.id]).length,
        0,
      ),
    0,
  );

  const handleCopyPrompt = async (id: string, promptSpec: string) => {
    try {
      await navigator.clipboard.writeText(promptSpec);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // silent fallback if clipboard blocked
    }
  };

  const handleNoteChange = (assetId: string, value: string) => {
    const next = { ...notes, [assetId]: value };
    setNotes(next);
    saveCharacterNotes(next);
    setSavedNoticeId(assetId);
    window.setTimeout(() => setSavedNoticeId((curr) => (curr === assetId ? null : curr)), 1400);
  };

  const handleRoomNoteChange = (roomId: string, value: string) => {
    const next = { ...roomNotes, [roomId]: value };
    setRoomNotes(next);
    saveRoomNotes(next);
    setSavedNoticeId(roomId);
    window.setTimeout(() => setSavedNoticeId((curr) => (curr === roomId ? null : curr)), 1400);
  };

  const handleExportPdf = async (story: Story) => {
    if (exportingStoryId) return;
    setExportingStoryId(story.id);
    try {
      await exportStoryToPdf(story);
    } finally {
      setExportingStoryId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F5F0E6] text-[#231F1A]"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Admin Rintik Cerita"
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5DDD0] bg-[#FAF8F3] px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-3">
          <img
            src="./assets/aistudio/Rintik_Lab_e482ad43.jpeg"
            alt="Logo Rintik Lab"
            className="h-9 w-9 shrink-0 rounded-xl bg-white object-cover shadow-sm ring-1 ring-[#EAE2D3]"
          />
          <div>
            <h2 className="font-display text-xl font-bold leading-tight text-[#231F1A] sm:text-2xl">
              Panel Admin · Rintik Cerita
            </h2>
            <p className="text-xs text-[#6E655A] tabular-nums">
              {CHARACTER_ASSETS.length} karakter · {ROOM_ASSETS.length} ruangan Rumah Zen ·{' '}
              {stories.length} buku · {totalPages} halaman
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel admin"
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFD6C7] bg-[#FFFEFA] px-4 text-sm font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
        >
          <X className="h-4 w-4" />
          <span>Tutup</span>
        </button>
      </header>

      {/* Segmented Navigation Tabs */}
      <div className="shrink-0 border-b border-[#E5DDD0] bg-[#FAF8F3] px-5 py-3 sm:px-8">
        <div
          className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-[#EFE9DC] p-1"
          role="tablist"
          aria-label="Menu panel admin"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'karakter'}
            onClick={() => setActiveTab('karakter')}
            className={`flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              activeTab === 'karakter'
                ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                : 'text-[#6E655A] hover:text-[#231F1A]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Aset Karakter ({CHARACTER_ASSETS.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ruangan'}
            onClick={() => setActiveTab('ruangan')}
            className={`flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              activeTab === 'ruangan'
                ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                : 'text-[#6E655A] hover:text-[#231F1A]'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Aset Ruangan ({ROOM_ASSETS.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'katalog'}
            onClick={() => setActiveTab('katalog')}
            className={`flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              activeTab === 'katalog'
                ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                : 'text-[#6E655A] hover:text-[#231F1A]'
            }`}
          >
            <Library className="h-4 w-4" />
            <span>Katalog Buku ({stories.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'memori'}
            onClick={() => setActiveTab('memori')}
            className={`flex min-h-[40px] items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:text-sm ${
              activeTab === 'memori'
                ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                : 'text-[#6E655A] hover:text-[#231F1A]'
            }`}
          >
            <Database className="h-4 w-4" />
            <span>Memori &amp; Pengaturan</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <main className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          {activeTab === 'karakter' && (
            <div>
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#231F1A]">
                  Aset Karakter Tetap (Tersimpan di Memori)
                </h3>
                <p className="mt-1 text-sm text-[#6E655A]">
                  Gunakan lembar referensi dan teks spesifikasi ini agar wajah, pakaian, serta
                  ekspresi Zen, Maryam, Ayah, dan Umma selalu konsisten pada setiap buku baru.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {CHARACTER_ASSETS.map((asset) => {
                  const isCopied = copiedId === asset.id;
                  const noteSaved = savedNoticeId === asset.id;
                  return (
                    <article
                      key={asset.id}
                      className="paper-surface flex flex-col overflow-hidden rounded-[24px] shadow-[0_14px_34px_-20px_rgba(48,36,20,0.28)] ring-1 ring-[#E2D9C9]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxItem({
                            name: asset.name,
                            subtitle: asset.ageLabel,
                            detail: asset.role,
                            image: asset.referenceImage,
                            alt: asset.referenceAlt,
                          })
                        }
                        className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#F7F1E4] text-left"
                        aria-label={`Perbesar lembar referensi ${asset.name}`}
                      >
                        <img
                          src={asset.referenceImage}
                          alt={asset.referenceAlt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="absolute right-3 top-3 flex min-h-[36px] items-center gap-1.5 rounded-full bg-black/50 px-3 text-xs font-medium text-white backdrop-blur-sm">
                          <Maximize2 className="h-3.5 w-3.5" />
                          <span>Perbesar</span>
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E655A]">
                          <span style={{ color: asset.accentColor }}>{asset.series}</span>
                          <span aria-hidden="true">·</span>
                          <span>{asset.ageLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>ID: {asset.id}</span>
                        </div>

                        <h4 className="font-display mt-1 text-2xl font-bold text-[#231F1A]">
                          {asset.name}
                        </h4>
                        <p className="text-sm text-[#6E655A]">{asset.role}</p>

                        <dl className="mt-4 space-y-2 border-t border-[#ECE5D8] pt-4 text-xs leading-relaxed">
                          <div>
                            <dt className="font-semibold text-[#231F1A]">Rambut / Kerudung</dt>
                            <dd className="text-[#6E655A]">{asset.visualTraits.hairOrHijab}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#231F1A]">Pakaian Tetap</dt>
                            <dd className="text-[#6E655A]">{asset.visualTraits.outfit}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#231F1A]">Ekspresi Tersedia</dt>
                            <dd className="text-[#6E655A]">
                              {asset.visualTraits.expressions.join(' · ')}
                            </dd>
                          </div>
                        </dl>

                        {/* Editable personal creator note persisted in localStorage */}
                        <div className="mt-4 border-t border-[#ECE5D8] pt-4">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={`note-${asset.id}`}
                              className="text-xs font-semibold text-[#231F1A]"
                            >
                              Catatan Karakter (tersimpan otomatis)
                            </label>
                            {noteSaved && (
                              <span className="text-[11px] font-medium text-[#0F766E]">
                                Tersimpan
                              </span>
                            )}
                          </div>
                          <textarea
                            id={`note-${asset.id}`}
                            rows={2}
                            value={notes[asset.id] || ''}
                            onChange={(e) => handleNoteChange(asset.id, e.target.value)}
                            placeholder={`Tulis catatan ide cerita untuk ${asset.name}...`}
                            className="mt-1.5 w-full resize-none rounded-xl border border-[#DFD6C7] bg-[#FAF8F3] px-3 py-2 text-xs text-[#231F1A] placeholder:text-[#A3988C] focus:border-[#0F766E] focus:outline-none"
                          />
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                          <span className="truncate font-mono text-[11px] text-[#8C8175]">
                            {asset.referenceImage.split('/').pop()}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(asset.id, asset.promptSpec)}
                            className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#EFE9DC] px-3.5 text-xs font-semibold text-[#231F1A] transition-colors hover:bg-[#E2D9C9] whitespace-nowrap shrink-0"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                                <span className="text-[#0F766E]">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Salin Spesifikasi</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'ruangan' && (
            <div>
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#231F1A]">
                  Denah &amp; Aset Ruangan Rumah Zen
                </h3>
                <p className="mt-1 text-sm text-[#6E655A]">
                  Referensi ruang kosong agar lantai, warna dinding krem, jendela kayu, dan posisi
                  perabot Rumah Zen selalu konsisten di setiap cerita berikutnya.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {ROOM_ASSETS.map((room) => {
                  const isCopied = copiedId === room.id;
                  const noteSaved = savedNoticeId === room.id;

                  return (
                    <article
                      key={room.id}
                      className="paper-surface flex flex-col overflow-hidden rounded-[24px] ring-1 ring-[#E2D9C9]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxItem({
                            name: room.name,
                            subtitle: room.zoneLabel,
                            detail: room.connectionHint,
                            image: room.referenceImage,
                            alt: room.referenceAlt,
                          })
                        }
                        className="group relative aspect-[4/3] w-full overflow-hidden bg-[#F7F1E4] text-left"
                        aria-label={`Perbesar referensi ruangan ${room.name}`}
                      >
                        <img
                          src={room.referenceImage}
                          alt={room.referenceAlt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                        <span className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFEFA]/90 text-[#231F1A] shadow-sm ring-1 ring-[#E2D9C9]">
                          <Maximize2 className="h-4 w-4" />
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                            <span style={{ color: room.accentColor }}>{room.zoneLabel}</span>
                          </div>
                          <h4 className="font-display mt-1 text-xl font-bold text-[#231F1A]">
                            {room.name}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-[#6E655A]">
                            {room.connectionHint}
                          </p>

                          {/* Color palette swatches */}
                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            {room.palette.map((swatch) => (
                              <div key={swatch.label} className="flex items-center gap-1.5">
                                <span
                                  className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                                  style={{ backgroundColor: swatch.hex }}
                                  aria-hidden="true"
                                />
                                <span className="text-[11px] font-medium text-[#5C5349]">
                                  {swatch.label}
                                </span>
                              </div>
                            ))}
                          </div>

                          <ul className="mt-4 space-y-1.5 border-t border-[#ECE5D8] pt-4 text-xs text-[#4F473E]">
                            {room.keyElements.map((el) => (
                              <li key={el} className="flex items-start gap-2">
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: room.accentColor }}
                                  aria-hidden="true"
                                />
                                <span>{el}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Persistent editable room notes */}
                          <div className="mt-4 border-t border-[#ECE5D8] pt-4">
                            <div className="mb-1.5 flex items-center justify-between text-xs">
                              <label
                                htmlFor={`room-note-${room.id}`}
                                className="font-semibold text-[#5C5349]"
                              >
                                Catatan tata ruang (tersimpan otomatis)
                              </label>
                              {noteSaved && (
                                <span className="font-semibold text-[#0F766E]">Tersimpan</span>
                              )}
                            </div>
                            <input
                              id={`room-note-${room.id}`}
                              type="text"
                              value={roomNotes[room.id] || ''}
                              onChange={(e) => handleRoomNoteChange(room.id, e.target.value)}
                              placeholder="Misal: tambahkan rak sepatu di dekat pintu..."
                              className="min-h-[42px] w-full rounded-xl border border-[#DFD6C7] bg-[#FAF8F3] px-3.5 text-xs text-[#231F1A] placeholder:text-[#9A8F82] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20"
                            />
                          </div>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#ECE5D8] pt-4">
                          <span className="truncate text-[11px] text-[#8C8175]">
                            ID: {room.id}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(room.id, room.promptSpec)}
                            className="flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#DFD6C7] bg-[#FAF8F3] px-3.5 text-xs font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#0F766E]" />
                                <span className="text-[#0F766E]">Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Salin Spesifikasi</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'katalog' && (
            <div className="paper-surface overflow-hidden rounded-[24px] ring-1 ring-[#E2D9C9]">
              <div className="border-b border-[#ECE5D8] px-6 py-5">
                <h3 className="font-display text-2xl font-bold text-[#231F1A]">
                  Katalog Buku Cerita
                </h3>
                <p className="mt-1 text-sm text-[#6E655A] tabular-nums">
                  {stories.length} buku aktif · {totalPages} halaman · {totalStarsAvailable} bintang
                  interaktif
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#ECE5D8] text-xs font-semibold text-[#6E655A]">
                      <th className="px-6 py-3.5">Judul Buku</th>
                      <th className="px-4 py-3.5">Kategori</th>
                      <th className="px-4 py-3.5">Usia</th>
                      <th className="px-4 py-3.5 text-right">Halaman</th>
                      <th className="px-4 py-3.5 text-right">Bintang</th>
                      <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0E9DC]">
                    {stories.map((story) => {
                      const starTotal = story.pages.reduce((s, p) => s + p.hotspots.length, 0);
                      const starEarned = story.pages.reduce(
                        (s, p) =>
                          s +
                          p.hotspots.filter((h) => readerState.discoveredHotspots[h.id]).length,
                        0,
                      );
                      return (
                        <tr key={story.id} className="hover:bg-[#FAF6EE]">
                          <td className="px-6 py-4 font-semibold text-[#231F1A]">{story.title}</td>
                          <td className="px-4 py-4 text-[#6E655A]">{story.category}</td>
                          <td className="px-4 py-4 text-[#6E655A]">{story.ageRange}</td>
                          <td className="px-4 py-4 text-right text-[#231F1A] tabular-nums">
                            {story.pages.length}
                          </td>
                          <td className="px-4 py-4 text-right text-[#231F1A] tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                              {starEarned}/{starTotal}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleExportPdf(story)}
                                disabled={exportingStoryId === story.id}
                                aria-label={`Ekspor ${story.title} ke PDF`}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-50/90 px-3.5 text-xs font-semibold text-[#0F766E] ring-1 ring-teal-200 transition-colors hover:bg-teal-100/80 disabled:opacity-60 whitespace-nowrap shrink-0"
                              >
                                {exportingStoryId === story.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <FileDown className="h-3.5 w-3.5" />
                                )}
                                <span>{exportingStoryId === story.id ? 'PDF...' : 'PDF'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenStory(story);
                                }}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FAF8F3] px-3.5 text-xs font-semibold text-[#E45B47] ring-1 ring-[#E2D9C9] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                <span>Buka</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'memori' && (
            <div className="space-y-6">
              {/* Summary metrics strip */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Aset Karakter', value: CHARACTER_ASSETS.length },
                  { label: 'Cerita Selesai', value: readerState.completedStories.length },
                  { label: 'Buku Favorit', value: readerState.favorites.length },
                  { label: 'Bintang Ditemukan', value: `${totalStarsEarned}/${totalStarsAvailable}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="paper-surface rounded-2xl p-5 ring-1 ring-[#E2D9C9]"
                  >
                    <p className="text-xs font-medium text-[#6E655A]">{item.label}</p>
                    <p className="font-display mt-1 text-3xl font-bold text-[#231F1A] tabular-nums">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Audio defaults */}
              <div className="paper-surface rounded-[24px] p-6 ring-1 ring-[#E2D9C9]">
                <h3 className="font-display text-xl font-bold text-[#231F1A]">
                  Preferensi Membaca Default
                </h3>
                <div className="mt-5 divide-y divide-[#ECE5D8]">
                  <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-sm font-semibold text-[#231F1A]">Kecepatan Narasi</p>
                      <p className="text-xs text-[#6E655A]">
                        Untuk anak usia 2–5 tahun disarankan Pelan atau Normal.
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-xl bg-[#EFE9DC] p-1">
                      {(
                        [
                          { value: 'slow', label: 'Pelan' },
                          { value: 'normal', label: 'Normal' },
                          { value: 'fast', label: 'Cepat' },
                        ] as { value: NarrationSpeed; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => onSpeedChange(opt.value)}
                          className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                            readerState.narrationSpeed === opt.value
                              ? 'bg-[#FFFEFA] text-[#231F1A] shadow-sm'
                              : 'text-[#6E655A] hover:text-[#231F1A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-sm font-semibold text-[#231F1A]">Efek Suara Sentuh</p>
                      <p className="text-xs text-[#6E655A]">
                        Bunyi musik lembut saat halaman atau karakter disentuh.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleSfx}
                      className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
                        readerState.sfxEnabled
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#EFE9DC] text-[#6E655A]'
                      }`}
                    >
                      {readerState.sfxEnabled ? (
                        <>
                          <Volume2 className="h-4 w-4" />
                          <span>Aktif</span>
                        </>
                      ) : (
                        <>
                          <VolumeX className="h-4 w-4" />
                          <span>Mati</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 py-4">
                    <div>
                      <p className="text-sm font-semibold text-[#231F1A]">Balik Halaman Otomatis</p>
                      <p className="text-xs text-[#6E655A]">
                        Otomatis lanjut ke halaman berikutnya setelah narasi selesai.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleAutoTurn}
                      className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
                        readerState.autoTurn
                          ? 'bg-[#0F766E] text-white'
                          : 'bg-[#EFE9DC] text-[#6E655A]'
                      }`}
                    >
                      <Repeat className="h-4 w-4" />
                      <span>{readerState.autoTurn ? 'Aktif' : 'Nonaktif'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Safe progress reset (keeps character assets untouched) */}
              <div className="paper-surface flex flex-wrap items-center justify-between gap-4 rounded-[24px] p-6 ring-1 ring-[#E2D9C9]">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#231F1A]">
                    Reset Progres Baca
                  </h3>
                  <p className="mt-1 text-xs text-[#6E655A]">
                    Hanya menghapus riwayat halaman dan bintang. Aset karakter Zen, Maryam, Ayah,
                    Umma, serta {ROOM_ASSETS.length} aset ruangan Rumah Zen tetap tersimpan aman.
                  </p>
                </div>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DFD6C7] bg-[#FAF8F3] px-4 text-xs font-semibold text-[#231F1A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reset Progres</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[44px] rounded-xl px-4 text-xs font-semibold text-[#6E655A] hover:bg-[#EFE9DC]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="min-h-[44px] rounded-xl bg-[#E45B47] px-4 text-xs font-semibold text-white hover:bg-[#D04935]"
                    >
                      Ya, Reset Sekarang
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* High-resolution reference lightbox */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="paper-surface relative w-full max-w-4xl overflow-hidden rounded-[24px] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <h4 className="font-display text-xl font-bold text-[#231F1A]">
                  {lightboxItem.name} · {lightboxItem.subtitle}
                </h4>
                <p className="text-xs text-[#6E655A]">{lightboxItem.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Tutup tampilan penuh"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#EFE9DC] text-[#231F1A]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightboxItem.image}
              alt={lightboxItem.alt}
              referrerPolicy="no-referrer"
              className="max-h-[72vh] w-full rounded-2xl bg-[#F7F1E4] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
