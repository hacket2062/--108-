import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

export interface ArithmeticQuestion extends UnitQuestion {
  operands: readonly [number, number];
  operation: "+" | "-";
}

const questions: readonly ArithmeticQuestion[] = [
  {
    id: "orig-g4s1-math-calc-01", revision: 1, phase: "practice",
    operands: [6783450, 2218780], operation: "+", answer: "9002230",
    prompt: "兩批星塵要合到同一個倉庫。用位值表算出星塵的總數。",
    hints: [
      "先把兩個個級的數相加。滿 10,000 時，萬級要多 1。",
      "3,450 ＋ 8,780 ＝ 12,230。個級留下 2,230，進 1 到萬級。",
      "萬級 678 ＋ 221 ＋ 1 ＝ 900，接上個級 2230，總數是 9,002,230。",
    ],
    explanation: "個級相加得 12,230，留下 2,230 並進 1 個萬。萬級變成 900，合起來是 9,002,230。",
  },
  {
    id: "orig-g4s1-math-calc-02", revision: 1, phase: "practice",
    operands: [30000020, 9550070], operation: "-", answer: "20449950",
    prompt: "星庫從庫存撥出一批星塵。用位值表算出剩下的數量。",
    hints: [
      "先比個級的 0020 和 0070。上面的數不夠減時，往萬級借。",
      "借 1 個萬後，個級是 10,020 － 70 ＝ 9,950。",
      "萬級剩 2,999 － 955 ＝ 2,044，接上個級 9950，結果是 20,449,950。",
    ],
    explanation: "個級借 1 個萬後剩下 9,950。萬級借出 1 後再減 955，留下 2,044 個萬。兩級合起來是 20,449,950。",
  },
  {
    id: "orig-g4s1-math-calc-03", revision: 1, phase: "practice",
    operands: [11406080, 11406080], operation: "-", answer: "0",
    prompt: "庫存的星塵全數移出倉庫。算出倉庫還剩多少。",
    hints: [
      "比一比上下兩筆紀錄是否相同。",
      "個級減個級是 0；萬級減萬級也是 0。",
      "相同的數相減，結果是 0。直接輸入 0。",
    ],
    explanation: "原有和移出的數量相同。這兩個數相減等於 0。",
  },
  {
    id: "orig-g4s1-math-calc-04", revision: 1, phase: "transfer",
    operands: [18704625, 7508916], operation: "+", answer: "26213541",
    prompt: "圖書館的模擬報表上，前半年有 18,704,625 次借閱，後半年有 7,508,916 次。全年共有多少次借閱？",
    hints: [
      "全年總量要把兩段時間的借閱次數合在一起。",
      "個級的 4,625 加上 8,916 得 13,541。記得進 1 個萬。",
      "萬級 1,870 ＋ 750 ＋ 1 ＝ 2,621。加上個級 3,541，總數是 26,213,541。",
    ],
    explanation: "把前、後半年的數量相加。個級進 1 個萬後，萬級是 2,621，個級是 3,541。",
  },
  {
    id: "orig-g4s1-math-calc-05", revision: 1, phase: "transfer",
    operands: [24001200, 6845950], operation: "-", answer: "17155250",
    prompt: "倉庫的模擬報表上，原有 24,001,200 張紙，已撥出 6,845,950 張。倉庫還剩多少張？",
    hints: [
      "從原有的數量扣掉已撥出的數量。",
      "個級的 1,200 不夠減 5,950，借 1 個萬後，用 11,200 減 5,950。",
      "萬級 2,399 － 684 ＝ 1,715，個級得到 5,250。剩下 17,155,250 張。",
    ],
    explanation: "個級向萬級借 1，算得 5,250。萬級借出 1 後剩 2,399，扣掉 684，得到 1,715 個萬。",
  },
  {
    id: "orig-g4s1-math-calc-06", revision: 1, phase: "transfer",
    operands: [12500375, 8995250], operation: "-", answer: "3505125",
    prompt: "城市資料庫的模擬報表顯示，甲站存了 12,500,375 筆紀錄，乙站存了 8,995,250 筆。甲站比乙站多幾筆？",
    hints: [
      "要求多出的數量，從較大的紀錄數減去較小的紀錄數。",
      "個級的 375 不夠減 5,250，借 1 個萬後，用 10,375 減 5,250。",
      "萬級 1,249 － 899 ＝ 350，個級得到 5,125，相差 3,505,125 筆。",
    ],
    explanation: "要求兩站的差，用甲站數量減去乙站數量。個級借 1 個萬得到 5,125，萬級算得 350。",
  },
];

export const ARITHMETIC_UNIT = {
  unitId: "g4-s1-math-calc-draft-01",
  contentVersion: 1,
  writtenCalculation: true,
  questions,
  parseAnswer: parseNumeral,
} satisfies UnitDefinition;
