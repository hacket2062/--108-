import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

export type DistanceGuide = { kilometers: number; remainingMeters?: number | "unknown" };

interface DistanceQuestion extends UnitQuestion {
  guide?: DistanceGuide;
}

const questions: readonly DistanceQuestion[] = [
  {
    id: "orig-g4s1-math-distance-01", revision: 1, phase: "practice", guide: { kilometers: 3 },
    prompt: "從學園到觀測站的步道長 3 公里。把每段換成公尺，一共是多少公尺？",
    answer: "3000",
    hints: [
      "1 公里等於 1,000 公尺。",
      "把 3 公里分成三段，每段都是 1,000 公尺。",
      "三個 1,000 加起來是 3,000 公尺。",
    ],
    explanation: "1 公里等於 1,000 公尺，所以 3 公里等於 3 個 1,000 公尺。",
  },
  {
    id: "orig-g4s1-math-distance-02", revision: 1, phase: "practice", guide: { kilometers: 2, remainingMeters: 350 },
    prompt: "巡查員走了 2 公里又 350 公尺。在公尺紀錄上，要填多少公尺？",
    answer: "2350",
    hints: [
      "先處理整公里的部分。350 已經是公尺。",
      "2 公里換成 2,000 公尺。",
      "2,000 加 350 得 2,350 公尺。",
    ],
    explanation: "前兩段各是 1,000 公尺，再加上最後一段 350 公尺，總共是 2,350 公尺。",
  },
  {
    id: "orig-g4s1-math-distance-03", revision: 1, phase: "practice", guide: { kilometers: 4, remainingMeters: "unknown" },
    prompt: "一條步道全長 4,600 公尺。小隊已走 4 公里，還要走多少公尺？",
    answer: "600",
    hints: [
      "全長用公尺表示。先把已走的 4 公里也換成公尺。",
      "4 公里是 4,000 公尺。要求剩下的距離，要用全長減掉已走的部分。",
      "4,600 減 4,000 等於 600 公尺。",
    ],
    explanation: "已走的 4 公里等於 4,000 公尺。把這段距離從全長扣掉，剩下 600 公尺。",
  },
  {
    id: "orig-g4s1-math-distance-04", revision: 1, phase: "transfer",
    prompt: "甲路線長 2 公里又 80 公尺。乙路線長 1,980 公尺。甲路線比乙路線長多少公尺？",
    answer: "100",
    hints: [
      "沒有相同單位，先把甲路線的整公里換成公尺。",
      "甲路線是 2,000 加 80，也就是 2,080 公尺。",
      "2,080 減 1,980 等於 100 公尺。",
    ],
    explanation: "甲有 2,080 公尺，乙有 1,980 公尺。兩個數量用同樣單位表示後相減，相差 100 公尺。",
  },
  {
    id: "orig-g4s1-math-distance-05", revision: 1, phase: "transfer",
    prompt: "從學園到廣場是 1 公里又 650 公尺，從廣場到展館是 1,750 公尺。兩段合起來有多少公尺？",
    answer: "3400",
    hints: [
      "兩段的單位要相同，才能合計。",
      "先把第一段換成 1,650 公尺。",
      "1,650 加 1,750 得 3,400 公尺。",
    ],
    explanation: "第一段是 1,650 公尺。加上第二段 1,750 公尺，總長是 3,400 公尺。",
  },
];

export const DISTANCE_UNIT = {
  unitId: "g4-s1-math-distance-draft-01",
  contentVersion: 1,
  questions,
  parseAnswer: parseNumeral,
} satisfies UnitDefinition;
