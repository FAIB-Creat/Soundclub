import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  source:
    | 'youtube_innertube'
    | 'soundcloud'
    | 'jiosaavn'
    | 'audius'
    | 'deezer'
    | 'itunes'
    | 'piped';
  durationSec?: number;
  headers?: Record<string, string>;
}

const TIER1_TIMEOUT_MS = 8500;
const YOUTUBE_SEARCH_TIMEOUT_MS = 2800;
const YOUTUBE_PLAYER_TIMEOUT_MS = 6000;
const PATH_STEP_TIMEOUT_MS = 3200;
const RANGE_VERIFY_TIMEOUT_MS = 2000;
const MIN_FULL_TRACK_DURATION_MS = 60_000;
const MIN_FULL_TRACK_DURATION_SEC = 60;

const SC_CLIENT_ID_STORAGE_KEY = 'soundway_sc_client_id_v1';
const SC_CLIENT_ID_TTL_MS = 12 * 60 * 60 * 1000;

const INNERTUBE_ANDROID_VR_CONTEXT = {
  client: {
    clientName: 'ANDROID_VR',
    clientVersion: '1.56.21',
    deviceMake: 'Oculus',
    deviceModel: 'Quest 3',
    osName: 'Android',
    osVersion: '12L',
    hl: 'id',
    gl: 'ID',
  },
};

const ANDROID_VR_USER_AGENT =
  'com.google.android.apps.youtube.vr.oculus/1.56.21 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) Cronet/122.0.6261.105';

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

const IOS_USER_AGENT =
  'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iPhone OS 17_5_1 like Mac OS X)';

const WEB_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

function withTimeout<T>(promise: Promise<T>, timeoutMs = TIER1_TIMEOUT_MS): Promise<T> {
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

async function httpGetText(
  url: string,
  headers: Record<string, string> = {},
  timeoutMs = PATH_STEP_TIMEOUT_MS
): Promise<string | null> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: {
            'User-Agent': WEB_USER_AGENT,
            ...headers,
          },
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
        }),
        timeoutMs
      );
      if (res.status >= 200 && res.status < 300 && res.data !== undefined && res.data !== null) {
        return typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
      }
      return null;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.text();
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function httpGetJsonWithStatus<T>(
  url: string,
  headers: Record<string, string> = {},
  timeoutMs = PATH_STEP_TIMEOUT_MS
): Promise<{ status: number; data: T | null }> {
  try {
    if (Capacitor.isNativePlatform()) {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: {
            'User-Agent': WEB_USER_AGENT,
            Accept: 'application/json',
            ...headers,
          },
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
        }),
        timeoutMs
      );
      if (res.status >= 200 && res.status < 300 && res.data) {
        const parsed = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as T;
        return { status: res.status, data: parsed };
      }
      return { status: res.status, data: null };
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return { status: res.status, data: null };
      return { status: res.status, data: (await res.json()) as T };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { status: 0, data: null };
  }
}

async function httpGetJson<T>(
  url: string,
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<T | null> {
  const res = await httpGetJsonWithStatus<T>(url, headers, timeoutMs);
  return res.data;
}

async function httpPostJson<T>(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
  timeoutMs = PATH_STEP_TIMEOUT_MS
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
  userAgent: string = WEB_USER_AGENT,
  referer?: string
): Promise<boolean> {
  if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) {
    return false;
  }
  if (!Capacitor.isNativePlatform()) {
    return true;
  }
  try {
    const reqHeaders: Record<string, string> = {
      Range: 'bytes=0-1024',
      'User-Agent': userAgent,
    };
    if (referer) {
      reqHeaders.Referer = referer;
    }
    const res = await withTimeout(
      CapacitorHttp.get({
        url,
        headers: reqHeaders,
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

function extractVideoIdsFromYouTubeHtml(html: string, limit = 3): string[] {
  const ids: string[] = [];
  if (!html) return ids;
  const regex = /"videoId":"([a-zA-Z0-9_-]{11})"/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const vid = match[1];
    if (vid && !ids.includes(vid)) {
      ids.push(vid);
      if (ids.length >= limit) break;
    }
  }
  return ids;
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
  if (data.playabilityStatus?.status && data.playabilityStatus.status !== 'OK') {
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
      const isAudioTarget =
        f.itag === 140 || f.itag === 251 || mime.startsWith('audio/');
      if (!isAudioTarget) return false;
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

const ANDROID_VR_CLIENT_SPEC: InnerTubeClientSpec = {
  name: 'ANDROID_VR',
  context: INNERTUBE_ANDROID_VR_CONTEXT,
  headers: {
    'User-Agent': ANDROID_VR_USER_AGENT,
    'X-YouTube-Client-Name': '28',
    'X-YouTube-Client-Version': '1.56.21',
    'Content-Type': 'application/json',
  },
  streamUserAgent: ANDROID_VR_USER_AGENT,
};

const IOS_CLIENT_SPEC: InnerTubeClientSpec = {
  name: 'IOS',
  context: INNERTUBE_IOS_CONTEXT,
  headers: {
    'User-Agent': IOS_USER_AGENT,
    'X-YouTube-Client-Name': '5',
    'X-YouTube-Client-Version': '19.29.1',
    'Content-Type': 'application/json',
  },
  streamUserAgent: IOS_USER_AGENT,
};

async function queryInnerTubePlayerWithClient(
  videoId: string,
  spec: InnerTubeClientSpec
): Promise<ResolvedAudioStream> {
  const playerData = await httpPostJson<InnerTubePlayerResponse>(
    'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
    {
      context: spec.context,
      videoId,
    },
    spec.headers,
    YOUTUBE_PLAYER_TIMEOUT_MS
  );
  const extracted = extractDirectAudioUrlsFromPlayer(playerData);
  if (!extracted || extracted.urls.length === 0) {
    throw new Error(`InnerTube ${spec.name} returned no >60s audio url`);
  }

  return {
    url: extracted.urls[0],
    backupUrls: extracted.urls.slice(1),
    source: 'youtube_innertube',
    durationSec: extracted.durationSec,
    headers: {
      'User-Agent': spec.streamUserAgent,
      Referer: 'https://www.youtube.com/',
    },
  };
}

async function resolveVideoIdDualClients(videoId: string): Promise<ResolvedAudioStream> {
  return await withTimeout(
    Promise.any([
      queryInnerTubePlayerWithClient(videoId, ANDROID_VR_CLIENT_SPEC),
      queryInnerTubePlayerWithClient(videoId, IOS_CLIENT_SPEC),
    ]),
    YOUTUBE_PLAYER_TIMEOUT_MS
  );
}

/**
 * Tier 1 Path 1:
 * Step A: Fetch YouTube search HTML via CapacitorHttp.get and extract first valid 11-char videoId.
 * Step B: Extract unencrypted >60s full-track audio in parallel via ANDROID_VR + IOS clients (6000ms timeout).
 */
async function resolveFromYouTubeAndroidVr(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) {
    try {
      return await resolveVideoIdDualClients(preferredVideoId.trim());
    } catch {
      // Fall through to HTML videoId search lookup
    }
  }

  const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const html = await httpGetText(
    searchUrl,
    {
      'User-Agent': WEB_USER_AGENT,
      'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8',
    },
    YOUTUBE_SEARCH_TIMEOUT_MS
  );

  const videoIds = html ? extractVideoIdsFromYouTubeHtml(html, 3) : [];
  if (videoIds.length === 0) {
    throw new Error('YouTube HTML search returned no 11-char videoId');
  }

  try {
    return await resolveVideoIdDualClients(videoIds[0]);
  } catch (err) {
    if (videoIds.length > 1) {
      return await Promise.any(
        videoIds.slice(1).map((vid) => resolveVideoIdDualClients(vid))
      );
    }
    throw err;
  }
}

function readCachedSoundCloudClientId(): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SC_CLIENT_ID_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: string; expiresAt?: number };
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      /^[a-zA-Z0-9]{24,48}$/.test(parsed.id) &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now()
    ) {
      return parsed.id;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedSoundCloudClientId(clientId: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(
      SC_CLIENT_ID_STORAGE_KEY,
      JSON.stringify({
        id: clientId,
        expiresAt: Date.now() + SC_CLIENT_ID_TTL_MS,
      })
    );
  } catch {
    // ignore storage errors
  }
}

function clearCachedSoundCloudClientId(): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SC_CLIENT_ID_STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

async function fetchActiveSoundCloudClientId(): Promise<string> {
  const cached = readCachedSoundCloudClientId();
  if (cached) return cached;

  const html = await httpGetText('https://soundcloud.com/', {}, 2200);
  if (!html) {
    throw new Error('Unable to reach soundcloud.com');
  }

  const scriptUrls: string[] = [];
  const scriptRegex = /src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"/g;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(html)) !== null) {
    if (match[1] && !scriptUrls.includes(match[1])) {
      scriptUrls.push(match[1]);
    }
  }

  const candidateBundles = scriptUrls.slice(-4).reverse();
  if (candidateBundles.length === 0) {
    throw new Error('No SoundCloud JS asset bundles found');
  }

  const clientId = await Promise.any(
    candidateBundles.map(async (jsUrl) => {
      const jsBody = await httpGetText(jsUrl, {}, 2200);
      if (!jsBody) throw new Error('Empty SoundCloud asset');
      const idMatch =
        jsBody.match(/client_id\s*:\s*"([a-zA-Z0-9]{32})"/) ||
        jsBody.match(/client_id=([a-zA-Z0-9]{32})/);
      if (!idMatch?.[1]) {
        throw new Error('No client_id in bundle');
      }
      return idMatch[1];
    })
  );

  writeCachedSoundCloudClientId(clientId);
  return clientId;
}

/**
 * Tier 1 Path 2: SoundCloud Public v2 API (>60s progressive MP3 stream)
 */
async function resolveFromSoundCloudV2(query: string): Promise<ResolvedAudioStream> {
  let clientId = await fetchActiveSoundCloudClientId();

  const runSearch = async (cid: string) => {
    const searchUrl = `https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(
      query
    )}&client_id=${encodeURIComponent(cid)}&limit=6`;
    return await httpGetJsonWithStatus<{
      collection?: Array<{
        duration?: number;
        media?: {
          transcodings?: Array<{
            url?: string;
            format?: { protocol?: string; mime_type?: string };
          }>;
        };
      }>;
    }>(searchUrl, { Referer: 'https://soundcloud.com/' }, 2400);
  };

  let searchRes = await runSearch(clientId);
  if (searchRes.status === 401 || searchRes.status === 403) {
    clearCachedSoundCloudClientId();
    clientId = await fetchActiveSoundCloudClientId();
    searchRes = await runSearch(clientId);
  }

  const items = searchRes.data?.collection || [];
  const fullTracks = items.filter(
    (item) =>
      typeof item.duration === 'number' &&
      item.duration > MIN_FULL_TRACK_DURATION_MS &&
      Array.isArray(item.media?.transcodings)
  );

  if (fullTracks.length === 0) {
    throw new Error('No full-track SoundCloud v2 results');
  }

  for (const track of fullTracks.slice(0, 3)) {
    const transcodings = track.media?.transcodings || [];
    const progressive =
      transcodings.find(
        (t) =>
          t.url &&
          t.format?.protocol === 'progressive' &&
          (!t.format?.mime_type || t.format.mime_type.includes('audio/mpeg'))
      ) || transcodings.find((t) => t.url && t.format?.protocol === 'progressive');

    if (!progressive?.url) continue;

    const sep = progressive.url.includes('?') ? '&' : '?';
    const resolveStreamEndpoint = `${progressive.url}${sep}client_id=${encodeURIComponent(clientId)}`;
    const resolvedJson = await httpGetJson<{ url?: string }>(resolveStreamEndpoint, 2000, {
      Referer: 'https://soundcloud.com/',
    });
    const streamUrl = resolvedJson?.url?.trim();
    if (!streamUrl || (!streamUrl.startsWith('https://') && !streamUrl.startsWith('http://'))) {
      continue;
    }

    const ok = await verifyStreamReachable(streamUrl, WEB_USER_AGENT, 'https://soundcloud.com/');
    if (!ok) continue;

    return {
      url: streamUrl,
      backupUrls: [],
      source: 'soundcloud',
      durationSec: Math.round((track.duration || 0) / 1000),
      headers: {
        'User-Agent': WEB_USER_AGENT,
        Referer: 'https://soundcloud.com/',
      },
    };
  }

  throw new Error('No reachable SoundCloud progressive MP3 stream');
}

/**
 * Tier 1 Path 3: JioSaavn API (>60s AAC/MP4 full-track stream)
 */
async function resolveFromJioSaavn(query: string): Promise<ResolvedAudioStream> {
  const endpoints = [
    `https://saavn.dev/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
    `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(
      query
    )}&limit=5`,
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
      }>(endpoint, PATH_STEP_TIMEOUT_MS);

      const songs = data?.data?.results;
      if (!songs || songs.length === 0) throw new Error('No JioSaavn results');

      const collectedUrls: string[] = [];
      let durationSec: number | undefined;

      for (const song of songs) {
        const d = Number(song.duration);
        if (!Number.isFinite(d) || d <= MIN_FULL_TRACK_DURATION_SEC) {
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
            if (!durationSec) {
              durationSec = Math.round(d);
            }
          }
        }
        if (collectedUrls.length >= 2) break;
      }

      if (collectedUrls.length === 0) throw new Error('No JioSaavn >60s downloadUrl');
      const reachable = await verifyStreamReachable(collectedUrls[0], WEB_USER_AGENT);
      if (!reachable) throw new Error('JioSaavn stream failed Range 0-1024 probe');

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
 * Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths throw/fail):
 * Deezer 30s MP3 preview.
 */
async function resolveFromDeezer(query: string): Promise<ResolvedAudioStream> {
  const endpoint = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=3`;
  const data = await httpGetJson<{
    data?: Array<{
      preview?: string;
      duration?: number;
    }>;
  }>(endpoint, PATH_STEP_TIMEOUT_MS);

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
 * Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths throw/fail):
 * iTunes Store Indonesia 30s M4A preview.
 */
async function resolveFromItunesIndonesia(query: string): Promise<ResolvedAudioStream> {
  const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(
    query
  )}&country=ID&media=music&entity=song&limit=3`;
  const itunesData = await httpGetJson<{
    results?: Array<{ previewUrl?: string; trackTimeMillis?: number }>;
  }>(endpoint, PATH_STEP_TIMEOUT_MS);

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
 * Two-Tier Sequential Full-Track Resolver:
 * - TIER 1 (5s timeout, parallel ONLY among >60s full-track sources):
 *   1) YouTube InnerTube ANDROID_VR (bypasses poToken & cipher)
 *   2) SoundCloud Public v2 API (dynamic client_id + progressive MP3)
 *   3) JioSaavn API (320kbps/160kbps >60s)
 *   Every Tier 1 candidate is verified via Range: bytes=0-1024 (200/206).
 * - TIER 2 (ONLY runs if ALL Tier 1 sources fail/timeout):
 *   iTunes ID / Deezer 30s preview emergency fallback.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // TIER 1: Full-track sources ONLY (never race 30s previews here)
  try {
    const tier1Result = await withTimeout(
      Promise.any([
        resolveFromYouTubeAndroidVr(trimmed, preferredVideoId),
        resolveFromSoundCloudV2(trimmed),
        resolveFromJioSaavn(trimmed),
      ]),
      TIER1_TIMEOUT_MS
    );
    if (tier1Result?.url) {
      return tier1Result;
    }
  } catch {
    // All Tier 1 full-track paths failed or timed out -> proceed to Tier 2 emergency fallback
  }

  // TIER 2: Emergency 30s preview fallback ONLY when Tier 1 returned null/threw
  const [itunesSettled, deezerSettled] = await Promise.allSettled([
    resolveFromItunesIndonesia(trimmed),
    resolveFromDeezer(trimmed),
  ]);

  const orderedPreviews: ResolvedAudioStream[] = [];
  if (itunesSettled.status === 'fulfilled' && itunesSettled.value?.url) {
    orderedPreviews.push(itunesSettled.value);
  }
  if (deezerSettled.status === 'fulfilled' && deezerSettled.value?.url) {
    orderedPreviews.push(deezerSettled.value);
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
