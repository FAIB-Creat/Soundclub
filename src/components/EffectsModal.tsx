import { Headphones, Lock, SlidersHorizontal, X } from 'lucide-react';
import type { AudioDeviceStatus, SoundEffectMode } from '../types/music';

interface EffectsModalProps {
  open: boolean;
  onClose: () => void;
  effect: SoundEffectMode;
  onSelectEffect: (effect: SoundEffectMode) => void;
  deviceStatus: AudioDeviceStatus;
  onToggleEightD: () => void;
  onToggleTwsDemo: (connected: boolean) => void;
}

const EFFECTS: Array<{
  id: SoundEffectMode;
  title: string;
  desc: string;
}> = [
  {
    id: 'original',
    title: 'Original · Studio Master',
    desc: 'Multi-band Clarity EQ (75Hz +3.5dB, vokal 8kHz +2dB) + Limiter halus agar lantang dan jernih.',
  },
  {
    id: 'sped_up',
    title: 'Sped Up · 1.18x Viral',
    desc: 'Kecepatan 1.18x dengan pitch naik natural + punchy bass agar ketukan drum tetap padat.',
  },
  {
    id: 'slowed_reverb',
    title: 'Slowed + Cathedral Reverb',
    desc: 'Kecepatan 0.85x dengan gema stereo hangat 2.2 detik & filter lembut untuk suasana dalam.',
  },
  {
    id: 'bass_boost',
    title: 'Bass Boost · Jedag-Jedug',
    desc: 'Filter Sub-Bass 65Hz (+7dB) dengan proteksi anti-clipping khusus DJ remix & jedag-jedug.',
  },
];

export function EffectsModal({
  open,
  onClose,
  effect,
  onSelectEffect,
  deviceStatus,
  onToggleEightD,
  onToggleTwsDemo,
}: EffectsModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-label="Pengaturan Efek Suara"
    >
      <div className="w-full max-w-md max-h-[88dvh] overflow-y-auto bg-[#121216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 text-white shrink-0"
              aria-hidden="true"
            >
              <SlidersHorizontal size={16} />
            </span>
            <h2 className="text-lg font-bold text-[#F4F4F5]">Efek Suara</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pengaturan efek suara"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-2.5">
          {EFFECTS.map((item) => {
            const active = effect === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectEffect(item.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? 'bg-[#F4F4F5] text-[#0A0A0C] border-transparent'
                    : 'bg-[#18181D] text-[#F4F4F5] border-white/8 hover:bg-[#1F1F26]'
                }`}
              >
                <p className="text-sm font-semibold">{item.title}</p>
                <p
                  className={`text-xs mt-1 leading-relaxed ${
                    active ? 'text-[#27272A]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* TWS-Gated 8D Spatial Audio & Connected Device Status */}
        <div className="p-4 rounded-2xl bg-[#18181D] border border-white/8 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Headphones
                size={20}
                className={deviceStatus.twsConnected ? 'text-[#F4F4F5] shrink-0' : 'text-[#71717A] shrink-0'}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-medium text-[#F4F4F5] truncate">
                    8D Spatial Audio
                  </p>
                  {deviceStatus.twsConnected && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <p className="text-xs text-[#A1A1AA] truncate">
                  {!deviceStatus.twsConnected
                    ? 'Terkunci · Hubungkan TWS atau headset'
                    : deviceStatus.eightDActive
                    ? 'Aktif · Putaran nyaman anti-pusing'
                    : 'Perangkat siap · Ketuk untuk mengaktifkan'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleEightD}
              aria-pressed={deviceStatus.twsConnected && deviceStatus.eightDActive}
              aria-label={
                !deviceStatus.twsConnected
                  ? '8D Audio terkunci, hubungkan TWS atau headset terlebih dahulu'
                  : 'Aktifkan atau matikan 8D Spatial Audio'
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all min-h-[36px] inline-flex items-center gap-1.5 ${
                !deviceStatus.twsConnected
                  ? 'opacity-50 bg-white/10 text-[#A1A1AA]'
                  : deviceStatus.eightDActive
                  ? 'bg-[#F4F4F5] text-[#0A0A0C]'
                  : 'bg-white/10 text-[#E4E4E7] hover:bg-white/15'
              }`}
            >
              {!deviceStatus.twsConnected ? (
                <>
                  <Lock size={12} aria-hidden="true" />
                  <span>8D · Pakai TWS</span>
                </>
              ) : deviceStatus.eightDActive ? (
                'Aktif'
              ) : (
                'Mati'
              )}
            </button>
          </div>

          <div className="pt-2.5 border-t border-white/8 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#A1A1AA] truncate flex items-center gap-1.5">
              {deviceStatus.twsConnected && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">
                Perangkat:{' '}
                <span className="text-[#F4F4F5] font-medium">{deviceStatus.deviceLabel}</span>
              </span>
            </span>
            <button
              type="button"
              onClick={() => onToggleTwsDemo(!deviceStatus.twsConnected)}
              className="text-[11px] text-[#A1A1AA] hover:text-[#F4F4F5] underline underline-offset-2 shrink-0"
            >
              {deviceStatus.twsConnected ? 'Reset Perangkat' : 'Simulasi TWS'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
