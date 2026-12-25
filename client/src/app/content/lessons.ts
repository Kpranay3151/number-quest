/* Narrated, animated lessons for every chapter. Each beat is one picture and one sentence or two. */
import { Ask, Beat, Lesson, Visual } from '../core/models';
import { range } from '../core/utils/math';

const beat = (say: string, visual: Visual, ask?: Ask): Beat => ({ say, visual, ask });
const ask = (text: string, correct: string, ...wrong: string[]): Ask => ({
  text,
  options: [correct, ...wrong]
});
const lesson = (heading: string, ...beats: Beat[]): Lesson => ({ heading, beats });

const grid = (count: number, width: number): Visual => ({ kind: 'grid', count, width });
const numbers = (
  to: number,
  marked: number[],
  second: number[] = [],
  crossed: number[] = [],
  from = 1
): Visual => ({ kind: 'numbers', from, to, marked, second, crossed });
const clock = (mod: number, ...path: number[]): Visual => ({ kind: 'clock', mod, path });
const squares = (a: number, b: number, cuts: number): Visual => ({ kind: 'squares', a, b, cuts });
const working = (...lines: string[]): Visual => ({ kind: 'working', lines });
const bars = (...values: number[]): Visual => ({ kind: 'bars', values });
const bits = (value: number): Visual => ({ kind: 'bits', value });
const venn = (names: string[], ...regions: (number | string)[]): Visual => ({
  kind: 'venn',
  names,
  regions
});
const multiples = (of: number, to: number, after = 0): number[] =>
  range(1, to).filter((n) => n % of === 0 && n > after);

/** Short lessons shown in the middle of the visual puzzles. */
export const PUZZLE_LESSONS = {
  binary: lesson(
    'Binary',
    beat('Each switch is worth double the one to its right: 16, 8, 4, 2, 1.', bits(31)),
    beat('Every whole number is one unique mix of them. Here is 10: that is 8 and 2.', bits(10))
  ),
  logarithm: lesson(
    'Logarithm',
    beat('The number of halvings needed to reach 1 is log₂ n.', bars(64, 32, 16, 8, 4, 2, 1)),
    beat(
      'It grows very slowly: a million needs only about 20.',
      working('1,000 → about 10', '1,000,000 → about 20')
    )
  ),
  divisor: lesson(
    'Divisor',
    beat('12 tiles fill rows of 3 with none left over, so 3 divides 12.', grid(12, 3)),
    beat('Rows of 5 leave 2 over, so 5 does not. d divides n when n mod d is 0.', grid(12, 5))
  ),
  euclid: lesson(
    'Euclid’s rule',
    beat('Each cut of squares is one mod step.', squares(35, 14, 1)),
    beat('Keep going until nothing is left. The last side is the gcd.', squares(35, 14, 2)),
    beat('In symbols: gcd(a, b) = gcd(b, a mod b).', working('gcd(35, 14)', 'gcd(14, 7)', 'gcd(7, 0) = 7'))
  ),
  lcm: lesson(
    'LCM',
    beat(
      'Two cycles of 4 and 6 first line up at the purple number.',
      numbers(24, multiples(4, 24), multiples(6, 24))
    ),
    beat('lcm(a, b) = a × b ÷ gcd(a, b). Here 4 × 6 ÷ 2 = 12.', numbers(24, [12], [12]))
  )
};

/** Lessons by chapter id. */
export const LESSONS: Record<number, Lesson[]> = {
  0: [
    lesson(
      'Binary',
      beat('Think of five light switches. Each one is worth double the switch to its right.', bits(0)),
      beat('Turn on 8, 4 and 1. They add up to 13.', bits(13)),
      beat(
        'So 13 is written 1101: a one for every switch that is on.',
        bits(13),
        ask('Which switches make 6?', '4 and 2', '4 and 1', '8 and 2')
      ),
      beat('Now 16, 4 and 2 are on. That is 10110, which is 22.', bits(22))
    ),
    lesson(
      'Halving',
      beat('Start with 64 and keep cutting it in half.', bars(64)),
      beat('One cut gives 32, another gives 16.', bars(64, 32, 16)),
      beat(
        'Six cuts reach 1. So log₂ 64 is 6.',
        bars(64, 32, 16, 8, 4, 2, 1),
        ask('How many cuts take 16 down to 1?', '4', '8', '5')
      ),
      beat(
        'That is why binary search needs only about 20 steps for a million items.',
        working('1,000,000 items', 'halve 20 times', '1 item left')
      )
    ),
    lesson(
      'Big-O',
      beat(
        'Big-O says how the work grows. One loop over n items does n steps.',
        working('for i in 1..n  →  O(n)')
      ),
      beat(
        'A loop inside a loop does n times n steps.',
        working('for i in 1..n  →  O(n)', 'loop inside loop  →  O(n²)')
      ),
      beat(
        'Halving is much cheaper, and checking divisors only up to √n is cheap too.',
        working(
          'for i in 1..n  →  O(n)',
          'loop inside loop  →  O(n²)',
          'halving  →  O(log n)',
          'try up to √n  →  O(√n)'
        ),
        ask('Comparing every pair of n items is', 'O(n²)', 'O(n)', 'O(log n)')
      )
    )
  ],
  1: [
    lesson(
      'Division rule',
      beat('Here are 17 tiles laid in rows of 5.', grid(17, 5)),
      beat(
        'Three full rows, and 2 tiles left over. So 17 = 3 × 5 + 2.',
        grid(17, 5),
        ask('With 17 tiles in rows of 4, how many are left over?', '1', '2', '3')
      ),
      beat(
        'In rows of 4 there are four full rows and 1 left over. The leftover is always smaller than the row.',
        grid(17, 4)
      ),
      beat(
        'We call the leftover the remainder, and write 47 mod 7 = 5.',
        working('47 = 6 × 7 + 5', '47 mod 7 = 5')
      )
    ),
    lesson(
      'Digit tests',
      beat('To test 918 for 9, add its digits.', working('918', '9 + 1 + 8 = 18')),
      beat(
        '18 divides by 9, so 918 does too.',
        working('918', '9 + 1 + 8 = 18', '18 = 2 × 9, so 9 divides 918')
      ),
      beat(
        'The same digit sum trick works for 3. For 4, look only at the last two digits.',
        working('3 or 9: digit sum', '4: last two digits', '11: alternate + and −'),
        ask('Which number divides by 3?', '411', '412', '413')
      )
    ),
    lesson(
      'Counting multiples',
      beat(
        'How many multiples of 4 are there from 1 to 22? Watch them light up.',
        numbers(22, multiples(4, 22))
      ),
      beat(
        'There are 5: that is 22 divided by 4, rounded down.',
        numbers(22, multiples(4, 22)),
        ask('How many multiples of 5 are there from 1 to 23?', '4', '5', '3')
      ),
      beat(
        'For a range from 9 to 22, count up to 22, then take away those below 9.',
        numbers(22, multiples(4, 22, 8), multiples(4, 8))
      ),
      beat('So it is 5 minus 2, which is 3.', working('⌊22/4⌋ − ⌊8/4⌋', '5 − 2 = 3'))
    ),
    lesson(
      'Other bases',
      beat('To write 25 in base 7, make groups of 7. There are 3 groups and 4 left.', grid(25, 7)),
      beat(
        'So 25 is written 34 in base 7: three sevens and four ones.',
        working('25 = 3 × 7 + 4', '25 in base 7 is 34'),
        ask('What is 10 in base 7?', '13', '31', '10')
      )
    )
  ],
  2: [
    lesson(
      'Euclid',
      beat(
        'Picture a floor 21 by 15. We want the largest square tile that fits it exactly.',
        squares(21, 15, 0)
      ),
      beat('Cut off the biggest square you can: 15 by 15. A 6 by 15 strip is left.', squares(21, 15, 1)),
      beat('The strip holds two squares of side 6. Now 6 by 3 is left.', squares(21, 15, 2)),
      beat(
        'Two squares of side 3 finish it. So the gcd of 21 and 15 is 3.',
        squares(21, 15, 3),
        ask('What is the gcd of 10 and 4?', '2', '4', '1')
      ),
      beat(
        'In numbers, we swap the big one for the remainder until it reaches zero.',
        working('gcd(252, 105)', 'gcd(105, 42)', 'gcd(42, 21)', 'gcd(21, 0) = 21')
      )
    ),
    lesson(
      'LCM',
      beat(
        'Orange cells are multiples of 4, green ones multiples of 6.',
        numbers(24, multiples(4, 24), multiples(6, 24))
      ),
      beat(
        'The first number they share is the purple 12. That is the lowest common multiple.',
        numbers(24, [12], [12]),
        ask('What is the lcm of 2 and 3?', '6', '5', '1')
      ),
      beat(
        'A quick way: divide one number by the gcd, then multiply by the other.',
        working('lcm(12, 18)', '= 12 / gcd × 18', '= 12 / 6 × 18 = 36')
      )
    ),
    lesson(
      'Lists',
      beat(
        'For a long list, take the numbers two at a time.',
        working('gcd(24, 36, 60)', 'gcd(24, 36) = 12')
      ),
      beat(
        'Then combine that answer with the next number.',
        working('gcd(24, 36, 60)', 'gcd(24, 36) = 12', 'gcd(12, 60) = 12'),
        ask('What is the gcd of 8, 12 and 6?', '2', '4', '6')
      )
    ),
    lesson(
      'Coprime',
      beat(
        '8 and 9 share no tile size except 1. A 9 by 8 floor needs one big square, then tiny ones.',
        squares(9, 8, 2)
      ),
      beat(
        'Numbers like that are called coprime. Neighbours such as 8 and 9 always are.',
        working('gcd(8, 9) = 1', 'so 8 and 9 are coprime'),
        ask('Which pair is coprime?', '14 and 15', '14 and 16', '15 and 18')
      )
    )
  ],
  3: [
    lesson(
      'Prime test',
      beat('A prime cannot be laid as a neat rectangle. 13 tiles in rows of 2 leave one over.', grid(13, 2)),
      beat('Rows of 3 leave one over too.', grid(13, 3)),
      beat(
        'We only need to try up to √13, because a bigger factor would need a smaller partner.',
        working('2 does not divide 13', '3 does not divide 13', '4 × 4 > 13, so stop: 13 is prime'),
        ask('To test 97, which is the largest prime to try?', '7', '11', '97')
      )
    ),
    lesson(
      'Sieve',
      beat(
        'The sieve finds every prime at once. Start with the numbers 2 to 30.',
        numbers(30, [], [], [], 2)
      ),
      beat('2 is prime. Cross out its multiples from 4.', numbers(30, [2], [], multiples(2, 30, 3), 2)),
      beat(
        '3 is next. Cross out its multiples from 9.',
        numbers(30, [2, 3], [], [...multiples(2, 30, 3), ...multiples(3, 30, 8)], 2)
      ),
      beat(
        'Then 5, from 25. Everything still standing is prime.',
        numbers(
          30,
          [2, 3, 5, 7, 11, 13, 17, 19, 23, 29],
          [],
          [...multiples(2, 30, 3), ...multiples(3, 30, 8), 25],
          2
        ),
        ask('Which number is crossed first when we reach 7?', '49', '14', '21')
      )
    ),
    lesson(
      'Why start at p²',
      beat('When we reach 5, look at 10, 15 and 20.', numbers(30, [5], [10, 15, 20])),
      beat(
        'Each already has a smaller factor, 2 or 3, so it is gone. The first new one is 25.',
        numbers(30, [25], [], [10, 15, 20]),
        ask('For p = 3, where do we start crossing?', '9', '6', '3')
      )
    ),
    lesson(
      'Cost',
      beat('Each prime crosses fewer numbers than the one before.', bars(50, 33, 20, 14)),
      beat(
        'All that work adds up to about n log log n, which is almost as fast as reading the list once.',
        working('cross n/2 + n/3 + n/5 + ...', '≈ n log log n'),
        ask('For large n the sieve costs almost', 'linear time', 'n² time', 'constant time')
      )
    )
  ],
  4: [
    lesson(
      'Unique factorisation',
      beat('Keep splitting a number until only primes remain.', working('360', '= 36 × 10')),
      beat(
        '36 splits into 2 · 2 · 3 · 3, and 10 into 2 · 5.',
        working('360', '= 36 × 10', '= 2·2·3·3 × 2·5')
      ),
      beat(
        'However you split 360, you get the same primes: three 2s, two 3s and one 5.',
        working('360', '= 36 × 10', '= 2·2·3·3 × 2·5', '= 2³ · 3² · 5'),
        ask('What is 20 as primes?', '2² · 5', '4 · 5', '2 · 10')
      )
    ),
    lesson(
      'Divisor count',
      beat(
        '12 is 2² · 3. A divisor picks how many 2s and how many 3s to use.',
        working('12 = 2² · 3', '2s: take 0, 1 or 2', '3s: take 0 or 1')
      ),
      beat(
        'Three choices times two choices gives six divisors. They glow here.',
        numbers(12, [1, 2, 3, 4, 6, 12]),
        ask('How many divisors does 2³ · 5 have?', '8', '3', '4')
      ),
      beat(
        'So add one to each exponent and multiply. 360 has 24 divisors.',
        working('360 = 2³ · 3² · 5', '(3+1)(2+1)(1+1) = 24')
      )
    ),
    lesson(
      'Divisor sum',
      beat('List every pick of 2s against every pick of 3s for 12.', working('1   2   4', '3   6   12')),
      beat(
        'Adding them all is the same as multiplying two short sums.',
        working('1   2   4', '3   6   12', '(1+2+4)(1+3) = 28'),
        ask('What is the sum of the divisors of 6?', '12', '6', '11')
      )
    ),
    lesson(
      'Primes in n!',
      beat('How many 5s hide inside 100 factorial? Every multiple of 5 gives one.', working('⌊100/5⌋ = 20')),
      beat(
        'Multiples of 25 give one extra each.',
        working('⌊100/5⌋ = 20', '⌊100/25⌋ = 4', 'total 24 fives, so 24 zeros'),
        ask('How many zeros end 25!?', '6', '5', '4')
      )
    )
  ],
  5: [
    lesson(
      'Clock maths',
      beat('This clock has 12 hours. Start at 0.', clock(12, 0)),
      beat('Walk 17 steps. You go round once and stop at 5.', clock(12, 0, 3, 6, 9, 0, 5)),
      beat(
        'So 17 and 5 sit on the same spot. We say 17 ≡ 5 mod 12.',
        clock(12, 5),
        ask('On this clock, where is 27?', '3', '2', '7')
      )
    ),
    lesson(
      'Reduce early',
      beat('On a clock of 10, only the last digit matters. 123 sits at 3.', clock(10, 3)),
      beat('456 sits at 6.', clock(10, 3, 6)),
      beat(
        'So multiply the small ones: 3 times 6 is 18, which lands on 8.',
        clock(10, 8),
        ask('What is (27 × 14) mod 10?', '8', '4', '7')
      )
    ),
    lesson(
      'Negatives',
      beat('Take 3 on a clock of 7, and step back 8.', clock(7, 3)),
      beat(
        'Going backwards you land on 2. So (3 − 8) mod 7 = 2.',
        clock(7, 3, 2, 1, 0, 6, 5, 4, 3, 2),
        ask('What is (1 − 3) mod 5?', '3', '2', '−2')
      ),
      beat('In code, add the modulus to keep the result positive.', working('((a − b) % m + m) % m'))
    ),
    lesson(
      'Prefix remainders',
      beat(
        'Take the list 4, 5, 2 and k = 7. Keep a running total.',
        working('list: 4  5  2', 'totals: 0  4  9  11')
      ),
      beat(
        'Now keep only each total mod 7.',
        working('list: 4  5  2', 'totals: 0  4  9  11', 'mod 7: 0  4  2  4')
      ),
      beat(
        'Remainder 4 appears twice. The numbers between them, 5 and 2, add to 7.',
        working('totals mod 7: 0  [4]  2  [4]', '5 + 2 = 7, divisible by 7'),
        ask('Two equal prefix remainders mean the part between them', 'divides by k', 'is prime', 'is zero')
      )
    )
  ],
  6: [
    lesson(
      'Square and multiply',
      beat('To get x to the power 13, write 13 in binary.', bits(13)),
      beat('13 is 8 plus 4 plus 1.', working('13 = 8 + 4 + 1', 'x^13 = x^8 · x^4 · x^1')),
      beat(
        'We get x^2, x^4 and x^8 by squaring, so only a few multiplications are needed.',
        working('13 = 8 + 4 + 1', 'x^13 = x^8 · x^4 · x^1', 'x → x^2 → x^4 → x^8'),
        ask('Which powers build x^10?', 'x^8 and x^2', 'x^8 and x^1', 'x^4 and x^2')
      )
    ),
    lesson(
      'Loop idea',
      beat('Let us compute 3^5. Keep a result, a base and the exponent.', working('result 1, base 3, n = 5')),
      beat(
        '5 is odd, so multiply the result by 3. Then square the base and halve n.',
        working('result 1, base 3, n = 5', 'result 3, base 9, n = 2')
      ),
      beat(
        '2 is even, so only square and halve.',
        working('result 1, base 3, n = 5', 'result 3, base 9, n = 2', 'result 3, base 81, n = 1')
      ),
      beat(
        'Last step: 3 times 81 is 243.',
        working('result 3, base 9, n = 2', 'result 3, base 81, n = 1', 'result 243, n = 0'),
        ask('When do we multiply the result by the base?', 'when n is odd', 'when n is even', 'every time')
      )
    ),
    lesson(
      'With a modulus',
      beat('Powers grow huge fast. On a clock of 5 they stay small.', clock(5, 2)),
      beat(
        'Doubling gives 2, 4, 3, 1 and then 2 again.',
        clock(5, 2, 4, 3, 1),
        ask('What is 2^5 mod 5?', '2', '1', '4')
      )
    )
  ],
  7: [
    lesson(
      'Bézout',
      beat(
        'With steps of 30 forward and 18 back, what is the smallest distance you can reach?',
        working('30·x + 18·y')
      ),
      beat(
        'It is 6, the gcd of 30 and 18.',
        working('30·(−1) + 18·2 = 6', '6 = gcd(30, 18)'),
        ask('The smallest positive value of 8x + 12y is', '4', '2', '8')
      )
    ),
    lesson(
      'Solvable?',
      beat('Steps of 6 and 9 only ever land on multiples of 3.', numbers(18, multiples(3, 18))),
      beat(
        'So 6x + 9y = c works only when 3 divides c.',
        numbers(18, multiples(3, 18)),
        ask('Which can be written as 6x + 9y?', '12', '10', '14')
      )
    ),
    lesson(
      'Back-substitute',
      beat('Run Euclid and keep each line.', working('30 = 1·18 + 12', '18 = 1·12 + 6')),
      beat('Start from the line with the gcd.', working('30 = 1·18 + 12', '18 = 1·12 + 6', '6 = 18 − 12')),
      beat(
        'Replace 12 using the line above, and collect.',
        working('6 = 18 − 12', '6 = 18 − (30 − 18)', '6 = 2·18 − 1·30'),
        ask('In 6 = 2·18 − 1·30, the number in front of 30 is', '−1', '2', '1')
      )
    ),
    lesson(
      'All solutions',
      beat('Once you have one answer, you can slide to others.', working('30x + 18y = 6', 'x = −1, y = 2')),
      beat(
        'Add 18 ÷ 6 = 3 to x, and take 30 ÷ 6 = 5 from y. The total does not change.',
        working('x = −1, y = 2', 'x = 2, y = −3', '30·2 + 18·(−3) = 6'),
        ask('The next x after 2 is', '5', '3', '8')
      )
    )
  ],
  8: [
    lesson(
      'Fermat',
      beat('Take powers of 3 on a clock of 7.', clock(7, 3, 2, 6)),
      beat('After six steps we are back at 1.', clock(7, 3, 2, 6, 4, 5, 1)),
      beat(
        'For any prime p, the power p − 1 gives 1. So huge exponents can be cut down.',
        working('a^(p−1) ≡ 1 (mod p)', '3^6 ≡ 1 (mod 7)'),
        ask('What is 3^12 mod 7?', '1', '3', '5')
      )
    ),
    lesson(
      'Euler φ',
      beat('Which numbers up to 12 share no factor with 12?', numbers(12, [])),
      beat(
        'Only 1, 5, 7 and 11. So φ of 12 is 4.',
        numbers(12, [1, 5, 7, 11], [], [2, 3, 4, 6, 8, 9, 10, 12]),
        ask('What is φ of 7?', '6', '7', '1')
      ),
      beat(
        'The shortcut: shrink n once for every prime that divides it.',
        working('φ(12) = 12 × (1 − 1/2) × (1 − 1/3)', '= 4')
      )
    ),
    lesson(
      'Inverse',
      beat('On a clock of 7, three jumps of 5 end on 1.', clock(7, 0, 5, 3, 1)),
      beat(
        'So 3 undoes 5. It is the inverse of 5.',
        working('5 · 3 = 15 ≡ 1 (mod 7)'),
        ask('What is the inverse of 2 mod 7?', '4', '2', '5')
      )
    ),
    lesson(
      'With a prime',
      beat('Fermat says a^(p−1) is 1. Split off one a.', working('a · a^(p−2) ≡ 1 (mod p)')),
      beat(
        'So a^(p−2) is the inverse of a.',
        working('a · a^(p−2) ≡ 1', 'inverse of a = a^(p−2)', '5^5 ≡ 3 (mod 7)'),
        ask('The inverse of a mod 11 is', 'a^9', 'a^10', 'a^11')
      )
    )
  ],
  9: [
    lesson(
      'The promise',
      beat('Numbers 1 to 15. Green ones leave 2 when divided by 3.', numbers(15, [], [2, 5, 8, 11, 14])),
      beat(
        'Orange ones leave 3 when divided by 5. Only the purple 8 is both, so there is exactly one answer in each block of 15.',
        numbers(15, [3, 8, 13], [2, 5, 8, 11, 14]),
        ask('With moduli 4 and 5, the answer repeats every', '20', '9', '5')
      )
    ),
    lesson(
      'Step method',
      beat('Start at 3, then jump by 5 each time.', clock(15, 3)),
      beat(
        '3 leaves 0 on division by 3, not 2. Jump to 8: it leaves 2. Done.',
        clock(15, 3, 8),
        ask('x ≡ 1 (mod 2) and x ≡ 2 (mod 3). What is x?', '5', '3', '4')
      )
    ),
    lesson(
      'Why it helps',
      beat('A big clock can be split into small coprime clocks.', working('mod 15', 'mod 3 and mod 5')),
      beat(
        'Solve each small one, then join the answers.',
        working('mod 15', 'mod 3 and mod 5', 'join: one answer mod 15'),
        ask('The small moduli must be', 'coprime', 'even', 'equal')
      )
    )
  ],
  11: [
    lesson(
      'Two sets',
      beat(
        'From 1 to 30, one circle holds multiples of 2 and the other multiples of 3.',
        venn(['÷2', '÷3'], '?', '?', '?')
      ),
      beat('15 are even and 10 divide by 3. But 5 numbers are in both.', venn(['÷2', '÷3'], 10, 5, 5)),
      beat(
        'Count both circles, then take away the overlap once: 20.',
        working('15 + 10 − 5 = 20'),
        ask('With 8 in A, 6 in B and 2 in both, how many are in A or B?', '12', '14', '16')
      )
    ),
    lesson(
      'Three sets',
      beat(
        'With three circles, numbers from 1 to 30 fill seven regions.',
        venn(['÷2', '÷3', '÷5'], 8, 4, 2, 4, 2, 1, 1)
      ),
      beat(
        'Add the singles, take away the pairs, then add back the middle.',
        working('15 + 10 + 6', '− 5 − 3 − 2', '+ 1', '= 22'),
        ask('The triple overlap is', 'added back', 'taken away', 'ignored')
      )
    ),
    lesson(
      'Möbius μ',
      beat('The Möbius function is the sign that inclusion-exclusion needs.', working('μ(1) = 1')),
      beat(
        'A product of different primes gets plus or minus, by how many there are.',
        working('μ(1) = 1', 'μ(2) = −1', 'μ(6) = +1', 'μ(30) = −1')
      ),
      beat(
        'A number with a repeated prime gets zero.',
        working('μ(6) = +1', 'μ(30) = −1', 'μ(12) = 0, since 4 divides 12'),
        ask('What is μ(10)?', '1', '−1', '0')
      )
    ),
    lesson(
      'Nth number',
      beat(
        'Want the 7th number divisible by 2 or 3? Count how many are at most x.',
        working('count(x) = ⌊x/2⌋ + ⌊x/3⌋ − ⌊x/6⌋')
      ),
      beat(
        'The count only grows, so binary search for the first x that reaches 7.',
        working('count(8) = 5', 'count(10) = 7', 'count(9) = 6, so the 7th is 10'),
        ask('Binary search works here because the count', 'never goes down', 'is prime', 'is random')
      )
    )
  ],
  12: [
    lesson(
      'Primitive root',
      beat('On a clock of 7, take powers of 3.', clock(7, 3, 2, 6)),
      beat(
        'They visit 3, 2, 6, 4, 5 and 1: every non-zero spot. So 3 is a primitive root.',
        clock(7, 3, 2, 6, 4, 5, 1),
        ask('Powers of 2 mod 7 give 2, 4, 1. Is 2 a primitive root?', 'No', 'Yes', 'Only sometimes')
      )
    ),
    lesson(
      'Quadratic residue',
      beat('Square every number on a clock of 7. The results are only 1, 4 and 2.', clock(7, 1, 4, 2)),
      beat(
        'Those are the residues. Euler gives a quick test.',
        working('residues mod 7: 1, 2, 4', 'a^((p−1)/2) ≡ 1 means residue'),
        ask('Is 3 a square mod 7?', 'No', 'Yes', 'Only when doubled')
      )
    ),
    lesson(
      'Fermat liars',
      beat(
        'Fermat can prove a number is composite, but passing it proves nothing.',
        working('a^(n−1) ≡ 1 does not prove n is prime')
      ),
      beat(
        '561 passes for every coprime a, yet it is 3 × 11 × 17.',
        working('561 = 3 × 11 × 17', 'passes Fermat anyway'),
        ask('A number that fails the Fermat test is', 'composite', 'prime', 'unknown')
      )
    ),
    lesson(
      'Miller–Rabin',
      beat(
        'Miller and Rabin look more closely. Pull all the 2s out of n − 1.',
        working('n = 13', 'n − 1 = 12 = 2² · 3')
      ),
      beat(
        'Raise a to the odd part, then keep squaring, watching for −1.',
        working('a = 2', '2^3 = 8', '8² = 64 ≡ 12 ≡ −1, so 13 passes'),
        ask('For n = 13, the odd part of n − 1 is', '3', '12', '2')
      )
    )
  ]
};
