import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLineWordTimings,
  buildServerWordTimeline,
  computeExactEnhancedWordProgress,
  detectRepeatedTailStartIndex,
  estimateWordSyllables,
  getPunctuationBreathPauseSeconds,
  parseLrcLyrics,
  parseYrcLyrics,
  pickBestSearchMatch,
  resolveLineWordSchedules,
} from './lyricsService';
import {
  createInitialAutoSyncAnchorState,
  createInitialKaraokeTrackerState,
  stepAutoVocalOnsetAlignment,
  stepKaraokeWordTracker,
} from './karaokeSync';
import type { VocalBandMetrics } from '../audio/soundclubEngine';

function makeVocal(overrides: Partial<VocalBandMetrics> = {}): VocalBandMetrics {
  return {
    energy: 0.2,
    peak: 0.35,
    bassEnergy: 0.1,
    vocalDelta: 0,
    spectralFlux: 0,
    ambientFloor: 0.06,
    isVocalActive: true,
    isVocalBurst: false,
    sustainedIntensity: 0,
    hasLiveAudioData: true,
    ...overrides,
  };
}

test('parseLrcLyrics supports <mm:ss.xx>, inline [mm:ss.xx] word tags, and multi-tag lines', () => {
  const angleLrc = `[00:10.00] <00:10.00>Tell <00:10.40>me <00:10.80>why <00:11.50>`;
  const parsedAngle = parseLrcLyrics(angleLrc);
  assert.equal(parsedAngle.length, 1);
  assert.equal(parsedAngle[0].text, 'Tell me why');
  assert.equal(parsedAngle[0].words?.length, 3);
  assert.equal(parsedAngle[0].words?.[0].startTime, 10.0);
  assert.equal(parsedAngle[0].words?.[0].endTime, 10.4);
  assert.equal(parsedAngle[0].words?.[2].startTime, 10.8);
  assert.equal(parsedAngle[0].words?.[2].endTime, 11.5);

  const inlineBracketLrc = `[00:20.00]Say [00:20.50]it [00:20.90]now [00:21.40]`;
  const parsedBracket = parseLrcLyrics(inlineBracketLrc);
  assert.equal(parsedBracket.length, 1);
  assert.equal(parsedBracket[0].text, 'Say it now');
  assert.equal(parsedBracket[0].words?.length, 3);
  assert.equal(parsedBracket[0].words?.[1].startTime, 20.5);
  assert.equal(parsedBracket[0].words?.[1].endTime, 20.9);

  const multiLeadingLrc = `[00:15.00][01:15.00]Chorus line`;
  const parsedMulti = parseLrcLyrics(multiLeadingLrc);
  assert.equal(parsedMulti.length, 2);
  assert.equal(parsedMulti[0].time, 15);
  assert.equal(parsedMulti[1].time, 75);
});

test('parseLrcLyrics merges contiguous syllable tags into whole words with exact syllable keyframes', () => {
  const sylLrc = `[00:12.00]<00:12.00>to<00:12.20>ge<00:12.40>ther <00:12.80>now <00:13.20>`;
  const parsed = parseLrcLyrics(sylLrc);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].text, 'together now');
  assert.equal(parsed[0].words?.length, 2);
  const together = parsed[0].words?.[0];
  assert.ok(together);
  assert.equal(together.text, 'together');
  assert.equal(together.syllables?.length, 3);

  const meta = buildLineWordTimings(parsed[0].text, parsed[0].words);
  const progMidFirstSyl = computeExactEnhancedWordProgress(meta.words[0], 12.1);
  const progMidSecondSyl = computeExactEnhancedWordProgress(meta.words[0], 12.3);
  assert.ok(progMidFirstSyl > 0.05 && progMidFirstSyl < 0.25);
  assert.ok(progMidSecondSyl > 0.25 && progMidSecondSyl < 0.55);
});

test('pickBestSearchMatch strongly prioritizes word-synced Enhanced LRC over plain line-synced LRC', () => {
  const match = pickBestSearchMatch(
    [
      {
        trackName: 'Sunset',
        artistName: 'Niki',
        duration: 200,
        syncedLyrics: '[00:10.00]Line one\n[00:14.00]Line two',
      },
      {
        trackName: 'Sunset',
        artistName: 'Niki',
        duration: 200,
        syncedLyrics: '[00:10.00]<00:10.00>Line <00:10.40>one\n[00:14.00]<00:14.00>Line <00:14.40>two',
      },
    ],
    'Sunset',
    'Niki',
    200
  );
  assert.ok(match?.syncedLyrics?.includes('<00:10.00>'));
});

test('estimateWordSyllables counts consecutive vocalic clusters (a,i,u,e,o) ignoring consonants', () => {
  assert.equal(estimateWordSyllables('beautiful'), 3); // eau, i, u
  assert.equal(estimateWordSyllables('kau'), 1); // au
  assert.equal(estimateWordSyllables('sayang'), 2); // a, a
  assert.equal(estimateWordSyllables('strengths'), 1); // many consonants, 1 vowel
  assert.equal(estimateWordSyllables('fly'), 1); // y fallback
  assert.equal(estimateWordSyllables('forever'), 3); // o, e, e
});

test('Phonetic & Punctuation Timing Model applies 220ms comma, 350ms period/question, and repeated tail acceleration', () => {
  assert.equal(getPunctuationBreathPauseSeconds('you,'), 0.22);
  assert.equal(getPunctuationBreathPauseSeconds('why?'), 0.35);
  assert.equal(getPunctuationBreathPauseSeconds('now.'), 0.35);
  assert.equal(getPunctuationBreathPauseSeconds('hello'), 0);

  assert.equal(
    detectRepeatedTailStartIndex(['I', 'wanna', 'tell', 'you,', 'tell', 'you']),
    4
  );
  assert.equal(
    detectRepeatedTailStartIndex(['I', 'could', 'sell', 'you,', 'sell', 'you']),
    4
  );

  const meta = buildLineWordTimings('I wanna tell you, tell you');
  const schedules = resolveLineWordSchedules(meta, 10.0, 2.6);
  assert.equal(schedules.length, 6);

  // Gap between "you," (index 3) and second "tell" (index 4) must be ~220ms
  const commaPause = schedules[4].startSec - schedules[3].endSec;
  assert.ok(Math.abs(commaPause - 0.22) < 0.01, `expected ~0.22s pause, got ${commaPause}`);

  // Repeated tail words ("tell", "you" at indices 4,5) must be faster than first "tell", "you" (indices 2,3)
  const firstTellDur = schedules[2].endSec - schedules[2].startSec;
  const secondTellDur = schedules[4].endSec - schedules[4].startSec;
  assert.ok(secondTellDur < firstTellDur * 0.8, 'repeated tail should accelerate');

  // Question mark mid-line gives 350ms pause
  const metaQ = buildLineWordTimings('Why? Tell me');
  const schedQ = resolveLineWordSchedules(metaQ, 5.0, 2.0);
  const qPause = schedQ[1].startSec - schedQ[0].endSec;
  assert.ok(Math.abs(qPause - 0.35) < 0.01, `expected ~0.35s pause, got ${qPause}`);
});

test('KaraokeTracker Vocal Energy Gate holds next word on silence and releases on vocal onset burst', () => {
  const meta = buildLineWordTimings('Hold me close');
  const schedules = resolveLineWordSchedules(meta, 10.0, 1.8);
  const state = createInitialKaraokeTrackerState();

  // At t=10.0s, singer is silent / taking a breath -> word 0 must be held at 0
  const silentRes = stepKaraokeWordTracker(state, {
    lineIndex: 0,
    wordMeta: meta,
    schedules,
    calibratedTime: 10.05,
    dtSec: 0.05,
    nowMs: 1000,
    frozen: false,
    vocal: makeVocal({
      energy: 0.04,
      peak: 0.05,
      ambientFloor: 0.06,
      isVocalActive: false,
      isVocalBurst: false,
    }),
  });
  assert.equal(silentRes.isHoldingOnGate, true);
  assert.equal(silentRes.wordProgresses[0], 0);

  // Vocal burst enters at t=10.12s -> gate releases and word 0 begins sweeping smoothly from 0
  const burstRes = stepKaraokeWordTracker(state, {
    lineIndex: 0,
    wordMeta: meta,
    schedules,
    calibratedTime: 10.12,
    dtSec: 0.016,
    nowMs: 1070,
    frozen: false,
    vocal: makeVocal({
      energy: 0.32,
      peak: 0.55,
      vocalDelta: 0.14,
      spectralFlux: 0.25,
      isVocalActive: true,
      isVocalBurst: true,
    }),
  });
  assert.equal(burstRes.isHoldingOnGate, false);
  assert.ok(burstRes.wordProgresses[0] > 0 && burstRes.wordProgresses[0] < 0.2);
});

test('KaraokeTracker Dynamic Sweep Velocity accelerates on rapid bursts and slows on sustained belting', () => {
  const meta = buildLineWordTimings('Shine forever');
  const schedules = resolveLineWordSchedules(meta, 0.0, 2.0);

  const rapidState = createInitialKaraokeTrackerState();
  const sustainState = createInitialKaraokeTrackerState();

  // Initialize both at t=0.05s
  stepKaraokeWordTracker(rapidState, {
    lineIndex: 0,
    wordMeta: meta,
    schedules,
    calibratedTime: 0.05,
    dtSec: 0.016,
    nowMs: 100,
    frozen: false,
    vocal: makeVocal({ isVocalActive: true, isVocalBurst: true }),
  });
  stepKaraokeWordTracker(sustainState, {
    lineIndex: 0,
    wordMeta: meta,
    schedules,
    calibratedTime: 0.05,
    dtSec: 0.016,
    nowMs: 100,
    frozen: false,
    vocal: makeVocal({ isVocalActive: true, isVocalBurst: true }),
  });

  // Advance rapid staccato vs sustained belting for 120ms
  let rapidProg = 0;
  let sustainProg = 0;
  for (let i = 1; i <= 6; i++) {
    const t = 0.05 + i * 0.02;
    rapidProg = stepKaraokeWordTracker(rapidState, {
      lineIndex: 0,
      wordMeta: meta,
      schedules,
      calibratedTime: t,
      dtSec: 0.02,
      nowMs: 100 + i * 20,
      frozen: false,
      vocal: makeVocal({
        isVocalActive: true,
        isVocalBurst: true,
        vocalDelta: 0.08,
        sustainedIntensity: 0,
      }),
    }).wordProgresses[0];

    sustainProg = stepKaraokeWordTracker(sustainState, {
      lineIndex: 0,
      wordMeta: meta,
      schedules,
      calibratedTime: t,
      dtSec: 0.02,
      nowMs: 100 + i * 20,
      frozen: false,
      vocal: makeVocal({
        isVocalActive: true,
        isVocalBurst: false,
        vocalDelta: 0.0,
        sustainedIntensity: 0.85,
      }),
    }).wordProgresses[0];
  }

  assert.ok(
    rapidProg > sustainProg + 0.05,
    `expected rapid delivery (${rapidProg}) to sweep faster than sustained belting (${sustainProg})`
  );
});

test('parseYrcLyrics parses NetEase word/syllable YRC timestamps, skips metadata/credits, and clamps cleanly', () => {
  const sampleYrc = [
    '{"t":0,"c":[{"tx":"作词: Test Writer"}]}',
    '[5000,1400](5000,300,0)作词: Test Writer',
    '[12000,2600](12000,250,0)to(12250,250,0)ge(12500,300,0)ther (12850,450,0)now(13400,1000,0)!',
    '[15000,2200](15000,500,0)Shine (15500,700,0)bright',
  ].join('\n');

  const lines = parseYrcLyrics(sampleYrc);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].time, 12);
  assert.equal(lines[0].text, 'together now!');
  assert.equal(lines[0].words?.length, 2);
  assert.equal(lines[0].words?.[0].text, 'together');
  assert.equal(lines[0].words?.[0].syllables?.length, 3);
  assert.equal(lines[0].words?.[0].startTime, 12.0);
  assert.equal(lines[0].words?.[0].endTime, 12.8);
  assert.ok((lines[0].words?.[1].endTime ?? 0) < lines[1].time);
});

test('buildServerWordTimeline generates wordTimeline and trims singing end strictly before instrumental breaks', () => {
  const rawLines = parseLrcLyrics(
    ['[00:10.00]Wait for the drop', '[00:26.00]Back again'].join('\n')
  );
  const { syncedLines, wordTimeline, hasEnhancedWords } = buildServerWordTimeline(rawLines, 180);
  assert.equal(hasEnhancedWords, false);
  assert.equal(syncedLines.length, 2);
  assert.equal(wordTimeline.length, 6);
  assert.equal(wordTimeline[0].lineIndex, 0);
  assert.equal(wordTimeline[4].lineIndex, 1);

  // Even though next line is at 26.0s (16s instrumental gap), last word of line 0 finishes <= 13.5s
  const lastWordLine0 = wordTimeline[3];
  assert.equal(lastWordLine0.word, 'drop');
  assert.ok(lastWordLine0.end <= 13.6, `expected trimmed end before break, got ${lastWordLine0.end}`);
});

test('stepAutoVocalOnsetAlignment silently detects late (+1.1s) and early (-0.8s) vocal spikes within ±2.5s window', () => {
  // Scenario 1: Audio intro has extra 1.1s before singing starts (lyric expects 10.0s, real vocal at 11.1s)
  const lateAnchor = createInitialAutoSyncAnchorState('track_late', 10.0);
  const silentIntro = stepAutoVocalOnsetAlignment(lateAnchor, {
    audioTimeSec: 9.8,
    firstWordStartSec: 10.0,
    frozen: false,
    vocal: makeVocal({ energy: 0.04, peak: 0.05, isVocalActive: false, isVocalBurst: false }),
  });
  assert.equal(silentIntro.locked, false);
  assert.equal(silentIntro.autoSyncOffset, 0);

  const lateSpike = stepAutoVocalOnsetAlignment(lateAnchor, {
    audioTimeSec: 11.1,
    firstWordStartSec: 10.0,
    frozen: false,
    vocal: makeVocal({ energy: 0.28, peak: 0.45, isVocalActive: true, isVocalBurst: true }),
  });
  assert.equal(lateSpike.locked, true);
  assert.equal(lateSpike.justLocked, true);
  assert.ok(Math.abs(lateSpike.autoSyncOffset - 1.1) < 0.01);

  // Scenario 2: Audio has trimmed silence (-0.8s early: lyric expects 10.0s, real vocal starts at 9.2s)
  const earlyAnchor = createInitialAutoSyncAnchorState('track_early', 10.0);
  const earlySpike = stepAutoVocalOnsetAlignment(earlyAnchor, {
    audioTimeSec: 9.2,
    firstWordStartSec: 10.0,
    frozen: false,
    vocal: makeVocal({ energy: 0.3, peak: 0.5, isVocalActive: true, isVocalBurst: true }),
  });
  assert.equal(earlySpike.locked, true);
  assert.ok(Math.abs(earlySpike.autoSyncOffset - -0.8) < 0.01);

  // Scrubbing back before window resets the anchor cleanly
  const resetAfterScrub = stepAutoVocalOnsetAlignment(earlyAnchor, {
    audioTimeSec: 2.0,
    firstWordStartSec: 10.0,
    frozen: false,
    vocal: makeVocal({ energy: 0.03, isVocalActive: false, isVocalBurst: false }),
  });
  assert.equal(resetAfterScrub.locked, false);
  assert.equal(resetAfterScrub.autoSyncOffset, 0);
});
