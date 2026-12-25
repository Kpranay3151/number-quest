/* Hand-built visual puzzles. */
import { Puzzle } from '../core/models';
import { choiceQuestion, infoCard, orderQuestion } from './questions';

export const PUZZLES: Puzzle[] = [
  {
    name: 'Binary switches',
    steps: [
      { kind: 'bits', n: 13 },
      { kind: 'bits', n: 22 },
      infoCard(
        'Binary',
        'Each switch is worth double the one to its right: 16, 8, 4, 2, 1. Every whole number is one unique mix of them.'
      ),
      choiceQuestion('Which number is 1010 in binary?', '10', ['12', '5', '1010'], '8 + 2 = 10.')
    ]
  },
  {
    name: 'Halving and Big-O',
    steps: [
      { kind: 'halve', n: 64 },
      infoCard(
        'Logarithm',
        'The number of halvings needed to reach 1 is log₂ n. It grows very slowly: a million needs only about 20.'
      ),
      choiceQuestion(
        'About how many halvings take 1,000 down to 1?',
        '10',
        ['100', '500', '31'],
        '2¹⁰ = 1024.'
      ),
      choiceQuestion(
        'Checking every number from 1 to n is...',
        'O(n)',
        ['O(log n)', 'O(1)', 'O(n²)'],
        'Work grows in step with n.'
      ),
      choiceQuestion(
        'You only need to check up to √n. For n = 1,000,000 that is...',
        '1,000 checks',
        ['500,000 checks', '20 checks', '1,000,000 checks'],
        '√1,000,000 = 1,000.'
      )
    ]
  },
  {
    name: 'Tile rows',
    steps: [
      { kind: 'tiles', n: 12 },
      infoCard(
        'Divisor',
        'd divides n when n tiles fill rows of width d with none left over. We write n mod d = 0.'
      ),
      choiceQuestion('17 tiles in rows of 5. How many are left over?', '2', ['3', '5', '0'], '17 = 3×5 + 2.'),
      { kind: 'tiles', n: 16 },
      choiceQuestion(
        'Why did 16 have an odd number of divisors?',
        'It is a square: 4 pairs with itself',
        ['It is even', 'It is large', 'It is prime'],
        'Divisors come in pairs d and n/d.'
      )
    ]
  },
  {
    name: 'Boss: divisor hunter',
    noBooster: true,
    steps: [
      choiceQuestion(
        'Which number divides both 24 and 36?',
        '12',
        ['8', '9', '24'],
        '24 = 2×12 and 36 = 3×12.'
      ),
      orderQuestion('Build a fast method to list all divisors of n.', [
        'Start with d = 1',
        'While d × d ≤ n, test n mod d',
        'If it is 0, keep both d and n / d',
        'Count d = n / d only once',
        'Sort the list'
      ]),
      choiceQuestion(
        'Lockers 1 to 100 start closed. Person k toggles every k-th locker. Which stay open?',
        'Square numbers',
        ['Primes', 'Even numbers', 'All of them'],
        'Only squares have an odd number of divisors.'
      )
    ]
  },
  {
    name: 'Cut the squares',
    steps: [
      { kind: 'euclid', a: 30, b: 18 },
      { kind: 'euclid', a: 35, b: 14 },
      infoCard(
        'Euclid’s rule',
        'gcd(a, b) = gcd(b, a mod b). Stop when b is 0; a is the answer. Each cut of squares is one mod step.'
      ),
      choiceQuestion(
        'gcd(48, 18) = ?',
        '6',
        ['12', '3', '18'],
        '48 mod 18 = 12, 18 mod 12 = 6, 12 mod 6 = 0.'
      ),
      orderQuestion('Put Euclid’s method in order.', [
        'Take two numbers a and b',
        'Find r = a mod b',
        'Replace a with b, and b with r',
        'Repeat until b is 0',
        'Return a'
      ])
    ]
  },
  {
    name: 'Meeting cycles',
    steps: [
      infoCard(
        'LCM',
        'The least common multiple is the first time two cycles line up. lcm(a, b) = a × b ÷ gcd(a, b).'
      ),
      choiceQuestion(
        'One bus comes every 4 minutes, another every 6. They leave together now. Next time together?',
        '12 min',
        ['24 min', '10 min', '2 min'],
        '4×6 ÷ 2 = 12.'
      ),
      choiceQuestion('lcm(21, 6) = ?', '42', ['126', '63', '27'], '21×6 ÷ 3 = 42.')
    ]
  },
  {
    name: 'Boss: spot the idea',
    noBooster: true,
    steps: [
      choiceQuestion(
        'Cut a 84 × 36 cm sheet into equal squares, as large as possible, no waste. Side?',
        '12 cm',
        ['6 cm', '36 cm', '4 cm'],
        'gcd(84, 36) = 12.'
      ),
      choiceQuestion(
        'Find the longest string that repeats to form both "ABABAB" and "ABAB". Its length?',
        '2',
        ['4', '1', '6'],
        'gcd(6, 4) = 2, giving "AB".'
      ),
      choiceQuestion(
        'Jugs hold 6 L and 4 L. Which amount can you never measure?',
        '5 L',
        ['2 L', '8 L', '10 L'],
        'Only multiples of gcd(6, 4) = 2.'
      ),
      orderQuestion('Find the GCD of a whole list.', [
        'Set g to the first number',
        'Take the next number x',
        'Set g = gcd(g, x)',
        'Repeat for every number',
        'Return g'
      ])
    ]
  }
];
