import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addSearchHistoryItem,
  addTrackToPlaylist,
  createPlaylistEntry,
  deduplicateTracks,
  deletePlaylistById,
  detectAudioOutputFromDevices,
  formatAudioDeviceLabel,
  formatDuration,
  getEffectLabel,
  getPlaybackRateForEffect,
  isHeadsetDeviceLabel,
  normalizeItunesTrack,
  normalizePipedTrack,
  parseDurationLabel,
  removeSearchHistoryItem,
  removeTrackFromPlaylist,
} from './musicHelpers';

test('formatDuration and parseDurationLabel convert durations accurately', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(212), '3:32');
  assert.equal(formatDuration(-5), '0:00');
  assert.equal(parseDurationLabel('3:42'), 222);
  assert.equal(parseDurationLabel('1:02:05'), 3725);
  assert.equal(parseDurationLabel('LIVE'), 0);
});

test('effect labels and playback rates match Soundclub specs', () => {
  assert.equal(getEffectLabel('original'), 'Original');
  assert.equal(getEffectLabel('sped_up'), 'Sped Up');
  assert.equal(getEffectLabel('slowed_reverb'), 'Slowed + Reverb');
  assert.equal(getEffectLabel('bass_boost'), 'Bass Boost');
  assert.equal(getPlaybackRateForEffect('original'), 1.0);
  assert.equal(getPlaybackRateForEffect('sped_up'), 1.18);
  assert.equal(getPlaybackRateForEffect('slowed_reverb'), 0.85);
  assert.equal(getPlaybackRateForEffect('bass_boost'), 1.0);
});

test('normalizeItunesTrack produces HD artwork and full duration metadata without 30s preview', () => {
  const track = normalizeItunesTrack({
    trackId: 12345,
    trackName: 'Hati-Hati di Jalan',
    artistName: 'Tulus',
    previewUrl: 'https://audio-ssl.itunes.apple.com/preview.m4a',
    artworkUrl100: 'https://is1-ssl.mzstatic.com/image/thumb/100x100bb.jpg',
    trackTimeMillis: 242000,
  });
  assert.ok(track);
  assert.equal(track.id, 'itunes_12345');
  assert.equal(track.artworkUrl, 'https://is1-ssl.mzstatic.com/image/thumb/600x600bb.jpg');
  assert.equal(track.streamUrl, '');
  assert.equal((track as unknown as Record<string, unknown>).previewFallbackUrl, undefined);
  assert.equal(track.duration, 242);
});

test('normalizePipedTrack normalizes video payloads cleanly', () => {
  const piped = normalizePipedTrack({
    url: '/watch?v=dQw4w9WgXcQ',
    title: 'Viral Indo Mix',
    uploaderName: 'Remix Studio',
    thumbnail: 'https://piped.img/thumb.jpg',
    duration: 210,
  });
  assert.ok(piped);
  assert.equal(piped.pipedVideoId, 'dQw4w9WgXcQ');
  assert.deepEqual(piped.candidateVideoIds, ['dQw4w9WgXcQ']);
  assert.equal(piped.source, 'piped');
});

test('deduplicateTracks removes case-insensitive duplicates', () => {
  const tracks = deduplicateTracks([
    {
      id: '1',
      title: 'Sial',
      artist: 'Mahalini',
      artworkUrl: '',
      streamUrl: 'a',
      source: 'itunes',
      duration: 30,
    },
    {
      id: '2',
      title: ' sial ',
      artist: 'Mahalini',
      artworkUrl: '',
      streamUrl: 'b',
      source: 'piped',
      duration: 180,
    },
  ]);
  assert.equal(tracks.length, 1);
  assert.equal(tracks[0].id, '1');
});

test('search history add/dedupe/remove works cleanly', () => {
  let history: string[] = [];
  history = addSearchHistoryItem(history, 'Tulus');
  history = addSearchHistoryItem(history, 'DJ Jedag Jedug');
  history = addSearchHistoryItem(history, 'tulus');
  assert.deepEqual(history, ['tulus', 'DJ Jedag Jedug']);
  history = removeSearchHistoryItem(history, 'tulus');
  assert.deepEqual(history, ['DJ Jedag Jedug']);
});

test('playlist CRUD remembers per-track saved effect', () => {
  const pl = createPlaylistEntry('Favorit Malam', 'pl_1');
  const track = {
    id: 't1',
    title: 'Komang',
    artist: 'Raim Laode',
    artworkUrl: '',
    streamUrl: 'https://example.com/a.m4a',
    source: 'itunes' as const,
    duration: 30,
  };
  let list = addTrackToPlaylist([pl], 'pl_1', track, 'sped_up');
  assert.equal(list[0].tracks.length, 1);
  assert.equal(list[0].tracks[0].savedEffect, 'sped_up');

  list = addTrackToPlaylist(list, 'pl_1', track, 'slowed_reverb');
  assert.equal(list[0].tracks.length, 1);
  assert.equal(list[0].tracks[0].savedEffect, 'slowed_reverb');

  list = removeTrackFromPlaylist(list, 'pl_1', 't1');
  assert.equal(list[0].tracks.length, 0);

  list = deletePlaylistById(list, 'pl_1');
  assert.equal(list.length, 0);
});

test('isHeadsetDeviceLabel and formatAudioDeviceLabel handle TWS and wired headsets', () => {
  assert.equal(isHeadsetDeviceLabel('AirPods Pro Hands-Free'), true);
  assert.equal(isHeadsetDeviceLabel('Galaxy Buds2 Pro Bluetooth'), true);
  assert.equal(isHeadsetDeviceLabel('Redmi Buds 5 Pro TWS'), true);
  assert.equal(isHeadsetDeviceLabel('Soundcore Liberty 4 NC'), true);
  assert.equal(isHeadsetDeviceLabel('Wired Headset (USB Audio)'), true);
  assert.equal(isHeadsetDeviceLabel('MacBook Pro Speakers'), false);
  assert.equal(isHeadsetDeviceLabel(''), false);

  assert.equal(formatAudioDeviceLabel('Default - AirPods Pro (Bluetooth)'), 'AirPods Pro');
  assert.equal(formatAudioDeviceLabel('Headphones (Realtek High Definition Audio)'), 'Wired Headset');
  assert.equal(formatAudioDeviceLabel('Redmi Buds 4 (Hands-Free AG Audio)'), 'Redmi Buds 4');
  assert.equal(formatAudioDeviceLabel('Bluetooth Audio'), 'TWS Bluetooth');
});

test('detectAudioOutputFromDevices handles output keywords, audioinput Hands-Free fallback, external deviceIds, and privacy blank-label multi-output', () => {
  // 1. Blank labels with only 1 internal output -> NOT connected
  const singleBlank = detectAudioOutputFromDevices([
    { kind: 'audiooutput', deviceId: 'default', label: '' },
  ]);
  assert.equal(singleBlank.isHeadsetConnected, false);
  assert.equal(singleBlank.deviceLabel, 'Speaker Perangkat');

  // 2. Browser privacy mode: blank labels with > 1 audiooutput -> connected!
  const multiBlank = detectAudioOutputFromDevices([
    { kind: 'audiooutput', deviceId: 'default', label: '' },
    { kind: 'audiooutput', deviceId: 'ext_9988', label: '' },
  ]);
  assert.equal(multiBlank.isHeadsetConnected, true);
  assert.equal(multiBlank.outputCount, 2);
  assert.equal(multiBlank.hasHiddenLabels, true);

  // 3. audiooutput label blank, but audioinput exposes Bluetooth Hands-Free -> connected!
  const inputFallback = detectAudioOutputFromDevices([
    { kind: 'audiooutput', deviceId: 'default', label: '' },
    { kind: 'audioinput', deviceId: 'bt_mic', label: 'Galaxy Buds3 (Hands-Free)' },
  ]);
  assert.equal(inputFallback.isHeadsetConnected, true);
  assert.equal(inputFallback.deviceLabel, 'Galaxy Buds3');

  // 4. Desktop internal speaker listed twice (default + hardware ID) -> NOT connected
  const internalOnly = detectAudioOutputFromDevices([
    { kind: 'audiooutput', deviceId: 'default', label: 'Default - MacBook Pro Speakers' },
    { kind: 'audiooutput', deviceId: 'hw_internal', label: 'MacBook Pro Speakers' },
  ]);
  assert.equal(internalOnly.isHeadsetConnected, false);

  // 5. External USB DAC / non-default external deviceId without speaker keywords -> connected!
  const externalDac = detectAudioOutputFromDevices([
    { kind: 'audiooutput', deviceId: 'default', label: 'Speaker Perangkat' },
    { kind: 'audiooutput', deviceId: 'usb-dac-01', label: 'FiiO BTR5 Audio' },
  ]);
  assert.equal(externalDac.isHeadsetConnected, true);
  assert.equal(externalDac.deviceLabel, 'FiiO BTR5 Audio');
});
