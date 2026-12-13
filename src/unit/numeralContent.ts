export const UNIT_ID = "g4-s1-math-numeral-draft-01";
export const CONTENT_VERSION = 1;
export const CONTENT_STATUS = "original_draft_pending_review";

interface NumeralQuestion {
  id: string;
  phase: "practice" | "transfer";
  revision: number;
  prompt: string;
  answer: string;
  hints: readonly [string, string, string];
  explanation: string;
}

export const QUESTIONS: readonly NumeralQuestion[] = [
  {
    id: "orig-g4s1-u01-draft-01",
    phase: "practice",
    revision: 2,
    prompt: "星算浮島能源塔今日收集了「三百零五萬二千」顆星塵。請寫出對應的數字。",
    answer: "3052000",
    hints: [
      "在「萬」前後分開，先找三百零五萬，再看二千。",
      "萬級是 305。個級的二千要寫成四位 2000。",
      "305 個萬加 2000，也就是 3050000 ＋ 2000 ＝ 3052000。",
    ],
    explanation: "萬級的 305 接上個級的 2000。個級的百、十、個位用 0 佔位。",
  },
  {
    id: "orig-g4s1-u01-draft-02",
    phase: "practice",
    revision: 2,
    prompt: "星庫護盾的數字密碼是「四千零八萬零六十」。請寫出對應的數字。",
    answer: "40080060",
    hints: [
      "先把萬級和個級分開。個級有千、百、十、個四個位置。",
      "四千零八是 4008。六十在個級寫成 0060。",
      "4008 個萬加 60，也就是 40080000 ＋ 60 ＝ 40080060。",
    ],
    explanation: "萬級是 4008，個級是 0060。空著的位子都要用 0 補上，十位才會是 6。",
  },
  {
    id: "orig-g4s1-u01-transfer-01",
    phase: "transfer",
    revision: 2,
    prompt: "科學博物館特展的模擬報表寫著「一千零六萬零八百」人次。電子看板應顯示哪個數字？",
    answer: "10060800",
    hints: [
      "在心裡把「萬」字前後分開，確認個級有四個位置。",
      "一千零六是 1006。八百在個級寫成 0800。",
      "1006 個萬加 800，也就是 10060000 ＋ 800 ＝ 10060800。",
    ],
    explanation: "個級的百位是 8，千、十、個位以 0 佔位，所以個級是 0800。",
  },
  {
    id: "orig-g4s1-u01-transfer-03",
    phase: "transfer",
    revision: 1,
    prompt: "城市閱讀活動的模擬總表記錄「二千零七萬零四十」次借閱。請寫出對應的數字。",
    answer: "20070040",
    hints: [
      "先分開萬級與個級，注意最後讀的是四十。",
      "萬級是 2007。四十在個級寫成 0040。",
      "2007 個萬加 40，也就是 20070000 ＋ 40 ＝ 20070040。",
    ],
    explanation: "萬級與個級的空位各自補 0。個級的 4 放在十位，所以寫成 0040。",
  },
];
