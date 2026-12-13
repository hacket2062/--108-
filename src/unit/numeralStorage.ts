import { ANGLE_UNIT } from "./angleContent";
import { ARITHMETIC_UNIT } from "./arithmeticContent";
import { COMPARISON_UNIT } from "./comparisonContent";
import { CHART_UNIT } from "./chartContent";
import { BUILD_CHART_UNIT } from "./buildChartContent";
import { CONGRUENCE_UNIT } from "./congruenceContent";
import { DECIMAL_UNIT } from "./decimalContent";
import { DIVISION_UNIT } from "./divisionContent";
import { DISTANCE_UNIT } from "./distanceContent";
import { FRACTION_UNIT } from "./fractionUnitContent";
import { MULTIPLICATION_UNIT } from "./multiplicationContent";
import { ORDER_UNIT } from "./orderContent";
import { READING_UNIT } from "./readingContent";
import { TRIANGLE_UNIT } from "./triangleContent";
import { TRIANGLE_ANGLES_UNIT } from "./triangleAnglesContent";
import { DECIMAL_COMPARE_UNIT, FRACTION_COMPARE_UNIT } from "./quantityComparisonContent";
import type { MathPreviewMode } from "./mathPreviewCatalog";
import { isUnitSave, WRITING_UNIT, type UnitDefinition, type UnitSave } from "./numeralSession";

export const UNIT_SAVE_KEY = "zhiguang_108_unit_preview_v1";
export const UNIT_BACKUP_KEY = UNIT_SAVE_KEY + "_last_good";

export type UnitStorageScope = { key: string; backupKey: string; unit: UnitDefinition };
export const WRITING_STORAGE = { key: UNIT_SAVE_KEY, backupKey: UNIT_BACKUP_KEY, unit: WRITING_UNIT };
const COMPARISON_KEY = "zhiguang_108_compare_preview_v1";
export const COMPARISON_STORAGE = { key: COMPARISON_KEY, backupKey: COMPARISON_KEY + "_last_good", unit: COMPARISON_UNIT };
const READING_KEY = "zhiguang_108_read_preview_v1";
export const READING_STORAGE = { key: READING_KEY, backupKey: READING_KEY + "_last_good", unit: READING_UNIT };
const ARITHMETIC_KEY = "zhiguang_108_calc_preview_v1";
export const ARITHMETIC_STORAGE = { key: ARITHMETIC_KEY, backupKey: ARITHMETIC_KEY + "_last_good", unit: ARITHMETIC_UNIT };

const MULTIPLICATION_KEY = "zhiguang_108_multiply_preview_v1";
export const MULTIPLICATION_STORAGE = {
  key: MULTIPLICATION_KEY, backupKey: MULTIPLICATION_KEY + "_last_good", unit: MULTIPLICATION_UNIT,
};

const DIVISION_KEY = "zhiguang_108_divide_preview_v1";
export const DIVISION_STORAGE = {
  key: DIVISION_KEY, backupKey: DIVISION_KEY + "_last_good", unit: DIVISION_UNIT,
};

const ANGLE_KEY = "zhiguang_108_angle_preview_v1";
export const ANGLE_STORAGE = {
  key: ANGLE_KEY, backupKey: ANGLE_KEY + "_last_good", unit: ANGLE_UNIT,
};

const DISTANCE_KEY = "zhiguang_108_distance_preview_v1";
export const DISTANCE_STORAGE = {
  key: DISTANCE_KEY, backupKey: DISTANCE_KEY + "_last_good", unit: DISTANCE_UNIT,
};

const TRIANGLE_KEY = "zhiguang_108_triangle_preview_v1";
const TRIANGLE_STORAGE = {
  key: TRIANGLE_KEY, backupKey: TRIANGLE_KEY + "_last_good", unit: TRIANGLE_UNIT,
};

const DECIMAL_KEY = "zhiguang_108_decimal_preview_v1";
const DECIMAL_STORAGE = {
  key: DECIMAL_KEY, backupKey: DECIMAL_KEY + "_last_good", unit: DECIMAL_UNIT,
};

const ORDER_KEY = "zhiguang_108_order_preview_v1";
const ORDER_STORAGE = {
  key: ORDER_KEY, backupKey: ORDER_KEY + "_last_good", unit: ORDER_UNIT,
};

const FRACTION_KEY = "zhiguang_108_fractions_preview_v1";
const FRACTION_STORAGE = {
  key: FRACTION_KEY, backupKey: FRACTION_KEY + "_last_good", unit: FRACTION_UNIT,
};

const CHART_KEY = "zhiguang_108_chart_preview_v1";
const CHART_STORAGE = {
  key: CHART_KEY, backupKey: CHART_KEY + "_last_good", unit: CHART_UNIT,
};

const TRIANGLE_ANGLES_KEY = "zhiguang_108_triangle_angles_preview_v1";
const TRIANGLE_ANGLES_STORAGE = {
  key: TRIANGLE_ANGLES_KEY, backupKey: TRIANGLE_ANGLES_KEY + "_last_good", unit: TRIANGLE_ANGLES_UNIT,
};

const BUILD_CHART_KEY = "zhiguang_108_build_chart_preview_v1";
const BUILD_CHART_STORAGE = {
  key: BUILD_CHART_KEY, backupKey: BUILD_CHART_KEY + "_last_good", unit: BUILD_CHART_UNIT,
};

const CONGRUENCE_KEY = "zhiguang_108_congruence_preview_v1";
const CONGRUENCE_STORAGE = {
  key: CONGRUENCE_KEY, backupKey: CONGRUENCE_KEY + "_last_good", unit: CONGRUENCE_UNIT,
};

const DECIMAL_COMPARE_KEY = "zhiguang_108_decimal_compare_preview_v1";
const DECIMAL_COMPARE_STORAGE = {
  key: DECIMAL_COMPARE_KEY, backupKey: DECIMAL_COMPARE_KEY + "_last_good", unit: DECIMAL_COMPARE_UNIT,
};

const FRACTION_COMPARE_KEY = "zhiguang_108_fraction_compare_preview_v1";
const FRACTION_COMPARE_STORAGE = {
  key: FRACTION_COMPARE_KEY, backupKey: FRACTION_COMPARE_KEY + "_last_good", unit: FRACTION_COMPARE_UNIT,
};

export const MATH_STORAGE = {
  writing: WRITING_STORAGE,
  comparison: COMPARISON_STORAGE,
  reading: READING_STORAGE,
  arithmetic: ARITHMETIC_STORAGE,
  multiplication: MULTIPLICATION_STORAGE,
  angle: ANGLE_STORAGE,
  division: DIVISION_STORAGE,
  distance: DISTANCE_STORAGE,
  triangle: TRIANGLE_STORAGE,
  decimal: DECIMAL_STORAGE,
  order: ORDER_STORAGE,
  fractions: FRACTION_STORAGE,
  chart: CHART_STORAGE,
  triangleAngles: TRIANGLE_ANGLES_STORAGE,
  buildChart: BUILD_CHART_STORAGE,
  congruence: CONGRUENCE_STORAGE,
  decimalCompare: DECIMAL_COMPARE_STORAGE,
  fractionCompare: FRACTION_COMPARE_STORAGE,
} satisfies Record<MathPreviewMode, UnitStorageScope>;

type StoragePort = Pick<Storage, "getItem" | "setItem">;
export type LoadedUnit = { raw: string | null; save: UnitSave | null };

export function readUnit(storage: StoragePort, scope: UnitStorageScope = WRITING_STORAGE): LoadedUnit {
  const raw = storage.getItem(scope.key);
  if (raw === null) return { raw, save: null };
  let save: unknown;
  try {
    save = JSON.parse(raw);
  } catch {
    throw new Error("這份進度無法讀取。可先匯出檔案。");
  }
  if (!isUnitSave(save, scope.unit)) throw new Error("這份進度的版本或內容無法辨識。可先匯出檔案。");
  return { raw, save };
}

export function persistUnit(
  storage: StoragePort, expectedRaw: string | null, save: UnitSave, scope: UnitStorageScope = WRITING_STORAGE,
): LoadedUnit {
  if (!isUnitSave(save, scope.unit)) throw new Error("進度資料有誤，請重新開啟練習。");
  const previous = readUnit(storage, scope);
  if (previous.raw !== expectedRaw) {
    throw new Error("另一個分頁已更新進度。請重新載入。");
  }
  const raw = JSON.stringify(save);
  if (raw === previous.raw) return previous;
  if (previous.raw !== null) {
    storage.setItem(scope.backupKey, previous.raw);
    if (storage.getItem(scope.backupKey) !== previous.raw) {
      throw new Error("備份未能驗證，可先匯出進度。");
    }
  }
  storage.setItem(scope.key, raw);
  if (storage.getItem(scope.key) !== raw) {
    throw new Error("讀回的進度與寫入內容不同，可先匯出進度。");
  }
  return { raw, save };
}
