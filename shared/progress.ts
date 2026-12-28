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
  /** Day the skill was first answered; missing in older saves. */
  since?: string;
  /** Day of a mistake not yet put right on a later day; empty once it is. */
  miss?: string;
}

/** Key names are part of stored data, so do not rename them. */
export interface Progress {
  xp: number;
  coins: number;
  streak: number;
  /** Day of the last session, YYYY-MM-DD. */
  last: string;
  /** Day the warm-up quiz was last completed. */
  daily: string;
  /** Day the mistake review was last completed. */
  redo?: string;
  /** Stars for puzzles and exams. */
  done: Record<string, number>;
  ch: Record<string, ChapterProgress>;
  sk: Record<string, SkillRecord>;
  /** Preview mode: every chapter unlocked. */
  free: boolean;
  /** Raised by reset and restore so they win over older copies. */
  ep?: number;
}

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber: Check = (value) => Number.isFinite(value);
const isText: Check = (value) => typeof value === 'string' && value.length <= 40;
const isFlag: Check = (value) => typeof value === 'boolean';

/** Fields may be absent in older saves, but a present field must have the right type. */
const hasShape =
  (shape: Record<string, Check>): Check =>
  (value) =>
    isObject(value) &&
    Object.entries(shape).every(([name, check]) => value[name] === undefined || check(value[name]));

const isRecordOf =
  (check: Check): Check =>
  (value) =>
    isObject(value) && Object.values(value).every(check);

const hasProgressShape = hasShape({
  coins: isNumber,
  streak: isNumber,
  last: isText,
  daily: isText,
  redo: isText,
  free: isFlag,
  ep: isNumber,
  done: isRecordOf(isNumber),
  ch: isRecordOf(hasShape({ read: isFlag, sets: isNumber, boss: isFlag, best: isNumber, pass: isFlag })),
  sk: isRecordOf(
    hasShape({
      box: isNumber,
      due: isText,
      r: isNumber,
      w: isNumber,
      last: isText,
      since: isText,
      miss: isText
    })
  )
});

export function isProgress(value: unknown): value is Progress {
  return (
    hasProgressShape(value) &&
    isObject(value) &&
    isNumber(value['xp']) &&
    ['ch', 'sk', 'done'].every((name) => isObject(value[name]))
  );
}
