import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CURRICULUM_POLICY,
  getPlayableStages,
  SUBJECTS,
  SubjectId,
  TERM_ROADMAP,
} from '../config/curriculum';
import { SaveData } from '../storage/saveManager';

interface WorldMapScreenProps {
  selectedSubject: SubjectId;
  onSelectSubject: (subject: SubjectId) => void;
  saveData: SaveData;
  onStartStage: (stageId: string) => void;
  onResumeBattle: () => void;
  onBackToTitle: () => void;
  onOpenCurriculum: () => void;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  selectedSubject,
  onSelectSubject,
  saveData,
  onStartStage,
  onResumeBattle,
  onBackToTitle,
  onOpenCurriculum,
}) => {
  const activeTerm = TERM_ROADMAP[0]; // 四年級上學期（本輪唯一啟用學期）
  const currentSubjectMeta =
    SUBJECTS.find((s) => s.id === selectedSubject) ?? SUBJECTS[0];
  const playableStages = getPlayableStages(activeTerm.id, selectedSubject);
  const hasSavedBattle = Boolean(saveData.activeBattle);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6">
      {/* 頂部返回與標題列 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToTitle}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 text-sm font-bold text-[#1E3A5F] hover:bg-[#F1F5F9]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            回開始畫面
          </button>
          <div>
            <h1 className="text-xl font-black text-[#172B44] sm:text-2xl">
              知識遠征單元地圖
            </h1>
            <p className="text-xs text-[#627D98]">
              康軒優先 · 優先開發四年級上學期（目前僅開放 1 個原創數學工程試玩）
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenCurriculum}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D4C5A2] bg-[#FFFDF7] px-3.5 text-xs font-bold text-[#714B12] hover:bg-[#FEF3C7] sm:text-sm"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          教材核對資訊
        </button>
      </div>

      {/* 1. 年級與學期開發順序選擇列（四上啟用，其餘依序鎖定不擴充） */}
      <section aria-labelledby="term-selector-heading">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 id="term-selector-heading" className="text-sm font-extrabold text-[#172B44]">
            步驟一：年級與學期
          </h2>
          <span className="text-xs text-[#627D98]">
            規劃順序：四上 → 四下 → 五上 → 五下 → 六上 → 六下
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-2 sm:grid-cols-6"
          role="tablist"
          aria-label="年級與學期"
        >
          {TERM_ROADMAP.map((term) => {
            if (term.isActiveInCurrentPhase) {
              return (
                <button
                  key={term.id}
                  type="button"
                  role="tab"
                  aria-selected="true"
                  className="flex min-h-[52px] flex-col items-center justify-center rounded-xl border-2 border-[#C68B2C] bg-[#1E3A5F] px-2 py-2 text-center text-white shadow-xs"
                >
                  <span className="text-sm font-extrabold whitespace-nowrap">
                    {term.shortLabel}
                  </span>
                  <span className="text-[11px] text-amber-200 whitespace-nowrap">
                    開放試玩
                  </span>
                </button>
              );
            }
            return (
              <button
                key={term.id}
                type="button"
                role="tab"
                aria-selected="false"
                disabled
                title={`${term.label}（${term.statusNote}）`}
                className="flex min-h-[52px] flex-col items-center justify-center rounded-xl border border-[#D4DFEC] bg-[#EEF2F6] px-2 py-2 text-center text-[#7B8FA6] cursor-not-allowed"
              >
                <span className="inline-flex items-center gap-1 text-sm font-bold whitespace-nowrap">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  {term.shortLabel}
                </span>
                <span className="text-[11px] whitespace-nowrap">後續階段</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. 四年級上學期科目切換（國語、數學、英語、自然） */}
      <section aria-labelledby="subject-selector-heading">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h2 id="subject-selector-heading" className="text-sm font-extrabold text-[#172B44]">
            步驟二：選擇科目（{activeTerm.label}）
          </h2>
          <span className="text-xs text-[#627D98]">
            出版社優先：康軒（115 學年度暫定索引待實體課本確認）
          </span>
        </div>

        <div
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
          role="tablist"
          aria-label="科目選擇"
        >
          {SUBJECTS.map((subj) => {
            const active = subj.id === selectedSubject;
            return (
              <button
                key={subj.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectSubject(subj.id)}
                className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border-2 px-4 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[#1E3A5F] bg-[#FFFDF7] shadow-xs'
                    : 'border-[#D4DFEC] bg-white hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-base font-black text-[#172B44]">
                    {subj.name}
                  </span>
                  <span className="text-xs font-semibold text-[#627D98]">
                    {subj.hasPlayableStage ? '1 示範關' : '籌備中'}
                  </span>
                </div>
                <span className="mt-0.5 text-xs text-[#486581]">
                  {subj.academyHall}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. 單元地圖畫布（明亮奇幻浮島路徑；絕不給孩子可點擊的空關卡） */}
      <section
        aria-labelledby="unit-map-heading"
        className="rounded-2xl border-2 border-[#D4C5A2] bg-[#FFFDF7] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DFCE] pb-3">
          <div>
            <h2 id="unit-map-heading" className="text-lg font-black text-[#172B44]">
              {activeTerm.label}・{currentSubjectMeta.name}（{currentSubjectMeta.academyHall}）
            </h2>
            <p className="mt-0.5 text-xs text-[#486581]">
              {currentSubjectMeta.childStatusMessage}
            </p>
          </div>
          <Compass className="h-6 w-6 text-[#C68B2C]" aria-hidden="true" />
        </div>

        {playableStages.length > 0 ? (
          <div className="mt-5 space-y-4">
            {playableStages.map((stage) => (
              <div
                key={stage.id}
                className="flex flex-col justify-between gap-4 rounded-xl border-2 border-[#0284C7] bg-[#F0F9FF] p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#0369A1]">
                    教學示範關卡 · 約 {stage.estimatedMinutes} 分鐘 · 原創草稿待審核
                  </div>
                  <h3 className="text-xl font-black text-[#172B44]">{stage.title}</h3>
                  <p className="text-sm text-[#334E68]">{stage.subtitle}</p>
                  <p className="text-xs font-medium text-[#8A5A00]">
                    註：{stage.alignmentNotice}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col gap-2 sm:w-48">
                  {hasSavedBattle && saveData.activeBattle?.battle.stageId === stage.id ? (
                    <>
                      <button
                        type="button"
                        onClick={onResumeBattle}
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#152B47]"
                      >
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        繼續第 {saveData.activeBattle.battle.turn} 回合
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartStage(stage.id)}
                        className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#1E3A5F] bg-white px-4 py-2 text-xs font-bold text-[#1E3A5F] hover:bg-[#EDF3FA]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        重新挑戰本關
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartStage(stage.id)}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#152B47]"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      進入教學試煉
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* 誠實告知正式單元尚未開放，且不放置空關卡節點 */}
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-4 text-sm text-[#486581]">
              <p className="font-bold text-[#172B44]">
                四年級正式單元：須完成實體課本核對與獨立審核後開放
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                {CURRICULUM_POLICY.syncDisclaimer} 為避免讓孩子點進空白關卡，四年級 8 冊、70 筆待核對索引與來源統一收錄於成人「教材核對資訊」檢視頁，不對孩子開放空關卡。
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center rounded-xl border border-[#D4DFEC] bg-white px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF2F6] text-[#1E3A5F]">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-lg font-black text-[#172B44]">
              {currentSubjectMeta.name}・{currentSubjectMeta.academyHall}籌備中
            </h3>
            <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#486581]">
              {currentSubjectMeta.childStatusMessage}
            </p>
            <button
              type="button"
              onClick={() => onSelectSubject('math')}
              className="mt-5 min-h-[44px] rounded-xl bg-[#1E3A5F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#152B47]"
            >
              先去體驗數學示範關卡
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
