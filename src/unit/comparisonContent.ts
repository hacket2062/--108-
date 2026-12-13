import type { UnitDefinition, UnitQuestion } from "./numeralSession";

export const RELATIONS = [
  { value: "<", symbol: "＜", label: "甲小於乙" },
  { value: "=", symbol: "＝", label: "甲等於乙" },
  { value: ">", symbol: "＞", label: "甲大於乙" },
] as const;

type Relation = typeof RELATIONS[number]["value"];

interface ComparisonQuestion extends UnitQuestion {
  pair: readonly [number, number];
  answer: Relation;
}

const questions: readonly ComparisonQuestion[] = [
  {
    id: "orig-g4s1-u01-compare-01",
    revision: 1,
    phase: "practice",
    pair: [985400, 1023000],
    prompt: "浮島的甲塔和乙塔記錄了兩個數量。用位值表選出甲、乙的大小關係。",
    answer: "<",
    hints: [
      "先數一數甲和乙各有幾位數。",
      "甲最高到十萬位，乙最高到百萬位。",
      "甲是 6 位數，乙是 7 位數，所以甲小於乙。",
    ],
    explanation: "甲是 6 位數，乙是 7 位數。這兩個正整數中，位數較多的乙比較大。",
  },
  {
    id: "orig-g4s1-u01-compare-02",
    revision: 1,
    phase: "practice",
    pair: [2040500, 2004500],
    prompt: "這次甲和乙的位數相同。從最高位往右比，選出兩數的大小關係。",
    answer: ">",
    hints: [
      "從百萬位開始。相同就往右一位繼續比。",
      "甲和乙的百萬位都是 2，十萬位都是 0。接下來看萬位。",
      "萬位是第一個不同的位，甲是 4、乙是 0，所以甲大於乙。",
    ],
    explanation: "百萬位和十萬位都相同。到了萬位，甲的 4 比乙的 0 大，所以甲大於乙。",
  },
  {
    id: "orig-g4s1-u01-compare-03",
    revision: 1,
    phase: "practice",
    pair: [7040200, 7040200],
    prompt: "甲、乙來自同一筆紀錄的兩份副本。逐位核對，選出兩數的大小關係。",
    answer: "=",
    hints: [
      "先看甲和乙的位數是否相同。",
      "兩個數都是 7 位數。從最高位開始，看看有沒有一位不同。",
      "兩數每一位都相同，所以甲等於乙。",
    ],
    explanation: "兩數位數相同，每一位的數字也都相同，所以甲等於乙。",
  },
  {
    id: "orig-g4s1-u01-compare-04",
    revision: 1,
    phase: "transfer",
    pair: [10402000, 9870000],
    prompt: "在兩份城市圖書館的模擬報表中，甲、乙各記錄了一個借閱總次數。選出兩數的大小關係。",
    answer: ">",
    hints: [
      "先從最高位看起。",
      "甲有 8 位數。乙有 7 位數。",
      "甲是 8 位數，乙是 7 位數，所以甲大於乙。",
    ],
    explanation: "甲的最高位是千萬位，乙的最高位是百萬位，所以甲大於乙。",
  },
  {
    id: "orig-g4s1-u01-compare-05",
    revision: 1,
    phase: "transfer",
    pair: [32607900, 32610000],
    prompt: "甲、乙代表兩座中心的模擬回收總量，單位都是公克。選出兩數的大小關係。",
    answer: "<",
    hints: [
      "位數相同時，從左到右看第一個不同的位。",
      "千萬位、百萬位和十萬位都相同，接下來比較萬位。",
      "萬位上甲是 0，乙是 1，所以甲小於乙。",
    ],
    explanation: "從最高位起比較，前三位都相同。萬位上甲是 0、乙是 1，所以甲小於乙。",
  },
];

export const COMPARISON_UNIT = {
  unitId: "g4-s1-math-compare-draft-01",
  contentVersion: 1,
  questions,
  parseAnswer: (value: string) => RELATIONS.some(relation => relation.value === value) ? value : null,
} satisfies UnitDefinition;
