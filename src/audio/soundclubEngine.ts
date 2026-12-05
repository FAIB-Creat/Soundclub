import type { AudioDeviceStatus, SoundEffectMode, Track } from '../types/music';
import {
  formatAudioDeviceLabel,
  getPlaybackRateForEffect,
  isHeadsetDeviceLabel,
} from '../utils/musicHelpers';

const STORAGE_8D_KEY = 'soundclub_8d_enabled';
const CROSSFADE_MS = 600;

function readStoredEightDEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_8D_KEY) === 'true';
  } catch {
    return false;
  }
}

export interface EngineSnapshot {
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  effect: SoundEffectMode;
  deviceStatus: AudioDeviceStatus;
  usingFallbackSynth: boolean;
}

type Listener = (snapshot: EngineSnapshot) => void;
type ActiveBackend = 'html_audio' | 'youtube_iframe';
type ChannelId = 'A' | 'B';

interface AudioChannelSlot {
  id: ChannelId;
  el: HTMLAudioElement;
  sourceNode: MediaElementAudioSourceNode | null;
  gainNode: GainNode | null;
  loadedStreamUrl: string | null;
  currentGain: number;
  volRafId: number | null;
  cleanupTimer: number | null;
}

interface YTPlayerInstance {
  loadVideoById: (opts: { videoId: string; startSeconds?: number } | string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setPlaybackRate: (suggestedRate: number) => void;
  setVolume?: (volume: number) => void;
  getVolume?: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
  }
}

class SoundclubAudioEngine {
  private channels: Partial<Record<ChannelId, AudioChannelSlot>> = {};
  private activeChannelId: ChannelId = 'A';
  private outgoingChannelId: ChannelId | null = null;
  private outgoingBackend: ActiveBackend | null = null;

  private ctx: AudioContext | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private eqLowNode: BiquadFilterNode | null = null;
  private eqClarityNode: BiquadFilterNode | null = null;
  private eqHighNode: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private convolverNode: ConvolverNode | null = null;
  private pannerNode: StereoPannerNode | null = null;
  private masterGain: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;

  private panRafId: number | null = null;
  private panPhase = 0;

  // Dual backend state: Dual HTMLAudio (Channel A & B) + Web Audio DSP OR Hidden 1x1px YouTube IFrame Engine
  private activeBackend: ActiveBackend = 'html_audio';
  private ytApiPromise: Promise<boolean> | null = null;
  private ytPlayer: YTPlayerInstance | null = null;
  private ytPlayerReady = false;
  private ytPlayerPromise: Promise<YTPlayerInstance | null> | null = null;
  private ytProgressTimer: number | null = null;
  private ytStallTimer: number | null = null;
  private ytStopCleanupTimer: number | null = null;
  private ytCandidateIds: string[] = [];
  private ytCandidateIndex = 0;

  private currentUrls: string[] = [];
  private urlIndex = 0;
  private loadedTrackId: string | null = null;
  private playSeq = 0;
  private wantsPlay = false;
  private listeners = new Set<Listener>();
  private onEndedCallback: (() => void) | null = null;
  private manualTwsOverride: boolean | null = null;
  private hardwareTwsConnected = false;
  private isFadingOutForEnd = false;
  private needsFadeIn = false;
  private ytVolumeRafId: number | null = null;

  private state: EngineSnapshot = {
    isPlaying: false,
    isLoading: false,
    currentTime: 0,
    duration: 0,
    effect: 'original',
    deviceStatus: {
      twsConnected: false,
      deviceLabel: 'Speaker Perangkat',
      eightDActive: readStoredEightDEnabled(),
    },
    usingFallbackSynth: false,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.setupDeviceDetection();
    }
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.state, deviceStatus: { ...this.state.deviceStatus } });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setOnEnded(cb: (() => void) | null): void {
    this.onEndedCallback = cb;
  }

  private emit(): void {
    const snap = {
      ...this.state,
      deviceStatus: { ...this.state.deviceStatus },
    };
    this.listeners.forEach((cb) => cb(snap));
  }

  private createChannelSlot(id: ChannelId): AudioChannelSlot {
    const el = new Audio();
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    (
      el as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }
    ).preservesPitch = true;

    const slot: AudioChannelSlot = {
      id,
      el,
      sourceNode: null,
      gainNode: null,
      loadedStreamUrl: null,
      currentGain: 1,
      volRafId: null,
      cleanupTimer: null,
    };

    el.addEventListener('timeupdate', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      const cur = el.currentTime || 0;
      const dur =
        Number.isFinite(el.duration) && el.duration > 0 ? el.duration : this.state.duration;
      this.state.currentTime = cur;
      this.state.duration = dur;
      if (
        dur > 8 &&
        cur > 1.5 &&
        dur - cur <= 0.65 &&
        !el.paused &&
        !this.isFadingOutForEnd
      ) {
        this.isFadingOutForEnd = true;
        this.onEndedCallback?.();
      }
      this.emit();
    });

    el.addEventListener('loadedmetadata', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      if (Number.isFinite(el.duration) && el.duration > 0) {
        this.state.duration = el.duration;
      }
      this.applyPlaybackRateToSlot(slot);
      this.emit();
    });

    // Instant First-Byte Playback: start playing immediately on `canplay` without waiting for `canplaythrough`
    el.addEventListener('canplay', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      this.state.isLoading = false;
      this.emit();
      if (this.wantsPlay && el.paused) {
        el.play().catch(() => {});
      }
    });

    const handleBufferingEvent = () => {
      if (
        this.activeBackend !== 'html_audio' ||
        this.activeChannelId !== id ||
        !el.getAttribute('src') ||
        el.paused
      ) {
        return;
      }
      this.state.isLoading = true;
      this.emit();
    };
    el.addEventListener('waiting', handleBufferingEvent);
    el.addEventListener('stalled', handleBufferingEvent);

    el.addEventListener('playing', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      this.isFadingOutForEnd = false;
      if (this.needsFadeIn) {
        this.needsFadeIn = false;
        this.completeCrossfadeToIncoming(CROSSFADE_MS);
      }
      this.state.isPlaying = true;
      this.state.isLoading = false;
      this.emit();
    });

    el.addEventListener('pause', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id) return;
      this.state.isPlaying = false;
      this.emit();
    });

    el.addEventListener('ended', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      const alreadyTriggered = this.isFadingOutForEnd;
      this.isFadingOutForEnd = false;
      this.state.isPlaying = false;
      this.emit();
      if (!alreadyTriggered) {
        this.onEndedCallback?.();
      }
    });

    el.addEventListener('error', () => {
      if (this.activeBackend !== 'html_audio' || this.activeChannelId !== id || !el.getAttribute('src')) {
        return;
      }
      this.handleStreamError(this.playSeq);
    });

    this.channels[id] = slot;
    return slot;
  }

  private ensureChannelSlot(id: ChannelId): AudioChannelSlot | null {
    if (typeof window === 'undefined') return null;
    return this.channels[id] || this.createChannelSlot(id);
  }

  private getActiveSlot(): AudioChannelSlot | null {
    return this.ensureChannelSlot(this.activeChannelId);
  }

  private createImpulseResponse(ctx: AudioContext, seconds = 2.2, decay = 2.4): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * seconds);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lp = lp * 0.72 + white * 0.28;
        const env = Math.pow(1 - i / length, decay);
        channelData[i] = lp * env * 0.26;
      }
    }
    return impulse;
  }

  private connectSlotToGraph(slot: AudioChannelSlot): void {
    if (!this.ctx || !this.eqLowNode) return;
    if (slot.sourceNode && slot.gainNode) return;
    try {
      const sourceNode = this.ctx.createMediaElementSource(slot.el);
      const gainNode = this.ctx.createGain();
      gainNode.gain.value = slot.id === this.activeChannelId ? slot.currentGain : 0;
      sourceNode.connect(gainNode);
      gainNode.connect(this.eqLowNode);
      slot.sourceNode = sourceNode;
      slot.gainNode = gainNode;
    } catch {
      // Safe fallback to native HTMLAudioElement volume
    }
  }

  public ensureAudioContext(): void {
    if (typeof window === 'undefined') return;
    const slotA = this.ensureChannelSlot('A');
    const slotB = this.ensureChannelSlot('B');
    if (!slotA || !slotB) return;

    void this.loadYouTubeIframeApi();

    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        this.ctx = ctx;

        this.compressorNode = ctx.createDynamicsCompressor();
        this.compressorNode.threshold.value = -14;
        this.compressorNode.knee.value = 12;
        this.compressorNode.ratio.value = 4;
        this.compressorNode.attack.value = 0.004;
        this.compressorNode.release.value = 0.16;

        this.eqLowNode = ctx.createBiquadFilter();
        this.eqLowNode.type = 'lowshelf';
        this.eqLowNode.frequency.value = 75;
        this.eqLowNode.gain.value = 3.5;

        this.eqClarityNode = ctx.createBiquadFilter();
        this.eqClarityNode.type = 'highshelf';
        this.eqClarityNode.frequency.value = 8000;
        this.eqClarityNode.gain.value = 2.0;

        this.eqHighNode = ctx.createBiquadFilter();
        this.eqHighNode.type = 'lowpass';
        this.eqHighNode.frequency.value = 19000;
        this.eqHighNode.Q.value = 0.7;

        this.convolverNode = ctx.createConvolver();
        this.convolverNode.normalize = true;
        this.convolverNode.buffer = this.createImpulseResponse(ctx, 2.2, 2.4);

        this.dryGain = ctx.createGain();
        this.dryGain.gain.value = 1;

        this.wetGain = ctx.createGain();
        this.wetGain.gain.value = 0;

        this.pannerNode = ctx.createStereoPanner();
        this.pannerNode.pan.value = 0;

        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = 0.88;

        this.analyserNode = ctx.createAnalyser();
        this.analyserNode.fftSize = 256;
        this.analyserNode.smoothingTimeConstant = 0.78;
        this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyserNode.frequencyBinCount));

        this.eqLowNode.connect(this.eqClarityNode);
        this.eqClarityNode.connect(this.eqHighNode);

        this.eqHighNode.connect(this.dryGain);
        this.dryGain.connect(this.compressorNode);

        this.eqHighNode.connect(this.convolverNode);
        this.convolverNode.connect(this.wetGain);
        this.wetGain.connect(this.compressorNode);

        this.compressorNode.connect(this.pannerNode);
        this.pannerNode.connect(this.masterGain);
        this.masterGain.connect(this.analyserNode);
        this.analyserNode.connect(ctx.destination);

        this.connectSlotToGraph(slotA);
        this.connectSlotToGraph(slotB);

        this.applyEffectGraph();
        this.update8DLoop();
      } else {
        this.connectSlotToGraph(slotA);
        this.connectSlotToGraph(slotB);
      }

      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Safe fail: native HTMLAudioElement playback still works without Web Audio graph
    }
  }

  private applyPlaybackRateToSlot(slot: AudioChannelSlot): void {
    const rate = getPlaybackRateForEffect(this.state.effect);
    const preservesPitch =
      this.state.effect === 'original' || this.state.effect === 'bass_boost';
    try {
      slot.el.playbackRate = rate;
      const anyEl = slot.el as HTMLAudioElement & {
        preservesPitch?: boolean;
        mozPreservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
      };
      anyEl.preservesPitch = preservesPitch;
      anyEl.mozPreservesPitch = preservesPitch;
      anyEl.webkitPreservesPitch = preservesPitch;
    } catch {
      // ignore
    }
  }

  private applyPlaybackRateToElement(): void {
    const slotA = this.channels.A;
    const slotB = this.channels.B;
    if (slotA) this.applyPlaybackRateToSlot(slotA);
    if (slotB) this.applyPlaybackRateToSlot(slotB);

    if (this.activeBackend === 'youtube_iframe' && this.ytPlayer && this.ytPlayerReady) {
      try {
        this.ytPlayer.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
      } catch {
        // ignore unsupported rate error
      }
    }
  }

  private animateChannelGain(
    slot: AudioChannelSlot,
    fromGain: number,
    toGain: number,
    durationMs: number,
    onDone?: () => void
  ): void {
    if (slot.volRafId !== null) {
      cancelAnimationFrame(slot.volRafId);
      slot.volRafId = null;
    }
    if (slot.cleanupTimer !== null) {
      window.clearTimeout(slot.cleanupTimer);
      slot.cleanupTimer = null;
    }

    const startGain = Math.max(0, Math.min(1, fromGain));
    const endGain = Math.max(0, Math.min(1, toGain));
    slot.currentGain = endGain;

    if (this.ctx && slot.gainNode) {
      try {
        const now = this.ctx.currentTime;
        slot.gainNode.gain.cancelScheduledValues(now);
        slot.gainNode.gain.setValueAtTime(Math.max(0.0001, startGain), now);
        slot.gainNode.gain.linearRampToValueAtTime(
          Math.max(0.0001, endGain),
          now + durationMs / 1000
        );
        slot.el.volume = 1;
        if (onDone) {
          slot.cleanupTimer = window.setTimeout(() => {
            slot.cleanupTimer = null;
            onDone();
          }, durationMs + 30);
        }
        return;
      } catch {
        // fall through to HTMLAudioElement.volume animation
      }
    }

    const start = performance.now();
    slot.el.volume = startGain;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const val = startGain + (endGain - startGain) * eased;
      slot.currentGain = val;
      slot.el.volume = Math.max(0, Math.min(1, val));
      if (progress < 1) {
        slot.volRafId = requestAnimationFrame(step);
      } else {
        slot.volRafId = null;
        onDone?.();
      }
    };
    slot.volRafId = requestAnimationFrame(step);
  }

  private stopAndResetSlot(slot: AudioChannelSlot): void {
    if (slot.volRafId !== null) {
      cancelAnimationFrame(slot.volRafId);
      slot.volRafId = null;
    }
    if (slot.cleanupTimer !== null) {
      window.clearTimeout(slot.cleanupTimer);
      slot.cleanupTimer = null;
    }
    try {
      slot.el.pause();
      slot.el.currentTime = 0;
      if (slot.el.getAttribute('src')) {
        slot.el.removeAttribute('src');
        slot.el.load();
      }
      slot.loadedStreamUrl = null;
      slot.currentGain = 0;
      if (this.ctx && slot.gainNode) {
        const now = this.ctx.currentTime;
        slot.gainNode.gain.cancelScheduledValues(now);
        slot.gainNode.gain.setValueAtTime(0.0001, now);
      }
    } catch {
      // ignore
    }
  }

  private animateYouTubeVolume(fromVol: number, toVol: number, durationMs = CROSSFADE_MS): void {
    if (this.ytVolumeRafId !== null) {
      cancelAnimationFrame(this.ytVolumeRafId);
      this.ytVolumeRafId = null;
    }
    const player = this.ytPlayer;
    if (!player || !this.ytPlayerReady || typeof player.setVolume !== 'function') return;

    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2.4);
      const vol = Math.round(fromVol + (toVol - fromVol) * eased);
      try {
        player.setVolume?.(Math.max(0, Math.min(100, vol)));
      } catch {
        // ignore
      }
      if (progress < 1) {
        this.ytVolumeRafId = requestAnimationFrame(step);
      } else {
        this.ytVolumeRafId = null;
      }
    };
    this.ytVolumeRafId = requestAnimationFrame(step);
  }

  private fadeOutOutgoing(durationMs = CROSSFADE_MS): void {
    if (this.outgoingChannelId) {
      const outSlot = this.channels[this.outgoingChannelId];
      const capturedOutId = this.outgoingChannelId;
      this.outgoingChannelId = null;
      if (outSlot && outSlot.el.getAttribute('src') && !outSlot.el.paused) {
        const fromGain = outSlot.gainNode ? outSlot.gainNode.gain.value : outSlot.el.volume;
        this.animateChannelGain(outSlot, fromGain, 0, durationMs, () => {
          if (this.activeChannelId !== capturedOutId) {
            this.stopAndResetSlot(outSlot);
          }
        });
      } else if (outSlot) {
        this.stopAndResetSlot(outSlot);
      }
    }

    if (this.outgoingBackend === 'youtube_iframe') {
      this.outgoingBackend = null;
      if (this.ytPlayer && this.ytPlayerReady) {
        const startVol = (() => {
          try {
            return this.ytPlayer?.getVolume?.() ?? 100;
          } catch {
            return 100;
          }
        })();
        this.animateYouTubeVolume(startVol, 0, durationMs);
        if (this.ytStopCleanupTimer !== null) {
          window.clearTimeout(this.ytStopCleanupTimer);
        }
        this.ytStopCleanupTimer = window.setTimeout(() => {
          this.ytStopCleanupTimer = null;
          if (this.activeBackend !== 'youtube_iframe') {
            this.stopYouTubePlayer();
          }
        }, durationMs + 40);
      }
    }
  }

  private completeCrossfadeToIncoming(durationMs = CROSSFADE_MS): void {
    // Smooth 600ms overlap: old track fades out smoothly while new track fades in simultaneously
    this.fadeOutOutgoing(durationMs);

    if (this.activeBackend === 'youtube_iframe') {
      try {
        this.ytPlayer?.setVolume?.(0);
      } catch {
        // ignore
      }
      this.animateYouTubeVolume(0, 100, durationMs);
      return;
    }

    const activeSlot = this.getActiveSlot();
    if (activeSlot) {
      this.animateChannelGain(activeSlot, 0.001, 1.0, durationMs);
    }
  }

  public async fadeOutCurrent(durationMs = CROSSFADE_MS): Promise<void> {
    if (!this.state.isPlaying) return;
    if (this.activeBackend === 'youtube_iframe') {
      this.animateYouTubeVolume(100, 0, durationMs);
      await new Promise((r) => setTimeout(r, durationMs));
      return;
    }
    const slot = this.getActiveSlot();
    if (slot) {
      const fromGain = slot.gainNode ? slot.gainNode.gain.value : slot.el.volume;
      this.animateChannelGain(slot, fromGain, 0, durationMs);
      await new Promise((r) => setTimeout(r, durationMs));
    }
  }

  private applyEffectGraph(): void {
    this.applyPlaybackRateToElement();
    if (
      !this.ctx ||
      !this.dryGain ||
      !this.wetGain ||
      !this.eqHighNode ||
      !this.eqLowNode ||
      !this.eqClarityNode ||
      !this.compressorNode ||
      !this.masterGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const tau = 0.05;
    try {
      if (this.state.effect === 'slowed_reverb') {
        this.eqLowNode.frequency.setTargetAtTime(75, now, tau);
        this.eqLowNode.gain.setTargetAtTime(2.8, now, tau);
        this.eqClarityNode.gain.setTargetAtTime(-1.5, now, tau);
        this.eqHighNode.frequency.setTargetAtTime(6200, now, tau);
        this.dryGain.gain.setTargetAtTime(0.82, now, tau);
        this.wetGain.gain.setTargetAtTime(0.36, now, tau);
        this.compressorNode.threshold.setTargetAtTime(-14, now, tau);
        this.compressorNode.ratio.setTargetAtTime(4, now, tau);
        this.masterGain.gain.setTargetAtTime(0.86, now, tau);
      } else if (this.state.effect === 'sped_up') {
        this.eqLowNode.frequency.setTargetAtTime(85, now, tau);
        this.eqLowNode.gain.setTargetAtTime(3.2, now, tau);
        this.eqClarityNode.gain.setTargetAtTime(1.2, now, tau);
        this.eqHighNode.frequency.setTargetAtTime(19000, now, tau);
        this.dryGain.gain.setTargetAtTime(0.98, now, tau);
        this.wetGain.gain.setTargetAtTime(0.04, now, tau);
        this.compressorNode.threshold.setTargetAtTime(-15, now, tau);
        this.compressorNode.ratio.setTargetAtTime(4.5, now, tau);
        this.masterGain.gain.setTargetAtTime(0.88, now, tau);
      } else if (this.state.effect === 'bass_boost') {
        this.eqLowNode.frequency.setTargetAtTime(65, now, tau);
        this.eqLowNode.gain.setTargetAtTime(7.0, now, tau);
        this.eqClarityNode.gain.setTargetAtTime(1.8, now, tau);
        this.eqHighNode.frequency.setTargetAtTime(18000, now, tau);
        this.dryGain.gain.setTargetAtTime(0.98, now, tau);
        this.wetGain.gain.setTargetAtTime(0.02, now, tau);
        this.compressorNode.threshold.setTargetAtTime(-18, now, tau);
        this.compressorNode.ratio.setTargetAtTime(6.5, now, tau);
        this.masterGain.gain.setTargetAtTime(0.82, now, tau);
      } else {
        this.eqLowNode.frequency.setTargetAtTime(75, now, tau);
        this.eqLowNode.gain.setTargetAtTime(3.5, now, tau);
        this.eqClarityNode.gain.setTargetAtTime(2.0, now, tau);
        this.eqHighNode.frequency.setTargetAtTime(19000, now, tau);
        this.dryGain.gain.setTargetAtTime(1.0, now, tau);
        this.wetGain.gain.setTargetAtTime(0, now, tau);
        this.compressorNode.threshold.setTargetAtTime(-14, now, tau);
        this.compressorNode.ratio.setTargetAtTime(4, now, tau);
        this.masterGain.gain.setTargetAtTime(0.88, now, tau);
      }
    } catch {
      // ignore
    }
  }

  public getSpectrumLevels(barCount = 24): number[] {
    if (
      this.activeBackend === 'html_audio' &&
      this.state.isPlaying &&
      this.analyserNode &&
      this.freqBuffer
    ) {
      this.analyserNode.getByteFrequencyData(this.freqBuffer);
      const binCount = this.freqBuffer.length;
      let energy = 0;
      const bars: number[] = [];
      for (let i = 0; i < barCount; i++) {
        const idx = Math.min(binCount - 1, Math.floor((i / barCount) * (binCount * 0.72)));
        const raw = this.freqBuffer[idx] / 255;
        energy += raw;
        bars.push(Math.max(0.08, Math.min(1, raw)));
      }
      if (energy > 0.05) {
        return bars;
      }
    }
    return [];
  }

  public getVocalBandEnergy(): number {
    if (
      this.activeBackend !== 'html_audio' ||
      !this.state.isPlaying ||
      this.state.isLoading ||
      !this.analyserNode ||
      !this.freqBuffer ||
      !this.ctx
    ) {
      return 0;
    }
    this.analyserNode.getByteFrequencyData(this.freqBuffer);
    const binCount = this.freqBuffer.length;
    if (binCount === 0) return 0;
    const nyquist = (this.ctx.sampleRate || 48000) / 2;
    const hzPerBin = nyquist / binCount;
    const startBin = Math.max(1, Math.floor(300 / hzPerBin));
    const endBin = Math.min(binCount - 1, Math.ceil(3400 / hzPerBin));
    if (endBin < startBin) return 0;

    let sum = 0;
    for (let i = startBin; i <= endBin; i++) {
      sum += this.freqBuffer[i] / 255;
    }
    const avg = sum / (endBin - startBin + 1);
    return Math.max(0, Math.min(1, avg));
  }

  public getMusicEnergy(): number {
    if (
      this.activeBackend !== 'html_audio' ||
      !this.state.isPlaying ||
      this.state.isLoading ||
      !this.analyserNode ||
      !this.freqBuffer ||
      !this.ctx
    ) {
      return 0;
    }
    this.analyserNode.getByteFrequencyData(this.freqBuffer);
    const binCount = this.freqBuffer.length;
    if (binCount === 0) return 0;
    const nyquist = (this.ctx.sampleRate || 48000) / 2;
    const hzPerBin = nyquist / binCount;
    const endBin = Math.min(binCount - 1, Math.ceil(8000 / hzPerBin));
    let sum = 0;
    for (let i = 0; i <= endBin; i++) {
      sum += this.freqBuffer[i] / 255;
    }
    return Math.max(0, Math.min(1, sum / Math.max(1, endBin + 1)));
  }

  public getLiveLyricsClock(): {
    time: number;
    playbackRate: number;
    isPlaying: boolean;
    isBuffering: boolean;
    outputLatency: number;
  } {
    const rate = getPlaybackRateForEffect(this.state.effect);
    const ctxWithLatency = this.ctx as (AudioContext & { outputLatency?: number }) | null;
    const rawLatency = ctxWithLatency
      ? typeof ctxWithLatency.outputLatency === 'number' && ctxWithLatency.outputLatency > 0
        ? ctxWithLatency.outputLatency
        : ctxWithLatency.baseLatency || 0
      : 0;
    const outputLatency = Math.max(0, Math.min(0.35, Number.isFinite(rawLatency) ? rawLatency : 0));

    if (this.activeBackend === 'html_audio') {
      const slot = this.channels[this.activeChannelId];
      if (slot && slot.el.getAttribute('src')) {
        const rawTime = Number.isFinite(slot.el.currentTime)
          ? slot.el.currentTime
          : this.state.currentTime;
        const compensatedTime = Math.max(0, rawTime - outputLatency);
        const isBuffering = slot.el.seeking || slot.el.readyState < 3 || this.state.isLoading;
        const isPlaying = !slot.el.paused && !isBuffering && this.state.isPlaying;
        return {
          time: compensatedTime,
          playbackRate: slot.el.playbackRate || rate,
          isPlaying,
          isBuffering,
          outputLatency,
        };
      }
    }
    if (this.activeBackend === 'youtube_iframe' && this.ytPlayer && this.ytPlayerReady) {
      try {
        const t = this.ytPlayer.getCurrentTime();
        const ytState = this.ytPlayer.getPlayerState();
        const BUFFERING = window.YT?.PlayerState?.BUFFERING ?? 3;
        const isBuffering = ytState === BUFFERING || this.state.isLoading;
        return {
          time: Math.max(0, (Number.isFinite(t) && t >= 0 ? t : this.state.currentTime) - outputLatency),
          playbackRate: rate,
          isPlaying: this.state.isPlaying && !isBuffering,
          isBuffering,
          outputLatency,
        };
      } catch {
        // fallback to snapshot
      }
    }
    return {
      time: Math.max(0, this.state.currentTime - outputLatency),
      playbackRate: rate,
      isPlaying: this.state.isPlaying && !this.state.isLoading,
      isBuffering: this.state.isLoading,
      outputLatency,
    };
  }

  private update8DLoop(): void {
    if (this.panRafId !== null) {
      cancelAnimationFrame(this.panRafId);
      this.panRafId = null;
    }

    if (!this.state.deviceStatus.eightDActive) {
      this.panPhase = 0;
      if (this.pannerNode && this.ctx) {
        try {
          const now = this.ctx.currentTime;
          this.pannerNode.pan.cancelScheduledValues(now);
          this.pannerNode.pan.setValueAtTime(this.pannerNode.pan.value, now);
          this.pannerNode.pan.linearRampToValueAtTime(0, now + 0.08);
        } catch {
          // ignore
        }
      }
      return;
    }

    const tick = () => {
      if (!this.state.deviceStatus.eightDActive) return;
      if (
        this.activeBackend === 'html_audio' &&
        this.state.isPlaying &&
        this.pannerNode &&
        this.ctx
      ) {
        this.panPhase += 0.018;
        const pan = Math.sin(this.panPhase) * 0.72;
        try {
          this.pannerNode.pan.setValueAtTime(pan, this.ctx.currentTime);
        } catch {
          // ignore
        }
      }
      this.panRafId = requestAnimationFrame(tick);
    };
    this.panRafId = requestAnimationFrame(tick);
  }

  private buildCandidateUrls(track: Track): string[] {
    const rawList = [track.streamUrl, ...(track.fallbackUrls || [])].filter(
      (u) => Boolean(u) && !u.includes('itunes.apple.com')
    );

    const uniqueRaw = Array.from(new Set(rawList));
    const urls: string[] = [];

    const isLocalOriginWeb =
      typeof window !== 'undefined' &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
      !window.location.origin.includes('capacitor://');

    for (const raw of uniqueRaw) {
      if (raw.startsWith('blob:') || raw.startsWith('data:')) {
        urls.push(raw);
        continue;
      }
      if (isLocalOriginWeb && raw.startsWith('https://')) {
        urls.push(`/api/audio-proxy?url=${encodeURIComponent(raw)}`);
      }
      urls.push(raw);
    }

    return urls;
  }

  private loadYouTubeIframeApi(): Promise<boolean> {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.YT?.Player) return Promise.resolve(true);
    if (this.ytApiPromise) return this.ytApiPromise;

    this.ytApiPromise = new Promise<boolean>((resolve) => {
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        resolve(ok);
      };

      const timeout = window.setTimeout(() => finish(Boolean(window.YT?.Player)), 6500);

      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try {
          prevReady?.();
        } catch {
          // ignore
        }
        window.clearTimeout(timeout);
        finish(true);
      };

      const existing = document.querySelector('script[data-soundclub-yt-api="1"]');
      if (!existing) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        script.dataset.soundclubYtApi = '1';
        script.onerror = () => {
          window.clearTimeout(timeout);
          finish(false);
        };
        document.head.appendChild(script);
      }
    });

    return this.ytApiPromise;
  }

  private ensureHiddenYouTubeHost(): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    let host = document.getElementById('soundclub-yt-engine-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'soundclub-yt-engine-host';
      host.setAttribute('aria-hidden', 'true');
      host.style.cssText =
        'position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;';
      document.body.appendChild(host);
    }

    let target = document.getElementById('soundclub-yt-player-frame');
    if (!target) {
      target = document.createElement('div');
      target.id = 'soundclub-yt-player-frame';
      host.appendChild(target);
    }
    return target;
  }

  private ensureYouTubePlayer(): Promise<YTPlayerInstance | null> {
    if (this.ytPlayer && this.ytPlayerReady) {
      return Promise.resolve(this.ytPlayer);
    }
    if (this.ytPlayerPromise) return this.ytPlayerPromise;

    this.ytPlayerPromise = (async () => {
      const apiLoaded = await this.loadYouTubeIframeApi();
      const YT = window.YT;
      if (!apiLoaded || !YT?.Player) {
        this.ytPlayerPromise = null;
        return null;
      }

      const mountEl = this.ensureHiddenYouTubeHost();
      if (!mountEl) {
        this.ytPlayerPromise = null;
        return null;
      }

      return await new Promise<YTPlayerInstance | null>((resolve) => {
        let settled = false;
        const finish = (player: YTPlayerInstance | null) => {
          if (settled) return;
          settled = true;
          resolve(player);
        };

        const initTimer = window.setTimeout(() => {
          if (!this.ytPlayerReady) {
            this.ytPlayerPromise = null;
            finish(null);
          }
        }, 7000);

        try {
          this.ytPlayer = new YT.Player(mountEl, {
            width: 1,
            height: 1,
            playerVars: {
              autoplay: 1,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              enablejsapi: 1,
              origin: window.location.origin,
            },
            events: {
              onReady: (ev) => {
                window.clearTimeout(initTimer);
                this.ytPlayerReady = true;
                const iframe = document.querySelector(
                  '#soundclub-yt-engine-host iframe'
                ) as HTMLIFrameElement | null;
                if (iframe) {
                  iframe.tabIndex = -1;
                  iframe.setAttribute('aria-hidden', 'true');
                  iframe.style.pointerEvents = 'none';
                }
                finish(ev.target);
              },
              onStateChange: (ev) => {
                this.handleYouTubeStateChange(ev.data, ev.target);
              },
              onError: () => {
                this.handleYouTubeError();
              },
            },
          });
        } catch {
          window.clearTimeout(initTimer);
          this.ytPlayerPromise = null;
          finish(null);
        }
      });
    })();

    return this.ytPlayerPromise;
  }

  private clearYouTubeTimers(): void {
    if (this.ytProgressTimer !== null) {
      window.clearInterval(this.ytProgressTimer);
      this.ytProgressTimer = null;
    }
    if (this.ytStallTimer !== null) {
      window.clearTimeout(this.ytStallTimer);
      this.ytStallTimer = null;
    }
  }

  private stopYouTubePlayer(): void {
    this.clearYouTubeTimers();
    if (this.ytPlayer && this.ytPlayerReady) {
      try {
        this.ytPlayer.stopVideo();
      } catch {
        try {
          this.ytPlayer.pauseVideo();
        } catch {
          // ignore
        }
      }
    }
  }

  private startYouTubeProgressLoop(): void {
    this.clearYouTubeTimers();
    this.ytProgressTimer = window.setInterval(() => {
      if (this.activeBackend !== 'youtube_iframe' || !this.ytPlayer || !this.ytPlayerReady) {
        return;
      }
      try {
        const cur = this.ytPlayer.getCurrentTime();
        const dur = this.ytPlayer.getDuration();
        if (Number.isFinite(cur) && cur >= 0) {
          this.state.currentTime = cur;
        }
        if (Number.isFinite(dur) && dur > 0) {
          this.state.duration = dur;
        }
        if (
          dur > 8 &&
          cur > 1.5 &&
          dur - cur <= 0.65 &&
          this.state.isPlaying &&
          !this.isFadingOutForEnd
        ) {
          this.isFadingOutForEnd = true;
          this.animateYouTubeVolume(100, 0, CROSSFADE_MS);
        }
        this.emit();
      } catch {
        // ignore
      }
    }, 250);
  }

  private handleYouTubeStateChange(ytState: number, player: YTPlayerInstance): void {
    if (this.activeBackend !== 'youtube_iframe') return;
    const PS = window.YT?.PlayerState;
    const PLAYING = PS?.PLAYING ?? 1;
    const PAUSED = PS?.PAUSED ?? 2;
    const BUFFERING = PS?.BUFFERING ?? 3;
    const CUED = PS?.CUED ?? 5;
    const ENDED = PS?.ENDED ?? 0;

    if (ytState === CUED) {
      try {
        player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
        player.playVideo();
      } catch {
        // ignore
      }
      return;
    }

    if (ytState === PLAYING) {
      if (this.ytStallTimer !== null) {
        window.clearTimeout(this.ytStallTimer);
        this.ytStallTimer = null;
      }
      this.isFadingOutForEnd = false;
      if (this.needsFadeIn) {
        this.needsFadeIn = false;
        this.completeCrossfadeToIncoming(CROSSFADE_MS);
      } else {
        try {
          player.setVolume?.(100);
        } catch {
          // ignore
        }
      }
      try {
        player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
        const dur = player.getDuration();
        if (Number.isFinite(dur) && dur > 0) {
          this.state.duration = dur;
        }
      } catch {
        // ignore
      }
      this.state.isPlaying = true;
      this.state.isLoading = false;
      this.startYouTubeProgressLoop();
      this.emit();
    } else if (ytState === PAUSED) {
      this.state.isPlaying = false;
      this.state.isLoading = false;
      this.emit();
    } else if (ytState === BUFFERING) {
      this.state.isLoading = true;
      this.emit();
    } else if (ytState === ENDED) {
      this.clearYouTubeTimers();
      this.isFadingOutForEnd = false;
      this.state.isPlaying = false;
      this.state.isLoading = false;
      this.emit();
      this.onEndedCallback?.();
    }
  }

  private handleYouTubeError(): void {
    if (this.activeBackend !== 'youtube_iframe') return;
    const nextIdx = this.ytCandidateIndex + 1;
    void this.tryYouTubeFallback(nextIdx, this.playSeq);
  }

  private async tryYouTubeFallback(index: number, seq: number): Promise<void> {
    if (seq !== this.playSeq) return;
    if (index >= this.ytCandidateIds.length) {
      this.handleNoPlayableStream(seq);
      return;
    }

    if (this.ytStopCleanupTimer !== null) {
      window.clearTimeout(this.ytStopCleanupTimer);
      this.ytStopCleanupTimer = null;
    }
    this.activeBackend = 'youtube_iframe';
    this.ytCandidateIndex = index;
    const videoId = this.ytCandidateIds[index];

    const player = await this.ensureYouTubePlayer();
    if (seq !== this.playSeq) return;
    if (!player) {
      this.handleNoPlayableStream(seq);
      return;
    }

    this.clearYouTubeTimers();
    this.ytStallTimer = window.setTimeout(() => {
      if (
        seq === this.playSeq &&
        this.activeBackend === 'youtube_iframe' &&
        !this.state.isPlaying
      ) {
        void this.tryYouTubeFallback(index + 1, seq);
      }
    }, 5500);

    try {
      player.setVolume?.(0);
      player.loadVideoById({ videoId, startSeconds: 0 });
      player.setPlaybackRate(getPlaybackRateForEffect(this.state.effect));
      player.playVideo();
    } catch {
      void this.tryYouTubeFallback(index + 1, seq);
    }
  }

  public hasActiveSourceForTrack(trackId?: string): boolean {
    if (trackId && this.loadedTrackId !== trackId) return false;
    if (this.activeBackend === 'youtube_iframe') {
      return this.ytPlayerReady && this.ytCandidateIds.length > 0;
    }
    const slot = this.channels[this.activeChannelId];
    return Boolean(slot?.el.getAttribute('src'));
  }

  public isTrackLoading(trackId?: string): boolean {
    if (!this.state.isLoading) return false;
    if (trackId && this.loadedTrackId !== trackId) return false;
    return true;
  }

  public prepareNewTrack(track: Track, effectOverride?: SoundEffectMode): number {
    this.ensureAudioContext();
    const isSameTrackWithActiveSource =
      this.loadedTrackId === track.id && this.hasActiveSourceForTrack(track.id);

    if (effectOverride) {
      this.state.effect = effectOverride;
      this.applyEffectGraph();
    }

    if (isSameTrackWithActiveSource) {
      return this.playSeq;
    }

    const seq = ++this.playSeq;
    const prevChannelId = this.activeChannelId;
    const prevSlot = this.channels[prevChannelId];
    const nextChannelId: ChannelId = prevChannelId === 'A' ? 'B' : 'A';
    const incomingSlot = this.ensureChannelSlot(nextChannelId);

    // Cancel any leftover fade on the channel we're about to reuse for incoming playback
    if (incomingSlot) {
      this.stopAndResetSlot(incomingSlot);
      // Incoming slot starts muted at 0 so it enters cleanly via 600ms smooth fade-in
      incomingSlot.currentGain = 0;
      if (this.ctx && incomingSlot.gainNode) {
        const now = this.ctx.currentTime;
        incomingSlot.gainNode.gain.cancelScheduledValues(now);
        incomingSlot.gainNode.gain.setValueAtTime(0.0001, now);
      } else {
        incomingSlot.el.volume = 0;
      }
    }

    // Preserve previous song smoothly without abrupt cut while the new song buffers/crossfades!
    if (this.activeBackend === 'html_audio' && prevSlot && prevSlot.el.getAttribute('src') && !prevSlot.el.paused) {
      this.outgoingChannelId = prevChannelId;
      this.outgoingBackend = null;
      // Gently start easing outgoing track down while new track prepares, or let completeCrossfade finish 600ms fade-out
      const fromGain = prevSlot.gainNode ? prevSlot.gainNode.gain.value : prevSlot.el.volume;
      this.animateChannelGain(prevSlot, fromGain, Math.min(fromGain, 0.72), 260);
    } else if (this.activeBackend === 'youtube_iframe' && this.state.isPlaying) {
      this.outgoingChannelId = null;
      this.outgoingBackend = 'youtube_iframe';
    } else {
      this.outgoingChannelId = null;
      this.outgoingBackend = null;
    }

    this.activeChannelId = nextChannelId;
    this.loadedTrackId = track.id;
    this.wantsPlay = true;
    this.isFadingOutForEnd = false;
    this.needsFadeIn = true;
    this.activeBackend = 'html_audio';

    this.currentUrls = [];
    this.urlIndex = 0;
    this.ytCandidateIds = [];
    this.ytCandidateIndex = 0;
    this.state.isPlaying = false;
    this.state.isLoading = true;
    this.state.currentTime = 0;
    this.state.duration = track.duration || 210;
    this.state.usingFallbackSynth = false;
    this.emit();

    return seq;
  }

  public async playTrack(
    track: Track,
    effectOverride?: SoundEffectMode,
    expectedSeq?: number
  ): Promise<void> {
    if (this.loadedTrackId === track.id && this.hasActiveSourceForTrack(track.id)) {
      if (effectOverride) {
        this.state.effect = effectOverride;
        this.applyEffectGraph();
      }
      if (!this.state.isLoading && !this.state.isPlaying) {
        this.resumeActiveSource();
      }
      return;
    }

    const seq =
      typeof expectedSeq === 'number'
        ? expectedSeq
        : this.prepareNewTrack(track, effectOverride);

    if (seq !== this.playSeq) return;

    this.ensureAudioContext();
    const slot = this.getActiveSlot();
    if (!slot) return;

    this.loadedTrackId = track.id;
    this.wantsPlay = true;
    this.currentUrls = this.buildCandidateUrls(track);
    this.urlIndex = 0;
    this.ytCandidateIds = Array.from(
      new Set([track.pipedVideoId, ...(track.candidateVideoIds || [])].filter((v): v is string => Boolean(v)))
    );
    this.ytCandidateIndex = 0;

    if (this.currentUrls.length > 0) {
      await this.tryLoadUrlAtIndex(0, seq);
      return;
    }

    if (this.ytCandidateIds.length > 0) {
      await this.tryYouTubeFallback(0, seq);
      return;
    }

    this.handleNoPlayableStream(seq);
  }

  private resumeActiveSource(): void {
    this.wantsPlay = true;
    if (this.activeBackend === 'youtube_iframe' && this.ytPlayer && this.ytPlayerReady) {
      try {
        this.ytPlayer.playVideo();
      } catch {
        // ignore
      }
      return;
    }

    const slot = this.getActiveSlot();
    if (slot && slot.el.getAttribute('src') && slot.el.paused) {
      slot.el.play().catch(() => {});
    }
  }

  private async tryLoadUrlAtIndex(index: number, seq: number): Promise<void> {
    if (seq !== this.playSeq) return;

    const slot = this.getActiveSlot();
    if (!slot) return;

    if (index >= this.currentUrls.length) {
      if (this.ytCandidateIds.length > 0) {
        await this.tryYouTubeFallback(0, seq);
      } else {
        this.handleNoPlayableStream(seq);
      }
      return;
    }

    this.activeBackend = 'html_audio';
    this.urlIndex = index;
    const url = this.currentUrls[index];

    try {
      const el = slot.el;
      if (slot.loadedStreamUrl !== url || el.getAttribute('src') !== url) {
        el.pause();
        el.preload = 'auto';
        el.crossOrigin = 'anonymous';
        el.src = url;
        slot.loadedStreamUrl = url;
      }
      this.applyPlaybackRateToSlot(slot);

      // Prepare incoming muted gain (crossfade ramps smoothly from 0 -> 1 on playing)
      if (this.needsFadeIn) {
        if (this.ctx && slot.gainNode) {
          const now = this.ctx.currentTime;
          slot.gainNode.gain.cancelScheduledValues(now);
          slot.gainNode.gain.setValueAtTime(0.0001, now);
        } else {
          el.volume = 0;
        }
      }

      // Trigger first-byte playback immediately without waiting for entire file download
      await el.play();
      if (seq !== this.playSeq) {
        el.pause();
      }
    } catch (err) {
      if (seq !== this.playSeq) return;
      if (err instanceof DOMException && err.name === 'AbortError' && !slot.el.error) {
        await new Promise((r) => setTimeout(r, 80));
        if (seq !== this.playSeq) return;
        try {
          await slot.el.play();
          return;
        } catch {
          if (seq !== this.playSeq) return;
        }
      }
      await this.tryLoadUrlAtIndex(index + 1, seq);
    }
  }

  private handleStreamError(seq: number): void {
    if (this.activeBackend !== 'html_audio' || seq !== this.playSeq) return;
    if (this.urlIndex + 1 < this.currentUrls.length) {
      void this.tryLoadUrlAtIndex(this.urlIndex + 1, seq);
    } else if (this.ytCandidateIds.length > 0) {
      void this.tryYouTubeFallback(0, seq);
    } else if (this.state.isLoading || this.state.isPlaying) {
      this.handleNoPlayableStream(seq);
    }
  }

  private handleNoPlayableStream(seq: number): void {
    if (seq !== this.playSeq) return;
    this.wantsPlay = false;
    this.fadeOutOutgoing(300);
    this.stopYouTubePlayer();
    const slot = this.getActiveSlot();
    if (slot) slot.loadedStreamUrl = null;
    this.state.usingFallbackSynth = false;
    this.state.isLoading = false;
    this.state.isPlaying = false;
    this.emit();
  }

  public togglePlayPause(): void {
    if (this.state.isLoading) {
      return;
    }

    this.ensureAudioContext();
    if (this.activeBackend === 'youtube_iframe' && this.ytPlayer && this.ytPlayerReady) {
      try {
        const ytState = this.ytPlayer.getPlayerState();
        const PLAYING = window.YT?.PlayerState?.PLAYING ?? 1;
        if (ytState === PLAYING || this.state.isPlaying) {
          this.wantsPlay = false;
          this.ytPlayer.pauseVideo();
        } else {
          this.wantsPlay = true;
          this.ytPlayer.playVideo();
        }
      } catch {
        // ignore
      }
      return;
    }

    const slot = this.getActiveSlot();
    if (!slot || !slot.el.getAttribute('src')) return;
    if (slot.el.paused) {
      this.wantsPlay = true;
      slot.el.play().catch(() => {});
    } else {
      this.wantsPlay = false;
      this.fadeOutOutgoing(200);
      slot.el.pause();
    }
  }

  public seekTo(seconds: number): void {
    const clamped = Math.max(0, Math.min(seconds, this.state.duration || 0));
    if (this.activeBackend === 'youtube_iframe' && this.ytPlayer && this.ytPlayerReady) {
      try {
        this.ytPlayer.seekTo(clamped, true);
        this.state.currentTime = clamped;
        this.emit();
      } catch {
        // ignore
      }
      return;
    }

    const slot = this.getActiveSlot();
    if (!slot || !slot.el.getAttribute('src')) return;
    try {
      slot.el.currentTime = clamped;
      this.state.currentTime = clamped;
      this.emit();
    } catch {
      // ignore
    }
  }

  public setEffect(effect: SoundEffectMode): void {
    this.state.effect = effect;
    this.applyEffectGraph();
    this.emit();
  }

  private setupDeviceDetection(): void {
    const checkDevices = async () => {
      try {
        if (!navigator.mediaDevices?.enumerateDevices) return;
        const devices = await navigator.mediaDevices.enumerateDevices();
        const outputDevices = devices.filter((d) => d.kind === 'audiooutput');
        const inputDevices = devices.filter((d) => d.kind === 'audioinput');

        const headsetOutput = outputDevices.find((d) => isHeadsetDeviceLabel(d.label));
        const headsetInput = !headsetOutput
          ? inputDevices.find((d) => isHeadsetDeviceLabel(d.label))
          : undefined;
        const headset = headsetOutput || headsetInput;
        const detected = Boolean(headset);

        if (detected !== this.hardwareTwsConnected) {
          this.hardwareTwsConnected = detected;
          this.manualTwsOverride = null;
        }

        const effectiveConnected =
          this.manualTwsOverride !== null ? this.manualTwsOverride : detected;
        const label = effectiveConnected
          ? headset?.label
            ? formatAudioDeviceLabel(headset.label)
            : 'TWS Bluetooth'
          : 'Speaker Perangkat';

        this.state.deviceStatus = {
          twsConnected: effectiveConnected,
          deviceLabel: label,
          eightDActive: this.state.deviceStatus.eightDActive,
        };
        this.update8DLoop();
        this.emit();
      } catch {
        // ignore permission/device errors safely
      }
    };

    void checkDevices();
    navigator.mediaDevices?.addEventListener?.('devicechange', checkDevices);
    window.addEventListener('focus', () => {
      void checkDevices();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void checkDevices();
      }
    });
  }

  public setEightDEnabled(enabled: boolean): void {
    this.ensureAudioContext();
    try {
      localStorage.setItem(STORAGE_8D_KEY, String(enabled));
    } catch {
      // ignore storage errors
    }
    this.state.deviceStatus = {
      ...this.state.deviceStatus,
      eightDActive: enabled,
    };
    this.update8DLoop();
    this.emit();
  }

  public toggleEightD(): void {
    this.setEightDEnabled(!this.state.deviceStatus.eightDActive);
  }

  public simulateTwsConnection(connected: boolean): void {
    this.manualTwsOverride = connected;
    this.state.deviceStatus = {
      ...this.state.deviceStatus,
      twsConnected: connected,
      deviceLabel: connected ? 'TWS Bluetooth' : 'Speaker Perangkat',
    };
    this.emit();
  }
}

export const soundclubEngine = new SoundclubAudioEngine();
