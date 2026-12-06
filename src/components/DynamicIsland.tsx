import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Disc3, Headphones, Lock, Pause, Play, SkipForward, X } from 'lucide-react';
import { soundclubEngine } from '../audio/soundclubEngine';
import type { AudioDeviceStatus, SoundEffectMode, Track } from '../types/music';
import { TrackArtwork } from './TrackArtwork';

interface DynamicIslandProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading?: boolean;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  glowColor?: string;
  onTogglePlay: () => void;
  onNext: () => void;
  onSelectEffect: (effect: SoundEffectMode) => void;
  onToggleEightD: () => void;
}

function FluidSpectrumWaveform({
  isPlaying,
  isLoading,
  effect,
  glowColor,
}: {
  isPlaying: boolean;
  isLoading: boolean;
  effect: SoundEffectMode;
  glowColor: string;
}) {
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const heightsRef = useRef<number[]>([0.28, 0.42, 0.34, 0.46, 0.3]);
  const phaseRef = useRef(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || isLoading || reducedMotion) {
      const idle = [0.28, 0.46, 0.62, 0.46, 0.28];
      idle.forEach((h, i) => {
        const el = barRefs.current[i];
        if (el) el.style.transform = `scaleY(${isPlaying ? h : 0.24})`;
      });
      return;
    }

    let rafId = 0;
    const speed =
      effect === 'sped_up' ? 1.38 : effect === 'slowed_reverb' ? 0.62 : effect === 'bass_boost' ? 1.15 : 0.96;

    const tick = () => {
      phaseRef.current += 0.085 * speed;
      const t = phaseRef.current;
      const liveLevels = soundclubEngine.getSpectrumLevels(5);
      const hasLive = liveLevels.length === 5;

      for (let i = 0; i < 5; i++) {
        let target = 0.25;
        if (hasLive) {
          target = Math.max(0.2, Math.min(1, liveLevels[i] * 1.15));
        } else {
          const wave =
            Math.sin(t * 2.1 + i * 1.15) * 0.32 +
            Math.cos(t * 1.45 - i * 0.85) * 0.22;
          const centerBias = i === 2 ? 0.56 : i === 1 || i === 3 ? 0.48 : 0.36;
          target = Math.max(0.18, Math.min(1, centerBias + wave));
        }
        heightsRef.current[i] += (target - heightsRef.current[i]) * 0.24;
        const el = barRefs.current[i];
        if (el) {
          el.style.transform = `scaleY(${heightsRef.current[i].toFixed(3)})`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isLoading, effect]);

  return (
    <span
      className="flex items-center gap-[2.5px] h-3.5 shrink-0 pl-0.5"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4].map((idx) => (
        <span
          key={idx}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          className="w-[2.5px] h-full rounded-full origin-center transition-opacity duration-200"
          style={{
            background:
              idx === 2
                ? '#FFFFFF'
                : `linear-gradient(to top, ${glowColor}, #F4F4F5)`,
            boxShadow: isPlaying && !isLoading ? `0 0 8px ${glowColor}C0` : 'none',
            opacity: isPlaying && !isLoading ? 0.96 : 0.38,
            transform: 'scaleY(0.24)',
          }}
        />
      ))}
    </span>
  );
}

export function DynamicIsland({
  currentTrack,
  isPlaying,
  isLoading = false,
  effect,
  deviceStatus,
  glowColor = '#E4E4E7',
  onTogglePlay,
  onNext,
  onSelectEffect,
  onToggleEightD,
}: DynamicIslandProps) {
  const [expanded, setExpanded] = useState(false);
  const [twsBannerActive, setTwsBannerActive] = useState(false);

  useEffect(() => {
    if (deviceStatus.twsConnected) {
      setTwsBannerActive(true);
      const timer = setTimeout(() => {
        setTwsBannerActive(false);
      }, 4200);
      return () => clearTimeout(timer);
    } else {
      setTwsBannerActive(false);
    }
  }, [deviceStatus.twsConnected, deviceStatus.deviceLabel]);

  return (
    <>
      {/* Transparent tap-outside backdrop when Dynamic Island is expanded */}
      {expanded && (
        <button
          type="button"
          aria-label="Ketuk area luar untuk menutup Dynamic Island"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-[45] bg-black/25 cursor-default"
        />
      )}

      <div className="fixed top-2.5 left-0 right-0 z-50 flex justify-center px-3 pointer-events-none">
        <motion.div
          layout
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{
            boxShadow: currentTrack
              ? `0 12px 36px -6px ${glowColor}48, 0 14px 36px rgba(0, 0, 0, 0.82)`
              : '0 12px 32px rgba(0, 0, 0, 0.78)',
          }}
          className={`pointer-events-auto bg-zinc-950/85 backdrop-blur-2xl border border-white/15 overflow-hidden transition-shadow duration-500 will-change-transform ${
            expanded
              ? 'w-full max-w-[380px] rounded-[28px] p-4'
              : twsBannerActive
              ? 'rounded-full px-4 py-2'
              : 'rounded-full px-3.5 py-2'
          }`}
        >
          {!expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="Buka kontrol cepat Dynamic Island"
              className="flex items-center gap-2.5 text-left min-h-[26px] max-w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full"
            >
              {twsBannerActive ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] whitespace-nowrap truncate max-w-[260px]">
                  <Headphones size={13} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {deviceStatus.deviceLabel}
                    {deviceStatus.eightDActive ? ' • 8D Audio' : ' Terhubung'}
                  </span>
                </span>
              ) : (
                <>
                  {currentTrack ? (
                    <span
                      className="w-5 h-5 rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 animate-slow-spin"
                      style={{
                        animationPlayState: isPlaying && !isLoading ? 'running' : 'paused',
                      }}
                    >
                      <TrackArtwork
                        src={currentTrack.artworkUrl}
                        alt={currentTrack.title}
                        className="w-full h-full"
                        iconSize={11}
                      />
                    </span>
                  ) : (
                    <Disc3 size={15} className="text-[#A1A1AA] shrink-0" aria-hidden="true" />
                  )}

                  <span className="text-xs font-medium text-[#F4F4F5] tracking-tight whitespace-nowrap truncate max-w-[168px] sm:max-w-[220px]">
                    {currentTrack ? currentTrack.title : 'Soundclub'}
                  </span>

                  {isLoading ? (
                    <span className="flex items-center gap-1 pr-0.5 shrink-0" aria-hidden="true">
                      <span
                        className="w-1 h-1 rounded-full bg-white/85 micro-wave-dot"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="w-1 h-1 rounded-full bg-white/85 micro-wave-dot"
                        style={{ animationDelay: '150ms' }}
                      />
                      <span
                        className="w-1 h-1 rounded-full bg-white/85 micro-wave-dot"
                        style={{ animationDelay: '300ms' }}
                      />
                    </span>
                  ) : (
                    currentTrack && (
                      <FluidSpectrumWaveform
                        isPlaying={isPlaying}
                        isLoading={isLoading}
                        effect={effect}
                        glowColor={glowColor}
                      />
                    )
                  )}
                </>
              )}
            </button>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2.5 min-w-0">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full overflow-hidden shrink-0 ring-1 ring-white/20 ${
                      currentTrack ? 'animate-slow-spin' : ''
                    }`}
                    style={{
                      animationPlayState:
                        currentTrack && isPlaying && !isLoading ? 'running' : 'paused',
                    }}
                  >
                    <TrackArtwork
                      src={currentTrack?.artworkUrl}
                      alt={currentTrack?.title || 'Soundclub'}
                      className="w-full h-full"
                      iconSize={16}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                      {currentTrack ? currentTrack.title : 'Soundclub'}
                    </p>
                    <p className="text-xs text-[#A1A1AA] truncate">
                      {currentTrack
                        ? currentTrack.artist
                        : deviceStatus.twsConnected
                        ? `${deviceStatus.deviceLabel} Terhubung`
                        : 'Pilih lagu untuk mulai memutar'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Perkecil Dynamic Island"
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-[#F4F4F5] bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  {deviceStatus.twsConnected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
                  )}
                  <Headphones size={13} className="text-[#D4D4D8] shrink-0" aria-hidden="true" />
                  <span className="truncate">{deviceStatus.deviceLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={onToggleEightD}
                  aria-pressed={deviceStatus.twsConnected && deviceStatus.eightDActive}
                  aria-label={
                    !deviceStatus.twsConnected
                      ? '8D Audio terkunci, hubungkan TWS atau headset terlebih dahulu'
                      : deviceStatus.eightDActive
                      ? 'Matikan 8D Audio'
                      : 'Nyalakan 8D Audio'
                  }
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all shrink-0 inline-flex items-center gap-1 ${
                    !deviceStatus.twsConnected
                      ? 'opacity-50 bg-white/10 text-[#A1A1AA]'
                      : deviceStatus.eightDActive
                      ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                      : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
                  }`}
                >
                  {!deviceStatus.twsConnected ? (
                    <>
                      <Lock size={10} aria-hidden="true" />
                      <span>8D · Pakai TWS</span>
                    </>
                  ) : deviceStatus.eightDActive ? (
                    '8D ON'
                  ) : (
                    '8D OFF'
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar">
                  {(
                    [
                      { id: 'original', label: 'Original' },
                      { id: 'sped_up', label: 'Sped Up' },
                      { id: 'slowed_reverb', label: 'Slowed' },
                      { id: 'bass_boost', label: 'Bass' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectEffect(item.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                        effect === item.id
                          ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                          : 'bg-white/8 text-[#A1A1AA] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {currentTrack && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                      className="w-9 h-9 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center active:scale-95 transition-transform"
                    >
                      {isLoading ? (
                        <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                          <span
                            className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot"
                            style={{ animationDelay: '0ms' }}
                          />
                          <span
                            className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot"
                            style={{ animationDelay: '150ms' }}
                          />
                          <span
                            className="w-1 h-1 rounded-full bg-[#0A0A0C] micro-wave-dot"
                            style={{ animationDelay: '300ms' }}
                          />
                        </span>
                      ) : isPlaying ? (
                        <Pause size={16} />
                      ) : (
                        <Play size={16} className="ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Lagu berikutnya"
                      className="w-9 h-9 rounded-full bg-white/10 text-[#F4F4F5] flex items-center justify-center active:scale-95 transition-transform"
                    >
                      <SkipForward size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}
