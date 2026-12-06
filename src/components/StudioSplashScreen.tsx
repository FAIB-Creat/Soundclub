import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const SPLASH_SEEN_SESSION_KEY = 'soundway_splash_seen_v1';
export const STUDIO_SPLASH_DURATION_MS = 1500;

const STUDIO_EASE = [0.22, 1, 0.36, 1] as const;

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
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    markStudioSplashSeenThisSession();

    if (prefersReducedMotion) {
      const exitTimer = window.setTimeout(() => setIsExiting(true), 420);
      const doneTimer = window.setTimeout(() => onComplete(), 700);
      return () => {
        window.clearTimeout(exitTimer);
        window.clearTimeout(doneTimer);
      };
    }

    const exitTimer = window.setTimeout(() => setIsExiting(true), 1140);
    const doneTimer = window.setTimeout(() => onComplete(), STUDIO_SPLASH_DURATION_MS);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete, prefersReducedMotion]);

  return (
    <motion.div
      aria-label="Soundway Studio Splash"
      role="presentation"
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.36, ease: STUDIO_EASE }}
      className={`fixed inset-0 z-[100] bg-[#0A0A0C] flex items-center justify-center overflow-hidden select-none will-change-[opacity] ${
        isExiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Warm Obsidian Studio Ambient Radial Glow */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.2, scale: 0.78 }}
        animate={{
          opacity: isExiting ? 0 : 0.88,
          scale: isExiting ? 1.24 : 1.04,
        }}
        transition={{ duration: 1.15, ease: STUDIO_EASE }}
        className="absolute w-[30rem] h-[30rem] max-w-[90vw] max-h-[90vw] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(244,244,245,0.11) 0%, rgba(161,161,170,0.04) 40%, rgba(10,10,12,0) 70%)',
        }}
      />

      {/* Centered Soundway Brand Mark + Ambient Soundwave Pulse + Fade-Up Wordmark */}
      <div className="relative flex flex-col items-center justify-center px-6">
        <div className="relative flex items-center justify-center w-36 h-36">
          {/* Minimalist Ambient Soundwave Pulse Rings Behind Logo */}
          {!prefersReducedMotion && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.72 }}
                animate={{
                  opacity: isExiting ? 0 : [0, 0.42, 0],
                  scale: [0.76, 1.55],
                }}
                transition={{
                  duration: 1.18,
                  delay: 0.12,
                  ease: STUDIO_EASE,
                }}
                className="absolute w-24 h-24 rounded-[32px] border border-[#F4F4F5]/20 will-change-transform"
              />
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.78 }}
                animate={{
                  opacity: isExiting ? 0 : [0, 0.28, 0],
                  scale: [0.84, 1.82],
                }}
                transition={{
                  duration: 1.26,
                  delay: 0.28,
                  ease: STUDIO_EASE,
                }}
                className="absolute w-24 h-24 rounded-[34px] border border-[#A1A1AA]/20 will-change-transform"
              />
            </>
          )}

          {/* Official Soundway Logo with Smooth Spring Scale-In */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.76 }
            }
            animate={
              isExiting
                ? { opacity: 0, scale: 1.03 }
                : { opacity: 1, scale: 1 }
            }
            transition={
              prefersReducedMotion || isExiting
                ? { duration: 0.32, ease: STUDIO_EASE }
                : {
                    type: 'spring',
                    stiffness: 250,
                    damping: 22,
                    mass: 0.9,
                  }
            }
            className="relative z-10 w-24 h-24 rounded-[26px] overflow-hidden border border-white/[0.08] bg-[#0A0A0C] shadow-[0_18px_48px_rgba(0,0,0,0.72)] will-change-transform"
          >
            <img
              src="/logo.png"
              alt="Soundway"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </motion.div>
        </div>

        {/* Clean Soundway Typography with Soft Fade-Up */}
        <motion.div
          initial={
            prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 12 }
          }
          animate={
            isExiting
              ? { opacity: 0, y: -4 }
              : { opacity: 1, y: 0 }
          }
          transition={{
            duration: isExiting ? 0.28 : 0.56,
            delay: prefersReducedMotion || isExiting ? 0 : 0.22,
            ease: STUDIO_EASE,
          }}
          className="mt-4 text-center will-change-transform"
        >
          <span className="font-display text-[26px] sm:text-3xl font-semibold tracking-[-0.025em] text-[#F4F4F5] whitespace-nowrap">
            Soundway
          </span>
        </motion.div>
      </div>
    </motion.div>
  );
}
