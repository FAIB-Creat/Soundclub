import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Track } from '../types/music';

export interface NativeMediaActionEvent {
  action: 'play' | 'pause' | 'next' | 'prev' | 'seekTo' | 'stop' | 'ended';
  positionSec?: number;
}

export interface NativePlaybackStateEvent {
  state: 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'ENDED' | 'ERROR';
  positionMs: number;
  durationMs: number;
  streamUrl?: string;
  error?: string;
}

export interface NativePlaybackSyncPayload {
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  streamUrl: string;
  backupUrls?: string[];
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  playbackSpeed: number;
  lyricLine?: string;
  nextTitle?: string;
  nextArtist?: string;
  nextArtworkUrl?: string;
  nextStreamUrl?: string;
  nextDurationMs?: number;
}

export interface NativeTakeoverSnapshot {
  state?: 'IDLE' | 'LOADING' | 'PLAYING' | 'PAUSED' | 'ENDED' | 'ERROR';
  takeoverActive: boolean;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  title?: string;
  artist?: string;
  lyricLine?: string;
}

export interface NativeIslandCapability {
  hasNativeIsland: boolean;
  hasDisplayCutout?: boolean;
  canDrawOverlay: boolean;
}

interface MusicPlaybackPluginInterface {
  play(options: {
    url: string;
    backupUrls?: string[];
    title: string;
    artist: string;
    album: string;
    artworkUrl: string;
    positionMs?: number;
    durationMs?: number;
    playbackSpeed?: number;
    volume?: number;
    nextTitle?: string;
    nextArtist?: string;
    nextArtworkUrl?: string;
    nextStreamUrl?: string;
    nextDurationMs?: number;
  }): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  seekTo(options: { positionMs: number }): Promise<void>;
  stop(): Promise<void>;
  setVolume(options: { volume: number }): Promise<void>;
  setPlaybackSpeed(options: { speed: number }): Promise<void>;
  setLyricLine(options: { lyric: string }): Promise<void>;
  getState(): Promise<NativeTakeoverSnapshot>;
  getIslandCapability(): Promise<NativeIslandCapability>;
  moveToBackground(): Promise<void>;
  addListener(
    eventName: 'playbackState',
    listenerFunc: (event: NativePlaybackStateEvent) => void
  ): Promise<PluginListenerHandle>;
}

interface SoundwayBackgroundPluginInterface {
  syncPlaybackState(options: NativePlaybackSyncPayload): Promise<void>;
  stopPlaybackService(): Promise<void>;
  getNativePlaybackSnapshot(): Promise<NativeTakeoverSnapshot>;
  getIslandCapability(): Promise<NativeIslandCapability>;
  moveToBackground(): Promise<void>;
  addListener(
    eventName: 'mediaAction',
    listenerFunc: (event: NativeMediaActionEvent) => void
  ): Promise<PluginListenerHandle>;
}

const MusicPlayback = registerPlugin<MusicPlaybackPluginInterface>('MusicPlayback');
const SoundwayBackground = registerPlugin<SoundwayBackgroundPluginInterface>('SoundwayBackground');

export function isNativeAndroidPlatform(): boolean {
  try {
    return Boolean(Capacitor?.isNativePlatform?.() && Capacitor.getPlatform() === 'android');
  } catch {
    return false;
  }
}

let lastSyncSig = '';
let lastPosSyncAt = 0;
let hasSyncedTrackInSession = false;
let lastLyricSent = '';

export async function playNativeStream(options: {
  url: string;
  backupUrls?: string[];
  track: Track;
  positionSec?: number;
  durationSec?: number;
  playbackSpeed?: number;
  volume?: number;
  nextTrack?: Track | null;
  nextStreamUrl?: string;
}): Promise<void> {
  if (!isNativeAndroidPlatform()) return;
  hasSyncedTrackInSession = true;
  lastLyricSent = '';
  const { track } = options;
  await MusicPlayback.play({
    url: options.url,
    backupUrls: options.backupUrls || [],
    title: track.title || 'Soundway',
    artist: track.artist || 'Pemutar Musik',
    album: track.album || 'Soundway',
    artworkUrl: track.artworkUrl || '',
    positionMs: Math.max(0, Math.round((options.positionSec || 0) * 1000)),
    durationMs: Math.max(0, Math.round((options.durationSec || track.duration || 0) * 1000)),
    playbackSpeed:
      typeof options.playbackSpeed === 'number' && options.playbackSpeed > 0
        ? options.playbackSpeed
        : 1,
    volume: typeof options.volume === 'number' ? Math.max(0, Math.min(1, options.volume)) : 0.8,
    nextTitle: options.nextTrack?.title || '',
    nextArtist: options.nextTrack?.artist || '',
    nextArtworkUrl: options.nextTrack?.artworkUrl || '',
    nextStreamUrl: options.nextStreamUrl || '',
    nextDurationMs: options.nextTrack?.duration
      ? Math.round(options.nextTrack.duration * 1000)
      : 0,
  });
}

export function pauseNativeStream(): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.pause().catch(() => {});
}

export function resumeNativeStream(): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.resume().catch(() => {});
}

export function seekNativeStream(positionSec: number): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.seekTo({ positionMs: Math.max(0, Math.round(positionSec * 1000)) }).catch(
    () => {}
  );
}

export function setNativeVolume(volume: number): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.setVolume({ volume: Math.max(0, Math.min(1, volume)) }).catch(() => {});
}

export function setNativePlaybackSpeed(speed: number): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.setPlaybackSpeed({ speed }).catch(() => {});
}

export function syncNativeLyricLine(lyric: string): void {
  if (!isNativeAndroidPlatform()) return;
  const clean = lyric.trim();
  if (clean === lastLyricSent) return;
  lastLyricSent = clean;
  void MusicPlayback.setLyricLine({ lyric: clean }).catch(() => {});
}

export async function getNativeIslandCapability(): Promise<NativeIslandCapability | null> {
  if (!isNativeAndroidPlatform()) return null;
  try {
    return await MusicPlayback.getIslandCapability();
  } catch {
    try {
      return await SoundwayBackground.getIslandCapability();
    } catch {
      return null;
    }
  }
}

export function moveNativeAppToBackground(): void {
  if (!isNativeAndroidPlatform()) return;
  void MusicPlayback.moveToBackground().catch(() => {
    void SoundwayBackground.moveToBackground().catch(() => {});
  });
}

export function syncNativePlaybackState(
  track: Track | null,
  options: {
    isPlaying: boolean;
    streamUrl: string;
    backupUrls?: string[];
    positionSec: number;
    durationSec: number;
    playbackSpeed?: number;
    lyricLine?: string;
    nextTrack?: Track | null;
    nextStreamUrl?: string;
    force?: boolean;
  }
): void {
  if (!isNativeAndroidPlatform()) return;
  if (!track) {
    lastSyncSig = '';
    lastLyricSent = '';
    if (hasSyncedTrackInSession) {
      hasSyncedTrackInSession = false;
      void SoundwayBackground.stopPlaybackService().catch(() => {});
    }
    return;
  }

  hasSyncedTrackInSession = true;
  const now = Date.now();
  const posMs = Math.max(0, Math.round((options.positionSec || 0) * 1000));
  const durMs = Math.max(0, Math.round((options.durationSec || track.duration || 0) * 1000));
  const speed =
    typeof options.playbackSpeed === 'number' &&
    Number.isFinite(options.playbackSpeed) &&
    options.playbackSpeed > 0
      ? options.playbackSpeed
      : 1;
  const coreSig = `${track.id}|${options.isPlaying ? 1 : 0}|${options.streamUrl}|${durMs}|${speed}|${
    options.lyricLine || ''
  }|${options.nextTrack?.id || ''}|${options.nextStreamUrl || ''}`;

  if (!options.force && coreSig === lastSyncSig && now - lastPosSyncAt < 900) {
    return;
  }
  lastSyncSig = coreSig;
  lastPosSyncAt = now;

  void SoundwayBackground.syncPlaybackState({
    title: track.title || 'Soundway',
    artist: track.artist || 'Pemutar Musik',
    album: track.album || 'Soundway',
    artworkUrl: track.artworkUrl || '',
    streamUrl: options.streamUrl || '',
    backupUrls: options.backupUrls || [],
    isPlaying: Boolean(options.isPlaying),
    positionMs: posMs,
    durationMs: durMs,
    playbackSpeed: speed,
    ...(options.lyricLine !== undefined ? { lyricLine: options.lyricLine } : {}),
    nextTitle: options.nextTrack?.title || '',
    nextArtist: options.nextTrack?.artist || '',
    nextArtworkUrl: options.nextTrack?.artworkUrl || '',
    nextStreamUrl: options.nextStreamUrl || '',
    nextDurationMs: options.nextTrack?.duration
      ? Math.round(options.nextTrack.duration * 1000)
      : 0,
  }).catch(() => {});
}

export function stopNativePlaybackService(): void {
  if (!isNativeAndroidPlatform()) return;
  lastSyncSig = '';
  lastLyricSent = '';
  hasSyncedTrackInSession = false;
  void MusicPlayback.stop().catch(() => {});
  void SoundwayBackground.stopPlaybackService().catch(() => {});
}

export async function getNativeTakeoverSnapshot(): Promise<NativeTakeoverSnapshot | null> {
  if (!isNativeAndroidPlatform()) return null;
  try {
    return await MusicPlayback.getState();
  } catch {
    try {
      return await SoundwayBackground.getNativePlaybackSnapshot();
    } catch {
      return null;
    }
  }
}

export function registerNativePlaybackStateListener(
  onState: (event: NativePlaybackStateEvent) => void
): () => void {
  if (!isNativeAndroidPlatform()) return () => {};
  let disposed = false;
  let handle: PluginListenerHandle | null = null;
  void MusicPlayback.addListener('playbackState', (event) => {
    if (!disposed && event) onState(event);
  })
    .then((listenerHandle) => {
      if (disposed) {
        void listenerHandle.remove().catch(() => {});
      } else {
        handle = listenerHandle;
      }
    })
    .catch(() => {});

  return () => {
    disposed = true;
    if (handle) {
      void handle.remove().catch(() => {});
      handle = null;
    }
  };
}

export function registerNativeMediaActionHandlers(handlers: {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeekTo: (timeSec: number) => void;
  onStop?: () => void;
  onEnded?: () => void;
}): () => void {
  if (!isNativeAndroidPlatform()) {
    return () => {};
  }

  let disposed = false;
  let handle: PluginListenerHandle | null = null;

  void SoundwayBackground.addListener('mediaAction', (event) => {
    if (disposed || !event) return;
    switch (event.action) {
      case 'play':
        handlers.onPlay();
        break;
      case 'pause':
        handlers.onPause();
        break;
      case 'next':
        handlers.onNext();
        break;
      case 'prev':
        handlers.onPrev();
        break;
      case 'seekTo':
        if (typeof event.positionSec === 'number' && Number.isFinite(event.positionSec)) {
          handlers.onSeekTo(Math.max(0, event.positionSec));
        }
        break;
      case 'stop':
        if (handlers.onStop) {
          handlers.onStop();
        } else {
          handlers.onPause();
        }
        break;
      case 'ended':
        handlers.onEnded?.();
        break;
    }
  })
    .then((listenerHandle) => {
      if (disposed) {
        void listenerHandle.remove().catch(() => {});
      } else {
        handle = listenerHandle;
      }
    })
    .catch(() => {});

  return () => {
    disposed = true;
    if (handle) {
      void handle.remove().catch(() => {});
      handle = null;
    }
  };
}
