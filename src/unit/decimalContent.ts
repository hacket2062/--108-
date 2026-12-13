import { normalizeDigits, type UnitDefinition, type UnitQuestion } from "./numeralSession";

interface DecimalQuestion extends UnitQuestion {
  places?: readonly [number, number, number];
  calculation?: { operation: "+" | "-"; hundredths: readonly [number, number] };
}

export function parseDecimal(value: string) {
  const normalized = normalizeDigits(value).replaceAll("．", ".");
  return /^(?:0|[1-9][0-9]{0,3})(?:\.[0-9]{1,2})?$/.test(normalized)
    ? Number(normalized).toFixed(2)
    : null;
}

const questions: readonly DecimalQuestion[] = [
  {
    id: "orig-g4s1-math-decimal-01", revision: 1, phase: "practice",
    places: [0, 3, 6], answer: "0.36",
    prompt: "三個 0.1 和六個 0.01 合起來是多少？",
    hints: ["先找十分位和百分位。", "3 放在十分位，6 放在百分位。", "0.30 加 0.06 是 0.36。"],
    explanation: "3 個 0.1 是 0.30，6 個 0.01 是 0.06，合起來是 0.36。",
  },
  {
    id: "orig-g4s1-math-decimal-02", revision: 1, phase: "practice",
    places: [2, 0, 7], answer: "2.07",
    prompt: "兩個 1 和七個 0.01 合起來是多少？",
    hints: ["把 2 放在個位。", "7 代表七個百分之一，放在百分位。", "十分位要用 0 佔位，所以是 2.07。"],
    explanation: "7 表示百分之七。小數點右邊第一位沒有十分之一，要填 0。",
  },
  {
    id: "orig-g4s1-math-decimal-03", revision: 1, phase: "practice",
    calculation: { operation: "+", hundredths: [145, 80] }, answer: "2.25",
    prompt: "兩段緞帶長 1.45 公尺和 0.8 公尺，接起來是多少公尺？",
    hints: ["先把兩個小數點對齊。", "0.8 等於 0.80。同一位的數字相加。", "百分位是 5，十分位 4 加 8 得 12，要向個位進 1。"],
    explanation: "1.45 加 0.80 得 2.25 公尺。兩個小數點上下對齊，就能讓相同的位值相加。",
  },
  {
    id: "orig-g4s1-math-decimal-04", revision: 1, phase: "transfer",
    calculation: { operation: "-", hundredths: [340, 185] }, answer: "1.55",
    prompt: "一條繩子長 3.4 公尺，剪掉 1.85 公尺後，還有多少公尺？",
    hints: ["把 3.4 寫成 3.40。", "從百分位開始減，位值不足時向左一位借。", "3.40 減 1.85 是 1.55。"],
    explanation: "3.40 減 1.85 得 1.55 公尺。可用 1.55 加 1.85 得 3.40 來驗算。",
  },
  {
    id: "orig-g4s1-math-decimal-05", revision: 1, phase: "transfer",
    calculation: { operation: "+", hundredths: [238, 70] }, answer: "3.08",
    prompt: "展台兩段木條各長 2.38 公尺和 0.7 公尺，總長是多少公尺？",
    hints: ["合計要用加法。", "0.7 也可以寫成 0.70，將小數點對齊。", "十分位 3 加 7 得 10，向個位進 1，十分位保留 0。"],
    explanation: "2.38 加 0.70 得 3.08 公尺。十分位的 0 佔位，8 仍留在百分位。",
  },
];

export const DECIMAL_UNIT = {
  unitId: "g4-s1-math-decimal-draft-01",
  contentVersion: 1,
  questions,
  writtenCalculation: true,
  parseAnswer: parseDecimal,
} satisfies UnitDefinition;
