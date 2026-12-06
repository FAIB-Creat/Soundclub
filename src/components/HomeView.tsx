import type { CSSProperties } from 'react';
import { SlidersHorizontal, User, Play, Pause, Headphones, Loader2, Disc3, Compass, Globe2 } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { MOOD_CATEGORIES } from '../data/starterTracks';
import { HOME_ERA_OPTIONS, type HomeEraId } from '../services/musicCatalog';
import type {
  AudioDeviceStatus,
  MoodCategory,
  SoundEffectMode,
  Track,
} from '../types/music';
import { formatDuration, getEffectLabel } from '../utils/musicHelpers';
import { TrackArtwork } from './TrackArtwork';
import { ViralEmblem } from './ViralEmblem';

interface HomeViewProps {
  selectedMood: MoodCategory;
  onSelectMood: (mood: MoodCategory) => void;
  tracks: Track[];
  youtubeTrendingTracks: Track[];
  crossPlatformHitTracks: Track[];
  personalizedTracks: Track[];
  personalizedSubtitle: string;
  isPersonalizedLoading?: boolean;
  selectedEra: HomeEraId;
  onSelectEra: (era: HomeEraId) => void;
  eraTracks: Track[];
  isEraLoading?: boolean;
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading: boolean;
  isHomeLoading?: boolean;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  user: FirebaseUser | null;
  onPlayTrack: (track: Track, queue: Track[]) => void;
  onTogglePlay: () => void;
  onOpenEffects: () => void;
  onOpenProfile: () => void;
  onOpenFullPlayer: () => void;
}

export function HomeView({
  selectedMood,
  onSelectMood,
  tracks,
  youtubeTrendingTracks,
  crossPlatformHitTracks,
  personalizedTracks,
  personalizedSubtitle,
  isPersonalizedLoading = false,
  selectedEra,
  onSelectEra,
  eraTracks,
  isEraLoading = false,
  currentTrack,
  isPlaying,
  isLoading,
  isHomeLoading = false,
  effect,
  deviceStatus,
  user,
  onPlayTrack,
  onTogglePlay,
  onOpenEffects,
  onOpenProfile,
  onOpenFullPlayer,
}: HomeViewProps) {
  const speedDialTracks = tracks.slice(0, 9);

  const handleCardMainTap = (track: Track, queue: Track[]) => {
    if (currentTrack?.id === track.id) {
      onOpenFullPlayer();
    } else {
      onPlayTrack(track, queue);
    }
  };

  const handleRightPlayButtonTap = (track: Track, queue: Track[]) => {
    if (currentTrack?.id === track.id) {
      onTogglePlay();
    } else {
      onPlayTrack(track, queue);
    }
  };

  return (
    <div className="space-y-8 pb-36">
      {/* Clean Top Header: Left "Beranda", Right ONLY 2 clean icons */}
      <header className="flex items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo.png"
            alt="Soundway"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-xl ring-1 ring-white/10 shrink-0 object-cover"
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] truncate">
            Beranda
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenEffects}
            aria-label="Pengaturan Efek Suara"
            className="min-w-[44px] min-h-[44px] rounded-full surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.06] flex items-center justify-center text-[#F4F4F5] active:scale-[0.96]"
          >
            <SlidersHorizontal size={19} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Profil dan Cadangan Google"
            className="min-w-[44px] min-h-[44px] rounded-full surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.06] flex items-center justify-center text-[#F4F4F5] active:scale-[0.96] overflow-hidden"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profil'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={19} strokeWidth={1.8} />
            )}
          </button>
        </div>
      </header>

      {/* Horizontal Mood Filter Chips */}
      <div
        className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1"
        role="tablist"
        aria-label="Filter suasana musik"
      >
        {MOOD_CATEGORIES.map((mood) => {
          const active = selectedMood === mood;
          return (
            <button
              key={mood}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectMood(mood)}
              className={`px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] min-h-[40px] ${
                active
                  ? 'bg-[#F4F4F5] text-[#0A0A0C] shadow-[0_4px_16px_rgba(244,244,245,0.18)]'
                  : 'bg-[#121216] text-[#A1A1AA] ring-1 ring-white/[0.05] hover:text-[#F4F4F5] hover:bg-[#18181E]'
              }`}
            >
              {mood}
            </button>
          );
        })}
      </div>

      {/* Main Content: Mobile 3x3 Speed Dial Grid, Desktop balanced 2-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 space-y-3" aria-label="Grid Utama 9 Kotak Cepat">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight leading-snug">
              {selectedMood === 'Viral TikTok' ? 'Viral TikTok Hari Ini' : `Pilihan ${selectedMood}`}
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              {selectedMood === 'Viral TikTok'
                ? 'Pilihan Teratas · Diperbarui Otomatis'
                : '9 Kotak Cepat'}
            </p>
          </div>

          {isHomeLoading ? (
            <div className="aspect-square w-full max-w-sm mx-auto flex flex-col items-center justify-center surface-obsidian ring-1 ring-white/[0.05] rounded-3xl space-y-3 p-6 text-center">
              <Loader2 size={32} className="animate-spin text-[#F4F4F5]" />
              <p className="text-sm font-medium text-[#F4F4F5]">Memuat lagu pilihan Soundway...</p>
              <p className="text-xs text-[#A1A1AA]">Menyiapkan lagu terpopuler yang paling banyak diputar</p>
            </div>
          ) : speedDialTracks.length === 0 ? (
            <div className="w-full rounded-3xl surface-obsidian ring-1 ring-white/[0.05] p-6 text-center space-y-1.5">
              <p className="text-sm font-medium text-[#F4F4F5]">Chart sedang diperbarui</p>
              <p className="text-xs text-[#A1A1AA]">Coba muat ulang atau cari lagu langsung di tab Cari.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:gap-4" data-testid="speed-dial-grid">
              {speedDialTracks.map((track, idx) => {
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <div
                    key={track.id}
                    style={{ '--stagger-delay': `${idx * 35}ms` } as CSSProperties}
                    className="group min-w-0 w-full relative animate-stagger-in"
                  >
                    <button
                      type="button"
                      aria-label={
                        isCurrent
                          ? `Buka pemutar penuh untuk ${track.title}`
                          : `Putar ${track.title} oleh ${track.artist}`
                      }
                      onClick={() => handleCardMainTap(track, tracks)}
                      className="w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-2xl"
                    >
                      <div
                        className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-[#121216] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-active:scale-[0.96] ${
                          isCurrent
                            ? 'ring-2 ring-white/40 shadow-[0_14px_34px_rgba(0,0,0,0.68)]'
                            : 'ring-1 ring-white/[0.05] group-hover:ring-white/20'
                        }`}
                      >
                        <TrackArtwork
                          src={track.artworkUrl}
                          alt={track.title}
                          className="w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                          iconSize={28}
                        />
                        {isCurrent && isPlaying && !isLoading && (
                          <div className="absolute top-2 left-2 px-1.5 py-1 rounded-md bg-black/65 backdrop-blur-md ring-1 ring-white/15 flex items-end gap-[2px] h-5">
                            <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-1" />
                            <span className="w-[2px] h-full bg-[#F4F4F5] rounded-full eq-bar-2" />
                            <span className="w-[2px] h-full bg-[#D4D4D8] rounded-full eq-bar-3" />
                          </div>
                        )}
                        <div
                          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                            isCurrent
                              ? 'bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-100'
                              : 'bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 min-w-0">
                        <span className="text-[11px] font-mono tabular-nums text-[#71717A] shrink-0">
                          {idx + 1}.
                        </span>
                        <p
                          className={`text-xs sm:text-sm font-medium truncate leading-snug ${
                            isCurrent ? 'text-[#F4F4F5]' : 'text-[#E4E4E7]'
                          }`}
                        >
                          {track.title}
                        </p>
                      </div>
                    </button>

                    {/* Separate Play/Pause button on bottom-right of cover */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRightPlayButtonTap(track, tracks);
                      }}
                      aria-label={
                        isCurrent && isPlaying
                          ? `Jeda ${track.title}`
                          : `Putar ${track.title}`
                      }
                      className={`absolute right-2 bottom-9 w-8 h-8 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shadow-lg transition-all active:scale-90 ${
                        isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                      }`}
                    >
                      {isCurrent && isLoading ? (
                        <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                          <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                          <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                          <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                        </span>
                      ) : isCurrent && isPlaying ? (
                        <Pause size={14} />
                      ) : (
                        <Play size={14} className="ml-0.5" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Desktop companion panel */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col gap-4 surface-obsidian ring-1 ring-white/[0.05] rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold tracking-tight text-[#F4F4F5]">
              {currentTrack ? 'Sedang Diputar' : 'Siap Diputar'}
            </h2>
            <span className="text-xs text-[#A1A1AA]">{getEffectLabel(effect)}</span>
          </div>

          {currentTrack ? (
            <button
              type="button"
              onClick={onOpenFullPlayer}
              className="flex items-center gap-4 text-left p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <TrackArtwork
                src={currentTrack.artworkUrl}
                alt={currentTrack.title}
                className="w-20 h-20 rounded-xl shrink-0"
                iconSize={24}
              />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold text-[#F4F4F5] truncate">
                  {currentTrack.title}
                </p>
                <p className="text-sm text-[#A1A1AA] truncate mt-0.5">
                  {currentTrack.artist}
                </p>
                <p className="text-xs text-[#71717A] mt-2">
                  Ketuk untuk buka layar penuh
                </p>
              </div>
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-white/[0.02] ring-1 ring-white/[0.04] text-sm text-[#A1A1AA]">
              Pilih salah satu dari 9 lagu pilihan di samping atau jelajahi lagu viral dan rekomendasi personal di bawah.
            </div>
          )}

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA]">
            <span className="flex items-center gap-2 truncate">
              <Headphones size={14} className={deviceStatus.twsConnected ? 'text-[#F4F4F5] shrink-0' : 'shrink-0'} />
              <span className="truncate">{deviceStatus.deviceLabel}</span>
            </span>
            <span className="shrink-0">
              {deviceStatus.twsConnected
                ? deviceStatus.eightDActive
                  ? '8D Audio Aktif'
                  : 'Siap 8D · Stereo'
                : 'Stereo Normal'}
            </span>
          </div>
        </aside>
      </div>

      {/* Section 1: Sedang Viral di TikTok */}
      {youtubeTrendingTracks.length > 0 && (
        <section className="space-y-3.5" aria-label="Sedang Viral di TikTok">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <ViralEmblem size={18} />
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate">
                  Sedang Viral di TikTok
                </h2>
                <p className="text-xs text-[#A1A1AA] truncate">
                  Lagu paling viral di TikTok Indonesia &amp; Global saat ini
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1 snap-x">
            {youtubeTrendingTracks.slice(0, 12).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <div
                  key={`yt_trending_${track.id}`}
                  style={{ '--stagger-delay': `${Math.min(idx, 10) * 35}ms` } as CSSProperties}
                  className={`snap-start w-[248px] sm:w-[268px] shrink-0 rounded-2xl p-2.5 flex items-center gap-3 animate-stagger-in active:scale-[0.96] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent
                      ? 'bg-[#1A1A22] ring-1 ring-white/25 shadow-lg'
                      : 'surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleCardMainTap(track, youtubeTrendingTracks)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]"
                    aria-label={
                      isCurrent
                        ? `Buka pemutar penuh ${track.title}`
                        : `Putar ${track.title}`
                    }
                  >
                    <TrackArtwork
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-13 h-13 rounded-xl shrink-0"
                      iconSize={18}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                        {track.title}
                      </p>
                      <p className="text-xs text-[#A1A1AA] truncate mt-0.5 tabular-nums">
                        #{idx + 1} · {track.artist} · {formatDuration(track.duration)}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRightPlayButtonTap(track, youtubeTrendingTracks)}
                    aria-label={
                      isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`
                    }
                    className="min-w-[44px] min-h-[44px] rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shrink-0 hover:bg-white active:scale-95 transition-transform"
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

      {/* Section 2: Soundway Top Hits */}
      {crossPlatformHitTracks.length > 0 && (
        <section className="space-y-3.5" aria-label="Soundway Top Hits">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0"
              aria-hidden="true"
            >
              <Globe2 size={16} />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate">
                Soundway Top Hits
              </h2>
              <p className="text-xs text-[#A1A1AA] truncate">
                Lagu terpopuler yang paling banyak diputar saat ini
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {crossPlatformHitTracks.slice(0, 10).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <div
                  key={`cross_hit_${track.id}`}
                  style={{ '--stagger-delay': `${Math.min(idx, 10) * 35}ms` } as CSSProperties}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl animate-stagger-in active:scale-[0.96] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent
                      ? 'bg-[#1A1A22] ring-1 ring-white/25 shadow-lg'
                      : 'surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleCardMainTap(track, crossPlatformHitTracks)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]"
                    aria-label={
                      isCurrent
                        ? `Buka pemutar penuh ${track.title}`
                        : `Putar ${track.title}`
                    }
                  >
                    <span className="w-5 text-xs font-mono tabular-nums text-[#71717A] text-center shrink-0">
                      {idx + 1}
                    </span>
                    <TrackArtwork
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-12 h-12 rounded-xl shrink-0"
                      iconSize={18}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                        {track.title}
                      </p>
                      <p className="text-xs text-[#A1A1AA] truncate mt-0.5 tabular-nums">
                        {track.artist} · {formatDuration(track.duration)}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRightPlayButtonTap(track, crossPlatformHitTracks)}
                    aria-label={
                      isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`
                    }
                    className="min-w-[44px] min-h-[44px] rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shrink-0 hover:bg-white active:scale-95 transition-transform"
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

      {/* Section 2: Untuk Kamu (Berdasarkan Genre & Artis Favoritmu) */}
      <section className="space-y-3.5" aria-label="Untuk Kamu">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0"
            aria-hidden="true"
          >
            <Disc3 size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate">
              Untuk Kamu
            </h2>
            <p className="text-xs text-[#A1A1AA] truncate">{personalizedSubtitle}</p>
          </div>
        </div>

        {isPersonalizedLoading && personalizedTracks.length === 0 ? (
          <div className="surface-obsidian ring-1 ring-white/[0.05] rounded-2xl p-6 flex items-center justify-center gap-2.5 text-xs text-[#A1A1AA]">
            <Loader2 size={16} className="animate-spin text-[#F4F4F5]" />
            <span>Menyiapkan rekomendasi sesuai seleramu...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {personalizedTracks.slice(0, 8).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <div
                  key={`for_you_${track.id}`}
                  style={{ '--stagger-delay': `${Math.min(idx, 8) * 35}ms` } as CSSProperties}
                  className={`flex items-center gap-3 p-2.5 rounded-2xl animate-stagger-in active:scale-[0.96] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent
                      ? 'bg-[#1A1A22] ring-1 ring-white/25 shadow-lg'
                      : 'surface-obsidian surface-obsidian-hover ring-1 ring-white/[0.05]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleCardMainTap(track, personalizedTracks)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left"
                    aria-label={
                      isCurrent
                        ? `Buka pemutar penuh ${track.title}`
                        : `Putar ${track.title}`
                    }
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
                        <p className="text-sm font-semibold text-[#F4F4F5] truncate">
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
                    onClick={() => handleRightPlayButtonTap(track, personalizedTracks)}
                    aria-label={
                      isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`
                    }
                    className="w-9 h-9 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center shrink-0 hover:bg-white active:scale-95 transition-transform"
                  >
                    {isCurrent && isLoading ? (
                      <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                        <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '0ms' }} />
                        <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '150ms' }} />
                        <span className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot" style={{ animationDelay: '300ms' }} />
                      </span>
                    ) : isCurrent && isPlaying ? (
                      <Pause size={14} />
                    ) : (
                      <Play size={14} className="ml-0.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Jelajahi Era & Genre */}
      <section className="space-y-3.5" aria-label="Jelajahi Era dan Genre">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0"
            aria-hidden="true"
          >
            <Compass size={16} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-[#F4F4F5] tracking-tight truncate">
              Jelajahi Era &amp; Genre
            </h2>
            <p className="text-xs text-[#A1A1AA] truncate">
              {HOME_ERA_OPTIONS.find((e) => e.id === selectedEra)?.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {HOME_ERA_OPTIONS.map((era) => {
            const active = selectedEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => onSelectEra(era.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] min-h-[38px] ${
                  active
                    ? 'bg-[#F4F4F5] text-[#0A0A0C] shadow-[0_4px_16px_rgba(244,244,245,0.18)]'
                    : 'bg-[#121216] text-[#A1A1AA] ring-1 ring-white/[0.05] hover:text-[#F4F4F5] hover:bg-[#18181E]'
                }`}
              >
                {era.label}
              </button>
            );
          })}
        </div>

        {isEraLoading && eraTracks.length === 0 ? (
          <div className="surface-obsidian ring-1 ring-white/[0.05] rounded-2xl p-6 flex items-center justify-center gap-2.5 text-xs text-[#A1A1AA]">
            <Loader2 size={16} className="animate-spin text-[#F4F4F5]" />
            <span>Memuat koleksi lagu pilihan...</span>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05] surface-obsidian rounded-2xl ring-1 ring-white/[0.05] overflow-hidden">
            {eraTracks.slice(0, 8).map((track, idx) => {
              const isCurrent = currentTrack?.id === track.id;
              return (
                <div
                  key={`era_${selectedEra}_${track.id}`}
                  style={{ '--stagger-delay': `${Math.min(idx, 8) * 35}ms` } as CSSProperties}
                  className={`flex items-center gap-3 px-3 py-2.5 animate-stagger-in active:scale-[0.98] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isCurrent ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleCardMainTap(track, eraTracks)}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[46px]"
                    aria-label={
                      isCurrent
                        ? `Buka pemutar penuh ${track.title}`
                        : `Putar ${track.title}`
                    }
                  >
                    <TrackArtwork
                      src={track.artworkUrl}
                      alt={track.title}
                      className="w-11 h-11 rounded-xl shrink-0"
                      iconSize={17}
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
                    onClick={() => handleRightPlayButtonTap(track, eraTracks)}
                    aria-label={
                      isCurrent && isPlaying ? `Jeda ${track.title}` : `Putar ${track.title}`
                    }
                    className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all shrink-0"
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
                      <Play size={16} className="ml-0.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
