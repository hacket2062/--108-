export type ExerciseStep = {
  prompt: string;
  choices: readonly string[];
  correctIndex: number;
  hint: string;
  explanation: string;
};

export const readingTitle = "教室裡的豆苗";
export const readingSentences = [
  "午休後，天空突然變暗。",
  "預報說放學前會下大雨，小晴怕豆苗被大雨打壞，就把豆苗搬進教室。",
  "她將花盆放到窗邊，和同學一起整理桌面。",
] as const;

export const listeningSentence = "Please put the blue book under the chair.";

export const plantObservations = [
  { group: "甲", water: 10, light: 4, growth: 3 },
  { group: "乙", water: 20, light: 4, growth: 5 },
  { group: "丙", water: 20, light: 7, growth: 8 },
] as const;

export const subjects = {
  reading: {
    label: "國語",
    title: "故事線索",
    instruction: "讀故事，先找出小晴的理由，再選出支持答案的句子。",
    steps: [
      {
        prompt: "小晴為什麼把豆苗搬進教室？",
        choices: ["她想整理桌面。", "她怕豆苗被大雨打壞。", "她要把花盆送給同學。"],
        correctIndex: 1,
        hint: "找找搬進教室之前，小晴擔心會發生什麼事。",
        explanation: "小晴擔心大雨打壞豆苗，所以把豆苗搬進教室。",
      },
      {
        prompt: "哪一句直接寫出了她搬豆苗的原因？",
        choices: readingSentences,
        correctIndex: 1,
        hint: "找一句同時說明她的擔心和她採取的行動。",
        explanation: "第二句用「怕……，就……」把原因和行動接在一起。",
      },
    ],
  },
  listening: {
    label: "英語",
    title: "聽指令找位置",
    instruction: "聽完指令後，選出要移動的物品和它要去的位置。需要時可以看逐字稿。",
    steps: [
      {
        prompt: "指令要你移動哪個物品？",
        choices: ["橘色的書", "藍色的書", "藍色的書包"],
        correctIndex: 1,
        hint: "再留意顏色和物品名稱。兩個都要對得上。",
        explanation: "blue book 指藍色的書。",
      },
      {
        prompt: "物品要放在哪裡？",
        choices: ["椅子上", "椅子旁", "椅子下"],
        correctIndex: 2,
        hint: "注意位置和椅子的關係。",
        explanation: "under the chair 指椅子下方。",
      },
    ],
  },
  science: {
    label: "自然",
    title: "找出公平的比較",
    instruction: "讀取模擬觀察記錄，找出只改變澆水量的兩組，再用數據說明結果。",
    steps: [
      {
        prompt: "要比較澆水量，該選哪兩組？",
        choices: ["甲和丙", "乙和丙", "甲和乙"],
        correctIndex: 2,
        hint: "選日照相同、澆水量不同的兩組。",
        explanation: "甲、乙的日照相同，而且使用同樣的種子、容器和土壤。兩組的澆水量不同。",
      },
      {
        prompt: "從甲、乙兩組的記錄，可以得出哪個結論？",
        choices: [
          "在這次比較裡，每天澆水 20 毫升的乙組比甲組多長高 2 公分。",
          "每一種植物只要多澆水，都一定會長得更高。",
          "甲組和乙組長高的公分數一樣。",
        ],
        correctIndex: 0,
        hint: "只使用甲、乙的紀錄。比較第七天兩組各長高多少。",
        explanation: "模擬記錄中的乙組長高 5 公分，甲組長高 3 公分，相差 2 公分。結論適用於這次比較。",
      },
    ],
  },
} as const;

export type SubjectId = keyof typeof subjects;
