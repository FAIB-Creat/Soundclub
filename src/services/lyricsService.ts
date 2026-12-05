export interface SyncedLyricLine {
  time: number;
  text: string;
}

export interface LyricsResult {
  syncedLines: SyncedLyricLine[];
  plainLyrics: string;
  trackName?: string;
  artistName?: string;
  instrumental?: boolean;
  matchedDuration?: number;
}

export interface LyricsTranslationResult {
  sourceLang: string;
  lines: string[];
}

export interface LrclibRecord {
  trackName?: string;
  artistName?: string;
  duration?: number;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
  instrumental?: boolean;
}

const MAX_LYRICS_CACHE = 40;
const MAX_TRANSLATION_CACHE = 25;
const STORAGE_TR_KEY = 'soundclub_lyrics_tr_v1';

const lyricsCache = new Map<string, LyricsResult>();
const translationCache = new Map<string, LyricsTranslationResult>();

function setBoundedMap<K, V>(map: Map<K, V>, key: K, value: V, maxSize: number): void {
  if (map.has(key)) map.delete(key);
  map.set(key, value);
  if (map.size > maxSize) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

function loadStoredTranslation(cacheKey: string): LyricsTranslationResult | null {
  const mem = translationCache.get(cacheKey);
  if (mem) return mem;
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_TR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, LyricsTranslationResult>;
    const entry = parsed?.[cacheKey];
    if (entry && Array.isArray(entry.lines)) {
      setBoundedMap(translationCache, cacheKey, entry, MAX_TRANSLATION_CACHE);
      return entry;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function persistTranslation(cacheKey: string, value: LyricsTranslationResult): void {
  setBoundedMap(translationCache, cacheKey, value, MAX_TRANSLATION_CACHE);
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORAGE_TR_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, LyricsTranslationResult>) : {};
    const keys = Object.keys(parsed);
    if (keys.length >= 15) {
      delete parsed[keys[0]];
    }
    parsed[cacheKey] = value;
    localStorage.setItem(STORAGE_TR_KEY, JSON.stringify(parsed));
  } catch {
    // ignore quota errors
  }
}

function stripBracketsAndFeat(input: string): string {
  return input
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\b(feat\.?|ft\.?|featuring)\b.*$/i, '')
    .replace(/\s*[-–—]\s*(single|ep|remix|live|acoustic|akustik|sped up|slowed).*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractPrimaryArtist(artist: string): string {
  return artist
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bx\b/i)[0]
    .trim();
}

export function getLyricsCacheKey(title: string, artist: string): string {
  const cleanTitle = stripBracketsAndFeat(title) || title.trim();
  const cleanArtist = extractPrimaryArtist(artist) || artist.trim();
  return `${cleanTitle.toLowerCase()}::${cleanArtist.toLowerCase()}`;
}

export function getCachedLyrics(title: string, artist: string): LyricsResult | null {
  return lyricsCache.get(getLyricsCacheKey(title, artist)) || null;
}

export function getCachedTranslation(title: string, artist: string): LyricsTranslationResult | null {
  return loadStoredTranslation(getLyricsCacheKey(title, artist));
}

export function parseLrcLyrics(lrc: string): SyncedLyricLine[] {
  if (!lrc) return [];
  const lines = lrc.split(/\r?\n/);
  const parsed: SyncedLyricLine[] = [];
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const matches = Array.from(rawLine.matchAll(timeTagRegex));
    if (matches.length === 0) continue;

    const text = rawLine.replace(timeTagRegex, '').trim();
    if (!text) continue;

    for (const m of matches) {
      const mins = Number(m[1]);
      const secs = Number(m[2]);
      const fracRaw = m[3] || '0';
      const frac = Number(fracRaw) / Math.pow(10, fracRaw.length);
      const time = mins * 60 + secs + frac;
      if (Number.isFinite(time)) {
        parsed.push({ time, text });
      }
    }
  }

  return parsed.sort((a, b) => a.time - b.time);
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 5000, signal?: AbortSignal): Promise<T | null> {
  if (signal?.aborted) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener('abort', onAbort, { once: true });
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

function toLyricsResult(record: LrclibRecord | null): LyricsResult | null {
  if (!record) return null;
  const syncedLines = record.syncedLyrics ? parseLrcLyrics(record.syncedLyrics) : [];
  const plainLyrics = (record.plainLyrics || '').trim();
  if (syncedLines.length === 0 && !plainLyrics && !record.instrumental) {
    return null;
  }
  return {
    syncedLines,
    plainLyrics,
    trackName: record.trackName,
    artistName: record.artistName,
    instrumental: Boolean(record.instrumental),
    ...(typeof record.duration === 'number' && record.duration > 0
      ? { matchedDuration: record.duration }
      : {}),
  };
}

export function pickBestSearchMatch(
  records: LrclibRecord[],
  cleanTitle: string,
  cleanArtist: string,
  expectedDuration?: number
): LrclibRecord | null {
  if (!Array.isArray(records) || records.length === 0) return null;
  const titleLower = cleanTitle.toLowerCase();
  const artistLower = cleanArtist.toLowerCase();
  const hasExpectedDuration =
    typeof expectedDuration === 'number' && Number.isFinite(expectedDuration) && expectedDuration > 20;

  const scored = records
    .filter((r) => Boolean(r.syncedLyrics || r.plainLyrics))
    .map((r) => {
      const rTitle = (r.trackName || '').toLowerCase();
      const rArtist = (r.artistName || '').toLowerCase();
      let score = 0;

      // 1. Strongly prefer timestamped syncedLyrics
      if (r.syncedLyrics) score += 50;

      // 2. Title & Artist match
      if (rTitle === titleLower) score += 35;
      else if (rTitle.includes(titleLower) || titleLower.includes(rTitle)) score += 18;
      if (artistLower && (rArtist.includes(artistLower) || artistLower.includes(rArtist))) {
        score += 30;
      }

      // 3. Duration precision match: pick the master with smallest |record.duration - expectedDuration|
      if (hasExpectedDuration && typeof r.duration === 'number' && r.duration > 0) {
        const diff = Math.abs(r.duration - (expectedDuration as number));
        if (diff <= 2) score += 65;
        else if (diff <= 5) score += 48;
        else if (diff <= 10) score += 26;
        else if (diff <= 20) score += 5;
        else score -= Math.min(75, diff * 1.4);
      }

      return { record: r, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.record || null;
}

export async function fetchTrackLyrics(
  title: string,
  artist: string,
  signal?: AbortSignal,
  expectedDuration?: number
): Promise<LyricsResult> {
  const cleanTitle = stripBracketsAndFeat(title) || title.trim();
  const cleanArtist = extractPrimaryArtist(artist) || artist.trim();
  const cacheKey = getLyricsCacheKey(title, artist);
  const hasExpectedDuration =
    typeof expectedDuration === 'number' && Number.isFinite(expectedDuration) && expectedDuration > 20;

  const cached = lyricsCache.get(cacheKey);
  if (
    cached &&
    (!hasExpectedDuration ||
      !cached.matchedDuration ||
      Math.abs(cached.matchedDuration - (expectedDuration as number)) <= 4)
  ) {
    return cached;
  }

  // 1. Parallel LRCLIB duration-aware lookup: /api/search?track_name=...&artist_name=... + /api/get
  const searchParams = new URLSearchParams({ track_name: cleanTitle });
  if (cleanArtist) searchParams.set('artist_name', cleanArtist);

  const getUrl =
    cleanTitle && cleanArtist
      ? `https://lrclib.net/api/get?track_name=${encodeURIComponent(
          cleanTitle
        )}&artist_name=${encodeURIComponent(cleanArtist)}${
          hasExpectedDuration ? `&duration=${Math.round(expectedDuration as number)}` : ''
        }`
      : '';

  const [exactRes, structuredSearchRes] = await Promise.allSettled([
    getUrl ? fetchJsonWithTimeout<LrclibRecord>(getUrl, 4500, signal) : Promise.resolve(null),
    fetchJsonWithTimeout<LrclibRecord[]>(
      `https://lrclib.net/api/search?${searchParams.toString()}`,
      4800,
      signal
    ),
  ]);

  const candidates: LrclibRecord[] = [];
  if (exactRes.status === 'fulfilled' && exactRes.value) {
    candidates.push(exactRes.value);
  }
  if (structuredSearchRes.status === 'fulfilled' && Array.isArray(structuredSearchRes.value)) {
    candidates.push(...structuredSearchRes.value);
  }

  const bestStructured = pickBestSearchMatch(
    candidates,
    cleanTitle,
    cleanArtist,
    expectedDuration
  );
  const parsedStructured = toLyricsResult(bestStructured);
  if (parsedStructured) {
    setBoundedMap(lyricsCache, cacheKey, parsedStructured, MAX_LYRICS_CACHE);
    return parsedStructured;
  }

  // 2. Fallback broad search via LRCLIB /api/search?q=...
  const searchQueries = [`${cleanTitle} ${cleanArtist}`.trim(), cleanTitle].filter(Boolean);

  for (const q of searchQueries) {
    if (signal?.aborted) break;
    const list = await fetchJsonWithTimeout<LrclibRecord[]>(
      `https://lrclib.net/api/search?q=${encodeURIComponent(q)}`,
      5000,
      signal
    );
    const best = list ? pickBestSearchMatch(list, cleanTitle, cleanArtist, expectedDuration) : null;
    const parsed = toLyricsResult(best);
    if (parsed) {
      setBoundedMap(lyricsCache, cacheKey, parsed, MAX_LYRICS_CACHE);
      return parsed;
    }
  }

  const empty: LyricsResult = { syncedLines: [], plainLyrics: '' };
  if (!signal?.aborted) {
    setBoundedMap(lyricsCache, cacheKey, empty, MAX_LYRICS_CACHE);
  }
  return empty;
}

async function translateSingleLineViaGtxOrMyMemory(
  line: string,
  signal?: AbortSignal
): Promise<{ translated: string; sourceLang: string }> {
  const clean = line.trim();
  if (!clean) return { translated: '', sourceLang: '' };

  const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(
    clean
  )}`;
  const gtx = await fetchJsonWithTimeout<unknown[]>(gtxUrl, 4500, signal);
  if (Array.isArray(gtx) && Array.isArray(gtx[0])) {
    const text = (gtx[0] as unknown[][])
      .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();
    const srcLang = typeof gtx[2] === 'string' ? gtx[2] : '';
    if (text) return { translated: text, sourceLang: srcLang };
  }

  const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    clean
  )}&langpair=en|id`;
  const mm = await fetchJsonWithTimeout<{ responseData?: { translatedText?: string } }>(
    mmUrl,
    4500,
    signal
  );
  const mmText = mm?.responseData?.translatedText?.trim() || '';
  return { translated: mmText, sourceLang: '' };
}

export async function translateLyricsToIndonesian(
  title: string,
  artist: string,
  sourceLines: string[],
  signal?: AbortSignal
): Promise<LyricsTranslationResult> {
  const cacheKey = getLyricsCacheKey(title, artist);
  const cached = loadStoredTranslation(cacheKey);
  if (cached && cached.lines.length === sourceLines.length) {
    return cached;
  }

  if (sourceLines.length === 0) {
    return { sourceLang: '', lines: [] };
  }

  const translatedLines = new Array<string>(sourceLines.length).fill('');
  let detectedLang = '';

  const nonEmptyIndices = sourceLines
    .map((txt, idx) => ({ txt: txt.trim(), idx }))
    .filter((entry) => Boolean(entry.txt) && !/^\[.*\]$/.test(entry.txt));

  const CHUNK_SIZE = 14;
  for (let start = 0; start < nonEmptyIndices.length; start += CHUNK_SIZE) {
    if (signal?.aborted) break;
    const chunk = nonEmptyIndices.slice(start, start + CHUNK_SIZE);
    const joinedQuery = chunk.map((c) => c.txt).join('\n§\n');
    const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(
      joinedQuery
    )}`;

    const gtx = await fetchJsonWithTimeout<unknown[]>(gtxUrl, 5500, signal);
    if (Array.isArray(gtx) && Array.isArray(gtx[0])) {
      if (!detectedLang && typeof gtx[2] === 'string') {
        detectedLang = gtx[2];
      }
      const joinedTranslated = (gtx[0] as unknown[][])
        .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
        .join('');
      const parts = joinedTranslated.split(/\s*§\s*/);
      if (parts.length === chunk.length) {
        chunk.forEach((item, pos) => {
          const t = (parts[pos] || '').trim();
          if (t && t.toLowerCase() !== item.txt.toLowerCase()) {
            translatedLines[item.idx] = t;
          }
        });
        continue;
      }
    }

    // Individual fallback if batch delimiter split mismatched or GTX throttled
    await Promise.all(
      chunk.map(async (item) => {
        if (signal?.aborted) return;
        const single = await translateSingleLineViaGtxOrMyMemory(item.txt, signal);
        if (!detectedLang && single.sourceLang) detectedLang = single.sourceLang;
        if (single.translated && single.translated.toLowerCase() !== item.txt.toLowerCase()) {
          translatedLines[item.idx] = single.translated;
        }
      })
    );
  }

  const result: LyricsTranslationResult = {
    sourceLang: detectedLang,
    lines: translatedLines,
  };
  if (!signal?.aborted && translatedLines.some(Boolean)) {
    persistTranslation(cacheKey, result);
  }
  return result;
}

export interface WordTimingSlot {
  tokenIndex: number;
  text: string;
  syllables: number;
  startFrac: number;
  endFrac: number;
}

export interface LineWordTimingMeta {
  tokens: string[];
  words: WordTimingSlot[];
  totalSyllables: number;
}

export function estimateWordSyllables(word: string): number {
  const trimmed = word.trim();
  if (!trimmed) return 0;

  const alpha = trimmed
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (!alpha) return 1;
  if (/^\d+$/.test(alpha)) return Math.max(1, alpha.length);

  const vowelClusters = alpha.match(/[aeiouy]+/g);
  let count = vowelClusters ? vowelClusters.length : 1;

  // Silent trailing 'e' heuristic for English words (e.g. "love", "shine", "time")
  if (alpha.length >= 4 && /[^aeiou]e$/.test(alpha) && !/[^aeiou]le$/.test(alpha) && count > 1) {
    count -= 1;
  }

  return Math.max(1, count);
}

export function buildLineWordTimings(text: string): LineWordTimingMeta {
  const tokens = text.split(/(\s+)/);
  const nonSpace = tokens
    .map((tok, tokenIndex) => ({ tok, tokenIndex }))
    .filter((item) => item.tok.trim().length > 0);

  if (nonSpace.length === 0) {
    return { tokens, words: [], totalSyllables: 0 };
  }

  let totalSyllables = 0;
  const weighted = nonSpace.map((item) => {
    const syllables = estimateWordSyllables(item.tok);
    totalSyllables += syllables;
    // Brief breath pause on phrase punctuation
    const punctuationPause = /[,.;:!?…]$/.test(item.tok.trim()) ? 0.35 : 0;
    const weight = syllables + punctuationPause;
    return { ...item, syllables, weight };
  });

  const totalWeight = weighted.reduce((acc, w) => acc + w.weight, 0) || 1;
  let cursor = 0;
  const words: WordTimingSlot[] = weighted.map((item) => {
    const startFrac = cursor / totalWeight;
    cursor += item.weight;
    const endFrac = cursor / totalWeight;
    return {
      tokenIndex: item.tokenIndex,
      text: item.tok,
      syllables: item.syllables,
      startFrac,
      endFrac,
    };
  });

  return { tokens, words, totalSyllables };
}

export interface LyricsTimelineState {
  mode: 'intro_break' | 'line' | 'interlude_break';
  activeIndex: number;
  breakAfterIndex: number;
  lineProgress: number;
  breakProgress: number;
  singDuration: number;
}

export function evaluateLyricsTimeline(
  lines: SyncedLyricLine[],
  effectiveTime: number,
  totalDuration?: number
): LyricsTimelineState {
  if (!lines || lines.length === 0) {
    return {
      mode: 'line',
      activeIndex: -1,
      breakAfterIndex: -1,
      lineProgress: 0,
      breakProgress: 0,
      singDuration: 0,
    };
  }

  const time = Math.max(0, effectiveTime);
  const lookahead = time + 0.06;

  // Long instrumental intro (> 4s) before first vocal line enters
  if (lines[0].time > 4 && lookahead < lines[0].time) {
    return {
      mode: 'intro_break',
      activeIndex: -1,
      breakAfterIndex: -1,
      lineProgress: 0,
      breakProgress: Math.max(0, Math.min(1, time / lines[0].time)),
      singDuration: 0,
    };
  }

  let resolvedIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].time <= lookahead) {
      resolvedIdx = i;
    } else {
      break;
    }
  }
  if (resolvedIdx < 0) resolvedIdx = 0;

  const activeLine = lines[resolvedIdx];
  const nextLine = lines[resolvedIdx + 1];
  const { totalSyllables, words } = buildLineWordTimings(activeLine.text);
  const syllableBasis = Math.max(totalSyllables, words.length);
  const naturalSingDuration = Math.max(1.6, Math.min(8.0, syllableBasis * 0.3));

  const rawGap = nextLine
    ? Math.max(0.75, nextLine.time - activeLine.time)
    : totalDuration && totalDuration > activeLine.time
    ? Math.max(naturalSingDuration, Math.min(10, totalDuration - activeLine.time))
    : naturalSingDuration;

  const singDuration = Math.min(rawGap, naturalSingDuration);
  const singEndTime = activeLine.time + singDuration;

  if (nextLine) {
    const silenceAfterLine = nextLine.time - singEndTime;
    const hasInstrumentalInterlude =
      silenceAfterLine > 4 || (rawGap > 4 && silenceAfterLine >= 2.2);

    if (hasInstrumentalInterlude && time >= singEndTime && lookahead < nextLine.time) {
      const breakLen = Math.max(0.5, nextLine.time - singEndTime);
      return {
        mode: 'interlude_break',
        activeIndex: resolvedIdx,
        breakAfterIndex: resolvedIdx,
        lineProgress: 1,
        breakProgress: Math.max(0, Math.min(1, (time - singEndTime) / breakLen)),
        singDuration,
      };
    }
  }

  const lineProgress = Math.max(0, Math.min(1, (time - activeLine.time) / singDuration));
  return {
    mode: 'line',
    activeIndex: resolvedIdx,
    breakAfterIndex: -1,
    lineProgress,
    breakProgress: 0,
    singDuration,
  };
}
