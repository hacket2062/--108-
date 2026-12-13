import { strict as assert } from "node:assert";
import { test } from "node:test";
import { COMPARISON_UNIT } from "./comparisonContent";
import { QUESTIONS } from "./numeralContent";
import { applyUnitAction, isUnitSave, normalizeDigits, startUnit, summarize, type UnitSave } from "./numeralSession";
import { COMPARISON_STORAGE, persistUnit, readUnit, UNIT_BACKUP_KEY, UNIT_SAVE_KEY } from "./numeralStorage";

function answer(save: UnitSave, value: string) {
  return applyUnitAction(applyUnitAction(save, { type: "draft", value }), { type: "submit" });
}

function complete(save: UnitSave) {
  for (const question of QUESTIONS) {
    save = answer(save, question.answer);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save));
    save = applyUnitAction(save, { type: "confirm" });
    assert.ok(isUnitSave(save));
  }
  return save;
}

test("accept whole halfwidth and fullwidth numeral strings and preserve attempt on invalid format", () => {
  assert.equal(normalizeDigits("　３０５２０００ "), "3052000");
  const save = startUnit(null, "run-1");
  for (const value of ["", "3,052,000", "305 2000", "03052000", "3052000x", "3e6", "-1", "1.0", "100000000"]) {
    const result = answer(save, value);
    assert.equal(result.records[0].firstAnswer, null, value);
    assert.equal(result.records[0].wrongAttempts, 0);
    assert.equal(result.phase, "answer");
  }
  assert.equal(answer(save, "　３０５２０００ ").phase, "review");
});

test("require all four questions and review confirmations before summary, with idempotent transitions", () => {
  let save = startUnit(null, "run-2");
  assert.equal(applyUnitAction(save, { type: "confirm" }), save);
  for (const [index, question] of QUESTIONS.entries()) {
    assert.equal(save.questionId, question.id);
    assert.equal(save.records[index].supportExposed, index < 2);
    save = answer(save, question.answer);
    assert.equal(save.phase, "review");
    assert.equal(applyUnitAction(save, { type: "submit" }), save);
    save = applyUnitAction(save, { type: "confirm" });
    assert.equal(applyUnitAction(save, { type: "confirm" }), save);
    assert.equal(save.phase === "summary", index === 3);
  }
  assert.deepEqual(summarize(save), { practice: 2, independent: 2, retried: 0, hinted: 0, demonstrated: 0, repeated: 0 });
  const replay = complete(startUnit(save, "run-3"));
  assert.equal(summarize(replay).independent, 0);
  assert.equal(summarize(replay).repeated, 4);
});

test("retain the first valid miss, exposure and hint level through serialization and retry", () => {
  let save = startUnit(null, "run-4");
  for (const question of QUESTIONS.slice(0, 2)) {
    save = applyUnitAction(answer(save, question.answer), { type: "confirm" });
  }
  save = answer(save, "10060080");
  for (let count = 0; count < 4; count++) save = applyUnitAction(save, { type: "hint" });
  const restored: unknown = JSON.parse(JSON.stringify(save));
  assert.ok(isUnitSave(restored));
  save = answer(restored, QUESTIONS[2].answer);
  assert.deepEqual(save.records[2].firstAnswer, { value: "10060080", correct: false });
  assert.equal(save.records[2].hintLevel, 3);
  assert.equal(save.records[2].wrongAttempts, 1);
  save = applyUnitAction(save, { type: "confirm" });
  save = applyUnitAction(answer(save, QUESTIONS[3].answer), { type: "confirm" });
  assert.deepEqual(summarize(save), { practice: 2, independent: 1, retried: 1, hinted: 0, demonstrated: 1, repeated: 0 });
});

test("reject incompatible versions, reordered questions, contradictory answers and forged completion", () => {
  const active = startUnit(null, "run-5");
  assert.ok(isUnitSave(active));
  const finished = complete(active);
  assert.ok(isUnitSave(finished));
  assert.equal(isUnitSave({ ...active, phase: ["answer"] }), false);
  assert.equal(isUnitSave({ ...active, contentVersion: 2 }), false);
  assert.equal(isUnitSave({ ...active, records: [...active.records].reverse() }), false);
  assert.equal(isUnitSave({ ...active, phase: "summary", questionId: null }), false);
  const wrong = structuredClone(finished);
  wrong.records[2].firstAnswer = { value: "10", correct: true };
  assert.equal(isUnitSave(wrong), false);
  const unseen = structuredClone(finished);
  unseen.seenQuestionIds.pop();
  assert.equal(isUnitSave(unseen), false);
});

test("require expected primary, verify backup and primary reads, and preserve unrelated version 2 keys", () => {
  const data = new Map<string, string>([["zhiguang_108_khs_r1_save_v1", "legacy"]]);
  const storage = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
  const original = startUnit(null, "run-6");
  const first = persistUnit(storage, null, original);
  const next = answer(original, "3052000");
  assert.throws(() => persistUnit(storage, null, next), /分頁/);
  assert.equal(storage.getItem(UNIT_SAVE_KEY), first.raw);
  assert.throws(() => persistUnit({ ...storage, setItem() { throw new Error("quota"); } }, first.raw, next), /quota/);
  assert.throws(() => persistUnit({ ...storage, setItem() {} }, first.raw, next), /備份/);
  assert.throws(() => persistUnit({
    ...storage,
    setItem(key, value) { if (key === UNIT_BACKUP_KEY) storage.setItem(key, value); },
  }, first.raw, next), /讀回/);
  assert.equal(storage.getItem(UNIT_SAVE_KEY), first.raw);
  const second = persistUnit(storage, first.raw, next);
  assert.equal(storage.getItem(UNIT_BACKUP_KEY), first.raw);
  assert.deepEqual(readUnit(storage), second);
  assert.equal(storage.getItem("zhiguang_108_khs_r1_save_v1"), "legacy");
  const unknown = JSON.stringify({ ...original, schemaVersion: 99 });
  storage.setItem(UNIT_SAVE_KEY, unknown);
  assert.throws(() => persistUnit(storage, unknown, next), /版本/);
  assert.equal(storage.getItem(UNIT_SAVE_KEY), unknown);
});

test("comparison requires every checked relation and distinguishes unaided transfer from hinted and repeated answers", () => {
  const unit = COMPARISON_UNIT;
  const answers = new Set<string>();
  function run(previous: UnitSave | null, runId: string, hint = false) {
    let save = startUnit(previous, runId, unit);
    for (const [index, question] of unit.questions.entries()) {
      const [a, b] = question.pair;
      assert.ok(question.pair.every(value => Number.isInteger(value) && value > 0 && value < 100000000));
      assert.equal(question.answer, a === b ? "=" : a < b ? "<" : ">");
      answers.add(question.answer);
      assert.equal(save.questionId, question.id);
      assert.equal(save.records[index].supportExposed, question.phase === "practice");
      assert.equal(applyUnitAction(save, { type: "confirm" }, unit), save);
      if (hint && index === 4) save = applyUnitAction(save, { type: "hint" }, unit);
      const malformed = applyUnitAction(save, { type: "draft", value: "3052000" }, unit);
      assert.equal(applyUnitAction(malformed, { type: "submit" }, unit), malformed);
      save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
      save = applyUnitAction(save, { type: "submit" }, unit);
      assert.equal(save.phase, "review");
      assert.ok(isUnitSave(JSON.parse(JSON.stringify(save)), unit));
      assert.equal(applyUnitAction(save, { type: "submit" }, unit), save);
      save = applyUnitAction(save, { type: "confirm" }, unit);
      assert.equal(save.phase === "summary", index === unit.questions.length - 1);
      assert.ok(isUnitSave(save, unit));
    }
    return save;
  }
  const first = run(null, "compare-1", true);
  assert.deepEqual([...answers].sort(), ["<", "=", ">"]);
  assert.equal(summarize(first, unit).practice, 3);
  assert.equal(summarize(first, unit).independent, 1);
  assert.equal(summarize(first, unit).hinted, 1);
  const repeated = summarize(run(first, "compare-2"), unit);
  assert.equal(repeated.repeated, 5);
  assert.equal(repeated.independent, 0);
});

test("comparison storage cannot overwrite writing progress and rejects a writing save in its own slot", () => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const written = persistUnit(storage, null, startUnit(null, "writing"));
  const scope = COMPARISON_STORAGE;
  const compare = startUnit(null, "compare", scope.unit);
  const first = persistUnit(storage, null, compare, scope);
  const chosen = applyUnitAction(compare, { type: "draft", value: "<" }, scope.unit);
  assert.throws(() => persistUnit(storage, null, chosen, scope), /分頁/);
  const second = persistUnit(storage, first.raw, chosen, scope);
  assert.deepEqual(readUnit(storage, scope), second);
  assert.equal(storage.getItem(scope.backupKey), first.raw);
  assert.deepEqual(readUnit(storage), written);
  assert.throws(() => persistUnit(storage, second.raw, written.save!, scope), /進度資料/);
  storage.setItem(scope.key, written.raw!);
  assert.throws(() => readUnit(storage, scope), /版本/);
  assert.equal(storage.getItem(scope.key), written.raw);
});
