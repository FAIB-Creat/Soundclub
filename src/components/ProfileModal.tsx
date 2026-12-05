import { CloudUpload, Loader2, LogOut, User, X } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import { APP_VERSION } from '../version';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: FirebaseUser | null;
  authBusy: boolean;
  syncMessage: string | null;
  playlistCount: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onBackupNow: () => void;
}

export function ProfileModal({
  open,
  onClose,
  user,
  authBusy,
  syncMessage,
  playlistCount,
  onSignIn,
  onSignOut,
  onBackupNow,
}: ProfileModalProps) {
  if (!open) return null;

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
          <h2 className="text-lg font-bold text-[#F4F4F5]">Profil & Cadangan</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5]"
          >
            <X size={18} />
          </button>
        </div>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-[#18181D] border border-white/8">
              <div className="w-12 h-12 rounded-full bg-white/10 overflow-hidden flex items-center justify-center shrink-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Pengguna Google'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={22} className="text-[#F4F4F5]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#F4F4F5] truncate">
                  {user.displayName || 'Akun Google'}
                </p>
                <p className="text-xs text-[#A1A1AA] truncate">{user.email}</p>
              </div>
            </div>

            {syncMessage && (
              <p className="text-xs text-[#E4E4E7] bg-white/6 rounded-xl px-3.5 py-2.5">
                {syncMessage}
              </p>
            )}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={authBusy}
                onClick={onBackupNow}
                className="w-full h-12 rounded-2xl bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-white active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {authBusy ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <CloudUpload size={17} />
                )}
                <span>Cadangkan {playlistCount} Playlist Sekarang</span>
              </button>

              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="w-full h-11 rounded-2xl bg-white/8 text-[#E4E4E7] text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/12 transition-colors"
              >
                <LogOut size={16} />
                <span>Keluar dari Google</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#18181D] border border-white/8 space-y-1.5">
              <p className="text-sm font-semibold text-[#F4F4F5]">
                Mode Tanpa Login Aktif
              </p>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Anda bisa langsung memutar musik dan membuat playlist tanpa login (tersimpan otomatis di HP). Login Google bersifat opsional hanya jika ingin mencadangkan playlist ke cloud.
              </p>
            </div>

            {syncMessage && (
              <p className="text-xs text-[#E4E4E7] bg-white/6 rounded-xl px-3.5 py-2.5">
                {syncMessage}
              </p>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="w-full h-12 rounded-2xl bg-[#F4F4F5] text-[#0A0A0C] text-sm font-semibold flex items-center justify-center gap-2.5 hover:bg-white active:scale-[0.99] transition-all disabled:opacity-50"
            >
              {authBusy ? <Loader2 size={17} className="animate-spin" /> : null}
              <span>Masuk dengan Google (Opsional)</span>
            </button>
          </div>
        )}

        <p className="text-center text-xs text-[#71717A]">
          Soundclub v{APP_VERSION}
        </p>
      </div>
    </div>
  );
}
