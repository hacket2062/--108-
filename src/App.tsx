import {
  playTapSound,
  playCountSound,
  playHintSound,
  playCorrectSound,
  playVictorySound,
} from "./utils/sound";
import React, { useEffect, useReducer, useRef, useState } from "react";
import { BattleScreen } from "./components/BattleScreen";
import { CurriculumModal } from "./components/CurriculumModal";
import { PauseModal } from "./components/PauseModal";
import { ResultScreen } from "./components/ResultScreen";
import { StartScreen } from "./components/StartScreen";
import { UtilityBar } from "./components/UtilityBar";
import { WorldMapScreen } from "./components/WorldMapScreen";
import { Modal } from "./components/Modal";
import { FONT_SCALE_OPTIONS } from "./config/assets";
import { getQuestionByIndex } from "./data/questions";
import { createInitialBattleState } from "./game/battle";
import {
  feedbackFor,
  initialSession,
  sessionReducer,
  type Event,
} from "./game/session";
import {
  archiveAndReset,
  BACKUP_KEY,
  defaultStorage,
  loadSaveData,
  SAVE_KEY,
  saveWithVerification,
  type SaveOperationResult,
  type SaveUiStatus,
} from "./storage/saveManager";
import { ignoreShortcut } from "./utils/keyboard";

function readStored(key: string): string | null {
  try {
    return defaultStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}
function download(name: string, value: string) {
  const url = URL.createObjectURL(
    new Blob([value], { type: "application/json;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function underSaveLock(
  fn: () => SaveOperationResult,
): Promise<SaveOperationResult> {
  if (!navigator.locks)
    throw Error("此瀏覽器不支援安全的多分頁存檔，請更新瀏覽器。");
  return navigator.locks.request(SAVE_KEY, fn);
}
export default function App({ unitLabHref }: { unitLabHref?: string }) {
  const [loaded] = useState(() => loadSaveData());
  const [state, dispatch] = useReducer(
    sessionReducer,
    loaded.data,
    initialSession,
  );
  const [saveStatus, setSaveStatus] = useState<SaveUiStatus>(
    loaded.loadedFromStorage ? "saved" : loaded.issue ? "error" : "unsaved",
  );
  const [error, setError] = useState<string | null>(loaded.issue);
  const [issue, setIssue] = useState<string | null>(loaded.issue);
  const [curriculum, setCurriculum] = useState(false);
  const [demoGate, setDemoGate] = useState(false);
  const [confirmedDemo, setConfirmedDemo] = useState(false);
  const safeToLeave = useRef(false);
  const raw = useRef(loaded.raw),
    blocked = useRef(!loaded.canWrite),
    queue = useRef(Promise.resolve());
  const currentRevision = useRef(state.revision);
  currentRevision.current = state.revision;
  const [persistedRevision, setPersistedRevision] = useState(0);
  const save = state.save,
    snap = save.activeBattle;
  const status: SaveUiStatus = error
    ? "error"
    : state.revision > persistedRevision
      ? "saving"
      : saveStatus;
  useEffect(() => {
    if (!state.revision) return;
    const { revision, save: pending } = state;
    queue.current = queue.current.then(async () => {
      if (blocked.current) return;
      try {
        const result = await underSaveLock(() =>
          saveWithVerification(pending, undefined, raw.current),
        );
        if (!result.ok) throw Error(result.errorMessage);
        raw.current = result.raw!;
        setPersistedRevision(revision);
        dispatch({ type: "persisted", revision, data: result.data });
        if (currentRevision.current === revision) {
          setSaveStatus("saved");
          setError(null);
        }
      } catch (e) {
        blocked.current = true;
        setSaveStatus("error");
        setError(e instanceof Error ? e.message : "尚未保存，請匯出目前進度。");
      }
    });
  }, [state.revision]);
  useEffect(() => {
    const changed = (e: StorageEvent) => {
      if (e.key === SAVE_KEY && e.newValue !== raw.current) {
        blocked.current = true;
        setError("其他分頁或視窗已更新存檔。請匯出目前進度，再重新載入。");
        setSaveStatus("error");
      }
    };
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);
  useEffect(() => {
    const html = document.documentElement;
    FONT_SCALE_OPTIONS.forEach((o) => html.classList.remove(o.rootClass));
    html.classList.add(
      FONT_SCALE_OPTIONS.find((o) => o.id === save.fontScale)!.rootClass,
    );
  }, [save.fontScale]);
  useEffect(() => {
    document.body.dataset.state =
      state.screen === "battle"
        ? snap?.isPaused
          ? "paused"
          : snap?.phase === "review"
            ? "review"
            : "playing"
        : state.screen === "result"
          ? "gameover"
          : state.screen;
  }, [state.screen, snap?.phase, snap?.isPaused]);
  useEffect(() => {
    const protect = (e: BeforeUnloadEvent) => {
      if (!safeToLeave.current && state.revision > persistedRevision) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, [state.revision, persistedRevision]);
  useEffect(() => {
    const hide = () => {
      if (document.hidden) dispatch({ type: "pause", paused: true });
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!ignoreShortcut(e) && e.key.toLowerCase() === "m") {
        e.preventDefault();
        dispatch({ type: "mute" });
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const start = () => {
    if (blocked.current) {
      setError(error ?? "請先處理存檔問題。");
      return;
    }
    if (!confirmedDemo) {
      setDemoGate(true);
      return;
    }
    if (
      save.activeBattle &&
      !window.confirm("重新開始會取代這局進度，累計紀錄會保留。要重新開始嗎？")
    )
      return;
    dispatch({
      type: "start",
      runId: createInitialBattleState().runId,
      now: new Date().toISOString(),
    });
  };
  const send = (event: Event) => {
    if (event.type === "cell")
      playCountSound(save.muted, snap?.countedCells.length ?? 0);
    else if (event.type === "hint") playHintSound(save.muted);
    else if (event.type === "answer" && snap?.phase === "answering") {
      const q = getQuestionByIndex(snap.questionIndex),
        o = q.options.find((o) => o.id === event.id);
      if (
        o &&
        o.value.numerator === q.answer.numerator &&
        o.value.denominator === q.answer.denominator
      )
        playCorrectSound(save.muted);
      else playHintSound(save.muted);
    } else if (
      event.type === "continue" &&
      snap?.phase === "review" &&
      snap.selectedAction === "attack" &&
      snap.battle.enemyHp <= 30
    )
      playVictorySound(save.muted);
    else playTapSound(event.type === "mute" ? !save.muted : save.muted);
    dispatch(event);
  };
  const retry = () => {
    if (issue) return;
    blocked.current = false;
    setError(null);
    send({ type: "retrySave" });
  };
  const recover = async () => {
    try {
      const result = await underSaveLock(() =>
        archiveAndReset(raw.current, { ...save, activeBattle: null }),
      );
      if (!result.ok) throw Error(result.errorMessage);
      safeToLeave.current = true;
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "備份失敗。");
    }
  };
  const battle = snap?.battle ?? state.lastBattle;
  return (
    <div className="academy-canvas flex min-h-screen flex-col">
      <UtilityBar
        fontScale={save.fontScale}
        onChangeFontScale={(scale) => send({ type: "font", scale })}
        muted={save.muted}
        onToggleMute={() => send({ type: "mute" })}
        saveStatus={status}
        lastSavedAt={save.lastSavedAt}
        saveError={error}
      />
      {(error || issue) && (
        <section
          className="m-3 rounded-xl border-2 border-rose-700 bg-white p-4 text-sm"
          role="alert"
          aria-label="存檔需要處理"
        >
          <p>{error ?? issue}</p>
          <p>請先保留資料。只有寫入並驗證成功才會顯示已保存。</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              onClick={() =>
                download(
                  "智光學園-目前進度.json",
                  JSON.stringify(save, null, 2),
                )
              }
            >
              匯出目前進度
            </button>
            <button
              onClick={() =>
                download(
                  "智光學園-原始存檔.json",
                  readStored(SAVE_KEY) ?? raw.current ?? "null",
                )
              }
            >
              匯出原始存檔
            </button>
            <button
              onClick={() =>
                download(
                  "智光學園-上次有效備份.json",
                  readStored(BACKUP_KEY) ?? "null",
                )
              }
            >
              匯出上次備份
            </button>
            <button onClick={() => window.location.reload()}>重新載入</button>
            {issue ? (
              <button onClick={recover}>備份原檔並開始新版</button>
            ) : (
              <button onClick={retry}>重試保存</button>
            )}
          </div>
        </section>
      )}
      {state.screen === "title" && (
        <StartScreen
          unitLabHref={unitLabHref}
          saveData={save}
          onStartDemo={start}
          onResumeBattle={() => {
            if (blocked.current) return;
            if (!confirmedDemo) {
              setDemoGate(true);
              return;
            }
            send({ type: "resume" });
          }}
          onOpenMap={() => send({ type: "screen", screen: "map" })}
          onOpenCurriculum={() => setCurriculum(true)}
        />
      )}
      {state.screen === "map" && (
        <WorldMapScreen
          selectedSubject={save.lastSubjectId}
          onSelectSubject={(subject) => send({ type: "subject", subject })}
          saveData={save}
          onStartStage={start}
          onResumeBattle={() => {
            if (blocked.current) return;
            if (!confirmedDemo) {
              setDemoGate(true);
              return;
            }
            send({ type: "resume" });
          }}
          onBackToTitle={() => send({ type: "screen", screen: "title" })}
          onOpenCurriculum={() => setCurriculum(true)}
        />
      )}
      {state.screen === "battle" && snap && (
        <BattleScreen
          battle={snap.battle}
          question={getQuestionByIndex(snap.questionIndex)}
          selectedAction={snap.selectedAction}
          countedCells={snap.countedCells}
          feedback={feedbackFor(snap)}
          isTransitioning={snap.phase === "review"}
          isPaused={snap.isPaused}
          onSelectAction={(action) => send({ type: "action", action })}
          onToggleCell={(index) => send({ type: "cell", index })}
          onResetCount={() => send({ type: "resetCount" })}
          onSelectOption={(o) => send({ type: "answer", id: o.id })}
          onRequestHint={() => send({ type: "hint" })}
          onTogglePause={() => send({ type: "pause", paused: !snap.isPaused })}
          onContinue={() =>
            send({ type: "continue", now: new Date().toISOString() })
          }
        />
      )}
      {state.screen === "result" && battle && (
        <ResultScreen
          battle={battle}
          saveData={save}
          saveStatus={status}
          lastSavedAt={save.lastSavedAt}
          onRetry={start}
          onOpenMap={() => send({ type: "screen", screen: "map" })}
          onBackToTitle={() => send({ type: "screen", screen: "title" })}
        />
      )}
      {state.screen === "battle" && snap?.isPaused && (
        <PauseModal
          turn={snap.battle.turn}
          saveStatus={status}
          lastSavedAt={save.lastSavedAt}
          saveError={error}
          onManualSave={retry}
          onResume={() => send({ type: "pause", paused: false })}
          onRestart={start}
          onReturnMap={() => send({ type: "exit", screen: "map" })}
          onReturnTitle={() => send({ type: "exit", screen: "title" })}
        />
      )}
      {curriculum && <CurriculumModal onClose={() => setCurriculum(false)} />}
      {demoGate && (
        <Modal titleId="demo-title" onClose={() => setDemoGate(false)}>
          <h2 id="demo-title" className="text-xl font-bold">
            工程試玩，請成人陪同
          </h2>
          <p className="my-4">
            目前只有原創分數示例，教材對照與獨立學科審核仍待完成。請成人陪同試玩，這次紀錄不能當作已學會的證明。
          </p>
          <p>
            答對後閱讀解析，再按繼續執行行動。觀察守衛預告；護盾只保護當回合，每局最多
            8 回合。
          </p>
          <button
            className="mt-4"
            onClick={() => {
              setConfirmedDemo(true);
              setDemoGate(false);
              if (save.activeBattle) send({ type: "resume" });
              else
                send({
                  type: "start",
                  runId: createInitialBattleState().runId,
                  now: new Date().toISOString(),
                });
            }}
          >
            了解，開始陪同試玩
          </button>
          <button onClick={() => setDemoGate(false)}>返回</button>
        </Modal>
      )}
    </div>
  );
}
