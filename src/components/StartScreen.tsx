import React, { useEffect } from "react";
import { ignoreShortcut } from "../utils/keyboard";
import {
  BookOpen,
  Compass,
  Play,
  RotateCcw,
  Shield,
  Swords,
} from "lucide-react";
import { ASSET_CONFIG } from "../config/assets";
import { CURRICULUM_POLICY } from "../config/curriculum";
import { SaveData } from "../storage/saveManager";

interface StartScreenProps {
  saveData: SaveData;
  unitLabHref?: string;
  onStartDemo: () => void;
  onResumeBattle: () => void;
  onOpenMap: () => void;
  onOpenCurriculum: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  saveData,
  unitLabHref,
  onStartDemo,
  onResumeBattle,
  onOpenMap,
  onOpenCurriculum,
}) => {
  const hasSavedBattle = Boolean(saveData.activeBattle);

  // 鍵盤快速開始（Enter / Space）符合遊戲標題畫面操作規範
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (ignoreShortcut(e)) return;
      if (e.target instanceof Element && e.target.closest("a,button,input")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (hasSavedBattle) {
          onResumeBattle();
        } else {
          onStartDemo();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [hasSavedBattle, onResumeBattle, onStartDemo]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:py-10">
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* 左側主視覺：明亮奇幻學園幾何色塊與自製學園徽章 SVG */}
        <section className="flex flex-col justify-between rounded-2xl border-2 border-[#D4C5A2] bg-[#FFFDF7] p-6 shadow-sm lg:col-span-7 lg:p-8">
          <div>
            {/* 學園紋章與標題鎖定區 */}
            <div className="flex items-center gap-4">
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14 shrink-0 sm:h-16 sm:w-16"
                aria-hidden="true"
              >
                <rect
                  x="4"
                  y="4"
                  width="56"
                  height="56"
                  rx="14"
                  fill="#1E3A5F"
                  stroke="#C68B2C"
                  strokeWidth="3.5"
                />
                {/* 浮空書塔幾何剪影 */}
                <path
                  d="M16 42 L32 48 L48 42 L48 25 L32 31 L16 25 Z"
                  fill="#FEF3C7"
                  stroke="#C68B2C"
                  strokeWidth="2"
                />
                <path d="M32 31 L32 48" stroke="#C68B2C" strokeWidth="2" />
                {/* 學園晨星 */}
                <path
                  d="M32 10 L35 18 L43 21 L35 24 L32 30 L29 24 L21 21 L29 18 Z"
                  fill="#38BDF8"
                />
              </svg>
              <div>
                <p className="text-xs font-bold tracking-wide text-[#8A621B]">
                  康軒優先 · 四年級 115 暫定索引已建檔（四上優先）
                </p>
                <h1 className="mt-0.5 text-2xl font-black tracking-tight text-[#172B44] sm:text-4xl [text-wrap:balance]">
                  {ASSET_CONFIG.gameTitle}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-base leading-relaxed text-[#334E68]">
              歡迎來到雲端書海與浮島交織的智光學園。觀察守衛預告、選擇進攻或防護，用視覺分數魔力操作一步步解題，答錯也不扣血，安心練會每一個觀念。
            </p>

            {/* 本機進度紀錄（無外框膠囊，乾淨排版） */}
            <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#E6DFCE] py-4 text-center">
              <div>
                <div className="text-xs font-medium text-[#627D98]">
                  試煉通關
                </div>
                <div className="font-math mt-1 text-2xl font-bold text-[#172B44]">
                  {saveData.clearCount}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-[#627D98]">
                  最少回合
                </div>
                <div className="font-math mt-1 text-2xl font-bold text-[#0284C7]">
                  {saveData.bestTurns ?? "—"}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-[#627D98]">
                  最高練習首答率
                </div>
                <div className="font-math mt-1 text-2xl font-bold text-[#059669]">
                  {saveData.bestFirstTryRate !== null
                    ? `${saveData.bestFirstTryRate}%`
                    : "—"}
                </div>
              </div>
            </div>
          </div>

          {unitLabHref && (
            <a
              href={unitLabHref}
              className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#1E3A5F] bg-[#EAF3FC] px-3 py-2 text-center font-bold text-[#1E3A5F] hover:bg-[#DCEBFA]"
            >
              <Compass aria-hidden="true" className="size-5 shrink-0" />
              進入四上學園試玩室
            </a>
          )}

          {/* 主要行動按鈕區（單一明確主行動） */}
          <div className="mt-6 space-y-3">
            {hasSavedBattle && saveData.activeBattle ? (
              <button
                type="button"
                data-start="true"
                onClick={onResumeBattle}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-6 py-3.5 text-base font-extrabold text-white transition-colors hover:bg-[#152B47]"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                繼續上次試煉（第 {saveData.activeBattle.battle.turn} 回合）
              </button>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onStartDemo}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-6 py-3.5 text-base font-extrabold text-white transition-colors hover:bg-[#152B47]"
              >
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                開始數學教學示範關卡
              </button>
            )}

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={onOpenMap}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border-2 border-[#1E3A5F] bg-white px-4 py-2.5 text-sm font-bold text-[#1E3A5F] transition-colors hover:bg-[#EDF3FA]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                年級與單元地圖
              </button>

              {hasSavedBattle ? (
                <button
                  type="button"
                  onClick={onStartDemo}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#334E68] transition-colors hover:bg-[#F8FAFC]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  重新開始示範關卡
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenCurriculum}
                  className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#334E68] transition-colors hover:bg-[#F8FAFC]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  教材版本與核對狀態
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 右側：簡明 3 步玩法圖解 + 教材誠實聲明 */}
        <aside className="flex flex-col justify-between rounded-2xl border border-[#D4DFEC] bg-white p-6 lg:col-span-5">
          <div>
            {/* 明亮浮島色塊示意圖（純幾何 SVG，供後續美術替換） */}
            <div className="mb-5 overflow-hidden rounded-xl border border-[#D4DFEC] bg-[#EAF4FD] p-4">
              <svg
                viewBox="0 0 320 120"
                className="h-24 w-full"
                role="img"
                aria-label="智光學園浮島灰盒示意圖"
              >
                {/* 雲層 */}
                <ellipse
                  cx="70"
                  cy="96"
                  rx="58"
                  ry="16"
                  fill="#FFFFFF"
                  opacity="0.85"
                />
                <ellipse
                  cx="250"
                  cy="92"
                  rx="64"
                  ry="18"
                  fill="#FFFFFF"
                  opacity="0.85"
                />
                {/* 左側浮島（星算浮島） */}
                <polygon points="36,78 118,78 100,104 54,104" fill="#9A7B56" />
                <rect
                  x="34"
                  y="70"
                  width="86"
                  height="10"
                  rx="4"
                  fill="#34D399"
                />
                <rect
                  x="52"
                  y="40"
                  width="20"
                  height="30"
                  rx="2"
                  fill="#FFFDF7"
                  stroke="#1E3A5F"
                  strokeWidth="2"
                />
                <polygon points="48,40 62,24 76,40" fill="#1E3A5F" />
                {/* 連結拱橋 */}
                <path
                  d="M118,76 Q160,54 202,76"
                  fill="none"
                  stroke="#C68B2C"
                  strokeWidth="4"
                  strokeDasharray="6 4"
                />
                {/* 右側浮島（智光本院） */}
                <polygon
                  points="198,74 290,74 272,102 216,102"
                  fill="#8C6D46"
                />
                <rect
                  x="196"
                  y="66"
                  width="96"
                  height="10"
                  rx="4"
                  fill="#10B981"
                />
                <rect
                  x="220"
                  y="30"
                  width="44"
                  height="36"
                  rx="3"
                  fill="#FFFDF7"
                  stroke="#1E3A5F"
                  strokeWidth="2"
                />
                <polygon points="214,30 242,12 270,30" fill="#C68B2C" />
                {/* 飄浮星燈 */}
                <circle cx="160" cy="28" r="6" fill="#F59E0B" />
                <circle cx="130" cy="44" r="3.5" fill="#FBBF24" />
                <circle cx="192" cy="40" r="3.5" fill="#FBBF24" />
              </svg>
              <p className="mt-1 text-center text-xs font-medium text-[#486581]">
                明亮奇幻學園灰盒示意 · 正式美術立繪後續替換
              </p>
            </div>

            <h2 className="text-lg font-extrabold text-[#172B44]">
              怎麼玩這一關？
            </h2>
            <ol className="mt-3 space-y-3 text-sm text-[#334E68]">
              <li className="flex items-start gap-2.5">
                <span className="font-math mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1E3A5F] text-xs font-bold text-white">
                  1
                </span>
                <span>
                  先觀察守衛上方的<strong>行動預告</strong>
                  （輕擊、重擊或上緊發條）。
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-math mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1E3A5F] text-xs font-bold text-white">
                  2
                </span>
                <span>
                  選擇
                  <strong className="mx-1 inline-flex items-center gap-0.5 text-[#9A5B04]">
                    <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                    進攻
                  </strong>
                  或
                  <strong className="mx-1 inline-flex items-center gap-0.5 text-emerald-800">
                    <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                    防護
                  </strong>
                  （鍵盤可按 1 或 2）。
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-math mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1E3A5F] text-xs font-bold text-white">
                  3
                </span>
                <span>
                  點點看分數魔力條數出剩餘格數，選出正確分數。
                  <strong>答錯不會扣血</strong>，會先給操作與觀念提示！
                </span>
              </li>
            </ol>
          </div>

          {/* 教材狀態誠實說明 */}
          <div className="mt-6 rounded-xl border border-[#E6D5A9] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#714B12]">
            <p className="font-bold">教材對照說明</p>
            <p className="mt-1">{CURRICULUM_POLICY.syncDisclaimer}</p>
            <p className="mt-1">{CURRICULUM_POLICY.demoDisclaimer}</p>
            {hasSavedBattle && (
              <button
                type="button"
                onClick={onOpenCurriculum}
                className="mt-2 font-bold text-[#1E3A5F] underline underline-offset-2 hover:text-[#0284C7]"
              >
                查看完整教材核對表
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* 底部簡短鍵盤與隱私說明（單行無邊框） */}
      <p className="mt-5 text-center text-xs text-[#627D98]">
        操作提示：Enter 開始 · 1/2 選行動 · A-D 作答 · H 提示 · P 暫停 ｜
        免費無廣告 · 無登入 · 進度只保存在這台裝置
      </p>
    </main>
  );
};
