import type { UnitDefinition, UnitQuestion } from "./numeralSession";

export type TriangleSides = readonly [number, number, number];

const triangleTypes = {
  equal: "三邊等長（正三角形）",
  pair: "恰有兩邊等長",
  different: "三邊都不同長",
} as const;

type TriangleType = keyof typeof triangleTypes;
interface TriangleQuestion extends UnitQuestion {
  answer: TriangleType;
  sides: TriangleSides;
}

const questions: readonly TriangleQuestion[] = [
  {
    id: "orig-g4s1-math-triangle-01", revision: 1, phase: "practice",
    sides: [6, 6, 6], answer: "equal",
    prompt: "第一面旗子的三個邊長怎麼分類？",
    hints: ["先讀三個邊的長度。", "比較三邊的數字是否一樣。", "三個數字都是 6，三邊等長。"],
    explanation: "三個邊都是 6 公分。三邊等長的三角形叫正三角形。",
  },
  {
    id: "orig-g4s1-math-triangle-02", revision: 1, phase: "practice",
    sides: [5, 4, 5], answer: "pair",
    prompt: "第二面旗子有幾個一樣長的邊？",
    hints: ["用標示的邊長比較。", "把 5 和 5 放在一起看，再看 4。", "兩個 5 一樣，剩下一個 4 不一樣。"],
    explanation: "乙邊長 4 公分，甲與丙都是 5 公分。這個等腰三角形恰有兩邊等長。",
  },
  {
    id: "orig-g4s1-math-triangle-03", revision: 1, phase: "practice",
    sides: [3, 4, 5], answer: "different",
    prompt: "第三面旗子屬於哪一組？",
    hints: ["這題依照邊長分組。", "比較 3、4、5，找找有沒有相同的數。", "3、4、5 都不相同，所以三邊各不相同。"],
    explanation: "三個長度是 3、4、5 公分，各不相同。",
  },
  {
    id: "orig-g4s1-math-triangle-04", revision: 1, phase: "transfer",
    sides: [7, 4, 7], answer: "pair",
    prompt: "施工單上的三角窗邊長是 7 公分、4 公分、7 公分。它應該分到哪一組？",
    hints: ["比較三個邊長。", "相同的數字可能隔著另一個數。", "兩個 7 等長，4 和它們不同。"],
    explanation: "第一邊和第三邊都是 7 公分，第二邊是 4 公分。恰有兩邊等長。",
  },
  {
    id: "orig-g4s1-math-triangle-05", revision: 1, phase: "transfer",
    sides: [4, 5, 6], answer: "different",
    prompt: "一塊三角形拼板的邊長是 4 公分、5 公分、6 公分。它應該分到哪一組？",
    hints: ["看三個長度是否重複。", "先比 4 和 5，再比 6 和前兩個。", "每一個長度都只出現一次。"],
    explanation: "4、5、6 三個長度都不同，所以要分到三邊都不同長的一組。",
  },
];

export const TRIANGLE_CHOICES = Object.entries(triangleTypes);
export function triangleAnswerLabel(answer: TriangleType) {
  return triangleTypes[answer];
}

export const TRIANGLE_UNIT = {
  unitId: "g4-s1-math-triangle-draft-01",
  contentVersion: 1,
  questions,
  parseAnswer: (value: string) => Object.hasOwn(triangleTypes, value) ? value : null,
} satisfies UnitDefinition;
