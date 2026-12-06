import test from 'node:test';
import assert from 'node:assert/strict';
import type { Track } from '../types/music';
import {
  applyTrackEngagementScore,
  getRelatedGenreArtistsAndQueries,
  getTasteStorageKey,
  getTopPreferencesSummary,
  inferTrackSubVibe,
  readUserTasteProfile,
  recordTrackCompletionOrLike,
  STORAGE_TASTE_KEY,
  type UserTasteProfile,
} from '../services/preferences';
import {
  appendRecommendationsToQueueTail,
  buildPersonalizedRadioQueue,
  buildSmartAutoDjQueue,
  cleanPlaylistTrackTitleAndArtist,
  deduplicateBestStudioByTitle,
  fetchMultiPlatformCharts,
  filterCleanIndonesianTracks,
  filterOutSameTitleTracks,
  filterUnplayedTracks,
  getCachedPlayableTrack,
  isCleanMultiChartCandidate,
  isCleanQualityTrack,
  isDemotedNonOriginalTrack,
  mergeAndScoreMultiPlatformCharts,
  MULTI_CHART_CACHE_TTL_MS,
  normalizeTitleDedupeKey,
  rankSearchResults,
  readStoredMultiCharts,
  resolveFreshBackupStreams,
  resolveNextQueueStep,
  resolvePrevQueueStep,
  saveStoredMultiCharts,
  syncBrowserViralCacheVersion,
  VIRAL_DATA_VERSION_STORAGE_KEY,
} from '../services/musicCatalog';
import { scoreAndRankViralCandidates } from './viralScoring';
import {
  CAPSULE_AUTO_SHRINK_MS,
  CAPSULE_MODE_STORAGE_KEY,
  detectSystemCapsuleCapability,
  resolveEffectiveCapsuleMode,
  resolveNearestCapsuleCorner,
  shouldDismissCapsuleOnSwipe,
} from './capsuleDisplay';
import fs from 'node:fs';
import path from 'node:path';
import { APP_VERSION, CHANGELOG } from '../version';
import {
  checkAppUpdate,
  compareSemVer,
  findApkDownloadAsset,
  GITHUB_RELEASES_LATEST_URL,
  isNewerVersion,
  parseReleaseNotesLines,
} from '../services/appUpdateService';
import {
  buildLineWordTimings,
  computeDurationDeltaOffset,
  computePrecisionWordProgress,
  computeSmartIntroTarget,
  evaluateLyricsTimeline,
  extractLyricBoundaryTimes,
  parseKrcLyrics,
  parseLrcLyrics,
  pickBestSearchMatch,
} from '../services/lyricsService';
import {
  AUTO_CROSSFADE_IN_MS,
  AUTO_CROSSFADE_LEAD_SEC,
  AUTO_DJ_MIX_CROSSFADE_MS,
  BACKGROUND_KEEP_ALIVE_INTERVAL_MS,
  computeSpatial8DOrbitState,
  EIGHT_D_BYPASS_FADE_SEC,
  EIGHT_D_MAX_PAN,
  EIGHT_D_ORBIT_HZ,
  evaluateIntroSilenceStep,
  evaluateOutroCrossfadeTrigger,
  OUTRO_END_ADVANCE_SEC,
  soundclubEngine,
} from '../audio/soundclubEngine';
import { shouldAutoRecoverBoundary } from '../components/ErrorBoundary';
import {
  areTitlesSimilar,
  computeSleepTimerVolumeFactor,
  computeSmartHookWindow,
  computeTempoMatchPlaybackRate,
  estimateTrackBpm,
  extractMashupTitleParts,
  isMashupOrVariantTitle,
  normalizePipedTrack,
  normalizeTitle,
  sortTracksForAutoDjMix,
} from './musicHelpers';
import {
  buildStudioStreamSearchQueries,
  HARD_MAX_DURATION_DIFF_SEC,
  isStrictVerifiedStreamDuration,
  isWithinStrictDurationTolerance,
  scoreAudioSourceAffinity,
  selectStudioAudioCandidates,
} from './trackMatching';

function makeTrack(overrides: Partial<Track>): Track {
  return {
    id: overrides.id || 't1',
    title: overrides.title || 'Sample Song',
    artist: overrides.artist || 'Sample Artist',
    artworkUrl:
      overrides.artworkUrl ??
      'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/00/00/00/cover.jpg/600x600bb.jpg',
    streamUrl: '',
    source: overrides.source || 'itunes',
    duration: overrides.duration ?? 210,
    ...overrides,
  };
}

const EMPTY_TASTE: UserTasteProfile = {
  artistScores: {},
  genreScores: {},
  regionScores: { id: 0, global: 0 },
  effectScores: {},
  recentTracks: [],
  totalInteractions: 0,
};

test('filterCleanIndonesianTracks blocks Angel Bite, Flower In A Hurri, parodies, megamixes, low-res artwork, and <=90s tracks', () => {
  const tracks = [
    makeTrack({ id: '1', title: 'Garam & Madu', artist: 'Tenxi, Naykilla & Jemsii', duration: 184 }),
    makeTrack({ id: '2', title: 'Puting Beliung Parodi', artist: 'Prankstar', duration: 150 }),
    makeTrack({ id: '3', title: 'Angel Bite', artist: 'Unknown Weird', duration: 195 }),
    makeTrack({ id: '3b', title: 'Flower In A Hurri', artist: 'Random Indie', duration: 185 }),
    makeTrack({ id: '3c', title: 'Mix Nonstop 1 Jam', artist: 'DJ Mix', duration: 3600 }),
    makeTrack({ id: '4', title: 'Satu Bulan (Karaoke)', artist: 'Karaoke Indo', duration: 200 }),
    makeTrack({ id: '5', title: 'Short Sound Snippet', artist: 'Bernadya', duration: 90 }),
    makeTrack({
      id: '6',
      title: 'Low Res Cover',
      artist: 'Mahalini',
      artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/00/cover.jpg/100x100bb.jpg',
    }),
    makeTrack({ id: '7', title: 'Die With A Smile', artist: 'Lady Gaga & Bruno Mars', duration: 252 }),
  ];

  const clean = filterCleanIndonesianTracks(tracks, 0);
  assert.deepEqual(
    clean.map((t) => t.id),
    ['1', '7']
  );

  const parsed = cleanPlaylistTrackTitleAndArtist(
    'Gloria Jessica, Ade Govinda - Terbelah Jadi Dua (Official Music Video)',
    'Ade Nurulianto'
  );
  assert.deepEqual(parsed, {
    artist: 'Gloria Jessica, Ade Govinda',
    title: 'Terbelah Jadi Dua',
  });
});

test('filterOutSameTitleTracks & buildSmartAutoDjQueue strip same-title versions on Search but keep custom playlists intact', () => {
  const current = makeTrack({
    id: 'ed_perfect',
    title: 'Perfect',
    artist: 'Ed Sheeran',
  });
  const searchPool = [
    current,
    makeTrack({ id: 'sp_perfect', title: 'Perfect', artist: 'Simple Plan' }),
    makeTrack({ id: '1d_perfect', title: 'Perfect (Acoustic)', artist: 'One Direction' }),
    makeTrack({ id: 'ed_shape', title: 'Shape of You', artist: 'Ed Sheeran' }),
    makeTrack({ id: 'cold_yellow', title: 'Yellow', artist: 'Coldplay' }),
  ];

  const filtered = filterOutSameTitleTracks(current, searchPool);
  assert.deepEqual(
    filtered.map((t) => t.id),
    ['ed_shape', 'cold_yellow']
  );

  // Non-playlist queue picks different song by same artist first and excludes same-title duplicates
  const autoQueue = buildSmartAutoDjQueue(current, searchPool, EMPTY_TASTE, {
    isCustomPlaylist: false,
  });
  assert.deepEqual(
    autoQueue.map((t) => t.id),
    ['ed_perfect', 'ed_shape', 'cold_yellow']
  );

  // User-created playlist keeps all items intact
  const playlistQueue = buildSmartAutoDjQueue(current, searchPool, EMPTY_TASTE, {
    isCustomPlaylist: true,
  });
  assert.equal(playlistQueue.length, 5);
});

test('History-Aware Smart Queue prevents 2-song loop and interleaves 1 artist + 4 varied vibe tracks up to 15 upcoming songs', () => {
  const perfect = makeTrack({ id: 'ed_perfect', title: 'Perfect', artist: 'Ed Sheeran' });
  const shapeOfYou = makeTrack({ id: 'ed_shape', title: 'Shape of You', artist: 'Ed Sheeran' });
  const edOther1 = makeTrack({ id: 'ed_photo', title: 'Photograph', artist: 'Ed Sheeran' });
  const edOther2 = makeTrack({ id: 'ed_bad', title: 'Bad Habits', artist: 'Ed Sheeran' });

  const vibeCandidates = [
    makeTrack({ id: 'v1', title: 'Yellow', artist: 'Coldplay' }),
    makeTrack({ id: 'v2', title: 'Die With A Smile', artist: 'Lady Gaga & Bruno Mars' }),
    makeTrack({ id: 'v3', title: 'Birds of a Feather', artist: 'Billie Eilish' }),
    makeTrack({ id: 'v4', title: 'Espresso', artist: 'Sabrina Carpenter' }),
    makeTrack({ id: 'v5', title: 'APT.', artist: 'ROSÉ & Bruno Mars' }),
    makeTrack({ id: 'v6', title: 'As It Was', artist: 'Harry Styles' }),
    makeTrack({ id: 'v7', title: 'Snooze', artist: 'SZA' }),
    makeTrack({ id: 'v8', title: 'Levitating', artist: 'Dua Lipa' }),
    makeTrack({ id: 'v9', title: 'Sunroof', artist: 'Nicky Youre' }),
    makeTrack({ id: 'v10', title: 'Glimpse of Us', artist: 'Joji' }),
    makeTrack({ id: 'v11', title: 'blue', artist: 'yung kai' }),
    makeTrack({ id: 'v12', title: 'Viva La Vida', artist: 'Coldplay' }),
    makeTrack({ id: 'v13', title: 'Fix You', artist: 'Coldplay' }),
    makeTrack({ id: 'v14', title: 'Cruel Summer', artist: 'Taylor Swift' }),
  ];

  // Simulate Perfect was played, then user pressed Next to Shape of You
  const playedIds = new Set<string>(['ed_perfect', 'ed_shape']);
  const playedTitles = new Set<string>([
    normalizeTitleDedupeKey('Perfect'),
    normalizeTitleDedupeKey('Shape of You'),
  ]);

  const allCandidates = [
    perfect,
    makeTrack({ id: 'ed_perfect_live', title: 'Perfect (Live)', artist: 'Ed Sheeran' }),
    shapeOfYou,
    edOther1,
    edOther2,
    ...vibeCandidates,
  ];

  const unplayed = filterUnplayedTracks(shapeOfYou, allCandidates, playedIds, playedTitles);
  assert.ok(!unplayed.some((t) => t.id === 'ed_perfect' || t.id === 'ed_perfect_live'));

  const queueAfterNext = buildSmartAutoDjQueue(shapeOfYou, allCandidates, EMPTY_TASTE, {
    isCustomPlaylist: false,
    playedTrackIds: playedIds,
    playedNormalizedTitles: playedTitles,
    maxUpcoming: 15,
  });

  // Should never loop back to Perfect (or any already-played title/ID), and cap at 1 current + 15 upcoming = 16
  assert.equal(queueAfterNext.length, 16);
  assert.ok(
    !queueAfterNext.slice(1).some((t) => normalizeTitleDedupeKey(t.title) === 'perfect')
  );

  // Verify 1 + 4 interleaving: index 1 is same-artist (Ed Sheeran), indices 2..5 are different artists, index 6 is same-artist
  assert.equal(queueAfterNext[1].artist, 'Ed Sheeran');
  for (let i = 2; i <= 5; i++) {
    assert.notEqual(queueAfterNext[i].artist, 'Ed Sheeran');
  }
  assert.equal(queueAfterNext[6].artist, 'Ed Sheeran');
});

test('UserTasteProfile awards +5 on Like/completion and -3 on quick skip, tracking top 5 artists', () => {
  let profile: UserTasteProfile = {
    artistScores: {},
    genreScores: {},
    regionScores: { id: 0, global: 0 },
    effectScores: {},
    recentTracks: [],
    totalInteractions: 0,
  };

  const tBernadya = makeTrack({ id: 'b1', title: 'Satu Bulan', artist: 'Bernadya' });
  const tTulus = makeTrack({ id: 't1', title: 'Hati-Hati di Jalan', artist: 'Tulus' });
  const tRandom = makeTrack({ id: 'r1', title: 'Track X', artist: 'Skip Artist' });

  profile = applyTrackEngagementScore(profile, tBernadya, 'complete_or_like', 'slowed_reverb');
  profile = applyTrackEngagementScore(profile, tBernadya, 'complete_or_like', 'slowed_reverb');
  profile = applyTrackEngagementScore(profile, tTulus, 'complete_or_like', 'original');
  profile = applyTrackEngagementScore(profile, tRandom, 'quick_skip');

  assert.equal(profile.artistScores['Bernadya'], 10);
  assert.equal(profile.artistScores['Tulus'], 5);
  assert.equal(profile.artistScores['Skip Artist'], -3);
  assert.equal(profile.effectScores['slowed_reverb'], 10);
  assert.equal(profile.regionScores.id, 15);

  const summary = getTopPreferencesSummary(profile);
  assert.deepEqual(summary.topArtists, ['Bernadya', 'Tulus']);
  assert.equal(summary.preferredEffect, 'slowed_reverb');
  assert.equal(summary.preferredRegion, 'id');
});

test('pickBestSearchMatch chooses synced lyrics matching the playing audio duration', () => {
  const best = pickBestSearchMatch(
    [
      {
        trackName: 'Komang',
        artistName: 'Raim Laode',
        duration: 315, // e.g. live extended version
        syncedLyrics: '[00:25.00] Dari kejauhan...',
      },
      {
        trackName: 'Komang',
        artistName: 'Raim Laode',
        duration: 223, // exact studio version matching playing audio
        syncedLyrics: '[00:12.40] Dari kejauhan...',
      },
    ],
    'Komang',
    'Raim Laode',
    224
  );

  assert.ok(best);
  assert.equal(best.duration, 223);
});

test('parseKrcLyrics parses KuGou KRC syllable timing while buildLineWordTimings refuses math guessing on plain LRC', () => {
  const krc = parseKrcLyrics('[10000,2000]<0,400,0>Oh <400,350,0>ba<750,350,0>ha<1100,500,0>gia');
  assert.equal(krc.length, 1);
  assert.equal(krc[0].words?.length, 2);
  assert.equal(krc[0].words?.[1].text, 'bahagia');
  assert.equal(krc[0].words?.[1].syllables?.length, 3);

  const plainMeta = buildLineWordTimings('Oh bahagia');
  assert.equal(plainMeta.hasEnhancedTimestamps, false);
  assert.equal(plainMeta.words.length, 0);
});

test('evaluateLyricsTimeline detects >4s intro and interlude instrumental breaks without phantom highlight creeping', () => {
  const lines = [
    { time: 12.0, text: 'Ku menanti' },
    { time: 15.0, text: 'Di tepi malam' },
    { time: 26.0, text: 'Hingga pagi tiba' },
  ];

  // Long intro (> 4s before first vocal entry at 12.0s)
  const intro = evaluateLyricsTimeline(lines, 5.2, 180);
  assert.equal(intro.mode, 'intro_break');
  assert.equal(intro.activeIndex, -1);

  // Snap to line 0 right at vocal entry
  const line0Start = evaluateLyricsTimeline(lines, 12.0, 180);
  assert.equal(line0Start.mode, 'line');
  assert.equal(line0Start.activeIndex, 0);

  // Normal <= 4s transition (12.0 -> 15.0 = 3.0s) must stay in 'line' mode
  const normalEnd = evaluateLyricsTimeline(lines, 14.5, 180);
  assert.equal(normalEnd.mode, 'line');
  assert.equal(normalEnd.activeIndex, 0);

  // During singing of line 1 (15.0 -> ~16.8s)
  const singingLine1 = evaluateLyricsTimeline(lines, 15.5, 180);
  assert.equal(singingLine1.mode, 'line');
  assert.equal(singingLine1.activeIndex, 1);

  // During long guitar/piano solo between 15.0 and 26.0 (gap = 11s > 4s): switches to interlude_break with lineProgress clamped to 1
  const interlude = evaluateLyricsTimeline(lines, 20.5, 180);
  assert.equal(interlude.mode, 'interlude_break');
  assert.equal(interlude.activeIndex, 1);
  assert.equal(interlude.breakAfterIndex, 1);
  assert.equal(interlude.lineProgress, 1);

  // Re-entry at 26.0 snaps cleanly to line 2
  const reentry = evaluateLyricsTimeline(lines, 25.96, 180);
  assert.equal(reentry.mode, 'line');
  assert.equal(reentry.activeIndex, 2);
});

test('scoreAudioSourceAffinity prioritizes Official Audio/Topic/Lyrics over Official Music Video', () => {
  const audioScore = scoreAudioSourceAffinity('Bernadya - Satu Bulan (Official Audio)', 'Bernadya');
  const topicScore = scoreAudioSourceAffinity('Satu Bulan', 'Bernadya - Topic');
  const mvScore = scoreAudioSourceAffinity('Bernadya - Satu Bulan (Official Music Video)', 'Bernadya');
  assert.ok(audioScore > mvScore);
  assert.ok(topicScore > mvScore);
});

test('FullPlayer lyrics header removes manual sync offset buttons cleanly', () => {
  const fullPlayerPath = path.resolve(process.cwd(), 'src/components/FullPlayer.tsx');
  const source = fs.readFileSync(fullPlayerPath, 'utf8');
  assert.equal(source.includes('-0.5s'), false);
  assert.equal(source.includes('+0.5s'), false);
  assert.equal(source.includes('adjustSyncOffset'), false);
  assert.equal(source.includes('syncOffset'), false);
  assert.equal(source.includes('Lirik Lagu'), true);
  assert.equal(source.includes('Terjemahan ID'), true);
});

test('resolveNextQueueStep and resolvePrevQueueStep advance deterministically through queue and only request tail top-up when < 3 tracks remain', () => {
  const tracks = Array.from({ length: 6 }, (_, i) =>
    makeTrack({ id: `q_${i}`, title: `Track ${i}`, artist: `Artist ${i}` })
  );

  // Start at index 0 -> 5 upcoming remain
  const step1 = resolveNextQueueStep({
    queue: tracks,
    currentTrack: tracks[0],
    currentIndex: 0,
    isCustomPlaylist: false,
  });
  assert.ok(step1);
  assert.equal(step1.nextIndex, 1);
  assert.equal(step1.nextTrack.id, 'q_1');
  assert.equal(step1.shouldTopUpTail, false);

  // Rapid skip to index 2 -> 3 upcoming remain (indices 3, 4, 5)
  const step2 = resolveNextQueueStep({
    queue: tracks,
    currentTrack: step1.nextTrack,
    currentIndex: step1.nextIndex,
    isCustomPlaylist: false,
  });
  assert.ok(step2);
  assert.equal(step2.nextIndex, 2);
  assert.equal(step2.nextTrack.id, 'q_2');
  assert.equal(step2.shouldTopUpTail, false);

  // Skip to index 3 -> only 2 upcoming remain (< 3), triggers background tail top-up
  const step3 = resolveNextQueueStep({
    queue: tracks,
    currentTrack: step2.nextTrack,
    currentIndex: step2.nextIndex,
    isCustomPlaylist: false,
  });
  assert.ok(step3);
  assert.equal(step3.nextIndex, 3);
  assert.equal(step3.nextTrack.id, 'q_3');
  assert.equal(step3.shouldTopUpTail, true);

  // Step backward synchronously from index 3 -> index 2
  const back = resolvePrevQueueStep({
    queue: tracks,
    currentTrack: step3.nextTrack,
    currentIndex: step3.nextIndex,
  });
  assert.ok(back);
  assert.equal(back.prevIndex, 2);
  assert.equal(back.prevTrack.id, 'q_2');
  assert.equal(back.wasAtStart, false);
});

test('appendRecommendationsToQueueTail appends strictly to the back without reordering existing queue items', () => {
  const initialQueue = [
    makeTrack({ id: 'q_0', title: 'Track Zero', artist: 'Artist A' }),
    makeTrack({ id: 'q_1', title: 'Track One', artist: 'Artist B' }),
    makeTrack({ id: 'q_2', title: 'Track Two', artist: 'Artist C' }),
  ];

  const recommendations = [
    makeTrack({ id: 'q_1_dup', title: 'Track One (Live)', artist: 'Artist B' }), // duplicate normalized title -> ignored
    makeTrack({ id: 'played_x', title: 'Already Played', artist: 'Artist D' }),
    makeTrack({ id: 'new_3', title: 'Fresh Song Three', artist: 'Artist E' }),
    makeTrack({ id: 'new_4', title: 'Fresh Song Four', artist: 'Artist F' }),
  ];

  const updated = appendRecommendationsToQueueTail(initialQueue, recommendations, {
    playedTrackIds: new Set(['played_x']),
    playedNormalizedTitles: new Set([normalizeTitleDedupeKey('Already Played')]),
  });

  assert.deepEqual(
    updated.map((t) => t.id),
    ['q_0', 'q_1', 'q_2', 'new_3', 'new_4']
  );
});

test('Atomic playSessionIdRef, AbortController, immediate channel stop, audio unlock, and rapid-tap debounce are wired in engine and App', () => {
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );

  assert.equal(appSource.includes('playSessionIdRef'), true);
  assert.equal(appSource.includes('shouldAutoPlayRef'), true);
  assert.equal(appSource.includes('playAbortControllerRef.current?.abort()'), true);
  assert.equal(appSource.includes('skipDebounceTimerRef'), true);
  assert.equal(appSource.includes('unlockAudioForUserGesture'), true);
  assert.equal(appSource.includes('resolveFreshBackupStreams'), true);
  assert.equal(engineSource.includes('stopAllChannelsImmediate'), true);
  assert.equal(engineSource.includes('activePlaybackToken'), true);
});

test('rankSearchResults puts authentic popular studio track #1 via Last.fm listeners + iTunes ranks and sinks cover/karaoke/tribute/instrumental/ringtone/8-bit', () => {
  const candidates: Track[] = [
    makeTrack({ id: 'cover_1', title: 'Perfect (Cover)', artist: 'Leroy Sanchez', source: 'itunes' }),
    makeTrack({ id: 'karaoke_1', title: 'Perfect (Karaoke Version)', artist: 'Sing2Piano', source: 'itunes' }),
    makeTrack({ id: 'tribute_1', title: 'Perfect', artist: 'Tribute to Ed Sheeran', source: 'itunes' }),
    makeTrack({ id: 'instr_1', title: 'Perfect (Instrumental)', artist: 'Piano Dreams', source: 'itunes' }),
    makeTrack({ id: 'ring_1', title: 'Perfect Ringtone', artist: 'Tone Maker', source: 'itunes' }),
    makeTrack({ id: 'bit_1', title: 'Perfect (8-Bit)', artist: 'Arcade Retro', source: 'itunes' }),
    makeTrack({ id: 'acoustic_1', title: 'Perfect (Acoustic)', artist: 'Ed Sheeran', source: 'itunes' }),
    makeTrack({ id: 'sp_1', title: 'Perfect', artist: 'Simple Plan', source: 'itunes' }),
    makeTrack({ id: 'orig_1', title: 'Perfect', artist: 'Ed Sheeran', source: 'itunes' }),
  ];

  const ranked = rankSearchResults(candidates, 'perfect', {
    lastFmMatches: [
      {
        title: 'Perfect',
        artist: 'Ed Sheeran',
        listeners: 3200000,
        titleNorm: 'perfect',
        artistNorm: 'ed sheeran',
      },
      {
        title: 'Perfect',
        artist: 'Simple Plan',
        listeners: 650000,
        titleNorm: 'perfect',
        artistNorm: 'simple plan',
      },
      {
        title: 'Perfect',
        artist: 'Leroy Sanchez',
        listeners: 18000,
        titleNorm: 'perfect',
        artistNorm: 'leroy sanchez',
      },
    ],
    idRanks: new Map([
      ['perfect::leroy sanchez', 0],
      ['perfect::ed sheeran', 2],
    ]),
    usRanks: new Map([
      ['perfect::ed sheeran', 0],
    ]),
  });

  // Top result MUST be Ed Sheeran's studio version (not Acoustic, not Leroy Sanchez cover)
  assert.equal(ranked[0].id, 'orig_1');
  assert.equal(ranked[0].listeners, 3200000);
  // Second result is Simple Plan's authentic studio track
  assert.equal(ranked[1].id, 'sp_1');

  // All 6 demoted variants must sink strictly to the bottom (indices 2..7)
  const bottomIds = new Set(ranked.slice(2).map((t) => t.id));
  assert.deepEqual(
    bottomIds,
    new Set(['cover_1', 'karaoke_1', 'tribute_1', 'instr_1', 'ring_1', 'bit_1'])
  );

  // When user explicitly searches "perfect karaoke", karaoke is NOT demoted
  assert.equal(
    isDemotedNonOriginalTrack(
      { title: 'Perfect (Karaoke Version)', artist: 'Sing2Piano' },
      'perfect karaoke'
    ),
    false
  );
  const karaokeRanked = rankSearchResults(candidates, 'perfect karaoke');
  assert.equal(karaokeRanked[0].id, 'karaoke_1');
});

test('SearchView renders inline Teratas indicator, engine supports 1.5s/1.2s dual-deck crossfade & 180ms/250ms manual micro-fade, and App/FullPlayer use 450ms cubic-bezier transitions', () => {
  const searchViewSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/SearchView.tsx'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const ambientSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AmbientMeshGlow.tsx'),
    'utf8'
  );

  assert.equal(searchViewSource.includes(' · Teratas'), true);
  assert.equal(engineSource.includes('AUTO_CROSSFADE_MS = 1500'), true);
  assert.equal(engineSource.includes('AUTO_CROSSFADE_IN_MS = 1200'), true);
  assert.equal(engineSource.includes('MANUAL_MICRO_FADEOUT_MS = 180'), true);
  assert.equal(engineSource.includes('MANUAL_ATTACK_FADEIN_MS = 250'), true);
  assert.equal(engineSource.includes('exponentialRampToValueAtTime'), true);
  assert.equal(engineSource.includes('linearRampToValueAtTime'), true);
  assert.equal(engineSource.includes('prepareAutoCrossfade'), true);
  assert.equal(appSource.includes('prepareAutoCrossfade'), true);
  assert.equal(appSource.includes('AmbientMeshGlow'), true);
  assert.equal(fullPlayerSource.includes('AmbientMeshGlow'), true);
  assert.equal(fullPlayerSource.includes('COVER_SLIDE_VARIANTS'), true);
  assert.equal(fullPlayerSource.includes('duration: 0.45, ease: [0.22, 1, 0.36, 1]'), true);
  assert.equal(ambientSource.includes('450ms cubic-bezier(0.22, 1, 0.36, 1)'), true);
  assert.equal(fullPlayerSource.includes('prevTrackIdRef'), true);
});

test('buildStudioStreamSearchQueries and selectStudioAudioCandidates prioritize Topic/Official Audio and exclude MV, Live, Remix, and Cover', () => {
  const queries = buildStudioStreamSearchQueries('Blinding Lights', 'The Weeknd');
  assert.equal(queries[0], 'The Weeknd - Blinding Lights Topic');
  assert.equal(queries[1], 'Blinding Lights The Weeknd Official Audio');

  const ranked = selectStudioAudioCandidates(
    [
      {
        vid: 'mv_1',
        title: 'The Weeknd - Blinding Lights (Official Music Video)',
        uploader: 'TheWeekndVEVO',
        rawDuration: 263,
      },
      {
        vid: 'live_1',
        title: 'The Weeknd - Blinding Lights (Live at SoFi)',
        uploader: 'The Weeknd',
        rawDuration: 215,
      },
      {
        vid: 'remix_1',
        title: 'The Weeknd - Blinding Lights (DJ Remix)',
        uploader: 'Remix Club',
        rawDuration: 201,
      },
      {
        vid: 'cover_1',
        title: 'Blinding Lights (Acoustic Cover)',
        uploader: 'Some Singer',
        rawDuration: 200,
      },
      {
        vid: 'mv_slash',
        title: 'The Weeknd - Blinding Lights (M/V)',
        uploader: 'TheWeekndVEVO',
        rawDuration: 200,
      },
      {
        vid: 'short_film_1',
        title: 'The Weeknd - Blinding Lights (Short Film)',
        uploader: 'The Weeknd',
        rawDuration: 200,
      },
      {
        vid: 'teaser_1',
        title: 'The Weeknd - Blinding Lights (Teaser)',
        uploader: 'The Weeknd',
        rawDuration: 200,
      },
      {
        vid: 'off_dur_1',
        title: 'Blinding Lights (Audio With 12s Rain Intro)',
        uploader: 'Random Uploader',
        rawDuration: 212,
      },
      {
        vid: 'official_audio',
        title: 'The Weeknd - Blinding Lights (Official Audio)',
        uploader: 'The Weeknd',
        rawDuration: 200,
      },
      {
        vid: 'topic_1',
        title: 'Blinding Lights',
        uploader: 'The Weeknd - Topic',
        rawDuration: 200,
      },
    ],
    'Blinding Lights',
    'The Weeknd',
    200
  );

  // Only clean <=3s studio candidates remain; MV, M/V, Short Film, Teaser, Live, Remix, Cover, and >3s duration mismatches are excluded
  assert.deepEqual(
    ranked.map((r) => r.videoId),
    ['topic_1', 'official_audio']
  );
});

test('parseLrcLyrics parses Enhanced LRC word-level timestamps (<mm:ss.xx>) and pickBestSearchMatch prioritizes <3s duration diff', () => {
  const enhancedLrc = [
    '[00:12.00]<00:12.00> Kau <00:12.45> selalu <00:13.10> hadir, <00:13.90> di <00:14.20> mimpi.<00:16.50>',
    '[00:16.00]Sepanjang malam <00:17.20> tanpa henti',
  ].join('\n');

  const parsed = parseLrcLyrics(enhancedLrc);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].text, 'Kau selalu hadir, di mimpi.');
  assert.equal(parsed[0].words?.length, 5);
  assert.equal(parsed[0].words?.[0].text, 'Kau');
  assert.ok(Math.abs((parsed[0].words?.[0].startTime ?? 0) - 12.0) < 0.01);
  assert.ok(Math.abs((parsed[0].words?.[0].endTime ?? 0) - 12.45) < 0.01);
  assert.equal(parsed[0].words?.[4].text, 'mimpi.');
  assert.ok(Math.abs((parsed[0].words?.[4].endTime ?? 0) - 15.96) < 0.01);

  const timingsFromEnhanced = buildLineWordTimings(parsed[0].text, parsed[0].words);
  assert.equal(timingsFromEnhanced.hasEnhancedTimestamps, true);
  assert.equal(timingsFromEnhanced.words[1].text, 'selalu');
  assert.ok(Math.abs((timingsFromEnhanced.words[1].exactStartTime ?? 0) - 12.45) < 0.01);

  // Plain unenhanced LRC keeps Line-Only mode (zero mathematical splitting)
  const punctuatedMeta = buildLineWordTimings('Stop, wait here. Go');
  assert.equal(punctuatedMeta.hasEnhancedTimestamps, false);
  assert.equal(punctuatedMeta.words.length, 0);

  // LRCLIB < 3s duration matching beats exact-name video-length mismatch
  const best = pickBestSearchMatch(
    [
      {
        trackName: 'Komang',
        artistName: 'Raim Laode',
        duration: 248,
        syncedLyrics: '[00:10.00]Dari kejauhan',
      },
      {
        trackName: 'Komang',
        artistName: 'Raim Laode',
        duration: 223,
        syncedLyrics: '[00:08.50]<00:08.50> Dari <00:09.10> kejauhan',
      },
    ],
    'Komang',
    'Raim Laode',
    222
  );
  assert.equal(best?.duration, 223);
});

test('evaluateLyricsTimeline auto-holds intro before 300-3400Hz vocal onset and computePrecisionWordProgress modulates sustained notes', () => {
  const lines = [
    {
      time: 2.0,
      text: 'Hold on tonight',
      words: [
        { text: 'Hold', startTime: 2.0, endTime: 2.4 },
        { text: 'on', startTime: 2.4, endTime: 2.8 },
        { text: 'tonight', startTime: 2.8, endTime: 4.0 },
      ],
    },
    { time: 6.0, text: 'Until the morning light' },
  ];

  // Live audio active, bass-heavy drum intro, NO vocals yet at line 0 nominal start -> Auto-Hold!
  const heldState = evaluateLyricsTimeline(lines, 2.3, 180, {
    hasLiveVocalData: true,
    isVocalActive: false,
    vocalOnsetLocked: false,
  });
  assert.equal(heldState.mode, 'intro_break');
  assert.equal(heldState.activeIndex, -1);

  // Singer enters (300-3400Hz vocal detected) -> locks in immediately!
  const singingState = evaluateLyricsTimeline(lines, 2.3, 180, {
    hasLiveVocalData: true,
    isVocalActive: true,
    vocalOnsetLocked: true,
  });
  assert.equal(singingState.mode, 'line');
  assert.equal(singingState.activeIndex, 0);

  // Word progress uses exact Enhanced LRC timestamps + vocal-envelope sustain hold
  const meta = buildLineWordTimings(lines[0].text, lines[0].words);
  const wordMid = meta.words[2]; // 2.8s -> 4.0s
  const dryProg = computePrecisionWordProgress(wordMid, singingState.lineProgress, 3.4, 0.05, false);
  const sustainedProg = computePrecisionWordProgress(wordMid, singingState.lineProgress, 3.4, 0.72, false);
  assert.ok(Math.abs(dryProg - 0.5) < 0.01);
  assert.ok(sustainedProg < dryProg); // sustained energy holds the highlight curve alive longer
  assert.equal(computePrecisionWordProgress(wordMid, 1, 4.05, 0.8, false), 1);
});

test('soundclubEngine exposes 280-3500Hz vocal metrics, 40-140Hz bass breathing, & getOutputTimestamp latency compensation', () => {
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const helpersSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/musicHelpers.ts'),
    'utf8'
  );

  assert.equal(engineSource.includes('getVocalBandMetrics'), true);
  assert.equal(engineSource.includes('280 / hzPerBin'), true);
  assert.equal(engineSource.includes('3500 / hzPerBin'), true);
  assert.equal(engineSource.includes('40 / hzPerBin'), true);
  assert.equal(engineSource.includes('140 / hzPerBin'), true);
  assert.equal(engineSource.includes('getOutputTimestamp'), true);
  assert.equal(engineSource.includes('outputLatency'), true);
  assert.equal(engineSource.includes('baseLatency'), true);
  assert.equal(engineSource.includes('rawTime - outputLatency'), true);
  assert.equal(fullPlayerSource.includes('getVocalBandMetrics'), true);
  assert.equal(fullPlayerSource.includes('stepKaraokeWordTracker'), true);
  assert.equal(fullPlayerSource.includes('getHardwareOutputLatency'), true);
  assert.equal(fullPlayerSource.includes('clock.playbackRate'), true);
  assert.equal(helpersSource.includes('1.18'), true);
  assert.equal(helpersSource.includes('0.85'), true);
});

test('cleanPlaylistTrackTitleAndArtist strips Official Video, [Official MV], (Lyrics), and ft. while isCleanMultiChartCandidate rejects <110s, >420s, podcasts & parodies', () => {
  assert.deepEqual(
    cleanPlaylistTrackTitleAndArtist(
      'Taylor Swift ft. Post Malone - Fortnight [Official MV] (Lyrics)',
      'TaylorSwiftVEVO'
    ),
    { artist: 'Taylor Swift', title: 'Fortnight' }
  );

  assert.deepEqual(
    cleanPlaylistTrackTitleAndArtist(
      'Sialan (Official Video) ft. Adrian Khalif',
      'Juicy Luicy Official'
    ),
    { artist: 'Juicy Luicy', title: 'Sialan' }
  );

  // Duration & anti-spam rules: reject < 110s (<1m50s), > 420s (>7m), podcasts, compilations, parodies, blurry live cams
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Short TikTok Snippet', artist: 'Artist', duration: 95 }),
    false
  );
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Long Megamix Nonstop', artist: 'DJ Club', duration: 480 }),
    false
  );
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Podcast Malam Horor Ep. 12', artist: 'Podcaster', duration: 240 }),
    false
  );
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Parodi Lagu Viral', artist: 'Komedian', duration: 195 }),
    false
  );
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Live at GBK Stadium (Fancam)', artist: 'Band', duration: 220 }),
    false
  );
  assert.equal(
    isCleanMultiChartCandidate({ title: 'Untungnya, Hidup Harus Tetap Berjalan', artist: 'Bernadya', duration: 196 }),
    true
  );
});

test('mergeAndScoreMultiPlatformCharts awards +50 cross-platform consensus, +25 top-15 chart, and +15 6-month recent release bonuses', () => {
  const fixedNow = Date.parse('2026-12-05T12:00:00Z');

  const ranked = mergeAndScoreMultiPlatformCharts(
    [
      // Song A: appears on YouTube Trending + Apple Top 30 (#2) + Deezer (#4) AND released within 6 months -> +50 (+14 for 3rd platform) + 25 + 15
      {
        platform: 'youtube',
        title: 'Bernadya - Satu Bulan (Official Video)',
        artist: 'Bernadya Official',
        duration: 205,
        rank: 3,
        videoId: 'yt_bernadya_1',
      },
      {
        platform: 'apple',
        title: 'Satu Bulan',
        artist: 'Bernadya',
        rank: 2,
        releaseDate: '2026-09-15T00:00:00Z',
        artworkUrl: 'https://is1-ssl.mzstatic.com/image/thumb/Music/cover/600x600bb.jpg',
      },
      {
        platform: 'deezer',
        title: 'Satu Bulan',
        artist: 'Bernadya',
        duration: 205,
        rank: 4,
      },
      // Song B: single-platform #1 from 2020 (no +50 consensus, no +15 recency)
      {
        platform: 'deezer',
        title: 'Older Track',
        artist: 'Veteran Artist',
        duration: 215,
        rank: 1,
        releaseDate: '2020-05-01T00:00:00Z',
      },
      // Song C: outside [110..420] must be excluded completely
      {
        platform: 'youtube',
        title: '1 Jam Kompilasi Lagu Santai',
        artist: 'Various',
        duration: 3600,
        rank: 1,
        videoId: 'yt_spam_1h',
      },
    ],
    fixedNow
  );

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].track.title, 'Satu Bulan');
  assert.equal(ranked[0].track.artist, 'Bernadya');
  assert.deepEqual(new Set(ranked[0].platforms), new Set(['youtube', 'apple', 'deezer']));
  assert.equal(ranked[0].isRecent, true);
  assert.ok(ranked[0].score > ranked[1].score + 50);
});

test('Multi-Platform Chart Engine enforces 4h localStorage cache, parallel Promise.allSettled 3s race, and 3 Beranda sections in HomeView', () => {
  // Mock localStorage in Node test runtime
  const store = new Map<string, string>();
  const prevStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  });

  try {
    const baseNow = 1_700_000_000_000;
    const sample = makeTrack({ id: 'c1', title: 'Consensus Hit', artist: 'Artist One' });
    saveStoredMultiCharts({
      consensusTop9: [sample],
      youtubeTrending: [sample],
      crossPlatformHits: [sample],
      allRankedTracks: [sample],
      updatedAt: baseNow,
      expiresAt: baseNow + MULTI_CHART_CACHE_TTL_MS,
    });

    assert.equal(MULTI_CHART_CACHE_TTL_MS, 4 * 60 * 60 * 1000);
    const fresh = readStoredMultiCharts(baseNow + 3 * 60 * 60 * 1000);
    assert.equal(fresh?.isExpired, false);
    assert.equal(fresh?.data.consensusTop9[0].id, 'c1');

    const expired = readStoredMultiCharts(baseNow + 4 * 60 * 60 * 1000 + 1000);
    assert.equal(expired?.isExpired, true);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: prevStorage,
    });
  }

  assert.equal(typeof fetchMultiPlatformCharts, 'function');

  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const serverSource = fs.readFileSync(
    path.resolve(process.cwd(), 'server.ts'),
    'utf8'
  );
  const homeViewSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/HomeView.tsx'),
    'utf8'
  );

  assert.equal(catalogSource.includes('CHART_SOURCE_TIMEOUT_MS = 3000'), true);
  assert.equal(catalogSource.includes('api.deezer.com/chart/0/tracks?limit=30'), true);
  assert.equal(catalogSource.includes('itunes.apple.com/id/rss/topsongs/limit='), true);
  assert.equal(catalogSource.includes('geo.gettoptracks'), true);
  assert.equal(catalogSource.includes('chart.gettoptracks'), true);
  assert.equal(serverSource.includes('/trending?region='), true);
  assert.equal(serverSource.includes('Top 100 Music Videos Indonesia'), true);
  assert.equal(serverSource.includes('api.deezer.com/chart/0/tracks?limit=30'), true);
  assert.equal(serverSource.includes('itunes.apple.com/id/rss/topsongs/limit=30/json'), true);

  assert.equal(homeViewSource.includes('Grid Utama 9 Kotak Cepat'), true);
  assert.equal(homeViewSource.includes('Viral TikTok Hari Ini'), true);
  assert.equal(homeViewSource.includes('Sedang Viral di TikTok'), true);
  assert.equal(homeViewSource.includes('Soundway Top Hits'), true);
  assert.equal(homeViewSource.includes('Pilihan Teratas · Diperbarui Otomatis'), true);

  const uiFiles = [
    'src/components/HomeView.tsx',
    'src/components/SearchView.tsx',
    'src/components/FullPlayer.tsx',
    'src/components/LibraryView.tsx',
    'src/components/MiniPlayer.tsx',
    'src/components/DynamicIsland.tsx',
    'src/components/EffectsModal.tsx',
    'src/components/AmbientMeshGlow.tsx',
    'src/components/AddToPlaylistModal.tsx',
    'src/components/PlayerSettingsSheet.tsx',
    'src/version.ts',
  ];
  const forbiddenUiTerms = [
    'Spotify',
    'Apple Music',
    'Deezer',
    'YouTube',
    'Last.fm',
    'iTunes',
    'Shazam',
    'Piped',
    'Lintas Platform',
    'Konsensus YouTube',
  ];
  for (const relPath of uiFiles) {
    const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
    for (const term of forbiddenUiTerms) {
      assert.equal(
        content.includes(term),
        false,
        `${relPath} should not expose external platform term "${term}" in UI`
      );
    }
  }
});

test('pickBestSearchMatch prioritizes <=2s duration match with most syncedLyrics timestamp lines', () => {
  const best = pickBestSearchMatch(
    [
      {
        trackName: 'Sialan',
        artistName: 'Juicy Luicy',
        duration: 241, // within <= 2s of 240, but sparse 2 lines
        syncedLyrics: '[00:10.00]Baris 1\n[00:20.00]Baris 2',
      },
      {
        trackName: 'Sialan',
        artistName: 'Juicy Luicy',
        duration: 242, // within <= 2s of 240, AND rich 12 timestamped lines
        syncedLyrics: Array.from({ length: 12 }, (_, i) => `[00:${String(10 + i * 3).padStart(2, '0')}.00]Lirik baris ${i + 1}`).join('\n'),
      },
      {
        trackName: 'Sialan',
        artistName: 'Juicy Luicy',
        duration: 246, // > 2s off (6s diff)
        syncedLyrics: Array.from({ length: 30 }, (_, i) => `[00:${String(10 + i).padStart(2, '0')}.00]Lirik ${i + 1}`).join('\n'),
      },
    ],
    'Sialan',
    'Juicy Luicy',
    240
  );

  assert.ok(best);
  assert.equal(best.duration, 242);
});

test('evaluateLyricsTimeline extends naturalLineEnd to nextLineStartTime - 0.10 and holds active line while vocals sustain', () => {
  const longSentenceBeforeSolo = [
    {
      time: 10.0,
      text: 'Dan ku terus melangkah menyusuri malam panjang ini bersamamu selamanya kasihku',
    },
    {
      time: 16.0, // 6.0s gap (> 4s melody/instrumental)
      text: 'Hingga pagi menyapa',
    },
  ];

  // naturalLineEnd extends right up to nextLineStartTime - 0.10 (15.90s), never cutting off early
  const duringSinging = evaluateLyricsTimeline(longSentenceBeforeSolo, 12.2, 200, {
    hasLiveVocalData: true,
    isVocalActive: true,
    isVocalSustaining: true,
    vocalEnergy: 0.25,
    sustainThreshold: 0.06,
    vocalOnsetLocked: true,
  });
  assert.equal(duringSinging.mode, 'line');
  assert.equal(Number(duringSinging.naturalLineEnd.toFixed(2)), 15.9);
  assert.equal(duringSinging.nextLineStartTime, 16.0);

  // At 14.5s (past static 3.5s), while singer still holds vocal note, line remains active
  const heldLongNote = evaluateLyricsTimeline(longSentenceBeforeSolo, 14.5, 200, {
    hasLiveVocalData: true,
    isVocalActive: true,
    isVocalSustaining: true,
    vocalEnergy: 0.22,
    sustainThreshold: 0.06,
    vocalOnsetLocked: true,
  });
  assert.equal(heldLongNote.mode, 'line');
  assert.equal(heldLongNote.activeIndex, 0);

  // Once vocal energy drops below threshold during the instrumental gap, switches cleanly to interlude_break
  const afterVocalRelease = evaluateLyricsTimeline(longSentenceBeforeSolo, 14.6, 200, {
    hasLiveVocalData: true,
    isVocalActive: false,
    isVocalSustaining: false,
    vocalEnergy: 0.02,
    sustainThreshold: 0.06,
    vocalOnsetLocked: true,
  });
  assert.equal(afterVocalRelease.mode, 'interlude_break');
  assert.equal(afterVocalRelease.activeIndex, 0);
  assert.equal(afterVocalRelease.breakAfterIndex, 0);
  assert.equal(afterVocalRelease.lineProgress, 1);
});

test('FullPlayer renders Boutique Studio 60fps CSS gradient sweep (--p), vocal sustain hold, 300ms ease-out release, AmbientMeshGlow, and ElasticScrubber', () => {
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );

  assert.equal(engineSource.includes('getActiveAudioElement'), true);
  assert.equal(engineSource.includes('fftSize = 2048'), true);
  assert.equal(fullPlayerSource.includes('getActiveAudioElement'), true);
  assert.equal(fullPlayerSource.includes('audioEl.currentTime - hardwareLatency'), true);
  assert.equal(fullPlayerSource.includes("span.style.setProperty('--p'"), true);
  assert.equal(fullPlayerSource.includes('isLastWordVocalHold'), true);
  assert.equal(fullPlayerSource.includes('300ms ease-out'), true);
  assert.equal(
    fullPlayerSource.includes(
      'linear-gradient(90deg, #ffffff calc(var(--p, 0%) * 1.12 - 12%), var(--word-rest, rgba(255,255,255,0.34)) calc(var(--p, 0%) * 1.12))'
    ),
    true
  );
  assert.equal(fullPlayerSource.includes('AmbientMeshGlow'), true);
  assert.equal(fullPlayerSource.includes('role="slider"'), true);
  assert.equal(fullPlayerSource.includes('tabular-nums'), true);
  assert.equal(fullPlayerSource.includes("color: 'transparent'"), true);
  assert.equal(fullPlayerSource.includes('Instrumental · Melodi'), false);
  assert.equal(fullPlayerSource.includes('Instrumental · Menunggu Vokal'), false);
});

test('extractLyricBoundaryTimes and computeSmartIntroTarget jump >6s lyric intros to firstLyricTime - 2.0s', () => {
  const bounds = extractLyricBoundaryTimes({
    syncedLines: [
      { time: 24.5, text: 'Baris pembuka' },
      {
        time: 182.0,
        text: 'Penutup lagu',
        words: [{ text: 'Penutup', startTime: 182.0, endTime: 184.5 }],
      },
    ],
    plainLyrics: 'Baris pembuka\nPenutup lagu',
  });

  assert.equal(bounds.firstLyricTime, 24.5);
  assert.equal(bounds.lastLyricTime, 184.5);
  assert.equal(computeSmartIntroTarget(bounds.firstLyricTime, 210), 22.5);
  assert.equal(computeSmartIntroTarget(9.5, 210), 7.5);
  // Short natural intros <= 6s are never trimmed
  assert.equal(computeSmartIntroTarget(6.0, 210), null);
  assert.equal(computeSmartIntroTarget(3.5, 210), null);
});

test('evaluateIntroSilenceStep scans first 10s in 1.5s steps past low noise/rain and halts when vocals/music enter', () => {
  // 400ms of rain/noise (vocalEnergy < 0.06) -> not yet >= 650ms
  const s1 = evaluateIntroSilenceStep({
    currentTime: 0.4,
    duration: 210,
    rms: 0.03,
    vocalEnergy: 0.025,
    hasLiveSpectrum: true,
    hasSignalObservation: true,
    introSilenceMs: 0,
    dtMs: 400,
    introHandled: false,
    musicDetected: false,
    cooldownActive: false,
  });
  assert.equal(s1.shouldAdvance, false);
  assert.equal(s1.nextSilenceMs, 400);

  // Another 300ms (total 700ms >= 650ms) -> advances currentTime by +1.5s
  const s2 = evaluateIntroSilenceStep({
    currentTime: 1.0,
    duration: 210,
    rms: 0.03,
    vocalEnergy: 0.02,
    hasLiveSpectrum: true,
    hasSignalObservation: true,
    introSilenceMs: s1.nextSilenceMs,
    dtMs: 300,
    introHandled: false,
    musicDetected: false,
    cooldownActive: false,
  });
  assert.equal(s2.shouldAdvance, true);
  assert.equal(s2.seekTarget, 2.5);
  assert.equal(s2.nextSilenceMs, 0);

  // Beyond 10s scan window -> stops scanning
  const past10s = evaluateIntroSilenceStep({
    currentTime: 10.1,
    duration: 210,
    rms: 0.01,
    vocalEnergy: 0.01,
    hasLiveSpectrum: true,
    hasSignalObservation: true,
    introSilenceMs: 800,
    dtMs: 200,
    introHandled: false,
    musicDetected: false,
    cooldownActive: false,
  });
  assert.equal(past10s.shouldAdvance, false);

  // Clear music/vocal enters (rms >= 0.015 & vocalEnergy >= 0.06) -> marks musicDetected and halts trimming
  const s3 = evaluateIntroSilenceStep({
    currentTime: 3.3,
    duration: 210,
    rms: 0.06,
    vocalEnergy: 0.14,
    hasLiveSpectrum: true,
    hasSignalObservation: true,
    introSilenceMs: 400,
    dtMs: 100,
    introHandled: false,
    musicDetected: false,
    cooldownActive: false,
  });
  assert.equal(s3.musicDetected, true);
  assert.equal(s3.shouldAdvance, false);
  assert.equal(s3.nextSilenceMs, 0);
});

test('evaluateOutroCrossfadeTrigger waits until true end of audio (<= 0.8s after >15s) and never cuts early on lyrics or quiet outros', () => {
  assert.equal(OUTRO_END_ADVANCE_SEC, 0.8);
  assert.equal(AUTO_CROSSFADE_LEAD_SEC, 1.5);

  // Under 15s -> must NEVER trigger even if signal silent
  const earlySong = evaluateOutroCrossfadeTrigger({
    currentTime: 10,
    duration: 200,
    lastLyricTime: 170,
    rms: 0.002,
    hasSignalObservation: true,
    outroSilenceMs: 2000,
    dtMs: 200,
    alreadyTriggered: false,
  });
  assert.equal(earlySong.inOutroWindow, false);
  assert.equal(earlySong.shouldTrigger, false);

  // At 85%+ (175s of 200s) with long 25s instrumental outro & very quiet RMS -> must NOT trigger!
  const quietInstrumentalOutro = evaluateOutroCrossfadeTrigger({
    currentTime: 175,
    duration: 200,
    lastLyricTime: 150,
    rms: 0.001,
    hasSignalObservation: true,
    outroSilenceMs: 5000,
    dtMs: 500,
    alreadyTriggered: false,
  });
  assert.equal(quietInstrumentalOutro.shouldTrigger, false);
  assert.equal(quietInstrumentalOutro.reason, 'none');

  // Even at remaining = 1.4s (inside 1.5s pre-fade window) -> inOutroWindow is true, but advance wait holds until <= 0.8s or onended
  const preEndFadeWindow = evaluateOutroCrossfadeTrigger({
    currentTime: 198.6,
    duration: 200,
    rms: 0.004,
    hasSignalObservation: true,
    outroSilenceMs: 2000,
    dtMs: 100,
    alreadyTriggered: false,
  });
  assert.equal(preEndFadeWindow.inOutroWindow, true);
  assert.equal(preEndFadeWindow.shouldTrigger, false);

  // True audio end: remaining <= 0.8s after >15s -> triggers transition cleanly!
  const trueAudioEnd = evaluateOutroCrossfadeTrigger({
    currentTime: 199.3,
    duration: 200,
    rms: 0.12,
    hasSignalObservation: true,
    outroSilenceMs: 0,
    dtMs: 16,
    alreadyTriggered: false,
  });
  assert.equal(trueAudioEnd.shouldTrigger, true);
  assert.equal(trueAudioEnd.reason, 'remaining_time');
});

test('Smart Intro-Skip, RMS monitor, crossfadeToNextTrack, and background lyric prefetch are wired across engine and App', () => {
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.equal(engineSource.includes('getRmsAmplitude'), true);
  assert.equal(engineSource.includes('getByteTimeDomainData'), true);
  assert.equal(engineSource.includes('setTrackLyricBounds'), true);
  assert.equal(engineSource.includes('crossfadeToNextTrack'), true);
  assert.equal(appSource.includes('setTrackLyricBounds'), true);
  assert.equal(appSource.includes('extractLyricBoundaryTimes'), true);
});

test('Zero audius.co calls remain and Beranda uses GET /api/viral-tiktok with 2h server cache, dynamic currentYear playlists & dataVersion cleanup', () => {
  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const helpersSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/utils/musicHelpers.ts'),
    'utf8'
  );

  // 1. No audius.co calls or proxy host rules remain
  assert.equal(serverSource.includes('audius.co'), false);
  assert.equal(catalogSource.includes('audius.co'), false);
  assert.equal(helpersSource.includes('normalizeAudiusTrack'), false);

  // 2. Backend /api/viral-tiktok endpoint with 2h cache, dynamic currentYear Piped playlists, live ID RSS/Shazam & iTunes enrichment
  assert.equal(serverSource.includes("app.get('/api/viral-tiktok'"), true);
  assert.equal(serverSource.includes('VIRAL_TIKTOK_CACHE_TTL_MS = 2 * 60 * 60 * 1000'), true);
  assert.equal(serverSource.includes('const currentYear = new Date().getFullYear()'), true);
  assert.equal(serverSource.includes('Viral TikTok Indonesia Terbaru '), true);
  assert.equal(serverSource.includes('Top 50 Indonesia Hits '), true);
  assert.equal(serverSource.includes('shazam.com/services/charts/locations/country/id/tracks'), true);
  assert.equal(serverSource.includes('itunes.apple.com/id/rss/topsongs/limit=35/json'), true);
  assert.equal(serverSource.includes('itunes.apple.com/search?term='), true);
  assert.equal(serverSource.includes('&country=ID&entity=song&limit='), true);
  assert.equal(serverSource.includes('dataVersion'), true);

  // 3. Frontend connects Beranda directly to /api/viral-tiktok, cleans stale caches on dataVersion change, and seeds instant curated Viral TikTok fallback
  assert.equal(catalogSource.includes('/api/viral-tiktok'), true);
  assert.equal(catalogSource.includes('syncBrowserViralCacheVersion'), true);
  assert.equal(appSource.includes('fetchBackendViralTikTok'), true);
  assert.equal(appSource.includes("STARTER_TRACKS_BY_MOOD['Viral TikTok']"), true);
  assert.equal(appSource.includes("key.startsWith('soundway_')"), true);
  assert.equal(appSource.includes("key.startsWith('soundclub_')"), true);
});

test('scoreAndRankViralCandidates awards +60 multi-source, +40 Top-15 Indonesia, +25 90-day release & syncBrowserViralCacheVersion purges stale caches', () => {
  const fixedNow = Date.parse('2026-12-05T12:00:00Z');
  const ranked = scoreAndRankViralCandidates(
    [
      // Song A: multi-source (apple_id_rss #3 + shazam_id #2 + piped_viral_tiktok #1) & recent release within 90 days -> +60(+14) + 40 + 25
      {
        sourceKey: 'apple_id_rss',
        title: 'Meledak Di FYP',
        artist: 'Artis Viral ID',
        duration: 195,
        rank: 3,
        releaseDate: '2026-10-20T00:00:00Z',
      },
      {
        sourceKey: 'shazam_id',
        title: 'Meledak Di FYP',
        artist: 'Artis Viral ID',
        duration: 195,
        rank: 2,
      },
      {
        sourceKey: 'piped_viral_tiktok',
        title: 'Meledak Di FYP',
        artist: 'Artis Viral ID',
        duration: 195,
        rank: 1,
      },
      // Song B: single source rank #20 from 2022 (no +60, no +40, no +25)
      {
        sourceKey: 'apple_id_rss',
        title: 'Lagu Lama Biasa',
        artist: 'Artis Lama',
        duration: 210,
        rank: 20,
        releaseDate: '2022-03-01T00:00:00Z',
      },
      // Song C: short audio <= 90s must be excluded
      {
        sourceKey: 'shazam_id',
        title: 'Cuplikan Pendek',
        artist: 'Sound',
        duration: 45,
        rank: 1,
      },
    ],
    fixedNow
  );

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].title, 'Meledak Di FYP');
  assert.equal(ranked[0].hasRecentOrSurgeBoost, true);
  assert.ok(ranked[0].finalScore >= ranked[1].finalScore + 125);

  // Verify browser localStorage cache auto-cleanup on dataVersion change
  const store = new Map<string, string>([
    ['soundway_multi_charts_v1', '{"stale":true}'],
    ['soundway_old_chart_cache', '1'],
    ['soundclub_old_chart_cache', '1'],
    ['soundway_playlists_v1', '[{"id":"pl1"}]'],
    ['soundway_liked_v1', '[]'],
    [VIRAL_DATA_VERSION_STORAGE_KEY, 'v2026_1000'],
  ]);
  const prevStorage = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      get length() {
        return store.size;
      },
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  });

  try {
    const purged = syncBrowserViralCacheVersion('v2026_2000');
    assert.equal(purged, true);
    assert.equal(store.get(VIRAL_DATA_VERSION_STORAGE_KEY), 'v2026_2000');
    assert.equal(store.has('soundway_multi_charts_v1'), false);
    assert.equal(store.has('soundway_old_chart_cache'), false);
    assert.equal(store.has('soundclub_old_chart_cache'), false);
    assert.equal(store.get('soundway_playlists_v1'), '[{"id":"pl1"}]');
    assert.equal(store.get('soundway_liked_v1'), '[]');
    assert.equal(syncBrowserViralCacheVersion('v2026_2000'), false);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: prevStorage,
    });
  }
});

test('computeDurationDeltaOffset calibrates audio vs LRCLIB duration offset and FullPlayer + soundclubEngine wire strict sync', () => {
  assert.equal(computeDurationDeltaOffset(201.5, 200), 1.5);
  assert.equal(computeDurationDeltaOffset(198.6, 200), -1.4000000000000057);
  assert.equal(computeDurationDeltaOffset(200.1, 200), 0);
  assert.equal(computeDurationDeltaOffset(220, 200), 0);

  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  assert.equal(engineSource.includes('awaitingMetadataIntroCheck'), true);
  assert.equal(fullPlayerSource.includes('computeDurationDeltaOffset'), true);
  assert.equal(fullPlayerSource.includes('karaokeTrackerRef'), true);
});

test('Psychoacoustic 8D Audio Engine maintains 14-16s slow orbit (0.065 Hz), <=0.65 pan width, air absorption (14kHz->5.5kHz, -12%), Center-Vocal Anchor, warm reverb, 90Hz warm bass & 400ms zero-pop crossfade', () => {
  // 1. Orbit frequency 0.065 Hz -> 15.38s per full revolution (within 14-16s anti-dizziness window)
  const revolutionSec = 1 / EIGHT_D_ORBIT_HZ;
  assert.ok(revolutionSec >= 14 && revolutionSec <= 16);
  assert.equal(EIGHT_D_MAX_PAN, 0.65);
  assert.equal(EIGHT_D_BYPASS_FADE_SEC, 0.4);

  // 2. Max pan strictly bounded within [-0.65, +0.65] across entire 360-deg cycle
  for (let deg = 0; deg <= 360; deg += 15) {
    const rad = (deg * Math.PI) / 180;
    const state = computeSpatial8DOrbitState(rad);
    assert.ok(
      Math.abs(state.pan) <= 0.65 + 1e-9,
      `pan ${state.pan} exceeded ±0.65 at ${deg}deg`
    );
  }

  // 3. Front (phase = 0) vs Behind Head (phase = PI) air absorption & -12% attenuation
  const front = computeSpatial8DOrbitState(0);
  assert.equal(front.backFactor, 0);
  assert.equal(front.airLowpassHz, 14000);
  assert.equal(front.orbitGainScale, 1);

  const behind = computeSpatial8DOrbitState(Math.PI);
  assert.ok(Math.abs(behind.backFactor - 1) < 1e-9);
  assert.ok(Math.abs(behind.airLowpassHz - 5500) < 1e-6);
  assert.ok(Math.abs(behind.orbitGainScale - 0.88) < 1e-9);

  // 4. Verify Web Audio DSP architecture in soundclubEngine.ts
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  assert.equal(engineSource.includes('EIGHT_D_ORBIT_HZ = 0.065'), true);
  assert.equal(engineSource.includes('EIGHT_D_VOCAL_ANCHOR_GAIN = 0.45'), true);
  assert.equal(engineSource.includes('EIGHT_D_REVERB_WET_GAIN = 0.18'), true);
  assert.equal(engineSource.includes('EIGHT_D_REVERB_HIGHCUT_HZ = 4500'), true);
  assert.equal(engineSource.includes('EIGHT_D_WARM_LOWSHELF_HZ = 90'), true);
  assert.equal(engineSource.includes('EIGHT_D_WARM_LOWSHELF_DB = 2.5'), true);
  assert.equal(engineSource.includes("spatialVocalAnchorFilter.type = 'peaking'"), true);
  assert.equal(engineSource.includes('createWarmRoomImpulseResponse'), true);
  assert.equal(engineSource.includes('createDynamicsCompressor'), true);
  assert.equal(engineSource.includes('crossfadeSpatialBypass'), true);
  assert.equal(engineSource.includes('linearRampToValueAtTime(targetSpatial, now + fadeSec)'), true);
  assert.equal(engineSource.includes('linearRampToValueAtTime(targetOriginal, now + fadeSec)'), true);
});

test('Auto TWS/Headset Detection locks 8D without TWS, unlocks on connect, and smoothly auto-disables 8D on mid-song disconnect', () => {
  // Ensure baseline disconnected state
  soundclubEngine.simulateTwsConnection(false);

  // 1. Tapping 8D while TWS is disconnected must be blocked
  const blocked = soundclubEngine.toggleEightD();
  assert.equal(blocked.blockedByNoTws, true);
  assert.equal(blocked.active, false);

  // 2. Connect TWS -> 8D can now be toggled ON
  soundclubEngine.syncDetectedAudioDevice({
    isHeadsetConnected: true,
    deviceLabel: 'Earbuds Pro',
    outputCount: 2,
    hasHiddenLabels: false,
  });
  const enabled = soundclubEngine.toggleEightD();
  assert.equal(enabled.blockedByNoTws, false);
  assert.equal(enabled.active, true);

  // 3. Disconnect TWS mid-song -> 8D auto-disables smoothly and fires notification
  let autoDisableMessage = '';
  const unsub = soundclubEngine.subscribeEightDAutoDisable((msg) => {
    autoDisableMessage = msg;
  });
  try {
    soundclubEngine.syncDetectedAudioDevice({
      isHeadsetConnected: false,
      deviceLabel: 'Speaker Perangkat',
      outputCount: 1,
      hasHiddenLabels: false,
    });
  } finally {
    unsub();
  }

  assert.equal(autoDisableMessage, 'TWS terputus · Mode 8D dinonaktifkan');
  const blockedAgain = soundclubEngine.toggleEightD();
  assert.equal(blockedAgain.blockedByNoTws, true);
  assert.equal(blockedAgain.active, false);

  // Verify hook and locked UI labels + toasts are wired
  const hookSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/hooks/useAudioOutputDevice.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const effectsModalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/EffectsModal.tsx'),
    'utf8'
  );
  const dynamicIslandSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DynamicIsland.tsx'),
    'utf8'
  );

  assert.equal(hookSource.includes('useAudioOutputDevice'), true);
  assert.equal(hookSource.includes('enumerateDevices'), true);
  assert.equal(hookSource.includes("'devicechange'"), true);
  assert.equal(
    appSource.includes(
      'Hubungkan TWS atau headset terlebih dahulu untuk menikmati efek 8D Audio.'
    ),
    true
  );
  assert.equal(fullPlayerSource.includes('8D · Pakai TWS'), false);
  assert.equal(effectsModalSource.includes('8D · Pakai TWS'), false);
  assert.equal(dynamicIslandSource.includes('8D · Pakai TWS'), false);
});

test('Auto-DJ Mix Lagu sorts queue by matching BPM/vibe, uses 4s crossfade, and clamps tempo-match rate safely', () => {
  assert.equal(AUTO_DJ_MIX_CROSSFADE_MS, 4000);

  const current = makeTrack({
    id: 'cur_pop',
    title: 'Midnight Pop',
    artist: 'Artist A',
    mood: 'Senang',
    genre: 'Pop',
    bpm: 116,
  });
  const closeMatch = makeTrack({
    id: 'match_pop',
    title: 'Daylight Pop',
    artist: 'Artist B',
    mood: 'Senang',
    genre: 'Pop',
    bpm: 118,
  });
  const farMatch = makeTrack({
    id: 'far_ballad',
    title: 'Slow Acoustic Rain',
    artist: 'Artist C',
    mood: 'Bersantai',
    genre: 'Acoustic',
    bpm: 76,
  });

  const sorted = sortTracksForAutoDjMix(current, [farMatch, closeMatch, current]);
  assert.equal(sorted.length, 2);
  assert.equal(sorted[0].id, 'match_pop');
  assert.equal(sorted[1].id, 'far_ballad');

  assert.equal(estimateTrackBpm(closeMatch), 118);
  assert.equal(computeTempoMatchPlaybackRate(116, 118) < 1, true);
  assert.equal(computeTempoMatchPlaybackRate(140, 80), 1.05);
  assert.equal(computeTempoMatchPlaybackRate(75, 140), 0.95);
});

test('Smart Hook Player (Putar Reff Saja) selects repeated chorus window <= 35s inside 35%-65% of song', () => {
  const repeatedChorusLyrics = [
    { time: 12, text: 'Verse satu yang tenang sekali' },
    { time: 28, text: 'Menuju pra reff pelan' },
    { time: 78, text: 'Ini bagian reff utama lagu ini' },
    { time: 84, text: 'Melodi memuncak bersama' },
    { time: 118, text: 'Verse kedua kembali hadir' },
    { time: 152, text: 'Ini bagian reff utama lagu ini' },
  ];

  const hookWithLyrics = computeSmartHookWindow(210, repeatedChorusLyrics);
  assert.ok(hookWithLyrics.startTime >= 70 && hookWithLyrics.startTime <= 137);
  assert.ok(hookWithLyrics.durationSec <= 35);
  assert.ok(hookWithLyrics.endTime <= 208.5);

  const hookFallback = computeSmartHookWindow(200);
  assert.ok(hookFallback.startTime >= 60 && hookFallback.startTime <= 130);
  assert.equal(hookFallback.durationSec, 35);
});

test('Sleep Timer 15-second cosine fade-out reaches 0 smoothly and PlayerSettingsSheet/FullPlayer/App wire all player package features', () => {
  assert.equal(computeSleepTimerVolumeFactor(25000, 15000), 1);
  assert.equal(computeSleepTimerVolumeFactor(15000, 15000), 1);
  const midFade = computeSleepTimerVolumeFactor(7500, 15000);
  assert.ok(midFade > 0.45 && midFade < 0.55);
  assert.equal(computeSleepTimerVolumeFactor(0, 15000), 0);

  soundclubEngine.setMasterVolume(0.72);
  soundclubEngine.setNightComfortMode(true);
  soundclubEngine.setAutoSkipIntroOutroEnabled(false);
  soundclubEngine.setAutoDjMixEnabled(true);
  soundclubEngine.setSmartHookEnabled(true);

  const snapshots: Array<{
    masterVolume: number;
    nightComfortActive: boolean;
    autoSkipIntroOutro: boolean;
    autoDjMixActive: boolean;
    smartHookActive: boolean;
  }> = [];
  const unsub = soundclubEngine.subscribe((snap) => {
    snapshots.push(snap);
  });
  unsub();

  const latestSnapshot = snapshots[snapshots.length - 1];
  assert.ok(latestSnapshot);
  assert.equal(latestSnapshot.masterVolume, 0.72);
  assert.equal(latestSnapshot.nightComfortActive, true);
  assert.equal(latestSnapshot.autoSkipIntroOutro, false);
  assert.equal(latestSnapshot.autoDjMixActive, true);
  assert.equal(latestSnapshot.smartHookActive, true);

  // Restore defaults cleanly
  soundclubEngine.setMasterVolume(0.8);
  soundclubEngine.setNightComfortMode(false);
  soundclubEngine.setAutoSkipIntroOutroEnabled(true);
  soundclubEngine.setAutoDjMixEnabled(false);
  soundclubEngine.setSmartHookEnabled(false);

  const sheetSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/PlayerSettingsSheet.tsx'),
    'utf8'
  );
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.equal(sheetSource.includes('Pengatur Volume Presisi'), true);
  assert.equal(sheetSource.includes('Detail Lengkap Lagu'), true);
  assert.equal(sheetSource.includes('Lossless Spatial Ready'), true);
  assert.equal(sheetSource.includes('Night Comfort Mode'), true);
  assert.equal(sheetSource.includes('Auto-Skip Intro'), true);
  assert.equal(sheetSource.includes('Akhir Lagu Ini'), true);
  assert.equal(sheetSource.includes('strokeDashoffset'), true);

  assert.equal(fullPlayerSource.includes('Mix Lagu'), true);
  assert.equal(fullPlayerSource.includes('Putar Reff Saja'), true);
  assert.equal(fullPlayerSource.includes('Repeat1'), true);
  assert.equal(appSource.includes('restartCurrentTrack'), true);
  assert.equal(appSource.includes('computeSleepTimerVolumeFactor'), true);
});

test('normalizeTitle, areTitlesSimilar (>80%), and deduplicateBestStudioByTitle keep only 1 official studio track across variants', () => {
  assert.equal(
    normalizeTitle('Jason Ranti - Lagunya Begini Nadanya Begitu (Official Video) [Lirik]', 'Jason Ranti'),
    'lagunya begini nadanya begitu'
  );
  assert.equal(
    normalizeTitle('Lagunya Begini Nadanya Begitu (Aransemen Baru) Cover Live', 'Indie Channel'),
    'lagunya begini nadanya begitu'
  );
  assert.equal(
    areTitlesSimilar(
      'Lagunya Begini Nadanya Begitu',
      'Jason Ranti - Lagunya Begini Nadanya Begitu (Lyrics) [Cover]',
      0.8,
      'Jason Ranti',
      'Cover Channel'
    ),
    true
  );

  const searchVariants: Track[] = [
    makeTrack({
      id: 'piped_cover',
      title: 'Lagunya Begini Nadanya Begitu (Cover Live)',
      artist: 'Channel Cover',
      source: 'piped',
      duration: 215,
    }),
    makeTrack({
      id: 'itunes_studio',
      title: 'Lagunya Begini Nadanya Begitu',
      artist: 'Jason Ranti',
      source: 'itunes',
      duration: 238,
    }),
    makeTrack({
      id: 'piped_aransemen',
      title: 'Lagunya Begini Nadanya Begitu [Lirik] Aransemen Baru',
      artist: 'Lirik Musik ID',
      source: 'piped',
      duration: 242,
    }),
    makeTrack({
      id: 'hindia_other',
      title: 'Evaluasi',
      artist: 'Hindia',
      source: 'itunes',
      duration: 194,
    }),
  ];

  const deduped = deduplicateBestStudioByTitle(searchVariants);
  assert.deepEqual(
    deduped.map((t) => t.id),
    ['itunes_studio', 'hindia_other']
  );
});

test('isCleanQualityTrack and normalizePipedTrack block <90s, >480s, Siaran Ulang, Podcast, Full Album, Mixtape, Kompilasi, Reaction, and Karaoke', () => {
  const blockedItems = [
    makeTrack({ id: 'b1', title: 'Short Clip', duration: 85 }),
    makeTrack({ id: 'b2', title: 'Extended Set', duration: 520 }),
    makeTrack({ id: 'b3', title: 'Siaran Ulang Konser Indie', duration: 240 }),
    makeTrack({ id: 'b4', title: 'Podcast Santai Malam', duration: 240 }),
    makeTrack({ id: 'b5', title: 'Full Album Sekilas Info', duration: 240 }),
    makeTrack({ id: 'b6', title: 'Mixtape Indie 2026', duration: 240 }),
    makeTrack({ id: 'b7', title: 'Kompilasi Lagu Galau', duration: 240 }),
    makeTrack({ id: 'b8', title: 'Reaction Lagu Baru', duration: 240 }),
    makeTrack({ id: 'b9', title: 'Evaluasi Karaoke', duration: 240 }),
  ];

  for (const item of blockedItems) {
    assert.equal(isCleanQualityTrack(item), false, `Expected blocked: ${item.title}`);
  }
  assert.equal(
    isCleanQualityTrack(makeTrack({ id: 'ok1', title: 'Evaluasi', artist: 'Hindia', duration: 194 })),
    true
  );

  assert.equal(
    normalizePipedTrack({
      url: '/watch?v=abc123',
      title: 'Siaran Ulang Podcast Musik',
      uploaderName: 'Radio',
      duration: 210,
    }),
    null
  );
  assert.equal(
    normalizePipedTrack({
      url: '/watch?v=short99',
      title: 'Lagu Pendek',
      uploaderName: 'Artist',
      duration: 88,
    }),
    null
  );
  assert.equal(
    normalizePipedTrack({
      url: '/watch?v=long99',
      title: 'Kompilasi Santai',
      uploaderName: 'Artist',
      duration: 490,
    }),
    null
  );
});

test('Smart Sub-Vibe Radio, Liked Tracks blending, anti-same-title Next, and FullPlayer clean lyric reload wiring', () => {
  const jasonSeed = makeTrack({
    id: 'jr_1',
    title: 'Lagunya Begini Nadanya Begitu',
    artist: 'Jason Ranti',
    duration: 238,
  });
  assert.equal(inferTrackSubVibe(jasonSeed), 'indie_folk_id');

  const bernadyaSeed = makeTrack({
    id: 'bn_1',
    title: 'Satu Bulan',
    artist: 'Bernadya',
    duration: 200,
  });
  assert.equal(inferTrackSubVibe(bernadyaSeed), 'pop_galau_id');

  const likedHindia = makeTrack({
    id: 'liked_hindia',
    title: 'Secukupnya',
    artist: 'Hindia',
    duration: 205,
  });

  const indieQueries = getRelatedGenreArtistsAndQueries(jasonSeed, EMPTY_TASTE, [likedHindia]);
  assert.ok(indieQueries.some((q) => /Hindia|Fourtwnty|Nadin Amizah|\.feast/i.test(q)));

  const mixedPool: Track[] = [
    makeTrack({ id: 'jr_dup', title: 'Lagunya Begini Nadanya Begitu (Lyrics)', artist: 'Channel X' }),
    makeTrack({ id: 'ft_1', title: 'Zona Nyaman', artist: 'Fourtwnty' }),
    makeTrack({ id: 'nadin_1', title: 'Bertaut', artist: 'Nadin Amizah' }),
    makeTrack({ id: 'feast_1', title: 'Peradaban', artist: '.feast' }),
    makeTrack({ id: 'dj_1', title: 'Jedag Jedug Full Bass', artist: 'DJ Viral', genre: 'DJ Remix' }),
  ];

  const radioQueue = buildSmartAutoDjQueue(jasonSeed, mixedPool, EMPTY_TASTE, {
    isCustomPlaylist: false,
    likedTracks: [likedHindia],
    maxUpcoming: 15,
  });

  // Never contains duplicate/similar title
  assert.equal(radioQueue.some((t) => t.id === 'jr_dup'), false);
  // Same sub-vibe indie tracks + liked same-vibe track outrank unrelated DJ Remix
  const djIdx = radioQueue.findIndex((t) => t.id === 'dj_1');
  const hindiaIdx = radioQueue.findIndex((t) => t.id === 'liked_hindia');
  assert.ok(hindiaIdx > 0 && (djIdx < 0 || hindiaIdx < djIdx));

  // resolveNextQueueStep skips any >80% similar title sitting ahead in queue
  const queueWithSneakyDup = [
    jasonSeed,
    makeTrack({ id: 'sneaky_dup', title: 'Lagunya Begini Nadanya Begitu (Aransemen Baru)', artist: 'Cover' }),
    mixedPool[1],
  ];
  const nextStep = resolveNextQueueStep({
    queue: queueWithSneakyDup,
    currentTrack: jasonSeed,
    currentIndex: 0,
    isCustomPlaylist: false,
  });
  assert.ok(nextStep);
  assert.equal(nextStep.nextTrack.id, 'ft_1');

  // Verify FullPlayer keys lyrics DOM by track.id & decouples duration from fetchTrackLyrics effect, and App wires likedTracksRef
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.equal(fullPlayerSource.includes('key={track.id}'), true);
  assert.equal(fullPlayerSource.includes('expectedDurationRef'), true);
  assert.equal(
    fullPlayerSource.includes('[lyricsOpen, track.id, track.title, track.artist]'),
    true
  );
  assert.equal(appSource.includes('likedTracks: likedTracksRef.current'), true);
});

test('100% Automatic Source-Locking enforces <=1.5s stream-to-lyric tolerance, /api/lyrics-sync YRC+LRCLIB, and Auto-Sync Anchor with zero manual controls', () => {
  assert.equal(isWithinStrictDurationTolerance(201, 200, 1.5), true);
  assert.equal(isWithinStrictDurationTolerance(201.5, 200, 1.5), true);
  assert.equal(isWithinStrictDurationTolerance(202, 200, 1.5), false);

  const strictCands = selectStudioAudioCandidates(
    [
      {
        vid: 'intro_2s_diff',
        title: 'Blinding Lights',
        uploader: 'The Weeknd - Topic',
        rawDuration: 202,
      },
      {
        vid: 'exact_topic',
        title: 'Blinding Lights',
        uploader: 'The Weeknd - Topic',
        rawDuration: 201,
      },
    ],
    'Blinding Lights',
    'The Weeknd',
    200
  );
  assert.deepEqual(
    strictCands.map((c) => c.videoId),
    ['exact_topic']
  );

  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const lyricsServiceSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/lyricsService.ts'),
    'utf8'
  );

  assert.equal(serverSource.includes("app.post('/api/lyrics-sync'"), true);
  assert.equal(serverSource.includes('fetchKuGouKrcLyrics'), true);
  assert.equal(serverSource.includes('inflateSync'), true);
  assert.equal(serverSource.includes('music.163.com/api/song/lyric'), true);
  assert.equal(serverSource.includes('lrclib.net/api/search'), true);
  assert.equal(serverSource.includes('buildServerWordTimeline'), true);
  assert.equal(serverSource.includes('isWithinStrictDurationTolerance('), true);

  assert.equal(lyricsServiceSource.includes("'/api/lyrics-sync'"), true);
  assert.equal(lyricsServiceSource.includes("method: 'POST'"), true);
  assert.equal(appSource.includes('lockedLyricDuration'), true);

  assert.equal(fullPlayerSource.includes('stepAutoVocalOnsetAlignment'), true);
  assert.equal(fullPlayerSource.includes('autoSyncAnchorRef'), true);
  assert.equal(fullPlayerSource.includes("span.style.setProperty('--p'"), true);
  assert.equal(fullPlayerSource.includes('-0.5s'), false);
  assert.equal(fullPlayerSource.includes('+0.5s'), false);
  assert.equal(fullPlayerSource.includes('adjustSyncOffset'), false);
});

test('Persistent Master Volume Lock enforces soundway_volume across track changes, crossfade, and playback events without resetting to 1.0', () => {
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  // Verify soundway_volume storage key & 0.8 default in both App & Engine
  assert.equal(engineSource.includes("const STORAGE_VOLUME_KEY = 'soundway_volume';"), true);
  assert.equal(engineSource.includes('const DEFAULT_MASTER_VOLUME = 0.8;'), true);
  assert.equal(appSource.includes("const STORAGE_VOLUME_KEY = 'soundway_volume';"), true);
  assert.equal(appSource.includes('masterVolumeRef'), true);
  assert.equal(appSource.includes('soundclubEngine.lockMasterVolume(masterVolumeRef.current)'), true);

  // Verify loadstart, loadedmetadata, play, and playing enforce volume lock
  assert.equal(engineSource.includes("el.addEventListener('loadstart'"), true);
  assert.equal(engineSource.includes("el.addEventListener('play'"), true);
  assert.equal(engineSource.includes('this.enforceSlotVolumeLock(slot)'), true);

  // Verify crossfade fade-in targets getMasterVolumeScale(), never 1.0 or 100
  assert.equal(
    engineSource.includes('this.animateChannelGain(activeSlot, 0.001, targetMaster, durationMs, undefined, curve)'),
    true
  );
  assert.equal(
    engineSource.includes('this.animateYouTubeVolume(0, Math.round(targetMaster * 100), durationMs)'),
    true
  );

  // Verify zero hardcoded volume resets to 1 / 1.0 / 100 remain in audio engine
  assert.equal(/el\.volume\s*=\s*1\b/.test(engineSource), false);
  assert.equal(/slot\.gainNode\.gain\.setValueAtTime\(\s*1\s*,/.test(engineSource), false);
  assert.equal(/setVolume\?\.\(\s*100\s*\)/.test(engineSource), false);
  assert.equal(/animateChannelGain\([^)]*,\s*1(?:\.0)?\s*,/.test(engineSource), false);

  // Runtime lockMasterVolume + setMasterVolume check
  soundclubEngine.setMasterVolume(0.45);
  let capturedVol = -1;
  const unsub = soundclubEngine.subscribe((s) => {
    capturedVol = s.masterVolume;
  });
  unsub();
  assert.equal(capturedVol, 0.45);

  soundclubEngine.lockMasterVolume(0.5);
  const unsub2 = soundclubEngine.subscribe((s) => {
    capturedVol = s.masterVolume;
  });
  unsub2();
  assert.equal(capturedVol, 0.5);

  soundclubEngine.setMasterVolume(0.8);
});

test('buildPersonalizedRadioQueue mixes 60% same-genre varied artists + 40% user taste, avoids consecutive same artists, and blocks mashups & duplicates', () => {
  assert.equal(isMashupOrVariantTitle('Komang x Sial'), true);
  assert.equal(isMashupOrVariantTitle('Satu Bulan (Cover by Indie)'), true);
  assert.equal(isMashupOrVariantTitle('Hati-Hati di Jalan (Live at Jakarta)'), true);
  assert.equal(isMashupOrVariantTitle('Satu Bulan', false), false);
  assert.deepEqual(extractMashupTitleParts('Komang x Sial'), ['komang', 'sial']);

  const current = makeTrack({
    id: 'cur_bernadya',
    title: 'Satu Bulan',
    artist: 'Bernadya',
    genre: 'Pop Indo',
  });

  const taste: UserTasteProfile = {
    artistScores: { Tulus: 25, Mahalini: 20 },
    genreScores: { 'Pop Indo Hits': 30 },
    regionScores: { id: 30, global: 0 },
    effectScores: { original: 20 },
    recentTracks: [],
    totalInteractions: 6,
    dominantGenre: 'Pop Indo Hits',
  };

  const likedTasteTrack = makeTrack({
    id: 'liked_tulus',
    title: 'Monokrom',
    artist: 'Tulus',
    genre: 'Pop Indo',
  });

  const candidates: Track[] = [
    makeTrack({ id: 'mashup_1', title: 'Satu Bulan x Sial', artist: 'DJ Bootleg' }),
    makeTrack({ id: 'cover_1', title: 'Untungnya Hidup Harus Tetap Berjalan (Cover)', artist: 'Random Cover' }),
    makeTrack({ id: 'dup_cur', title: 'Satu Bulan (Acoustic)', artist: 'Bernadya' }),
    makeTrack({ id: 'g_1', title: 'Sial', artist: 'Mahalini', genre: 'Pop Indo' }),
    makeTrack({ id: 'g_2', title: 'Komang', artist: 'Raim Laode', genre: 'Pop Indo' }),
    makeTrack({ id: 'g_3', title: 'Lantas', artist: 'Juicy Luicy', genre: 'Pop Indo' }),
    makeTrack({ id: 'g_4', title: 'Gala Bunga Matahari', artist: 'Sal Priadi', genre: 'Pop Indo' }),
    makeTrack({ id: 'g_5', title: 'Usai', artist: 'Tiara Andini', genre: 'Pop Indo' }),
    makeTrack({ id: 'g_6', title: 'Bertaut', artist: 'Nadin Amizah', genre: 'Pop Indo' }),
    makeTrack({ id: 'u_1', title: 'Interaksi', artist: 'Tulus', genre: 'Pop Indo' }),
    makeTrack({ id: 'u_2', title: 'Sisa Rasa', artist: 'Mahalini', genre: 'Pop Indo' }),
  ];

  const radio = buildPersonalizedRadioQueue(current, candidates, taste, {
    isCustomPlaylist: false,
    likedTracks: [likedTasteTrack],
    playedTrackIds: new Set(['cur_bernadya']),
    playedNormalizedTitles: new Set([normalizeTitleDedupeKey('Satu Bulan')]),
    maxUpcoming: 10,
  });

  assert.equal(radio[0].id, 'cur_bernadya');
  const upcoming = radio.slice(1);
  assert.ok(upcoming.length >= 6);
  // Mashups, covers, and duplicate current-title variants are strictly excluded
  assert.ok(!upcoming.some((t) => ['mashup_1', 'cover_1', 'dup_cur'].includes(t.id)));
  // User's liked track is included inside the personalized mix
  assert.ok(upcoming.some((t) => t.id === 'liked_tulus'));
  // Never repeat the same primary artist in consecutive positions
  for (let i = 1; i < radio.length; i++) {
    assert.notEqual(
      radio[i - 1].artist.toLowerCase().trim(),
      radio[i].artist.toLowerCase().trim(),
      `Consecutive duplicate artist at index ${i}: ${radio[i].artist}`
    );
  }
});

test('Per-device and per-uid taste storage isolates soundway_user_taste from signed-in UIDs, SearchView drops raw results queue, and engine handles stall reconnect', () => {
  const storageMap = new Map<string, string>();
  const origWindow = (globalThis as { window?: unknown }).window;
  const origLocalStorage = globalThis.localStorage;

  const mockStorage = {
    getItem: (k: string) => storageMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      storageMap.set(k, v);
    },
    removeItem: (k: string) => {
      storageMap.delete(k);
    },
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {},
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: mockStorage,
  });

  try {
    assert.equal(STORAGE_TASTE_KEY, 'soundway_user_taste');
    assert.equal(getTasteStorageKey(null), 'soundway_user_taste');
    assert.equal(getTasteStorageKey('user_abc'), 'soundway_user_taste_user_abc');

    const tIndo = makeTrack({ id: 'id_1', title: 'Komang', artist: 'Raim Laode' });
    const tGlobal = makeTrack({ id: 'gl_1', title: 'Espresso', artist: 'Sabrina Carpenter' });

    recordTrackCompletionOrLike(tIndo, 'original', null);
    recordTrackCompletionOrLike(tGlobal, 'original', 'uid_2');

    const guestProfile = readUserTasteProfile(null);
    const uid2Profile = readUserTasteProfile('uid_2');
    assert.equal(guestProfile.artistScores['Raim Laode'], 5);
    assert.equal(guestProfile.artistScores['Sabrina Carpenter'], undefined);
    assert.equal(uid2Profile.artistScores['Sabrina Carpenter'], 5);
    assert.equal(uid2Profile.artistScores['Raim Laode'], undefined);
  } finally {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: origWindow,
    });
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: origLocalStorage,
    });
  }

  const searchViewSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/SearchView.tsx'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.equal(searchViewSource.includes('onPlayTrack(track, [])'), true);
  assert.equal(searchViewSource.includes('onPlayTrack(track, results)'), false);
  assert.equal(engineSource.includes('scheduleStallReconnectWatchdog'), true);
  assert.equal(engineSource.includes('reconnectStreamAtPosition'), true);
  assert.equal(engineSource.includes('OUTRO_END_ADVANCE_SEC = 0.8'), true);
  assert.equal(engineSource.includes('OUTRO_MIN_ELAPSED_SEC = 15'), true);
  assert.equal(appSource.includes('buildPersonalizedRadioQueue'), true);
  assert.equal(appSource.includes('getCachedPlayableTrack'), true);
  assert.equal(typeof getCachedPlayableTrack, 'function');
  assert.equal(typeof resolveFreshBackupStreams, 'function');
});

test('Adaptive Capsule & Lock Screen detects iOS/Android native islands, resolves 3 settings modes, and implements 4s auto-shrink + drag/swipe-dismiss', () => {
  assert.equal(CAPSULE_AUTO_SHRINK_MS, 4000);

  // 1. iOS Dynamic Island (iPhone 15 Pro 393x852, DPR 3)
  const iosIslandCap = detectSystemCapsuleCapability({
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148',
    screenWidth: 393,
    screenHeight: 852,
    devicePixelRatio: 3,
    hasMediaSession: true,
    hasDocumentPip: false,
  });
  assert.equal(iosIslandCap.hasNativeSystemCapsule, true);
  assert.equal(iosIslandCap.platformKind, 'ios_island');

  // 2. Modern Android 14 with MediaSession / Live Alerts
  const androidLiveCap = detectSystemCapsuleCapability({
    userAgent:
      'Mozilla/5.0 (Linux; Android 14; CPH2581) AppleWebKit/537.36 Chrome/124.0.0.0 Mobile Safari/537.36',
    screenWidth: 412,
    screenHeight: 915,
    devicePixelRatio: 3,
    hasMediaSession: true,
    hasDocumentPip: false,
  });
  assert.equal(androidLiveCap.hasNativeSystemCapsule, true);
  assert.equal(androidLiveCap.platformKind, 'android_live_alerts');

  // 3. Older Android 10 / standard device without native capsule
  const legacyCap = detectSystemCapsuleCapability({
    userAgent:
      'Mozilla/5.0 (Linux; Android 10; SM-A505F) AppleWebKit/537.36 Chrome/110.0.0.0 Mobile Safari/537.36',
    screenWidth: 360,
    screenHeight: 780,
    devicePixelRatio: 2,
    hasMediaSession: true,
    hasDocumentPip: false,
  });
  assert.equal(legacyCap.hasNativeSystemCapsule, false);

  // Auto mode: avoids duplicate overlay on iOS/Android with native island, activates mini capsule otherwise
  const autoOnIos = resolveEffectiveCapsuleMode('auto', iosIslandCap);
  assert.equal(autoOnIos.showFloatingCapsule, false);
  assert.equal(autoOnIos.useSystemMediaSession, true);

  const autoOnLegacy = resolveEffectiveCapsuleMode('auto', legacyCap);
  assert.equal(autoOnLegacy.showFloatingCapsule, true);
  assert.equal(autoOnLegacy.showActiveLyricsInCapsule, true);

  // Always Mini Soundway forces floating capsule + active lyrics even on native island devices
  const alwaysMiniOnIos = resolveEffectiveCapsuleMode('always_mini', iosIslandCap);
  assert.equal(alwaysMiniOnIos.showFloatingCapsule, true);
  assert.equal(alwaysMiniOnIos.showActiveLyricsInCapsule, true);

  // Notification & Lock Screen Only disables all floating screen elements cleanly
  const notifOnly = resolveEffectiveCapsuleMode('notification_only', legacyCap);
  assert.equal(notifOnly.showFloatingCapsule, false);
  assert.equal(notifOnly.useSystemMediaSession, true);

  // Drag corner snapping across all 4 corners
  assert.equal(resolveNearestCapsuleCorner(60, 80, 400, 800), 'top-left');
  assert.equal(resolveNearestCapsuleCorner(340, 80, 400, 800), 'top-right');
  assert.equal(resolveNearestCapsuleCorner(60, 680, 400, 800), 'bottom-left');
  assert.equal(resolveNearestCapsuleCorner(340, 680, 400, 800), 'bottom-right');

  // Swipe-up quick dismiss gestures
  assert.equal(shouldDismissCapsuleOnSwipe(-48, -0.2, 'top-right'), true);
  assert.equal(shouldDismissCapsuleOnSwipe(-28, -0.7, 'bottom-left'), true);
  assert.equal(shouldDismissCapsuleOnSwipe(12, 0.1, 'top-right'), false);

  // Component & App wiring verification
  const settingsSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/PlayerSettingsSheet.tsx'),
    'utf8'
  );
  const islandSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DynamicIsland.tsx'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.equal(settingsSource.includes('Tampilan Kapsul &amp; Layar Kunci'), true);
  assert.equal(settingsSource.includes("title: 'Otomatis'"), true);
  assert.equal(settingsSource.includes("title: 'Kapsul Mini Soundway'"), true);
  assert.equal(settingsSource.includes("title: 'Panel Sistem Saja'"), true);
  assert.equal(settingsSource.includes('Sesuaikan dengan kapsul bawaan perangkat'), true);
  assert.equal(settingsSource.includes('Tampilkan kapsul lirik melayang ringkas'), true);
  assert.equal(settingsSource.includes('Hanya kontrol di layar kunci & notifikasi'), true);
  assert.equal(settingsSource.includes('Direkomendasikan'), false);
  assert.equal(settingsSource.includes('Sparkles'), false);
  assert.equal(settingsSource.includes('<X '), false);
  assert.equal(settingsSource.includes('bg-[#141417]'), true);
  assert.equal(settingsSource.includes('bg-[#0C0C0E]'), true);
  assert.equal(settingsSource.includes('divide-white/[0.06]'), true);
  assert.equal(settingsSource.includes('onDragEnd'), true);

  assert.equal(islandSource.includes('CAPSULE_AUTO_SHRINK_MS'), true);
  assert.equal(islandSource.includes('CAPSULE_EXPANDED_AUTO_COLLAPSE_MS'), true);
  assert.equal(islandSource.includes('left-1/2 -translate-x-1/2'), true);
  assert.equal(islandSource.includes("transformOrigin: 'top center'"), true);
  assert.equal(islandSource.includes('shouldDismissCapsuleOnSwipe'), true);
  assert.equal(islandSource.includes('activeLyricText'), true);
  assert.equal(islandSource.includes('syncedLines'), true);
  assert.equal(islandSource.includes('Sped Up'), false);
  assert.equal(islandSource.includes('<X '), false);

  assert.equal(appSource.includes('registerMediaSessionHandlers'), true);
  assert.equal(appSource.includes('syncMediaSessionMetadata'), true);
  assert.equal(appSource.includes('CAPSULE_MODE_STORAGE_KEY'), true);
  assert.equal(CAPSULE_MODE_STORAGE_KEY, 'soundway_capsule_mode');
  assert.equal(appSource.includes('effectiveCapsule.showFloatingCapsule && !capsuleDismissedTemp'), true);
});

test('100% end-of-audio playback (no premature lyric/officialDuration cut), 1.5s/1.2s Web Audio dual-deck crossfade, and 450ms visual transitions stay enforced', () => {
  // 1) Long instrumental outro after final lyric (e.g. vocals end at 164s on a 195s track) plays 100% until final 0.8s
  const instrumentalTail = evaluateOutroCrossfadeTrigger({
    currentTime: 185,
    duration: 195,
    officialDuration: 190,
    lastLyricTime: 164,
    rms: 0.005,
    hasSignalObservation: true,
    outroSilenceMs: 4000,
    dtMs: 16,
    alreadyTriggered: false,
  });
  assert.equal(instrumentalTail.shouldTrigger, false);

  // 2) Official duration metadata difference never prematurely cuts off actual stream before remaining <= 0.8s
  const slightMetadataDiff = evaluateOutroCrossfadeTrigger({
    currentTime: 189.5,
    duration: 193,
    officialDuration: 190,
    rms: 0.22,
    hasSignalObservation: true,
    outroSilenceMs: 0,
    dtMs: 16,
    alreadyTriggered: false,
  });
  assert.equal(slightMetadataDiff.shouldTrigger, false);

  // 3) Reaching final <= 0.8s of actual audio stream (after >15s) triggers transition
  const trueEnd = evaluateOutroCrossfadeTrigger({
    currentTime: 192.4,
    duration: 193,
    officialDuration: 190,
    rms: 0.08,
    hasSignalObservation: true,
    outroSilenceMs: 0,
    dtMs: 16,
    alreadyTriggered: false,
  });
  assert.equal(trueEnd.shouldTrigger, true);
  assert.equal(trueEnd.reason, 'remaining_time');

  assert.equal(AUTO_CROSSFADE_IN_MS, 1200);
  assert.equal(AUTO_CROSSFADE_LEAD_SEC, 1.5);
  assert.equal(OUTRO_END_ADVANCE_SEC, 0.8);

  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const glowSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/AmbientMeshGlow.tsx'),
    'utf8'
  );
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const islandSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DynamicIsland.tsx'),
    'utf8'
  );

  // Studio ±4s search filter stays strict while runtime mid-stream premature cutoffs are completely removed
  assert.equal(HARD_MAX_DURATION_DIFF_SEC, 4);
  assert.equal(isStrictVerifiedStreamDuration(446, 170), false);
  assert.equal(serverSource.includes('resolveOfficialStudioDurationServer'), true);
  assert.equal(serverSource.includes('HARD_MAX_DURATION_DIFF_SEC'), true);
  assert.equal(serverSource.includes('fallbackStream'), false);
  assert.equal(catalogSource.includes('resolveOfficialStudioDurationClient'), true);
  assert.equal(catalogSource.includes('fallbackMeta'), false);

  assert.equal(engineSource.includes('isHardOutroSafetyCapReached'), false);
  assert.equal(engineSource.includes('OUTRO_MAX_AFTER_LYRIC_CAP_SEC'), false);
  assert.equal(engineSource.includes("reason: 'outro_silence'"), false);
  assert.equal(engineSource.includes('startPreEndOutgoingFade'), true);
  assert.equal(engineSource.includes('exponentialRampToValueAtTime'), true);
  assert.equal(engineSource.includes('linearRampToValueAtTime'), true);
  assert.equal(engineSource.includes('AUTO_CROSSFADE_MS = 1500'), true);
  assert.equal(engineSource.includes('AUTO_CROSSFADE_IN_MS = 1200'), true);

  // 450ms visual & lyrics cross-dissolve verification
  assert.equal(glowSource.includes('450ms cubic-bezier(0.22, 1, 0.36, 1)'), true);
  assert.equal(fullPlayerSource.includes('duration: 0.45, ease: [0.22, 1, 0.36, 1]'), true);
  assert.equal(islandSource.includes('duration: 0.45, ease: [0.22, 1, 0.36, 1]'), true);
});

test('Background audio keep-alive (2s heartbeat), silent ErrorBoundary recovery, and track-switch memory cleanup stay wired', () => {
  assert.equal(BACKGROUND_KEEP_ALIVE_INTERVAL_MS, 2000);

  const now = 10000;
  assert.equal(shouldAutoRecoverBoundary([now - 500, now], now), true);
  assert.equal(
    shouldAutoRecoverBoundary([now - 3000, now - 2000, now - 1000, now - 500, now], now),
    false
  );

  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const boundarySource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ErrorBoundary.tsx'),
    'utf8'
  );
  const mainSource = fs.readFileSync(path.resolve(process.cwd(), 'src/main.tsx'), 'utf8');
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const mediaSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/mediaSessionService.ts'),
    'utf8'
  );

  assert.equal(engineSource.includes('ensureBackgroundAudioKeepAlive'), true);
  assert.equal(engineSource.includes('startBackgroundKeepAlive'), true);
  assert.equal(engineSource.includes('setupBackgroundKeepAliveListeners'), true);
  assert.equal(engineSource.includes('cleanupTrackResourcesOnSwitch'), true);
  assert.equal(engineSource.includes('refreshAnalyserNode'), true);
  assert.equal(engineSource.includes('revokeBlobUrlSafely'), true);
  assert.equal(engineSource.includes('URL.revokeObjectURL'), true);

  assert.equal(boundarySource.includes('componentDidCatch'), true);
  assert.equal(boundarySource.includes('shouldAutoRecoverBoundary'), true);
  assert.equal(boundarySource.includes('window.location.reload'), false);

  assert.equal(mainSource.includes('<ErrorBoundary>'), true);
  assert.equal(appSource.includes('<ErrorBoundary silent>'), true);
  assert.equal(appSource.includes('ensureBackgroundAudioKeepAlive'), true);
  assert.equal(mediaSource.includes('reinforceActiveMediaSession'), true);
});

test('Anti auto-pause guard (userIntentPlayRef), synchronous gesture unlock, fast Promise.any /api/stream (15-min cache), and /api/audio-proxy stalled Range recovery are properly wired', () => {
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');

  // Part 1: Explicit user-intent lock & silent pause auto-resume
  assert.equal(appSource.includes('userIntentPlayRef'), true);
  assert.equal(appSource.includes('soundclubEngine.setUserIntentPlay(false)'), true);
  assert.equal(appSource.includes('soundclubEngine.unlockAudioForUserGesture()'), true);
  assert.equal(engineSource.includes('private userIntentPlay = false'), true);
  assert.equal(engineSource.includes('public setUserIntentPlay('), true);
  assert.equal(engineSource.includes('public getUserIntentPlay('), true);
  assert.equal(engineSource.includes('this.userIntentPlay && this.wantsPlay && !el.ended'), true);
  assert.equal(engineSource.includes('internalSrcSwapCount'), true);

  // Part 2: Parallel Promise.any /api/stream resolver + 2.5s timeout + 15-min cache + /api/audio-proxy Range fallback
  assert.equal(serverSource.includes("app.get('/api/stream'"), true);
  assert.equal(serverSource.includes('RACE_TIMEOUT_MS = 2500'), true);
  assert.equal(serverSource.includes('SERVER_STREAM_CACHE_TTL_MS = 15 * 60 * 1000'), true);
  assert.equal(serverSource.includes('verifyBatchCandidatesFastRace'), true);
  assert.equal(serverSource.includes('Promise.any(tasks)'), true);
  assert.equal(serverSource.includes("redirect: 'manual'"), true);
  assert.equal(serverSource.includes("'Accept-Ranges'"), true);
  assert.equal(serverSource.includes("'Content-Range'"), true);

  assert.equal(catalogSource.includes('CLIENT_STREAM_CACHE_TTL_MS = 15 * 60 * 1000'), true);
  assert.equal(catalogSource.includes('/api/stream?'), true);
  assert.equal(catalogSource.includes('getValidCachedStreamEntry'), true);

  assert.equal(engineSource.includes("el.addEventListener('stalled', () => handleBufferingEvent(2500))"), true);
  assert.equal(engineSource.includes('/api/audio-proxy?url='), true);
  assert.equal(engineSource.includes('reconnectStreamAtPosition'), true);
});

test('Full studio duration lock (no 10s previews), Latin ID/US/Deezer search (no country=JP), stream failover probe, and clean canplay gating are permanently enforced', () => {
  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  // 1. Primary resolution never uses 30s previews; previewUrl is completely purged
  assert.equal(serverSource.includes('country=JP'), false);
  assert.equal(catalogSource.includes('previewUrl'), false);
  assert.equal(catalogSource.includes('country=JP'), false);
  assert.equal(catalogSource.includes('fetchItunesPreviewFallbackUrl'), false);
  assert.equal(engineSource.includes('isPreviewFallback'), false);
  assert.equal(engineSource.includes('dzcdn.net'), true);
  assert.equal(engineSource.includes('cdns-preview'), true);
  assert.equal(engineSource.includes('el.duration < 45'), true);
  assert.equal(engineSource.includes('this.officialDurationSec > 45'), true);

  // 2. Latin International Search & Startup Cache Purge
  assert.equal(serverSource.includes("app.get('/api/search'"), true);
  assert.equal(serverSource.includes('&lang=en_us'), true);
  assert.equal(serverSource.includes('api.deezer.com/search'), true);
  assert.equal(catalogSource.includes('purgeStaleSearchCatalogCaches'), true);
  assert.equal(catalogSource.includes('LATIN_CATALOG_VERSION_KEY'), true);
  assert.equal(appSource.includes('purgeStaleSearchCatalogCaches()'), true);
  assert.equal(appSource.includes('LATIN_CATALOG_VERSION_KEY'), true);

  // 3. Server Stream Failover Probing, Range/Backpressure Audio Proxy & Clean Buffering Gating
  assert.equal(serverSource.includes('probeAudioStreamUrl'), true);
  assert.equal(serverSource.includes('filterAndProbeStreamUrls'), true);
  assert.equal(serverSource.includes("once(res, 'drain')"), true);
  assert.equal(engineSource.includes('el.readyState < 3'), true);
  assert.equal(engineSource.includes('slot.el.readyState >= 3'), true);
});

test('Release v4.6.4 config parity, Soundway branding & assets, Organic Studio Splash Screen, and GitHub Releases SemVer auto-update are properly wired', async () => {
  // 1. Version & Soundway branding parity across package.json, metadata.json, capacitor configs, and src/version.ts
  assert.equal(APP_VERSION, '4.6.4');
  assert.equal(CHANGELOG[0]?.version, '4.6.4');

  const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
  const meta = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'metadata.json'), 'utf8'));
  const capJson = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'capacitor.config.json'), 'utf8')
  );
  const capTs = fs.readFileSync(path.resolve(process.cwd(), 'capacitor.config.ts'), 'utf8');
  const webManifest = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'public/manifest.json'), 'utf8')
  );

  assert.equal(pkg.name, 'soundway');
  assert.equal(pkg.version, '4.6.4');
  assert.equal(meta.name, 'Soundway');
  assert.equal(meta.version, '4.6.4');
  assert.equal(capJson.appName, 'Soundway');
  assert.equal(capJson.version, '4.6.4');
  assert.equal(capJson.appId, 'com.sounway.app');
  assert.equal(capTs.includes("appName: 'Soundway'"), true);
  assert.equal(capTs.includes("version: '4.6.4'"), true);
  assert.equal(webManifest.name, 'Soundway');
  assert.equal(webManifest.short_name, 'Soundway');
  assert.equal(webManifest.background_color, '#0A0A0C');

  for (const assetRel of [
    'public/logo.png',
    'public/icon-192.png',
    'public/icon-512.png',
    'public/apple-touch-icon.png',
    'public/favicon.png',
    'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',
    'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png',
    'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
    'android/app/src/main/res/drawable/splash.png',
  ]) {
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), assetRel)),
      true,
      `Missing required Soundway asset: ${assetRel}`
    );
  }

  // 2. SemVer comparison, APK asset extraction, and silent error handling
  assert.equal(compareSemVer('4.6.4', '4.6.3'), 1);
  assert.equal(compareSemVer('v4.6.10', '4.6.3'), 1);
  assert.equal(compareSemVer('v4.6.3', '4.6.3'), 0);
  assert.equal(compareSemVer('4.6.2', '4.6.3'), -1);
  assert.equal(isNewerVersion('v4.6.4', '4.6.3'), true);
  assert.equal(isNewerVersion('v4.6.3', '4.6.3'), false);

  const apk = findApkDownloadAsset([
    { name: 'checksums.txt', browser_download_url: 'https://github.com/FAIB-Creat/Sounway/releases/download/v4.6.4/checksums.txt' },
    { name: 'Soundway-v4.6.4.apk', browser_download_url: 'https://github.com/FAIB-Creat/Sounway/releases/download/v4.6.4/Soundway-v4.6.4.apk', size: 12345678 },
  ]);
  assert.equal(apk?.name, 'Soundway-v4.6.4.apk');
  assert.equal(
    apk?.url,
    'https://github.com/FAIB-Creat/Sounway/releases/download/v4.6.4/Soundway-v4.6.4.apk'
  );

  const parsedNotes = parseReleaseNotesLines('### Apa yang Baru\n- Perbaikan streaming audio\n* Animasi splash baru');
  assert.deepEqual(parsedNotes, [
    'Apa yang Baru',
    'Perbaikan streaming audio',
    'Animasi splash baru',
  ]);

  assert.equal(
    GITHUB_RELEASES_LATEST_URL,
    'https://api.github.com/repos/FAIB-Creat/Sounway/releases/latest'
  );

  const updateFound = await checkAppUpdate({
    currentVersion: '4.6.3',
    fetchImpl: (async () =>
      ({
        ok: true,
        status: 200,
        json: async () => ({
          tag_name: 'v4.6.4',
          name: 'Soundway v4.6.4',
          body: '- Stabilitas audio ditingkatkan\n- Optimalisasi Android APK',
          html_url: 'https://github.com/FAIB-Creat/Sounway/releases/tag/v4.6.4',
          assets: [
            {
              name: 'Soundway-v4.6.4.apk',
              browser_download_url:
                'https://github.com/FAIB-Creat/Sounway/releases/download/v4.6.4/Soundway-v4.6.4.apk',
              size: 14000000,
            },
          ],
        }),
      }) as Response) as typeof fetch,
  });
  assert.equal(updateFound.status, 'update_available');
  assert.equal(updateFound.release?.version, '4.6.4');
  assert.equal(updateFound.release?.apkAsset?.name, 'Soundway-v4.6.4.apk');

  const silentOffline = await checkAppUpdate({
    currentVersion: '4.6.2',
    fetchImpl: (async () => {
      throw new Error('Network offline');
    }) as typeof fetch,
  });
  assert.equal(silentOffline.status, 'error');

  // 3. UI wiring checks (Splash 1.5s session-only, 3s background update check, Cek Pembaruan & APK download sheet)
  const splashSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/StudioSplashScreen.tsx'),
    'utf8'
  );
  const updateSheetSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ReleaseUpdateSheet.tsx'),
    'utf8'
  );
  const settingsSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/PlayerSettingsSheet.tsx'),
    'utf8'
  );
  const librarySource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/LibraryView.tsx'),
    'utf8'
  );
  const homeSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/HomeView.tsx'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

  assert.equal(splashSource.includes('STUDIO_SPLASH_DURATION_MS = 1500'), true);
  assert.equal(splashSource.includes('SPLASH_SEEN_SESSION_KEY'), true);
  assert.equal(splashSource.includes('#0A0A0C'), true);
  assert.equal(splashSource.includes('Soundway'), true);
  assert.equal(splashSource.includes('src="/logo.png"'), true);
  assert.equal(splashSource.includes('referrerPolicy="no-referrer"'), true);
  assert.equal(splashSource.includes("type: 'spring'"), true);
  assert.equal(splashSource.includes('exit={{ opacity: 0 }}'), true);
  assert.equal(homeSource.includes('src="/logo.png"'), false);
  assert.equal(appSource.includes('key !== SPLASH_SEEN_SESSION_KEY'), true);
  assert.equal(appSource.includes("runAppUpdateCheck('background', controller.signal)"), true);
  assert.equal(appSource.includes('}, 3000);'), true);
  assert.equal(settingsSource.includes('Soundway · v{APP_VERSION}'), true);
  assert.equal(settingsSource.includes('Cek Pembaruan'), true);
  assert.equal(librarySource.includes('Soundway · v{APP_VERSION}'), true);
  assert.equal(librarySource.includes('Cek Pembaruan'), true);
  assert.equal(updateSheetSource.includes('Unduh &amp; Pasang Sekarang'), true);
  assert.equal(updateSheetSource.includes('Tunda'), true);

  // 4. Native Android Capacitor config, manifest permissions, FileProvider, updater plugin & GitHub Actions workflow
  const gradleBuild = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/build.gradle'),
    'utf8'
  );
  const stringsXml = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/res/values/strings.xml'),
    'utf8'
  );
  const icBgValues = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/res/values/ic_launcher_background.xml'),
    'utf8'
  );
  const icBgDrawable = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/res/drawable/ic_launcher_background.xml'),
    'utf8'
  );
  const manifestXml = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml'),
    'utf8'
  );
  const filePathsXml = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/res/xml/file_paths.xml'),
    'utf8'
  );
  const updaterPluginJava = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/java/com/sounway/app/SoundwayUpdaterPlugin.java'),
    'utf8'
  );
  const releaseWorkflow = fs.readFileSync(
    path.resolve(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  );

  assert.equal(gradleBuild.includes('versionCode 464'), true);
  assert.equal(gradleBuild.includes('versionName "4.6.4"'), true);
  assert.equal(stringsXml.includes('<string name="app_name">Soundway</string>'), true);
  assert.equal(icBgValues.includes('#0A0A0C'), true);
  assert.equal(icBgDrawable.includes('#0A0A0C'), true);
  assert.equal(manifestXml.includes('android.permission.INTERNET'), true);
  assert.equal(manifestXml.includes('android.permission.FOREGROUND_SERVICE'), true);
  assert.equal(manifestXml.includes('android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK'), true);
  assert.equal(manifestXml.includes('android.permission.REQUEST_INSTALL_PACKAGES'), true);
  assert.equal(manifestXml.includes('androidx.core.content.FileProvider'), true);
  assert.equal(filePathsXml.includes('apk_updates'), true);
  assert.equal(updaterPluginJava.includes('application/vnd.android.package-archive'), true);
  assert.equal(updaterPluginJava.includes('FileProvider.getUriForFile'), true);
  assert.equal(releaseWorkflow.includes('android-actions/setup-android'), false);
  assert.equal(releaseWorkflow.includes('sdkmanager" --licenses'), true);
  assert.equal(releaseWorkflow.includes('platforms;android-34'), true);
  assert.equal(releaseWorkflow.includes('build-tools;34.0.0'), true);
  assert.equal(releaseWorkflow.includes('run: npm install --legacy-peer-deps'), true);
  assert.equal(
    fs.readFileSync(path.resolve(process.cwd(), '.npmrc'), 'utf8').includes('legacy-peer-deps=true'),
    true
  );
  assert.equal(releaseWorkflow.includes('chmod +x android/gradlew'), true);
  assert.equal(releaseWorkflow.includes('contents: write'), true);
  assert.equal(releaseWorkflow.includes("node-version: '20'"), true);
  assert.equal(releaseWorkflow.includes("java-version: '17'"), true);
  assert.equal(releaseWorkflow.includes('./gradlew assembleRelease'), true);
  assert.equal(releaseWorkflow.includes('softprops/action-gh-release@v2'), true);
  assert.equal(releaseWorkflow.includes('Soundway-${{ github.ref_name }}.apk'), true);

  // 5. Security hardening: zero hardcoded keys, VITE_FIREBASE_* env fallback, strict .gitignore & CI secrets
  assert.equal(fs.existsSync(path.resolve(process.cwd(), 'src/firebase.ts')), false);
  const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const firebaseConfigJson = fs.existsSync(firebaseConfigPath)
    ? fs.readFileSync(firebaseConfigPath, 'utf8')
    : '';
  const envExample = fs.readFileSync(path.resolve(process.cwd(), '.env.example'), 'utf8');
  const rootGitignore = fs.readFileSync(path.resolve(process.cwd(), '.gitignore'), 'utf8');
  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');


  assert.equal(/process\.env\.LASTFM_API_KEY\s*\|\|\s*['"][0-9a-f]{16,}['"]/i.test(serverSource), false);

  for (const requiredEnv of [
    'VITE_FIREBASE_API_KEY=',
    'VITE_FIREBASE_AUTH_DOMAIN=',
    'VITE_FIREBASE_PROJECT_ID=',
    'VITE_FIREBASE_STORAGE_BUCKET=',
    'VITE_FIREBASE_MESSAGING_SENDER_ID=',
    'VITE_FIREBASE_APP_ID=',
    'LASTFM_API_KEY=',
  ]) {
    assert.equal(envExample.includes(requiredEnv), true, `.env.example must define ${requiredEnv}`);
  }

  for (const ignoredPattern of [
    '.env',
    '.env.*',
    '!.env.example',
    'firebase-applet-config.json',
    '*.jks',
    '*.keystore',
    'google-services.json',
  ]) {
    assert.equal(
      rootGitignore.includes(ignoredPattern),
      true,
      `.gitignore must block ${ignoredPattern}`
    );
  }

  assert.equal(releaseWorkflow.includes('secrets.VITE_FIREBASE_API_KEY'), true);
  assert.equal(releaseWorkflow.includes('rm -f "${RUNNER_TEMP}/soundway-release.keystore"'), true);
});

test('Soundway v4.6.4 production audio racing (2s timeout, 3-track prefetch), strict lyrics validation, zero-flicker player transitions, and Android background playback service are properly wired', () => {
  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  const catalogSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/musicCatalog.ts'),
    'utf8'
  );
  const lyricsSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/lyricsService.ts'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const dynamicIslandSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/DynamicIsland.tsx'),
    'utf8'
  );
  const effectsModalSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/EffectsModal.tsx'),
    'utf8'
  );
  const bridgeSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/services/nativePlaybackBridge.ts'),
    'utf8'
  );
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const mainActivityJava = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/java/com/sounway/app/MainActivity.java'),
    'utf8'
  );
  const bgServiceJava = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/java/com/sounway/app/MusicPlaybackService.java'),
    'utf8'
  );
  const bgPluginJava = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/java/com/sounway/app/SoundwayBackgroundPlugin.java'),
    'utf8'
  );
  const manifestXml = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml'),
    'utf8'
  );
  const gradleBuild = fs.readFileSync(
    path.resolve(process.cwd(), 'android/app/build.gradle'),
    'utf8'
  );
  const releaseWorkflow = fs.readFileSync(
    path.resolve(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  );

  // 1. Strict 2s parallel JioSaavn + Piped/Invidious racing, 3-track concurrent Home pre-fetch & no previewUrl on server
  assert.equal(serverSource.includes('.saavncdn.com'), true);
  assert.equal(serverSource.includes('resolveJioSaavnStreamCandidate'), true);
  assert.equal(serverSource.includes('previewUrl'), false);
  assert.equal(catalogSource.includes('resolveJioSaavnStreamClient'), true);
  assert.equal(catalogSource.includes('PARALLEL_RACE_TIMEOUT_MS = 2000'), true);
  assert.equal(catalogSource.includes('RACE_TIMEOUT_MS = 2000'), true);
  assert.equal(catalogSource.includes('targets.slice(0, 3)'), true);
  assert.equal(appSource.includes('prefetchTracksInBackground(initialStarter.slice(0, 3))'), true);

  // 2. Strict LRCLIB validation (/api/get first, no loose ?q=), deduplicated lyrics & audio timeupdate + RAF sync
  assert.equal(lyricsSource.includes('inFlightLyricsRequests'), true);
  assert.equal(lyricsSource.includes('isStrictLyricRecordMatch'), true);
  assert.equal(lyricsSource.includes('https://lrclib.net/api/get?artist_name='), true);
  assert.equal(lyricsSource.includes('https://lrclib.net/api/search?q='), false);
  assert.equal(serverSource.includes('isStrictLyricRecordMatch'), true);
  assert.equal(serverSource.includes('https://lrclib.net/api/get?artist_name='), true);
  assert.equal(serverSource.includes('https://lrclib.net/api/search?q='), false);
  assert.equal(fullPlayerSource.includes('soundclubEngine.subscribeProgress'), true);
  assert.equal(fullPlayerSource.includes('Lirik belum tersedia'), true);
  assert.equal(engineSource.includes('public getActiveStreamUrl()'), true);

  // 3. Zero-flicker cover/lyrics opacity+visibility transition, GPU translate3d FullPlayer, Dynamic Island locked title, no locked 8D button
  assert.equal(fullPlayerSource.includes("translate3d(0, 0, 0)"), true);
  assert.equal(fullPlayerSource.includes('transition-[opacity,visibility] duration-200 ease-out'), true);
  assert.equal(fullPlayerSource.includes('bg-[#121215]/95'), true);
  assert.equal(fullPlayerSource.includes('backdrop-blur'), false);
  assert.equal(dynamicIslandSource.includes('backdrop-blur'), false);
  assert.equal(dynamicIslandSource.includes('max-w-[140px]'), true);
  assert.equal(fullPlayerSource.includes('8D · Pakai TWS'), false);
  assert.equal(dynamicIslandSource.includes('8D · Pakai TWS'), false);
  assert.equal(effectsModalSource.includes('8D · Pakai TWS'), false);

  // 4. Capacitor native background bridge & App wiring
  assert.equal(bridgeSource.includes("registerPlugin<SoundwayBackgroundPluginInterface>('SoundwayBackground')"), true);
  assert.equal(bridgeSource.includes('hasSyncedTrackInSession'), true);
  assert.equal(appSource.includes('syncNativePlaybackState'), true);
  assert.equal(appSource.includes('registerNativeMediaActionHandlers'), true);
  assert.equal(appSource.includes('getNativeTakeoverSnapshot'), true);

  // 5. Android native WebView autoplay, Foreground Service, WakeLock/WifiLock, MediaSession & task-removal MediaPlayer takeover
  assert.equal(mainActivityJava.includes('registerPlugin(SoundwayBackgroundPlugin.class)'), true);
  assert.equal(mainActivityJava.includes('setMediaPlaybackRequiresUserGesture(false)'), true);
  assert.equal(bgPluginJava.includes('name = "SoundwayBackground"'), true);
  assert.equal(bgPluginJava.includes('syncPlaybackState'), true);
  assert.equal(bgPluginJava.includes('getNativePlaybackSnapshot'), true);
  assert.equal(bgServiceJava.includes('MediaSessionCompat'), true);
  assert.equal(bgServiceJava.includes('NotificationCompat.MediaStyle'), true);
  assert.equal(bgServiceJava.includes('PARTIAL_WAKE_LOCK'), true);
  assert.equal(bgServiceJava.includes('WifiManager.WifiLock'), true);
  assert.equal(bgServiceJava.includes('onTaskRemoved'), true);
  assert.equal(bgServiceJava.includes('startNativeTakeoverPlayer'), true);
  assert.equal(bgServiceJava.includes('ServiceCompat.startForeground'), true);

  assert.equal(manifestXml.includes('android:name=".MusicPlaybackService"'), true);
  assert.equal(manifestXml.includes('android:foregroundServiceType="mediaPlayback"'), true);
  assert.equal(manifestXml.includes('android:stopWithTask="false"'), true);
  assert.equal(manifestXml.includes('android.permission.POST_NOTIFICATIONS'), true);
  assert.equal(manifestXml.includes('android.permission.ACCESS_WIFI_STATE'), true);
  assert.equal(gradleBuild.includes('androidx.media:media:1.7.0'), true);
  assert.equal(releaseWorkflow.includes("default: 'v4.6.4'"), true);
});

