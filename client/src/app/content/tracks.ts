/** Chapter ids of Track 1 (number theory), in order. Chapter 0 is optional foundations. */
export const TRACK_CHAPTER_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12];
export const FOUNDATION_CHAPTER_ID = 0;

export const UPCOMING_TRACKS = [
  'Combinatorics',
  'Probability',
  'Bits and XOR',
  'Complexity and recurrences',
  'Discrete maths',
  'Matrices',
  'Geometry'
];

/** Sections of the trail; from and to index TRACK_CHAPTER_IDS. */
export const WORLDS = [
  { name: 'Divisor valley', summary: 'Divisors, GCD and primes', from: 0, to: 4 },
  { name: 'Remainder reef', summary: 'Clocks, powers and inverses', from: 4, to: 8 },
  { name: 'Summit of proofs', summary: 'The hardest ideas', from: 8, to: 11 }
];

/** Share of first-try answers needed to move on from any quiz, set, challenge or test. */
export const PASS_SHARE = 0.8;
