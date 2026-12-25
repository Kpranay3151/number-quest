/* Lessons, question generators and challenge problems. d is the difficulty: 1, 2 or 3. */
import { Chapter } from '../core/models';
import {
  distinctValues,
  divisors,
  factorialExponent,
  gcd,
  isPrime,
  lcm,
  modPow,
  pickRandom,
  primeFactors,
  randomInt,
  range,
  shuffle,
  totient
} from '../core/utils/math';
import { choiceQuestion, numberQuestion } from './questions';

const SMALL_PRIMES = [5, 7, 11, 13, 17, 19, 23];

export const CHAPTERS: Chapter[] = [
  {
    id: 0,
    name: 'Foundations',
    symbol: '2ⁿ',
    days: 3,
    puzzles: [0, 1],
    cards: [
      [
        'Binary',
        '13 = 8 + 4 + 1 = 1101. Each place is worth double the place to its right. Example: 10110 = 16 + 4 + 2 = 22.'
      ],
      [
        'Halving',
        'Halving 1024 ten times gives 1, so log₂ 1024 = 10. Binary search over a million items needs about 20 steps.'
      ],
      [
        'Big-O',
        'One loop over n is O(n). Two nested loops are O(n²). Halving is O(log n). Trying divisors up to √n is O(√n).'
      ]
    ],
    generators: {
      tobin: (d) => {
        const n = randomInt(3, 15 * d * d);
        return numberQuestion(
          'What is binary ' + n.toString(2) + ' in decimal?',
          n,
          'Add the place values where there is a 1.'
        );
      },
      halves: (d) => {
        const n = randomInt(10, 200 * d * d);
        let v = n,
          c = 0;
        while (v > 1) {
          v = Math.floor(v / 2);
          c++;
        }
        return numberQuestion(
          'Halve ' + n + ' (round down) until it is 1. How many halvings?',
          c,
          'This is log₂ n rounded down.'
        );
      },
      ones: (d) => {
        const n = randomInt(5, 40 * d * d);
        return numberQuestion(
          'How many 1s are in the binary form of ' + n + '?',
          n.toString(2).split('1').length - 1,
          n + ' = ' + n.toString(2)
        );
      },
      bigo: () => {
        const x = pickRandom([
          ['Try every divisor up to √n', 'O(√n)'],
          ['Compare every pair of n items', 'O(n²)'],
          ['Halve n until it is 1', 'O(log n)'],
          ['Read each of n items once', 'O(n)'],
          ['Read the first item only', 'O(1)']
        ]);
        return choiceQuestion(
          'Cost of: ' + x[0] + '?',
          x[1],
          shuffle(['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n²)'].filter((o) => o !== x[1])).slice(0, 3),
          'Count how the steps grow with n.'
        );
      }
    },
    hard: [
      numberQuestion(
        'A list has 1,000 sorted items. What is the most checks binary search needs?',
        10,
        '2¹⁰ = 1024 covers 1,000.'
      ),
      numberQuestion('How many bits are needed to write 100 in binary?', 7, '100 = 1100100.'),
      numberQuestion(
        'A loop runs i = 1, 2, 4, 8, ... while i < 500. How many times?',
        9,
        '1 to 256 is 9 values.'
      )
    ]
  },

  {
    id: 1,
    name: 'Divisibility and bases',
    symbol: '÷',
    days: 3,
    puzzles: [2, 3],
    cards: [
      ['Division rule', 'a = q×b + r with 0 ≤ r < b. Example: 47 = 6×7 + 5, so 47 mod 7 = 5.'],
      [
        'Digit tests',
        '3 or 9: test the digit sum. 4: test the last two digits. 11: alternate add and subtract digits. Example: 918 has digit sum 18, so 9 divides it.'
      ],
      ['Counting multiples', 'Multiples of k from 1 to n: ⌊n/k⌋. From L to R: ⌊R/k⌋ − ⌊(L−1)/k⌋.'],
      [
        'Other bases',
        'To write n in base b, divide by b repeatedly and read the remainders backwards. 25 in base 7: 25 = 3×7 + 4, so 34.'
      ]
    ],
    generators: {
      rem: (d) => {
        const a = randomInt(20, 200 * d * d),
          b = randomInt(3, 8 * d);
        return numberQuestion(
          a + ' mod ' + b + ' = ?',
          a % b,
          a + ' = ' + Math.floor(a / b) + '×' + b + ' + ' + (a % b)
        );
      },
      multiples: (d) => {
        const k = randomInt(3, 6 * d),
          L = d > 1 ? randomInt(10, 60) : 1,
          R = L + randomInt(40, 150 * d);
        return numberQuestion(
          'How many multiples of ' + k + ' are there from ' + L + ' to ' + R + '?',
          Math.floor(R / k) - Math.floor((L - 1) / k),
          '⌊' + R + '/' + k + '⌋ − ⌊' + (L - 1) + '/' + k + '⌋'
        );
      },
      base: (d) => {
        const b = randomInt(2, d > 2 ? 9 : 7),
          n = randomInt(10, 60 * d * d);
        return numberQuestion(
          'Write ' + n + ' in base ' + b + '.',
          +n.toString(b),
          'Divide by ' + b + ' repeatedly; read remainders backwards.'
        );
      },
      digits: (d) => {
        const k = pickRandom([3, 4, 9, 11]),
          lim = 200 * d * d,
          all = range(100, 100 + lim),
          a = pickRandom(all.filter((x) => x % k === 0));
        const w = distinctValues(
          3,
          () => a + randomInt(-20, 20),
          (x) => x % k !== 0
        );
        return choiceQuestion('Which number is divisible by ' + k + '?', a, w, a + ' = ' + k + ' × ' + a / k);
      }
    },
    hard: [
      numberQuestion(
        'What is the smallest number above 1000 divisible by both 6 and 8?',
        1008,
        'Multiples of 24: 24×42 = 1008.'
      ),
      numberQuestion('What is the sum of all multiples of 3 or 5 below 20?', 78, '3+5+6+9+10+12+15+18.'),
      numberQuestion(
        'How many numbers from 1 to 100 have an odd number of divisors?',
        10,
        'Only the squares 1 to 100.'
      )
    ]
  },

  {
    id: 2,
    name: 'GCD, LCM and Euclid',
    symbol: 'gcd',
    days: 4,
    puzzles: [4, 5, 6],
    cards: [
      ['Euclid', 'gcd(a,b) = gcd(b, a mod b). Example: gcd(252,105) → gcd(105,42) → gcd(42,21) → 21.'],
      ['LCM', 'lcm(a,b) = a / gcd(a,b) × b. Divide first to avoid overflow. lcm(12,18) = 12/6 × 18 = 36.'],
      ['Lists', 'Fold the list: gcd(24,36,60) = gcd(gcd(24,36),60) = gcd(12,60) = 12.'],
      ['Coprime', 'Two numbers are coprime when their gcd is 1. Consecutive integers are always coprime.']
    ],
    generators: {
      gcd: (d) => {
        const g = randomInt(2, 6 * d),
          a = g * randomInt(2, 12 * d),
          b = g * randomInt(2, 12 * d);
        return numberQuestion(
          'gcd(' + a + ', ' + b + ') = ?',
          gcd(a, b),
          'Apply a mod b until the remainder is 0.'
        );
      },
      lcm: (d) => {
        const a = randomInt(4, 12 * d),
          b = randomInt(4, 12 * d);
        return numberQuestion('lcm(' + a + ', ' + b + ') = ?', lcm(a, b), a + ' × ' + b + ' ÷ ' + gcd(a, b));
      },
      steps: (d) => {
        let a = randomInt(30, 200 * d),
          b = randomInt(10, a - 1),
          x = a,
          y = b,
          c = 0;
        while (y) {
          [x, y] = [y, x % y];
          c++;
        }
        return numberQuestion(
          'How many mod operations does Euclid need for gcd(' + a + ', ' + b + ')?',
          c,
          'Each step replaces (a, b) with (b, a mod b).'
        );
      },
      list: (d) => {
        const g = randomInt(2, 4 * d),
          l = range(1, d + 2).map(() => g * randomInt(2, 15));
        return numberQuestion(
          'gcd of [' + l.join(', ') + '] = ?',
          l.reduce(gcd),
          'Fold gcd across the list.'
        );
      },
      cycles: (d) => {
        const a = randomInt(3, 8 * d),
          b = randomInt(3, 8 * d);
        return numberQuestion(
          'Lights blink every ' +
            a +
            ' s and ' +
            b +
            ' s, together at time 0. When do they next blink together (in s)?',
          lcm(a, b),
          'This is the LCM.'
        );
      }
    },
    hard: [
      numberQuestion(
        'Two numbers have gcd 6 and lcm 180. One is 30. What is the other?',
        36,
        'a × b = gcd × lcm = 1080.'
      ),
      numberQuestion(
        'What is the smallest positive number that leaves remainder 1 when divided by 4, 5 and 6?',
        1,
        '1 itself leaves remainder 1.'
      ),
      numberQuestion(
        'Smallest number above 1 that leaves remainder 1 when divided by 4, 5 and 6?',
        61,
        'lcm(4,5,6) + 1.'
      ),
      numberQuestion(
        'A 1071 × 462 floor is tiled with the largest equal squares. What is the side?',
        21,
        'gcd(1071, 462) = 21.'
      )
    ]
  },

  {
    id: 3,
    name: 'Primes and sieve',
    symbol: 'p',
    days: 4,
    cards: [
      ['Prime test', 'n > 1 is prime if no d with d² ≤ n divides it. For 97, test only 2, 3, 5, 7.'],
      ['Sieve', 'List 2..n. Take the next uncrossed p and cross p², p²+p, ... . What survives is prime.'],
      ['Why start at p²', 'Smaller multiples of p have a smaller factor and are already crossed out.'],
      ['Cost', 'The sieve runs in O(n log log n), almost linear.']
    ],
    generators: {
      pickprime: (d) => {
        const all = range(10, 60 * d * d),
          a = pickRandom(all.filter(isPrime)),
          w = distinctValues(
            3,
            () => pickRandom(all),
            (x) => !isPrime(x) && x % 2 === 1
          );
        return choiceQuestion('Which one is prime?', a, w, 'Test divisors up to √' + a + '.');
      },
      spf: (d) => {
        let n;
        do {
          n = randomInt(20, 100 * d * d);
        } while (isPrime(n));
        return numberQuestion(
          'Smallest prime factor of ' + n + '?',
          primeFactors(n)[0],
          n + ' = ' + primeFactors(n).join(' × ')
        );
      },
      count: (d) => {
        const n = randomInt(10, 35 * d);
        return numberQuestion(
          'How many primes are ≤ ' + n + '?',
          range(2, n).filter(isPrime).length,
          range(2, n).filter(isPrime).join(', ')
        );
      },
      range: (d) => {
        const L = randomInt(10, 50 * d),
          R = L + randomInt(10, 15 * d);
        return numberQuestion(
          'How many primes lie from ' + L + ' to ' + R + '?',
          range(L, R).filter(isPrime).length,
          'Primes: ' + (range(L, R).filter(isPrime).join(', ') || 'none')
        );
      },
      next: (d) => {
        const n = randomInt(10, 80 * d);
        let p = n + 1;
        while (!isPrime(p)) p++;
        return numberQuestion('Next prime after ' + n + '?', p, 'Check each number up to its square root.');
      }
    },
    hard: [
      numberQuestion(
        'Sieving up to 100, what is the largest p whose multiples you still need to cross out?',
        7,
        '11² is over 100.'
      ),
      numberQuestion(
        'Twin primes differ by 2. How many twin pairs have both primes below 50?',
        6,
        '(3,5), (5,7), (11,13), (17,19), (29,31), (41,43).'
      ),
      numberQuestion(
        'p and p² + 2 are both prime. What is p?',
        3,
        'For other primes p² + 2 is divisible by 3.'
      )
    ]
  },

  {
    id: 4,
    name: 'Factorisation and divisors',
    symbol: '×',
    days: 4,
    cards: [
      ['Unique factorisation', 'Every n > 1 is a product of primes in one way. 360 = 2³·3²·5.'],
      ['Divisor count', 'Add 1 to each exponent and multiply. 360 has 4·3·2 = 24 divisors.'],
      ['Divisor sum', 'Multiply (1+p+...+pᵃ) for each prime. For 12: (1+2+4)(1+3) = 28.'],
      ['Primes in n!', 'Exponent of p in n! is ⌊n/p⌋ + ⌊n/p²⌋ + ... . Zeros at the end of 100!: 20 + 4 = 24.']
    ],
    generators: {
      ndiv: (d) => {
        const n = randomInt(12, 90 * d * d);
        return numberQuestion(
          'How many divisors does ' + n + ' have?',
          divisors(n).length,
          n + ' = ' + primeFactors(n).join(' × ')
        );
      },
      sdiv: (d) => {
        const n = randomInt(6, 30 * d);
        return numberQuestion(
          'Sum of all divisors of ' + n + '?',
          divisors(n).reduce((a, b) => a + b),
          divisors(n).join(' + ')
        );
      },
      lpf: (d) => {
        const n = randomInt(30, 200 * d * d);
        return numberQuestion(
          'Largest prime factor of ' + n + '?',
          primeFactors(n).at(-1)!,
          n + ' = ' + primeFactors(n).join(' × ')
        );
      },
      legendre: (d) => {
        const p = pickRandom([2, 3, 5]),
          n = randomInt(10, 40 * d);
        const c = factorialExponent(n, p);
        return numberQuestion(
          'Highest power k with ' + p + '^k dividing ' + n + '!. k = ?',
          c,
          'Add ⌊n/p⌋ + ⌊n/p²⌋ + ...'
        );
      },
      zeros: (d) => {
        const n = randomInt(10, 100 * d * d);
        const c = factorialExponent(n, 5);
        return numberQuestion('Trailing zeros in ' + n + '!?', c, 'Count factors of 5.');
      }
    },
    hard: [
      numberQuestion('Smallest number with exactly 6 divisors?', 12, '1,2,3,4,6,12.'),
      numberQuestion('How many divisors of 360 are even?', 18, 'Exponent of 2 has 3 choices: 3·3·2.'),
      numberQuestion('Smallest n such that n! ends in exactly 3 zeros?', 15, '15! has 3 fives.'),
      numberQuestion('72 × k is a perfect square. Smallest positive k?', 2, '72 = 2³·3².')
    ]
  },

  {
    id: 5,
    name: 'Modular arithmetic',
    symbol: 'mod',
    days: 5,
    cards: [
      ['Clock maths', 'a ≡ b (mod m) means they leave the same remainder. 17 ≡ 5 (mod 12).'],
      [
        'Reduce early',
        '(a+b) mod m and (a×b) mod m can use a mod m and b mod m first. 123×456 mod 10 = 3×6 mod 10 = 8.'
      ],
      ['Negatives', 'Add m to keep the result non-negative: (3 − 8) mod 7 = 2.'],
      ['Prefix remainders', 'A subarray sum is divisible by k when two prefix sums share a remainder mod k.']
    ],
    generators: {
      addm: (d) => {
        const m = randomInt(5, 9 * d),
          a = randomInt(20, 100 * d),
          b = randomInt(20, 100 * d);
        return numberQuestion(
          '(' + a + ' + ' + b + ') mod ' + m + ' = ?',
          (a + b) % m,
          'Reduce each term first.'
        );
      },
      mulm: (d) => {
        const m = randomInt(5, 9 * d),
          a = randomInt(12, 60 * d),
          b = randomInt(12, 60 * d);
        return numberQuestion(
          '(' + a + ' × ' + b + ') mod ' + m + ' = ?',
          (a * b) % m,
          (a % m) + ' × ' + (b % m) + ' mod ' + m
        );
      },
      neg: (d) => {
        const m = randomInt(5, 9 * d),
          a = randomInt(1, 20),
          b = a + randomInt(1, 30 * d);
        return numberQuestion(
          '(' + a + ' − ' + b + ') mod ' + m + ' (non-negative) = ?',
          (((a - b) % m) + m) % m,
          'Add multiples of ' + m + ' until non-negative.'
        );
      },
      last: (d) => {
        const a = randomInt(2, 9),
          e = randomInt(5, 20 * d);
        return numberQuestion(
          'Last digit of ' + a + '^' + e + '?',
          modPow(a, e, 10),
          'Last digits repeat in a cycle of length 1, 2 or 4.'
        );
      },
      subarr: (d) => {
        const k = randomInt(2, 3 + d),
          l = range(1, 3 + d).map(() => randomInt(1, 9));
        let c = 0;
        for (let i = 0; i < l.length; i++) {
          let s = 0;
          for (let j = i; j < l.length; j++) {
            s += l[j];
            if (s % k === 0) c++;
          }
        }
        return numberQuestion(
          'How many subarrays of [' + l.join(', ') + '] have a sum divisible by ' + k + '?',
          c,
          'Count pairs of equal prefix remainders, including the empty prefix.'
        );
      }
    },
    hard: [
      numberQuestion(
        'Today is Tuesday (day 2, Sunday = 0). Which day number is it 100 days later?',
        4,
        '(2 + 100) mod 7 = 4, Thursday.'
      ),
      numberQuestion('(1! + 2! + 3! + ... + 100!) mod 10 = ?', 3, 'From 5! on, terms end in 0.'),
      numberQuestion(
        'Smallest length of a number made only of 1s that is divisible by 7?',
        6,
        '111111 = 7 × 15873.'
      )
    ]
  },

  {
    id: 6,
    name: 'Fast exponentiation',
    symbol: 'aⁿ',
    days: 3,
    cards: [
      [
        'Square and multiply',
        'x^13 = x^8 · x^4 · x^1, because 13 = 1101 in binary. Only O(log n) multiplications.'
      ],
      ['Loop idea', 'While n > 0: if n is odd, multiply the result by x. Then square x and halve n.'],
      ['With a modulus', 'Take mod after every multiply so numbers stay small.']
    ],
    generators: {
      powm: (d) => {
        const a = randomInt(2, 4 * d),
          e = randomInt(5, 8 * d),
          m = randomInt(7, 15 * d);
        return numberQuestion(
          a + '^' + e + ' mod ' + m + ' = ?',
          modPow(a, e, m),
          'Square and reduce at each step.'
        );
      },
      mults: (d) => {
        const n = randomInt(5, 60 * d * d),
          b = n.toString(2);
        return numberQuestion(
          'Square-and-multiply for x^' +
            n +
            ': squarings plus extra multiplications (not counting the first copy)?',
          b.length - 1 + b.split('1').length - 2,
          n + ' = ' + b + ' in binary.'
        );
      },
      split: (d) => {
        const n = randomInt(9, 30 * d);
        const parts = (m: number) =>
          range(0, 8)
            .map((i) => 1 << i)
            .filter((p) => m & p)
            .reverse()
            .join(' + ');
        return choiceQuestion(
          'Which powers build x^' + n + '?',
          parts(n),
          [parts(n + 1), parts(n - 1), parts(n + 4)],
          'Use the binary form of ' + n + '.'
        );
      },
      two: (d) => {
        const a = pickRandom([3, 7, 9, 11, 13]),
          e = randomInt(3, 8 * d);
        return numberQuestion(
          'Last two digits of ' + a + '^' + e + ' (as a number)?',
          modPow(a, e, 100),
          'Work mod 100.'
        );
      }
    },
    hard: [
      numberQuestion('2^100 mod 7 = ?', 2, '2³ ≡ 1, and 100 mod 3 = 1.'),
      numberQuestion('How many digits does 2^20 have?', 7, '2^20 = 1,048,576.'),
      numberQuestion('3^(2^3) mod 11 = ?', 5, 'Square three times: 9, 4, 5.')
    ]
  },

  {
    id: 7,
    name: 'Bézout and Diophantine',
    symbol: 'ax+by',
    days: 4,
    cards: [
      ['Bézout', 'Integers x, y exist with a·x + b·y = gcd(a,b). Example: 30·(−1) + 18·2 = 6.'],
      ['Solvable?', 'a·x + b·y = c has integer solutions exactly when gcd(a,b) divides c.'],
      [
        'Back-substitute',
        'Run Euclid, then rewrite each remainder in terms of a and b, from the last step up.'
      ],
      ['All solutions', 'From one (x, y), add b/g to x and subtract a/g from y.']
    ],
    generators: {
      solvable: (d) => {
        const g = randomInt(2, 3 * d),
          a = g * randomInt(2, 9),
          b = g * randomInt(2, 9),
          G = gcd(a, b),
          good = G * randomInt(3, 12);
        const w = distinctValues(
          3,
          () => good + randomInt(-15, 15),
          (x) => x > 0 && x % G !== 0
        );
        return choiceQuestion(
          'Which c makes ' + a + 'x + ' + b + 'y = c solvable in integers?',
          good,
          w,
          'gcd = ' + G + ' must divide c.'
        );
      },
      findx: (d) => {
        let a, b;
        do {
          a = randomInt(3, 15 * d);
          b = randomInt(3, 15 * d);
        } while (gcd(a, b) !== 1);
        let x = 0;
        while ((1 - a * x) % b) x++;
        return numberQuestion(
          'Smallest x ≥ 0 with ' + a + 'x + ' + b + 'y = 1 for some integer y?',
          x,
          a + ' × ' + x + ' leaves remainder 1 mod ' + b + '.'
        );
      },
      nsol: (d) => {
        const a = randomInt(2, 3 + d),
          b = randomInt(a + 1, 6 + 2 * d),
          c = randomInt(20, 30 * d + 20);
        let n = 0;
        for (let x = 0; a * x <= c; x++) if ((c - a * x) % b === 0) n++;
        return numberQuestion(
          'How many solutions with x, y ≥ 0 does ' + a + 'x + ' + b + 'y = ' + c + ' have?',
          n,
          'Try each y and check divisibility.'
        );
      },
      jugs: (d) => {
        const g = randomInt(2, 3),
          a = g * randomInt(2, 5 * d),
          b = g * randomInt(2, 5 * d),
          G = gcd(a, b);
        return numberQuestion(
          'Jugs of ' + a + ' L and ' + b + ' L. Smallest positive amount you can measure?',
          G,
          'It is the gcd.'
        );
      }
    },
    hard: [
      numberQuestion(
        'Coins of 3 and 5. What is the largest amount you cannot pay exactly?',
        7,
        'a·b − a − b.'
      ),
      numberQuestion('Coins of 5 and 7. What is the largest amount you cannot pay exactly?', 23, '35 − 12.'),
      numberQuestion('How many amounts cannot be paid with coins of 3 and 5?', 4, '1, 2, 4, 7.')
    ]
  },

  {
    id: 8,
    name: 'Fermat, Euler, inverses',
    symbol: 'φ',
    days: 5,
    cards: [
      [
        'Fermat',
        'For prime p and a not divisible by p: a^(p−1) ≡ 1 (mod p). So reduce huge exponents mod p−1.'
      ],
      [
        'Euler φ',
        'φ(n) counts 1..n coprime to n. φ(p) = p−1; multiply n by (1 − 1/p) for each prime p. φ(12) = 4.'
      ],
      [
        'Inverse',
        'x is the inverse of a mod m if a·x ≡ 1. It exists only if gcd(a,m) = 1. 3·5 = 15 ≡ 1 (mod 7).'
      ],
      ['With a prime', 'The inverse of a mod p is a^(p−2). Use it to divide under a modulus.']
    ],
    generators: {
      phi: (d) => {
        const n = randomInt(6, 30 * d * d);
        return numberQuestion('φ(' + n + ') = ?', totient(n), 'Apply n·∏(1 − 1/p).');
      },
      inv: (d) => {
        const m = pickRandom(SMALL_PRIMES.slice(0, 2 * d + 1)),
          a = randomInt(2, m - 1);
        let x = 1;
        while ((a * x) % m !== 1) x++;
        return numberQuestion(
          'Inverse of ' + a + ' mod ' + m + '?',
          x,
          a + ' × ' + x + ' = ' + a * x + ' ≡ 1'
        );
      },
      fermat: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(0, d + 3)),
          a = randomInt(2, p - 1),
          e = randomInt(50, 200 * d);
        return numberQuestion(
          a + '^' + e + ' mod ' + p + ' = ?',
          modPow(a, e, p),
          'Reduce the exponent mod ' + (p - 1) + '.'
        );
      },
      order: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(0, d + 3)),
          a = randomInt(2, p - 1);
        let k = 1;
        while (modPow(a, k, p) !== 1) k++;
        return numberQuestion(
          'Smallest k > 0 with ' + a + '^k ≡ 1 (mod ' + p + ')?',
          k,
          'It always divides ' + (p - 1) + '.'
        );
      },
      divide: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(1, d + 3)),
          b = randomInt(2, p - 1),
          q = randomInt(1, p - 1),
          a = (b * q) % p;
        return numberQuestion(
          'Find x: ' + b + '·x ≡ ' + a + ' (mod ' + p + ')',
          q,
          'Multiply both sides by the inverse of ' + b + '.'
        );
      }
    },
    hard: [
      numberQuestion('7^222 mod 10 = ?', 9, 'φ(10) = 4 and 222 mod 4 = 2.'),
      numberQuestion('How many fractions k/36 with 1 ≤ k < 36 are already in lowest terms?', 12, 'φ(36).'),
      numberQuestion('(10!) mod 11 = ?', 10, 'Wilson: (p−1)! ≡ −1.')
    ]
  },

  {
    id: 9,
    name: 'Chinese remainder theorem',
    symbol: '≡',
    days: 3,
    cards: [
      ['The promise', 'With pairwise coprime moduli, the remainders fix x uniquely modulo the product.'],
      ['Step method', 'x ≡ 2 (mod 3), x ≡ 3 (mod 5): try 3, 8. 8 mod 3 = 2, so x = 8, repeating every 15.'],
      ['Why it helps', 'Solve a big modulus as several small ones, then join the answers.']
    ],
    generators: {
      two: (d) => {
        let a, b;
        do {
          a = randomInt(3, 5 + 3 * d);
          b = randomInt(3, 5 + 3 * d);
        } while (gcd(a, b) !== 1);
        const x = randomInt(0, a * b - 1);
        return numberQuestion(
          'Smallest x ≥ 0: x ≡ ' + (x % a) + ' (mod ' + a + '), x ≡ ' + (x % b) + ' (mod ' + b + ')',
          x,
          'Step through one congruence by its modulus.'
        );
      },
      three: (d) => {
        const m = pickRandom(
            d > 2
              ? [
                  [5, 7, 9],
                  [7, 8, 9],
                  [5, 9, 11]
                ]
              : [
                  [2, 3, 5],
                  [3, 4, 5],
                  [3, 5, 7]
                ]
          ),
          x = randomInt(1, m[0] * m[1] * m[2] - 1);
        return numberQuestion(
          'Smallest x ≥ 0 with remainders ' + m.map((k) => x % k).join(', ') + ' mod ' + m.join(', '),
          x,
          'Combine two, then add the third.'
        );
      },
      period: (d) => {
        const a = randomInt(4, 6 * d + 4),
          b = randomInt(4, 6 * d + 4);
        return numberQuestion(
          'The pair (x mod ' + a + ', x mod ' + b + ') repeats every how many numbers?',
          lcm(a, b),
          'The period is the LCM.'
        );
      }
    },
    hard: [
      numberQuestion(
        'Sunzi: remainder 2 by 3, 3 by 5, 2 by 7. Smallest x?',
        23,
        '23 = 7×3+2 = 4×5+3 = 3×7+2.'
      ),
      numberQuestion(
        'Smallest x leaving remainder 5 by 6 and 7 by 8?',
        23,
        'x + 1 is a multiple of lcm(6,8) = 24.'
      )
    ]
  },

  {
    id: 11,
    name: 'Möbius and counting multiples',
    symbol: 'μ',
    days: 4,
    cards: [
      ['Two sets', '|A or B| = |A| + |B| − |both|. Divisible by 2 or 3 up to 30: 15 + 10 − 5 = 20.'],
      ['Three sets', 'Add singles, subtract pairs, add the triple.'],
      ['Möbius μ', 'μ(1)=1; μ(n)=0 if a square divides n; otherwise (−1)^(number of primes).'],
      ['Nth number', 'Count how many are ≤ x using inclusion-exclusion, then binary search on x.']
    ],
    generators: {
      or2: (d) => {
        const n = randomInt(30, 150 * d),
          a = randomInt(2, 5 * d),
          b = randomInt(3, 6 * d);
        return numberQuestion(
          'From 1 to ' + n + ', how many are divisible by ' + a + ' or ' + b + '?',
          range(1, n).filter((x) => x % a === 0 || x % b === 0).length,
          'Subtract multiples of the LCM once.'
        );
      },
      or3: (d) => {
        const n = randomInt(60, 200 * d),
          [a, b, c] = pickRandom([
            [2, 3, 5],
            [3, 4, 5],
            [2, 5, 7],
            [4, 6, 9]
          ]);
        return numberQuestion(
          'From 1 to ' + n + ', how many are divisible by ' + a + ', ' + b + ' or ' + c + '?',
          range(1, n).filter((x) => x % a === 0 || x % b === 0 || x % c === 0).length,
          'Singles − pairs + triple.'
        );
      },
      mu: (d) => {
        const n = randomInt(2, 40 * d),
          f = primeFactors(n);
        return numberQuestion(
          'μ(' + n + ') = ?',
          new Set(f).size < f.length ? 0 : (-1) ** f.length,
          n + ' = ' + f.join(' × ')
        );
      },
      nth: (d) => {
        const a = randomInt(2, 4 + d),
          b = randomInt(a + 1, 7 + 2 * d),
          k = randomInt(5, 10 * d);
        let x = 0,
          c = 0;
        while (c < k) {
          x++;
          if (x % a === 0 || x % b === 0) c++;
        }
        return numberQuestion(
          'Number ' + k + ' in the sorted list of multiples of ' + a + ' or ' + b + '?',
          x,
          'Count ≤ x and search for the smallest x.'
        );
      },
      coprime: (d) => {
        const n = pickRandom([10, 12, 15, 30]),
          m = randomInt(20, 60 * d);
        return numberQuestion(
          'How many numbers from 1 to ' + m + ' are coprime to ' + n + '?',
          range(1, m).filter((x) => gcd(x, n) === 1).length,
          'Remove multiples of each prime of ' + n + '.'
        );
      }
    },
    hard: [
      numberQuestion(
        'How many numbers from 1 to 100 are square-free?',
        61,
        '100 − 25 − 11 − 4 − 2 + 2 + 1 = 61.'
      ),
      numberQuestion(
        'From 1 to 1000, how many numbers are divisible by neither 2 nor 5?',
        400,
        '1000 − 500 − 200 + 100.'
      ),
      numberQuestion('Pairs (a,b) with 1 ≤ a,b ≤ 4 and gcd 1?', 11, '16 − 4 − 1.')
    ]
  },

  {
    id: 12,
    name: 'Primality, roots, residues',
    symbol: '√',
    days: 4,
    cards: [
      [
        'Primitive root',
        'g is a primitive root mod p if its powers give every non-zero remainder. 3 works mod 7.'
      ],
      ['Quadratic residue', 'a is a residue if x² ≡ a has a solution. Euler test: a^((p−1)/2) ≡ 1.'],
      ['Fermat liars', 'Some composites pass a^(n−1) ≡ 1 for every coprime a. The smallest is 561.'],
      ['Miller–Rabin', 'Write n−1 = 2^s·d. Check a^d, then square up to s times, looking for −1.']
    ],
    generators: {
      qr: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(1, d + 3)),
          S = new Set(range(1, p - 1).map((x) => (x * x) % p)),
          a = pickRandom([...S]),
          w = shuffle(range(1, p - 1).filter((x) => !S.has(x))).slice(0, 3);
        return choiceQuestion(
          'Which is a square mod ' + p + '?',
          a,
          w,
          'Squares mod ' + p + ': ' + [...S].sort((x, y) => x - y).join(', ')
        );
      },
      proot: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(0, d + 3));
        const g = range(2, p - 1).find(
          (a) => new Set(range(1, p - 1).map((e) => modPow(a, e, p))).size === p - 1
        )!;
        return numberQuestion(
          'Smallest primitive root mod ' + p + '?',
          g,
          'Its order must be ' + (p - 1) + '.'
        );
      },
      sd: (d) => {
        const n = 2 * randomInt(10, 80 * d * d) + 1;
        let m = n - 1,
          s = 0;
        while (m % 2 === 0) {
          m /= 2;
          s++;
        }
        return numberQuestion(
          'Miller–Rabin: ' + n + ' − 1 = 2^s × d with d odd. s = ?',
          s,
          n - 1 + ' = 2^' + s + ' × ' + m
        );
      },
      euler: (d) => {
        const p = pickRandom(SMALL_PRIMES.slice(1, d + 3)),
          a = randomInt(2, p - 1),
          r = modPow(a, (p - 1) / 2, p);
        return numberQuestion(
          a + '^' + (p - 1) / 2 + ' mod ' + p + ' = ?',
          r,
          r === 1 ? a + ' is a square mod ' + p : a + ' is not a square mod ' + p
        );
      }
    },
    hard: [
      numberQuestion('How many non-zero squares are there mod 23?', 11, '(p−1)/2.'),
      numberQuestion('How many primitive roots does 11 have?', 4, 'φ(10).'),
      numberQuestion('Smallest prime factor of 561?', 3, '561 = 3·11·17.')
    ]
  }
];
