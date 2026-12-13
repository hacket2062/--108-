import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

export interface AngleQuestion extends UnitQuestion {
  baseline: "left" | "right";
}

const questions: readonly AngleQuestion[] = [
  {
    id: "orig-g4s1-math-angle-01", revision: 1, phase: "practice",
    baseline: "right", answer: "60",
    prompt: "觀測儀的基準線朝右。從右邊的 0° 開始，讀出藍線張開的角度。",
    hints: [
      "量角器的中心點和兩條線的交點要對齊。",
      "先找和黑色基準線同一邊的 0°。這題從右邊開始。",
      "藍線落在從右往左數的 60°，所以角是 60 度。",
    ],
    explanation: "黑線朝右，所以使用右邊從 0° 開始的刻度。藍線通過 60°，而且這個角小於直角。",
  },
  {
    id: "orig-g4s1-math-angle-02", revision: 1, phase: "practice",
    baseline: "left", answer: "120",
    prompt: "觀測儀轉向另一邊。從基準線所在的一側開始，量出藍線與基準線的夾角。",
    hints: [
      "黑線朝左，先找到左邊的 0°。",
      "藍線經過 90° 之後又多了三格，每格是 10°。",
      "90 ＋ 30 ＝ 120，正確的讀數是 120°。",
    ],
    explanation: "這次以左邊的 0° 開始。藍線的位置代表 120°。同一位置的另一圈刻度顯示 60°，要依基準線方向選用刻度。",
  },
  {
    id: "orig-g4s1-math-angle-03", revision: 1, phase: "practice",
    baseline: "right", answer: "90",
    prompt: "觀測儀要確認一個直角。看圖讀出黑線和藍線形成的角度。",
    hints: [
      "看藍線是否正好落在量角器的最上方。",
      "由右邊的 0° 走到半圓中間，剛好轉了四分之一圈。",
      "四分之一圈是 90°，也就是一個直角。",
    ],
    explanation: "藍線與黑線互相垂直，所以是直角。量角器頂端的讀數是 90°。",
  },
  {
    id: "orig-g4s1-math-angle-04", revision: 1, phase: "transfer",
    baseline: "left", answer: "40",
    prompt: "探測器從黑線轉到藍線，畫面這兩條線的夾角是多少度？",
    hints: [
      "先找和黑線同方向的 0°。",
      "從左邊的 0° 起算，藍線比 30° 再多 1 格。",
      "每格 10°。從 30° 多 10°，角度是 40°。",
    ],
    explanation: "從左端的 0° 開始讀，藍線在 30° 再多一格，因此夾角是 40°。",
  },
  {
    id: "orig-g4s1-math-angle-05", revision: 1, phase: "transfer",
    baseline: "right", answer: "130",
    prompt: "星庫的轉盤調到新方向。量出黑線和藍線形成的角度。",
    hints: [
      "以黑線指向的一端作 0° 起點。",
      "從右端 0° 起算，藍線比 120° 多一格。",
      "120° 加上 10°，得到 130°。",
    ],
    explanation: "黑線朝右，用右端 0° 起算。藍線在 120° 再多一格的位置，所以是 130°。",
  },
];

export const ANGLE_UNIT = {
  unitId: "g4-s1-math-angle-draft-01",
  contentVersion: 1,
  questions,
  parseAnswer(value: string) {
    const degrees = parseNumeral(value);
    return degrees !== null && Number(degrees) <= 180 ? degrees : null;
  },
} satisfies UnitDefinition;
