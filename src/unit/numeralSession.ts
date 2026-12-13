import { CONTENT_VERSION, QUESTIONS, UNIT_ID } from "./numeralContent";

export const MAX_DRAFT_LENGTH = 128;
export type HintLevel = 0 | 1 | 2 | 3;

interface QuestionRecord {
  questionId: string;
  revision: number;
  repeated: boolean;
  supportExposed: boolean;
  hintLevel: HintLevel;
  firstAnswer: { value: string; correct: boolean } | null;
  wrongAttempts: number;
  correct: boolean;
  reviewConfirmed: boolean;
}

export interface UnitSave {
  schemaVersion: 1;
  unitId: typeof UNIT_ID;
  contentVersion: typeof CONTENT_VERSION;
  runId: string;
  questionId: string | null;
  phase: "answer" | "review" | "summary";
  draft: string;
  seenQuestionIds: string[];
  records: QuestionRecord[];
}

export function normalizeDigits(value: string) {
  return value.trim().replace(/[０-９]/g, digit =>
    String.fromCharCode(digit.charCodeAt(0) - 0xfee0),
  );
}

export function isNumeral(value: unknown): value is string {
  return typeof value === "string" && /^(0|[1-9][0-9]{0,7})$/.test(value);
}

function activateQuestion(save: UnitSave, index: number): UnitSave {
  const question = QUESTIONS[index];
  const repeated = save.seenQuestionIds.includes(question.id);
  const records = [...save.records];
  records[index] = {
    ...records[index],
    repeated,
    supportExposed: question.phase === "practice",
  };
  return {
    ...save,
    records,
    questionId: question.id,
    phase: "answer",
    draft: "",
    seenQuestionIds: repeated ? save.seenQuestionIds : [...save.seenQuestionIds, question.id],
  };
}

export function startUnit(previous: UnitSave | null, runId: string): UnitSave {
  return activateQuestion({
    schemaVersion: 1,
    unitId: UNIT_ID,
    contentVersion: CONTENT_VERSION,
    runId,
    questionId: null,
    phase: "answer",
    draft: "",
    seenQuestionIds: previous?.seenQuestionIds ?? [],
    records: QUESTIONS.map(question => ({
      questionId: question.id,
      revision: question.revision,
      repeated: false,
      supportExposed: false,
      hintLevel: 0,
      firstAnswer: null,
      wrongAttempts: 0,
      correct: false,
      reviewConfirmed: false,
    })),
  }, 0);
}

export type UnitAction =
  | { type: "draft"; value: string }
  | { type: "submit" | "hint" | "confirm" };

export function applyUnitAction(save: UnitSave, action: UnitAction): UnitSave {
  const index = QUESTIONS.findIndex(question => question.id === save.questionId);
  if (save.phase === "summary" || index < 0) return save;
  if (action.type === "confirm") {
    if (save.phase !== "review") return save;
    const records = [...save.records];
    records[index] = { ...records[index], reviewConfirmed: true };
    return index === QUESTIONS.length - 1
      ? { ...save, records, questionId: null, phase: "summary", draft: "" }
      : activateQuestion({ ...save, records }, index + 1);
  }
  if (save.phase !== "answer") return save;
  if (action.type === "draft") return { ...save, draft: action.value.slice(0, MAX_DRAFT_LENGTH) };

  const records = [...save.records];
  const record = records[index];
  if (action.type === "hint") {
    const hintLevel = Math.min(3, record.hintLevel + 1) as HintLevel;
    if (hintLevel === record.hintLevel) return save;
    records[index] = { ...record, hintLevel, supportExposed: true };
    return { ...save, records };
  }
  const value = normalizeDigits(save.draft);
  if (!isNumeral(value)) return save;
  const correct = value === QUESTIONS[index].answer;
  records[index] = {
    ...record,
    firstAnswer: record.firstAnswer ?? { value, correct },
    wrongAttempts: correct ? record.wrongAttempts : Math.min(999, record.wrongAttempts + 1),
    correct,
  };
  return { ...save, records, phase: correct ? "review" : "answer", draft: "" };
}

export function summarize(save: UnitSave) {
  const finished = save.records.filter(record => record.reviewConfirmed);
  const transfer = finished.filter(record => QUESTIONS.find(q => q.id === record.questionId)?.phase === "transfer");
  return {
    practice: finished.length - transfer.length,
    independent: transfer.filter(r => r.firstAnswer?.correct && !r.supportExposed && !r.repeated).length,
    retried: finished.filter(r => r.wrongAttempts > 0).length,
    hinted: finished.filter(r => r.hintLevel === 1 || r.hintLevel === 2).length,
    demonstrated: finished.filter(r => r.hintLevel === 3).length,
    repeated: finished.filter(r => r.repeated).length,
  };
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isUnitSave(value: unknown): value is UnitSave {
  if (!object(value) || value.schemaVersion !== 1 || value.unitId !== UNIT_ID ||
    value.contentVersion !== CONTENT_VERSION || typeof value.runId !== "string" ||
    !value.runId || value.runId.length > 128 || typeof value.draft !== "string" ||
    value.draft.length > MAX_DRAFT_LENGTH || !Array.isArray(value.seenQuestionIds) ||
    !Array.isArray(value.records) || value.records.length !== QUESTIONS.length) return false;
  const seen = new Set(value.seenQuestionIds);
  if (seen.size !== value.seenQuestionIds.length ||
    [...seen].some(id => !QUESTIONS.some(q => q.id === id))) return false;
  const current = value.phase === "summary" ? QUESTIONS.length : QUESTIONS.findIndex(q => q.id === value.questionId);
  if (current < 0 || !(value.phase === "answer" || value.phase === "review" || value.phase === "summary") ||
    (value.phase === "summary" && value.questionId !== null) ||
    (value.phase !== "answer" && value.draft !== "")) return false;

  return value.records.every((r: unknown, index: number) => {
    const q = QUESTIONS[index];
    if (!object(r) || r.questionId !== q.id || r.revision !== q.revision ||
      typeof r.repeated !== "boolean" || typeof r.supportExposed !== "boolean" ||
      typeof r.wrongAttempts !== "number" || !Number.isInteger(r.wrongAttempts) ||
      r.wrongAttempts < 0 || r.wrongAttempts > 999 ||
      ![0, 1, 2, 3].some(level => level === r.hintLevel)) return false;
    const visited = index <= current;
    const confirmed = index < current;
    const correct = confirmed || (index === current && value.phase === "review");
    if (r.reviewConfirmed !== confirmed || r.correct !== correct ||
      r.supportExposed !== (visited && (q.phase === "practice" || r.hintLevel !== 0)) ||
      (visited && !seen.has(q.id)) || (!visited && (r.repeated || r.hintLevel !== 0))) return false;
    if (r.firstAnswer === null) return !correct && r.wrongAttempts === 0;
    return visited && object(r.firstAnswer) && isNumeral(r.firstAnswer.value) &&
      r.firstAnswer.correct === (r.firstAnswer.value === q.answer) &&
      (r.firstAnswer.correct ? correct && r.wrongAttempts === 0 : r.wrongAttempts > 0);
  });
}
