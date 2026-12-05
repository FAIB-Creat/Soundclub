export const APP_VERSION = "1.0.0";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  notes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.0.0",
    date: "Desember 2026",
    title: "Rilis Perdana Soundclub",
    notes: [
      "Tampilan monokrom Obsidian Matte dengan Dynamic Island interaktif.",
      "Mesin audio Web Audio API anti-crash dengan efek Original (Auto-Mastering), Sped Up (1.18x), dan Slowed + Reverb (0.85x).",
      "Deteksi headset/TWS otomatis untuk mengaktifkan 8D Spatial Audio.",
      "Katalog lagu Indonesia & global dari iTunes, Audius, Piped, serta impor audio lokal MP3/WAV/M4A.",
      "Playlist lokal otomatis tersimpan dengan efek suara pilihan per lagu & cadangan opsional Google."
    ]
  }
];
