import test from 'node:test';
import assert from 'node:assert/strict';
import type { Track } from '../types/music';
import {
  applyTrackEngagementScore,
  getTopPreferencesSummary,
  type UserTasteProfile,
} from '../services/preferences';
import {
  buildSmartAutoDjQueue,
  cleanPlaylistTrackTitleAndArtist,
  filterCleanIndonesianTracks,
  filterOutSameTitleTracks,
  filterUnplayedTracks,
  normalizeTitleDedupeKey,
} from '../services/musicCatalog';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildLineWordTimings,
  estimateWordSyllables,
  evaluateLyricsTimeline,
  pickBestSearchMatch,
} from '../services/lyricsService';
import { scoreAudioSourceAffinity } from './trackMatching';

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
