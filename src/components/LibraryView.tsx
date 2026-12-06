import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CloudCheck,
  Headphones,
  Heart,
  ListMusic,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Playlist, SoundEffectMode, Track } from '../types/music';
import { formatDuration, getEffectLabel } from '../utils/musicHelpers';
import { APP_VERSION } from '../version';
import { TrackArtwork } from './TrackArtwork';

interface LibraryViewProps {
  playlists: Playlist[];
  likedTracks: Track[];
  isSignedIn: boolean;
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  onCreatePlaylist: (name: string) => void;
  onDeletePlaylist: (playlistId: string) => void;
  onRemoveTrack: (playlistId: string, trackId: string) => void;
  onToggleLike: (track: Track) => void;
  onTogglePlay: () => void;
  onOpenFullPlayer: () => void;
  onPlayTrackWithEffect: (
    track: Track,
    effect: SoundEffectMode,
    queue: Track[],
    isCustomPlaylist?: boolean
  ) => void;
  onCheckUpdates?: () => void;
}

const PLAYLIST_GRADIENTS = [
  'from-zinc-700/80 via-zinc-900/80 to-[#141418]',
  'from-amber-600/75 via-stone-900/75 to-[#141418]',
  'from-emerald-600/75 via-teal-950/75 to-[#141418]',
  'from-sky-600/75 via-slate-900/75 to-[#141418]',
  'from-rose-600/75 via-zinc-900/75 to-[#141418]',
];

function getPlaylistGradient(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return PLAYLIST_GRADIENTS[sum % PLAYLIST_GRADIENTS.length];
}

function PlaylistCollage({ tracks, name }: { tracks: Playlist['tracks']; name: string }) {
  if (tracks.length === 0) {
    return (
      <div
        className={`w-13 h-13 rounded-xl bg-gradient-to-br ${getPlaylistGradient(
          name
        )} border border-white/15 flex items-center justify-center text-[#F4F4F5] shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.45)]`}
      >
        <ListMusic size={20} />
      </div>
    );
  }

  if (tracks.length === 1) {
    return (
      <TrackArtwork
        src={tracks[0].track.artworkUrl}
        alt={name}
        className="w-13 h-13 rounded-xl shrink-0"
        iconSize={20}
      />
    );
  }

  const fourTracks = tracks.slice(0, 4);
  return (
    <div className="w-13 h-13 rounded-xl overflow-hidden grid grid-cols-2 grid-rows-2 gap-[1px] bg-white/10 border border-white/10 shrink-0">
      {Array.from({ length: 4 }).map((_, idx) => {
        const item = fourTracks[idx] || fourTracks[idx % fourTracks.length];
        return (
          <TrackArtwork
            key={idx}
            src={item.track.artworkUrl}
            alt={item.track.title}
            className="w-full h-full"
            iconSize={10}
          />
        );
      })}
    </div>
  );
}

export function LibraryView({
  playlists,
  likedTracks,
  isSignedIn,
  currentTrack,
  isPlaying,
  isLoading,
  onCreatePlaylist,
  onDeletePlaylist,
  onRemoveTrack,
  onToggleLike,
  onTogglePlay,
  onOpenFullPlayer,
  onPlayTrackWithEffect,
  onCheckUpdates,
}: LibraryViewProps) {
  const [selectedView, setSelectedView] = useState<'list' | 'liked' | string>('list');
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const activePlaylist =
    selectedView !== 'list' && selectedView !== 'liked'
      ? playlists.find((p) => p.id === selectedView) || null
      : null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreatePlaylist(newName.trim());
    setNewName('');
    setIsCreating(false);
  };

  if (selectedView === 'liked') {
    return (
      <div className="space-y-5">
        <header className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedView('list')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[44px] pr-3"
          >
            <ChevronLeft size={18} />
            <span>Koleksi</span>
          </button>
        </header>

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-white shrink-0">
            <Heart size={28} fill="currentColor" className="text-rose-400" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-[#F4F4F5]">Lagu Disukai</h1>
            <p className="text-xs text-[#A1A1AA] tabular-nums">
              {likedTracks.length} lagu tersimpan otomatis
            </p>
          </div>
        </div>

        {likedTracks.length === 0 ? (
          <div className="bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2">
            <Heart size={28} className="mx-auto text-[#71717A]" strokeWidth={1.5} />
            <p className="text-sm font-medium text-[#F4F4F5]">Belum ada lagu yang disukai</p>
            <p className="text-xs text-[#A1A1AA]">
              Ketuk ikon hati pada pemutar lagu atau hasil pencarian untuk menyimpannya di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden">
            {likedTracks.map((track) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
              <div
                key={track.id}
                className={`flex items-center gap-2 px-3 py-2.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                  isCurrent ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    isCurrent
                      ? onOpenFullPlayer()
                      : onPlayTrackWithEffect(track, 'original', likedTracks)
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
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    isCurrent
                      ? onTogglePlay()
                      : onPlayTrackWithEffect(track, 'original', likedTracks)
                  }
                  aria-label={isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#F4F4F5] hover:bg-white/10 shrink-0"
                >
                  {isCurrent && isLoading ? (
                    <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                    </span>
                  ) : isCurrent && isPlaying ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} className="text-[#A1A1AA] ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLike(track)}
                  aria-label={`Hapus ${track.title} dari lagu disukai`}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-rose-400 hover:bg-white/10"
                >
                  <Heart size={16} fill="currentColor" />
                </button>
              </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (activePlaylist) {
    const queue = activePlaylist.tracks.map((item) => ({
      ...item.track,
      preferredEffect: item.savedEffect,
    }));
    return (
      <div className="space-y-5">
        <header className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedView('list')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[44px] pr-3"
          >
            <ChevronLeft size={18} />
            <span>Koleksi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onDeletePlaylist(activePlaylist.id);
              setSelectedView('list');
            }}
            aria-label={`Hapus playlist ${activePlaylist.name}`}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-red-400 hover:bg-white/6 transition-colors"
          >
            <Trash2 size={18} />
          </button>
        </header>

        <div className="flex items-center gap-4">
          <PlaylistCollage tracks={activePlaylist.tracks} name={activePlaylist.name} />
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl font-bold text-[#F4F4F5] break-words">{activePlaylist.name}</h1>
            <p className="text-xs text-[#A1A1AA] tabular-nums">
              {activePlaylist.tracks.length} lagu · Efek suara tersimpan otomatis
            </p>
          </div>
        </div>

        {activePlaylist.tracks.length === 0 ? (
          <div className="bg-[#121216] border border-white/6 rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm font-medium text-[#F4F4F5]">Playlist masih kosong</p>
            <p className="text-xs text-[#A1A1AA]">
              Cari lagu di tab Cari atau buka Pemutar Penuh lalu tekan ikon + untuk menyimpan lagu beserta efek suaranya.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden">
            {activePlaylist.tracks.map((item) => {
              const isCurrent = currentTrack?.id === item.track.id;
              return (
              <div
                key={item.track.id}
                className={`flex items-center gap-2 px-3 py-2.5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                  isCurrent ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    isCurrent
                      ? onOpenFullPlayer()
                      : onPlayTrackWithEffect(item.track, item.savedEffect, queue, true)
                  }
                  className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[48px]"
                >
                  <TrackArtwork
                    src={item.track.artworkUrl}
                    alt={item.track.title}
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
                        {item.track.title}
                      </p>
                    </div>
                    <p className="text-xs text-[#A1A1AA] truncate mt-0.5">
                      {item.track.artist} · {getEffectLabel(item.savedEffect)}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    isCurrent
                      ? onTogglePlay()
                      : onPlayTrackWithEffect(item.track, item.savedEffect, queue, true)
                  }
                  aria-label={
                    isCurrent && isPlaying
                      ? `Jeda ${item.track.title}`
                      : `Putar ${item.track.title}`
                  }
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#F4F4F5] hover:bg-white/10 shrink-0"
                >
                  {isCurrent && isLoading ? (
                    <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                      <span className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                    </span>
                  ) : isCurrent && isPlaying ? (
                    <Pause size={16} />
                  ) : (
                    <Play size={16} className="text-[#A1A1AA] ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveTrack(activePlaylist.id, item.track.id)}
                  aria-label={`Hapus ${item.track.title} dari playlist`}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#71717A] hover:text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="pt-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0"
            aria-hidden="true"
          >
            <Headphones size={16} />
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5]">
            Koleksi
          </h1>
        </div>
        {isSignedIn && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1AA]">
            <CloudCheck size={15} />
            <span>Tersinkron</span>
          </span>
        )}
      </header>

      {/* Create New Playlist Button or Form */}
      {!isCreating ? (
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="w-full h-12 rounded-2xl bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white active:scale-[0.99] transition-all"
        >
          <Plus size={18} />
          <span>Buat Playlist Baru</span>
        </button>
      ) : (
        <form
          onSubmit={handleCreateSubmit}
          className="bg-[#121216] border border-white/10 rounded-2xl p-4 space-y-3"
        >
          <label htmlFor="new-playlist-name" className="block text-xs font-medium text-[#A1A1AA]">
            Nama Playlist
          </label>
          <input
            id="new-playlist-name"
            type="text"
            autoFocus
            maxLength={80}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Misal: Malam Santai / JJ Mobil"
            className="w-full h-11 px-3.5 rounded-xl bg-[#0A0A0C] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-white/30"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setNewName('');
              }}
              className="px-4 py-2 rounded-xl text-xs font-medium text-[#A1A1AA] hover:text-[#F4F4F5] min-h-[40px]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!newName.trim()}
              className="px-5 py-2 rounded-xl bg-[#F4F4F5] text-[#0A0A0C] text-xs font-semibold disabled:opacity-40 min-h-[40px]"
            >
              Simpan
            </button>
          </div>
        </form>
      )}

      {/* Automatic Liked Songs Card */}
      <button
        type="button"
        onClick={() => setSelectedView('liked')}
        className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05] active:scale-[0.96] text-left"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-13 h-13 rounded-xl bg-white/[0.06] ring-1 ring-white/[0.08] flex items-center justify-center text-white shrink-0">
            <Heart size={22} fill="currentColor" className="text-rose-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-semibold text-[#F4F4F5] truncate">
              Lagu Disukai
            </p>
            <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
              {likedTracks.length} lagu disukai
            </p>
          </div>
        </div>
        <ChevronRight size={18} className="text-[#71717A] shrink-0" />
      </button>

      {/* Playlists Section */}
      {playlists.length === 0 ? (
        <div className="bg-[#121216] border border-white/8 rounded-3xl p-7 text-center space-y-4">
          {/* Modern Pulsing Vinyl Disc Illustration */}
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center" aria-hidden="true">
            <div className="absolute inset-2 rounded-full bg-white/10 blur-xl motion-safe:animate-pulse" />
            <svg
              viewBox="0 0 100 100"
              className="relative w-24 h-24 text-[#F4F4F5] motion-safe:animate-[spin_10s_linear_infinite]"
              fill="none"
            >
              <circle cx="50" cy="50" r="44" fill="#18181D" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
              <circle cx="50" cy="50" r="35" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
              <circle cx="50" cy="50" r="27" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
              <circle cx="50" cy="50" r="19" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
              <circle cx="50" cy="50" r="13" fill="url(#soundwayVinylLabel)" />
              <circle cx="50" cy="50" r="3.5" fill="#0A0A0C" />
              <defs>
                <linearGradient id="soundwayVinylLabel" x1="37" y1="37" x2="63" y2="63" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F4F4F5" stopOpacity="0.85" />
                  <stop offset="1" stopColor="#A1A1AA" stopOpacity="0.55" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="space-y-1.5">
            <p className="text-base font-semibold text-[#F4F4F5]">
              Mulai Koleksi Musikmu
            </p>
            <p className="text-xs text-[#A1A1AA] max-w-xs mx-auto leading-relaxed">
              Simpan lagu favorit beserta efek suara Sped Up atau Slowed + Reverb pilihanmu dalam satu playlist rapi.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/16 text-[#F4F4F5] text-xs font-semibold transition-colors min-h-[42px]"
          >
            <Plus size={15} />
            <span>Buat Playlist Pertamamu</span>
          </button>
        </div>
      ) : (
        <section className="space-y-2.5" aria-label="Daftar Playlist">
          <h2 className="text-sm font-semibold text-[#A1A1AA]">Playlist Saya</h2>
          <div className="divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden">
            {playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => setSelectedView(pl.id)}
                className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left hover:bg-white/[0.04] active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] min-h-[72px]"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <PlaylistCollage tracks={pl.tracks} name={pl.name} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-[#F4F4F5] truncate">
                      {pl.name}
                    </p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5 tabular-nums">
                      {pl.tracks.length} lagu
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-[#71717A] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Clean Minimalist Version & Release Info Row */}
      <footer className="pt-2 pb-1 flex items-center justify-between gap-3">
        <span className="text-xs text-[#71717A] font-mono tabular-nums whitespace-nowrap">
          Soundway · v{APP_VERSION}
        </span>
        {onCheckUpdates && (
          <button
            type="button"
            onClick={onCheckUpdates}
            className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#E4E4E7] hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap shrink-0"
          >
            Cek Pembaruan
          </button>
        )}
      </footer>
    </div>
  );
}
