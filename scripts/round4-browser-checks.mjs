import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const normal = process.env.BASE_URL ?? "http://127.0.0.1:4174";
const preview = process.env.UNIT_PREVIEW_ORIGIN ?? "http://127.0.0.1:4176";
const route = "/unit-preview";
const compareRoute = "/compare-preview";
const compareKey = "zhiguang_108_compare_preview_v1";
const compareHeading = "星庫大數比較";
const readRoute = "/read-preview";
const readKey = "zhiguang_108_read_preview_v1";
const readHeading = "星庫讀數練習";
const calcRoute = "/calculate-preview";
const calcKey = "zhiguang_108_calc_preview_v1";
const calcHeading = "星庫大數加減";
const multiplyRoute = "/multiply-preview";
const multiplyKey = "zhiguang_108_multiply_preview_v1";
const multiplyAnswers = ["5704", "12240", "22784", "4500", "11016"];
const calcAnswers = ["9002230", "20449950", "0", "26213541", "17155250", "3505125"];
const unitKey = "zhiguang_108_unit_preview_v1";
const oldKey = "zhiguang_108_khs_r1_save_v1";
const results = [];
const errors = [];
const outside = [];
const allowed = new Set([new URL(normal).origin, new URL(preview).origin]);
const answers = ["3052000", "40080060", "10060800", "20070040"];

function watch(page) {
  page.setDefaultTimeout(7000);
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (!allowed.has(new URL(request.url()).origin)) outside.push(request.url());
  });
  return page;
}
async function run(name, test, viewport = { width: 390, height: 844 }) {
  const context = await browser.newContext({ viewport });
  try {
    await test(watch(await context.newPage()), context);
    results.push({ name, ok: true });
    console.log("PASS", name);
  } catch (error) {
    results.push({ name, ok: false, error: String(error) });
    console.error("FAIL", name, error);
  } finally {
    await context.close();
  }
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
const answerBox = page => page.getByRole("textbox", { name: "你的答案" });
const loadUnit = (page, key = unitKey) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
const radioChoice = (page, name) => page.getByRole("radio", { name, exact: true });

async function chooseAnswer(page, name) {
  await radioChoice(page, name).check();
  await button(page, "送出答案").click();
}

async function startComparison(page) {
  await page.goto(preview + compareRoute);
  await page.getByRole("heading", { name: compareHeading }).waitFor();
  await button(page, "開始練習").click();
  await radioChoice(page, "甲小於乙").waitFor();
}
async function begin(page) {
  await page.goto(preview + route);
  await button(page, "開始練習").click();
  await answerBox(page).waitFor();
}
async function saved(page, check, key = unitKey) {
  await page.waitForFunction(([key, expectation]) => {
    const value = JSON.parse(localStorage.getItem(key));
    return value && Object.entries(expectation).every(([field, expected]) => value[field] === expected);
  }, [key, check]);
}
async function submit(page, value) {
  await answerBox(page).fill(value);
  await button(page, "送出答案").click();
  await button(page, "看完解析，繼續").waitFor();
}
async function confirm(page) {
  await button(page, "看完解析，繼續").click();
}
try {
  await mkdir(".audit/screenshots", { recursive: true });
  await run("the local main page links to the latest lab without opening a production entry", async page => {
    const labLink = page.getByRole("link", { name: "進入四上學園試玩室", exact: true });
    for (const url of [normal + "/", normal + route]) {
      await page.goto(url);
      await page.locator("[data-start]").waitFor();
      assert.equal(await page.getByRole("heading", { name: "星庫寫數練習" }).count(), 0);
      assert.equal(await labLink.count(), 0);
    }
    await page.goto(preview + "/");
    await page.locator("[data-start]").waitFor();
    await labLink.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("heading", { name: "學園試玩室", exact: true }).waitFor();
    await page.getByRole("link", { name: /^科目練習 · \d+ 組$/ }).waitFor();
    await page.getByRole("link", { name: /星庫整數乘法/ }).waitFor();
    await page.getByRole("link", { name: /雨水帶走多少土/ }).waitFor();
  });

  await run("early demo victory, four required questions, reload, duplicates and legacy save isolation", async page => {
    await page.goto(preview);
    await page.locator("[data-start]").click();
    await button(page, "了解，開始陪同試玩").click();
    for (const [i, action] of ["進攻", "防護", "進攻", "進攻"].entries()) {
      await page.getByRole("button", { name: new RegExp(action + ".*" + (action === "進攻" ? 1 : 2)) }).click();
      await page.getByRole("button", { name: new RegExp("選項 " + ["B", "A", "C", "B"][i] + "：") }).click();
      await page.getByTestId("continue-turn").click();
    }
    await page.waitForFunction(() => document.body.dataset.state === "gameover");
    const captureLegacy = () => page.evaluate(key => [localStorage.getItem(key), localStorage.getItem(key + "_last_good")], oldKey);
    const before = await captureLegacy();
    assert.equal(JSON.parse(before[0]).bestTurns, 4);
    assert.ok(before[1]);
    await begin(page);
    await page.getByRole("region", { name: "位值盤" }).waitFor();
    await answerBox(page).fill("3,052,000");
    await button(page, "送出答案").click();
    await page.getByText(/請填入 1 到 8 個數字/).waitFor();
    assert.equal((await loadUnit(page)).records[0].firstAnswer, null);

    await submit(page, "　３０５２０００　");
    await page.reload();
    await button(page, "繼續練習").click();
    await button(page, "看完解析，繼續").evaluate(element => { element.click(); element.click(); });
    await answerBox(page).waitFor();
    const second = (await loadUnit(page)).questionId;
    assert.match(second, /draft-02$/);
    await submit(page, answers[1]);
    await confirm(page);
    await answerBox(page).waitFor();
    assert.equal(await page.getByRole("region", { name: "位值盤" }).count(), 0);
    assert.match((await loadUnit(page)).questionId, /transfer-01$/);

    await answerBox(page).fill("10060080");
    await button(page, "送出答案").click();
    await page.getByText(/再試一次/).waitFor();
    await button(page, "看提示").click();
    await page.getByText(/在心裡把/).waitFor();
    await answerBox(page).fill("1006");
    await saved(page, { draft: "1006" });
    await button(page, "存檔休息").click();
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await answerBox(page).inputValue(), "1006");
    assert.match(await page.getByText(/在心裡把/).textContent(), /提示/);
    assert.equal((await loadUnit(page)).records[2].wrongAttempts, 1);
    await submit(page, answers[2]);
    await confirm(page);
    await answerBox(page).waitFor();
    assert.equal(await page.getByRole("heading", { name: "本次練習完成" }).count(), 0);
    await submit(page, answers[3]);
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    assert.deepEqual(await captureLegacy(), before);
    await page.reload();
    await button(page, "查看上次結果").click();
    await button(page, "再練一次").click();
    await page.getByText(/複習題/).waitFor();
    assert.equal((await loadUnit(page)).records[0].repeated, true);
  });

  await run("quota and incompatible save failures preserve source and offer export", async page => {
    await page.goto(preview + route);
    const incompatible = JSON.stringify({ schemaVersion: 999 });
    await page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [unitKey, incompatible]);
    await page.reload();
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").textContent(), /版本/);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), unitKey), incompatible);
    const download = page.waitForEvent("download");
    await button(page, "匯出進度").click();
    assert.equal((await download).suggestedFilename(), "zhiguang-numeral-preview.json");
    await page.evaluate(key => localStorage.removeItem(key), unitKey);
    await page.reload();
    await page.evaluate(() => {
      Storage.prototype.setItem = () => { throw new DOMException("quota", "QuotaExceededError"); };
    });
    await button(page, "開始練習").click();
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").textContent(), /無法儲存/);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), unitKey), null);
  });

  await run("two tabs preserve the latest write and reload the correct input", async (page, context) => {
    await begin(page);
    const other = watch(await context.newPage());
    await other.goto(preview + route);
    await button(other, "繼續練習").click();
    await answerBox(page).fill("305");
    await saved(page, { draft: "305" });
    await other.getByRole("alert").waitFor();
    assert.match(await other.getByRole("alert").textContent(), /另一個分頁/);
    await button(other, "重新載入").click();
    await button(other, "繼續練習").click();
    assert.equal(await answerBox(other).inputValue(), "305");
  });

  await run("first scene loads, drops out of the learning flow, and verified sound follows the toggle", async page => {
    await page.addInitScript(() => {
      const original = AudioContext.prototype.createOscillator;
      window.observedTones = 0;
      AudioContext.prototype.createOscillator = function () {
        window.observedTones += 1;
        return original.call(this);
      };
    });
    await page.goto(preview + route);
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll('[data-testid="star-archive-scene"] img')];
      return images.length === 2 && images.every(img => img.complete && img.naturalWidth > 0);
    });
    await page.screenshot({ path: ".audit/screenshots/round5-entry.png", fullPage: true });
    const sound = button(page, "音效");
    assert.equal(await sound.getAttribute("aria-pressed"), "false");
    await button(page, "開始練習").click();
    await answerBox(page).waitFor();
    assert.equal(await page.getByTestId("star-archive-scene").count(), 0);
    await button(page, "看提示").click();
    await page.getByText(/先找三百零五萬/).waitFor();
    assert.equal(await page.evaluate(() => window.observedTones), 0);
    await sound.click();
    assert.equal(await sound.getAttribute("aria-pressed"), "true");
    const enabledCount = await page.evaluate(() => window.observedTones);
    assert.ok(enabledCount > 0);
    await submit(page, answers[0]);
    assert.ok(await page.evaluate(() => window.observedTones) > enabledCount);
    await sound.click();
    assert.equal(await sound.getAttribute("aria-pressed"), "false");
  });

  await run("missing illustrations and reduced motion keep the full learning flow playable", async page => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route(/star-archive-.*\.webp$/, route => route.abort());
    await page.goto(preview + route);
    const scene = page.getByTestId("star-archive-scene");
    await scene.waitFor();
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="star-archive-scene"] img').length === 0);
    await button(page, "開始練習").click();
    for (const answer of answers) {
      await submit(page, answer);
      await confirm(page);
    }
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
  });

  await run("comparison is reachable from the lab but omitted from the default build", async page => {
    await page.goto(normal + compareRoute);
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: compareHeading }).count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫大數比較/ }).click();
    await page.getByRole("heading", { name: compareHeading }).waitFor();
  });

  await run("five comparisons keep review and transfer scores, including a resumed explanation", async page => {
    await startComparison(page);
    await page.getByRole("table", { name: "位值比較表" }).waitFor();
    await button(page, "送出答案").click();
    await page.getByText("請先選一個大小關係。").waitFor();
    assert.equal((await loadUnit(page, compareKey)).records[0].firstAnswer, null);
    await chooseAnswer(page, "甲等於乙");
    await page.getByText(/再試一次。先比位數/).waitFor();
    assert.deepEqual((await loadUnit(page, compareKey)).records[0].firstAnswer, { value: "=", correct: false });
    await chooseAnswer(page, "甲小於乙");
    await saved(page, { phase: "review" }, compareKey);
    await page.reload();
    await button(page, "繼續練習").click();
    await page.getByText("正確關係 甲小於乙").waitFor();
    assert.equal(await page.getByRole("radio").count(), 0);
    await confirm(page);
    await chooseAnswer(page, "甲大於乙");
    await confirm(page);
    await chooseAnswer(page, "甲等於乙");
    await page.getByText("正確關係 甲等於乙").waitFor();
    await confirm(page);
    await page.getByText("10,402,000", { exact: true }).waitFor();
    assert.equal(await page.getByRole("table", { name: "位值比較表" }).count(), 0);
    await page.screenshot({ path: ".audit/screenshots/comparison-transfer.png", fullPage: true });
    await chooseAnswer(page, "甲大於乙");
    await confirm(page);
    await button(page, "看提示").click();
    await page.getByText(/第一個不同的位/).waitFor();
    await chooseAnswer(page, "甲小於乙");
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("位值比較練習").locator("..").textContent(), /3／3/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    assert.match(await page.getByText("提示後完成").locator("..").textContent(), /1 題/);
    assert.match(await page.getByText("答錯後完成").locator("..").textContent(), /1 題/);
    const next = page.getByRole("link", { name: "挑戰讀大數" });
    assert.equal(await next.getAttribute("href"), readRoute);
    await page.getByRole("link", { name: "前往寫數練習" }).click();
    await page.getByRole("heading", { name: "星庫寫數練習" }).waitFor();
    await button(page, "開始練習").waitFor();
  });

  await run("comparison resumes its selection and never touches the writing or fraction slots", async (page, context) => {
    await begin(page);
    await answerBox(page).fill("305");
    await saved(page, { draft: "305" });
    const legacy = await page.evaluate(key => {
      localStorage.setItem(key, "existing-fraction-save");
      return localStorage.getItem(key);
    }, oldKey);
    const keys = [unitKey, unitKey + "_last_good", oldKey];
    const capture = () => page.evaluate(list => list.map(key => localStorage.getItem(key)), keys);
    const before = await capture();
    const comparePage = watch(await context.newPage());
    await startComparison(comparePage);
    await radioChoice(comparePage, "甲小於乙").check();
    await saved(comparePage, { draft: "<" }, compareKey);
    assert.match(await comparePage.evaluate(key => localStorage.getItem(key + "_last_good"), compareKey), /"draft":""/);
    await comparePage.reload();
    await button(comparePage, "繼續練習").click();
    assert.equal(await radioChoice(comparePage, "甲小於乙").isChecked(), true);
    await button(comparePage, "送出答案").click();
    await button(comparePage, "看完解析，繼續").waitFor();
    assert.deepEqual(await capture(), before);
    assert.equal(before[2], legacy);
    assert.equal(await page.getByRole("alert").count(), 0);
    assert.equal(await answerBox(page).inputValue(), "305");
  });

  await run("comparison supports keyboard and fits 320px at 200% text", async page => {
    await startComparison(page);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await radioChoice(page, "甲小於乙").focus();
    await page.keyboard.press("Space");
    assert.equal(await radioChoice(page, "甲小於乙").isChecked(), true);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await button(page, "看完解析，繼續").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }, { width: 320, height: 844 });

  await run("reading preview is available from the lab but excluded from the default build", async page => {
    await page.goto(normal + readRoute);
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: readHeading }).count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫讀數練習/ }).click();
    await page.getByRole("heading", { name: readHeading }).waitFor();
  });

  await run("all four reading questions require review and count only unaided first transfer answers", async page => {
    await page.goto(preview + readRoute);
    await button(page, "開始練習").click();
    await page.getByText("7,030,050", { exact: true }).waitFor();
    await page.locator('[aria-label="讀數位值表"]').waitFor();
    await button(page, "送出答案").click();
    await page.getByText("請先選一個中文數名。").waitFor();
    assert.equal((await loadUnit(page, readKey)).records[0].firstAnswer, null);
    await chooseAnswer(page, "七百零三萬零五十");
    await saved(page, { phase: "review" }, readKey);
    await page.reload();
    await button(page, "繼續練習").click();
    await page.getByText("對應數名", { exact: true }).waitFor();
    assert.equal(await page.getByRole("radio").count(), 0);
    await confirm(page);
    await chooseAnswer(page, "四千零六十萬");
    await confirm(page);
    await page.getByText("35,040,608", { exact: true }).waitFor();
    assert.equal(await page.locator('[aria-label="讀數位值表"]').count(), 0);
    await chooseAnswer(page, "三千五百零四萬零六百八十");
    await page.getByText(/再試一次。分開看萬級/).waitFor();
    await chooseAnswer(page, "三千五百零四萬零六百零八");
    await confirm(page);
    await chooseAnswer(page, "八千一百零七萬");
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("位值讀數練習").locator("..").textContent(), /2／2/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    assert.match(await page.getByText("答錯後完成").locator("..").textContent(), /1 題/);
    const savedResult = await loadUnit(page, readKey);
    assert.deepEqual(savedResult.records[2].firstAnswer, { value: "35040680", correct: false });
    await button(page, "再練一次").click();
    await page.getByText(/複習題/).waitFor();
  });

  await run("reading selection resumes without changing existing writing and comparison saves", async page => {
    await begin(page);
    await answerBox(page).fill("30");
    await saved(page, { draft: "30" });
    await startComparison(page);
    await radioChoice(page, "甲小於乙").check();
    await saved(page, { draft: "<" }, compareKey);
    const previousKeys = [unitKey, unitKey + "_last_good", compareKey, compareKey + "_last_good"];
    const capture = () => page.evaluate(keys => keys.map(key => localStorage.getItem(key)), previousKeys);
    const existingSaves = await capture();
    await page.goto(preview + readRoute);
    await button(page, "開始練習").click();
    await radioChoice(page, "七百零三萬零五十").check();
    await saved(page, { draft: "7030050" }, readKey);
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await radioChoice(page, "七百零三萬零五十").isChecked(), true);
    await button(page, "送出答案").click();
    await button(page, "看完解析，繼續").waitFor();
    assert.deepEqual(await capture(), existingSaves);
  });

  await run("reading supports keyboard and fits 320px at 200% text", async page => {
    await page.goto(preview + readRoute);
    await button(page, "開始練習").click();
    await radioChoice(page, "七百三十萬零五十").waitFor();
    await page.screenshot({ path: ".audit/screenshots/reading-practice.png", fullPage: true });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await radioChoice(page, "七百三十萬零五十").focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await radioChoice(page, "七百零三萬零五十").isChecked(), true);
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await button(page, "看完解析，繼續").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }, { width: 320, height: 844 });

  await run("arithmetic opens from the math trail but never appears in the default build", async page => {
    await page.goto(normal + calcRoute);
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: calcHeading }).count(), 0);
    await page.goto(preview + "/unit-lab");
    const trail = page.getByRole("region", { name: "數學學習路線" });
    await trail.getByText("本機已完成 0／18 關").waitFor();
    await trail.getByRole("link", { name: /星庫大數加減/ }).click();
    await page.getByRole("heading", { name: calcHeading }).waitFor();
  });

  await run("arithmetic completes all six questions, supports carry, borrow and zero, and hides the board for transfer", async page => {
    await page.goto(preview + calcRoute);
    await button(page, "開始練習").click();
    await page.getByText("位值輔助", { exact: true }).click();
    const board = page.getByRole("table", { name: "加減位值表" });
    await board.waitFor();
    await answerBox(page).fill("９００２２３０");
    await board.getByRole("row", { name: /答案.*900.*2230/ }).waitFor();
    await page.screenshot({ path: ".audit/screenshots/arithmetic-practice.png", fullPage: true });
    await button(page, "送出答案").click();
    await saved(page, { phase: "review" }, calcKey);
    await page.reload();
    await button(page, "繼續練習").click();
    await page.getByText("9,002,230", { exact: true }).waitFor();
    await confirm(page);
    await submit(page, calcAnswers[1]);
    await confirm(page);
    await submit(page, "０");
    assert.deepEqual((await loadUnit(page, calcKey)).records[2].firstAnswer, { value: "0", correct: true });
    await confirm(page);
    await answerBox(page).waitFor();
    assert.equal(await board.count(), 0);
    await submit(page, calcAnswers[3]);
    await confirm(page);
    await button(page, "看提示").click();
    await page.getByText(/從原有的數量扣掉已撥出的數量/).waitFor();
    await submit(page, calcAnswers[4]);
    await confirm(page);
    await submit(page, calcAnswers[5]);
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("位值加減練習").locator("..").textContent(), /3／3/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／3/);
    assert.match(await page.getByText("提示後完成").locator("..").textContent(), /1 題/);
  });

  await run("math trail updates across tabs and isolates a corrupt save", async (page, context) => {
    await page.goto(preview + "/unit-lab");
    const trail = page.getByRole("region", { name: "數學學習路線" });
    const writing = trail.getByRole("link", { name: /星庫寫數練習/ });
    const reading = trail.getByRole("link", { name: /星庫讀數練習/ });
    await writing.getByText("尚未開始", { exact: true }).waitFor();
    const playPage = watch(await context.newPage());
    await begin(playPage);
    await writing.getByText("進行中 0／4 題", { exact: true }).waitFor();
    for (const answer of answers) {
      await submit(playPage, answer);
      await confirm(playPage);
    }
    await writing.getByText("已完成 4／4 題", { exact: true }).waitFor();
    await trail.getByText("本機已完成 1／18 關").waitFor();
    await playPage.evaluate(key => localStorage.setItem(key, "corrupt-test"), readKey);
    await reading.getByText("進度待檢查", { exact: true }).waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), readKey), "corrupt-test");
    await writing.getByText("已完成 4／4 題", { exact: true }).waitFor();
  });

  await run("arithmetic and math trail reflow at 320px and 200% text", async page => {
    await page.goto(preview + "/unit-lab");
    await page.getByRole("region", { name: "數學學習路線" }).waitFor();
    const assertReflow = async () => {
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    };
    await assertReflow();
    await page.getByRole("link", { name: /星庫大數加減/ }).click();
    await button(page, "開始練習").click();
    await page.getByRole("region", { name: "直式算式" }).waitFor();
    await button(page, "放大直式").click();
    await assertReflow();
    await answerBox(page).fill(calcAnswers[0]);
    await answerBox(page).press("Enter");
    await button(page, "看完解析，繼續").waitFor();
    await assertReflow();
  }, { width: 320, height: 844 });

  await run("integer multiplication previews partial products and keeps two transfer tasks independent", async page => {
    await page.goto(normal + multiplyRoute);
    await page.locator("[data-start]").waitFor();
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫整數乘法/ }).click();
    await button(page, "開始練習").click();
    await page.getByText("位值輔助", { exact: true }).click();
    const board = page.getByRole("region", { name: "乘數位值拆解" });
    await board.getByText("248 × 20", { exact: true }).waitFor();
    await board.getByText("248 × 3", { exact: true }).waitFor();
    await submit(page, multiplyAnswers[0]);
    await saved(page, { phase: "review" }, multiplyKey);
    await page.reload();
    await button(page, "繼續練習").click();
    await page.getByText("5,704", { exact: true }).waitFor();
    await confirm(page);
    await page.getByText("位值輔助", { exact: true }).click();
    await board.getByText("306 × 0", { exact: true }).waitFor();
    await board.getByText("306 × 40", { exact: true }).last().waitFor();
    await submit(page, multiplyAnswers[1]);
    await confirm(page);
    await submit(page, multiplyAnswers[2]);
    await confirm(page);
    await answerBox(page).waitFor();
    assert.equal(await board.count(), 0);
    await answerBox(page).fill("750");
    await button(page, "送出答案").click();
    await page.getByText(/再試一次。先算個位和十位/).waitFor();
    await submit(page, multiplyAnswers[3]);
    await confirm(page);
    await submit(page, multiplyAnswers[4]);
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("部分積練習").locator("..").textContent(), /3／3/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    assert.deepEqual((await loadUnit(page, multiplyKey)).records[3].firstAnswer, { value: "750", correct: false });
    assert.equal(await loadUnit(page, calcKey), null);
  });

  await run("multiplication opens on a 320px viewport with 200% text and keyboard submission", async page => {
    await page.goto(preview + multiplyRoute);
    await button(page, "開始練習").click();
    await page.getByRole("region", { name: "直式算式" }).waitFor();
    await button(page, "放大直式").click();
    await page.screenshot({ path: ".audit/screenshots/multiplication-practice.png", fullPage: true });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await answerBox(page).fill(multiplyAnswers[0]);
    await answerBox(page).press("Enter");
    await button(page, "看完解析，繼續").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }, { width: 320, height: 844 });

  await run("the mobile protractor switches scales and five angle questions save and score correctly", async page => {
    await page.goto(normal + "/angle-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫量角觀測", exact: true }).count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫量角觀測/ }).click();
    await button(page, "開始練習").click();
    const meter = page.getByRole("region", { name: "量角器", exact: true });
    const scaleLabels = meter.locator("svg text");
    await meter.waitFor();
    assert.equal(await scaleLabels.count(), 14);
    await button(page, "只看外圈").click();
    assert.equal(await button(page, "只看外圈").getAttribute("aria-pressed"), "true");
    assert.equal(await scaleLabels.count(), 7);
    assert.ok(await meter.getByRole("img", { name: /朝右.*第 6 小格/ }).isVisible());
    await page.screenshot({ path: ".audit/screenshots/angle-preview-mobile.png", fullPage: true });
    await submit(page, "60");
    await page.getByText("60°", { exact: true }).waitFor();
    await page.reload();
    await button(page, "繼續練習").click();
    await confirm(page);
    await meter.getByRole("img", { name: /朝左.*第 12 小格/ }).waitFor();
    await button(page, "只看內圈").click();
    assert.equal(await scaleLabels.count(), 7);
    await answerBox(page).fill("60");
    await button(page, "送出答案").click();
    await page.getByText(/再試一次。先找黑線/).waitFor();
    await submit(page, "120");
    await confirm(page);
    await submit(page, "90");
    await confirm(page);
    await meter.waitFor();
    assert.equal(await meter.getByText(/看從左方 0°/).count(), 0);
    await submit(page, "40");
    await confirm(page);
    await button(page, "看提示").click();
    await page.getByText(/以黑線指向的一端作 0°/).waitFor();
    await submit(page, "130");
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("量角器引導練習").locator("..").textContent(), /3／3/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    assert.equal((await loadUnit(page, "zhiguang_108_angle_preview_v1")).records.length, 5);
  }, { width: 390, height: 844 });

  await run("the protractor and numeric answer stay accessible in portrait and landscape", async page => {
    await page.goto(preview + "/angle-preview");
    await button(page, "開始練習").click();
    await page.getByRole("region", { name: "量角器", exact: true }).waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await answerBox(page).fill("60");
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.equal(await answerBox(page).inputValue(), "60");
    await answerBox(page).press("Enter");
    await button(page, "看完解析，繼續").waitFor();
  }, { width: 320, height: 844 });

  await run("route segments switch units and five distance questions persist through practice and transfer", async page => {
    await page.goto(normal + "/distance-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫路線里程", exact: true }).count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫路線里程/ }).click();
    await button(page, "開始練習").click();
    const board = page.getByRole("region", { name: "路線換算", exact: true });
    await board.waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.equal(await board.getByText("1 公里", { exact: true }).count(), 3);
    await button(page, "用公尺看每段").click();
    assert.equal(await board.getByText("1,000 公尺", { exact: true }).count(), 3);
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.evaluate(() => { document.documentElement.style.fontSize = ""; });
    await submit(page, "3000");
    await page.reload();
    await button(page, "繼續練習").click();
    await page.getByText("3,000 公尺", { exact: true }).waitFor();
    await confirm(page);
    await board.getByText("350 公尺", { exact: true }).waitFor();
    await submit(page, "2350");
    await confirm(page);
    await board.getByText("？公尺", { exact: true }).waitFor();
    await submit(page, "600");
    await confirm(page);
    await answerBox(page).waitFor();
    assert.equal(await board.count(), 0);
    await submit(page, "100");
    await confirm(page);
    await submit(page, "3400");
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
    assert.equal((await loadUnit(page, "zhiguang_108_distance_preview_v1")).records.length, 5);
  }, { width: 320, height: 844 });

  await run("triangle sorting uses an accessible guide, saves choices and removes the guide for transfer", async page => {
    await page.goto(normal + "/triangle-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫三角旗分類", exact: true }).count(), 0);
    await page.goto(preview + "/triangle-preview");
    await button(page, "開始練習").click();
    const board = page.getByRole("region", { name: "三角形圖板" });
    await board.waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const choice = name => page.getByRole("radio", { name, exact: true });
    const answer = async name => {
      await choice(name).check();
      await button(page, "送出答案").click();
      await confirm(page);
    };
    await choice("三邊等長（正三角形）").check();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("zhiguang_108_triangle_preview_v1"))?.draft === "equal");
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await choice("三邊等長（正三角形）").isChecked(), true);
    await answer("三邊等長（正三角形）");
    await answer("恰有兩邊等長");
    await answer("三邊都不同長");
    assert.equal(await board.count(), 0);
    await answer("恰有兩邊等長");
    await answer("三邊都不同長");
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
  }, { width: 320, height: 844 });

  await run("decimal entry and the enlarged column keep decimal places aligned and track support after a reload", async page => {
    await page.goto(normal + "/decimal-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫小數刻度", exact: true }).count(), 0);
    await page.goto(preview + "/decimal-preview");
    await button(page, "開始練習").click();
    const board = page.getByRole("region", { name: "小數位值表" });
    await board.getByText("百分位", { exact: true }).waitFor();
    assert.equal(await answerBox(page).getAttribute("inputmode"), "decimal");
    await submit(page, "０．３６");
    await confirm(page);
    await submit(page, "2.07");
    await confirm(page);
    const column = page.getByRole("region", { name: "直式算式" });
    await column.locator(".stacked-written-second").filter({ hasText: "0.80" }).waitFor({ state: "visible" });
    await button(page, "放大直式").click();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await answerBox(page).fill("2.25");
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await answerBox(page).inputValue(), "2.25");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await button(page, "送出答案").click();
    await confirm(page);
    assert.equal(await column.count(), 0);
    await button(page, "顯示直式（輔助）").click();
    await column.locator(".stacked-written-first").filter({ hasText: "3.40" }).waitFor({ state: "visible" });
    await page.reload();
    await button(page, "繼續練習").click();
    await column.waitFor();
    await submit(page, "1.55");
    await confirm(page);
    assert.equal(await column.count(), 0);
    await submit(page, "3.08");
    await confirm(page);
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
    const saved = await loadUnit(page, "zhiguang_108_decimal_preview_v1");
    assert.equal(saved.records[3].writtenCalculationShown, true);
    assert.equal(saved.records[4].writtenCalculationShown, undefined);
  }, { width: 320, height: 844 });

  await run("operation order guides the first step but leaves the two real-world expressions unaided", async page => {
    await page.goto(normal + "/order-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫四則路線" }).count(), 0);
    await page.goto(preview + "/order-preview");
    await button(page, "開始練習").click();
    await page.getByText("看第一步直式", { exact: true }).click();
    const column = page.getByRole("region", { name: "直式算式" });
    await column.locator(".stacked-written-first").filter({ hasText: "78" }).waitFor();
    await button(page, "放大直式").click();
    const maxWidth = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.equal(await maxWidth(), true);
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await maxWidth(), true);
    for (const value of ["90", "72", "8", "4", "68"]) {
      await answerBox(page).waitFor();
      if (value === "4" || value === "68") {
        assert.equal(await page.getByText("看第一步直式", { exact: true }).count(), 0);
      }
      await submit(page, value);
      await confirm(page);
    }
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
  }, { width: 320, height: 844 });

  await run("fraction fields preserve partial drafts, accept equivalent parts and keep the old demo slot isolated", async page => {
    await page.goto(normal + "/fractions-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫分數合成" }).count(), 0);
    await page.goto(preview + "/fractions-preview");
    await button(page, "開始練習").click();
    const board = page.getByRole("region", { name: "分數圖" });
    await board.getByText("第 2 列取 3 份").waitFor();
    await page.getByLabel("整數部分", { exact: true }).fill("1");
    await page.getByLabel("分子", { exact: true }).fill("3");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("zhiguang_108_fractions_preview_v1"))?.draft === "1:3/");
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await page.getByLabel("整數部分", { exact: true }).inputValue(), "1");
    assert.equal(await page.getByLabel("分子", { exact: true }).inputValue(), "3");
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.getByLabel("分母", { exact: true }).fill("4");
    await button(page, "送出答案").click();
    await confirm(page);
    for (const [whole, numerator, denominator] of [["", "7", "3"], ["", "5", "8"], ["1", "5", "6"], ["", "3", "5"]]) {
      if (whole) await page.getByLabel("整數部分", { exact: true }).fill(whole);
      if (denominator === "6" || denominator === "5") assert.equal(await board.count(), 0);
      await page.getByLabel("分子", { exact: true }).fill(numerator);
      await page.getByLabel("分母", { exact: true }).fill(denominator);
      await button(page, "送出答案").click();
      await confirm(page);
    }
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
    const saved = await loadUnit(page, "zhiguang_108_fractions_preview_v1");
    assert.equal(saved.records[4].firstAnswer.value, "6/10");
    assert.equal(await page.evaluate(() => localStorage.getItem("zhiguang_108_khs_r1_save_v1")), null);
  }, { width: 320, height: 844 });

  await run("chart taps highlight bar and line data, with reflow and an equivalent keyboard-readable table", async page => {
    await page.goto(normal + "/chart-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫統計觀測" }).count(), 0);
    await page.goto(preview + "/chart-preview");
    await button(page, "開始練習").click();
    const bars = page.getByRole("region", { name: "週末展覽借閱紀錄" });
    await bars.getByRole("button", { name: "自然", exact: true }).click();
    assert.equal(await bars.getByRole("button", { name: "自然", exact: true }).getAttribute("aria-pressed"), "true");
    await page.getByText("用資料表讀數", { exact: true }).click();
    await bars.getByRole("row", { name: "自然 16", exact: true }).waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await submit(page, "16");
    await confirm(page);
    await submit(page, "8");
    await confirm(page);
    const line = page.getByRole("region", { name: "觀測站四次氣溫" });
    await line.getByRole("button", { name: "十二時", exact: true }).press("Enter");
    assert.equal(await line.getByRole("button", { name: "十二時", exact: true }).getAttribute("aria-pressed"), "true");
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    for (const value of ["10", "35", "20"]) {
      await submit(page, value);
      await confirm(page);
    }
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
  }, { width: 320, height: 844 });

  await run("triangle angle classification shows an accessible diagram, then tests two new cases without it", async page => {
    await page.goto(preview + "/triangle-angles-preview");
    await button(page, "開始練習").click();
    const diagram = page.getByRole("region", { name: "三角形角度圖" });
    await diagram.waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    for (const [index, answer] of ["銳角三角形", "直角三角形", "鈍角三角形", "銳角三角形", "直角三角形"].entries()) {
      const option = radioChoice(page, answer);
      await option.waitFor();
      if (index === 1) await diagram.locator("polyline").waitFor({ state: "attached" });
      if (index === 2) await diagram.getByText("125°", { exact: true }).waitFor();
      if (index > 2) assert.equal(await diagram.count(), 0);
      await option.check();
      await button(page, "送出答案").click();
      await confirm(page);
    }
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
  }, { width: 320, height: 844 });

  await run("chart construction persists partial bars, keeps the zero category, and fits both phone directions", async page => {
    await page.goto(preview + "/build-chart-preview");
    await button(page, "開始練習").click();
    const graphic = page.getByRole("region", { name: "我製作的長條圖" });
    await page.getByRole("table", { name: "書籤製作紀錄" }).waitFor();
    await button(page, "增加星星").press("Enter");
    const slot = "zhiguang_108_build_chart_preview_v1";
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.draft === "2:0:0", slot);
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await page.getByLabel("星星目前數量").textContent(), "2");
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const make = async (labels, counts) => {
      for (const [index, label] of labels.entries()) {
        for (let step = 0; step < counts[index]; step++) await button(page, "增加" + label).click();
      }
      await button(page, "送出答案").click();
      await confirm(page);
    };
    await make(["星星", "葉片", "彩虹"], [1, 3, 1]);
    await page.getByRole("table", { name: "活動展板報名" }).getByRole("row", { name: "剪貼 0", exact: true }).waitFor();
    assert.equal(await button(page, "減少剪貼").isDisabled(), true);
    await make(["折紙", "剪貼", "積木"], [3, 0, 2]);
    await make(["上午", "正午", "下午"], [2, 4, 3]);
    await graphic.waitFor();
    await make(["甲組", "乙組", "丙組", "丁組"], [3, 1, 4, 2]);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
    assert.equal((await loadUnit(page, slot)).records[1].firstAnswer.value, "15:0:10");
  }, { width: 320, height: 844 });

  await run("triangle overlay rotates and translates without rescaling, and removes the guide in transfer", async page => {
    await page.goto(preview + "/congruence-preview");
    await button(page, "開始練習").click();
    const board = page.getByRole("region", { name: "三角拼片疊合" });
    await button(page, "試著疊合").press("Enter");
    await board.getByText("對齊後，三個頂點和三條邊都在同一位置。").waitFor();
    assert.match(await board.locator("polygon").last().getAttribute("transform"), /scale\(1\)/);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await page.setViewportSize({ width: 844, height: 390 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const answer = async label => {
      await radioChoice(page, label).check();
      await button(page, "送出答案").click();
      await confirm(page);
    };
    await answer("全等，可以完全疊合");
    await button(page, "試著疊合").click();
    await board.getByText("對齊後，乙的另外兩個頂點沒有貼到甲的頂點。").waitFor();
    assert.match(await board.locator("polygon").last().getAttribute("transform"), /scale\(0\.75\)/);
    await answer("有大小不同的地方");
    assert.equal(await board.count(), 0);
    await answer("全等，可以完全疊合");
    await answer("有大小不同的地方");
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
  }, { width: 320, height: 844 });

  await run("decimal and fraction comparison preserve equality and use accessible guided representations", async page => {
    const cases = [
      ["/decimal-compare-preview", "把小數點對齊", ["甲大於乙", "甲等於乙", "甲小於乙", "甲大於乙"]],
      ["/fraction-compare-preview", "甲的等份圖", ["甲小於乙", "甲等於乙", "甲大於乙", "甲小於乙"]],
    ];
    for (const [path, label, answers] of cases) {
      await page.goto(preview + path);
      await button(page, "開始練習").click();
      const guide = page.getByText(label, { exact: true });
      await guide.waitFor();
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      for (const [index, answer] of answers.entries()) {
        const option = radioChoice(page, answer);
        await option.waitFor();
        if (index > 1) assert.equal(await guide.count(), 0);
        await option.check();
        await button(page, "送出答案").click();
        await confirm(page);
      }
      assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /2／2/);
    }
  }, { width: 320, height: 844 });

  for (const [width, scale] of [[320, 1], [390, 1], [768, 1], [1280, 1], [320, 2], [640, 2]]) {
    await run("layout and keyboard " + width + "px at " + scale * 100 + "% text", async page => {
      await begin(page);
      if (scale === 2) await page.evaluate(() => { document.documentElement.style.fontSize = "36px"; });
      const assertLayout = async () => {
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        for (const rect of await page.getByRole("button").evaluateAll(elements =>
          elements.filter(element => element.getClientRects().length).map(element => element.getBoundingClientRect().toJSON()))) {
          assert.ok(rect.width >= 44 && rect.height >= 44);
        }
      };
      await assertLayout();
      await answerBox(page).fill(answers[0]);
      await answerBox(page).press("Enter");
      const next = button(page, "看完解析，繼續");
      await next.waitFor();
      await assertLayout();
      await next.focus();
      await next.press("Enter");
      await answerBox(page).waitFor();
      await submit(page, answers[1]);
      await confirm(page);
      await answerBox(page).waitFor();
      await assertLayout();
      if (width === 390 && scale === 1) await page.screenshot({ path: ".audit/screenshots/round4-transfer.png", fullPage: true });
    }, { width, height: 844 });
  }
} finally {
  await browser.close();
  await mkdir(".audit", { recursive: true });
  await writeFile(".audit/round4-browser-results.json", JSON.stringify({ results, pageErrors: errors, externalRequests: outside }, null, 2));
}

assert.equal(errors.length, 0, errors.join("\n"));
assert.equal(outside.length, 0, outside.join("\n"));
assert.ok(results.every(result => result.ok), "Some browser scenarios failed");
