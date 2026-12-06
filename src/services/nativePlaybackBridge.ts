import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import type { Track } from '../types/music';

export interface NativeMediaActionEvent {
  action: 'play' | 'pause' | 'next' | 'prev' | 'seekTo' | 'stop';
  positionSec?: number;
}

export interface NativePlaybackSyncPayload {
  title: string;
  artist: string;
  album: string;
  artworkUrl: string;
  streamUrl: string;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  playbackSpeed: number;
  nextTitle?: string;
  nextArtist?: string;
  nextArtworkUrl?: string;
  nextStreamUrl?: string;
  nextDurationMs?: number;
}

export interface NativeTakeoverSnapshot {
  takeoverActive: boolean;
  isPlaying: boolean;
  positionMs: number;
  durationMs: number;
  title?: string;
  artist?: string;
}

interface SoundwayBackgroundPluginInterface {
  syncPlaybackState(options: NativePlaybackSyncPayload): Promise<void>;
  stopPlaybackService(): Promise<void>;
  getNativePlaybackSnapshot(): Promise<NativeTakeoverSnapshot>;
  addListener(
    eventName: 'mediaAction',
    listenerFunc: (event: NativeMediaActionEvent) => void
  ): Promise<PluginListenerHandle>;
}

const SoundwayBackground = registerPlugin<SoundwayBackgroundPluginInterface>('SoundwayBackground');

function isNativeAndroid(): boolean {
  try {
    return Boolean(Capacitor?.isNativePlatform?.() && Capacitor.getPlatform() === 'android');
  } catch {
    return false;
  }
}

let lastSyncSig = '';
let lastPosSyncAt = 0;
let hasSyncedTrackInSession = false;

export function syncNativePlaybackState(
  track: Track | null,
  options: {
    isPlaying: boolean;
    streamUrl: string;
    positionSec: number;
    durationSec: number;
    playbackSpeed?: number;
    nextTrack?: Track | null;
    nextStreamUrl?: string;
    force?: boolean;
  }
): void {
  if (!isNativeAndroid()) return;
  if (!track) {
    lastSyncSig = '';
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
    options.nextTrack?.id || ''
  }|${options.nextStreamUrl || ''}`;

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
    isPlaying: Boolean(options.isPlaying),
    positionMs: posMs,
    durationMs: durMs,
    playbackSpeed: speed,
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
  if (!isNativeAndroid()) return;
  lastSyncSig = '';
  hasSyncedTrackInSession = false;
  void SoundwayBackground.stopPlaybackService().catch(() => {});
}

export async function getNativeTakeoverSnapshot(): Promise<NativeTakeoverSnapshot | null> {
  if (!isNativeAndroid()) return null;
  try {
    return await SoundwayBackground.getNativePlaybackSnapshot();
  } catch {
    return null;
  }
}

export function registerNativeMediaActionHandlers(handlers: {
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSeekTo: (timeSec: number) => void;
  onStop?: () => void;
}): () => void {
  if (!isNativeAndroid()) {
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
