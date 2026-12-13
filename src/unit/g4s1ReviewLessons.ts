import type { SubjectId, SubjectLesson } from "./subjectLabContent";

export const g4s1ReviewLessons = {
  reading: [{
    id: "community-action",
    label: "國語",
    title: "從行動讀懂人物",
    instruction: "找出人物做了哪些事，選出最能支持性格描述的證據。",
    media: {
      kind: "passage",
      title: "傍晚的修傘桌",
      sentences: [
        "出借雨傘的架子常少幾把傘。小鎮的阿元發現，架子旁有一箱壞傘，大家等不到修好的傘。",
        "他先把鬆脫的零件分類，再邀附近的師傅每週來教一次。每個學會的人，下週帶著另一個人來練。",
        "入秋後，傘越修越多。阿元把修傘的時間寫在社區公告上，讓取用和學習的人都找得到地方。",
      ],
    },
    steps: [
      {
        prompt: "阿元先發現什麼問題？",
        choices: ["鎮上沒有任何雨傘。", "有壞傘等著修，架子上常缺傘。", "大家不知道什麼時候入秋。"],
        correctIndex: 1, hint: "先讀第一段，注意架子和箱子的情況。",
        explanation: "架上傘不夠時，旁邊還有壞傘無法使用。這是他著手改善的問題。",
      },
      {
        prompt: "哪個行動最能證明阿元想讓更多人學會修傘？",
        choices: ["把鬆掉的零件分類。", "留意入秋後的天氣。", "約師傅教大家，請學會的人再帶一人來。"],
        correctIndex: 2, hint: "找直接和邀人學習、傳授做法有關的句子。",
        explanation: "請師傅教學，再讓學會的人邀新學員，讓修傘方法可以傳給更多人。",
      },
      {
        prompt: "哪個描述最有文章的證據支持？",
        choices: ["阿元會找人合作，也安排讓大家找得到修傘服務的方法。", "阿元只想自己完成所有工作。", "阿元每天都能修好一箱傘。"],
        correctIndex: 0, hint: "把邀師傅來教和張貼公告兩件事合起來想。",
        explanation: "邀師傅來教是找人合作。公告則讓想借傘或學習的人找到修傘桌。",
      },
    ],
  }, {
    id: "through-another-sense",
    label: "國語",
    title: "跟著感官線索讀觀察",
    instruction: "分辨人物用什麼方式取得資訊，再找出支持推論的句子。",
    media: {
      kind: "passage",
      title: "展館裡的一條凸線",
      sentences: [
        "展館的平面圖除了印刷文字，還做了一條摸得出的路線。小蓁沿凸線摸走廊，指尖走到一個圓點。",
        "導覽員說，圓點代表大廳。小蓁往前走，聽見大廳傳來報時的鐘聲。",
        "她在參觀筆記寫道：「我先用手找方向，再用聲音確認自己走到了哪裡。」",
      ],
    },
    steps: [
      {
        prompt: "小蓁先用哪一種方式找到圓點？",
        choices: ["聽鐘聲。", "用手沿著凸線摸。", "讀報時的數字。"],
        correctIndex: 1, hint: "找第一段寫到手指動作的句子。",
        explanation: "她的指尖順著摸得到的線走，直到摸到代表大廳的圓點。",
      },
      {
        prompt: "小蓁用什麼線索確認自己到了大廳附近？",
        choices: ["紙張的顏色。", "走廊的凸線消失。", "從大廳傳來的報時鐘聲。"],
        correctIndex: 2, hint: "她到附近後，哪個訊息是用耳朵取得的？",
        explanation: "報時鐘聲是聽到的線索。筆記也寫出她用聲音確認走到哪裡。",
      },
      {
        prompt: "選出最能概括小蓁這次經驗的句子。",
        choices: ["她先摸路線找方向，再用鐘聲確認位置。", "她從頭到尾只看印刷文字。", "所有展館的大廳都有報時鐘。"],
        correctIndex: 0, hint: "把她先做和後做的事情合在一起。",
        explanation: "兩個動作依序對應觸覺和聽覺，合起來說明她在這次參觀中如何取得資訊。",
      },
    ],
  }, {
    id: "small-goal-adjustments",
    label: "國語",
    title: "讀出困難和調整",
    instruction: "把一段成長故事拆成原目標、遇到的問題和採取的方法。",
    media: {
      kind: "passage",
      title: "山坡上的練習記號",
      sentences: [
        "小杰想和家人走到觀景台。第一次走到半坡就太累，他的記錄上只寫了「半坡」。",
        "隔週他把目標分成幾段。到長椅先歇一會兒，走到轉彎再看路牌。他把每次能走到的地方畫成一個記號。",
        "幾週後，小杰在最後一格寫下「觀景台」。他又在旁邊加一句：「下次我會記得，先給自己一個走得到的小目標。」",
      ],
    },
    steps: [
      {
        prompt: "小杰最初遇到什麼困難？",
        choices: ["半坡太累，還沒到觀景台。", "觀景台移到別處。", "他不知道家人想去哪。"],
        correctIndex: 0, hint: "第一次的記錄停在哪裡？原因是什麼？",
        explanation: "第一次只記到半坡，文章交代他太累所以沒有到原本的目的地。",
      },
      {
        prompt: "他後來做了什麼調整？",
        choices: ["把觀景台從記錄上刪掉。", "把路程分段，按地點休息和做記號。", "每次只寫今天的天氣。"],
        correctIndex: 1, hint: "留意長椅、轉彎和記號各自做了什麼。",
        explanation: "他把原目標拆開，用可以到達的地點當作小目標，並記下進展。",
      },
      {
        prompt: "哪個做法最符合小杰最後那句話？",
        choices: ["遇到難題就刪掉整個目標。", "一定要一次走完才算進步。", "先設定做得到的一小步，達成後再往下一步。"],
        correctIndex: 2, hint: "看看「小目標」在這個故事裡怎麼幫到他。",
        explanation: "他保留原目標，透過分段讓自己知道下一步要做什麼，並逐步累積。",
      },
    ],
  }],
  listening: [{
    id: "get-ready-costumes",
    label: "英語",
    title: "聽道具數量和母音",
    instruction: "聽服裝小隊點數。留意兩種道具的數量和前兩個單字的母音。",
    media: { kind: "speech", sentence: "Cap. Cape. We have sixteen caps and eighteen capes." },
    steps: [
      {
        prompt: "帽子有幾頂？",
        choices: ["16 頂", "18 頂", "20 頂"],
        correctIndex: 0, hint: "聽 caps 前面的數字。",
        explanation: "sixteen caps 表示十六頂帽子。",
      },
      {
        prompt: "披風有幾件？",
        choices: ["16 件", "17 件", "18 件"],
        correctIndex: 2, hint: "注意 and 後面說了哪個數字。",
        explanation: "eighteen capes 表示十八件披風。",
      },
      {
        prompt: "哪個字用 a_e 拼出長母音？",
        choices: ["cap", "cape", "caps"],
        correctIndex: 1, hint: "比一比前兩個字的母音，也看看字尾有沒有 e。",
        explanation: "cap 是短母音。cape 的 a_e 在這個字表示長母音。",
      },
    ],
  }, {
    id: "review-weather-time",
    label: "英語",
    title: "複習天氣和集合時間",
    instruction: "聽一則新通知，在同一段話裡分辨天氣和時間。",
    media: { kind: "speech", sentence: "It's cloudy now. Let's meet at three twenty-five." },
    steps: [
      {
        prompt: "現在的天氣如何？",
        choices: ["晴朗", "多雲", "下雨"],
        correctIndex: 1, hint: "第一句交代現在的天氣。",
        explanation: "cloudy 指多雲。在這段話中說明現在的天氣。",
      },
      {
        prompt: "大家約好什麼時候碰面？",
        choices: ["三點二十五分", "三點五十分", "三點整"],
        correctIndex: 0, hint: "聽 at 之後先說小時，再說分鐘。",
        explanation: "three twenty-five 是三點二十五分。",
      },
    ],
  }, {
    id: "review-classroom",
    label: "英語",
    title: "複習文具和物品位置",
    instruction: "聽兩人確認哪支筆是 Mia 的，再找出另外一支筆的位置。",
    media: { kind: "speech", sentence: "Is this your pen, Mia? Yes, it is. The other pen is on the desk." },
    steps: [
      {
        prompt: "Mia 怎麼回答這支筆是不是她的？",
        choices: ["她說這支筆不是她的。", "她說這是一把尺。", "她說這支筆是她的。"],
        correctIndex: 2, hint: "問句後面的 Yes, it is. 表示同意。",
        explanation: "問題是 Is this your pen?。Mia 回 Yes, it is.，確認這支筆是她的。",
      },
      {
        prompt: "另外一支筆在哪裡？",
        choices: ["桌上", "桌下", "盒子裡"],
        correctIndex: 0, hint: "聽最後一句用的是 on、under，還是 in。",
        explanation: "on the desk 指在桌上，最後一句說的是另一支筆。",
      },
    ],
  }],
  science: [{
    id: "complete-circuit",
    label: "自然",
    title: "讓學園燈泡亮起來",
    instruction: "用模擬電路試四種狀態。每次只改接線或開關，再觀察燈泡。",
    media: { kind: "circuit" },
    steps: [
      {
        prompt: "導線都接上了，開關仍然打開。再做哪一件事會讓燈泡亮起？",
        choices: ["閉合開關。", "再拔開一條線。", "保持原樣。"],
        correctIndex: 0, hint: "檢查看看剩下的斷口在哪裡。",
        explanation: "開關打開時，電路仍有斷口。閉合後，導線和開關接成一個完整回路。",
      },
      {
        prompt: "開關已閉合，拔開導線時燈泡熄滅。這筆觀察支持什麼結論？",
        choices: ["閉合開關時永遠不需要導線。", "回路有一處斷開，燈泡就不能維持發亮。", "燈泡熄滅一定是電池沒電。"],
        correctIndex: 1, hint: "在模擬裡只改導線狀態，電池和開關保持原狀。",
        explanation: "剛才只有導線被拔開。完整回路被中斷，所以在這個模型中燈泡熄滅。",
      },
    ],
  }],
} satisfies Record<SubjectId, readonly SubjectLesson[]>;
