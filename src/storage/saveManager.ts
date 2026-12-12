/**
 * 本機存檔管理（localStorage，無帳號登入、無資料上傳）
 *
 * 誠實保存保證：
 * 1. 每次寫入皆進行 read-back 驗證（寫入後立刻讀回比對內容一致）。
 * 2. 只有驗證成功才回傳 { ok: true }，UI 才能顯示「已保存」。
 * 3. 若瀏覽器禁用儲存、配額不足或讀回不一致，明確回傳 { ok: false, error }，
 *    絕不誤報「已保存」。
 */

import { FontScale } from '../config/assets';
import { SubjectId } from '../config/curriculum';
import { ActionType, BattleState } from '../game/battle';

export const SAVE_KEY = 'zhiguang_108_khs_r1_save_v1';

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
}

export interface SaveData {
  version: 1;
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

export type SaveUiStatus = 'unsaved' | 'saving' | 'saved' | 'error';

export interface SaveOperationResult {
  ok: boolean;
  data: SaveData;
  savedAt: string | null;
  errorMessage?: string;
}

export const DEFAULT_SAVE: SaveData = {
  version: 1,
  clearCount: 0,
  bestTurns: null,
  bestFirstTryRate: null,
  tutorialSeen: false,
  fontScale: 'md',
  muted: false,
  lastSubjectId: 'math',
  activeBattle: null,
  lastSavedAt: null,
};

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

function isValidFontScale(val: unknown): val is FontScale {
  return val === 'sm' || val === 'md' || val === 'lg';
}

function isValidSubject(val: unknown): val is SubjectId {
  return val === 'math' || val === 'chinese' || val === 'english' || val === 'science';
}

function sanitizeActiveBattle(raw: unknown): ActiveBattleSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<ActiveBattleSnapshot>;
  if (!obj.battle || typeof obj.battle !== 'object') return null;
  if (obj.battle.status !== 'playing') return null;
  if (typeof obj.battle.turn !== 'number' || typeof obj.battle.playerHp !== 'number') {
    return null;
  }

  return {
    battle: obj.battle,
    questionIndex: typeof obj.questionIndex === 'number' ? obj.questionIndex : 0,
    selectedAction:
      obj.selectedAction === 'attack' || obj.selectedAction === 'defend'
        ? obj.selectedAction
        : null,
    wrongAttempts: typeof obj.wrongAttempts === 'number' ? obj.wrongAttempts : 0,
    hintsRequestedThisTurn:
      typeof obj.hintsRequestedThisTurn === 'number' ? obj.hintsRequestedThisTurn : 0,
    countedCells: Array.isArray(obj.countedCells)
      ? obj.countedCells.filter((n): n is number => typeof n === 'number')
      : [],
    hintLevel:
      obj.hintLevel === 1 || obj.hintLevel === 2 || obj.hintLevel === 3
        ? obj.hintLevel
        : 0,
    isPaused: Boolean(obj.isPaused),
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
  };
}

export function loadSaveData(storage: StorageLike | null = getDefaultStorage()): {
  data: SaveData;
  loadedFromStorage: boolean;
} {
  if (!storage) {
    return { data: { ...DEFAULT_SAVE }, loadedFromStorage: false };
  }

  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) {
      return { data: { ...DEFAULT_SAVE }, loadedFromStorage: false };
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const normalized: SaveData = {
      version: 1,
      clearCount: typeof parsed.clearCount === 'number' ? Math.max(0, parsed.clearCount) : 0,
      bestTurns: typeof parsed.bestTurns === 'number' ? parsed.bestTurns : null,
      bestFirstTryRate:
        typeof parsed.bestFirstTryRate === 'number' ? parsed.bestFirstTryRate : null,
      tutorialSeen: Boolean(parsed.tutorialSeen),
      fontScale: isValidFontScale(parsed.fontScale) ? parsed.fontScale : 'md',
      muted: Boolean(parsed.muted),
      lastSubjectId: isValidSubject(parsed.lastSubjectId) ? parsed.lastSubjectId : 'math',
      activeBattle: sanitizeActiveBattle(parsed.activeBattle),
      lastSavedAt: typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : null,
    };
    return { data: normalized, loadedFromStorage: true };
  } catch {
    return { data: { ...DEFAULT_SAVE }, loadedFromStorage: false };
  }
}

/**
 * 寫入並進行 read-back 驗證：唯有驗證完全一致才回傳 ok: true。
 */
export function saveWithVerification(
  nextData: SaveData,
  storage: StorageLike | null = getDefaultStorage()
): SaveOperationResult {
  if (!storage) {
    return {
      ok: false,
      data: nextData,
      savedAt: null,
      errorMessage: '本機儲存空間目前無法存取，進度尚未保存。',
    };
  }

  const nowIso = new Date().toISOString();
  const payload: SaveData = {
    ...nextData,
    version: 1,
    lastSavedAt: nowIso,
  };

  try {
    const serialized = JSON.stringify(payload);
    storage.setItem(SAVE_KEY, serialized);
    const readBack = storage.getItem(SAVE_KEY);
    if (readBack !== serialized) {
      return {
        ok: false,
        data: nextData,
        savedAt: null,
        errorMessage: '本機存檔驗證未通過，尚未完成保存。',
      };
    }

    return {
      ok: true,
      data: payload,
      savedAt: nowIso,
    };
  } catch {
    return {
      ok: false,
      data: nextData,
      savedAt: null,
      errorMessage: '本機儲存失敗（可能處於無痕模式或空間不足），尚未保存。',
    };
  }
}

export function clearAllSaveData(
  storage: StorageLike | null = getDefaultStorage()
): SaveOperationResult {
  const fresh: SaveData = { ...DEFAULT_SAVE };
  if (!storage) {
    return {
      ok: false,
      data: fresh,
      savedAt: null,
      errorMessage: '無法存取本機儲存空間。',
    };
  }

  try {
    storage.removeItem(SAVE_KEY);
    const verifyEmpty = storage.getItem(SAVE_KEY);
    if (verifyEmpty !== null) {
      return {
        ok: false,
        data: fresh,
        savedAt: null,
        errorMessage: '清除本機存檔驗證未通過。',
      };
    }
    return { ok: true, data: fresh, savedAt: null };
  } catch {
    return {
      ok: false,
      data: fresh,
      savedAt: null,
      errorMessage: '清除本機存檔失敗。',
    };
  }
}

export function formatSavedTime(isoString: string | null): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('zh-Hant', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  } catch {
    return '';
  }
}
