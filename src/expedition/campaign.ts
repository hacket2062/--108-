export interface Encounter {
  parts: number;
  wholes: number;
  initial: number;
  goal: number;
  action: "fill" | "drain";
  objective: string;
  clue: string;
  explanation: string;
}

interface Stage {
  name: string;
  description: string;
  reward: string;
  encounters: readonly Encounter[];
}

export const campaign: readonly Stage[] = [
  {
    name: "星火浮橋",
    description: "點亮浮橋的星片，替遠征隊打通前路。",
    reward: "星晶法杖、精靈數光",
    encounters: [
      {
        parts: 4, wholes: 1, initial: 0, goal: 3, action: "fill",
        objective: "浮橋需要四分之三的星力。點亮三個星片，讓星羽過橋。",
        clue: "整座橋分成四等份，每亮一塊就是四分之一。",
        explanation: "亮起 3 個四分之一，合起來就是 3/4。分母 4 說的是一座橋有幾等份。",
      },
      {
        parts: 6, wholes: 1, initial: 0, goal: 2, action: "fill",
        objective: "遇到第二座橋。這次只需要六分之二的星力，打開另一側的門。",
        clue: "現在同一座橋有六等份。先看一整座有幾格，再找需要亮幾格。",
        explanation: "這座橋的每一份是六分之一。2 份合起來是 2/6。",
      },
    ],
  },
  {
    name: "整輪工坊",
    description: "把零散的星片合成整輪，喚醒工坊。",
    reward: "星紋披風與三枚時砂透鏡",
    encounters: [
      {
        parts: 4, wholes: 2, initial: 0, goal: 7, action: "fill",
        objective: "工坊要一個整輪和四分之三。沿著第一個框裝滿，再補第二框。",
        clue: "第一框要 4 塊才是一個整輪。想一想還差幾塊。",
        explanation: "一整輪是 4/4，多出的 3 塊是 3/4。1 又 3/4 合起來就是 7/4。",
      },
      {
        parts: 6, wholes: 2, initial: 0, goal: 8, action: "fill",
        objective: "修好星盤需要六分之八的星力。試著裝滿一個整輪，看看下一輪要放幾片。",
        clue: "每個整輪分成六等份。先把 8 片中的 6 片組成整輪。",
        explanation: "8 個六分之一可以組成 1 個整輪，還剩 2 個六分之一，也就是 1 又 2/6。",
      },
    ],
  },
  {
    name: "潮汐觀測台",
    description: "放出多餘星力，和守護神一起穩住水位。",
    reward: "守護神月冠鴞、星門密徑",
    encounters: [
      {
        parts: 8, wholes: 1, initial: 7, goal: 4, action: "drain",
        objective: "水晶槽有八分之七的星力。點掉八分之三，讓它流進外側蓄水池。",
        clue: "要移走的是 3 塊，每一塊仍是八分之一。",
        explanation: "7 個八分之一拿掉 3 個八分之一，剩 4 個八分之一。份數改變，每份的大小維持一樣。",
      },
      {
        parts: 6, wholes: 1, initial: 5, goal: 3, action: "drain",
        objective: "另一口水晶槽有六分之五。幫忙移走六分之二，再把剩下的星力送上觀測台。",
        clue: "從本來發亮的星片中移掉 2 塊。",
        explanation: "每一份都是六分之一。5 份拿掉 2 份，剩 3 份，也就是 3/6。",
      },
    ],
  },
  {
    name: "隱藏關卡・星門密徑",
    description: "解開星門的兩道機關，找到失散的藍晶龍。",
    reward: "召喚獸藍晶龍",
    encounters: [
      {
        parts: 4, wholes: 2, initial: 0, goal: 6, action: "fill",
        objective: "星門要一個整輪和四分之二。用星片裝出這個份量，讓通道出現。",
        clue: "先放 4 片組一整輪，再想第二個框要放幾片。",
        explanation: "一整輪用 4 個四分之一，另加 2 個四分之一，所以合起來是 6/4。",
      },
      {
        parts: 4, wholes: 2, initial: 6, goal: 3, action: "drain",
        objective: "星門裡有四分之六。藍晶龍要帶走四分之三，移走後把剩下的星力交給牠。",
        clue: "從 6 個四分之一拿走 3 個四分之一，兩個框合起來算。",
        explanation: "6 份扣掉 3 份，剩下 3 份，每份仍是四分之一。剩下的星力是 3/4。",
      },
    ],
  },
];

export const equipment = [
  { id: "wand", category: "武器", name: "星晶法杖", unlock: 1, description: "照亮一片下一步可操作的星片。" },
  { id: "mantle", category: "裝備", name: "星紋披風", unlock: 2, description: "標出整體的邊界，提醒先看完整的一輪。" },
  { id: "lens", category: "道具", name: "時砂透鏡", unlock: 2, description: "消耗一枚，把目標份量的輪廓疊在機關上。" },
  { id: "guardian", category: "守護神", name: "月冠鴞", unlock: 3, description: "守護星盤，說明每個框代表的一個整體。" },
  { id: "spirit", category: "精靈", name: "數光", unlock: 1, description: "跟著星羽冒險，提醒要動幾份。" },
  { id: "dragon", category: "召喚獸", name: "藍晶龍", unlock: 4, description: "出場陪伴星羽，指向一片可操作的星片。" },
] as const;

export type Item = (typeof equipment)[number]["id"];
export type Aid = "hint" | Item;
