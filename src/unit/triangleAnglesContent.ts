import type { UnitDefinition, UnitQuestion } from "./numeralSession";

export const ANGLE_TYPES = {
  acute: "銳角三角形",
  right: "直角三角形",
  obtuse: "鈍角三角形",
} as const;

type AngleType = keyof typeof ANGLE_TYPES;
export type ThreeAngles = readonly [number, number, number];

interface TriangleAngleQuestion extends UnitQuestion {
  angles: ThreeAngles;
  answer: AngleType;
}

const questions: readonly TriangleAngleQuestion[] = [
  {
    id: "orig-g4s1-triangle-angles-01", revision: 1, phase: "practice",
    angles: [60, 60, 60], answer: "acute",
    prompt: "三角旗的三個角都比直角小。依角分類，它是哪一種三角形？",
    hints: ["找三個角中最大的角。", "這面旗的三個角都是 60°。", "三個角都小於 90°，屬於銳角三角形。"],
    explanation: "三個 60° 都是銳角。有三個銳角的三角形，叫銳角三角形。",
  },
  {
    id: "orig-g4s1-triangle-angles-02", revision: 1, phase: "practice",
    angles: [90, 45, 45], answer: "right",
    prompt: "這面三角旗有兩個 45°。依角分類時，哪一個角決定它的類型？請選類型。",
    hints: ["看看剩下的角。", "圖上的方形角記號代表 90°。", "只要有一個直角，就是直角三角形。"],
    explanation: "90° 的角決定它是直角三角形。圖中兩條直角邊也相等，這個圖形同時是等腰三角形。",
  },
  {
    id: "orig-g4s1-triangle-angles-03", revision: 1, phase: "practice",
    angles: [25, 125, 30], answer: "obtuse",
    prompt: "三個角裡有一個比 90° 大。它是哪一類三角形？",
    hints: ["比較三個角和 90°。", "125° 大於 90°，是鈍角。", "有一個鈍角的三角形是鈍角三角形。"],
    explanation: "圖裡的 125° 是鈍角。即使另外兩個角較小，三角形仍屬於鈍角三角形。",
  },
  {
    id: "orig-g4s1-triangle-angles-04", revision: 1, phase: "transfer",
    angles: [50, 65, 65], answer: "acute",
    prompt: "設計圖上寫著 50°、65°、65°。依角分類，應把這塊拼板放進哪個箱子？",
    hints: ["分類依據是角度。", "最大的 65° 也小於 90°。", "三個角都是銳角，分類為銳角三角形。"],
    explanation: "50°、65°、65° 都小於 90°，所以它是銳角三角形。",
  },
  {
    id: "orig-g4s1-triangle-angles-05", revision: 1, phase: "transfer",
    angles: [30, 60, 90], answer: "right",
    prompt: "另一塊拼板的角度依序是 30°、60°、90°。依角分類，它屬於哪個箱子？",
    hints: ["先查有沒有直角。", "90° 就是一個直角。", "有一個 90° 就分到直角三角形。"],
    explanation: "雖然 30° 和 60° 都是銳角，只要有 90°，這塊拼板就是直角三角形。",
  },
];

export const TRIANGLE_ANGLES_UNIT = {
  unitId: "g4-s1-triangle-angles-draft-01", contentVersion: 1, questions,
  parseAnswer: (value: string) => Object.hasOwn(ANGLE_TYPES, value) ? value : null,
} satisfies UnitDefinition;
