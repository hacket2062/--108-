import type { SubjectLesson } from "./subjectLabContent";

export const g4s1ScienceExtensions = [{
  id: "conductor-samples",
  label: "自然",
  title: "比較哪些材料能導電",
  instruction: "電池與燈泡固定。每次只換缺口中的材料，再依結果找出可以導電的兩個樣品。",
  media: { kind: "conductors" },
  steps: [
    {
      prompt: "放入銅片或鋁片時，兩次各看到什麼？",
      choices: ["兩次燈泡都亮。", "放入鋁片時才亮。", "兩次燈泡都不亮。"],
      correctIndex: 0, hint: "分別點銅片、鋁片，查看同一個燈泡的結果。",
      explanation: "在這個模型中，銅片與鋁片都能讓原本的缺口連成通路，燈泡會亮。",
    },
    {
      prompt: "乾木片和塑膠片讓燈泡維持不亮。接著哪一句結論最符合這個比對？",
      choices: ["所有會亮的材料一定是銅。", "在這次模擬的測試條件下，乾木片和塑膠片都不容易讓電流通過。", "只要換材料，電池一定沒電。"],
      correctIndex: 1, hint: "兩次只換材料，電池和其他部件保持相同。",
      explanation: "這個模擬把乾木片和塑膠片當作不易導電的樣品。判斷以測試條件和觀察為範圍。",
    },
  ],
}, {
  id: "lamp-layouts",
  label: "自然",
  title: "移開一盞燈會怎樣",
  instruction: "比較同一顆電池帶兩盞燈的模型。兩種接法都把甲燈移開一次，觀察乙燈。",
  media: { kind: "lamp-layouts" },
  steps: [
    {
      prompt: "串聯模型原本兩燈都亮，移開甲燈時，乙燈會怎樣？",
      choices: ["乙燈保持亮。", "乙燈變成兩盞。", "乙燈也熄滅。"],
      correctIndex: 2, hint: "先選串聯，觀察兩盞燈是否都在同一條路線。",
      explanation: "串聯只有這一條路線。移開甲燈造成斷路，乙燈也不能發亮。",
    },
    {
      prompt: "並聯模型原本兩燈都亮。移開甲燈後，乙燈仍然亮，這次觀察支持什麼？",
      choices: ["乙燈有另一條仍然完整的路線。", "電池已從電路中移除。", "甲燈移開後，兩條路線都斷了。"],
      correctIndex: 0, hint: "試切換到並聯，看看乙燈所在的路線經過哪裡。",
      explanation: "在並聯模型，甲燈和乙燈分在兩條路線。甲燈的路線斷開時，乙燈的路線仍完整。",
    },
  ],
}, {
  id: "mirror-reflection",
  label: "自然",
  title: "找出光點改變的原因",
  instruction: "用兩筆模擬資料比較鏡子的位置和反射光點，找出哪些條件固定、哪些有變。",
  media: {
    kind: "observations",
    table: {
      intro: "模擬光源和白板都固定。先畫原位置的光點，再稍微轉動鏡面觀察。",
      caption: "鏡面反射比較（模擬資料）",
      columns: [{ title: "紀錄" }, { title: "鏡面狀態" }, { title: "白板上的亮點" }],
      rows: [
        { label: "甲", values: ["原角度", "靠左"] },
        { label: "乙", values: ["轉過一小角", "向右移了"] },
      ],
    },
  },
  steps: [
    {
      prompt: "這次比較中，操作者只改變哪個條件？",
      choices: ["白板顏色。", "鏡面角度。", "燈的位置。"],
      correctIndex: 1, hint: "看兩筆資料哪一欄記錄的是操作者的動作。",
      explanation: "光源與白板都固定，只轉動鏡面，亮點位置是改變後觀察到的結果。",
    },
    {
      prompt: "亮點位置改變，可以支持哪一個說法？",
      choices: ["在這次模擬中，改變鏡面角度會改變反射光的方向。", "光線在沒有鏡面時也一定照到同一點。", "鏡面沒有轉動。"],
      correctIndex: 0, hint: "亮點在白板上移動，表示反射後的光到達哪裡有了變化。",
      explanation: "燈和白板位置固定，轉過鏡面後亮點位移，這筆資料支持反射光方向改變。",
    },
  ],
}] satisfies readonly SubjectLesson[];
