import type { SubjectId, SubjectLesson } from "./subjectLabContent";

export const g4s1SubjectLessons = {
  reading: [{
    id: "waterside-main-idea",
    label: "國語",
    title: "從觀察讀出主旨",
    instruction: "讀一份原創觀察短文，找出整段共同說明的重點，再用細節支持它。",
    media: {
      kind: "passage",
      title: "水邊的兩種腳",
      sentences: [
        "在池邊，觀察小隊記下兩種水鳥腳的樣子和牠們的動作。",
        "甲鳥在水中划動時會張開腳趾，趾間的薄膜跟著展開，像一面小槳向後推水。",
        "乙鳥留在淺灘找食物。牠把細長的腳趾分開，踩在軟泥上。",
        "把兩筆紀錄放在一起，就能看出不同的腳形各有用途。",
      ],
    },
    steps: [
      {
        prompt: "這段短文主要說明什麼？",
        choices: ["池邊的軟泥會隨著天氣改變。", "不同的腳形能配合不同的動作。", "兩種水鳥都用相同的方式游泳。"],
        correctIndex: 1,
        hint: "把甲、乙兩筆紀錄一起看。作者同時注意了外形與動作。",
        explanation: "甲的趾膜推水，乙的長腳趾踩住軟泥。兩個例子共同說明腳形和用途的關係。",
      },
      {
        prompt: "哪個細節可以支持甲鳥的腳能幫牠在水中前進？",
        choices: ["趾間薄膜張開，像小槳向後推水。", "牠把細長的腳趾分開，踩在軟泥上。", "觀察小隊在池邊做紀錄。"],
        correctIndex: 0,
        hint: "找描述甲鳥在水裡划動時的那一句。",
        explanation: "薄膜張開推水是本文直接描述的動作，可支持甲鳥如何運用腳形。",
      },
      {
        prompt: "重述這段短文時，哪個組合能保留最多重要訊息？",
        choices: ["小隊在池邊＋池邊有軟泥。", "甲鳥推水＋小隊做紀錄。", "甲鳥的趾膜推水＋乙鳥的長腳趾踩泥。"],
        correctIndex: 2,
        hint: "重述主旨時，看看兩個例子有沒有都提到。",
        explanation: "同時保留甲、乙的腳形和用途，讀者才知道作者做了什麼比較。",
      },
    ],
  }],
  listening: [{
    id: "weather-window",
    label: "英語",
    title: "聽出今天的天氣",
    instruction: "聽一段出門前的話，找出天氣和建議的動作。可重播。",
    media: { kind: "speech", sentence: "It's windy this morning. Let's close the window." },
    steps: [
      {
        prompt: "這個早上的天氣如何？",
        choices: ["有風", "下雨", "晴朗"],
        correctIndex: 0,
        hint: "聽第一句 It's 後面的天氣詞。",
        explanation: "windy 指有風。this morning 說的是今天早上。",
      },
      {
        prompt: "說話的人接著提議做什麼？",
        choices: ["打開窗戶", "關上窗戶", "帶雨傘出門"],
        correctIndex: 1,
        hint: "先聽是 open 還是 close，再聽後面的物品。",
        explanation: "Let's close the window. 是「我們把窗戶關上吧」。",
      },
    ],
  }, {
    id: "bus-time",
    label: "英語",
    title: "集合和發車時間",
    instruction: "聽接駁車通知，分辨集合與發車的時間。留意 fifteen 和 thirty。",
    media: { kind: "speech", sentence: "Please be here at four fifteen. The bus leaves at four thirty." },
    steps: [
      {
        prompt: "集合時間是幾點？",
        choices: ["四點整", "四點半", "四點十五分"],
        correctIndex: 2,
        hint: "第一句已經說出要大家到這裡的時間。",
        explanation: "four fifteen 是四點十五分，Please be here 表示請在那時到這裡。",
      },
      {
        prompt: "接駁車在幾點出發？",
        choices: ["四點十五分", "四點半", "三點四十分"],
        correctIndex: 1,
        hint: "注意 The bus leaves 後面的時間。",
        explanation: "four thirty 是四點半。它跟在 leaves 後面，所以是發車時間。",
      },
    ],
  }],
  science: [{
    id: "aquatic-plant-evidence",
    label: "自然",
    title: "看水面也要看根",
    instruction: "觀察模擬記錄。分類時，同時查對莖葉位置和根有沒有固定。",
    media: {
      kind: "observations",
      table: {
        intro: "同一座示意池有四株不同的水生植物。表中記錄莖葉位置與根的狀況。",
        caption: "水生植物觀察記錄（示意）",
        columns: [{ title: "植株" }, { title: "莖葉" }, { title: "根" }],
        rows: [
          { label: "甲", values: ["葉浮在水面", "固定在池底"] },
          { label: "乙", values: ["植株漂在水面", "懸在水中"] },
          { label: "丙", values: ["莖葉伸出水面", "固定在池底"] },
          { label: "丁", values: ["莖葉在水中", "固定在池底"] },
        ],
      },
    },
    steps: [
      {
        prompt: "甲和乙看起來都在水面。哪筆記錄能直接區分這兩株植物的生長方式？",
        choices: ["甲的根固定在池底，乙的根懸在水中。", "甲和乙都在同一座示意池。", "甲和乙都看得到水面上的部分。"],
        correctIndex: 0,
        hint: "只看水面可能很像，再讀兩株植物的根。",
        explanation: "甲連到池底，葉浮在水面，屬浮葉性。乙沒有固定在池底，整株漂在水面，屬漂浮性。",
      },
      {
        prompt: "丙和丁的根都固定。哪個特徵可用來區分丙的挺水性和丁的沉水性？",
        choices: ["看根是否固定。", "看光線是否有照到水面。", "看莖葉主要在水面上方或水中。"],
        correctIndex: 2,
        hint: "兩株的根相同，改查莖葉所在的位置。",
        explanation: "丙的莖葉伸出水面，是挺水性。丁的莖葉在水中，是沉水性。",
      },
      {
        prompt: "另一株植物的根固定在池底，葉片平貼水面。它和哪一株同類？",
        choices: ["甲", "乙", "丙"],
        correctIndex: 0,
        hint: "同類的證據要同時符合葉片位置與根部狀況。",
        explanation: "根固定、葉浮水面的組合和甲相同，符合浮葉性。",
      },
    ],
  }],
} satisfies Record<SubjectId, readonly SubjectLesson[]>;
