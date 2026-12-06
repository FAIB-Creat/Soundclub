import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseDurationLabel, upgradeItunesArtwork } from './src/utils/musicHelpers';
import {
  buildStudioStreamSearchQueries,
  scoreStrictTrackMatch,
  selectStudioAudioCandidates,
} from './src/utils/trackMatching';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const ALLOWED_AUDIO_HOST_SUFFIXES = [
  '.googlevideo.com',
  '.piped.video',
  '.piped.yt',
  '.kavin.rocks',
  '.tokhmi.xyz',
  '.moomoo.me',
  '.private.coffee',
  '.adminforge.de',
  '.fdn.fr',
  '.puffyan.us',
  '.nadeko.net',
  '.nerdvpn.de',
  '.yewtu.be',
  '.perennialte.ch',
  '.chocolatemoo53.com',
  '.tiekoetter.com',
  '.ggpht.com',
  '.googleusercontent.com',
];

function isAllowedExternalAudioUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.endsWith('.local')
    ) {
      return null;
    }
    const allowed = ALLOWED_AUDIO_HOST_SUFFIXES.some(
      (suffix) => host === suffix.slice(1) || host.endsWith(suffix)
    );
    return allowed ? parsed : null;
  } catch {
    return null;
  }
}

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
  'https://yewtu.be',
  'https://invidious.perennialte.ch',
];

const RACE_TIMEOUT_MS = 2500;

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = RACE_TIMEOUT_MS,
  extraHeaders?: Record<string, string>
): Promise<T | null> {
  try {
    const signal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(timeoutMs)
        : (() => {
            const c = new AbortController();
            setTimeout(() => c.abort(), timeoutMs);
            return c.signal;
          })();
    const res = await fetch(url, {
      signal,
      headers: { 'User-Agent': 'Soundclub/1.0', ...(extraHeaders || {}) },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchPipedFast<T>(endpoint: string): Promise<T | null> {
  try {
    return await Promise.any(
      PIPED_INSTANCES.map(async (base) => {
        const res = await fetchJsonWithTimeout<T>(`${base}${endpoint}`, RACE_TIMEOUT_MS);
        if (!res) throw new Error('Piped unavailable');
        return res;
      })
    );
  } catch {
    return null;
  }
}

interface ParsedPlaylistTrack {
  videoId: string;
  title: string;
  artist: string;
  duration: number;
  thumbnail: string;
}

const playlistTrackCache = new Map<
  string,
  { name: string; items: ParsedPlaylistTrack[]; expiresAt: number }
>();

function extractYoutubePlaylistId(rawUrlOrId: string): string {
  const trimmed = rawUrlOrId.trim();
  const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]{8,64})/);
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{8,64}$/.test(trimmed)) return trimmed;
  return '';
}

function parseYouTubeDurationText(text: string): number {
  const clean = text.replace(/\./g, ':').trim();
  if (!clean) return 0;
  return parseDurationLabel(clean);
}

async function fetchYouTubePlaylistTracksDirect(
  playlistId: string
): Promise<{ name: string; items: ParsedPlaylistTrack[] }> {
  try {
    const signal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(4500)
        : (() => {
            const c = new AbortController();
            setTimeout(() => c.abort(), 4500);
            return c.signal;
          })();
    const res = await fetch(
      `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`,
      {
        signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        },
      }
    );
    if (!res.ok) return { name: '', items: [] };
    const html = await res.text();
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx < 0) return { name: '', items: [] };
    const jsonStart = startIdx + marker.length;
    const endIdx = html.indexOf(';</script>', jsonStart);
    if (endIdx < 0) return { name: '', items: [] };

    const data = JSON.parse(html.slice(jsonStart, endIdx)) as Record<string, unknown>;
    const playlistName =
      ((data as { metadata?: { playlistMetadataRenderer?: { title?: string } } })?.metadata
        ?.playlistMetadataRenderer?.title || '').trim();

    const tabs =
      (
        data as {
          contents?: {
            twoColumnBrowseResultsRenderer?: {
              tabs?: Array<{
                tabRenderer?: {
                  content?: {
                    sectionListRenderer?: {
                      contents?: Array<{
                        itemSectionRenderer?: {
                          contents?: Array<Record<string, unknown>>;
                        };
                      }>;
                    };
                  };
                };
              }>;
            };
          };
        }
      )?.contents?.twoColumnBrowseResultsRenderer?.tabs || [];

    const sectionContents =
      tabs[0]?.tabRenderer?.content?.sectionListRenderer?.contents?.[0]?.itemSectionRenderer
        ?.contents || [];

    const items: ParsedPlaylistTrack[] = [];

    const pushItem = (rawList: Array<Record<string, unknown>>) => {
      for (const entry of rawList) {
        const lockup = entry.lockupViewModel as
          | {
              contentId?: string;
              metadata?: {
                lockupMetadataViewModel?: {
                  title?: { content?: string };
                  metadata?: {
                    contentMetadataViewModel?: {
                      metadataRows?: Array<{
                        metadataParts?: Array<{ text?: { content?: string } }>;
                      }>;
                    };
                  };
                };
              };
              contentImage?: {
                thumbnailViewModel?: {
                  overlays?: Array<{
                    thumbnailBottomOverlayViewModel?: {
                      badges?: Array<{ thumbnailBadgeViewModel?: { text?: string } }>;
                    };
                  }>;
                };
              };
            }
          | undefined;

        if (lockup?.contentId) {
          const title = (lockup.metadata?.lockupMetadataViewModel?.title?.content || '').trim();
          const artist = (
            lockup.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel
              ?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content || 'YouTube Music'
          ).trim();
          const durText =
            lockup.contentImage?.thumbnailViewModel?.overlays?.[0]
              ?.thumbnailBottomOverlayViewModel?.badges?.[0]?.thumbnailBadgeViewModel?.text || '';
          const duration = parseYouTubeDurationText(durText);
          if (title && /^[a-zA-Z0-9_-]{6,20}$/.test(lockup.contentId)) {
            items.push({
              videoId: lockup.contentId,
              title,
              artist,
              duration,
              thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(lockup.contentId)}/hqdefault.jpg`,
            });
          }
          continue;
        }

        const pv = entry.playlistVideoRenderer as
          | {
              videoId?: string;
              title?: { runs?: Array<{ text?: string }> };
              shortBylineText?: { runs?: Array<{ text?: string }> };
              lengthSeconds?: string;
              lengthText?: { simpleText?: string };
            }
          | undefined;
        if (pv?.videoId) {
          const title = (pv.title?.runs || []).map((r) => r.text || '').join('').trim();
          const artist = (pv.shortBylineText?.runs || [])
            .map((r) => r.text || '')
            .join('')
            .trim();
          const duration = pv.lengthSeconds
            ? Number(pv.lengthSeconds) || 0
            : parseYouTubeDurationText(pv.lengthText?.simpleText || '');
          if (title) {
            items.push({
              videoId: pv.videoId,
              title,
              artist: artist || 'YouTube Music',
              duration,
              thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(pv.videoId)}/hqdefault.jpg`,
            });
          }
          continue;
        }

        const pvl = entry.playlistVideoListRenderer as
          | { contents?: Array<Record<string, unknown>> }
          | undefined;
        if (Array.isArray(pvl?.contents)) {
          pushItem(pvl.contents);
        }
      }
    };

    pushItem(sectionContents);
    return { name: playlistName, items: items.slice(0, 35) };
  } catch {
    return { name: '', items: [] };
  }
}

async function fetchInvidiousSearchFast(query: string): Promise<
  Array<{ title?: string; author?: string; videoId?: string; lengthSeconds?: number }>
> {
  try {
    return await Promise.any(
      INVIDIOUS_INSTANCES.map(async (base) => {
        const res = await fetchJsonWithTimeout<
          Array<{ title?: string; author?: string; videoId?: string; lengthSeconds?: number }>
        >(`${base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`, RACE_TIMEOUT_MS);
        if (!Array.isArray(res) || res.length === 0) throw new Error('Invidious unavailable');
        return res;
      })
    );
  } catch {
    return [];
  }
}

interface YouTubeSearchCandidate {
  videoId: string;
  title: string;
  author: string;
  duration: number;
}

async function fetchYouTubeSearchCandidates(query: string): Promise<YouTubeSearchCandidate[]> {
  try {
    const signal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(RACE_TIMEOUT_MS)
        : (() => {
            const c = new AbortController();
            setTimeout(() => c.abort(), RACE_TIMEOUT_MS);
            return c.signal;
          })();
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en&gl=ID`,
      {
        signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        },
      }
    );
    if (!res.ok) return [];
    const html = await res.text();
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx < 0) return [];
    const jsonStart = startIdx + marker.length;
    const endIdx = html.indexOf(';</script>', jsonStart);
    if (endIdx < 0) return [];

    const data = JSON.parse(html.slice(jsonStart, endIdx)) as {
      contents?: {
        twoColumnSearchResultsRenderer?: {
          primaryContents?: {
            sectionListRenderer?: {
              contents?: Array<{
                itemSectionRenderer?: {
                  contents?: Array<{
                    videoRenderer?: {
                      videoId?: string;
                      title?: { runs?: Array<{ text?: string }> };
                      ownerText?: { runs?: Array<{ text?: string }> };
                      longBylineText?: { runs?: Array<{ text?: string }> };
                      lengthText?: { simpleText?: string };
                    };
                  }>;
                };
              }>;
            };
          };
        };
      };
    };

    const sections =
      data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
        ?.contents || [];
    const results: YouTubeSearchCandidate[] = [];

    for (const section of sections) {
      const items = section.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const vr = item.videoRenderer;
        if (!vr?.videoId) continue;
        const title = (vr.title?.runs || []).map((r) => r.text || '').join('').trim();
        const author =
          (vr.ownerText?.runs || []).map((r) => r.text || '').join('').trim() ||
          (vr.longBylineText?.runs || []).map((r) => r.text || '').join('').trim();
        const duration = vr.lengthText?.simpleText
          ? parseDurationLabel(vr.lengthText.simpleText)
          : 0;
        if (title) {
          results.push({ videoId: vr.videoId, title, author, duration });
        }
        if (results.length >= 16) break;
      }
      if (results.length >= 16) break;
    }

    return results;
  } catch {
    return [];
  }
}

const MAX_SERVER_STREAM_CACHE = 120;
const resolvedStreamCache = new Map<
  string,
  { urls: string[]; videoIds: string[]; duration: number; expiresAt: number }
>();

function setServerStreamCache(
  key: string,
  value: { urls: string[]; videoIds: string[]; duration: number; expiresAt: number }
): void {
  if (resolvedStreamCache.has(key)) resolvedStreamCache.delete(key);
  resolvedStreamCache.set(key, value);
  if (resolvedStreamCache.size > MAX_SERVER_STREAM_CACHE) {
    const oldest = resolvedStreamCache.keys().next().value;
    if (oldest !== undefined) resolvedStreamCache.delete(oldest);
  }
}

async function resolveFullAudioStreams(
  query: string,
  titleHint: string,
  artistHint: string,
  videoIdHint?: string,
  durationHint = 0
): Promise<{ urls: string[]; videoIds: string[]; duration: number }> {
  const expectedTitle = (titleHint || query).trim();
  const expectedArtist = artistHint.trim();
  const cacheKey = `${Math.round(durationHint)}::${expectedTitle.toLowerCase()}::${expectedArtist.toLowerCase()}::${query
    .toLowerCase()
    .trim()}`;
  const cached = resolvedStreamCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { urls: cached.urls, videoIds: cached.videoIds, duration: cached.duration };
  }

  const urls: string[] = [];
  const candidateVideoIds: string[] = [];
  let duration = 0;

  const filterAndRankCandidates = (
    rawItems: Array<{ vid: string; title: string; uploader: string; rawDuration: number }>
  ): Array<{ videoId: string; duration: number; score: number }> =>
    selectStudioAudioCandidates(rawItems, expectedTitle, expectedArtist, durationHint);

  const studioQueries = buildStudioStreamSearchQueries(expectedTitle, expectedArtist);
  const topicQuery = studioQueries[0] || query;
  const officialAudioQuery = studioQueries[1] || topicQuery;

  // 1. Zero-Wait Parallel Studio Search Race ("${artist} - ${title} Topic" & "${title} ${artist} Official Audio")
  if (query || studioQueries.length > 0) {
    try {
      const winner = await Promise.any([
        ...PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            items?: Array<{ url?: string; title?: string; uploaderName?: string; duration?: number }>;
          }>(`${base}/search?q=${encodeURIComponent(topicQuery)}&filter=music_songs`, RACE_TIMEOUT_MS);
          const raw = (data?.items || [])
            .map((item) => {
              const m = item.url?.match(/[?&]v=([^&]+)/) || item.url?.match(/\/watch\/([^/?]+)/);
              return m && item.title
                ? {
                    vid: m[1],
                    title: item.title,
                    uploader: item.uploaderName || '',
                    rawDuration: item.duration || 0,
                  }
                : null;
            })
            .filter((x): x is NonNullable<typeof x> => x !== null);
          const ranked = filterAndRankCandidates(raw);
          if (ranked.length === 0) throw new Error('No Piped studio match');
          return ranked;
        }),
        ...INVIDIOUS_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<
            Array<{ title?: string; author?: string; videoId?: string; lengthSeconds?: number }>
          >(`${base}/api/v1/search?q=${encodeURIComponent(officialAudioQuery)}&type=video`, RACE_TIMEOUT_MS);
          const raw = (Array.isArray(data) ? data : [])
            .filter((item) => item.videoId && item.title)
            .map((item) => ({
              vid: item.videoId as string,
              title: item.title as string,
              uploader: item.author || '',
              rawDuration: item.lengthSeconds || 0,
            }));
          const ranked = filterAndRankCandidates(raw);
          if (ranked.length === 0) throw new Error('No Invidious studio match');
          return ranked;
        }),
        (async () => {
          const [topicYt, audioYt] = await Promise.all([
            fetchYouTubeSearchCandidates(topicQuery),
            officialAudioQuery !== topicQuery
              ? fetchYouTubeSearchCandidates(officialAudioQuery)
              : Promise.resolve([]),
          ]);
          const merged = [...topicYt, ...audioYt];
          const ranked = filterAndRankCandidates(
            merged.map((item) => ({
              vid: item.videoId,
              title: item.title,
              uploader: item.author,
              rawDuration: item.duration,
            }))
          );
          if (ranked.length === 0) throw new Error('No YT studio match');
          return ranked;
        })(),
      ]);

      for (const cand of winner) {
        if (!candidateVideoIds.includes(cand.videoId)) {
          candidateVideoIds.push(cand.videoId);
        }
        if (!duration && cand.duration > 0) {
          duration = cand.duration;
        }
        if (candidateVideoIds.length >= 6) break;
      }
    } catch {
      // All studio search sources timed out or had no strict studio match
    }
  }

  if (candidateVideoIds.length === 0 && videoIdHint && !expectedArtist) {
    candidateVideoIds.push(videoIdHint);
  }

  // 2. Priority 1: Single Parallel Stream Race across ALL Piped & Invidious instances (max 2.5s)
  const targetVids = candidateVideoIds.slice(0, 2);
  if (targetVids.length > 0) {
    try {
      const streamTasks = targetVids.flatMap((vid) => [
        ...PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            duration?: number;
            audioStreams?: Array<{ url?: string; bitrate?: number }>;
          }>(`${base}/streams/${encodeURIComponent(vid)}`, RACE_TIMEOUT_MS);
          const list = (data?.audioStreams || [])
            .filter((s) => typeof s.url === 'string' && s.url.startsWith('https://'))
            .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
          if (list.length === 0) throw new Error('No piped streams');
          return {
            urls: list.slice(0, 3).map((s) => s.url as string),
            duration: typeof data?.duration === 'number' ? Math.round(data.duration) : duration,
          };
        }),
        ...INVIDIOUS_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            lengthSeconds?: number;
            adaptiveFormats?: Array<{ url?: string; type?: string; bitrate?: string }>;
          }>(`${base}/api/v1/videos/${encodeURIComponent(vid)}`, RACE_TIMEOUT_MS);
          const list = (data?.adaptiveFormats || [])
            .filter(
              (f) =>
                typeof f.url === 'string' &&
                f.url.startsWith('https://') &&
                typeof f.type === 'string' &&
                f.type.startsWith('audio/')
            )
            .sort((a, b) => Number(b.bitrate || 0) - Number(a.bitrate || 0));
          if (list.length === 0) throw new Error('No invidious streams');
          return {
            urls: list.slice(0, 3).map((f) => f.url as string),
            duration:
              typeof data?.lengthSeconds === 'number' ? Math.round(data.lengthSeconds) : duration,
          };
        }),
      ]);

      const streamRes = await Promise.any(streamTasks);
      if (streamRes.urls.length > 0) {
        urls.push(...streamRes.urls);
        if (streamRes.duration > 0) duration = streamRes.duration;
      }
    } catch {
      // Return candidateVideoIds for instant YouTube IFrame fallback
    }
  }

  if (urls.length > 0 || candidateVideoIds.length > 0) {
    setServerStreamCache(cacheKey, {
      urls,
      videoIds: candidateVideoIds,
      duration,
      expiresAt: Date.now() + 1000 * 60 * 20,
    });
  }

  return { urls, videoIds: candidateVideoIds, duration };
}

const CHART_SOURCE_TIMEOUT_MS = 3000;
const SERVER_CHART_CACHE_TTL_MS = 15 * 60 * 1000;

interface ServerChartItem {
  title: string;
  artist: string;
  duration: number;
  videoId?: string;
  thumbnail?: string;
  rank: number;
  listeners?: number;
  releaseDate?: string;
}

const serverChartCache = new Map<
  string,
  { items: ServerChartItem[]; expiresAt: number }
>();

function getCachedServerChart(key: string): ServerChartItem[] | null {
  const cached = serverChartCache.get(key);
  if (cached && cached.expiresAt > Date.now() && cached.items.length > 0) {
    return cached.items;
  }
  return null;
}

function setCachedServerChart(key: string, items: ServerChartItem[]): void {
  if (items.length === 0) return;
  serverChartCache.set(key, {
    items,
    expiresAt: Date.now() + SERVER_CHART_CACHE_TTL_MS,
  });
}

function extractVideoIdFromPathOrUrl(rawUrl?: string): string {
  if (!rawUrl) return '';
  const m = rawUrl.match(/[?&]v=([^&]+)/) || rawUrl.match(/\/watch\/([^/?]+)/);
  return m?.[1] || '';
}

const VIRAL_TIKTOK_CACHE_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours server cache
const VIRAL_SOURCE_TIMEOUT_MS = 3500;

interface ViralRawCandidate {
  sourceKey: 'shazam_id' | 'shazam_world' | 'apple_id_rss' | 'apple_id_most_played' | 'deezer_global' | 'deezer_viral' | 'youtube_id';
  title: string;
  artist: string;
  duration: number;
  rank: number;
  artworkUrl?: string;
  releaseDate?: string;
  videoId?: string;
}

interface ViralTikTokTrackResponse {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string;
  streamUrl: string;
  searchQuery: string;
  source: 'itunes';
  duration: number;
  mood: 'Viral TikTok';
  genre?: string;
  releaseDate?: string;
  pipedVideoId?: string;
}

const VIRAL_SPAM_BLOCK_RE =
  /\b(cover|karaoke|tribute|instrumental|ringtone|8-bit|8\s*bit|parodi|parody|compilation|kompilasi|kumpulan\s*lagu|1\s*jam|nonstop|megamix|mixtape|medley|podcast|reaction|tutorial|fancam|in\s+the\s+style\s+of|prankstar|flower\s+in\s+a\s+hurri|giii\s+rip|angel\s+bite|puting\s+beliung|seruni\s+vela|akustik\s+minimal|dj\s+kane|audius)\b/i;

function cleanViralTitleAndArtist(rawTitle: string, rawArtist: string): { title: string; artist: string } {
  let title = rawTitle
    .replace(/\s*\((official\s*(music\s*)?video|official\s*audio|official\s*lyric\s*video|lyric\s*video|lyrics?|lirik|mv|visualizer|hd|hq|audio)\)/gi, '')
    .replace(/\s*\[(official\s*(music\s*)?video|official\s*audio|official\s*lyric\s*video|lyric\s*video|lyrics?|lirik|mv|visualizer|hd|hq|audio)\]/gi, '')
    .replace(/\s*\|\s*.*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let artist = rawArtist
    .replace(/\s*-\s*topic$/i, '')
    .replace(/\s+official$/i, '')
    .replace(/VEVO$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Split "Artist - Title" when rawTitle includes artist prefix (common on YouTube feeds)
  const dashSplit = title.match(/^([^-–—]{2,48})\s[-–—]\s(.{2,100})$/);
  if (dashSplit) {
    const left = dashSplit[1].trim();
    const right = dashSplit[2].trim();
    if (
      !artist ||
      artist.toLowerCase() === 'youtube music' ||
      left.toLowerCase().includes(artist.toLowerCase()) ||
      artist.toLowerCase().includes(left.toLowerCase())
    ) {
      artist = left;
      title = right;
    }
  }

  return { title, artist };
}

function normalizeViralConsensusKey(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s*[-–—]\s*(single|ep|remix|live|acoustic|akustik|sped up|slowed).*$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return base || title.toLowerCase().trim();
}

function parseShazamChartItems(
  rawJson: unknown,
  sourceKey: 'shazam_id' | 'shazam_world'
): ViralRawCandidate[] {
  if (!rawJson || typeof rawJson !== 'object') return [];
  const root = rawJson as Record<string, unknown>;
  const list = Array.isArray(rawJson)
    ? rawJson
    : Array.isArray(root.chart)
      ? root.chart
      : Array.isArray(root.tracks)
        ? root.tracks
        : Array.isArray(root.data)
          ? root.data
          : [];

  const out: ViralRawCandidate[] = [];
  list.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') return;
    const item = entry as Record<string, unknown>;
    const heading =
      item.heading && typeof item.heading === 'object'
        ? (item.heading as Record<string, unknown>)
        : null;
    const attrs =
      item.attributes && typeof item.attributes === 'object'
        ? (item.attributes as Record<string, unknown>)
        : null;
    const images =
      item.images && typeof item.images === 'object'
        ? (item.images as Record<string, unknown>)
        : null;

    const rawTitle =
      (typeof heading?.title === 'string' && heading.title) ||
      (typeof item.title === 'string' && item.title) ||
      (typeof attrs?.name === 'string' && attrs.name) ||
      '';
    const rawArtist =
      (typeof heading?.subtitle === 'string' && heading.subtitle) ||
      (typeof item.subtitle === 'string' && item.subtitle) ||
      (typeof attrs?.artistName === 'string' && attrs.artistName) ||
      '';
    if (!rawTitle || !rawArtist) return;

    const cleaned = cleanViralTitleAndArtist(rawTitle, rawArtist);
    if (!cleaned.title || !cleaned.artist) return;

    let artworkUrl = '';
    if (typeof images?.coverart === 'string') artworkUrl = images.coverart;
    else if (typeof images?.default === 'string') artworkUrl = images.default;

    out.push({
      sourceKey,
      title: cleaned.title,
      artist: cleaned.artist,
      duration: 0,
      rank: idx + 1,
      artworkUrl: artworkUrl.startsWith('https://') ? artworkUrl : undefined,
    });
  });
  return out;
}

let viralTikTokCache: {
  tracks: ViralTikTokTrackResponse[];
  updatedAt: number;
  expiresAt: number;
} | null = null;
let inFlightViralTikTok: Promise<{
  tracks: ViralTikTokTrackResponse[];
  updatedAt: number;
  expiresAt: number;
}> | null = null;

async function fetchLiveViralTikTokAggregated(): Promise<{
  tracks: ViralTikTokTrackResponse[];
  updatedAt: number;
  expiresAt: number;
}> {
  const shazamHeaders = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    Accept: 'application/json',
  };

  const [
    shazamIdRes,
    shazamWorldRes,
    appleRssRes,
    appleMostPlayedRes,
    deezerChartRes,
    deezerViralRes,
    ytIdRes,
  ] = await Promise.allSettled([
    fetchJsonWithTimeout<unknown>(
      'https://www.shazam.com/services/charts/locations/country/id/tracks',
      VIRAL_SOURCE_TIMEOUT_MS,
      shazamHeaders
    ),
    fetchJsonWithTimeout<unknown>(
      'https://www.shazam.com/services/charts/world/tracks',
      VIRAL_SOURCE_TIMEOUT_MS,
      shazamHeaders
    ),
    fetchJsonWithTimeout<{
      feed?: {
        entry?: Array<{
          ['im:name']?: { label?: string };
          ['im:artist']?: { label?: string };
          ['im:image']?: Array<{ label?: string }>;
          ['im:releaseDate']?: { label?: string };
        }>;
      };
    }>('https://itunes.apple.com/id/rss/topsongs/limit=35/json', VIRAL_SOURCE_TIMEOUT_MS),
    fetchJsonWithTimeout<{
      feed?: {
        results?: Array<{
          id?: string;
          name?: string;
          artistName?: string;
          artworkUrl100?: string;
          releaseDate?: string;
        }>;
      };
    }>(
      'https://rss.marketingtools.apple.com/api/v2/id/music/most-played/35/songs.json',
      VIRAL_SOURCE_TIMEOUT_MS
    ),
    fetchJsonWithTimeout<{
      data?: Array<{
        title?: string;
        duration?: number;
        position?: number;
        artist?: { name?: string };
        album?: { cover_xl?: string; cover_big?: string };
      }>;
    }>('https://api.deezer.com/chart/0/tracks?limit=35', VIRAL_SOURCE_TIMEOUT_MS),
    fetchJsonWithTimeout<{
      data?: Array<{
        title?: string;
        duration?: number;
        artist?: { name?: string };
        album?: { cover_xl?: string; cover_big?: string };
      }>;
    }>('https://api.deezer.com/playlist/1111142221/tracks?limit=30', VIRAL_SOURCE_TIMEOUT_MS),
    fetchYouTubePlaylistTracksDirect('PL4fGSI1pDJn5ObxTlEPlkkornHXUiKX1z'),
  ]);

  const rawCandidates: ViralRawCandidate[] = [];

  if (shazamIdRes.status === 'fulfilled' && shazamIdRes.value) {
    rawCandidates.push(...parseShazamChartItems(shazamIdRes.value, 'shazam_id'));
  }
  if (shazamWorldRes.status === 'fulfilled' && shazamWorldRes.value) {
    rawCandidates.push(...parseShazamChartItems(shazamWorldRes.value, 'shazam_world'));
  }

  if (appleRssRes.status === 'fulfilled') {
    const entries = Array.isArray(appleRssRes.value?.feed?.entry)
      ? appleRssRes.value.feed.entry
      : [];
    entries.forEach((entry, idx) => {
      const rawTitle = entry['im:name']?.label?.trim() || '';
      const rawArtist = entry['im:artist']?.label?.trim() || '';
      if (!rawTitle || !rawArtist) return;
      const cleaned = cleanViralTitleAndArtist(rawTitle, rawArtist);
      const imgs = Array.isArray(entry['im:image']) ? entry['im:image'] : [];
      const rawThumb = imgs[imgs.length - 1]?.label || '';
      rawCandidates.push({
        sourceKey: 'apple_id_rss',
        title: cleaned.title,
        artist: cleaned.artist,
        duration: 0,
        rank: idx + 1,
        artworkUrl: rawThumb ? upgradeItunesArtwork(rawThumb) : undefined,
        releaseDate: entry['im:releaseDate']?.label,
      });
    });
  }

  if (appleMostPlayedRes.status === 'fulfilled') {
    const results = Array.isArray(appleMostPlayedRes.value?.feed?.results)
      ? appleMostPlayedRes.value.feed.results
      : [];
    results.forEach((entry, idx) => {
      const rawTitle = entry.name?.trim() || '';
      const rawArtist = entry.artistName?.trim() || '';
      if (!rawTitle || !rawArtist) return;
      const cleaned = cleanViralTitleAndArtist(rawTitle, rawArtist);
      rawCandidates.push({
        sourceKey: 'apple_id_most_played',
        title: cleaned.title,
        artist: cleaned.artist,
        duration: 0,
        rank: idx + 1,
        artworkUrl: entry.artworkUrl100 ? upgradeItunesArtwork(entry.artworkUrl100) : undefined,
        releaseDate: entry.releaseDate,
      });
    });
  }

  if (deezerChartRes.status === 'fulfilled') {
    const items = Array.isArray(deezerChartRes.value?.data) ? deezerChartRes.value.data : [];
    items.forEach((it, idx) => {
      const rawTitle = it.title?.trim() || '';
      const rawArtist = it.artist?.name?.trim() || '';
      const dur = typeof it.duration === 'number' ? Math.round(it.duration) : 0;
      if (!rawTitle || !rawArtist) return;
      if (dur > 0 && dur <= 90) return;
      const cleaned = cleanViralTitleAndArtist(rawTitle, rawArtist);
      const cover = it.album?.cover_xl || it.album?.cover_big || '';
      rawCandidates.push({
        sourceKey: 'deezer_global',
        title: cleaned.title,
        artist: cleaned.artist,
        duration: dur,
        rank: typeof it.position === 'number' && it.position > 0 ? it.position : idx + 1,
        artworkUrl: cover.startsWith('https://') ? cover : undefined,
      });
    });
  }

  if (deezerViralRes.status === 'fulfilled') {
    const items = Array.isArray(deezerViralRes.value?.data) ? deezerViralRes.value.data : [];
    items.forEach((it, idx) => {
      const rawTitle = it.title?.trim() || '';
      const rawArtist = it.artist?.name?.trim() || '';
      const dur = typeof it.duration === 'number' ? Math.round(it.duration) : 0;
      if (!rawTitle || !rawArtist) return;
      if (dur > 0 && dur <= 90) return;
      const cleaned = cleanViralTitleAndArtist(rawTitle, rawArtist);
      const cover = it.album?.cover_xl || it.album?.cover_big || '';
      rawCandidates.push({
        sourceKey: 'deezer_viral',
        title: cleaned.title,
        artist: cleaned.artist,
        duration: dur,
        rank: idx + 1,
        artworkUrl: cover.startsWith('https://') ? cover : undefined,
      });
    });
  }

  if (ytIdRes.status === 'fulfilled') {
    ytIdRes.value.items.slice(0, 35).forEach((it, idx) => {
      if (!it.title || (it.duration > 0 && it.duration <= 90)) return;
      const cleaned = cleanViralTitleAndArtist(it.title, it.artist || '');
      if (!cleaned.title || !cleaned.artist) return;
      rawCandidates.push({
        sourceKey: 'youtube_id',
        title: cleaned.title,
        artist: cleaned.artist,
        duration: it.duration,
        rank: idx + 1,
        videoId: it.videoId,
        artworkUrl: it.thumbnail,
      });
    });
  }

  const SOURCE_BASE_WEIGHT: Record<ViralRawCandidate['sourceKey'], number> = {
    shazam_id: 68,
    apple_id_most_played: 54,
    apple_id_rss: 46,
    shazam_world: 42,
    youtube_id: 38,
    deezer_global: 34,
    deezer_viral: 32,
  };

  interface MergedCandidate {
    title: string;
    artist: string;
    duration: number;
    artworkUrl?: string;
    releaseDate?: string;
    videoId?: string;
    sources: Set<ViralRawCandidate['sourceKey']>;
    bestRank: number;
    baseScore: number;
  }

  const mergedMap = new Map<string, MergedCandidate>();
  for (const cand of rawCandidates) {
    if (!cand.title || !cand.artist) continue;
    const combinedText = `${cand.title} ${cand.artist}`;
    if (VIRAL_SPAM_BLOCK_RE.test(combinedText)) continue;
    if (cand.duration > 0 && (cand.duration <= 90 || cand.duration > 480)) continue;

    const key = normalizeViralConsensusKey(cand.title);
    if (!key) continue;

    const rankPoints = Math.max(0, 36 - cand.rank) * 1.4;
    const points = SOURCE_BASE_WEIGHT[cand.sourceKey] + rankPoints;

    const existing = mergedMap.get(key);
    if (!existing) {
      mergedMap.set(key, {
        title: cand.title,
        artist: cand.artist,
        duration: cand.duration,
        artworkUrl: cand.artworkUrl,
        releaseDate: cand.releaseDate,
        videoId: cand.videoId,
        sources: new Set([cand.sourceKey]),
        bestRank: cand.rank,
        baseScore: points,
      });
    } else {
      existing.sources.add(cand.sourceKey);
      existing.baseScore += points * 0.55;
      existing.bestRank = Math.min(existing.bestRank, cand.rank);
      if (!existing.duration && cand.duration > 90) existing.duration = cand.duration;
      if (!existing.videoId && cand.videoId) existing.videoId = cand.videoId;
      if (!existing.releaseDate && cand.releaseDate) existing.releaseDate = cand.releaseDate;
      if (!existing.artworkUrl && cand.artworkUrl) existing.artworkUrl = cand.artworkUrl;
    }
  }

  const scoredCandidates = Array.from(mergedMap.values())
    .map((entry) => {
      const hasShazam = entry.sources.has('shazam_id') || entry.sources.has('shazam_world');
      const hasIndoOfficial =
        entry.sources.has('apple_id_most_played') ||
        entry.sources.has('apple_id_rss') ||
        entry.sources.has('youtube_id');
      const hasDeezer =
        entry.sources.has('deezer_global') || entry.sources.has('deezer_viral');

      let bonus = 0;
      if (hasShazam && (hasIndoOfficial || hasDeezer)) bonus += 65;
      if (hasIndoOfficial && hasDeezer) bonus += 42;
      if (entry.sources.size >= 2) bonus += 24 + (entry.sources.size - 2) * 14;
      if (entry.bestRank <= 10) bonus += 18;

      return {
        ...entry,
        finalScore: entry.baseScore + bonus,
      };
    })
    .sort((a, b) => b.finalScore - a.finalScore)
    .slice(0, 32);

  // Enrich with iTunes Search API (country=ID&entity=song&limit=1..3) for sharp 600x600bb artwork, real duration >90s, and official iTunes IDs
  const enriched: Array<ViralTikTokTrackResponse & { _score: number }> = [];
  const seenItunesIds = new Set<string>();
  const BATCH_SIZE = 6;

  for (let i = 0; i < scoredCandidates.length; i += BATCH_SIZE) {
    const batch = scoredCandidates.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(async (cand) => {
        const searchTerm = `${cand.title} ${cand.artist}`.trim();
        const itunesRes = await fetchJsonWithTimeout<{
          results?: Array<{
            trackId?: number;
            trackName?: string;
            artistName?: string;
            artworkUrl100?: string;
            trackTimeMillis?: number;
            primaryGenreName?: string;
            releaseDate?: string;
          }>;
        }>(
          `https://itunes.apple.com/search?term=${encodeURIComponent(
            searchTerm
          )}&country=ID&entity=song&limit=3`,
          2800
        );

        const list = Array.isArray(itunesRes?.results) ? itunesRes.results : [];
        const matched = list
          .filter((it) => {
            if (!it.trackId || !it.trackName || !it.artworkUrl100) return false;
            const durSec =
              typeof it.trackTimeMillis === 'number' ? Math.round(it.trackTimeMillis / 1000) : 0;
            if (durSec <= 90 || durSec > 600) return false;
            if (VIRAL_SPAM_BLOCK_RE.test(`${it.trackName} ${it.artistName || ''}`)) return false;
            return true;
          })
          .map((it) => ({
            it,
            matchScore: scoreStrictTrackMatch(
              cand.title,
              cand.artist,
              it.trackName || '',
              it.artistName || ''
            ),
          }))
          .filter((x) => x.matchScore >= 0)
          .sort((a, b) => b.matchScore - a.matchScore)[0]?.it;

        if (!matched || !matched.trackId || !matched.trackName || !matched.artworkUrl100) {
          return null;
        }

        const durationSec = Math.round((matched.trackTimeMillis || 0) / 1000);
        if (durationSec <= 90) return null;

        const cleanTitle = matched.trackName.trim();
        const cleanArtist = (matched.artistName || cand.artist).trim();
        const artworkUrl = upgradeItunesArtwork(matched.artworkUrl100);
        if (!artworkUrl.includes('600x600bb')) return null;

        return {
          id: `itunes_${matched.trackId}`,
          title: cleanTitle,
          artist: cleanArtist,
          artworkUrl,
          streamUrl: '',
          searchQuery: `${cleanTitle} ${cleanArtist}`.trim(),
          source: 'itunes' as const,
          duration: durationSec,
          mood: 'Viral TikTok' as const,
          ...(matched.primaryGenreName ? { genre: matched.primaryGenreName } : {}),
          ...(matched.releaseDate ? { releaseDate: matched.releaseDate } : {}),
          _score: cand.finalScore,
        };
      })
    );

    for (const r of results) {
      if (r.status === 'fulfilled' && r.value) {
        if (!seenItunesIds.has(r.value.id)) {
          seenItunesIds.add(r.value.id);
          enriched.push(r.value);
        }
      }
    }

    if (enriched.length >= 24) break;
  }

  enriched.sort((a, b) => b._score - a._score);

  const dedupedTracks: ViralTikTokTrackResponse[] = [];
  const seenTitles = new Set<string>();
  for (const item of enriched) {
    const titleKey = normalizeViralConsensusKey(item.title);
    if (!titleKey || seenTitles.has(titleKey)) continue;
    seenTitles.add(titleKey);
    const { _score: _omit, ...track } = item;
    dedupedTracks.push(track);
    if (dedupedTracks.length >= 24) break;
  }

  const now = Date.now();
  return {
    tracks: dedupedTracks,
    updatedAt: now,
    expiresAt: now + VIRAL_TIKTOK_CACHE_TTL_MS,
  };
}

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/viral-tiktok', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    const now = Date.now();
    if (
      !forceRefresh &&
      viralTikTokCache &&
      viralTikTokCache.expiresAt > now &&
      viralTikTokCache.tracks.length > 0
    ) {
      res.setHeader('Cache-Control', 'public, max-age=1800');
      res.json({
        tracks: viralTikTokCache.tracks,
        updatedAt: viralTikTokCache.updatedAt,
        expiresAt: viralTikTokCache.expiresAt,
        cached: true,
      });
      return;
    }

    try {
      if (!inFlightViralTikTok) {
        inFlightViralTikTok = fetchLiveViralTikTokAggregated().finally(() => {
          inFlightViralTikTok = null;
        });
      }
      const fresh = await inFlightViralTikTok;
      if (fresh.tracks.length > 0) {
        viralTikTokCache = fresh;
        res.setHeader('Cache-Control', 'public, max-age=1800');
        res.json({ ...fresh, cached: false });
        return;
      }
      if (viralTikTokCache && viralTikTokCache.tracks.length > 0) {
        res.json({ ...viralTikTokCache, cached: true });
        return;
      }
      res.json({ tracks: [], updatedAt: Date.now(), expiresAt: Date.now(), cached: false });
    } catch {
      if (viralTikTokCache && viralTikTokCache.tracks.length > 0) {
        res.json({ ...viralTikTokCache, cached: true });
        return;
      }
      res.status(502).json({ tracks: [], updatedAt: Date.now(), expiresAt: Date.now(), cached: false });
    }
  });

  app.get('/api/piped-trending', async (req, res) => {
    const rawRegion = typeof req.query.region === 'string' ? req.query.region.trim().toUpperCase() : 'ID';
    const region = /^[A-Z]{2}$/.test(rawRegion) ? rawRegion : 'ID';
    const cacheKey = `yt_trending_${region}`;
    const cached = getCachedServerChart(cacheKey);
    if (cached) {
      res.json({ items: cached });
      return;
    }

    const fetchTrendingFeed = async (): Promise<ServerChartItem[]> => {
      try {
        return await Promise.any([
          ...PIPED_INSTANCES.map(async (base) => {
            const list = await fetchJsonWithTimeout<
              Array<{
                url?: string;
                title?: string;
                uploaderName?: string;
                duration?: number;
                thumbnail?: string;
                type?: string;
              }>
            >(`${base}/trending?region=${encodeURIComponent(region)}`, CHART_SOURCE_TIMEOUT_MS);
            if (!Array.isArray(list) || list.length === 0) throw new Error('Empty piped trending');
            const items = list
              .map((it, idx): ServerChartItem | null => {
                const vid = extractVideoIdFromPathOrUrl(it.url);
                const dur = typeof it.duration === 'number' ? Math.round(it.duration) : 0;
                if (!vid || !it.title) return null;
                if (dur > 0 && (dur < 110 || dur > 420)) return null;
                return {
                  videoId: vid,
                  title: it.title.trim(),
                  artist: (it.uploaderName || 'YouTube Music').trim(),
                  duration: dur,
                  thumbnail:
                    typeof it.thumbnail === 'string' && it.thumbnail.startsWith('https://')
                      ? it.thumbnail
                      : `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`,
                  rank: idx + 1,
                };
              })
              .filter((x): x is ServerChartItem => x !== null);
            if (items.length === 0) throw new Error('No music items in piped trending');
            return items;
          }),
          ...INVIDIOUS_INSTANCES.map(async (base) => {
            const list = await fetchJsonWithTimeout<
              Array<{
                videoId?: string;
                title?: string;
                author?: string;
                lengthSeconds?: number;
              }>
            >(
              `${base}/api/v1/trending?type=music&region=${encodeURIComponent(region)}`,
              CHART_SOURCE_TIMEOUT_MS
            );
            if (!Array.isArray(list) || list.length === 0) throw new Error('Empty invidious trending');
            const items = list
              .map((it, idx): ServerChartItem | null => {
                const dur = typeof it.lengthSeconds === 'number' ? Math.round(it.lengthSeconds) : 0;
                if (!it.videoId || !it.title) return null;
                if (dur > 0 && (dur < 110 || dur > 420)) return null;
                return {
                  videoId: it.videoId,
                  title: it.title.trim(),
                  artist: (it.author || 'YouTube Music').trim(),
                  duration: dur,
                  thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(it.videoId)}/hqdefault.jpg`,
                  rank: idx + 1,
                };
              })
              .filter((x): x is ServerChartItem => x !== null);
            if (items.length === 0) throw new Error('No music items in invidious trending');
            return items;
          }),
        ]);
      } catch {
        return [];
      }
    };

    const fetchOfficialTopPlaylists = async (): Promise<ServerChartItem[]> => {
      try {
        const playlistIds: string[] = ['PL4fGSI1pDJn5ObxTlEPlkkornHXUiKX1z'];
        const searchQueries = [
          'Top 100 Music Videos Indonesia',
          'Trending Music Indonesia',
        ];
        const searched = await Promise.allSettled(
          searchQueries.map((q) =>
            Promise.any(
              PIPED_INSTANCES.map(async (base) => {
                const data = await fetchJsonWithTimeout<{
                  items?: Array<{ url?: string; name?: string; videos?: number }>;
                }>(`${base}/search?q=${encodeURIComponent(q)}&filter=playlists`, CHART_SOURCE_TIMEOUT_MS);
                const list = Array.isArray(data?.items) ? data.items : [];
                if (list.length === 0) throw new Error('No playlists');
                return list;
              })
            )
          )
        );
        for (const r of searched) {
          if (r.status !== 'fulfilled') continue;
          for (const pl of r.value.slice(0, 2)) {
            const id = extractYoutubePlaylistId(pl.url || '');
            if (id && !playlistIds.includes(id)) {
              playlistIds.push(id);
            }
          }
        }

        const plResults = await Promise.allSettled(
          playlistIds.slice(0, 2).map(async (id) => {
            const direct = await fetchYouTubePlaylistTracksDirect(id);
            if (direct.items.length > 0) return direct.items;
            const piped = await fetchPipedFast<{
              relatedStreams?: Array<{
                url?: string;
                title?: string;
                uploaderName?: string;
                duration?: number;
                thumbnail?: string;
              }>;
            }>(`/playlists/${encodeURIComponent(id)}`);
            return (piped?.relatedStreams || [])
              .map((s) => {
                const vid = extractVideoIdFromPathOrUrl(s.url);
                if (!vid || !s.title) return null;
                return {
                  videoId: vid,
                  title: s.title.trim(),
                  artist: (s.uploaderName || 'YouTube Music').trim(),
                  duration: typeof s.duration === 'number' ? Math.round(s.duration) : 0,
                  thumbnail:
                    typeof s.thumbnail === 'string' && s.thumbnail.startsWith('https://')
                      ? s.thumbnail
                      : `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`,
                };
              })
              .filter((x): x is ParsedPlaylistTrack => x !== null);
          })
        );

        const out: ServerChartItem[] = [];
        for (const resItem of plResults) {
          if (resItem.status !== 'fulfilled') continue;
          resItem.value.forEach((it, idx) => {
            if (it.duration > 0 && (it.duration < 110 || it.duration > 420)) return;
            out.push({
              ...it,
              rank: idx + 1,
            });
          });
        }
        return out;
      } catch {
        return [];
      }
    };

    const [trendingRes, playlistRes] = await Promise.allSettled([
      fetchTrendingFeed(),
      fetchOfficialTopPlaylists(),
    ]);

    const merged: ServerChartItem[] = [];
    const seenVids = new Set<string>();
    const pushAll = (list: ServerChartItem[]) => {
      for (const item of list) {
        if (item.videoId && seenVids.has(item.videoId)) continue;
        if (item.videoId) seenVids.add(item.videoId);
        merged.push(item);
      }
    };
    if (trendingRes.status === 'fulfilled') pushAll(trendingRes.value);
    if (playlistRes.status === 'fulfilled') pushAll(playlistRes.value);

    const limited = merged.slice(0, 40);
    setCachedServerChart(cacheKey, limited);
    res.json({ items: limited });
  });

  app.get('/api/deezer-chart', async (_req, res) => {
    const cached = getCachedServerChart('deezer_chart_0');
    if (cached) {
      res.json({ items: cached });
      return;
    }
    const json = await fetchJsonWithTimeout<{
      data?: Array<{
        title?: string;
        duration?: number;
        position?: number;
        rank?: number;
        artist?: { name?: string };
        album?: { cover_xl?: string; cover_big?: string; cover_medium?: string };
      }>;
    }>('https://api.deezer.com/chart/0/tracks?limit=30', CHART_SOURCE_TIMEOUT_MS);

    const items: ServerChartItem[] = (Array.isArray(json?.data) ? json.data : [])
      .map((it, idx): ServerChartItem | null => {
        const title = it.title?.trim() || '';
        const artist = it.artist?.name?.trim() || '';
        const duration = typeof it.duration === 'number' ? Math.round(it.duration) : 0;
        if (!title || !artist) return null;
        if (duration > 0 && (duration < 110 || duration > 420)) return null;
        const artwork =
          it.album?.cover_xl || it.album?.cover_big || it.album?.cover_medium || '';
        return {
          title,
          artist,
          duration,
          thumbnail: artwork.startsWith('https://') ? artwork : '',
          rank: typeof it.position === 'number' && it.position > 0 ? it.position : idx + 1,
        };
      })
      .filter((x): x is ServerChartItem => x !== null);

    setCachedServerChart('deezer_chart_0', items);
    res.json({ items });
  });

  app.get('/api/itunes-topsongs', async (_req, res) => {
    const cached = getCachedServerChart('itunes_topsongs_id');
    if (cached) {
      res.json({ items: cached });
      return;
    }
    const json = await fetchJsonWithTimeout<{
      feed?: {
        entry?: Array<{
          ['im:name']?: { label?: string };
          ['im:artist']?: { label?: string };
          ['im:image']?: Array<{ label?: string }>;
          ['im:releaseDate']?: { label?: string };
        }>;
      };
    }>('https://itunes.apple.com/id/rss/topsongs/limit=30/json', CHART_SOURCE_TIMEOUT_MS);

    const rawEntries = Array.isArray(json?.feed?.entry) ? json.feed.entry : [];
    const items: ServerChartItem[] = rawEntries
      .map((entry, idx): ServerChartItem | null => {
        const title = entry['im:name']?.label?.trim() || '';
        const artist = entry['im:artist']?.label?.trim() || '';
        if (!title || !artist) return null;
        const imgs = Array.isArray(entry['im:image']) ? entry['im:image'] : [];
        const rawThumb = imgs[imgs.length - 1]?.label || '';
        const thumbnail = rawThumb
          ? rawThumb.replace(/\d+x\d+bb\.(jpg|png|webp)/i, '600x600bb.jpg')
          : '';
        return {
          title,
          artist,
          duration: 0,
          thumbnail,
          rank: idx + 1,
          releaseDate: entry['im:releaseDate']?.label || undefined,
        };
      })
      .filter((x): x is ServerChartItem => x !== null);

    setCachedServerChart('itunes_topsongs_id', items);
    res.json({ items });
  });

  app.get('/api/lastfm-charts', async (_req, res) => {
    const cached = getCachedServerChart('lastfm_id_global');
    if (cached) {
      res.json({ items: cached });
      return;
    }
    const apiKey = process.env.LASTFM_API_KEY || 'b25b959554ed76058ac220b7b2e0a026';
    const [geoRes, globalRes] = await Promise.allSettled([
      fetchJsonWithTimeout<{
        tracks?: {
          track?: Array<{
            name?: string;
            duration?: string | number;
            listeners?: string | number;
            artist?: { name?: string };
          }>;
        };
      }>(
        `https://ws.audioscrobbler.com/2.0/?method=geo.gettoptracks&country=indonesia&api_key=${encodeURIComponent(
          apiKey
        )}&format=json&limit=25`,
        CHART_SOURCE_TIMEOUT_MS
      ),
      fetchJsonWithTimeout<{
        tracks?: {
          track?: Array<{
            name?: string;
            duration?: string | number;
            listeners?: string | number;
            artist?: { name?: string };
          }>;
        };
      }>(
        `https://ws.audioscrobbler.com/2.0/?method=chart.gettoptracks&api_key=${encodeURIComponent(
          apiKey
        )}&format=json&limit=25`,
        CHART_SOURCE_TIMEOUT_MS
      ),
    ]);

    const collect = (
      list: Array<{
        name?: string;
        duration?: string | number;
        listeners?: string | number;
        artist?: { name?: string };
      }>
    ): ServerChartItem[] =>
      list
        .map((it, idx): ServerChartItem | null => {
          const title = it.name?.trim() || '';
          const artist = it.artist?.name?.trim() || '';
          const dur = Number(it.duration || 0);
          const listeners = Number(it.listeners || 0);
          if (!title || !artist) return null;
          if (Number.isFinite(dur) && dur > 0 && (dur < 110 || dur > 420)) return null;
          return {
            title,
            artist,
            duration: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 0,
            listeners: Number.isFinite(listeners) && listeners > 0 ? listeners : 0,
            rank: idx + 1,
          };
        })
        .filter((x): x is ServerChartItem => x !== null);

    const items: ServerChartItem[] = [
      ...(geoRes.status === 'fulfilled' && Array.isArray(geoRes.value?.tracks?.track)
        ? collect(geoRes.value.tracks.track)
        : []),
      ...(globalRes.status === 'fulfilled' && Array.isArray(globalRes.value?.tracks?.track)
        ? collect(globalRes.value.tracks.track)
        : []),
    ];

    setCachedServerChart('lastfm_id_global', items);
    res.json({ items });
  });

  app.get('/api/piped-search', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.json({ items: [] });
      return;
    }
    try {
      const fastestItems = await Promise.any([
        ...PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{ items?: unknown[] }>(
            `${base}/search?q=${encodeURIComponent(q)}&filter=music_songs`,
            RACE_TIMEOUT_MS
          );
          if (!data || !Array.isArray(data.items) || data.items.length === 0) {
            throw new Error('No piped results');
          }
          return data.items;
        }),
        ...INVIDIOUS_INSTANCES.map(async (base) => {
          const invItems = await fetchJsonWithTimeout<
            Array<{ title?: string; author?: string; videoId?: string; lengthSeconds?: number }>
          >(`${base}/api/v1/search?q=${encodeURIComponent(q)}&type=video`, RACE_TIMEOUT_MS);
          if (!Array.isArray(invItems) || invItems.length === 0) {
            throw new Error('No invidious results');
          }
          return invItems
            .filter((item) => item.videoId && item.title)
            .map((item) => ({
              url: `/watch?v=${item.videoId}`,
              title: item.title,
              uploaderName: item.author || 'YouTube Music',
              duration: item.lengthSeconds || 180,
              thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(item.videoId!)}/hqdefault.jpg`,
            }));
        }),
        (async () => {
          const ytItems = await fetchYouTubeSearchCandidates(q);
          if (ytItems.length === 0) throw new Error('No YT results');
          return ytItems.map((item) => ({
            url: `/watch?v=${item.videoId}`,
            title: item.title,
            uploaderName: item.author || 'YouTube Music',
            duration: item.duration || 180,
            thumbnail: `https://i.ytimg.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg`,
          }));
        })(),
      ]);
      res.json({ items: fastestItems });
    } catch {
      res.json({ items: [] });
    }
  });

  app.get('/api/piped-playlists', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
    if (!q) {
      res.json({ items: [] });
      return;
    }

    try {
      const winner = await Promise.any(
        PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            items?: Array<{
              url?: string;
              name?: string;
              videos?: number;
              thumbnail?: string;
            }>;
          }>(`${base}/search?q=${encodeURIComponent(q)}&filter=playlists`, 3500);
          const list = Array.isArray(data?.items) ? data.items : [];
          const normalized = list
            .map((item) => {
              const id = extractYoutubePlaylistId(item.url || '');
              return id && item.name
                ? {
                    id,
                    name: item.name.trim(),
                    videos: typeof item.videos === 'number' ? item.videos : 0,
                    url: `/playlist?list=${id}`,
                  }
                : null;
            })
            .filter((x): x is NonNullable<typeof x> => x !== null);
          if (normalized.length === 0) throw new Error('No piped playlists');
          return normalized;
        })
      );
      res.json({ items: winner });
    } catch {
      res.json({ items: [] });
    }
  });

  app.get('/api/piped-playlist/:playlistId', async (req, res) => {
    const rawId = typeof req.params.playlistId === 'string' ? req.params.playlistId.trim() : '';
    const playlistId = extractYoutubePlaylistId(rawId);
    if (!playlistId) {
      res.status(400).json({ name: '', items: [] });
      return;
    }

    const cached = playlistTrackCache.get(playlistId);
    if (cached && cached.expiresAt > Date.now() && cached.items.length > 0) {
      res.json({ name: cached.name, items: cached.items });
      return;
    }

    // 1. Try active Piped instances first
    try {
      const pipedRes = await Promise.any(
        PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            name?: string;
            relatedStreams?: Array<{
              url?: string;
              title?: string;
              uploaderName?: string;
              duration?: number;
              thumbnail?: string;
            }>;
          }>(`${base}/playlists/${encodeURIComponent(playlistId)}`, 3200);
          const streams = Array.isArray(data?.relatedStreams) ? data.relatedStreams : [];
          const mapped: ParsedPlaylistTrack[] = streams
            .map((s) => {
              const m = s.url?.match(/[?&]v=([^&]+)/) || s.url?.match(/\/watch\/([^/?]+)/);
              const vid = m?.[1] || '';
              if (!vid || !s.title) return null;
              return {
                videoId: vid,
                title: s.title.trim(),
                artist: (s.uploaderName || 'YouTube Music').trim(),
                duration: typeof s.duration === 'number' ? Math.round(s.duration) : 0,
                thumbnail:
                  typeof s.thumbnail === 'string' && s.thumbnail.startsWith('https://')
                    ? s.thumbnail
                    : `https://i.ytimg.com/vi/${encodeURIComponent(vid)}/hqdefault.jpg`,
              };
            })
            .filter((x): x is ParsedPlaylistTrack => x !== null);
          if (mapped.length === 0) throw new Error('Empty Piped playlist streams');
          return { name: data?.name || '', items: mapped.slice(0, 35) };
        })
      );
      playlistTrackCache.set(playlistId, {
        ...pipedRes,
        expiresAt: Date.now() + 15 * 60 * 1000,
      });
      res.json(pipedRes);
      return;
    } catch {
      // Piped instances returned empty relatedStreams (modern YouTube lockupViewModel) -> direct YouTube playlist parse
    }

    const ytRes = await fetchYouTubePlaylistTracksDirect(playlistId);
    if (ytRes.items.length > 0) {
      playlistTrackCache.set(playlistId, {
        ...ytRes,
        expiresAt: Date.now() + 15 * 60 * 1000,
      });
    }
    res.json(ytRes);
  });

  app.get('/api/piped-streams', async (req, res) => {
    const id = typeof req.query.id === 'string' ? req.query.id.trim() : '';
    if (!id || !/^[a-zA-Z0-9_\-]{4,32}$/.test(id)) {
      res.status(400).json({ audioStreams: [] });
      return;
    }
    const result = await resolveFullAudioStreams('', '', '', id);
    res.json({
      audioStreams: result.urls.map((url) => ({ url, bitrate: 128000 })),
      videoIds: result.videoIds,
      duration: result.duration,
    });
  });

  app.get('/api/full-stream', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const title = typeof req.query.title === 'string' ? req.query.title.trim() : q;
    const artist = typeof req.query.artist === 'string' ? req.query.artist.trim() : '';
    const videoId = typeof req.query.videoId === 'string' ? req.query.videoId.trim() : '';
    const duration = Number(req.query.duration || 0);
    if (!q && !videoId) {
      res.status(400).json({ urls: [], videoIds: [], duration: 0 });
      return;
    }
    const result = await resolveFullAudioStreams(
      q,
      title,
      artist,
      videoId,
      Number.isFinite(duration) && duration > 0 ? duration : 0
    );
    res.json(result);
  });

  // Audio stream proxy for CORS-enabled Web Audio API processing (8D, Reverb, Auto-Mastering)
  app.get('/api/audio-proxy', async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const target = isAllowedExternalAudioUrl(rawUrl);
    if (!target) {
      res.status(400).json({ error: 'Invalid or unsupported audio URL' });
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const headers: Record<string, string> = {
        'User-Agent': 'Soundclub/1.0',
      };
      if (typeof req.headers.range === 'string') {
        headers['Range'] = req.headers.range;
      }

      const upstream = await fetch(target.toString(), {
        headers,
        signal: controller.signal,
        redirect: 'follow',
      });
      clearTimeout(timeout);

      if (!upstream.ok && upstream.status !== 206) {
        res.status(upstream.status).end();
        return;
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
      const contentType = upstream.headers.get('content-type') || 'audio/mp4';
      res.setHeader('Content-Type', contentType);
      const acceptRanges = upstream.headers.get('accept-ranges');
      if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
      const contentLength = upstream.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length', contentLength);
      const contentRange = upstream.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);

      res.status(upstream.status);
      if (!upstream.body) {
        res.end();
        return;
      }

      const reader = upstream.body.getReader();
      req.on('close', () => {
        reader.cancel().catch(() => {});
      });

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) res.write(Buffer.from(value));
      }
      res.end();
    } catch {
      clearTimeout(timeout);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Upstream stream unavailable' });
      } else {
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Soundclub server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
