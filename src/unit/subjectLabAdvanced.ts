import type { SubjectId, SubjectLesson } from "./subjectLabContent";

export const additionalLessons = {
  reading: [{
    id: "context",
    label: "國語",
    title: "從上下文找詞義",
    instruction: "讀短文。遇到不熟的詞，試著用前後句找出意思。",
    media: {
      kind: "passage",
      title: "步道上的蹤跡",
      sentences: [
        "清早，小玲在校園入口看見濕泥裡有一串腳印。",
        "這些蹤跡從花臺一直延伸到步道，讓她知道有動物經過。",
        "她蹲下看了看，把看到的樣子畫進筆記本。",
      ],
    },
    steps: [
      {
        prompt: "文中的「蹤跡」指什麼？",
        choices: ["雨後積在路邊的水", "走過後留下的痕跡", "筆記本裡的一幅畫"],
        correctIndex: 1,
        hint: "讀「這些蹤跡」前面的那一句。小玲先看到了什麼？",
        explanation: "前一句提到濕泥裡的一串腳印。這些腳印是經過後留下的痕跡。",
      },
      {
        prompt: "哪一句最直接說出「蹤跡」長什麼樣子？",
        choices: ["清早，小玲在校園入口看見濕泥裡有一串腳印。",
          "這些蹤跡從花臺一直延伸到步道，讓她知道有動物經過。",
          "她蹲下看了看，把看到的樣子畫進筆記本。"],
        correctIndex: 0,
        hint: "找出明白寫出眼前看見的是什麼的句子。",
        explanation: "第一句寫出小玲看到一串腳印，是解釋「蹤跡」的線索。",
      },
    ],
  }],
  listening: [{
    id: "daily-routine",
    label: "英語",
    title: "聽作息找時間",
    instruction: "聽一段早晨作息，把兩個時間配對到對應的動作。",
    media: { kind: "speech", sentence: "I get up at seven. I go to school at eight." },
    steps: [
      {
        prompt: "錄音中的人幾點起床？",
        choices: ["七點", "八點", "九點"],
        correctIndex: 0,
        hint: "先找到 get up，再聽後面說的時間。",
        explanation: "I get up at seven. 意思是我七點起床。",
      },
      {
        prompt: "錄音中的人八點做什麼？",
        choices: ["吃早餐", "起床", "去上學"],
        correctIndex: 2,
        hint: "找出哪個動作跟在 at eight 前面。",
        explanation: "I go to school at eight. 意思是我八點去上學。",
      },
    ],
  }],
  science: [{
    id: "surface-cover",
    label: "自然",
    title: "雨水帶走多少土",
    instruction: "比較兩組地表模型。找出唯一改變的條件，再讀表判斷結果。",
    media: {
      kind: "observations",
      table: {
        intro: "在模擬觀察裡，甲、乙的土量、坡度與加水量都相同。甲的土面裸露，乙的土面有覆蓋，最後分別收集流走的土。",
        caption: "地表模型觀察記錄（模擬資料）",
        columns: [{ title: "組別" }, { title: "收集到的土", unit: "公克" }],
        rows: [{ label: "甲", values: [18] }, { label: "乙", values: [6] }],
      },
    },
    steps: [
      {
        prompt: "甲、乙兩組刻意改變的條件是什麼？",
        choices: ["加入的水量", "坡面的斜度", "土面有沒有覆蓋"],
        correctIndex: 2,
        hint: "找出描述中甲和乙唯一不同的那一項。",
        explanation: "土量、坡度和加水量都相同。甲的土面裸露，乙的土面有覆蓋。",
      },
      {
        prompt: "哪句話符合這次模擬紀錄？",
        choices: ["有覆蓋的乙組比甲組少收集到 12 公克的土。",
          "甲組和乙組收集到一樣多的土。",
          "所有沒有覆蓋的地面都一定流失 18 公克的土。"],
        correctIndex: 0,
        hint: "用 18 和 6 求差，再確認哪一組比較少。",
        explanation: "甲收集到 18 公克，乙收集到 6 公克，乙少了 12 公克。這是這次模擬的比較結果。",
      },
    ],
  }],
} satisfies Record<SubjectId, readonly SubjectLesson[]>;
