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
      const { level, hasLiveAudioData } = soundclubEngine.getLowBassLevel();
      const target = hasLiveAudioData ? level : 0.14;
      smoothedBass += (target - smoothedBass) * 0.18;
      const scale = 1 + smoothedBass * 0.085;
      const translateY = smoothedBass * -6;
      el.style.transform = `scale(${scale.toFixed(4)}) translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isLoading]);

  const meshStyle: CSSProperties = {
    filter: 'blur(80px)',
    opacity: 0.22,
    transition:
      'background 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms cubic-bezier(0.22, 1, 0.36, 1)',
    background: `radial-gradient(circle at 26% 24%, ${glowColor} 0%, transparent 52%), radial-gradient(circle at 76% 32%, ${glowColor}CC 0%, transparent 48%), radial-gradient(circle at 52% 68%, ${glowColor}99 0%, transparent 56%)`,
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
          className="absolute -inset-24 will-change-transform origin-center"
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
        className="absolute -inset-x-16 -top-24 h-[420px] will-change-transform origin-top"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0C]/35 to-[#0A0A0C]" />
    </div>
  );
}
