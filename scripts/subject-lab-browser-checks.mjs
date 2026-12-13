import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const normal = process.env.BASE_URL ?? "http://127.0.0.1:4174";
const preview = process.env.UNIT_PREVIEW_ORIGIN ?? "http://127.0.0.1:4176";
const route = "/unit-lab";
const results = [];
const errors = [];
const outside = [];
const allowed = new Set([new URL(normal).origin, new URL(preview).origin]);

async function run(name, test, viewport = { width: 390, height: 844 }) {
  const context = await browser.newContext({ viewport });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      if (!allowed.has(new URL(request.url()).origin)) outside.push(request.url());
    });
    await test(page);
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
const heading = (page, name) => page.getByRole("heading", { name, exact: true });
const sentence = "Please put the blue book under the chair.";

async function openExercise(page, id, title) {
  await page.goto(preview + route + "?subject=" + id);
  await heading(page, title).waitFor();
}

async function answer(page, name) {
  await page.getByRole("radio", { name, exact: true }).check();
  await button(page, "確認答案").click();
}

async function assertFocus(page, expected) {
  await page.waitForFunction(text => document.activeElement?.textContent === text, expected);
}

async function listeningVoices(page, scenario) {
  await page.addInitScript(scenario => {
    window.labSpoken = [];
    window.labCancelled = 0;
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [
          { lang: "en-GB", localService: false },
          { lang: "zh-TW", localService: true },
          ...(scenario === "without-local" ? [] : [{ lang: "en-US", localService: true }]),
        ],
        cancel: () => { window.labCancelled += 1; },
        speak: utterance => {
          window.labSpoken.push([utterance.text, utterance.lang]);
          if (scenario === "voice-error") {
            setTimeout(() => utterance.onerror(), 20);
          } else if (scenario === "controlled") {
            window.labFinishSpeech = () => utterance.onend();
          }
        },
      },
    });
    window.SpeechSynthesisUtterance = class {
      constructor(text) { this.text = text; }
    };
  }, scenario);
}

try {
  await mkdir(".audit/screenshots", { recursive: true });
  await run("default build does not mount subject lab; invalid preview subject returns menu", async page => {
    for (const path of ["/", route + "?subject=reading"]) {
      await page.goto(normal + path);
      await page.locator("[data-start]").waitFor();
      assert.equal(await heading(page, "故事線索").count(), 0);
    }
    await page.goto(preview + route + "?subject=unknown");
    await heading(page, "學園試玩室").waitFor();
    assert.equal(await page.getByRole("region", { name: "出發去冒險" }).getByRole("link").count(), 4);
    assert.equal(await page.getByRole("navigation", { name: "依科目選關" }).getByRole("link").count(), 4);
    await page.getByRole("link", { name: "科目練習 · 57 組", exact: true }).waitFor();
    await page.screenshot({ path: ".audit/screenshots/subject-lab-menu.png" });
  }, { width: 1280, height: 900 });

  await run("lab links to the original math preview and can return", async page => {
    await page.goto(preview + route);
    await page.getByRole("link", { name: /星庫寫數練習/ }).click();
    await heading(page, "星庫寫數練習").waitFor();
    await page.getByRole("link", { name: "其他科目試玩" }).click();
    await heading(page, "學園試玩室").waitFor();
  });

  await run("reading requires both reason and evidence, supports keyboard, and counts the retry", async page => {
    await openExercise(page, "reading", "故事線索");
    await button(page, "確認答案").click();
    await page.getByText("請先選一個答案。", { exact: true }).waitFor();
    await answer(page, "她想整理桌面。");
    await page.getByText(/再試一次。找找/).waitFor();
    const reason = page.getByRole("radio", { name: "她想整理桌面。", exact: true });
    await reason.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await assertFocus(page, "答對了");
    await button(page, "下一步").click();
    await assertFocus(page, "哪一句直接寫出了她搬豆苗的原因？");
    await answer(page, "預報說放學前會下大雨，小晴怕豆苗被大雨打壞，就把豆苗搬進教室。");
    await button(page, "看練習結果").click();
    await assertFocus(page, "本次練習完成");
    await page.getByText("首次作答正確 1／2 步。").waitFor();
    await button(page, "再練一次").click();
    await assertFocus(page, "小晴為什麼把豆苗搬進教室？");
    assert.equal(await page.locator("input:checked").count(), 0);
  });

  await run("science rejects a confounded comparison and an overgeneralized conclusion", async page => {
    await openExercise(page, "science", "找出公平的比較");
    assert.equal(await page.getByRole("table").getByRole("row").count(), 4);
    await answer(page, "甲和丙");
    await page.getByText(/選日照相同、澆水量不同/).waitFor();
    await answer(page, "甲和乙");
    await button(page, "下一步").click();
    await answer(page, "每一種植物只要多澆水，都一定會長得更高。");
    await page.getByText(/只使用甲、乙的紀錄/).waitFor();
    await answer(page, "在這次比較裡，每天澆水 20 毫升的乙組比甲組多長高 2 公分。");
    await page.getByText(/相差 2 公分/).waitFor();
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 0／2 步。").waitFor();
    assert.deepEqual(await page.evaluate(() => Object.entries(localStorage)), [
      ["zhiguang_108_lab_completion_v1:science:intro", "complete"],
    ]);
  });

  await run("listening waits for the full clip and uses only an English local voice", async page => {
    await listeningVoices(page, "controlled");
    await openExercise(page, "listening", "聽指令找位置");
    assert.equal(await page.getByText(sentence, { exact: true }).count(), 0);
    await answer(page, "藍色的書");
    await page.getByText("先播放完整指令，或打開逐字稿。").waitFor();
    await button(page, "播放英語指令").click();
    await page.getByText("正在播放。", { exact: true }).waitFor();
    await button(page, "確認答案").click();
    assert.equal(await button(page, "下一步").count(), 0);
    await page.evaluate(() => window.labFinishSpeech());
    await page.getByText("播放完畢，可再播放。", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.labSpoken), [[sentence, "en-US"]]);
    await button(page, "確認答案").click();
    await button(page, "下一步").click();
    await answer(page, "椅子下");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用語音完成練習。", { exact: true }).waitFor();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  for (const scenario of ["without-local", "voice-error"]) {
    await run("listening transcript fallback after " + scenario, async page => {
      await listeningVoices(page, scenario);
      await openExercise(page, "listening", "聽指令找位置");
      await button(page, "播放英語指令").click();
      await page.getByText(/這台裝置目前無法播放本機英語語音/).waitFor();
      await button(page, "看逐字稿").click();
      await page.getByText(sentence, { exact: true }).waitFor();
      await answer(page, "藍色的書");
      await button(page, "下一步").click();
      await button(page, "收起逐字稿").click();
      assert.equal(await page.getByText(sentence, { exact: true }).count(), 0);
      await answer(page, "椅子下");
      await button(page, "看練習結果").click();
      await page.getByText("本次使用了逐字稿。", { exact: true }).waitFor();
      await button(page, "再練一次").click();
      await answer(page, "藍色的書");
      await page.getByText("先播放完整指令，或打開逐字稿。").waitFor();
    });
  }

  await run("second reading lesson checks event order in the original text", async page => {
    await page.goto(preview + route);
    await page.getByRole("link", { name: /故事的先後順序/ }).click();
    await heading(page, "修好的借書盒").waitFor();
    await answer(page, "把書移到桌上。");
    await button(page, "下一步").click();
    await answer(page, "加固盒底 → 移書到桌上 → 把書放回盒裡");
    await page.getByText(/再試一次。先找上午/).waitFor();
    await answer(page, "移書到桌上 → 加固盒底 → 把書放回盒裡");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
  });

  await run("second English lesson plays its own instructions and checks the sequence", async page => {
    await listeningVoices(page, "controlled");
    await openExercise(page, "listening&lesson=sequence", "先做什麼，再做什麼");
    await button(page, "播放英語指令").click();
    await page.getByText("正在播放。", { exact: true }).waitFor();
    await page.evaluate(() => window.labFinishSpeech());
    assert.deepEqual(await page.evaluate(() => window.labSpoken), [
      ["First, open your notebook. Then, pick up your pencil.", "en-US"],
    ]);
    await page.getByText("播放完畢，可再播放。", { exact: true }).waitFor();
    await answer(page, "打開筆記本");
    await button(page, "下一步").click();
    await answer(page, "拿起鉛筆");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用語音完成練習。", { exact: true }).waitFor();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  await run("second science lesson aligns the temperature table with the supported conclusion", async page => {
    await openExercise(page, "science&lesson=changes", "看懂水溫變化");
    const table = page.getByRole("table", { name: "水溫觀察記錄（模擬資料）" });
    await table.waitFor();
    assert.equal(await table.getByRole("row").count(), 5);
    await table.getByRole("row", { name: "5 53", exact: true }).waitFor();
    await table.getByRole("row", { name: "10 47", exact: true }).waitFor();
    await answer(page, "下降 6°C");
    await button(page, "下一步").click();
    await answer(page, "第 15 分鐘之後水溫一定會一直下降。");
    await page.getByText(/留意最後一筆紀錄的時間/).waitFor();
    await answer(page, "這四次量到的水溫一次比一次低。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
  });

  await run("context reading saves completion only after review and updates an open menu across tabs", async page => {
    await page.goto(preview + route);
    const chinese = page.getByRole("region", { name: "國語" });
    const card = chinese.getByRole("link", { name: /從上下文找詞義/ });
    await card.waitFor();
    await chinese.getByText("本機已完成 0／17 組").waitFor();
    const lesson = await page.context().newPage();
    await openExercise(lesson, "reading&lesson=context", "從上下文找詞義");
    await heading(lesson, "步道上的蹤跡").waitFor();
    await answer(lesson, "雨後積在路邊的水");
    await lesson.getByText(/再試一次。讀「這些蹤跡」/).waitFor();
    await answer(lesson, "走過後留下的痕跡");
    await button(lesson, "下一步").click();
    await answer(lesson, "清早，小玲在校園入口看見濕泥裡有一串腳印。");
    const key = "zhiguang_108_lab_completion_v1:reading:context";
    assert.equal(await lesson.evaluate(key => localStorage.getItem(key), key), null);
    await button(lesson, "看練習結果").click();
    await lesson.getByText("首次作答正確 1／2 步。").waitFor();
    await chinese.getByText("本機已完成 1／17 組").waitFor();
    await card.getByText("已完成", { exact: true }).waitFor();
    await page.reload();
    await card.getByText("已完成", { exact: true }).waitFor();
    assert.deepEqual(await lesson.evaluate(() => Object.entries(localStorage)), [[key, "complete"]]);
  });

  await run("daily routine listening uses its own transcript and records completion", async page => {
    await listeningVoices(page, "without-local");
    await openExercise(page, "listening&lesson=daily-routine", "聽作息找時間");
    await button(page, "播放英語指令").click();
    await page.getByText(/這台裝置目前無法播放本機英語語音/).waitFor();
    await button(page, "看逐字稿").click();
    await page.getByText("I get up at seven. I go to school at eight.", { exact: true }).waitFor();
    await answer(page, "七點");
    await button(page, "下一步").click();
    await answer(page, "去上學");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用了逐字稿。", { exact: true }).waitFor();
    await page.getByRole("link", { name: "回試玩室" }).click();
    const english = page.getByRole("region", { name: "英語" });
    await english.getByRole("link", { name: /聽作息找時間/ }).getByText("已完成", { exact: true }).waitFor();
  });

  await run("surface-cover observations compare the changed condition and the correct difference", async page => {
    await openExercise(page, "science&lesson=surface-cover", "雨水帶走多少土");
    const table = page.getByRole("table", { name: "地表模型觀察記錄（模擬資料）" });
    await table.getByRole("row", { name: "甲 18", exact: true }).waitFor();
    await table.getByRole("row", { name: "乙 6", exact: true }).waitFor();
    await answer(page, "土面有沒有覆蓋");
    await button(page, "下一步").click();
    await answer(page, "所有沒有覆蓋的地面都一定流失 18 公克的土。");
    await page.getByText(/先確認|用 18 和 6 求差/).waitFor();
    await answer(page, "有覆蓋的乙組比甲組少收集到 12 公克的土。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
  });

  await run("a malformed completion record stays intact and the lesson still completes", async page => {
    await openExercise(page, "reading&lesson=context", "從上下文找詞義");
    const key = "zhiguang_108_lab_completion_v1:reading:context";
    await page.evaluate(key => localStorage.setItem(key, "unknown-version"), key);
    await answer(page, "走過後留下的痕跡");
    await button(page, "下一步").click();
    await answer(page, "清早，小玲在校園入口看見濕泥裡有一串腳印。");
    await button(page, "看練習結果").click();
    await page.getByText("練習已完成，瀏覽器未能記下這次完成紀錄。").waitFor();
    assert.equal(await page.evaluate(key => localStorage.getItem(key), key), "unknown-version");
    await page.getByRole("link", { name: "回試玩室" }).click();
    await page.getByRole("link", { name: /從上下文找詞義/ }).getByText("完成紀錄待檢查").waitFor();
  });

  await run("coverage links the complete provisional index while official releases remain at zero", async page => {
    await page.goto(preview + route);
    await page.getByText("教材候選與預覽進度", { exact: true }).click();
    await page.getByText("35／35 筆有對應草稿 · 正式開放 0 筆", { exact: true }).waitFor();
    await page.getByText("國語 · 14／14 筆", { exact: true }).click();
    const readingLadder = page.locator('[data-candidate-unit="khs-115-g4-s1-chinese-r1"]');
    assert.equal(await readingLadder.getByRole("link").getAttribute("href"),
      "/unit-lab?subject=reading&lesson=reading-ladder-shade");
    await page.getByText("數學 · 10／10 筆", { exact: true }).click();
    await page.locator('[data-candidate-unit="khs-115-g4-s1-math-u05"]').getByRole("link").click();
    await heading(page, "星庫路線里程").waitFor();
  });

  await run("waterside reading connects the main idea to two distinct pieces of evidence", async page => {
    await openExercise(page, "reading&lesson=waterside-main-idea", "從觀察讀出主旨");
    await heading(page, "水邊的兩種腳").waitFor();
    await answer(page, "池邊的軟泥會隨著天氣改變。");
    await page.getByText(/把甲、乙兩筆紀錄一起看/).waitFor();
    await answer(page, "不同的腳形能配合不同的動作。");
    await button(page, "下一步").click();
    await answer(page, "趾間薄膜張開，像小槳向後推水。");
    await button(page, "下一步").click();
    await answer(page, "甲鳥的趾膜推水＋乙鳥的長腳趾踩泥。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／3 步。").waitFor();
  });

  await run("weather audio and bus transcript use separate prompts and completion records", async page => {
    await listeningVoices(page, "controlled");
    await openExercise(page, "listening&lesson=weather-window", "聽出今天的天氣");
    await button(page, "播放英語指令").click();
    await page.getByText("正在播放。", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.labSpoken), [
      ["It's windy this morning. Let's close the window.", "en-US"],
    ]);
    await page.evaluate(() => window.labFinishSpeech());
    await page.getByText("播放完畢，可再播放。", { exact: true }).waitFor();
    await answer(page, "有風");
    await button(page, "下一步").click();
    await answer(page, "關上窗戶");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用語音完成練習。", { exact: true }).waitFor();
    await openExercise(page, "listening&lesson=bus-time", "集合和發車時間");
    await button(page, "看逐字稿").click();
    await page.getByText("Please be here at four fifteen. The bus leaves at four thirty.", { exact: true }).waitFor();
    await answer(page, "四點十五分");
    await button(page, "下一步").click();
    await answer(page, "四點半");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用了逐字稿。", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), [
      "zhiguang_108_lab_completion_v1:listening:bus-time",
      "zhiguang_108_lab_completion_v1:listening:weather-window",
    ]);
  });

  await run("aquatic plant classification checks leaf position and root attachment", async page => {
    await openExercise(page, "science&lesson=aquatic-plant-evidence", "看水面也要看根");
    const table = page.getByRole("table", { name: "水生植物觀察記錄（示意）" });
    assert.equal(await table.getByRole("row").count(), 5);
    await table.getByRole("row", { name: "乙 植株漂在水面 懸在水中", exact: true }).waitFor();
    await answer(page, "甲的根固定在池底，乙的根懸在水中。");
    await button(page, "下一步").click();
    await answer(page, "看根是否固定。");
    await page.getByText(/兩株的根相同/).waitFor();
    await answer(page, "看莖葉主要在水面上方或水中。");
    await button(page, "下一步").click();
    await answer(page, "甲");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／3 步。").waitFor();
  });

  await run("two original reading passages check comparison and distinguish story order from time order", async page => {
    await openExercise(page, "reading&lesson=after-school-compare", "比一比兩段放學時光");
    await heading(page, "兩張放學便條").waitFor();
    await answer(page, "外公跳格子，小葳拼拼圖。");
    await button(page, "下一步").click();
    await answer(page, "兩人都和同學輪流進行活動。");
    await button(page, "下一步").click();
    await answer(page, "下雨時挪到騎樓下。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 3／3 步。").waitFor();
    await openExercise(page, "reading&lesson=practice-retell", "用線索重排練習故事");
    await heading(page, "球進框之前").waitFor();
    await answer(page, "阿岑終於把球投進框。");
    await button(page, "下一步").click();
    await answer(page, "進球 → 投短 → 改姿勢");
    await page.getByText(/星期一、星期三、星期五/).waitFor();
    await answer(page, "投短 → 改姿勢 → 進球");
    await button(page, "下一步").click();
    await answer(page, "阿岑照著做，球第一次碰到了框。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／3 步。").waitFor();
  });

  await run("listening distinguishes the lost item's ownership from the locations of two classroom objects", async page => {
    await listeningVoices(page, "controlled");
    await openExercise(page, "listening&lesson=lost-and-found", "在失物桌找對文具");
    await button(page, "播放英語指令").click();
    await page.getByText("正在播放。", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => window.labSpoken), [
      ["Is this your red ruler, Max? No, it isn't. My ruler is green.", "en-US"],
    ]);
    await page.evaluate(() => window.labFinishSpeech());
    await page.getByText("播放完畢，可再播放。", { exact: true }).waitFor();
    await answer(page, "紅色尺");
    await button(page, "下一步").click();
    await answer(page, "綠色的尺");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用語音完成練習。", { exact: true }).waitFor();
    await openExercise(page, "listening&lesson=supply-locations", "聽位置找用品");
    await button(page, "看逐字稿").click();
    await page.getByText("The eraser is in the box. The marker is under the desk.", { exact: true }).waitFor();
    await answer(page, "盒子裡面");
    await button(page, "下一步").click();
    await answer(page, "桌子下面");
    await button(page, "看練習結果").click();
    await page.getByText("本次使用了逐字稿。", { exact: true }).waitFor();
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), [
      "zhiguang_108_lab_completion_v1:listening:lost-and-found",
      "zhiguang_108_lab_completion_v1:listening:supply-locations",
    ]);
  });

  await run("sound and light exercises require conclusions supported by the controlled observations", async page => {
    await openExercise(page, "science&lesson=sound-vibration", "看見聲音的線索");
    const vibration = page.getByRole("table", { name: "橡皮筋振動觀察（模擬資料）" });
    await vibration.getByRole("row", { name: "輕撥 幅度較小 較輕", exact: true }).waitFor();
    await answer(page, "輕撥、用力撥");
    await button(page, "下一步").click();
    await answer(page, "只要聲音變大，音就一定變高。");
    await page.getByText(/沒有記音高/).waitFor();
    await answer(page, "在這兩次撥動中，振動幅度較大的一次較響。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
    await openExercise(page, "science&lesson=light-path", "讓光穿過三個孔");
    const light = page.getByRole("table", { name: "光路觀察（模擬資料）" });
    await light.getByRole("row", { name: "乙 中央紙片平移，孔偏離直線 亮點消失", exact: true }).waitFor();
    await answer(page, "中央紙片的孔有沒有對齊。");
    await button(page, "下一步").click();
    await answer(page, "孔在同一直線上時，光能穿過並在白板上形成亮點。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  await run("three reading tasks require textual evidence for character, senses, and choices", async page => {
    for (const [id, title, passage, answers] of [
      ["community-action", "從行動讀懂人物", "傍晚的修傘桌", [
        "有壞傘等著修，架子上常缺傘。", "約師傅教大家，請學會的人再帶一人來。",
        "阿元會找人合作，也安排讓大家找得到修傘服務的方法。",
      ]],
      ["through-another-sense", "跟著感官線索讀觀察", "展館裡的一條凸線", [
        "用手沿著凸線摸。", "從大廳傳來的報時鐘聲。", "她先摸路線找方向，再用鐘聲確認位置。",
      ]],
      ["small-goal-adjustments", "讀出困難和調整", "山坡上的練習記號", [
        "半坡太累，還沒到觀景台。", "把路程分段，按地點休息和做記號。", "先設定做得到的一小步，達成後再往下一步。",
      ]],
    ]) {
      await openExercise(page, "reading&lesson=" + id, title);
      await heading(page, passage).waitFor();
      for (const [index, choice] of answers.entries()) {
        await answer(page, choice);
        await button(page, index === answers.length - 1 ? "看練習結果" : "下一步").click();
      }
      await page.getByText("首次作答正確 3／3 步。").waitFor();
    }
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), [
      "zhiguang_108_lab_completion_v1:reading:community-action",
      "zhiguang_108_lab_completion_v1:reading:small-goal-adjustments",
      "zhiguang_108_lab_completion_v1:reading:through-another-sense",
    ]);
  });

  await run("English warmup and two review exercises use new audio and keep completion separate", async page => {
    await listeningVoices(page, "controlled");
    for (const [id, title, sentence, answers] of [
      ["get-ready-costumes", "聽道具數量和母音", "Cap. Cape. We have sixteen caps and eighteen capes.", ["16 頂", "18 件", "cape"]],
      ["review-weather-time", "複習天氣和集合時間", "It's cloudy now. Let's meet at three twenty-five.", ["多雲", "三點二十五分"]],
      ["review-classroom", "複習文具和物品位置", "Is this your pen, Mia? Yes, it is. The other pen is on the desk.", ["她說這支筆是她的。", "桌上"]],
    ]) {
      await openExercise(page, "listening&lesson=" + id, title);
      await button(page, "播放英語指令").click();
      await page.getByText("正在播放。", { exact: true }).waitFor();
      assert.deepEqual(await page.evaluate(() => window.labSpoken), [[sentence, "en-US"]]);
      await page.evaluate(() => window.labFinishSpeech());
      await page.getByText("播放完畢，可再播放。", { exact: true }).waitFor();
      for (const [index, choice] of answers.entries()) {
        await answer(page, choice);
        await button(page, index === answers.length - 1 ? "看練習結果" : "下一步").click();
      }
      await page.getByText("本次使用語音完成練習。").waitFor();
    }
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).sort()), [
      "zhiguang_108_lab_completion_v1:listening:get-ready-costumes",
      "zhiguang_108_lab_completion_v1:listening:review-classroom",
      "zhiguang_108_lab_completion_v1:listening:review-weather-time",
    ]);
  });

  await run("virtual lamp requires both connections in every switch and wire combination", async page => {
    await openExercise(page, "science&lesson=complete-circuit", "讓學園燈泡亮起來");
    const circuit = page.getByRole("region", { name: "燈泡電路模擬" });
    const lampOff = () => circuit.getByText("燈泡不亮，電路有斷開的地方。", { exact: true }).waitFor();
    await lampOff();
    await button(page, "接上導線").click();
    await lampOff();
    await button(page, "閉合開關").click();
    await circuit.getByText("燈泡亮了，形成通路。", { exact: true }).waitFor();
    await answer(page, "閉合開關。");
    await button(page, "下一步").click();
    await circuit.getByText("燈泡亮了，形成通路。", { exact: true }).waitFor();
    await button(page, "接上導線").press("Enter");
    await lampOff();
    await answer(page, "回路有一處斷開，燈泡就不能維持發亮。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
    await button(page, "再練一次").click();
    assert.equal(await button(page, "閉合開關").getAttribute("aria-pressed"), "false");
    assert.equal(await button(page, "接上導線").getAttribute("aria-pressed"), "false");
  });

  await run("reading ladder passage navigation returns to the question with the selection intact", async page => {
    await openExercise(page, "reading&lesson=reading-ladder-shade", "閱讀階梯・一段樹蔭的紀錄");
    await page.getByRole("link", { name: "前往題目", exact: true }).press("Enter");
    await assertFocus(page, "居民最初想改善哪個情況？");
    const expected = page.getByRole("radio", { name: "長椅下午沒有遮蔭。", exact: true });
    await expected.check();
    await page.getByRole("link", { name: "回看短文", exact: true }).press("Enter");
    await assertFocus(page, "巷口的樹蔭尺");
    await page.getByRole("link", { name: "前往題目", exact: true }).press("Enter");
    await assertFocus(page, "居民最初想改善哪個情況？");
    assert.equal(await expected.isChecked(), true);
    await button(page, "確認答案").click();
    await button(page, "下一步").click();
    await answer(page, "輪流查看土和更換支架。");
    await page.getByText(/兩段都寫樹影在哪裡/).waitFor();
    await answer(page, "第一年樹影沒到座位，第二年同月樹影到座位一端。");
    await button(page, "下一步").click();
    await answer(page, "他們想知道類似結果能不能在更多日子出現。");
    await button(page, "下一步").click();
    await answer(page, "居民為長椅種樹，連年記錄樹影，再決定何時分享做法。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 3／4 步。").waitFor();
  });

  await run("changing only the sample distinguishes conductors from nonconductors", async page => {
    await openExercise(page, "science&lesson=conductor-samples", "比較哪些材料能導電");
    const experiment = page.getByRole("region", { name: "材料導電測試" });
    for (const [sample, lit] of [["銅片", true], ["乾木片", false], ["鋁片", true], ["塑膠片", false]]) {
      await button(page, sample).press("Enter");
      await experiment.getByText(lit ? "燈泡亮" : "燈泡不亮", { exact: true }).waitFor();
      assert.equal(await button(page, sample).getAttribute("aria-pressed"), "true");
      assert.equal(await experiment.getByRole("button", { pressed: true }).count(), 1);
    }
    await answer(page, "兩次燈泡都亮。");
    await button(page, "下一步").click();
    await answer(page, "在這次模擬的測試條件下，乾木片和塑膠片都不容易讓電流通過。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  await run("series and parallel lamp layouts respond correctly when one lamp is removed or restored", async page => {
    await openExercise(page, "science&lesson=lamp-layouts", "移開一盞燈會怎樣");
    const model = page.getByRole("region", { name: "燈泡串並聯模擬" });
    await model.getByText("甲燈亮", { exact: true }).waitFor();
    await model.getByText("乙燈亮", { exact: true }).waitFor();
    await button(page, "移開甲燈").click();
    await model.getByText("甲燈不亮", { exact: true }).waitFor();
    await model.getByText("乙燈不亮", { exact: true }).waitFor();
    await answer(page, "乙燈也熄滅。");
    await button(page, "下一步").click();
    await button(page, "用並聯").click();
    await model.getByText("甲燈不亮", { exact: true }).waitFor();
    await model.getByText("乙燈亮", { exact: true }).waitFor();
    await button(page, "移開甲燈").click();
    await model.getByText("甲燈亮", { exact: true }).waitFor();
    await model.getByText("乙燈亮", { exact: true }).waitFor();
    await answer(page, "乙燈有另一條仍然完整的路線。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  await run("mirror reflection asks for one controlled change and a conclusion supported by both observations", async page => {
    await openExercise(page, "science&lesson=mirror-reflection", "找出光點改變的原因");
    await page.getByRole("table", { name: "鏡面反射比較（模擬資料）" }).getByRole("row", { name: "乙 轉過一小角 向右移了" }).waitFor();
    await answer(page, "白板顏色。");
    await page.getByText(/操作者的動作/).waitFor();
    await answer(page, "鏡面角度。");
    await button(page, "下一步").click();
    await answer(page, "在這次模擬中，改變鏡面角度會改變反射光的方向。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
  });

  await run("aquatic animal movement links the specific observation to a limited concluding claim", async page => {
    await openExercise(page, "science&lesson=aquatic-animal-motion", "找出水中移動的線索");
    const observations = page.getByRole("table", { name: "池邊移動觀察（示意資料）" });
    await observations.getByRole("row", { name: "鴨 水面 腳趾間的蹼張開，腳掌向後划", exact: true }).waitFor();
    await answer(page, "腳趾間的蹼張開，腳掌向後划。");
    await button(page, "下一步").click();
    await answer(page, "所有在水裡的動物都在水面活動。");
    await page.getByText(/分別找鯽魚和鴨/).waitFor();
    await answer(page, "這兩種動物以不同部位在水域移動。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 1／2 步。").waitFor();
  });

  await run("ideal battery models switch their diagram and voltage without disturbing quiz progress", async page => {
    await openExercise(page, "science&lesson=battery-arrangements", "比較兩種電池排列");
    const model = page.getByRole("region", { name: "兩顆電池的模擬" });
    await model.getByText("一條路線，模擬讀值 3.0 V。", { exact: true }).waitFor();
    await answer(page, "兩顆電池串聯。");
    await button(page, "下一步").click();
    await button(page, "看電池並聯").press("Enter");
    await model.getByText("兩條支路，模擬讀值 1.5 V。", { exact: true }).waitFor();
    assert.equal(await button(page, "看電池並聯").getAttribute("aria-pressed"), "true");
    await button(page, "看電池串聯").click();
    await model.getByText("一條路線，模擬讀值 3.0 V。", { exact: true }).waitFor();
    await answer(page, "從 3.0 V 變成 1.5 V。");
    await button(page, "看練習結果").click();
    await page.getByText("首次作答正確 2／2 步。").waitFor();
  });

  await run("all thirty-nine subject exercises reflow at 320 pixels and up to 200% text size", async page => {
    for (const [id, title] of [
      ["reading", "故事線索"], ["listening", "聽指令找位置"], ["science", "找出公平的比較"],
      ["reading&lesson=sequence", "故事的先後順序"], ["listening&lesson=sequence", "先做什麼，再做什麼"],
      ["science&lesson=changes", "看懂水溫變化"], ["reading&lesson=context", "從上下文找詞義"],
      ["listening&lesson=daily-routine", "聽作息找時間"], ["science&lesson=surface-cover", "雨水帶走多少土"],
      ["reading&lesson=waterside-main-idea", "從觀察讀出主旨"],
      ["listening&lesson=weather-window", "聽出今天的天氣"],
      ["listening&lesson=bus-time", "集合和發車時間"],
      ["science&lesson=aquatic-plant-evidence", "看水面也要看根"],
      ["reading&lesson=after-school-compare", "比一比兩段放學時光"],
      ["reading&lesson=practice-retell", "用線索重排練習故事"],
      ["listening&lesson=lost-and-found", "在失物桌找對文具"],
      ["listening&lesson=supply-locations", "聽位置找用品"],
      ["science&lesson=sound-vibration", "看見聲音的線索"],
      ["science&lesson=light-path", "讓光穿過三個孔"],
      ["reading&lesson=community-action", "從行動讀懂人物"],
      ["reading&lesson=through-another-sense", "跟著感官線索讀觀察"],
      ["reading&lesson=small-goal-adjustments", "讀出困難和調整"],
      ["listening&lesson=get-ready-costumes", "聽道具數量和母音"],
      ["listening&lesson=review-weather-time", "複習天氣和集合時間"],
      ["listening&lesson=review-classroom", "複習文具和物品位置"],
      ["science&lesson=complete-circuit", "讓學園燈泡亮起來"],
      ["reading&lesson=table-memories", "讀懂味道背後的回憶"],
      ["reading&lesson=building-details", "分辨建築的外形和用途"],
      ["reading&lesson=hometown-guide", "用地標寫一段邀請"],
      ["reading&lesson=music-in-words", "從文字聽出前後變化"],
      ["reading&lesson=two-viewpoints", "換個角色看同一件事"],
      ["reading&lesson=kindness-consequences", "找出故事裡的因果線"],
      ["reading&lesson=reading-ladder-shade", "閱讀階梯・一段樹蔭的紀錄"],
      ["reading&lesson=reading-ladder-bells", "閱讀階梯・公園裡的兩種提議"],
      ["science&lesson=conductor-samples", "比較哪些材料能導電"],
      ["science&lesson=lamp-layouts", "移開一盞燈會怎樣"],
      ["science&lesson=mirror-reflection", "找出光點改變的原因"],
      ["science&lesson=aquatic-animal-motion", "找出水中移動的線索"],
      ["science&lesson=battery-arrangements", "比較兩種電池排列"],
    ]) {
      await openExercise(page, id, title);
      await page.evaluate(() => document.documentElement.classList.add("font-scale-lg"));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      await page.screenshot({ path: ".audit/screenshots/subject-lab-" + id.replace("&lesson=", "-") + ".png", fullPage: true });
      await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
  }, { width: 320, height: 840 });
} finally {
  await browser.close();
}

await writeFile(".audit/subject-lab-browser-verification.json",
  JSON.stringify({ results, errors, outside }, null, 2) + "\n");
assert.deepEqual(errors, [], "page errors");
assert.deepEqual(outside, [], "third-party requests");
assert.equal(results.filter(result => !result.ok).length, 0, "failed browser checks");
console.log(`${results.length} browser checks passed.`);
