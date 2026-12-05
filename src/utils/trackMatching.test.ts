import test from 'node:test';
import assert from 'node:assert/strict';
import { isStrictTrackMatch, scoreStrictTrackMatch } from './trackMatching';

test('rejects unrelated fallback songs with partial title overlap or wrong artist', () => {
  // Saavn partial-word bug: "Garam Garam Chilaka" matched "garam" when looking for "Garam & Madu"
  assert.equal(
    isStrictTrackMatch('Garam & Madu', 'Tenxi, Naykilla & Jemsii', 'Garam Garam Chilaka', 'S. Thaman'),
    false
  );

  // Saavn fake cover artists for popular Western songs
  assert.equal(
    isStrictTrackMatch('Die With A Smile', 'Lady Gaga & Bruno Mars', 'Die With A Smile', 'Nyae'),
    false
  );
  assert.equal(
    isStrictTrackMatch('APT.', 'ROSÉ & Bruno Mars', 'APT (Piano Version)', 'Capybara Piano'),
    false
  );
  assert.equal(
    isStrictTrackMatch('Birds of a Feather', 'Billie Eilish', 'BIRDS OF A FEATHER', 'Muwano'),
    false
  );
  assert.equal(
    isStrictTrackMatch('Espresso', 'Sabrina Carpenter', 'Espresso (Sped Up)', 'skyemane'),
    false
  );

  // Unrelated cover / koplo / remix when user picked the original studio track
  assert.equal(
    isStrictTrackMatch(
      'Sial',
      'Mahalini',
      'y2mate.com - SIAL MAHALINI WIDIA COVER AP MUSIK JANDHUT',
      'gleaam'
    ),
    false
  );
  assert.equal(
    isStrictTrackMatch(
      'APT.',
      'ROSÉ & Bruno Mars',
      'Rosé, Bruno Mars - APT en otros NIVELES (DJ michbuze Bachata Remix 2025)',
      'DJ michbuze'
    ),
    false
  );
  assert.equal(
    isStrictTrackMatch(
      'Die With A Smile',
      'Lady Gaga & Bruno Mars',
      'Lady Gaga, Bruno Mars - Die With A Smile - Cover (Violin)',
      'Claudia The Violinist'
    ),
    false
  );
  assert.equal(
    isStrictTrackMatch(
      'Birds of a Feather',
      'Billie Eilish',
      'Billie Eilish - Birds of A Feather (The Magno Music Project RMX)',
      'The Magno Music Project'
    ),
    false
  );
});

test('accepts authentic original song matches across iTunes, Piped, and Audius', () => {
  assert.equal(
    isStrictTrackMatch(
      'Garam & Madu',
      'Tenxi, Naykilla & Jemsii',
      'Garam & Madu (Sakit Dadaku)',
      'Tenxi, Jemsii & Naykilla'
    ),
    true
  );
  assert.equal(
    isStrictTrackMatch(
      'Garam & Madu',
      'Tenxi, Naykilla & Jemsii',
      'Garam & Madu (Sakit Dadaku)',
      'Tenxi'
    ),
    true
  );
  assert.equal(
    isStrictTrackMatch(
      'Die With A Smile',
      'Lady Gaga & Bruno Mars',
      'Lady Gaga, Bruno Mars - Die With A Smile (Lyrics)',
      'LandsXScapes'
    ),
    true
  );
  assert.equal(
    isStrictTrackMatch(
      'Satu Bulan',
      'Bernadya',
      'Bernadya Satu Bulan Lirik',
      'nilams'
    ),
    true
  );
  assert.equal(
    isStrictTrackMatch('APT.', 'ROSÉ & Bruno Mars', 'APT.', 'ROSÉ & Bruno Mars'),
    true
  );
  assert.equal(
    isStrictTrackMatch('Komang', 'Raim Laode', 'Komang', 'RaimLaodeVEVO'),
    true
  );
  assert.equal(
    isStrictTrackMatch(
      'Untungnya, Hidup Harus Tetap Berjalan',
      'Bernadya',
      'Untungnya, Hidup Harus Tetap Berjalan',
      'Bernadya'
    ),
    true
  );
});

test('allows remixes only when the requested track itself is a remix or DJ track', () => {
  assert.equal(
    isStrictTrackMatch('Nemen (Remix)', 'GildCoustic', 'Nemen Remix Full Bass', 'GildCoustic'),
    true
  );
  assert.equal(
    isStrictTrackMatch('DJ Malam Pagi', 'Saixse Remix', 'DJ Malam Pagi Saixse', 'Saixse'),
    true
  );
});

test('ranks exact studio version higher than live or extended subtitle variants', () => {
  const exactScore = scoreStrictTrackMatch('Satu Bulan', 'Bernadya', 'Satu Bulan', 'Bernadya');
  const lyricScore = scoreStrictTrackMatch(
    'Satu Bulan',
    'Bernadya',
    'Bernadya Satu Bulan Lirik',
    'nilams'
  );
  assert.ok(exactScore > lyricScore);
});
