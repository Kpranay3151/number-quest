export type Difficulty = number;

export interface NumberQuestion {
  kind: 'num';
  text: string;
  answer: number;
  explanation: string;
  id?: string;
}

/** options[0] is the correct one; the view shuffles them. */
export interface ChoiceQuestion {
  kind: 'mcq';
  text: string;
  options: string[];
  explanation: string;
  id?: string;
}

/** steps are stored in the correct order. */
export interface OrderQuestion {
  kind: 'order';
  text: string;
  steps: string[];
  id?: string;
}

/** A picture inside a lesson. */
export type Visual =
  /** `count` tiles in rows of `width`; an incomplete last row is highlighted. */
  | { kind: 'grid'; count: number; width: number }
  /** Numbered cells with some picked out or crossed off. */
  | { kind: 'numbers'; from: number; to: number; marked: number[]; second: number[]; crossed: number[] }
  /** A clock with `mod` hours; the hand has visited `path` in order. */
  | { kind: 'clock'; mod: number; path: number[] }
  /** An a × b floor after `cuts` rounds of cutting off the largest squares. */
  | { kind: 'squares'; a: number; b: number; cuts: number }
  /** Lines of working; the last one is highlighted. */
  | { kind: 'working'; lines: string[] }
  | { kind: 'bars'; values: number[] }
  | { kind: 'bits'; value: number }
  /** Region counts: [only A, both, only B] or [A, B, C, AB, AC, BC, ABC]. */
  | { kind: 'venn'; names: string[]; regions: (number | string)[] };

/** A question asked in the middle of a lesson. */
export interface Ask {
  text: string;
  /** options[0] is the correct one; the view shuffles them. */
  options: string[];
}

export interface Beat {
  /** Shown as the caption and read aloud. */
  say: string;
  visual: Visual;
  ask?: Ask;
}

export interface Lesson {
  heading: string;
  beats: Beat[];
}

export interface InfoCard extends Lesson {
  kind: 'info';
  id?: string;
}

export interface NumberPuzzle {
  kind: 'bits' | 'halve' | 'tiles';
  n: number;
  id?: string;
}

export interface EuclidPuzzle {
  kind: 'euclid';
  a: number;
  b: number;
  id?: string;
}

export type Question = NumberQuestion | ChoiceQuestion;
export type Step = Question | OrderQuestion | InfoCard | NumberPuzzle | EuclidPuzzle;
export type Generator = (difficulty: Difficulty) => Question;

export interface Chapter {
  /** Permanent key used in saved progress; never reuse one. */
  id: number;
  name: string;
  symbol: string;
  days: number;
  /** Indexes into PUZZLES. */
  puzzles?: number[];
  generators: Record<string, Generator>;
  hard: Question[];
}

export interface Puzzle {
  name: string;
  noBooster?: boolean;
  steps: Step[];
}

/** The two short quizzes that open a day. */
export type WarmupStage = 'recap' | 'mistakes';

export interface SessionConfig {
  steps: Step[];
  /** Route to go to on Quit and Continue. */
  returnTo: (string | number)[];
  title?: string;
  /** One attempt per question and no boosters. */
  strict?: boolean;
  noBooster?: boolean;
  lives?: number;
  /** Share needed to pass, from 0 to 1. */
  pass?: number;
  /** Where to store the stars. */
  key?: string | number;
  warmup?: WarmupStage;
  done?: (score: number, passed: boolean) => void;
}
