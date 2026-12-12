import { FractionQuestion, FractionValue } from '../data/questions';

export interface GradeResult {
  isCorrect: boolean;
  /** 0 = 答對，1 = 操作引導，2 = 觀念拆解，3 = 算式示範 */
  hintLevel: 0 | 1 | 2 | 3;
  hintTitle: string;
  message: string;
  /** 明確保證：答錯不扣血 */
  hpPenalty: 0;
}

const HINT_TITLES: Record<1 | 2 | 3, string> = {
  1: '操作支援（第 1 層・不扣血）',
  2: '觀念支援（第 2 層・不扣血）',
  3: '算式示範（第 3 層・不扣血）',
};

export function isSameFraction(a: FractionValue, b: FractionValue): boolean {
  return a.numerator === b.numerator && a.denominator === b.denominator;
}

/**
 * 純函式判分邏輯：
 * - 答對：回傳正確回饋。
 * - 答錯：絕不扣血，依已錯誤次數遞進提供操作與觀念支援。
 */
export function gradeAnswer(
  question: FractionQuestion,
  selected: FractionValue,
  wrongAttemptsSoFar: number
): GradeResult {
  if (isSameFraction(selected, question.answer)) {
    return {
      isCorrect: true,
      hintLevel: 0,
      hintTitle: '計算正確',
      message: question.explanation,
      hpPenalty: 0,
    };
  }

  const nextLevel = Math.min(3, Math.max(1, wrongAttemptsSoFar + 1)) as 1 | 2 | 3;
  return {
    isCorrect: false,
    hintLevel: nextLevel,
    hintTitle: HINT_TITLES[nextLevel],
    message: question.hints[nextLevel - 1],
    hpPenalty: 0,
  };
}

/**
 * 主動請求提示（未答錯前也能先查看觀念或操作支援）
 */
export function requestHint(
  question: FractionQuestion,
  currentHintLevel: 0 | 1 | 2 | 3
): GradeResult {
  const nextLevel = Math.min(3, Math.max(1, currentHintLevel + 1)) as 1 | 2 | 3;
  return {
    isCorrect: false,
    hintLevel: nextLevel,
    hintTitle: HINT_TITLES[nextLevel],
    message: question.hints[nextLevel - 1],
    hpPenalty: 0,
  };
}
