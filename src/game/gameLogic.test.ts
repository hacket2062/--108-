import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURRICULUM_RECORDS,
  CURRICULUM_POLICY,
  getPlayableStages,
  SUBJECTS,
  TERM_ROADMAP,
} from '../config/curriculum';
import { DEMO_TUTORIAL_QUESTIONS, getQuestionByIndex } from '../data/questions';
import { gradeAnswer, requestHint } from './grading';
import {
  computeFirstTryRate,
  createInitialBattleState,
  ENEMY_MAX_HP,
  PLAYER_ATTACK_DAMAGE,
  PLAYER_DEFEND_SHIELD,
  resolveTurn,
} from './battle';
import {
  clearAllSaveData,
  DEFAULT_SAVE,
  loadSaveData,
  saveWithVerification,
  StorageLike,
} from '../storage/saveManager';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('curriculum config enforces Kang Hsuan publisher and no fabricated official units', () => {
  assert.equal(CURRICULUM_POLICY.publisher, '康軒');
  assert.equal(TERM_ROADMAP.length, 6);
  assert.equal(TERM_ROADMAP[0].id, 'g4-s1');
  assert.equal(TERM_ROADMAP[0].isActiveInCurrentPhase, true);
  assert.equal(
    TERM_ROADMAP.slice(1).every((t) => !t.isActiveInCurrentPhase),
    true
  );

  assert.deepEqual(
    SUBJECTS.map((s) => s.name),
    ['數學', '國語', '英語', '自然']
  );

  // Only math has a playable demo stage in G4S1; no empty stages for other subjects
  assert.equal(getPlayableStages('g4-s1', 'math').length, 1);
  assert.equal(getPlayableStages('g4-s1', 'math')[0].isAlignedToTextbook, false);
  assert.equal(getPlayableStages('g4-s1', 'chinese').length, 0);
  assert.equal(getPlayableStages('g4-s1', 'english').length, 0);
  assert.equal(getPlayableStages('g4-s1', 'science').length, 0);

  // Every curriculum record must include required governance fields
  for (const rec of CURRICULUM_RECORDS) {
    assert.equal(rec.publisher, '康軒');
    assert.equal(rec.academicYear, '待核對');
    assert.ok(rec.unit.includes('待核對'));
    assert.ok(rec.verificationStatus.length > 0);
  }
});

test('grading never deducts HP on wrong answers and escalates hints 1 -> 2 -> 3', () => {
  const q = DEMO_TUTORIAL_QUESTIONS[0];
  const wrongOpt = q.options.find((o) => o.value.numerator !== q.answer.numerator)!;

  const r1 = gradeAnswer(q, wrongOpt.value, 0);
  assert.equal(r1.isCorrect, false);
  assert.equal(r1.hintLevel, 1);
  assert.equal(r1.hpPenalty, 0);
  assert.equal(r1.message, q.hints[0]);

  const r2 = gradeAnswer(q, wrongOpt.value, 1);
  assert.equal(r2.isCorrect, false);
  assert.equal(r2.hintLevel, 2);
  assert.equal(r2.hpPenalty, 0);
  assert.equal(r2.message, q.hints[1]);

  const r3 = gradeAnswer(q, wrongOpt.value, 2);
  assert.equal(r3.isCorrect, false);
  assert.equal(r3.hintLevel, 3);
  assert.equal(r3.hpPenalty, 0);
  assert.equal(r3.message, q.hints[2]);

  const r4 = gradeAnswer(q, wrongOpt.value, 5);
  assert.equal(r4.hintLevel, 3);

  const ok = gradeAnswer(q, q.answer, 2);
  assert.equal(ok.isCorrect, true);
  assert.equal(ok.hintLevel, 0);
  assert.equal(ok.hpPenalty, 0);

  const proactive = requestHint(q, 0);
  assert.equal(proactive.hintLevel, 1);
  assert.equal(proactive.hpPenalty, 0);
});

test('battle state machine resolves attack, defend shield absorption, victory, and defeat', () => {
  let state = createInitialBattleState();
  assert.equal(state.enemyHp, ENEMY_MAX_HP);
  assert.equal(state.turn, 1);

  // Turn 1: defend adds 25 shield; enemy deals 15 light attack -> 10 shield left, HP stays 100
  state = resolveTurn(state, 'defend', 0);
  assert.equal(state.playerHp, 100);
  assert.equal(state.playerShield, PLAYER_DEFEND_SHIELD - 15);
  assert.equal(state.enemyHp, ENEMY_MAX_HP);
  assert.equal(state.turn, 2);

  // Turn 2: attack deals 30; enemy heavy attack 25 -> 10 absorbed by shield, 15 HP damage -> 85 HP
  state = resolveTurn(state, 'attack', 1);
  assert.equal(state.enemyHp, ENEMY_MAX_HP - PLAYER_ATTACK_DAMAGE);
  assert.equal(state.playerShield, 0);
  assert.equal(state.playerHp, 85);
  assert.equal(state.firstTryCorrect, 1);
  assert.equal(state.totalQuestionsAnswered, 2);
  assert.equal(computeFirstTryRate(state), 50);

  // Turn 3 (enemy charges, 0 damage): attack -> 30 HP left
  state = resolveTurn(state, 'attack', 0);
  assert.equal(state.enemyHp, ENEMY_MAX_HP - PLAYER_ATTACK_DAMAGE * 2);
  assert.equal(state.playerHp, 85);
  assert.equal(state.status, 'playing');

  // Turn 4: attack -> enemy HP 0 -> immediate victory before enemy hits
  state = resolveTurn(state, 'attack', 0);
  assert.equal(state.enemyHp, 0);
  assert.equal(state.status, 'victory');
  assert.equal(state.playerHp, 85);

  // Defeat scenario
  const lowHpState = {
    ...createInitialBattleState(),
    playerHp: 10,
    enemyHp: 90,
  };
  const defeated = resolveTurn(lowHpState, 'attack', 0);
  assert.equal(defeated.playerHp, 0);
  assert.equal(defeated.status, 'defeat');
});

test('saveManager verifies read-back and NEVER reports ok when storage fails or mismatches', () => {
  const mem = createMemoryStorage();
  const battle = createInitialBattleState();
  const payload = {
    ...DEFAULT_SAVE,
    clearCount: 1,
    bestTurns: 3,
    bestFirstTryRate: 100,
    fontScale: 'lg' as const,
    activeBattle: {
      battle,
      questionIndex: 1,
      selectedAction: 'defend' as const,
      wrongAttempts: 1,
      hintsRequestedThisTurn: 0,
      countedCells: [0, 1],
      hintLevel: 1 as const,
      isPaused: true,
      savedAt: new Date().toISOString(),
    },
  };

  const saved = saveWithVerification(payload, mem);
  assert.equal(saved.ok, true);
  assert.ok(saved.savedAt);

  const loaded = loadSaveData(mem);
  assert.equal(loaded.loadedFromStorage, true);
  assert.equal(loaded.data.fontScale, 'lg');
  assert.equal(loaded.data.activeBattle?.questionIndex, 1);
  assert.equal(loaded.data.activeBattle?.selectedAction, 'defend');
  assert.deepEqual(loaded.data.activeBattle?.countedCells, [0, 1]);

  // Failing storage (throws QuotaExceededError) must return ok: false
  const throwingStorage: StorageLike = {
    getItem: () => null,
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {},
  };
  const failedWrite = saveWithVerification(payload, throwingStorage);
  assert.equal(failedWrite.ok, false);
  assert.equal(failedWrite.savedAt, null);

  // Silent corruption storage (read-back mismatch) must return ok: false
  const corruptStorage: StorageLike = {
    getItem: () => '{"corrupt":true}',
    setItem: () => {},
    removeItem: () => {},
  };
  const failedVerify = saveWithVerification(payload, corruptStorage);
  assert.equal(failedVerify.ok, false);

  const cleared = clearAllSaveData(mem);
  assert.equal(cleared.ok, true);
  assert.equal(loadSaveData(mem).loadedFromStorage, false);
});

test('getQuestionByIndex wraps cleanly and every question has consistent fraction math', () => {
  assert.equal(getQuestionByIndex(0).id, DEMO_TUTORIAL_QUESTIONS[0].id);
  assert.equal(
    getQuestionByIndex(DEMO_TUTORIAL_QUESTIONS.length).id,
    DEMO_TUTORIAL_QUESTIONS[0].id
  );

  for (const q of DEMO_TUTORIAL_QUESTIONS) {
    assert.equal(q.reviewStatus, 'original_draft_pending_review');
    assert.equal(q.curriculumAlignment, 'not_aligned_demo_only');
    assert.equal(q.answer.denominator, q.denominator);
    assert.equal(q.answer.numerator, q.startNumerator - q.usedNumerator);
    assert.ok(
      q.options.some(
        (opt) =>
          opt.value.numerator === q.answer.numerator &&
          opt.value.denominator === q.answer.denominator
      )
    );
  }
});
