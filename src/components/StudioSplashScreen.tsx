import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const SPLASH_SEEN_SESSION_KEY = 'sounway_splash_seen_v1';
export const STUDIO_SPLASH_DURATION_MS = 1500;

const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

const WAVE_BARS = [
  { restHeight: 16, peakHeight: 28, delay: 0.04 },
  { restHeight: 28, peakHeight: 42, delay: 0.09 },
  { restHeight: 40, peakHeight: 54, delay: 0 },
  { restHeight: 28, peakHeight: 42, delay: 0.09 },
  { restHeight: 16, peakHeight: 28, delay: 0.04 },
];

export function shouldShowStudioSplashThisSession(): boolean {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    return sessionStorage.getItem(SPLASH_SEEN_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

export function markStudioSplashSeenThisSession(): void {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SPLASH_SEEN_SESSION_KEY, '1');
    }
  } catch {
    // ignore private storage restrictions
  }
}

interface StudioSplashScreenProps {
  onComplete: () => void;
}

export function StudioSplashScreen({ onComplete }: StudioSplashScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'pulse' | 'wordmark' | 'exiting'>('pulse');

  useEffect(() => {
    markStudioSplashSeenThisSession();

    if (prefersReducedMotion) {
      setPhase('wordmark');
      const exitTimer = window.setTimeout(() => setPhase('exiting'), 420);
      const doneTimer = window.setTimeout(() => onComplete(), 650);
      return () => {
        window.clearTimeout(exitTimer);
        window.clearTimeout(doneTimer);
      };
    }

    const wordmarkTimer = window.setTimeout(() => setPhase('wordmark'), 520);
    const exitTimer = window.setTimeout(() => setPhase('exiting'), 1230);
    const doneTimer = window.setTimeout(() => onComplete(), STUDIO_SPLASH_DURATION_MS);

    return () => {
      window.clearTimeout(wordmarkTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  const isWordmarkVisible = phase === 'wordmark' || phase === 'exiting';

  return (
    <motion.div
      aria-label="Sounway Studio Splash"
      role="presentation"
      initial={{ opacity: 1 }}
      animate={{
        opacity: phase === 'exiting' ? 0 : 1,
        scale: phase === 'exiting' ? 1.015 : 1,
      }}
      transition={{ duration: 0.28, ease: STUDIO_EASE }}
      className={`fixed inset-0 z-[100] bg-[#0A0A0C] flex items-center justify-center overflow-hidden select-none ${
        phase === 'exiting' ? 'pointer-events-none' : ''
      }`}
    >
      {/* Warm Obsidian Studio Ambient Radial Glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.25, scale: 0.72 }}
        animate={{
          opacity: phase === 'exiting' ? 0 : isWordmarkVisible ? 0.9 : 0.75,
          scale: phase === 'exiting' ? 1.28 : isWordmarkVisible ? 1.12 : 0.96,
        }}
        transition={{ duration: 1.25, ease: STUDIO_EASE }}
        className="absolute w-[34rem] h-[34rem] max-w-[92vw] max-h-[92vw] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(250,247,240,0.13) 0%, rgba(244,240,232,0.045) 38%, rgba(10,10,12,0) 70%)',
        }}
      />

      {/* Organic Acoustic Pulse -> Wordmark Lockup */}
      <div className="relative flex items-center justify-center w-full px-6">
        {/* Acoustic Soundwave Mark: pulses once organically then dissolves into typography */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.9, scale: 0.92 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0, scale: 0.9 }
              : isWordmarkVisible
              ? { opacity: 0, scale: 0.82, filter: 'blur(6px)' }
              : { opacity: 1, scale: 1.06, filter: 'blur(0px)' }
          }
          transition={{ duration: 0.54, ease: STUDIO_EASE }}
          className="absolute flex items-center justify-center gap-2 will-change-transform"
        >
          {WAVE_BARS.map((bar, idx) => (
            <motion.span
              key={idx}
              initial={{ scaleY: 0.55, opacity: 0.7 }}
              animate={
                prefersReducedMotion
                  ? { scaleY: 1, opacity: 0.9 }
                  : { scaleY: [0.55, bar.peakHeight / bar.restHeight, 0.78], opacity: [0.75, 1, 0.85] }
              }
              transition={{
                duration: 0.62,
                delay: bar.delay,
                ease: STUDIO_EASE,
              }}
              style={{ height: `${bar.restHeight}px` }}
              className="w-[3px] rounded-full bg-[#FAF8F4] origin-center will-change-transform"
            />
          ))}
        </motion.div>

        {/* Sounway Wordmark with Smoothly Tightening Letter-Spacing */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1, letterSpacing: '-0.025em', scale: 1 }
              : { opacity: 0, letterSpacing: '0.24em', scale: 0.96, filter: 'blur(4px)' }
          }
          animate={
            isWordmarkVisible
              ? {
                  opacity: phase === 'exiting' ? 0 : 1,
                  letterSpacing: '-0.025em',
                  scale: 1,
                  filter: 'blur(0px)',
                }
              : { opacity: 0, letterSpacing: '0.24em', scale: 0.96, filter: 'blur(4px)' }
          }
          transition={{ duration: 0.68, ease: STUDIO_EASE }}
          className="text-center will-change-transform"
        >
          <span
            className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF8F4] tracking-[inherit] whitespace-nowrap"
            style={{ textShadow: '0 0 28px rgba(250, 248, 244, 0.14)' }}
          >
            Sounway
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
