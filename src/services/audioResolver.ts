import { Capacitor, CapacitorHttp } from '@capacitor/core';

export type ResolvedAudioSource =
  | 'jiosaavn'
  | 'soundcloud'
  | 'youtube_innertube'
  | 'netease'
  | 'bilibili'
  | 'invidious'
  | 'piped'
  | 'deezer'
  | 'itunes';

export interface ResolvedAudioStream {
  url: string;
  backupUrls: string[];
  candidateUrls: string[];
  source: ResolvedAudioSource;
  durationSec?: number;
  headers?: Record<string, string>;
  headersByUrl?: Record<string, Record<string, string>>;
}

const TIER1_TIMEOUT_MS = 5500;
const YOUTUBE_SEARCH_TIMEOUT_MS = 2800;
const YOUTUBE_PLAYER_TIMEOUT_MS = 3400;
const PATH_STEP_TIMEOUT_MS = 3200;
const RANGE_VERIFY_TIMEOUT_MS = 2400;
const MIN_FULL_TRACK_DURATION_MS = 90_000;
const MIN_FULL_TRACK_DURATION_SEC = 90;

const INVIDIOUS_POOL_STORAGE_KEY = 'soundway_invidious_pool_v1';
const INVIDIOUS_POOL_TTL_MS = 6 * 60 * 60 * 1000;

const IOS_CLIENT = {
  clientName: 'IOS',
  clientVersion: '19.29.1',
  deviceMake: 'Apple',
  deviceModel: 'iPhone16,2',
  osName: 'iPhone',
  osVersion: '17.5.1.21F90',
  hl: 'id',
  gl: 'ID',
};

const IOS_USER_AGENT =
  'com.google.ios.youtube/19.29.1 (iPhone16,2; U; CPU iPhone OS 17_5_1 like Mac OS X)';

const TVHTML5_CLIENT = {
  clientName: 'TVHTML5',
  clientVersion: '7.20240724.13.00',
  hl: 'id',
  gl: 'ID',
};

const TVHTML5_EMBEDDED_CLIENT = {
  clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
  clientVersion: '2.0',
  hl: 'id',
  gl: 'ID',
};

const TVHTML5_USER_AGENT = 'Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version';

const WEB_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

const SC_CLIENT_ID_STORAGE_KEY = 'soundway_sc_client_id_v1';
const SC_CLIENT_ID_TTL_MS = 12 * 60 * 60 * 1000;
let memScClientId: { id: string; expiresAt: number } | null = null;

const FALLBACK_INVIDIOUS_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.fdn.fr',
  'https://yewtu.be',
  'https://invidious.nerdvpn.de',
];

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://api.piped.private.coffee',
  'https://pipedapi.adminforge.de',
];

let memInvidiousPool: { instances: string[]; expiresAt: number } | null = null;

function isNativeCapacitor(): boolean {
  try {
    return Boolean(Capacitor?.isNativePlatform?.());
  } catch {
    return false;
  }
}

function isNodeRuntime(): boolean {
  return typeof window === 'undefined' && !isNativeCapacitor();
}

function filterBrowserSafeHeaders(headers: Record<string, string>): Record<string, string> {
  if (isNativeCapacitor() || isNodeRuntime()) {
    return headers;
  }
  const safe: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    const lower = k.toLowerCase();
    if (lower === 'user-agent' || lower === 'referer' || lower === 'origin' || lower === 'cookie') continue;
    safe[k] = v;
  }
  return safe;
}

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

async function httpGetJson<T>(
  url: string,
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<T | null> {
  try {
    if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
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
        return (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as T;
      }
      return null;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const reqHeaders = filterBrowserSafeHeaders({
        'User-Agent': WEB_USER_AGENT,
        Accept: 'application/json',
        ...headers,
      });
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: reqHeaders,
        redirect: 'follow',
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

async function httpGetText(
  url: string,
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<string | null> {
  try {
    if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: {
            'User-Agent': WEB_USER_AGENT,
            Accept: 'text/html,application/javascript,text/plain,*/*',
            ...headers,
          },
          connectTimeout: timeoutMs,
          readTimeout: timeoutMs,
          responseType: 'text',
        }),
        timeoutMs
      );
      if (res.status >= 200 && res.status < 300 && typeof res.data === 'string') {
        return res.data;
      }
      return null;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const reqHeaders = filterBrowserSafeHeaders({
        'User-Agent': WEB_USER_AGENT,
        Accept: 'text/html,application/javascript,text/plain,*/*',
        ...headers,
      });
      const res = await fetch(url, {
        signal: ctrl.signal,
        headers: reqHeaders,
        redirect: 'follow',
      });
      if (!res.ok) return null;
      return await res.text();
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
  timeoutMs = PATH_STEP_TIMEOUT_MS
): Promise<T | null> {
  try {
    if (isNativeCapacitor() && typeof CapacitorHttp?.post === 'function') {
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
      const reqHeaders = filterBrowserSafeHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...headers,
      });
      const res = await fetch(url, {
        method: 'POST',
        signal: ctrl.signal,
        headers: reqHeaders,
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

function getHeaderCaseInsensitive(
  headers: Record<string, string> | undefined,
  name: string
): string {
  if (!headers) return '';
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target && typeof v === 'string') {
      return v;
    }
  }
  return '';
}

function isMediaContentType(contentTypeRaw: string): boolean {
  const ct = contentTypeRaw.trim().toLowerCase();
  if (!ct) return true;
  if (ct.includes('text/html') || ct.includes('application/json') || ct.includes('text/plain')) {
    return false;
  }
  return (
    ct.startsWith('audio/') ||
    ct.startsWith('video/') ||
    ct.includes('application/octet-stream') ||
    ct.includes('binary/octet-stream')
  );
}

/**
 * Verifies every Tier 1 stream URL with HTTP Range: bytes=0-2048.
 * Accepts ONLY HTTP 200/206 with non-HTML media Content-Type.
 */
async function verifyStreamReachable(
  url: string,
  headers: Record<string, string> = {}
): Promise<boolean> {
  if (!url || (!url.startsWith('https://') && !url.startsWith('http://'))) {
    return false;
  }

  const reqHeaders: Record<string, string> = {
    Range: 'bytes=0-2048',
    'User-Agent': WEB_USER_AGENT,
    ...headers,
  };

  if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
    try {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: reqHeaders,
          connectTimeout: RANGE_VERIFY_TIMEOUT_MS,
          readTimeout: RANGE_VERIFY_TIMEOUT_MS,
        }),
        RANGE_VERIFY_TIMEOUT_MS
      );
      if (res.status !== 200 && res.status !== 206) return false;
      const ct = getHeaderCaseInsensitive(res.headers as Record<string, string>, 'content-type');
      return isMediaContentType(ct);
    } catch {
      return false;
    }
  }

  if (isNodeRuntime()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), RANGE_VERIFY_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: reqHeaders,
        redirect: 'follow',
        signal: ctrl.signal,
      });
      const ct = res.headers.get('content-type') || '';
      const finalUrl = res.url || url;
      try {
        await res.body?.cancel();
      } catch {
        // ignore cancel errors
      }
      if (res.status !== 200 && res.status !== 206) return false;
      if (finalUrl.includes('music.163.com/404') || !isMediaContentType(ct)) return false;
      return true;
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  return true;
}

function parseClockLengthSeconds(raw?: string | number): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw > 0 ? Math.round(raw) : null;
  }
  if (!raw || typeof raw !== 'string') return null;
  const parts = raw
    .trim()
    .split(':')
    .map((p) => Number(p.replace(/\D+/g, '')));
  if (parts.some((n) => !Number.isFinite(n))) return null;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return null;
}

function normalizeQueryTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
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
      const isTooShortOrTooLong =
        parsedLen !== null && (parsedLen <= MIN_FULL_TRACK_DURATION_SEC || parsedLen > 720);
      if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !isTooShortOrTooLong && !ids.includes(vid)) {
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

function extractMuxedOrAudioUrlsFromPlayer(data: InnerTubePlayerResponse | null): {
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

  const formats = Array.isArray(data.streamingData.formats) ? data.streamingData.formats : [];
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

  const validMuxed = formats
    .filter((f) => {
      if (!f || typeof f.url !== 'string' || !f.url.startsWith('http')) return false;
      if (f.signatureCipher || f.cipher) return false;
      const mime = (f.mimeType || '').toLowerCase();
      if (f.itag !== 18 && !mime.startsWith('video/mp4')) return false;
      return isFullTrackFormat(f);
    })
    .sort((a, b) => (a.itag === 18 ? -1 : b.itag === 18 ? 1 : (b.bitrate || 0) - (a.bitrate || 0)));

  const validAdaptiveAudio = adaptive
    .filter((f) => {
      if (!f || typeof f.url !== 'string' || !f.url.startsWith('http')) return false;
      if (f.signatureCipher || f.cipher) return false;
      const mime = (f.mimeType || '').toLowerCase();
      const isAudioTarget = f.itag === 140 || f.itag === 251 || mime.startsWith('audio/');
      if (!isAudioTarget) return false;
      return isFullTrackFormat(f);
    })
    .sort((a, b) => {
      const rank = (fmt: InnerTubeFormat): number => {
        const mime = (fmt.mimeType || '').toLowerCase();
        if (fmt.itag === 140) return 100;
        if (mime.startsWith('audio/mp4')) return 80;
        if (fmt.itag === 251) return 60;
        return 20;
      };
      const diff = rank(b) - rank(a);
      return diff !== 0 ? diff : (b.bitrate || 0) - (a.bitrate || 0);
    });

  // Prioritize itag=18 muxed MP4/AAC FIRST (bypasses poToken on googlevideo.com),
  // then adaptive audio fallbacks.
  const combined = [...validMuxed, ...validAdaptiveAudio];
  const urls: string[] = [];
  for (const f of combined) {
    if (f.url && !urls.includes(f.url)) {
      urls.push(f.url);
    }
  }
  if (urls.length === 0) return null;

  const approxFromFirst = Number(combined[0]?.approxDurationMs);
  const durationSec = hasVideoDur
    ? Math.round(videoDurSec)
    : Number.isFinite(approxFromFirst) && approxFromFirst > MIN_FULL_TRACK_DURATION_MS
    ? Math.round(approxFromFirst / 1000)
    : undefined;

  return { urls, durationSec };
}

async function fetchEmbedVisitorData(videoId: string): Promise<string | undefined> {
  const html = await httpGetText(
    `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
    2200,
    { 'User-Agent': WEB_USER_AGENT }
  );
  if (!html) return undefined;
  const match = html.match(/"VISITOR_DATA"\s*:\s*"([^"]+)"/);
  return match?.[1] || undefined;
}

async function queryInnerTubePlayerClient(
  videoId: string,
  clientMode: 'IOS' | 'TVHTML5' | 'TVHTML5_EMBEDDED',
  visitorData?: string
): Promise<ResolvedAudioStream> {
  const isIos = clientMode === 'IOS';
  const isEmbedded = clientMode === 'TVHTML5_EMBEDDED';
  const context: Record<string, unknown> = {
    client: {
      ...(isIos ? IOS_CLIENT : isEmbedded ? TVHTML5_EMBEDDED_CLIENT : TVHTML5_CLIENT),
      ...(visitorData ? { visitorData } : {}),
    },
    ...(isEmbedded ? { thirdParty: { embedUrl: 'https://www.youtube.com/' } } : {}),
  };

  const apiHeaders: Record<string, string> = isIos
    ? {
        'User-Agent': IOS_USER_AGENT,
        'X-YouTube-Client-Name': '5',
        'X-YouTube-Client-Version': '19.29.1',
        'Content-Type': 'application/json',
      }
    : {
        'User-Agent': TVHTML5_USER_AGENT,
        'X-YouTube-Client-Name': isEmbedded ? '85' : '7',
        'X-YouTube-Client-Version': isEmbedded ? '2.0' : '7.20240724.13.00',
        Origin: 'https://www.youtube.com',
        Referer: 'https://www.youtube.com/',
        'Content-Type': 'application/json',
      };

  const streamUserAgent = isIos ? IOS_USER_AGENT : TVHTML5_USER_AGENT;
  const streamHeaders: Record<string, string> = {
    'User-Agent': streamUserAgent,
    Referer: 'https://www.youtube.com/',
  };

  const playerData = await httpPostJson<InnerTubePlayerResponse>(
    'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
    {
      context,
      videoId,
      contentCheckOk: true,
      racyCheckOk: true,
    },
    apiHeaders,
    YOUTUBE_PLAYER_TIMEOUT_MS
  );

  const extracted = extractMuxedOrAudioUrlsFromPlayer(playerData);
  if (!extracted || extracted.urls.length === 0) {
    throw new Error(`InnerTube ${clientMode} returned no >90s itag=18/audio stream`);
  }

  const verifiedUrls: string[] = [];
  for (const candidateUrl of extracted.urls.slice(0, 4)) {
    const ok = await verifyStreamReachable(candidateUrl, streamHeaders);
    if (ok && !verifiedUrls.includes(candidateUrl)) {
      verifiedUrls.push(candidateUrl);
    }
  }

  if (verifiedUrls.length === 0) {
    throw new Error(`InnerTube ${clientMode} stream failed Range 0-2048 verification`);
  }

  const headersByUrl: Record<string, Record<string, string>> = {};
  for (const u of verifiedUrls) {
    headersByUrl[u] = streamHeaders;
  }

  return {
    url: verifiedUrls[0],
    backupUrls: verifiedUrls.slice(1),
    candidateUrls: verifiedUrls,
    source: 'youtube_innertube',
    durationSec: extracted.durationSec,
    headers: streamHeaders,
    headersByUrl,
  };
}

async function resolveVideoIdViaIosAndTv(
  videoId: string,
  visitorData?: string
): Promise<ResolvedAudioStream> {
  const effectiveVisitorData = visitorData || (await fetchEmbedVisitorData(videoId).catch(() => undefined));
  return await Promise.any([
    queryInnerTubePlayerClient(videoId, 'IOS', effectiveVisitorData),
    queryInnerTubePlayerClient(videoId, 'TVHTML5', effectiveVisitorData),
    queryInnerTubePlayerClient(videoId, 'TVHTML5_EMBEDDED', effectiveVisitorData),
  ]);
}

async function searchYouTubeInnerTubeVideoIds(
  query: string
): Promise<{ videoIds: string[]; visitorData?: string }> {
  const searchQuery = /official audio/i.test(query) ? query : `${query} official audio`;
  const searchPayload = await httpPostJson<{
    responseContext?: { visitorData?: string };
    [k: string]: unknown;
  }>(
    'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
    {
      context: {
        client: {
          clientName: 'WEB',
          clientVersion: '2.20240726.00.00',
          hl: 'id',
          gl: 'ID',
        },
      },
      query: searchQuery,
    },
    {
      'User-Agent': WEB_USER_AGENT,
      Origin: 'https://www.youtube.com',
      Referer: 'https://www.youtube.com/',
      'Content-Type': 'application/json',
    },
    YOUTUBE_SEARCH_TIMEOUT_MS
  );

  if (!searchPayload) return { videoIds: [] };
  const visitorData =
    typeof searchPayload.responseContext?.visitorData === 'string'
      ? searchPayload.responseContext.visitorData
      : undefined;
  return {
    videoIds: extractVideoIdsFromInnerTubeSearch(searchPayload, 3),
    visitorData,
  };
}

/**
 * Tier 1 Source 1:
 * YouTube Muxed itag=18 (IOS, TVHTML5 & TVHTML5_SIMPLY_EMBEDDED_PLAYER) with visitorData & matching User-Agent.
 */
async function resolveFromYouTubeMuxed(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) {
    try {
      return await resolveVideoIdViaIosAndTv(preferredVideoId.trim());
    } catch {
      // Fall through to InnerTube search
    }
  }

  const { videoIds, visitorData } = await searchYouTubeInnerTubeVideoIds(query);
  if (videoIds.length === 0) {
    throw new Error('YouTube search returned no >90s videoId');
  }

  try {
    return await resolveVideoIdViaIosAndTv(videoIds[0], visitorData);
  } catch (err) {
    if (videoIds.length > 1) {
      return await Promise.any(
        videoIds.slice(1).map((vid) => resolveVideoIdViaIosAndTv(vid, visitorData))
      );
    }
    throw err;
  }
}

/**
 * Tier 1 Source 2:
 * JioSaavn Decrypted API (direct .mp4 / .m4a CDN streams, >90s, strict token match).
 */
async function resolveFromJioSaavnApi(query: string): Promise<ResolvedAudioStream> {
  const queryTokens = normalizeQueryTokens(query);
  const endpoints = [
    `https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
    `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(query)}&limit=5`,
    `https://saavn.dev/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
  ];

  const payload = await Promise.any(
    endpoints.map(async (ep) => {
      const json = await httpGetJson<{
        data?: {
          results?: Array<{
            name?: string;
            duration?: number | string;
            artists?: { primary?: Array<{ name?: string }> };
            primaryArtists?: string;
            downloadUrl?: Array<{ quality?: string; url?: string; link?: string }>;
          }>;
        };
      }>(ep, PATH_STEP_TIMEOUT_MS);
      const list = Array.isArray(json?.data?.results) ? json.data.results : [];
      if (list.length === 0) throw new Error('Empty JioSaavn results');
      return list;
    })
  );

  const scored = payload
    .map((item) => {
      const durSec = Math.round(Number(item.duration || 0));
      const artistText =
        item.artists?.primary?.map((a) => a.name || '').join(' ') || item.primaryArtists || '';
      const meta = `${item.name || ''} ${artistText}`.toLowerCase();
      let matchedTokens = 0;
      for (const tok of queryTokens) {
        if (meta.includes(tok)) matchedTokens += 1;
      }
      const ratio = queryTokens.length > 0 ? matchedTokens / queryTokens.length : 1;
      return { item, durSec, matchedTokens, ratio };
    })
    .filter(
      (entry) =>
        entry.durSec > MIN_FULL_TRACK_DURATION_SEC &&
        entry.durSec <= 660 &&
        (queryTokens.length <= 1 ? entry.matchedTokens >= 1 : entry.matchedTokens >= 2 && entry.ratio >= 0.5)
    )
    .sort((a, b) => b.ratio - a.ratio);

  for (const match of scored.slice(0, 2)) {
    const rawDownloads = (match.item.downloadUrl || [])
      .map((d) => ({
        url: (d.url || d.link || '').trim().replace(/^http:\/\//i, 'https://'),
        qualityNum: Number((d.quality || '').replace(/\D+/g, '')) || 0,
      }))
      .filter((d) => d.url.startsWith('https://'))
      .sort((a, b) => {
        const scoreExt = (u: string) => (/\.mp4|\.m4a/i.test(u) ? 10 : 0);
        const extDiff = scoreExt(b.url) - scoreExt(a.url);
        if (extDiff !== 0) return extDiff;
        const target = (q: number) => (q === 320 ? 300 : q === 160 ? 250 : q);
        return target(b.qualityNum) - target(a.qualityNum);
      })
      .map((d) => d.url);

    const verifiedUrls: string[] = [];
    for (const url of rawDownloads.slice(0, 3)) {
      const ok = await verifyStreamReachable(url, { 'User-Agent': WEB_USER_AGENT });
      if (ok && !verifiedUrls.includes(url)) {
        verifiedUrls.push(url);
      }
    }

    if (verifiedUrls.length > 0) {
      const headers = { 'User-Agent': WEB_USER_AGENT };
      const headersByUrl: Record<string, Record<string, string>> = {};
      for (const u of verifiedUrls) headersByUrl[u] = headers;
      return {
        url: verifiedUrls[0],
        backupUrls: verifiedUrls.slice(1),
        candidateUrls: verifiedUrls,
        source: 'jiosaavn',
        durationSec: match.durSec,
        headers,
        headersByUrl,
      };
    }
  }

  throw new Error('No matching >90s JioSaavn stream');
}

function readCachedSoundCloudClientId(): string | null {
  if (memScClientId && memScClientId.expiresAt > Date.now()) {
    return memScClientId.id;
  }
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(SC_CLIENT_ID_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: string; expiresAt?: number };
    if (parsed?.id && typeof parsed.expiresAt === 'number' && parsed.expiresAt > Date.now()) {
      memScClientId = { id: parsed.id, expiresAt: parsed.expiresAt };
      return parsed.id;
    }
  } catch {
    // ignore
  }
  return null;
}

function writeCachedSoundCloudClientId(id: string): void {
  const expiresAt = Date.now() + SC_CLIENT_ID_TTL_MS;
  memScClientId = { id, expiresAt };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SC_CLIENT_ID_STORAGE_KEY, JSON.stringify(memScClientId));
    }
  } catch {
    // ignore
  }
}

async function resolveSoundCloudClientId(): Promise<string | null> {
  const cached = readCachedSoundCloudClientId();
  if (cached) return cached;

  const html = await httpGetText('https://soundcloud.com', 2600);
  if (!html) return null;
  const scriptMatches = Array.from(
    html.matchAll(/https:\/\/a-v2\.sndcdn\.com\/assets\/[^"'\s>]+\.js/g)
  ).map((m) => m[0]);

  for (const scriptUrl of scriptMatches.slice(-4).reverse()) {
    const js = await httpGetText(scriptUrl, 2400);
    if (!js) continue;
    const match = js.match(/client_id\s*[:=]\s*["']([a-zA-Z0-9]{24,40})["']/);
    if (match?.[1]) {
      writeCachedSoundCloudClientId(match[1]);
      return match[1];
    }
  }
  return null;
}

/**
 * Tier 1 Source 3:
 * SoundCloud Public v2 API (progressive MP3 CDN stream, >90s).
 */
async function resolveFromSoundCloud(query: string): Promise<ResolvedAudioStream> {
  const clientId = await resolveSoundCloudClientId();
  if (!clientId) {
    throw new Error('SoundCloud client_id unavailable');
  }

  const scHeaders = {
    'User-Agent': WEB_USER_AGENT,
    Referer: 'https://soundcloud.com/',
  };

  const searchRes = await httpGetJson<{
    collection?: Array<{
      title?: string;
      duration?: number;
      user?: { username?: string };
      media?: {
        transcodings?: Array<{
          url?: string;
          format?: { protocol?: string; mime_type?: string };
        }>;
      };
    }>;
  }>(
    `https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(
      query
    )}&client_id=${encodeURIComponent(clientId)}&limit=5`,
    PATH_STEP_TIMEOUT_MS,
    scHeaders
  );

  const items = Array.isArray(searchRes?.collection) ? searchRes.collection : [];
  const queryTokens = normalizeQueryTokens(query);

  const candidates = items
    .map((item) => {
      const durMs = Number(item.duration || 0);
      const meta = `${item.title || ''} ${item.user?.username || ''}`.toLowerCase();
      let matchedTokens = 0;
      for (const tok of queryTokens) {
        if (meta.includes(tok)) matchedTokens += 1;
      }
      const score =
        matchedTokens * 10 -
        (/\b(cover|karaoke|instrumental|remix|sped up|slowed)\b/i.test(meta) &&
        !/remix|cover/i.test(query)
          ? 12
          : 0);
      return { item, durMs, matchedTokens, score };
    })
    .filter(
      (c) =>
        c.durMs > MIN_FULL_TRACK_DURATION_MS &&
        c.durMs <= 660_000 &&
        (queryTokens.length <= 1 ? c.matchedTokens >= 1 : c.matchedTokens >= 1)
    )
    .sort((a, b) => b.score - a.score);

  for (const cand of candidates.slice(0, 3)) {
    const transcodings = Array.isArray(cand.item.media?.transcodings)
      ? cand.item.media.transcodings
      : [];
    const progressive = transcodings.find(
      (t) =>
        t?.url &&
        t.format?.protocol === 'progressive' &&
        (t.format?.mime_type || '').toLowerCase().includes('audio/mpeg')
    ) || transcodings.find((t) => t?.url && t.format?.protocol === 'progressive');

    if (!progressive?.url) continue;
    const sep = progressive.url.includes('?') ? '&' : '?';
    const resolved = await httpGetJson<{ url?: string }>(
      `${progressive.url}${sep}client_id=${encodeURIComponent(clientId)}`,
      2600,
      scHeaders
    );
    const streamUrl = (resolved?.url || '').trim();
    if (!streamUrl.startsWith('http')) continue;

    const ok = await verifyStreamReachable(streamUrl, scHeaders);
    if (!ok) continue;

    return {
      url: streamUrl,
      backupUrls: [],
      candidateUrls: [streamUrl],
      source: 'soundcloud',
      durationSec: Math.round(cand.durMs / 1000),
      headers: scHeaders,
      headersByUrl: { [streamUrl]: scHeaders },
    };
  }

  throw new Error('No reachable >90s SoundCloud progressive MP3 stream');
}

/**
 * Tier 1 Source 2:
 * NetEase Cloud Music Full-Track API (>90s MP3 stream, Range verified against 404/HTML redirects).
 */
async function resolveFromNetEaseMusic(query: string): Promise<ResolvedAudioStream> {
  const neteaseHeaders: Record<string, string> = {
    'User-Agent': WEB_USER_AGENT,
    Referer: 'https://music.163.com/',
  };

  const searchUrl = `https://music.163.com/api/search/get?s=${encodeURIComponent(
    query
  )}&type=1&limit=6`;

  const searchData = await httpGetJson<{
    result?: {
      songs?: Array<{
        id?: number;
        name?: string;
        duration?: number;
        fee?: number;
        artists?: Array<{ name?: string }>;
      }>;
    };
  }>(searchUrl, PATH_STEP_TIMEOUT_MS, neteaseHeaders);

  const songs = Array.isArray(searchData?.result?.songs) ? searchData.result.songs : [];
  const queryTokens = normalizeQueryTokens(query);

  const candidates = songs
    .filter(
      (s) =>
        typeof s.id === 'number' &&
        s.id > 0 &&
        typeof s.duration === 'number' &&
        s.duration > MIN_FULL_TRACK_DURATION_MS &&
        s.duration <= 660_000
    )
    .map((s) => {
      const metaText = `${s.name || ''} ${(s.artists || []).map((a) => a.name || '').join(' ')}`.toLowerCase();
      let score = 0;
      for (const tok of queryTokens) {
        if (metaText.includes(tok)) score += 10;
      }
      if (/\b(cover|karaoke|instrumental|live|remix|sped up|slowed)\b/i.test(metaText) && !/remix|live|cover/i.test(query)) {
        score -= 15;
      }
      if (s.fee === 0 || s.fee === 8) score += 5;
      return { song: s, score };
    })
    .filter((entry) => entry.score >= (queryTokens.length > 0 ? 10 : 0))
    .sort((a, b) => b.score - a.score);

  if (candidates.length === 0) {
    throw new Error('No >90s NetEase song matches');
  }

  for (const { song } of candidates.slice(0, 4)) {
    const streamUrl = `https://music.163.com/song/media/outer/url?id=${song.id}.mp3`;
    const ok = await verifyStreamReachable(streamUrl, neteaseHeaders);
    if (!ok) continue;

    return {
      url: streamUrl,
      backupUrls: [],
      candidateUrls: [streamUrl],
      source: 'netease',
      durationSec: Math.round((song.duration || 0) / 1000),
      headers: neteaseHeaders,
      headersByUrl: { [streamUrl]: neteaseHeaders },
    };
  }

  throw new Error('NetEase stream candidates failed Range/Content-Type verification');
}

/**
 * Tier 1 Source 3:
 * Bilibili Full-Track DASH Audio Stream (>90s, with Referer: https://www.bilibili.com/).
 */
async function resolveFromBilibiliAudio(query: string): Promise<ResolvedAudioStream> {
  const biliApiHeaders: Record<string, string> = {
    'User-Agent': WEB_USER_AGENT,
    Referer: 'https://www.bilibili.com/',
    Cookie: 'buvid3=00000000-0000-0000-0000-000000000000infoc',
  };
  const biliStreamHeaders: Record<string, string> = {
    'User-Agent': WEB_USER_AGENT,
    Referer: 'https://www.bilibili.com/',
  };

  const searchUrl = `https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=${encodeURIComponent(
    query
  )}`;

  const searchRes = await httpGetJson<{
    code?: number;
    data?: {
      result?: Array<{
        bvid?: string;
        title?: string;
        author?: string;
        duration?: string | number;
      }>;
    };
  }>(searchUrl, PATH_STEP_TIMEOUT_MS, biliApiHeaders);

  const list = Array.isArray(searchRes?.data?.result) ? searchRes.data.result : [];
  const queryTokens = normalizeQueryTokens(query);
  const validItems = list
    .map((item) => {
      const durSec = parseClockLengthSeconds(item.duration) || 0;
      const cleanTitle = (item.title || '').replace(/<[^>]+>/g, ' ').toLowerCase();
      const meta = `${cleanTitle} ${(item.author || '').toLowerCase()}`;
      let score = 0;
      for (const tok of queryTokens) {
        if (meta.includes(tok)) score += 10;
      }
      if (/\b(cover|karaoke|instrumental|reaction|tutorial|chord|lirik only)\b/i.test(meta)) {
        score -= 12;
      }
      if (durSec >= 120 && durSec <= 420) {
        score += 8;
      }
      return {
        bvid: (item.bvid || '').trim(),
        durSec,
        score,
      };
    })
    .filter((item) => Boolean(item.bvid) && item.durSec > MIN_FULL_TRACK_DURATION_SEC && item.durSec <= 660)
    .sort((a, b) => b.score - a.score);

  if (validItems.length === 0) {
    throw new Error('No >90s Bilibili search results');
  }

  for (const item of validItems.slice(0, 3)) {
    const pageRes = await httpGetJson<{
      code?: number;
      data?: Array<{ cid?: number; duration?: number }>;
    }>(
      `https://api.bilibili.com/x/player/pagelist?bvid=${encodeURIComponent(item.bvid)}`,
      PATH_STEP_TIMEOUT_MS,
      biliStreamHeaders
    );

    const cid = pageRes?.data?.[0]?.cid;
    const realDur = Number(pageRes?.data?.[0]?.duration || item.durSec);
    if (!cid || !Number.isFinite(realDur) || realDur <= MIN_FULL_TRACK_DURATION_SEC) {
      continue;
    }

    const playRes = await httpGetJson<{
      code?: number;
      data?: {
        dash?: {
          audio?: Array<{
            baseUrl?: string;
            base_url?: string;
            backupUrl?: string[];
            backup_url?: string[];
            bandwidth?: number;
          }>;
        };
        durl?: Array<{ url?: string }>;
      };
    }>(
      `https://api.bilibili.com/x/player/playurl?bvid=${encodeURIComponent(
        item.bvid
      )}&cid=${encodeURIComponent(String(cid))}&fnval=16`,
      PATH_STEP_TIMEOUT_MS,
      biliStreamHeaders
    );

    const audioList = Array.isArray(playRes?.data?.dash?.audio)
      ? [...playRes.data.dash.audio].sort((a, b) => (b.bandwidth || 0) - (a.bandwidth || 0))
      : [];

    const candidateUrls: string[] = [];
    for (const a of audioList) {
      const main = a.baseUrl || a.base_url;
      if (main && /^https?:\/\//i.test(main) && !candidateUrls.includes(main)) {
        candidateUrls.push(main);
      }
      for (const b of [...(a.backupUrl || []), ...(a.backup_url || [])]) {
        if (b && /^https?:\/\//i.test(b) && !candidateUrls.includes(b)) {
          candidateUrls.push(b);
        }
      }
    }
    if (candidateUrls.length === 0 && Array.isArray(playRes?.data?.durl)) {
      for (const d of playRes.data.durl) {
        if (d?.url && /^https?:\/\//i.test(d.url) && !candidateUrls.includes(d.url)) {
          candidateUrls.push(d.url);
        }
      }
    }

    for (let i = 0; i < Math.min(candidateUrls.length, 3); i++) {
      const candidate = candidateUrls[i];
      const ok = await verifyStreamReachable(candidate, biliStreamHeaders);
      if (ok) {
        const list = [candidate, ...candidateUrls.filter((u) => u !== candidate).slice(0, 2)];
        const headersByUrl: Record<string, Record<string, string>> = {};
        for (const u of list) headersByUrl[u] = biliStreamHeaders;
        return {
          url: candidate,
          backupUrls: list.slice(1),
          candidateUrls: list,
          source: 'bilibili',
          durationSec: Math.round(realDur),
          headers: biliStreamHeaders,
          headersByUrl,
        };
      }
    }
  }

  throw new Error('No reachable >90s Bilibili DASH audio stream');
}

function readCachedInvidiousPool(): string[] | null {
  if (memInvidiousPool && memInvidiousPool.expiresAt > Date.now()) {
    return memInvidiousPool.instances;
  }
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(INVIDIOUS_POOL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { instances?: string[]; expiresAt?: number };
    if (
      Array.isArray(parsed?.instances) &&
      parsed.instances.length > 0 &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now()
    ) {
      memInvidiousPool = { instances: parsed.instances, expiresAt: parsed.expiresAt };
      return parsed.instances;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedInvidiousPool(instances: string[]): void {
  const expiresAt = Date.now() + INVIDIOUS_POOL_TTL_MS;
  memInvidiousPool = { instances, expiresAt };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(INVIDIOUS_POOL_STORAGE_KEY, JSON.stringify(memInvidiousPool));
    }
  } catch {
    // ignore storage errors
  }
}

async function getHealthyInvidiousInstances(): Promise<string[]> {
  const cached = readCachedInvidiousPool();
  if (cached) return cached;

  try {
    const raw = await httpGetJson<
      Array<
        [
          string,
          {
            type?: string;
            uri?: string;
            api?: boolean;
            monitor?: { uptime?: number; down?: boolean };
          }
        ]
      >
    >('https://api.invidious.io/instances.json?sort_by=health', 2500);

    if (Array.isArray(raw)) {
      const healthy: string[] = [];
      for (const entry of raw) {
        const meta = entry?.[1];
        if (!meta || meta.type !== 'https' || meta.api === false) continue;
        if (meta.monitor?.down) continue;
        const uri = (meta.uri || '').trim().replace(/\/+$/, '');
        if (uri.startsWith('https://') && !healthy.includes(uri)) {
          healthy.push(uri);
        }
        if (healthy.length >= 4) break;
      }
      if (healthy.length > 0) {
        writeCachedInvidiousPool(healthy);
        return healthy;
      }
    }
  } catch {
    // fallback to defaults
  }

  return FALLBACK_INVIDIOUS_INSTANCES;
}

function extractVideoIdFromPipedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})(?:[&?#]|$)/);
  return match?.[1] || null;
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
    const results = await httpGetJson<Array<{ videoId?: string; lengthSeconds?: number }>>(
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
    throw new Error(`No >90s Invidious search hit on ${baseUrl}`);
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
    throw new Error(`Invidious duration <= 90s on ${baseUrl}`);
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

  const headers = { 'User-Agent': WEB_USER_AGENT };
  const urls = audioFormats.map((f) => f.url as string);
  const verified = await verifyStreamReachable(urls[0], headers);
  if (!verified) {
    throw new Error(`Invidious stream unreachable on ${baseUrl}`);
  }

  const headersByUrl: Record<string, Record<string, string>> = {};
  for (const u of urls.slice(0, 3)) headersByUrl[u] = headers;
  return {
    url: urls[0],
    backupUrls: urls.slice(1, 3),
    candidateUrls: urls.slice(0, 3),
    source: 'invidious',
    durationSec: Math.round(durationSec),
    headers,
    headersByUrl,
  };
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
      items?: Array<{ url?: string; duration?: number }>;
    }>(`${baseUrl}/search?q=${encodeURIComponent(query)}&filter=music_songs`, PATH_STEP_TIMEOUT_MS);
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
    throw new Error(`No >90s Piped hit on ${baseUrl}`);
  }

  const streamData = await httpGetJson<{
    duration?: number;
    audioStreams?: Array<{ url?: string; mimeType?: string; bitrate?: number }>;
  }>(`${baseUrl}/streams/${encodeURIComponent(targetVideoId)}`, PATH_STEP_TIMEOUT_MS);

  const durationSec = Number(streamData?.duration || 0);
  if (!Number.isFinite(durationSec) || durationSec <= MIN_FULL_TRACK_DURATION_SEC) {
    throw new Error(`Piped stream duration <= 90s on ${baseUrl}`);
  }

  const audioStreams = Array.isArray(streamData?.audioStreams)
    ? streamData.audioStreams
        .filter((s) => s && typeof s.url === 'string' && s.url.startsWith('http'))
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))
    : [];

  if (audioStreams.length === 0) {
    throw new Error(`No Piped audioStreams on ${baseUrl}`);
  }

  const headers = { 'User-Agent': WEB_USER_AGENT };
  const urls = audioStreams.map((s) => s.url as string);
  const verified = await verifyStreamReachable(urls[0], headers);
  if (!verified) {
    throw new Error(`Piped stream unreachable on ${baseUrl}`);
  }

  const headersByUrl: Record<string, Record<string, string>> = {};
  for (const u of urls.slice(0, 3)) headersByUrl[u] = headers;
  return {
    url: urls[0],
    backupUrls: urls.slice(1, 3),
    candidateUrls: urls.slice(0, 3),
    source: 'piped',
    durationSec: Math.round(durationSec),
    headers,
    headersByUrl,
  };
}

/**
 * Tier 1 Source 6:
 * Live Health-Checked Invidious / Piped Pool (>90s).
 */
async function resolveFromHealthyInvidiousAndPipedPool(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  const healthyInvidious = await getHealthyInvidiousInstances();
  return await Promise.any([
    ...healthyInvidious
      .slice(0, 4)
      .map((instance) => resolveFromInvidiousInstance(instance, query, preferredVideoId)),
    ...PIPED_INSTANCES.map((instance) =>
      resolveFromSinglePipedInstance(instance, query, preferredVideoId)
    ),
  ]);
}

/**
 * Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths fail):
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
    candidateUrls: previews,
    source: 'deezer',
    durationSec: Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

/**
 * Tier 2 (Emergency Fallback ONLY if ALL Tier 1 full-track paths fail):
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
    candidateUrls: itunesUrls,
    source: 'itunes',
    durationSec: firstMatch?.trackTimeMillis
      ? Math.round(firstMatch.trackTimeMillis / 1000)
      : undefined,
    headers: { 'User-Agent': WEB_USER_AGENT },
  };
}

const SOURCE_PRIORITY: Record<ResolvedAudioSource, number> = {
  jiosaavn: 1,
  soundcloud: 2,
  youtube_innertube: 3,
  netease: 4,
  bilibili: 5,
  invidious: 6,
  piped: 7,
  itunes: 8,
  deezer: 9,
};

/**
 * Multi-Source Full-Track Candidate Pool Resolver:
 * - TIER 1 (5500ms bounded parallel collection across >90s full-track sources):
 *   1) JioSaavn Decrypted API (.mp4 / .m4a direct CDN)
 *   2) SoundCloud Public v2 API (progressive MP3 CDN)
 *   3) YouTube Muxed itag=18 (IOS, TVHTML5, TVHTML5_SIMPLY_EMBEDDED_PLAYER)
 *   4) NetEase Cloud Music Full-Track API (>90s MP3)
 *   5) Bilibili Full-Track DASH Audio (>90s)
 *   6) Live Health-Checked Invidious / Piped Pool (>90s)
 *   Collects ALL verified >90s candidateUrls[] in reliability order so silent-stall
 *   failover can immediately switch streams without falling back to 30s previews.
 * - TIER 2 (ONLY runs if ALL Tier 1 sources yield 0 URLs):
 *   iTunes ID / Deezer 30s preview emergency fallback.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const tier1Tasks = [
    withTimeout(resolveFromJioSaavnApi(trimmed), TIER1_TIMEOUT_MS),
    withTimeout(resolveFromSoundCloud(trimmed), TIER1_TIMEOUT_MS),
    withTimeout(resolveFromYouTubeMuxed(trimmed, preferredVideoId), TIER1_TIMEOUT_MS),
    withTimeout(resolveFromNetEaseMusic(trimmed), TIER1_TIMEOUT_MS),
    withTimeout(resolveFromBilibiliAudio(trimmed), TIER1_TIMEOUT_MS),
    withTimeout(resolveFromHealthyInvidiousAndPipedPool(trimmed, preferredVideoId), TIER1_TIMEOUT_MS),
  ];

  const settled = await Promise.allSettled(tier1Tasks);
  const fullTrackWinners = settled
    .filter(
      (r): r is PromiseFulfilledResult<ResolvedAudioStream> =>
        r.status === 'fulfilled' &&
        Boolean(r.value?.url) &&
        (!r.value.durationSec || r.value.durationSec > MIN_FULL_TRACK_DURATION_SEC)
    )
    .map((r) => r.value)
    .sort((a, b) => (SOURCE_PRIORITY[a.source] ?? 99) - (SOURCE_PRIORITY[b.source] ?? 99));

  if (fullTrackWinners.length > 0) {
    const candidateUrls: string[] = [];
    const headersByUrl: Record<string, Record<string, string>> = {};
    let bestDuration: number | undefined;

    for (const res of fullTrackWinners) {
      if (!bestDuration && res.durationSec && res.durationSec > MIN_FULL_TRACK_DURATION_SEC) {
        bestDuration = res.durationSec;
      }
      const urlsForSource =
        res.candidateUrls && res.candidateUrls.length > 0
          ? res.candidateUrls
          : [res.url, ...(res.backupUrls || [])];
      for (const u of urlsForSource) {
        if (u && /^https?:\/\//i.test(u) && !candidateUrls.includes(u)) {
          candidateUrls.push(u);
          const hdr = res.headersByUrl?.[u] || res.headers;
          if (hdr) headersByUrl[u] = hdr;
        }
      }
    }

    if (candidateUrls.length > 0) {
      const primary = fullTrackWinners[0];
      return {
        url: candidateUrls[0],
        backupUrls: candidateUrls.slice(1),
        candidateUrls,
        source: primary.source,
        durationSec: bestDuration ?? primary.durationSec,
        headers: headersByUrl[candidateUrls[0]] || primary.headers,
        headersByUrl,
      };
    }
  }

  // TIER 2: Emergency 30s preview fallback ONLY when ALL Tier 1 full-track sources fail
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
  const candidateUrls: string[] = [];
  for (const alt of orderedPreviews) {
    for (const u of [alt.url, ...(alt.backupUrls || [])]) {
      if (u && !candidateUrls.includes(u)) {
        candidateUrls.push(u);
      }
    }
  }

  return {
    ...primaryPreview,
    url: candidateUrls[0],
    backupUrls: candidateUrls.slice(1),
    candidateUrls,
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
