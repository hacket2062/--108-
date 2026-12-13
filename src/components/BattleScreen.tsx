import React, { useEffect, useRef } from "react";
import { ignoreShortcut } from "../utils/keyboard";
import {
  AlertTriangle,
  CheckCircle2,
  Cog,
  HelpCircle,
  Lightbulb,
  Pause,
  Shield,
  Sparkles,
  Swords,
  User,
} from "lucide-react";
import { ASSET_CONFIG } from "../config/assets";
import { FractionQuestion, QuestionOption } from "../data/questions";
import {
  ActionType,
  BattleState,
  PLAYER_ATTACK_DAMAGE,
  PLAYER_DEFEND_SHIELD,
} from "../game/battle";
import { GradeResult } from "../game/grading";
import { FractionGrid } from "./FractionGrid";

interface BattleScreenProps {
  battle: BattleState;
  question: FractionQuestion;
  selectedAction: ActionType | null;
  countedCells: number[];
  feedback: GradeResult | null;
  isTransitioning: boolean;
  isPaused: boolean;
  onSelectAction: (action: ActionType) => void;
  onToggleCell: (index: number) => void;
  onResetCount: () => void;
  onSelectOption: (option: QuestionOption) => void;
  onRequestHint: () => void;
  onTogglePause: () => void;
  onContinue: () => void;
}

export const BattleScreen: React.FC<BattleScreenProps> = ({
  battle,
  question,
  selectedAction,
  countedCells,
  feedback,
  isTransitioning,
  isPaused,
  onSelectAction,
  onToggleCell,
  onResetCount,
  onSelectOption,
  onRequestHint,
  onTogglePause,
  onContinue,
}) => {
  const roundHeading = useRef<HTMLHeadingElement>(null);
  const previousTurn = useRef(battle.turn);
  useEffect(() => {
    if (previousTurn.current !== battle.turn) {
      roundHeading.current?.focus();
      roundHeading.current?.scrollIntoView({block:'start'});
      previousTurn.current = battle.turn;
    }
  }, [battle.turn]);
  const playerHpPct = Math.round((battle.playerHp / battle.playerMaxHp) * 100);
  const enemyHpPct = Math.round((battle.enemyHp / battle.enemyMaxHp) * 100);

  // 鍵盤操作支援（1/2 選行動，A-D 選答案，H 請求提示，P/Esc 暫停）
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (ignoreShortcut(e)) return;
      const key = e.key.toLowerCase();

      if (key === "escape" || key === "p") {
        e.preventDefault();
        onTogglePause();
        return;
      }

      if (isPaused || isTransitioning) return;

      if (key === "1") {
        e.preventDefault();
        onSelectAction("attack");
      } else if (key === "2") {
        e.preventDefault();
        onSelectAction("defend");
      } else if (key === "h") {
        e.preventDefault();
        onRequestHint();
      } else if (selectedAction && ["a", "b", "c", "d"].includes(key)) {
        const matched = question.options.find(
          (opt) => opt.id.toLowerCase() === key,
        );
        if (matched) {
          e.preventDefault();
          onSelectOption(matched);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isPaused,
    isTransitioning,
    onRequestHint,
    onSelectAction,
    onSelectOption,
    onTogglePause,
    question.options,
    selectedAction,
  ]);

  const intentStyle =
    battle.enemyIntent.type === "heavy_attack"
      ? "border-rose-300 bg-rose-50 text-rose-950"
      : battle.enemyIntent.type === "charge"
        ? "border-emerald-300 bg-emerald-50 text-emerald-950"
        : "border-amber-300 bg-amber-50 text-amber-950";

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4">
      {/* 戰鬥頂部 HUD 列（單行不換行） */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D4C5A2] bg-[#FFFDF7] px-3 py-2 sm:px-4">
        <div className="min-w-0">
          <h1 ref={roundHeading} tabIndex={-1} aria-describedby="enemy-intent" className="text-sm font-black text-[#172B44]">
            分數魔力教學試煉 · 第{" "}
            <span className="font-math">{battle.turn}</span> 回合
          </h1>
          <div className="text-xs text-[#714B12]">
            原創示例關卡（尚未完成康軒教材對照 · 答錯不扣血）
          </div>
        </div>

        <button
          type="button"
          onClick={onTogglePause}
          aria-label="暫停試煉"
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-[#1E3A5F] bg-white px-3 text-xs font-bold text-[#1E3A5F] hover:bg-[#EDF3FA] sm:px-3.5 sm:text-sm whitespace-nowrap"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
          暫停
          <span className="hidden text-xs font-normal text-[#627D98] sm:inline">
            (P)
          </span>
        </button>
      </div>

      {/* 雙區布局：左／上為學園戰鬥舞台，右／下為行動與數學操作台 */}
      <div className="grid grid-cols-1 items-start gap-3 sm:gap-4 lg:grid-cols-12">
        {/* 戰鬥舞台區 */}
        <section
          aria-label="戰鬥狀態與敵人預告"
          className="space-y-2.5 sm:space-y-3 lg:col-span-5"
        >
          {/* 敵我狀態區：手機版雙欄緊湊並列，讓數學操作區更快出現在可視範圍 */}
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-1 lg:gap-3">
            {/* 敵人卡片 */}
            <div className="rounded-xl border-2 border-[#D4C5A2] bg-[#FFFDF7] p-3 lg:rounded-2xl lg:p-4">
              <div className="flex items-center gap-2.5 lg:gap-3">
                <div
                  className={`hidden h-10 w-10 shrink-0 lg:flex items-center justify-center rounded-lg border-2 text-amber-200 lg:h-14 lg:w-14 lg:rounded-xl ${ASSET_CONFIG.characters.enemy.blockBg} ${ASSET_CONFIG.characters.enemy.blockBorder}`}
                  aria-hidden="true"
                >
                  <Cog className="h-5 w-5 lg:h-7 lg:w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xs font-black text-[#172B44] sm:text-sm lg:text-base">
                    <span className="lg:hidden">守衛</span>
                    <span className="hidden lg:inline">
                      {ASSET_CONFIG.characters.enemy.name}
                    </span>
                  </h2>
                  <span className="font-math text-xs font-bold text-rose-800 lg:text-sm">
                    HP {battle.enemyHp}/{battle.enemyMaxHp}
                  </span>
                </div>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-200 lg:h-3.5">
                <div
                  className="h-full bg-rose-600 transition-all duration-300"
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>
            </div>

            {/* 玩家卡片 */}
            <div className="rounded-xl border-2 border-[#BDD4EB] bg-white p-3 lg:rounded-2xl lg:p-4">
              <div className="flex items-center gap-2.5 lg:gap-3">
                <div
                  className={`hidden h-10 w-10 shrink-0 lg:flex items-center justify-center rounded-lg border-2 text-amber-200 lg:h-14 lg:w-14 lg:rounded-xl ${ASSET_CONFIG.characters.player.blockBg} ${ASSET_CONFIG.characters.player.blockBorder}`}
                  aria-hidden="true"
                >
                  <User className="h-5 w-5 lg:h-7 lg:w-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-xs font-black text-[#172B44] sm:text-sm lg:text-base">
                    <span className="lg:hidden">你</span>
                    <span className="hidden lg:inline">
                      {ASSET_CONFIG.characters.player.name}
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-bold lg:text-sm">
                    <span
                      className="font-math text-[#0369A1]"
                      data-testid="player-hp"
                    >
                      HP {battle.playerHp}/{battle.playerMaxHp}
                    </span>
                    <span
                      className="font-math inline-flex items-center gap-0.5 text-emerald-800"
                      data-testid="player-shield"
                    >
                      <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                      {battle.playerShield}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 lg:h-3.5">
                <div
                  className="h-full bg-[#0284C7] transition-all duration-300"
                  style={{ width: `${playerHpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 敵人預告區塊（永遠醒目於步驟 1 正上方） */}
          <div
            className={`flex items-start gap-2.5 rounded-xl border p-3 text-sm ${intentStyle}`}
            data-testid="enemy-intent"
            id="enemy-intent"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <div className="font-extrabold">
                敵人預告：{battle.enemyIntent.label}
                {battle.enemyIntent.damage > 0
                  ? `（傷害 ${battle.enemyIntent.damage}）`
                  : "（傷害 0）"}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed opacity-90">
                {battle.enemyIntent.advice}
              </p>
            </div>
          </div>

          {/* 戰況紀錄 */}
          <div
            className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs leading-relaxed text-[#334E68]"
            role="status"
            aria-live="polite"
          >
            <strong className="text-[#172B44]">戰況紀錄：</strong>
            {battle.lastLog}
          </div>
        </section>

        {/* 行動選擇與數學操作台 */}
        <section
          aria-label="行動與數學作答區"
          className="space-y-4 lg:col-span-7"
        >
          {/* 步驟 1：選擇進攻或防護 */}
          <div className="rounded-2xl border-2 border-[#D4DFEC] bg-white p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#172B44]">
                步驟 1：選擇本回合行動
              </h2>
              <span className="hidden text-xs text-[#627D98] sm:inline">
                鍵盤按 1 或 2
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isTransitioning}
                aria-pressed={selectedAction === "attack"}
                onClick={() => onSelectAction("attack")}
                className={`flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                  selectedAction === "attack"
                    ? "border-[#B45309] bg-[#FEF3C7] text-[#78350F]"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#172B44] hover:border-[#D97706] hover:bg-[#FFFBEB]"
                }`}
              >
                <Swords
                  className="h-5 w-5 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-sm font-black">
                    進攻{" "}
                    <span className="font-math text-xs font-normal">[1]</span>
                  </div>
                  <div className="text-xs text-[#486581]">
                    造成 {PLAYER_ATTACK_DAMAGE} 傷害
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={isTransitioning}
                aria-pressed={selectedAction === "defend"}
                onClick={() => onSelectAction("defend")}
                className={`flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                  selectedAction === "defend"
                    ? "border-[#047857] bg-[#D1FAE5] text-[#064E3B]"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#172B44] hover:border-[#059669] hover:bg-[#ECFDF5]"
                }`}
              >
                <Shield
                  className="h-5 w-5 shrink-0 text-[#047857]"
                  aria-hidden="true"
                />
                <div>
                  <div className="text-sm font-black">
                    防護{" "}
                    <span className="font-math text-xs font-normal">[2]</span>
                  </div>
                  <div className="text-xs text-[#486581]">
                    抵擋 {PLAYER_DEFEND_SHIELD}（本回合）
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* 步驟 2：數學題幹 + 互動分數圖格 + 分層支援 + 選項 */}
          <div className="rounded-2xl border-2 border-[#D4C5A2] bg-white p-4 sm:p-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#172B44]">
                步驟 2：計算剩餘魔力（
                {selectedAction === "attack"
                  ? "準備進攻"
                  : selectedAction === "defend"
                    ? "準備防護"
                    : "請先選行動"}
                ）
              </h2>

              <button
                type="button"
                disabled={isTransitioning}
                onClick={onRequestHint}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4C5A2] bg-[#FFFBEB] px-3 text-xs font-bold text-[#8A5A00] hover:bg-[#FEF3C7]"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                需要提示 (H)
              </button>
            </div>

            {/* 題幹（真實文字，隨字級縮放） */}
            <p className="mb-2 text-base font-bold leading-relaxed text-[#172B44]">
              {question.prompt}
            </p>
            <p className="mb-3 text-xs text-[#486581]">
              {question.operationPrompt}
            </p>

            {/* 互動分數魔力操作條 */}
            <FractionGrid
              denominator={question.denominator}
              startNumerator={question.startNumerator}
              usedNumerator={question.usedNumerator}
              countedCells={countedCells}
              onToggleCell={onToggleCell}
              onResetCount={onResetCount}
              highlightInteractive={Boolean(feedback && !feedback.isCorrect)}
              disabled={isTransitioning || isPaused}
            />

            {/* 觀念與操作支援回饋區（答錯不扣血） */}
            {feedback && (
              <div
                className={`mt-3.5 flex items-start gap-2.5 rounded-xl border-2 p-3.5 text-sm leading-relaxed ${
                  feedback.isCorrect
                    ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                    : "border-amber-500 bg-[#FFFBEB] text-[#714B12]"
                }`}
                role="status"
                aria-live="polite"
                data-testid="grade-feedback"
              >
                {feedback.isCorrect ? (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                ) : (
                  <Lightbulb
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <div className="font-extrabold">{feedback.hintTitle}</div>
                  <p className="mt-0.5">{feedback.message}</p>
                </div>
              </div>
            )}

            {feedback?.isCorrect && (
              <button
                type="button"
                onClick={onContinue}
                disabled={isPaused}
                autoFocus
                className="mt-4 w-full rounded-xl border-2 border-emerald-800 bg-emerald-100 p-3 font-bold"
                data-testid="continue-turn"
              >
                看完解析，執行行動
              </button>
            )}
            {/* 選項按鈕（真實文字 + 鍵盤代號） */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {question.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!selectedAction || isTransitioning}
                  onClick={() => onSelectOption(opt)}
                  aria-label={`選項 ${opt.id}：${opt.label}`}
                  className="flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 border-[#CBD5E1] bg-[#FFFDF7] px-3 py-2.5 text-lg font-extrabold text-[#172B44] transition-colors hover:border-[#0284C7] hover:bg-[#F0F9FF] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span className="font-math text-xs font-bold text-[#627D98]">
                    {opt.id}
                  </span>
                  <span className="font-math">{opt.label}</span>
                </button>
              ))}
            </div>

            {!selectedAction && (
              <p className="mt-2.5 text-center text-xs font-bold text-[#9A5B04]">
                請先在步驟 1
                選擇「進攻」或「防護」，就能點選答案（也能先點上方藍色格練習點數）。
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
