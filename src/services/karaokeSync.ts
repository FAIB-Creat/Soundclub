import type { VocalBandMetrics } from '../audio/soundclubEngine';
import {
  computeExactEnhancedWordProgress,
  type LineWordTimingMeta,
  type ResolvedWordSchedule,
  type WordTimingSlot,
} from './lyricsService';

export interface AutoSyncAnchorState {
  trackKey: string;
  firstWordStartSec: number;
  locked: boolean;
  offsetSec: number;
  measuredVocalStartSec: number | null;
  onsetSpikeStreak: number;
}

export function createInitialAutoSyncAnchorState(
  trackKey = '',
  firstWordStartSec = 0
): AutoSyncAnchorState {
  return {
    trackKey,
    firstWordStartSec,
    locked: false,
    offsetSec: 0,
    measuredVocalStartSec: null,
    onsetSpikeStreak: 0,
  };
}

/**
 * Automatic Zero-Control Vocal Onset Alignment (Auto-Sync Anchor):
 * Monitors the 280-3500Hz vocal band within `firstWordStartSec ± 2.5s` for the first real
 * vocal energy spike and silently locks `autoSyncOffset = actualVocalStart - firstWordStartSec`
 * across all subsequent words in the song.
 */
export function stepAutoVocalOnsetAlignment(
  state: AutoSyncAnchorState,
  input: {
    audioTimeSec: number;
    firstWordStartSec: number;
    vocal: VocalBandMetrics;
    frozen: boolean;
  }
): {
  autoSyncOffset: number;
  locked: boolean;
  justLocked: boolean;
} {
  const { audioTimeSec, firstWordStartSec, vocal, frozen } = input;
  state.firstWordStartSec = firstWordStartSec;

  // Reset if user scrubs cleanly back into the intro before the detection window
  if (state.locked && audioTimeSec < Math.max(0.05, firstWordStartSec - 2.6)) {
    state.locked = false;
    state.offsetSec = 0;
    state.measuredVocalStartSec = null;
    state.onsetSpikeStreak = 0;
  }

  if (state.locked || frozen || !vocal.hasLiveAudioData) {
    return {
      autoSyncOffset: state.offsetSec,
      locked: state.locked,
      justLocked: false,
    };
  }

  const windowStart = Math.max(0.05, firstWordStartSec - 2.5);
  const windowEnd = firstWordStartSec + 2.5;

  if (audioTimeSec < windowStart - 0.05) {
    state.onsetSpikeStreak = 0;
    return {
      autoSyncOffset: 0,
      locked: false,
      justLocked: false,
    };
  }

  if (audioTimeSec > windowEnd) {
    state.locked = true;
    state.offsetSec = 0;
    state.measuredVocalStartSec = null;
    state.onsetSpikeStreak = 0;
    return {
      autoSyncOffset: 0,
      locked: true,
      justLocked: false,
    };
  }

  const strongVocalSpike =
    (vocal.isVocalBurst && vocal.energy >= Math.max(0.09, vocal.ambientFloor * 1.45)) ||
    (vocal.isVocalActive &&
      vocal.energy >= Math.max(0.11, vocal.ambientFloor * 1.65) &&
      (vocal.spectralFlux >= 0.06 || vocal.vocalDelta >= 0.03));

  const sustainedVocalEntry =
    vocal.isVocalActive && vocal.energy >= Math.max(0.14, vocal.ambientFloor * 1.85);

  if (strongVocalSpike || sustainedVocalEntry) {
    state.onsetSpikeStreak += vocal.isVocalBurst ? 2 : 1;
  } else {
    state.onsetSpikeStreak = Math.max(0, state.onsetSpikeStreak - 1);
  }

  if (state.onsetSpikeStreak >= 2) {
    const rawOffset = audioTimeSec - firstWordStartSec;
    state.offsetSec = Math.max(-2.5, Math.min(2.5, Number(rawOffset.toFixed(3))));
    state.measuredVocalStartSec = audioTimeSec;
    state.locked = true;
    return {
      autoSyncOffset: state.offsetSec,
      locked: true,
      justLocked: true,
    };
  }

  return {
    autoSyncOffset: 0,
    locked: false,
    justLocked: false,
  };
}

export interface KaraokeTrackerState {
  lineIndex: number;
  wordProgresses: number[];
  activeWordIndex: number;
  holdingWordIndex: number;
  holdElapsedSec: number;
  adaptiveShiftSec: number;
  burstRateEma: number;
  lastBurstAtMs: number;
  lastCalibratedTime: number;
}

export function createInitialKaraokeTrackerState(): KaraokeTrackerState {
  return {
    lineIndex: -1,
    wordProgresses: [],
    activeWordIndex: 0,
    holdingWordIndex: -1,
    holdElapsedSec: 0,
    adaptiveShiftSec: 0,
    burstRateEma: 0,
    lastBurstAtMs: 0,
    lastCalibratedTime: -1,
  };
}

export function computeScheduledWordProgress(
  wInfo: WordTimingSlot,
  schedule: ResolvedWordSchedule,
  timeSec: number
): number {
  if (
    schedule.hasExactTimestamp &&
    typeof wInfo.exactStartTime === 'number' &&
    typeof wInfo.exactEndTime === 'number'
  ) {
    return computeExactEnhancedWordProgress(wInfo, timeSec);
  }
  const span = Math.max(0.06, schedule.endSec - schedule.startSec);
  return Math.max(0, Math.min(1, (timeSec - schedule.startSec) / span));
}

export interface KaraokeStepInput {
  lineIndex: number;
  wordMeta: LineWordTimingMeta;
  schedules: ResolvedWordSchedule[];
  calibratedTime: number;
  dtSec: number;
  nowMs: number;
  frozen: boolean;
  vocal: VocalBandMetrics;
  nextLineStartTime?: number | null;
}

export function stepKaraokeWordTracker(
  state: KaraokeTrackerState,
  input: KaraokeStepInput
): {
  wordProgresses: number[];
  activeWordIndex: number;
  isHoldingOnGate: boolean;
  isSustainingVocal: boolean;
  isLastWordVocalHold: boolean;
  sustainGlow: number;
  vocalPulse: number;
} {
  const {
    lineIndex,
    wordMeta,
    schedules,
    calibratedTime,
    dtSec,
    nowMs,
    frozen,
    vocal,
    nextLineStartTime,
  } = input;
  const wordCount = wordMeta.words.length;

  if (wordCount === 0 || schedules.length !== wordCount) {
    state.lineIndex = lineIndex;
    state.wordProgresses = [];
    state.activeWordIndex = 0;
    state.lastCalibratedTime = calibratedTime;
    return {
      wordProgresses: [],
      activeWordIndex: 0,
      isHoldingOnGate: false,
      isSustainingVocal: false,
      isLastWordVocalHold: false,
      sustainGlow: 0,
      vocalPulse: 0,
    };
  }

  const isLineChanged = state.lineIndex !== lineIndex || state.wordProgresses.length !== wordCount;
  const isSeekJump =
    state.lastCalibratedTime >= 0 && Math.abs(calibratedTime - state.lastCalibratedTime) > 0.25;

  if (isLineChanged || isSeekJump) {
    state.lineIndex = lineIndex;
    state.adaptiveShiftSec = 0;
    state.holdingWordIndex = -1;
    state.holdElapsedSec = 0;
    const nearLineStart = calibratedTime - schedules[0].startSec <= 0.2;
    state.wordProgresses = wordMeta.words.map((wInfo, idx) => {
      if (idx === 0 && nearLineStart && !isSeekJump) {
        return 0;
      }
      return computeScheduledWordProgress(wInfo, schedules[idx], calibratedTime);
    });
    const firstPending = state.wordProgresses.findIndex((p) => p < 0.999);
    state.activeWordIndex = firstPending >= 0 ? firstPending : wordCount - 1;
    state.lastCalibratedTime = calibratedTime;
  }

  state.lastCalibratedTime = calibratedTime;

  if (frozen) {
    return {
      wordProgresses: state.wordProgresses,
      activeWordIndex: state.activeWordIndex,
      isHoldingOnGate: false,
      isSustainingVocal: false,
      isLastWordVocalHold: false,
      sustainGlow: 0,
      vocalPulse: 0,
    };
  }

  const safeDt = Math.max(0.001, Math.min(0.08, dtSec));

  // Fallback when Web Audio AnalyserNode spectrum is unavailable
  if (!vocal.hasLiveAudioData) {
    for (let i = 0; i < wordCount; i++) {
      state.wordProgresses[i] = computeScheduledWordProgress(
        wordMeta.words[i],
        schedules[i],
        calibratedTime
      );
    }
    const firstPending = state.wordProgresses.findIndex((p) => p < 0.999);
    state.activeWordIndex = firstPending >= 0 ? firstPending : wordCount - 1;
    return {
      wordProgresses: state.wordProgresses,
      activeWordIndex: state.activeWordIndex,
      isHoldingOnGate: false,
      isSustainingVocal: false,
      isLastWordVocalHold: false,
      sustainGlow: 0,
      vocalPulse: 0,
    };
  }

  // Update 280-3500Hz vocal burst cadence EMA
  if (vocal.isVocalBurst) {
    state.lastBurstAtMs = nowMs;
    state.burstRateEma = Math.min(1, state.burstRateEma + 0.34);
  } else {
    state.burstRateEma *= Math.exp(-safeDt * 3.8);
  }

  const sustainThreshold = Math.max(0.055, vocal.ambientFloor * 1.12);
  const isVocalHoldingEnergy =
    vocal.isVocalActive || vocal.energy > sustainThreshold || vocal.sustainedIntensity > 0.06;
  const isSustainingVocal = vocal.sustainedIntensity > 0.08 && !vocal.isVocalBurst;
  const sustainGlow = isSustainingVocal ? Math.min(1, vocal.sustainedIntensity * 1.15) : 0;

  let curIdx = state.wordProgresses.findIndex((p) => p < 0.999);
  if (curIdx < 0) curIdx = wordCount - 1;

  // Ensure any words before curIdx are locked to 1
  for (let i = 0; i < curIdx; i++) {
    state.wordProgresses[i] = 1;
  }

  const lastWordSched = schedules[wordCount - 1];
  const beforeNextLineCutoff =
    typeof nextLineStartTime !== 'number' || calibratedTime < nextLineStartTime - 0.1;

  // Vocal-Driven Last-Word Sustain Hold:
  // Once at the final word and at/past its nominal end timestamp, fill to 100% with warm vocal resonance glow
  // as long as 280-3500Hz vocal energy remains above sustainThreshold and before nextLineStartTime - 0.10s.
  if (
    curIdx === wordCount - 1 &&
    calibratedTime >= lastWordSched.endSec &&
    isVocalHoldingEnergy &&
    beforeNextLineCutoff
  ) {
    state.wordProgresses[curIdx] = 1;
    state.activeWordIndex = curIdx;
    const holdIntensity = Math.max(
      0.5,
      Math.min(1, (vocal.energy - sustainThreshold) * 3.2 + 0.5)
    );
    return {
      wordProgresses: state.wordProgresses,
      activeWordIndex: curIdx,
      isHoldingOnGate: false,
      isSustainingVocal: true,
      isLastWordVocalHold: true,
      sustainGlow: holdIntensity,
      vocalPulse: Math.max(vocal.energy, vocal.peak * 0.65),
    };
  }

  // Advance across multiple words if playback jumped ahead cleanly within a frame
  while (curIdx < wordCount) {
    const sched = schedules[curIdx];
    const wInfo = wordMeta.words[curIdx];
    const isLastWordInLine = curIdx === wordCount - 1;
    const nextWordSched = !isLastWordInLine ? schedules[curIdx + 1] : null;
    let effectiveTime = calibratedTime - state.adaptiveShiftSec;

    // If singer bursts into next word slightly early during a mid-line breath gap, unlock early
    if (
      effectiveTime < sched.startSec &&
      sched.startSec - effectiveTime <= 0.18 &&
      (vocal.isVocalBurst || vocal.isVocalActive) &&
      state.adaptiveShiftSec > 0
    ) {
      state.adaptiveShiftSec = Math.max(0, state.adaptiveShiftSec - (sched.startSec - effectiveTime));
      effectiveTime = calibratedTime - state.adaptiveShiftSec;
    }

    // Waiting before next word starts
    if (effectiveTime < sched.startSec) {
      state.wordProgresses[curIdx] = 0;
      state.activeWordIndex = curIdx;
      return {
        wordProgresses: state.wordProgresses,
        activeWordIndex: curIdx,
        isHoldingOnGate: false,
        isSustainingVocal,
        isLastWordVocalHold: false,
        sustainGlow,
        vocalPulse: Math.max(vocal.energy, vocal.peak * 0.6),
      };
    }

    // 1. Vocal Onset Gate: hold progress at 0% on the first letter of the word
    //    when singer is silent / breathing in until a vocal onset burst arrives
    const isAtWordEntry = state.wordProgresses[curIdx] <= 0.02;
    if (isAtWordEntry) {
      const recentBurst = state.lastBurstAtMs > 0 && nowMs - state.lastBurstAtMs < 130;
      const singerSilent =
        !vocal.isVocalActive &&
        !vocal.isVocalBurst &&
        !recentBurst &&
        vocal.energy <= vocal.ambientFloor * 1.15;
      const maxHoldSec = sched.hasExactTimestamp ? 0.3 : 0.45;

      if (singerSilent && state.holdElapsedSec < maxHoldSec) {
        if (state.holdingWordIndex !== curIdx) {
          state.holdingWordIndex = curIdx;
          state.holdElapsedSec = 0;
        }
        state.holdElapsedSec += safeDt;
        state.adaptiveShiftSec = Math.min(0.45, state.adaptiveShiftSec + safeDt);
        state.wordProgresses[curIdx] = 0;
        state.activeWordIndex = curIdx;
        return {
          wordProgresses: state.wordProgresses,
          activeWordIndex: curIdx,
          isHoldingOnGate: true,
          isSustainingVocal: false,
          isLastWordVocalHold: false,
          sustainGlow: 0,
          vocalPulse: vocal.energy,
        };
      }
      state.holdingWordIndex = -1;
      state.holdElapsedSec = 0;
    }

    // 2. Dynamic Vocal Envelope Pacing & Tapered Sustain Catch-Up (never stalls at 50%)
    const wordSpan = Math.max(0.08, sched.endSec - sched.startSec);
    const scheduledProg = computeScheduledWordProgress(wInfo, sched, effectiveTime);

    let velMult = 1.0;
    if (isSustainingVocal) {
      // Sustained vowel / vibrato: slow early sweep smoothly, then accelerate through final syllable
      const earlyStretch = Math.max(0.36, 1 - vocal.sustainedIntensity * 0.62);
      velMult =
        scheduledProg >= 0.7
          ? earlyStretch + ((scheduledProg - 0.7) / 0.3) * (1.15 - earlyStretch)
          : earlyStretch;
    } else if (state.burstRateEma > 0.16 || vocal.isVocalBurst) {
      // Rapid/staccato vocal delivery: accelerate sweep proportionally
      velMult = 1 + Math.min(0.48, state.burstRateEma * 0.52 + (vocal.isVocalBurst ? 0.14 : 0));
    } else if (!vocal.isVocalActive && vocal.energy < vocal.ambientFloor) {
      // Brief mid-word breath/drop: gently throttle sweep without stalling
      velMult = 0.55;
    }

    const baseVel = 1 / wordSpan;
    let nextProg = state.wordProgresses[curIdx] + baseVel * velMult * safeDt;

    if (isSustainingVocal) {
      // Taper lag smoothly to 0 as singer approaches the final syllable so word never stalls mid-way
      const lagBudget = scheduledProg < 0.7 ? 0.18 : 0.18 * Math.max(0, (1 - scheduledProg) / 0.3);
      const minLagFloor = Math.max(0, scheduledProg - lagBudget);
      const catchUpRate = scheduledProg >= 0.7 ? 9.5 : 2.8;
      nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * catchUpRate);
      nextProg = Math.max(minLagFloor, nextProg);

      // Hold trailing vowel right before completion ONLY when vocal continues across an audible gap before next word
      const hasGapBeforeNextWord =
        nextWordSched !== null &&
        nextWordSched.startSec - sched.endSec > 0.18 &&
        effectiveTime < nextWordSched.startSec - 0.04;
      if (!isLastWordInLine && hasGapBeforeNextWord && nextProg > 0.94) {
        nextProg = Math.min(nextProg, 0.96);
      }
    } else if (velMult > 1.05) {
      nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * 7.2);
    } else {
      nextProg += (scheduledProg - nextProg) * Math.min(1, safeDt * 8.8);
    }

    // Never finish a word prematurely before its scheduled end while vocal energy is actively singing it
    if (scheduledProg < 0.98 && isVocalHoldingEnergy) {
      nextProg = Math.min(0.985, nextProg);
    }

    nextProg = Math.max(state.wordProgresses[curIdx], Math.min(1, nextProg));

    // Guarantee full 100% completion when word finishes or next word arrives (zero 50% hang)
    if (isLastWordInLine) {
      if (
        (calibratedTime >= lastWordSched.endSec && isVocalHoldingEnergy && beforeNextLineCutoff) ||
        (scheduledProg >= 1 && nextProg >= 0.9) ||
        effectiveTime >= sched.endSec + 0.08
      ) {
        nextProg = 1;
      }
    } else {
      const nextStarted = nextWordSched !== null && effectiveTime >= nextWordSched.startSec;
      const holdInGap =
        isSustainingVocal &&
        nextWordSched !== null &&
        nextWordSched.startSec - sched.endSec > 0.18 &&
        effectiveTime < nextWordSched.startSec - 0.04;

      if (nextStarted || (!holdInGap && scheduledProg >= 1 && nextProg >= 0.88) || effectiveTime >= sched.endSec + 0.12) {
        nextProg = 1;
      }
    }

    state.wordProgresses[curIdx] = nextProg;

    if (nextProg < 0.999) {
      state.activeWordIndex = curIdx;
      break;
    }

    // Word completed: relax adaptiveShiftSec cleanly so subsequent words stay locked to hardware clock
    state.wordProgresses[curIdx] = 1;
    state.adaptiveShiftSec *= Math.exp(-safeDt * 4.5);
    curIdx += 1;
    if (curIdx >= wordCount) {
      state.activeWordIndex = wordCount - 1;
      break;
    }
  }

  const isFinalWordHoldNow =
    state.activeWordIndex === wordCount - 1 &&
    calibratedTime >= lastWordSched.endSec &&
    isVocalHoldingEnergy &&
    beforeNextLineCutoff;

  if (isFinalWordHoldNow) {
    state.wordProgresses[wordCount - 1] = 1;
  }

  return {
    wordProgresses: state.wordProgresses,
    activeWordIndex: state.activeWordIndex,
    isHoldingOnGate: false,
    isSustainingVocal: isSustainingVocal || isFinalWordHoldNow,
    isLastWordVocalHold: isFinalWordHoldNow,
    sustainGlow: isFinalWordHoldNow
      ? Math.max(0.5, Math.min(1, (vocal.energy - sustainThreshold) * 3.2 + 0.5))
      : sustainGlow,
    vocalPulse: Math.max(vocal.energy, vocal.peak * 0.65),
  };
}
