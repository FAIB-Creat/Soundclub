import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Disc3,
  Headphones,
  Heart,
  Languages,
  Loader2,
  Mic2,
  Moon,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Settings,
  SkipBack,
  SkipForward,
  Zap,
} from 'lucide-react';
import { soundclubEngine } from '../audio/soundclubEngine';
import {
  buildLineWordTimings,
  computeDurationDeltaOffset,
  evaluateLyricsTimeline,
  fetchTrackLyrics,
  getCachedLyrics,
  getCachedTranslation,
  getLyricSyncOffsetStorageKey,
  isIndonesianLyricsOrTrack,
  LYRIC_SYNC_OFFSET_EVENT,
  LYRIC_SYNC_OFFSET_PRESETS,
  persistLyricSyncOffsetSec,
  readLyricSyncOffsetSec,
  resolveLineWordSchedules,
  translateLyricsToIndonesian,
  type LyricsResult,
  type LyricsTranslationResult,
} from '../services/lyricsService';
import {
  createInitialAutoSyncAnchorState,
  createInitialKaraokeTrackerState,
  stepAutoVocalOnsetAlignment,
  stepKaraokeWordTracker,
} from '../services/karaokeSync';
import type {
  AudioDeviceStatus,
  LyricsTextSize,
  RepeatMode,
  SoundEffectMode,
  Track,
} from '../types/music';
import { formatDuration } from '../utils/musicHelpers';
import { AmbientMeshGlow } from './AmbientMeshGlow';
import { TrackArtwork, useAdaptiveGlowColor } from './TrackArtwork';

interface FullPlayerProps {
  track: Track;
  transitionDirection?: 1 | -1;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime?: number;
  duration: number;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  isLiked: boolean;
  repeatMode: RepeatMode;
  lyricsTextSize: LyricsTextSize;
  autoDjMixActive: boolean;
  smartHookActive: boolean;
  smartHookRemainingSec?: number | null;
  sleepTimerLabel: string | null;
  onToggleLike: (track: Track) => void;
  onToggleEightD: () => void;
  onCycleRepeat: () => void;
  onToggleAutoDjMix: () => void;
  onToggleSmartHook: () => void;
  onOpenSettings: (tab?: 'settings' | 'sleep') => void;
  onClose: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onSelectEffect: (effect: SoundEffectMode) => void;
  onSaveToPlaylist: (track: Track) => void;
}

const COVER_SLIDE_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 54 : -54,
    scale: 0.9,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -42 : 42,
    scale: 0.93,
  }),
};

const EFFECT_CARDS: Array<{
  id: SoundEffectMode;
  label: string;
  caption: string;
}> = [
  { id: 'original', label: 'Original', caption: 'Studio Master • Multi-band Clarity EQ & Limiter' },
  { id: 'sped_up', label: 'Sped Up', caption: '1.18x Viral Pitch • Punchy Drum Boost' },
  { id: 'slowed_reverb', label: 'Slowed + Reverb', caption: '0.85x Slowed • Cathedral Reverb 2.2s' },
  { id: 'bass_boost', label: 'Bass Boost', caption: 'Sub-Bass 65Hz +7dB • Mode Jedag-Jedug' },
];

function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    return {
      r: parseInt(clean[0] + clean[0], 16) || 160,
      g: parseInt(clean[1] + clean[1], 16) || 160,
      b: parseInt(clean[2] + clean[2], 16) || 180,
    };
  }
  if (clean.length === 6) {
    return {
      r: parseInt(clean.slice(0, 2), 16) || 160,
      g: parseInt(clean.slice(2, 4), 16) || 160,
      b: parseInt(clean.slice(4, 6), 16) || 180,
    };
  }
  return { r: 160, g: 160, b: 185 };
}

function rgbaStr({ r, g, b }: { r: number; g: number; b: number }, alpha: number): string {
  return `rgba(${Math.max(0, Math.min(255, Math.round(r)))}, ${Math.max(
    0,
    Math.min(255, Math.round(g))
  )}, ${Math.max(0, Math.min(255, Math.round(b)))}, ${alpha})`;
}

interface AuroraRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

function SmoothLiquidAuroraWave({
  trackId,
  isPlaying,
  isLoading,
  paused = false,
  effect,
  glowColor,
  onBassBeat,
}: {
  trackId: string;
  isPlaying: boolean;
  isLoading: boolean;
  paused?: boolean;
  effect: SoundEffectMode;
  glowColor: string;
  onBassBeat?: (intensity: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const orbSpringRef = useRef({ scale: 1, vel: 0 });
  const pointerOffsetRef = useRef({ x: 0, y: 0, active: false });
  const ripplesRef = useRef<AuroraRipple[]>([]);
  const smoothedBandsRef = useRef([0.25, 0.25, 0.25]);
  const bassPulseRef = useRef(1);
  const blinkTimerRef = useRef(0);
  const lastRippleAtRef = useRef(0);
  const wasLoadingRef = useRef(isLoading);
  const prevTrackIdRef = useRef(trackId);
  const burstEnergyRef = useRef(0);
  const onBassBeatRef = useRef(onBassBeat);
  useEffect(() => {
    onBassBeatRef.current = onBassBeat;
  }, [onBassBeat]);

  const triggerRippleAndHaptic = (clientX: number, clientY: number, vibrateMs = 15) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(24, Math.min(rect.width - 24, clientX - rect.left));
    const y = Math.max(16, Math.min(rect.height - 16, clientY - rect.top));

    ripplesRef.current.push(
      { x, y, radius: 10, maxRadius: 86, alpha: 0.78 },
      { x, y, radius: 4, maxRadius: 56, alpha: 0.55 }
    );
    if (ripplesRef.current.length > 10) {
      ripplesRef.current = ripplesRef.current.slice(-10);
    }

    orbSpringRef.current.vel += 0.24;

    if (vibrateMs > 0 && typeof window !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(vibrateMs);
      } catch {
        // ignore unsupported vibrate environments
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = Math.max(-44, Math.min(44, e.clientX - rect.left - rect.width / 2));
    const dy = Math.max(-14, Math.min(14, e.clientY - rect.top - rect.height / 2));
    pointerOffsetRef.current = { x: dx * 0.45, y: dy * 0.45, active: true };
    triggerRippleAndHaptic(e.clientX, e.clientY, 15);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointerOffsetRef.current.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = Math.max(-48, Math.min(48, e.clientX - rect.left - rect.width / 2));
    const dy = Math.max(-16, Math.min(16, e.clientY - rect.top - rect.height / 2));
    pointerOffsetRef.current.x = dx * 0.45;
    pointerOffsetRef.current.y = dy * 0.45;

    const now = performance.now();
    if (now - lastRippleAtRef.current > 110) {
      lastRippleAtRef.current = now;
      triggerRippleAndHaptic(e.clientX, e.clientY, 0);
    }
  };

  const handlePointerUp = () => {
    pointerOffsetRef.current.active = false;
  };

  useEffect(() => {
    // Pulse Jelly Wave gently whenever a new song enters
    if (prevTrackIdRef.current !== trackId) {
      prevTrackIdRef.current = trackId;
      burstEnergyRef.current = 0.85;
      orbSpringRef.current.vel += 0.26;
      ripplesRef.current.push(
        { x: 190, y: 46, radius: 10, maxRadius: 135, alpha: 0.65 },
        { x: 190, y: 46, radius: 4, maxRadius: 85, alpha: 0.45 }
      );
      if (ripplesRef.current.length > 10) {
        ripplesRef.current = ripplesRef.current.slice(-10);
      }
    }
  }, [trackId]);

  useEffect(() => {
    // When loading finishes and first beat drops, burst outward with luminous energy!
    if (wasLoadingRef.current && !isLoading && isPlaying) {
      burstEnergyRef.current = 1;
      orbSpringRef.current.vel += 0.34;
      ripplesRef.current.push(
        { x: 190, y: 46, radius: 14, maxRadius: 150, alpha: 0.85 },
        { x: 190, y: 46, radius: 6, maxRadius: 98, alpha: 0.68 }
      );
    }
    wasLoadingRef.current = isLoading;
  }, [isLoading, isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const cssWidth = 380;
    const cssHeight = 92;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = cssWidth * dpr;
    canvas.height = cssHeight * dpr;

    const baseRgb = parseHexRgb(glowColor);
    const silkHighlight = {
      r: Math.min(255, baseRgb.r * 0.65 + 115),
      g: Math.min(255, baseRgb.g * 0.65 + 115),
      b: Math.min(255, baseRgb.b * 0.65 + 125),
    };
    const auroraAccent = {
      r: Math.min(255, baseRgb.b * 0.45 + baseRgb.r * 0.55 + 45),
      g: Math.min(255, baseRgb.r * 0.35 + baseRgb.g * 0.65 + 55),
      b: Math.min(255, baseRgb.g * 0.35 + baseRgb.b * 0.65 + 90),
    };

    let orbOffsetX = 0;
    let orbOffsetY = 0;

    const drawSmoothSilkWave = (
      amplitude: number,
      frequency: number,
      phaseShift: number,
      verticalBias: number,
      topColor: string,
      bottomColor: string
    ) => {
      const steps = 42;
      const centerY = cssHeight * 0.52 + verticalBias;
      const pts: Array<{ x: number; y: number }> = [];

      for (let i = 0; i <= steps; i++) {
        const norm = i / steps;
        const x = norm * cssWidth;
        const edgeFade = Math.pow(Math.sin(norm * Math.PI), 1.35);
        const harmonic =
          Math.sin(norm * Math.PI * frequency + phaseShift) * 0.68 +
          Math.sin(norm * Math.PI * (frequency * 1.65) - phaseShift * 0.72) * 0.32;
        const y = centerY + harmonic * amplitude * edgeFade;
        pts.push({ x, y });
      }

      ctx.beginPath();
      ctx.moveTo(0, cssHeight);
      ctx.lineTo(pts[0].x, pts[0].y);

      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) * 0.5;
        const midY = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }

      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.lineTo(cssWidth, cssHeight);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, centerY - amplitude - 10, 0, cssHeight);
      grad.addColorStop(0, topColor);
      grad.addColorStop(0.55, bottomColor);
      grad.addColorStop(1, 'rgba(10, 10, 12, 0)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Luminous top silk edge contour
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) * 0.5;
        const midY = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      ctx.lineTo(last.x, last.y);
      ctx.strokeStyle = topColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };

    const tick = () => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const speedMult = isLoading
        ? 0.42
        : effect === 'sped_up'
        ? 1.38
        : effect === 'slowed_reverb'
        ? 0.55
        : effect === 'bass_boost'
        ? 1.08
        : 0.92;
      phaseRef.current += isPlaying || isLoading ? speedMult * 0.042 : 0.01;
      const t = phaseRef.current;

      burstEnergyRef.current *= 0.92;
      const burst = burstEnergyRef.current;

      const realLevels = soundclubEngine.getSpectrumLevels(24);
      let lowTarget = 0.14;
      let midTarget = 0.12;
      let highTarget = 0.1;

      if (isLoading) {
        // Calm graceful undulating water surface while buffering audio
        lowTarget = 0.14 + Math.sin(t * 1.4) * 0.04;
        midTarget = 0.12 + Math.cos(t * 1.1) * 0.035;
        highTarget = 0.1 + Math.sin(t * 1.7 + 1.0) * 0.03;
      } else if (!reducedMotion && isPlaying && realLevels.length >= 24) {
        lowTarget = realLevels.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
        midTarget = realLevels.slice(6, 15).reduce((a, b) => a + b, 0) / 9;
        highTarget = realLevels.slice(15, 24).reduce((a, b) => a + b, 0) / 9;
      } else if (isPlaying) {
        const beat = Math.pow(Math.max(0, Math.sin(t * 2.7)), 2);
        lowTarget = 0.36 + beat * 0.44;
        midTarget = 0.28 + (Math.sin(t * 1.9 + 1.1) * 0.5 + 0.5) * 0.34;
        highTarget = 0.22 + (Math.cos(t * 2.4 + 0.5) * 0.5 + 0.5) * 0.28;
      }

      const bands = smoothedBandsRef.current;
      bands[0] += (lowTarget - bands[0]) * 0.14;
      bands[1] += (midTarget - bands[1]) * 0.16;
      bands[2] += (highTarget - bands[2]) * 0.18;

      const bassIntensity = isLoading
        ? 0.08 + Math.sin(t * 2.0) * 0.04
        : isPlaying
        ? Math.min(1.15, bands[0] * (effect === 'bass_boost' ? 1.25 : 1.0) + burst * 0.45)
        : 0;
      bassPulseRef.current += (1 + bassIntensity * 0.045 - bassPulseRef.current) * 0.2;
      onBassBeatRef.current?.(bassPulseRef.current);

      // 1. Three Flowing Translucent Silk Layers with additive 'lighter' blending
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      const ampBoost = isLoading ? 0.46 : isPlaying ? 1 + burst * 0.55 : 0.38;
      drawSmoothSilkWave(
        (14 + bands[0] * 24) * ampBoost,
        isLoading ? 1.6 : 2.1,
        t * 1.35,
        4,
        rgbaStr(baseRgb, isLoading ? 0.34 : isPlaying ? 0.52 : 0.22),
        rgbaStr(baseRgb, isLoading ? 0.12 : 0.14)
      );
      drawSmoothSilkWave(
        (11 + bands[1] * 20) * ampBoost,
        isLoading ? 2.2 : 3.0,
        -t * 1.75 + 1.8,
        0,
        rgbaStr(auroraAccent, isLoading ? 0.3 : isPlaying ? 0.44 : 0.18),
        rgbaStr(auroraAccent, 0.12)
      );
      drawSmoothSilkWave(
        (8 + bands[2] * 17) * ampBoost,
        isLoading ? 2.6 : 3.8,
        t * 2.15 + 3.4,
        -3,
        rgbaStr(silkHighlight, isLoading ? 0.26 : isPlaying ? 0.38 : 0.15),
        rgbaStr(silkHighlight, 0.08)
      );

      // 2. Interactive Tap/Drag & First-Beat Aurora Ripple Bursts
      const nextRipples: AuroraRipple[] = [];
      for (const rp of ripplesRef.current) {
        rp.radius += (rp.maxRadius - rp.radius) * 0.11 + 1.2;
        rp.alpha *= 0.91;
        if (rp.alpha > 0.02 && rp.radius < rp.maxRadius) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
          ctx.strokeStyle = rgbaStr(silkHighlight, rp.alpha);
          ctx.lineWidth = 2;
          ctx.stroke();
          nextRipples.push(rp);
        }
      }
      ripplesRef.current = nextRipples;
      ctx.restore();

      // 3. Elastic Spring Physics for Center Floating Glass Beat-Orb
      const targetScale = 1 + bassIntensity * 0.22;
      const spring = orbSpringRef.current;
      const force = (targetScale - spring.scale) * 0.22;
      spring.vel = (spring.vel + force) * 0.74;
      spring.scale = Math.max(0.88, Math.min(1.45, spring.scale + spring.vel));

      const targetOffX = pointerOffsetRef.current.active ? pointerOffsetRef.current.x : 0;
      const targetOffY = pointerOffsetRef.current.active ? pointerOffsetRef.current.y : 0;
      orbOffsetX += (targetOffX - orbOffsetX) * 0.18;
      orbOffsetY += (targetOffY - orbOffsetY) * 0.18;

      const orbX = cssWidth * 0.5 + orbOffsetX;
      const orbY = cssHeight * 0.5 + Math.sin(t * 2.1) * 2.6 + orbOffsetY;
      const orbRadius = 18.5 * spring.scale;

      // Ambient outer aura behind glass orb
      const auraGrad = ctx.createRadialGradient(orbX, orbY, orbRadius * 0.4, orbX, orbY, orbRadius * 2.1);
      auraGrad.addColorStop(0, rgbaStr(silkHighlight, isPlaying ? 0.38 : 0.18));
      auraGrad.addColorStop(0.6, rgbaStr(baseRgb, isPlaying ? 0.18 : 0.08));
      auraGrad.addColorStop(1, 'rgba(10, 10, 12, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbRadius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Frosted translucent glass sphere body
      ctx.save();
      const glassGrad = ctx.createRadialGradient(
        orbX - orbRadius * 0.32,
        orbY - orbRadius * 0.35,
        orbRadius * 0.12,
        orbX,
        orbY,
        orbRadius
      );
      glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
      glassGrad.addColorStop(0.45, rgbaStr(silkHighlight, 0.28));
      glassGrad.addColorStop(0.85, rgbaStr(baseRgb, 0.22));
      glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.14)');

      ctx.shadowBlur = 18;
      ctx.shadowColor = rgbaStr(baseRgb, 0.55);
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbRadius, 0, Math.PI * 2);
      ctx.fillStyle = glassGrad;
      ctx.fill();

      // Crisp specular glass rim
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Top-left frosted crescent sheen
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbRadius * 0.76, Math.PI * 1.12, Math.PI * 1.68);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Minimalist softly blinking glowing eyes inside glass orb
      blinkTimerRef.current += 1;
      const blinkCycle = blinkTimerRef.current % 210;
      const isBlinking = blinkCycle > 198;
      const eyeOffsetX = 5.4 * Math.min(1.15, spring.scale);
      const eyeY = orbY - 0.5;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineCap = 'round';

      if (isLoading || !isPlaying || effect === 'slowed_reverb') {
        // Gentle curved resting/dreamy eyes
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.arc(orbX - eyeOffsetX, eyeY + 1, 2.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(orbX + eyeOffsetX, eyeY + 1, 2.5, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else if (isBlinking) {
        // Smooth blink line
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(orbX - eyeOffsetX - 2.2, eyeY);
        ctx.lineTo(orbX - eyeOffsetX + 2.2, eyeY);
        ctx.moveTo(orbX + eyeOffsetX - 2.2, eyeY);
        ctx.lineTo(orbX + eyeOffsetX + 2.2, eyeY);
        ctx.stroke();
      } else {
        // Minimalist luminous pill eyes
        const eyeHeight = effect === 'sped_up' ? 5.2 : 4.2;
        const eyeWidth = effect === 'bass_boost' ? 3.2 : 2.6;
        const drawPillEye = (cx: number, cy: number) => {
          ctx.beginPath();
          ctx.roundRect(cx - eyeWidth / 2, cy - eyeHeight / 2, eyeWidth, eyeHeight, eyeWidth / 2);
          ctx.fill();
        };
        drawPillEye(orbX - eyeOffsetX, eyeY);
        drawPillEye(orbX + eyeOffsetX, eyeY);
      }

      ctx.restore();
      ctx.restore();
    };

    const redraw = () => {
      if (document.visibilityState === 'hidden') return;
      tick();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        redraw();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    redraw();
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [trackId, isPlaying, isLoading, paused, effect, glowColor]);

  return (
    <div className="w-full flex flex-col items-center justify-center py-0.5 select-none">
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label="Smooth Liquid Aurora Visualizer - Sentuh atau geser orb cahaya"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            const rect = e.currentTarget.getBoundingClientRect();
            triggerRippleAndHaptic(rect.left + rect.width / 2, rect.top + rect.height / 2, 15);
          }
        }}
        className="w-full max-w-[380px] h-[92px] mx-auto cursor-pointer touch-none"
      />
      <div className="h-4 flex items-center justify-center">
        <AnimatePresence>
          {isLoading && (
            <motion.p
              key="audio-prep-status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] font-medium tracking-wide text-white/65"
            >
              Menyiapkan audio...
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function FullPlayerScrubber({
  trackId,
  fallbackDuration,
  initialCurrentTime = 0,
  onSeek,
}: {
  trackId: string;
  fallbackDuration: number;
  initialCurrentTime?: number;
  onSeek: (seconds: number) => void;
}) {
  const scrubberTrackRef = useRef<HTMLDivElement | null>(null);
  const fillBarRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLSpanElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const elapsedTextRef = useRef<HTMLSpanElement | null>(null);
  const durationTextRef = useRef<HTMLSpanElement | null>(null);

  const liveTimeRef = useRef(initialCurrentTime);
  const liveDurationRef = useRef(fallbackDuration > 0 ? fallbackDuration : 210);
  const isScrubbingRef = useRef(false);
  const scrubPreviewRef = useRef<number | null>(null);

  const [isScrubbing, setIsScrubbing] = useState(false);
  const [isScrubHover, setIsScrubHover] = useState(false);

  const paintScrubberDom = useCallback((timeSec: number, durSec: number) => {
    const safeDur = durSec > 0 ? durSec : 210;
    const clampedTime = Math.max(0, Math.min(safeDur, timeSec));
    const ratio = Math.max(0, Math.min(1, clampedTime / safeDur));
    const pct = `${(ratio * 100).toFixed(3)}%`;
    const formattedTime = formatDuration(clampedTime);

    if (fillBarRef.current) {
      fillBarRef.current.style.transform = `scaleX(${ratio.toFixed(5)})`;
    }
    if (thumbRef.current) {
      thumbRef.current.style.left = pct;
    }
    if (tooltipRef.current) {
      tooltipRef.current.style.left = pct;
      tooltipRef.current.textContent = formattedTime;
    }
    if (elapsedTextRef.current) {
      elapsedTextRef.current.textContent = formattedTime;
    }
    if (durationTextRef.current) {
      durationTextRef.current.textContent = formatDuration(safeDur);
    }
    if (scrubberTrackRef.current) {
      scrubberTrackRef.current.setAttribute('aria-valuemax', String(Math.round(safeDur)));
      scrubberTrackRef.current.setAttribute('aria-valuenow', String(Math.round(clampedTime)));
    }
  }, []);

  useEffect(() => {
    const nextDur = fallbackDuration > 0 ? fallbackDuration : 210;
    liveDurationRef.current = nextDur;
    paintScrubberDom(
      scrubPreviewRef.current !== null ? scrubPreviewRef.current : liveTimeRef.current,
      nextDur
    );
  }, [fallbackDuration, trackId, paintScrubberDom]);

  useEffect(() => {
    liveTimeRef.current = initialCurrentTime;
    paintScrubberDom(initialCurrentTime, liveDurationRef.current);
  }, [trackId, initialCurrentTime, paintScrubberDom]);

  useEffect(() => {
    return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
      liveTimeRef.current = currentTime;
      if (duration > 0) liveDurationRef.current = duration;
      if (!isScrubbingRef.current) {
        paintScrubberDom(currentTime, liveDurationRef.current);
      }
    });
  }, [trackId, paintScrubberDom]);

  const safeDuration =
    liveDurationRef.current > 0
      ? liveDurationRef.current
      : fallbackDuration > 0
      ? fallbackDuration
      : 210;
  const initialClamped = Math.max(0, Math.min(safeDuration, initialCurrentTime));
  const initialRatio = Math.max(0, Math.min(1, initialClamped / safeDuration));
  const initialPct = `${(initialRatio * 100).toFixed(3)}%`;

  return (
    <div className="space-y-1">
      <div
        ref={scrubberTrackRef}
        role="slider"
        tabIndex={0}
        aria-label="Geser posisi lagu"
        aria-valuemin={0}
        aria-valuemax={Math.round(safeDuration)}
        aria-valuenow={Math.round(initialClamped)}
        onPointerEnter={() => setIsScrubHover(true)}
        onPointerLeave={() => {
          if (!isScrubbingRef.current) setIsScrubHover(false);
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const rect = e.currentTarget.getBoundingClientRect();
          const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
          const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
          const targetSec = frac * dur;
          isScrubbingRef.current = true;
          scrubPreviewRef.current = targetSec;
          setIsScrubbing(true);
          paintScrubberDom(targetSec, dur);
        }}
        onPointerMove={(e) => {
          if (!isScrubbingRef.current) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
          const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
          const targetSec = frac * dur;
          scrubPreviewRef.current = targetSec;
          paintScrubberDom(targetSec, dur);
        }}
        onPointerUp={(e) => {
          if (!isScrubbingRef.current) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
          const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
          const targetSec = frac * dur;
          isScrubbingRef.current = false;
          scrubPreviewRef.current = null;
          setIsScrubbing(false);
          liveTimeRef.current = targetSec;
          paintScrubberDom(targetSec, dur);
          onSeek(targetSec);
        }}
        onPointerCancel={() => {
          isScrubbingRef.current = false;
          scrubPreviewRef.current = null;
          setIsScrubbing(false);
          paintScrubberDom(liveTimeRef.current, liveDurationRef.current);
        }}
        onKeyDown={(e) => {
          const dur = liveDurationRef.current > 0 ? liveDurationRef.current : safeDuration;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            onSeek(Math.min(dur, liveTimeRef.current + 5));
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onSeek(Math.max(0, liveTimeRef.current - 5));
          }
        }}
        className="relative py-3 cursor-pointer touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
      >
        <div
          ref={tooltipRef}
          aria-hidden="true"
          style={{ left: initialPct }}
          className={`pointer-events-none absolute -top-4 -translate-x-1/2 px-2 py-0.5 rounded-md bg-[#18181E]/95 ring-1 ring-white/15 text-[11px] font-mono tabular-nums text-[#F4F4F5] shadow-md transition-opacity duration-150 ${
            isScrubbing || isScrubHover
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-1 scale-95'
          }`}
        >
          {formatDuration(initialClamped)}
        </div>

        <div
          className={`relative w-full rounded-full bg-white/[0.14] overflow-visible transition-[height] duration-150 ${
            isScrubbing || isScrubHover ? 'h-2' : 'h-1'
          }`}
        >
          <div
            ref={fillBarRef}
            style={{
              transform: `scaleX(${initialRatio.toFixed(5)})`,
              transformOrigin: 'left center',
              willChange: 'transform',
              transition: isScrubbing ? 'none' : 'transform 240ms linear',
            }}
            className="w-full h-full rounded-full bg-[#F4F4F5]"
          />
          <span
            ref={thumbRef}
            aria-hidden="true"
            style={{
              left: initialPct,
              transition: isScrubbing
                ? 'width 150ms, height 150ms, opacity 150ms'
                : 'left 240ms linear, width 150ms, height 150ms, opacity 150ms',
            }}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F4F4F5] shadow-sm ${
              isScrubbing
                ? 'w-4 h-4 ring-4 ring-white/25'
                : isScrubHover
                ? 'w-3.5 h-3.5 ring-2 ring-white/20'
                : 'w-2.5 h-2.5 opacity-90'
            }`}
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-xs text-[#A1A1AA] font-mono tabular-nums">
        <span ref={elapsedTextRef}>{formatDuration(initialClamped)}</span>
        <span ref={durationTextRef}>{formatDuration(safeDuration)}</span>
      </div>
    </div>
  );
}

function SmartHookButton({
  smartHookActive,
  initialRemainingSec = null,
  onToggleSmartHook,
}: {
  smartHookActive: boolean;
  initialRemainingSec?: number | null;
  onToggleSmartHook: () => void;
}) {
  const [remainingSec, setRemainingSec] = useState<number | null>(initialRemainingSec);

  useEffect(() => {
    if (!smartHookActive) {
      setRemainingSec(null);
      return;
    }
    return soundclubEngine.subscribeProgress(({ smartHookRemainingSec }) => {
      setRemainingSec(smartHookRemainingSec);
    });
  }, [smartHookActive]);

  return (
    <button
      type="button"
      onClick={onToggleSmartHook}
      aria-pressed={smartHookActive}
      className={`min-h-[42px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
        smartHookActive
          ? 'bg-[#F4F4F5] text-[#0A0A0C] border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]'
          : 'bg-white/[0.04] text-[#E4E4E7] border-white/10 hover:bg-white/[0.09]'
      }`}
    >
      <Zap size={14} aria-hidden="true" />
      <span className="whitespace-nowrap font-sans">
        {smartHookActive
          ? remainingSec !== null
            ? `Reff · ${remainingSec}d`
            : 'Reff · Aktif'
          : 'Putar Reff Saja'}
      </span>
    </button>
  );
}

export const FullPlayer = memo(function FullPlayer({
  track,
  transitionDirection = 1,
  isPlaying,
  isLoading,
  currentTime = 0,
  duration,
  effect,
  deviceStatus,
  isLiked,
  repeatMode,
  lyricsTextSize,
  autoDjMixActive,
  smartHookActive,
  smartHookRemainingSec = null,
  sleepTimerLabel,
  onToggleLike,
  onToggleEightD,
  onCycleRepeat,
  onToggleAutoDjMix,
  onToggleSmartHook,
  onOpenSettings,
  onClose,
  onTogglePlay,
  onNext,
  onPrev,
  onSeek,
  onSelectEffect,
  onSaveToPlaylist,
}: FullPlayerProps) {
  const glowColor = useAdaptiveGlowColor(track.artworkUrl, track.fallbackColor || '#71717A');
  const safeDuration = duration > 0 ? duration : track.duration > 0 ? track.duration : 210;
  const [coverScale] = useState(1);
  const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0 });

  // Interactive Lyrics + Bilingual ID state
  const [lyricsOpen, setLyricsOpen] = useState(false);

  useEffect(() => {
    soundclubEngine.setLyricsPanelOpen(lyricsOpen);
    return () => {
      soundclubEngine.setLyricsPanelOpen(false);
    };
  }, [lyricsOpen]);

  useEffect(() => {
    const onCloseLyrics = () => setLyricsOpen(false);
    window.addEventListener('soundway:close-lyrics', onCloseLyrics);
    return () => window.removeEventListener('soundway:close-lyrics', onCloseLyrics);
  }, []);
  const [lyricsLoading, setLyricsLoading] = useState(false);
  const [lyricsData, setLyricsData] = useState<LyricsResult | null>(() =>
    getCachedLyrics(track.title, track.artist)
  );
  const [translateIdEnabled, setTranslateIdEnabled] = useState(() => {
    try {
      return localStorage.getItem('soundway_lyrics_tr_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [translationLoading, setTranslationLoading] = useState(false);
  const [translationData, setTranslationData] = useState<LyricsTranslationResult | null>(() =>
    getCachedTranslation(track.title, track.artist)
  );

  const lyricsScrollRef = useRef<HTMLDivElement | null>(null);
  const lyricLineRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lineWordSpanRefs = useRef<Array<Array<HTMLSpanElement | null>>>([]);
  const lineWholeSpanRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const userScrollingUntilRef = useRef(0);
  const relockTimerRef = useRef<number | null>(null);
  const needsInstantJumpRef = useRef(true);
  const vocalOnsetLockedRef = useRef(false);
  const smoothedVocalRef = useRef(0);
  const karaokeTrackerRef = useRef(createInitialKaraokeTrackerState());
  const autoSyncAnchorRef = useRef(createInitialAutoSyncAnchorState());
  const prevPaintedLineRef = useRef<number>(-1);

  const [activeLyricIndex, setActiveLyricIndex] = useState<number>(-1);
  const activeLyricIndexRef = useRef<number>(-1);
  const [isLyricGap, setIsLyricGap] = useState<boolean>(false);
  const isLyricGapRef = useRef<boolean>(false);
  const [lyricSyncOffsetSec, setLyricSyncOffsetSec] = useState<number>(() =>
    readLyricSyncOffsetSec(track)
  );
  const lyricSyncOffsetRef = useRef<number>(lyricSyncOffsetSec);

  useEffect(() => {
    try {
      localStorage.setItem('soundway_lyrics_tr_enabled', String(translateIdEnabled));
    } catch {
      // ignore
    }
  }, [translateIdEnabled]);

  const expectedDurationRef = useRef<number>(duration > 20 ? duration : track.duration);
  useEffect(() => {
    expectedDurationRef.current = duration > 20 ? duration : track.duration;
  }, [duration, track.duration]);

  useEffect(() => {
    lyricLineRefs.current = [];
    lineWordSpanRefs.current = [];
    lineWholeSpanRefs.current = [];
    userScrollingUntilRef.current = 0;
    needsInstantJumpRef.current = true;
    vocalOnsetLockedRef.current = false;
    smoothedVocalRef.current = 0;
    karaokeTrackerRef.current = createInitialKaraokeTrackerState();
    autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(track.id);
    prevPaintedLineRef.current = -1;
    activeLyricIndexRef.current = -1;
    isLyricGapRef.current = false;
    const savedOffset = readLyricSyncOffsetSec(track);
    lyricSyncOffsetRef.current = savedOffset;
    setLyricSyncOffsetSec(savedOffset);
    setActiveLyricIndex(-1);
    setIsLyricGap(false);
    setLyricsLoading(false);
    setTranslationLoading(false);
    setLyricsData(getCachedLyrics(track.title, track.artist));
    setTranslationData(getCachedTranslation(track.title, track.artist));
    if (lyricsScrollRef.current) {
      lyricsScrollRef.current.scrollTop = 0;
    }
  }, [track.id, track.title, track.artist]);

  useEffect(() => {
    const targetKey = getLyricSyncOffsetStorageKey(track);
    const handleOffsetChanged = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string; offsetSec?: number }>).detail;
      if (!detail || detail.key !== targetKey) return;
      const next = typeof detail.offsetSec === 'number' ? detail.offsetSec : 0;
      lyricSyncOffsetRef.current = next;
      setLyricSyncOffsetSec(next);
    };
    window.addEventListener(LYRIC_SYNC_OFFSET_EVENT, handleOffsetChanged);
    return () => window.removeEventListener(LYRIC_SYNC_OFFSET_EVENT, handleOffsetChanged);
  }, [track.title, track.artist]);

  const syncWordSweepRef = useRef<(() => void) | null>(null);

  const handleSelectLyricOffset = useCallback(
    (offsetSec: number) => {
      const saved = persistLyricSyncOffsetSec(track, offsetSec);
      lyricSyncOffsetRef.current = saved;
      setLyricSyncOffsetSec(saved);
      syncWordSweepRef.current?.();
    },
    [track]
  );

  useEffect(() => {
    if (!lyricsOpen) return;
    userScrollingUntilRef.current = 0;
    needsInstantJumpRef.current = true;

    const audioEl = soundclubEngine.getActiveAudioElement();
    const audioDur =
      audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20 ? audioEl.duration : 0;
    const expectedDur = audioDur || expectedDurationRef.current || 0;
    const cached = getCachedLyrics(track.title, track.artist);
    if (
      cached &&
      (!expectedDur ||
        expectedDur <= 20 ||
        !cached.matchedDuration ||
        Math.abs(cached.matchedDuration - expectedDur) <= 2)
    ) {
      setLyricsData(cached);
      setLyricsLoading(false);
      return;
    }

    const controller = new AbortController();
    setLyricsLoading(true);

    fetchTrackLyrics(track.title, track.artist, controller.signal, expectedDur)
      .then((res) => {
        if (!controller.signal.aborted) {
          setLyricsData(res);
          needsInstantJumpRef.current = true;
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setLyricsData({ syncedLines: [], plainLyrics: '' });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLyricsLoading(false);
        }
      });

    return () => controller.abort();
  }, [lyricsOpen, track.id, track.title, track.artist]);

  const plainLinesArray = useMemo(() => {
    if (!lyricsData?.plainLyrics) return [];
    return lyricsData.plainLyrics.split(/\r?\n/);
  }, [lyricsData?.plainLyrics]);

  const lyricSourceLines = useMemo(() => {
    if (lyricsData?.syncedLines && lyricsData.syncedLines.length > 0) {
      return lyricsData.syncedLines.map((l) => l.text);
    }
    return plainLinesArray;
  }, [lyricsData, plainLinesArray]);

  useEffect(() => {
    if (!lyricsOpen || !translateIdEnabled || lyricSourceLines.length === 0) {
      setTranslationLoading(false);
      return;
    }
    const cachedTr = getCachedTranslation(track.title, track.artist);
    if (cachedTr && cachedTr.lines.length === lyricSourceLines.length) {
      setTranslationData(cachedTr);
      setTranslationLoading(false);
      return;
    }

    const controller = new AbortController();
    setTranslationLoading(true);
    translateLyricsToIndonesian(track.title, track.artist, lyricSourceLines, controller.signal)
      .then((tr) => {
        if (!controller.signal.aborted) {
          setTranslationData(tr);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) {
          setTranslationLoading(false);
        }
      });

    return () => controller.abort();
  }, [lyricsOpen, translateIdEnabled, lyricSourceLines, track.id, track.title, track.artist]);

  // Precompute authentic word/note-duration timings (KRC / YRC / Enhanced LRC); plain LRC uses whole-line mode
  const wordMetaPerLine = useMemo(() => {
    const lines = lyricsData?.syncedLines || [];
    return lines.map((line) => buildLineWordTimings(line.text, line.words));
  }, [lyricsData?.syncedLines]);

  // 60fps Hardware Clock Sync, 280-3500Hz Vocal Sustain Tracker & Direct DOM --p Sweep
  useEffect(() => {
    const lines = lyricsData?.syncedLines;
    if (!lyricsOpen || !lines || lines.length === 0) {
      syncWordSweepRef.current = null;
      return;
    }

    let rafId = 0;
    let anchorRawTime = -1;
    let anchorPerfAt = performance.now();
    let lastFramePerfAt = anchorPerfAt;
    let lastDirectRawTime = -1;
    let lastLiveTime = 0;

    const clearLineSpans = (lineIdx: number) => {
      if (lineIdx < 0) return;
      const spans = lineWordSpanRefs.current[lineIdx];
      if (spans) {
        for (let i = 0; i < spans.length; i++) {
          const s = spans[i];
          if (!s) continue;
          s.style.setProperty('--p', '0%');
          s.style.filter = '';
        }
      }
      const wholeEl = lineWholeSpanRefs.current[lineIdx];
      if (wholeEl) {
        wholeEl.style.filter = '';
        wholeEl.style.textShadow = '';
      }
    };

    const runFrame = () => {
      if (document.visibilityState === 'hidden') return;
      const audioEl = soundclubEngine.getActiveAudioElement();
      const clock = soundclubEngine.getLiveLyricsClock();
      const hardwareLatency = soundclubEngine.getHardwareOutputLatency();
      const now = performance.now();
      const frameDtSec = Math.max(0.001, Math.min(0.08, (now - lastFramePerfAt) / 1000));
      lastFramePerfAt = now;

      const frozen = !clock.isPlaying || clock.isBuffering;

      const directRawTime =
        audioEl && Number.isFinite(audioEl.currentTime)
          ? Math.max(0, audioEl.currentTime - hardwareLatency)
          : Math.max(0, clock.time);

      const jumpDelta =
        lastDirectRawTime >= 0 ? Math.abs(directRawTime - lastDirectRawTime) : 1;

      if (frozen || anchorRawTime < 0 || jumpDelta > 0.16) {
        anchorRawTime = directRawTime;
        anchorPerfAt = now;
        lastLiveTime = directRawTime;
      } else if (Math.abs(directRawTime - anchorRawTime) > 0.002) {
        anchorRawTime = directRawTime;
        anchorPerfAt = now;
      }
      lastDirectRawTime = directRawTime;

      const deltaSec = !frozen
        ? Math.min(0.06, Math.max(0, (now - anchorPerfAt) / 1000)) * clock.playbackRate
        : 0;
      const rawInterpolated = Math.max(0, anchorRawTime + deltaSec);
      const liveTime =
        frozen || jumpDelta > 0.16
          ? rawInterpolated
          : rawInterpolated < lastLiveTime && lastLiveTime - rawInterpolated < 0.045
          ? lastLiveTime
          : rawInterpolated;
      lastLiveTime = liveTime;

      const audioDur =
        audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20 ? audioEl.duration : 0;
      const measuredEngineDur = audioDur || (duration > 20 ? duration : 0);
      const totalDur = measuredEngineDur || track.duration;
      const durationOffset = computeDurationDeltaOffset(
        measuredEngineDur,
        lyricsData?.matchedDuration
      );

      const vocalMetrics = frozen
        ? {
            energy: 0,
            peak: 0,
            bassEnergy: 0,
            vocalDelta: 0,
            spectralFlux: 0,
            ambientFloor: 0.06,
            isVocalActive: false,
            isVocalBurst: false,
            sustainedIntensity: 0,
            hasLiveAudioData: false,
          }
        : soundclubEngine.getVocalBandMetrics();

      if (frozen) {
        smoothedVocalRef.current = 0;
      } else {
        const targetVocal = Math.max(vocalMetrics.energy, vocalMetrics.peak * 0.65);
        const coeff = targetVocal > smoothedVocalRef.current ? 0.44 : 0.18;
        smoothedVocalRef.current += (targetVocal - smoothedVocalRef.current) * coeff;
      }

      const firstWordStartSec =
        lyricsData?.wordTimeline?.[0]?.start ?? lines[0]?.words?.[0]?.startTime ?? lines[0].time;
      if (autoSyncAnchorRef.current.trackKey !== track.id) {
        autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(track.id, firstWordStartSec);
      }

      const anchorStatus = stepAutoVocalOnsetAlignment(autoSyncAnchorRef.current, {
        audioTimeSec: liveTime,
        firstWordStartSec,
        vocal: vocalMetrics,
        frozen,
      });

      const effectiveAutoOffset =
        anchorStatus.locked && autoSyncAnchorRef.current.measuredVocalStartSec !== null
          ? anchorStatus.autoSyncOffset
          : durationOffset;
      const calibratedTime = Math.max(
        0,
        liveTime - effectiveAutoOffset + lyricSyncOffsetRef.current
      );

      if (calibratedTime < Math.max(0.35, lines[0].time - 0.25)) {
        vocalOnsetLockedRef.current = false;
      } else if (
        !vocalMetrics.hasLiveAudioData ||
        (vocalMetrics.isVocalActive && calibratedTime >= Math.max(0, lines[0].time - 0.8)) ||
        calibratedTime >= lines[0].time + 0.45
      ) {
        vocalOnsetLockedRef.current = true;
      }

      const sustainThreshold = Math.max(0.06, vocalMetrics.ambientFloor * 1.12);
      const isVocalHoldingNote =
        !frozen &&
        vocalMetrics.hasLiveAudioData &&
        (vocalMetrics.isVocalActive ||
          vocalMetrics.energy > sustainThreshold ||
          vocalMetrics.sustainedIntensity > 0.08);

      const timeline = evaluateLyricsTimeline(lines, calibratedTime, totalDur, {
        hasLiveVocalData: vocalMetrics.hasLiveAudioData,
        isVocalActive: vocalMetrics.isVocalActive,
        isVocalSustaining: isVocalHoldingNote,
        vocalEnergy: vocalMetrics.energy,
        sustainThreshold,
        vocalOnsetLocked: vocalOnsetLockedRef.current,
        inInterlude: isLyricGapRef.current,
      });

      if (timeline.activeIndex !== activeLyricIndexRef.current) {
        activeLyricIndexRef.current = timeline.activeIndex;
        setActiveLyricIndex(timeline.activeIndex);
      }

      const nextIsGap = timeline.mode !== 'line';
      if (nextIsGap !== isLyricGapRef.current) {
        isLyricGapRef.current = nextIsGap;
        setIsLyricGap(nextIsGap);
      }

      if (
        prevPaintedLineRef.current >= 0 &&
        prevPaintedLineRef.current !== timeline.activeIndex
      ) {
        clearLineSpans(prevPaintedLineRef.current);
      }

      const meta = timeline.activeIndex >= 0 ? wordMetaPerLine[timeline.activeIndex] : undefined;
      if (meta && meta.words.length > 0 && timeline.mode === 'line') {
        prevPaintedLineRef.current = timeline.activeIndex;
        const activeLine = lines[timeline.activeIndex];
        const schedules = resolveLineWordSchedules(meta, activeLine.time, timeline.singDuration);
        const stepRes = stepKaraokeWordTracker(karaokeTrackerRef.current, {
          lineIndex: timeline.activeIndex,
          wordMeta: meta,
          schedules,
          calibratedTime,
          dtSec: frameDtSec,
          nowMs: now,
          frozen,
          vocal: vocalMetrics,
          nextLineStartTime: timeline.nextLineStartTime,
        });

        const activeSpans = lineWordSpanRefs.current[timeline.activeIndex];
        if (activeSpans) {
          const env = frozen ? 0 : smoothedVocalRef.current;
          const wordCount = stepRes.wordProgresses.length;
          for (let wPos = 0; wPos < wordCount; wPos++) {
            const span = activeSpans[wPos];
            if (!span) continue;
            const isLastWordHold = wPos === wordCount - 1 && stepRes.isLastWordVocalHold;
            const wordProg = isLastWordHold ? 1 : stepRes.wordProgresses[wPos];
            const pct = (Math.max(0, Math.min(1, wordProg)) * 100).toFixed(2);
            span.style.setProperty('--p', `${pct}%`);

            const isBeingSung = isLastWordHold || (wordProg > 0.01 && wordProg < 0.99);
            if (isBeingSung) {
              const glowAlpha = Math.min(
                0.96,
                (isLastWordHold ? 0.52 : 0.36) + env * 0.58 + stepRes.sustainGlow * 0.24
              ).toFixed(2);
              const glowColorStr =
                isLastWordHold || stepRes.isSustainingVocal
                  ? `rgba(255,240,198,${glowAlpha})`
                  : `rgba(255,255,255,${glowAlpha})`;
              const glowRadius = Math.round(
                (isLastWordHold ? 8 : 5) + env * 12 + stepRes.sustainGlow * 7
              );
              span.style.filter = `brightness(${(
                (isLastWordHold ? 1.12 : 1.06) +
                env * 0.25 +
                stepRes.sustainGlow * 0.16
              ).toFixed(2)}) drop-shadow(0 0 ${glowRadius}px ${glowColorStr})`;
            } else {
              span.style.filter = '';
            }
          }
        }
      } else if (timeline.activeIndex >= 0 && timeline.mode === 'line') {
        // Line-Only fallback: warm whole-line highlight pulsing gently with live 280-3500Hz vocal energy
        prevPaintedLineRef.current = timeline.activeIndex;
        const wholeEl = lineWholeSpanRefs.current[timeline.activeIndex];
        if (wholeEl) {
          const env = frozen ? 0.12 : smoothedVocalRef.current;
          const glowAlpha = Math.min(0.65, 0.16 + env * 0.52).toFixed(2);
          wholeEl.style.textShadow = `0 0 ${Math.round(8 + env * 18)}px rgba(255,255,255,${glowAlpha})`;
          wholeEl.style.filter = `brightness(${(1 + env * 0.18).toFixed(2)})`;
        }
      } else if (timeline.mode !== 'line' && timeline.activeIndex >= 0) {
        // Smooth vocal release: fade glow gently via CSS 300ms ease-out without snapping --p to 0%
        const spans = lineWordSpanRefs.current[timeline.activeIndex];
        if (spans) {
          for (let i = 0; i < spans.length; i++) {
            if (spans[i]) spans[i]!.style.filter = '';
          }
        }
        const wholeEl = lineWholeSpanRefs.current[timeline.activeIndex];
        if (wholeEl) {
          wholeEl.style.filter = '';
          wholeEl.style.textShadow = '';
        }
      } else if (timeline.mode !== 'line') {
        prevPaintedLineRef.current = -1;
      }
    };

    syncWordSweepRef.current = runFrame;

    const tick = () => {
      runFrame();
      if (document.visibilityState !== 'hidden' && isPlaying && lyricsOpen) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const handleVis = () => {
      if (document.visibilityState === 'visible' && isPlaying && lyricsOpen && !rafId) {
        rafId = requestAnimationFrame(tick);
      } else if ((document.visibilityState === 'hidden' || !isPlaying || !lyricsOpen) && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const unsubProgress = soundclubEngine.subscribeProgress(() => {
      runFrame();
    });

    document.addEventListener('visibilitychange', handleVis);
    if (document.visibilityState !== 'hidden' && isPlaying && lyricsOpen) {
      rafId = requestAnimationFrame(tick);
    } else {
      runFrame();
    }
    return () => {
      syncWordSweepRef.current = null;
      document.removeEventListener('visibilitychange', handleVis);
      unsubProgress();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    lyricsOpen,
    isPlaying,
    lyricsData?.syncedLines,
    lyricsData?.matchedDuration,
    lyricsData?.wordTimeline,
    wordMetaPerLine,
    duration,
    track.id,
    track.duration,
  ]);

  // Synchronize CSS --p immediately before paint whenever active lyric line mounts
  useLayoutEffect(() => {
    if (!lyricsOpen) return;
    syncWordSweepRef.current?.();
  }, [activeLyricIndex, isLyricGap, lyricsOpen, lyricsData]);

  const scrollToActiveLyric = useCallback(
    (behavior: 'auto' | 'smooth') => {
      if (!lyricsOpen) return;
      const container = lyricsScrollRef.current;
      const targetEl = activeLyricIndex >= 0 ? lyricLineRefs.current[activeLyricIndex] : null;
      if (!container || !targetEl) return;

      if (behavior === 'auto') {
        const cRect = container.getBoundingClientRect();
        const eRect = targetEl.getBoundingClientRect();
        if (cRect.height === 0) return;
        const targetTop = Math.max(
          0,
          container.scrollTop + (eRect.top - cRect.top) - container.clientHeight / 2 + eRect.height / 2
        );
        container.scrollTop = targetTop;
        return;
      }

      if (Date.now() < userScrollingUntilRef.current) return;
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    },
    [activeLyricIndex, lyricsOpen]
  );

  const registerUserLyricScroll = useCallback(() => {
    userScrollingUntilRef.current = Date.now() + 3000;
    if (relockTimerRef.current !== null) {
      window.clearTimeout(relockTimerRef.current);
    }
    relockTimerRef.current = window.setTimeout(() => {
      relockTimerRef.current = null;
      if (Date.now() >= userScrollingUntilRef.current) {
        scrollToActiveLyric('smooth');
      }
    }, 3050);
  }, [scrollToActiveLyric]);

  useEffect(() => {
    return () => {
      if (relockTimerRef.current !== null) {
        window.clearTimeout(relockTimerRef.current);
      }
    };
  }, []);

  // Instant jump right after mount / reopen / lyrics loaded
  useLayoutEffect(() => {
    if (!lyricsOpen || lyricsLoading) return;
    if (activeLyricIndex < 0) return;
    if (!needsInstantJumpRef.current) return;
    const raf1 = requestAnimationFrame(() => {
      const raf2 = requestAnimationFrame(() => {
        scrollToActiveLyric('auto');
        needsInstantJumpRef.current = false;
      });
      return () => cancelAnimationFrame(raf2);
    });
    return () => cancelAnimationFrame(raf1);
  }, [lyricsOpen, lyricsLoading, lyricsData, activeLyricIndex, scrollToActiveLyric]);

  // Smooth native auto-scroll on lyric line progression
  useEffect(() => {
    if (!lyricsOpen || lyricsLoading) return;
    if (activeLyricIndex < 0) return;
    if (needsInstantJumpRef.current) return;
    if (Date.now() < userScrollingUntilRef.current) return;
    scrollToActiveLyric('smooth');
  }, [activeLyricIndex, lyricsOpen, lyricsLoading, translationData, scrollToActiveLyric]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTiltStyle({
      rotateX: (-y / (rect.height / 2)) * 8,
      rotateY: (x / (rect.width / 2)) * 8,
    });
  };

  const handleMouseLeave = () => {
    setTiltStyle({ rotateX: 0, rotateY: 0 });
  };

  return (
    <motion.div
      initial={{ transform: 'translate3d(0, 100%, 0)' }}
      animate={{ transform: 'translate3d(0, 0, 0)' }}
      exit={{ transform: 'translate3d(0, 100%, 0)' }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        willChange: 'transform',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      className="fixed inset-0 z-50 bg-[#121215]/95 flex flex-col overflow-y-auto touch-pan-y overscroll-y-contain"
      role="dialog"
      aria-label="Pemutar Lagu Penuh"
    >
      {/* Dynamic Album Mesh Gradient (blur 80px, opacity 0.22, 1.8s color shift + 40-140Hz bass breathing) */}
      <AmbientMeshGlow
        glowColor={glowColor}
        isPlaying={isPlaying}
        isLoading={isLoading}
        variant="fullscreen"
      />

      <div className="relative z-10 w-full max-w-lg mx-auto flex-1 flex flex-col justify-between px-6 pt-8 pb-7 gap-3 min-h-[680px]">
        {/* Top bar with Real-Time Audio Device Name, Sleep Timer indicator & Settings */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemutar penuh"
            className="min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm shrink-0"
          >
            <ChevronDown size={22} />
          </button>

          <div className="text-center min-w-0 px-1.5 flex-1 flex flex-col items-center justify-center">
            <div className="flex items-center justify-center gap-1.5 max-w-full">
              {deviceStatus.twsConnected && (
                <Headphones size={13} className="text-[#F4F4F5] shrink-0" aria-hidden="true" />
              )}
              <p className="text-xs font-medium text-[#E4E4E7] truncate">
                {deviceStatus.twsConnected
                  ? `${deviceStatus.deviceLabel}${deviceStatus.eightDActive ? ' · 8D Audio' : ' · Siap 8D'}`
                  : 'Pemutar Soundway'}
              </p>
            </div>
            {sleepTimerLabel && (
              <button
                type="button"
                onClick={() => onOpenSettings('sleep')}
                aria-label="Sleep Timer aktif, ketuk untuk mengatur"
                className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-[10px] font-mono tabular-nums text-[#F4F4F5] hover:bg-white/18 transition-colors"
              >
                <Moon size={10} aria-hidden="true" />
                <span>{sleepTimerLabel}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLyricsOpen((prev) => !prev)}
              aria-label={lyricsOpen ? 'Tutup lirik lagu' : 'Tampilkan lirik lagu'}
              aria-pressed={lyricsOpen}
              className={`min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-all shadow-sm active:scale-95 ${
                lyricsOpen
                  ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                  : 'bg-[#18181D]/95 border-white/12 text-[#F4F4F5] hover:bg-white/16'
              }`}
            >
              <Mic2 size={18} />
            </button>
            <button
              type="button"
              onClick={() => onSaveToPlaylist(track)}
              aria-label="Simpan lagu ke playlist"
              className="min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm"
            >
              <Plus size={19} />
            </button>
            <button
              type="button"
              onClick={() => onOpenSettings('settings')}
              aria-label="Pengaturan pemutar dan timer tidur"
              className="min-w-[44px] min-h-[44px] rounded-full bg-[#18181D]/95 border border-white/12 flex items-center justify-center text-[#F4F4F5] hover:bg-white/16 transition-colors shadow-sm"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Cover Art + Aurora Wave & Lyrics Panel rendered simultaneously (opacity + visibility 200ms, zero black flash) */}
        <div className="shrink-0 relative w-full h-[356px] sm:h-[398px] flex items-center justify-center">
          <div
            data-lyrics-panel={lyricsOpen ? 'open' : 'closed'}
            aria-hidden={!lyricsOpen}
            style={{
              opacity: lyricsOpen ? 1 : 0,
              visibility: lyricsOpen ? 'visible' : 'hidden',
              pointerEvents: lyricsOpen ? 'auto' : 'none',
            }}
            className="absolute inset-0 w-full h-full rounded-3xl bg-[#121215]/95 ring-1 ring-white/[0.06] shadow-xl flex flex-col overflow-hidden transition-[opacity,visibility] duration-200 ease-out"
          >
                <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 border-b border-white/10 shrink-0">
                  <span className="text-xs font-semibold tracking-wide text-white/95 truncate">
                    Lirik Lagu
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!lyricsLoading && lyricsData && lyricsData.syncedLines.length > 0 && (
                      <div
                        role="group"
                        aria-label="Penyesuaian sinkronisasi lirik"
                        className="inline-flex items-center rounded-full bg-white/[0.06] border border-white/10 p-0.5 h-7"
                      >
                        {LYRIC_SYNC_OFFSET_PRESETS.map((preset) => {
                          const active = Math.abs(lyricSyncOffsetSec - preset) < 0.01;
                          const label =
                            preset > 0 ? `+${preset.toFixed(1)}s` : `${preset.toFixed(1)}s`;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => handleSelectLyricOffset(preset)}
                              aria-pressed={active}
                              className={`px-2 h-6 rounded-full text-[10px] font-medium tabular-nums transition-colors ${
                                active
                                  ? 'bg-white text-black shadow-sm'
                                  : 'text-white/70 hover:text-white'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {(!lyricsLoading && lyricSourceLines.length > 0 && !isIndonesianLyricsOrTrack(lyricSourceLines, track.title, track.artist, translationData?.sourceLang)) && (
                      <button
                        type="button"
                        onClick={() => setTranslateIdEnabled((prev) => !prev)}
                        aria-pressed={translateIdEnabled}
                        aria-label="Aktifkan atau matikan terjemahan lirik Bahasa Indonesia"
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-all shrink-0 active:scale-95 h-7 ${
                          translateIdEnabled
                            ? 'bg-white text-black shadow-sm'
                            : 'bg-white/10 text-white/85 hover:bg-white/18 border border-white/12'
                        }`}
                      >
                        {translationLoading ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Languages size={12} />
                        )}
                        <span className="whitespace-nowrap">Terjemahan ID</span>
                      </button>
                    )}
                  </div>
                </div>

                <div
                  ref={lyricsScrollRef}
                  onWheel={registerUserLyricScroll}
                  onTouchStart={registerUserLyricScroll}
                  onTouchMove={registerUserLyricScroll}
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
                  }}
                  className="relative flex-1 overflow-y-auto px-5 py-5 no-scrollbar"
                >
                  {lyricsLoading ? (
                    <div className="h-full flex flex-col items-center justify-center gap-2.5 text-white/70">
                      <Loader2 size={24} className="animate-spin text-white" />
                      <p className="text-xs font-medium">Memuat lirik lagu...</p>
                    </div>
                  ) : (
                    <AnimatePresence mode="wait" initial={false}>
                      {lyricsData && lyricsData.syncedLines.length > 0 ? (
                        <motion.div
                          key={track.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-3.5 py-14"
                        >
                      {lyricsData.syncedLines.map((line, idx) => {
                        const isLineActive = idx === activeLyricIndex;
                        const isSingingLine = isLineActive && !isLyricGap;
                        if (!lineWordSpanRefs.current[idx]) {
                          lineWordSpanRefs.current[idx] = [];
                        }
                        const trText =
                          translateIdEnabled &&
                          translationData?.sourceLang !== 'id' &&
                          translationData?.lines[idx]
                            ? translationData.lines[idx]
                            : '';
                        const meta = wordMetaPerLine[idx];
                        let wordSlotCounter = 0;

                        const activeSizeCls =
                          lyricsTextSize === 'small'
                            ? 'text-base sm:text-lg'
                            : lyricsTextSize === 'large'
                            ? 'text-2xl sm:text-[26px]'
                            : 'text-xl sm:text-[22px]';
                        const inactiveSizeCls =
                          lyricsTextSize === 'small'
                            ? 'text-sm sm:text-base'
                            : lyricsTextSize === 'large'
                            ? 'text-lg sm:text-xl'
                            : 'text-base sm:text-lg';
                        const trSizeCls =
                          lyricsTextSize === 'small'
                            ? 'text-xs'
                            : lyricsTextSize === 'large'
                            ? 'text-[15px]'
                            : 'text-sm';

                        const distance =
                          activeLyricIndex >= 0 ? Math.abs(idx - activeLyricIndex) : 99;
                        const dofCls = isSingingLine
                          ? `${activeSizeCls} font-bold text-white scale-[1.03] opacity-100 leading-snug`
                          : isLineActive && isLyricGap
                          ? `${inactiveSizeCls} font-semibold text-white/45 scale-[0.98] leading-snug`
                          : distance === 1
                          ? `${inactiveSizeCls} font-medium text-white/42 scale-[0.985] hover:text-white/85`
                          : distance === 2
                          ? `${inactiveSizeCls} font-medium text-white/24 scale-[0.97] hover:text-white/85`
                          : `${inactiveSizeCls} font-medium text-white/14 scale-[0.96] hover:text-white/85`;

                        return (
                          <button
                            key={`${line.time}_${idx}`}
                            ref={(el) => {
                              lyricLineRefs.current[idx] = el;
                              if (el && isLineActive && needsInstantJumpRef.current) {
                                requestAnimationFrame(() => {
                                  if (needsInstantJumpRef.current) {
                                    scrollToActiveLyric('auto');
                                    needsInstantJumpRef.current = false;
                                  }
                                });
                              }
                            }}
                            type="button"
                            onClick={() => {
                              userScrollingUntilRef.current = 0;
                              vocalOnsetLockedRef.current = idx > 0;
                              onSeek(Math.max(0, line.time));
                            }}
                            style={{ transition: 'all 300ms ease-out' }}
                            className={`block w-full text-left transition-all duration-300 ease-out origin-left cursor-pointer active:scale-[0.98] ${dofCls}`}
                          >
                            {meta && meta.words.length > 0 ? (
                              <span
                                className={`block leading-snug transition-opacity duration-300 ease-out ${
                                  isLineActive && isLyricGap ? 'opacity-45' : 'opacity-100'
                                }`}
                              >
                                {meta.tokens.map((tok, tIdx) => {
                                  if (tok.trim().length === 0) {
                                    return <span key={tIdx}>{tok}</span>;
                                  }
                                  const wIdx = wordSlotCounter++;
                                  return (
                                    <span
                                      key={tIdx}
                                      ref={(el) => {
                                        if (!lineWordSpanRefs.current[idx]) {
                                          lineWordSpanRefs.current[idx] = [];
                                        }
                                        lineWordSpanRefs.current[idx][wIdx] = el;
                                      }}
                                      className="inline-block"
                                      style={{
                                        ['--p' as string]: '0%',
                                        ['--word-rest' as string]:
                                          isLineActive && isLyricGap
                                            ? 'rgba(255,255,255,0.45)'
                                            : 'rgba(255,255,255,0.34)',
                                        transition: 'filter 300ms ease-out',
                                        backgroundImage:
                                          'linear-gradient(90deg, #ffffff calc(var(--p, 0%) * 1.12 - 12%), var(--word-rest, rgba(255,255,255,0.34)) calc(var(--p, 0%) * 1.12))',
                                        WebkitBackgroundClip: 'text',
                                        backgroundClip: 'text',
                                        color: 'transparent',
                                        WebkitTextFillColor: 'transparent',
                                      }}
                                    >
                                      {tok}
                                    </span>
                                  );
                                })}
                              </span>
                            ) : (
                              <span
                                ref={(el) => {
                                  lineWholeSpanRefs.current[idx] = el;
                                }}
                                className="block leading-snug transition-colors duration-300"
                              >
                                {line.text}
                              </span>
                            )}
                            {trText && (
                              <span
                                className={`block ${trSizeCls} text-white/60 italic mt-0.5 leading-snug font-normal`}
                              >
                                {trText}
                              </span>
                            )}
                          </button>
                        );
                      })}
                        </motion.div>
                      ) : plainLinesArray.length > 0 ? (
                        <motion.div
                          key={`${track.id}_plain`}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="space-y-3.5 py-6"
                        >
                      {plainLinesArray.map((lineText, idx) => {
                        const cleanLine = lineText.trim();
                        if (!cleanLine) return <div key={idx} className="h-2" />;
                        const trText =
                          translateIdEnabled &&
                          translationData?.sourceLang !== 'id' &&
                          translationData?.lines[idx]
                            ? translationData.lines[idx]
                            : '';
                        const plainSizeCls =
                          lyricsTextSize === 'small'
                            ? 'text-sm'
                            : lyricsTextSize === 'large'
                            ? 'text-lg'
                            : 'text-base';
                        const trSizeCls =
                          lyricsTextSize === 'small'
                            ? 'text-xs'
                            : lyricsTextSize === 'large'
                            ? 'text-[15px]'
                            : 'text-sm';
                        return (
                          <div key={idx} className="text-left">
                            <p className={`${plainSizeCls} leading-relaxed text-white/88 font-normal`}>
                              {cleanLine}
                            </p>
                            {trText && (
                              <p className={`${trSizeCls} text-white/60 italic mt-0.5 leading-snug`}>
                                {trText}
                              </p>
                            )}
                          </div>
                        );
                      })}
                        </motion.div>
                      ) : (
                        <motion.div
                          key={`${track.id}_empty`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full flex flex-col items-center justify-center text-center px-4 gap-2.5 text-white/55"
                        >
                          <Mic2 size={26} className="opacity-45" />
                          <p className="text-sm font-medium text-white/75">
                            {lyricsData?.instrumental
                              ? 'Track instrumental tanpa lirik'
                              : 'Lirik belum tersedia untuk lagu ini'}
                          </p>
                          <p className="text-xs text-white/45">
                            Ketuk ikon mikrofon di atas untuk kembali ke sampul album
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              </div>

              <div
                aria-hidden={lyricsOpen}
                style={{
                  opacity: lyricsOpen ? 0 : 1,
                  visibility: lyricsOpen ? 'hidden' : 'visible',
                  pointerEvents: lyricsOpen ? 'none' : 'auto',
                }}
                className="w-full h-full space-y-2 flex flex-col items-center justify-center transition-[opacity,visibility] duration-200 ease-out"
              >
                <div
                  onMouseMove={handleMouseMove}
                  onMouseLeave={handleMouseLeave}
                  className="relative w-full max-w-[244px] sm:max-w-[288px] aspect-square rounded-3xl overflow-hidden ring-1 ring-white/20 transition-transform duration-200 cursor-pointer perspective-1000"
                  style={{
                    transform: `perspective(800px) rotateX(${tiltStyle.rotateX}deg) rotateY(${tiltStyle.rotateY}deg) scale(${coverScale})`,
                    boxShadow: `0 18px 40px -12px ${glowColor}55`,
                  }}
                >
                  <AnimatePresence mode="popLayout" custom={transitionDirection}>
                    <motion.div
                      key={track.id}
                      custom={transitionDirection}
                      variants={COVER_SLIDE_VARIANTS}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{
                        x: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                        scale: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
                      }}
                      className="w-full h-full"
                    >
                      <TrackArtwork
                        src={track.artworkUrl}
                        alt={track.title}
                        className="w-full h-full object-cover"
                        iconSize={52}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {/* Silk light shimmer sweep across album cover during buffering */}
                  {isLoading && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 overflow-hidden bg-black/15"
                    >
                      <div
                        className="animate-shimmer absolute inset-y-0 left-0 w-[68%]"
                        style={{
                          background:
                            'linear-gradient(110deg, transparent 15%, rgba(255,255,255,0.16) 45%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0.16) 55%, transparent 85%)',
                        }}
                      />
                    </div>
                  )}
                </div>

                <SmoothLiquidAuroraWave
                  trackId={track.id}
                  isPlaying={isPlaying}
                  isLoading={isLoading}
                  paused={lyricsOpen || (!isPlaying && !isLoading)}
                  effect={effect}
                  glowColor={glowColor}
                />
              </div>
        </div>

        {/* Title, Artist, Active TWS 8D Toggle, Like & Progress Scrubber */}
        <div className="space-y-3 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-[#F4F4F5] truncate">
                {track.title}
              </h2>
              <p className="text-sm text-[#A1A1AA] truncate mt-0.5">{track.artist}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {deviceStatus.twsConnected && (
                <button
                  type="button"
                  onClick={onToggleEightD}
                  aria-pressed={deviceStatus.eightDActive}
                  aria-label={deviceStatus.eightDActive ? 'Matikan 8D Audio' : 'Nyalakan 8D Audio'}
                  className={`min-h-[40px] px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold border transition-all active:scale-95 ${
                    deviceStatus.eightDActive
                      ? 'bg-white text-black border-white shadow-[0_0_18px_rgba(255,255,255,0.3)]'
                      : 'bg-white/10 text-[#F4F4F5] border-white/15 hover:bg-white/16'
                  }`}
                >
                  <Headphones size={14} aria-hidden="true" />
                  <span className="whitespace-nowrap">8D Audio</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleLike(track)}
                aria-label={isLiked ? 'Hapus dari Lagu Disukai' : 'Sukai lagu ini'}
                className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-[0.96] shadow-sm ${
                  isLiked
                    ? 'text-rose-400 bg-rose-500/20 border border-rose-500/30'
                    : 'text-[#A1A1AA] bg-white/8 border border-white/10 hover:text-[#F4F4F5]'
                }`}
              >
                <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Isolated Elastic Timeline Scrubber subscribed directly to progress ticks */}
          <FullPlayerScrubber
            trackId={track.id}
            fallbackDuration={safeDuration}
            initialCurrentTime={currentTime}
            onSeek={onSeek}
          />
        </div>

        {/* Playback Controls with Repeat (Off / All / One) & Sleep Timer Quick Access */}
        <div className="grid grid-cols-5 items-center justify-items-center max-w-[330px] w-full mx-auto shrink-0">
          <button
            type="button"
            onClick={onCycleRepeat}
            aria-label={
              repeatMode === 'one'
                ? 'Mode Repeat One aktif, ketuk untuk matikan'
                : repeatMode === 'all'
                ? 'Mode Repeat All aktif, ketuk untuk Repeat One'
                : 'Mode Repeat mati, ketuk untuk Repeat All'
            }
            className={`relative min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-95 ${
              repeatMode === 'off'
                ? 'text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10'
                : 'text-[#F4F4F5] bg-white/12 border border-white/18 shadow-sm'
            }`}
          >
            {repeatMode === 'one' ? <Repeat1 size={20} /> : <Repeat size={20} />}
            {repeatMode === 'all' && (
              <span
                className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#F4F4F5]"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Lagu sebelumnya"
            className="min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all"
          >
            <SkipBack size={26} />
          </button>

          <div className="relative flex items-center justify-center">
            {isLoading && (
              <>
                <span
                  aria-hidden="true"
                  className="sonar-ring-1 pointer-events-none absolute w-18 h-18 rounded-full border-2"
                  style={{
                    borderColor: glowColor,
                    boxShadow: `0 0 22px ${glowColor}88`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="sonar-ring-2 pointer-events-none absolute w-18 h-18 rounded-full border"
                  style={{
                    borderColor: 'rgba(255,255,255,0.65)',
                    boxShadow: `0 0 16px ${glowColor}66`,
                  }}
                />
              </>
            )}

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isLoading ? 'Menyiapkan audio' : isPlaying ? 'Jeda lagu' : 'Putar lagu'}
              className="relative z-10 w-18 h-18 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center hover:bg-white active:scale-95 transition-all"
              style={{
                boxShadow: `0 0 38px ${glowColor}70, 0 10px 30px rgba(0, 0, 0, 0.55)`,
              }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-1.5" aria-hidden="true">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot"
                    style={{ animationDelay: '0ms' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0A0A0C] micro-wave-dot"
                    style={{ animationDelay: '300ms' }}
                  />
                </span>
              ) : isPlaying ? (
                <Pause size={28} />
              ) : (
                <Play size={28} className="ml-1" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onNext}
            aria-label="Lagu berikutnya"
            className="min-w-[48px] min-h-[48px] rounded-full flex items-center justify-center text-[#F4F4F5] hover:bg-white/10 active:scale-95 transition-all"
          >
            <SkipForward size={26} />
          </button>

          <button
            type="button"
            onClick={() => onOpenSettings('sleep')}
            aria-label={sleepTimerLabel ? `Timer tidur aktif (${sleepTimerLabel})` : 'Buka timer tidur'}
            className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all active:scale-95 ${
              sleepTimerLabel
                ? 'text-[#F4F4F5] bg-white/12 border border-white/18 shadow-sm'
                : 'text-[#71717A] hover:text-[#F4F4F5] hover:bg-white/10'
            }`}
          >
            <Moon size={19} />
          </button>
        </div>

        {/* Auto-DJ Mix Lagu & Putar Reff Saja (Smart Hook) Obsidian Strip */}
        <div className="grid grid-cols-2 gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoDjMix}
            aria-pressed={autoDjMixActive}
            className={`min-h-[42px] px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] ${
              autoDjMixActive
                ? 'bg-[#F4F4F5] text-[#0A0A0C] border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                : 'bg-white/[0.04] text-[#E4E4E7] border-white/10 hover:bg-white/[0.09]'
            }`}
          >
            <Disc3
              size={14}
              className={autoDjMixActive && isPlaying ? 'animate-spin' : ''}
              style={autoDjMixActive && isPlaying ? { animationDuration: '4s' } : undefined}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap">
              {autoDjMixActive ? 'Mix Lagu · Aktif' : 'Mix Lagu'}
            </span>
          </button>

          <SmartHookButton
            smartHookActive={smartHookActive}
            initialRemainingSec={smartHookRemainingSec}
            onToggleSmartHook={onToggleSmartHook}
          />
        </div>

        {/* Clean 2x2 Segmented Effect Selector */}
        <div className="space-y-2 shrink-0 pb-2" role="group" aria-label="Pilihan efek suara">
          <div className="grid grid-cols-2 gap-1.5 bg-white/[0.04] border border-white/10 rounded-2xl p-1.5">
            {EFFECT_CARDS.map((card) => {
              const active = effect === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectEffect(card.id)}
                  className={`h-11 rounded-xl px-3 flex items-center justify-center text-xs sm:text-[13px] tracking-tight transition-all duration-200 active:scale-[0.98] ${
                    active
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.04] font-medium'
                  }`}
                >
                  <span className="whitespace-nowrap">{card.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-[#A1A1AA] tracking-tight">
            {EFFECT_CARDS.find((p) => p.id === effect)?.caption}
          </p>
        </div>
      </div>
    </motion.div>
  );
});
