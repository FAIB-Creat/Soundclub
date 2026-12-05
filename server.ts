import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseDurationLabel } from './src/utils/musicHelpers';
import { scoreStrictTrackMatch } from './src/utils/trackMatching';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const ALLOWED_AUDIO_HOST_SUFFIXES = [
  '.audius.co',
  '.audius.org',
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

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = RACE_TIMEOUT_MS): Promise<T | null> {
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
      headers: { 'User-Agent': 'Soundclub/1.0' },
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
  videoIdHint?: string
): Promise<{ urls: string[]; videoIds: string[]; duration: number }> {
  const expectedTitle = (titleHint || query).trim();
  const expectedArtist = artistHint.trim();
  const cacheKey = `${videoIdHint || ''}::${expectedTitle.toLowerCase()}::${expectedArtist.toLowerCase()}::${query
    .toLowerCase()
    .trim()}`;
  const cached = resolvedStreamCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { urls: cached.urls, videoIds: cached.videoIds, duration: cached.duration };
  }

  const urls: string[] = [];
  const candidateVideoIds: string[] = [];
  let duration = 0;

  if (videoIdHint) {
    candidateVideoIds.push(videoIdHint);
  }

  const filterAndRankCandidates = (
    rawItems: Array<{ vid: string; title: string; uploader: string; rawDuration: number }>
  ): Array<{ videoId: string; duration: number; score: number }> => {
    const requestedVideo = /\b(music video|official video|video klip|mv)\b/i.test(expectedTitle);
    const out: Array<{ videoId: string; duration: number; score: number }> = [];
    for (const item of rawItems) {
      if (!item.vid || !item.title) continue;
      if (item.rawDuration > 0 && item.rawDuration < 50) continue;
      const baseScore = scoreStrictTrackMatch(
        expectedTitle,
        expectedArtist,
        item.title,
        item.uploader
      );
      if (baseScore < 0) continue;
      const lowerTitle = item.title.toLowerCase();
      const lowerUploader = item.uploader.toLowerCase();
      let embedAffinityBonus = 0;
      if (
        lowerUploader.includes('topic') ||
        lowerTitle.includes('official audio') ||
        lowerTitle.includes('official lyric') ||
        lowerTitle.includes('lyric') ||
        lowerTitle.includes('lirik') ||
        /\(audio\)|\[audio\]/i.test(item.title)
      ) {
        embedAffinityBonus += 18;
      }
      if (
        !requestedVideo &&
        (lowerTitle.includes('official music video') ||
          lowerTitle.includes('music video') ||
          lowerTitle.includes('official video') ||
          lowerTitle.includes('video klip') ||
          /\bmv\b/i.test(item.title))
      ) {
        embedAffinityBonus -= 16;
      }
      out.push({
        videoId: item.vid,
        duration: item.rawDuration >= 50 ? Math.round(item.rawDuration) : 0,
        score: baseScore + embedAffinityBonus,
      });
    }
    return out.sort((a, b) => b.score - a.score);
  };

  // 1. Zero-Wait Parallel Search Race: first valid provider wins within 2.5s
  if (query && candidateVideoIds.length === 0) {
    try {
      const winner = await Promise.any([
        ...PIPED_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<{
            items?: Array<{ url?: string; title?: string; uploaderName?: string; duration?: number }>;
          }>(`${base}/search?q=${encodeURIComponent(query)}&filter=music_songs`, RACE_TIMEOUT_MS);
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
          if (ranked.length === 0) throw new Error('No Piped match');
          return ranked;
        }),
        ...INVIDIOUS_INSTANCES.map(async (base) => {
          const data = await fetchJsonWithTimeout<
            Array<{ title?: string; author?: string; videoId?: string; lengthSeconds?: number }>
          >(`${base}/api/v1/search?q=${encodeURIComponent(query)}&type=video`, RACE_TIMEOUT_MS);
          const raw = (Array.isArray(data) ? data : [])
            .filter((item) => item.videoId && item.title)
            .map((item) => ({
              vid: item.videoId as string,
              title: item.title as string,
              uploader: item.author || '',
              rawDuration: item.lengthSeconds || 0,
            }));
          const ranked = filterAndRankCandidates(raw);
          if (ranked.length === 0) throw new Error('No Invidious match');
          return ranked;
        }),
        (async () => {
          const ytItems = await fetchYouTubeSearchCandidates(
            `${expectedTitle} ${expectedArtist}`.trim() || query
          );
          const ranked = filterAndRankCandidates(
            ytItems.map((item) => ({
              vid: item.videoId,
              title: item.title,
              uploader: item.author,
              rawDuration: item.duration,
            }))
          );
          if (ranked.length === 0) throw new Error('No YT match');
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
      // All search sources timed out or had no strict match
    }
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
      // Proceed to Audius or return candidateVideoIds for instant YouTube IFrame fallback
    }
  }

  // 3. Priority 2: Audius Full-Track API (>= 60s, strictly matched Title + Artist; 2.5s timeout)
  if (query && urls.length === 0) {
    const searchTerm = expectedArtist ? `${expectedTitle} ${expectedArtist}` : query;
    const audiusData = await fetchJsonWithTimeout<{
      data?: Array<{
        id?: string;
        title?: string;
        duration?: number;
        user?: { name?: string };
      }>;
    }>(
      `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(
        searchTerm
      )}&app_name=Soundclub`,
      RACE_TIMEOUT_MS
    );

    const audiusCandidates = (audiusData?.data || [])
      .filter((t) => t.id && (t.duration || 0) >= 60)
      .map((t) => ({
        id: t.id as string,
        score: scoreStrictTrackMatch(
          expectedTitle,
          expectedArtist,
          t.title || '',
          t.user?.name || ''
        ),
        duration: Math.round(t.duration || 0),
      }))
      .filter((t) => t.score >= 0)
      .sort((a, b) => b.score - a.score);

    for (const ac of audiusCandidates.slice(0, 2)) {
      urls.push(
        `https://api.audius.co/v1/tracks/${encodeURIComponent(ac.id)}/stream?app_name=Soundclub`
      );
      if (!duration && ac.duration > 0) duration = ac.duration;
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

async function startServer() {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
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
    if (!q && !videoId) {
      res.status(400).json({ urls: [], videoIds: [], duration: 0 });
      return;
    }
    const result = await resolveFullAudioStreams(q, title, artist, videoId);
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
