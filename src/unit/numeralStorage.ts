import { isUnitSave, type UnitSave } from "./numeralSession";

export const UNIT_SAVE_KEY = "zhiguang_108_unit_preview_v1";
export const UNIT_BACKUP_KEY = UNIT_SAVE_KEY + "_last_good";

type StoragePort = Pick<Storage, "getItem" | "setItem">;
export type LoadedUnit = { raw: string | null; save: UnitSave | null };

export function readUnit(storage: StoragePort): LoadedUnit {
  const raw = storage.getItem(UNIT_SAVE_KEY);
  if (raw === null) return { raw, save: null };
  let save: unknown;
  try {
    save = JSON.parse(raw);
  } catch {
    throw new Error("這份進度無法讀取。可先匯出檔案。");
  }
  if (!isUnitSave(save)) throw new Error("這份進度的版本或內容無法辨識。可先匯出檔案。");
  return { raw, save };
}

export function persistUnit(storage: StoragePort, expectedRaw: string | null, save: UnitSave): LoadedUnit {
  if (!isUnitSave(save)) throw new Error("進度資料有誤，請重新開啟練習。");
  const previous = readUnit(storage);
  if (previous.raw !== expectedRaw) {
    throw new Error("另一個分頁已更新進度。請重新載入。");
  }
  const raw = JSON.stringify(save);
  if (raw === previous.raw) return previous;
  if (previous.raw !== null) {
    storage.setItem(UNIT_BACKUP_KEY, previous.raw);
    if (storage.getItem(UNIT_BACKUP_KEY) !== previous.raw) {
      throw new Error("備份未能驗證，可先匯出進度。");
    }
  }
  storage.setItem(UNIT_SAVE_KEY, raw);
  if (storage.getItem(UNIT_SAVE_KEY) !== raw) {
    throw new Error("讀回的進度與寫入內容不同，可先匯出進度。");
  }
  return { raw, save };
}
