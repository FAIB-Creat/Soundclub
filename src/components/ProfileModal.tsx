import { useRef, type ChangeEvent } from 'react';
import { Download, RefreshCw, ShieldCheck, Upload, X } from 'lucide-react';
import { APP_VERSION } from '../version';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  playlistCount: number;
  likedCount: number;
  backupMessage: string | null;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onCheckUpdates: () => void;
}

export function ProfileModal({
  open,
  onClose,
  playlistCount,
  likedCount,
  backupMessage,
  onExportBackup,
  onImportBackup,
  onCheckUpdates,
}: ProfileModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportBackup(file);
    }
    e.target.value = '';
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-label="Profil dan Cadangan Playlist"
    >
      <div className="w-full max-w-md bg-[#121216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#F4F4F5]">Profil &amp; Cadangan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#18181D] border border-white/8 space-y-2">
            <div className="flex items-center gap-2 text-[#F4F4F5]">
              <ShieldCheck size={17} className="text-[#E4E4E7] shrink-0" />
              <p className="text-sm font-semibold">Mode Tanpa Login (Offline-First)</p>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Semua playlist dan lagu disukai tersimpan otomatis langsung di perangkat Anda tanpa perlu login akun.
            </p>
            <p className="text-xs font-medium text-[#E4E4E7] pt-0.5">
              {playlistCount} Playlist · {likedCount} Lagu Disukai
            </p>
          </div>

          {backupMessage && (
            <p
              role="status"
              className="text-xs text-[#E4E4E7] bg-white/8 border border-white/10 rounded-xl px-3.5 py-2.5"
            >
              {backupMessage}
            </p>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="w-full h-12 rounded-2xl bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white active:scale-[0.99] transition-all"
            >
              <Download size={17} />
              <span>Ekspor Cadangan Playlist (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-12 rounded-2xl bg-white/8 text-[#F4F4F5] border border-white/10 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white/12 active:scale-[0.99] transition-all"
            >
              <Upload size={17} />
              <span>Impor Cadangan Playlist</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
              aria-label="Pilih file cadangan playlist JSON"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#A1A1AA]">
            Soundway v{APP_VERSION}
          </span>
          <button
            type="button"
            onClick={() => {
              onClose();
              onCheckUpdates();
            }}
            className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 text-xs font-semibold text-[#F4F4F5] flex items-center gap-1.5 active:scale-[0.98] transition-all"
          >
            <RefreshCw size={13} />
            <span>Cek Pembaruan APK</span>
          </button>
        </div>
      </div>
    </div>
  );
}
