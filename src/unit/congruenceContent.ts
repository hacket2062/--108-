import type { UnitDefinition, UnitQuestion } from "./numeralSession";

export const CONGRUENCE_ANSWERS = { congruent: "全等，可以完全疊合", different: "有大小不同的地方" } as const;
type CongruenceAnswer = keyof typeof CONGRUENCE_ANSWERS;
interface CongruenceQuestion extends UnitQuestion {
  answer: CongruenceAnswer;
  pieceScale: number;
}

const questions: readonly CongruenceQuestion[] = [
  {
    id: "orig-g4s1-congruence-01", revision: 1, phase: "practice", pieceScale: 1, answer: "congruent",
    prompt: "同樣的模板剪了兩張三角紙片。乙被轉過方向。移動和轉回後，兩張能完全疊合嗎？",
    hints: ["按「試著疊合」讓甲、乙朝相同方向。", "看看三個頂點和三條邊是否對得上。", "兩張完全重合，所以全等。"],
    explanation: "旋轉和移動沒有改變形狀或大小。三個頂點和每一條對應邊完全疊合，兩張全等。",
  },
  {
    id: "orig-g4s1-congruence-02", revision: 1, phase: "practice", pieceScale: 0.75, answer: "different",
    prompt: "甲和乙看起來有相同形狀。把乙轉回並移到甲的位置，兩張能完全疊合嗎？",
    hints: ["把它們的一個頂點和方向對齊。", "其他頂點仍有距離。", "形狀相似，大小不同，所以不能完全疊合。"],
    explanation: "對齊一個頂點和方向後，乙的邊仍比較短。兩張紙片沒有完全疊在一起。",
  },
  {
    id: "orig-g4s1-congruence-03", revision: 1, phase: "transfer", pieceScale: 1, answer: "congruent",
    prompt: "兩塊展板拼片移動後，三個頂點逐一重合，三條邊也完全重合。它們的關係是什麼？",
    hints: ["判斷重合的是一部分還是全部。", "三個頂點和三條邊都重合。", "能完全疊合的圖形全等。"],
    explanation: "題目說三個頂點與三條邊都完全重合，這兩個三角形全等。",
  },
  {
    id: "orig-g4s1-congruence-04", revision: 1, phase: "transfer", pieceScale: 0.6, answer: "different",
    prompt: "兩張三角旗有一樣的外形。最大的對應邊，甲量到 10 公分，乙量到 6 公分。它們能完全疊合嗎？",
    hints: ["全等要求形狀和大小都一樣。", "最大的兩條對應邊長度不同。", "轉動或移動紙片都不會改變邊長。"],
    explanation: "甲的對應邊長 10 公分，乙長 6 公分。能完全疊合的對應邊必須等長，因此這兩張不全等。",
  },
];

export const CONGRUENCE_UNIT = {
  unitId: "g4-s1-congruence-draft-01", contentVersion: 1, questions,
  parseAnswer: (value: string) => Object.hasOwn(CONGRUENCE_ANSWERS, value) ? value : null,
} satisfies UnitDefinition;
