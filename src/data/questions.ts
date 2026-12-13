/**
 * 題庫資料層（獨立管理，與判分、戰鬥與 UI 解耦）
 *
 * 聲明：
 * - 所有題幹、情境與解析皆為原創草稿，狀態標記為待審核（original_draft_pending_review）。
 * - 本題組僅為「同分母分數使用量與剩餘量」工程與教學流程示例，
 *   尚未完成康軒教材對照，亦不代表康軒四年級上學期第一單元。
 */

export interface FractionValue {
  numerator: number;
  denominator: number;
}

export interface QuestionOption {
  id: "A" | "B" | "C" | "D";
  value: FractionValue;
  label: string;
}

export interface FractionQuestion {
  id: string;
  reviewStatus: "original_draft_pending_review";
  curriculumAlignment: "not_aligned_demo_only";
  publisherTarget: "康軒（待核對）";
  conceptTag: "同分母分數使用量與剩餘量（原創示例）";
  /** 簡短學園情境題幹（真實文字） */
  prompt: string;
  /** 操作說明提示 */
  operationPrompt: string;
  /** 分母（魔力條總等分數） */
  denominator: number;
  /** 原本擁有的魔力分子 */
  startNumerator: number;
  /** 本次行動消耗的魔力分子 */
  usedNumerator: number;
  /** 正確剩餘量 */
  answer: FractionValue;
  /** 4 個選項（真實文字） */
  options: QuestionOption[];
  /** 分層支援：第 1 層操作引導 → 第 2 層觀念拆解 → 第 3 層算式示範 */
  hints: [string, string, string];
  /** 答對時的觀念回饋 */
  explanation: string;
}

export const DEMO_TUTORIAL_QUESTIONS: FractionQuestion[] = [
  {
    id: "orig-g4-demo-01",
    reviewStatus: "original_draft_pending_review",
    curriculumAlignment: "not_aligned_demo_only",
    publisherTarget: "康軒（待核對）",
    conceptTag: "同分母分數使用量與剩餘量（原創示例）",
    prompt:
      "羽毛筆魔力條分成 6 等分，原本有 5/6，發動本回合行動會消耗 2/6，還剩下多少魔力？",
    operationPrompt: "點選下方藍色「剩餘格」一格一格數數看，再選出剩餘的分數。",
    denominator: 6,
    startNumerator: 5,
    usedNumerator: 2,
    answer: { numerator: 3, denominator: 6 },
    options: [
      { id: "A", value: { numerator: 2, denominator: 6 }, label: "2/6" },
      { id: "B", value: { numerator: 3, denominator: 6 }, label: "3/6" },
      { id: "C", value: { numerator: 4, denominator: 6 }, label: "4/6" },
      { id: "D", value: { numerator: 3, denominator: 12 }, label: "3/12" },
    ],
    hints: [
      "操作引導：點一下上方藍色的「剩餘格」幫自己點數，黃色的是這次用掉的 2 格。",
      "觀念拆解：整條還是分成 6 等分，所以分母維持 6，只要用原本的 5 格減去用掉的 2 格。",
      "算式示範：分母保持 6，分子計算 5 − 2 = 3，因此剩餘的魔力是 3/6。",
    ],
    explanation:
      "答對了！同分母相減時分母維持 6，分子 5 − 2 = 3，剩下 3/6 魔力。",
  },
  {
    id: "orig-g4-demo-02",
    reviewStatus: "original_draft_pending_review",
    curriculumAlignment: "not_aligned_demo_only",
    publisherTarget: "康軒（待核對）",
    conceptTag: "同分母分數使用量與剩餘量（原創示例）",
    prompt:
      "星算護符條分成 8 等分，目前充飽 8/8，啟動行動消耗 3/8，還剩下多少魔力？",
    operationPrompt: "試著點數藍色剩餘格，確認 8 格用掉 3 格後還剩幾格。",
    denominator: 8,
    startNumerator: 8,
    usedNumerator: 3,
    answer: { numerator: 5, denominator: 8 },
    options: [
      { id: "A", value: { numerator: 5, denominator: 8 }, label: "5/8" },
      { id: "B", value: { numerator: 6, denominator: 8 }, label: "6/8" },
      { id: "C", value: { numerator: 3, denominator: 8 }, label: "3/8" },
      { id: "D", value: { numerator: 5, denominator: 16 }, label: "5/16" },
    ],
    hints: [
      "操作引導：整條 8/8 共有 8 格，黃色標記用掉 3 格，點點看剩下的藍色格有幾格。",
      "觀念拆解：每 1 格都是 1/8，分母不會變成 16，只要算 8 格減掉 3 格。",
      "算式示範：分母維持 8，分子 8 − 3 = 5，所以剩餘 5/8。",
    ],
    explanation: "很棒！8/8 減去 3/8，分母保持 8，剩下 5/8 魔力。",
  },
  {
    id: "orig-g4-demo-03",
    reviewStatus: "original_draft_pending_review",
    curriculumAlignment: "not_aligned_demo_only",
    publisherTarget: "康軒（待核對）",
    conceptTag: "同分母分數使用量與剩餘量（原創示例）",
    prompt:
      "浮島水晶槽分成 5 等分，現在有 4/5，本回合行動用掉 1/5，還剩下多少魔力？",
    operationPrompt: "先忽略最右邊原本就是空的灰色格，點數藍色剩餘格有幾格。",
    denominator: 5,
    startNumerator: 4,
    usedNumerator: 1,
    answer: { numerator: 3, denominator: 5 },
    options: [
      { id: "A", value: { numerator: 1, denominator: 5 }, label: "1/5" },
      { id: "B", value: { numerator: 2, denominator: 5 }, label: "2/5" },
      { id: "C", value: { numerator: 3, denominator: 5 }, label: "3/5" },
      { id: "D", value: { numerator: 5, denominator: 5 }, label: "5/5" },
    ],
    hints: [
      "操作引導：灰色格是原本就空的，黃色格是用掉的 1 格；數一數藍色格還有幾格。",
      "觀念拆解：總共有 5 等分，原本 4/5 減掉 1/5，分母維持 5，分子做 4 − 1。",
      "算式示範：4 − 1 = 3，分母還是 5，所以答案是 3/5。",
    ],
    explanation: "正確！原本 4/5 用掉 1/5 後，剩下 3/5 魔力。",
  },
  {
    id: "orig-g4-demo-04",
    reviewStatus: "original_draft_pending_review",
    curriculumAlignment: "not_aligned_demo_only",
    publisherTarget: "康軒（待核對）",
    conceptTag: "同分母分數使用量與剩餘量（原創示例）",
    prompt:
      "學園魔力瓶分成 10 等分，原本裝有 9/10，施展行動消耗 4/10，還剩下多少魔力？",
    operationPrompt: "點數藍色剩餘格，並注意同分母相減時分母保持 10。",
    denominator: 10,
    startNumerator: 9,
    usedNumerator: 4,
    answer: { numerator: 5, denominator: 10 },
    options: [
      { id: "A", value: { numerator: 4, denominator: 10 }, label: "4/10" },
      { id: "B", value: { numerator: 5, denominator: 10 }, label: "5/10" },
      { id: "C", value: { numerator: 6, denominator: 10 }, label: "6/10" },
      { id: "D", value: { numerator: 5, denominator: 20 }, label: "5/20" },
    ],
    hints: [
      "操作引導：一共分成 10 等分，從最左邊一格一格點數藍色剩餘格。",
      "觀念拆解：分母代表一瓶分成 10 份所以不會改變，只要計算分子 9 − 4。",
      "算式示範：9 − 4 = 5，分母維持 10，因此還剩下 5/10。",
    ],
    explanation: "太好了！9/10 消耗 4/10 後，剩下 5/10 魔力。",
  },
  {
    id: "orig-g4-demo-05",
    reviewStatus: "original_draft_pending_review",
    curriculumAlignment: "not_aligned_demo_only",
    publisherTarget: "康軒（待核對）",
    conceptTag: "同分母分數使用量與剩餘量（原創示例）",
    prompt:
      "光紋法杖條分成 7 等分，目前有 6/7，消耗 4/7 進行本回合行動，還剩下多少魔力？",
    operationPrompt: "點選藍色剩餘格確認格數，再選出正確的分數。",
    denominator: 7,
    startNumerator: 6,
    usedNumerator: 4,
    answer: { numerator: 2, denominator: 7 },
    options: [
      { id: "A", value: { numerator: 2, denominator: 7 }, label: "2/7" },
      { id: "B", value: { numerator: 3, denominator: 7 }, label: "3/7" },
      { id: "C", value: { numerator: 4, denominator: 7 }, label: "4/7" },
      { id: "D", value: { numerator: 2, denominator: 14 }, label: "2/14" },
    ],
    hints: [
      "操作引導：6 格裡面有 4 格變成黃色已消耗，點點看藍色格剩下幾格。",
      "觀念拆解：同分母 7 不變，分子 6 減去 4 就是剩下的格數。",
      "算式示範：6 − 4 = 2，所以剩下 2/7。",
    ],
    explanation: "完全正確！6/7 減去 4/7，剩下 2/7 魔力。",
  },
];

export function getQuestionByIndex(index: number): FractionQuestion {
  if (!Number.isSafeInteger(index) || index < 0)
    throw new Error("Invalid question index");
  const safeIndex = index % DEMO_TUTORIAL_QUESTIONS.length;
  return DEMO_TUTORIAL_QUESTIONS[safeIndex];
}
