import { normalizeDigits, parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

interface FractionQuestion extends UnitQuestion {
  format: "mixed" | "fraction";
  guide?: { denominator: number; filled: readonly number[] };
}

const questions: readonly FractionQuestion[] = [
  {
    id: "orig-g4s1-math-fractions-01", revision: 1, phase: "practice",
    format: "mixed", guide: { denominator: 4, filled: [4, 3] }, answer: "1:3/4",
    prompt: "每塊餅切成 4 等份。用帶分數表示 7 小塊餅的份量。",
    hints: ["四塊拼成一個完整的餅。", "先把其中四塊合成一個整體。", "1 個完整的餅，另外還有 3 塊四分之一。"],
    explanation: "7 個四分之一中，4 個可組成一個整體，另有 3 個四分之一，寫成 1 又 3/4。",
  },
  {
    id: "orig-g4s1-math-fractions-02", revision: 1, phase: "practice",
    format: "fraction", guide: { denominator: 3, filled: [3, 3, 1] }, answer: "7/3",
    prompt: "每條絲帶可分成 3 等份。把 2 又 1/3 條換成假分數。",
    hints: ["一條絲帶等於三個三分之一。", "兩條完整絲帶共有六份。", "再加上另外一份，共七個三分之一。"],
    explanation: "2 條共有 6 個三分之一，加上剩下的 1 個三分之一，合成 7/3 條。",
  },
  {
    id: "orig-g4s1-math-fractions-03", revision: 1, phase: "practice",
    format: "fraction", guide: { denominator: 8, filled: [2, 3] }, answer: "5/8",
    prompt: "用掉同一條繩子的 2/8，接著又用掉這條繩子的 3/8，一共用掉多少？",
    hints: ["兩次用掉的每小份一樣長。", "把 2 小份和 3 小份加起來。", "一共有 5 個八分之一。"],
    explanation: "一份都是原來整條繩子的八分之一。2 份加 3 份是 5 份，共 5/8。",
  },
  {
    id: "orig-g4s1-math-fractions-04", revision: 1, phase: "transfer",
    format: "mixed", answer: "1:5/6",
    prompt: "陶作小組用掉 11/6 包材料。用帶分數表示用了幾包。",
    hints: ["每 6 個六分之一可合成一整包。", "從 11 份取出 6 份作一整包。", "一整包再加上剩下的 5 個六分之一。"],
    explanation: "11 個六分之一分成 6 個與 5 個，所以 11/6 是 1 又 5/6。",
  },
  {
    id: "orig-g4s1-math-fractions-05", revision: 1, phase: "transfer",
    format: "fraction", answer: "6/10",
    prompt: "量杯有 9/10 公升果汁，倒出 3/10 公升後還剩多少公升？",
    hints: ["倒出要用減法。", "兩個數都以十分之一公升為一份。", "從 9 份取走 3 份，還剩 6 份。"],
    explanation: "9 個十分之一減 3 個十分之一，剩 6/10 公升。它和 3/5 公升等量。",
  },
];

export function fractionParts(value: string) {
  const [whole = "", fraction = ""] = value.includes(":") ? value.split(":") : ["", value];
  const [top = "", bottom = ""] = fraction.split("/");
  return { whole, top, bottom };
}

function parseFraction(value: string, index: number) {
  const question = questions[index];
  const mixed = question?.format === "mixed";
  const normalized = normalizeDigits(value).replace("／", "/").replace("：", ":");
  const { whole, top, bottom } = fractionParts(normalized);
  const cleanWhole = mixed ? parseNumeral(whole) : "0";
  const cleanTop = parseNumeral(top);
  const cleanBottom = parseNumeral(bottom);
  if (!question || !/^(?:\d{1,8}:)?\d{1,8}\/\d{1,8}$/.test(normalized) || mixed !== normalized.includes(":") ||
    cleanWhole === null || cleanTop === null || cleanBottom === null || cleanBottom === "0" ||
    (mixed && (cleanWhole === "0" || cleanTop === "0" || Number(cleanTop) >= Number(cleanBottom)))) return null;
  const expected = fractionParts(question.answer);
  const sameAmount = cleanWhole === (expected.whole || "0") &&
    Number(cleanTop) * Number(expected.bottom) === Number(expected.top) * Number(cleanBottom);
  if (sameAmount) return question.answer;
  return (mixed ? cleanWhole + ":" : "") + cleanTop + "/" + cleanBottom;
}

export const FRACTION_UNIT = {
  unitId: "g4-s1-math-fractions-draft-01", contentVersion: 1, questions, parseAnswer: parseFraction,
} satisfies UnitDefinition;
