import { Capacitor, CapacitorHttp } from '@capacitor/core';

export type ResolvedAudioSource =
  | 'jiosaavn'
  | 'soundcloud'
  | 'netease'
  | 'youtube_innertube'
  | 'piped'
  | 'invidious';

export interface SkipSegment {
  start: number;
  end: number;
}

export interface ResolvedAudioStream {
  primaryUrl: string;
  url: string;
  backupUrls: string[];
  candidateUrls: string[];
  source: ResolvedAudioSource;
  durationSec?: number;
  headers?: Record<string, string>;
  headersByUrl?: Record<string, Record<string, string>>;
  skipSegments?: SkipSegment[];
}

export interface ResolveAudioOptions {
  expectedTitle?: string;
  expectedArtist?: string;
  expectedDurationSec?: number | null;
  category?: string;
  signal?: AbortSignal;
}

const STEP_B_TIMEOUT_MS = 6500;
const YOUTUBE_SEARCH_TIMEOUT_MS = 2400;
const YOUTUBE_PLAYER_TIMEOUT_MS = 2800;
const PATH_STEP_TIMEOUT_MS = 2600;
const RANGE_VERIFY_TIMEOUT_MS = 1500;
const SPONSORBLOCK_TIMEOUT_MS = 900;
const INVIDIOUS_HEALTH_CACHE_KEY = 'soundway_invidious_health_pool_v1';
const INVIDIOUS_HEALTH_TTL_MS = 6 * 60 * 60 * 1000;
const MIN_FULL_TRACK_DURATION_MS = 70_000;
const MIN_FULL_TRACK_DURATION_SEC = 70;
const MAX_FULL_TRACK_DURATION_SEC = 480;
const MAX_FULL_TRACK_DURATION_MS = 480_000;
const MAX_DURATION_DELTA_SEC = 35;

const STRICT_FORBIDDEN_VARIANT_KEYWORDS = [
  'cover',
  'covered',
  'ai cover',
  'voice',
  'versi',
  'version',
  'karaoke',
  'instrumental',
  'acoustic',
  'akustik',
  'slowed',
  'reverb',
  'sped up',
  'nightcore',
  'pitched',
  'chipmunk',
  '8d',
] as const;

const CONDITIONAL_VARIANT_KEYWORDS = [
  'live',
  'remix',
  'koplo',
  'jedag',
] as const;

const OFFICIAL_LABEL_KEYWORDS = [
  'juni records',
  'hits records',
  'musica studios',
  'musica studio',
  'trinity optima',
  'sony music',
  'universal music',
  'warner music',
  'tuluscompany',
  'tulus company',
  'sun eater',
  'suneater',
  'aquarius musikindo',
  'nagaswara',
  'ascada musik',
  'emotion entertainment',
  '88rising',
  'republic records',
  'atlantic records',
  'columbia records',
  'interscope',
  'yg entertainment',
  'theblacklabel',
  'vevo',
] as const;

const VIDEO_ONLY_ITAG_RE =
  /(?:[?&]itag=)(133|134|135|136|137|138|160|242|243|244|245|246|247|248|271|278|298|299|302|303|308|313|315|394|395|396|397|398|399|400|401|402|571|694|695|696|697|698|699|700|701|702)(?:&|$)/i;

const INVIDIOUS_PROXIED_INSTANCES = [
  'https://inv.nadeko.net',
  'https://invidious.nerdvpn.de',
  'https://yewtu.be',
];

let memInvidiousPool: { instances: string[]; expiresAt: number } | null = null;
let invidiousPoolInFlight: Promise<string[]> | null = null;

const PIPED_INSTANCES = [
  'https://pipedapi.kavin.rocks',
  'https://api.piped.private.coffee',
  'https://pipedapi.adminforge.de',
];

const ANDROID_VR_CLIENT = {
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

const TV_EMBEDDED_CLIENT = {
  clientName: 'TVHTML5_SIMPLY_EMBEDDED_PLAYER',
  clientVersion: '2.0',
  hl: 'id',
  gl: 'ID',
};

const TV_EMBEDDED_USER_AGENT =
  'Mozilla/5.0 (ChromiumStylePlatform) Cobalt/Version';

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

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs = STEP_B_TIMEOUT_MS,
  signal?: AbortSignal
): Promise<T> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Aborted', 'AbortError'));
  }
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    const onAbort = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener('abort', onAbort);
      reject(new Error(`Timeout after ${timeoutMs}ms`));
    }, timeoutMs);
    signal?.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
        resolve(val);
      },
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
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
  headers: Record<string, string> = {},
  signal?: AbortSignal
): Promise<T | null> {
  if (signal?.aborted) return null;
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
        timeoutMs,
        signal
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
      if (signal?.aborted) return null;
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function' || signal?.aborted) return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onOuterAbort = () => ctrl?.abort();
  signal?.addEventListener('abort', onOuterAbort, { once: true });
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
    signal?.removeEventListener('abort', onOuterAbort);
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
  headers: Record<string, string> = {},
  signal?: AbortSignal
): Promise<string | null> {
  if (signal?.aborted) return null;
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
        timeoutMs,
        signal
      );
      if (res && res.status >= 200 && res.status < 300 && typeof res.data === 'string') {
        return res.data;
      }
    } catch {
      if (signal?.aborted) return null;
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function' || signal?.aborted) return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onOuterAbort = () => ctrl?.abort();
  signal?.addEventListener('abort', onOuterAbort, { once: true });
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
    signal?.removeEventListener('abort', onOuterAbort);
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
  timeoutMs = PATH_STEP_TIMEOUT_MS,
  signal?: AbortSignal
): Promise<T | null> {
  if (signal?.aborted) return null;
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
        timeoutMs,
        signal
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
      if (signal?.aborted) return null;
      // Automatic fallback to fetch() below
    }
  }

  if (typeof fetch !== 'function' || signal?.aborted) return null;

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onOuterAbort = () => ctrl?.abort();
  signal?.addEventListener('abort', onOuterAbort, { once: true });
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
    signal?.removeEventListener('abort', onOuterAbort);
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

function isPreviewAudioHostOrUrl(rawUrl: string): boolean {
  const lower = (rawUrl || '').toLowerCase();
  return (
    lower.includes('itunes.apple.com') ||
    lower.includes('audio-ssl.itunes.apple.com') ||
    lower.includes('dzcdn.net') ||
    lower.includes('cdnt-preview') ||
    lower.includes('cdns-preview')
  );
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeMatchPlain(input: string): string {
  return (input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractArtistGroupsNormalized(artist?: string): string[][] {
  if (!artist) return [];
  return artist
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/gi)
    .map((part) =>
      normalizeMatchPlain(part)
        .split(' ')
        .filter((t) => t && t !== 'official' && t !== 'topic' && t !== 'vevo' && t !== 'remix')
    )
    .filter((tokens) => tokens.length > 0);
}

/**
 * Evaluates a candidate upload by BOTH title and channelName/author:
 * - Hard-rejects cover/voice/altered uploads (including when keyword appears in channelName)
 * - Rejects unrelated third-party singers when channelName is known & does not match artist/label
 * - Scores official artist / "- Topic" / "Official" / "VEVO" / official record label channels +100
 * Returns `-1` if rejected, or `>= 0` priority score.
 */
export function evaluateOfficialArtistAndCover(
  candidateTitle: string,
  channelName: string,
  requestedTitle: string,
  requestedArtist?: string,
  category?: string
): number {
  const candTitle = candidateTitle || '';
  const candChannel = channelName || '';
  const candLower = candTitle.toLowerCase();
  const chanLower = candChannel.toLowerCase();
  const combinedLower = `${candLower} ${chanLower}`;
  const reqTitleLower = (requestedTitle || '').toLowerCase();
  const reqArtistLower = (requestedArtist || '').toLowerCase();
  const catLower = (category || '').toLowerCase();
  const isJedagCategory =
    catLower.includes('jedag') || catLower.includes('dj_remix') || catLower.includes('remix');

  // 1. Hard reject cover / voice / altered pitch/speed keywords in title OR channelName
  for (const kw of STRICT_FORBIDDEN_VARIANT_KEYWORDS) {
    const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
    if (re.test(combinedLower) && !re.test(reqTitleLower) && !re.test(reqArtistLower)) {
      return -1;
    }
  }

  for (const kw of CONDITIONAL_VARIANT_KEYWORDS) {
    const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, 'i');
    if (re.test(combinedLower)) {
      const allowedByCategory =
        isJedagCategory && (kw === 'remix' || kw === 'koplo' || kw === 'jedag');
      const allowedByCatDirect = Boolean(catLower) && re.test(catLower);
      if (
        !re.test(reqTitleLower) &&
        !re.test(reqArtistLower) &&
        !allowedByCategory &&
        !allowedByCatDirect
      ) {
        return -1;
      }
    }
  }

  // Reject non-studio MV/teaser noise unless requested
  const requestedVideo = /\b(music video|official video|video klip|mv|teaser)\b/i.test(reqTitleLower);
  if (
    !requestedVideo &&
    (/\b(official music video|music video|official video|video klip|short film|teaser)\b/i.test(candLower) ||
      /\bmv\b/i.test(candTitle) ||
      /\bm\s*\/\s*v\b/i.test(candTitle))
  ) {
    return -1;
  }

  // 2. Title token overlap check against requestedTitle
  const reqTitleNorm = normalizeMatchPlain(requestedTitle);
  const candTitleNorm = normalizeMatchPlain(candTitle);
  if (reqTitleNorm) {
    const reqTokens = reqTitleNorm
      .split(' ')
      .filter(
        (t) =>
          t.length >= 2 &&
          !['official', 'audio', 'video', 'lyric', 'lyrics', 'music', 'ft', 'feat'].includes(t)
      );
    if (reqTokens.length > 0) {
      const candWords = new Set(candTitleNorm.split(' ').filter(Boolean));
      const candJoined = candTitleNorm.replace(/\s+/g, '');
      let hits = 0;
      for (const tok of reqTokens) {
        if (candWords.has(tok) || (tok.length >= 4 && candJoined.includes(tok))) {
          hits += 1;
        }
      }
      const requiredHits =
        reqTokens.length <= 3 ? reqTokens.length : Math.ceil(reqTokens.length * 0.75);
      if (hits < requiredHits) {
        return -1;
      }
    }
  }

  // 3. Official Artist & Channel Verification
  const artistGroups = extractArtistGroupsNormalized(requestedArtist);
  const chanNorm = normalizeMatchPlain(candChannel);
  const chanWords = new Set(chanNorm.split(' ').filter(Boolean));
  const chanJoined = chanNorm.replace(/\s+/g, '');
  const titleNorm = candTitleNorm;
  const titleWords = new Set(titleNorm.split(' ').filter(Boolean));
  const titleJoined = titleNorm.replace(/\s+/g, '');

  const isTopicChannel = /\s*-\s*topic\b/i.test(chanLower) || chanLower.endsWith('- topic');
  const isVevoChannel = chanLower.includes('vevo');
  const isOfficialLabel = OFFICIAL_LABEL_KEYWORDS.some((lbl) => chanLower.includes(lbl));

  let artistMatchesChannel = false;
  let artistMatchesTitle = false;

  if (artistGroups.length > 0) {
    for (const grp of artistGroups) {
      const grpJoined = grp.join('');
      if (
        grp.every((tok) => chanWords.has(tok)) ||
        (grpJoined.length >= 3 && chanJoined.includes(grpJoined))
      ) {
        artistMatchesChannel = true;
      }
      if (
        grp.every((tok) => titleWords.has(tok)) ||
        (grpJoined.length >= 3 && titleJoined.includes(grpJoined))
      ) {
        artistMatchesTitle = true;
      }
    }

    // Reject unrelated third-party channels when channelName is known
    if (candChannel.trim()) {
      const officialChannelMatch =
        artistMatchesChannel || ((isVevoChannel || isOfficialLabel) && (artistMatchesTitle || isOfficialLabel));
      if (!officialChannelMatch) {
        return -1;
      }
    } else if (!artistMatchesTitle) {
      return -1;
    }
  }

  let score = 20;
  if (artistMatchesChannel || isTopicChannel || isVevoChannel || isOfficialLabel) {
    score += 100;
  }
  if (isTopicChannel && artistMatchesChannel) score += 45;
  if (chanLower.includes('official') && artistMatchesChannel) score += 25;
  if (candLower.includes('official audio')) score += 30;
  if (reqTitleNorm && candTitleNorm === reqTitleNorm) score += 20;

  return score;
}

export function isValidStudioMatch(
  candidateTitle: string,
  candidateDurationSec: number | null | undefined,
  requestedTitle: string,
  expectedDurationSec?: number | null,
  category?: string,
  channelName = '',
  requestedArtist?: string
): boolean {
  const dur =
    typeof candidateDurationSec === 'number' && Number.isFinite(candidateDurationSec)
      ? Math.round(candidateDurationSec)
      : 0;

  if (dur > 0 && (dur < MIN_FULL_TRACK_DURATION_SEC || dur > MAX_FULL_TRACK_DURATION_SEC)) {
    return false;
  }

  if (
    dur > 0 &&
    typeof expectedDurationSec === 'number' &&
    Number.isFinite(expectedDurationSec) &&
    expectedDurationSec >= MIN_FULL_TRACK_DURATION_SEC &&
    expectedDurationSec <= MAX_FULL_TRACK_DURATION_SEC
  ) {
    if (Math.abs(dur - Math.round(expectedDurationSec)) > MAX_DURATION_DELTA_SEC) {
      return false;
    }
  }

  return (
    evaluateOfficialArtistAndCover(
      candidateTitle,
      channelName,
      requestedTitle,
      requestedArtist,
      category
    ) >= 0
  );
}

function isHlsPlaylistUrl(rawUrl: string): boolean {
  const lower = (rawUrl || '').toLowerCase();
  return (
    lower.includes('.m3u8') ||
    lower.includes('/playlist/') ||
    lower.includes('manifest.googlevideo.com/api/manifest/hls')
  );
}

export function isAudibleStreamCandidate(
  mimeType?: string,
  url?: string,
  videoOnly?: boolean
): boolean {
  if (videoOnly === true) return false;
  const cleanUrl = (url || '').trim();
  if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) return false;
  if (isPreviewAudioHostOrUrl(cleanUrl)) return false;
  if (VIDEO_ONLY_ITAG_RE.test(cleanUrl)) return false;

  const lowerUrl = cleanUrl.toLowerCase();
  const isHls = isHlsPlaylistUrl(cleanUrl);
  const mime = (mimeType || '').trim().toLowerCase();

  if (mime) {
    if (mime.startsWith('audio/')) return true;
    if (
      mime.startsWith('video/mp4') &&
      (mime.includes('mp4a') || mime.includes('aac') || /[?&]itag=18(?:&|$)/i.test(lowerUrl))
    ) {
      return true;
    }
    if (
      isHls ||
      mime.includes('vnd.apple.mpegurl') ||
      mime.includes('x-mpegurl') ||
      mime.includes('mpegurl')
    ) {
      return true;
    }
    return false;
  }

  if (lowerUrl.includes('mime=video') && !lowerUrl.includes('itag=18') && !lowerUrl.includes('mp4a')) {
    return false;
  }
  return true;
}

function isMediaContentType(contentTypeRaw: string, url = ''): boolean {
  const ct = contentTypeRaw.trim().toLowerCase();
  if (!ct) return false;
  if (ct.includes('text/html') || ct.includes('application/json')) {
    return false;
  }
  if (
    ct.includes('vnd.apple.mpegurl') ||
    ct.includes('x-mpegurl') ||
    ct.includes('mpegurl')
  ) {
    return true;
  }
  if (ct.includes('text/plain')) {
    return isHlsPlaylistUrl(url);
  }
  if (ct.startsWith('audio/')) {
    return true;
  }
  if (ct.startsWith('video/mp4')) {
    return !VIDEO_ONLY_ITAG_RE.test(url);
  }
  return ct.includes('application/octet-stream') || ct.includes('binary/octet-stream');
}

async function verifyStreamReachable(
  url: string,
  headers: Record<string, string> = {}
): Promise<boolean> {
  if (!isAudibleStreamCandidate(undefined, url)) {
    return false;
  }

  const isHls = isHlsPlaylistUrl(url);
  const reqHeaders: Record<string, string> = isHls
    ? {
        'User-Agent': WEB_USER_AGENT,
        Accept: 'application/vnd.apple.mpegurl,application/x-mpegurl,text/plain,*/*',
        ...headers,
      }
    : {
        Range: 'bytes=0-1024',
        'User-Agent': WEB_USER_AGENT,
        ...headers,
      };
  if (isHls) {
    delete reqHeaders.Range;
    delete reqHeaders.range;
  }

  const isAudioCapableHlsBody = (body: string): boolean => {
    if (!body.includes('#EXTM3U')) return false;
    if (
      /#EXT-X-STREAM-INF/i.test(body) &&
      !/#EXT-X-MEDIA:TYPE=AUDIO/i.test(body) &&
      /CODECS="[^"]+"/i.test(body) &&
      !/mp4a|aac|opus|mp3|vorbis/i.test(body)
    ) {
      return false;
    }
    return true;
  };

  if (isNativeCapacitor() && typeof CapacitorHttp?.get === 'function') {
    try {
      const res = await withTimeout(
        CapacitorHttp.get({
          url,
          headers: reqHeaders,
          connectTimeout: RANGE_VERIFY_TIMEOUT_MS,
          readTimeout: RANGE_VERIFY_TIMEOUT_MS,
          ...(isHls ? { responseType: 'text' as const } : {}),
        }),
        RANGE_VERIFY_TIMEOUT_MS
      );
      if (isHls) {
        if (res.status !== 200) return false;
        const ct = getHeaderCaseInsensitive(res.headers as Record<string, string>, 'content-type');
        const body = typeof res.data === 'string' ? res.data : '';
        if (body) return isAudioCapableHlsBody(body);
        return !ct.toLowerCase().includes('text/html') && isMediaContentType(ct, url);
      }
      if (res.status !== 200 && res.status !== 206) return false;
      const ct = getHeaderCaseInsensitive(res.headers as Record<string, string>, 'content-type');
      return isMediaContentType(ct, url);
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
      if (!isAudibleStreamCandidate(ct.split(';')[0], finalUrl)) {
        try {
          await res.body?.cancel();
        } catch {}
        return false;
      }
      if (isHls) {
        if (res.status !== 200) {
          try {
            await res.body?.cancel();
          } catch {}
          return false;
        }
        const body = await res.text().catch(() => '');
        if (body) return isAudioCapableHlsBody(body);
        return !ct.toLowerCase().includes('text/html') && isMediaContentType(ct, finalUrl);
      }
      try {
        await res.body?.cancel();
      } catch {
        // ignore cancel errors
      }
      if (res.status !== 200 && res.status !== 206) return false;
      if (!isMediaContentType(ct, finalUrl)) return false;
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
  headersByUrl?: Record<string, Record<string, string>>,
  skipSegments?: SkipSegment[]
): ResolvedAudioStream {
  const uniqueUrls: string[] = [];
  for (const raw of urls) {
    const u = (raw || '').trim();
    if (u && /^https?:\/\//i.test(u) && !isPreviewAudioHostOrUrl(u) && !uniqueUrls.includes(u)) {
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
    ...(skipSegments && skipSegments.length > 0 ? { skipSegments } : {}),
  };
}

/**
 * Lightweight SponsorBlock `music_offtopic` lookup to skip MV intros/outros without Web Audio FFT.
 */
export async function fetchSponsorBlockSegments(videoId?: string): Promise<SkipSegment[]> {
  const cleanId = (videoId || '').trim();
  if (!/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) return [];
  try {
    const url = `https://sponsor.ajay.app/api/skipSegments?videoID=${encodeURIComponent(
      cleanId
    )}&category=music_offtopic`;
    const rows = await httpGetJson<Array<{ segment?: [number, number] }>>(
      url,
      SPONSORBLOCK_TIMEOUT_MS
    );
    if (!Array.isArray(rows)) return [];
    const out: SkipSegment[] = [];
    for (const row of rows) {
      const seg = row?.segment;
      if (
        Array.isArray(seg) &&
        seg.length >= 2 &&
        typeof seg[0] === 'number' &&
        typeof seg[1] === 'number' &&
        Number.isFinite(seg[0]) &&
        Number.isFinite(seg[1]) &&
        seg[1] > seg[0] + 0.5
      ) {
        out.push({ start: Math.max(0, seg[0]), end: Math.max(0, seg[1]) });
      }
    }
    return out.sort((a, b) => a.start - b.start);
  } catch {
    return [];
  }
}

function readCachedInvidiousPool(): string[] | null {
  if (memInvidiousPool && memInvidiousPool.expiresAt > Date.now() && memInvidiousPool.instances.length > 0) {
    return memInvidiousPool.instances;
  }
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(INVIDIOUS_HEALTH_CACHE_KEY);
      if (raw) {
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
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

async function getHealthyInvidiousInstances(signal?: AbortSignal): Promise<string[]> {
  const cached = readCachedInvidiousPool();
  if (cached) return cached;

  if (!invidiousPoolInFlight) {
    invidiousPoolInFlight = (async () => {
      try {
        const raw = await httpGetJson<
          Array<
            [
              string,
              {
                api?: boolean;
                type?: string;
                uri?: string;
                monitor?: { uptime?: number; dailyRatios?: Array<{ ratio?: string }> };
              }
            ]
          >
        >('https://api.invidious.io/instances.json?sort_by=health', 2000, {}, signal);

        if (Array.isArray(raw)) {
          const picked: string[] = [];
          for (const entry of raw) {
            if (!Array.isArray(entry) || entry.length < 2) continue;
            const [domain, meta] = entry;
            if (!meta || meta.api !== true || meta.type !== 'https') continue;
            const candidate = (meta.uri || `https://${domain}`).replace(/\/+$/, '');
            if (candidate.startsWith('https://') && !picked.includes(candidate)) {
              picked.push(candidate);
            }
            if (picked.length >= 4) break;
          }
          if (picked.length > 0) {
            const payload = { instances: picked, expiresAt: Date.now() + INVIDIOUS_HEALTH_TTL_MS };
            memInvidiousPool = payload;
            try {
              if (typeof localStorage !== 'undefined') {
                localStorage.setItem(INVIDIOUS_HEALTH_CACHE_KEY, JSON.stringify(payload));
              }
            } catch {
              // ignore quota errors
            }
            return picked;
          }
        }
      } catch {
        // fallback to static healthy instances
      } finally {
        invidiousPoolInFlight = null;
      }
      return INVIDIOUS_PROXIED_INSTANCES;
    })();
  }

  return await invidiousPoolInFlight;
}

/**
 * Full-Track Source:
 * Live Health-Checked Invidious Pool (`local=true` itag=18 / itag=140).
 */
async function resolveFromSingleInvidiousProxied(
  instance: string,
  query: string,
  preferredVideoId?: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream> {
  try {
    let targetVideoId =
      preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())
        ? preferredVideoId.trim()
        : null;
    let lengthSec = 0;

    if (!targetVideoId) {
      const results = await httpGetJson<
        Array<{ videoId?: string; title?: string; author?: string; lengthSeconds?: number }>
      >(
        `${instance}/api/v1/search?q=${encodeURIComponent(query)}&type=video`,
        PATH_STEP_TIMEOUT_MS,
        {},
        opts?.signal
      );
      const list = Array.isArray(results) ? results : [];
      const requestedTitle = opts?.expectedTitle || query;
      const ranked = list
        .map((item) => {
          if (
            !item?.videoId ||
            !/^[a-zA-Z0-9_-]{11}$/.test(item.videoId) ||
            typeof item.lengthSeconds !== 'number' ||
            item.lengthSeconds < MIN_FULL_TRACK_DURATION_SEC ||
            item.lengthSeconds > MAX_FULL_TRACK_DURATION_SEC
          ) {
            return null;
          }
          if (
            !isValidStudioMatch(
              item.title || '',
              item.lengthSeconds,
              requestedTitle,
              opts?.expectedDurationSec,
              opts?.category,
              item.author || '',
              opts?.expectedArtist
            )
          ) {
            return null;
          }
          const score = evaluateOfficialArtistAndCover(
            item.title || '',
            item.author || '',
            requestedTitle,
            opts?.expectedArtist,
            opts?.category
          );
          if (score < 0) return null;
          return { videoId: item.videoId, lengthSec: Math.round(item.lengthSeconds), score };
        })
        .filter((x): x is { videoId: string; lengthSec: number; score: number } => Boolean(x))
        .sort((a, b) => b.score - a.score);

      if (ranked[0]?.videoId) {
        targetVideoId = ranked[0].videoId;
        lengthSec = ranked[0].lengthSec;
      }
    }

    if (!targetVideoId) {
      throw new Error(`No studio Invidious hit on ${instance}`);
    }

    const proxied140 = `${instance}/latest_version?id=${encodeURIComponent(
      targetVideoId
    )}&itag=140&local=true`;
    const proxied18 = `${instance}/latest_version?id=${encodeURIComponent(
      targetVideoId
    )}&itag=18&local=true`;

    const skipPromise = fetchSponsorBlockSegments(targetVideoId).catch(() => []);
    const candidates = [proxied140, proxied18];
    const verifiedUrls: string[] = [];
    if (isNativeCapacitor() || isNodeRuntime()) {
      for (const candidateUrl of candidates) {
        const ok = await verifyStreamReachable(candidateUrl, { 'User-Agent': WEB_USER_AGENT });
        if (ok && !verifiedUrls.includes(candidateUrl)) {
          verifiedUrls.push(candidateUrl);
          break;
        }
      }
      if (verifiedUrls.length === 0) {
        throw new Error(`Invidious local=true stream unreachable on ${instance}`);
      }
    } else {
      verifiedUrls.push(...candidates);
    }

    const skipSegments = await Promise.race([
      skipPromise,
      new Promise<SkipSegment[]>((resolve) => setTimeout(() => resolve([]), 250)),
    ]);

    return buildResolvedStream(
      verifiedUrls.length > 1 ? verifiedUrls : [verifiedUrls[0], ...(verifiedUrls[0] === proxied140 ? [proxied18] : [proxied140])],
      'invidious',
      lengthSec >= MIN_FULL_TRACK_DURATION_SEC ? lengthSec : undefined,
      { 'User-Agent': WEB_USER_AGENT },
      undefined,
      skipSegments
    );
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}

async function resolveFromInvidiousProxiedPool(
  query: string,
  preferredVideoId?: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    const instances = await Promise.race([
      getHealthyInvidiousInstances(opts?.signal),
      new Promise<string[]>((resolve) =>
        setTimeout(() => resolve(INVIDIOUS_PROXIED_INSTANCES), 900)
      ),
    ]);
    return await Promise.any(
      instances.slice(0, 4).map((instance) =>
        resolveFromSingleInvidiousProxied(instance, query, preferredVideoId, opts)
      )
    );
  } catch {
    return null;
  }
}

/**
 * Full-Track Source 3:
 * YouTube IOS HLS Manifest (`hlsManifestUrl` bypasses poToken & n-throttle) + itag=18 MP4.
 */
function extractInnerTubeText(field: unknown): string {
  if (!field || typeof field !== 'object') return '';
  const rec = field as { simpleText?: string; runs?: Array<{ text?: string }> };
  if (typeof rec.simpleText === 'string') return rec.simpleText;
  if (Array.isArray(rec.runs)) {
    return rec.runs.map((r) => r?.text || '').join('');
  }
  return '';
}

function extractVideoIdsFromInnerTubeSearch(
  payload: unknown,
  requestedTitle: string,
  requestedArtist?: string,
  expectedDurationSec?: number | null,
  category?: string,
  limit = 6
): string[] {
  const candidates: Array<{ videoId: string; score: number }> = [];
  const seen = new Set<string>();
  const visited = new Set<unknown>();

  const inspectRenderer = (renderer: Record<string, unknown> | undefined) => {
    if (!renderer || typeof renderer.videoId !== 'string') return;
    const vid = renderer.videoId.trim();
    if (!/^[a-zA-Z0-9_-]{11}$/.test(vid) || seen.has(vid)) return;

    const candTitle =
      extractInnerTubeText(renderer.title) || extractInnerTubeText(renderer.headline);
    const channelName =
      extractInnerTubeText(renderer.ownerText) ||
      extractInnerTubeText(renderer.shortBylineText) ||
      extractInnerTubeText(renderer.longBylineText) ||
      (typeof renderer.ownerChannelName === 'string' ? renderer.ownerChannelName : '');
    const parsedLen = parseClockLengthSeconds(extractInnerTubeText(renderer.lengthText));

    if (
      !isValidStudioMatch(
        candTitle,
        parsedLen,
        requestedTitle,
        expectedDurationSec,
        category,
        channelName,
        requestedArtist
      )
    ) {
      return;
    }

    const score = evaluateOfficialArtistAndCover(
      candTitle,
      channelName,
      requestedTitle,
      requestedArtist,
      category
    );
    if (score >= 0) {
      seen.add(vid);
      candidates.push({ videoId: vid, score });
    }
  };

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || candidates.length >= 24) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item);
        if (candidates.length >= 24) break;
      }
      return;
    }

    const record = node as Record<string, unknown>;
    inspectRenderer(record.videoRenderer as Record<string, unknown> | undefined);
    inspectRenderer(record.compactVideoRenderer as Record<string, unknown> | undefined);
    inspectRenderer(record.videoWithContextRenderer as Record<string, unknown> | undefined);

    for (const val of Object.values(record)) {
      if (val && typeof val === 'object') {
        walk(val);
        if (candidates.length >= 24) break;
      }
    }
  };

  walk(payload);
  return candidates
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((c) => c.videoId);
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
    title?: string;
    author?: string;
    lengthSeconds?: string;
    videoId?: string;
  };
  streamingData?: {
    hlsManifestUrl?: string;
    adaptiveFormats?: InnerTubeFormat[];
    formats?: InnerTubeFormat[];
  };
}

type InnerTubeClientMode = 'IOS' | 'ANDROID_VR' | 'TVHTML5_SIMPLY_EMBEDDED_PLAYER';

function extractMuxedOrAudioUrlsFromPlayer(
  data: InnerTubePlayerResponse | null,
  clientMode: InnerTubeClientMode,
  requestedTitle: string,
  requestedArtist?: string,
  expectedDurationSec?: number | null,
  category?: string
): {
  urls: string[];
  durationSec?: number;
} | null {
  if (!data?.streamingData) return null;
  if (data.playabilityStatus?.status && data.playabilityStatus.status !== 'OK') {
    return null;
  }

  const videoDurSec = Number(data.videoDetails?.lengthSeconds);
  const hasVideoDur = Number.isFinite(videoDurSec) && videoDurSec > 0;
  const videoTitle = data.videoDetails?.title || '';
  const videoAuthor = data.videoDetails?.author || '';

  if (
    !isValidStudioMatch(
      videoTitle,
      hasVideoDur ? videoDurSec : undefined,
      requestedTitle,
      expectedDurationSec,
      category,
      videoAuthor,
      requestedArtist
    )
  ) {
    return null;
  }
  if (hasVideoDur && videoDurSec < MIN_FULL_TRACK_DURATION_SEC) {
    return null;
  }

  const formats = Array.isArray(data.streamingData.formats) ? data.streamingData.formats : [];
  const adaptive = Array.isArray(data.streamingData.adaptiveFormats)
    ? data.streamingData.adaptiveFormats
    : [];

  const isFullTrackFormat = (fmt: InnerTubeFormat): boolean => {
    const approxMs = Number(fmt.approxDurationMs);
    if (Number.isFinite(approxMs) && approxMs > 0) {
      return (
        approxMs >= MIN_FULL_TRACK_DURATION_MS &&
        approxMs <= MAX_FULL_TRACK_DURATION_MS &&
        isValidStudioMatch(
          videoTitle,
          Math.round(approxMs / 1000),
          requestedTitle,
          expectedDurationSec,
          category,
          videoAuthor,
          requestedArtist
        )
      );
    }
    return hasVideoDur ? videoDurSec >= MIN_FULL_TRACK_DURATION_SEC : false;
  };

  const validMuxed = formats
    .filter((f) => {
      if (!f || typeof f.url !== 'string' || !f.url.startsWith('http')) return false;
      if (f.signatureCipher || f.cipher) return false;
      const mime = (f.mimeType || '').toLowerCase();
      const hasAacMuxed =
        f.itag === 18 || (mime.startsWith('video/mp4') && (mime.includes('mp4a') || mime.includes('aac')));
      if (!hasAacMuxed) return false;
      if (!isAudibleStreamCandidate(f.mimeType, f.url)) return false;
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
      if (!isAudibleStreamCandidate(f.mimeType, f.url)) return false;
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

  const urls: string[] = [];
  const hlsUrl = (data.streamingData.hlsManifestUrl || '').trim();
  const hlsAllowed =
    hlsUrl &&
    /^https?:\/\//i.test(hlsUrl) &&
    isAudibleStreamCandidate('application/vnd.apple.mpegurl', hlsUrl) &&
    hasVideoDur &&
    videoDurSec >= MIN_FULL_TRACK_DURATION_SEC;

  if (clientMode === 'ANDROID_VR') {
    for (const f of [...validAdaptiveAudio, ...validMuxed]) {
      if (f.url && !urls.includes(f.url)) {
        urls.push(f.url);
      }
    }
    if (hlsAllowed && !urls.includes(hlsUrl)) {
      urls.push(hlsUrl);
    }
  } else if (clientMode === 'TVHTML5_SIMPLY_EMBEDDED_PLAYER') {
    for (const f of [...validMuxed, ...validAdaptiveAudio]) {
      if (f.url && !urls.includes(f.url)) {
        urls.push(f.url);
      }
    }
    if (hlsAllowed && !urls.includes(hlsUrl)) {
      urls.push(hlsUrl);
    }
  } else {
    if (hlsAllowed) {
      urls.push(hlsUrl);
    }
    for (const f of [...validMuxed, ...validAdaptiveAudio]) {
      if (f.url && !urls.includes(f.url)) {
        urls.push(f.url);
      }
    }
  }

  if (urls.length === 0) return null;

  const firstFmt = validAdaptiveAudio[0] || validMuxed[0];
  const approxFromFirst = Number(firstFmt?.approxDurationMs);
  const durationSec = hasVideoDur
    ? Math.round(videoDurSec)
    : Number.isFinite(approxFromFirst) && approxFromFirst >= MIN_FULL_TRACK_DURATION_MS
    ? Math.round(approxFromFirst / 1000)
    : undefined;

  return { urls, durationSec };
}

async function queryInnerTubePlayerClient(
  videoId: string,
  clientMode: InnerTubeClientMode,
  opts?: ResolveAudioOptions,
  queryFallback = ''
): Promise<ResolvedAudioStream> {
  const context: Record<string, unknown> =
    clientMode === 'ANDROID_VR'
      ? { client: { ...ANDROID_VR_CLIENT } }
      : clientMode === 'TVHTML5_SIMPLY_EMBEDDED_PLAYER'
      ? {
          client: { ...TV_EMBEDDED_CLIENT },
          thirdParty: { embedUrl: 'https://www.youtube.com/' },
        }
      : { client: { ...IOS_CLIENT } };

  const apiHeaders: Record<string, string> =
    clientMode === 'ANDROID_VR'
      ? {
          'User-Agent': ANDROID_VR_USER_AGENT,
          'X-YouTube-Client-Name': '28',
          'X-YouTube-Client-Version': ANDROID_VR_CLIENT.clientVersion,
          'Content-Type': 'application/json',
        }
      : clientMode === 'TVHTML5_SIMPLY_EMBEDDED_PLAYER'
      ? {
          'User-Agent': TV_EMBEDDED_USER_AGENT,
          'X-YouTube-Client-Name': '85',
          'X-YouTube-Client-Version': TV_EMBEDDED_CLIENT.clientVersion,
          'Content-Type': 'application/json',
        }
      : {
          'User-Agent': IOS_USER_AGENT,
          'X-YouTube-Client-Name': '5',
          'X-YouTube-Client-Version': IOS_CLIENT.clientVersion,
          'Content-Type': 'application/json',
        };

  const streamUserAgent =
    clientMode === 'ANDROID_VR'
      ? ANDROID_VR_USER_AGENT
      : clientMode === 'TVHTML5_SIMPLY_EMBEDDED_PLAYER'
      ? TV_EMBEDDED_USER_AGENT
      : IOS_USER_AGENT;
  const streamHeaders: Record<string, string> = {
    'User-Agent': streamUserAgent,
    Referer: 'https://www.youtube.com/',
  };

  const [playerData, skipSegments] = await Promise.all([
    httpPostJson<InnerTubePlayerResponse>(
      'https://www.youtube.com/youtubei/v1/player?prettyPrint=false',
      {
        context,
        videoId,
        contentCheckOk: true,
        racyCheckOk: true,
      },
      apiHeaders,
      YOUTUBE_PLAYER_TIMEOUT_MS,
      opts?.signal
    ),
    fetchSponsorBlockSegments(videoId),
  ]);

  const extracted = extractMuxedOrAudioUrlsFromPlayer(
    playerData,
    clientMode,
    opts?.expectedTitle || queryFallback,
    opts?.expectedArtist,
    opts?.expectedDurationSec,
    opts?.category
  );
  if (!extracted || extracted.urls.length === 0) {
    throw new Error(`InnerTube ${clientMode} returned no studio full-track stream`);
  }

  let verifiedUrls: string[] = [];
  if (isNativeCapacitor() || isNodeRuntime()) {
    for (const candidateUrl of extracted.urls.slice(0, 3)) {
      const ok = await verifyStreamReachable(candidateUrl, streamHeaders);
      if (ok && !verifiedUrls.includes(candidateUrl)) {
        verifiedUrls.push(candidateUrl);
        break;
      }
    }
  } else {
    verifiedUrls = extracted.urls.slice(0, 4);
  }

  if (verifiedUrls.length === 0) {
    throw new Error(`InnerTube ${clientMode} stream failed probe`);
  }

  return buildResolvedStream(
    verifiedUrls,
    'youtube_innertube',
    extracted.durationSec,
    streamHeaders,
    undefined,
    skipSegments
  );
}

async function resolveVideoIdViaInnerTubeClients(
  videoId: string,
  opts?: ResolveAudioOptions,
  queryFallback = ''
): Promise<ResolvedAudioStream> {
  return await Promise.any([
    queryInnerTubePlayerClient(videoId, 'IOS', opts, queryFallback),
    queryInnerTubePlayerClient(videoId, 'ANDROID_VR', opts, queryFallback),
    queryInnerTubePlayerClient(videoId, 'TVHTML5_SIMPLY_EMBEDDED_PLAYER', opts, queryFallback),
  ]);
}

async function searchYouTubeInnerTubeVideoIds(
  query: string,
  opts?: ResolveAudioOptions
): Promise<string[]> {
  const searchQuery = /official audio/i.test(query) ? query : `${query} official audio`;
  const requestedTitle = opts?.expectedTitle || query;

  try {
    const iosSearchPayload = await httpPostJson<{ [k: string]: unknown }>(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        context: {
          client: { ...IOS_CLIENT },
        },
        query: searchQuery,
      },
      {
        'User-Agent': IOS_USER_AGENT,
        'X-YouTube-Client-Name': '5',
        'X-YouTube-Client-Version': IOS_CLIENT.clientVersion,
        'Content-Type': 'application/json',
      },
      YOUTUBE_SEARCH_TIMEOUT_MS,
      opts?.signal
    );

    if (iosSearchPayload) {
      const ids = extractVideoIdsFromInnerTubeSearch(
        iosSearchPayload,
        requestedTitle,
        opts?.expectedArtist,
        opts?.expectedDurationSec,
        opts?.category,
        6
      );
      if (ids.length > 0) return ids;
    }
  } catch {
    // Fall back to ANDROID_VR search below
  }

  if (opts?.signal?.aborted) return [];

  try {
    const vrSearchPayload = await httpPostJson<{ [k: string]: unknown }>(
      'https://www.youtube.com/youtubei/v1/search?prettyPrint=false',
      {
        context: {
          client: { ...ANDROID_VR_CLIENT },
        },
        query: searchQuery,
      },
      {
        'User-Agent': ANDROID_VR_USER_AGENT,
        'X-YouTube-Client-Name': '28',
        'X-YouTube-Client-Version': ANDROID_VR_CLIENT.clientVersion,
        'Content-Type': 'application/json',
      },
      YOUTUBE_SEARCH_TIMEOUT_MS,
      opts?.signal
    );

    if (!vrSearchPayload) return [];
    return extractVideoIdsFromInnerTubeSearch(
      vrSearchPayload,
      requestedTitle,
      opts?.expectedArtist,
      opts?.expectedDurationSec,
      opts?.category,
      6
    );
  } catch {
    return [];
  }
}

async function resolveFromYouTubeInnerTube(
  query: string,
  preferredVideoId?: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    if (preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())) {
      try {
        return await resolveVideoIdViaInnerTubeClients(preferredVideoId.trim(), opts, query);
      } catch {
        // Fall through to InnerTube search
      }
    }

    const videoIds = await searchYouTubeInnerTubeVideoIds(query, opts);
    if (videoIds.length === 0) return null;

    try {
      return await resolveVideoIdViaInnerTubeClients(videoIds[0], opts, query);
    } catch {
      if (videoIds.length > 1) {
        return await Promise.any(
          videoIds
            .slice(1)
            .map((vid) => resolveVideoIdViaInnerTubeClients(vid, opts, query))
        );
      }
      return null;
    }
  } catch {
    return null;
  }
}

/**
 * Full-Track Source:
 * SoundCloud Public v2 API (progressive MP3 OR hls .m3u8 full track).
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

    const html = await httpGetText('https://soundcloud.com', 2200);
    if (!html) return null;
    const scriptMatches = Array.from(
      html.matchAll(/https:\/\/a-v2\.sndcdn\.com\/assets\/[^"'\s>]+\.js/g)
    ).map((m) => m[0]);

    for (const scriptUrl of scriptMatches.reverse()) {
      const js = await httpGetText(scriptUrl, 2000);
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

async function resolveFromSoundCloud(
  query: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    const clientId = await resolveSoundCloudClientId();
    if (!clientId) return null;

    const requestedTitle = opts?.expectedTitle || query;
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
      )}&client_id=${encodeURIComponent(clientId)}&limit=6`,
      PATH_STEP_TIMEOUT_MS,
      scHeaders,
      opts?.signal
    );

    const items = Array.isArray(searchRes?.collection) ? searchRes.collection : [];
    const queryTokens = normalizeQueryTokens(query);

    const candidates = items
      .map((item) => {
        const durMs = Number(item.duration || 0);
        const durSec = Math.round(durMs / 1000);
        const channelName = item.user?.username || '';
        const meta = `${item.title || ''} ${channelName}`.toLowerCase();
        let matchedTokens = 0;
        for (const tok of queryTokens) {
          if (meta.includes(tok)) matchedTokens += 1;
        }
        const officialScore = evaluateOfficialArtistAndCover(
          item.title || '',
          channelName,
          requestedTitle,
          opts?.expectedArtist,
          opts?.category
        );
        return {
          item,
          durMs,
          durSec,
          matchedTokens,
          officialScore,
          score: officialScore + matchedTokens * 10,
        };
      })
      .filter(
        (c) =>
          c.officialScore >= 0 &&
          isValidStudioMatch(
            c.item.title || '',
            c.durSec,
            requestedTitle,
            opts?.expectedDurationSec,
            opts?.category,
            c.item.user?.username || '',
            opts?.expectedArtist
          ) &&
          (queryTokens.length <= 1 ? c.matchedTokens >= 1 : c.matchedTokens >= 1)
      )
      .sort((a, b) => b.score - a.score);

    for (const cand of candidates.slice(0, 3)) {
      const transcodings = Array.isArray(cand.item.media?.transcodings)
        ? cand.item.media.transcodings
        : [];
      const orderedTranscodings = [
        ...transcodings.filter(
          (t) =>
            t?.url &&
            t.format?.protocol === 'progressive' &&
            (t.format?.mime_type || '').toLowerCase().includes('audio/mpeg')
        ),
        ...transcodings.filter((t) => t?.url && t.format?.protocol === 'progressive'),
        ...transcodings.filter((t) => t?.url && t.format?.protocol === 'hls'),
      ];
      const seenTrans = new Set<string>();
      const uniqueTranscodings = orderedTranscodings.filter((t) => {
        if (!t?.url || seenTrans.has(t.url)) return false;
        seenTrans.add(t.url);
        return true;
      });

      const resolvedUrls: string[] = [];
      for (const transcoding of uniqueTranscodings.slice(0, 2)) {
        if (!transcoding?.url) continue;
        const sep = transcoding.url.includes('?') ? '&' : '?';
        const resolved = await httpGetJson<{ url?: string }>(
          `${transcoding.url}${sep}client_id=${encodeURIComponent(clientId)}`,
          2200,
          scHeaders
        );
        const streamUrl = (resolved?.url || '').trim();
        if (
          !streamUrl.startsWith('http') ||
          !isAudibleStreamCandidate(transcoding.format?.mime_type, streamUrl) ||
          resolvedUrls.includes(streamUrl)
        ) {
          continue;
        }
        const ok = await verifyStreamReachable(streamUrl, scHeaders);
        if (ok) {
          resolvedUrls.push(streamUrl);
        }
      }

      if (resolvedUrls.length > 0) {
        return buildResolvedStream(resolvedUrls, 'soundcloud', cand.durSec, scHeaders);
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Full-Track Source:
 * Piped Open Proxy Pool (75s..480s).
 */
function extractVideoIdFromPipedUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  const match = rawUrl.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})(?:[&?#]|$)/);
  return match?.[1] || null;
}

async function resolveFromSinglePipedInstance(
  baseUrl: string,
  query: string,
  preferredVideoId?: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream> {
  try {
    const requestedTitle = opts?.expectedTitle || query;
    let targetVideoId =
      preferredVideoId && /^[a-zA-Z0-9_-]{11}$/.test(preferredVideoId.trim())
        ? preferredVideoId.trim()
        : null;

    if (!targetVideoId) {
      const searchData = await httpGetJson<{
        items?: Array<{ url?: string; title?: string; uploaderName?: string; duration?: number }>;
      }>(
        `${baseUrl}/search?q=${encodeURIComponent(query)}&filter=music_songs`,
        PATH_STEP_TIMEOUT_MS,
        {},
        opts?.signal
      );
      const items = Array.isArray(searchData?.items) ? searchData.items : [];
      const ranked = items
        .map((item) => {
          const vid = extractVideoIdFromPipedUrl(item.url);
          if (!vid || typeof item.duration !== 'number') return null;
          if (
            !isValidStudioMatch(
              item.title || '',
              item.duration,
              requestedTitle,
              opts?.expectedDurationSec,
              opts?.category,
              item.uploaderName || '',
              opts?.expectedArtist
            )
          ) {
            return null;
          }
          const score = evaluateOfficialArtistAndCover(
            item.title || '',
            item.uploaderName || '',
            requestedTitle,
            opts?.expectedArtist,
            opts?.category
          );
          if (score < 0) return null;
          return { vid, score };
        })
        .filter((x): x is { vid: string; score: number } => Boolean(x))
        .sort((a, b) => b.score - a.score);
      targetVideoId = ranked[0]?.vid || null;
    }

    if (!targetVideoId) {
      throw new Error(`No studio Piped hit on ${baseUrl}`);
    }

    const [streamData, skipSegments] = await Promise.all([
      httpGetJson<{
        title?: string;
        uploader?: string;
        duration?: number;
        audioStreams?: Array<{ url?: string; mimeType?: string; bitrate?: number; videoOnly?: boolean }>;
      }>(
        `${baseUrl}/streams/${encodeURIComponent(targetVideoId)}`,
        PATH_STEP_TIMEOUT_MS,
        {},
        opts?.signal
      ),
      fetchSponsorBlockSegments(targetVideoId),
    ]);

    const durationSec = Number(streamData?.duration || 0);
    if (
      !Number.isFinite(durationSec) ||
      !isValidStudioMatch(
        streamData?.title || '',
        durationSec,
        requestedTitle,
        opts?.expectedDurationSec,
        opts?.category,
        streamData?.uploader || '',
        opts?.expectedArtist
      )
    ) {
      throw new Error(`Piped stream failed studio & official artist check on ${baseUrl}`);
    }

    const audioStreams = Array.isArray(streamData?.audioStreams)
      ? streamData.audioStreams
          .filter(
            (s) =>
              s &&
              typeof s.url === 'string' &&
              s.url.startsWith('http') &&
              isAudibleStreamCandidate(s.mimeType, s.url, s.videoOnly) &&
              (!s.mimeType || s.mimeType.toLowerCase().startsWith('audio/'))
          )
          .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))
      : [];

    if (audioStreams.length === 0) {
      throw new Error(`No Piped audioStreams on ${baseUrl}`);
    }

    const headers = { 'User-Agent': WEB_USER_AGENT };
    const urls = audioStreams.map((s) => s.url as string).slice(0, 3);
    if (isNativeCapacitor() || isNodeRuntime()) {
      const verified = await verifyStreamReachable(urls[0], headers);
      if (!verified) {
        throw new Error(`Piped stream unreachable on ${baseUrl}`);
      }
    }

    return buildResolvedStream(
      urls,
      'piped',
      Math.round(durationSec),
      headers,
      undefined,
      skipSegments
    );
  } catch (err) {
    throw err instanceof Error ? err : new Error(String(err));
  }
}

async function resolveFromPipedPool(
  query: string,
  preferredVideoId?: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    return await Promise.any(
      PIPED_INSTANCES.map((instance) =>
        resolveFromSinglePipedInstance(instance, query, preferredVideoId, opts)
      )
    );
  } catch {
    return null;
  }
}

/**
 * Full-Track Source:
 * JioSaavn Direct Full-Track API (unencrypted .mp4 / .m4a HTTP 200).
 */
async function resolveFromJioSaavn(
  query: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    const requestedTitle = opts?.expectedTitle || query;
    const searchQuery = [opts?.expectedTitle, opts?.expectedArtist]
      .filter(Boolean)
      .join(' ')
      .trim() || query;
    if (!searchQuery || opts?.signal?.aborted) return null;

    const endpoints = [
      `https://saavn.sumit.co/api/search/songs?query=${encodeURIComponent(searchQuery)}&limit=5`,
      `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(searchQuery)}`,
    ];

    type SaavnSongItem = {
      name?: string;
      title?: string;
      duration?: number | string;
      artists?: { primary?: Array<{ name?: string }> };
      primaryArtists?: string;
      downloadUrl?: Array<{ quality?: string; url?: string; link?: string }>;
    };
    type SaavnResponse = {
      data?: { results?: SaavnSongItem[] };
      results?: SaavnSongItem[];
    };

    const responses = await Promise.allSettled(
      endpoints.map((ep) =>
        httpGetJson<SaavnResponse>(ep, PATH_STEP_TIMEOUT_MS, {}, opts?.signal)
      )
    );

    const candidateEntries: Array<{
      urls: string[];
      durSec: number;
      score: number;
    }> = [];

    for (const r of responses) {
      if (r.status !== 'fulfilled' || !r.value) continue;
      const list = Array.isArray(r.value.data?.results)
        ? r.value.data.results
        : Array.isArray(r.value.results)
        ? r.value.results
        : [];
      for (const item of list) {
        const songName = (item.name || item.title || '').trim();
        const artistName =
          item.artists?.primary
            ?.map((a) => a.name)
            .filter(Boolean)
            .join(', ') ||
          item.primaryArtists ||
          '';
        const durSec = Math.round(Number(item.duration || 0));
        if (
          !songName ||
          durSec < MIN_FULL_TRACK_DURATION_SEC ||
          durSec > MAX_FULL_TRACK_DURATION_SEC
        ) {
          continue;
        }
        if (
          !isValidStudioMatch(
            songName,
            durSec,
            requestedTitle,
            opts?.expectedDurationSec,
            opts?.category,
            artistName,
            opts?.expectedArtist
          )
        ) {
          continue;
        }
        const officialScore = evaluateOfficialArtistAndCover(
          songName,
          artistName,
          requestedTitle,
          opts?.expectedArtist,
          opts?.category
        );
        if (officialScore < 0) continue;

        const downloadEntries = (item.downloadUrl || [])
          .map((d) => {
            const rawUrl = (d?.url || d?.link || '').trim().replace(/^http:\/\//i, 'https://');
            const qNum = Number((d?.quality || '').replace(/\D+/g, '')) || 0;
            return { url: rawUrl, qNum };
          })
          .filter(
            (d) =>
              d.url.startsWith('https://') &&
              isAudibleStreamCandidate(undefined, d.url)
          )
          .sort((a, b) => b.qNum - a.qNum);

        const urls = Array.from(new Set(downloadEntries.map((d) => d.url))).slice(0, 4);
        if (urls.length > 0) {
          candidateEntries.push({ urls, durSec, score: officialScore });
        }
      }
    }

    candidateEntries.sort((a, b) => b.score - a.score);
    const headers = { 'User-Agent': WEB_USER_AGENT };
    for (const entry of candidateEntries.slice(0, 3)) {
      if (isNativeCapacitor() || isNodeRuntime()) {
        const ok = await verifyStreamReachable(entry.urls[0], headers);
        if (!ok) continue;
      }
      return buildResolvedStream(entry.urls, 'jiosaavn', entry.durSec, headers);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Full-Track Source:
 * NetEase Cloud Music Public Search + Outer MP3 Stream (with /404 redirect guard).
 */
async function verifyNetEaseMp3Reachable(
  url: string,
  headers: Record<string, string>
): Promise<boolean> {
  const reqHeaders = {
    Range: 'bytes=0-1024',
    'User-Agent': WEB_USER_AGENT,
    Referer: 'https://music.163.com/',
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
      const finalUrl = String((res as { url?: string })?.url || url).toLowerCase();
      if (finalUrl.includes('/404')) return false;
      if (res.status !== 200 && res.status !== 206) return false;
      const ct = getHeaderCaseInsensitive(res.headers as Record<string, string>, 'content-type');
      return isMediaContentType(ct, finalUrl);
    } catch {
      return false;
    }
  }

  if (typeof fetch === 'function') {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), RANGE_VERIFY_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: filterBrowserSafeHeaders(reqHeaders),
        redirect: 'follow',
        signal: ctrl.signal,
      });
      const finalUrl = (res.url || url).toLowerCase();
      const ct = res.headers.get('content-type') || '';
      try {
        await res.body?.cancel();
      } catch {
        // ignore cancel errors
      }
      if (finalUrl.includes('/404')) return false;
      if (res.status !== 200 && res.status !== 206) return false;
      return isMediaContentType(ct, finalUrl);
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  return false;
}

async function resolveFromNetEase(
  query: string,
  opts?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    const requestedTitle = opts?.expectedTitle || query;
    const searchQuery = [opts?.expectedTitle, opts?.expectedArtist]
      .filter(Boolean)
      .join(' ')
      .trim() || query;
    if (!searchQuery || opts?.signal?.aborted) return null;

    const neHeaders = {
      'User-Agent': WEB_USER_AGENT,
      Referer: 'https://music.163.com/',
    };

    const data = await httpGetJson<{
      result?: {
        songs?: Array<{
          id?: number;
          name?: string;
          duration?: number;
          artists?: Array<{ name?: string }>;
        }>;
      };
    }>(
      `https://music.163.com/api/search/get/web?s=${encodeURIComponent(
        searchQuery
      )}&type=1&limit=5`,
      PATH_STEP_TIMEOUT_MS,
      neHeaders,
      opts?.signal
    );

    const songs = Array.isArray(data?.result?.songs) ? data.result.songs : [];
    const ranked = songs
      .map((song) => {
        const id = Number(song?.id || 0);
        const durMs = Number(song?.duration || 0);
        const durSec = Math.round(durMs / 1000);
        const artistName = (song?.artists || [])
          .map((a) => a?.name)
          .filter(Boolean)
          .join(', ');
        if (!id || durMs < MIN_FULL_TRACK_DURATION_MS || durMs > MAX_FULL_TRACK_DURATION_MS) {
          return null;
        }
        if (
          !isValidStudioMatch(
            song.name || '',
            durSec,
            requestedTitle,
            opts?.expectedDurationSec,
            opts?.category,
            artistName,
            opts?.expectedArtist
          )
        ) {
          return null;
        }
        const score = evaluateOfficialArtistAndCover(
          song.name || '',
          artistName,
          requestedTitle,
          opts?.expectedArtist,
          opts?.category
        );
        if (score < 0) return null;
        return {
          url: `https://music.163.com/song/media/outer/url?id=${id}.mp3`,
          durSec,
          score,
        };
      })
      .filter((x): x is { url: string; durSec: number; score: number } => Boolean(x))
      .sort((a, b) => b.score - a.score);

    for (const cand of ranked.slice(0, 3)) {
      const ok = await verifyNetEaseMp3Reachable(cand.url, neHeaders);
      if (ok) {
        return buildResolvedStream([cand.url], 'netease', cand.durSec, neHeaders);
      }
    }
    return null;
  } catch {
    return null;
  }
}

const SOURCE_PRIORITY: Record<ResolvedAudioSource, number> = {
  jiosaavn: 1,
  soundcloud: 2,
  youtube_innertube: 3,
  piped: 4,
  invidious: 5,
  netease: 6,
};

/**
 * Full-Track Multi-Source Audio Resolver (`Promise.allSettled`, 6500ms timeout, returning ranked `candidateUrls[]`):
 *   1) JioSaavn Direct Full-Track API (saavn.sumit.co + jiosaavn-api-privatecvc2.vercel.app)
 *   2) SoundCloud Public v2 API (full asset bundle scan -> progressive MP3 / HLS)
 *   3) NetEase Cloud Music Full-Track MP3 (with /404 redirect rejection)
 *   4) Healthy Piped / Invidious Proxied Audio (`pipedapi.kavin.rocks`, `api.piped.private.coffee`, `inv.nadeko.net`, `invidious.nerdvpn.de`)
 *   5) YouTube InnerTube IOS / ANDROID_VR / TVHTML5
 */
export async function resolveAudioStreamMultiSource(
  query: string,
  preferredVideoId?: string,
  options?: ResolveAudioOptions
): Promise<ResolvedAudioStream | null> {
  try {
    const trimmed = (query || '').trim();
    if (!trimmed || options?.signal?.aborted) return null;

    const settledSources: ResolvedAudioStream[] = [];

    const collectSource = async (
      fn: () => Promise<ResolvedAudioStream | null>
    ): Promise<void> => {
      try {
        const res = await fn();
        if (
          res &&
          res.primaryUrl &&
          !isPreviewAudioHostOrUrl(res.primaryUrl) &&
          (!res.durationSec || res.durationSec >= MIN_FULL_TRACK_DURATION_SEC)
        ) {
          settledSources.push(res);
        }
      } catch {
        // isolated per-source failure
      }
    };

    const tasks = [
      collectSource(() => resolveFromJioSaavn(trimmed, options)),
      collectSource(() => resolveFromSoundCloud(trimmed, options)),
      collectSource(() => resolveFromNetEase(trimmed, options)),
      collectSource(() => resolveFromPipedPool(trimmed, preferredVideoId, options)),
      collectSource(() => resolveFromInvidiousProxiedPool(trimmed, preferredVideoId, options)),
      collectSource(() => resolveFromYouTubeInnerTube(trimmed, preferredVideoId, options)),
    ];

    await Promise.race([
      Promise.allSettled(tasks),
      new Promise<void>((resolve) => {
        if (options?.signal?.aborted) {
          resolve();
          return;
        }
        const onAbort = () => {
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(() => {
          options?.signal?.removeEventListener('abort', onAbort);
          resolve();
        }, STEP_B_TIMEOUT_MS);
        options?.signal?.addEventListener('abort', onAbort, { once: true });
      }),
    ]);

    if (options?.signal?.aborted || settledSources.length === 0) {
      return null;
    }

    const orderedFull = [...settledSources].sort(
      (a, b) => (SOURCE_PRIORITY[a.source] ?? 99) - (SOURCE_PRIORITY[b.source] ?? 99)
    );

    const candidateUrls: string[] = [];
    const headersByUrl: Record<string, Record<string, string>> = {};
    let bestFullDuration: number | undefined;
    let bestSkipSegments: SkipSegment[] | undefined;

    for (const src of orderedFull) {
      if (
        !bestFullDuration &&
        src.durationSec &&
        src.durationSec >= MIN_FULL_TRACK_DURATION_SEC &&
        src.durationSec <= MAX_FULL_TRACK_DURATION_SEC
      ) {
        bestFullDuration = src.durationSec;
      }
      if (!bestSkipSegments && src.skipSegments && src.skipSegments.length > 0) {
        bestSkipSegments = src.skipSegments;
      }
      const urlsForSource =
        src.candidateUrls && src.candidateUrls.length > 0
          ? src.candidateUrls
          : [src.primaryUrl || src.url, ...(src.backupUrls || [])];
      for (const u of urlsForSource) {
        if (
          u &&
          isAudibleStreamCandidate(undefined, u) &&
          !candidateUrls.includes(u)
        ) {
          candidateUrls.push(u);
          const hdr = src.headersByUrl?.[u] || src.headers;
          if (hdr) headersByUrl[u] = hdr;
        }
      }
    }

    if (candidateUrls.length === 0) {
      return null;
    }

    const primarySource = orderedFull[0];
    return buildResolvedStream(
      candidateUrls,
      primarySource.source,
      bestFullDuration ?? primarySource.durationSec,
      headersByUrl[candidateUrls[0]] || primarySource.headers,
      headersByUrl,
      bestSkipSegments
    );
  } catch {
    return null;
  }
}

export async function resolveAudioStream(
  title: string,
  artist: string,
  preferredVideoId?: string,
  expectedDurationSec?: number | null
): Promise<ResolvedAudioStream | null> {
  try {
    const query = `${title || ''} ${artist || ''}`.trim();
    return await resolveAudioStreamMultiSource(query, preferredVideoId, {
      expectedTitle: title,
      expectedArtist: artist,
      expectedDurationSec,
    });
  } catch {
    return null;
  }
}
