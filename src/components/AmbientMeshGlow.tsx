import { type CSSProperties } from 'react';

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
  const activeAnimating = isPlaying && !isLoading;

  const meshStyle: CSSProperties = {
    opacity: activeAnimating ? 0.38 : 0.28,
    transform: activeAnimating
      ? 'scale(1.03) translate3d(0, -2px, 0)'
      : 'scale(1) translate3d(0, 0, 0)',
    transition:
      'background 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 450ms cubic-bezier(0.22, 1, 0.36, 1), transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
    background: `radial-gradient(circle at 26% 24%, ${glowColor}55 0%, ${glowColor}1A 34%, transparent 62%), radial-gradient(circle at 76% 32%, ${glowColor}45 0%, ${glowColor}14 32%, transparent 58%), radial-gradient(circle at 52% 68%, ${glowColor}38 0%, transparent 62%)`,
  };

  if (variant === 'fullscreen') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          style={meshStyle}
          className="absolute -inset-24 origin-center"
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
        style={meshStyle}
        className="absolute -inset-x-16 -top-24 h-[420px] origin-top"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0C]/35 to-[#0A0A0C]" />
    </div>
  );
}
