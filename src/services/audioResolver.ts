import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  source: 'youtube_innertube' | 'deezer' | 'itunes' | 'jiosaavn' | 'audius' | 'piped';
  durationSec?: number;
  headers?: Record<string, string>;
}

const AUDIO_PATH_TIMEOUT_MS = 3000;

const INNERTUBE_ANDROID_CONTEXT = {
  client: {
    clientName: 'ANDROID',
    clientVersion: '19.09.37',
    androidSdkVersion: 30,
    hl: 'id',
    gl: 'ID',
  },
};

const ANDROID_USER_AGENT =
  'com.google.android.youtube/19.09.37 (Linux; U; Android 11) gzip';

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
  signatureCipher?: string;
  cipher?: string;
}

interface InnerTubePlayerResponse {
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
  const adaptive = Array.isArray(data.streamingData.adaptiveFormats)
    ? data.streamingData.adaptiveFormats
    : [];
  const progressive = Array.isArray(data.streamingData.formats)
    ? data.streamingData.formats
    : [];

  const audioCandidates = adaptive
    .filter((f) => {
      if (!f || typeof f.url !== 'string' || !f.url.startsWith('http')) return false;
      if (f.signatureCipher || f.cipher) return false;
      const mime = (f.mimeType || '').toLowerCase();
      return mime.startsWith('audio/mp4') || mime.startsWith('audio/webm');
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

  // Fallback to muxed progressive MP4 (itag 18) only if no adaptive audio format had direct URL
  if (urls.length === 0) {
    for (const f of progressive) {
      if (
        f &&
        typeof f.url === 'string' &&
        f.url.startsWith('http') &&
        !f.signatureCipher &&
        !f.cipher &&
        !urls.includes(f.url)
      ) {
        urls.push(f.url);
      }
    }
  }

  if (urls.length === 0) return null;
  const rawLen = Number(data.videoDetails?.lengthSeconds);
  const durationSec = Number.isFinite(rawLen) && rawLen > 0 ? Math.round(rawLen) : undefined;
  return { urls, durationSec };
}

/**
 * Jalur 1 (Utama Full-Track): YouTube InnerTube ANDROID Client.
 * Menggunakan CapacitorHttp.post agar bebas CORS WebView Android & menghasilkan
 * stream adaptiveFormats audio/mp4 (itag 140) / audio/webm (itag 251) berdurasi penuh.
 */
async function resolveFromYouTubeInnerTubeAndroid(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  const innertubeHeaders = {
    'User-Agent': ANDROID_USER_AGENT,
    'X-YouTube-Client-Name': '3',
    'X-YouTube-Client-Version': '19.09.37',
  };

  const fetchPlayerForVideoId = async (videoId: string): Promise<ResolvedAudioStream> => {
    const playerData = await httpPostJson<InnerTubePlayerResponse>(
      'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
      {
        context: INNERTUBE_ANDROID_CONTEXT,
        videoId,
        contentCheckOk: true,
        racyCheckOk: true,
      },
      innertubeHeaders,
      AUDIO_PATH_TIMEOUT_MS
    );
    const extracted = extractDirectAudioUrlsFromPlayer(playerData);
    if (!extracted || extracted.urls.length === 0) {
      throw new Error('InnerTube player returned no direct audio url');
    }
    return {
      url: extracted.urls[0],
      backupUrls: extracted.urls.slice(1),
      source: 'youtube_innertube',
      durationSec: extracted.durationSec,
    };
  };

  return await withTimeout(
    (async () => {
      if (preferredVideoId && preferredVideoId.trim().length >= 6) {
        try {
          return await fetchPlayerForVideoId(preferredVideoId.trim());
        } catch {
          // continue to search query
        }
      }

      const searchQuery = /\bofficial audio\b/i.test(query)
        ? query
        : `${query} official audio`.trim();

      const searchData = await httpPostJson<Record<string, unknown>>(
        'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
        {
          context: INNERTUBE_ANDROID_CONTEXT,
          query: searchQuery,
        },
        innertubeHeaders,
        1800
      );

      const videoIds = collectInnerTubeVideoIds(searchData, [], 3);
      if (videoIds.length === 0) {
        throw new Error('InnerTube search returned no videoId');
      }

      return await Promise.any(videoIds.slice(0, 2).map((vid) => fetchPlayerForVideoId(vid)));
    })(),
    AUDIO_PATH_TIMEOUT_MS
  );
}

/**
 * Jalur 2 (Cadangan Instan #1): Deezer Public API (HTTP 200 MP3 langsung).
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
 * Jalur 3 (Cadangan Instan #2): iTunes Store Indonesia API (HTTP 200 M4A langsung).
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
 * Jalur 4a (Pelengkap): JioSaavn (saavn.dev & jiosaavn-api-privatecvc2).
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
            if (!durationSec) {
              const d = Number(song.duration);
              if (Number.isFinite(d) && d > 0) durationSec = d;
            }
          }
        }
        if (collectedUrls.length >= 2) break;
      }

      if (collectedUrls.length === 0) throw new Error('No JioSaavn downloadUrl');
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
 * Jalur 4b (Pelengkap): Audius Public API.
 */
async function resolveFromAudius(query: string): Promise<ResolvedAudioStream> {
  const url = `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=Soundway`;
  const data = await httpGetJson<{
    data?: Array<{ id?: string; duration?: number }>;
  }>(url, AUDIO_PATH_TIMEOUT_MS);

  const matches = (data?.data || []).filter((item) => Boolean(item.id)).slice(0, 3);
  if (matches.length === 0) throw new Error('No Audius results');

  const urls = matches.map(
    (m) => `https://api.audius.co/v1/tracks/${m.id}/stream?app_name=Soundway`
  );
  return {
    url: urls[0],
    backupUrls: urls.slice(1),
    source: 'audius',
    durationSec: Number(matches[0].duration) || undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Mesin Pencari & Stream Full-Track Indonesia 4-Jalur Paralel (timeout ketat 3 detik per jalur):
 *  1. YouTube InnerTube ANDROID Client (full-track audio/mp4 & audio/webm)
 *  2. Deezer Public API (MP3 langsung)
 *  3. iTunes Store Indonesia API (M4A langsung)
 *  4. JioSaavn & Audius (pelengkap)
 *
 * Jika Jalur 1 sukses <= 3 detik, URL full-track menjadi utama dan Deezer/iTunes/dll menjadi backupUrls.
 * Jika Jalur 1 gagal/timeout, langsung promosikan JioSaavn/Audius atau Deezer/iTunes ID agar selalu berbunyi.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const [ytSettled, deezerSettled, itunesSettled, jioSettled, audiusSettled] =
    await Promise.allSettled([
      resolveFromYouTubeInnerTubeAndroid(trimmed, preferredVideoId),
      resolveFromDeezer(trimmed),
      resolveFromItunesIndonesia(trimmed),
      resolveFromJioSaavn(trimmed),
      resolveFromAudius(trimmed),
    ]);

  // Priority order: YouTube InnerTube ANDROID (full-track) -> JioSaavn -> Audius -> Deezer -> iTunes ID
  const ordered: ResolvedAudioStream[] = [];
  if (ytSettled.status === 'fulfilled' && ytSettled.value?.url) ordered.push(ytSettled.value);
  if (jioSettled.status === 'fulfilled' && jioSettled.value?.url) ordered.push(jioSettled.value);
  if (audiusSettled.status === 'fulfilled' && audiusSettled.value?.url) ordered.push(audiusSettled.value);
  if (deezerSettled.status === 'fulfilled' && deezerSettled.value?.url) ordered.push(deezerSettled.value);
  if (itunesSettled.status === 'fulfilled' && itunesSettled.value?.url) ordered.push(itunesSettled.value);

  if (ordered.length === 0) return null;

  const primary = ordered[0];
  const mergedBackups: string[] = [...primary.backupUrls];
  for (let i = 1; i < ordered.length; i++) {
    const alt = ordered[i];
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

export async function resolveAudioStream(
  title: string,
  artist: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const query = `${title} ${artist}`.trim();
  return resolveAudioStreamMultiSource(query, preferredVideoId);
}
