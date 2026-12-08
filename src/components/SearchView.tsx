import { memo, useState, type CSSProperties } from 'react';
import {
  ChevronLeft,
  Heart,
  Loader2,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SEARCH_GENRE_CARDS, type GenreCardItem } from '../data/starterTracks';
import type { Track } from '../types/music';
import { formatDuration } from '../utils/musicHelpers';
import { TrackArtwork } from './TrackArtwork';
import { ViralEmblem } from './ViralEmblem';

interface SearchViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onClearSearch: () => void;
  results: Track[];
  viralTracks?: Track[];
  isSearching: boolean;
  hasSearched: boolean;
  history: string[];
  onRemoveHistory: (term: string) => void;
  onClearHistory: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  likedTrackIds: Set<string>;
  onToggleLike: (track: Track) => void;
  onPlayTrack: (track: Track, queue: Track[]) => void;
  onTogglePlay: () => void;
  onOpenFullPlayer: () => void;
  onSaveTrackToPlaylist: (track: Track) => void;
}

export const SearchView = memo(function SearchView({
  query,
  onQueryChange,
  onSearchSubmit,
  onClearSearch,
  results,
  viralTracks: incomingViralTracks = [],
  isSearching,
  hasSearched,
  history,
  onRemoveHistory,
  onClearHistory,
  currentTrack,
  isPlaying,
  isLoading,
  likedTrackIds,
  onToggleLike,
  onPlayTrack,
  onTogglePlay,
  onOpenFullPlayer,
  onSaveTrackToPlaylist,
}: SearchViewProps) {
  const [focused, setFocused] = useState(false);
  const [activeGenreTitle, setActiveGenreTitle] = useState<string | null>(null);

  const viralTracks = incomingViralTracks.slice(0, 6);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setActiveGenreTitle(null);
      onSearchSubmit(query.trim());
    }
  };

  const handleGenreClick = (genre: GenreCardItem) => {
    setActiveGenreTitle(genre.title);
    onQueryChange(genre.query);
    onSearchSubmit(genre.query);
  };

  const handleResetToDiscover = () => {
    setActiveGenreTitle(null);
    onClearSearch();
  };

  const showingResults = isSearching || hasSearched;

  return (
    <div className="space-y-6">
      <header className="pt-2 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5]">
            Cari
          </h1>
          {showingResults && (
            <button
              type="button"
              onClick={handleResetToDiscover}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[36px] px-2"
            >
              <ChevronLeft size={15} />
              <span>Jelajahi</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A1A1AA] pointer-events-none"
          />
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              onQueryChange(val);
              if (!val.trim()) {
                setActiveGenreTitle(null);
                onClearSearch();
              }
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Cari judul lagu, penyanyi, atau potongan lirik..."
            aria-label="Cari judul lagu, penyanyi, atau potongan lirik"
            className={`w-full h-12 sm:h-13 pl-11 pr-12 rounded-full bg-[#141418] text-sm sm:text-base text-[#F4F4F5] placeholder:text-[#71717A] border transition-colors focus:outline-none ${
              focused ? 'border-white/30 bg-[#18181E]' : 'border-white/10'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={handleResetToDiscover}
              aria-label="Bersihkan kolom pencarian"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5]"
            >
              <X size={16} />
            </button>
          )}
        </form>
      </header>

      {/* Search Results View */}
      {isSearching ? (
        <div className="flex flex-col items-center justify-center py-14 text-center space-y-3">
          <Loader2 size={24} className="animate-spin text-[#F4F4F5]" />
          <p className="text-sm text-[#A1A1AA]">
            {activeGenreTitle
              ? `Memuat daftar lagu ${activeGenreTitle}...`
              : 'Mencari lagu & potongan lirik...'}
          </p>
        </div>
      ) : hasSearched && results.length === 0 ? (
        <div className="bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2">
          <p className="text-sm font-medium text-[#F4F4F5]">Lagu tidak ditemukan</p>
          <p className="text-xs text-[#A1A1AA]">
            Coba kata kunci lain seperti nama penyanyi atau judul lagu yang lebih singkat.
          </p>
        </div>
      ) : hasSearched && results.length > 0 ? (
        <section className="space-y-3" aria-label="Hasil pencarian">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#F4F4F5]">
              {activeGenreTitle || 'Hasil Pencarian'}
            </h2>
            <p className="text-xs text-[#71717A] tabular-nums">
              {results.length} lagu
            </p>
          </div>
          <div className="divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden">
            {results.map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              const isLiked = likedTrackIds.has(track.id);
              return (
                <div
                  key={track.id}
                  style={{ '--stagger-delay': `${Math.min(idx, 12) * 35}ms` } as CSSProperties}
                  className={`flex items-center gap-1.5 px-3 py-2.5 animate-stagger-in perf-track-card active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  {/* Clicking card/title area on an active track opens Full Player (never pauses) */}
                  <button
                    type="button"
                    onClick={() =>
                      isCurrent ? onOpenFullPlayer() : onPlayTrack(track, [])
                    }
                    aria-label={
                      isCurrent
                        ? `Buka pemutar penuh untuk ${track.title}`
                        : `Putar ${track.title} oleh ${track.artist}`
                    }
                    className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[48px]"
                  >
                    <TrackArtwork
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-12 h-12 rounded-xl shrink-0"
                      iconSize={18}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {isCurrent && isPlaying && !isLoading && (
                          <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                            <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" />
                            <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" />
                            <span className="w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" />
                          </span>
                        )}
                        <p className="text-sm font-medium text-[#F4F4F5] truncate">
                          {track.title}
                        </p>
                      </div>
                      <p className="text-xs text-[#A1A1AA] truncate mt-0.5 tabular-nums">
                        {track.artist} · {formatDuration(track.duration)}
                        {idx === 0 ? ' · Teratas' : ''}
                      </p>
                    </div>
                  </button>

                  {isCurrent && (
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
                      className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all shrink-0"
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                          <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                          <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                          <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                        </span>
                      ) : isPlaying ? (
                        <Pause size={16} />
                      ) : (
                        <Play size={16} className="ml-0.5" />
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleLike(track)}
                    aria-label={
                      isLiked
                        ? `Hapus ${track.title} dari lagu disukai`
                        : `Sukai ${track.title}`
                    }
                    className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-colors shrink-0 ${
                      isLiked
                        ? 'text-rose-400 hover:bg-white/10'
                        : 'text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10'
                    }`}
                  >
                    <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSaveTrackToPlaylist(track)}
                    aria-label={`Simpan ${track.title} ke playlist`}
                    className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all shrink-0"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="space-y-7">
          {/* Recent Search History */}
          {history.length > 0 && (
            <section className="space-y-2.5" aria-label="Riwayat pencarian">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#A1A1AA]">Pencarian Terakhir</h2>
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="text-xs text-[#71717A] hover:text-[#F4F4F5] py-1 px-2"
                >
                  Hapus Semua
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {history.map((term) => (
                  <div
                    key={term}
                    className="inline-flex items-center rounded-full bg-[#141418] border border-white/8 pl-3.5 pr-1.5 py-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGenreTitle(null);
                        onQueryChange(term);
                        onSearchSubmit(term);
                      }}
                      className="text-xs font-medium text-[#E4E4E7] hover:text-white pr-1.5 py-1"
                    >
                      {term}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveHistory(term)}
                      aria-label={`Hapus riwayat ${term}`}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[#71717A] hover:text-[#F4F4F5]"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Kategori & Genre Grid */}
          <section className="space-y-3" aria-label="Kategori dan Genre">
            <h2 className="text-base font-bold text-[#F4F4F5] tracking-tight">
              Kategori Suasana &amp; Genre
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SEARCH_GENRE_CARDS.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => handleGenreClick(genre)}
                  className={`group relative overflow-hidden rounded-2xl p-4 text-left border border-white/10 bg-gradient-to-br ${genre.gradient} min-h-[104px] flex flex-col justify-between hover:border-white/25 active:scale-[0.97] transition-all shadow-md perf-dial-card`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-white/[0.06] group-hover:bg-white/[0.12] transition-colors"
                  />
                  <div className="relative z-10 space-y-1">
                    <p className="text-sm sm:text-base font-bold text-[#F4F4F5] leading-snug">
                      {genre.title}
                    </p>
                    <p className="text-xs text-[#D4D4D8]/85 line-clamp-2 leading-relaxed">
                      {genre.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Sedang Viral di TikTok */}
          {viralTracks.length > 0 && (
            <section className="space-y-3" aria-label="Sedang Viral di TikTok">
              <div className="flex items-center gap-2.5">
                <ViralEmblem size={17} />
                <h2 className="text-base font-bold text-[#F4F4F5] tracking-tight">
                  Sedang Viral di TikTok
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {viralTracks.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  return (
                    <div
                      key={track.id}
                      style={{ '--stagger-delay': `${idx * 35}ms` } as CSSProperties}
                      className={`flex items-center gap-3 p-2.5 rounded-2xl animate-stagger-in perf-track-card active:scale-[0.96] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent
                          ? 'bg-[#1A1A22] ring-1 ring-white/25 shadow-lg'
                          : 'surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          isCurrent ? onOpenFullPlayer() : onPlayTrack(track, viralTracks)
                        }
                        className="flex items-center gap-3 flex-1 min-w-0 text-left"
                      >
                        <TrackArtwork
                          src={track.artworkUrl}
                          alt={track.title}
                          className="w-13 h-13 rounded-xl shrink-0"
                          iconSize={20}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            {isCurrent && isPlaying && !isLoading && (
                              <span className="flex items-end gap-[2px] h-3 shrink-0" aria-hidden="true">
                                <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" />
                                <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" />
                                <span className="w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" />
                              </span>
                            )}
                            <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                              {track.title}
                            </p>
                          </div>
                          <p className="text-xs text-[#A1A1AA] truncate mt-0.5">
                            {track.artist}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          isCurrent ? onTogglePlay() : onPlayTrack(track, viralTracks)
                        }
                        aria-label={
                          isCurrent && isPlaying
                            ? `Jeda ${track.title}`
                            : `Putar cepat ${track.title}`
                        }
                        className="w-10 h-10 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shrink-0 hover:bg-white active:scale-95 transition-all shadow-sm"
                      >
                        {isCurrent && isLoading ? (
                          <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                            <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                            <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                            <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                          </span>
                        ) : isCurrent && isPlaying ? (
                          <Pause size={15} />
                        ) : (
                          <Play size={15} className="ml-0.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
});
