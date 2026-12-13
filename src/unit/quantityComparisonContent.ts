import { COMPARISON_UNIT } from "./comparisonContent";
import type { UnitDefinition, UnitQuestion } from "./numeralSession";

interface QuantityComparisonQuestion extends UnitQuestion {
  pair: readonly [string, string];
}

const decimalQuestions: readonly QuantityComparisonQuestion[] = [
  {
    id: "orig-g4s1-decimal-compare-01", revision: 1, phase: "practice", pair: ["0.7", "0.68"], answer: ">",
    prompt: "甲、乙兩段彩帶有不同的長度。哪一段比較長？",
    hints: ["先對齊小數點。", "甲的十分位是 7，乙是 6。", "0.70 大於 0.68。"],
    explanation: "0.7 可寫成 0.70。從十分位開始，7 大於 6，所以甲比較長。",
  },
  {
    id: "orig-g4s1-decimal-compare-02", revision: 1, phase: "practice", pair: ["1.20", "1.2"], answer: "=",
    prompt: "兩張木片紀錄的小數位數不同。實際長度是否相同？",
    hints: ["先看個位，再看十分位。", "乙的百分位可寫 0。", "1.2 就是 1.20，所以兩段等長。"],
    explanation: "兩個數的個位、十分位相同。末尾補上一個 0 不改變數值。",
  },
  {
    id: "orig-g4s1-decimal-compare-03", revision: 1, phase: "transfer", pair: ["2.05", "2.5"], answer: "<",
    prompt: "兩條步道模型的長度都用公尺記錄。哪個關係正確？",
    hints: ["個位都一樣。", "十分位是 0 和 5。", "2.05 小於 2.50。"],
    explanation: "甲的十分位是 0，乙是 5，所以甲的長度較短。",
  },
  {
    id: "orig-g4s1-decimal-compare-04", revision: 1, phase: "transfer", pair: ["3.46", "3.41"], answer: ">",
    prompt: "兩組量了各自用掉的繩長。哪個關係正確？",
    hints: ["比較第一個不一樣的位。", "個位和十分位相同。", "甲的百分位是 6，乙是 1。"],
    explanation: "個位和十分位相同，百分位 6 大於 1，所以甲較長。",
  },
];

const fractionQuestions: readonly QuantityComparisonQuestion[] = [
  {
    id: "orig-g4s1-fraction-compare-01", revision: 1, phase: "practice", pair: ["3/8", "5/8"], answer: "<",
    prompt: "兩組用同樣長的繩子。甲用掉 3/8，乙用掉 5/8。比較用掉的長度。",
    hints: ["原本兩條繩子同樣長。", "兩個分數都是以八分之一為一份。", "3 份比 5 份少。"],
    explanation: "每份的長度一樣，比份數就能比較用量。3/8 小於 5/8。",
  },
  {
    id: "orig-g4s1-fraction-compare-02", revision: 1, phase: "practice", pair: ["7/4", "1:3/4"], answer: "=",
    prompt: "兩份紀錄用不同形式寫材料包數。比較兩組用了多少。",
    hints: ["用 4 個四分之一合成 1 包。", "7 個四分之一可分成 4 個加 3 個。", "7/4 等於 1 又 3/4。"],
    explanation: "甲的 7 個四分之一可合成 1 整包，剩 3 個四分之一，因此兩組同樣多。",
  },
  {
    id: "orig-g4s1-fraction-compare-03", revision: 1, phase: "transfer", pair: ["2:1/6", "11/6"], answer: ">",
    prompt: "甲用 2 又 1/6 捲紙。乙用 11/6 捲紙。每捲一開始都一樣長，哪一組用得較多？",
    hints: ["先用相同的單位分數比較。", "甲的 2 整捲等於 12 個六分之一。", "甲是 13 個六分之一，乙是 11 個六分之一。"],
    explanation: "甲是 13/6 捲，乙是 11/6 捲。同分母比較分子，甲較多。",
  },
  {
    id: "orig-g4s1-fraction-compare-04", revision: 1, phase: "transfer", pair: ["9/5", "2:1/5"], answer: "<",
    prompt: "比較兩間工作室用了多少公升。甲用 9/5 公升，乙用 2 又 1/5 公升。",
    hints: ["把兩個量都用五分之一公升來數。", "乙的 2 公升等於 10 個五分之一。", "甲 9 份，乙 11 份。"],
    explanation: "乙等於 11/5 公升。相同大小的份數，9 比 11 小，所以甲較少。",
  },
];

export const DECIMAL_COMPARE_UNIT = {
  unitId: "g4-s1-decimal-compare-draft-01", contentVersion: 1,
  questions: decimalQuestions, parseAnswer: COMPARISON_UNIT.parseAnswer,
} satisfies UnitDefinition;

export const FRACTION_COMPARE_UNIT = {
  unitId: "g4-s1-fraction-compare-draft-01", contentVersion: 1,
  questions: fractionQuestions, parseAnswer: COMPARISON_UNIT.parseAnswer,
} satisfies UnitDefinition;
