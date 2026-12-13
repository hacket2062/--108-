import { additionalLessons } from "./subjectLabAdvanced";
import { g4s1ClassroomLessons } from "./g4s1ClassroomLessons";
import { g4s1ReviewLessons } from "./g4s1ReviewLessons";
import { g4s1ReadingLessons } from "./g4s1ReadingLessons";
import { g4s1ScienceExtensions } from "./g4s1ScienceExtensions";
import { g4s1SubjectLessons } from "./g4s1SubjectLessons";

export type ExerciseStep = {
  prompt: string;
  choices: readonly string[];
  correctIndex: number;
  hint: string;
  explanation: string;
};

export interface ObservationTableData {
  intro: string;
  caption: string;
  columns: readonly { title: string; unit?: string }[];
  rows: readonly { label: string; values: readonly (number | string)[] }[];
}

export type SubjectExercise = {
  label: string;
  title: string;
  instruction: string;
  steps: readonly ExerciseStep[];
  media:
    | { kind: "passage"; title: string; sentences: readonly string[] }
    | { kind: "passage"; title: string; paragraphs: readonly string[] }
    | { kind: "speech"; sentence: string }
    | { kind: "observations"; table: ObservationTableData }
    | { kind: "circuit" }
    | { kind: "conductors" }
    | { kind: "lamp-layouts" }
    | { kind: "battery-layouts" };
};

export type SubjectLesson = SubjectExercise & { id: string | null };

const readingTitle = "教室裡的豆苗";
const readingSentences = [
  "午休後，天空突然變暗。",
  "預報說放學前會下大雨，小晴怕豆苗被大雨打壞，就把豆苗搬進教室。",
  "她將花盆放到窗邊，和同學一起整理桌面。",
] as const;

const listeningSentence = "Please put the blue book under the chair.";

const plantTable = {
  intro: "三組使用相同的豆種、容器、土壤。從同一天開始，每天記錄澆水量與日照。",
  caption: "豆苗七天觀察記錄（模擬資料）",
  columns: [{ title: "組別" }, { title: "水量", unit: "毫升" }, { title: "日照", unit: "小時" }, { title: "長高", unit: "公分" }],
  rows: [
    { label: "甲", values: [10, 4, 3] },
    { label: "乙", values: [20, 4, 5] },
    { label: "丙", values: [20, 7, 8] },
  ],
} satisfies ObservationTableData;

export const subjects = {
  reading: {
    label: "國語",
    title: "故事線索",
    media: { kind: "passage", title: readingTitle, sentences: readingSentences },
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
    media: { kind: "speech", sentence: listeningSentence },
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
    media: { kind: "observations", table: plantTable },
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

export function subjectLessonPath(subject: SubjectId, lesson: string | null) {
  const path = "/unit-lab?subject=" + subject;
  return lesson === null ? path : path + "&lesson=" + encodeURIComponent(lesson);
}

const nextLessons = {
  reading: {
    id: "sequence",
    label: "國語",
    title: "故事的先後順序",
    instruction: "讀完短篇故事，找出事件的先後。留意「先」「再」「才」提示的順序。",
    media: {
      kind: "passage",
      title: "修好的借書盒",
      sentences: [
        "早上，值日生阿澤看到班上的借書盒底部裂開了。",
        "他先把書移到桌上，再用紙板加固盒底。",
        "等午休結束，他才把書放回盒裡。",
      ],
    },
    steps: [
      {
        prompt: "阿澤用紙板加固盒底以前，做了什麼？",
        choices: ["把書移到桌上。", "吃完午餐。", "把書放回盒裡。"],
        correctIndex: 0,
        hint: "找故事中「先……再……」的句子。",
        explanation: "「先把書移到桌上，再用紙板加固盒底」告訴我們，移書發生在加固之前。",
      },
      {
        prompt: "哪個選項依故事的順序列出三件事？",
        choices: ["加固盒底 → 移書到桌上 → 把書放回盒裡",
          "移書到桌上 → 把書放回盒裡 → 加固盒底",
          "移書到桌上 → 加固盒底 → 把書放回盒裡"],
        correctIndex: 2,
        hint: "先找上午連續做的兩件事，再看午休之後做了什麼。",
        explanation: "阿澤先移書，再加固盒底，午休結束之後才把書放回去。",
      },
    ],
  },
  listening: {
    id: "sequence",
    label: "英語",
    title: "先做什麼，再做什麼",
    instruction: "聽兩個連在一起的指令，選出先做和接著做的動作。",
    media: { kind: "speech", sentence: "First, open your notebook. Then, pick up your pencil." },
    steps: [
      {
        prompt: "第一個動作是什麼？",
        choices: ["拿起鉛筆", "打開筆記本", "闔上筆記本"],
        correctIndex: 1,
        hint: "First 後面是第一件事。",
        explanation: "First, open your notebook. 意思是先打開筆記本。",
      },
      {
        prompt: "打開筆記本之後，接著做什麼？",
        choices: ["拿起鉛筆", "把鉛筆放下", "合上筆記本"],
        correctIndex: 0,
        hint: "聽聽 Then 後面的動詞和物品。",
        explanation: "Then, pick up your pencil. 意思是接著拿起鉛筆。",
      },
    ],
  },
  science: {
    id: "changes",
    label: "自然",
    title: "看懂水溫變化",
    instruction: "用不同時間量到的水溫比較變化，找出資料能支持的說法。",
    media: {
      kind: "observations",
      table: {
        intro: "這張模擬表記錄同一杯水開始觀察後，在四個時間點的溫度。",
        caption: "水溫觀察記錄（模擬資料）",
        columns: [{ title: "時間", unit: "分鐘" }, { title: "水溫", unit: "°C" }],
        rows: [
          { label: "0", values: [60] },
          { label: "5", values: [53] },
          { label: "10", values: [47] },
          { label: "15", values: [42] },
        ],
      },
    },
    steps: [
      {
        prompt: "從第 5 分鐘到第 10 分鐘，水溫變了多少？",
        choices: ["升高 6°C", "下降 11°C", "下降 6°C"],
        correctIndex: 2,
        hint: "先找到第 5 和第 10 分鐘的兩筆紀錄，再相減。",
        explanation: "第 5 分鐘是 53°C，第 10 分鐘是 47°C，所以下降了 6°C。",
      },
      {
        prompt: "哪一句話符合四次量到的紀錄？",
        choices: ["這杯水每 5 分鐘都剛好降 6°C。",
          "這四次量到的水溫一次比一次低。",
          "第 15 分鐘之後水溫一定會一直下降。"],
        correctIndex: 1,
        hint: "從 0 到 15 分鐘依序讀數字，也留意最後一筆紀錄的時間。",
        explanation: "四次讀值依序是 60、53、47、42°C，後一次都比前一次低。資料只記錄到第 15 分鐘。",
      },
    ],
  },
} satisfies Record<SubjectId, SubjectExercise & { id: string }>;

export function getSubjectLessons(subject: SubjectId): readonly SubjectLesson[] {
  return [
    { ...subjects[subject], id: null }, nextLessons[subject], ...additionalLessons[subject],
    ...g4s1SubjectLessons[subject], ...g4s1ClassroomLessons[subject], ...g4s1ReviewLessons[subject],
    ...(subject === "reading" ? g4s1ReadingLessons : []),
    ...(subject === "science" ? g4s1ScienceExtensions : []),
  ];
}

export function selectSubjectLesson(subject: SubjectId, lesson: string | null): SubjectLesson {
  const lessons = getSubjectLessons(subject);
  return lessons.find(item => item.id === lesson) ?? lessons[0];
}
