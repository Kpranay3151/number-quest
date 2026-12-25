/** How maths symbols are read aloud. Order matters: longer forms come first. */
const SPOKEN: [RegExp, string][] = [
  [/⌊([^⌋]*)⌋/g, ' the whole part of $1 '],
  [/\|([^|]+)\|/g, ' the size of $1 '],
  [/≡/g, ' is congruent to '],
  [/²/g, ' squared '],
  [/³/g, ' cubed '],
  [/\^/g, ' to the power '],
  [/×|·/g, ' times '],
  [/÷|\//g, ' divided by '],
  [/−/g, ' minus '],
  [/√/g, ' the square root of '],
  [/→/g, ' then '],
  [/≤/g, ' is at most '],
  [/≥/g, ' is at least '],
  [/=/g, ' equals '],
  [/φ/g, ' phi '],
  [/μ/g, ' mew ']
];

export const speakable = (text: string): string =>
  SPOKEN.reduce((result, [symbol, words]) => result.replace(symbol, words), text)
    .replace(/\s+/g, ' ')
    .trim();
