import type { UnitDefinition, UnitQuestion } from "./numeralSession";

interface ReadingQuestion extends UnitQuestion {
  choices: ReadonlyArray<{ value: number; label: string }>;
}

const questions: readonly ReadingQuestion[] = [
  {
    id: "orig-g4s1-u01-read-01",
    revision: 1,
    phase: "practice",
    prompt: "星庫抄下了今天收進的星塵數量。看位值表，選出對應的中文數名。",
    answer: "7030050",
    choices: [
      { value: 7300050, label: "七百三十萬零五十" },
      { value: 7030050, label: "七百零三萬零五十" },
      { value: 7030500, label: "七百零三萬零五百" },
    ],
    hints: [
      "先從右邊數四位，把個級和左邊的萬級分開。",
      "萬級是 703。個級是 0050，5 在十位。",
      "703 個萬加上 50。對應的數名是「七百零三萬零五十」。",
    ],
    explanation: "萬級 703 讀作「七百零三萬」，個級的 5 在十位，代表五十。合起來是「七百零三萬零五十」。",
  },
  {
    id: "orig-g4s1-u01-read-02",
    revision: 1,
    phase: "practice",
    prompt: "星庫的紀錄剛好是整萬。看萬級的每一位，選出對應的中文數名。",
    answer: "40600000",
    choices: [
      { value: 40060000, label: "四千零六萬" },
      { value: 4060000, label: "四百零六萬" },
      { value: 40600000, label: "四千零六十萬" },
    ],
    hints: [
      "個級的四位都是 0，先看萬級的數字。",
      "萬級是 4060。它表示有四千零六十個萬。",
      "4060 個萬，個級是 0，對應的數名是「四千零六十萬」。",
    ],
    explanation: "萬級是 4060，讀作「四千零六十萬」。個級是 0000，數名到「萬」就讀完了。",
  },
  {
    id: "orig-g4s1-u01-read-03",
    revision: 1,
    phase: "transfer",
    prompt: "科學館的模擬報表記錄了一個參觀總人次。看數字，選出對應的中文數名。",
    answer: "35040608",
    choices: [
      { value: 35040608, label: "三千五百零四萬零六百零八" },
      { value: 35400608, label: "三千五百四十萬零六百零八" },
      { value: 35040680, label: "三千五百零四萬零六百八十" },
    ],
    hints: [
      "先在心裡從右數四位，再分別看兩級。",
      "萬級是 3504。個級是 0608，6 在百位，8 在個位。",
      "3504 個萬加 608，對應的數名是「三千五百零四萬零六百零八」。",
    ],
    explanation: "萬級 3504 是「三千五百零四萬」。個級有六百和八，合起來是「三千五百零四萬零六百零八」。",
  },
  {
    id: "orig-g4s1-u01-read-04",
    revision: 1,
    phase: "transfer",
    prompt: "城市圖書館的模擬報表記錄了一個借閱總次數。看數字，選出對應的中文數名。",
    answer: "81070000",
    choices: [
      { value: 81700000, label: "八千一百七十萬" },
      { value: 81070000, label: "八千一百零七萬" },
      { value: 81070007, label: "八千一百零七萬零七" },
    ],
    hints: [
      "注意右邊四個 0。7 在萬級還是個級？",
      "萬級是 8107，個級是 0000。",
      "8107 個萬，個級是 0，對應的數名是「八千一百零七萬」。",
    ],
    explanation: "8107 是「八千一百零七」，所在的級是萬級。個級全是 0，所以數名讀到「萬」為止。",
  },
];

export const READING_UNIT = {
  unitId: "g4-s1-math-read-draft-01",
  contentVersion: 1,
  questions,
  parseAnswer: (value: string, index: number) =>
    questions[index]?.choices.some(choice => String(choice.value) === value) ? value : null,
} satisfies UnitDefinition;
