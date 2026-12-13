import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const compiled = "../.audit/tests/src/unit/";
const { MATH_PREVIEWS } = require(compiled + "mathPreviewCatalog.js");
const { MATH_STORAGE } = require(compiled + "numeralStorage.js");
const { isUnitSave } = require(compiled + "numeralSession.js");
const { fractionParts } = require(compiled + "fractionUnitContent.js");
const { getSubjectLessons, subjectLessonPath } = require(compiled + "subjectLabContent.js");
const { subjectCompletionKey } = require(compiled + "subjectCompletion.js");
const { grade4UpperPreviewCoverage } = require(compiled + "previewCoverageData.js");
const { SUBJECT_LABELS, getPlayableOfficialUnits } = require("../.audit/tests/src/config/curriculum.js");

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const normal = process.env.BASE_URL ?? "http://127.0.0.1:4174";
const preview = process.env.UNIT_PREVIEW_ORIGIN ?? "http://127.0.0.1:4176";
const allowed = new Set([new URL(normal).origin, new URL(preview).origin]);
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await context.newPage();
page.setDefaultTimeout(6000);
const results = [];
const errors = [];
const outside = [];
page.on("pageerror", error => errors.push(error.message));
page.on("request", request => {
  if (!allowed.has(new URL(request.url()).origin)) outside.push(request.url());
});

const button = name => page.getByRole("button", { name, exact: true });
const heading = name => page.getByRole("heading", { name, exact: true });
const fill = (name, value) => page.getByRole("textbox", { name, exact: true }).fill(value);
const mathPreviews = Object.entries(MATH_PREVIEWS).map(([mode, exercise]) => ({ ...exercise, mode }));
const subjectPreviews = ["reading", "listening", "science"].flatMap(subject =>
  getSubjectLessons(subject).map(lesson => ({ ...lesson, subject, path: subjectLessonPath(subject, lesson.id) })));
const previews = [...mathPreviews, ...subjectPreviews];
const coverage = grade4UpperPreviewCoverage();
const candidates = coverage.flatMap(group => group.units);

async function checkMenu() {
  await page.goto(preview + "/unit-lab");
  await heading("學園試玩室").waitFor();
  await page.getByRole("link", { name: "科目練習 · 57 組", exact: true }).waitFor();
  for (const { path, title } of previews) {
    const link = page.locator(`a[href="${path}"]`).filter({ has: heading(title) });
    assert.equal(await link.count(), 1, path);
  }
  await page.getByText("教材候選與預覽進度", { exact: true }).tap();
  await page.getByText("35／35 筆有對應草稿 · 正式開放 0 筆", { exact: true }).waitFor();
  for (const { subject, units } of coverage) {
    await page.getByText(`${SUBJECT_LABELS[subject]} · ${units.length}／${units.length} 筆`, { exact: true }).tap();
  }
  assert.equal(candidates.length, 35);
  assert.equal(await page.locator("[data-candidate-unit]").count(), candidates.length);
  for (const { id, title, previews: references } of candidates) {
    const row = page.locator(`[data-candidate-unit="${id}"]`);
    await row.getByText(title, { exact: false }).first().waitFor();
    assert.ok(references.length > 0, id);
    assert.equal(await row.getByRole("link").count(), references.length, id);
    for (const reference of references) {
      assert.ok(previews.some(exercise => exercise.path === reference.path && exercise.title === reference.title), reference.path);
      assert.equal(await row.getByRole("link", { name: reference.title, exact: true }).getAttribute("href"), reference.path);
    }
  }
}

async function answerMath(mode, question) {
  const value = question.answer;
  if (["comparison", "reading", "triangle", "triangleAngles", "congruence", "decimalCompare", "fractionCompare"].includes(mode)) {
    await page.locator(`input[type=radio][value="${value}"]`).check();
  } else if (mode === "division") {
    const [quotient, remainder] = value.split(":");
    await fill("商", quotient);
    await fill("餘數", remainder);
  } else if (mode === "fractions") {
    const { whole, top, bottom } = fractionParts(value);
    if (whole) await fill("整數部分", whole);
    await fill("分子", top);
    await fill("分母", bottom);
  } else if (mode === "buildChart") {
    const { rows, interval } = question.chart;
    const targets = value.split(":").map(Number);
    for (const [index, row] of rows.entries()) {
      for (let height = 0; height < targets[index]; height += interval) {
        await button("增加" + row.label).tap();
      }
    }
  } else {
    await fill("你的答案", value);
  }
  await button("送出答案").click();
}

async function finishMath(mode) {
  const { unit, key } = MATH_STORAGE[mode];
  await button("開始練習").click();
  for (const [index, question] of unit.questions.entries()) {
    assert.equal(unit.parseAnswer(question.answer, index), question.answer, question.id);
    await heading(question.prompt).waitFor();
    await answerMath(mode, question);
    await page.getByText(question.explanation, { exact: true }).waitFor();
    await button("看完解析，繼續").click();
  }
  await heading("本次練習完成").waitFor();
  const save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
  assert.ok(isUnitSave(save, unit) && save.phase === "summary");
  assert.ok(save.records.every(record => record.reviewConfirmed && record.firstAnswer?.correct));
  return unit.questions.length;
}

async function finishSubject(exercise) {
  if (exercise.media.kind === "speech") await button("看逐字稿").click();
  for (const [index, step] of exercise.steps.entries()) {
    assert.ok(step.prompt && step.hint && step.explanation && step.choices[step.correctIndex]);
    assert.equal(new Set(step.choices).size, step.choices.length, step.prompt);
    await heading(step.prompt).waitFor();
    await page.getByRole("radio", { name: step.choices[step.correctIndex], exact: true }).check();
    await button("確認答案").click();
    await page.getByText(step.explanation, { exact: true }).waitFor();
    await button(index + 1 === exercise.steps.length ? "看練習結果" : "下一步").click();
  }
  await heading("本次練習完成").waitFor();
  const count = exercise.steps.length;
  await page.getByText(`首次作答正確 ${count}／${count} 步。`, { exact: true }).waitFor();
  const key = subjectCompletionKey(exercise.subject, exercise.id);
  assert.equal(await page.evaluate(key => localStorage.getItem(key), key), "complete");
  return count;
}

try {
  assert.equal(new Set(previews.map(item => item.path)).size, 57);
  assert.equal(getPlayableOfficialUnits(1).length, 0);
  assert.equal(getPlayableOfficialUnits(2).length, 0);
  await checkMenu();
  for (const exercise of previews) {
    const { path, title } = exercise;
    try {
      await page.goto(normal + path);
      await page.locator("[data-start]").waitFor();
      assert.equal(await heading(title).count(), 0, "preview rendered in the default build");
      await page.goto(preview + path);
      await heading(title).waitFor();
      const questions = "mode" in exercise ? await finishMath(exercise.mode) : await finishSubject(exercise);
      results.push({ path, title, questions, ok: true });
      console.log("PASS", path);
    } catch (error) {
      results.push({ path, title, ok: false, error: String(error) });
      console.error("FAIL", path, error);
    }
  }
} finally {
  await browser.close();
  await mkdir(".audit", { recursive: true });
  await writeFile(".audit/g4-s1-browser-audit.json", JSON.stringify({
    candidates: candidates.length,
    candidateLinks: candidates.reduce((sum, item) => sum + item.previews.length, 0),
    results, errors, outside,
  }, null, 2) + "\n");
}

assert.equal(results.length, previews.length);
assert.ok(results.every(result => result.ok), "Some preview routes failed");
assert.deepEqual(errors, [], "page errors");
assert.deepEqual(outside, [], "third-party requests");
console.log(`${candidates.length} candidates, ${results.length} complete exercises, ${results.reduce((sum, item) => sum + item.questions, 0)} reviewed steps.`);
