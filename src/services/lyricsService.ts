export interface EnhancedSyllableTiming {
  text: string;
  startTime: number;
  endTime: number;
  charStartRatio: number;
  charEndRatio: number;
}

export interface EnhancedWordTimestamp {
  text: string;
  startTime: number;
  endTime: number;
  syllables?: EnhancedSyllableTiming[];
}

export interface SyncedLyricLine {
  time: number;
  text: string;
  words?: EnhancedWordTimestamp[];
}

export interface WordTimelineItem {
  word: string;
  start: number;
  end: number;
  lineIndex: number;
}

export type LyricsWordSource = 'yrc' | 'enhanced_lrc' | 'phonetic_lrc' | 'none';

export interface LyricsResult {
  syncedLines: SyncedLyricLine[];
  plainLyrics: string;
  trackName?: string;
  artistName?: string;
  instrumental?: boolean;
  matchedDuration?: number;
  wordTimeline?: WordTimelineItem[];
  wordLevelSource?: LyricsWordSource;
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

const INLINE_WORD_TIME_TAG_RE = /[<\[](\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?[>\]]/g;
const LEADING_BRACKET_TAG_RE = /^\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]\s*/;

function parseEnhancedWordsSegment(
  body: string,
  lineStartTime: number
): { cleanText: string; words?: EnhancedWordTimestamp[] } {
  const tagMatches = Array.from(body.matchAll(INLINE_WORD_TIME_TAG_RE));
  if (tagMatches.length === 0) {
    return { cleanText: body.replace(/\s+/g, ' ').trim() };
  }

  interface RawPiece {
    startTime: number;
    rawText: string;
    hasLeadingSpace: boolean;
    hasTrailingSpace: boolean;
  }

  const pieces: RawPiece[] = [];
  let explicitLineEnd: number | null = null;

  const firstIdx = tagMatches[0].index ?? 0;
  const leadingSlice = body.slice(0, firstIdx);
  if (leadingSlice.trim().length > 0) {
    pieces.push({
      startTime: lineStartTime,
      rawText: leadingSlice.trim(),
      hasLeadingSpace: true,
      hasTrailingSpace: /\s$/.test(leadingSlice),
    });
  }

  for (let i = 0; i < tagMatches.length; i++) {
    const m = tagMatches[i];
    const tagTime = parseTimestampTag(m[1], m[2], m[3]);
    const segStart = (m.index ?? 0) + m[0].length;
    const segEnd = i + 1 < tagMatches.length ? tagMatches[i + 1].index ?? body.length : body.length;
    const rawSlice = body.slice(segStart, segEnd);
    const trimmedSeg = rawSlice.replace(/\s+/g, ' ').trim();

    if (!Number.isFinite(tagTime)) continue;

    if (!trimmedSeg) {
      if (i === tagMatches.length - 1) {
        explicitLineEnd = tagTime;
      }
      continue;
    }

    pieces.push({
      startTime: tagTime,
      rawText: trimmedSeg,
      hasLeadingSpace: /^\s/.test(rawSlice),
      hasTrailingSpace: /\s$/.test(rawSlice),
    });
  }

  if (pieces.length === 0) {
    return { cleanText: '' };
  }

  // Group contiguous syllable pieces (no whitespace gap between tags) into whole words
  // while preserving exact per-syllable timestamps, or split multi-word chunks phonetically.
  interface TimedWordChunk {
    parts: Array<{ text: string; startTime: number; endTime: number }>;
  }

  const wordChunks: TimedWordChunk[] = [];

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    const nextStart =
      i + 1 < pieces.length
        ? pieces[i + 1].startTime
        : explicitLineEnd !== null && explicitLineEnd > piece.startTime
        ? explicitLineEnd
        : piece.startTime + Math.max(0.24, piece.rawText.split(/\s+/).length * 0.28);

    const subWords = piece.rawText.split(/\s+/).filter(Boolean);
    if (subWords.length === 1) {
      const prevPiece = i > 0 ? pieces[i - 1] : null;
      const joinedWithPrev =
        prevPiece !== null &&
        !prevPiece.hasTrailingSpace &&
        !piece.hasLeadingSpace &&
        wordChunks.length > 0;

      const part = {
        text: subWords[0],
        startTime: piece.startTime,
        endTime: Math.max(piece.startTime + 0.06, nextStart),
      };

      if (joinedWithPrev) {
        wordChunks[wordChunks.length - 1].parts.push(part);
      } else {
        wordChunks.push({ parts: [part] });
      }
    } else if (subWords.length > 1) {
      const segDur = Math.max(0.14, nextStart - piece.startTime);
      const weights = subWords.map((w, idx) => {
        const syl = estimateWordSyllables(w);
        const pause = idx < subWords.length - 1 ? getPunctuationBreathPauseSeconds(w) : 0;
        return { syl, pause };
      });
      const totalPause = Math.min(
        segDur * 0.45,
        weights.reduce((acc, w) => acc + w.pause, 0)
      );
      const pauseScale =
        weights.reduce((acc, w) => acc + w.pause, 0) > 0
          ? totalPause / weights.reduce((acc, w) => acc + w.pause, 0)
          : 0;
      const activeVocalSec = Math.max(0.12, segDur - totalPause);
      const totalSyl = weights.reduce((acc, w) => acc + w.syl, 0) || 1;

      let cursorSec = piece.startTime;
      subWords.forEach((w, idx) => {
        const wordDur = (weights[idx].syl / totalSyl) * activeVocalSec;
        const startT = cursorSec;
        const endT = Math.max(startT + 0.05, startT + wordDur);
        const part = { text: w, startTime: startT, endTime: endT };

        const prevPiece = i > 0 ? pieces[i - 1] : null;
        const joinedWithPrev =
          idx === 0 &&
          prevPiece !== null &&
          !prevPiece.hasTrailingSpace &&
          !piece.hasLeadingSpace &&
          wordChunks.length > 0;

        if (joinedWithPrev) {
          wordChunks[wordChunks.length - 1].parts.push(part);
        } else {
          wordChunks.push({ parts: [part] });
        }

        cursorSec = endT + weights[idx].pause * pauseScale;
      });
    }
  }

  const expandedWords: EnhancedWordTimestamp[] = wordChunks.map((chunk) => {
    const fullText = chunk.parts.map((p) => p.text).join('');
    const firstPart = chunk.parts[0];
    const lastPart = chunk.parts[chunk.parts.length - 1];
    if (chunk.parts.length === 1) {
      return {
        text: fullText,
        startTime: firstPart.startTime,
        endTime: Math.max(firstPart.startTime + 0.06, lastPart.endTime),
      };
    }
    const totalChars = Math.max(1, fullText.length);
    let charCursor = 0;
    const syllables: EnhancedSyllableTiming[] = chunk.parts.map((part) => {
      const charStartRatio = charCursor / totalChars;
      charCursor += part.text.length;
      const charEndRatio = charCursor / totalChars;
      return {
        text: part.text,
        startTime: part.startTime,
        endTime: Math.max(part.startTime + 0.05, part.endTime),
        charStartRatio,
        charEndRatio,
      };
    });
    return {
      text: fullText,
      startTime: firstPart.startTime,
      endTime: Math.max(firstPart.startTime + 0.06, lastPart.endTime),
      syllables,
    };
  });

  const cleanText = expandedWords.map((w) => w.text).join(' ').trim();
  return {
    cleanText: cleanText || body.replace(INLINE_WORD_TIME_TAG_RE, '').replace(/\s+/g, ' ').trim(),
    words: expandedWords.length > 0 ? expandedWords : undefined,
  };
}

export function parseLrcLyrics(lrc: string): SyncedLyricLine[] {
  if (!lrc) return [];
  const lines = lrc.split(/\r?\n/);
  const parsed: SyncedLyricLine[] = [];

  for (const rawLine of lines) {
    const leadingTimes: number[] = [];
    let remaining = rawLine.trimStart();

    while (true) {
      const m = remaining.match(LEADING_BRACKET_TAG_RE);
      if (!m) break;
      const t = parseTimestampTag(m[1], m[2], m[3]);
      if (Number.isFinite(t)) {
        leadingTimes.push(t);
      }
      remaining = remaining.slice(m[0].length);
    }

    if (leadingTimes.length === 0) continue;
    const rawBody = remaining.trim();
    if (!rawBody) continue;

    // Ignore metadata tags like [ar:...], [ti:...], [al:...], [by:...]
    if (/^\[(?:ar|ti|al|au|by|offset|length|re|ve):/i.test(rawLine.trim())) continue;

    const hasInlineWordTags = INLINE_WORD_TIME_TAG_RE.test(rawBody);
    INLINE_WORD_TIME_TAG_RE.lastIndex = 0;

    if (hasInlineWordTags) {
      // Line contains <mm:ss.xx> or inline [mm:ss.xx] per-word/syllable timestamps
      const lineTime = leadingTimes[0];
      const { cleanText, words } = parseEnhancedWordsSegment(rawBody, lineTime);
      if (!cleanText) continue;
      parsed.push({
        time: lineTime,
        text: cleanText,
        ...(words && words.length > 0 ? { words } : {}),
      });
    } else {
      const cleanText = rawBody.replace(/\s+/g, ' ').trim();
      if (!cleanText) continue;
      for (const time of leadingTimes) {
        parsed.push({
          time,
          text: cleanText,
        });
      }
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
        last.endTime = Math.max(last.startTime + 0.06, nextTime - 0.03);
      }
      if (last.syllables && last.syllables.length > 0) {
        const lastSyl = last.syllables[last.syllables.length - 1];
        if (lastSyl.endTime > last.endTime) {
          lastSyl.endTime = Math.max(lastSyl.startTime + 0.04, last.endTime);
        }
      }
    }
  }

  return sorted;
}

const YRC_CREDIT_LINE_RE =
  /^(?:作词|作曲|编曲|制作人|混音|母带|吉他|贝斯|鼓|和声|录音|监制|词|曲|lyricist|composer|arranger|producer)\s*[:：]/i;
const YRC_LINE_RE = /^\[(\d+),(\d+)\](.*)$/;
const YRC_WORD_RE = /\((\d+),(\d+),(\d+)\)([\s\S]*?)(?=\(\d+,\d+,\d+\)|$)/g;

/**
 * Parses NetEase Music word-level YRC karaoke lyrics:
 * `[lineStartMs,lineDurMs](wordStartMs,wordDurMs,0)word(wordStartMs,wordDurMs,0)word...`
 * Merges contiguous syllable tags into whole words with exact syllable timing keyframes.
 */
export function parseYrcLyrics(yrcText: string): SyncedLyricLine[] {
  if (!yrcText) return [];
  const rawLines = yrcText.split(/\r?\n/);
  const parsed: SyncedLyricLine[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('{')) continue;

    const lineMatch = trimmed.match(YRC_LINE_RE);
    if (!lineMatch) continue;

    const lineStartSec = Number(lineMatch[1]) / 1000;
    const lineDurSec = Math.max(0.2, Number(lineMatch[2]) / 1000);
    const body = lineMatch[3] || '';
    if (!Number.isFinite(lineStartSec) || !body.trim()) continue;

    const matches = Array.from(body.matchAll(YRC_WORD_RE));
    if (matches.length === 0) continue;

    interface YrcPiece {
      text: string;
      startTime: number;
      endTime: number;
      hasLeadingSpace: boolean;
      hasTrailingSpace: boolean;
    }

    const pieces: YrcPiece[] = [];
    for (const m of matches) {
      const wStart = Number(m[1]) / 1000;
      const wDur = Math.max(0.04, Number(m[2]) / 1000);
      const rawSlice = m[4] || '';
      const cleanSeg = rawSlice.replace(/\s+/g, ' ').trim();
      if (!Number.isFinite(wStart) || !cleanSeg) continue;
      pieces.push({
        text: cleanSeg,
        startTime: wStart,
        endTime: Math.max(wStart + 0.05, wStart + wDur),
        hasLeadingSpace: /^\s/.test(rawSlice),
        hasTrailingSpace: /\s$/.test(rawSlice),
      });
    }

    if (pieces.length === 0) continue;

    const wordChunks: Array<{ parts: YrcPiece[] }> = [];
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];
      const subWords = p.text.split(/\s+/).filter(Boolean);
      if (subWords.length === 1) {
        const prev = i > 0 ? pieces[i - 1] : null;
        const joinWithPrev =
          prev !== null &&
          !prev.hasTrailingSpace &&
          !p.hasLeadingSpace &&
          wordChunks.length > 0;
        if (joinWithPrev) {
          wordChunks[wordChunks.length - 1].parts.push(p);
        } else {
          wordChunks.push({ parts: [p] });
        }
      } else {
        const span = Math.max(0.1, p.endTime - p.startTime);
        const totalSyl =
          subWords.reduce((acc, w) => acc + estimateWordSyllables(w), 0) || 1;
        let cur = p.startTime;
        subWords.forEach((sw, idx) => {
          const wSpan = (estimateWordSyllables(sw) / totalSyl) * span;
          const subPiece: YrcPiece = {
            text: sw,
            startTime: cur,
            endTime: Math.max(cur + 0.05, cur + wSpan),
            hasLeadingSpace: idx > 0 || p.hasLeadingSpace,
            hasTrailingSpace: idx < subWords.length - 1 || p.hasTrailingSpace,
          };
          cur = subPiece.endTime;
          const prev = i > 0 ? pieces[i - 1] : null;
          const joinWithPrev =
            idx === 0 &&
            prev !== null &&
            !prev.hasTrailingSpace &&
            !p.hasLeadingSpace &&
            wordChunks.length > 0;
          if (joinWithPrev) {
            wordChunks[wordChunks.length - 1].parts.push(subPiece);
          } else {
            wordChunks.push({ parts: [subPiece] });
          }
        });
      }
    }

    const words: EnhancedWordTimestamp[] = wordChunks.map((chunk) => {
      const fullText = chunk.parts.map((pt) => pt.text).join('');
      const first = chunk.parts[0];
      const last = chunk.parts[chunk.parts.length - 1];
      if (chunk.parts.length === 1) {
        return {
          text: fullText,
          startTime: first.startTime,
          endTime: Math.max(first.startTime + 0.05, last.endTime),
        };
      }
      const totalChars = Math.max(1, fullText.length);
      let charCursor = 0;
      const syllables: EnhancedSyllableTiming[] = chunk.parts.map((pt) => {
        const charStartRatio = charCursor / totalChars;
        charCursor += pt.text.length;
        const charEndRatio = charCursor / totalChars;
        return {
          text: pt.text,
          startTime: pt.startTime,
          endTime: Math.max(pt.startTime + 0.04, pt.endTime),
          charStartRatio,
          charEndRatio,
        };
      });
      return {
        text: fullText,
        startTime: first.startTime,
        endTime: Math.max(first.startTime + 0.05, last.endTime),
        syllables,
      };
    });

    const cleanLineText = words.map((w) => w.text).join(' ').trim();
    if (!cleanLineText || YRC_CREDIT_LINE_RE.test(cleanLineText)) continue;

    // Clamp last word end cleanly within line duration
    const lineMaxEnd = lineStartSec + lineDurSec;
    if (words.length > 0) {
      const last = words[words.length - 1];
      if (last.endTime > lineMaxEnd + 0.15) {
        last.endTime = Math.max(last.startTime + 0.06, lineMaxEnd);
      }
    }

    parsed.push({
      time: lineStartSec,
      text: cleanLineText,
      words,
    });
  }

  const sorted = parsed.sort((a, b) => a.time - b.time);
  for (let i = 0; i < sorted.length - 1; i++) {
    const words = sorted[i].words;
    const nextTime = sorted[i + 1].time;
    if (words && words.length > 0) {
      const last = words[words.length - 1];
      if (last.endTime > nextTime) {
        last.endTime = Math.max(last.startTime + 0.06, nextTime - 0.03);
      }
    }
  }

  return sorted;
}

/**
 * Ensures every synced lyric line carries resolved per-word timestamps (`startTime`, `endTime`),
 * clamping singing duration strictly before any instrumental gap so the last word never drags,
 * and builds the unified flat `wordTimeline` array.
 */
export function buildServerWordTimeline(
  syncedLines: SyncedLyricLine[],
  totalDuration?: number
): {
  syncedLines: SyncedLyricLine[];
  wordTimeline: WordTimelineItem[];
  hasEnhancedWords: boolean;
} {
  if (!Array.isArray(syncedLines) || syncedLines.length === 0) {
    return { syncedLines: [], wordTimeline: [], hasEnhancedWords: false };
  }

  let hasEnhancedWords = false;
  const wordTimeline: WordTimelineItem[] = [];

  const enrichedLines: SyncedLyricLine[] = syncedLines.map((line, lineIdx) => {
    const nextLine = syncedLines[lineIdx + 1];
    const meta = buildLineWordTimings(line.text, line.words);
    if (meta.hasEnhancedTimestamps) {
      hasEnhancedWords = true;
    }

    const totalPauses = meta.words.reduce((acc, w) => acc + w.pauseAfterSec, 0);
    const totalVocalWeight = meta.words.reduce(
      (acc, w) => acc + (w.vocalWeight || w.syllables || 1),
      0
    );
    const syllableBasis = Math.max(meta.totalSyllables, meta.words.length);
    const naturalSingDuration = Math.max(
      0.9,
      Math.min(8.5, Math.max(totalVocalWeight, syllableBasis * 0.85) * 0.34 + totalPauses)
    );

    const rawGap = nextLine
      ? Math.max(0.45, nextLine.time - line.time)
      : totalDuration && totalDuration > line.time
      ? Math.max(naturalSingDuration, Math.min(8.5, totalDuration - line.time))
      : naturalSingDuration;

    // Trim singing window strictly before instrumental breaks (>4s gap) & next line entry
    const isLongGapBeforeMelody = Boolean(nextLine && rawGap > 4);
    const maxNonOverlapDur = nextLine ? Math.max(0.4, rawGap - 0.04) : rawGap;
    const singDuration = meta.hasEnhancedTimestamps
      ? Math.min(maxNonOverlapDur, naturalSingDuration)
      : isLongGapBeforeMelody
      ? Math.min(maxNonOverlapDur, Math.min(3.5, naturalSingDuration))
      : Math.min(maxNonOverlapDur, Math.max(naturalSingDuration, rawGap * 0.9));

    const schedules = resolveLineWordSchedules(meta, line.time, singDuration);
    const words: EnhancedWordTimestamp[] = meta.words.map((slot, wIdx) => {
      const sched = schedules[wIdx];
      const startTime = Number((sched?.startSec ?? line.time).toFixed(3));
      const endTime = Number(Math.max(startTime + 0.05, sched?.endSec ?? startTime + 0.25).toFixed(3));
      wordTimeline.push({
        word: slot.text,
        start: startTime,
        end: endTime,
        lineIndex: lineIdx,
      });
      return {
        text: slot.text,
        startTime,
        endTime,
        ...(slot.exactSyllables ? { syllables: slot.exactSyllables } : {}),
      };
    });

    return {
      time: line.time,
      text: line.text,
      ...(words.length > 0 ? { words } : {}),
    };
  });

  return {
    syncedLines: enrichedLines,
    wordTimeline,
    hasEnhancedWords,
  };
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

      // 1. Strongly prefer timestamped syncedLyrics with rich line count & Word-Synced (<mm:ss.xx> or inline [mm:ss.xx]) tags
      if (r.syncedLyrics && syncedLineCount > 0) {
        score += 60 + Math.min(60, syncedLineCount * 1.2);
        const hasAngleWordTags = /<\d{1,2}:\d{2}(?:[.:]\d{1,3})?>/.test(r.syncedLyrics);
        const hasInlineBracketWordTags =
          /\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\][^\[\r\n]+\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/.test(
            r.syncedLyrics
          );
        if (hasAngleWordTags || hasInlineBracketWordTags) {
          score += 48;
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
      Math.abs(cached.matchedDuration - (expectedDuration as number)) <= 1.5)
  ) {
    return cached;
  }

  // 0. Server-side Automatic Word-Level Lock (/api/lyrics-sync: YRC + LRCLIB + phonetic wordTimeline)
  const isWebOrigin =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
    !window.location.origin.includes('capacitor://');

  if (isWebOrigin && cleanTitle) {
    try {
      const syncParams = new URLSearchParams({ title: cleanTitle });
      if (cleanArtist) syncParams.set('artist', cleanArtist);
      if (hasExpectedDuration) {
        syncParams.set('duration', String(Math.round(expectedDuration as number)));
      }
      const serverLyrics = await fetchJsonWithTimeout<LyricsResult>(
        `/api/lyrics-sync?${syncParams.toString()}`,
        4800,
        signal
      );
      if (
        serverLyrics &&
        ((Array.isArray(serverLyrics.syncedLines) && serverLyrics.syncedLines.length > 0) ||
          Boolean(serverLyrics.plainLyrics) ||
          Boolean(serverLyrics.instrumental))
      ) {
        const normalizedServer: LyricsResult = {
          syncedLines: Array.isArray(serverLyrics.syncedLines) ? serverLyrics.syncedLines : [],
          plainLyrics: (serverLyrics.plainLyrics || '').trim(),
          trackName: serverLyrics.trackName || cleanTitle,
          artistName: serverLyrics.artistName || cleanArtist,
          instrumental: Boolean(serverLyrics.instrumental),
          ...(typeof serverLyrics.matchedDuration === 'number' && serverLyrics.matchedDuration > 0
            ? { matchedDuration: serverLyrics.matchedDuration }
            : {}),
          ...(Array.isArray(serverLyrics.wordTimeline)
            ? { wordTimeline: serverLyrics.wordTimeline }
            : {}),
          ...(serverLyrics.wordLevelSource
            ? { wordLevelSource: serverLyrics.wordLevelSource }
            : {}),
        };
        setBoundedMap(lyricsCache, cacheKey, normalizedServer, MAX_LYRICS_CACHE);
        return normalizedServer;
      }
    } catch {
      if (signal?.aborted) {
        return { syncedLines: [], plainLyrics: '' };
      }
    }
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
    const timeline = buildServerWordTimeline(
      parsedStructured.syncedLines,
      parsedStructured.matchedDuration || expectedDuration
    );
    const enriched: LyricsResult = {
      ...parsedStructured,
      syncedLines: timeline.syncedLines,
      wordTimeline: timeline.wordTimeline,
      wordLevelSource: timeline.hasEnhancedWords
        ? 'enhanced_lrc'
        : timeline.syncedLines.length > 0
        ? 'phonetic_lrc'
        : 'none',
    };
    setBoundedMap(lyricsCache, cacheKey, enriched, MAX_LYRICS_CACHE);
    return enriched;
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
      const timeline = buildServerWordTimeline(
        parsed.syncedLines,
        parsed.matchedDuration || expectedDuration
      );
      const enriched: LyricsResult = {
        ...parsed,
        syncedLines: timeline.syncedLines,
        wordTimeline: timeline.wordTimeline,
        wordLevelSource: timeline.hasEnhancedWords
          ? 'enhanced_lrc'
          : timeline.syncedLines.length > 0
          ? 'phonetic_lrc'
          : 'none',
      };
      setBoundedMap(lyricsCache, cacheKey, enriched, MAX_LYRICS_CACHE);
      return enriched;
    }
  }

  const empty: LyricsResult = { syncedLines: [], plainLyrics: '', wordTimeline: [], wordLevelSource: 'none' };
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
  vocalWeight: number;
  pauseAfterSec: number;
  isAcceleratedTail?: boolean;
  startFrac: number;
  endFrac: number;
  vocalRatio?: number;
  exactStartTime?: number;
  exactEndTime?: number;
  exactSyllables?: EnhancedSyllableTiming[];
}

export interface LineWordTimingMeta {
  tokens: string[];
  words: WordTimingSlot[];
  totalSyllables: number;
  hasEnhancedTimestamps: boolean;
}

export interface ResolvedWordSchedule {
  startSec: number;
  endSec: number;
  hasExactTimestamp: boolean;
}

/**
 * Counts vocalic syllables using vowel clusters (a, i, u, e, o).
 * Consecutive vowels (e.g. "ai", "au", "ou", "ea") count as 1 syllable,
 * ignoring consonant length ("bukan jumlah huruf mati").
 */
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

  const vowelClusters = alpha.match(/[aeiou]+/g);
  if (vowelClusters && vowelClusters.length > 0) {
    let count = vowelClusters.length;
    if (
      alpha.length >= 4 &&
      /[^aeiou]e$/.test(alpha) &&
      !/[^aeiou]le$/.test(alpha) &&
      count > 1
    ) {
      count -= 1;
    }
    return Math.max(1, count);
  }

  // Fallback for vowel-less words like "my", "fly", "sky", "why", "rhythm"
  const yClusters = alpha.match(/y+/g);
  return Math.max(1, yClusters ? yClusters.length : 1);
}

/**
 * Real breath pause in seconds after mid-line punctuation:
 * - Comma / semicolon / dash (, ; — –): 220ms
 * - Period / question / exclamation (. ? ! …): 350ms
 */
export function getPunctuationBreathPauseSeconds(wordToken: string): number {
  const trimmed = wordToken.trim();
  if (/[.!?…]["')\]”’]*$/.test(trimmed)) return 0.35;
  if (/[,;—–:]["')\]”’]*$/.test(trimmed)) return 0.22;
  return 0;
}

function normalizeTokenForRepetition(token: string): string {
  return token
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Detects end-of-line echoed / repeated phrases like "tell you, tell you" or
 * "sell you, sell you" so the repeated tail gets tempo acceleration matching
 * the vocal beat instead of dragging slowly.
 */
export function detectRepeatedTailStartIndex(wordTokens: string[]): number {
  const n = wordTokens.length;
  if (n < 2) return -1;

  const normalized = wordTokens.map(normalizeTokenForRepetition);
  for (let phraseLen = Math.min(3, Math.floor(n / 2)); phraseLen >= 1; phraseLen--) {
    const tailStart = n - phraseLen;
    const prevStart = n - phraseLen * 2;
    let allMatch = true;
    for (let k = 0; k < phraseLen; k++) {
      if (!normalized[prevStart + k] || normalized[prevStart + k] !== normalized[tailStart + k]) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) {
      return tailStart;
    }
  }
  return -1;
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
        vocalWeight: syllables,
        pauseAfterSec: 0,
        startFrac: Math.max(0, Math.min(1, (ew.startTime - lineStart) / totalSpan)),
        endFrac: Math.max(0, Math.min(1, (ew.endTime - lineStart) / totalSpan)),
        vocalRatio: 1,
        exactStartTime: ew.startTime,
        exactEndTime: ew.endTime,
        ...(ew.syllables ? { exactSyllables: ew.syllables } : {}),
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

  const repeatedTailStartIdx = detectRepeatedTailStartIndex(nonSpace.map((x) => x.tok));

  let totalSyllables = 0;
  const weighted = nonSpace.map((item, idx) => {
    const syllables = estimateWordSyllables(item.tok);
    totalSyllables += syllables;
    const isLastWord = idx === nonSpace.length - 1;
    const isAcceleratedTail = repeatedTailStartIdx >= 0 && idx >= repeatedTailStartIdx;

    // Tempo acceleration on repeated tail phrases ("tell you, tell you", "sell you, sell you")
    const tempoFactor = isAcceleratedTail ? 0.68 : 1.0;
    const vocalWeight = Math.max(0.45, syllables * tempoFactor);
    const pauseAfterSec = isLastWord ? 0 : getPunctuationBreathPauseSeconds(item.tok);

    // Reference 2.6s phrase baseline for fallback startFrac/endFrac compatibility
    const pauseWeightEquiv = pauseAfterSec / 0.28;
    const totalWeight = vocalWeight + pauseWeightEquiv;
    const vocalRatio =
      pauseWeightEquiv > 0 ? Math.max(0.4, Math.min(1, vocalWeight / totalWeight)) : 1;

    return {
      ...item,
      syllables,
      vocalWeight,
      pauseAfterSec,
      isAcceleratedTail,
      weight: totalWeight,
      vocalRatio,
    };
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
      vocalWeight: item.vocalWeight,
      pauseAfterSec: item.pauseAfterSec,
      isAcceleratedTail: item.isAcceleratedTail,
      startFrac,
      endFrac,
      vocalRatio: item.vocalRatio,
    };
  });

  return { tokens, words, totalSyllables, hasEnhancedTimestamps: false };
}

/**
 * Resolves exact [startSec, endSec] intervals for every word in a line.
 * - For Enhanced LRC: preserves true per-word timestamps verbatim.
 * - For Standard LRC: allocates real breath pauses (220ms comma, 350ms period/question)
 *   and distributes remaining singing duration strictly by vocalic syllable weight
 *   with end-of-line repetition tempo acceleration.
 */
export function resolveLineWordSchedules(
  meta: LineWordTimingMeta,
  lineStartTime: number,
  singDuration: number
): ResolvedWordSchedule[] {
  const words = meta.words;
  if (words.length === 0) return [];

  if (meta.hasEnhancedTimestamps) {
    return words.map((w) => {
      const startSec =
        typeof w.exactStartTime === 'number' ? w.exactStartTime : lineStartTime;
      const endSec =
        typeof w.exactEndTime === 'number'
          ? Math.max(startSec + 0.06, w.exactEndTime)
          : startSec + 0.25;
      return { startSec, endSec, hasExactTimestamp: true };
    });
  }

  const safeDur = Math.max(0.4, singDuration);
  const rawTotalPause = words.reduce((acc, w) => acc + w.pauseAfterSec, 0);
  // Ensure breath pauses never starve the sung words on super-short lines
  const maxAllowedPause = safeDur * 0.48;
  const pauseScale =
    rawTotalPause > 0 ? Math.min(1, maxAllowedPause / rawTotalPause) : 0;
  const effectiveTotalPause = rawTotalPause * pauseScale;

  const activeVocalSec = Math.max(0.25, safeDur - effectiveTotalPause);
  const totalVocalWeight =
    words.reduce((acc, w) => acc + (w.vocalWeight || w.syllables || 1), 0) || 1;

  let cursorSec = lineStartTime;
  return words.map((w) => {
    const wordSpan = ((w.vocalWeight || w.syllables || 1) / totalVocalWeight) * activeVocalSec;
    const startSec = cursorSec;
    const endSec = Math.max(startSec + 0.06, startSec + wordSpan);
    cursorSec = endSec + w.pauseAfterSec * pauseScale;
    return {
      startSec,
      endSec,
      hasExactTimestamp: false,
    };
  });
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

export function computeExactEnhancedWordProgress(
  wInfo: WordTimingSlot,
  liveTime: number
): number {
  if (
    typeof wInfo.exactStartTime !== 'number' ||
    typeof wInfo.exactEndTime !== 'number'
  ) {
    return 0;
  }
  if (liveTime <= wInfo.exactStartTime) return 0;
  if (liveTime >= wInfo.exactEndTime) return 1;

  if (wInfo.exactSyllables && wInfo.exactSyllables.length > 0) {
    for (const syl of wInfo.exactSyllables) {
      if (liveTime <= syl.startTime) {
        return syl.charStartRatio;
      }
      if (liveTime < syl.endTime) {
        const sylSpan = Math.max(0.04, syl.endTime - syl.startTime);
        const localFrac = Math.max(0, Math.min(1, (liveTime - syl.startTime) / sylSpan));
        return syl.charStartRatio + localFrac * (syl.charEndRatio - syl.charStartRatio);
      }
    }
    return 1;
  }

  const spanSec = Math.max(0.08, wInfo.exactEndTime - wInfo.exactStartTime);
  return Math.max(0, Math.min(1, (liveTime - wInfo.exactStartTime) / spanSec));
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
    rawProg = computeExactEnhancedWordProgress(wInfo, liveTime);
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
  const totalPauses = words.reduce((acc, w) => acc + w.pauseAfterSec, 0);
  const totalVocalWeight = words.reduce((acc, w) => acc + (w.vocalWeight || w.syllables || 1), 0);
  const syllableBasis = Math.max(totalSyllables, words.length);
  let naturalSingDuration = Math.max(
    1.2,
    Math.min(8.5, Math.max(totalVocalWeight, syllableBasis * 0.85) * 0.34 + totalPauses)
  );
  if (hasEnhancedTimestamps && words.length > 0) {
    const lastExactEnd = words[words.length - 1].exactEndTime;
    if (typeof lastExactEnd === 'number' && lastExactEnd > activeLine.time) {
      naturalSingDuration = Math.max(
        0.4,
        Math.min(12.0, lastExactEnd - activeLine.time)
      );
    }
  }

  const rawGap = nextLine
    ? Math.max(0.45, nextLine.time - activeLine.time)
    : totalDuration && totalDuration > activeLine.time
    ? Math.max(naturalSingDuration, Math.min(10, totalDuration - activeLine.time))
    : naturalSingDuration;

  const isLongGapBeforeMelody = Boolean(nextLine && rawGap > 4);
  const singDuration = hasEnhancedTimestamps
    ? Math.min(rawGap, naturalSingDuration)
    : isLongGapBeforeMelody
    ? Math.min(rawGap, Math.min(3.5, naturalSingDuration))
    : Math.min(rawGap, Math.max(naturalSingDuration, rawGap * 0.9));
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

