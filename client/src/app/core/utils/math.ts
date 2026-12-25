export const randomInt = (min: number, max: number): number =>
  min + Math.floor(Math.random() * (max - min + 1));

export const pickRandom = <T>(items: readonly T[]): T => items[randomInt(0, items.length - 1)];

/** Returns a shuffled copy. */
export const shuffle = <T>(items: readonly T[]): T[] =>
  items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);

export const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export const lcm = (a: number, b: number): number => (a / gcd(a, b)) * b;

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

export const divisors = (n: number): number[] => range(1, n).filter((d) => n % d === 0);

/** Prime factors in ascending order, with repeats. */
export function primeFactors(n: number): number[] {
  const factors: number[] = [];
  for (let p = 2; n > 1; p++)
    while (n % p === 0) {
      factors.push(p);
      n /= p;
    }
  return factors;
}

export function modPow(base: number, exponent: number, modulus: number): number {
  let result = 1;
  for (let i = 0; i < exponent; i++) result = (result * (base % modulus)) % modulus;
  return result;
}

export const totient = (n: number): number => range(1, n).filter((k) => gcd(k, n) === 1).length;

/** Highest k with p^k dividing n! */
export function factorialExponent(n: number, p: number): number {
  let total = 0;
  for (let power = p; power <= n; power *= p) total += Math.floor(n / power);
  return total;
}

/** Collects `count` distinct values that pass `accept`. */
export function distinctValues<T>(count: number, generate: () => T, accept: (value: T) => boolean): T[] {
  const values = new Set<T>();
  while (values.size < count) {
    const value = generate();
    if (accept(value)) values.add(value);
  }
  return [...values];
}
