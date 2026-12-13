import type { FontScale } from "../config/assets";
import type { SubjectId } from "../config/curriculum";
import {
  DEMO_STAGE_ID,
  ENEMY_MAX_HP,
  getEnemyIntentForTurn,
  MAX_BATTLE_TURNS,
  PLAYER_MAX_HP,
  type ActionType,
  type BattleState,
} from "../game/battle";
import { getQuestionByIndex } from "../data/questions";
export const SAVE_KEY = "zhiguang_108_khs_r1_save_v1";
export const BACKUP_KEY = SAVE_KEY + "_last_good";
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
export interface ActiveBattleSnapshot {
  battle: BattleState;
  questionIndex: number;
  selectedAction: ActionType | null;
  wrongAttempts: number;
  hintsRequestedThisTurn: number;
  countedCells: number[];
  hintLevel: 0 | 1 | 2 | 3;
  isPaused: boolean;
  savedAt: string;
  phase: "answering" | "review";
  answerOptionId: string | null;
}
export interface SaveData {
  version: 2;
  clearCount: number;
  bestTurns: number | null;
  bestFirstTryRate: number | null;
  tutorialSeen: boolean;
  fontScale: FontScale;
  muted: boolean;
  lastSubjectId: SubjectId;
  activeBattle: ActiveBattleSnapshot | null;
  lastSavedAt: string | null;
}
export type SaveUiStatus = "unsaved" | "saving" | "saved" | "error";
export interface SaveOperationResult {
  ok: boolean;
  data: SaveData;
  savedAt: string | null;
  raw?: string;
  errorMessage?: string;
}
export const DEFAULT_SAVE: SaveData = {
  version: 2,
  clearCount: 0,
  bestTurns: null,
  bestFirstTryRate: null,
  tutorialSeen: false,
  fontScale: "md",
  muted: true,
  lastSubjectId: "math",
  activeBattle: null,
  lastSavedAt: null,
};
export function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
const int = (x: unknown, min: number, max: number): x is number =>
  Number.isSafeInteger(x) && Number(x) >= min && Number(x) <= max;
const date = (x: unknown) =>
  typeof x === "string" && x.length <= 40 && Number.isFinite(Date.parse(x));
const obj = (x: unknown): x is Record<string, any> =>
  !!x && typeof x === "object" && !Array.isArray(x);
function baseValid(v: Record<string, any>): boolean {
  return (
    int(v.clearCount, 0, 1e9) &&
    (v.bestTurns === null || int(v.bestTurns, 1, 1e6)) &&
    (v.bestFirstTryRate === null || int(v.bestFirstTryRate, 0, 100)) &&
    typeof v.tutorialSeen === "boolean" &&
    ["sm", "md", "lg"].includes(v.fontScale) &&
    typeof v.muted === "boolean" &&
    ["math", "chinese", "english", "science"].includes(v.lastSubjectId) &&
    (v.lastSavedAt === null || date(v.lastSavedAt))
  );
}
export function isValidSnapshot(v: unknown): v is ActiveBattleSnapshot {
  if (!obj(v) || !obj(v.battle)) return false;
  const b = v.battle;
  if (
    b.stageId !== DEMO_STAGE_ID ||
    typeof b.runId !== "string" ||
    b.runId.length < 1 ||
    b.runId.length > 128 ||
    b.status !== "playing" ||
    !int(b.turn, 1, MAX_BATTLE_TURNS) ||
    !int(b.playerHp, 1, PLAYER_MAX_HP) ||
    b.playerMaxHp !== PLAYER_MAX_HP ||
    b.playerShield !== 0 ||
    !int(b.enemyHp, 1, ENEMY_MAX_HP) ||
    b.enemyMaxHp !== ENEMY_MAX_HP ||
    !int(b.totalQuestionsAnswered, 0, MAX_BATTLE_TURNS - 1) ||
    b.turn !== b.totalQuestionsAnswered + 1 ||
    !int(b.firstTryCorrect, 0, b.totalQuestionsAnswered) ||
    !int(b.totalHintsUsed, 0, 2 * 999 * MAX_BATTLE_TURNS) ||
    typeof b.lastLog !== "string" ||
    b.lastLog.length > 2000 ||
    b.endReason !== undefined ||
    !obj(b.enemyIntent)
  )
    return false;
  const expected = getEnemyIntentForTurn(b.turn);
  if (
    Object.keys(expected).some(
      (k) => b.enemyIntent[k] !== expected[k as keyof typeof expected],
    )
  )
    return false;
  if (
    !int(v.questionIndex, 0, MAX_BATTLE_TURNS - 1) ||
    v.questionIndex !== b.totalQuestionsAnswered ||
    ![null, "attack", "defend"].includes(v.selectedAction) ||
    !int(v.wrongAttempts, 0, 999) ||
    !int(v.hintsRequestedThisTurn, 0, 999) ||
    !int(v.hintLevel, 0, 3) ||
    typeof v.isPaused !== "boolean" ||
    !date(v.savedAt) ||
    !["answering", "review"].includes(v.phase) ||
    !Array.isArray(v.countedCells)
  )
    return false;
  const q = getQuestionByIndex(v.questionIndex),
    remaining = q.startNumerator - q.usedNumerator;
  if (
    v.countedCells.length > remaining ||
    new Set(v.countedCells).size !== v.countedCells.length ||
    !v.countedCells.every((n: unknown) => int(n, 0, remaining - 1))
  )
    return false;
  if ((v.wrongAttempts > 0 || v.hintsRequestedThisTurn > 0) !== v.hintLevel > 0)
    return false;
  if (v.phase === "answering") return v.answerOptionId === null;
  const choice = q.options.find((o) => o.id === v.answerOptionId);
  return (
    !!v.selectedAction &&
    !!choice &&
    choice.value.numerator === q.answer.numerator &&
    choice.value.denominator === q.answer.denominator
  );
}
export function isValidSave(v: unknown): v is SaveData {
  return (
    obj(v) &&
    v.version === 2 &&
    baseValid(v) &&
    (v.activeBattle === null || isValidSnapshot(v.activeBattle))
  );
}
export interface LoadResult {
  data: SaveData;
  loadedFromStorage: boolean;
  raw: string | null;
  issue: string | null;
  canWrite: boolean;
}
export function loadSaveData(
  storage: StorageLike | null = defaultStorage(),
): LoadResult {
  let raw: string | null = null;
  const fresh = { ...DEFAULT_SAVE };
  if (!storage)
    return {
      data: fresh,
      loadedFromStorage: false,
      raw,
      issue: "無法使用本機儲存，請使用可儲存的瀏覽器。",
      canWrite: false,
    };
  try {
    raw = storage.getItem(SAVE_KEY);
    if (raw === null)
      return {
        data: fresh,
        loadedFromStorage: false,
        raw,
        issue: null,
        canWrite: true,
      };
    const v = JSON.parse(raw);
    if (isValidSave(v))
      return {
        data: v,
        loadedFromStorage: true,
        raw,
        issue: null,
        canWrite: true,
      };
    if (obj(v) && v.version === 1 && baseValid(v))
      return {
        data: {
          ...fresh,
          clearCount: v.clearCount,
          fontScale: v.fontScale,
          muted: v.muted,
          lastSubjectId: v.lastSubjectId,
        },
        loadedFromStorage: false,
        raw,
        canWrite: false,
        issue:
          "這是舊版存檔。戰鬥與練習統計規則已更新；可先匯出舊檔，再備份並開始新版。累計通關與偏好設定會保留，進行中的舊局及舊最佳紀錄保留於備份。",
      };
    return {
      data: fresh,
      loadedFromStorage: false,
      raw,
      canWrite: false,
      issue:
        obj(v) && v.version > 2
          ? "存檔來自較新版本，已停止寫入，請先匯出保存。"
          : "存檔內容不完整或格式錯誤，已停止寫入以保留原始資料。",
    };
  } catch {
    return {
      data: fresh,
      loadedFromStorage: false,
      raw,
      canWrite: false,
      issue: "存檔無法讀取，已停止寫入。原始資料未被覆蓋。",
    };
  }
}
export function saveWithVerification(
  next: SaveData,
  storage: StorageLike | null = defaultStorage(),
  expectedRaw?: string | null,
): SaveOperationResult {
  const fail = (message: string): SaveOperationResult => ({
    ok: false,
    data: next,
    savedAt: null,
    errorMessage: message,
  });
  if (!storage) return fail("本機儲存空間無法存取，尚未保存。");
  if (!isValidSave(next)) return fail("進度格式檢查未通過，已停止寫入。");
  try {
    const previous = storage.getItem(SAVE_KEY);
    if (expectedRaw !== undefined && previous !== expectedRaw)
      return fail("其他分頁或視窗已更新進度。請匯出目前進度，再重新載入。");
    if (previous !== null) {
      let old: unknown;
      try {
        old = JSON.parse(previous);
      } catch {
        return fail("原始存檔異常，請先備份處理。");
      }
      if (!isValidSave(old))
        return fail("原始存檔版本或格式不同，請先備份處理。");
      storage.setItem(BACKUP_KEY, previous);
      if (storage.getItem(BACKUP_KEY) !== previous)
        return fail("備份驗證失敗，未更新主要存檔。");
    }
    const payload: SaveData = {
      ...next,
      lastSavedAt: new Date().toISOString(),
    };
    const raw = JSON.stringify(payload);
    storage.setItem(SAVE_KEY, raw);
    if (storage.getItem(SAVE_KEY) !== raw)
      return fail("存檔讀回驗證失敗，上一筆有效進度可由備份匯出。");
    return { ok: true, data: payload, savedAt: payload.lastSavedAt, raw };
  } catch {
    return fail("本機寫入失敗（空間不足或儲存遭封鎖），尚未保存。請匯出進度。");
  }
}
/** Call under a Web Lock. No silent reset: UI must offer an explicit backup-and-restart action. */
export function archiveAndReset(
  expected: string | null,
  next: SaveData,
  storage: StorageLike | null = defaultStorage(),
): SaveOperationResult {
  const fail = (message: string): SaveOperationResult => ({
    ok: false,
    data: next,
    savedAt: null,
    errorMessage: message,
  });
  if (!storage || !isValidSave(next)) return fail("無法備份及重新開始。");
  try {
    if (storage.getItem(SAVE_KEY) !== expected)
      return fail("存檔已變更，請重新載入後處理。");
    if (expected !== null) {
      const key = SAVE_KEY + "_archive_" + Date.now();
      storage.setItem(key, expected);
      if (storage.getItem(key) !== expected)
        return fail("備份未通過驗證，保留原檔。");
    }
    const payload = { ...next, lastSavedAt: new Date().toISOString() },
      raw = JSON.stringify(payload);
    storage.setItem(SAVE_KEY, raw);
    if (storage.getItem(SAVE_KEY) !== raw)
      return fail("寫入驗證失敗，原始資料已另存備份。");
    return { ok: true, data: payload, savedAt: payload.lastSavedAt, raw };
  } catch {
    return fail("備份或寫入失敗，請先匯出原始存檔。");
  }
}
export function clearAllSaveData(
  storage: StorageLike | null = defaultStorage(),
): SaveOperationResult {
  try {
    if (!storage) throw Error();
    storage.removeItem(SAVE_KEY);
    if (storage.getItem(SAVE_KEY) !== null) throw Error();
    return { ok: true, data: { ...DEFAULT_SAVE }, savedAt: null };
  } catch {
    return {
      ok: false,
      data: { ...DEFAULT_SAVE },
      savedAt: null,
      errorMessage: "清除存檔失敗。",
    };
  }
}
export function formatSavedTime(iso: string | null): string {
  return iso && date(iso)
    ? new Date(iso).toLocaleTimeString("zh-Hant", { hour12: false })
    : "";
}
