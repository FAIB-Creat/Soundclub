const TITLE_STOP_WORDS = new Set([
  'ft',
  'feat',
  'featuring',
  'official',
  'audio',
  'video',
  'lyric',
  'lyrics',
  'mv',
  'music',
  'hd',
  'hq',
]);

const VERSION_MODIFIER_KEYWORDS = [
  'cover',
  'karaoke',
  'instrumental',
  'koplo',
  'jandhut',
  'dangdut',
  'remix',
  'rmx',
  'mashup',
  'parody',
  'reaction',
  'tutorial',
  'chord',
  'piano',
  'violin',
  'acoustic',
  'akustik',
  'sped',
  'spedup',
  'slowed',
  'reverb',
  'nightcore',
  '8d',
  'bass',
  'dj',
  'edit',
  'bootleg',
  'live',
  'version',
  'versi',
];

const GENERIC_ARTIST_NAMES = new Set([
  'artis tidak diketahui',
  'unknown artist',
  'youtube music',
  'various artists',
  'audius artist',
  '',
]);

export function normalizeMatchText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParentheticals(input: string): string {
  const stripped = input.replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\s+/g, ' ').trim();
  return stripped || input;
}

function tokenizeWords(input: string): string[] {
  const norm = normalizeMatchText(input);
  return norm ? norm.split(' ').filter(Boolean) : [];
}

function extractCoreTitleTokens(title: string): string[] {
  const primarySegment = stripParentheticals(title);
  const rawWords = tokenizeWords(primarySegment);
  const significant = rawWords.filter(
    (w) => !TITLE_STOP_WORDS.has(w) && (w.length >= 2 || rawWords.length <= 2)
  );
  if (significant.length > 0) return significant;

  const fallbackWords = tokenizeWords(title);
  return fallbackWords.filter((w) => !TITLE_STOP_WORDS.has(w));
}

const ARTIST_DESCRIPTOR_WORDS = new Set(['remix', 'official', 'topic', 'vevo']);

function extractArtistGroups(artist: string): string[][] {
  const normRaw = artist.trim();
  if (!normRaw || GENERIC_ARTIST_NAMES.has(normRaw.toLowerCase())) {
    return [];
  }

  const parts = normRaw
    .split(/,|&|\/|\bfeat\.?\b|\bft\.?\b|\bfeaturing\b|\bx\b/gi)
    .map((p) => {
      const tokens = tokenizeWords(p);
      const filtered = tokens.filter((t) => !ARTIST_DESCRIPTOR_WORDS.has(t));
      return filtered.length > 0 ? filtered : tokens;
    })
    .filter((tokens) => tokens.length > 0);

  return parts;
}

export function scoreStrictTrackMatch(
  expectedTitle: string,
  expectedArtist: string,
  candTitle: string,
  candArtist: string
): number {
  const expTitleClean = expectedTitle.trim();
  const candTitleClean = candTitle.trim();
  if (!expTitleClean || !candTitleClean) return -1;

  const expTitleTokens = extractCoreTitleTokens(expTitleClean);
  if (expTitleTokens.length === 0) return -1;

  const candTitleBaseTokens = tokenizeWords(stripParentheticals(candTitleClean));
  const candTitleAllTokens = tokenizeWords(candTitleClean);
  const candTitleSet = new Set(candTitleAllTokens);
  const candTitleJoined = candTitleAllTokens.join('');

  // 1. Strict Title Token Validation (must match words inside candidate title)
  let titleHits = 0;
  for (const token of expTitleTokens) {
    if (
      candTitleSet.has(token) ||
      (token.length >= 4 && candTitleJoined.includes(token))
    ) {
      titleHits++;
    }
  }

  const requiredHits =
    expTitleTokens.length <= 3
      ? expTitleTokens.length
      : Math.ceil(expTitleTokens.length * 0.8);

  if (titleHits < requiredHits) {
    return -1;
  }

  // 2. Reject mismatched rendition/version modifiers (cover, karaoke, remix, koplo, etc.)
  // unless the user's requested title/artist explicitly asks for that modifier.
  const expectedModifierSet = new Set([
    ...tokenizeWords(expectedTitle),
    ...tokenizeWords(expectedArtist),
  ]);
  const candModifierTokens = [
    ...candTitleAllTokens,
    ...tokenizeWords(candArtist),
  ];

  const isExpectedRemixOrDj =
    expectedModifierSet.has('remix') || expectedModifierSet.has('dj');

  for (const kw of VERSION_MODIFIER_KEYWORDS) {
    if (isExpectedRemixOrDj && (kw === 'bass' || kw === 'edit' || kw === 'dj' || kw === 'remix')) {
      continue;
    }
    if (!expectedModifierSet.has(kw) && candModifierTokens.includes(kw)) {
      return -1;
    }
  }

  // 3. Strict Artist Validation: at least one expected artist group must match
  // either in candidate artist or in candidate title (common on YouTube/Audius uploads).
  const artistGroups = extractArtistGroups(expectedArtist);
  const candArtistTokens = tokenizeWords(candArtist);
  const candArtistSet = new Set(candArtistTokens);
  const candArtistJoined = candArtistTokens.join('');
  const combinedSet = new Set([...candArtistTokens, ...candTitleAllTokens]);
  const combinedJoined = `${candArtistJoined}${candTitleJoined}`;

  let matchedArtistInField = false;
  let matchedArtistAnywhere = false;

  if (artistGroups.length === 0) {
    matchedArtistAnywhere = true;
  } else {
    for (const group of artistGroups) {
      const groupJoined = group.join('');
      const inArtistField =
        group.every((tok) => candArtistSet.has(tok)) ||
        (groupJoined.length >= 4 && candArtistJoined.includes(groupJoined));
      if (inArtistField) {
        matchedArtistInField = true;
        matchedArtistAnywhere = true;
        break;
      }

      const anywhere =
        group.every((tok) => combinedSet.has(tok)) ||
        (groupJoined.length >= 4 && combinedJoined.includes(groupJoined));
      if (anywhere) {
        matchedArtistAnywhere = true;
      }
    }
  }

  if (!matchedArtistAnywhere) {
    return -1;
  }

  // 4. Rank verified matches cleanly
  let score = 50;
  score += Math.round((titleHits / expTitleTokens.length) * 30);

  const expNormBase = normalizeMatchText(stripParentheticals(expTitleClean));
  const candNormBase = normalizeMatchText(stripParentheticals(candTitleClean));
  if (expNormBase === candNormBase) {
    score += 40;
  } else if (candNormBase.startsWith(expNormBase)) {
    score += 20;
  }

  if (matchedArtistInField) {
    score += 25;
  } else {
    score += 10;
  }

  const extraWords = Math.max(0, candTitleBaseTokens.length - expTitleTokens.length);
  score -= Math.min(20, extraWords * 3);

  return Math.max(1, score);
}

export function isStrictTrackMatch(
  expectedTitle: string,
  expectedArtist: string,
  candTitle: string,
  candArtist: string
): boolean {
  return scoreStrictTrackMatch(expectedTitle, expectedArtist, candTitle, candArtist) >= 0;
}

export function scoreAudioSourceAffinity(
  candTitle: string,
  candUploader: string,
  expectedTitle = ''
): number {
  const lowerTitle = candTitle.toLowerCase();
  const lowerUploader = candUploader.toLowerCase();
  const expectedRequestedVideo =
    /\b(music video|official video|video klip|mv)\b/i.test(expectedTitle);

  let delta = 0;

  if (
    lowerUploader.includes('topic') ||
    lowerTitle.includes('official audio') ||
    lowerTitle.includes('official lyric') ||
    lowerTitle.includes('lyric video') ||
    lowerTitle.includes('lyrics') ||
    lowerTitle.includes('lirik') ||
    /\(audio\)|\[audio\]/i.test(candTitle)
  ) {
    delta += 18;
  }

  if (
    !expectedRequestedVideo &&
    (lowerTitle.includes('official music video') ||
      lowerTitle.includes('music video') ||
      lowerTitle.includes('official video') ||
      lowerTitle.includes('video klip') ||
      /\bmv\b/i.test(candTitle))
  ) {
    delta -= 16;
  }

  return delta;
}
