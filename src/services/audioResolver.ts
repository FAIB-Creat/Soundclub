import { Capacitor, CapacitorHttp } from '@capacitor/core';

export type ResolvedAudioSource =
  | 'jiosaavn'
  | 'soundcloud'
  | 'youtube_innertube'
  | 'bilibili'
  | 'audius'
  | 'invidious'
  | 'netease'
  | 'piped'
  | 'itunes'
  | 'deezer';

export interface ResolvedAudioStream {
  primaryUrl: string;
  url: string;
  backupUrls: string[];
  candidateUrls: string[];
  source: ResolvedAudioSource;
  durationSec?: number;
  headers?: Record<string, string>;
  headersByUrl?: Record<string, Record<string, string>>;
}

const STEP_A_TIMEOUT_MS = 2500;
const STEP_B_TIMEOUT_MS = 5500;
const STEP_B_COLLECT_GRACE_MS = 380;
const YOUTUBE_SEARCH_TIMEOUT_MS = 2600;
const YOUTUBE_PLAYER_TIMEOUT_MS = 3200;
const PATH_STEP_TIMEOUT_MS = 3000;
const RANGE_VERIFY_TIMEOUT_MS = 2200;
const MIN_FULL_TRACK_DURATION_MS = 90_000;
const MIN_FULL_TRACK_DURATION_SEC = 90;

const INVIDIOUS_PROXIED_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yewtu.be',
  'https://invidious.privacyredirect.com',
];

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://api.piped.private.coffee',
  'https://pipedapi.adminforge.de',
];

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
    if (
      lower === 'user-agent' ||
      lower === 'referer' ||
      lower === 'origin' ||
      lower === 'cookie'
    ) {
      continue;
    }
    safe[k] = v;
  }
  return safe;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs = STEP_B_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error(`Timeout after ${timeoutMs}ms`));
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

/**
 * Dual-method GET JSON:
 * Try CapacitorHttp.get when running on native Capacitor, with automatic fallback to fetch().
 * Wrapped in isolated try/catch blocks so a transport failure never throws unhandled errors.
 */
async function httpGetJson<T>(
  url: string,
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<T | null> {
  if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
    try {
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
      if (res && res.status >= 200 && res.status < 300 && res.data !== undefined && res.data !== null) {
        if (typeof res.data === 'string') {
          try {
            return JSON.parse(res.data) as T;
          } catch {
            // Fall through to fetch fallback if non-JSON string returned
          }
        } else {
          return res.data as T;
        }
      }
    } catch {
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function') return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const reqHeaders = filterBrowserSafeHeaders({
      'User-Agent': WEB_USER_AGENT,
      Accept: 'application/json',
      ...headers,
    });
    const res = await fetch(url, {
      ...(ctrl ? { signal: ctrl.signal } : {}),
      headers: reqHeaders,
      redirect: 'follow',
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Dual-method GET Text:
 * Try CapacitorHttp.get when native, automatically falling back to fetch().
 */
async function httpGetText(
  url: string,
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  headers: Record<string, string> = {}
): Promise<string | null> {
  if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
    try {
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
      if (res && res.status >= 200 && res.status < 300 && typeof res.data === 'string') {
        return res.data;
      }
    } catch {
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function') return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const reqHeaders = filterBrowserSafeHeaders({
      'User-Agent': WEB_USER_AGENT,
      Accept: 'text/html,application/javascript,text/plain,*/*',
      ...headers,
    });
    const res = await fetch(url, {
      ...(ctrl ? { signal: ctrl.signal } : {}),
      headers: reqHeaders,
      redirect: 'follow',
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Dual-method POST JSON:
 * Try CapacitorHttp.post when native, automatically falling back to fetch().
 */
async function httpPostJson<T>(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string>,
  timeoutMs = PATH_STEP_TIMEOUT_MS
): Promise<T | null> {
  if (isNativeCapacitor() && typeof CapacitorHttp?.post === 'function') {
    try {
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
      if (res && res.status >= 200 && res.status < 300 && res.data !== undefined && res.data !== null) {
        if (typeof res.data === 'string') {
          try {
            return JSON.parse(res.data) as T;
          } catch {
            // Fall through to fetch fallback
          }
        } else {
          return res.data as T;
        }
      }
    } catch {
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function') return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const reqHeaders = filterBrowserSafeHeaders({
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...headers,
    });
    const res = await fetch(url, {
      method: 'POST',
      ...(ctrl ? { signal: ctrl.signal } : {}),
      headers: reqHeaders,
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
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
  if (
    ct.includes('text/html') ||
    ct.includes('application/json') ||
    ct.includes('text/plain')
  ) {
    return false;
  }
  return (
    ct.startsWith('audio/') ||
    ct.startsWith('video/') ||
    ct.includes('application/octet-stream') ||
    ct.includes('binary/octet-stream')
  );
}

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

  if (isNodeRuntime() && typeof fetch === 'function') {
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

function buildResolvedStream(
  urls: string[],
  source: ResolvedAudioSource,
  durationSec?: number,
  headers?: Record<string, string>,
  headersByUrl?: Record<string, Record<string, string>>
): ResolvedAudioStream {
  const uniqueUrls: string[] = [];
  for (const raw of urls) {
    const u = (raw || '').trim();
    if (u && /^https?:\/\//i.test(u) && !uniqueUrls.includes(u)) {
      uniqueUrls.push(u);
    }
  }
  const resolvedHeadersByUrl: Record<string, Record<string, string>> = headersByUrl
    ? { ...headersByUrl }
    : {};
  if (headers) {
    for (const u of uniqueUrls) {
      if (!resolvedHeadersByUrl[u]) {
        resolvedHeadersByUrl[u] = headers;
      }
    }
  }
  const primaryUrl = uniqueUrls[0] || '';
  const backupUrls = uniqueUrls.slice(1);
  return {
    primaryUrl,
    url: primaryUrl,
    backupUrls,
    candidateUrls: uniqueUrls,
    source,
    ...(durationSec && durationSec > 0 ? { durationSec } : {}),
    ...(headers ? { headers } : {}),
    ...(Object.keys(resolvedHeadersByUrl).length > 0 ? { headersByUrl: resolvedHeadersByUrl } : {}),
  };
}

/**
 * Step A — Guaranteed Instant Backup (iTunes Indonesia + Deezer, 2500ms timeout).
 * Always secured first in parallel with Step B so playback NEVER fails with empty URLs.
 */
async function resolveFromItunesIndonesia(query: string): Promise<ResolvedAudioStream | null> {
  try {
    const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(
      query
    )}&country=ID&media=music&entity=song&limit=3`;
    const itunesData = await httpGetJson<{
      results?: Array<{ previewUrl?: string; trackTimeMillis?: number }>;
    }>(endpoint, STEP_A_TIMEOUT_MS);

    const results = Array.isArray(itunesData?.results) ? itunesData.results : [];
    const itunesUrls = results
      .map((r) => (r.previewUrl || '').trim())
      .filter((u) => /^https?:\/\//i.test(u));

    if (itunesUrls.length === 0) return null;

    const firstMatch = results.find((r) => Boolean(r.previewUrl));
    const durSec = firstMatch?.trackTimeMillis
      ? Math.round(firstMatch.trackTimeMillis / 1000)
      : undefined;
    return buildResolvedStream(itunesUrls, 'itunes', durSec, { 'User-Agent': WEB_USER_AGENT });
  } catch {
    return null;
  }
}

async function resolveFromDeezer(query: string): Promise<ResolvedAudioStream | null> {
  try {
    const endpoint = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=3`;
    const data = await httpGetJson<{
      data?: Array<{
        preview?: string;
        duration?: number;
      }>;
    }>(endpoint, STEP_A_TIMEOUT_MS);

    const items = Array.isArray(data?.data) ? data.data : [];
    const previews = items
      .map((item) => (item.preview || '').trim().replace(/^http:\/\//i, 'https://'))
      .filter((u) => /^https?:\/\//i.test(u));

    if (previews.length === 0) return null;

    const rawDur = Number(items[0]?.duration);
    const durSec = Number.isFinite(rawDur) && rawDur > 0 ? Math.round(rawDur) : undefined;
    return buildResolvedStream(previews, 'deezer', durSec, { 'User-Agent': WEB_USER_AGENT });
  } catch {
    return null;
  }
}

async function resolveStepAGuaranteedBackups(query: string): Promise<ResolvedAudioStream[]> {
  try {
    const settled = await withTimeout(
      Promise.allSettled([
        resolveFromItunesIndonesia(query),
        resolveFromDeezer(query),
      ]),
      STEP_A_TIMEOUT_MS
    );
    const out: ResolvedAudioStream[] = [];
    for (const r of settled) {
      if (r.status === 'fulfilled' && r.value?.primaryUrl) {
        out.push(r.value);
      }
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Step B Source 1:
 * Invidious Proxied Full-Track (`local=true` bypasses YouTube IP/poToken block).
 */
async function resolveFromSingleInvidiousProxied(
  instance: string,
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream> {
  try {
    let targetVideoId =
      preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())
        ? preferredVideoId.trim()
        : null;
    let lengthSec = 0;

    if (!targetVideoId) {
      const results = await httpGetJson<
        Array<{ videoId?: string; lengthSeconds?: number }>
      >(
        `${instance}/api/v1/search?q=${encodeURIComponent(query)}&type=video`,
        PATH_STEP_TIMEOUT_MS
      );
      const list = Array.isArray(results) ? results : [];
      const match = list.find(
        (item) =>
          item?.videoId &&
          /^[a-zA-Z0-9_-]{11}$/.test(item.videoId) &&
          typeof item.lengthSeconds === 'number' &&
          item.lengthSeconds > MIN_FULL_TRACK_DURATION_SEC
      );
      if (match?.videoId) {
        targetVideoId = match.videoId;
        lengthSec = Math.round(match.lengthSeconds || 0);
      }
    }

    if (!targetVideoId) {
      throw new Error(`No >90s Invidious hit on ${instance}`);
    }

    const proxied140 = `${instance}/latest_version?id=${encodeURIComponent(
      targetVideoId
    )}&itag=140&local=true`;
    const proxied18 = `${instance}/latest_version?id=${encodeURIComponent(
      targetVideoId
    )}&itag=18&local=true`;

    if (isNodeRuntime()) {
      const ok = await verifyStreamReachable(proxied140, { 'User-Agent': WEB_USER_AGENT });
      if (!ok) {
        throw new Error(`Invidious local=true stream unreachable on ${instance}`);
      }
    }

    return buildResolvedStream(
      [proxied140, proxied18],
      'invidious',
      lengthSec > MIN_FULL_TRACK_DURATION_SEC ? lengthSec : undefined,
      { 'User-Agent': WEB_USER_AGENT }
    );
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}

async function resolveFromInvidiousProxiedPool(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  try {
    return await Promise.any(
      INVIDIOUS_PROXIED_INSTANCES.map((instance) =>
        resolveFromSingleInvidiousProxied(instance, query, preferredVideoId)
      )
    );
  } catch {
    return null;
  }
}

/**
 * Step B Source 2:
 * Audius Open Streaming API (duration > 90s).
 */
async function resolveFromAudiusApi(query: string): Promise<ResolvedAudioStream | null> {
  const queryTokens = normalizeQueryTokens(query);
  const endpoints = [
    `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(
      query
    )}&limit=3`,
    `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(
      query
    )}&limit=3&app_name=Soundway`,
  ];

  for (const endpoint of endpoints) {
    try {
      const json = await httpGetJson<{
        data?: Array<{
          id?: string;
          title?: string;
          duration?: number;
          user?: { name?: string };
        }>;
      }>(endpoint, PATH_STEP_TIMEOUT_MS);

      const items = Array.isArray(json?.data) ? json.data : [];
      const scored = items
        .filter(
          (item) =>
            Boolean(item?.id) &&
            typeof item.duration === 'number' &&
            item.duration > MIN_FULL_TRACK_DURATION_SEC &&
            item.duration <= 660
        )
        .map((item) => {
          const meta = `${item.title || ''} ${item.user?.name || ''}`.toLowerCase();
          let matchedTokens = 0;
          for (const tok of queryTokens) {
            if (meta.includes(tok)) matchedTokens += 1;
          }
          const hasRemixPenalty =
            /\b(cover|karaoke|instrumental|remix|sped up|slowed)\b/i.test(meta) &&
            !/remix|cover/i.test(query)
              ? 1
              : 0;
          return {
            id: String(item.id),
            durationSec: Math.round(Number(item.duration)),
            matchedTokens,
            score: matchedTokens * 10 - hasRemixPenalty * 12,
          };
        })
        .filter((entry) => (queryTokens.length > 0 ? entry.matchedTokens >= 1 : true))
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0) {
        const best = scored[0];
        const primary = `https://discoveryprovider.audius.co/v1/tracks/${encodeURIComponent(
          best.id
        )}/stream`;
        const secondary = `https://api.audius.co/v1/tracks/${encodeURIComponent(
          best.id
        )}/stream?app_name=Soundway`;
        return buildResolvedStream([primary, secondary], 'audius', best.durationSec, {
          'User-Agent': WEB_USER_AGENT,
        });
      }
    } catch {
      // isolated try/catch per host
    }
  }

  return null;
}

/**
 * Step B Source 3:
 * YouTube IOS Client (with TVHTML5 & visitorData fallback) — itag=18 / itag=140 (>90s).
 */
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
      const isBadLen =
        parsedLen !== null && (parsedLen <= MIN_FULL_TRACK_DURATION_SEC || parsedLen > 720);
      if (/^[a-zA-Z0-9_-]{11}$/.test(vid) && !isBadLen && !ids.includes(vid)) {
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
    .sort((a, b) =>
      a.itag === 18 ? -1 : b.itag === 18 ? 1 : (b.bitrate || 0) - (a.bitrate || 0)
    );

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
  try {
    const html = await httpGetText(
      `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
      2000,
      { 'User-Agent': WEB_USER_AGENT }
    );
    if (!html) return undefined;
    const match = html.match(/"VISITOR_DATA"\s*:\s*"([^"]+)"/);
    return match?.[1] || undefined;
  } catch {
    return undefined;
  }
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
    throw new Error(`InnerTube ${clientMode} returned no >90s itag=18/140 stream`);
  }

  const verifiedUrls: string[] = [];
  for (const candidateUrl of extracted.urls.slice(0, 4)) {
    const ok = await verifyStreamReachable(candidateUrl, streamHeaders);
    if (ok && !verifiedUrls.includes(candidateUrl)) {
      verifiedUrls.push(candidateUrl);
    }
  }

  if (verifiedUrls.length === 0) {
    throw new Error(`InnerTube ${clientMode} stream failed reachability check`);
  }

  return buildResolvedStream(
    verifiedUrls,
    'youtube_innertube',
    extracted.durationSec,
    streamHeaders
  );
}

async function resolveVideoIdViaIosAndTv(
  videoId: string,
  visitorData?: string
): Promise<ResolvedAudioStream> {
  const effectiveVisitorData =
    visitorData || (await fetchEmbedVisitorData(videoId).catch(() => undefined));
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

  // Try IOS client search first (as requested), with clean fallback to WEB search
  try {
    const iosSearchPayload = await httpPostJson<{
      responseContext?: { visitorData?: string };
      [k: string]: unknown;
    }>(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        context: {
          client: IOS_CLIENT,
        },
        query: searchQuery,
      },
      {
        'User-Agent': IOS_USER_AGENT,
        'X-YouTube-Client-Name': '5',
        'X-YouTube-Client-Version': '19.29.1',
        'Content-Type': 'application/json',
      },
      YOUTUBE_SEARCH_TIMEOUT_MS
    );

    if (iosSearchPayload) {
      const ids = extractVideoIdsFromInnerTubeSearch(iosSearchPayload, 3);
      if (ids.length > 0) {
        return {
          videoIds: ids,
          visitorData:
            typeof iosSearchPayload.responseContext?.visitorData === 'string'
              ? iosSearchPayload.responseContext.visitorData
              : undefined,
        };
      }
    }
  } catch {
    // Fall back to WEB search below
  }

  try {
    const webSearchPayload = await httpPostJson<{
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

    if (!webSearchPayload) return { videoIds: [] };
    return {
      videoIds: extractVideoIdsFromInnerTubeSearch(webSearchPayload, 3),
      visitorData:
        typeof webSearchPayload.responseContext?.visitorData === 'string'
          ? webSearchPayload.responseContext.visitorData
          : undefined,
    };
  } catch {
    return { videoIds: [] };
  }
}

async function resolveFromYouTubeIos(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  try {
    if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) {
      try {
        return await resolveVideoIdViaIosAndTv(preferredVideoId.trim());
      } catch {
        // Fall through to InnerTube search
      }
    }

    const { videoIds, visitorData } = await searchYouTubeInnerTubeVideoIds(query);
    if (videoIds.length === 0) return null;

    try {
      return await resolveVideoIdViaIosAndTv(videoIds[0], visitorData);
    } catch {
      if (videoIds.length > 1) {
        return await Promise.any(
          videoIds.slice(1).map((vid) => resolveVideoIdViaIosAndTv(vid, visitorData))
        );
      }
      return null;
    }
  } catch {
    return null;
  }
}

/**
 * Step B Source 4:
 * JioSaavn Decrypted API (direct .mp4 / .m4a CDN streams, >90s).
 */
async function resolveFromJioSaavnApi(query: string): Promise<ResolvedAudioStream | null> {
  try {
    const queryTokens = normalizeQueryTokens(query);
    const endpoints = [
      `https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(query)}&limit=5`,
      `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(
        query
      )}&limit=5`,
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
          (queryTokens.length <= 1
            ? entry.matchedTokens >= 1
            : entry.matchedTokens >= 2 && entry.ratio >= 0.5)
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
        return buildResolvedStream(verifiedUrls, 'jiosaavn', match.durSec, {
          'User-Agent': WEB_USER_AGENT,
        });
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Step B Source 5:
 * Bilibili Full-Track DASH Audio (>90s, strong Indonesian/Pop music catalog).
 */
async function resolveFromBilibiliAudio(query: string): Promise<ResolvedAudioStream | null> {
  try {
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
      .filter(
        (item) =>
          Boolean(item.bvid) &&
          item.durSec > MIN_FULL_TRACK_DURATION_SEC &&
          item.durSec <= 660
      )
      .sort((a, b) => b.score - a.score);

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
          const ordered = [candidate, ...candidateUrls.filter((u) => u !== candidate).slice(0, 2)];
          return buildResolvedStream(
            ordered,
            'bilibili',
            Math.round(realDur),
            biliStreamHeaders
          );
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Step B Source 6:
 * SoundCloud Public v2 API (progressive MP3 CDN stream, >90s).
 */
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
    // ignore storage errors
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
    // ignore storage errors
  }
}

async function resolveSoundCloudClientId(): Promise<string | null> {
  try {
    const cached = readCachedSoundCloudClientId();
    if (cached) return cached;

    const html = await httpGetText('https://soundcloud.com', 2400);
    if (!html) return null;
    const scriptMatches = Array.from(
      html.matchAll(/https:\/\/a-v2\.sndcdn\.com\/assets\/[^"'\s>]+\.js/g)
    ).map((m) => m[0]);

    for (const scriptUrl of scriptMatches.slice(-4).reverse()) {
      const js = await httpGetText(scriptUrl, 2200);
      if (!js) continue;
      const match = js.match(/client_id\s*[:=]\s*["']([a-zA-Z0-9]{24,40})["']/);
      if (match?.[1]) {
        writeCachedSoundCloudClientId(match[1]);
        return match[1];
      }
    }
  } catch {
    // ignore
  }
  return null;
}

async function resolveFromSoundCloud(query: string): Promise<ResolvedAudioStream | null> {
  try {
    const clientId = await resolveSoundCloudClientId();
    if (!clientId) return null;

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
      const progressive =
        transcodings.find(
          (t) =>
            t?.url &&
            t.format?.protocol === 'progressive' &&
            (t.format?.mime_type || '').toLowerCase().includes('audio/mpeg')
        ) || transcodings.find((t) => t?.url && t.format?.protocol === 'progressive');

      if (!progressive?.url) continue;
      const sep = progressive.url.includes('?') ? '&' : '?';
      const resolved = await httpGetJson<{ url?: string }>(
        `${progressive.url}${sep}client_id=${encodeURIComponent(clientId)}`,
        2400,
        scHeaders
      );
      const streamUrl = (resolved?.url || '').trim();
      if (!streamUrl.startsWith('http')) continue;

      const ok = await verifyStreamReachable(streamUrl, scHeaders);
      if (!ok) continue;

      return buildResolvedStream(
        [streamUrl],
        'soundcloud',
        Math.round(cand.durMs / 1000),
        scHeaders
      );
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Step B Source 7:
 * NetEase Cloud Music Full-Track API (>90s MP3 stream, Range verified against /404).
 */
async function resolveFromNetEaseMusic(query: string): Promise<ResolvedAudioStream | null> {
  try {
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
        const metaText = `${s.name || ''} ${(s.artists || [])
          .map((a) => a.name || '')
          .join(' ')}`.toLowerCase();
        let score = 0;
        for (const tok of queryTokens) {
          if (metaText.includes(tok)) score += 10;
        }
        if (
          /\b(cover|karaoke|instrumental|live|remix|sped up|slowed)\b/i.test(metaText) &&
          !/remix|live|cover/i.test(query)
        ) {
          score -= 15;
        }
        if (s.fee === 0 || s.fee === 8) score += 5;
        return { song: s, score };
      })
      .filter((entry) => entry.score >= (queryTokens.length > 0 ? 10 : 0))
      .sort((a, b) => b.score - a.score);

    for (const { song } of candidates.slice(0, 4)) {
      const streamUrl = `https://music.163.com/song/media/outer/url?id=${song.id}.mp3`;
      const ok = await verifyStreamReachable(streamUrl, neteaseHeaders);
      if (!ok) continue;

      return buildResolvedStream(
        [streamUrl],
        'netease',
        Math.round((song.duration || 0) / 1000),
        neteaseHeaders
      );
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Step B Source 8:
 * Piped Open Proxy Pool (>90s).
 */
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
  try {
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
    const urls = audioStreams.map((s) => s.url as string).slice(0, 3);
    const verified = await verifyStreamReachable(urls[0], headers);
    if (!verified) {
      throw new Error(`Piped stream unreachable on ${baseUrl}`);
    }

    return buildResolvedStream(urls, 'piped', Math.round(durationSec), headers);
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}

async function resolveFromPipedPool(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  try {
    return await Promise.any(
      PIPED_INSTANCES.map((instance) =>
        resolveFromSinglePipedInstance(instance, query, preferredVideoId)
      )
    );
  } catch {
    return null;
  }
}

const SOURCE_PRIORITY: Record<ResolvedAudioSource, number> = {
  jiosaavn: 1,
  soundcloud: 2,
  youtube_innertube: 3,
  bilibili: 4,
  netease: 5,
  audius: 6,
  invidious: 7,
  piped: 8,
  itunes: 9,
  deezer: 10,
};

/**
 * Unbreakable Multi-Step Audio Resolver:
 * - Step A (2500ms, always runs in parallel): iTunes Indonesia + Deezer guaranteed playable backups.
 * - Step B (5500ms parallel race via Promise.any + fast concurrent collection):
 *   1) Invidious Proxied Full-Track (`local=true`, itag=140 & itag=18)
 *   2) Audius Open Streaming (`discoveryprovider.audius.co` / `api.audius.co`)
 *   3) YouTube IOS Client (`youtubei/v1/search` + `youtubei/v1/player` with TVHTML5/visitorData fallback)
 *   4) Bilibili Full-Track DASH Audio
 *   5) JioSaavn Decrypted API
 *   6) SoundCloud Public v2 API
 *   7) NetEase Cloud Music Full-Track API
 *   8) Piped Open Pool
 * - Returns `{ primaryUrl, backupUrls, url, candidateUrls, ... }` with Step B full-track URLs FIRST,
 *   followed immediately by all guaranteed Step A iTunes ID & Deezer URLs.
 *   Never throws an unhandled exception.
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  try {
    const trimmed = (query || '').trim();
    if (!trimmed) return null;

    // Launch Step A (Guaranteed Backups) and Step B (Full-Track Race) simultaneously
    const stepAPromise = resolveStepAGuaranteedBackups(trimmed);

    const stepBWinners: ResolvedAudioStream[] = [];
    const runStepBSource = async (
      fn: () => Promise<ResolvedAudioStream | null>,
      label: string
    ): Promise<ResolvedAudioStream> => {
      try {
        const res = await fn();
        if (
          res &&
          res.primaryUrl &&
          (!res.durationSec || res.durationSec > MIN_FULL_TRACK_DURATION_SEC)
        ) {
          stepBWinners.push(res);
          return res;
        }
        throw new Error(`${label} returned no >90s stream`);
      } catch (err) {
        throw err instanceof Error ? err : new Error(`${label} failed`);
      }
    };

    const stepBTasks = [
      runStepBSource(
        () => resolveFromInvidiousProxiedPool(trimmed, preferredVideoId),
        'invidious_local'
      ),
      runStepBSource(() => resolveFromAudiusApi(trimmed), 'audius'),
      runStepBSource(() => resolveFromYouTubeIos(trimmed, preferredVideoId), 'youtube_ios'),
      runStepBSource(() => resolveFromBilibiliAudio(trimmed), 'bilibili'),
      runStepBSource(() => resolveFromJioSaavnApi(trimmed), 'jiosaavn'),
      runStepBSource(() => resolveFromSoundCloud(trimmed), 'soundcloud'),
      runStepBSource(() => resolveFromNetEaseMusic(trimmed), 'netease'),
      runStepBSource(() => resolveFromPipedPool(trimmed, preferredVideoId), 'piped'),
    ];

    try {
      await withTimeout(Promise.any(stepBTasks), STEP_B_TIMEOUT_MS);
      // Allow a brief grace window so co-finishing direct full-track sources & Step A settle cleanly
      await Promise.allSettled([
        stepAPromise,
        new Promise<void>((resolve) => setTimeout(resolve, STEP_B_COLLECT_GRACE_MS)),
      ]);
    } catch {
      // All Step B sources failed or timed out; ensure Step A backup promise has settled
      await stepAPromise;
    }

    const stepABackups = await stepAPromise.catch(() => [] as ResolvedAudioStream[]);

    const orderedFull = [...stepBWinners].sort(
      (a, b) => (SOURCE_PRIORITY[a.source] ?? 99) - (SOURCE_PRIORITY[b.source] ?? 99)
    );

    const combinedSources = [...orderedFull, ...stepABackups];
    if (combinedSources.length === 0) {
      return null;
    }

    const candidateUrls: string[] = [];
    const headersByUrl: Record<string, Record<string, string>> = {};
    let bestFullDuration: number | undefined;

    for (const src of combinedSources) {
      if (
        !bestFullDuration &&
        src.durationSec &&
        src.durationSec > MIN_FULL_TRACK_DURATION_SEC &&
        src.source !== 'itunes' &&
        src.source !== 'deezer'
      ) {
        bestFullDuration = src.durationSec;
      }
      const urlsForSource =
        src.candidateUrls && src.candidateUrls.length > 0
          ? src.candidateUrls
          : [src.primaryUrl || src.url, ...(src.backupUrls || [])];
      for (const u of urlsForSource) {
        if (u && /^https?:\/\//i.test(u) && !candidateUrls.includes(u)) {
          candidateUrls.push(u);
          const hdr = src.headersByUrl?.[u] || src.headers;
          if (hdr) headersByUrl[u] = hdr;
        }
      }
    }

    if (candidateUrls.length === 0) {
      return null;
    }

    const primarySource = combinedSources[0];
    return buildResolvedStream(
      candidateUrls,
      primarySource.source,
      bestFullDuration ?? primarySource.durationSec,
      headersByUrl[candidateUrls[0]] || primarySource.headers,
      headersByUrl
    );
  } catch {
    return null;
  }
}

export async function resolveAudioStream(
  title: string,
  artist: string,
  preferredVideoId?: string
): Promise<ResolvedAudioStream | null> {
  try {
    const query = `${title || ''} ${artist || ''}`.trim();
    return await resolveAudioStreamMultiSource(query, preferredVideoId);
  } catch {
    return null;
  }
}
