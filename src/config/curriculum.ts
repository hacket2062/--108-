import manifest from "../../curriculum-manifest.json";
import rawCurriculumIndex from "../data/knsh-g4-115-index.json";
import { DEMO_TUTORIAL_QUESTIONS } from "../data/questions";

/**
 * 教材索引、版本顯示、三階段狀態與開放門檻管理
 *
 * 原則：
 * 1. 115 學年度（2026–2027）與英語 Wonder World 第3／4冊皆為暫定候選，尚未取得學校與實體課本確認。
 * 2. 嚴格區分三種獨立狀態：公開資料已查核（evidenceStatus）、實際課本已核對（schoolBookConfirmed /
 *    fullTocConfirmed / alignmentApproved）、遊戲教材已通過學科審核（contentReviewStatus / releaseEnabled）。
 * 3. evidenceStatus 只代表公開資料查核，絕不得據此將 alignmentApproved、schoolBookConfirmed 或
 *    releaseEnabled 改為 true。
 * 4. 保留 JSON 原有 null 與空陣列，統一顯示為「待補」，不補造課綱代碼、生字表、字彙、句型、節慶、頁碼或審核人。
 * 5. 孩子端絕不顯示可點擊的空關卡；成人教材檢視頁才顯示待核對索引與來源。
 */

export type SubjectId = "math" | "chinese" | "english" | "science";
export type SemesterNumber = 1 | 2;
export type UnitKind = "lesson" | "reading" | "unit" | "warmup" | "review";
export type EvidenceStatus =
  | "publisher_outline_checked"
  | "school_plan_checked"
  | "series_official_toc_school_plan_checked";
export type ContentReviewStatus =
  | "not_started"
  | "draft"
  | "in_review"
  | "approved";
export type SourceKind =
  | "publisher"
  | "school_plan"
  | "teacher_resource"
  | "education_authority";
export type ReleaseRequirementId =
  | "school_book_match"
  | "independent_subject_review"
  | "original_content_review"
  | "interaction_and_save_tests";

export const MISSING_FIELD_LABEL = "待補" as const;

export interface CurriculumBaseline {
  academicYear: number;
  gregorianSpan: string;
  status: string;
  school: string | null;
  schoolSelectionConfirmed: boolean;
  allSubjectsPublisherPreference: string;
  englishSeriesCandidate: string;
  englishVolumes: {
    semester1: number;
    semester2: number;
  };
}

export interface CurriculumReleasePolicy {
  defaultEnabled: boolean;
  requires: ReleaseRequirementId[];
  doNotGenerateUnverifiedCurriculumCodes: boolean;
}

export interface CurriculumSource {
  id: string;
  title: string;
  url: string;
  kind: SourceKind;
  scope: string;
}

export interface CurriculumUnit {
  id: string;
  displayOrder: number;
  kind: UnitKind;
  number: number | null;
  title: string;
  group: string | null;
  scopeSummary: string | null;
  evidenceStatus: EvidenceStatus;
  sourceIds: string[];
  alignmentApproved: boolean;
  contentReviewStatus: ContentReviewStatus;
  releaseEnabled: boolean;
  pageRange: string | null;
  curriculumCodes: string[];
  learningObjectives: string[];
  questions: unknown[];
}

export interface CurriculumBook {
  id: string;
  academicYear: number;
  publisher: string;
  grade: number;
  semester: SemesterNumber;
  subject: SubjectId;
  volume: string;
  series: string | null;
  evidenceStatus: EvidenceStatus;
  schoolBookConfirmed: boolean;
  fullTocConfirmed: boolean;
  sourceIds: string[];
  units: CurriculumUnit[];
  supplementsPending: string[];
  groupNameNotes?: string;
}

export interface CurriculumIndex {
  schemaVersion: number;
  documentVersion: string;
  generatedOn: string;
  title: string;
  purpose: string;
  baseline: CurriculumBaseline;
  developmentOrder: string[];
  releasePolicy: CurriculumReleasePolicy;
  limitations: string[];
  sources: CurriculumSource[];
  books: CurriculumBook[];
}

export interface ThreeStageStatus {
  publicSource: {
    checked: boolean;
    code: EvidenceStatus;
    label: string;
    detail: string;
  };
  physicalBook: {
    confirmed: boolean;
    schoolBookConfirmed: boolean;
    fullTocConfirmed: boolean;
    alignmentApproved: boolean;
    label: string;
  };
  gameContent: {
    approved: boolean;
    released: boolean;
    reviewStatus: ContentReviewStatus;
    label: string;
  };
}

export interface ReleaseGateCheck {
  id: string;
  label: string;
  passed: boolean;
}

export interface UnitReleaseEvaluation {
  canRelease: boolean;
  checks: ReleaseGateCheck[];
  blockingReasons: string[];
}

export interface CurriculumIndexValidationResult {
  valid: boolean;
  errors: string[];
  bookCount: number;
  unitCount: number;
  semester1BookCount: number;
  semester2BookCount: number;
  semester1UnitCount: number;
  semester2UnitCount: number;
  releasedUnitCount: number;
  unapprovedReleaseViolations: string[];
}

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
  semester: "上學期" | "下學期";
  unit: string;
  competency: string;
  source: string;
  verificationStatus: string;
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

export const CURRICULUM_INDEX: CurriculumIndex =
  rawCurriculumIndex as CurriculumIndex;

export const SUBJECT_LABELS: Record<SubjectId, "國語" | "數學" | "英語" | "自然"> = {
  chinese: "國語",
  math: "數學",
  english: "英語",
  science: "自然",
};

export const SEMESTER_LABELS: Record<SemesterNumber, string> = {
  1: "四年級上學期（優先開發）",
  2: "四年級下學期（僅建立索引）",
};

export const RELEASE_REQUIREMENT_LABELS: Record<ReleaseRequirementId, string> = {
  school_book_match: "實體課本與學校選書比對完成",
  independent_subject_review: "獨立學科審題通過",
  original_content_review: "原創題目、解析與素材審核通過",
  interaction_and_save_tests: "互動流程與存檔恢復測試通過",
};

export const EVIDENCE_STATUS_LABELS: Record<EvidenceStatus, string> = {
  publisher_outline_checked: "公開資料已查核（出版社簡介）",
  school_plan_checked: "公開資料已查核（學校教學計畫）",
  series_official_toc_school_plan_checked:
    "公開資料已查核（系列官方與課程計畫）",
};

export const CONTENT_REVIEW_STATUS_LABELS: Record<ContentReviewStatus, string> = {
  not_started: "未開始",
  draft: "原創草稿撰寫中",
  in_review: "獨立學科審核中",
  approved: "已通過獨立審核",
};

export const SOURCE_KIND_LABELS: Record<SourceKind, string> = {
  publisher: "出版社公開簡介／目錄",
  school_plan: "學校公開課程計畫",
  teacher_resource: "教師公開整理（僅交叉核對）",
  education_authority: "教育主管機關公告",
};

export const UNIT_KIND_LABELS: Record<UnitKind, string> = {
  lesson: "主課文",
  reading: "閱讀階梯",
  unit: "主單元",
  warmup: "暖身單元",
  review: "複習單元",
};

export const CURRICULUM_POLICY = {
  publisher: CURRICULUM_INDEX.baseline.allSubjectsPublisherPreference,
  academicYear: `${CURRICULUM_INDEX.baseline.academicYear}（${CURRICULUM_INDEX.baseline.gregorianSpan}，暫定基準，待確認）`,
  englishSeriesCandidate: `${CURRICULUM_INDEX.baseline.englishSeriesCandidate}（候選：四上第 ${CURRICULUM_INDEX.baseline.englishVolumes.semester1} 冊／四下第 ${CURRICULUM_INDEX.baseline.englishVolumes.semester2} 冊，尚未確認學校選書）`,
  syncDisclaimer: manifest.curriculumPolicy.syncDisclaimer,
  threeStateRule: manifest.curriculumPolicy.threeStateRule,
  demoDisclaimer:
    "目前開放的「分數魔力教學試煉」僅為原創同分母分數工程試玩，非康軒四上第一單元，也不代表已完成四上第九單元「分數」或四下第七單元「等值分數」。",
} as const;

export const TERM_ROADMAP: TermSlot[] = [
  {
    id: "g4-s1",
    grade: 4,
    semester: "上學期",
    label: "四年級上學期",
    shortLabel: "四上",
    isActiveInCurrentPhase: true,
    statusNote: "優先開發（開放 1 個工程試玩，正式單元待核對）",
  },
  {
    id: "g4-s2",
    grade: 4,
    semester: "下學期",
    label: "四年級下學期",
    shortLabel: "四下",
    isActiveInCurrentPhase: false,
    statusNote: "已建立 115 暫定索引（待核對，暫不開放孩子遊玩）",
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
      "目前開放 1 個原創同分母分數工程試玩關卡；正式單元須待實體課本核對與獨立審核後開放。",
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
      "國語冒險關卡正在籌備中，待實體課本核對並完成原創文本審核後開放，敬請期待！",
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
      "英語冒險關卡正在籌備中，待確認學校實際選用系列與冊別後開放！",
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
      "自然探索關卡正在籌備中，待實體課本核對與獨立學科審核後開放，敬請期待！",
  },
];

/**
 * 孩子端可見的試玩關卡清單：
 * 嚴格只放入已完成實作的工程試玩關卡，不把待核對或未審核的正式空關卡交給孩子點擊。
 */
export const PLAYABLE_STAGES: StageNode[] = [
  {
    id: "g4-s1-math-demo-01",
    subjectId: "math",
    termId: "g4-s1",
    title: "分數魔力教學試煉",
    subtitle: "原創同分母分數工程試玩｜認識進攻、防護與魔力剩餘",
    isDemoOnly: true,
    isAlignedToTextbook: false,
    alignmentNotice:
      "原創工程試玩（非四上第一單元；四上第九單元為「分數」、四下第七單元為「等值分數」，本試玩尚未完成課本核對與正式單元審核）",
    estimatedMinutes: 3,
    questionCount: DEMO_TUTORIAL_QUESTIONS.length,
  },
];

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

/**
 * 將 JSON 中的 null / undefined / 空字串 / 空陣列忠實顯示為「待補」，絕不虛構補齊。
 */
export function formatMissingField(
  value: string | readonly unknown[] | number | null | undefined,
): string {
  if (value === null || value === undefined) return MISSING_FIELD_LABEL;
  if (typeof value === "string") {
    return value.trim().length > 0 ? value : MISSING_FIELD_LABEL;
  }
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join("、") : MISSING_FIELD_LABEL;
  }
  return String(value);
}

export function formatBookSeriesLabel(book: Pick<CurriculumBook, "series" | "schoolBookConfirmed">): string {
  if (!book.series) return MISSING_FIELD_LABEL;
  return book.schoolBookConfirmed
    ? book.series
    : `${book.series}（候選，待確認選書）`;
}

/**
 * 明確區分主課文、閱讀階梯、暖身、複習與主單元的編號顯示，避免共用課次編號。
 */
export function formatUnitIndexLabel(
  unit: Pick<CurriculumUnit, "kind" | "number">,
  subject: SubjectId,
): string {
  switch (unit.kind) {
    case "lesson":
      return unit.number !== null ? `第 ${unit.number} 課` : "主課文（編號待補）";
    case "reading":
      return unit.number !== null ? `閱讀階梯 ${unit.number}` : "閱讀階梯";
    case "warmup":
      return "暖身單元";
    case "review":
      return unit.number !== null
        ? subject === "english"
          ? `Review ${unit.number}`
          : `複習 ${unit.number}`
        : "複習單元";
    case "unit":
      return unit.number !== null
        ? subject === "english"
          ? `Unit ${unit.number}`
          : `第 ${unit.number} 單元`
        : "主單元（編號待補）";
  }
}

export function getEvidenceStatusLabel(status: EvidenceStatus): string {
  return EVIDENCE_STATUS_LABELS[status];
}

export function getContentReviewStatusLabel(status: ContentReviewStatus): string {
  return CONTENT_REVIEW_STATUS_LABELS[status];
}

export function getUnitKindLabel(kind: UnitKind): string {
  return UNIT_KIND_LABELS[kind];
}

/**
 * 嚴格分離三種狀態：
 * 1. 公開資料已查核（evidenceStatus）
 * 2. 實際課本已核對（schoolBookConfirmed + fullTocConfirmed + alignmentApproved）
 * 3. 遊戲教材已通過學科審核（contentReviewStatus === 'approved' + releaseEnabled）
 */
export function getThreeStageStatus(
  book: CurriculumBook,
  unit: CurriculumUnit,
): ThreeStageStatus {
  const physicalConfirmed =
    book.schoolBookConfirmed && book.fullTocConfirmed && unit.alignmentApproved;
  const contentApproved = unit.contentReviewStatus === "approved";
  const released =
    physicalConfirmed && contentApproved && unit.releaseEnabled && unit.questions.length > 0;

  return {
    publicSource: {
      checked: true,
      code: unit.evidenceStatus,
      label: EVIDENCE_STATUS_LABELS[unit.evidenceStatus],
      detail: "僅代表已查核公開來源架構，不等於實體課本核對或學校選書確認。",
    },
    physicalBook: {
      confirmed: physicalConfirmed,
      schoolBookConfirmed: book.schoolBookConfirmed,
      fullTocConfirmed: book.fullTocConfirmed,
      alignmentApproved: unit.alignmentApproved,
      label: physicalConfirmed ? "實體課本已核對" : "待實體課本與選書核對",
    },
    gameContent: {
      approved: contentApproved,
      released,
      reviewStatus: unit.contentReviewStatus,
      label: released
        ? "已通過學科審核並開放"
        : `未開放（審核：${CONTENT_REVIEW_STATUS_LABELS[unit.contentReviewStatus]}）`,
    },
  };
}

/**
 * 正式單元開放門檻檢查：
 * 必須同時滿足：
 * - releasePolicy.requires 全數通過（課本比對、獨立學科審題、原創題目與素材審核、互動與存檔測試）
 * - book.schoolBookConfirmed === true 且 book.fullTocConfirmed === true
 * - unit.alignmentApproved === true
 * - unit.contentReviewStatus === "approved"
 * - unit.questions.length > 0
 * - unit.releaseEnabled === true
 *
 * 僅有 evidenceStatus 絕對無法通過開放門檻。
 */
export function evaluateUnitReleaseGate(
  book: CurriculumBook,
  unit: CurriculumUnit,
  completedRequirements: readonly ReleaseRequirementId[] = [],
  policy: CurriculumReleasePolicy = CURRICULUM_INDEX.releasePolicy,
): UnitReleaseEvaluation {
  const completedSet = new Set(completedRequirements);

  const checks: ReleaseGateCheck[] = [
    {
      id: "school_book_confirmed",
      label: "學校實際選書與實體課本已確認（schoolBookConfirmed / fullTocConfirmed）",
      passed: book.schoolBookConfirmed && book.fullTocConfirmed,
    },
    {
      id: "alignment_approved",
      label: "本單元課本對照核准（alignmentApproved）",
      passed: unit.alignmentApproved,
    },
    {
      id: "content_review_approved",
      label: "獨立學科與原創內容審核通過（contentReviewStatus = approved）",
      passed: unit.contentReviewStatus === "approved",
    },
    {
      id: "questions_non_empty",
      label: "已建置並審核原創題目（questions > 0）",
      passed: Array.isArray(unit.questions) && unit.questions.length > 0,
    },
    {
      id: "release_enabled_flag",
      label: "明確開啟正式上架旗標（releaseEnabled = true）",
      passed: unit.releaseEnabled === true,
    },
    ...policy.requires.map((req) => ({
      id: `policy:${req}`,
      label: RELEASE_REQUIREMENT_LABELS[req],
      passed: completedSet.has(req),
    })),
  ];

  const blockingReasons = checks
    .filter((check) => !check.passed)
    .map((check) => check.label);

  return {
    canRelease: blockingReasons.length === 0,
    checks,
    blockingReasons,
  };
}

/**
 * 驗證教材索引完整性與防誤開放規則。
 */
export function validateCurriculumIndex(
  index: CurriculumIndex = CURRICULUM_INDEX,
): CurriculumIndexValidationResult {
  const errors: string[] = [];
  const unapprovedReleaseViolations: string[] = [];
  const sourceIdSet = new Set(index.sources.map((source) => source.id));
  const bookIdSet = new Set<string>();
  const unitIdSet = new Set<string>();

  if (sourceIdSet.size !== index.sources.length) {
    errors.push("sources 中存在重複的來源 ID");
  }

  let semester1BookCount = 0;
  let semester2BookCount = 0;
  let semester1UnitCount = 0;
  let semester2UnitCount = 0;
  let totalUnitCount = 0;
  let releasedUnitCount = 0;

  for (const book of index.books) {
    if (bookIdSet.has(book.id)) {
      errors.push(`重複的冊別 ID：${book.id}`);
    }
    bookIdSet.add(book.id);

    if (book.semester === 1) {
      semester1BookCount += 1;
      semester1UnitCount += book.units.length;
    } else if (book.semester === 2) {
      semester2BookCount += 1;
      semester2UnitCount += book.units.length;
    } else {
      errors.push(`無效學期值：${book.id}`);
    }

    if (!Array.isArray(book.supplementsPending) || book.supplementsPending.length === 0) {
      errors.push(`缺少 supplementsPending 待補清單：${book.id}`);
    }

    for (const sid of book.sourceIds) {
      if (!sourceIdSet.has(sid)) {
        errors.push(`冊別 ${book.id} 引用不存在的來源 ID：${sid}`);
      }
    }

    const kindNumberKeys = new Set<string>();
    let expectedOrder = 1;

    for (const unit of book.units) {
      totalUnitCount += 1;
      if (unitIdSet.has(unit.id)) {
        errors.push(`重複的單元索引 ID：${unit.id}`);
      }
      unitIdSet.add(unit.id);

      if (unit.displayOrder !== expectedOrder) {
        errors.push(
          `冊別 ${book.id} 的單元 ${unit.id} displayOrder 應為 ${expectedOrder}，實際為 ${unit.displayOrder}`,
        );
      }
      expectedOrder += 1;

      const knKey = `${unit.kind}:${unit.number ?? "null"}`;
      if (kindNumberKeys.has(knKey)) {
        errors.push(`冊別 ${book.id} 出現重複的類型與編號組合：${knKey}`);
      }
      kindNumberKeys.add(knKey);

      for (const sid of unit.sourceIds) {
        if (!sourceIdSet.has(sid)) {
          errors.push(`單元 ${unit.id} 引用不存在的來源 ID：${sid}`);
        }
      }

      if (unit.releaseEnabled) {
        releasedUnitCount += 1;
        const gate = evaluateUnitReleaseGate(book, unit, [], index.releasePolicy);
        if (!gate.canRelease) {
          unapprovedReleaseViolations.push(unit.id);
          errors.push(`單元 ${unit.id} 未滿足開放條件卻被標記 releaseEnabled=true`);
        }
      }

      if (unit.alignmentApproved && (!book.schoolBookConfirmed || !book.fullTocConfirmed)) {
        errors.push(
          `單元 ${unit.id} 不可在尚未完成學校選書與完整課本目次確認前標記 alignmentApproved=true`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    bookCount: index.books.length,
    unitCount: totalUnitCount,
    semester1BookCount,
    semester2BookCount,
    semester1UnitCount,
    semester2UnitCount,
    releasedUnitCount,
    unapprovedReleaseViolations,
  };
}

export function getIndexedBooks(filters?: {
  semester?: SemesterNumber | "all";
  subject?: SubjectId | "all";
}): CurriculumBook[] {
  return CURRICULUM_INDEX.books.filter((book) => {
    if (filters?.semester && filters.semester !== "all" && book.semester !== filters.semester) {
      return false;
    }
    if (filters?.subject && filters.subject !== "all" && book.subject !== filters.subject) {
      return false;
    }
    return true;
  });
}

export function getSourceById(sourceId: string): CurriculumSource | undefined {
  return CURRICULUM_INDEX.sources.find((source) => source.id === sourceId);
}

/**
 * 正式教材開放清單（嚴格經過開放門檻檢查）：
 * 目前 70 筆索引皆未完成課本核對與獨立審核，因此一律回傳空陣列，確保不將空關卡暴露給孩子。
 */
export function getPlayableOfficialUnits(
  semester?: SemesterNumber,
  subjectId?: SubjectId,
): Array<{ book: CurriculumBook; unit: CurriculumUnit }> {
  const result: Array<{ book: CurriculumBook; unit: CurriculumUnit }> = [];
  for (const book of CURRICULUM_INDEX.books) {
    if (semester && book.semester !== semester) continue;
    if (subjectId && book.subject !== subjectId) continue;
    for (const unit of book.units) {
      const gate = evaluateUnitReleaseGate(
        book,
        unit,
        [],
        CURRICULUM_INDEX.releasePolicy,
      );
      if (gate.canRelease) {
        result.push({ book, unit });
      }
    }
  }
  return result;
}

export function getPlayableStages(
  termId: string,
  subjectId: SubjectId,
): StageNode[] {
  return PLAYABLE_STAGES.filter(
    (stage) => stage.termId === termId && stage.subjectId === subjectId,
  );
}
