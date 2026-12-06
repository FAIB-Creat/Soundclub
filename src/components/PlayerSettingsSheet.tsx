import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BellOff,
  Check,
  Disc3,
  FastForward,
  Moon,
  PictureInPicture2,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Type,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  CapsuleDisplayMode,
  LyricsTextSize,
  SleepTimerPreset,
  Track,
} from '../types/music';
import type { SystemCapsuleCapability } from '../utils/capsuleDisplay';
import { estimateTrackBpm, formatDuration } from '../utils/musicHelpers';

export interface ActiveSleepTimerInfo {
  preset: SleepTimerPreset;
  totalMs: number;
  remainingMs: number;
}

interface PlayerSettingsSheetProps {
  open: boolean;
  initialTab?: 'settings' | 'sleep';
  onClose: () => void;
  track: Track;
  duration: number;
  masterVolume: number;
  onChangeMasterVolume: (volume: number) => void;
  lyricsTextSize: LyricsTextSize;
  onChangeLyricsTextSize: (size: LyricsTextSize) => void;
  nightComfortActive: boolean;
  onToggleNightComfort: (enabled: boolean) => void;
  autoSkipIntroOutro: boolean;
  onToggleAutoSkipIntroOutro: (enabled: boolean) => void;
  capsuleDisplayMode: CapsuleDisplayMode;
  onChangeCapsuleDisplayMode: (mode: CapsuleDisplayMode) => void;
  capsuleCapability: SystemCapsuleCapability;
  capsuleDismissedTemp?: boolean;
  onRestoreCapsule?: () => void;
  sleepTimer: ActiveSleepTimerInfo | null;
  onSelectSleepTimer: (preset: SleepTimerPreset) => void;
  onCancelSleepTimer: () => void;
}

const SLEEP_PRESETS: Array<{ value: SleepTimerPreset; label: string }> = [
  { value: 15, label: '15 Menit' },
  { value: 30, label: '30 Menit' },
  { value: 45, label: '45 Menit' },
  { value: 60, label: '60 Menit' },
  { value: 'end_of_track', label: 'Akhir Lagu Ini' },
];

const LYRIC_SIZE_OPTIONS: Array<{ value: LyricsTextSize; label: string }> = [
  { value: 'small', label: 'Kecil' },
  { value: 'medium', label: 'Sedang' },
  { value: 'large', label: 'Besar' },
];

const CAPSULE_MODE_OPTIONS: Array<{
  value: CapsuleDisplayMode;
  title: string;
  description: string;
}> = [
  {
    value: 'auto',
    title: 'Otomatis (Direkomendasikan)',
    description:
      'Gunakan kapsul sistem bawaan jika perangkat mendukung; jika belum ada, tampilkan kapsul mini melayang ringkas.',
  },
  {
    value: 'always_mini',
    title: 'Selalu Kapsul Mini Sounway',
    description:
      'Tampilkan kapsul melayang Sounway beserta lirik aktif, menyusut ke sudut setelah 4 detik tidak disentuh.',
  },
  {
    value: 'notification_only',
    title: 'Hanya Panel Notifikasi & Lock Screen',
    description:
      'Matikan semua elemen melayang di layar agar 100% bersih saat bermain game atau mengetik.',
  },
];

function formatTimerClock(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function PlayerSettingsSheet({
  open,
  initialTab = 'settings',
  onClose,
  track,
  duration,
  masterVolume,
  onChangeMasterVolume,
  lyricsTextSize,
  onChangeLyricsTextSize,
  nightComfortActive,
  onToggleNightComfort,
  autoSkipIntroOutro,
  onToggleAutoSkipIntroOutro,
  capsuleDisplayMode,
  onChangeCapsuleDisplayMode,
  capsuleCapability,
  capsuleDismissedTemp = false,
  onRestoreCapsule,
  sleepTimer,
  onSelectSleepTimer,
  onCancelSleepTimer,
}: PlayerSettingsSheetProps) {
  const [activeTab, setActiveTab] = useState<'settings' | 'sleep'>(initialTab);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const safeDuration = duration > 0 ? duration : track.duration > 0 ? track.duration : 210;
  const volumePercent = Math.round(Math.max(0, Math.min(1, masterVolume)) * 100);
  const estimatedBpm = useMemo(() => estimateTrackBpm(track), [track]);
  const releaseYear = useMemo(() => {
    if (!track.releaseDate) return 'Terbaru';
    const match = track.releaseDate.match(/\d{4}/);
    return match ? match[0] : track.releaseDate;
  }, [track.releaseDate]);

  const albumLabel = track.album?.trim()
    ? track.album.trim()
    : track.releaseDate
    ? `Single (${releaseYear})`
    : 'Single Digital';

  // Circular Sleep Timer Ring geometry
  const ringRadius = 72;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const timerProgress = useMemo(() => {
    if (!sleepTimer || sleepTimer.totalMs <= 0) return 0;
    return Math.max(0, Math.min(1, sleepTimer.remainingMs / sleepTimer.totalMs));
  }, [sleepTimer]);
  const ringDashOffset = ringCircumference * (1 - timerProgress);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Pengaturan Pemutar dan Sleep Timer"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.85 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[88dvh] rounded-t-3xl sm:rounded-3xl bg-[#0D0D11]/95 backdrop-blur-2xl border-t sm:border border-white/12 shadow-[0_-20px_60px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden"
          >
            {/* Bottom Sheet Handle + Header */}
            <div className="pt-2.5 pb-3 px-5 border-b border-white/8 shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-3 sm:hidden" aria-hidden="true" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-[#F4F4F5] shrink-0">
                    {activeTab === 'sleep' ? <Moon size={17} /> : <SlidersHorizontal size={17} />}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#F4F4F5] truncate">
                      {activeTab === 'sleep' ? 'Sleep Timer' : 'Pengaturan Pemutar'}
                    </h3>
                    <p className="text-[11px] text-[#A1A1AA] truncate">
                      {track.title} · {track.artist}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup menu pengaturan"
                  className="min-w-[44px] min-h-[44px] rounded-full bg-white/8 border border-white/10 flex items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/14 transition-colors shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Segmented Tab Switcher */}
              <div
                className="grid grid-cols-2 gap-1.5 bg-white/[0.04] border border-white/10 rounded-2xl p-1 mt-3"
                role="tablist"
                aria-label="Pilih bagian menu pemutar"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  onClick={() => setActiveTab('settings')}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'settings'
                      ? 'bg-[#F4F4F5] text-[#0A0A0C] shadow-sm'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  <SlidersHorizontal size={14} aria-hidden="true" />
                  <span>Pengaturan</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'sleep'}
                  onClick={() => setActiveTab('sleep')}
                  className={`min-h-[40px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'sleep'
                      ? 'bg-[#F4F4F5] text-[#0A0A0C] shadow-sm'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                  }`}
                >
                  <Moon size={14} aria-hidden="true" />
                  <span>Sleep Timer</span>
                  {sleepTimer && (
                    <span
                      className={`text-[10px] font-mono tabular-nums ${
                        activeTab === 'sleep' ? 'text-[#0A0A0C]/75' : 'text-[#E4E4E7]'
                      }`}
                    >
                      · {sleepTimer.preset === 'end_of_track' ? 'Akhir' : formatTimerClock(sleepTimer.remainingMs)}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 no-scrollbar pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {activeTab === 'settings' ? (
                <>
                  {/* 1. Precision Master Volume */}
                  <section className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
                        {volumePercent === 0 ? (
                          <VolumeX size={15} className="text-[#A1A1AA]" />
                        ) : (
                          <Volume2 size={15} className="text-[#F4F4F5]" />
                        )}
                        <span>Pengatur Volume Presisi</span>
                      </div>
                      <span className="text-xs font-mono font-semibold tabular-nums text-[#F4F4F5]">
                        {volumePercent}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={volumePercent}
                      onChange={(e) => onChangeMasterVolume(Number(e.target.value) / 100)}
                      aria-label="Volume utama pemutar"
                      style={{
                        background: `linear-gradient(to right, #F4F4F5 ${volumePercent}%, rgba(255,255,255,0.14) ${volumePercent}%)`,
                      }}
                      className="w-full h-1.5 rounded-full sounway-slider"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onChangeMasterVolume(0)}
                        className={`min-h-[40px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          volumePercent === 0
                            ? 'bg-white/14 border-white/25 text-[#F4F4F5]'
                            : 'bg-white/[0.03] border-white/8 text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.07]'
                        }`}
                      >
                        <VolumeX size={14} />
                        <span>Mute (0%)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onChangeMasterVolume(1)}
                        className={`min-h-[40px] rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
                          volumePercent === 100
                            ? 'bg-white/14 border-white/25 text-[#F4F4F5]'
                            : 'bg-white/[0.03] border-white/8 text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-white/[0.07]'
                        }`}
                      >
                        <Volume2 size={14} />
                        <span>Max (100%)</span>
                      </button>
                    </div>
                  </section>

                  {/* 2. Audio & Lyric Preferences */}
                  <section className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-4">
                    {/* Lyric Text Size */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
                        <Type size={14} className="text-[#A1A1AA]" />
                        <span>Ukuran Teks Lirik</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 bg-white/[0.03] border border-white/8 rounded-xl p-1">
                        {LYRIC_SIZE_OPTIONS.map((opt) => {
                          const active = lyricsTextSize === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => onChangeLyricsTextSize(opt.value)}
                              className={`min-h-[38px] rounded-lg text-xs font-semibold transition-all ${
                                active
                                  ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                                  : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-white/8 pt-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
                          <Moon size={14} className="text-[#A1A1AA] shrink-0" />
                          <span>Night Comfort Mode</span>
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-snug">
                          Tutup frekuensi tinggi yang tajam agar nyaman didengar di malam hari.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={nightComfortActive}
                        aria-label="Night Comfort Mode"
                        onClick={() => onToggleNightComfort(!nightComfortActive)}
                        className={`relative w-12 h-7 rounded-full border transition-colors shrink-0 ${
                          nightComfortActive
                            ? 'bg-[#F4F4F5] border-white'
                            : 'bg-white/10 border-white/15'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full transition-transform ${
                            nightComfortActive
                              ? 'translate-x-6 bg-[#0A0A0C]'
                              : 'translate-x-0.5 bg-[#F4F4F5]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="border-t border-white/8 pt-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
                          <FastForward size={14} className="text-[#A1A1AA] shrink-0" />
                          <span>Auto-Skip Intro &amp; Hening</span>
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-snug">
                          Lewati bagian hening panjang di awal dan akhir lagu secara otomatis.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoSkipIntroOutro}
                        aria-label="Auto-Skip Intro dan Hening"
                        onClick={() => onToggleAutoSkipIntroOutro(!autoSkipIntroOutro)}
                        className={`relative w-12 h-7 rounded-full border transition-colors shrink-0 ${
                          autoSkipIntroOutro
                            ? 'bg-[#F4F4F5] border-white'
                            : 'bg-white/10 border-white/15'
                        }`}
                      >
                        <span
                          className={`block w-5 h-5 rounded-full transition-transform ${
                            autoSkipIntroOutro
                              ? 'translate-x-6 bg-[#0A0A0C]'
                              : 'translate-x-0.5 bg-[#F4F4F5]'
                          }`}
                        />
                      </button>
                    </div>
                  </section>

                  {/* 3. Dynamic Island & Tampilan Luar Aplikasi */}
                  <section
                    className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-3"
                    aria-label="Tampilan Kapsul dan Layar Kunci"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5]">
                        <Smartphone size={14} className="text-[#A1A1AA] shrink-0" />
                        <span>Tampilan Kapsul &amp; Layar Kunci</span>
                      </div>
                      <p className="text-[11px] text-[#A1A1AA] leading-snug">
                        {capsuleCapability.detectedLabel}
                        {capsuleCapability.hasMediaSession ? ' · MediaSession aktif' : ''}
                      </p>
                    </div>

                    <div
                      className="space-y-2"
                      role="radiogroup"
                      aria-label="Mode tampilan kapsul dan layar kunci"
                    >
                      {CAPSULE_MODE_OPTIONS.map((opt) => {
                        const active = capsuleDisplayMode === opt.value;
                        const ModeIcon =
                          opt.value === 'auto'
                            ? Sparkles
                            : opt.value === 'always_mini'
                            ? PictureInPicture2
                            : BellOff;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onChangeCapsuleDisplayMode(opt.value)}
                            className={`w-full min-h-[54px] text-left rounded-xl border px-3.5 py-2.5 flex items-start gap-3 transition-all active:scale-[0.99] ${
                              active
                                ? 'bg-white/[0.11] border-white/30 text-[#F4F4F5]'
                                : 'bg-white/[0.02] border-white/8 text-[#D4D4D8] hover:bg-white/[0.06]'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                                  : 'bg-white/[0.06] text-[#A1A1AA]'
                              }`}
                            >
                              <ModeIcon size={14} aria-hidden="true" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-semibold leading-snug">
                                {opt.title}
                              </span>
                              <span className="block text-[11px] text-[#A1A1AA] mt-0.5 leading-snug">
                                {opt.description}
                              </span>
                            </span>
                            {active && (
                              <Check
                                size={15}
                                className="mt-1 text-[#F4F4F5] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {capsuleDismissedTemp && onRestoreCapsule && (
                      <button
                        type="button"
                        onClick={onRestoreCapsule}
                        className="w-full min-h-[44px] rounded-xl bg-white/[0.07] border border-white/12 text-xs font-semibold text-[#F4F4F5] hover:bg-white/[0.12] flex items-center justify-center gap-2 transition-colors"
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>Tampilkan Kembali Kapsul Melayang</span>
                      </button>
                    )}
                  </section>

                  {/* 4. Full Song Details (Clean Hairline List) */}
                  <section className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F4F5] pb-1 border-b border-white/8">
                      <Disc3 size={14} className="text-[#A1A1AA]" />
                      <span>Detail Lengkap Lagu</span>
                    </div>

                    <dl className="divide-y divide-white/6 text-xs">
                      <div className="py-2 flex flex-col gap-0.5">
                        <dt className="text-[11px] text-[#71717A]">Judul Lengkap</dt>
                        <dd className="text-[#F4F4F5] font-medium leading-snug break-words">
                          {track.title}
                        </dd>
                      </div>
                      <div className="py-2 flex items-start justify-between gap-4">
                        <dt className="text-[#71717A] shrink-0">Artis</dt>
                        <dd className="text-[#E4E4E7] text-right font-medium break-words">
                          {track.artist}
                        </dd>
                      </div>
                      <div className="py-2 flex items-start justify-between gap-4">
                        <dt className="text-[#71717A] shrink-0">Album / Rilis</dt>
                        <dd className="text-[#E4E4E7] text-right break-words">{albumLabel}</dd>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-4">
                        <dt className="text-[#71717A]">Tahun Rilis</dt>
                        <dd className="text-[#E4E4E7] font-mono tabular-nums">{releaseYear}</dd>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-4">
                        <dt className="text-[#71717A]">Durasi Asli</dt>
                        <dd className="text-[#E4E4E7] font-mono tabular-nums">
                          {formatDuration(safeDuration)}
                        </dd>
                      </div>
                      <div className="py-2 flex items-center justify-between gap-4">
                        <dt className="text-[#71717A]">Perkiraan Tempo</dt>
                        <dd className="text-[#E4E4E7] font-mono tabular-nums">
                          ~{estimatedBpm} BPM
                        </dd>
                      </div>
                      <div className="pt-2 flex items-center justify-between gap-4">
                        <dt className="text-[#71717A]">Status Kualitas</dt>
                        <dd className="text-[#F4F4F5] font-semibold">Lossless Spatial Ready</dd>
                      </div>
                    </dl>
                  </section>
                </>
              ) : (
                /* SLEEP TIMER TAB */
                <div className="space-y-5">
                  {/* Ambient Circular Countdown Ring Dial */}
                  <div className="flex flex-col items-center justify-center py-2">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                      <svg
                        viewBox="0 0 180 180"
                        className="w-full h-full -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="90"
                          cy="90"
                          r={ringRadius}
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="7"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r={ringRadius}
                          fill="none"
                          stroke={sleepTimer ? '#F4F4F5' : 'rgba(255,255,255,0.18)'}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={sleepTimer ? ringDashOffset : ringCircumference}
                          className="transition-[stroke-dashoffset] duration-300 ease-out"
                          style={
                            sleepTimer
                              ? { filter: 'drop-shadow(0 0 10px rgba(244,244,245,0.45))' }
                              : undefined
                          }
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5">
                        <Moon
                          size={18}
                          className={`mb-1.5 ${
                            sleepTimer ? 'text-[#F4F4F5]' : 'text-[#71717A]'
                          }`}
                        />
                        {sleepTimer ? (
                          <>
                            <span className="text-2xl font-bold font-mono tabular-nums text-[#F4F4F5] tracking-tight">
                              {formatTimerClock(sleepTimer.remainingMs)}
                            </span>
                            <span className="text-[11px] text-[#A1A1AA] mt-1">
                              {sleepTimer.preset === 'end_of_track'
                                ? 'Berhenti di akhir lagu'
                                : 'Menuju jeda otomatis'}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="text-base font-semibold text-[#E4E4E7]">
                              Timer Mati
                            </span>
                            <span className="text-[11px] text-[#71717A] mt-1">
                              Pilih durasi di bawah
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <p className="text-[11px] text-[#A1A1AA] text-center max-w-xs mt-1 leading-relaxed">
                      Volume akan meredup perlahan selama 15 detik sebelum musik dijeda otomatis.
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="grid grid-cols-2 gap-2">
                    {SLEEP_PRESETS.map((preset) => {
                      const active = sleepTimer?.preset === preset.value;
                      const isEndOfTrack = preset.value === 'end_of_track';
                      return (
                        <button
                          key={String(preset.value)}
                          type="button"
                          onClick={() => onSelectSleepTimer(preset.value)}
                          className={`min-h-[46px] px-3 rounded-2xl border text-xs font-semibold transition-all active:scale-[0.98] ${
                            isEndOfTrack ? 'col-span-2' : ''
                          } ${
                            active
                              ? 'bg-[#F4F4F5] text-[#0A0A0C] border-white shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                              : 'bg-white/[0.04] text-[#F4F4F5] border-white/10 hover:bg-white/[0.09]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {sleepTimer && (
                    <button
                      type="button"
                      onClick={onCancelSleepTimer}
                      className="w-full min-h-[44px] rounded-2xl bg-white/[0.05] border border-white/12 text-xs font-semibold text-[#E4E4E7] hover:bg-white/[0.1] transition-colors"
                    >
                      Matikan Sleep Timer
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
