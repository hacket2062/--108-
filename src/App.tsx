import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BattleScreen } from './components/BattleScreen';
import { CurriculumModal } from './components/CurriculumModal';
import { PauseModal } from './components/PauseModal';
import { ResultScreen } from './components/ResultScreen';
import { StartScreen } from './components/StartScreen';
import { UtilityBar } from './components/UtilityBar';
import { WorldMapScreen } from './components/WorldMapScreen';
import { FONT_SCALE_OPTIONS, FontScale } from './config/assets';
import { SubjectId } from './config/curriculum';
import { getQuestionByIndex, QuestionOption } from './data/questions';
import {
  ActionType,
  BattleState,
  computeFirstTryRate,
  createInitialBattleState,
  resolveTurn,
} from './game/battle';
import { gradeAnswer, GradeResult, requestHint } from './game/grading';
import {
  ActiveBattleSnapshot,
  loadSaveData,
  SaveData,
  SaveUiStatus,
  saveWithVerification,
} from './storage/saveManager';
import {
  playCorrectSound,
  playCountSound,
  playHintSound,
  playTapSound,
  playVictorySound,
} from './utils/sound';

type ScreenMode = 'title' | 'map' | 'battle' | 'result';

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('autostart') === '1';
}

export default function App() {
  const initialLoad = useRef(loadSaveData());

  const [saveData, setSaveData] = useState<SaveData>(initialLoad.current.data);
  const [saveStatus, setSaveStatus] = useState<SaveUiStatus>(
    initialLoad.current.loadedFromStorage ? 'saved' : 'unsaved'
  );
  const [saveError, setSaveError] = useState<string | null>(null);

  const [screen, setScreen] = useState<ScreenMode>(() =>
    hasAutostartParam() ? 'battle' : 'title'
  );
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(
    initialLoad.current.data.lastSubjectId
  );
  const [showCurriculumModal, setShowCurriculumModal] = useState(false);

  // 戰鬥狀態
  const [battle, setBattle] = useState<BattleState>(() =>
    createInitialBattleState()
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAction, setSelectedAction] = useState<ActionType | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [hintsRequestedThisTurn, setHintsRequestedThisTurn] = useState(0);
  const [countedCells, setCountedCells] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<GradeResult | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const turnTimerRef = useRef<number | null>(null);

  const currentQuestion = getQuestionByIndex(questionIndex);

  // 清除進行中的回合轉場計時器
  const clearTurnTimer = useCallback(() => {
    if (turnTimerRef.current !== null) {
      window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTurnTimer(), [clearTurnTimer]);

  // 同步 HTML 字級類別
  useEffect(() => {
    const html = document.documentElement;
    FONT_SCALE_OPTIONS.forEach((opt) => html.classList.remove(opt.rootClass));
    const activeOpt =
      FONT_SCALE_OPTIONS.find((opt) => opt.id === saveData.fontScale) ??
      FONT_SCALE_OPTIONS[1];
    html.classList.add(activeOpt.rootClass);
  }, [saveData.fontScale]);

  // 同步遊戲狀態機到 document.body.dataset.state
  useEffect(() => {
    let bodyState = 'title';
    if (screen === 'battle') {
      bodyState = isPaused ? 'paused' : 'playing';
    } else if (screen === 'result') {
      bodyState = 'gameover';
    } else if (screen === 'map') {
      bodyState = 'map';
    }
    document.body.dataset.state = bodyState;
  }, [screen, isPaused]);

  // 誠實寫入與驗證本機存檔
  const commitSave = useCallback((nextData: SaveData): boolean => {
    setSaveStatus('saving');
    const result = saveWithVerification(nextData);
    if (result.ok) {
      setSaveData(result.data);
      setSaveStatus('saved');
      setSaveError(null);
      return true;
    }
    setSaveData(nextData);
    setSaveStatus('error');
    setSaveError(result.errorMessage ?? '本機存檔失敗。');
    return false;
  }, []);

  // 建立當前進行中戰鬥快照
  const buildBattleSnapshot = useCallback(
    (overrides?: Partial<ActiveBattleSnapshot>): ActiveBattleSnapshot => ({
      battle,
      questionIndex,
      selectedAction,
      wrongAttempts,
      hintsRequestedThisTurn,
      countedCells,
      hintLevel: feedback && !feedback.isCorrect ? feedback.hintLevel : 0,
      isPaused,
      savedAt: new Date().toISOString(),
      ...overrides,
    }),
    [
      battle,
      countedCells,
      feedback,
      hintsRequestedThisTurn,
      isPaused,
      questionIndex,
      selectedAction,
      wrongAttempts,
    ]
  );

  // 全域靜音快捷鍵 (M)
  const handleToggleMute = useCallback(() => {
    const nextMuted = !saveData.muted;
    commitSave({ ...saveData, muted: nextMuted });
  }, [commitSave, saveData]);

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'm') {
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [handleToggleMute]);

  const handleChangeFontScale = (scale: FontScale) => {
    playTapSound(saveData.muted);
    commitSave({ ...saveData, fontScale: scale });
  };

  const handleSelectSubject = (subj: SubjectId) => {
    playTapSound(saveData.muted);
    setSelectedSubject(subj);
    commitSave({ ...saveData, lastSubjectId: subj });
  };

  // 開啟全新教學試煉關卡
  const handleStartFreshBattle = useCallback(
    (stageId = 'g4-s1-math-demo-01') => {
      clearTurnTimer();
      playTapSound(saveData.muted);
      const freshBattle = createInitialBattleState(stageId);
      setBattle(freshBattle);
      setQuestionIndex(0);
      setSelectedAction(null);
      setWrongAttempts(0);
      setHintsRequestedThisTurn(0);
      setCountedCells([]);
      setFeedback(null);
      setIsTransitioning(false);
      setIsPaused(false);
      setScreen('battle');

      const snapshot: ActiveBattleSnapshot = {
        battle: freshBattle,
        questionIndex: 0,
        selectedAction: null,
        wrongAttempts: 0,
        hintsRequestedThisTurn: 0,
        countedCells: [],
        hintLevel: 0,
        isPaused: false,
        savedAt: new Date().toISOString(),
      };
      commitSave({
        ...saveData,
        tutorialSeen: true,
        activeBattle: snapshot,
      });
    },
    [clearTurnTimer, commitSave, saveData]
  );

  // 從本機存檔恢復進行中試煉
  const handleResumeSavedBattle = useCallback(() => {
    const snap = saveData.activeBattle;
    if (!snap) {
      handleStartFreshBattle();
      return;
    }
    clearTurnTimer();
    playTapSound(saveData.muted);
    setBattle(snap.battle);
    setQuestionIndex(snap.questionIndex);
    setSelectedAction(snap.selectedAction);
    setWrongAttempts(snap.wrongAttempts);
    setHintsRequestedThisTurn(snap.hintsRequestedThisTurn);
    setCountedCells(snap.countedCells);
    if (snap.hintLevel > 0) {
      const q = getQuestionByIndex(snap.questionIndex);
      setFeedback(requestHint(q, (snap.hintLevel - 1) as 0 | 1 | 2));
    } else {
      setFeedback(null);
    }
    setIsTransitioning(false);
    setIsPaused(false);
    setScreen('battle');
  }, [clearTurnTimer, handleStartFreshBattle, saveData]);

  // 選擇進攻或防護並立即持久化
  const handleSelectAction = useCallback(
    (action: ActionType) => {
      if (isTransitioning || isPaused) return;
      playTapSound(saveData.muted);
      setSelectedAction(action);
      if (feedback?.isCorrect) {
        setFeedback(null);
      }
      commitSave({
        ...saveData,
        activeBattle: buildBattleSnapshot({ selectedAction: action }),
      });
    },
    [buildBattleSnapshot, commitSave, feedback, isPaused, isTransitioning, saveData]
  );

  // 點數分數魔力條的藍色剩餘格
  const handleToggleCell = useCallback(
    (cellIndex: number) => {
      if (isTransitioning || isPaused) return;
      const exists = countedCells.includes(cellIndex);
      const nextCells = exists
        ? countedCells.filter((i) => i !== cellIndex)
        : [...countedCells, cellIndex];
      playCountSound(saveData.muted, nextCells.length);
      setCountedCells(nextCells);
      commitSave({
        ...saveData,
        activeBattle: buildBattleSnapshot({ countedCells: nextCells }),
      });
    },
    [buildBattleSnapshot, commitSave, countedCells, isPaused, isTransitioning, saveData]
  );

  const handleResetCount = useCallback(() => {
    playTapSound(saveData.muted);
    setCountedCells([]);
    commitSave({
      ...saveData,
      activeBattle: buildBattleSnapshot({ countedCells: [] }),
    });
  }, [buildBattleSnapshot, commitSave, saveData]);

  // 主動點擊提示按鈕
  const handleRequestHint = useCallback(() => {
    if (isTransitioning || isPaused) return;
    const currentLevel = feedback && !feedback.isCorrect ? feedback.hintLevel : 0;
    const nextFeedback = requestHint(currentQuestion, currentLevel);
    const nextHints = hintsRequestedThisTurn + 1;
    playHintSound(saveData.muted);
    setFeedback(nextFeedback);
    setHintsRequestedThisTurn(nextHints);
    commitSave({
      ...saveData,
      activeBattle: buildBattleSnapshot({
        hintsRequestedThisTurn: nextHints,
        hintLevel: nextFeedback.hintLevel,
      }),
    });
  }, [
    buildBattleSnapshot,
    commitSave,
    currentQuestion,
    feedback,
    hintsRequestedThisTurn,
    isPaused,
    isTransitioning,
    saveData,
  ]);

  // 作答選項
  const handleSelectOption = useCallback(
    (option: QuestionOption) => {
      if (!selectedAction || isTransitioning || isPaused) return;

      const result = gradeAnswer(currentQuestion, option.value, wrongAttempts);
      setFeedback(result);

      if (!result.isCorrect) {
        // 答錯絕不扣血：累加錯誤次數並提供分層觀念與操作支援
        playHintSound(saveData.muted);
        const nextWrong = wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        commitSave({
          ...saveData,
          activeBattle: buildBattleSnapshot({
            wrongAttempts: nextWrong,
            hintLevel: result.hintLevel,
          }),
        });
        return;
      }

      // 答對：播放柔和音效，稍作停頓讓孩子看見觀念回饋後結算回合
      playCorrectSound(saveData.muted);
      setIsTransitioning(true);

      turnTimerRef.current = window.setTimeout(() => {
        const nextBattle = resolveTurn(
          battle,
          selectedAction,
          wrongAttempts,
          hintsRequestedThisTurn
        );
        setBattle(nextBattle);
        setSelectedAction(null);
        setWrongAttempts(0);
        setHintsRequestedThisTurn(0);
        setCountedCells([]);
        setFeedback(null);
        setIsTransitioning(false);

        if (nextBattle.status === 'victory') {
          playVictorySound(saveData.muted);
          const rate = computeFirstTryRate(nextBattle);
          const updated: SaveData = {
            ...saveData,
            clearCount: saveData.clearCount + 1,
            bestTurns:
              saveData.bestTurns === null
                ? nextBattle.turn
                : Math.min(saveData.bestTurns, nextBattle.turn),
            bestFirstTryRate:
              saveData.bestFirstTryRate === null
                ? rate
                : Math.max(saveData.bestFirstTryRate, rate),
            activeBattle: null,
          };
          commitSave(updated);
          setScreen('result');
          return;
        }

        if (nextBattle.status === 'defeat') {
          commitSave({ ...saveData, activeBattle: null });
          setScreen('result');
          return;
        }

        const nextQIdx = questionIndex + 1;
        setQuestionIndex(nextQIdx);
        commitSave({
          ...saveData,
          activeBattle: {
            battle: nextBattle,
            questionIndex: nextQIdx,
            selectedAction: null,
            wrongAttempts: 0,
            hintsRequestedThisTurn: 0,
            countedCells: [],
            hintLevel: 0,
            isPaused: false,
            savedAt: new Date().toISOString(),
          },
        });
      }, 550);
    },
    [
      battle,
      buildBattleSnapshot,
      commitSave,
      currentQuestion,
      hintsRequestedThisTurn,
      isPaused,
      isTransitioning,
      questionIndex,
      saveData,
      selectedAction,
      wrongAttempts,
    ]
  );

  // 切換暫停並同步本機存檔
  const handleTogglePause = useCallback(() => {
    if (screen !== 'battle' || isTransitioning) return;
    playTapSound(saveData.muted);
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    commitSave({
      ...saveData,
      activeBattle: buildBattleSnapshot({ isPaused: nextPaused }),
    });
  }, [buildBattleSnapshot, commitSave, isPaused, isTransitioning, saveData, screen]);

  const handleManualSaveInPause = useCallback(() => {
    playTapSound(saveData.muted);
    commitSave({
      ...saveData,
      activeBattle: buildBattleSnapshot({ isPaused: true }),
    });
  }, [buildBattleSnapshot, commitSave, saveData]);

  const handleExitBattleTo = useCallback(
    (target: 'map' | 'title') => {
      clearTurnTimer();
      playTapSound(saveData.muted);
      commitSave({
        ...saveData,
        activeBattle: buildBattleSnapshot({ isPaused: true }),
      });
      setIsPaused(false);
      setScreen(target);
    },
    [buildBattleSnapshot, clearTurnTimer, commitSave, saveData]
  );

  return (
    <div className="academy-canvas flex min-h-screen flex-col">
      <UtilityBar
        fontScale={saveData.fontScale}
        onChangeFontScale={handleChangeFontScale}
        muted={saveData.muted}
        onToggleMute={handleToggleMute}
        saveStatus={saveStatus}
        lastSavedAt={saveData.lastSavedAt}
        saveError={saveError}
      />

      {screen === 'title' && (
        <StartScreen
          saveData={saveData}
          onStartDemo={() => handleStartFreshBattle()}
          onResumeBattle={handleResumeSavedBattle}
          onOpenMap={() => {
            playTapSound(saveData.muted);
            setScreen('map');
          }}
          onOpenCurriculum={() => {
            playTapSound(saveData.muted);
            setShowCurriculumModal(true);
          }}
        />
      )}

      {screen === 'map' && (
        <WorldMapScreen
          selectedSubject={selectedSubject}
          onSelectSubject={handleSelectSubject}
          saveData={saveData}
          onStartStage={handleStartFreshBattle}
          onResumeBattle={handleResumeSavedBattle}
          onBackToTitle={() => {
            playTapSound(saveData.muted);
            setScreen('title');
          }}
          onOpenCurriculum={() => {
            playTapSound(saveData.muted);
            setShowCurriculumModal(true);
          }}
        />
      )}

      {screen === 'battle' && (
        <BattleScreen
          battle={battle}
          question={currentQuestion}
          selectedAction={selectedAction}
          countedCells={countedCells}
          feedback={feedback}
          isTransitioning={isTransitioning}
          isPaused={isPaused}
          onSelectAction={handleSelectAction}
          onToggleCell={handleToggleCell}
          onResetCount={handleResetCount}
          onSelectOption={handleSelectOption}
          onRequestHint={handleRequestHint}
          onTogglePause={handleTogglePause}
        />
      )}

      {screen === 'result' && (
        <ResultScreen
          battle={battle}
          saveData={saveData}
          saveStatus={saveStatus}
          lastSavedAt={saveData.lastSavedAt}
          onRetry={() => handleStartFreshBattle()}
          onOpenMap={() => {
            playTapSound(saveData.muted);
            setScreen('map');
          }}
          onBackToTitle={() => {
            playTapSound(saveData.muted);
            setScreen('title');
          }}
        />
      )}

      {screen === 'battle' && isPaused && (
        <PauseModal
          turn={battle.turn}
          saveStatus={saveStatus}
          lastSavedAt={saveData.lastSavedAt}
          saveError={saveError}
          onManualSave={handleManualSaveInPause}
          onResume={handleTogglePause}
          onRestart={() => handleStartFreshBattle(battle.stageId)}
          onReturnMap={() => handleExitBattleTo('map')}
          onReturnTitle={() => handleExitBattleTo('title')}
        />
      )}

      {showCurriculumModal && (
        <CurriculumModal onClose={() => setShowCurriculumModal(false)} />
      )}
    </div>
  );
}
