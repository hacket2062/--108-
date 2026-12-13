import test from "node:test";
import assert from "node:assert/strict";
import manifest from "../../curriculum-manifest.json";
import {
  CURRICULUM_RECORDS,
  PLAYABLE_STAGES,
  TERM_ROADMAP,
  getPlayableStages,
} from "../config/curriculum";
import {
  DEMO_TUTORIAL_QUESTIONS as questions,
  getQuestionByIndex,
} from "../data/questions";
import { gradeAnswer, isSameFraction, requestHint } from "./grading";
import {
  createInitialBattleState,
  resolveTurn,
  MAX_BATTLE_TURNS,
  computeFirstTryRate,
} from "./battle";
import {
  feedbackFor,
  initialSession,
  sessionReducer,
  type Session,
} from "./session";
import {
  archiveAndReset,
  BACKUP_KEY,
  DEFAULT_SAVE,
  isValidSave,
  loadSaveData,
  SAVE_KEY,
  saveWithVerification,
  type StorageLike,
} from "../storage/saveManager";
const now = "2026-12-13T00:00:00.000Z";
function memory() {
  const map = new Map<string, string>();
  const storage: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
  return { map, storage };
}
function start(): Session {
  return sessionReducer(initialSession({ ...DEFAULT_SAVE }), {
    type: "start",
    runId: "test-run",
    now,
  });
}
function answer(s: Session, action: "attack" | "defend" = "attack"): Session {
  s = sessionReducer(s, { type: "action", action });
  const q = getQuestionByIndex(s.save.activeBattle!.questionIndex);
  return sessionReducer(s, {
    type: "answer",
    id: q.options.find((o) => isSameFraction(o.value, q.answer))!.id,
  });
}
function turn(s: Session, action: "attack" | "defend" = "attack"): Session {
  return sessionReducer(answer(s, action), { type: "continue", now });
}
test("equivalent fractions, zero and invalid numeric values", () => {
  assert.equal(
    isSameFraction(
      { numerator: 1, denominator: 2 },
      { numerator: 3, denominator: 6 },
    ),
    true,
  );
  assert.equal(
    isSameFraction(
      { numerator: 0, denominator: 4 },
      { numerator: 0, denominator: 7 },
    ),
    true,
  );
  for (const v of [
    { numerator: 1, denominator: 0 },
    { numerator: NaN, denominator: 6 },
    { numerator: Infinity, denominator: 6 },
    { numerator: 1.2, denominator: 6 },
    { numerator: -1, denominator: 6 },
  ])
    assert.equal(isSameFraction(v, questions[0].answer), false);
});
test("every draft has consistent math, unique IDs, and exactly one correct choice", () => {
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  for (const q of questions) {
    assert.equal(q.reviewStatus, "original_draft_pending_review");
    assert.equal(q.answer.numerator, q.startNumerator - q.usedNumerator);
    assert.equal(q.answer.denominator, q.denominator);
    assert.equal(new Set(q.options.map((o) => o.id)).size, 4);
    assert.equal(
      q.options.filter((o) => isSameFraction(o.value, q.answer)).length,
      1,
    );
    assert.equal(q.hints.length, 3);
  }
  for (const i of [-1, NaN, Infinity, 1.5])
    assert.throws(() => getQuestionByIndex(i));
  assert.equal(getQuestionByIndex(5), questions[0]);
});
test("hint escalation cannot downgrade, and wrong answers do not damage HP", () => {
  let s = start();
  s = sessionReducer(s, { type: "hint" });
  s = sessionReducer(s, { type: "hint" });
  s = sessionReducer(s, { type: "hint" });
  s = sessionReducer(s, { type: "action", action: "attack" });
  s = sessionReducer(s, { type: "answer", id: "A" });
  assert.equal(s.save.activeBattle!.hintLevel, 3);
  assert.equal(s.save.activeBattle!.battle.playerHp, 100);
  assert.equal(s.save.activeBattle!.battle.turn, 1);
  assert.equal(
    gradeAnswer(questions[0], { numerator: 2, denominator: 6 }, 0, 3).hintLevel,
    3,
  );
  assert.equal(requestHint(questions[0], 3).hpPenalty, 0);
});
test("correct explanation is a persisted phase; duplicate answers and continue settle once", () => {
  let s = answer(start());
  assert.equal(s.save.activeBattle!.phase, "review");
  assert.equal(s.save.activeBattle!.battle.turn, 1);
  assert.equal(feedbackFor(s.save.activeBattle)?.isCorrect, true);
  assert.equal(sessionReducer(s, { type: "answer", id: "B" }), s);
  const m = memory();
  assert.equal(saveWithVerification(s.save, m.storage).ok, true);
  const resumed = sessionReducer(initialSession(loadSaveData(m.storage).data), {
    type: "resume",
  });
  assert.equal(resumed.save.activeBattle!.phase, "review");
  s = sessionReducer(resumed, { type: "continue", now });
  assert.equal(s.save.activeBattle!.battle.turn, 2);
  assert.equal(sessionReducer(s, { type: "continue", now }), s);
});
test("preferences survive review and settlement; hints exclude a turn from unassisted metric", () => {
  let s = start();
  s = sessionReducer(s, { type: "hint" });
  s = answer(s);
  s = sessionReducer(s, { type: "mute" });
  s = sessionReducer(s, { type: "font", scale: "lg" });
  s = sessionReducer(s, { type: "continue", now });
  assert.equal(s.save.muted, false);
  assert.equal(s.save.fontScale, "lg");
  assert.equal(s.save.activeBattle!.battle.firstTryCorrect, 0);
  assert.equal(computeFirstTryRate(s.save.activeBattle!.battle), 0);
});
test("guards expire each turn, repeated attack loses, observing heavy attack can win", () => {
  let b = createInitialBattleState(undefined, "a");
  b = resolveTurn(b, "attack");
  b = resolveTurn(b, "attack");
  assert.equal(b.status, "defeat");
  b = createInitialBattleState(undefined, "b");
  for (const a of ["attack", "defend", "attack", "attack"] as const)
    b = resolveTurn(b, a);
  assert.equal(b.status, "victory");
  assert.equal(b.playerHp, 65);
  assert.equal(b.turn, 4);
  assert.equal(b.playerShield, 0);
  assert.equal(resolveTurn(b, "attack"), b);
  b = createInitialBattleState(undefined, "c");
  for (let i = 0; i < MAX_BATTLE_TURNS; i++) b = resolveTurn(b, "defend");
  assert.equal(b.status, "defeat");
  assert.equal(b.endReason, "turn_limit");
  assert.equal(b.playerHp, 60);
  assert.equal(b.playerShield, 0);
});
test("terminal settlement counts a clear only once, including duplicate events", () => {
  let s = start();
  for (const action of ["attack", "defend", "attack", "attack"] as const)
    s = turn(s, action);
  assert.equal(s.screen, "result");
  assert.equal(s.save.clearCount, 1);
  assert.equal(s.save.bestTurns, 4);
  assert.equal(s.save.activeBattle, null);
  assert.equal(sessionReducer(s, { type: "continue", now }), s);
  assert.equal(sessionReducer(s, { type: "answer", id: "B" }), s);
});
test("paused state blocks edits; exit/resume preserves review", () => {
  let s = answer(start());
  s = sessionReducer(s, { type: "pause", paused: true });
  assert.equal(sessionReducer(s, { type: "continue", now }), s);
  assert.equal(sessionReducer(s, { type: "cell", index: 0 }), s);
  s = sessionReducer(s, { type: "exit", screen: "map" });
  s = sessionReducer(s, { type: "resume" });
  assert.equal(s.save.activeBattle!.phase, "review");
  assert.equal(s.save.activeBattle!.isPaused, false);
});
test("all emitted gameplay saves validate, including a full victory and hint flow", () => {
  let s = start();
  assert.equal(isValidSave(s.save), true);
  for (const action of ["attack", "defend", "attack", "attack"] as const) {
    s = sessionReducer(s, { type: "hint" });
    assert.equal(isValidSave(s.save), true);
    s = answer(s, action);
    assert.equal(isValidSave(s.save), true);
    s = sessionReducer(s, { type: "continue", now });
    assert.equal(isValidSave(s.save), true);
  }
});
test("malformed nested snapshots and unsupported versions are rejected without overwriting", () => {
  const invalid = [
    { ...DEFAULT_SAVE, version: 99 },
    {
      ...DEFAULT_SAVE,
      activeBattle: { battle: { status: "playing", turn: 1, playerHp: 10 } },
    },
    { ...DEFAULT_SAVE, clearCount: -1 },
    { ...DEFAULT_SAVE, bestFirstTryRate: 101 },
    null,
  ];
  const clean = start().save;
  for (const field of [
    "turn",
    "playerHp",
    "enemyHp",
    "enemyMaxHp",
    "totalQuestionsAnswered",
    "firstTryCorrect",
    "enemyIntent",
    "runId",
  ]) {
    const v = structuredClone(clean);
    (v.activeBattle!.battle as any)[field] = null;
    invalid.push(v);
  }
  for (const key of [
    "questionIndex",
    "countedCells",
    "hintLevel",
    "selectedAction",
    "phase",
    "answerOptionId",
  ]) {
    const v = structuredClone(clean);
    (v.activeBattle as any)[key] = "invalid";
    invalid.push(v);
  }
  for (const v of invalid) {
    const m = memory(),
      raw = JSON.stringify(v);
    m.storage.setItem(SAVE_KEY, raw);
    const loaded = loadSaveData(m.storage);
    assert.equal(loaded.canWrite, false);
    assert.equal(loaded.data.activeBattle, null);
    assert.equal(saveWithVerification(clean, m.storage, raw).ok, false);
    assert.equal(m.storage.getItem(SAVE_KEY), raw);
  }
});
test("corrupt JSON and legacy saves require explicit archival; preferences and clear count can migrate", () => {
  const m = memory();
  m.storage.setItem(SAVE_KEY, "{broken");
  assert.equal(loadSaveData(m.storage).canWrite, false);
  assert.equal(saveWithVerification({ ...DEFAULT_SAVE }, m.storage).ok, false);
  const old = JSON.stringify({
    ...DEFAULT_SAVE,
    version: 1,
    clearCount: 3,
    bestFirstTryRate: 100,
    bestTurns: 3,
  });
  m.storage.setItem(SAVE_KEY, old);
  const load = loadSaveData(m.storage);
  assert.equal(load.canWrite, false);
  assert.equal(load.data.clearCount, 3);
  assert.equal(load.data.bestFirstTryRate, null);
  assert.equal(archiveAndReset(old, load.data, m.storage).ok, true);
  assert.ok(
    [...m.map.entries()].some(
      ([key, v]) => key.includes("_archive_") && v === old,
    ),
  );
  assert.equal(loadSaveData(m.storage).canWrite, true);
});
test("expected raw prevents stale writes; backup preserves the previous verified save", () => {
  const m = memory(),
    first = saveWithVerification({ ...DEFAULT_SAVE }, m.storage, null);
  assert.equal(first.ok, true);
  const second = saveWithVerification(
    { ...DEFAULT_SAVE, fontScale: "lg" },
    m.storage,
    first.raw,
  );
  assert.equal(second.ok, true);
  assert.equal(m.storage.getItem(BACKUP_KEY), first.raw);
  const stale = saveWithVerification(
    { ...DEFAULT_SAVE, muted: false },
    m.storage,
    first.raw,
  );
  assert.equal(stale.ok, false);
  assert.equal(m.storage.getItem(SAVE_KEY), second.raw);
});
test("quota denial, unavailable storage, and read-back corruption never report saved", () => {
  assert.equal(saveWithVerification({ ...DEFAULT_SAVE }, null).ok, false);
  const m = memory();
  const first = saveWithVerification({ ...DEFAULT_SAVE }, m.storage);
  const old = m.storage.getItem(SAVE_KEY);
  const denied: StorageLike = {
    ...m.storage,
    setItem: () => {
      throw Error("QuotaExceededError");
    },
  };
  assert.equal(
    saveWithVerification({ ...DEFAULT_SAVE }, denied, first.raw).ok,
    false,
  );
  assert.equal(m.storage.getItem(SAVE_KEY), old);
  let raw: string | null = null;
  const mismatch: StorageLike = {
    getItem: () => raw,
    setItem: () => {
      raw = "corrupted";
    },
    removeItem: () => {},
  };
  assert.equal(
    saveWithVerification({ ...DEFAULT_SAVE }, mismatch, null).ok,
    false,
  );
});
test("curriculum remains unapproved, metadata and runtime records share one source", () => {
  assert.deepEqual(
    TERM_ROADMAP.map((t) => t.id),
    ["g4-s1", "g4-s2", "g5-s1", "g5-s2", "g6-s1", "g6-s2"],
  );
  assert.equal(CURRICULUM_RECORDS.length, manifest.records.length);
  assert.equal(
    CURRICULUM_RECORDS.every((r) => !r.playableForKids),
    true,
  );
  assert.equal(PLAYABLE_STAGES[0].questionCount, questions.length);
  assert.equal(getPlayableStages("g4-s2", "math").length, 0);
  for (const row of CURRICULUM_RECORDS) {
    const source = manifest.records.find((r) => r.id === row.id)!;
    for (const k of Object.keys(source))
      assert.equal((row as any)[k], (source as any)[k]);
  }
});
