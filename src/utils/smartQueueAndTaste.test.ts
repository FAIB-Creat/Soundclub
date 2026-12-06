import test from 'node:test';
import assert from 'node:assert/strict';
import type { Track } from '../types/music';
import {
  applyTrackEngagementScore,
  getTopPreferencesSummary,
  type UserTasteProfile,
} from '../services/preferences';
import {
  appendRecommendationsToQueueTail,
  buildSmartAutoDjQueue,
  cleanPlaylistTrackTitleAndArtist,
  fetchMultiPlatformCharts,
  filterCleanIndonesianTracks,
  filterOutSameTitleTracks,
  filterUnplayedTracks,
  isCleanMultiChartCandidate,
  isDemotedNonOriginalTrack,
  mergeAndScoreMultiPlatformCharts,
  MULTI_CHART_CACHE_TTL_MS,
  normalizeTitleDedupeKey,
  rankSearchResults,
  readStoredMultiCharts,
  resolveNextQueueStep,
  resolvePrevQueueStep,
  saveStoredMultiCharts,
} from '../services/musicCatalog';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildLineWordTimings,
  computeDurationDeltaOffset,
  computePrecisionWordProgress,
  computeSmartIntroTarget,
  estimateWordSyllables,
  evaluateLyricsTimeline,
  extractLyricBoundaryTimes,
  parseLrcLyrics,
  pickBestSearchMatch,
} from '../services/lyricsService';
import {
  evaluateIntroSilenceStep,
  evaluateOutroCrossfadeTrigger,
} from '../audio/soundclubEngine';
import {
  buildStudioStreamSearchQueries,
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

test('estimateWordSyllables and buildLineWordTimings allocate word slots proportionally by syllables', () => {
  assert.equal(estimateWordSyllables('love'), 1);
  assert.equal(estimateWordSyllables('strength'), 1);
  assert.equal(estimateWordSyllables('bahagia'), 3);
  assert.equal(estimateWordSyllables('menyanyikan'), 4);

  const meta = buildLineWordTimings('Oh bahagia');
  assert.equal(meta.words.length, 2);
  // "Oh" (1 syllable) gets 1/4 of duration, "bahagia" (3 syllables) gets 3/4
  assert.equal(meta.words[0].syllables, 1);
  assert.equal(meta.words[1].syllables, 3);
  assert.ok(Math.abs(meta.words[0].endFrac - 0.25) < 0.01);
  assert.ok(Math.abs(meta.words[1].startFrac - 0.25) < 0.01);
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

test('Strict playback token, AbortController, immediate channel stop, and 250ms debounce are wired in engine and App', () => {
  const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );

  assert.equal(appSource.includes('playbackTokenRef'), true);
  assert.equal(appSource.includes('playAbortControllerRef.current?.abort()'), true);
  assert.equal(appSource.includes('skipDebounceTimerRef'), true);
  assert.equal(appSource.includes('250'), true);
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

test('SearchView renders Terpopuler badge, engine supports 2.5s exponential crossfade & 120ms/250ms manual micro-fade, and FullPlayer uses 700ms glow + spring slide + Jelly Wave pulse', () => {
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

  assert.equal(searchViewSource.includes('Terpopuler'), true);
  assert.equal(engineSource.includes('AUTO_CROSSFADE_MS = 2500'), true);
  assert.equal(engineSource.includes('MANUAL_MICRO_FADEOUT_MS = 120'), true);
  assert.equal(engineSource.includes('MANUAL_ATTACK_FADEIN_MS = 250'), true);
  assert.equal(engineSource.includes('exponentialRampToValueAtTime'), true);
  assert.equal(engineSource.includes('prepareAutoCrossfade'), true);
  assert.equal(appSource.includes('prepareAutoCrossfade'), true);
  assert.equal(appSource.includes('duration: 0.7'), true);
  assert.equal(fullPlayerSource.includes('duration: 0.7'), true);
  assert.equal(fullPlayerSource.includes('COVER_SLIDE_VARIANTS'), true);
  assert.equal(fullPlayerSource.includes("type: 'spring'"), true);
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

  // Punctuation breath pause weighting gives period/comma heavier dwell than plain words
  const punctuatedMeta = buildLineWordTimings('Stop, wait here. Go');
  assert.equal(punctuatedMeta.hasEnhancedTimestamps, false);
  const commaSpan = punctuatedMeta.words[0].endFrac - punctuatedMeta.words[0].startFrac;
  const plainSpan = punctuatedMeta.words[1].endFrac - punctuatedMeta.words[1].startFrac;
  const periodSpan = punctuatedMeta.words[2].endFrac - punctuatedMeta.words[2].startFrac;
  assert.ok(commaSpan > plainSpan);
  assert.ok(periodSpan > commaSpan);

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

test('soundclubEngine exposes 300-3400Hz vocal metrics & outputLatency compensation, and FullPlayer applies Sped Up 1.18x / Slowed 0.85x sync', () => {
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
  assert.equal(engineSource.includes('300 / hzPerBin'), true);
  assert.equal(engineSource.includes('3400 / hzPerBin'), true);
  assert.equal(engineSource.includes('outputLatency'), true);
  assert.equal(engineSource.includes('baseLatency'), true);
  assert.equal(engineSource.includes('rawTime - outputLatency'), true);
  assert.equal(fullPlayerSource.includes('getVocalBandMetrics'), true);
  assert.equal(fullPlayerSource.includes('computePrecisionWordProgress'), true);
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
  assert.equal(catalogSource.includes('itunes.apple.com/id/rss/topsongs/limit=30/json'), true);
  assert.equal(catalogSource.includes('geo.gettoptracks'), true);
  assert.equal(catalogSource.includes('chart.gettoptracks'), true);
  assert.equal(serverSource.includes('/trending?region='), true);
  assert.equal(serverSource.includes('Top 100 Music Videos Indonesia'), true);
  assert.equal(serverSource.includes('api.deezer.com/chart/0/tracks?limit=30'), true);
  assert.equal(serverSource.includes('itunes.apple.com/id/rss/topsongs/limit=30/json'), true);

  assert.equal(homeViewSource.includes('Grid Utama 9 Kotak Cepat'), true);
  assert.equal(homeViewSource.includes('Sedang Viral di TikTok'), true);
  assert.equal(homeViewSource.includes('Soundclub Top Hits'), true);
  assert.equal(homeViewSource.includes('Lagu terpopuler yang paling banyak diputar saat ini'), true);
  assert.equal(homeViewSource.includes('Pilihan Teratas · Diperbarui Otomatis'), true);

  const uiFiles = [
    'src/components/HomeView.tsx',
    'src/components/SearchView.tsx',
    'src/components/LibraryView.tsx',
    'src/components/MiniPlayer.tsx',
    'src/components/DynamicIsland.tsx',
    'src/components/EffectsModal.tsx',
    'src/components/ProfileModal.tsx',
    'src/components/AddToPlaylistModal.tsx',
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

test('evaluateLyricsTimeline caps active line duration at <=3.5s before >4s melody gaps and switches to interlude_break', () => {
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

  // Even for a very long sentence (>18 syllables), singDuration before >4s gap is capped <= 3.5s
  const duringSinging = evaluateLyricsTimeline(longSentenceBeforeSolo, 12.2, 200);
  assert.equal(duringSinging.mode, 'line');
  assert.ok(duringSinging.singDuration <= 3.5);

  // Immediately after 3.5s (at 13.6s), spotlight dims and switches to Instrumental · Melodi
  const afterCap = evaluateLyricsTimeline(longSentenceBeforeSolo, 13.6, 200);
  assert.equal(afterCap.mode, 'interlude_break');
  assert.equal(afterCap.activeIndex, 0);
  assert.equal(afterCap.breakAfterIndex, 0);
  assert.equal(afterCap.lineProgress, 1);
});

test('FullPlayer renders Apple Music Karaoke 60fps CSS gradient sweep (--p) directly from audioElement.currentTime', () => {
  const fullPlayerSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/FullPlayer.tsx'),
    'utf8'
  );
  const engineSource = fs.readFileSync(
    path.resolve(process.cwd(), 'src/audio/soundclubEngine.ts'),
    'utf8'
  );

  assert.equal(engineSource.includes('getActiveAudioElement'), true);
  assert.equal(fullPlayerSource.includes('getActiveAudioElement'), true);
  assert.equal(fullPlayerSource.includes('audioEl.currentTime'), true);
  assert.equal(fullPlayerSource.includes("span.style.setProperty('--p'"), true);
  assert.equal(
    fullPlayerSource.includes(
      'linear-gradient(90deg, #ffffff var(--p), rgba(255,255,255,0.32) calc(var(--p) + 8%))'
    ),
    true
  );
  assert.equal(fullPlayerSource.includes("color: 'transparent'"), true);
  assert.equal(fullPlayerSource.includes('Instrumental · Melodi'), true);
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

test('evaluateOutroCrossfadeTrigger activates after 75% or lastLyric+3s on 1.2s silence (<0.018 RMS) or <=3.0s remaining', () => {
  // Before 75% and before lastLyric + 3s -> must NOT trigger on quiet bridge
  const midSong = evaluateOutroCrossfadeTrigger({
    currentTime: 90,
    duration: 200,
    lastLyricTime: 170,
    rms: 0.005,
    hasSignalObservation: true,
    outroSilenceMs: 1500,
    dtMs: 200,
    alreadyTriggered: false,
  });
  assert.equal(midSong.inOutroWindow, false);
  assert.equal(midSong.shouldTrigger, false);

  // Past lastLyricTime + 3s (173.5s) with RMS < 0.018 for 1.2s consecutive -> triggers immediately!
  const o1 = evaluateOutroCrossfadeTrigger({
    currentTime: 173.5,
    duration: 200,
    lastLyricTime: 170,
    rms: 0.008,
    hasSignalObservation: true,
    outroSilenceMs: 700,
    dtMs: 550,
    alreadyTriggered: false,
  });
  assert.equal(o1.inOutroWindow, true);
  assert.equal(o1.shouldTrigger, true);
  assert.equal(o1.reason, 'outro_silence');

  // If final chord swells above 0.018 before 1.2s finishes, consecutive silence resets to 0
  const oReset = evaluateOutroCrossfadeTrigger({
    currentTime: 165,
    duration: 200,
    lastLyricTime: 170,
    rms: 0.05,
    hasSignalObservation: true,
    outroSilenceMs: 900,
    dtMs: 100,
    alreadyTriggered: false,
  });
  assert.equal(oReset.inOutroWindow, true);
  assert.equal(oReset.nextSilenceMs, 0);
  assert.equal(oReset.shouldTrigger, false);

  // Remaining <= 3.0s -> always triggers early crossfade
  const oRemaining = evaluateOutroCrossfadeTrigger({
    currentTime: 197.1,
    duration: 200,
    rms: 0.12,
    hasSignalObservation: true,
    outroSilenceMs: 0,
    dtMs: 16,
    alreadyTriggered: false,
  });
  assert.equal(oRemaining.shouldTrigger, true);
  assert.equal(oRemaining.reason, 'remaining_time');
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

test('Zero audius.co calls remain and Beranda uses GET /api/viral-tiktok with 3h server cache & stale soundclub_ cleanup', () => {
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

  // 2. Backend /api/viral-tiktok endpoint with 3h cache and official chart sources + iTunes ID enrichment
  assert.equal(serverSource.includes("app.get('/api/viral-tiktok'"), true);
  assert.equal(serverSource.includes('VIRAL_TIKTOK_CACHE_TTL_MS = 3 * 60 * 60 * 1000'), true);
  assert.equal(serverSource.includes('shazam.com/services/charts/locations/country/id/tracks'), true);
  assert.equal(serverSource.includes('shazam.com/services/charts/world/tracks'), true);
  assert.equal(serverSource.includes('itunes.apple.com/id/rss/topsongs/limit=35/json'), true);
  assert.equal(serverSource.includes('api.deezer.com/chart/0/tracks?limit=35'), true);
  assert.equal(serverSource.includes('itunes.apple.com/search?term='), true);
  assert.equal(serverSource.includes('&country=ID&entity=song&limit='), true);

  // 3. Frontend connects Beranda directly to /api/viral-tiktok and clears stale soundclub_ caches without static Viral TikTok fallback
  assert.equal(catalogSource.includes('/api/viral-tiktok'), true);
  assert.equal(appSource.includes('fetchBackendViralTikTok'), true);
  assert.equal(appSource.includes("STARTER_TRACKS_BY_MOOD['Viral TikTok']"), false);
  assert.equal(appSource.includes("key.startsWith('soundclub_')"), true);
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
  assert.equal(fullPlayerSource.includes('lineVocalActiveRef'), true);
});







