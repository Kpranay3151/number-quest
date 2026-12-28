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

const PRIMES = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

/** More primes, and so more different questions, as the difficulty rises. */
const primesFor = (difficulty: number): number[] => PRIMES.slice(0, [7, 14, PRIMES.length][difficulty - 1]);

export const CHAPTERS: Chapter[] = [
  {
    id: 0,
    name: 'Foundations',
    symbol: '2ⁿ',
    days: 3,
    puzzles: [0, 1],
    generators: {
      tobin: (d) => {
        const n = randomInt(3, 60 * d * d);
        return numberQuestion(
          'What is binary ' + n.toString(2) + ' in decimal?',
          n,
          'Add the place values where there is a 1.'
        );
      },
      halves: (d) => {
        const n = randomInt(10, 1000 * d * d);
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
        const n = randomInt(5, 200 * d * d);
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
      ),
      numberQuestion('What is the largest number that fits in 8 bits?', 255, '2⁸ − 1.'),
      numberQuestion('How many 1 bits does 255 have?', 8, '255 = 11111111.'),
      numberQuestion(
        'A number is halved, rounding down, until it reaches 1. How many halvings for 100?',
        6,
        '100, 50, 25, 12, 6, 3, 1.'
      ),
      numberQuestion('How many pairs (i, j) with i < j can be made from 100 items?', 4950, '100 × 99 / 2.'),
      numberQuestion('What is 13 AND 11 in decimal?', 9, '1101 & 1011 = 1001.'),
      numberQuestion('What is 1 + 2 + 4 + ... + 64?', 127, 'One less than the next power of two.')
    ]
  },

  {
    id: 1,
    name: 'Divisibility and bases',
    symbol: '÷',
    days: 3,
    puzzles: [2, 3],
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
      ),
      numberQuestion('What is the largest three-digit number divisible by 7?', 994, '7 × 142.'),
      numberQuestion(
        'How many numbers from 1 to 200 are divisible by 4 but not by 8?',
        25,
        '50 multiples of 4, minus 25 of 8.'
      ),
      numberQuestion('What is the sum of the digits of 255 written in base 2?', 8, '11111111.'),
      numberQuestion('How many digits does 1000 have when written in base 7?', 4, '7³ = 343 and 7⁴ = 2401.'),
      numberQuestion(
        'Which digit d makes 5d2 (a three-digit number) divisible by 9?',
        2,
        '5 + d + 2 must be a multiple of 9.'
      ),
      numberQuestion('How many numbers from 100 to 999 are divisible by 11?', 81, '11 × 10 up to 11 × 90.')
    ]
  },

  {
    id: 2,
    name: 'GCD, LCM and Euclid',
    symbol: 'gcd',
    days: 4,
    puzzles: [4, 5, 6],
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
      ),
      numberQuestion('What is gcd(123456, 7890)?', 6, 'Euclid: keep replacing the pair with (b, a mod b).'),
      numberQuestion('What is lcm(1, 2, ..., 10)?', 2520, '2³ × 3² × 5 × 7.'),
      numberQuestion(
        'Buses leave every 12, 18 and 30 minutes. They leave together now. After how many minutes again?',
        180,
        'lcm(12, 18, 30).'
      ),
      numberQuestion(
        'How many numbers from 1 to 60 share no factor above 1 with 60?',
        16,
        'Cross out multiples of 2, 3 and 5.'
      ),
      numberQuestion(
        'What is the largest number that divides 100, 148 and 196 leaving the same remainder?',
        48,
        'It divides the differences: gcd(48, 48).'
      ),
      numberQuestion(
        'Two numbers add to 100 and have gcd 20. What is the smaller one, if neither is 20?',
        40,
        '20a + 20b with a + b = 5 and gcd(a, b) = 1: 40 and 60.'
      )
    ]
  },

  {
    id: 3,
    name: 'Primes and sieve',
    symbol: 'p',
    days: 4,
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
      ),
      numberQuestion('What is the 10th prime?', 29, '2, 3, 5, 7, 11, 13, 17, 19, 23, 29.'),
      numberQuestion('What is the largest prime below 100?', 97, '98, 99 are composite; 97 is not.'),
      numberQuestion('How many primes lie between 50 and 70?', 4, '53, 59, 61, 67.'),
      numberQuestion(
        'The sum of two primes is 99. What is their product?',
        194,
        'An odd sum needs 2, so the primes are 2 and 97.'
      ),
      numberQuestion('What is the largest gap between neighbouring primes below 100?', 8, '89 to 97.'),
      numberQuestion('How many primes below 100 end in the digit 7?', 6, '7, 17, 37, 47, 67, 97.')
    ]
  },

  {
    id: 4,
    name: 'Factorisation and divisors',
    symbol: '×',
    days: 4,
    generators: {
      ndiv: (d) => {
        const n = randomInt(12, 200 * d * d);
        return numberQuestion(
          'How many divisors does ' + n + ' have?',
          divisors(n).length,
          n + ' = ' + primeFactors(n).join(' × ')
        );
      },
      sdiv: (d) => {
        const n = randomInt(6, 200 * d);
        return numberQuestion(
          'Sum of all divisors of ' + n + '?',
          divisors(n).reduce((a, b) => a + b),
          divisors(n).join(' + ')
        );
      },
      lpf: (d) => {
        const n = randomInt(30, 400 * d * d);
        return numberQuestion(
          'Largest prime factor of ' + n + '?',
          primeFactors(n).at(-1)!,
          n + ' = ' + primeFactors(n).join(' × ')
        );
      },
      legendre: (d) => {
        const p = pickRandom([2, 3, 5, 7, 11, 13]),
          n = randomInt(10, 200 * d);
        const c = factorialExponent(n, p);
        return numberQuestion(
          'Highest power k with ' + p + '^k dividing ' + n + '!. k = ?',
          c,
          'Add ⌊n/p⌋ + ⌊n/p²⌋ + ...'
        );
      },
      zeros: (d) => {
        const n = randomInt(10, 400 * d * d);
        const c = factorialExponent(n, 5);
        return numberQuestion('Trailing zeros in ' + n + '!?', c, 'Count factors of 5.');
      }
    },
    hard: [
      numberQuestion('Smallest number with exactly 6 divisors?', 12, '1,2,3,4,6,12.'),
      numberQuestion('How many divisors of 360 are even?', 18, 'Exponent of 2 has 3 choices: 3·3·2.'),
      numberQuestion('Smallest n such that n! ends in exactly 3 zeros?', 15, '15! has 3 fives.'),
      numberQuestion('72 × k is a perfect square. Smallest positive k?', 2, '72 = 2³·3².'),
      numberQuestion('How many divisors does 1,000 have?', 16, '1000 = 2³ × 5³, so 4 × 4.'),
      numberQuestion('What is the sum of all divisors of 28?', 56, '1 + 2 + 4 + 7 + 14 + 28.'),
      numberQuestion('What is the smallest number with exactly 10 divisors?', 48, '2⁴ × 3 gives 5 × 2.'),
      numberQuestion('How many zeros does 100! end in?', 24, '20 fives plus 4 extra from 25, 50, 75, 100.'),
      numberQuestion('How many divisors of 144 are perfect squares?', 6, '1, 4, 9, 16, 36, 144.'),
      numberQuestion(
        'Smallest positive k that makes 360 × k a perfect cube?',
        75,
        '360 = 2³ × 3² × 5, so k = 3 × 5².'
      )
    ]
  },

  {
    id: 5,
    name: 'Modular arithmetic',
    symbol: 'mod',
    days: 5,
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
      ),
      numberQuestion('(123 × 456) mod 10 = ?', 8, '3 × 6 = 18.'),
      numberQuestion('(−17) mod 5, as a value from 0 to 4?', 3, '−17 = 5 × (−4) + 3.'),
      numberQuestion(
        "It is 10 o'clock on a 12-hour clock. What hour will it show in 100 hours?",
        2,
        '100 mod 12 = 4, and 10 + 4 is 2.'
      ),
      numberQuestion('What is the sum 1 + 2 + ... + 100 modulo 9?', 1, '5050 mod 9.'),
      numberQuestion('What is the smallest positive x with 7x ≡ 1 (mod 10)?', 3, '21 leaves remainder 1.'),
      numberQuestion('123,456,789 mod 9 = ?', 0, 'The digits add to 45.')
    ]
  },

  {
    id: 6,
    name: 'Fast exponentiation',
    symbol: 'aⁿ',
    days: 3,
    generators: {
      powm: (d) => {
        const a = randomInt(2, 4 * d),
          e = randomInt(5, 25 * d),
          m = randomInt(7, 30 * d);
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
      numberQuestion('3^(2^3) mod 11 = ?', 5, 'Square three times: 9, 4, 5.'),
      numberQuestion('What are the last two digits of 7^100?', 1, '7⁴ ends in 01.'),
      numberQuestion('2^50 mod 9 = ?', 4, '2⁶ ≡ 1, and 50 mod 6 = 2.'),
      numberQuestion(
        'How many multiplications does repeated squaring need to reach x^64 from x?',
        6,
        'x², x⁴, x⁸, x¹⁶, x³², x⁶⁴.'
      ),
      numberQuestion('What is the last digit of 3^2026?', 9, 'Last digits cycle 3, 9, 7, 1.'),
      numberQuestion('5^13 mod 13 = ?', 5, 'Fermat: a^p ≡ a.'),
      numberQuestion('How many digits does 5^10 have?', 7, '5¹⁰ = 9,765,625.')
    ]
  },

  {
    id: 7,
    name: 'Bézout and Diophantine',
    symbol: 'ax+by',
    days: 4,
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
      numberQuestion('How many amounts cannot be paid with coins of 3 and 5?', 4, '1, 2, 4, 7.'),
      numberQuestion(
        'Coins of 4 and 7. What is the largest amount you cannot pay exactly?',
        17,
        '4 × 7 − 4 − 7.'
      ),
      numberQuestion('How many amounts cannot be paid with coins of 4 and 5?', 6, '(4 − 1)(5 − 1) / 2.'),
      numberQuestion('How many pairs of non-negative integers solve 3x + 5y = 100?', 7, 'y = 2, 5, ... 20.'),
      numberQuestion('In 17x + 5y = 1, what is the smallest positive x?', 3, '17 × 3 = 51 = 1 + 5 × 10.'),
      numberQuestion(
        'Jugs of 3 and 5 litres. What is the gcd that says which amounts can be measured?',
        1,
        'gcd 1 means every whole litre.'
      ),
      numberQuestion(
        'How many c from 1 to 30 let 6x + 9y = c have integer solutions?',
        10,
        'c must be a multiple of 3.'
      )
    ]
  },

  {
    id: 8,
    name: 'Fermat, Euler, inverses',
    symbol: 'φ',
    days: 5,
    generators: {
      phi: (d) => {
        const n = randomInt(6, 100 * d * d);
        return numberQuestion('φ(' + n + ') = ?', totient(n), 'Apply n·∏(1 − 1/p).');
      },
      inv: (d) => {
        const m = pickRandom(primesFor(d)),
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
        const p = pickRandom(primesFor(d)),
          a = randomInt(2, p - 1),
          e = randomInt(50, 200 * d);
        return numberQuestion(
          a + '^' + e + ' mod ' + p + ' = ?',
          modPow(a, e, p),
          'Reduce the exponent mod ' + (p - 1) + '.'
        );
      },
      order: (d) => {
        const p = pickRandom(primesFor(d)),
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
        const p = pickRandom(primesFor(d).slice(1)),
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
      numberQuestion('(10!) mod 11 = ?', 10, 'Wilson: (p−1)! ≡ −1.'),
      numberQuestion('What is the inverse of 3 modulo 11?', 4, '3 × 4 = 12 ≡ 1.'),
      numberQuestion('What is φ(100)?', 40, '100 × 1/2 × 4/5.'),
      numberQuestion('2^1000 mod 13 = ?', 3, 'Exponent mod 12 is 4, and 16 ≡ 3.'),
      numberQuestion('How many numbers from 1 to 12 have an inverse modulo 12?', 4, '1, 5, 7, 11.'),
      numberQuestion('What is the inverse of 10 modulo 17?', 12, '10 × 12 = 120 = 7 × 17 + 1.'),
      numberQuestion('What are the last two digits of 3^40?', 1, 'φ(100) = 40.')
    ]
  },

  {
    id: 9,
    name: 'Chinese remainder theorem',
    symbol: '≡',
    days: 3,
    generators: {
      two: (d) => {
        let a, b;
        do {
          a = randomInt(3, 5 + 5 * d);
          b = randomInt(3, 5 + 5 * d);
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
                  [5, 9, 11],
                  [7, 9, 11],
                  [8, 9, 11],
                  [7, 11, 13]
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
      ),
      numberQuestion('Smallest x with remainder 1 by 3 and 2 by 5?', 7, 'Check 2, 7: 7 leaves 1 by 3.'),
      numberQuestion('Smallest x with remainder 3 by 7 and 4 by 9?', 31, 'Step through 4, 13, 22, 31.'),
      numberQuestion(
        'Smallest x with remainder 4 by 5, 5 by 6 and 6 by 7?',
        209,
        'x + 1 is a multiple of 210.'
      ),
      numberQuestion(
        'Smallest x with remainder 2 by 4 and 4 by 6?',
        10,
        'Both conditions agree mod 2; 10 fits.'
      ),
      numberQuestion('How many x from 0 to 100 leave 1 by 4 and 2 by 5?', 5, '17, 37, 57, 77, 97.'),
      numberQuestion(
        'Eggs counted by 2, 3, 4, 5, 6 leave 1 over, by 7 none. Smallest count?',
        301,
        'One more than a multiple of 60 that 7 divides.'
      ),
      numberQuestion('Smallest x with remainder 10 by 11 and 12 by 13?', 142, 'x + 1 is a multiple of 143.')
    ]
  },

  {
    id: 11,
    name: 'Möbius and counting multiples',
    symbol: 'μ',
    days: 4,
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
      numberQuestion('Pairs (a,b) with 1 ≤ a,b ≤ 4 and gcd 1?', 11, '16 − 4 − 1.'),
      numberQuestion('What is μ(30)?', -1, 'Three different primes, so (−1)³.'),
      numberQuestion(
        'How many numbers from 1 to 100 are divisible by 2, 3 or 5?',
        74,
        '50 + 33 + 20 − 16 − 10 − 6 + 3.'
      ),
      numberQuestion(
        'How many numbers from 1 to 50 are square-free?',
        31,
        'Remove multiples of 4, 9, 25 and 49.'
      ),
      numberQuestion(
        'How many numbers from 1 to 1000 share no factor above 1 with 30?',
        266,
        'Inclusion–exclusion over 2, 3 and 5.'
      ),
      numberQuestion('Pairs (a,b) with 1 ≤ a,b ≤ 6 and gcd 1?', 23, '36 − 9 − 4 − 1 + 1.'),
      numberQuestion('How many numbers from 1 to 100 are neither squares nor cubes?', 88, '100 − 10 − 4 + 2.')
    ]
  },

  {
    id: 12,
    name: 'Primality, roots, residues',
    symbol: '√',
    days: 4,
    generators: {
      qr: (d) => {
        const p = pickRandom(primesFor(d).slice(1)),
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
        const p = pickRandom(primesFor(d));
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
        const p = pickRandom(primesFor(d).slice(1)),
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
      numberQuestion('Smallest prime factor of 561?', 3, '561 = 3·11·17.'),
      numberQuestion('What is the smallest primitive root of 7?', 3, '3 has order 6.'),
      numberQuestion('What is the order of 2 modulo 31?', 5, '2⁵ = 32 ≡ 1.'),
      numberQuestion('How many solutions does x² ≡ 1 (mod 8) have from 0 to 7?', 4, '1, 3, 5, 7.'),
      numberQuestion('What is the smallest positive x with x² ≡ 2 (mod 7)?', 3, '9 ≡ 2.'),
      numberQuestion('How many primitive roots does 13 have?', 4, 'φ(12).'),
      numberQuestion('What is the smallest prime factor of 341?', 11, '341 = 11 × 31.')
    ]
  }
];
