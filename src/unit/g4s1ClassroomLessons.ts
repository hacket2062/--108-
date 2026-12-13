import type { SubjectId, SubjectLesson } from "./subjectLabContent";

export const g4s1ClassroomLessons = {
  reading: [{
    id: "after-school-compare",
    label: "國語",
    title: "比一比兩段放學時光",
    instruction: "讀祖孫兩人的回憶，找出各自的活動，再比較共同點。",
    media: {
      kind: "passage",
      title: "兩張放學便條",
      sentences: [
        "外公在便條寫：「以前放學後，我和同學到巷口用粉筆畫格子，輪流跳過去。下雨了，我們就挪到騎樓下。」",
        "小葳在另一張便條寫：「現在放學後，我和同學到圖書室組拼圖。我們把找到的邊分成一堆，輪流拼好外框。」",
        "小葳把兩張便條貼在一起，並在下面畫了兩雙一起忙碌的手。",
      ],
    },
    steps: [
      {
        prompt: "哪一組同時寫對兩人的活動？",
        choices: ["外公跳格子，小葳拼拼圖。", "外公拼拼圖，小葳跳格子。", "兩人都在圖書室拼拼圖。"],
        correctIndex: 0,
        hint: "第一張是外公的便條，第二張是小葳的便條。",
        explanation: "外公的遊戲在巷口開始，小葳的活動在圖書室進行。",
      },
      {
        prompt: "兩段放學時光有什麼共同點？",
        choices: ["都下起大雨。", "都用粉筆當工具。", "兩人都和同學輪流進行活動。"],
        correctIndex: 2,
        hint: "看兩張便條都出現哪個表示合作的動作。",
        explanation: "外公和同學輪流跳，小葳和同學輪流拼。活動不同，都有輪流參與。",
      },
      {
        prompt: "哪個細節只屬於外公那張便條？",
        choices: ["有同學一起參加。", "下雨時挪到騎樓下。", "把找到的邊分成一堆。"],
        correctIndex: 1,
        hint: "找兩張便條中只有一張提到的天氣影響。",
        explanation: "外公提到下雨後改變場地。小葳提到拼圖邊，兩人都提到同學。",
      },
    ],
  }, {
    id: "practice-retell",
    label: "國語",
    title: "用線索重排練習故事",
    instruction: "故事從成果說起。找出時間線索，還原事情發生的順序。",
    media: {
      kind: "passage",
      title: "球進框之前",
      sentences: [
        "星期五，阿岑終於把球投進框。他沒有立刻再投，而是回頭向隊友比了一個讚。",
        "星期一，他接連投短了好幾次，球總是碰不到框。",
        "星期三，隊友請他走近一步，屈膝後再向上伸手。阿岑照著做，球第一次碰到了框。",
      ],
    },
    steps: [
      {
        prompt: "短文第一句先寫到哪個結果？",
        choices: ["球第一次碰到框。", "阿岑終於把球投進框。", "隊友請阿岑走近一步。"],
        correctIndex: 1,
        hint: "先讀星期五那一句。",
        explanation: "文章開頭先呈現星期五的進球，後面才回頭寫練習經過。",
      },
      {
        prompt: "如果按事情發生的順序重述，哪一個順序正確？",
        choices: ["進球 → 投短 → 改姿勢", "改姿勢 → 投短 → 進球", "投短 → 改姿勢 → 進球"],
        correctIndex: 2,
        hint: "把星期一、星期三、星期五排好，再看每一天的動作。",
        explanation: "星期一投短，星期三在隊友提醒下改動作，星期五投進。",
      },
      {
        prompt: "哪個細節最直接顯示阿岑試過隊友的建議？",
        choices: ["阿岑照著做，球第一次碰到了框。", "球總是碰不到框。", "他回頭向隊友比了一個讚。"],
        correctIndex: 0,
        hint: "找隊友提出建議後，阿岑真的開始調整的那一句。",
        explanation: "「照著做」承接前句的建議，直接寫出他採取了練習行動。",
      },
    ],
  }],
  listening: [{
    id: "lost-and-found",
    label: "英語",
    title: "在失物桌找對文具",
    instruction: "聽兩位同學核對失物。分辨物品名稱和物品是誰的。",
    media: { kind: "speech", sentence: "Is this your red ruler, Max? No, it isn't. My ruler is green." },
    steps: [
      {
        prompt: "說話的人拿哪一件文具來問 Max？",
        choices: ["紅色尺", "綠色尺", "紅色筆"],
        correctIndex: 0,
        hint: "聽第一句 your 後面的顏色和物品。",
        explanation: "red ruler 是紅色的尺。說話的人拿著這把尺問 Max。",
      },
      {
        prompt: "Max 最後說哪一件文具是他的？",
        choices: ["這把紅色的尺", "綠色的尺", "綠色的橡皮擦"],
        correctIndex: 1,
        hint: "聽 No 之後的 My ruler is ...。",
        explanation: "Max 說第一把尺不是他的，並說自己的尺是綠色。",
      },
    ],
  }, {
    id: "supply-locations",
    label: "英語",
    title: "聽位置找用品",
    instruction: "聽兩樣東西分別放在哪裡。留意 in 和 under。",
    media: { kind: "speech", sentence: "The eraser is in the box. The marker is under the desk." },
    steps: [
      {
        prompt: "橡皮擦在哪裡？",
        choices: ["桌子下面", "盒子上面", "盒子裡面"],
        correctIndex: 2,
        hint: "第一句的 in 表示在某個東西裡面。",
        explanation: "in the box 是在盒子裡面。這句描述的是 eraser。",
      },
      {
        prompt: "麥克筆在哪裡？",
        choices: ["桌子下面", "桌子上面", "盒子裡面"],
        correctIndex: 0,
        hint: "第二句在 marker 後說了 under the desk。",
        explanation: "under the desk 是在桌子下面。兩件用品的位置分別由兩句交代。",
      },
    ],
  }],
  science: [{
    id: "sound-vibration",
    label: "自然",
    title: "看見聲音的線索",
    instruction: "只用表內紀錄比較同一條橡皮筋，找出振動與聲音的關係。",
    media: {
      kind: "observations",
      table: {
        intro: "模擬同一條固定橡皮筋。每次聽的位置相同，周圍保持安靜。",
        caption: "橡皮筋振動觀察（模擬資料）",
        columns: [{ title: "紀錄" }, { title: "觀察到的振動" }, { title: "聽到的聲音" }],
        rows: [
          { label: "未撥動", values: ["沒有看到", "沒有聽到"] },
          { label: "輕撥", values: ["幅度較小", "較輕"] },
          { label: "用力撥", values: ["幅度較大", "較響"] },
        ],
      },
    },
    steps: [
      {
        prompt: "哪兩筆紀錄能比較「已在振動時」振動大小和聲音大小的關係？",
        choices: ["未撥動、輕撥", "輕撥、用力撥", "未撥動、用力撥"],
        correctIndex: 1,
        hint: "兩筆都要有振動，還要能比較大小。",
        explanation: "輕撥和用力撥都有振動，幅度和聲音大小也不同，可以做這項比較。",
      },
      {
        prompt: "哪一句最符合這次模擬紀錄？",
        choices: ["只要聲音變大，音就一定變高。", "把橡皮筋放得更遠就一定更響。", "在這兩次撥動中，振動幅度較大的一次較響。"],
        correctIndex: 2,
        hint: "紀錄有大小，沒有記音高或更遠的距離。",
        explanation: "表中可支持這次振動大小與聲音大小的關係。兩次都在同一處聽，沒有測音高。",
      },
    ],
  }, {
    id: "light-path",
    label: "自然",
    title: "讓光穿過三個孔",
    instruction: "對照兩次模擬觀察，找出光有沒有被擋住的證據。",
    media: {
      kind: "observations",
      table: {
        intro: "螢幕模擬一盞固定的燈與三張打孔紙片。每張紙只開一個孔，紙片外緣以遮罩擋光。",
        caption: "光路觀察（模擬資料）",
        columns: [{ title: "紀錄" }, { title: "孔的位置" }, { title: "後方白板" }],
        rows: [
          { label: "甲", values: ["三個孔對準燈的同一條直線", "看到清楚亮點"] },
          { label: "乙", values: ["中央紙片平移，孔偏離直線", "亮點消失"] },
        ],
      },
    },
    steps: [
      {
        prompt: "甲改成乙時，哪個條件有變？",
        choices: ["中央紙片的孔有沒有對齊。", "燈有沒有開著。", "白板換了顏色。"],
        correctIndex: 0,
        hint: "比較「孔的位置」欄，燈和白板都保持原位。",
        explanation: "只移動中央紙片。孔偏離原本的直線，路徑被紙片擋住。",
      },
      {
        prompt: "哪一句最符合這兩筆觀察？",
        choices: ["把孔挪開，白板會更亮。", "孔在同一直線上時，光能穿過並在白板上形成亮點。", "不開燈也會有相同的亮點。"],
        correctIndex: 1,
        hint: "白板只有在哪一次出現清楚亮點？那時孔怎麼排？",
        explanation: "甲的光沿著直線穿過三個孔。乙移開中央的孔後，白板上的亮點消失。",
      },
    ],
  }],
} satisfies Record<SubjectId, readonly SubjectLesson[]>;
