import type { FractionQuestion, FractionValue } from "../data/questions";
export interface GradeResult {
  isCorrect: boolean;
  hintLevel: 0 | 1 | 2 | 3;
  hintTitle: string;
  message: string;
  hpPenalty: 0;
}
const TITLES = {
  1: "先試試操作",
  2: "一起想想觀念",
  3: "看看算式示範",
} as const;
function validFraction(f: FractionValue): boolean {
  return (
    Boolean(f) &&
    Number.isSafeInteger(f.numerator) &&
    f.numerator >= 0 &&
    Number.isSafeInteger(f.denominator) &&
    f.denominator > 0
  );
}
function gcd(a: number, b: number): number {
  while (b !== 0) {
    const next = a % b;
    a = b;
    b = next;
  }
  return a;
}
/** Equivalent values are correct; a required representation is a separate learning task. */
export function isSameFraction(a: FractionValue, b: FractionValue): boolean {
  if (!validFraction(a) || !validFraction(b)) return false;
  const x = gcd(a.numerator, a.denominator),
    y = gcd(b.numerator, b.denominator);
  return (
    a.numerator / x === b.numerator / y &&
    a.denominator / x === b.denominator / y
  );
}
export function gradeAnswer(
  q: FractionQuestion,
  value: FractionValue,
  wrongAttempts: number,
  previousHintLevel = 0,
): GradeResult {
  if (isSameFraction(value, q.answer))
    return {
      isCorrect: true,
      hintLevel: 0,
      hintTitle: "計算正確",
      message: q.explanation,
      hpPenalty: 0,
    };
  const level = Math.min(
    3,
    Math.max(1, wrongAttempts + 1, previousHintLevel),
  ) as 1 | 2 | 3;
  return {
    isCorrect: false,
    hintLevel: level,
    hintTitle: TITLES[level],
    message: q.hints[level - 1],
    hpPenalty: 0,
  };
}
export function requestHint(
  q: FractionQuestion,
  previous: 0 | 1 | 2 | 3,
): GradeResult {
  const level = Math.min(3, previous + 1) as 1 | 2 | 3;
  return {
    isCorrect: false,
    hintLevel: level,
    hintTitle: TITLES[level],
    message: q.hints[level - 1],
    hpPenalty: 0,
  };
}
