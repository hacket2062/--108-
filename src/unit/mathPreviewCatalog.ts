export const MATH_PREVIEWS = {
  writing: {
    path: "/unit-preview",
    title: "星庫寫數練習",
    description: "用位值盤練習，再挑戰生活情境。",
  },
  comparison: {
    path: "/compare-preview",
    title: "星庫大數比較",
    description: "比較位數和各位數字，選出兩個大數的大小關係。",
  },
  reading: {
    path: "/read-preview",
    title: "星庫讀數練習",
    description: "看數字選出對應的中文數名。",
  },
  arithmetic: {
    path: "/calculate-preview",
    title: "星庫大數加減",
    description: "從位值進借位，練習算合計、剩餘與相差。",
  },
  multiplication: {
    path: "/multiply-preview",
    title: "星庫整數乘法",
    description: "拆開十位和個位，分別算出部分積。",
  },
  angle: {
    path: "/angle-preview",
    title: "星庫量角觀測",
    description: "找準起始 0°，用內圈或外圈刻度量角。",
  },
  division: {
    path: "/divide-preview",
    title: "星庫整數除法",
    description: "用直式練習整除、有餘數和商的零佔位。",
  },
  distance: {
    path: "/distance-preview",
    title: "星庫路線里程",
    description: "把公里換成公尺，計算總長、剩餘與相差。",
  },
  triangle: {
    path: "/triangle-preview",
    title: "星庫三角旗分類",
    description: "比一比三條邊，把三角旗依邊長分類。",
  },
  decimal: {
    path: "/decimal-preview",
    title: "星庫小數刻度",
    description: "用十分位和百分位讀寫小數，再把小數點對齊算加減。",
  },
  order: {
    path: "/order-preview",
    title: "星庫四則路線",
    description: "把情境寫成併式，找出括號與乘除要先算的步驟。",
  },
  fractions: {
    path: "/fractions-preview",
    title: "星庫分數合成",
    description: "把等份合成整體，換算帶分數並計算同分母加減。",
  },
  chart: {
    path: "/chart-preview",
    title: "星庫統計觀測",
    description: "在長條圖和折線圖找出資料點，算出合計與變化。",
  },
  triangleAngles: {
    path: "/triangle-angles-preview", title: "星庫三角形角度分類",
    description: "看角度找出銳角、直角和鈍角三角形。",
  },
  buildChart: {
    path: "/build-chart-preview", title: "星庫長條圖工作桌",
    description: "依資料表把長條畫到對應刻度，記得保留數量為零的項目。",
  },
  congruence: {
    path: "/congruence-preview", title: "星庫三角拼片疊合",
    description: "轉動、移動兩塊三角拼片，比較對應頂點及邊能不能完全疊合。",
  },
  decimalCompare: {
    path: "/decimal-compare-preview", title: "星庫小數比長短",
    description: "對齊小數點，比較到十分位和百分位。",
  },
  fractionCompare: {
    path: "/fraction-compare-preview", title: "星庫分數比大小",
    description: "用相同大小的分數單位比較，練習帶分數和假分數。",
  },
} as const;

export type MathPreviewMode = keyof typeof MATH_PREVIEWS;

export const MATH_PREVIEW_ORDER = Object.keys(MATH_PREVIEWS) as MathPreviewMode[];
