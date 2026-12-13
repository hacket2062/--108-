import React from "react";
import {
  CheckCircle2,
  CloudOff,
  Compass,
  Home,
  RotateCcw,
  ShieldAlert,
  Trophy,
} from "lucide-react";
import { BattleState, computeFirstTryRate } from "../game/battle";
import {
  formatSavedTime,
  SaveData,
  SaveUiStatus,
} from "../storage/saveManager";

interface ResultScreenProps {
  battle: BattleState;
  saveData: SaveData;
  saveStatus: SaveUiStatus;
  lastSavedAt: string | null;
  onRetry: () => void;
  onOpenMap: () => void;
  onBackToTitle: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  battle,
  saveData,
  saveStatus,
  lastSavedAt,
  onRetry,
  onOpenMap,
  onBackToTitle,
}) => {
  const isVictory = battle.status === "victory";
  const firstTryRate = computeFirstTryRate(battle);
  const savedTimeText = formatSavedTime(lastSavedAt);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8">
      <section className="rounded-2xl border-2 border-[#D4C5A2] bg-[#FFFDF7] p-6 text-center shadow-sm sm:p-8">
        <div
          className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${
            isVictory
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-800"
          }`}
        >
          {isVictory ? (
            <Trophy className="h-9 w-9" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-9 w-9" aria-hidden="true" />
          )}
        </div>

        <h1 className="text-2xl font-black text-[#172B44]">
          {isVictory ? "教學試煉挑戰成功！" : "差一點就通關了！"}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#486581]">
          {isVictory
            ? "你完成了有圖格輔助的練習！換一題試著說說計算的原因。"
            : "觀察每回合預告再選行動。護盾只保護當回合，每局最多 8 回合，可以休息後再試。"}
        </p>

        {/* 本局表現指標 */}
        <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl border border-[#E6DFCE] bg-white p-4">
          <div>
            <div className="text-xs text-[#627D98]">使用回合</div>
            <div className="font-math mt-1 text-2xl font-bold text-[#172B44]">
              {battle.turn}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#627D98]">未看提示首答率</div>
            <div className="font-math mt-1 text-2xl font-bold text-[#0284C7]">
              {firstTryRate}%
            </div>
          </div>
          <div>
            <div className="text-xs text-[#627D98]">提示及重試</div>
            <div className="mt-1 text-2xl font-bold text-[#B45309]">
              <span className="font-math">{battle.totalHintsUsed}</span>
              <span className="ml-0.5 text-sm font-bold">次</span>
            </div>
          </div>
        </div>

        <p className="mt-3 text-sm">
          這是有圖格輔助的練習紀錄，未看提示且未重試才計入首答；不能作為獨立掌握證明。
        </p>
        {/* 誠實存檔結果 */}
        <div className="mt-4 rounded-xl border border-[#D4DFEC] bg-white px-4 py-3 text-xs text-[#334E68]">
          <div className="flex items-center justify-center gap-1.5 font-bold">
            {saveStatus === "saved" ? (
              <span className="inline-flex items-center gap-1 text-emerald-800">
                <CheckCircle2
                  className="h-4 w-4 text-emerald-700"
                  aria-hidden="true"
                />
                本機已保存紀錄{savedTimeText ? `（${savedTimeText}）` : ""}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-rose-700">
                <CloudOff className="h-4 w-4" aria-hidden="true" />
                本次成績尚未完成本機保存
              </span>
            )}
          </div>
          <p className="mt-1 text-[#627D98]">
            本機累計通關{" "}
            <strong className="font-math text-[#172B44]">
              {saveData.clearCount}
            </strong>{" "}
            次 · 最佳回合：
            <strong className="font-math text-[#172B44]">
              {saveData.bestTurns ?? "—"}
            </strong>{" "}
            · 最高練習首答率：
            <strong className="font-math text-[#172B44]">
              {saveData.bestFirstTryRate !== null
                ? `${saveData.bestFirstTryRate}%`
                : "—"}
            </strong>
          </p>
        </div>

        {/* 行動按鈕 */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRetry}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 py-3 text-base font-extrabold text-white hover:bg-[#152B47]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            再玩一次
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenMap}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#1E3A5F] hover:bg-[#F1F5F9]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              單元地圖
            </button>
            <button
              type="button"
              onClick={onBackToTitle}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#334E68] hover:bg-[#F8FAFC]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              開始畫面
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};
