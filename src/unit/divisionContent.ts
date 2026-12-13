import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

interface DivisionQuestion extends UnitQuestion {
  operands: readonly [number, number];
}

const questions: readonly DivisionQuestion[] = [
  {
    id: "orig-g4s1-math-divide-01", revision: 1, phase: "practice",
    operands: [384, 12], answer: "32:0",
    prompt: "把 384 顆星塵平均分給 12 組。每組得到幾顆？還剩幾顆？",
    hints: [
      "從左邊開始。38 裡面有幾個 12？第一個商要寫在十位。",
      "先給 12 組各 30 顆，用掉 360 顆。剩下的 24 顆，每組還能再分到 2 顆。",
      "30 加 2 得 32，剛好分完。商填 32，餘數填 0。",
    ],
    explanation: "12 × 32 ＝ 384。每組得到 32 顆，沒有剩下。",
  },
  {
    id: "orig-g4s1-math-divide-02", revision: 1, phase: "practice",
    operands: [575, 24], answer: "23:23",
    prompt: "星庫有 575 張卡片，每 24 張裝成一盒。可以裝滿幾盒？還剩幾張？",
    hints: [
      "先估計 575 大約可以裝多少盒，再檢查會不會超過。",
      "24 × 23 ＝ 552。再加 24 就會變成 576，超過 575。",
      "575 減 552 等於 23。商填 23，餘數也填 23。",
    ],
    explanation: "24 × 23 ＋ 23 ＝ 575。剩下的 23 張少於 24 張，所以裝不滿下一盒。",
  },
  {
    id: "orig-g4s1-math-divide-03", revision: 1, phase: "practice",
    operands: [620, 31], answer: "20:0",
    prompt: "有 620 張入場卡，每班領 31 張。一共能給幾班？還剩幾張？",
    hints: [
      "先比 62 和 31。62 可以分成幾個 31？",
      "31 × 2 ＝ 62，所以 31 × 20 ＝ 620。商的十位是 2。",
      "商的個位要用 0 佔位。31 × 20 ＝ 620，商是 20，餘數是 0。",
    ],
    explanation: "31 × 20 ＝ 620。商是 20，個位的 0 表示沒有再加一班，餘數為 0。",
  },
  {
    id: "orig-g4s1-math-divide-04", revision: 1, phase: "transfer",
    operands: [845, 32], answer: "26:13",
    prompt: "美術教室有 845 張色紙。每 32 張裝成一包，可以裝滿幾包？還剩幾張？",
    hints: [
      "包數取決於 845 裡面有幾個 32。",
      "32 × 26 ＝ 832。下一個整包會讓總張數超過 845。",
      "845 － 832 ＝ 13。可以裝滿 26 包，還剩 13 張。",
    ],
    explanation: "32 × 26 ＋ 13 ＝ 845。餘下的 13 張不足 32 張，因此可裝滿 26 包。",
  },
  {
    id: "orig-g4s1-math-divide-05", revision: 1, phase: "transfer",
    operands: [936, 24], answer: "39:0",
    prompt: "圖書館要把 936 張借閱卡平均放進 24 個收納盒。每盒可放幾張？還剩幾張？",
    hints: [
      "把總張數除以收納盒的數量。",
      "24 × 40 ＝ 960。936 比 960 少了幾組 24？",
      "960 減去一組 24 就是 936。每盒 39 張，剛好分完。",
    ],
    explanation: "24 × 39 ＝ 936。每個收納盒分到 39 張，餘數是 0。",
  },
];

export function divisionDraftParts(value: string): readonly [string, string] {
  const [quotient = "", remainder = ""] = value.split(":");
  return [quotient, remainder];
}

export function divisionDraft(quotient: string, remainder: string) {
  return quotient.replaceAll(":", "：") + ":" + remainder.replaceAll(":", "：");
}

function parseDivisionAnswer(value: string): string | null {
  const parts = value.split(":");
  if (parts.length !== 2) return null;
  const quotient = parseNumeral(parts[0]);
  const remainder = parseNumeral(parts[1]);
  if (quotient === null || remainder === null) return null;
  return quotient + ":" + remainder;
}

export const DIVISION_UNIT = {
  unitId: "g4-s1-math-divide-draft-01",
  contentVersion: 1,
  writtenCalculation: true,
  questions,
  parseAnswer: parseDivisionAnswer,
} satisfies UnitDefinition;
