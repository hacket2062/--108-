import { parseNumeral, type UnitDefinition, type UnitQuestion } from "./numeralSession";
import type { ChartData } from "./chartContent";

interface BuildChartQuestion extends UnitQuestion {
  chart: ChartData;
  upperBound: number;
}

const questions: readonly BuildChartQuestion[] = [
  {
    id: "orig-g4s1-build-chart-01", revision: 1, phase: "practice",
    upperBound: 8, answer: "4:6:2",
    chart: {
      kind: "bar", title: "書籤製作紀錄", unit: "張", interval: 2,
      rows: [{ label: "星星", value: 4 }, { label: "葉片", value: 6 }, { label: "彩虹", value: 2 }],
    },
    prompt: "依資料表畫出三種書籤的長條。每格代表 2 張。",
    hints: ["先把項目名稱和資料表對起來。", "4 張要用兩格，6 張用三格。", "星星 4 張、葉片 6 張、彩虹 2 張。"],
    explanation: "三條的頂端依序對到 4、6、2。每格 2 張，所以分別有兩格、三格和一格。",
  },
  {
    id: "orig-g4s1-build-chart-02", revision: 1, phase: "practice",
    upperBound: 20, answer: "15:0:10",
    chart: {
      kind: "bar", title: "活動展板報名", unit: "人", interval: 5,
      rows: [{ label: "折紙", value: 15 }, { label: "剪貼", value: 0 }, { label: "積木", value: 10 }],
    },
    prompt: "依資料表完成報名長條圖。想一想，沒有報名的人數該怎麼畫。",
    hints: ["每格代表 5 人。", "0 人仍保留項目標籤，長條留在零的位置。", "折紙三格、剪貼零格、積木兩格。"],
    explanation: "0 是一筆資料。剪貼保留項目，長條高度是零。折紙與積木各畫到 15 和 10。",
  },
  {
    id: "orig-g4s1-build-chart-03", revision: 1, phase: "transfer",
    upperBound: 16, answer: "8:16:12",
    chart: {
      kind: "bar", title: "觀測紀錄張數", unit: "張", interval: 4,
      rows: [{ label: "上午", value: 8 }, { label: "正午", value: 16 }, { label: "下午", value: 12 }],
    },
    prompt: "替三個觀測時段畫出長條圖，讓展板讀者看得到各時段記了幾張。",
    hints: ["讀取各時段的份數。", "這張圖每格是 4 張。", "上午兩格、正午四格、下午三格。"],
    explanation: "8、16、12 除以每格 4 張，得到兩格、四格和三格。",
  },
  {
    id: "orig-g4s1-build-chart-04", revision: 1, phase: "transfer",
    upperBound: 40, answer: "30:10:40:20",
    chart: {
      kind: "bar", title: "四組整理的木片", unit: "片", interval: 10,
      rows: [{ label: "甲組", value: 30 }, { label: "乙組", value: 10 }, { label: "丙組", value: 40 }, { label: "丁組", value: 20 }],
    },
    prompt: "依資料表將四組木片數量畫成圖。長條順序要和表格一致。",
    hints: ["從左到右是甲、乙、丙、丁。", "每格代表 10 片。", "四條長條分別是三格、一格、四格、兩格。"],
    explanation: "圖上四組的長條分別到 30、10、40、20。這樣可依名稱直接比較各組數量。",
  },
];

function parseBars(value: string, index: number) {
  const question = questions[index];
  if (!question) return null;
  const parts = value.split(":").map(parseNumeral);
  if (parts.length !== question.chart.rows.length || parts.some(part =>
    part === null || Number(part) > question.upperBound || Number(part) % question.chart.interval !== 0,
  )) return null;
  return parts.join(":");
}

export const BUILD_CHART_UNIT = {
  unitId: "g4-s1-build-chart-draft-01", contentVersion: 1, questions, parseAnswer: parseBars,
} satisfies UnitDefinition;
