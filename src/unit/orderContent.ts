import { parseNumeral, type UnitDefinition, type UnitQuestion, type WrittenOperation } from "./numeralSession";

interface OrderQuestion extends UnitQuestion {
  expression: string;
  first: { operation: WrittenOperation; operands: readonly [number, number]; reason: string };
}

const questions: readonly OrderQuestion[] = [
  {
    id: "orig-g4s1-math-order-01", revision: 1, phase: "practice",
    expression: "78 ＋ 36 － 24", answer: "90",
    prompt: "書箱原有 78 本書，放入 36 本後借出 24 本。書箱現在有幾本書？",
    first: { operation: "+", operands: [78, 36], reason: "只有加和減，照題意從左往右，先算 78 加 36。" },
    hints: ["先算放進 36 本之後有多少。", "78 加 36 等於 114。", "再從 114 減 24，得 90。"],
    explanation: "先算 78 ＋ 36 得 114，再算 114 － 24 得 90。書箱現在有 90 本書。",
  },
  {
    id: "orig-g4s1-math-order-02", revision: 1, phase: "practice",
    expression: "96 ÷ 4 × 3", answer: "72",
    prompt: "把 96 張卡片平均分成 4 盒。拿走其中 3 盒，共拿走幾張卡片？",
    first: { operation: "÷", operands: [96, 4], reason: "從左往右，先用 96 除以 4，找出每盒有幾張。" },
    hints: ["先求一盒的張數。", "96 除以 4 等於 24。", "3 盒就是 24 乘以 3，共 72 張。"],
    explanation: "每盒有 96 ÷ 4 ＝ 24 張，三盒有 24 × 3 ＝ 72 張。",
  },
  {
    id: "orig-g4s1-math-order-03", revision: 1, phase: "practice",
    expression: "32 － 6 × 4", answer: "8",
    prompt: "工作桌有 32 個木片，4 位同學每人領 6 個。桌上剩下幾個？",
    first: { operation: "×", operands: [6, 4], reason: "先乘除後加減。先用 6 乘以 4，求出共領了多少。" },
    hints: ["先算 4 位同學領走的總量。", "6 乘以 4 等於 24。", "32 減 24 剩下 8。"],
    explanation: "先算 6 × 4 得 24，再算 32 － 24 得 8。桌上剩下 8 個木片。",
  },
  {
    id: "orig-g4s1-math-order-04", revision: 1, phase: "transfer",
    expression: "（42 － 18）÷ 6", answer: "4",
    prompt: "42 包種子中有 18 包保留展覽，其餘平均分到 6 桌。每桌分到幾包？",
    first: { operation: "-", operands: [42, 18], reason: "括號裡是先求可以分配的數量。" },
    hints: ["先算能分配的種子數。", "42 減 18 等於 24。", "24 除以 6 是 4。"],
    explanation: "括號內 42 － 18 得 24，再算 24 ÷ 6。每桌 4 包。",
  },
  {
    id: "orig-g4s1-math-order-05", revision: 1, phase: "transfer",
    expression: "5 ×（18 － 6）＋ 8", answer: "68",
    prompt: "5 個箱子原本各有 18 張標籤，每箱都取出 6 張。把箱裡剩下的標籤和桌上另放的 8 張合起來，一共有幾張？",
    first: { operation: "-", operands: [18, 6], reason: "先在括號中求每箱剩下的張數。" },
    hints: ["先算一箱剩下幾張。", "一箱剩 12 張，5 箱共 60 張。", "再加上桌面另外的 8 張。"],
    explanation: "先算 18 － 6 得 12，再算 5 × 12 得 60，最後加 8，共 68 張。",
  },
];

export const ORDER_UNIT = {
  unitId: "g4-s1-math-order-draft-01", contentVersion: 1, questions, parseAnswer: parseNumeral,
} satisfies UnitDefinition;
