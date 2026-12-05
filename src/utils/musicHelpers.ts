import type { Playlist, SoundEffectMode, Track } from '../types/music';

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getEffectLabel(effect: SoundEffectMode): string {
  switch (effect) {
    case 'sped_up':
      return 'Sped Up';
    case 'slowed_reverb':
      return 'Slowed + Reverb';
    case 'bass_boost':
      return 'Bass Boost';
    case 'original':
    default:
      return 'Original';
  }
}

export function getPlaybackRateForEffect(effect: SoundEffectMode): number {
  switch (effect) {
    case 'sped_up':
      return 1.18;
    case 'slowed_reverb':
      return 0.85;
    case 'bass_boost':
    case 'original':
    default:
      return 1.0;
  }
}

export function upgradeItunesArtwork(url?: string): string {
  if (!url) return '';
  return url.replace(/\d+x\d+bb\.(jpg|png|webp)/i, '600x600bb.jpg');
}

export function normalizeItunesTrack(item: Record<string, unknown>): Track | null {
  const trackId = item.trackId;
  const title = typeof item.trackName === 'string' ? item.trackName.trim() : '';
  const artist = typeof item.artistName === 'string' ? item.artistName.trim() : '';
  const artworkRaw = typeof item.artworkUrl100 === 'string' ? item.artworkUrl100 : '';

  if (!trackId || !title || !artworkRaw) return null;

  const releaseDate = typeof item.releaseDate === 'string' ? item.releaseDate : undefined;
  const genre = typeof item.primaryGenreName === 'string' ? item.primaryGenreName.trim() : undefined;

  return {
    id: `itunes_${trackId}`,
    title,
    artist: artist || 'Artis Tidak Diketahui',
    artworkUrl: upgradeItunesArtwork(artworkRaw),
    streamUrl: '',
    searchQuery: `${title} ${artist}`.trim(),
    source: 'itunes',
    duration: typeof item.trackTimeMillis === 'number' ? Math.round(item.trackTimeMillis / 1000) : 210,
    ...(genre ? { genre } : {}),
    ...(releaseDate ? { releaseDate } : {}),
  };
}

export function normalizeAudiusTrack(
  item: Record<string, unknown>,
  host: string
): Track | null {
  const id = typeof item.id === 'string' ? item.id : String(item.id || '');
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const userObj = (item.user && typeof item.user === 'object' ? item.user : {}) as Record<string, unknown>;
  const artist = typeof userObj.name === 'string' ? userObj.name.trim() : 'Audius Artist';
  const artworkObj = (item.artwork && typeof item.artwork === 'object' ? item.artwork : {}) as Record<string, unknown>;
  const artworkUrl =
    (typeof artworkObj['480x480'] === 'string' && artworkObj['480x480']) ||
    (typeof artworkObj['150x150'] === 'string' && artworkObj['150x150']) ||
    '';

  if (!id || !title) return null;

  const cleanHost = host.replace(/\/+$/, '');
  return {
    id: `audius_${id}`,
    title,
    artist,
    artworkUrl,
    streamUrl: `${cleanHost}/v1/tracks/${encodeURIComponent(id)}/stream?app_name=Soundclub`,
    source: 'audius',
    duration: typeof item.duration === 'number' ? Math.round(item.duration) : 180,
  };
}

export function normalizePipedTrack(item: Record<string, unknown>): Track | null {
  const rawUrl = typeof item.url === 'string' ? item.url : '';
  const title = typeof item.title === 'string' ? item.title.trim() : '';
  const artist = typeof item.uploaderName === 'string' ? item.uploaderName.trim() : 'YouTube Music';
  const rawThumbnail = typeof item.thumbnail === 'string' ? item.thumbnail : '';

  const match = rawUrl.match(/[?&]v=([^&]+)/) || rawUrl.match(/\/watch\/([^/?]+)/);
  const videoId = match ? match[1] : '';
  if (!videoId || !title) return null;

  const duration = typeof item.duration === 'number' && item.duration > 0 ? Math.round(item.duration) : 180;
  if (duration > 0 && duration < 50) return null;

  const artworkUrl = rawThumbnail
    ? rawThumbnail.replace(/=w\d+-h\d+/g, '=w600-h600')
    : `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

  return {
    id: `piped_${videoId}`,
    title,
    artist,
    artworkUrl,
    streamUrl: '',
    pipedVideoId: videoId,
    candidateVideoIds: [videoId],
    source: 'piped',
    duration,
  };
}

export function parseDurationLabel(label: string): number {
  const clean = label.trim();
  if (!clean || !/^\d+(?::\d{1,2}){1,2}$/.test(clean)) return 0;
  const parts = clean.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function deduplicateTracks(tracks: Track[]): Track[] {
  const seen = new Set<string>();
  const result: Track[] = [];

  for (const track of tracks) {
    const key = `${track.title.toLowerCase().replace(/\s+/g, ' ').trim()}::${track.artist
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(track);
  }
  return result;
}

export function addSearchHistoryItem(history: string[], term: string, maxItems = 8): string[] {
  const clean = term.trim();
  if (!clean) return history;
  const filtered = history.filter((item) => item.toLowerCase() !== clean.toLowerCase());
  return [clean, ...filtered].slice(0, maxItems);
}

export function removeSearchHistoryItem(history: string[], term: string): string[] {
  return history.filter((item) => item !== term);
}

export function createPlaylistEntry(name: string, id?: string): Playlist {
  const cleanName = name.trim().slice(0, 80) || 'Playlist Baru';
  const generatedId =
    id || `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: generatedId,
    name: cleanName,
    tracks: [],
    createdAt: Date.now(),
  };
}

export function addTrackToPlaylist(
  playlists: Playlist[],
  playlistId: string,
  track: Track,
  effect: SoundEffectMode
): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    const existsIndex = pl.tracks.findIndex((item) => item.track.id === track.id);
    if (existsIndex >= 0) {
      const updatedTracks = [...pl.tracks];
      updatedTracks[existsIndex] = {
        ...updatedTracks[existsIndex],
        savedEffect: effect,
      };
      return { ...pl, tracks: updatedTracks };
    }
    return {
      ...pl,
      tracks: [
        {
          track,
          savedEffect: effect,
          addedAt: Date.now(),
        },
        ...pl.tracks,
      ].slice(0, 50),
    };
  });
}

export function removeTrackFromPlaylist(
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] {
  return playlists.map((pl) => {
    if (pl.id !== playlistId) return pl;
    return {
      ...pl,
      tracks: pl.tracks.filter((item) => item.track.id !== trackId),
    };
  });
}

export function deletePlaylistById(playlists: Playlist[], playlistId: string): Playlist[] {
  return playlists.filter((pl) => pl.id !== playlistId);
}

export function isHeadsetDeviceLabel(label: string): boolean {
  if (!label) return false;
  const lower = label.toLowerCase();
  if (lower.includes('speaker') && !lower.includes('bluetooth') && !lower.includes('head')) {
    return false;
  }
  const keywords = [
    'headphone',
    'headset',
    'earphone',
    'earbud',
    'airpods',
    'pods',
    'tws',
    'buds',
    'bluetooth',
    'a2dp',
    'beats',
    'wh-1000',
    'wf-1000',
    'jbl',
    'bose',
    'sony',
    'sennheiser',
    'soundcore',
    'anker',
    'redmi',
    'xiaomi',
    'realme',
    'oppo',
    'galaxy buds',
    'freebuds',
    'marshall',
    'audio-technica',
    'shokz',
    'wired',
    'hands-free',
    'handsfree',
    'usb audio',
    'dac',
  ];
  return keywords.some((kw) => lower.includes(kw));
}

export function formatAudioDeviceLabel(rawLabel: string): string {
  const cleaned = rawLabel
    .replace(/^(default|communications|standard)\s*[-–:]\s*/i, '')
    .replace(/\s*\((bluetooth|hands-free ag audio|hands-free|stereo|a2dp|usb audio)\)\s*/gi, ' ')
    .replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'TWS / Headset';

  const lower = cleaned.toLowerCase();
  // Clean generic Realtek/Windows wired jack names into a crisp user-friendly label
  if (
    /^headphones?\s*\((realtek|high definition|intel|amd|conexant|synaptics)/i.test(cleaned) ||
    lower === 'headphones' ||
    lower === 'headset'
  ) {
    return 'Wired Headset';
  }
  if (/^bluetooth\s*(audio|headset|headphones)?$/i.test(cleaned)) {
    return 'TWS Bluetooth';
  }

  // Unwrap e.g. "Headphones (AirPods Pro)" -> "AirPods Pro"
  const parenMatch = cleaned.match(/^(?:headphones?|headset|earphones?)\s*\((.+)\)$/i);
  if (parenMatch && parenMatch[1]) {
    return parenMatch[1].trim();
  }

  return cleaned;
}

export function mergePlaylists(localPlaylists: Playlist[], cloudPlaylists: Playlist[]): Playlist[] {
  const map = new Map<string, Playlist>();
  for (const pl of cloudPlaylists) {
    map.set(pl.id, pl);
  }
  for (const pl of localPlaylists) {
    const existing = map.get(pl.id);
    if (!existing || pl.tracks.length >= existing.tracks.length) {
      map.set(pl.id, pl);
    }
  }
  return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
}
