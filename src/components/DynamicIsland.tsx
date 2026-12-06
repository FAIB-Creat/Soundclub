import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronUp,
  Disc3,
  Headphones,
  Lock,
  Pause,
  PictureInPicture2,
  Play,
  SkipForward,
  X,
} from 'lucide-react';
import { soundclubEngine } from '../audio/soundclubEngine';
import type {
  AudioDeviceStatus,
  CapsuleCornerPosition,
  SoundEffectMode,
  Track,
} from '../types/music';
import {
  CAPSULE_AUTO_SHRINK_MS,
  resolveNearestCapsuleCorner,
  shouldDismissCapsuleOnSwipe,
} from '../utils/capsuleDisplay';
import { TrackArtwork } from './TrackArtwork';

interface DynamicIslandProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading?: boolean;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  glowColor?: string;
  activeLyricText?: string;
  showActiveLyrics?: boolean;
  cornerPosition?: CapsuleCornerPosition;
  onChangeCornerPosition?: (corner: CapsuleCornerPosition) => void;
  onDismissTemporary?: () => void;
  documentPipSupported?: boolean;
  onOpenDocumentPip?: () => void;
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
  compact = false,
}: {
  isPlaying: boolean;
  isLoading: boolean;
  effect: SoundEffectMode;
  glowColor: string;
  compact?: boolean;
}) {
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const heightsRef = useRef<number[]>([0.28, 0.42, 0.34, 0.46, 0.3]);
  const phaseRef = useRef(0);
  const barCount = compact ? 3 : 5;

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || isLoading || reducedMotion) {
      const idle = compact ? [0.34, 0.62, 0.34] : [0.28, 0.46, 0.62, 0.46, 0.28];
      idle.forEach((h, i) => {
        const el = barRefs.current[i];
        if (el) el.style.transform = `scaleY(${isPlaying ? h : 0.24})`;
      });
      return;
    }

    let rafId = 0;
    const speed =
      effect === 'sped_up'
        ? 1.38
        : effect === 'slowed_reverb'
        ? 0.62
        : effect === 'bass_boost'
        ? 1.15
        : 0.96;

    const tick = () => {
      phaseRef.current += 0.085 * speed;
      const t = phaseRef.current;
      const liveLevels = soundclubEngine.getSpectrumLevels(barCount);
      const hasLive = liveLevels.length === barCount;

      for (let i = 0; i < barCount; i++) {
        let target = 0.25;
        if (hasLive) {
          target = Math.max(0.2, Math.min(1, liveLevels[i] * 1.15));
        } else {
          const wave =
            Math.sin(t * 2.1 + i * 1.15) * 0.32 +
            Math.cos(t * 1.45 - i * 0.85) * 0.22;
          const centerBias = compact
            ? i === 1
              ? 0.58
              : 0.4
            : i === 2
            ? 0.56
            : i === 1 || i === 3
            ? 0.48
            : 0.36;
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
  }, [isPlaying, isLoading, effect, barCount, compact]);

  return (
    <span
      className="flex items-center gap-[2.5px] h-3.5 shrink-0 pl-0.5"
      aria-hidden="true"
    >
      {Array.from({ length: barCount }, (_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            barRefs.current[idx] = el;
          }}
          className="w-[2.5px] h-full rounded-full origin-center transition-opacity duration-200"
          style={{
            background:
              idx === Math.floor(barCount / 2)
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

function getCornerPositionClasses(corner: CapsuleCornerPosition): string {
  switch (corner) {
    case 'top-left':
      return 'top-2.5 left-3 justify-start';
    case 'top-right':
      return 'top-2.5 right-3 justify-end';
    case 'bottom-left':
      return 'bottom-[138px] left-3 justify-start';
    case 'bottom-right':
      return 'bottom-[138px] right-3 justify-end';
  }
}

export function DynamicIsland({
  currentTrack,
  isPlaying,
  isLoading = false,
  effect,
  deviceStatus,
  glowColor = '#E4E4E7',
  activeLyricText = '',
  showActiveLyrics = false,
  cornerPosition = 'top-right',
  onChangeCornerPosition,
  onDismissTemporary,
  documentPipSupported = false,
  onOpenDocumentPip,
  onTogglePlay,
  onNext,
  onSelectEffect,
  onToggleEightD,
}: DynamicIslandProps) {
  const [expanded, setExpanded] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [twsBannerActive, setTwsBannerActive] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dismissPreview, setDismissPreview] = useState(false);

  const shrinkTimerRef = useRef<number | null>(null);
  const capsuleRef = useRef<HTMLDivElement | null>(null);
  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastY: number;
    lastTime: number;
    vy: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    vy: 0,
    moved: false,
  });

  const scheduleAutoShrink = useCallback(() => {
    if (shrinkTimerRef.current !== null) {
      window.clearTimeout(shrinkTimerRef.current);
      shrinkTimerRef.current = null;
    }
    if (expanded) return;
    shrinkTimerRef.current = window.setTimeout(() => {
      shrinkTimerRef.current = null;
      setIsCompact(true);
    }, CAPSULE_AUTO_SHRINK_MS);
  }, [expanded]);

  const wakeAndResetShrinkTimer = useCallback(() => {
    setIsCompact(false);
    scheduleAutoShrink();
  }, [scheduleAutoShrink]);

  // Wake back up whenever track changes, and re-arm 4s auto-shrink timer
  useEffect(() => {
    wakeAndResetShrinkTimer();
  }, [currentTrack?.id, wakeAndResetShrinkTimer]);

  // Pause auto-shrink while expanded, re-arm when collapsed
  useEffect(() => {
    if (expanded) {
      setIsCompact(false);
      if (shrinkTimerRef.current !== null) {
        window.clearTimeout(shrinkTimerRef.current);
        shrinkTimerRef.current = null;
      }
    } else {
      scheduleAutoShrink();
    }
  }, [expanded, scheduleAutoShrink]);

  useEffect(() => {
    return () => {
      if (shrinkTimerRef.current !== null) {
        window.clearTimeout(shrinkTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (deviceStatus.twsConnected) {
      setTwsBannerActive(true);
      setIsCompact(false);
      const timer = setTimeout(() => {
        setTwsBannerActive(false);
        scheduleAutoShrink();
      }, 4200);
      return () => clearTimeout(timer);
    } else {
      setTwsBannerActive(false);
    }
  }, [deviceStatus.twsConnected, deviceStatus.deviceLabel, scheduleAutoShrink]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (expanded) return;
    const now = performance.now();
    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastY: e.clientY,
      lastTime: now,
      vy: 0,
      moved: false,
    };
    if (shrinkTimerRef.current !== null) {
      window.clearTimeout(shrinkTimerRef.current);
      shrinkTimerRef.current = null;
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    const now = performance.now();
    const dt = Math.max(8, now - st.lastTime);
    st.vy = (e.clientY - st.lastY) / dt;
    st.lastY = e.clientY;
    st.lastTime = now;

    if (!st.moved && Math.hypot(dx, dy) >= 8) {
      st.moved = true;
      setIsDragging(true);
    }

    if (st.moved) {
      setDragOffset({ x: dx, y: dy });
      setDismissPreview(shouldDismissCapsuleOnSwipe(dy, st.vy, cornerPosition));
    }
  };

  const finishPointerInteraction = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const st = pointerStateRef.current;
    if (!st.active || st.pointerId !== e.pointerId) return;
    st.active = false;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    const wasMoved = st.moved;
    const vy = st.vy;

    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    setDismissPreview(false);

    if (cancelled) {
      scheduleAutoShrink();
      return;
    }

    if (!wasMoved) {
      if (isCompact) {
        wakeAndResetShrinkTimer();
      } else {
        setExpanded(true);
      }
      return;
    }

    if (onDismissTemporary && shouldDismissCapsuleOnSwipe(dy, vy, cornerPosition)) {
      onDismissTemporary();
      return;
    }

    if (onChangeCornerPosition && capsuleRef.current && typeof window !== 'undefined') {
      const rect = capsuleRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;
      const nextCorner = resolveNearestCapsuleCorner(
        centerX,
        centerY,
        window.innerWidth,
        window.innerHeight
      );
      onChangeCornerPosition(nextCorner);
    }
    wakeAndResetShrinkTimer();
  };

  const hasLiveLyricLine =
    Boolean(showActiveLyrics) && Boolean(activeLyricText.trim()) && Boolean(currentTrack) && !twsBannerActive;

  const containerPositionClasses = expanded
    ? 'top-2.5 left-0 right-0 justify-center px-3'
    : getCornerPositionClasses(cornerPosition);

  return (
    <>
      {/* Transparent tap-outside backdrop when Dynamic Island is expanded */}
      {expanded && (
        <button
          type="button"
          aria-label="Ketuk area luar untuk menutup kapsul"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-[45] bg-black/25 cursor-default"
        />
      )}

      <div
        className={`fixed z-50 flex pointer-events-none transition-all duration-200 ${containerPositionClasses}`}
      >
        <motion.div
          ref={capsuleRef}
          layout={!isDragging}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishPointerInteraction(e, false)}
          onPointerCancel={(e) => finishPointerInteraction(e, true)}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: isDragging
              ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(${
                  dismissPreview ? 0.92 : 1.03
                })`
              : undefined,
            opacity: dismissPreview ? 0.45 : 1,
            touchAction: expanded ? 'auto' : 'none',
            boxShadow: currentTrack
              ? `0 12px 36px -6px ${glowColor}48, 0 14px 36px rgba(0, 0, 0, 0.82)`
              : '0 12px 32px rgba(0, 0, 0, 0.78)',
          }}
          className={`pointer-events-auto bg-zinc-950/88 backdrop-blur-2xl border border-white/15 overflow-hidden select-none will-change-transform ${
            isDragging ? '' : 'transition-[box-shadow,opacity,border-color] duration-300'
          } ${
            expanded
              ? 'w-full max-w-[380px] rounded-[28px] p-4'
              : isCompact
              ? 'rounded-full px-2.5 py-1.5 cursor-grab active:cursor-grabbing'
              : hasLiveLyricLine
              ? 'rounded-2xl px-3.5 py-2 max-w-[270px] sm:max-w-[310px] cursor-grab active:cursor-grabbing'
              : twsBannerActive
              ? 'rounded-full px-4 py-2 cursor-grab active:cursor-grabbing'
              : 'rounded-full px-3.5 py-2 cursor-grab active:cursor-grabbing'
          }`}
        >
          {!expanded ? (
            isCompact ? (
              /* Auto-shrunk compact micro pill after 4s idle */
              <div
                role="button"
                tabIndex={0}
                aria-label="Perluas kapsul mini Sounway"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    wakeAndResetShrinkTimer();
                  }
                }}
                className="flex items-center gap-2 min-h-[22px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full"
              >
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
                  <Disc3 size={14} className="text-[#A1A1AA] shrink-0" aria-hidden="true" />
                )}

                {currentTrack && (
                  <FluidSpectrumWaveform
                    isPlaying={isPlaying}
                    isLoading={isLoading}
                    effect={effect}
                    glowColor={glowColor}
                    compact
                  />
                )}
              </div>
            ) : (
              /* Normal floating mini pill (with optional live active lyric line) */
              <div
                role="button"
                tabIndex={0}
                aria-label="Buka kontrol cepat kapsul Sounway"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpanded(true);
                  }
                }}
                className="flex items-center gap-2.5 text-left min-h-[26px] max-w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full"
              >
                {dismissPreview ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] whitespace-nowrap px-1">
                    <ChevronUp size={14} className="shrink-0" aria-hidden="true" />
                    <span>Lepas untuk sembunyikan</span>
                  </span>
                ) : twsBannerActive ? (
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

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#F4F4F5] tracking-tight whitespace-nowrap truncate max-w-[168px] sm:max-w-[210px]">
                        {currentTrack ? currentTrack.title : 'Sounway'}
                      </p>
                      {hasLiveLyricLine && (
                        <p className="text-[11px] text-[#D4D4D8] truncate max-w-[195px] sm:max-w-[230px] leading-tight mt-0.5">
                          {activeLyricText}
                        </p>
                      )}
                    </div>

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
              </div>
            )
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
                      alt={currentTrack?.title || 'Sounway'}
                      className="w-full h-full"
                      iconSize={16}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                      {currentTrack ? currentTrack.title : 'Sounway'}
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
                <div className="flex items-center gap-1 shrink-0">
                  {documentPipSupported && onOpenDocumentPip && currentTrack && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDocumentPip();
                        setExpanded(false);
                      }}
                      aria-label="Buka Jendela Mini Picture-in-Picture"
                      title="Jendela Mini di luar aplikasi"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#D4D4D8] hover:text-[#F4F4F5] hover:bg-white/10 transition-colors"
                    >
                      <PictureInPicture2 size={15} />
                    </button>
                  )}
                  {onDismissTemporary && (
                    <button
                      type="button"
                      onClick={() => {
                        setExpanded(false);
                        onDismissTemporary();
                      }}
                      aria-label="Sembunyikan kapsul sementara"
                      title="Sembunyikan sementara"
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 transition-colors"
                    >
                      <ChevronUp size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setExpanded(false)}
                    aria-label="Perkecil kapsul"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/10 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {hasLiveLyricLine && (
                <p className="text-xs text-[#E4E4E7] leading-snug bg-white/[0.04] border border-white/8 rounded-xl px-3 py-2 line-clamp-2">
                  {activeLyricText}
                </p>
              )}

              <div className="flex items-center justify-between gap-2 text-xs text-[#F4F4F5] bg-white/[0.06] border border-white/10 rounded-xl px-3 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <Headphones
                    size={13}
                    className={
                      deviceStatus.twsConnected ? 'text-[#F4F4F5] shrink-0' : 'text-[#D4D4D8] shrink-0'
                    }
                    aria-hidden="true"
                  />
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
