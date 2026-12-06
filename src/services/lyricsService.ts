export interface EnhancedWordTimestamp {
  text: string;
  startTime: number;
  endTime: number;
}

export interface SyncedLyricLine {
  time: number;
  text: string;
  words?: EnhancedWordTimestamp[];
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

function parseTimestampTag(minsRaw: string, secsRaw: string, fracRaw?: string): number {
  const mins = Number(minsRaw);
  const secs = Number(secsRaw);
  const cleanFrac = fracRaw || '0';
  const frac = Number(cleanFrac) / Math.pow(10, cleanFrac.length);
  const time = mins * 60 + secs + frac;
  return Number.isFinite(time) ? time : NaN;
}

function parseEnhancedWordsSegment(
  body: string,
  lineStartTime: number
): { cleanText: string; words?: EnhancedWordTimestamp[] } {
  const wordTagRegex = /<(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?>/g;
  const tagMatches = Array.from(body.matchAll(wordTagRegex));
  if (tagMatches.length === 0) {
    return { cleanText: body.replace(/\s+/g, ' ').trim() };
  }

  interface RawSegment {
    startTime: number;
    text: string;
  }

  const segments: RawSegment[] = [];
  let explicitLineEnd: number | null = null;

  // Text appearing before the first <mm:ss.xx> tag (if any) inherits lineStartTime
  const leadingText = body.slice(0, tagMatches[0].index ?? 0).trim();
  if (leadingText) {
    segments.push({ startTime: lineStartTime, text: leadingText });
  }

  for (let i = 0; i < tagMatches.length; i++) {
    const m = tagMatches[i];
    const tagTime = parseTimestampTag(m[1], m[2], m[3]);
    const segStart = (m.index ?? 0) + m[0].length;
    const segEnd = i + 1 < tagMatches.length ? tagMatches[i + 1].index ?? body.length : body.length;
    const rawSegText = body.slice(segStart, segEnd).replace(/\s+/g, ' ').trim();

    if (!Number.isFinite(tagTime)) continue;

    if (!rawSegText) {
      if (i === tagMatches.length - 1) {
        explicitLineEnd = tagTime;
      }
      continue;
    }

    segments.push({ startTime: tagTime, text: rawSegText });
  }

  const expandedWords: EnhancedWordTimestamp[] = [];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const nextSegStart =
      i + 1 < segments.length
        ? segments[i + 1].startTime
        : explicitLineEnd !== null && explicitLineEnd > seg.startTime
        ? explicitLineEnd
        : seg.startTime + Math.max(0.28, seg.text.split(/\s+/).length * 0.32);

    const subWords = seg.text.split(/\s+/).filter(Boolean);
    if (subWords.length === 1) {
      expandedWords.push({
        text: subWords[0],
        startTime: seg.startTime,
        endTime: Math.max(seg.startTime + 0.08, nextSegStart),
      });
    } else if (subWords.length > 1) {
      const segDur = Math.max(0.16, nextSegStart - seg.startTime);
      const weights = subWords.map((w) => {
        const syl = estimateWordSyllables(w);
        const pause = /[,;:.!?…]$/.test(w) ? 0.45 : 0;
        return syl + pause;
      });
      const totalW = weights.reduce((a, b) => a + b, 0) || 1;
      let cursor = 0;
      subWords.forEach((w, idx) => {
        const startT = seg.startTime + (cursor / totalW) * segDur;
        cursor += weights[idx];
        const endT = seg.startTime + (cursor / totalW) * segDur;
        expandedWords.push({
          text: w,
          startTime: startT,
          endTime: Math.max(startT + 0.06, endT),
        });
      });
    }
  }

  const cleanText = expandedWords.map((w) => w.text).join(' ').trim();
  return {
    cleanText: cleanText || body.replace(wordTagRegex, '').replace(/\s+/g, ' ').trim(),
    words: expandedWords.length > 0 ? expandedWords : undefined,
  };
}

export function parseLrcLyrics(lrc: string): SyncedLyricLine[] {
  if (!lrc) return [];
  const lines = lrc.split(/\r?\n/);
  const parsed: SyncedLyricLine[] = [];
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lines) {
    const matches = Array.from(rawLine.matchAll(timeTagRegex));
    if (matches.length === 0) continue;

    const rawBody = rawLine.replace(timeTagRegex, '').trim();
    if (!rawBody) continue;

    for (const m of matches) {
      const time = parseTimestampTag(m[1], m[2], m[3]);
      if (!Number.isFinite(time)) continue;
      const { cleanText, words } = parseEnhancedWordsSegment(rawBody, time);
      if (!cleanText) continue;
      parsed.push({
        time,
        text: cleanText,
        ...(words && words.length > 0 ? { words } : {}),
      });
    }
  }

  const sorted = parsed.sort((a, b) => a.time - b.time);

  // Clamp last Enhanced LRC word endTime cleanly before next line starts
  for (let i = 0; i < sorted.length - 1; i++) {
    const words = sorted[i].words;
    const nextTime = sorted[i + 1].time;
    if (words && words.length > 0) {
      const last = words[words.length - 1];
      if (last.endTime > nextTime) {
        last.endTime = Math.max(last.startTime + 0.08, nextTime - 0.04);
      }
    }
  }

  return sorted;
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

      const syncedLineCount = r.syncedLyrics
        ? (r.syncedLyrics.match(/\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/g) || []).length
        : 0;

      // 1. Strongly prefer timestamped syncedLyrics with rich line count & Enhanced <mm:ss.xx> tags
      if (r.syncedLyrics && syncedLineCount > 0) {
        score += 60 + Math.min(60, syncedLineCount * 1.2);
        if (/<\d{1,2}:\d{2}(?:[.:]\d{1,3})?>/.test(r.syncedLyrics)) {
          score += 24;
        }
      } else if (r.syncedLyrics) {
        score += 40;
      }

      // 2. Title & Artist match
      if (rTitle === titleLower) score += 35;
      else if (rTitle.includes(titleLower) || titleLower.includes(rTitle)) score += 18;
      if (artistLower && (rArtist.includes(artistLower) || artistLower.includes(rArtist))) {
        score += 30;
      }

      // 3. Strict Studio Duration Precision Match (Math.abs(item.duration - audioElement.duration) <= 2)
      let durationDiff = Number.POSITIVE_INFINITY;
      if (hasExpectedDuration && typeof r.duration === 'number' && r.duration > 0) {
        durationDiff = Math.abs(r.duration - (expectedDuration as number));
        if (durationDiff <= 2) {
          score += r.syncedLyrics ? 160 - durationDiff * 10 : 80 - durationDiff * 6;
        } else if (durationDiff <= 3) {
          score += r.syncedLyrics ? 105 - durationDiff * 6 : 55 - durationDiff * 4;
        } else if (durationDiff <= 5) {
          score += 44 - durationDiff * 2;
        } else if (durationDiff <= 10) {
          score += 18;
        } else if (durationDiff <= 20) {
          score += 2;
        } else {
          score -= Math.min(95, durationDiff * 1.8);
        }
      }

      return { record: r, score, durationDiff, syncedLineCount };
    })
    .sort((a, b) => {
      if (Math.abs(b.score - a.score) > 0.5) return b.score - a.score;
      if (b.syncedLineCount !== a.syncedLineCount) return b.syncedLineCount - a.syncedLineCount;
      return a.durationDiff - b.durationDiff;
    });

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
      Math.abs(cached.matchedDuration - (expectedDuration as number)) <= 2)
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
  vocalRatio?: number;
  exactStartTime?: number;
  exactEndTime?: number;
}

export interface LineWordTimingMeta {
  tokens: string[];
  words: WordTimingSlot[];
  totalSyllables: number;
  hasEnhancedTimestamps: boolean;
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

function getPunctuationBreathPause(wordToken: string): number {
  const trimmed = wordToken.trim();
  if (/[.!?…]$/.test(trimmed)) return 0.9;
  if (/[;:]$/.test(trimmed)) return 0.7;
  if (/[,—–-]$/.test(trimmed)) return 0.55;
  return 0;
}

export function buildLineWordTimings(
  text: string,
  enhancedWords?: EnhancedWordTimestamp[]
): LineWordTimingMeta {
  if (enhancedWords && enhancedWords.length > 0) {
    const tokens: string[] = [];
    const words: WordTimingSlot[] = [];
    let totalSyllables = 0;

    const lineStart = enhancedWords[0].startTime;
    const lineEnd = Math.max(
      lineStart + 0.2,
      enhancedWords[enhancedWords.length - 1].endTime
    );
    const totalSpan = Math.max(0.2, lineEnd - lineStart);

    enhancedWords.forEach((ew, idx) => {
      if (idx > 0) tokens.push(' ');
      const tokenIndex = tokens.length;
      tokens.push(ew.text);
      const syllables = estimateWordSyllables(ew.text);
      totalSyllables += syllables;
      words.push({
        tokenIndex,
        text: ew.text,
        syllables,
        startFrac: Math.max(0, Math.min(1, (ew.startTime - lineStart) / totalSpan)),
        endFrac: Math.max(0, Math.min(1, (ew.endTime - lineStart) / totalSpan)),
        vocalRatio: 1,
        exactStartTime: ew.startTime,
        exactEndTime: ew.endTime,
      });
    });

    return { tokens, words, totalSyllables, hasEnhancedTimestamps: true };
  }

  const tokens = text.split(/(\s+)/);
  const nonSpace = tokens
    .map((tok, tokenIndex) => ({ tok, tokenIndex }))
    .filter((item) => item.tok.trim().length > 0);

  if (nonSpace.length === 0) {
    return { tokens, words: [], totalSyllables: 0, hasEnhancedTimestamps: false };
  }

  let totalSyllables = 0;
  const weighted = nonSpace.map((item) => {
    const syllables = estimateWordSyllables(item.tok);
    totalSyllables += syllables;
    const alphaLen = item.tok.replace(/[^a-zA-Z0-9]/g, '').length;
    const longWordBonus = Math.max(0, alphaLen - syllables * 2.5) * 0.18;
    const vocalWeight = syllables + longWordBonus;
    const punctuationPause = getPunctuationBreathPause(item.tok);
    const weight = vocalWeight + punctuationPause;
    const vocalRatio = punctuationPause > 0 ? Math.max(0.45, Math.min(1, vocalWeight / weight)) : 1;
    return { ...item, syllables, weight, vocalRatio };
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
      vocalRatio: item.vocalRatio,
    };
  });

  return { tokens, words, totalSyllables, hasEnhancedTimestamps: false };
}

export interface VocalTimelineOptions {
  hasLiveVocalData?: boolean;
  isVocalActive?: boolean;
  vocalOnsetLocked?: boolean;
  inInterlude?: boolean;
}

export function computeDurationDeltaOffset(
  audioDuration?: number,
  lrcMatchedDuration?: number
): number {
  if (
    typeof audioDuration !== 'number' ||
    !Number.isFinite(audioDuration) ||
    audioDuration <= 20 ||
    typeof lrcMatchedDuration !== 'number' ||
    !Number.isFinite(lrcMatchedDuration) ||
    lrcMatchedDuration <= 20
  ) {
    return 0;
  }
  const delta = audioDuration - lrcMatchedDuration;
  if (Math.abs(delta) < 0.25 || Math.abs(delta) > 8) {
    return 0;
  }
  return delta;
}

export function computePrecisionWordProgress(
  wInfo: WordTimingSlot,
  lineProgress: number,
  liveTime: number,
  smoothedVocalEnergy: number,
  isBreak: boolean,
  vocalHoldInitialWord = false,
  isFirstWordInLine = false
): number {
  if (isBreak) return 1;
  if (vocalHoldInitialWord && isFirstWordInLine) {
    return 0;
  }

  let rawProg: number;
  if (
    typeof wInfo.exactStartTime === 'number' &&
    typeof wInfo.exactEndTime === 'number'
  ) {
    const spanSec = Math.max(0.14, wInfo.exactEndTime - wInfo.exactStartTime);
    rawProg = (liveTime - wInfo.exactStartTime) / spanSec;
  } else {
    const spanLen = Math.max(0.01, wInfo.endFrac - wInfo.startFrac);
    const vocalFrac =
      typeof wInfo.vocalRatio === 'number' && wInfo.vocalRatio > 0 && wInfo.vocalRatio < 1
        ? wInfo.vocalRatio
        : 1;
    rawProg = (lineProgress - wInfo.startFrac) / (spanLen * vocalFrac);
  }

  const clamped = Math.max(0, Math.min(1, rawProg));
  if (clamped <= 0 || clamped >= 1) return clamped;

  // Vocal-envelope modulation from 300-3400Hz: scale sweep pace with live vocal energy
  if (smoothedVocalEnergy > 0.14) {
    const sustainHold = Math.min(0.45, (smoothedVocalEnergy - 0.14) * 0.65);
    return Math.max(0, Math.min(1, Math.pow(clamped, 1 + sustainHold)));
  }

  return clamped;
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
  totalDuration?: number,
  vocalOptions?: VocalTimelineOptions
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

  // Real-time Vocal Onset Auto-Hold: hold line 0 progression while waiting for 300-3400Hz vocals
  if (
    vocalOptions?.hasLiveVocalData &&
    !vocalOptions.vocalOnsetLocked &&
    !vocalOptions.isVocalActive &&
    time < lines[0].time + 1.8
  ) {
    const denom = Math.max(1.2, lines[0].time || 1.8);
    return {
      mode: 'intro_break',
      activeIndex: -1,
      breakAfterIndex: -1,
      lineProgress: 0,
      breakProgress: Math.max(0, Math.min(1, time / denom)),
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
  const { totalSyllables, words, hasEnhancedTimestamps } = buildLineWordTimings(
    activeLine.text,
    activeLine.words
  );
  const syllableBasis = Math.max(totalSyllables, words.length);
  let naturalSingDuration = Math.max(1.6, Math.min(8.0, syllableBasis * 0.3));
  if (hasEnhancedTimestamps && words.length > 0) {
    const lastExactEnd = words[words.length - 1].exactEndTime;
    if (typeof lastExactEnd === 'number' && lastExactEnd > activeLine.time) {
      naturalSingDuration = Math.max(
        naturalSingDuration,
        Math.min(10.0, lastExactEnd - activeLine.time)
      );
    }
  }

  const rawGap = nextLine
    ? Math.max(0.75, nextLine.time - activeLine.time)
    : totalDuration && totalDuration > activeLine.time
    ? Math.max(naturalSingDuration, Math.min(10, totalDuration - activeLine.time))
    : naturalSingDuration;

  const isLongGapBeforeMelody = Boolean(nextLine && rawGap > 4);
  const cappedNaturalDuration = isLongGapBeforeMelody
    ? Math.min(3.5, naturalSingDuration)
    : naturalSingDuration;

  const singDuration = Math.min(rawGap, cappedNaturalDuration);
  const singEndTime = activeLine.time + singDuration;

  if (nextLine) {
    const silenceAfterLine = nextLine.time - singEndTime;
    const hasInstrumentalInterlude =
      isLongGapBeforeMelody || silenceAfterLine > 4;

    const holdInterludeUntilVocal =
      Boolean(vocalOptions?.inInterlude) &&
      Boolean(vocalOptions?.hasLiveVocalData) &&
      !vocalOptions?.isVocalActive &&
      time < nextLine.time + 0.9;

    if (
      (hasInstrumentalInterlude && time >= singEndTime && lookahead < nextLine.time) ||
      holdInterludeUntilVocal
    ) {
      const prevIdx = holdInterludeUntilVocal && time >= nextLine.time ? Math.max(0, resolvedIdx - 1) : resolvedIdx;
      const prevLine = lines[prevIdx];
      const breakLen = Math.max(0.5, nextLine.time - singEndTime);
      return {
        mode: 'interlude_break',
        activeIndex: prevIdx,
        breakAfterIndex: prevIdx,
        lineProgress: 1,
        breakProgress: Math.max(0, Math.min(1, (time - prevLine.time) / Math.max(0.8, breakLen))),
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

export interface LyricBoundaryTimes {
  firstLyricTime?: number;
  lastLyricTime?: number;
}

export function extractLyricBoundaryTimes(
  lyrics: LyricsResult | null | undefined
): LyricBoundaryTimes {
  if (!lyrics || !Array.isArray(lyrics.syncedLines) || lyrics.syncedLines.length === 0) {
    return {};
  }
  const firstLine = lyrics.syncedLines[0];
  const lastLine = lyrics.syncedLines[lyrics.syncedLines.length - 1];
  const firstLyricTime =
    typeof firstLine?.time === 'number' && Number.isFinite(firstLine.time)
      ? firstLine.time
      : undefined;

  let lastLyricTime: number | undefined;
  if (lastLine && typeof lastLine.time === 'number' && Number.isFinite(lastLine.time)) {
    const lastWordEnd =
      lastLine.words && lastLine.words.length > 0
        ? lastLine.words[lastLine.words.length - 1].endTime
        : undefined;
    lastLyricTime =
      typeof lastWordEnd === 'number' && Number.isFinite(lastWordEnd)
        ? Math.max(lastLine.time, lastWordEnd)
        : lastLine.time;
  }

  return { firstLyricTime, lastLyricTime };
}

export function computeSmartIntroTarget(
  firstLyricTime?: number,
  trackDuration?: number
): number | null {
  if (typeof firstLyricTime !== 'number' || !Number.isFinite(firstLyricTime)) {
    return null;
  }
  if (firstLyricTime <= 6) {
    return null;
  }
  const target = Math.max(0, firstLyricTime - 2.0);
  if (
    typeof trackDuration === 'number' &&
    Number.isFinite(trackDuration) &&
    trackDuration > 20 &&
    target >= trackDuration - 8
  ) {
    return null;
  }
  return target;
}

