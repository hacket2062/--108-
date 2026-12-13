import React from "react";
import { RotateCcw } from "lucide-react";
import { ASSET_CONFIG } from "../config/assets";

interface FractionGridProps {
  denominator: number;
  startNumerator: number;
  usedNumerator: number;
  countedCells: number[];
  onToggleCell: (cellIndex: number) => void;
  onResetCount: () => void;
  highlightInteractive?: boolean;
  disabled?: boolean;
}

/**
 * 可互動分數魔力操作條（觸控與鍵盤皆可操作）
 * - 藍色格（可點選點數）：剩餘魔力區，每點一格標記序號幫孩子確認分子
 * - 黃色斜紋格：本次行動消耗量
 * - 灰色格：原本就是空的格位
 */
export const FractionGrid: React.FC<FractionGridProps> = ({
  denominator,
  startNumerator,
  usedNumerator,
  countedCells,
  onToggleCell,
  onResetCount,
  highlightInteractive = false,
  disabled = false,
}) => {
  const remainingCount = Math.max(0, startNumerator - usedNumerator);

  return (
    <div
      className={`w-full rounded-xl border-2 bg-[#FFFDF7] p-3.5 transition-colors ${
        highlightInteractive ? "border-[#0284C7]" : "border-[#D4C5A2]"
      }`}
    >
      {/* 圖例與互動點數提示 */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#334E68]">
        <span>
          圖格可左右滑動，全部合起來是一整條魔力（共{" "}
          <strong className="font-math text-[#172B44]">{denominator}</strong>{" "}
          等分）
        </span>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-xs border border-sky-700 bg-sky-200" />
            剩餘（可點擊點數）
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="mana-used-pattern inline-block h-3 w-3 rounded-xs border border-amber-700 bg-amber-200" />
            消耗 {usedNumerator}/{denominator}
          </span>
          {startNumerator < denominator && (
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-xs border border-stone-400 bg-stone-200" />
              空格
            </span>
          )}
        </div>
      </div>

      {/* 等分圖格 */}
      <div
        className="grid w-full overflow-x-auto gap-1.5 rounded-lg border-2 border-slate-700 p-2"
        style={{
          gridTemplateColumns: `repeat(${denominator}, minmax(48px, 1fr))`,
        }}
        role="group"
        aria-label={`魔力條共 ${denominator} 等分，原本有 ${startNumerator} 格，消耗 ${usedNumerator} 格，請點數藍色剩餘格`}
      >
        {Array.from({ length: denominator }).map((_, index) => {
          if (index < remainingCount) {
            const countedPos = countedCells.indexOf(index);
            const isCounted = countedPos !== -1;
            return (
              <button
                key={index}
                type="button"
                disabled={disabled}
                aria-pressed={isCounted}
                aria-label={`第 ${index + 1} 格（剩餘魔力），${
                  isCounted ? `已點數第 ${countedPos + 1} 格` : "點擊可標記點數"
                }`}
                onClick={() => onToggleCell(index)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border-2 text-xs font-extrabold transition-transform active:scale-95 sm:min-h-[54px] ${
                  isCounted
                    ? ASSET_CONFIG.manaCellStyles.remainCounted
                    : ASSET_CONFIG.manaCellStyles.remainUnchecked
                }`}
              >
                <span className="font-math text-sm">
                  {isCounted ? countedPos + 1 : "剩"}
                </span>
              </button>
            );
          }

          if (index < startNumerator) {
            return (
              <div
                key={index}
                aria-label={`第 ${index + 1} 格（本次消耗）`}
                className={`mana-used-pattern flex min-h-[48px] items-center justify-center rounded-lg border-2 text-xs font-extrabold sm:min-h-[54px] ${ASSET_CONFIG.manaCellStyles.used}`}
              >
                用
              </div>
            );
          }

          return (
            <div
              key={index}
              aria-label={`第 ${index + 1} 格（空格）`}
              className={`flex min-h-[48px] items-center justify-center rounded-lg border-2 text-xs font-bold sm:min-h-[54px] ${ASSET_CONFIG.manaCellStyles.empty}`}
            >
              空
            </div>
          );
        })}
      </div>

      {/* 算式摘要與點數器 */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFCE] pt-2.5 text-xs text-[#334E68]">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            原有{" "}
            <strong className="font-math text-[#172B44]">
              {startNumerator}/{denominator}
            </strong>
          </span>
          <span aria-hidden="true">−</span>
          <span>
            消耗{" "}
            <strong className="font-math text-amber-800">
              {usedNumerator}/{denominator}
            </strong>
          </span>
          <span aria-hidden="true">=</span>
          <span>
            剩餘{" "}
            <strong className="font-math text-[#0369A1]">
              ?/{denominator}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="font-semibold text-[#0369A1]"
            data-testid="counted-readout"
          >
            已點數：<strong className="font-math">{countedCells.length}</strong>{" "}
            / {denominator}
          </span>
          {countedCells.length > 0 && (
            <button
              type="button"
              onClick={onResetCount}
              className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2 text-xs font-bold text-[#334E68] hover:bg-slate-100"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              重數
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
