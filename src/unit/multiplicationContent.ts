import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

interface MultiplicationQuestion extends UnitQuestion {
  factors: readonly [number, number];
}

const questions: readonly MultiplicationQuestion[] = [
  {
    id: "orig-g4s1-math-multiply-01", revision: 1, phase: "practice",
    factors: [248, 23], answer: "5704",
    prompt: "星庫有 23 盒星塵，每盒 248 顆。把 23 拆成十位和個位，算出共有多少顆。",
    hints: [
      "23 表示 2 個十和 3 個一，也就是 20 ＋ 3。",
      "乘以個位得 248 × 3 ＝ 744。乘以十位代表的數得 248 × 20 ＝ 4,960。",
      "把兩個部分積相加，744 ＋ 4,960 ＝ 5,704。",
    ],
    explanation: "每盒 248 顆。3 盒有 744 顆，20 盒有 4,960 顆。合計 5,704 顆。",
  },
  {
    id: "orig-g4s1-math-multiply-02", revision: 1, phase: "practice",
    factors: [306, 40], answer: "12240",
    prompt: "倉庫有 40 箱材料，每箱 306 件。算出材料總件數。",
    hints: [
      "40 裡有 4 個十，個位是 0。",
      "先算 306 × 4 ＝ 1,224。乘以 40 時，是 1,224 個十。",
      "把 1,224 乘以 10，得到 12,240。個位那一部分的積是 0。",
    ],
    explanation: "40 箱等於四組，每組十箱。306 × 40 ＝ 306 × 4 × 10 ＝ 12,240。",
  },
  {
    id: "orig-g4s1-math-multiply-03", revision: 1, phase: "practice",
    factors: [712, 32], answer: "22784",
    prompt: "星庫備有 32 份圖冊，每份 712 頁。利用位值分組算出全部頁數。",
    hints: [
      "32 可以拆成 30 ＋ 2。",
      "712 × 2 ＝ 1,424，712 × 30 ＝ 21,360。",
      "合併 2 份和 30 份，1,424 ＋ 21,360 ＝ 22,784。",
    ],
    explanation: "分成 2 份和 30 份分別計算，再把兩組頁數相加，得到 22,784 頁。",
  },
  {
    id: "orig-g4s1-math-multiply-04", revision: 1, phase: "transfer",
    factors: [125, 36], answer: "4500",
    prompt: "校園活動收到 36 包貼紙，每包有 125 張。全部共有多少張貼紙？",
    hints: [
      "各包的數量一樣，可以用乘法。",
      "36 包可以分成 30 包和 6 包，共有 3,750 張和 750 張。",
      "3,750 ＋ 750 ＝ 4,500，所以共有 4,500 張。",
    ],
    explanation: "125 × 36 是 36 個 125。30 個是 3,750，6 個是 750，兩部分相加得 4,500。",
  },
  {
    id: "orig-g4s1-math-multiply-05", revision: 1, phase: "transfer",
    factors: [408, 27], answer: "11016",
    prompt: "圖書館將資料放進 27 個檔案夾，每個檔案夾放了 408 張資料。27 個檔案夾共放了多少張？",
    hints: [
      "先確認每個檔案夾的張數和檔案夾數量。",
      "408 × 7 ＝ 2,856，408 × 20 ＝ 8,160。",
      "兩個部分積相加，2,856 ＋ 8,160 ＝ 11,016 張。",
    ],
    explanation: "把 27 拆成 20 ＋ 7。合併 20 份的 8,160 張和 7 份的 2,856 張，共有 11,016 張。",
  },
];

export const MULTIPLICATION_UNIT = {
  unitId: "g4-s1-math-multiply-draft-01",
  contentVersion: 1,
  writtenCalculation: true,
  questions,
  parseAnswer: parseNumeral,
} satisfies UnitDefinition;
