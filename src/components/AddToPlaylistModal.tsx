import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { Playlist, SoundEffectMode, Track } from '../types/music';
import { getEffectLabel } from '../utils/musicHelpers';

interface AddToPlaylistModalProps {
  track: Track | null;
  activeEffect: SoundEffectMode;
  playlists: Playlist[];
  onClose: () => void;
  onAddTrack: (playlistId: string, track: Track, effect: SoundEffectMode) => void;
  onCreateAndAdd: (playlistName: string, track: Track, effect: SoundEffectMode) => void;
}

export function AddToPlaylistModal({
  track,
  activeEffect,
  playlists,
  onClose,
  onAddTrack,
  onCreateAndAdd,
}: AddToPlaylistModalProps) {
  const [newName, setNewName] = useState('');

  if (!track) return null;

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateAndAdd(newName.trim(), track, activeEffect);
    setNewName('');
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-label="Simpan ke Playlist"
    >
      <div className="w-full max-w-md bg-[#121216] border-t sm:border border-white/10 rounded-t-3xl sm:rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#F4F4F5]">Simpan ke Playlist</h2>
            <p className="text-xs text-[#A1A1AA] truncate">
              {track.title} · Efek: {getEffectLabel(activeEffect)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog simpan playlist"
            className="min-w-[40px] min-h-[40px] rounded-full bg-white/8 flex items-center justify-center text-[#F4F4F5] shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleQuickCreate} className="flex gap-2">
          <input
            type="text"
            maxLength={80}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Buat playlist baru..."
            aria-label="Nama playlist baru"
            className="flex-1 h-11 px-3.5 rounded-xl bg-[#0A0A0C] border border-white/12 text-sm text-[#F4F4F5] placeholder:text-[#71717A] focus:outline-none focus:border-white/30"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="px-4 h-11 rounded-xl bg-[#F4F4F5] text-[#0A0A0C] text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
          >
            <Plus size={15} />
            <span>Buat</span>
          </button>
        </form>

        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {playlists.length === 0 ? (
            <p className="text-xs text-[#71717A] py-4 text-center">
              Belum ada playlist. Ketik nama di atas untuk membuat dan langsung menyimpan lagu ini.
            </p>
          ) : (
            playlists.map((pl) => {
              const alreadySaved = pl.tracks.some((t) => t.track.id === track.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    onAddTrack(pl.id, track, activeEffect);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#18181D] hover:bg-[#1F1F26] text-left transition-colors min-h-[48px]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F4F4F5] truncate">{pl.name}</p>
                    <p className="text-xs text-[#A1A1AA] tabular-nums">
                      {pl.tracks.length} lagu
                    </p>
                  </div>
                  {alreadySaved ? (
                    <Check size={16} className="text-[#F4F4F5] shrink-0" />
                  ) : (
                    <Plus size={16} className="text-[#A1A1AA] shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
