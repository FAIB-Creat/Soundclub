import { useEffect, useState } from 'react';
import { Disc3 } from 'lucide-react';

interface TrackArtworkProps {
  src?: string;
  alt: string;
  className?: string;
  iconSize?: number;
}

export function TrackArtwork({
  src,
  alt,
  className = '',
  iconSize = 24,
}: TrackArtworkProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#1C1C22] to-[#111115] flex items-center justify-center text-[#A1A1AA] border border-white/5 ${className}`}
        aria-label={alt}
      >
        <Disc3 size={iconSize} strokeWidth={1.5} className="opacity-70" />
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover bg-[#141418] ${className}`}
    />
  );
}

export function useAdaptiveGlowColor(artworkUrl?: string, fallbackColor = '#71717A'): string {
  const [glowColor, setGlowColor] = useState(fallbackColor);

  useEffect(() => {
    setGlowColor(fallbackColor);
    if (!artworkUrl || typeof window === 'undefined') return;

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let r = 0;
        let g = 0;
        let b = 0;
        let weightSum = 0;
        for (let i = 0; i < data.length; i += 4) {
          const pr = data[i];
          const pg = data[i + 1];
          const pb = data[i + 2];
          const lum = pr + pg + pb;
          if (lum > 50 && lum < 685) {
            const maxC = Math.max(pr, pg, pb);
            const minC = Math.min(pr, pg, pb);
            const satWeight = 1 + ((maxC - minC) / 255) * 3;
            r += pr * satWeight;
            g += pg * satWeight;
            b += pb * satWeight;
            weightSum += satWeight;
          }
        }
        if (weightSum > 0) {
          const toHex = (n: number) =>
            Math.min(235, Math.max(64, Math.round(n))).toString(16).padStart(2, '0');
          const hex = `#${toHex(r / weightSum)}${toHex(g / weightSum)}${toHex(b / weightSum)}`;
          setGlowColor(hex);
        }
      } catch {
        // CORS-tainted canvas falls back cleanly to fallbackColor
      }
    };

    img.src = artworkUrl;
    return () => {
      cancelled = true;
    };
  }, [artworkUrl, fallbackColor]);

  return glowColor;
}
