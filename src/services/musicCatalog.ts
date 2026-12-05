import type { MoodCategory, Track } from '../types/music';
import { STARTER_TRACKS_BY_MOOD } from '../data/starterTracks';
import {
  deduplicateTracks,
  normalizeAudiusTrack,
  normalizeItunesTrack,
  normalizePipedTrack,
  upgradeItunesArtwork,
} from '../utils/musicHelpers';
import {
  normalizeMatchText,
  scoreAudioSourceAffinity,
  scoreStrictTrackMatch,
} from '../utils/trackMatching';
import {
  inferTrackGenreBucket,
  inferTrackRegion,
  splitCleanArtists,
  type UserTasteProfile,
} from './preferences';

export type HomeEraId =
  | 'terkini_2026'
  | 'pop_indo'
  | 'barat_populer'
  | 'nostalgia_90_2000'
  | 'dj_remix';

export interface HomeEraOption {
  id: HomeEraId;
  label: string;
  subtitle: string;
}

export const HOME_ERA_OPTIONS: HomeEraOption[] = [
  { id: 'terkini_2026', label: 'Terkini 2026', subtitle: 'Chart rilis terbaru & viral saat ini' },
  { id: 'pop_indo', label: 'Pop Indo Hits', subtitle: 'Bernadya, Tulus, Hindia, Mahalini' },
  { id: 'barat_populer', label: 'Barat Populer', subtitle: 'Ed Sheeran, Coldplay, Bruno Mars, Billie' },
  { id: 'nostalgia_90_2000', label: '90s–2000s Nostalgia', subtitle: 'Sheila On 7, Dewa 19, Simple Plan, Westlife' },
  { id: 'dj_remix', label: 'DJ Remix', subtitle: 'Full bass viral TikTok & klub' },
];

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://api.piped.yt',
  'https://api.piped.private.coffee',
  'https://pipedapi.moomoo.me',
];

const INVIDIOUS_INSTANCES = [
  'https://invidious.fdn.fr',
  'https://vid.puffyan.us',
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
];

let cachedAudiusHost: string | null = null;
interface CachedStreamEntry {
  streamUrl: string;
  fallbackUrls?: string[];
  candidateVideoIds?: string[];
  artworkUrl?: string;
  duration?: number;
}
const MAX_STREAM_CACHE = 60;
const streamCache = new Map<string, CachedStreamEntry>();

function setStreamCache(key: string, entry: CachedStreamEntry): void {
  if (streamCache.has(key)) streamCache.delete(key);
  streamCache.set(key, entry);
  if (streamCache.size > MAX_STREAM_CACHE) {
    const oldest = streamCache.keys().next().value;
    if (oldest !== undefined) streamCache.delete(oldest);
  }
}

function getTrackCacheKey(track: Pick<Track, 'title' | 'artist'>): string {
  return `${track.title.toLowerCase().replace(/\s+/g, ' ').trim()}::${track.artist
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()}`;
}

export function normalizeTitleDedupeKey(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s*[-–—]\s*(single|ep|remix|live|acoustic|akustik|sped up|slowed).*$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return base || title.toLowerCase().trim();
}

function extractPrimaryArtistKey(artist: string): string {
  const first = artist
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/i)[0]
    .trim();
  return normalizeMatchText(first) || normalizeMatchText(artist);
}

export function deduplicateTracksByTitle(tracks: Track[]): Track[] {
  const seen = new Set<string>();
  const out: Track[] = [];
  for (const track of tracks) {
    const key = normalizeTitleDedupeKey(track.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(track);
  }
  return out;
}

const RACE_TIMEOUT_MS = 2500;
const inFlightResolutions = new Map<string, Promise<Track>>();

function createTimeoutAbortSignal(timeoutMs: number, externalSignal?: AbortSignal): AbortSignal {
  const hasNativeTimeout =
    typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function';
  if (!externalSignal) {
    if (hasNativeTimeout) return AbortSignal.timeout(timeoutMs);
    const c = new AbortController();
    setTimeout(() => c.abort(), timeoutMs);
    return c.signal;
  }

  const hasNativeAny =
    typeof AbortSignal !== 'undefined' && typeof AbortSignal.any === 'function';
  if (hasNativeTimeout && hasNativeAny) {
    return AbortSignal.any([externalSignal, AbortSignal.timeout(timeoutMs)]);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => {
    clearTimeout(timer);
    controller.abort();
  };
  externalSignal.addEventListener('abort', onAbort, { once: true });
  controller.signal.addEventListener(
    'abort',
    () => {
      clearTimeout(timer);
      externalSignal.removeEventListener('abort', onAbort);
    },
    { once: true }
  );
  return controller.signal;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 4500,
  externalSignal?: AbortSignal
): Promise<Response> {
  if (externalSignal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }
  const signal = createTimeoutAbortSignal(timeoutMs, externalSignal);
  return await fetch(url, { signal });
}

function isWebServerOrigin(): boolean {
  return (
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
    !window.location.origin.includes('capacitor://')
  );
}

export async function getActiveAudiusHost(): Promise<string | null> {
  if (cachedAudiusHost) return cachedAudiusHost;
  try {
    const res = await fetchWithTimeout('https://api.audius.co', 4000);
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: string[] };
    const hosts = Array.isArray(json.data) ? json.data : [];
    if (hosts.length > 0) {
      cachedAudiusHost = hosts[0];
      return cachedAudiusHost;
    }
  } catch {
    return null;
  }
  return null;
}

export async function searchItunesMetadata(term: string, limit = 15): Promise<Track[]> {
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
      term
    )}&country=ID&media=music&entity=song&limit=${limit}`;
    const res = await fetchWithTimeout(url, 5500);
    if (!res.ok) return [];
    const json = (await res.json()) as { results?: Record<string, unknown>[] };
    const results = Array.isArray(json.results) ? json.results : [];
    return results
      .map(normalizeItunesTrack)
      .filter((t): t is Track => t !== null);
  } catch {
    return [];
  }
}

export interface RawChartCandidate {
  title: string;
  artist: string;
  duration?: number;
  videoId?: string;
  thumbnail?: string;
}

const CHART_MIX_BLOCKLIST_RE =
  /\b(1\s*jam|full\s*album|nonstop|kumpulan|campuran|megamix|mixtape|medley|karaoke|instrumental|parodi|parody|cover)\b/i;

export function cleanPlaylistTrackTitleAndArtist(
  rawTitle: string,
  rawUploader: string
): { title: string; artist: string } {
  const stripped = rawTitle
    .replace(
      /\((?:official\s*(?:music\s*)?video|official\s*lyric\s*video|official\s*lirik|lyric\s*video|video\s*lirik|lirik\s*video|lirik|audio|mv|music\s*video|live\s*session|live)[^)]*\)/gi,
      ''
    )
    .replace(/\[(?:official|lyric|lirik|audio|mv)[^\]]*\]/gi, '')
    .replace(/\b(?:official\s*)?(?:music\s*|lyric\s*)?(?:video|lirik)\b\s*$/gi, '')
    .replace(/\|.*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const uploaderClean = rawUploader
    .replace(/\s*-\s*topic$/i, '')
    .replace(/\bofficial\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  const splitMatch = stripped.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (splitMatch) {
    const left = splitMatch[1].trim();
    const right = splitMatch[2].trim();
    if (left.length >= 2 && right.length >= 2) {
      return { artist: left, title: right };
    }
  }

  return {
    artist: uploaderClean || 'Artis Indonesia',
    title: stripped || rawTitle.trim(),
  };
}

async function searchPipedPlaylists(
  query: string
): Promise<Array<{ id: string; name: string; videos: number }>> {
  if (isWebServerOrigin()) {
    try {
      const res = await fetchWithTimeout(
        `/api/piped-playlists?q=${encodeURIComponent(query)}`,
        4500
      );
      if (res.ok) {
        const json = (await res.json()) as {
          items?: Array<{ id?: string; name?: string; videos?: number }>;
        };
        return (Array.isArray(json.items) ? json.items : []).filter(
          (p): p is { id: string; name: string; videos: number } =>
            Boolean(p.id && p.name)
        );
      }
    } catch {
      return [];
    }
    return [];
  }

  try {
    return await Promise.any(
      PIPED_INSTANCES.map(async (instance) => {
        const res = await fetchWithTimeout(
          `${instance}/search?q=${encodeURIComponent(query)}&filter=playlists`,
          3500
        );
        if (!res.ok) throw new Error('Piped playlist search failed');
        const json = (await res.json()) as {
          items?: Array<{ url?: string; name?: string; videos?: number }>;
        };
        const items = (Array.isArray(json.items) ? json.items : [])
          .map((item) => {
            const m = item.url?.match(/[?&]list=([a-zA-Z0-9_-]{8,64})/);
            return m?.[1] && item.name
              ? {
                  id: m[1],
                  name: item.name.trim(),
                  videos: typeof item.videos === 'number' ? item.videos : 0,
                }
              : null;
          })
          .filter((x): x is { id: string; name: string; videos: number } => x !== null);
        if (items.length === 0) throw new Error('No playlists');
        return items;
      })
    );
  } catch {
    return [];
  }
}

async function fetchPipedPlaylistItems(playlistId: string): Promise<RawChartCandidate[]> {
  if (!playlistId) return [];

  if (isWebServerOrigin()) {
    try {
      const res = await fetchWithTimeout(
        `/api/piped-playlist/${encodeURIComponent(playlistId)}`,
        5500
      );
      if (res.ok) {
        const json = (await res.json()) as {
          items?: Array<{
            videoId?: string;
            title?: string;
            artist?: string;
            duration?: number;
            thumbnail?: string;
          }>;
        };
        return (Array.isArray(json.items) ? json.items : [])
          .filter((it) => it.title)
          .map((it) => {
            const parsed = cleanPlaylistTrackTitleAndArtist(
              it.title || '',
              it.artist || ''
            );
            return {
              title: parsed.title,
              artist: parsed.artist,
              duration: typeof it.duration === 'number' ? it.duration : 0,
              videoId: it.videoId,
              thumbnail: it.thumbnail,
            };
          });
      }
    } catch {
      return [];
    }
    return [];
  }

  try {
    return await Promise.any(
      PIPED_INSTANCES.map(async (instance) => {
        const res = await fetchWithTimeout(
          `${instance}/playlists/${encodeURIComponent(playlistId)}`,
          3500
        );
        if (!res.ok) throw new Error('Piped playlist fetch failed');
        const json = (await res.json()) as {
          relatedStreams?: Array<{
            url?: string;
            title?: string;
            uploaderName?: string;
            duration?: number;
            thumbnail?: string;
          }>;
        };
        const streams = Array.isArray(json.relatedStreams) ? json.relatedStreams : [];
        const items: RawChartCandidate[] = streams
          .filter((s) => s.title)
          .map((s) => {
            const m = s.url?.match(/[?&]v=([^&]+)/) || s.url?.match(/\/watch\/([^/?]+)/);
            const parsed = cleanPlaylistTrackTitleAndArtist(
              s.title || '',
              s.uploaderName || ''
            );
            return {
              title: parsed.title,
              artist: parsed.artist,
              duration: typeof s.duration === 'number' ? Math.round(s.duration) : 0,
              videoId: m?.[1],
              thumbnail: s.thumbnail,
            };
          });
        if (items.length === 0) throw new Error('Empty playlist');
        return items;
      })
    );
  } catch {
    return [];
  }
}

export async function fetchLastFmTopTracksIndonesia(
  limit = 20
): Promise<RawChartCandidate[]> {
  try {
    const url = `https://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=indonesia&api_key=b25b959554ed76058ac220b7b2e0a026&format=json&limit=${limit}`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return [];
    const json = (await res.json()) as {
      tracks?: {
        track?: Array<{
          name?: string;
          duration?: string | number;
          artist?: { name?: string };
        }>;
      };
    };
    const items = Array.isArray(json?.tracks?.track) ? json.tracks.track : [];
    return items
      .map((item): RawChartCandidate | null => {
        const title = item.name?.trim() || '';
        const artist = item.artist?.name?.trim() || '';
        const rawDur = Number(item.duration || 0);
        if (!title || !artist) return null;
        return {
          title,
          artist,
          duration: Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : 0,
        };
      })
      .filter((x): x is RawChartCandidate => x !== null);
  } catch {
    return [];
  }
}

async function fetchPipedChartPlaylistTracks(
  playlistQueries: string[],
  knownPlaylistIds: string[] = []
): Promise<RawChartCandidate[]> {
  const searchedLists = await Promise.allSettled(
    playlistQueries.map((q) => searchPipedPlaylists(q))
  );

  const selectedIds: string[] = [...knownPlaylistIds];
  for (const res of searchedLists) {
    if (res.status !== 'fulfilled') continue;
    const preferred = res.value.filter(
      (p) => (p.videos === 0 || p.videos >= 10) && !CHART_MIX_BLOCKLIST_RE.test(p.name)
    );
    const pool = preferred.length > 0 ? preferred : res.value;
    for (const p of pool.slice(0, 2)) {
      if (!selectedIds.includes(p.id)) {
        selectedIds.push(p.id);
      }
    }
  }

  if (selectedIds.length === 0) return [];

  const fetched = await Promise.allSettled(
    selectedIds.slice(0, 3).map((id) => fetchPipedPlaylistItems(id))
  );

  const out: RawChartCandidate[] = [];
  for (const r of fetched) {
    if (r.status !== 'fulfilled') continue;
    for (const item of r.value) {
      if (CHART_MIX_BLOCKLIST_RE.test(`${item.title} ${item.artist}`)) continue;
      if (typeof item.duration === 'number' && item.duration > 0) {
        if (item.duration <= 90 || item.duration > 600) continue;
      }
      out.push(item);
    }
  }
  return out;
}

async function enrichChartCandidatesWithItunesCovers(
  candidates: RawChartCandidate[],
  mood?: MoodCategory,
  options?: { allowPipedFallback?: boolean; preferredEffect?: Track['preferredEffect'] }
): Promise<Track[]> {
  const seenKeys = new Set<string>();
  const uniqueCandidates: RawChartCandidate[] = [];

  for (const cand of candidates) {
    const key = normalizeTitleDedupeKey(cand.title);
    if (!key || seenKeys.has(key)) continue;
    if (CHART_MIX_BLOCKLIST_RE.test(`${cand.title} ${cand.artist}`)) continue;
    if (BLOCKED_SPAM_KEYWORDS.some((kw) => `${cand.title} ${cand.artist}`.toLowerCase().includes(kw))) {
      continue;
    }
    seenKeys.add(key);
    uniqueCandidates.push(cand);
    if (uniqueCandidates.length >= 22) break;
  }

  const enriched: Track[] = [];
  const batchSize = 6;

  for (let i = 0; i < uniqueCandidates.length; i += batchSize) {
    const batch = uniqueCandidates.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map(async (cand): Promise<Track | null> => {
        const term = `${cand.title} ${cand.artist}`.trim();
        const itunesMatches = await searchItunesMetadata(term, 3);
        const bestMatch = itunesMatches
          .map((it) => ({
            it,
            score: scoreStrictTrackMatch(cand.title, cand.artist, it.title, it.artist),
          }))
          .filter((entry) => entry.score >= 0 && isCleanQualityTrack(entry.it))
          .sort((a, b) => b.score - a.score)[0]?.it;

        if (bestMatch) {
          const finalDuration =
            cand.duration && cand.duration > 90 && cand.duration <= 600
              ? cand.duration
              : bestMatch.duration;
          const track: Track = {
            ...bestMatch,
            artworkUrl: upgradeItunesArtwork(bestMatch.artworkUrl),
            pipedVideoId: cand.videoId || bestMatch.pipedVideoId,
            duration: finalDuration,
            mood: mood ?? bestMatch.mood,
            preferredEffect: options?.preferredEffect ?? bestMatch.preferredEffect,
          };
          return isCleanQualityTrack(track) ? track : null;
        }

        if (
          options?.allowPipedFallback &&
          cand.videoId &&
          cand.thumbnail &&
          typeof cand.duration === 'number' &&
          cand.duration > 90 &&
          cand.duration <= 600
        ) {
          const fallbackTrack: Track = {
            id: `piped_${cand.videoId}`,
            title: cand.title,
            artist: cand.artist,
            artworkUrl: cand.thumbnail,
            streamUrl: '',
            pipedVideoId: cand.videoId,
            searchQuery: `${cand.title} ${cand.artist}`,
            source: 'piped',
            duration: cand.duration,
            mood,
            preferredEffect: options.preferredEffect,
          };
          return isCleanQualityTrack(fallbackTrack) ? fallbackTrack : null;
        }

        return null;
      })
    );

    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) {
        enriched.push(r.value);
      }
    }

    if (enriched.length >= 16) break;
  }

  return deduplicateTracksByTitle(enriched).slice(0, 18);
}

export async function searchAudius(term: string, limit = 14): Promise<Track[]> {
  try {
    const host = (await getActiveAudiusHost()) || 'https://api.audius.co';
    const url = `${host.replace(/\/+$/, '')}/v1/tracks/search?query=${encodeURIComponent(
      term
    )}&app_name=Soundclub`;
    const res = await fetchWithTimeout(url, 5500);
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown>[] };
    const items = Array.isArray(json.data) ? json.data.slice(0, limit) : [];
    return items
      .map((item) => normalizeAudiusTrack(item, 'https://api.audius.co'))
      .filter((t): t is Track => t !== null && t.duration >= 60);
  } catch {
    return [];
  }
}

export async function searchPiped(
  term: string,
  limit = 12,
  signal?: AbortSignal
): Promise<Track[]> {
  if (isWebServerOrigin()) {
    try {
      const res = await fetchWithTimeout(
        `/api/piped-search?q=${encodeURIComponent(term)}`,
        RACE_TIMEOUT_MS + 400,
        signal
      );
      if (res.ok) {
        const json = (await res.json()) as { items?: Record<string, unknown>[] };
        const items = Array.isArray(json.items) ? json.items.slice(0, limit) : [];
        return items.map(normalizePipedTrack).filter((t): t is Track => t !== null);
      }
    } catch {
      // ignore
    }
    return [];
  }

  try {
    return await Promise.any([
      ...PIPED_INSTANCES.map(async (instance) => {
        const url = `${instance}/search?q=${encodeURIComponent(term)}&filter=music_songs`;
        const res = await fetchWithTimeout(url, RACE_TIMEOUT_MS, signal);
        if (!res.ok) throw new Error('Piped search failed');
        const json = (await res.json()) as { items?: Record<string, unknown>[] };
        const items = Array.isArray(json.items) ? json.items.slice(0, limit) : [];
        const tracks = items
          .map(normalizePipedTrack)
          .filter((t): t is Track => t !== null);
        if (tracks.length === 0) throw new Error('Empty piped tracks');
        return tracks;
      }),
      ...INVIDIOUS_INSTANCES.map(async (instance) => {
        const url = `${instance}/api/v1/search?q=${encodeURIComponent(term)}&type=video`;
        const res = await fetchWithTimeout(url, RACE_TIMEOUT_MS, signal);
        if (!res.ok) throw new Error('Invidious search failed');
        const items = (await res.json()) as Array<{
          videoId?: string;
          title?: string;
          author?: string;
          lengthSeconds?: number;
        }>;
        const tracks = (Array.isArray(items) ? items : [])
          .slice(0, limit)
          .map((item) =>
            normalizePipedTrack({
              url: item.videoId ? `/watch?v=${item.videoId}` : '',
              title: item.title,
              uploaderName: item.author || 'YouTube Music',
              duration: item.lengthSeconds || 180,
              thumbnail: item.videoId
                ? `https://i.ytimg.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg`
                : '',
            })
          )
          .filter((t): t is Track => t !== null);
        if (tracks.length === 0) throw new Error('Empty invidious tracks');
        return tracks;
      }),
    ]);
  } catch {
    return [];
  }
}

export async function resolvePipedStream(
  videoId: string,
  signal?: AbortSignal
): Promise<string[]> {
  if (isWebServerOrigin()) {
    try {
      const res = await fetchWithTimeout(
        `/api/piped-streams?id=${encodeURIComponent(videoId)}`,
        RACE_TIMEOUT_MS + 600,
        signal
      );
      if (res.ok) {
        const json = (await res.json()) as {
          audioStreams?: Array<{ url?: string; bitrate?: number }>;
        };
        const streams = Array.isArray(json.audioStreams) ? json.audioStreams : [];
        const sorted = streams
          .filter((s) => typeof s.url === 'string' && s.url.startsWith('https://'))
          .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
        if (sorted.length > 0) return sorted.map((s) => s.url as string).slice(0, 3);
      }
    } catch {
      // ignore
    }
    return [];
  }

  try {
    return await Promise.any([
      ...PIPED_INSTANCES.map(async (instance) => {
        const res = await fetchWithTimeout(
          `${instance}/streams/${encodeURIComponent(videoId)}`,
          RACE_TIMEOUT_MS,
          signal
        );
        if (!res.ok) throw new Error('Piped stream failed');
        const json = (await res.json()) as {
          audioStreams?: Array<{ url?: string; bitrate?: number }>;
        };
        const streams = Array.isArray(json.audioStreams) ? json.audioStreams : [];
        const sorted = streams
          .filter((s) => typeof s.url === 'string' && s.url.startsWith('https://'))
          .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
        if (sorted.length === 0) throw new Error('No audio streams');
        return sorted.map((s) => s.url as string).slice(0, 3);
      }),
      ...INVIDIOUS_INSTANCES.map(async (instance) => {
        const res = await fetchWithTimeout(
          `${instance}/api/v1/videos/${encodeURIComponent(videoId)}`,
          RACE_TIMEOUT_MS,
          signal
        );
        if (!res.ok) throw new Error('Invidious stream failed');
        const json = (await res.json()) as {
          adaptiveFormats?: Array<{ url?: string; type?: string; bitrate?: string }>;
        };
        const streams = Array.isArray(json.adaptiveFormats) ? json.adaptiveFormats : [];
        const sorted = streams
          .filter(
            (s) =>
              typeof s.url === 'string' &&
              s.url.startsWith('https://') &&
              typeof s.type === 'string' &&
              s.type.startsWith('audio/')
          )
          .sort((a, b) => Number(b.bitrate || 0) - Number(a.bitrate || 0));
        if (sorted.length === 0) throw new Error('No audio formats');
        return sorted.map((s) => s.url as string).slice(0, 3);
      }),
    ]);
  } catch {
    return [];
  }
}

const CHART_CACHE_TTL_MS = 5 * 60 * 1000;
const moodChartCache = new Map<MoodCategory, { tracks: Track[]; expiresAt: number }>();
const eraChartCache = new Map<HomeEraId, { tracks: Track[]; expiresAt: number }>();

const BLOCKED_SPAM_KEYWORDS = [
  'angel bite',
  'flower in a hurri',
  'parodi',
  'parody',
  'puting beliung',
  'prankstar',
  'ringtone',
  'karaoke',
  'kumpulan lagu',
  'seruni vela',
  'akustik minimal',
  'dj kane',
  'instrumental)',
  'in the style of',
  'tribute to',
  '1 jam',
  'nonstop',
  'full album',
];

export function isCleanQualityTrack(track: Track): boolean {
  const combined = `${track.title} ${track.artist}`.toLowerCase();
  if (BLOCKED_SPAM_KEYWORDS.some((kw) => combined.includes(kw))) {
    return false;
  }
  if (typeof track.duration !== 'number' || track.duration <= 90 || track.duration > 600) {
    return false;
  }
  if (!track.artworkUrl || !track.artworkUrl.startsWith('https://')) {
    return false;
  }
  if (track.artworkUrl.includes('mzstatic.com') && !track.artworkUrl.includes('600x600bb')) {
    return false;
  }
  return true;
}

export function filterCleanIndonesianTracks(tracks: Track[], minYear = 2018): Track[] {
  return tracks.filter((t) => {
    if (!isCleanQualityTrack(t)) return false;
    if (minYear > 0 && t.releaseDate) {
      const yr = Number(t.releaseDate.slice(0, 4));
      if (Number.isFinite(yr) && yr > 0 && yr < minYear) {
        return false;
      }
    }
    return true;
  });
}

function rankTracksByRecencyAndPopularity(
  lists: Track[][],
  mood?: MoodCategory,
  freshnessJitter = 0
): Track[] {
  const scored = new Map<string, { track: Track; score: number }>();
  const msPerYear = 1000 * 60 * 60 * 24 * 365;

  for (const list of lists) {
    list.forEach((track, rankIndex) => {
      if (!isCleanQualityTrack(track)) return;
      const key = normalizeTitleDedupeKey(track.title);
      if (!key) return;
      const releaseMs = track.releaseDate ? Date.parse(track.releaseDate) : NaN;
      const yearScore = Number.isFinite(releaseMs) ? (releaseMs / msPerYear) * 2.2 : 112;
      const popularityScore = -rankIndex * 0.45;
      const jitter = freshnessJitter > 0 ? (Math.random() - 0.5) * freshnessJitter : 0;
      const score = yearScore + popularityScore + jitter;

      const existing = scored.get(key);
      if (!existing || score > existing.score) {
        scored.set(key, {
          track: mood ? { ...track, mood } : track,
          score,
        });
      }
    });
  }

  return Array.from(scored.values())
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.track);
}

const YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID = 'PL4fGSI1pDJn5ObxTlEPlkkornHXUiKX1z';

export async function fetchLiveViralCharts(mood: MoodCategory = 'Viral TikTok'): Promise<Track[]> {
  const cached = moodChartCache.get(mood);
  if (cached && cached.expiresAt > Date.now() && cached.tracks.length > 0) {
    return cached.tracks;
  }

  let result: Track[] = [];

  if (mood === 'Viral TikTok') {
    // STRICT: Zero Audius, zero RSS/corsproxy. Combine Last.fm Geo Top Tracks ID + YouTube/Piped Top Indonesia & Viral TikTok playlists -> 600x600bb iTunes Square Cover
    const [lastFmRes, pipedChartRes] = await Promise.allSettled([
      fetchLastFmTopTracksIndonesia(20),
      fetchPipedChartPlaylistTracks(
        ['Top 50 Indonesia Viral TikTok', 'Lagu Viral TikTok Indonesia Terbaru'],
        [YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID]
      ),
    ]);

    const lastFmItems = lastFmRes.status === 'fulfilled' ? lastFmRes.value : [];
    const pipedItems = pipedChartRes.status === 'fulfilled' ? pipedChartRes.value : [];

    result = await enrichChartCandidatesWithItunesCovers(
      [...lastFmItems, ...pipedItems],
      mood
    );
  } else if (mood === 'Senang') {
    const rawItems = await fetchPipedChartPlaylistTracks([
      'Pop Indonesia Hits',
      'Lagu Ceria Indonesia Pop',
    ]);
    result = await enrichChartCandidatesWithItunesCovers(rawItems, mood);
  } else if (mood === 'Bersantai') {
    const rawItems = await fetchPipedChartPlaylistTracks([
      'Lagu Santai Indonesia',
      'Playlist Lagu Pop Indo Chill',
    ]);
    result = await enrichChartCandidatesWithItunesCovers(rawItems, mood);
  } else if (mood === 'Jedag-Jedug') {
    const [playlistItemsRes, pipedSearchRes] = await Promise.allSettled([
      fetchPipedChartPlaylistTracks([
        'DJ Viral TikTok Full Bass Terbaru',
        'DJ Remix Viral TikTok Satuan',
      ]),
      searchPiped('dj remix viral tiktok indonesia full bass', 14),
    ]);

    const plItems = playlistItemsRes.status === 'fulfilled' ? playlistItemsRes.value : [];
    const searchItems: RawChartCandidate[] =
      pipedSearchRes.status === 'fulfilled'
        ? pipedSearchRes.value
            .filter((t) => t.duration > 90 && t.duration <= 600)
            .map((t) => {
              const parsed = cleanPlaylistTrackTitleAndArtist(t.title, t.artist);
              return {
                title: parsed.title,
                artist: parsed.artist,
                duration: t.duration,
                videoId: t.pipedVideoId,
                thumbnail: t.artworkUrl,
              };
            })
        : [];

    result = await enrichChartCandidatesWithItunesCovers(
      [...plItems, ...searchItems],
      mood,
      { allowPipedFallback: true, preferredEffect: 'bass_boost' }
    );
  }

  if (result.length > 0) {
    if (result.length < 9) {
      const fallback = filterCleanIndonesianTracks(STARTER_TRACKS_BY_MOOD[mood] || [], 0);
      result = deduplicateTracksByTitle([...result, ...fallback]).slice(0, 15);
    }
    moodChartCache.set(mood, {
      tracks: result,
      expiresAt: Date.now() + CHART_CACHE_TTL_MS,
    });
    return result;
  }

  return deduplicateTracksByTitle(
    filterCleanIndonesianTracks(STARTER_TRACKS_BY_MOOD[mood] || [], 0)
  );
}

export async function fetchExploreEraOrGenre(eraId: HomeEraId): Promise<Track[]> {
  const cached = eraChartCache.get(eraId);
  if (cached && cached.expiresAt > Date.now() && cached.tracks.length > 0) {
    return cached.tracks;
  }

  let tracks: Track[] = [];
  if (eraId === 'terkini_2026') {
    const [lastFmRes, pipedChartRes] = await Promise.allSettled([
      fetchLastFmTopTracksIndonesia(15),
      fetchPipedChartPlaylistTracks(
        ['Top 50 Indonesia Viral TikTok'],
        [YOUTUBE_TOP_100_INDONESIA_PLAYLIST_ID]
      ),
    ]);
    const combinedRaw = [
      ...(lastFmRes.status === 'fulfilled' ? lastFmRes.value : []),
      ...(pipedChartRes.status === 'fulfilled' ? pipedChartRes.value : []),
    ];
    tracks = (await enrichChartCandidatesWithItunesCovers(combinedRaw)).slice(0, 10);
  } else if (eraId === 'pop_indo') {
    const results = await Promise.allSettled([
      searchItunesMetadata('bernadya', 5),
      searchItunesMetadata('mahalini', 5),
      searchItunesMetadata('tulus', 5),
      searchItunesMetadata('juicy luicy', 5),
    ]);
    const lists = results
      .filter((r): r is PromiseFulfilledResult<Track[]> => r.status === 'fulfilled')
      .map((r) => filterCleanIndonesianTracks(r.value, 2016).slice(0, 4));
    tracks = deduplicateTracksByTitle(rankTracksByRecencyAndPopularity(lists)).slice(0, 10);
  } else if (eraId === 'barat_populer') {
    const results = await Promise.allSettled([
      searchItunesMetadata('ed sheeran', 5),
      searchItunesMetadata('coldplay', 5),
      searchItunesMetadata('bruno mars', 5),
      searchItunesMetadata('billie eilish', 5),
    ]);
    const lists = results
      .filter((r): r is PromiseFulfilledResult<Track[]> => r.status === 'fulfilled')
      .map((r) => filterCleanIndonesianTracks(r.value, 2015).slice(0, 4));
    tracks = deduplicateTracksByTitle(lists.flat()).slice(0, 10);
  } else if (eraId === 'nostalgia_90_2000') {
    const results = await Promise.allSettled([
      searchItunesMetadata('sheila on 7', 5),
      searchItunesMetadata('dewa 19', 5),
      searchItunesMetadata('peterpan', 5),
      searchItunesMetadata('simple plan', 4),
      searchItunesMetadata('westlife', 4),
    ]);
    const lists = results
      .filter((r): r is PromiseFulfilledResult<Track[]> => r.status === 'fulfilled')
      .map((r) => filterCleanIndonesianTracks(r.value, 0).slice(0, 3));
    tracks = deduplicateTracksByTitle(lists.flat()).slice(0, 10);
  } else if (eraId === 'dj_remix') {
    const [pipedRes, itunesRes] = await Promise.allSettled([
      searchPiped('dj remix viral tiktok indonesia', 8),
      searchItunesMetadata('dj remix viral', 8),
    ]);
    const p =
      pipedRes.status === 'fulfilled' ? filterCleanIndonesianTracks(pipedRes.value, 0) : [];
    const it =
      itunesRes.status === 'fulfilled' ? filterCleanIndonesianTracks(itunesRes.value, 2018) : [];
    tracks = deduplicateTracksByTitle([...p, ...it]).slice(0, 10);
  }

  if (tracks.length > 0) {
    eraChartCache.set(eraId, {
      tracks,
      expiresAt: Date.now() + CHART_CACHE_TTL_MS,
    });
  }
  return tracks;
}

export async function fetchPersonalizedRecommendations(
  topArtists: string[],
  topGenre: string,
  excludeIds: Set<string>,
  preferredRegion: 'id' | 'global' = 'id'
): Promise<Track[]> {
  const defaultQueries =
    preferredRegion === 'global'
      ? ['Sabrina Carpenter', 'Billie Eilish', 'Ed Sheeran', 'Coldplay']
      : ['Bernadya', 'Tulus', 'Juicy Luicy', 'Sal Priadi'];

  const queries =
    topArtists.length > 0
      ? [
          ...topArtists.slice(0, 5),
          topGenre !== 'Pop & Barat Terpopuler' ? topGenre : '',
        ].filter(Boolean)
      : defaultQueries;

  const settled = await Promise.allSettled(
    queries.map((q) => searchItunesMetadata(q, 6))
  );

  const gathered = settled
    .filter((r): r is PromiseFulfilledResult<Track[]> => r.status === 'fulfilled')
    .flatMap((r) => filterCleanIndonesianTracks(r.value, 2005).slice(0, 4));

  const deduped = deduplicateTracksByTitle(gathered).filter(
    (t) => !excludeIds.has(t.id)
  );
  return deduped.slice(0, 10);
}

/**
 * Filter out any track sharing the same normalized base title as `currentTrack`.
 * Used for Search / Home Auto-DJ Next transitions (never inside user-created playlists).
 */
export function filterOutSameTitleTracks(currentTrack: Track, candidates: Track[]): Track[] {
  const currentKey = normalizeTitleDedupeKey(currentTrack.title);
  return candidates.filter((cand) => {
    if (cand.id === currentTrack.id) return false;
    const candKey = normalizeTitleDedupeKey(cand.title);
    if (!candKey || candKey === currentKey) return false;
    return true;
  });
}

/**
 * Strictly excludes 100% of already-played track IDs AND already-played normalized base titles
 * (plus the currently playing track) to eliminate 2-song loops across Next transitions.
 */
export function filterUnplayedTracks(
  currentTrack: Track,
  candidates: Track[],
  playedTrackIds?: Set<string>,
  playedNormalizedTitles?: Set<string>
): Track[] {
  const currentKey = normalizeTitleDedupeKey(currentTrack.title);
  return candidates.filter((cand) => {
    if (cand.id === currentTrack.id) return false;
    if (playedTrackIds && playedTrackIds.has(cand.id)) return false;
    const candKey = normalizeTitleDedupeKey(cand.title);
    if (!candKey || candKey === currentKey) return false;
    if (playedNormalizedTitles && playedNormalizedTitles.has(candKey)) return false;
    return true;
  });
}

function diversifyVibeOrder(tracks: Track[]): Track[] {
  if (tracks.length <= 2) return tracks;
  const remaining = [...tracks];
  const ordered: Track[] = [];
  let lastArtistKey = '';

  while (remaining.length > 0) {
    let pickIdx = remaining.findIndex(
      (t) => extractPrimaryArtistKey(t.artist) !== lastArtistKey
    );
    if (pickIdx < 0) pickIdx = 0;
    const [picked] = remaining.splice(pickIdx, 1);
    ordered.push(picked);
    lastArtistKey = extractPrimaryArtistKey(picked.artist);
  }
  return ordered;
}

/**
 * Smart Auto-DJ Queue Builder (1 + 4 Mix, up to 15 upcoming unplayed tracks):
 * - For user playlists (`isCustomPlaylist = true`), preserves playlist order faithfully.
 * - For Search / Beranda (`isCustomPlaylist = false`), excludes 100% of played IDs & normalized base titles,
 *   then mixes 1 unplayed track from current/favorite artist + 4 unplayed tracks from varied artists in the same vibe,
 *   repeating up to `maxUpcoming` (15) tracks.
 */
export function buildSmartAutoDjQueue(
  currentTrack: Track,
  rawCandidates: Track[],
  tasteProfile: UserTasteProfile,
  options?: {
    isCustomPlaylist?: boolean;
    playedTrackIds?: Set<string>;
    playedNormalizedTitles?: Set<string>;
    maxUpcoming?: number;
  }
): Track[] {
  if (options?.isCustomPlaylist) {
    return deduplicateTracks([
      currentTrack,
      ...rawCandidates.filter((t) => t.id !== currentTrack.id),
    ]);
  }

  const maxUpcoming = options?.maxUpcoming ?? 15;
  const currentGenre = inferTrackGenreBucket(currentTrack);
  const currentRegion = inferTrackRegion(currentTrack);

  const unplayedCandidates = filterUnplayedTracks(
    currentTrack,
    rawCandidates,
    options?.playedTrackIds,
    options?.playedNormalizedTitles
  );
  const uniqueByTitle = deduplicateTracksByTitle(
    unplayedCandidates.filter((t) => isCleanQualityTrack(t))
  );

  const topFavoriteArtists = new Set(
    Object.entries(tasteProfile.artistScores)
      .filter(([, sc]) => sc > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name)
  );

  const scored = uniqueByTitle.map((cand) => {
    const isSameArtist = artistsOverlap(currentTrack.artist, cand.artist);
    const isFavArtist = splitCleanArtists(cand.artist).some((a) =>
      topFavoriteArtists.has(a)
    );
    const candGenre = inferTrackGenreBucket(cand);
    const candRegion = inferTrackRegion(cand);

    let vibeScore = 0;
    if (candGenre === currentGenre) vibeScore += 32;
    if (candRegion === currentRegion) vibeScore += 18;

    for (const artist of splitCleanArtists(cand.artist)) {
      const aScore = tasteProfile.artistScores[artist] || 0;
      vibeScore += Math.max(-25, Math.min(45, aScore * 1.4));
    }
    const gScore = tasteProfile.genreScores[candGenre] || 0;
    vibeScore += Math.max(-20, Math.min(35, gScore * 0.9));
    vibeScore += Math.min(18, (tasteProfile.regionScores[candRegion] || 0) * 0.25);

    return {
      track: cand,
      isArtistPool: isSameArtist || isFavArtist,
      isSameArtist,
      vibeScore,
    };
  });

  // Partition into 1) current/favorite artist pool and 2) different-artist same-vibe pool
  const artistPool = scored
    .filter((s) => s.isArtistPool)
    .sort((a, b) => {
      if (a.isSameArtist !== b.isSameArtist) return a.isSameArtist ? -1 : 1;
      return b.vibeScore - a.vibeScore;
    })
    .map((s) => s.track);

  const rawVibePool = scored
    .filter((s) => !s.isSameArtist)
    .sort((a, b) => b.vibeScore - a.vibeScore)
    .map((s) => s.track);

  const artistIds = new Set(artistPool.map((t) => t.id));
  const vibePool = diversifyVibeOrder(
    rawVibePool.filter((t) => !artistIds.has(t.id))
  );

  // Interleave strictly: 1 from artistPool + 4 from vibePool per cycle, up to 15 upcoming tracks
  const upcoming: Track[] = [];
  const usedKeys = new Set<string>();
  let aIdx = 0;
  let vIdx = 0;

  const pushIfUnused = (cand: Track | undefined): boolean => {
    if (!cand) return false;
    const key = normalizeTitleDedupeKey(cand.title);
    if (!key || usedKeys.has(key)) return false;
    usedKeys.add(key);
    upcoming.push(cand);
    return true;
  };

  while (upcoming.length < maxUpcoming && (aIdx < artistPool.length || vIdx < vibePool.length)) {
    let addedInCycle = false;

    // 1 track from current/favorite artist
    while (aIdx < artistPool.length && upcoming.length < maxUpcoming) {
      if (pushIfUnused(artistPool[aIdx++])) {
        addedInCycle = true;
        break;
      }
    }

    // 4 tracks from varied artists in the same genre/vibe
    let vibeTaken = 0;
    while (vIdx < vibePool.length && vibeTaken < 4 && upcoming.length < maxUpcoming) {
      if (pushIfUnused(vibePool[vIdx++])) {
        vibeTaken++;
        addedInCycle = true;
      }
    }

    if (!addedInCycle) break;
  }

  return [currentTrack, ...upcoming.slice(0, maxUpcoming)];
}

/**
 * Fetches fresh Smart Auto-DJ candidates from iTunes Indonesia (`country=ID`)
 * matching same artist (different unplayed song title!) + same genre/vibe varied artists (up to 15 tracks).
 */
export async function fetchSmartAutoDjExpansion(
  currentTrack: Track,
  tasteProfile: UserTasteProfile,
  existingQueue: Track[],
  options?: {
    playedTrackIds?: Set<string>;
    playedNormalizedTitles?: Set<string>;
  }
): Promise<Track[]> {
  const primaryArtist = currentTrack.artist
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bx\b/i)[0]
    .trim();
  const genre = inferTrackGenreBucket(currentTrack);
  const region = inferTrackRegion(currentTrack);
  const topTasteArtists = Object.entries(tasteProfile.artistScores)
    .filter(([, sc]) => sc > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);

  const vibeQueries =
    region === 'global'
      ? ['Billie Eilish', 'Sabrina Carpenter', 'Bruno Mars', 'Ed Sheeran']
      : ['Bernadya', 'Juicy Luicy', 'Mahalini', 'Hindia', 'Sal Priadi'];

  const queries = Array.from(
    new Set(
      [
        primaryArtist,
        ...topTasteArtists,
        genre !== 'Barat Populer' ? genre : 'Top Hits Pop',
        ...vibeQueries,
      ].filter((q) => q && q.length >= 2)
    )
  ).slice(0, 6);

  if (queries.length === 0) return [];

  const settled = await Promise.allSettled(
    queries.map((q) => searchItunesMetadata(q, 10))
  );

  const gathered = settled
    .filter((r): r is PromiseFulfilledResult<Track[]> => r.status === 'fulfilled')
    .flatMap((r) => filterCleanIndonesianTracks(r.value, 2005));

  return buildSmartAutoDjQueue(
    currentTrack,
    [...existingQueue, ...gathered],
    tasteProfile,
    {
      isCustomPlaylist: false,
      playedTrackIds: options?.playedTrackIds,
      playedNormalizedTitles: options?.playedNormalizedTitles,
      maxUpcoming: 15,
    }
  );
}

function artistsOverlap(a: string, b: string): boolean {
  const pa = extractPrimaryArtistKey(a);
  const pb = extractPrimaryArtistKey(b);
  if (!pa || !pb) return false;
  return pa === pb || pa.includes(pb) || pb.includes(pa);
}

const NON_ORIGINAL_TAGS = [
  'karaoke',
  'instrumental',
  'tribute',
  'cover by',
  'in the style of',
  'ringtone',
  '8d audio',
  'nightcore',
  'sped up',
  'slowed',
  'reverb',
];

function rankSearchResults(tracks: Track[], rawQuery: string): Track[] {
  const queryNorm = normalizeMatchText(rawQuery);
  const queryWords = queryNorm.split(' ').filter(Boolean);
  const queryHasModifier =
    /\b(remix|dj|live|acoustic|akustik|cover|sped|slowed|reverb|koplo|karaoke|instrumental)\b/i.test(
      rawQuery
    );

  // Deduplicate keeping unique (normalizedTitle + primaryArtist) so same title by different artists stays distinct!
  const byTitleArtist = new Map<string, { track: Track; score: number }>();

  tracks.forEach((track, idx) => {
    const titleNorm = normalizeMatchText(track.title);
    const titleBaseNorm = normalizeMatchText(
      track.title.replace(/\(.*?\)|\[.*?\]/g, ' ')
    );
    const artistKey = extractPrimaryArtistKey(track.artist);
    const dedupeKey = `${titleBaseNorm || titleNorm}::${artistKey}`;

    let score = 0;

    // 1. Query title & artist relevance
    if (titleBaseNorm === queryNorm || titleNorm === queryNorm) {
      score += 130;
    } else if (titleBaseNorm.startsWith(queryNorm) || titleNorm.startsWith(queryNorm)) {
      score += 75;
    } else {
      const hitCount = queryWords.filter(
        (w) => titleNorm.includes(w) || artistKey.includes(w)
      ).length;
      score += hitCount * 22;
    }

    // 2. Popularity priority: iTunes Search API returns catalog matches sorted by popularity in ID
    if (track.source === 'itunes') {
      score += Math.max(10, 60 - idx * 2.5);
    } else if (track.source === 'piped') {
      score += Math.max(0, 28 - idx * 1.8);
    } else {
      score += Math.max(0, 12 - idx * 1.2);
    }

    // 3. Penalize karaoke/tribute/cover/modified versions unless explicitly searched
    const combinedLower = `${track.title} ${track.artist}`.toLowerCase();
    if (!queryHasModifier) {
      if (NON_ORIGINAL_TAGS.some((tag) => combinedLower.includes(tag))) {
        score -= 75;
      }
      if (/\((acoustic|live|demo|edit)\)/i.test(track.title)) {
        score -= 22;
      }
    }

    // 4. Prefer tracks with valid HD artwork
    if (track.artworkUrl && track.artworkUrl.startsWith('https://')) {
      score += 10;
    }

    const existing = byTitleArtist.get(dedupeKey);
    if (!existing || score > existing.score) {
      byTitleArtist.set(dedupeKey, { track, score });
    }
  });

  return Array.from(byTitleArtist.values())
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.track);
}

export async function searchAllCatalogs(term: string): Promise<Track[]> {
  const clean = term.trim();
  if (!clean) return [];

  const [itunesRes, pipedRes, audiusRes] = await Promise.allSettled([
    searchItunesMetadata(clean, 25),
    searchPiped(clean, 12),
    searchAudius(clean, 10),
  ]);

  const itunesTracks = itunesRes.status === 'fulfilled' ? itunesRes.value : [];
  const pipedTracks = pipedRes.status === 'fulfilled' ? pipedRes.value : [];
  const audiusTracks = audiusRes.status === 'fulfilled' ? audiusRes.value : [];

  let combined = deduplicateTracks([...itunesTracks, ...pipedTracks, ...audiusTracks]);

  // Smart Query Expansion if results are few (< 6)
  if (combined.length < 6) {
    const expansionQueries = [`${clean} official audio`, `${clean} remix`, `${clean} song`];
    const expansionResults = await Promise.allSettled(
      expansionQueries.map((eq) => searchPiped(eq, 6))
    );
    for (const res of expansionResults) {
      if (res.status === 'fulfilled' && res.value.length > 0) {
        combined = deduplicateTracks([...combined, ...res.value]);
      }
    }
  }

  // Enrich Piped/Audius tracks ONLY when BOTH title AND artist match an iTunes track (never overwrite iTunes tracks or swap covers across different artists!)
  const enriched = combined.map((t) => {
    if (t.source === 'itunes') return t;
    const tTitleNorm = normalizeTitleDedupeKey(t.title);
    const matchingItunes = itunesTracks.find(
      (it) =>
        it.artworkUrl &&
        normalizeTitleDedupeKey(it.title) === tTitleNorm &&
        artistsOverlap(t.artist, it.artist)
    );
    if (matchingItunes?.artworkUrl) {
      return { ...t, artworkUrl: matchingItunes.artworkUrl };
    }
    return t;
  });

  return rankSearchResults(enriched, clean);
}

function mergeVideoIds(...lists: Array<Array<string | undefined> | undefined>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const list of lists) {
    if (!list) continue;
    for (const id of list) {
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

async function resolveTrackInternal(track: Track): Promise<Track> {
  const query = `${track.title} ${track.artist}`.trim() || track.searchQuery || track.title;
  const collectedUrls: string[] = [];
  const collectedVideoIds: string[] = mergeVideoIds([track.pipedVideoId], track.candidateVideoIds);
  let resolvedDuration = track.duration;

  // 1. Server Full-Track Parallel Race (/api/full-stream finishes in <= 2.5s via Promise.any)
  if (isWebServerOrigin()) {
    try {
      const params = new URLSearchParams({
        q: query,
        title: track.title,
        artist: track.artist,
      });
      if (track.pipedVideoId) {
        params.set('videoId', track.pipedVideoId);
      }
      const res = await fetchWithTimeout(`/api/full-stream?${params.toString()}`, 3200);
      if (res.ok) {
        const json = (await res.json()) as {
          urls?: string[];
          videoIds?: string[];
          duration?: number;
        };
        if (Array.isArray(json.urls)) {
          for (const u of json.urls) {
            if (u && !u.includes('itunes.apple.com') && !collectedUrls.includes(u)) {
              collectedUrls.push(u);
            }
          }
        }
        if (Array.isArray(json.videoIds)) {
          for (const vid of json.videoIds) {
            if (vid && !collectedVideoIds.includes(vid)) {
              collectedVideoIds.push(vid);
            }
          }
        }
        if (typeof json.duration === 'number' && json.duration >= 50) {
          resolvedDuration = json.duration;
        }
      }
    } catch {
      // fall through to client-side race
    }
  }

  // 2. Client-side Piped/Invidious Parallel Race ONLY on native/static origins without /api/full-stream
  if (collectedUrls.length === 0 && !isWebServerOrigin()) {
    if (collectedVideoIds.length === 0) {
      const pipedCandidates = await searchPiped(query, 8);
      const strictPiped = pipedCandidates
        .map((cand) => {
          const base = scoreStrictTrackMatch(track.title, track.artist, cand.title, cand.artist);
          return {
            cand,
            score:
              base >= 0
                ? base + scoreAudioSourceAffinity(cand.title, cand.artist, track.title)
                : -1,
          };
        })
        .filter((entry) => entry.score >= 0 && entry.cand.pipedVideoId)
        .sort((a, b) => b.score - a.score);

      for (const entry of strictPiped.slice(0, 4)) {
        const vid = entry.cand.pipedVideoId;
        if (vid && !collectedVideoIds.includes(vid)) {
          collectedVideoIds.push(vid);
        }
        if (entry.cand.duration >= 50 && !resolvedDuration) {
          resolvedDuration = entry.cand.duration;
        }
      }
    }

    if (collectedVideoIds.length > 0) {
      try {
        const fastestStreams = await Promise.any(
          collectedVideoIds.slice(0, 2).map(async (vid) => {
            const list = await resolvePipedStream(vid);
            if (list.length === 0) throw new Error('No stream');
            return list;
          })
        );
        for (const u of fastestStreams) {
          if (u && !collectedUrls.includes(u)) collectedUrls.push(u);
        }
      } catch {
        // fall through to Audius / YouTube videoId fallback
      }
    }
  }

  // 3. Client-side Audius Full-Track fallback (>= 60s, strict Title + Artist validation)
  if (collectedUrls.length === 0 && collectedVideoIds.length === 0) {
    const audiusMatches = await searchAudius(query, 8);
    const strictAudius = audiusMatches
      .map((cand) => ({
        cand,
        score: scoreStrictTrackMatch(track.title, track.artist, cand.title, cand.artist),
      }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of strictAudius.slice(0, 2)) {
      if (entry.cand.streamUrl && !collectedUrls.includes(entry.cand.streamUrl)) {
        collectedUrls.push(entry.cand.streamUrl);
      }
      if (entry.cand.duration >= 60 && !resolvedDuration) {
        resolvedDuration = entry.cand.duration;
      }
    }
  }

  const keyByTitle = getTrackCacheKey(track);
  if (collectedUrls.length > 0 || collectedVideoIds.length > 0) {
    const entry: CachedStreamEntry = {
      streamUrl: collectedUrls[0] || '',
      fallbackUrls: collectedUrls.slice(1),
      candidateVideoIds: collectedVideoIds,
      artworkUrl: track.artworkUrl,
      duration: resolvedDuration,
    };
    setStreamCache(track.id, entry);
    setStreamCache(keyByTitle, entry);
    return {
      ...track,
      streamUrl: entry.streamUrl,
      fallbackUrls: entry.fallbackUrls,
      candidateVideoIds: collectedVideoIds,
      duration: resolvedDuration || track.duration,
    };
  }

  return track;
}

export function hasCachedStream(track: Pick<Track, 'id' | 'title' | 'artist' | 'source' | 'streamUrl'>): boolean {
  if (track.source === 'local') return true;
  if (track.streamUrl && !track.streamUrl.includes('itunes.apple.com') && track.source === 'audius') {
    return true;
  }
  const keyByTitle = getTrackCacheKey(track);
  return streamCache.has(track.id) || streamCache.has(keyByTitle);
}

export async function resolveTrackPlayable(
  track: Track,
  signal?: AbortSignal
): Promise<Track> {
  if (track.source === 'local') return track;
  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  // Already a full-track Audius track with direct stream URL
  if (track.streamUrl && !track.streamUrl.includes('itunes.apple.com') && track.source === 'audius') {
    return track;
  }

  const keyByTitle = getTrackCacheKey(track);
  const cached = streamCache.get(track.id) || streamCache.get(keyByTitle);
  if (cached) {
    return {
      ...track,
      streamUrl: cached.streamUrl,
      fallbackUrls: cached.fallbackUrls,
      candidateVideoIds: mergeVideoIds(
        [track.pipedVideoId],
        track.candidateVideoIds,
        cached.candidateVideoIds
      ),
      artworkUrl: track.artworkUrl || cached.artworkUrl || '',
      duration: cached.duration || track.duration,
    };
  }

  // Share in-flight pre-fetch/resolution promise so user clicks join it immediately!
  let sharedPromise = inFlightResolutions.get(track.id) || inFlightResolutions.get(keyByTitle);
  if (!sharedPromise) {
    sharedPromise = resolveTrackInternal(track).finally(() => {
      inFlightResolutions.delete(track.id);
      inFlightResolutions.delete(keyByTitle);
    });
    inFlightResolutions.set(track.id, sharedPromise);
    inFlightResolutions.set(keyByTitle, sharedPromise);
  }

  if (!signal) {
    return sharedPromise;
  }

  return await new Promise<Track>((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', onAbort, { once: true });
    sharedPromise.then(
      (res) => {
        signal.removeEventListener('abort', onAbort);
        resolve(res);
      },
      (err) => {
        signal.removeEventListener('abort', onAbort);
        reject(err);
      }
    );
  });
}

let prefetchJobSeq = 0;

export function prefetchTracksInBackground(tracks: Track[]): void {
  const jobSeq = ++prefetchJobSeq;
  const targets = tracks.filter((t) => !hasCachedStream(t)).slice(0, 4);
  if (targets.length === 0) return;

  // Background queue: resolve 1st (Next Track) immediately, then remaining up to 3 gently (2 concurrent)
  void (async () => {
    const [first, ...rest] = targets;
    if (first && jobSeq === prefetchJobSeq) {
      await resolveTrackPlayable(first).catch(() => {});
    }
    const queue = [...rest];
    const workers = Array.from({ length: 2 }, async () => {
      while (queue.length > 0 && jobSeq === prefetchJobSeq) {
        const next = queue.shift();
        if (next && !hasCachedStream(next)) {
          await resolveTrackPlayable(next).catch(() => {});
        }
      }
    });
    await Promise.allSettled(workers);
  })();
}

export async function hydrateTrackArtworks(tracks: Track[]): Promise<Track[]> {
  const updated = await Promise.all(
    tracks.map(async (track) => {
      if (track.artworkUrl && track.artworkUrl.startsWith('https://')) {
        return track;
      }
      const matches = await searchItunesMetadata(
        track.searchQuery || `${track.title} ${track.artist}`,
        1
      );
      if (matches[0]?.artworkUrl) {
        return {
          ...track,
          artworkUrl: matches[0].artworkUrl,
          duration: track.duration || matches[0].duration,
        };
      }
      return track;
    })
  );
  return updated;
}
