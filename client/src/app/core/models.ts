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

export interface InfoCard {
  kind: 'info';
  heading: string;
  text: string;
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
  /** [heading, text] */
  cards: [string, string][];
  generators: Record<string, Generator>;
  hard: Question[];
}

export interface Puzzle {
  name: string;
  noBooster?: boolean;
  steps: Step[];
}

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
  daily?: boolean;
  done?: (score: number, passed: boolean) => void;
}
