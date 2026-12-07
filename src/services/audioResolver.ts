import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  source: 'jiosaavn' | 'audius' | 'piped' | 'invidious';
  durationSec?: number;
  headers?: Record<string, string>;
}

const DEFAULT_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  Referer: 'https://www.youtube.com/',
};

async function httpGetJson<T>(url: string, timeoutMs = 6000): Promise<T | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await CapacitorHttp.get({
        url,
        headers: {
          'User-Agent': DEFAULT_HEADERS['User-Agent'],
          Accept: 'application/json',
        },
        connectTimeout: timeoutMs,
        readTimeout: timeoutMs,
      });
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

async function resolveFromJioSaavn(query: string): Promise<ResolvedAudioStream> {
  const endpoints = [
    `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(query)}&limit=5`,
    `https://saavn.dev/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
  ];

  const results = await Promise.any(
    endpoints.map(async (endpoint) => {
      const data = await httpGetJson<{
        data?: {
          results?: Array<{
            duration?: number | string;
            downloadUrl?: Array<{ quality?: string; url?: string; link?: string }>;
          }>;
        };
      }>(endpoint, 3000);
      const songs = data?.data?.results;
      if (!songs || songs.length === 0) throw new Error('No JioSaavn results');
      for (const song of songs) {
        const urls = song.downloadUrl || [];
        const preferred =
          urls.find((u) => u.quality === '320kbps') ||
          urls.find((u) => u.quality === '160kbps') ||
          urls[urls.length - 1];
        const streamUrl = preferred?.url || preferred?.link;
        if (streamUrl && streamUrl.startsWith('http')) {
          return {
            url: streamUrl,
            source: 'jiosaavn' as const,
            durationSec: Number(song.duration) || undefined,
            headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
          };
        }
      }
      throw new Error('No JioSaavn downloadUrl');
    })
  );
  return results;
}

async function resolveFromAudius(query: string): Promise<ResolvedAudioStream> {
  const url = `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=Soundway`;
  const data = await httpGetJson<{
    data?: Array<{ id?: string; duration?: number }>;
  }>(url, 6000);
  const first = data?.data?.find((item) => Boolean(item.id));
  if (!first?.id) throw new Error('No Audius results');
  return {
    url: `https://discoveryprovider.audius.co/v1/tracks/${first.id}/stream?app_name=Soundway`,
    source: 'audius',
    durationSec: Number(first.duration) || undefined,
    headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
  };
}

async function resolveFromPiped(query: string): Promise<ResolvedAudioStream> {
  const instances = [
    'https://pipedapi.kavin.rocks',
    'https://pipedapi.tokhmi.xyz',
    'https://pipedapi.adminforge.de',
  ];
  return await Promise.any(
    instances.map(async (base) => {
      const searchData = await httpGetJson<{
        items?: Array<{ url?: string; duration?: number }>;
      }>(`${base}/search?q=${encodeURIComponent(query)}&filter=music_songs`, 3000);
      const first = searchData?.items?.find((i) => i.url);
      if (!first?.url) throw new Error('No Piped search item');
      const vid = first.url.replace('/watch?v=', '').split('&')[0];
      const streamData = await httpGetJson<{
        audioStreams?: Array<{ url?: string; mimeType?: string; bitrate?: number }>;
        duration?: number;
      }>(`${base}/streams/${encodeURIComponent(vid)}`, 3000);
      const streams = streamData?.audioStreams || [];
      const mp4 = streams
        .filter((s) => s.url && (s.mimeType?.includes('audio/mp4') || s.mimeType?.includes('mp4')))
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
      const chosen = mp4 || streams.find((s) => Boolean(s.url));
      if (!chosen?.url) throw new Error('No Piped audio stream');
      return {
        url: chosen.url,
        source: 'piped' as const,
        durationSec: streamData?.duration || first.duration || undefined,
        headers: DEFAULT_HEADERS,
      };
    })
  );
}

async function resolveFromItunesFallback(query: string): Promise<ResolvedAudioStream | null> {
  const itunesData = await httpGetJson<{
    results?: Array<{ previewUrl?: string; trackTimeMillis?: number }>;
  }>(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=5`, 5000);
  const itunesMatch = itunesData?.results?.find((r) => Boolean(r.previewUrl));
  if (itunesMatch?.previewUrl) {
    return {
      url: itunesMatch.previewUrl,
      source: 'jiosaavn',
      durationSec: itunesMatch.trackTimeMillis ? Math.round(itunesMatch.trackTimeMillis / 1000) : undefined,
      headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
    };
  }

  const deezerData = await httpGetJson<{
    data?: Array<{ preview?: string; duration?: number }>;
  }>(`https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=5`, 5000);
  const deezerMatch = deezerData?.data?.find((r) => Boolean(r.preview));
  if (deezerMatch?.preview) {
    return {
      url: deezerMatch.preview,
      source: 'jiosaavn',
      durationSec: deezerMatch.duration || undefined,
      headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
    };
  }
  return null;
}

/**
 * Multi-source parallel audio resolver (JioSaavn, Audius, Piped)
 * using CapacitorHttp on native Android to bypass WebView CORS.
 */
export async function resolveAudioStreamMultiSource(
  query: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  try {
    return await Promise.any([
      resolveFromJioSaavn(trimmed),
      resolveFromAudius(trimmed),
      resolveFromPiped(trimmed),
    ]);
  } catch {
    return await resolveFromItunesFallback(trimmed);
  }
}
