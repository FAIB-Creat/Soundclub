import { useEffect, useRef, type CSSProperties } from 'react';
import { soundclubEngine } from '../audio/soundclubEngine';

interface AmbientMeshGlowProps {
  glowColor: string;
  isPlaying: boolean;
  isLoading?: boolean;
  variant?: 'hero' | 'fullscreen';
}

export function AmbientMeshGlow({
  glowColor,
  isPlaying,
  isLoading = false,
  variant = 'hero',
}: AmbientMeshGlowProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!isPlaying || isLoading || reducedMotion) {
      el.style.transform = 'scale(1) translate3d(0, 0, 0)';
      return;
    }

    let rafId = 0;
    let smoothedBass = 0;

    const tick = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const { level, hasLiveAudioData } = soundclubEngine.getLowBassLevel();
      const target = hasLiveAudioData ? level : 0.14;
      smoothedBass += (target - smoothedBass) * 0.18;
      const scale = 1 + smoothedBass * 0.085;
      const translateY = smoothedBass * -6;
      el.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isPlaying, isLoading]);

  const activeAnimating = isPlaying && !isLoading;

  const meshStyle: CSSProperties = {
    opacity: 0.34,
    transition:
      'background 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms cubic-bezier(0.22, 1, 0.36, 1)',
    background: `radial-gradient(circle at 26% 24%, ${glowColor}55 0%, ${glowColor}1A 34%, transparent 62%), radial-gradient(circle at 76% 32%, ${glowColor}45 0%, ${glowColor}14 32%, transparent 58%), radial-gradient(circle at 52% 68%, ${glowColor}38 0%, transparent 62%)`,
  };

  if (variant === 'fullscreen') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          ref={containerRef}
          style={meshStyle}
          className={`absolute -inset-24 origin-center ${
            activeAnimating ? 'will-change-transform' : ''
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-[#0A0A0C]/55 to-[#0A0A0C]/95" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 h-[420px] overflow-hidden"
    >
      <div
        ref={containerRef}
        style={meshStyle}
        className={`absolute -inset-x-16 -top-24 h-[420px] origin-top ${
          activeAnimating ? 'will-change-transform' : ''
        }`}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0C]/35 to-[#0A0A0C]" />
    </div>
  );
}
