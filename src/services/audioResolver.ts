import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  source: 'youtube_innertube' | 'deezer' | 'itunes' | 'jiosaavn' | 'audius' | 'piped';
  durationSec?: number;
  headers?: Record<string, string>;
}

const AUDIO_PATH_TIMEOUT_MS = 3200;
const RANGE_VERIFY_TIMEOUT_MS = 2400;
const MIN_FULL_TRACK_DURATION_MS = 60_000;
const MIN_FULL_TRACK_DURATION_SEC = 60;

const INNERTUBE_IOS_CONTEXT = {
  client: {
    clientName: 'IOS',
    clientVersion: '19.29.1',
    deviceMake: 'Apple',
    deviceModel: 'iPhone16,2',
    hl: 'id',
    gl: 'ID',
  },
};

const INNERTUBE_TV_EMBED_CONTEXT = {
  client: {
    clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
    clientVersion: '2.0',
    hl: 'id',
    gl: 'ID',
  },
  thirdParty: {
    embedUrl: 'https://www.youtube.com/',
  },
};

const IOS_USER_AGENT =
  'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iPhone OS 17_5_1 like Mac OS X)';

const WEB_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

function withTimeout<T>(promise: Promise<T>, timeoutMs = AUDIO_PATH_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`Audio path timeout after ${timeoutMs}ms`));
    }, timeoutMs);
    promise.then(
      (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function httpGetJson<T>(url: string, timeoutMs = AUDIO_PATH_TIMEOUT_MS): Promise<T | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: {
            'User-Agent': WEB_USER_AGENT,
            Accept: 'application/json',
          },
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
        }),
        timeoutMs
      );
      if (res.status >= 200 && res.status < 300 && res.data) {
        return (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as T;
      }
      return null;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function httpPostJson<T>(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
  timeoutMs = AUDIO_PATH_TIMEOUT_MS
): Promise<T | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await withTimeout(
        CapacitorHttp.post({
          url,
          data: body,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...headers,
          },
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
        }),
        timeoutMs
      );
      if (res.status >= 200 && res.status < 300 && res.data) {
        return (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as T;
      }
      return null;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function verifyStreamReachable(
  url: string,
  userAgent: string = WEB_USER_AGENT
): Promise<boolean> {
  if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) {
    return false;
  }
  if (!Capacitor.isNativePlatform()) {
    return true;
  }
  try {
    const res = await withTimeout(
      CapacitorHttp.get({
        url,
        headers: {
          Range: 'bytes=0-1024',
          'User-Agent': userAgent,
          Referer: 'https://www.youtube.com/',
        },
        connectTimeout: RANGE_VERIFY_TIMEOUT_MS,
        readTimeout: RANGE_VERIFY_TIMEOUT_MS,
      }),
      RANGE_VERIFY_TIMEOUT_MS
    );
    return res.status === 200 || res.status === 206;
  } catch {
    return false;
  }
}

function collectInnerTubeVideoIds(node: unknown, out: string[] = [], limit = 4): string[] {
  if (!node || typeof node !== 'object' || out.length >= limit) return out;
  if (Array.isArray(node)) {
    for (const item of node) {
      if (out.length >= limit) break;
      collectInnerTubeVideoIds(item, out, limit);
    }
    return out;
  }

  const record = node as Record<string, unknown>;
  const vr = record.videoRenderer as Record<string, unknown> | undefined;
  if (vr && typeof vr.videoId === 'string' && vr.videoId.length >= 6) {
    if (!out.includes(vr.videoId)) {
      out.push(vr.videoId);
    }
    if (out.length >= limit) return out;
  }

  for (const val of Object.values(record)) {
    if (out.length >= limit) break;
    if (val && typeof val === 'object') {
      collectInnerTubeVideoIds(val, out, limit);
    }
  }
  return out;
}

interface InnerTubeFormat {
  itag?: number;
  url?: string;
  mimeType?: string;
  bitrate?: number;
  approxDurationMs?: string | number;
  signatureCipher?: string;
  cipher?: string;
}

interface InnerTubePlayerResponse {
  playabilityStatus?: {
    status?: string;
  };
  videoDetails?: {
    lengthSeconds?: string;
    videoId?: string;
  };
  streamingData?: {
    adaptiveFormats?: InnerTubeFormat[];
    formats?: InnerTubeFormat[];
  };
}

function extractDirectAudioUrlsFromPlayer(data: InnerTubePlayerResponse | null): {
  urls: string[];
  durationSec?: number;
} | null {
  if (!data?.streamingData) return null;
  if (
    data.playabilityStatus?.status &&
    data.playabilityStatus.status !== 'OK'
  ) {
    return null;
  }

  const videoDurSec = Number(data.videoDetails?.lengthSeconds);
  const hasVideoDur = Number.isFinite(videoDurSec) && videoDurSec > 0;
  if (hasVideoDur && videoDurSec <= MIN_FULL_TRACK_DURATION_SEC) {
    return null;
  }

  const adaptive = Array.isArray(data.streamingData.adaptiveFormats)
    ? data.streamingData.adaptiveFormats
    : [];

  const isFullTrackFormat = (fmt: InnerTubeFormat): boolean => {
    const approxMs = Number(fmt.approxDurationMs);
    if (Number.isFinite(approxMs) && approxMs > 0) {
      return approxMs > MIN_FULL_TRACK_DURATION_MS;
    }
    return hasVideoDur ? videoDurSec > MIN_FULL_TRACK_DURATION_SEC : false;
  };

  const audioCandidates = adaptive
    .filter((f) => {
      if (!f || typeof f.url !== 'string' || !f.url.startsWith('http')) return false;
      if (f.signatureCipher || f.cipher) return false;
      const mime = (f.mimeType || '').toLowerCase();
      if (!mime.startsWith('audio/')) return false;
      return isFullTrackFormat(f);
    })
    .sort((a, b) => {
      const rank = (fmt: InnerTubeFormat): number => {
        const mime = (fmt.mimeType || '').toLowerCase();
        if (fmt.itag === 140) return 100;
        if (mime.startsWith('audio/mp4')) return 80;
        if (fmt.itag === 251) return 60;
        if (mime.startsWith('audio/webm')) return 40;
        return 10;
      };
      const diff = rank(b) - rank(a);
      if (diff !== 0) return diff;
      return (b.bitrate || 0) - (a.bitrate || 0);
    });

  const urls: string[] = [];
  for (const f of audioCandidates) {
    if (f.url && !urls.includes(f.url)) {
      urls.push(f.url);
    }
  }

  if (urls.length === 0) return null;
  const approxFromFirst = Number(audioCandidates[0]?.approxDurationMs);
  const durationSec = hasVideoDur
    ? Math.round(videoDurSec)
    : Number.isFinite(approxFromFirst) && approxFromFirst > MIN_FULL_TRACK_DURATION_MS
    ? Math.round(approxFromFirst / 1000)
    : undefined;
  return { urls, durationSec };
}

interface InnerTubeClientSpec {
  name: string;
  context: Record<string, unknown>;
  headers: Record<string, string>;
  streamUserAgent: string;
}

const FULL_TRACK_INNERTUBE_CLIENTS: InnerTubeClientSpec[] = [
  {
    name: 'IOS',
    context: INNERTUBE_IOS_CONTEXT,
    headers: {
      'User-Agent': IOS_USER_AGENT,
      'X-YouTube-Client-Name': '5',
      'X-YouTube-Client-Version': '19.29.1',
    },
    streamUserAgent: IOS_USER_AGENT,
  },
  {
    name: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
    context: INNERTUBE_TV_EMBED_CONTEXT,
    headers: {
      'User-Agent': WEB_USER_AGENT,
      'X-YouTube-Client-Name': '85',
      'X-YouTube-Client-Version': '2.0',
    },
    streamUserAgent: WEB_USER_AGENT,
  },
];

async function queryInnerTubePlayerWithClient(
  videoId: string,
  spec: InnerTubeClientSpec
): Promise<ResolvedAudioStream> {
  const playerData = await httpPostJson<InnerTubePlayerResponse>(
    'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
    {
      context: spec.context,
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
    },
    spec.headers,
    AUDIO_PATH_TIMEOUT_MS
  );
  const extracted = extractDirectAudioUrlsFromPlayer(playerData);
  if (!extracted || extracted.urls.length === 0) {
    throw new Error(`InnerTube ${spec.name} returned no >60s audio url`);
  }

  const verifiedUrls: string[] = [];
  for (const candidateUrl of extracted.urls.slice(0, 3)) {
    const ok = await verifyStreamReachable(candidateUrl, spec.streamUserAgent);
    if (ok) {
      verifiedUrls.push(candidateUrl);
      if (verifiedUrls.length >= 2) break;
    }
  }

  if (verifiedUrls.length === 0) {
    throw new Error(`InnerTube ${spec.name} audio url failed Range 0-1024 probe`);
  }

  return {
    url: verifiedUrls[0],
    backupUrls: [
      ...verifiedUrls.slice(1),
      ...extracted.urls.filter((u) => !verifiedUrls.includes(u)),
    ],
    source: 'youtube_innertube',
    durationSec: extracted.durationSec,
    headers: {
      'User-Agent': spec.streamUserAgent,
      Referer: 'https://www.youtube.com/',
    },
  };
}

/**
 * Jalur Utama Full-Track (3-5 menit):
 * Query YouTube InnerTube /youtubei/v1/player secara paralel dengan klien bebas poToken:
 *  1) IOS (19.29.1, Apple iPhone16,2)
 *  2) TVHTML5_SIMPLY_EMBEDDED_PLAYER (2.0)
 * Memvalidasi approxDurationMs > 60000 dan probe Range: bytes=0-1024 (200/206).
 */
async function resolveFromYouTubeInnerTubeFullTrack(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  const fetchAnyClientForVideoId = async (videoId: string): Promise<ResolvedAudioStream> => {
    return await Promise.any(
      FULL_TRACK_INNERTUBE_CLIENTS.map((spec) => queryInnerTubePlayerWithClient(videoId, spec))
    );
  };

  return await withTimeout(
    (async () => {
      if (preferredVideoId && preferredVideoId.trim().length >= 6) {
        try {
          return await fetchAnyClientForVideoId(preferredVideoId.trim());
        } catch {
          // continue to InnerTube search query
        }
      }

      const searchQuery = /\bofficial audio\b/i.test(query)
        ? query
        : `${query} official audio`.trim();

      const searchData = await httpPostJson<Record<string, unknown>>(
        'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
        {
          context: INNERTUBE_IOS_CONTEXT,
          query: searchQuery,
        },
        {
          'User-Agent': IOS_USER_AGENT,
          'X-YouTube-Client-Name': '5',
          'X-YouTube-Client-Version': '19.29.1',
        },
        2000
      );

      const videoIds = collectInnerTubeVideoIds(searchData, [], 3);
      if (videoIds.length === 0) {
        throw new Error('InnerTube search returned no videoId');
      }

      return await Promise.any(videoIds.slice(0, 2).map((vid) => fetchAnyClientForVideoId(vid)));
    })(),
    AUDIO_PATH_TIMEOUT_MS + 1200
  );
}

/**
 * Jalur Pelengkap Full-Track: JioSaavn (saavn.dev & jiosaavn-api-privatecvc2).
 */
async function resolveFromJioSaavn(query: string): Promise<ResolvedAudioStream> {
  const endpoints = [
    `https://saavn.dev/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
    `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(query)}&limit=5`,
  ];

  return await Promise.any(
    endpoints.map(async (endpoint) => {
      const data = await httpGetJson<{
        data?: {
          results?: Array<{
            duration?: number | string;
            downloadUrl?: Array<{ quality?: string; url?: string; link?: string }>;
          }>;
        };
      }>(endpoint, AUDIO_PATH_TIMEOUT_MS);

      const songs = data?.data?.results;
      if (!songs || songs.length === 0) throw new Error('No JioSaavn results');

      const collectedUrls: string[] = [];
      let durationSec: number | undefined;

      for (const song of songs) {
        const d = Number(song.duration);
        if (Number.isFinite(d) && d > 0 && d <= MIN_FULL_TRACK_DURATION_SEC) {
          continue;
        }
        const urls = song.downloadUrl || [];
        const ordered = [
          urls.find((u) => u.quality === '320kbps'),
          urls.find((u) => u.quality === '160kbps'),
          urls[urls.length - 1],
        ].filter(Boolean);
        for (const item of ordered) {
          const streamUrl = (item?.url || item?.link || '').replace(/^http:\/\//i, 'https://');
          if (streamUrl && streamUrl.startsWith('https://') && !collectedUrls.includes(streamUrl)) {
            collectedUrls.push(streamUrl);
            if (!durationSec && Number.isFinite(d) && d > MIN_FULL_TRACK_DURATION_SEC) {
              durationSec = d;
            }
          }
        }
        if (collectedUrls.length >= 2) break;
      }

      if (collectedUrls.length === 0) throw new Error('No JioSaavn full-track downloadUrl');
      const reachable = await verifyStreamReachable(collectedUrls[0], WEB_USER_AGENT);
      if (!reachable) throw new Error('JioSaavn stream failed Range probe');

      return {
        url: collectedUrls[0],
        backupUrls: collectedUrls.slice(1),
        source: 'jiosaavn' as const,
        durationSec,
        headers: { 'User-Agent': WEB_USER_AGENT },
      };
    })
  );
}

/**
 * Jalur Pelengkap Full-Track: Audius Public API.
 */
async function resolveFromAudius(query: string): Promise<ResolvedAudioStream> {
  const url = `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=Soundway`;
  const data = await httpGetJson<{
    data?: Array<{ id?: string; duration?: number }>;
  }>(url, AUDIO_PATH_TIMEOUT_MS);

  const matches = (data?.data || [])
    .filter((item) => Boolean(item.id) && (Number(item.duration) || 0) > MIN_FULL_TRACK_DURATION_SEC)
    .slice(0, 3);
  if (matches.length === 0) throw new Error('No full-track Audius results');

  const urls = matches.map(
    (m) => `https://api.audius.co/v1/tracks/${m.id}/stream?app_name=Soundway`
  );
  const reachable = await verifyStreamReachable(urls[0], WEB_USER_AGENT);
  if (!reachable) throw new Error('Audius stream failed Range probe');

  return {
    url: urls[0],
    backupUrls: urls.slice(1),
    source: 'audius',
    durationSec: Number(matches[0].duration) || undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Cadangan Terakhir (hanya jika seluruh sumber full-track gagal): Deezer Preview.
 */
async function resolveFromDeezer(query: string): Promise<ResolvedAudioStream> {
  const endpoint = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=3`;
  const data = await httpGetJson<{
    data?: Array<{
      preview?: string;
      duration?: number;
    }>;
  }>(endpoint, AUDIO_PATH_TIMEOUT_MS);

  const items = data?.data || [];
  const previews = items
    .map((item) => (item.preview || '').trim().replace(/^http:\/\//i, 'https://'))
    .filter((u) => u.startsWith('https://') || u.startsWith('http://'));

  if (previews.length === 0) {
    throw new Error('No Deezer preview URL');
  }

  const rawDur = Number(items[0]?.duration);
  return {
    url: previews[0],
    backupUrls: previews.slice(1),
    source: 'deezer',
    durationSec: Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Cadangan Terakhir (hanya jika seluruh sumber full-track gagal): iTunes Store ID Preview.
 */
async function resolveFromItunesIndonesia(query: string): Promise<ResolvedAudioStream> {
  const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(
    query
  )}&country=ID&media=music&entity=song&limit=3`;
  const itunesData = await httpGetJson<{
    results?: Array<{ previewUrl?: string; trackTimeMillis?: number }>;
  }>(endpoint, AUDIO_PATH_TIMEOUT_MS);

  const results = itunesData?.results || [];
  const itunesUrls = results
    .map((r) => (r.previewUrl || '').trim())
    .filter((u) => u.startsWith('https://') || u.startsWith('http://'));

  if (itunesUrls.length === 0) {
    throw new Error('No iTunes ID preview URL');
  }

  const firstMatch = results.find((r) => Boolean(r.previewUrl));
  return {
    url: itunesUrls[0],
    backupUrls: itunesUrls.slice(1),
    source: 'itunes',
    durationSec: firstMatch?.trackTimeMillis
      ? Math.round(firstMatch.trackTimeMillis / 1000)
      : undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Mesin Pencari & Stream Full-Track Prioritas Ketat:
 *  1. Pacu sumber full-track (YouTube InnerTube IOS + TVHTML5_SIMPLY_EMBEDDED_PLAYER, JioSaavn, Audius)
 *     dan verifikasi Range: bytes=0-1024 (200/206).
 *  2. HANYA gunakan pratinjau 30 detik Deezer/iTunes ID sebagai fallback terakhir apabila
 *     SELURUH sumber full-track gagal.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const [ytSettled, jioSettled, audiusSettled] = await Promise.allSettled([
    resolveFromYouTubeInnerTubeFullTrack(trimmed, preferredVideoId),
    resolveFromJioSaavn(trimmed),
    resolveFromAudius(trimmed),
  ]);

  const orderedFullTrack: ResolvedAudioStream[] = [];
  if (ytSettled.status === 'fulfilled' && ytSettled.value?.url) {
    orderedFullTrack.push(ytSettled.value);
  }
  if (jioSettled.status === 'fulfilled' && jioSettled.value?.url) {
    orderedFullTrack.push(jioSettled.value);
  }
  if (audiusSettled.status === 'fulfilled' && audiusSettled.value?.url) {
    orderedFullTrack.push(audiusSettled.value);
  }

  if (orderedFullTrack.length > 0) {
    const primary = orderedFullTrack[0];
    const mergedBackups: string[] = [...primary.backupUrls];
    for (let i = 1; i < orderedFullTrack.length; i++) {
      const alt = orderedFullTrack[i];
      if (alt.url && alt.url !== primary.url && !mergedBackups.includes(alt.url)) {
        mergedBackups.push(alt.url);
      }
      for (const u of alt.backupUrls) {
        if (u && u !== primary.url && !mergedBackups.includes(u)) {
          mergedBackups.push(u);
        }
      }
    }
    return {
      ...primary,
      backupUrls: mergedBackups,
    };
  }

  // Absolute last resort ONLY when all full-track paths failed
  const [deezerSettled, itunesSettled] = await Promise.allSettled([
    resolveFromDeezer(trimmed),
    resolveFromItunesIndonesia(trimmed),
  ]);

  const orderedPreviews: ResolvedAudioStream[] = [];
  if (deezerSettled.status === 'fulfilled' && deezerSettled.value?.url) {
    orderedPreviews.push(deezerSettled.value);
  }
  if (itunesSettled.status === 'fulfilled' && itunesSettled.value?.url) {
    orderedPreviews.push(itunesSettled.value);
  }

  if (orderedPreviews.length === 0) return null;

  const primaryPreview = orderedPreviews[0];
  const backupPreviews = [...primaryPreview.backupUrls];
  for (let i = 1; i < orderedPreviews.length; i++) {
    const alt = orderedPreviews[i];
    if (alt.url && alt.url !== primaryPreview.url && !backupPreviews.includes(alt.url)) {
      backupPreviews.push(alt.url);
    }
    for (const u of alt.backupUrls) {
      if (u && u !== primaryPreview.url && !backupPreviews.includes(u)) {
        backupPreviews.push(u);
      }
    }
  }

  return {
    ...primaryPreview,
    backupUrls: backupPreviews,
  };
}

export async function resolveAudioStream(
  title: string,
  artist: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const query = `${title} ${artist}`.trim();
  return resolveAudioStreamMultiSource(query, preferredVideoId);
}
