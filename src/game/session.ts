import { getQuestionByIndex } from "../data/questions";
import {
  createInitialBattleState,
  resolveTurn,
  computeFirstTryRate,
  type ActionType,
  type BattleState,
} from "./battle";
import { gradeAnswer, requestHint, type GradeResult } from "./grading";
import type { SaveData, ActiveBattleSnapshot } from "../storage/saveManager";
import type { FontScale } from "../config/assets";
import type { SubjectId } from "../config/curriculum";
export interface Session {
  save: SaveData;
  screen: "title" | "map" | "battle" | "result";
  lastBattle: BattleState | null;
  revision: number;
}
export type Event =
  | { type: "start"; runId: string; now: string }
  | { type: "resume" }
  | { type: "screen"; screen: "title" | "map" }
  | { type: "action"; action: ActionType }
  | { type: "cell"; index: number }
  | { type: "resetCount" }
  | { type: "hint" }
  | { type: "answer"; id: string }
  | { type: "continue"; now: string }
  | { type: "pause"; paused: boolean }
  | { type: "exit"; screen: "title" | "map" }
  | { type: "font"; scale: FontScale }
  | { type: "mute" }
  | { type: "subject"; subject: SubjectId }
  | { type: "retrySave" }
  | { type: "persisted"; revision: number; data: SaveData };
export function initialSession(save: SaveData): Session {
  return { save, screen: "title", lastBattle: null, revision: 0 };
}
export function feedbackFor(
  s: ActiveBattleSnapshot | null,
): GradeResult | null {
  if (!s) return null;
  const q = getQuestionByIndex(s.questionIndex);
  if (s.phase === "review") return gradeAnswer(q, q.answer, 0);
  return s.hintLevel ? requestHint(q, (s.hintLevel - 1) as 0 | 1 | 2) : null;
}
export function sessionReducer(s: Session, e: Event): Session {
  const updated = (save: SaveData, extra: Partial<Session> = {}): Session => ({
    ...s,
    ...extra,
    save,
    revision: s.revision + 1,
  });
  const snap = s.save.activeBattle;
  if (e.type === "persisted")
    return e.revision === s.revision ? { ...s, save: e.data } : s;
  if (e.type === "retrySave") return { ...s, revision: s.revision + 1 };
  if (e.type === "font") return updated({ ...s.save, fontScale: e.scale });
  if (e.type === "mute") return updated({ ...s.save, muted: !s.save.muted });
  if (e.type === "subject")
    return updated({ ...s.save, lastSubjectId: e.subject });
  if (e.type === "screen") return { ...s, screen: e.screen };
  if (e.type === "start")
    return updated(
      {
        ...s.save,
        tutorialSeen: true,
        activeBattle: {
          battle: createInitialBattleState(undefined, e.runId),
          questionIndex: 0,
          selectedAction: null,
          wrongAttempts: 0,
          hintsRequestedThisTurn: 0,
          countedCells: [],
          hintLevel: 0,
          isPaused: false,
          savedAt: e.now,
          phase: "answering",
          answerOptionId: null,
        },
      },
      { screen: "battle", lastBattle: null },
    );
  if (!snap) return s;
  const withSnap = (
    changes: Partial<ActiveBattleSnapshot>,
    extra: Partial<Session> = {},
  ) => updated({ ...s.save, activeBattle: { ...snap, ...changes } }, extra);
  if (e.type === "resume")
    return withSnap({ isPaused: false }, { screen: "battle" });
  if (s.screen !== "battle") return s;
  if (e.type === "pause") return withSnap({ isPaused: e.paused });
  if (e.type === "exit")
    return withSnap({ isPaused: true }, { screen: e.screen });
  if (snap.isPaused) return s;
  if (e.type === "continue") {
    if (snap.phase !== "review" || !snap.selectedAction) return s;
    const b = resolveTurn(
      snap.battle,
      snap.selectedAction,
      snap.wrongAttempts,
      snap.hintsRequestedThisTurn,
    );
    if (b.status !== "playing") {
      const rate = computeFirstTryRate(b);
      const won = b.status === "victory";
      return updated(
        {
          ...s.save,
          activeBattle: null,
          clearCount: s.save.clearCount + (won ? 1 : 0),
          bestTurns: won
            ? Math.min(s.save.bestTurns ?? Infinity, b.turn)
            : s.save.bestTurns,
          bestFirstTryRate: won
            ? Math.max(s.save.bestFirstTryRate ?? 0, rate)
            : s.save.bestFirstTryRate,
        },
        { screen: "result", lastBattle: b },
      );
    }
    return withSnap({
      battle: b,
      questionIndex: snap.questionIndex + 1,
      selectedAction: null,
      wrongAttempts: 0,
      hintsRequestedThisTurn: 0,
      countedCells: [],
      hintLevel: 0,
      phase: "answering",
      answerOptionId: null,
      savedAt: e.now,
    });
  }
  if (snap.phase !== "answering") return s;
  const q = getQuestionByIndex(snap.questionIndex);
  if (e.type === "action") return withSnap({ selectedAction: e.action });
  if (e.type === "cell") {
    if (
      !Number.isSafeInteger(e.index) ||
      e.index < 0 ||
      e.index >= q.startNumerator - q.usedNumerator
    )
      return s;
    return withSnap({
      countedCells: snap.countedCells.includes(e.index)
        ? snap.countedCells.filter((i) => i !== e.index)
        : [...snap.countedCells, e.index],
    });
  }
  if (e.type === "resetCount") return withSnap({ countedCells: [] });
  if (e.type === "hint")
    return withSnap({
      hintLevel: Math.min(3, snap.hintLevel + 1) as 1 | 2 | 3,
      hintsRequestedThisTurn: Math.min(999, snap.hintsRequestedThisTurn + 1),
    });
  if (e.type === "answer" && snap.selectedAction) {
    const choice = q.options.find((o) => o.id === e.id);
    if (!choice) return s;
    const g = gradeAnswer(q, choice.value, snap.wrongAttempts, snap.hintLevel);
    if (g.isCorrect)
      return withSnap({ phase: "review", answerOptionId: choice.id });
    return withSnap({
      wrongAttempts: Math.min(999, snap.wrongAttempts + 1),
      hintLevel: g.hintLevel,
    });
  }
  return s;
}
