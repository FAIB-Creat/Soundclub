import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronUp, Disc3, Headphones, Pause, Play, SkipForward } from 'lucide-react';
import { soundclubEngine } from '../audio/soundclubEngine';
import {
  createInitialAutoSyncAnchorState,
  createInitialKaraokeTrackerState,
  stepAutoVocalOnsetAlignment,
  stepKaraokeWordTracker,
} from '../services/karaokeSync';
import {
  buildLineWordTimings,
  computeDurationDeltaOffset,
  evaluateLyricsTimeline,
  filterMandarinLyricLines,
  filterMandarinPlainLyrics,
  getLyricSyncOffsetStorageKey,
  LYRIC_SYNC_OFFSET_EVENT,
  readLyricSyncOffsetSec,
  resolveLineWordSchedules,
  type SyncedLyricLine,
} from '../services/lyricsService';
import type { AudioDeviceStatus, SoundEffectMode, Track } from '../types/music';
import {
  CAPSULE_AUTO_SHRINK_MS,
  shouldDismissCapsuleOnSwipe,
} from '../utils/capsuleDisplay';
import { syncNativeIslandBounds } from '../services/nativePlaybackBridge';
import { TrackArtwork } from './TrackArtwork';

interface DynamicIslandProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isLoading?: boolean;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  glowColor?: string;
  activeLyricText?: string;
  syncedLines?: SyncedLyricLine[];
  matchedLyricDuration?: number;
  trackDuration?: number;
  showActiveLyrics?: boolean;
  onDismissTemporary?: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onToggleEightD: () => void;
}

function FluidSpectrumWaveform({
  isPlaying,
  isLoading,
  effect,
  glowColor,
  barCount = 5,
}: {
  isPlaying: boolean;
  isLoading: boolean;
  effect: SoundEffectMode;
  glowColor: string;
  barCount?: 3 | 5;
}) {
  const barRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const heightsRef = useRef<number[]>([0.28, 0.42, 0.34, 0.46, 0.3]);
  const phaseRef = useRef(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || isLoading || reducedMotion) {
      const idle = barCount === 3 ? [0.34, 0.62, 0.34] : [0.28, 0.46, 0.68, 0.46, 0.28];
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
      if (document.hidden) {
        rafId = 0;
        return;
      }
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
          const centerBias =
            barCount === 3
              ? i === 1
                ? 0.58
                : 0.4
              : i === 2
              ? 0.58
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
  }, [isPlaying, isLoading, effect, barCount]);

  return (
    <span
      className="flex items-center gap-[2.5px] h-4 shrink-0 pl-0.5"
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

export const DynamicIsland = memo(function DynamicIsland({
  currentTrack,
  isPlaying,
  isLoading = false,
  effect,
  deviceStatus,
  glowColor = '#E4E4E7',
  activeLyricText = '',
  syncedLines = [],
  matchedLyricDuration,
  trackDuration = 0,
  showActiveLyrics = false,
  onDismissTemporary,
  onTogglePlay,
  onNext,
  onToggleEightD,
}: DynamicIslandProps) {
  const [expanded, setExpanded] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [twsBannerActive, setTwsBannerActive] = useState(false);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dismissPreview, setDismissPreview] = useState(false);

  const [activeLineIdx, setActiveLineIdx] = useState(-1);
  const [isLineGap, setIsLineGap] = useState(false);
  const [liveCollapsedLyric, setLiveCollapsedLyric] = useState('');

  const compactPillRef = useRef<HTMLDivElement | null>(null);
  const shrinkTimerRef = useRef<number | null>(null);
  const expandedCollapseTimerRef = useRef<number | null>(null);
  const activeWordSpansRef = useRef<Array<HTMLSpanElement | null>>([]);
  const karaokeTrackerRef = useRef(createInitialKaraokeTrackerState());
  const autoSyncAnchorRef = useRef(createInitialAutoSyncAnchorState());
  const vocalOnsetLockedRef = useRef(false);
  const smoothedVocalRef = useRef(0);
  const activeLineIdxRef = useRef(-1);
  const isLineGapRef = useRef(false);
  const syncSweepRef = useRef<(() => void) | null>(null);
  const lyricSyncOffsetRef = useRef<number>(readLyricSyncOffsetSec(currentTrack));

  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastY: number;
    lastTime: number;
    vy: number;
    moved: boolean;
    startedOnButton: boolean;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    vy: 0,
    moved: false,
    startedOnButton: false,
  });

  // Strict original-language lyrics filter (CJK guard blocks Mandarin leak on non-CJK songs)
  const cleanSyncedLines = useMemo(
    () => filterMandarinLyricLines(syncedLines, currentTrack?.title, currentTrack?.artist),
    [syncedLines, currentTrack?.title, currentTrack?.artist]
  );

  useEffect(() => {
    if (!currentTrack || !showActiveLyrics || cleanSyncedLines.length === 0) {
      setLiveCollapsedLyric('');
      return;
    }

    const updateCollapsedLyric = (timeSec: number, durSec: number) => {
      const totalDur = durSec > 20 ? durSec : trackDuration > 20 ? trackDuration : currentTrack.duration;
      const offset = computeDurationDeltaOffset(
        durSec > 20 ? durSec : undefined,
        matchedLyricDuration
      );
      const timeline = evaluateLyricsTimeline(
        cleanSyncedLines,
        Math.max(0, timeSec - offset + lyricSyncOffsetRef.current),
        totalDur
      );
      const next =
        timeline.mode === 'line' && timeline.activeIndex >= 0
          ? cleanSyncedLines[timeline.activeIndex]?.text?.trim() || ''
          : '';
      setLiveCollapsedLyric((prev) => (prev === next ? prev : next));
    };

    const clock = soundclubEngine.getLiveLyricsClock();
    updateCollapsedLyric(clock.time, trackDuration);

    return soundclubEngine.subscribeProgress(({ currentTime, duration }) => {
      updateCollapsedLyric(currentTime, duration);
    });
  }, [
    currentTrack,
    showActiveLyrics,
    cleanSyncedLines,
    matchedLyricDuration,
    trackDuration,
  ]);

  const effectiveCollapsedLyric = liveCollapsedLyric || activeLyricText;

  const cleanFallbackLyric = useMemo(
    () => filterMandarinPlainLyrics(effectiveCollapsedLyric, currentTrack?.title, currentTrack?.artist),
    [effectiveCollapsedLyric, currentTrack?.title, currentTrack?.artist]
  );

  const wordMetaPerLine = useMemo(
    () => cleanSyncedLines.map((line) => buildLineWordTimings(line.text, line.words)),
    [cleanSyncedLines]
  );

  const clearExpandedCollapseTimer = useCallback(() => {
    if (expandedCollapseTimerRef.current !== null) {
      window.clearTimeout(expandedCollapseTimerRef.current);
      expandedCollapseTimerRef.current = null;
    }
  }, []);

  // Expanded card stays open until user taps outside or swipes up (no CAPSULE_EXPANDED_AUTO_COLLAPSE_MS timer)
  const resetExpandedAutoCollapseTimer = useCallback(() => {
    clearExpandedCollapseTimer();
  }, [clearExpandedCollapseTimer]);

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

  // Reset lyrics trackers when track changes
  useEffect(() => {
    karaokeTrackerRef.current = createInitialKaraokeTrackerState();
    autoSyncAnchorRef.current = createInitialAutoSyncAnchorState();
    vocalOnsetLockedRef.current = false;
    smoothedVocalRef.current = 0;
    activeLineIdxRef.current = -1;
    isLineGapRef.current = false;
    lyricSyncOffsetRef.current = readLyricSyncOffsetSec(currentTrack);
    setActiveLineIdx(-1);
    setIsLineGap(false);
    wakeAndResetShrinkTimer();
  }, [currentTrack?.id, currentTrack?.title, currentTrack?.artist, wakeAndResetShrinkTimer]);

  useEffect(() => {
    const targetKey = getLyricSyncOffsetStorageKey(currentTrack);
    const handleOffsetChanged = (event: Event) => {
      const detail = (event as CustomEvent<{ key?: string; offsetSec?: number }>).detail;
      if (!detail || detail.key !== targetKey) return;
      lyricSyncOffsetRef.current = typeof detail.offsetSec === 'number' ? detail.offsetSec : 0;
      syncSweepRef.current?.();
    };
    window.addEventListener(LYRIC_SYNC_OFFSET_EVENT, handleOffsetChanged);
    return () => window.removeEventListener(LYRIC_SYNC_OFFSET_EVENT, handleOffsetChanged);
  }, [currentTrack?.title, currentTrack?.artist]);

  // Manage collapsed auto-shrink (4s) & expanded untouched auto-collapse (5s)
  useEffect(() => {
    if (expanded) {
      setIsCompact(false);
      if (shrinkTimerRef.current !== null) {
        window.clearTimeout(shrinkTimerRef.current);
        shrinkTimerRef.current = null;
      }
      resetExpandedAutoCollapseTimer();
    } else {
      clearExpandedCollapseTimer();
      scheduleAutoShrink();
    }
  }, [expanded, scheduleAutoShrink, resetExpandedAutoCollapseTimer, clearExpandedCollapseTimer]);

  useEffect(() => {
    return () => {
      if (shrinkTimerRef.current !== null) {
        window.clearTimeout(shrinkTimerRef.current);
      }
      clearExpandedCollapseTimer();
    };
  }, [clearExpandedCollapseTimer]);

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

  // 60fps Hardware-Clock Calibrated & Vocal-Band Synced 2-Line Live Lyrics Stage inside Expanded Island
  useEffect(() => {
    if (!expanded || !currentTrack || cleanSyncedLines.length === 0) {
      syncSweepRef.current = null;
      return;
    }

    let rafId = 0;
    let anchorRawTime = -1;
    let anchorPerfAt = performance.now();
    let lastFramePerfAt = anchorPerfAt;
    let lastDirectRawTime = -1;
    let lastLiveTime = 0;

    const resetWordSpans = () => {
      const spans = activeWordSpansRef.current;
      for (let i = 0; i < spans.length; i++) {
        const s = spans[i];
        if (!s) continue;
        s.style.setProperty('--p', '0%');
        s.style.filter = '';
      }
    };

    const runFrame = () => {
      const audioEl = soundclubEngine.getActiveAudioElement();
      const clock = soundclubEngine.getLiveLyricsClock();
      const now = performance.now();
      const frameDtSec = Math.max(0.001, Math.min(0.08, (now - lastFramePerfAt) / 1000));
      lastFramePerfAt = now;

      const frozen = !clock.isPlaying || clock.isBuffering;
      const directRawTime = clock.time;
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
        audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 20
          ? audioEl.duration
          : 0;
      const measuredEngineDur = audioDur || (trackDuration > 20 ? trackDuration : 0);
      const totalDur = measuredEngineDur || currentTrack.duration;
      const durationOffset = computeDurationDeltaOffset(
        measuredEngineDur,
        matchedLyricDuration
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
        cleanSyncedLines[0]?.words?.[0]?.startTime ?? cleanSyncedLines[0].time;
      if (autoSyncAnchorRef.current.trackKey !== currentTrack.id) {
        autoSyncAnchorRef.current = createInitialAutoSyncAnchorState(
          currentTrack.id,
          firstWordStartSec
        );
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

      if (calibratedTime < Math.max(0.35, cleanSyncedLines[0].time - 0.25)) {
        vocalOnsetLockedRef.current = false;
      } else if (
        !vocalMetrics.hasLiveAudioData ||
        (vocalMetrics.isVocalActive &&
          calibratedTime >= Math.max(0, cleanSyncedLines[0].time - 0.8)) ||
        calibratedTime >= cleanSyncedLines[0].time + 0.45
      ) {
        vocalOnsetLockedRef.current = true;
      }

      const sustainThreshold = Math.max(0.055, vocalMetrics.ambientFloor * 1.12);
      const isVocalHoldingNote =
        !frozen &&
        vocalMetrics.hasLiveAudioData &&
        (vocalMetrics.isVocalActive ||
          vocalMetrics.energy > sustainThreshold ||
          vocalMetrics.sustainedIntensity > 0.06);

      const timeline = evaluateLyricsTimeline(cleanSyncedLines, calibratedTime, totalDur, {
        hasLiveVocalData: vocalMetrics.hasLiveAudioData,
        isVocalActive: vocalMetrics.isVocalActive,
        isVocalSustaining: isVocalHoldingNote,
        vocalEnergy: vocalMetrics.energy,
        sustainThreshold,
        vocalOnsetLocked: vocalOnsetLockedRef.current,
        inInterlude: isLineGapRef.current,
      });

      if (timeline.activeIndex !== activeLineIdxRef.current) {
        activeLineIdxRef.current = timeline.activeIndex;
        setActiveLineIdx(timeline.activeIndex);
        resetWordSpans();
      }

      const nextIsGap = timeline.mode !== 'line';
      if (nextIsGap !== isLineGapRef.current) {
        isLineGapRef.current = nextIsGap;
        setIsLineGap(nextIsGap);
      }

      const meta =
        timeline.activeIndex >= 0 ? wordMetaPerLine[timeline.activeIndex] : undefined;
      if (meta && meta.words.length > 0 && timeline.mode === 'line') {
        const activeLine = cleanSyncedLines[timeline.activeIndex];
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

        const spans = activeWordSpansRef.current;
        const env = frozen ? 0 : smoothedVocalRef.current;
        const wordCount = stepRes.wordProgresses.length;
        for (let wPos = 0; wPos < wordCount; wPos++) {
          const span = spans[wPos];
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
              (isLastWordHold ? 7 : 4) + env * 10 + stepRes.sustainGlow * 6
            );
            span.style.filter = `brightness(${(
              (isLastWordHold ? 1.12 : 1.06) +
              env * 0.22 +
              stepRes.sustainGlow * 0.14
            ).toFixed(2)}) drop-shadow(0 0 ${glowRadius}px ${glowColorStr})`;
          } else {
            span.style.filter = '';
          }
        }
      } else if (timeline.mode !== 'line') {
        const spans = activeWordSpansRef.current;
        for (let i = 0; i < spans.length; i++) {
          if (spans[i]) spans[i]!.style.filter = '';
        }
      }
    };

    syncSweepRef.current = runFrame;
    const tick = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      runFrame();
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
      syncSweepRef.current = null;
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    expanded,
    currentTrack,
    cleanSyncedLines,
    wordMetaPerLine,
    matchedLyricDuration,
    trackDuration,
  ]);

  useLayoutEffect(() => {
    if (!expanded) return;
    syncSweepRef.current?.();
  }, [expanded, activeLineIdx, isLineGap, cleanSyncedLines]);

  // Measure the compact in-app Dynamic Island pill and mirror exact dimensions 1:1 to Android overlay
  useLayoutEffect(() => {
    if (expanded || !currentTrack) return;
    const el = compactPillRef.current;
    if (!el) return;

    const pushBounds = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 120 && rect.height >= 26) {
        const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
        syncNativeIslandBounds({
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height,
          topPx: Math.round(rect.top * dpr),
          widthPx: Math.round(rect.width * dpr),
          heightPx: Math.round(rect.height * dpr),
        });
      }
    };

    pushBounds();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => pushBounds());
      ro.observe(el);
    }
    return () => {
      ro?.disconnect();
    };
  }, [expanded, isCompact, currentTrack?.id]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement | null;
    const startedOnButton = Boolean(targetEl?.closest('button'));

    if (expanded) {
      resetExpandedAutoCollapseTimer();
    }

    if (startedOnButton && expanded) {
      return;
    }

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
      startedOnButton,
    };

    if (!expanded && shrinkTimerRef.current !== null) {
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

    const dy = e.clientY - st.startY;
    const dx = e.clientX - st.startX;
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
      // Center-locked: only track upward/slight vertical swipe, never drift sideways
      const clampedDy = Math.max(-72, Math.min(18, dy));
      setDragOffsetY(clampedDy);
      setDismissPreview(shouldDismissCapsuleOnSwipe(dy, st.vy, 'top-center'));
    }
  };

  const finishPointerInteraction = (
    e: React.PointerEvent<HTMLDivElement>,
    cancelled = false
  ) => {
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

    const dy = e.clientY - st.startY;
    const wasMoved = st.moved;
    const vy = st.vy;

    setIsDragging(false);
    setDragOffsetY(0);
    setDismissPreview(false);

    if (cancelled) {
      if (expanded) resetExpandedAutoCollapseTimer();
      else scheduleAutoShrink();
      return;
    }

    if (!wasMoved) {
      if (!expanded) {
        setIsCompact(false);
        setExpanded(true);
      } else {
        resetExpandedAutoCollapseTimer();
      }
      return;
    }

    if (shouldDismissCapsuleOnSwipe(dy, vy, 'top-center')) {
      if (expanded) {
        setExpanded(false);
      } else if (onDismissTemporary) {
        onDismissTemporary();
      }
      return;
    }

    if (expanded) {
      resetExpandedAutoCollapseTimer();
    } else {
      wakeAndResetShrinkTimer();
    }
  };

  const primaryLineIndex =
    activeLineIdx >= 0
      ? isLineGap
        ? Math.min(cleanSyncedLines.length - 1, activeLineIdx + 1)
        : activeLineIdx
      : 0;
  const secondaryLineIndex =
    cleanSyncedLines.length > primaryLineIndex + 1 ? primaryLineIndex + 1 : -1;

  const primaryLine =
    cleanSyncedLines.length > 0 ? cleanSyncedLines[primaryLineIndex] : undefined;
  const secondaryLine =
    secondaryLineIndex >= 0 ? cleanSyncedLines[secondaryLineIndex] : undefined;
  const primaryMeta =
    cleanSyncedLines.length > 0 ? wordMetaPerLine[primaryLineIndex] : undefined;

  const hasLiveLyricPreview =
    Boolean(showActiveLyrics) &&
    Boolean(cleanFallbackLyric.trim()) &&
    Boolean(currentTrack) &&
    !twsBannerActive;

  const activeDeviceSummary = deviceStatus.twsConnected
    ? `${deviceStatus.deviceLabel || 'TWS Terhubung'} · 8D Ready`
    : 'Speaker Perangkat';

  if (!currentTrack) {
    return null;
  }

  return (
    <>
      {/* Tap outside expanded Dynamic Island to collapse back smoothly */}
      {expanded && (
        <button
          type="button"
          aria-label="Ketuk area luar untuk menutup Dynamic Island"
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-[45] bg-black/30 cursor-default"
        />
      )}

      {/* Center-Locked Top Dynamic Island Container (cleanly below status bar) */}
      <div className="fixed top-[6px] left-1/2 -translate-x-1/2 z-50 flex justify-center w-[calc(100vw-24px)] max-w-[392px] pointer-events-none">
        <motion.div
          ref={!expanded ? compactPillRef : undefined}
          layout={!isDragging}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishPointerInteraction(e, false)}
          onPointerCancel={(e) => finishPointerInteraction(e, true)}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'top center',
            backgroundColor: expanded ? 'rgba(18, 18, 21, 0.95)' : '#0B0B0E',
            transform: isDragging
              ? `translate3d(0px, ${dragOffsetY}px, 0) scale(${dismissPreview ? 0.94 : 1.01})`
              : undefined,
            opacity: dismissPreview ? 0.55 : 1,
            touchAction: 'none',
            borderColor: expanded
              ? currentTrack
                ? `${glowColor}38`
                : 'rgba(255, 255, 255, 0.14)'
              : 'rgba(255, 255, 255, 0.15)',
            boxShadow: '0 10px 24px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
          className={`pointer-events-auto border overflow-hidden select-none ${
            isDragging || expanded ? 'will-change-transform' : ''
          } ${
            isDragging
              ? ''
              : 'transition-[box-shadow,opacity,border-color] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          } ${
            expanded
              ? 'w-full rounded-[28px] p-4'
              : isCompact
              ? 'w-[176px] h-[34px] rounded-[17px] px-2 flex items-center cursor-pointer'
              : hasLiveLyricPreview
              ? 'w-fit max-w-[290px] sm:max-w-[330px] rounded-[22px] px-3 py-1.5 cursor-pointer'
              : 'w-[176px] h-[34px] rounded-[17px] px-2 flex items-center cursor-pointer'
          }`}
        >
          {!expanded ? (
            isCompact || !hasLiveLyricPreview ? (
              /* Centered 176x34 compact pill: 22dp circular art + 12sp marquee title + 18dp 3-bar equalizer */
              <div
                role="button"
                tabIndex={0}
                aria-label="Perluas Dynamic Island Soundway"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsCompact(false);
                    setExpanded(true);
                  }
                }}
                className="flex items-center justify-between w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full"
              >
                <span
                  className="w-[22px] h-[22px] rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 animate-slow-spin"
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

                <div className="min-w-0 flex-1 overflow-hidden mx-2">
                  <p
                    className={`text-[12px] font-semibold text-[#FFFFFF] tracking-tight whitespace-nowrap ${
                      currentTrack.title.length > 14 ? 'soundway-marquee' : 'truncate'
                    }`}
                  >
                    {currentTrack.title}
                  </p>
                </div>

                <div className="w-[18px] flex items-center justify-end shrink-0">
                  {isLoading ? (
                    <span className="flex items-center gap-0.5 shrink-0" aria-hidden="true">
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
                    <FluidSpectrumWaveform
                      isPlaying={isPlaying}
                      isLoading={isLoading}
                      effect={effect}
                      glowColor={glowColor}
                      barCount={3}
                    />
                  )}
                </div>
              </div>
            ) : (
              /* Centered Compact Pill with locked track.title & optional live lyric preview */
              <div
                role="button"
                tabIndex={0}
                aria-label="Buka panggung lirik live Dynamic Island Soundway"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setExpanded(true);
                  }
                }}
                className="flex items-center justify-center gap-2.5 text-left min-h-[24px] max-w-full min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full"
              >
                {dismissPreview ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F4F5] whitespace-nowrap px-1">
                    <ChevronUp size={14} className="shrink-0" aria-hidden="true" />
                    <span>Lepas untuk sembunyikan</span>
                  </span>
                ) : (
                  <div className="flex items-center justify-center gap-2.5 min-w-0 flex-1">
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

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-[#F4F4F5] tracking-tight whitespace-nowrap truncate max-w-[140px]">
                        {currentTrack.title}
                      </p>
                      {twsBannerActive ? (
                        <p className="text-[11px] text-[#D4D4D8] truncate max-w-[180px] leading-tight mt-0.5 flex items-center gap-1">
                          <Headphones size={10} className="shrink-0" aria-hidden="true" />
                          <span className="truncate">
                            {deviceStatus.deviceLabel}
                            {deviceStatus.eightDActive ? ' · 8D Ready' : ' Terhubung'}
                          </span>
                        </p>
                      ) : (
                        hasLiveLyricPreview && (
                          <p className="text-[11px] text-[#D4D4D8] truncate max-w-[215px] sm:max-w-[245px] leading-tight mt-0.5">
                            {cleanFallbackLyric}
                          </p>
                        )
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
                      <FluidSpectrumWaveform
                        isPlaying={isPlaying}
                        isLoading={isLoading}
                        effect={effect}
                        glowColor={glowColor}
                        barCount={5}
                      />
                    )}
                  </div>
                )}
              </div>
            )
          ) : (
            /* Expanded Live Lyrics Dynamic Island (No X button, No effect buttons) */
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentTrack?.id || 'idle_expanded'}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
              {/* Top Header: Left = Circular Artwork + Title & Artist | Right = 5-bar Live Spectral Waveform */}
              <div className="flex items-center justify-between gap-3 min-w-0">
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full overflow-hidden shrink-0 ring-1 ring-white/25 ${
                      currentTrack ? 'animate-slow-spin' : ''
                    }`}
                    style={{
                      animationPlayState:
                        currentTrack && isPlaying && !isLoading ? 'running' : 'paused',
                    }}
                  >
                    <TrackArtwork
                      src={currentTrack?.artworkUrl}
                      alt={currentTrack?.title || 'Soundway'}
                      className="w-full h-full"
                      iconSize={16}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#F4F4F5] truncate leading-tight">
                      {currentTrack ? currentTrack.title : 'Soundway'}
                    </p>
                    <p className="text-xs text-[#A1A1AA] truncate mt-0.5 leading-tight">
                      {currentTrack
                        ? currentTrack.artist
                        : deviceStatus.twsConnected
                        ? `${deviceStatus.deviceLabel} · 8D Ready`
                        : 'Pilih lagu untuk mulai memutar'}
                    </p>
                  </div>
                </div>

                {/* Right Header: 5-bar Live Spectral Waveform Visualizer */}
                <div className="flex items-center shrink-0 pl-1">
                  <FluidSpectrumWaveform
                    isPlaying={isPlaying && Boolean(currentTrack)}
                    isLoading={isLoading}
                    effect={effect}
                    glowColor={glowColor}
                    barCount={5}
                  />
                </div>
              </div>

              {/* Middle Row: Active Audio Device Status + Minimalist Play/Pause & Next Controls */}
              <div className="flex items-center justify-between gap-2 bg-white/[0.05] border border-white/10 rounded-2xl px-3 py-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Headphones
                    size={13}
                    className={
                      deviceStatus.twsConnected
                        ? 'text-[#F4F4F5] shrink-0'
                        : 'text-[#A1A1AA] shrink-0'
                    }
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-medium text-[#E4E4E7] truncate">
                    {activeDeviceSummary}
                  </span>
                  {deviceStatus.twsConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        resetExpandedAutoCollapseTimer();
                        onToggleEightD();
                      }}
                      aria-pressed={deviceStatus.eightDActive}
                      aria-label={deviceStatus.eightDActive ? 'Matikan 8D Audio' : 'Nyalakan 8D Audio'}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all shrink-0 inline-flex items-center gap-1 ${
                        deviceStatus.eightDActive
                          ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                          : 'bg-white/10 text-[#D4D4D8] hover:bg-white/15'
                      }`}
                    >
                      {deviceStatus.eightDActive ? '8D ON' : '8D Ready'}
                    </button>
                  )}
                </div>

                {currentTrack && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        resetExpandedAutoCollapseTimer();
                        onTogglePlay();
                      }}
                      aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                      className="w-8 h-8 rounded-full bg-[#F4F4F5] text-[#0A0A0C] flex items-center justify-center active:scale-95 transition-transform"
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
                        <Pause size={14} />
                      ) : (
                        <Play size={14} className="ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetExpandedAutoCollapseTimer();
                        onNext();
                      }}
                      aria-label="Lagu berikutnya"
                      className="w-8 h-8 rounded-full bg-white/10 text-[#F4F4F5] flex items-center justify-center hover:bg-white/16 active:scale-95 transition-all"
                    >
                      <SkipForward size={14} />
                    </button>
                  </div>
                )}
              </div>

              {/* Bottom Stage: Real-Time 2-Line Active Lyrics (60fps Word-by-Word Highlighting, CJK-Guarded) */}
              <div
                aria-live="polite"
                className="rounded-2xl bg-white/[0.04] border border-white/[0.08] px-3.5 py-2.5 min-h-[60px] flex flex-col justify-center gap-1"
              >
                {currentTrack && primaryLine ? (
                  <>
                    <div
                      className={`text-[13.5px] font-semibold leading-snug transition-all duration-300 ${
                        isLineGap ? 'text-white/55 scale-[0.99]' : 'text-white scale-100'
                      }`}
                    >
                      {primaryMeta && primaryMeta.words.length > 0 ? (
                        (() => {
                          let wSlot = 0;
                          return (
                            <span>
                              {primaryMeta.tokens.map((tok, tIdx) => {
                                if (tok.trim().length === 0) {
                                  return <span key={tIdx}>{tok}</span>;
                                }
                                const wIdx = wSlot++;
                                return (
                                  <span
                                    key={`${primaryLineIndex}_${tIdx}`}
                                    ref={(el) => {
                                      activeWordSpansRef.current[wIdx] = el;
                                    }}
                                    className="inline-block"
                                    style={{
                                      ['--p' as string]: isLineGap ? '0%' : '0%',
                                      transition: 'filter 240ms ease-out',
                                      backgroundImage:
                                        'linear-gradient(90deg, #ffffff calc(var(--p, 0%) * 1.12 - 12%), rgba(255,255,255,0.36) calc(var(--p, 0%) * 1.12))',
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
                          );
                        })()
                      ) : (
                        <span className={isLineGap ? 'text-white/55' : 'text-white'}>
                          {primaryLine.text}
                        </span>
                      )}
                    </div>

                    {secondaryLine ? (
                      <p className="text-xs text-white/45 leading-snug truncate">
                        {secondaryLine.text}
                      </p>
                    ) : (
                      <p className="text-[11px] text-white/35 leading-snug truncate">
                        {isLineGap ? '♪ Menunggu bait berikutnya...' : '♪ Live Lyrics'}
                      </p>
                    )}
                  </>
                ) : currentTrack && cleanFallbackLyric ? (
                  <>
                    <p className="text-[13.5px] font-semibold text-white leading-snug line-clamp-2">
                      {cleanFallbackLyric}
                    </p>
                  </>
                ) : (
                  <div className="flex flex-col justify-center gap-0.5">
                    <p className="text-xs font-medium text-white/75 leading-snug">
                      {currentTrack
                        ? isLoading
                          ? 'Menyiapkan lirik lagu...'
                          : 'Lirik real-time belum tersedia untuk lagu ini'
                        : 'Ketuk lagu untuk menampilkan lirik live'}
                    </p>
                    <p className="text-[11px] text-white/40 leading-snug">
                      Geser ke atas atau ketuk luar untuk memperkecil
                    </p>
                  </div>
                )}
              </div>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>
      </div>
    </>
  );
});
