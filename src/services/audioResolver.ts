import { Capacitor, CapacitorHttp } from '@capacitor/core';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  source:
    | 'youtube_innertube'
    | 'soundcloud'
    | 'piped'
    | 'invidious'
    | 'deezer'
    | 'itunes';
  durationSec?: number;
  headers?: Record<string, string>;
}

const TIER1_TIMEOUT_MS = 6500;
const YOUTUBE_SEARCH_TIMEOUT_MS = 2800;
const YOUTUBE_EMBED_TIMEOUT_MS = 2200;
const YOUTUBE_PLAYER_TIMEOUT_MS = 3500;
const PATH_STEP_TIMEOUT_MS = 3000;
const RANGE_VERIFY_TIMEOUT_MS = 2000;
const MIN_FULL_TRACK_DURATION_MS = 65_000;
const MIN_FULL_TRACK_DURATION_SEC = 65;

const SC_CLIENT_ID_STORAGE_KEY = 'soundway_sc_client_id_v1';
const SC_CLIENT_ID_TTL_MS = 12 * 60 * 60 * 1000;

const INNERTUBE_ANDROID_VR_CLIENT = {
  clientName: 'ANDROID_VR',
  clientVersion: '1.56.21',
  deviceMake: 'Oculus',
  deviceModel: 'Quest 3',
  osName: 'Android',
  osVersion: '12L',
  hl: 'id',
  gl: 'ID',
};

const ANDROID_VR_USER_AGENT =
  'com.google.android.apps.youtube.vr.oculus/1.56.21 (Linux; U; Android 12L; eureka-user Build/SQ3A.220605.009.A1) Cronet/122.0.6261.105';

const TVHTML5_EMBED_USER_AGENT =
  'Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version';

const WEB_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36';

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://api.piped.private.coffee',
  'https://pipedapi.adminforge.de',
];

const INVIDIOUS_INSTANCE = 'https://inv.nadeko.net';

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
      Range: 'bytes=0-2048',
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

function parseClockLengthSeconds(raw?: string): number | null {
  if (!raw) return null;
  const parts = raw
    .trim()
    .split(':')
    .map((p) => Number(p.replace(/\D+/g, '')));
  if (parts.some((n) => !Number.isFinite(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function extractVideoIdsFromInnerTubeSearch(payload: unknown, limit = 4): string[] {
  const ids: string[] = [];
  const visited = new Set<unknown>();

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || ids.length >= limit) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item);
        if (ids.length >= limit) break;
      }
      return;
    }

    const record = node as Record<string, unknown>;
    const videoRenderer = record.videoRenderer as Record<string, unknown> | undefined;
    if (videoRenderer && typeof videoRenderer.videoId === 'string') {
      const vid = videoRenderer.videoId.trim();
      const lengthObj = videoRenderer.lengthText as { simpleText?: string } | undefined;
      const parsedLen = parseClockLengthSeconds(lengthObj?.simpleText);
      const isShort = parsedLen !== null && parsedLen <= MIN_FULL_TRACK_DURATION_SEC;
      if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !isShort && !ids.includes(vid)) {
        ids.push(vid);
      }
    }

    if (typeof record.videoId === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(record.videoId)) {
      const vid = record.videoId;
      if (!ids.includes(vid) && !record.reelWatchEndpoint) {
        ids.push(vid);
      }
    }

    for (const val of Object.values(record)) {
      if (val && typeof val === 'object') {
        walk(val);
        if (ids.length >= limit) break;
      }
    }
  };

  walk(payload);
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

async function fetchYouTubeVisitorData(videoId: string): Promise<string | undefined> {
  const embedHtml = await httpGetText(
    `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
    {
      'User-Agent': WEB_USER_AGENT,
      Referer: 'https://www.youtube.com/',
    },
    YOUTUBE_EMBED_TIMEOUT_MS
  );
  if (!embedHtml) return undefined;
  const match =
    embedHtml.match(/"VISITOR_DATA":"([^"]+)"/) ||
    embedHtml.match(/"visitorData":"([^"]+)"/);
  return match?.[1]?.trim() || undefined;
}

async function queryInnerTubePlayerClient(
  videoId: string,
  clientMode: 'ANDROID_VR' | 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
  visitorData?: string
): Promise<ResolvedAudioStream> {
  const isAndroidVr = clientMode === 'ANDROID_VR';
  const context = isAndroidVr
    ? {
        client: {
          ...INNERTUBE_ANDROID_VR_CLIENT,
          ...(visitorData ? { visitorData } : {}),
        },
      }
    : {
        client: {
          clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
          clientVersion: '2.0',
          hl: 'id',
          gl: 'ID',
          ...(visitorData ? { visitorData } : {}),
        },
        thirdParty: {
          embedUrl: 'https://www.youtube.com/',
        },
      };

  const headers: Record<string, string> = isAndroidVr
    ? {
        'User-Agent': ANDROID_VR_USER_AGENT,
        'X-YouTube-Client-Name': '28',
        'X-YouTube-Client-Version': '1.56.21',
        'Content-Type': 'application/json',
      }
    : {
        'User-Agent': TVHTML5_EMBED_USER_AGENT,
        'X-YouTube-Client-Name': '85',
        'X-YouTube-Client-Version': '2.0',
        Origin: 'https://www.youtube.com',
        Referer: 'https://www.youtube.com/',
        'Content-Type': 'application/json',
      };

  const streamUserAgent = isAndroidVr ? ANDROID_VR_USER_AGENT : TVHTML5_EMBED_USER_AGENT;

  const playerData = await httpPostJson<InnerTubePlayerResponse>(
    'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
    {
      context,
      videoId,
      ...(isAndroidVr
        ? {}
        : {
            playbackContext: {
              contentPlaybackContext: {
                signatureTimestamp: 20073,
              },
            },
          }),
    },
    headers,
    YOUTUBE_PLAYER_TIMEOUT_MS
  );

  const extracted = extractDirectAudioUrlsFromPlayer(playerData);
  if (!extracted || extracted.urls.length === 0) {
    throw new Error(`InnerTube ${clientMode} returned no >65s audio url`);
  }

  let verifiedPrimary: string | null = null;
  const remainingBackups: string[] = [];
  for (const candidateUrl of extracted.urls.slice(0, 3)) {
    if (!verifiedPrimary) {
      const ok = await verifyStreamReachable(
        candidateUrl,
        streamUserAgent,
        'https://www.youtube.com/'
      );
      if (ok) {
        verifiedPrimary = candidateUrl;
        continue;
      }
    }
    remainingBackups.push(candidateUrl);
  }

  if (!verifiedPrimary) {
    throw new Error(`InnerTube ${clientMode} stream failed Range 0-2048 verification`);
  }

  return {
    url: verifiedPrimary,
    backupUrls: remainingBackups,
    source: 'youtube_innertube',
    durationSec: extracted.durationSec,
    headers: {
      'User-Agent': streamUserAgent,
      Referer: 'https://www.youtube.com/',
    },
  };
}

async function resolveVideoIdWithVisitorData(videoId: string): Promise<ResolvedAudioStream> {
  const visitorData = await fetchYouTubeVisitorData(videoId);
  return await withTimeout(
    Promise.any([
      queryInnerTubePlayerClient(videoId, 'ANDROID_VR', visitorData),
      queryInnerTubePlayerClient(videoId, 'TVHTML5_SIMPLY_EMBEDDED_PLAYER', visitorData),
    ]),
    YOUTUBE_PLAYER_TIMEOUT_MS + YOUTUBE_EMBED_TIMEOUT_MS
  );
}

async function searchYouTubeInnerTubeVideoIds(query: string): Promise<string[]> {
  const searchQuery = /official audio/i.test(query) ? query : `${query} official audio`;
  const searchPayload = await httpPostJson<Record<string, unknown>>(
    'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
    {
      context: {
        client: {
          ...INNERTUBE_ANDROID_VR_CLIENT,
        },
      },
      query: searchQuery,
    },
    {
      'User-Agent': ANDROID_VR_USER_AGENT,
      'X-YouTube-Client-Name': '28',
      'X-YouTube-Client-Version': '1.56.21',
      'Content-Type': 'application/json',
    },
    YOUTUBE_SEARCH_TIMEOUT_MS
  );

  if (!searchPayload) return [];
  return extractVideoIdsFromInnerTubeSearch(searchPayload, 3);
}

/**
 * Tier 1 Source 1:
 * YouTube InnerTube JSON Search + /embed/{videoId} VISITOR_DATA + parallel
 * ANDROID_VR & TVHTML5_SIMPLY_EMBEDDED_PLAYER full-track audio (>65s).
 */
async function resolveFromYouTubeInnerTube(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) {
    try {
      return await resolveVideoIdWithVisitorData(preferredVideoId.trim());
    } catch {
      // Fall through to InnerTube JSON search lookup
    }
  }

  const videoIds = await searchYouTubeInnerTubeVideoIds(query);
  if (videoIds.length === 0) {
    throw new Error('YouTube InnerTube JSON search returned no >65s videoId');
  }

  try {
    return await resolveVideoIdWithVisitorData(videoIds[0]);
  } catch (err) {
    if (videoIds.length > 1) {
      return await Promise.any(
        videoIds.slice(1).map((vid) => resolveVideoIdWithVisitorData(vid))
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
 * Tier 1 Source 2: SoundCloud Public v2 API (>65s progressive MP3 stream)
 */
async function resolveFromSoundCloudV2(query: string): Promise<ResolvedAudioStream> {
  let clientId = await fetchActiveSoundCloudClientId();

  const runSearch = async (cid: string) => {
    const searchUrl = `https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(
      query
    )}&client_id=${encodeURIComponent(cid)}&limit=5`;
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
    throw new Error('No >65s SoundCloud v2 results');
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

function extractVideoIdFromPipedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})(?:[&?#]|$)/);
  return match?.[1] || null;
}

async function resolveFromSinglePipedInstance(
  baseUrl: string,
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  let targetVideoId =
    preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())
      ? preferredVideoId.trim()
      : null;

  if (!targetVideoId) {
    const searchData = await httpGetJson<{
      items?: Array<{ url?: string; duration?: number; type?: string }>;
    }>(
      `${baseUrl}/search?q=${encodeURIComponent(query)}&filter=music_songs`,
      PATH_STEP_TIMEOUT_MS
    );
    const items = Array.isArray(searchData?.items) ? searchData.items : [];
    const candidate = items.find(
      (item) =>
        typeof item.duration === 'number' &&
        item.duration > MIN_FULL_TRACK_DURATION_SEC &&
        Boolean(extractVideoIdFromPipedUrl(item.url))
    );
    targetVideoId = extractVideoIdFromPipedUrl(candidate?.url);
  }

  if (!targetVideoId) {
    throw new Error(`No >65s Piped search hit on ${baseUrl}`);
  }

  const streamData = await httpGetJson<{
    duration?: number;
    audioStreams?: Array<{
      url?: string;
      mimeType?: string;
      bitrate?: number;
      codec?: string;
    }>;
  }>(`${baseUrl}/streams/${encodeURIComponent(targetVideoId)}`, PATH_STEP_TIMEOUT_MS);

  const durationSec = Number(streamData?.duration || 0);
  if (!Number.isFinite(durationSec) || durationSec <= MIN_FULL_TRACK_DURATION_SEC) {
    throw new Error(`Piped stream duration <= 65s on ${baseUrl}`);
  }

  const audioStreams = Array.isArray(streamData?.audioStreams)
    ? streamData.audioStreams
        .filter((s) => s && typeof s.url === 'string' && s.url.startsWith('http'))
        .sort((a, b) => {
          const rank = (mime?: string) => {
            const m = (mime || '').toLowerCase();
            if (m.includes('mp4') || m.includes('m4a')) return 100;
            if (m.includes('webm') || m.includes('opus')) return 70;
            return 30;
          };
          const diff = rank(b.mimeType) - rank(a.mimeType);
          return diff !== 0 ? diff : (b.bitrate || 0) - (a.bitrate || 0);
        })
    : [];

  if (audioStreams.length === 0) {
    throw new Error(`No Piped audioStreams on ${baseUrl}`);
  }

  const urls = audioStreams.map((s) => s.url as string);
  const verified = await verifyStreamReachable(urls[0], WEB_USER_AGENT);
  if (!verified) {
    throw new Error(`Piped stream unreachable on ${baseUrl}`);
  }

  return {
    url: urls[0],
    backupUrls: urls.slice(1, 3),
    source: 'piped',
    durationSec: Math.round(durationSec),
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

async function resolveFromInvidiousInstance(
  baseUrl: string,
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  let targetVideoId =
    preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())
      ? preferredVideoId.trim()
      : null;

  if (!targetVideoId) {
    const results = await httpGetJson<
      Array<{ videoId?: string; lengthSeconds?: number }>
    >(
      `${baseUrl}/api/v1/search?q=${encodeURIComponent(query)}&type=video`,
      PATH_STEP_TIMEOUT_MS
    );
    const list = Array.isArray(results) ? results : [];
    const match = list.find(
      (item) =>
        item.videoId &&
        /^[a-zA-Z0-9_-]{11}$/.test(item.videoId) &&
        typeof item.lengthSeconds === 'number' &&
        item.lengthSeconds > MIN_FULL_TRACK_DURATION_SEC
    );
    targetVideoId = match?.videoId || null;
  }

  if (!targetVideoId) {
    throw new Error(`No >65s Invidious search hit on ${baseUrl}`);
  }

  const videoData = await httpGetJson<{
    lengthSeconds?: number;
    adaptiveFormats?: Array<{
      url?: string;
      type?: string;
      bitrate?: string | number;
    }>;
  }>(`${baseUrl}/api/v1/videos/${encodeURIComponent(targetVideoId)}`, PATH_STEP_TIMEOUT_MS);

  const durationSec = Number(videoData?.lengthSeconds || 0);
  if (!Number.isFinite(durationSec) || durationSec <= MIN_FULL_TRACK_DURATION_SEC) {
    throw new Error(`Invidious duration <= 65s on ${baseUrl}`);
  }

  const audioFormats = Array.isArray(videoData?.adaptiveFormats)
    ? videoData.adaptiveFormats
        .filter(
          (f) =>
            f &&
            typeof f.url === 'string' &&
            f.url.startsWith('http') &&
            (f.type || '').toLowerCase().startsWith('audio/')
        )
        .sort((a, b) => {
          const rank = (t?: string) => {
            const lower = (t || '').toLowerCase();
            if (lower.includes('mp4') || lower.includes('m4a')) return 100;
            if (lower.includes('webm') || lower.includes('opus')) return 70;
            return 30;
          };
          const diff = rank(b.type) - rank(a.type);
          if (diff !== 0) return diff;
          return (Number(b.bitrate) || 0) - (Number(a.bitrate) || 0);
        })
    : [];

  if (audioFormats.length === 0) {
    throw new Error(`No Invidious audio formats on ${baseUrl}`);
  }

  const urls = audioFormats.map((f) => f.url as string);
  const verified = await verifyStreamReachable(urls[0], WEB_USER_AGENT);
  if (!verified) {
    throw new Error(`Invidious stream unreachable on ${baseUrl}`);
  }

  return {
    url: urls[0],
    backupUrls: urls.slice(1, 3),
    source: 'invidious',
    durationSec: Math.round(durationSec),
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Tier 1 Source 3: Public Piped / Invidious Full-Track Instances (>65s)
 */
async function resolveFromPipedAndInvidious(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  return await Promise.any([
    ...PIPED_INSTANCES.map((instance) =>
      resolveFromSinglePipedInstance(instance, query, preferredVideoId)
    ),
    resolveFromInvidiousInstance(INVIDIOUS_INSTANCE, query, preferredVideoId),
  ]);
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
 * - TIER 1 (6500ms timeout, parallel ONLY among >65s full-track sources):
 *   1) YouTube InnerTube JSON Search + VISITOR_DATA Player (ANDROID_VR & TVHTML5_SIMPLY_EMBEDDED_PLAYER)
 *   2) SoundCloud Public v2 API (dynamic client_id + progressive MP3)
 *   3) Public Piped / Invidious Full-Track Instances (kavin.rocks, private.coffee, adminforge.de, inv.nadeko.net)
 *   Every Tier 1 candidate is verified via Range: bytes=0-2048 (200/206).
 * - TIER 2 (ONLY runs if ALL Tier 1 sources fail/timeout):
 *   iTunes ID / Deezer 30s preview emergency fallback.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  // TIER 1: Full-track sources ONLY (never accept duration <= 65s)
  try {
    const tier1Result = await withTimeout(
      Promise.any([
        resolveFromYouTubeInnerTube(trimmed, preferredVideoId),
        resolveFromSoundCloudV2(trimmed),
        resolveFromPipedAndInvidious(trimmed, preferredVideoId),
      ]),
      TIER1_TIMEOUT_MS
    );
    if (
      tier1Result?.url &&
      (!tier1Result.durationSec || tier1Result.durationSec > MIN_FULL_TRACK_DURATION_SEC)
    ) {
      return tier1Result;
    }
  } catch {
    // All Tier 1 full-track paths failed or timed out -> proceed to Tier 2 emergency fallback
  }

  // TIER 2: Emergency 30s preview fallback ONLY when Tier 1 fails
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
