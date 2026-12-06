import { normalizeMatchText } from './trackMatching';

export type ViralSourceKey =
  | 'apple_id_rss'
  | 'apple_id_most_played'
  | 'shazam_id'
  | 'shazam_world'
  | 'piped_viral_tiktok'
  | 'piped_top50_id';

export interface ViralRawCandidate {
  sourceKey: ViralSourceKey;
  title: string;
  artist: string;
  duration: number;
  rank: number;
  artworkUrl?: string;
  releaseDate?: string;
  videoId?: string;
}

export interface ScoredViralCandidate {
  title: string;
  artist: string;
  duration: number;
  artworkUrl?: string;
  releaseDate?: string;
  videoId?: string;
  sources: Set<ViralSourceKey>;
  bestRank: number;
  bestIndoRank: number;
  hasRecentOrSurgeBoost: boolean;
  finalScore: number;
}

export const VIRAL_SPAM_BLOCK_RE =
  /\b(cover|karaoke|tribute|instrumental|ringtone|8-bit|8\s*bit|parodi|parody|compilation|kompilasi|kumpulan\s*lagu|1\s*jam|nonstop|megamix|mixtape|medley|podcast|reaction|tutorial|fancam|in\s+the\s+style\s+of|prankstar|flower\s+in\s+a\s+hurri|giii\s+rip|angel\s+bite|puting\s+beliung|seruni\s+vela|akustik\s+minimal|dj\s+kane|audius)\b/i;

export function cleanViralTitleAndArtist(
  rawTitle: string,
  rawArtist: string
): { title: string; artist: string } {
  let title = rawTitle
    .replace(
      /\s*\((official\s*(music\s*)?video|official\s*audio|official\s*lyric\s*video|lyric\s*video|lyrics?|lirik|mv|visualizer|hd|hq|audio)\)/gi,
      ''
    )
    .replace(
      /\s*\[(official\s*(music\s*)?video|official\s*audio|official\s*lyric\s*video|lyric\s*video|lyrics?|lirik|mv|visualizer|hd|hq|audio)\]/gi,
      ''
    )
    .replace(/\s*\|\s*.*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  let artist = rawArtist
    .replace(/\s*-\s*topic$/i, '')
    .replace(/\s+official$/i, '')
    .replace(/VEVO$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Split "Artist - Title" when rawTitle includes artist prefix
  const dashSplit = title.match(/^([^-–—]{2,48})\s[-–—]\s(.{2,100})$/);
  if (dashSplit) {
    const left = dashSplit[1].trim();
    const right = dashSplit[2].trim();
    if (
      !artist ||
      artist.toLowerCase() === 'youtube music' ||
      left.toLowerCase().includes(artist.toLowerCase()) ||
      artist.toLowerCase().includes(left.toLowerCase())
    ) {
      artist = left;
      title = right;
    }
  }

  return { title, artist };
}

export function normalizeViralConsensusKey(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, ' ')
    .replace(/\s*[-–—]\s*(single|ep|remix|live|acoustic|akustik|sped up|slowed).*$/i, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return base || title.toLowerCase().trim();
}

export function isReleaseWithinDays(
  releaseDate?: string,
  days = 90,
  nowMs = Date.now()
): boolean {
  if (!releaseDate) return false;
  const parsed = Date.parse(releaseDate);
  if (!Number.isFinite(parsed)) return false;
  const windowMs = days * 24 * 60 * 60 * 1000;
  return parsed <= nowMs + 7 * 24 * 60 * 60 * 1000 && nowMs - parsed <= windowMs;
}

function extractPrimaryArtistNorm(artist: string): string {
  const first = artist
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/i)[0]
    .trim();
  return normalizeMatchText(first) || normalizeMatchText(artist);
}

function viralArtistsCompatible(a: string, b: string): boolean {
  const aNorm = normalizeMatchText(a);
  const bNorm = normalizeMatchText(b);
  if (!aNorm || !bNorm || aNorm === 'youtube music' || bNorm === 'youtube music') {
    return true;
  }
  const aPrim = extractPrimaryArtistNorm(a);
  const bPrim = extractPrimaryArtistNorm(b);
  if (aPrim === bPrim) return true;
  return aNorm.includes(bPrim) || bNorm.includes(aPrim);
}

const INDO_DAILY_SOURCES = new Set<ViralSourceKey>([
  'apple_id_rss',
  'apple_id_most_played',
  'shazam_id',
  'piped_viral_tiktok',
  'piped_top50_id',
]);

const SOURCE_BASE_WEIGHT: Record<ViralSourceKey, number> = {
  shazam_id: 56,
  apple_id_rss: 52,
  apple_id_most_played: 50,
  piped_viral_tiktok: 46,
  piped_top50_id: 44,
  shazam_world: 32,
};

/**
 * Smart Viral Boost ranking algorithm:
 * - +60 pts if the track appears across multiple chart sources simultaneously
 * - +40 pts if the track ranks #1–15 on Indonesian daily charts
 * - +25 pts if released within the last 90 days OR surging sharply on discovery charts
 */
export function scoreAndRankViralCandidates(
  rawCandidates: ViralRawCandidate[],
  nowMs = Date.now()
): ScoredViralCandidate[] {
  interface MergedBucket {
    titleKey: string;
    title: string;
    artist: string;
    duration: number;
    artworkUrl?: string;
    releaseDate?: string;
    videoId?: string;
    sources: Set<ViralSourceKey>;
    sourceRanks: Partial<Record<ViralSourceKey, number>>;
    bestRank: number;
    bestIndoRank: number;
    baseScore: number;
  }

  const buckets = new Map<string, MergedBucket[]>();

  for (const cand of rawCandidates) {
    if (!cand.title || !cand.artist) continue;
    const combinedText = `${cand.title} ${cand.artist}`;
    if (VIRAL_SPAM_BLOCK_RE.test(combinedText)) continue;
    if (cand.duration > 0 && (cand.duration <= 90 || cand.duration > 480)) continue;

    const titleKey = normalizeViralConsensusKey(cand.title);
    if (!titleKey) continue;

    const safeRank = cand.rank > 0 ? cand.rank : 35;
    const rankPoints = Math.max(0, 36 - safeRank) * 1.4;
    const points = SOURCE_BASE_WEIGHT[cand.sourceKey] + rankPoints;
    const isIndoSource = INDO_DAILY_SOURCES.has(cand.sourceKey);

    const list = buckets.get(titleKey) || [];
    const existing = list.find((entry) => viralArtistsCompatible(entry.artist, cand.artist));

    if (!existing) {
      const sourceRanks: Partial<Record<ViralSourceKey, number>> = {
        [cand.sourceKey]: safeRank,
      };
      list.push({
        titleKey,
        title: cand.title,
        artist: cand.artist,
        duration: cand.duration,
        artworkUrl: cand.artworkUrl,
        releaseDate: cand.releaseDate,
        videoId: cand.videoId,
        sources: new Set<ViralSourceKey>([cand.sourceKey]),
        sourceRanks,
        bestRank: safeRank,
        bestIndoRank: isIndoSource ? safeRank : 999,
        baseScore: points,
      });
      buckets.set(titleKey, list);
    } else {
      existing.sources.add(cand.sourceKey);
      const prevSourceRank = existing.sourceRanks[cand.sourceKey];
      existing.sourceRanks[cand.sourceKey] =
        typeof prevSourceRank === 'number' ? Math.min(prevSourceRank, safeRank) : safeRank;
      existing.baseScore += points * 0.45;
      existing.bestRank = Math.min(existing.bestRank, safeRank);
      if (isIndoSource) {
        existing.bestIndoRank = Math.min(existing.bestIndoRank, safeRank);
      }
      if (!existing.duration && cand.duration > 90) existing.duration = cand.duration;
      if (!existing.videoId && cand.videoId) existing.videoId = cand.videoId;
      if (!existing.releaseDate && cand.releaseDate) existing.releaseDate = cand.releaseDate;
      if (!existing.artworkUrl && cand.artworkUrl) existing.artworkUrl = cand.artworkUrl;
      if (existing.artist.toLowerCase() === 'youtube music' && cand.artist.toLowerCase() !== 'youtube music') {
        existing.artist = cand.artist;
      }
    }
  }

  const scored: ScoredViralCandidate[] = [];

  for (const group of buckets.values()) {
    for (const entry of group) {
      let bonus = 0;

      // +60 points: appears in more than one chart source simultaneously
      if (entry.sources.size > 1) {
        bonus += 60 + (entry.sources.size - 2) * 14;
      }

      // +40 points: Top 1–15 on daily Indonesian chart
      if (entry.bestIndoRank <= 15) {
        bonus += 40;
      }

      // +25 points: released within last 90 days OR sharp rank surge on viral discovery
      const isRecentRelease = isReleaseWithinDays(entry.releaseDate, 90, nowMs);
      const shazamIdRank = entry.sourceRanks.shazam_id;
      const appleRank = entry.sourceRanks.apple_id_rss ?? entry.sourceRanks.apple_id_most_played;
      const viralPlaylistRank = entry.sourceRanks.piped_viral_tiktok;
      const isSharpRankSurge =
        (typeof shazamIdRank === 'number' && shazamIdRank <= 5) ||
        (typeof shazamIdRank === 'number' &&
          typeof appleRank === 'number' &&
          appleRank - shazamIdRank >= 8) ||
        (typeof viralPlaylistRank === 'number' && viralPlaylistRank <= 5);

      const hasRecentOrSurgeBoost = isRecentRelease || isSharpRankSurge;
      if (hasRecentOrSurgeBoost) {
        bonus += 25;
      }

      scored.push({
        title: entry.title,
        artist: entry.artist,
        duration: entry.duration,
        artworkUrl: entry.artworkUrl,
        releaseDate: entry.releaseDate,
        videoId: entry.videoId,
        sources: entry.sources,
        bestRank: entry.bestRank,
        bestIndoRank: entry.bestIndoRank,
        hasRecentOrSurgeBoost,
        finalScore: entry.baseScore + bonus,
      });
    }
  }

  return scored.sort((a, b) => {
    if (b.finalScore !== a.finalScore) return b.finalScore - a.finalScore;
    return a.bestRank - b.bestRank;
  });
}
