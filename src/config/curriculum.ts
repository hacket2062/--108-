import manifest from "../../curriculum-manifest.json";
import { DEMO_TUTORIAL_QUESTIONS } from "../data/questions";
/**
 * 教材版本與核對狀態管理（與 curriculum-manifest.json 同步）
 *
 * 規則：
 * 1. 出版社已定為康軒，但學年度、英語系列、冊別與正式單元目錄尚待核對。
 * 2. 未取得可信目錄前，不得虛構正式單元名稱或課綱代碼。
 * 3. 「待核對」資料僅呈現於開發管理檢視，不將空關卡交給孩子遊玩。
 */

export type SubjectId = "math" | "chinese" | "english" | "science";

export type VerificationStatus =
  "待核對" | "未完成教材對照（僅供工程與玩法驗證）" | "原創草稿待審核";

export interface TermSlot {
  id: string;
  grade: 4 | 5 | 6;
  semester: "上學期" | "下學期";
  label: string;
  shortLabel: string;
  isActiveInCurrentPhase: boolean;
  statusNote: string;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  academyHall: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  hasPlayableStage: boolean;
  childStatusMessage: string;
}

export interface CurriculumRecord {
  id: string;
  academicYear: string;
  publisher: "康軒";
  subject: "國語" | "數學" | "英語" | "自然";
  subjectId: SubjectId;
  series: string;
  volume: string;
  grade: 4;
  semester: "上學期";
  unit: string;
  competency: string;
  source: string;
  verificationStatus: VerificationStatus;
  playableForKids: boolean;
}

export interface StageNode {
  id: string;
  subjectId: SubjectId;
  termId: string;
  title: string;
  subtitle: string;
  isDemoOnly: boolean;
  isAlignedToTextbook: false;
  alignmentNotice: string;
  estimatedMinutes: number;
  questionCount: number;
}

export const CURRICULUM_POLICY = {
  publisher: "康軒" as const,
  academicYear: "待核對",
  syncDisclaimer:
    "出版社已優先定為康軒，惟學年度、英語系列與冊別尚待核對；本版本尚未與特定年度課本完成同步。",
  demoDisclaimer:
    "目前開放的「分數魔力教學示範關卡」為原創工程示例，不代表康軒四年級上學期第一單元。",
} as const;

export const TERM_ROADMAP: TermSlot[] = [
  {
    id: "g4-s1",
    grade: 4,
    semester: "上學期",
    label: "四年級上學期",
    shortLabel: "四上",
    isActiveInCurrentPhase: true,
    statusNote: "本輪骨架與示範關卡",
  },
  {
    id: "g4-s2",
    grade: 4,
    semester: "下學期",
    label: "四年級下學期",
    shortLabel: "四下",
    isActiveInCurrentPhase: false,
    statusNote: "依序規劃中",
  },
  {
    id: "g5-s1",
    grade: 5,
    semester: "上學期",
    label: "五年級上學期",
    shortLabel: "五上",
    isActiveInCurrentPhase: false,
    statusNote: "依序規劃中",
  },
  {
    id: "g5-s2",
    grade: 5,
    semester: "下學期",
    label: "五年級下學期",
    shortLabel: "五下",
    isActiveInCurrentPhase: false,
    statusNote: "依序規劃中",
  },
  {
    id: "g6-s1",
    grade: 6,
    semester: "上學期",
    label: "六年級上學期",
    shortLabel: "六上",
    isActiveInCurrentPhase: false,
    statusNote: "依序規劃中",
  },
  {
    id: "g6-s2",
    grade: 6,
    semester: "下學期",
    label: "六年級下學期",
    shortLabel: "六下",
    isActiveInCurrentPhase: false,
    statusNote: "依序規劃中",
  },
];

export const SUBJECTS: SubjectMeta[] = [
  {
    id: "math",
    name: "數學",
    academyHall: "星算浮島",
    accentBg: "bg-sky-100",
    accentBorder: "border-sky-600",
    accentText: "text-sky-900",
    hasPlayableStage: true,
    childStatusMessage:
      "目前開放 1 個原創教學示範關卡，正式單元核對後陸續上架。",
  },
  {
    id: "chinese",
    name: "國語",
    academyHall: "文心書閣",
    accentBg: "bg-amber-100",
    accentBorder: "border-amber-600",
    accentText: "text-amber-900",
    hasPlayableStage: false,
    childStatusMessage:
      "國語冒險關卡正在籌備中，待教材目錄確認後開放，敬請期待！",
  },
  {
    id: "english",
    name: "英語",
    academyHall: "風語塔樓",
    accentBg: "bg-indigo-100",
    accentBorder: "border-indigo-600",
    accentText: "text-indigo-900",
    hasPlayableStage: false,
    childStatusMessage:
      "英語冒險關卡正在籌備中，待確認康軒英語系列與冊別後開放！",
  },
  {
    id: "science",
    name: "自然",
    academyHall: "清泉工坊",
    accentBg: "bg-emerald-100",
    accentBorder: "border-emerald-600",
    accentText: "text-emerald-900",
    hasPlayableStage: false,
    childStatusMessage:
      "自然探索關卡正在籌備中，待教材目錄確認後開放，敬請期待！",
  },
];

/**
 * 孩子端可見的可玩關卡清單：
 * 嚴格只放入已完成實作的關卡，不放空關卡給孩子點擊。
 */
export const PLAYABLE_STAGES: StageNode[] = [
  {
    id: "g4-s1-math-demo-01",
    subjectId: "math",
    termId: "g4-s1",
    title: "分數魔力教學試煉",
    subtitle: "原創同分母分數示例｜認識進攻、防護與魔力剩餘",
    isDemoOnly: true,
    isAlignedToTextbook: false,
    alignmentNotice: "原創教學示例（尚未完成康軒教材對照，非四上第一單元）",
    estimatedMinutes: 3,
    questionCount: DEMO_TUTORIAL_QUESTIONS.length,
  },
];

/**
 * 開發管理與教材核對資料表（完整保留 11 個必要欄位）
 */
const SUBJECT_IDS = {
  國語: "chinese",
  數學: "math",
  英語: "english",
  自然: "science",
} as const;
export const CURRICULUM_RECORDS: CurriculumRecord[] = manifest.records.map(
  (row) =>
    ({
      ...row,
      subjectId: SUBJECT_IDS[row.subject as keyof typeof SUBJECT_IDS],
    }) as CurriculumRecord,
);

export function getPlayableStages(
  termId: string,
  subjectId: SubjectId,
): StageNode[] {
  return PLAYABLE_STAGES.filter(
    (stage) => stage.termId === termId && stage.subjectId === subjectId,
  );
}
