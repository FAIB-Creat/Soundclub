import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  source: 'jiosaavn' | 'audius' | 'piped' | 'itunes';
  durationSec?: number;
  headers?: Record<string, string>;
}

const AUDIO_RACE_TIMEOUT_MS = 2500;

const DEFAULT_HEADERS: Record<string, string> = {
  'User-Agent':
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
  Referer: 'https://www.youtube.com/',
};

async function httpGetJson<T>(url: string, timeoutMs = AUDIO_RACE_TIMEOUT_MS): Promise<T | null> {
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
      }>(endpoint, AUDIO_RACE_TIMEOUT_MS);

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
          const streamUrl = item?.url || item?.link;
          if (streamUrl && streamUrl.startsWith('http') && !collectedUrls.includes(streamUrl)) {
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
        headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
      };
    })
  );
}

async function resolveFromAudius(query: string): Promise<ResolvedAudioStream> {
  const url = `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=Soundway`;
  const data = await httpGetJson<{
    data?: Array<{ id?: string; duration?: number }>;
  }>(url, AUDIO_RACE_TIMEOUT_MS);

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
    headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
  };
}

async function resolveFromItunesFallback(query: string): Promise<ResolvedAudioStream | null> {
  const itunesData = await httpGetJson<{
    results?: Array<{ previewUrl?: string; trackTimeMillis?: number }>;
  }>(
    `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&country=ID&entity=song&limit=5`,
    AUDIO_RACE_TIMEOUT_MS
  );
  const itunesUrls = (itunesData?.results || [])
    .map((r) => r.previewUrl || '')
    .filter((u) => u.startsWith('http'));
  if (itunesUrls.length > 0) {
    const firstMatch = itunesData?.results?.find((r) => Boolean(r.previewUrl));
    return {
      url: itunesUrls[0],
      backupUrls: itunesUrls.slice(1),
      source: 'itunes',
      durationSec: firstMatch?.trackTimeMillis
        ? Math.round(firstMatch.trackTimeMillis / 1000)
        : undefined,
      headers: { 'User-Agent': DEFAULT_HEADERS['User-Agent'] },
    };
  }
  return null;
}

/**
 * Multi-source parallel audio resolver (Audius, JioSaavn saavn.dev & jiosaavn-api-privatecvc2,
 * plus iTunes ID fallback) using CapacitorHttp.get() with 2.5s timeout.
 */
export async function resolveAudioStreamMultiSource(
  query: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const [jioSettled, audiusSettled, itunesSettled] = await Promise.allSettled([
    resolveFromJioSaavn(trimmed),
    resolveFromAudius(trimmed),
    resolveFromItunesFallback(trimmed),
  ]);

  const candidates: ResolvedAudioStream[] = [];
  if (jioSettled.status === 'fulfilled' && jioSettled.value) candidates.push(jioSettled.value);
  if (audiusSettled.status === 'fulfilled' && audiusSettled.value) candidates.push(audiusSettled.value);
  if (itunesSettled.status === 'fulfilled' && itunesSettled.value) candidates.push(itunesSettled.value);

  if (candidates.length === 0) return null;

  const primary = candidates[0];
  const mergedBackups: string[] = [...primary.backupUrls];
  for (let i = 1; i < candidates.length; i++) {
    const alt = candidates[i];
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
