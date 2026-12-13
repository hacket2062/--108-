import { strict as assert } from "node:assert";
import { test } from "node:test";
import { ANGLE_UNIT } from "./angleContent";
import { ARITHMETIC_UNIT } from "./arithmeticContent";
import { COMPARISON_UNIT } from "./comparisonContent";
import { DIVISION_UNIT, divisionDraft } from "./divisionContent";
import { DISTANCE_UNIT } from "./distanceContent";
import { DECIMAL_UNIT, parseDecimal } from "./decimalContent";
import { TRIANGLE_UNIT } from "./triangleContent";
import { ORDER_UNIT } from "./orderContent";
import { FRACTION_UNIT } from "./fractionUnitContent";
import { CHART_UNIT } from "./chartContent";
import { BUILD_CHART_UNIT } from "./buildChartContent";
import { TRIANGLE_ANGLES_UNIT } from "./triangleAnglesContent";
import { CONGRUENCE_UNIT } from "./congruenceContent";
import { DECIMAL_COMPARE_UNIT, FRACTION_COMPARE_UNIT } from "./quantityComparisonContent";
import { fractionParts } from "./fractionUnitContent";
import { grade4UpperPreviewCoverage, CANDIDATE_PREVIEWS } from "./previewCoverageData";
import { getPlayableOfficialUnits } from "../config/curriculum";
import { MULTIPLICATION_UNIT } from "./multiplicationContent";
import { QUESTIONS } from "./numeralContent";
import { READING_UNIT } from "./readingContent";
import { applyUnitAction, isUnitSave, normalizeDigits, startUnit, summarize, type UnitSave } from "./numeralSession";
import { ARITHMETIC_STORAGE, COMPARISON_STORAGE, MATH_STORAGE, persistUnit, readUnit, READING_STORAGE, UNIT_BACKUP_KEY, UNIT_SAVE_KEY } from "./numeralStorage";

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

test("reading choices express distinct numbers and reject answers belonging to other questions", () => {
  function decodeGroup(group: string) {
    const positions = { 千: 1000, 百: 100, 十: 10 };
    const chunks = group.match(/[一二三四五六七八九][千百十]?/gu) ?? [];
    assert.equal(chunks.join(""), group.replaceAll("零", ""));
    return chunks.reduce((sum, [digit, place]) =>
      sum + "零一二三四五六七八九".indexOf(digit) * (positions[place as keyof typeof positions] ?? 1), 0);
  }
  for (const [index, question] of READING_UNIT.questions.entries()) {
    assert.equal(new Set(question.choices.map(choice => choice.value)).size, 3);
    const matching = question.choices.filter(choice => String(choice.value) === question.answer);
    assert.equal(matching.length, 1);
    for (const choice of question.choices) {
      assert.match(choice.label, /^[一二三四五六七八九千百十零]+萬[一二三四五六七八九千百十零]*$/u);
      const [high, low] = choice.label.split("萬");
      assert.equal(decodeGroup(high) * 10000 + decodeGroup(low), choice.value, choice.label);
      assert.equal(READING_UNIT.parseAnswer(String(choice.value), index), String(choice.value));
    }
    const other = READING_UNIT.questions[(index + 1) % READING_UNIT.questions.length];
    assert.equal(READING_UNIT.parseAnswer(other.answer, index), null);
  }
});

test("reading keeps the accepted answer scoped to the current question and the reading slot", () => {
  const scope = READING_STORAGE;
  const unit = scope.unit;
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const writing = persistUnit(storage, null, startUnit(null, "writing"));
  const comparison = persistUnit(storage, null, startUnit(null, "compare", COMPARISON_UNIT), COMPARISON_STORAGE);
  const initial = persistUnit(storage, null, startUnit(null, "reading", unit), scope);
  let save = initial.save!;
  const wrongChoice = applyUnitAction(save, { type: "draft", value: "40600000" }, unit);
  assert.equal(applyUnitAction(wrongChoice, { type: "submit" }, unit), wrongChoice);
  for (const [index, question] of unit.questions.entries()) {
    if (index === 3) save = applyUnitAction(save, { type: "hint" }, unit);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    const mismatched = structuredClone(save);
    mismatched.records[index].firstAnswer = { value: "6000000", correct: false };
    mismatched.records[index].wrongAttempts = 1;
    assert.equal(isUnitSave(mismatched, unit), false);
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(save.phase, "summary");
  assert.equal(summarize(save, unit).independent, 1);
  const finished = persistUnit(storage, initial.raw, save, scope);
  assert.deepEqual(readUnit(storage, scope), finished);
  assert.equal(storage.getItem(scope.backupKey), initial.raw);
  assert.deepEqual(readUnit(storage), writing);
  assert.deepEqual(readUnit(storage, COMPARISON_STORAGE), comparison);
});

test("large number arithmetic checks every result including zero and preserves guided and transfer evidence", () => {
  const unit = ARITHMETIC_UNIT;
  let save = startUnit(null, "arithmetic", unit);
  assert.equal(unit.questions.filter(question => question.phase === "practice").length, 3);
  for (const [index, question] of unit.questions.entries()) {
    const [a, b] = question.operands;
    const result = question.operation === "+" ? a + b : a - b;
    assert.equal(question.answer, String(result));
    assert.ok(Number.isInteger(result) && result >= 0 && result < 100000000);
    assert.equal(save.records[index].supportExposed, question.phase === "practice");
    if (index === 5) save = applyUnitAction(save, { type: "hint" }, unit);
    const value = result === 0 ? "０" : question.answer;
    save = applyUnitAction(save, { type: "draft", value }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    if (result === 0) assert.deepEqual(save.records[index].firstAnswer, { value: "0", correct: true });
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(save.phase, "summary");
  assert.equal(summarize(save, unit).independent, 2);
  assert.equal(summarize(save, unit).hinted, 1);
});

test("math preview scopes have separate validated storage and arithmetic backup keys", () => {
  const scopes = Object.values(MATH_STORAGE);
  assert.equal(new Set(scopes.flatMap(scope => [scope.key, scope.backupKey])).size, scopes.length * 2);
  assert.equal(new Set(scopes.map(scope => scope.unit.unitId)).size, scopes.length);
  const data = new Map<string, string>();
  const storage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const scope = ARITHMETIC_STORAGE;
  for (const item of scopes) persistUnit(storage, null, startUnit(null, item.unit.unitId, item.unit), item);
  const before = new Map(data);
  const current = readUnit(storage, scope);
  const next = applyUnitAction(current.save!, { type: "draft", value: "9002230" }, scope.unit);
  persistUnit(storage, current.raw, next, scope);
  for (const other of scopes.filter(item => item !== scope)) {
    assert.equal(storage.getItem(other.key), before.get(other.key));
    assert.equal(storage.getItem(other.backupKey), null);
  }
  assert.equal(storage.getItem(scope.backupKey), current.raw);
  assert.deepEqual(readUnit(storage, scope).save, next);
});

test("integer multiplication checks the two partial products, the multiple of ten, and transfer status", () => {
  const unit = MULTIPLICATION_UNIT;
  const scope = MATH_STORAGE.multiplication;
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
  let save = startUnit(null, "multiply", unit);
  let hasZeroOnes = false;
  for (const [index, question] of unit.questions.entries()) {
    const [a, b] = question.factors;
    assert.ok(a >= 100 && a <= 999 && b >= 10 && b <= 99);
    assert.ok(Number.isInteger(a) && Number.isInteger(b));
    const ones = b % 10;
    hasZeroOnes ||= ones === 0;
    assert.equal(a * (b - ones) + a * ones, Number(question.answer));
    assert.equal(a * b, Number(question.answer));
    assert.equal(save.records[index].supportExposed, index < 3);
    if (index === 4) save = applyUnitAction(save, { type: "hint" }, unit);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
    assert.equal(save.phase === "summary", index === unit.questions.length - 1);
  }
  assert.ok(hasZeroOnes);
  assert.equal(summarize(save, unit).independent, 1);
  persistUnit(storage, null, save, scope);
  assert.deepEqual(readUnit(storage, scope).save, save);
  assert.equal(readUnit(storage, MATH_STORAGE.arithmetic).save, null);
});

test("division stores both canonical answer parts and checks every quotient and remainder", () => {
  const unit = DIVISION_UNIT;
  let save = startUnit(null, "division", unit);
  const invalidValues = ["32:", ":0", "32:0:0", "032:0", "-32:0", "32.0:0", divisionDraft("3:2", "0")];
  for (const value of invalidValues) {
    const draft = applyUnitAction(save, { type: "draft", value }, unit);
    assert.equal(applyUnitAction(draft, { type: "submit" }, unit), draft);
  }
  for (const [index, question] of unit.questions.entries()) {
    const [dividend, divisor] = question.operands;
    assert.equal(question.answer, Math.floor(dividend / divisor) + ":" + dividend % divisor);
    assert.ok(divisor > 0);
    const value = index === 0 ? divisionDraft("３２", "０") : question.answer;
    save = applyUnitAction(save, { type: "draft", value }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.deepEqual(save.records[index].firstAnswer, { value: question.answer, correct: true });
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(save.phase, "summary");
  assert.equal(summarize(save, unit).independent, 2);
});

test("opening the optional written calculation counts as support and preserves older math saves", () => {
  const unit = ARITHMETIC_STORAGE.unit;
  const show = { type: "show-calculation" } as const;
  const writing = startUnit(null, "no-calculation");
  assert.equal(applyUnitAction(writing, show), writing);
  let save = startUnit(null, "calculation", unit);
  assert.equal(applyUnitAction(save, show, unit), save);
  for (const [index, question] of unit.questions.entries()) {
    assert.ok(isUnitSave(JSON.parse(JSON.stringify(save)), unit));
    if (index === 3) {
      const legacy = structuredClone(save);
      assert.equal(legacy.records[index].writtenCalculationShown, undefined);
      assert.ok(isUnitSave(legacy, unit));
      const forged = structuredClone(save);
      forged.records[index + 1].writtenCalculationShown = true;
      assert.equal(isUnitSave(forged, unit), false);
      save = applyUnitAction(save, show, unit);
      assert.equal(applyUnitAction(save, show, unit), save);
      assert.equal(save.records[index].writtenCalculationShown, true);
      assert.equal(save.records[index].hintLevel, 0);
    }
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(applyUnitAction(save, show, unit), save);
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.ok(isUnitSave(save, unit));
  assert.equal(summarize(save, unit).independent, 2);
  assert.equal(summarize(save, unit).hinted, 0);
});

test("angle accepts whole degrees and checks the scale that starts at the baseline", () => {
  const unit = ANGLE_UNIT;
  let save = startUnit(null, "angle", unit);
  assert.equal(unit.parseAnswer(" ６０ "), "60");
  for (const value of ["", "181", "-1", "30.5", "60°", "060"]) {
    assert.equal(unit.parseAnswer(value), null, value);
  }
  assert.ok(unit.questions.some(question => question.baseline === "left"));
  assert.ok(unit.questions.some(question => question.baseline === "right"));
  assert.equal(unit.questions.filter(question => question.phase === "transfer").length, 2);
  for (const [index, question] of unit.questions.entries()) {
    const correctAngle = Number(question.answer);
    assert.ok(correctAngle > 0 && correctAngle < 180 && correctAngle % 10 === 0);
    if (index === 1) {
      save = applyUnitAction(save, { type: "draft", value: String(180 - correctAngle) }, unit);
      save = applyUnitAction(save, { type: "submit" }, unit);
      assert.equal(save.phase, "answer");
      assert.equal(save.records[index].firstAnswer?.correct, false);
    }
    if (index === 4) save = applyUnitAction(save, { type: "hint" }, unit);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(save.phase, "summary");
  assert.equal(summarize(save, unit).independent, 1);
});

test("distance conversion includes mixed units, the remaining route, comparison and addition", () => {
  const unit = DISTANCE_UNIT;
  const expected = [3 * 1000, 2 * 1000 + 350, 4600 - 4 * 1000, 2 * 1000 + 80 - 1980, 1000 + 650 + 1750];
  let save = startUnit(null, "distance", unit);
  for (const [index, question] of unit.questions.entries()) {
    assert.equal(question.answer, String(expected[index]));
    assert.equal(question.guide !== undefined, index < 3);
    assert.equal(save.records[index].supportExposed, index < 3);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(save.phase, "summary");
  assert.equal(summarize(save, unit).independent, 2);
});

test("preview coverage links only real grade-four upper drafts and never opens official units", () => {
  const groups = grade4UpperPreviewCoverage();
  const units = groups.flatMap(group => group.units);
  assert.equal(groups.length, 4);
  assert.equal(units.length, 35);
  assert.ok(units.every(unit => unit.id.includes("-g4-s1-")));
  const linked = units.filter(unit => unit.previews.length > 0);
  assert.deepEqual(linked.map(unit => unit.id).sort(), Object.keys(CANDIDATE_PREVIEWS).sort());
  assert.equal(linked.length, 35);
  assert.deepEqual(units.find(unit => unit.id === "khs-115-g4-s1-math-u05")?.previews.map(item => item.path), ["/distance-preview"]);
  assert.deepEqual(units.find(unit => unit.id === "khs-115-g4-s1-math-u06")?.previews.map(item => item.path),
    ["/triangle-preview", "/triangle-angles-preview", "/congruence-preview"]);
  assert.equal(units.find(unit => unit.id === "khs-115-g4-s1-chinese-r1")?.previews[0].path,
    "/unit-lab?subject=reading&lesson=reading-ladder-shade");
  for (const subject of ["math", "english", "science", "chinese"]) {
    assert.ok(units.filter(unit => unit.id.includes("-" + subject + "-")).every(unit => unit.previews.length > 0));
  }
  assert.equal(units.find(unit => unit.id === "khs-115-g4-s1-science-u03")?.previews.length, 3);
  assert.equal(units.find(unit => unit.id === "khs-115-g4-s1-science-u02")?.previews.length, 2);
  assert.equal(units.find(unit => unit.id === "khs-115-g4-s1-science-u04")?.previews.length, 4);
  assert.equal(getPlayableOfficialUnits(1).length, 0);
});

test("triangle classifications match the displayed side lengths and record supported versus independent answers", () => {
  const unit = TRIANGLE_UNIT;
  let save = startUnit(null, "triangle", unit);
  assert.equal(unit.parseAnswer("constructor"), null);
  for (const question of unit.questions) {
    const [short, middle, long] = [...question.sides].sort((a, b) => a - b);
    assert.ok(short + middle > long);
    assert.equal(question.answer, ["equal", "pair", "different"][new Set(question.sides).size - 1]);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(summarize(save, unit).independent, 2);
});

test("decimal canonical format, whole hundredths arithmetic and optional written support", () => {
  assert.equal(parseDecimal(" ０．８ "), "0.80");
  assert.equal(parseDecimal("0.80"), "0.80");
  assert.equal(parseDecimal("0"), "0.00");
  for (const invalid of ["", ".", ".5", "-0.6", "1,2", "2.015", "1e1", "2."]) {
    assert.equal(parseDecimal(invalid), null, invalid);
  }
  const unit = DECIMAL_UNIT;
  let save = startUnit(null, "decimal", unit);
  for (const [index, question] of unit.questions.entries()) {
    if (question.calculation) {
      const { hundredths: [a, b], operation } = question.calculation;
      assert.equal(question.answer, ((operation === "+" ? a + b : a - b) / 100).toFixed(2));
    } else {
      const [ones, tenths, hundredths] = question.places ?? [];
      assert.equal(question.answer, ones + "." + tenths + hundredths);
    }
    if (index === 3) save = applyUnitAction(save, { type: "show-calculation" }, unit);
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(summarize(save, unit).independent, 1);
  assert.equal(save.records[3].writtenCalculationShown, true);
});

test("two-step order and chart answer keys derive from the original task values", () => {
  const orderAnswers = [78 + 36 - 24, 96 / 4 * 3, 32 - 6 * 4, (42 - 18) / 6, 5 * (18 - 6) + 8];
  assert.deepEqual(ORDER_UNIT.questions.map(q => Number(q.answer)), orderAnswers);
  const [, lending, temperature, workshop, visitors] = CHART_UNIT.questions;
  assert.deepEqual(CHART_UNIT.questions.map(q => Number(q.answer)), [
    lending.chart.rows[1].value,
    lending.chart.rows[1].value - lending.chart.rows[2].value,
    temperature.chart.rows[2].value - temperature.chart.rows[0].value,
    workshop.chart.rows[1].value + workshop.chart.rows[2].value,
    visitors.chart.rows[2].value - visitors.chart.rows[3].value,
  ]);
  assert.notEqual(MATH_STORAGE.order.key, MATH_STORAGE.arithmetic.key);
  assert.equal(CHART_UNIT.questions.filter(q => q.chart.kind === "line").length, 2);
});

test("fraction preview accepts equivalent forms within the specified notation and preserves canonical progress", () => {
  const unit = FRACTION_UNIT;
  const equivalents = ["１：６／８", "14/6", "10/16", "1:10/12", "3/5"];
  assert.equal(unit.parseAnswer("7/4", 0), null);
  assert.equal(unit.parseAnswer("0:3/4", 0), null);
  assert.equal(unit.parseAnswer("1:7/4", 0), null);
  assert.equal(unit.parseAnswer("1:3/0", 0), null);
  assert.equal(unit.parseAnswer("1:2/4", 0), "1:2/4");
  assert.equal(unit.parseAnswer("0/0", 1), null);
  assert.equal(unit.parseAnswer("/6", 1), null);
  let save = startUnit(null, "fraction", unit);
  for (const [index, question] of unit.questions.entries()) {
    assert.equal(unit.parseAnswer(equivalents[index], index), question.answer);
    save = applyUnitAction(save, { type: "draft", value: equivalents[index] }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.equal(save.records[index].firstAnswer?.value, question.answer);
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(summarize(save, unit).independent, 2);
  assert.notEqual(MATH_STORAGE.fractions.key, "zhiguang_108_khs_r1_save_v1");
});

test("triangle-angle classification respects the actual angles and does not reuse side-classification progress", () => {
  const unit = TRIANGLE_ANGLES_UNIT;
  for (const question of unit.questions) {
    assert.ok(question.angles.every(angle => angle > 0));
    assert.equal(question.angles.reduce((sum, angle) => sum + angle, 0), 180);
    const widest = Math.max(...question.angles);
    assert.equal(question.answer, widest === 90 ? "right" : widest < 90 ? "acute" : "obtuse");
    assert.equal(unit.parseAnswer(question.answer), question.answer);
  }
  assert.equal(unit.parseAnswer("pair"), null);
  assert.notEqual(MATH_STORAGE.triangleAngles.key, MATH_STORAGE.triangle.key);
});

test("chart construction preserves the selected scale, handles data equal to zero and validates the saved bars", () => {
  const unit = BUILD_CHART_UNIT;
  for (const [index, question] of unit.questions.entries()) {
    assert.equal(question.answer, question.chart.rows.map(row => row.value).join(":"));
    assert.equal(unit.parseAnswer(question.answer, index), question.answer);
  }
  for (const draft of ["3:6:2", "10:6:2", "4:6", "4:6:2:0", "4:b:2", "4:6:-2"]) {
    assert.equal(unit.parseAnswer(draft, 0), null, draft);
  }
  assert.equal(unit.parseAnswer("15:0:10", 1), "15:0:10");
  let save = startUnit(null, "buildChart", unit);
  for (const question of unit.questions) {
    save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
    save = applyUnitAction(save, { type: "submit" }, unit);
    assert.equal(save.phase, "review");
    assert.ok(isUnitSave(save, unit));
    save = applyUnitAction(save, { type: "confirm" }, unit);
  }
  assert.equal(summarize(save, unit).independent, 2);
});

test("congruence grades only complete overlap after alignment and does not overwrite existing triangle progress", () => {
  const unit = CONGRUENCE_UNIT;
  assert.equal(unit.parseAnswer("equal"), null);
  for (const question of unit.questions) {
    assert.ok(question.pieceScale > 0);
    assert.equal(question.answer, question.pieceScale === 1 ? "congruent" : "different");
    assert.equal(unit.parseAnswer(question.answer), question.answer);
  }
  assert.notEqual(MATH_STORAGE.congruence.key, MATH_STORAGE.triangle.key);
  assert.notEqual(MATH_STORAGE.congruence.key, MATH_STORAGE.triangleAngles.key);
});

test("decimal and fraction comparisons keep their place value or equal part and use separate validated progress", () => {
  const relation = (left: number, right: number) => left < right ? "<" : left > right ? ">" : "=";
  for (const question of DECIMAL_COMPARE_UNIT.questions) {
    assert.equal(question.answer, relation(Number(question.pair[0]), Number(question.pair[1])));
  }
  for (const question of FRACTION_COMPARE_UNIT.questions) {
    const [a, b] = question.pair.map(fractionParts);
    assert.equal(a.bottom, b.bottom);
    const aParts = Number(a.whole) * Number(a.bottom) + Number(a.top);
    const bParts = Number(b.whole) * Number(b.bottom) + Number(b.top);
    assert.equal(question.answer, relation(aParts, bParts));
  }
  for (const unit of [DECIMAL_COMPARE_UNIT, FRACTION_COMPARE_UNIT]) {
    let save = startUnit(null, unit.unitId, unit);
    for (const question of unit.questions) {
      save = applyUnitAction(save, { type: "draft", value: question.answer }, unit);
      save = applyUnitAction(save, { type: "submit" }, unit);
      assert.equal(save.phase, "review");
      assert.ok(isUnitSave(save, unit));
      save = applyUnitAction(save, { type: "confirm" }, unit);
    }
    assert.equal(summarize(save, unit).independent, 2);
  }
  assert.equal(isUnitSave(startUnit(null, "fraction-comparison", FRACTION_COMPARE_UNIT), DECIMAL_COMPARE_UNIT), false);
});
