import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";

export type ChartData = {
  kind: "bar" | "line";
  title: string;
  unit: string;
  rows: readonly { label: string; value: number }[];
  interval: number;
};

interface ChartQuestion extends UnitQuestion {
  chart: ChartData;
}

const lending = {
  kind: "bar", title: "週末展覽借閱紀錄", unit: "本", interval: 4,
  rows: [{ label: "故事", value: 12 }, { label: "自然", value: 16 }, { label: "藝術", value: 8 }],
} as const;
const temperature = {
  kind: "line", title: "觀測站四次氣溫", unit: "°C", interval: 5,
  rows: [{ label: "八時", value: 15 }, { label: "十時", value: 20 }, { label: "十二時", value: 25 }, { label: "十四時", value: 20 }],
} as const;
const workshop = {
  kind: "bar", title: "展館手作活動人數", unit: "人", interval: 5,
  rows: [{ label: "紙花", value: 10 }, { label: "拼貼", value: 20 }, { label: "印章", value: 15 }],
} as const;
const visitors = {
  kind: "line", title: "學園四天的參觀人數", unit: "人", interval: 10,
  rows: [{ label: "週一", value: 20 }, { label: "週二", value: 30 }, { label: "週三", value: 60 }, { label: "週四", value: 40 }],
} as const;

const questions: readonly ChartQuestion[] = [
  {
    id: "orig-g4s1-math-chart-01", revision: 1, phase: "practice", chart: lending,
    prompt: "自然類書籍借出了幾本？", answer: "16",
    hints: ["找標著「自然」的長條。", "從長條末端對照刻度。", "每格是 4 本，長條有 4 格。"],
    explanation: "「自然」的長條到 16。每格 4 本，共 4 格。",
  },
  {
    id: "orig-g4s1-math-chart-02", revision: 1, phase: "practice", chart: lending,
    prompt: "自然類比藝術類多借出幾本？", answer: "8",
    hints: ["分別讀兩條長度。", "自然 16 本，藝術 8 本。", "16 減 8，或用兩格乘以 4。"],
    explanation: "兩類長條相差兩個間距，每個間距是 4 本，差 8 本。",
  },
  {
    id: "orig-g4s1-math-chart-03", revision: 1, phase: "practice", chart: temperature,
    prompt: "從八時到十二時，量到的氣溫升高了幾度？", answer: "10",
    hints: ["找八時與十二時的兩個資料點。", "兩點分別是 15°C 和 25°C。", "25 減 15 得 10。"],
    explanation: "從 15°C 上升到 25°C，相差 10°C。",
  },
  {
    id: "orig-g4s1-math-chart-04", revision: 1, phase: "transfer", chart: workshop,
    prompt: "拼貼和印章的報名人數合計有幾人？", answer: "35",
    hints: ["選「拼貼」和「印章」兩項。", "把兩條的讀值相加。", "20 加 15 得 35。"],
    explanation: "拼貼 20 人，印章 15 人，合計 35 人。",
  },
  {
    id: "orig-g4s1-math-chart-05", revision: 1, phase: "transfer", chart: visitors,
    prompt: "週四比週三少了幾位參觀者？", answer: "20",
    hints: ["看週三、週四的資料點。", "週三有 60 人，週四有 40 人。", "60 減 40，或用兩個間距乘以 10。"],
    explanation: "週三到週四下降兩個間距，每個間距為 10 人，共少 20 人。",
  },
];

export const CHART_UNIT = {
  unitId: "g4-s1-math-chart-draft-01", contentVersion: 1, questions, parseAnswer: parseNumeral,
} satisfies UnitDefinition;
