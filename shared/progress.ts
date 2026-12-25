/** Saved progress, shared by the client (storage, restore) and the server (sync). */
export interface ChapterProgress {
  read: boolean;
  sets: number;
  boss: boolean;
  best: number;
  pass: boolean;
}

export interface SkillRecord {
  box: number;
  due: string;
  r: number;
  w: number;
  last: string;
}

/** Key names are part of stored data, so do not rename them. */
export interface Progress {
  xp: number;
  coins: number;
  streak: number;
  /** Day of the last session, YYYY-MM-DD. */
  last: string;
  /** Day the daily challenge was last completed. */
  daily: string;
  /** Stars for puzzles and exams. */
  done: Record<string, number>;
  ch: Record<string, ChapterProgress>;
  sk: Record<string, SkillRecord>;
  /** Preview mode: every chapter unlocked. */
  free: boolean;
  /** Raised by reset and restore so they win over older copies. */
  ep?: number;
}

export function isProgress(value: unknown): value is Progress {
  const isObject = (item: unknown): item is Record<string, unknown> =>
    typeof item === 'object' && item !== null;
  return (
    isObject(value) &&
    typeof value['xp'] === 'number' &&
    isObject(value['ch']) &&
    isObject(value['sk']) &&
    isObject(value['done'])
  );
}
