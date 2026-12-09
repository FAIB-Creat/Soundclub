import { Capacitor, CapacitorHttp } from '@capacitor/core';
import type { Track } from '../types/music';

export type SmartQueueGenre =
  | 'indo_ballad'
  | 'classic_pop'
  | 'indo_pop'
  | 'jedag_jedug'
  | 'rnb_chill'
  | 'global_pop';

export type SmartQueueEnergy = 'slow' | 'mid' | 'high';
export type SmartQueueLanguage = 'id_my' | 'en' | 'kr';

export interface TrackMusicalProfile {
  genre: SmartQueueGenre;
  energy: SmartQueueEnergy;
  language: SmartQueueLanguage;
  artistKey: string;
}

const GENRE_LABELS: Record<SmartQueueGenre, string> = {
  indo_ballad: 'pop ballad galau',
  classic_pop: 'nostalgia classic pop',
  indo_pop: 'indonesian pop',
  jedag_jedug: 'jedag jedug remix bass',
  rnb_chill: 'rnb chill',
  global_pop: 'pop hits',
};

const KPOP_ARTISTS = [
  'blackpink',
  'bts',
  'newjeans',
  'aespa',
  'ive',
  'le sserafim',
  'seventeen',
  'twice',
  'stray kids',
  'exo',
  'nct',
  'jungkook',
  'taeyeon',
  'jennie',
  'lisa',
  'rose',
  'illit',
  'babymonster',
  'kiss of life',
  'itzy',
  'enhypen',
  'txt',
];

const ID_MY_ARTISTS = [
  'siti nurhaliza',
  'bernadya',
  'mahalini',
  'raim laode',
  'tiara andini',
  'lyodra',
  'fabio asher',
  'tulus',
  'hindia',
  'pamungkas',
  'rizky febian',
  'juicy luicy',
  'rossa',
  'krisdayanti',
  'sheila on 7',
  'dewa 19',
  'peterpan',
  'noah',
  'padi',
  'ungu',
  'armada',
  'wali',
  'nadin amizah',
  'sal priadi',
  'for revenge',
  'yovie',
  'nike ardilla',
  'chrisye',
  'kangen band',
  'st12',
  'exist',
  'slam',
  'ukays',
  'iklim',
  'raisa',
  'isyana',
  'afgan',
  'judika',
  'cakra khan',
  'virgoun',
  'budi doremi',
  'fiersa besari',
  'ardhito pramono',
  'payung teduh',
  'andmesh',
  'keisya levronka',
  'ziva magnolya',
  'anggi marito',
  'aruma',
  'aziz hedra',
  'nyoman paul',
  'nadif basalamah',
  'hivi',
  'gangga',
  'fourtwnty',
  'last child',
  'virzha',
  'sammy simorangkir',
  'kerispatih',
  'ada band',
  'd masiv',
  'nidji',
  'geisha',
  'vierratale',
  'letto',
];

const CLASSIC_ARTISTS = [
  'siti nurhaliza',
  'sheila on 7',
  'dewa 19',
  'peterpan',
  'padi',
  'chrisye',
  'nike ardilla',
  'rossa',
  'krisdayanti',
  'exist',
  'slam',
  'ukays',
  'iklim',
  'kerispatih',
  'ada band',
  'ungu',
  'westlife',
  'backstreet boys',
  'michael learns to rock',
  'mltr',
  'air supply',
  'brian mcknight',
  'celine dion',
  'whitney houston',
  'mariah carey',
  'simple plan',
  'linkin park',
  'green day',
  'oasis',
  'radiohead',
  'bon jovi',
  'scorpions',
  'queen',
  'bruno mars',
];

const INDO_BALLAD_ARTISTS = [
  'bernadya',
  'mahalini',
  'raim laode',
  'tiara andini',
  'lyodra',
  'fabio asher',
  'andmesh',
  'keisya levronka',
  'ziva magnolya',
  'anggi marito',
  'virgoun',
  'cakra khan',
  'judika',
  'afgan',
  'nadin amizah',
  'sal priadi',
  'for revenge',
  'yovie',
  'aruma',
  'aziz hedra',
  'nyoman paul',
  'nadif basalamah',
  'juicy luicy',
  'tulus',
  'raisa',
];

const RNB_CHILL_ARTISTS = [
  'lany',
  'keshi',
  'joji',
  'niki',
  'rich brian',
  'frank ocean',
  'sza',
  'daniel caesar',
  'giveon',
  'the weeknd',
  'khalid',
  'lauv',
  'pamungkas',
  'ardhito pramono',
  'payung teduh',
  'reality club',
  'gangga',
  'ruth b',
  'laufey',
  'wave to earth',
];

const JEDAG_JEDUG_RE =
  /\b(jedag|jedug|dj|remix|koplo|funkot|breakbeat|slow bass|full bass|bass betot|jj|goyang|plat kt|mangu|steacu|velocity|sped up|nightcore)\b/i;

const CLASSIC_KEYWORD_RE =
  /\b(nostalgia|90s|2000s|classic|lawas|kenangan|gold|padamu|sejati|isabella|cindai|purnama|bukan cinta biasa|mungkin nanti|separuh aku|kangen|dan|sheila)\b/i;

const BALLAD_KEYWORD_RE =
  /\b(galau|sedih|ballad|melow|mellow|cinta|rindu|luka|sisa rasa|satu bulan|sial|komang|tak ingin|untungnya|kata mereka|penjaga hati|sempurna|hampa|separuh|kekasih|terlalu|menyesal|serana|bertaut|pesen|monolog|hati-hati|interaksi|terima kasih|bohongi|tertawan|pesan terakhir)\b/i;

const HIGH_ENERGY_RE =
  /\b(dance|club|party|phonk|hyper|rock|punk|metal|upbeat|hype|remix|dj|bass|trap|hiphop|hip hop|rap)\b/i;

const RNB_KEYWORD_RE =
  /\b(r&b|rnb|chill|lofi|lo-fi|soul|jazz|acoustic|akustik|midnight|sunset|lately|glue song|supernatural)\b/i;

const ID_MY_LEXICON_RE =
  /\b(aku|kamu|kau|cinta|rindu|hati|padamu|kekasih|setia|luka|hampa|takdir|mungkin|terlalu|bukan|sisa|seperti|menyesal|selamat|tak ingin|satu bulan|komang|sial|penjaga|tertawan|rayuan|separuh|bintang|mengapa|kenangan|pulang|serana|bertaut|kangen|untukmu|tanpa|malam|senja|pagi|hujan)\b/i;

export function normalizeArtistKey(artist: string): string {
  return (artist || '')
    .toLowerCase()
    .replace(/\b(feat|ft|with|x|&)\b.*$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTrackIdentityKey(title: string, artist: string): string {
  const cleanTitle = (title || '')
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `${cleanTitle}::${normalizeArtistKey(artist)}`;
}

export function classifyTrackMusicalProfile(track: Track): TrackMusicalProfile {
  const title = (track.title || '').trim();
  const artist = (track.artist || '').trim();
  const album = (track.album || '').trim();
  const extraCategory = (track as Track & { category?: string }).category;
  const cat = (track.mood || extraCategory || '').trim();
  const combined = `${title} ${artist} ${album} ${cat}`.toLowerCase();
  const artistLower = artist.toLowerCase();
  const artistKey = normalizeArtistKey(artist);

  let language: SmartQueueLanguage = 'en';
  if (/[\uac00-\ud7af]/.test(combined) || KPOP_ARTISTS.some((a) => artistLower.includes(a))) {
    language = 'kr';
  } else if (
    ID_MY_ARTISTS.some((a) => artistLower.includes(a)) ||
    ID_MY_LEXICON_RE.test(`${title} ${album}`) ||
    /\b(pop indo|indo|galau|malaysia|melayu|koplo|jedag)\b/i.test(cat)
  ) {
    language = 'id_my';
  }

  let genre: SmartQueueGenre = 'global_pop';
  let energy: SmartQueueEnergy = 'mid';

  if (JEDAG_JEDUG_RE.test(combined) || cat.toLowerCase().includes('dj_remix')) {
    genre = 'jedag_jedug';
    energy = 'high';
  } else if (
    CLASSIC_ARTISTS.some((a) => artistLower.includes(a)) ||
    CLASSIC_KEYWORD_RE.test(combined) ||
    cat.toLowerCase().includes('nostalgia')
  ) {
    genre = 'classic_pop';
    energy = BALLAD_KEYWORD_RE.test(combined) ? 'slow' : 'mid';
  } else if (
    RNB_CHILL_ARTISTS.some((a) => artistLower.includes(a)) ||
    RNB_KEYWORD_RE.test(combined)
  ) {
    genre = 'rnb_chill';
    energy = BALLAD_KEYWORD_RE.test(combined) ? 'slow' : 'mid';
  } else if (language === 'id_my') {
    if (
      INDO_BALLAD_ARTISTS.some((a) => artistLower.includes(a)) ||
      BALLAD_KEYWORD_RE.test(combined)
    ) {
      genre = 'indo_ballad';
      energy = 'slow';
    } else {
      genre = 'indo_pop';
      energy = HIGH_ENERGY_RE.test(combined) ? 'high' : 'mid';
    }
  } else {
    genre = 'global_pop';
    if (HIGH_ENERGY_RE.test(combined) || language === 'kr') {
      energy = 'high';
    } else if (BALLAD_KEYWORD_RE.test(combined) || /\b(ballad|slow)\b/i.test(combined)) {
      energy = 'slow';
    } else {
      energy = 'mid';
    }
  }

  return { genre, energy, language, artistKey };
}

function toIdSet(recentTrackIds: ReadonlySet<string> | string[]): ReadonlySet<string> {
  if (Array.isArray(recentTrackIds)) {
    return new Set(recentTrackIds.slice(-15));
  }
  return recentTrackIds;
}

export function scoreSmartNextCandidate(
  seed: Track,
  candidate: Track,
  recentTrackIds: ReadonlySet<string> | string[],
  sameArtistCountInQueue = 0
): number {
  if (!candidate || !candidate.id) return -9999;
  if (candidate.id === seed.id) return -9999;
  if (
    normalizeTrackIdentityKey(seed.title, seed.artist) ===
    normalizeTrackIdentityKey(candidate.title, candidate.artist)
  ) {
    return -9999;
  }

  const recentSet = toIdSet(recentTrackIds);
  if (recentSet.has(candidate.id)) {
    return -5000;
  }

  const seedProf = classifyTrackMusicalProfile(seed);
  const candProf = classifyTrackMusicalProfile(candidate);
  let score = 0;

  if (
    seedProf.genre === candProf.genre &&
    seedProf.energy === candProf.energy &&
    seedProf.language === candProf.language
  ) {
    score += 200;
  } else if (seedProf.genre === candProf.genre && seedProf.language === candProf.language) {
    score += 155;
  } else if (seedProf.genre === candProf.genre) {
    score += 110;
  } else if (
    (seedProf.genre === 'classic_pop' && candProf.genre === 'indo_ballad') ||
    (seedProf.genre === 'indo_ballad' && candProf.genre === 'classic_pop')
  ) {
    score += seedProf.language === candProf.language ? 95 : 25;
  } else if (
    (seedProf.genre === 'indo_ballad' && candProf.genre === 'indo_pop') ||
    (seedProf.genre === 'indo_pop' && candProf.genre === 'indo_ballad')
  ) {
    score += 80;
  }

  if (seedProf.energy === candProf.energy) {
    score += 45;
  }
  if (seedProf.language === candProf.language) {
    score += 45;
  }

  const sameVibe =
    seedProf.genre === candProf.genre ||
    (seedProf.language === candProf.language && seedProf.energy === candProf.energy);

  if (sameVibe && seedProf.artistKey && candProf.artistKey && seedProf.artistKey !== candProf.artistKey) {
    score += 40;
  }

  const isSeedSlowBallad =
    seedProf.genre === 'indo_ballad' ||
    seedProf.genre === 'rnb_chill' ||
    (seedProf.genre === 'classic_pop' && seedProf.energy === 'slow');
  const isCandSlowBallad =
    candProf.genre === 'indo_ballad' ||
    candProf.genre === 'rnb_chill' ||
    (candProf.genre === 'classic_pop' && candProf.energy === 'slow');

  if (
    (seedProf.genre === 'jedag_jedug' && (candProf.energy === 'slow' || isCandSlowBallad)) ||
    (candProf.genre === 'jedag_jedug' && (seedProf.energy === 'slow' || isSeedSlowBallad)) ||
    (seedProf.genre === 'classic_pop' && candProf.genre === 'jedag_jedug') ||
    (seedProf.genre === 'indo_ballad' && candProf.energy === 'high')
  ) {
    score -= 400;
  }

  if (
    (seedProf.language === 'id_my' && candProf.language === 'kr') ||
    (seedProf.language === 'kr' && candProf.language === 'id_my')
  ) {
    score -= 220;
  }

  if (sameArtistCountInQueue > 0) {
    score -= sameArtistCountInQueue * 35;
  }

  return score;
}

export function pickSmartNextTrack(
  seed: Track,
  pool: Track[],
  recentTrackIds: ReadonlySet<string> | string[]
): Track | null {
  const recentSet = toIdSet(recentTrackIds);
  const seedKey = normalizeTrackIdentityKey(seed.title, seed.artist);
  let best: Track | null = null;
  let bestScore = -Infinity;

  for (const cand of pool) {
    if (!cand || !cand.id || cand.id === seed.id) continue;
    if (normalizeTrackIdentityKey(cand.title, cand.artist) === seedKey) continue;
    const score = scoreSmartNextCandidate(seed, cand, recentSet, 0);
    if (score > bestScore && score > -150) {
      bestScore = score;
      best = cand;
    }
  }
  return best;
}

export function buildCohesiveSmartQueue(
  seed: Track,
  pool: Track[],
  recentTrackIds: ReadonlySet<string> | string[],
  maxUpcoming = 15
): Track[] {
  const recentSet = toIdSet(recentTrackIds);
  const seedKey = normalizeTrackIdentityKey(seed.title, seed.artist);
  const seenKeys = new Set<string>([seedKey]);
  const seenIds = new Set<string>([seed.id]);
  const uniquePool: Track[] = [];

  for (const cand of pool) {
    if (!cand || !cand.id || seenIds.has(cand.id)) continue;
    const key = normalizeTrackIdentityKey(cand.title, cand.artist);
    if (seenKeys.has(key)) continue;
    seenIds.add(cand.id);
    seenKeys.add(key);
    uniquePool.push(cand);
  }

  const remaining = [...uniquePool];
  const ordered: Track[] = [];
  const artistCounts = new Map<string, number>();

  while (ordered.length < maxUpcoming && remaining.length > 0) {
    const prevArtist =
      ordered.length > 0
        ? normalizeArtistKey(ordered[ordered.length - 1].artist)
        : normalizeArtistKey(seed.artist);
    let bestIdx = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      const cand = remaining[i];
      const artKey = normalizeArtistKey(cand.artist);
      let s = scoreSmartNextCandidate(seed, cand, recentSet, artistCounts.get(artKey) || 0);
      if (artKey && artKey === prevArtist) {
        s -= 55;
      }
      if (s > bestScore) {
        bestScore = s;
        bestIdx = i;
      }
    }

    const picked = remaining.splice(bestIdx, 1)[0];
    if (!picked) break;
    if (bestScore <= -150) {
      break;
    }
    ordered.push(picked);
    const pKey = normalizeArtistKey(picked.artist);
    if (pKey) {
      artistCounts.set(pKey, (artistCounts.get(pKey) || 0) + 1);
    }
  }

  return [seed, ...ordered];
}

async function fetchJsonSmart(
  url: string,
  timeoutMs = 2800,
  init?: RequestInit
): Promise<unknown> {
  if (typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform?.() && CapacitorHttp) {
    try {
      const method = (init?.method || 'GET').toUpperCase();
      const res =
        method === 'POST'
          ? await CapacitorHttp.post({
              url,
              headers: (init?.headers as Record<string, string>) || {},
              data: typeof init?.body === 'string' ? JSON.parse(init.body) : {},
              connectTimeout: timeoutMs,
              readTimeout: timeoutMs,
            })
          : await CapacitorHttp.get({
              url,
              headers: (init?.headers as Record<string, string>) || {},
              connectTimeout: timeoutMs,
              readTimeout: timeoutMs,
            });
      if (res.status >= 200 && res.status < 300) {
        return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      }
    } catch {
      // fall through to fetch
    }
  }

  if (typeof fetch !== 'function') return null;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, {
      ...init,
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function queryItunesDynamicTracks(query: string, _genre: SmartQueueGenre): Promise<Track[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
    query
  )}&country=ID&media=music&entity=song&limit=12`;
  const data = (await fetchJsonSmart(url, 3000)) as {
    results?: Array<{
      trackId?: number;
      trackName?: string;
      artistName?: string;
      collectionName?: string;
      artworkUrl100?: string;
      trackTimeMillis?: number;
    }>;
  } | null;
  if (!Array.isArray(data?.results)) return [];

  const tracks: Track[] = [];
  for (const item of data.results) {
    const title = (item.trackName || '').trim();
    const artist = (item.artistName || '').trim();
    const durSec = Math.round((item.trackTimeMillis || 0) / 1000);
    if (!title || !artist || durSec < 70 || durSec > 480) continue;
    const art = (item.artworkUrl100 || '').replace('100x100bb', '600x600bb');
    tracks.push({
      id: `smart_it_${item.trackId || Math.abs(title.length * 997)}`,
      title,
      artist,
      album: item.collectionName || 'Rekomendasi Cerdas',
      artworkUrl: art,
      streamUrl: '',
      duration: durSec,
      officialDuration: durSec,
      source: 'itunes',
    });
  }
  return tracks;
}

async function queryYtMusicDynamicTracks(query: string, _genre: SmartQueueGenre): Promise<Track[]> {
  const payload = await fetchJsonSmart('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', 3000, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'https://music.youtube.com',
      Referer: 'https://music.youtube.com/',
    },
    body: JSON.stringify({
      context: {
        client: {
          clientName: 'WEB_REMIX',
          clientVersion: '1.20241127.01.00',
          hl: 'id',
          gl: 'ID',
        },
      },
      params: 'EgWKAQIIAWoMEAMQBBAJEAoQBRAV',
      query,
    }),
  });
  if (!payload || typeof payload !== 'object') return [];

  const results: Track[] = [];
  const seenVid = new Set<string>();
  const compilationRe = /\b(kumpulan|playlist|nonstop|full album|medley|compilation|bersama|top \d+|hits terbaik)\b/i;
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || results.length >= 12) return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    const rec = node as Record<string, unknown>;
    const renderer = rec.musicResponsiveListItemRenderer as Record<string, unknown> | undefined;
    if (renderer) {
      const playlistItemData = renderer.playlistItemData as { videoId?: string } | undefined;
      const vid = (playlistItemData?.videoId || '').trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !seenVid.has(vid)) {
        const cols = Array.isArray(renderer.flexColumns) ? renderer.flexColumns : [];
        const extractTxt = (colIdx: number): string => {
          const textObj = (
            cols[colIdx] as {
              musicResponsiveListItemFlexColumnRenderer?: {
                text?: { runs?: Array<{ text?: string }> };
              };
            }
          )?.musicResponsiveListItemFlexColumnRenderer?.text;
          return Array.isArray(textObj?.runs)
            ? textObj.runs.map((r) => r.text || '').join('').trim()
            : '';
        };
        const title = extractTxt(0);
        const subParts = extractTxt(1)
          .split('•')
          .map((s) => s.trim())
          .filter(Boolean)
          .filter((p) => !/^(song|lagu|video|single|ep|album|artist|artis)$/i.test(p));
        const artist = subParts[0] || '';
        const durStr = subParts.find((p) => /^\d{1,2}:\d{2}$/.test(p));
        let durSec = 200;
        if (durStr) {
          const [m, s] = durStr.split(':').map(Number);
          durSec = m * 60 + s;
        }
        if (title && artist && !compilationRe.test(title) && durSec >= 70 && durSec <= 480) {
          seenVid.add(vid);
          results.push({
            id: `smart_yt_${vid}`,
            title,
            artist,
            album: 'Soundway Radio',
            artworkUrl: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
            streamUrl: '',
            duration: durSec,
            officialDuration: durSec,
            pipedVideoId: vid,
            searchQuery: `${title} ${artist}`,
            source: 'piped',
          });
        }
      }
    }
    for (const val of Object.values(rec)) {
      if (val && typeof val === 'object') walk(val);
    }
  };
  walk(payload);
  return results;
}

export async function fetchCohesiveSmartNextCandidates(
  seed: Track,
  recentTrackIds: ReadonlySet<string> | string[]
): Promise<Track[]> {
  const profile = classifyTrackMusicalProfile(seed);
  const genreLabel = GENRE_LABELS[profile.genre];
  const artistQuery = `${seed.artist} ${genreLabel} songs`.trim();
  const discoveryQuery =
    profile.language === 'id_my'
      ? `${genreLabel} indonesia malaysia hits`
      : profile.language === 'kr'
      ? `${genreLabel} kpop hits`
      : `${genreLabel} top hits`;

  const settled = await Promise.allSettled([
    queryItunesDynamicTracks(artistQuery, profile.genre),
    queryYtMusicDynamicTracks(artistQuery, profile.genre),
    queryItunesDynamicTracks(discoveryQuery, profile.genre),
  ]);

  const raw: Track[] = [];
  for (const item of settled) {
    if (item.status === 'fulfilled' && Array.isArray(item.value)) {
      raw.push(...item.value);
    }
  }

  return buildCohesiveSmartQueue(seed, raw, recentTrackIds, 12).slice(1);
}
