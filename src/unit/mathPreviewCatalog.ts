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
} as const;

export type MathPreviewMode = keyof typeof MATH_PREVIEWS;
