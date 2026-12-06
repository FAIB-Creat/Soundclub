import type { SoundEffectMode, Track } from '../types/music';

export const STORAGE_TASTE_KEY = 'soundway_user_taste';
const LEGACY_STORAGE_TASTE_V1_KEY = 'soundway_user_taste_profile_v1';
const LEGACY_STORAGE_TASTE_KEY = 'soundclub_user_taste_profile_v1';
const LEGACY_STORAGE_PREFS_KEY = 'soundclub_user_preferences_v1';

export function getTasteStorageKey(uid?: string | null): string {
  const cleanUid = typeof uid === 'string' ? uid.trim() : '';
  return cleanUid ? `${STORAGE_TASTE_KEY}_${cleanUid}` : STORAGE_TASTE_KEY;
}

export type TrackRegion = 'id' | 'global';

export interface UserTasteProfile {
  artistScores: Record<string, number>;
  genreScores: Record<string, number>;
  regionScores: Record<TrackRegion, number>;
  effectScores: Partial<Record<SoundEffectMode, number>>;
  recentTracks: Track[];
  totalInteractions: number;
  dominantGenre?: string;
}

const GENERIC_ARTISTS = new Set([
  'artis tidak diketahui',
  'unknown artist',
  'youtube music',
  'various artists',
  '',
]);

const INDONESIAN_ARTISTS_AND_HINTS = [
  'bernadya',
  'tulus',
  'mahalini',
  'hindia',
  'fourtwnty',
  'nadin',
  'sal priadi',
  'raim laode',
  'juicy luicy',
  'denny caknan',
  'tenxi',
  'naykilla',
  'jemsii',
  'rizky febian',
  'salma salsabil',
  'tiara andini',
  'lyodra',
  'ziva magnolya',
  'sheila on 7',
  'dewa 19',
  'peterpan',
  'noah',
  'chrisye',
  'guyon waton',
  'happy asmara',
  'gildcoustic',
  'omwawes',
  'jason ranti',
  '.feast',
  'feast',
  'nadin amizah',
  'payung teduh',
  'efek rumah kaca',
  'danilla',
  'fiersa besari',
  'kunto aji',
  'pamungkas',
  'barasuara',
  'febby putri',
  'soegi bornean',
  'fabio asher',
  'virgoun',
  'budi doremi',
  'andmesh',
  'raisa',
  'afgan',
  'yura yunita',
  'indonesian',
  'indonesia',
  'indo',
  'koplo',
  'galau',
  'jedag',
  'garam & madu',
  'garam dan madu',
  'satu bulan',
  'komang',
  'sial',
  'hati-hati di jalan',
  'mangu',
  'lantas',
];

export type TrackSubVibe =
  | 'indie_folk_id'
  | 'pop_galau_id'
  | 'koplo_jawa'
  | 'hiphop_viral_id'
  | 'nostalgia_id'
  | 'dj_remix'
  | 'kpop_asia'
  | 'indie_global'
  | 'pop_global';

const SUB_VIBE_RELATED_ARTISTS: Record<TrackSubVibe, string[]> = {
  indie_folk_id: [
    'Hindia',
    'Fourtwnty',
    'Jason Ranti',
    'Nadin Amizah',
    'Payung Teduh',
    'Efek Rumah Kaca',
    'Kunto Aji',
    'Fiersa Besari',
  ],
  pop_galau_id: [
    'Tulus',
    'Raim Laode',
    'Bernadya',
    'Juicy Luicy',
    'Mahalini',
    'Sal Priadi',
    'Fabio Asher',
    'Tiara Andini',
  ],
  koplo_jawa: [
    'Denny Caknan',
    'Happy Asmara',
    'Guyon Waton',
    'GildCoustic',
    'Ndarboy Genk',
  ],
  hiphop_viral_id: ['Tenxi', 'Naykilla', 'Jemsii', 'Ramengvrl', 'Basboi'],
  nostalgia_id: ['Sheila On 7', 'Dewa 19', 'Peterpan', 'NOAH', 'Chrisye'],
  dj_remix: ['DJ Remix Viral Indonesia', 'Jedag Jedug Terbaru', 'Breakbeat Indo'],
  kpop_asia: ['Jung Kook', 'ROSÉ', 'BLACKPINK', 'NewJeans', 'BTS'],
  indie_global: ['Coldplay', 'yung kai', 'Joji', 'Mitski', 'Cigarettes After Sex'],
  pop_global: ['Billie Eilish', 'Sabrina Carpenter', 'Bruno Mars', 'Ed Sheeran', 'SZA'],
};

export function splitCleanArtists(artistRaw: string): string[] {
  return artistRaw
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/gi)
    .map((a) => a.trim())
    .filter((a) => a.length >= 2 && !GENERIC_ARTISTS.has(a.toLowerCase()));
}

export function inferTrackRegion(track: Track): TrackRegion {
  const combined = `${track.title} ${track.artist} ${track.genre || ''} ${track.mood || ''}`.toLowerCase();
  if (INDONESIAN_ARTISTS_AND_HINTS.some((kw) => combined.includes(kw))) {
    return 'id';
  }
  return 'global';
}

export function inferTrackSubVibe(track: Track): TrackSubVibe {
  const combined = `${track.title} ${track.artist} ${track.genre || ''} ${track.mood || ''}`.toLowerCase();

  if (
    /\b(dj|remix|jedag|funkot|bass boost|breakbeat)\b/.test(combined)
  ) {
    return 'dj_remix';
  }

  if (
    /\b(denny caknan|happy asmara|guyon waton|gildcoustic|ndarboy|omwawes|masdddho|koplo|campursari)\b/.test(
      combined
    )
  ) {
    return 'koplo_jawa';
  }

  if (
    /\b(jason ranti|hindia|fourtwnty|\.feast|feast|nadin amizah|payung teduh|bandaneira|efek rumah kaca|dialog dini hari|danilla|nosstress|senar senja|fiersa besari|kunto aji|barasuara|febby putri|soegi bornean|stars and rabbit|folk|indie folk)\b/.test(
      combined
    )
  ) {
    return 'indie_folk_id';
  }

  if (
    /\b(tenxi|naykilla|jemsii|ramengvrl|tuan tigabelas|laze|basboi|hip-hop|rap)\b/.test(
      combined
    ) &&
    inferTrackRegion(track) === 'id'
  ) {
    return 'hiphop_viral_id';
  }

  if (
    /\b(sheila on 7|dewa 19|peterpan|noah|chrisye|padi|ung[uv]|slank)\b/.test(combined) ||
    (inferTrackRegion(track) === 'id' &&
      track.releaseDate &&
      Number(track.releaseDate.slice(0, 4)) > 0 &&
      Number(track.releaseDate.slice(0, 4)) <= 2012)
  ) {
    return 'nostalgia_id';
  }

  if (
    /\b(k-pop|kpop|jung kook|rosé|bts|blackpink|bigbang|newjeans|aespa|tomorrow x together)\b/.test(
      combined
    )
  ) {
    return 'kpop_asia';
  }

  if (inferTrackRegion(track) === 'id') {
    return 'pop_galau_id';
  }

  if (/\b(indie|alternative|folk|joji|yung kai|mitski|coldplay|cigarettes after sex)\b/.test(combined)) {
    return 'indie_global';
  }

  return 'pop_global';
}

export function getRelatedGenreArtistsAndQueries(
  track: Track,
  tasteProfile: UserTasteProfile,
  likedTracks: Track[] = []
): string[] {
  const subVibe = inferTrackSubVibe(track);
  const primaryArtist = splitCleanArtists(track.artist)[0] || track.artist.trim();
  const primaryLower = primaryArtist.toLowerCase();

  const relatedPool = SUB_VIBE_RELATED_ARTISTS[subVibe].filter(
    (name) => name.toLowerCase() !== primaryLower
  );

  // Pull user's liked/favorite artists matching the same region/vibe first
  const likedSameVibeArtists = likedTracks
    .filter((t) => inferTrackSubVibe(t) === subVibe || inferTrackRegion(t) === inferTrackRegion(track))
    .flatMap((t) => splitCleanArtists(t.artist))
    .filter((a) => a.toLowerCase() !== primaryLower);

  const topTasteArtists = Object.entries(tasteProfile.artistScores)
    .filter(([name, sc]) => sc > 0 && name.toLowerCase() !== primaryLower)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  return Array.from(
    new Set(
      [
        primaryArtist,
        ...relatedPool.slice(0, 4),
        ...likedSameVibeArtists.slice(0, 2),
        ...topTasteArtists.slice(0, 2),
      ].filter((q) => q && q.length >= 2)
    )
  );
}

export function inferTrackGenreBucket(track: Track): string {
  const combined = `${track.title} ${track.artist} ${track.genre || ''} ${track.mood || ''}`.toLowerCase();

  if (
    combined.includes('dj ') ||
    combined.includes('remix') ||
    combined.includes('jedag') ||
    combined.includes('koplo') ||
    combined.includes('funkot') ||
    combined.includes('bass boost')
  ) {
    return 'DJ Remix';
  }

  if (
    combined.includes('sheila on 7') ||
    combined.includes('dewa 19') ||
    combined.includes('peterpan') ||
    combined.includes('noah') ||
    combined.includes('chrisye') ||
    combined.includes('westlife') ||
    combined.includes('linkin park') ||
    combined.includes('simple plan') ||
    (track.releaseDate && Number(track.releaseDate.slice(0, 4)) <= 2012)
  ) {
    return '90s–2000s Nostalgia';
  }

  if (inferTrackRegion(track) === 'id') {
    return 'Pop Indo Hits';
  }

  if (
    combined.includes('k-pop') ||
    combined.includes('jung kook') ||
    combined.includes('rosé') ||
    combined.includes('bts') ||
    combined.includes('blackpink') ||
    combined.includes('bigbang') ||
    combined.includes('tomorrow x together')
  ) {
    return 'K-Pop & Asia';
  }

  return 'Barat Populer';
}

function emptyTasteProfile(): UserTasteProfile {
  return {
    artistScores: {},
    genreScores: {},
    regionScores: { id: 0, global: 0 },
    effectScores: {},
    recentTracks: [],
    totalInteractions: 0,
  };
}

function persistTasteProfile(profile: UserTasteProfile, uid?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getTasteStorageKey(uid), JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function readUserTasteProfile(uid?: string | null): UserTasteProfile {
  if (typeof window === 'undefined') {
    return emptyTasteProfile();
  }
  const storageKey = getTasteStorageKey(uid);
  try {
    const raw =
      localStorage.getItem(storageKey) ||
      (!uid
        ? localStorage.getItem(LEGACY_STORAGE_TASTE_V1_KEY) ||
          localStorage.getItem(LEGACY_STORAGE_TASTE_KEY)
        : null);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserTasteProfile>;
      const profile: UserTasteProfile = {
        artistScores:
          parsed.artistScores && typeof parsed.artistScores === 'object' ? parsed.artistScores : {},
        genreScores:
          parsed.genreScores && typeof parsed.genreScores === 'object' ? parsed.genreScores : {},
        regionScores: {
          id: typeof parsed.regionScores?.id === 'number' ? parsed.regionScores.id : 0,
          global: typeof parsed.regionScores?.global === 'number' ? parsed.regionScores.global : 0,
        },
        effectScores:
          parsed.effectScores && typeof parsed.effectScores === 'object' ? parsed.effectScores : {},
        recentTracks: Array.isArray(parsed.recentTracks) ? parsed.recentTracks.slice(0, 12) : [],
        totalInteractions:
          typeof parsed.totalInteractions === 'number' ? parsed.totalInteractions : 0,
        ...(typeof parsed.dominantGenre === 'string' && parsed.dominantGenre
          ? { dominantGenre: parsed.dominantGenre }
          : {}),
      };
      if (!uid && !localStorage.getItem(storageKey)) {
        persistTasteProfile(profile, uid);
        localStorage.removeItem(LEGACY_STORAGE_TASTE_V1_KEY);
        localStorage.removeItem(LEGACY_STORAGE_TASTE_KEY);
      }
      return profile;
    }

    // One-time migration from v1 play-count preferences (guest device only)
    const legacyRaw = !uid ? localStorage.getItem(LEGACY_STORAGE_PREFS_KEY) : null;
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as {
        artistCounts?: Record<string, number>;
        genreCounts?: Record<string, number>;
        recentTracks?: Track[];
        totalPlays?: number;
      };
      const migrated: UserTasteProfile = {
        artistScores: legacy.artistCounts && typeof legacy.artistCounts === 'object' ? legacy.artistCounts : {},
        genreScores: legacy.genreCounts && typeof legacy.genreCounts === 'object' ? legacy.genreCounts : {},
        regionScores: { id: 0, global: 0 },
        effectScores: {},
        recentTracks: Array.isArray(legacy.recentTracks) ? legacy.recentTracks.slice(0, 12) : [],
        totalInteractions: typeof legacy.totalPlays === 'number' ? legacy.totalPlays : 0,
      };
      persistTasteProfile(migrated, uid);
      localStorage.removeItem(LEGACY_STORAGE_PREFS_KEY);
      return migrated;
    }
  } catch {
    // ignore corrupted storage
  }
  return emptyTasteProfile();
}

function trimScoreMap(scores: Record<string, number>, maxEntries = 32): Record<string, number> {
  return Object.fromEntries(
    Object.entries(scores)
      .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
      .slice(0, maxEntries)
  );
}

/**
 * Pure scoring updater for +5 (Like or >70% completion) and -3 (Quick skip < 15s)
 */
export function applyTrackEngagementScore(
  prev: UserTasteProfile,
  track: Track,
  kind: 'complete_or_like' | 'quick_skip',
  activeEffect: SoundEffectMode = 'original'
): UserTasteProfile {
  const delta = kind === 'complete_or_like' ? 5 : -3;
  const nextArtists = { ...prev.artistScores };
  const nextGenres = { ...prev.genreScores };
  const nextRegions: Record<TrackRegion, number> = { ...prev.regionScores };
  const nextEffects: Partial<Record<SoundEffectMode, number>> = { ...prev.effectScores };

  const artists = splitCleanArtists(track.artist);
  for (const artist of artists) {
    const updated = (nextArtists[artist] || 0) + delta;
    nextArtists[artist] = Math.max(-18, Math.min(200, updated));
  }

  const genreBucket = inferTrackGenreBucket(track);
  nextGenres[genreBucket] = Math.max(-18, Math.min(300, (nextGenres[genreBucket] || 0) + delta));

  if (kind === 'complete_or_like') {
    const region = inferTrackRegion(track);
    nextRegions[region] = Math.min(400, (nextRegions[region] || 0) + delta);
    nextEffects[activeEffect] = Math.min(400, (nextEffects[activeEffect] || 0) + delta);
  }

  const nextRecent =
    kind === 'complete_or_like'
      ? [track, ...prev.recentTracks.filter((t) => t.id !== track.id)].slice(0, 12)
      : prev.recentTracks;

  const topGenreEntry = Object.entries(nextGenres)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])[0];

  return {
    artistScores: trimScoreMap(nextArtists, 32),
    genreScores: nextGenres,
    regionScores: nextRegions,
    effectScores: nextEffects,
    recentTracks: nextRecent,
    totalInteractions: prev.totalInteractions + 1,
    dominantGenre: topGenreEntry ? topGenreEntry[0] : prev.dominantGenre || genreBucket,
  };
}

export function recordTrackCompletionOrLike(
  track: Track,
  activeEffect: SoundEffectMode = 'original',
  uid?: string | null
): UserTasteProfile {
  const next = applyTrackEngagementScore(
    readUserTasteProfile(uid),
    track,
    'complete_or_like',
    activeEffect
  );
  persistTasteProfile(next, uid);
  return next;
}

export function recordTrackQuickSkip(track: Track, uid?: string | null): UserTasteProfile {
  const next = applyTrackEngagementScore(readUserTasteProfile(uid), track, 'quick_skip');
  persistTasteProfile(next, uid);
  return next;
}

export interface TopPreferencesSummary {
  topArtists: string[];
  topGenre: string;
  preferredRegion: TrackRegion;
  preferredEffect: SoundEffectMode;
  hasHistory: boolean;
}

export function getTopPreferencesSummary(profile: UserTasteProfile): TopPreferencesSummary {
  const topArtists = Object.entries(profile.artistScores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name]) => name);

  const topGenreEntry = Object.entries(profile.genreScores)
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])[0];

  const topGenre = topGenreEntry ? topGenreEntry[0] : 'Pop & Barat Terpopuler';
  const preferredRegion: TrackRegion =
    profile.regionScores.global > profile.regionScores.id ? 'global' : 'id';

  const topEffectEntry = Object.entries(profile.effectScores).sort(
    (a, b) => (b[1] || 0) - (a[1] || 0)
  )[0];
  const preferredEffect = (topEffectEntry?.[0] as SoundEffectMode) || 'original';

  return {
    topArtists,
    topGenre,
    preferredRegion,
    preferredEffect,
    hasHistory: profile.totalInteractions > 0 && topArtists.length > 0,
  };
}
