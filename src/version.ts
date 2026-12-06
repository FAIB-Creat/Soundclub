export const APP_VERSION = "4.6.1";

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  notes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "4.6.1",
    date: "Desember 2026",
    title: "Rilis Perdana Sounway Studio",
    notes: [
      "Pembuka Organic Studio Splash Screen bernuansa Warm Obsidian Matte.",
      "Pemutaran lagu penuh berdurasi studio asli tanpa pratinjau pendek maupun audio sintetis.",
      "Katalog pencarian internasional bersih berhuruf Latin dan terverifikasi studio global.",
      "Streaming audio dengan proxy Range stabil, perpindahan node otomatis, serta kontrol anti-auto-pause.",
      "Pembaruan aplikasi otomatis langsung di dalam aplikasi dengan unduhan paket rilis terintegrasi."
    ]
  },
  {
    version: "1.0.0",
    date: "Desember 2026",
    title: "Fondasi Mesin Audio Sounway",
    notes: [
      "Tampilan monokrom Obsidian Matte dengan Dynamic Island interaktif.",
      "Mesin audio Web Audio API dengan efek Original, Sped Up (1.18x), Slowed + Reverb (0.85x), dan Bass Boost.",
      "Deteksi headset/TWS otomatis untuk mengaktifkan 8D Spatial Audio.",
      "Playlist lokal otomatis tersimpan dengan cadangan opsional Google."
    ]
  }
];
