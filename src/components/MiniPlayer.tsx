import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play, SkipForward } from 'lucide-react';
import type { SoundEffectMode, Track } from '../types/music';
import { getEffectLabel } from '../utils/musicHelpers';
import { TrackArtwork } from './TrackArtwork';

interface MiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  isLoading: boolean;
  effect: SoundEffectMode;
  progressPercent: number;
  glowColor?: string;
  onExpand: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
}

export function MiniPlayer({
  track,
  isPlaying,
  isLoading,
  effect,
  progressPercent,
  glowColor = '#E4E4E7',
  onExpand,
  onTogglePlay,
  onNext,
}: MiniPlayerProps) {
  const clamped = Math.min(100, Math.max(0, progressPercent));

  return (
    <div
      className="relative bg-[#121218]/86 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_14px_40px_rgba(0,0,0,0.72)] transition-[background-image] duration-500"
      style={{
        backgroundImage: `radial-gradient(circle at 12% 50%, ${glowColor}22 0%, transparent 55%)`,
      }}
    >
      {/* Glowing hairline progress bar */}
      <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-white/10">
        <div
          className="h-full bg-[#F4F4F5] transition-[width] duration-200 rounded-r-full"
          style={{
            width: `${clamped}%`,
            boxShadow: `0 0 10px ${glowColor}, 0 0 5px rgba(244, 244, 245, 0.75)`,
          }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2 pt-2.5">
        <button
          type="button"
          onClick={onExpand}
          aria-label={`Buka pemutar penuh untuk ${track.title}`}
          className="flex items-center gap-3 flex-1 min-w-0 text-left min-h-[44px]"
        >
          <div className="relative w-10 h-10 rounded-xl overflow-hidden shrink-0 ring-1 ring-white/10">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={track.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full"
              >
                <TrackArtwork
                  src={track.artworkUrl}
                  alt={track.title}
                  className="w-full h-full"
                  iconSize={16}
                />
              </motion.div>
            </AnimatePresence>
            {isLoading && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                <div
                  className="animate-shimmer absolute inset-y-0 left-0 w-[70%]"
                  style={{
                    background:
                      'linear-gradient(110deg, transparent 20%, rgba(255,255,255,0.3) 50%, transparent 80%)',
                  }}
                />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#F4F4F5] truncate leading-tight">
              {track.title}
            </p>
            <p className="text-xs text-[#A1A1AA] truncate mt-0.5">
              {isLoading ? 'Menyiapkan audio...' : `${track.artist} · ${getEffectLabel(effect)}`}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isLoading ? 'Menyiapkan audio' : isPlaying ? 'Jeda lagu' : 'Putar lagu'}
            className="relative min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-1" aria-hidden="true">
                <span
                  className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot"
                  style={{ animationDelay: '0ms' }}
                />
                <span
                  className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot"
                  style={{ animationDelay: '150ms' }}
                />
                <span
                  className="w-1 h-1 rounded-full bg-[#F4F4F5] micro-wave-dot"
                  style={{ animationDelay: '300ms' }}
                />
              </span>
            ) : isPlaying ? (
              <Pause size={19} />
            ) : (
              <Play size={19} className="ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Lagu berikutnya"
            className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
