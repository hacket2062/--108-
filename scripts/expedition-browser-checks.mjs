import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const normal = process.env.BASE_URL ?? "http://127.0.0.1:4174";
const preview = process.env.UNIT_PREVIEW_ORIGIN ?? "http://127.0.0.1:4176";
const path = "/fraction-expedition";
const key = "zhiguang_108_fraction_expedition_v1";
const results = [];
const errors = [];

const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const heading = (page, name) => page.getByRole("heading", { name, exact: true });
const save = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);

async function run(name, test, viewport = { width: 390, height: 844 }) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(7000);
    page.on("pageerror", error => errors.push(error.message));
    await test(page, context);
    results.push({ name, ok: true });
    console.log("PASS", name);
  } catch (error) {
    results.push({ name, ok: false, error: String(error) });
    console.error("FAIL", name, error);
  } finally {
    await context.close();
  }
}

async function toggle(page, ...slots) {
  for (const slot of slots) {
    const tile = page.locator(`[data-quest-tile="${slot}"]`);
    await tile.waitFor();
    const next = await tile.getAttribute("aria-pressed") !== "true";
    await tile.tap();
    await page.locator(`[data-quest-tile="${slot}"][aria-pressed="${next}"]`).waitFor();
  }
}

async function activate(page, action, last = false) {
  await button(page, action).tap();
  await page.locator("[data-quest-review]").waitFor();
  await button(page, last ? "領取通關成果" : "繼續前進").tap();
  if (last) await heading(page, "遠征成功").waitFor();
  else await page.locator("[data-quest-review]").waitFor({ state: "detached" });
}

async function collection(page, ...items) {
  await button(page, "收藏").tap();
  await heading(page, "遠征收藏").waitFor();
  for (const item of items) {
    const control = button(page, new RegExp("啟用.*" + item));
    await control.tap();
    await button(page, new RegExp("已啟用.*" + item)).waitFor();
  }
  await button(page, "地圖").tap();
}

async function setFleet(page, count) {
  let ships = (await save(page)).dispatch.active.ships;
  while (ships !== count) {
    const adding = ships < count;
    await button(page, adding ? "加一艘" : "少一艘").tap();
    ships += adding ? 1 : -1;
    await page.locator(".harbor-fleet-controls output").getByText(`${ships} 艘`, { exact: true }).waitFor();
  }
}

async function harborLaunch(page, count) {
  await setFleet(page, count);
  await button(page, "確認出航").tap();
  await heading(page, "船隊出發！").waitFor();
}

async function turnMirrors(page, ...indices) {
  for (const index of indices) {
    const mirror = page.locator(`[data-mirror="${index}"]`);
    const face = await mirror.getAttribute("data-face");
    await mirror.tap();
    await page.waitForFunction(({ index, face }) => document.querySelector(`[data-mirror="${index}"]`)?.getAttribute("data-face") !== face,
      { index, face });
  }
}

async function railDepart(page) {
  await button(page, "發車！").tap();
  await heading(page, "夜車抵達！").waitFor();
}

async function railMap(page) {
  await button(page, "回夜車路線").tap();
  await heading(page, "夜車路線").waitFor();
}

try {
  await mkdir(".audit/screenshots", { recursive: true });
  await run("default build keeps the internal campaign closed and the local lab links to it", async page => {
    await page.goto(normal + path);
    await page.locator("[data-start]").waitFor();
    assert.equal(await heading(page, "浮島分數遠征").count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: "開啟浮島分數遠征", exact: true }).tap();
    await heading(page, "浮島分數遠征").waitFor();
    assert.equal(await button(page, /隱藏關卡/).count(), 0);
    assert.equal(await button(page, /整輪工坊/).isDisabled(), true);
    await page.screenshot({ path: ".audit/screenshots/expedition-map.png", fullPage: true });
  });

  await run("four missions require their fraction actions, unlock progression and support real equip and summon actions", async page => {
    await page.goto(preview + path);
    await button(page, "開啟遠征").tap();
    await button(page, "啟動浮橋").tap();
    await page.getByText(/星力還差一些/).waitFor();
    await toggle(page, 0, 1);
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key))?.active.tiles.filter(Boolean).length === 2, key);
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.reload();
    await page.locator('[data-quest-tile][aria-pressed="true"]').first().waitFor();
    assert.equal(await page.locator('[data-quest-tile][aria-pressed="true"]').count(), 2);
    await toggle(page, 2);
    await button(page, "啟動浮橋").tap();
    await heading(page, "浮橋已接通").waitFor();
    await page.reload();
    await heading(page, "浮橋已接通").waitFor();
    await button(page, "繼續前進").tap();
    await toggle(page, 0, 1);
    await activate(page, "啟動浮橋", true);
    await heading(page, "遠征成功").waitFor();
    await page.getByText("星晶法杖、精靈數光", { exact: true }).waitFor();
    assert.equal((await save(page)).cleared, 1);
    await collection(page, "星晶法杖", "數光");
    await button(page, /整輪工坊/).tap();
    await button(page, "揮動法杖").tap();
    await page.locator('[data-next="true"]').waitFor();
    assert.equal(await page.locator('[data-next="true"]').count(), 1);
    await button(page, "問問數光").tap();
    await page.locator(".quest-stage-actor.summoned").waitFor();
    await toggle(page, 0, 1, 2, 3, 4, 5, 6);
    await activate(page, "啟動星盤");
    await toggle(page, 0, 1, 2, 3, 6, 7, 8, 9);
    await button(page, "啟動星盤").tap();
    await page.getByText(/總份數到了/).waitFor();
    await toggle(page, 4, 5, 8, 9);
    await activate(page, "啟動星盤", true);
    assert.equal((await save(page)).cleared, 2);
    await collection(page, "星紋披風");
    assert.equal(await button(page, /隱藏關卡/).count(), 0);
    await button(page, /潮汐觀測台/).tap();
    await button(page, "披風界線").tap();
    await page.locator('[data-guided="true"]').waitFor();
    assert.equal(await page.locator('[data-guided="true"]').count(), 1);
    await button(page, "使用透鏡（3）").tap();
    await button(page, "使用透鏡（2）").waitFor();
    assert.equal((await save(page)).lensesUsed, 1);
    await toggle(page, 4, 5, 6);
    await activate(page, "送出星力");
    await toggle(page, 3, 4);
    await activate(page, "送出星力", true);
    assert.equal((await save(page)).cleared, 3);
    await collection(page, "月冠鴞");
    await button(page, /隱藏關卡・星門密徑/).tap();
    await page.setViewportSize({ width: 390, height: 844 });
    await button(page, "守護神祈願").tap();
    await page.locator(".quest-stage-actor.summoned").waitFor();
    await page.screenshot({ path: ".audit/screenshots/expedition-secret.png", fullPage: true });
    await toggle(page, 0, 1, 2, 3, 4, 5);
    await activate(page, "送出星力");
    await toggle(page, 3, 4, 5);
    await activate(page, "送出星力", true);
    await page.getByText(/120 探索經驗/).waitFor();
    assert.equal((await save(page)).cleared, 4);
    await collection(page, "藍晶龍");
    await button(page, /星火浮橋/).tap();
    await button(page, "召喚藍晶龍").tap();
    await page.locator(".quest-stage-actor.summoned img").waitFor();
    await page.locator('[data-next="true"]').waitFor();
    assert.equal(await page.locator('[data-next="true"]').count(), 1);
    await toggle(page, 0, 1, 2);
    await activate(page, "啟動浮橋");
    await toggle(page, 0, 1);
    await activate(page, "啟動浮橋", true);
    assert.equal((await save(page)).cleared, 4);
    assert.equal((await save(page)).lensesUsed, 1);
    assert.ok(await page.evaluate(key => localStorage.getItem(key + "_last_good"), key));
  });

  await run("art failure still leaves the campaign playable at 320 pixels and elevated text scaling", async page => {
    await page.route(/\.(webp|png)(\?.*)?$/, route => route.abort());
    await page.goto(preview + path);
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await button(page, "開啟遠征").tap();
    await page.locator(".quest-art-fallback").first().waitFor();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await toggle(page, 0, 1, 2);
    await activate(page, "啟動浮橋");
    await page.getByText(/六分之二/).waitFor();
  }, { width: 320, height: 740 });

  await run("a second tab cannot overwrite an in-progress mission", async (page, context) => {
    await page.goto(preview + path);
    await button(page, "開啟遠征").tap();
    const other = await context.newPage();
    await other.goto(preview + path);
    await heading(other, "星火浮橋").waitFor();
    await page.bringToFront();
    await page.locator('[data-quest-tile="0"]').press("Enter");
    await heading(other, "遠征存檔待檢查").waitFor();
    assert.equal((await save(page)).active.tiles[0], true);
  });

  await run("branching rescue uses conserved and equivalent fractions, tactical support, and unlocks a new route", async page => {
    const mission = "?mission=rescue";
    await page.goto(normal + path + mission);
    await page.locator("[data-start]").waitFor();
    assert.equal(await heading(page, "潮環救援").count(), 0);
    await page.goto(preview + path + mission);
    await heading(page, "潮環救援").waitFor();
    assert.equal(await heading(page, "迷霧回航線").count(), 0);
    await page.screenshot({ path: ".audit/screenshots/rescue-map.png", fullPage: true });
    await button(page, "選擇潮閘水道").tap();
    await button(page, "開啟水門").tap();
    await page.getByText(/兩側合起來一直是 8\/8/).waitFor();
    for (let i = 1; i <= 3; i++) {
      await button(page, "移一份到左閘").tap();
      await page.getByText(i + "/8", { exact: true }).first().waitFor();
    }
    await page.reload();
    await page.getByText("3/8", { exact: true }).waitFor();
    await page.getByText("5/8", { exact: true }).waitFor();
    await button(page, "開啟水門").tap();
    await heading(page, "接應救援隊").waitFor();
    await button(page, "出發救援").tap();
    await page.getByText(/平台還在星潮範圍/).waitFor();
    await button(page, /放工具.*中央環/).tap();
    await button(page, "出發救援").tap();
    await page.getByText(/隊伍還在星潮範圍/).waitFor();
    await button(page, /站這裡.*左岸/).tap();
    await button(page, "出發救援").tap();
    await heading(page, "隊員安全回來了").waitFor();
    await page.getByText(/數光加入救援隊/).waitFor();
    await button(page, "回救援路線").tap();
    await button(page, "選擇浮輪升降台").tap();
    for (let i = 1; i <= 4; i++) {
      await button(page, "加一份").tap();
      await page.getByText(i + "/8", { exact: true }).waitFor();
    }
    await page.getByText("2/4", { exact: true }).waitFor();
    await button(page, "啟動浮輪").tap();
    await heading(page, "接應救援隊").waitFor();
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await button(page, "數光接力").tap();
    await button(page, /放工具.*右岸/).tap();
    await page.screenshot({ path: ".audit/screenshots/rescue-deploy.png", fullPage: true });
    await button(page, "出發救援").tap();
    await heading(page, "隊員安全回來了").waitFor();
    let current = await save(page);
    assert.deepEqual(current.rescue.badges, ["water", "lift"]);
    assert.deepEqual(current.rescue.beacons, ["lift"]);
    await button(page, "回救援路線").tap();
    await heading(page, "迷霧回航線").waitFor();
    await button(page, "選擇迷霧回航線").tap();
    for (let i = 1; i <= 4; i++) {
      await button(page, "加一份").tap();
      await page.getByText(i + "/6", { exact: true }).waitFor();
    }
    await button(page, "啟動浮輪").tap();
    await heading(page, "接應救援隊").waitFor();
    await button(page, /放工具.*右岸/).tap();
    await button(page, /站這裡.*中央環/).tap();
    await button(page, "出發救援").tap();
    await heading(page, "隊員安全回來了").waitFor();
    await button(page, "回救援路線").tap();
    await button(page, "回航潮閘水道").tap();
    await page.getByText(/左閘需要 5\/8，右閘需要 3\/8/).waitFor();
    current = await save(page);
    assert.equal(current.rescue.active.revisit, true);
    assert.deepEqual(current.rescue.badges, ["water", "lift", "ridge"]);
  }, { width: 320, height: 740 });
  await run("cloud harbor unlocks harder dispatches with first-attempt plans and awards collectible badges", async page => {
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: "接下雲港接駁任務" }).tap();
    await heading(page, "雲港接駁").waitFor();
    assert.equal(await button(page, /雲港調度/).isDisabled(), true);
    await page.locator(".cloud-harbor img").evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    await page.screenshot({ path: ".audit/screenshots/harbor-lobby.png", fullPage: true });
    await button(page, /雲港見習/).tap();
    await heading(page, "晨光站開航").waitFor();
    await harborLaunch(page, 3);
    await button(page, "回到碼頭").tap();
    await button(page, /雲港見習/).tap();
    await heading(page, "風鈴站接人").waitFor();
    await harborLaunch(page, 4);
    await button(page, "回到碼頭").tap();
    await page.getByText("Lv. 2", { exact: true }).waitFor();
    await button(page, /雲港調度/).tap();
    await heading(page, "雲橋停駛").waitFor();
    assert.equal(await page.locator(".harbor-slots").count(), 0);
    await harborLaunch(page, 4);
    await page.getByText("17 ÷ 5 = 3 餘 2", { exact: true }).waitFor();
    await page.getByText("看除法直式", { exact: true }).tap();
    await button(page, "放大直式").tap();
    await page.locator('.written-equation[data-enlarged="true"]').waitFor();
    await button(page, "回到碼頭").tap();
    await button(page, /雲港調度/).tap();
    await heading(page, "巡航隊出發").waitFor();
    await harborLaunch(page, 4);
    await page.getByText("裝滿 4 艘。剩下 3 顆，留在碼頭。", { exact: false }).waitFor();
    await button(page, "回到碼頭").tap();
    await page.getByText("Lv. 3", { exact: true }).waitFor();
    await button(page, /雲航領隊/).tap();
    await heading(page, "一趟接兩島").waitFor();
    await harborLaunch(page, 4);
    await button(page, "收藏").tap();
    assert.equal(await page.getByRole("listitem").filter({ hasText: "雲港調度" }).count(), 1);
    assert.deepEqual((await save(page)).dispatch.independent, ["morning", "windsong", "cloudbridge", "patrol", "islands"]);
  });

  await run("cloud harbor coaches failed plans, restores the fleet and fits mobile portrait and landscape", async page => {
    await page.goto(preview + path + "?mission=dispatch");
    await button(page, /雲港見習/).tap();
    await heading(page, "晨光站開航").waitFor();
    await setFleet(page, 1);
    await button(page, "確認出航").tap();
    await page.getByText(/還有 8 位旅客沒位子/).waitFor();
    await setFleet(page, 2);
    await button(page, "確認出航").tap();
    await page.getByText(/數光畫出座位圖/).waitFor();
    await page.reload();
    await page.getByText(/數光畫出座位圖/).waitFor();
    assert.equal((await save(page)).dispatch.active.ships, 2);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: ".audit/screenshots/harbor-coaching.png", fullPage: true });
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await harborLaunch(page, 3);
    await page.reload();
    await heading(page, "船隊出發！").waitFor();
    assert.deepEqual((await save(page)).dispatch.independent, []);
    await button(page, "回到碼頭").tap();
    assert.equal(await button(page, /雲港調度/).isDisabled(), true);
    await button(page, /雲港見習/).tap();
    await heading(page, "風鈴站接人").waitFor();
  }, { width: 320, height: 740 });

  await run("cloud harbor stays internal and handles failed scenery without blocking play", async page => {
    await page.goto(normal + path + "?mission=dispatch");
    await page.locator("[data-start]").waitFor();
    assert.equal(await heading(page, "雲港接駁").count(), 0);
    await page.route("**/*cloud-harbor*.webp", route => route.abort());
    await page.route("**/*cloud-ferry*.webp", route => route.abort());
    await page.goto(preview + path + "?mission=dispatch");
    await heading(page, "雲港接駁").waitFor();
    await page.locator(".harbor-hero img[hidden]").waitFor({ state: "attached" });
    await button(page, /雲港見習/).tap();
    await heading(page, "晨光站開航").waitFor();
    await harborLaunch(page, 3);
    await page.locator("svg.harbor-ferry").first().waitFor();
  });
  await run("night express lets players choose either branch, bank optional fragments, and reach the secret station", async page => {
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: "登上追光夜車", exact: true }).tap();
    await heading(page, "追光夜車").waitFor();
    await button(page, "登上夜車").tap();
    await heading(page, "月台試車").waitFor();
    assert.ok(await button(page, "發車！").isDisabled());
    await button(page, "收下星弦").tap();
    await page.getByText(/這枚星弦已收藏/).waitFor();
    const firstBeam = await page.locator(".night-ray-main").getAttribute("points");
    await turnMirrors(page, 0);
    assert.notEqual(await page.locator(".night-ray-main").getAttribute("points"), firstBeam);
    await railDepart(page);
    await railMap(page);
    assert.ok(await button(page, /祕密月台/).isDisabled());
    await button(page, /月輪天文台/).tap();
    await heading(page, "月輪天文台").waitFor();
    await turnMirrors(page, 1, 2);
    await button(page, "收下星弦").tap();
    await turnMirrors(page, 3);
    await railDepart(page);
    await railMap(page);
    assert.ok(await button(page, /祕密月台/).isDisabled());
    await button(page, /雲崖夜橋/).tap();
    await heading(page, "雲崖夜橋").waitFor();
    await page.getByText(/光被擋住了/).waitFor();
    await turnMirrors(page, 0, 2);
    await railDepart(page);
    await railMap(page);
    await button(page, /碎星祕站/).tap();
    await heading(page, "碎星祕站").waitFor();
    await turnMirrors(page, 0, 1, 2);
    await button(page, "收下星弦").tap();
    await turnMirrors(page, 3, 4);
    await page.locator(".night-run img").evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    await page.screenshot({ path: ".audit/screenshots/night-express-secret.png", fullPage: true });
    await railDepart(page);
    await page.getByText("Lv. 5", { exact: true }).waitFor();
    await button(page, "收藏").tap();
    await page.getByText("夜車長徽章", { exact: true }).waitFor();
    await button(page, "佩戴夜車長徽章").tap();
    await page.getByRole("button", { name: "佩戴夜車長徽章", pressed: true }).waitFor();
    assert.deepEqual((await save(page)).rail.cleared, ["platform", "observatory", "cloud", "hidden"]);
    await button(page, "夜車").tap();
    await page.locator('.night-workspace[data-gilded="true"]').waitFor();
    await page.reload();
    await page.locator('.night-workspace[data-gilded="true"]').waitFor();
    await railMap(page);
    await button(page, /雲崖夜橋.*回航/).tap();
    await heading(page, "雲崖夜橋").waitFor();
    await page.locator('.night-workspace[data-gilded="true"]').waitFor();
    await turnMirrors(page, 0, 2);
    await railDepart(page);
    assert.ok((await save(page)).rail.returning.includes("cloud"));
  });

  await run("night express restores changed mirror geometry, switches via keyboard and touch, and reflows on rotation", async page => {
    await page.goto(preview + path + "?mission=rail");
    await button(page, "登上夜車").tap();
    await heading(page, "月台試車").waitFor();
    await button(page, "問數光").tap();
    await page.locator(".night-guide").waitFor();
    const mirror = page.locator("[data-mirror='0']");
    const initial = await mirror.getAttribute("aria-label");
    const bounds = await mirror.boundingBox();
    assert.ok(bounds.width >= 44 && bounds.height >= 44);
    await mirror.focus();
    await mirror.press("Enter");
    await page.getByText("信號燈亮了，列車可以出發！", { exact: true }).waitFor();
    assert.notEqual(await mirror.getAttribute("aria-label"), initial);
    await page.reload();
    await page.locator(".night-guide").waitFor();
    await page.getByText("信號燈亮了，列車可以出發！", { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.setViewportSize({ width: 844, height: 390 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await railDepart(page);
    assert.deepEqual((await save(page)).rail.independent, []);
    await railMap(page);
    await button(page, /月台試車.*回航/).tap();
    await heading(page, "月台試車").waitFor();
    await page.getByText("追光夜車・回航", { exact: true }).waitFor();
    await turnMirrors(page, 0);
    await railDepart(page);
    assert.equal((await save(page)).rail.returning[0], "platform");
    assert.equal((await save(page)).rail.cleared.length, 1);
  }, { width: 320, height: 740 });

  await run("night express remains playable with reduced motion and failed art, and stays closed in the normal build", async page => {
    await page.goto(normal + path + "?mission=rail");
    await page.locator("[data-start]").waitFor();
    assert.equal(await heading(page, "追光夜車").count(), 0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/*night-station*.webp", route => route.abort());
    await page.route("**/*night-locomotive*.webp", route => route.abort());
    await page.goto(preview + path + "?mission=rail");
    await page.locator(".night-hero img[hidden]").waitFor({ state: "attached" });
    await button(page, "登上夜車").tap();
    await heading(page, "月台試車").waitFor();
    await page.locator("svg.night-engine").waitFor();
    assert.equal(await page.locator(".night-ray-pulse").evaluate(node => getComputedStyle(node).animationName), "none");
    await turnMirrors(page, 0);
    await railDepart(page);
    assert.equal(await page.locator("svg.night-engine").evaluate(node => getComputedStyle(node).animationName), "none");
  });
  await run("adventure landing gives every route its own entry and resumes a night mission without hijacking the fraction route", async page => {
    await page.goto(preview + "/unit-lab");
    await heading(page, "出發去冒險").waitFor();
    assert.equal(await page.locator(".adventure-card").count(), 4);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.locator(".adventure-card img").evaluateAll(imgs =>
      Promise.all(imgs.filter(img => img.getBoundingClientRect().top < innerHeight).map(img => img.decode())));
    await page.screenshot({ path: ".audit/screenshots/adventure-landing.png", fullPage: false });
    await page.getByRole("link", { name: /科目練習/ }).tap();
    await page.waitForFunction(() => location.hash === "#subject-practice");
    await page.getByRole("link", { name: "登上追光夜車", exact: true }).tap();
    await button(page, "登上夜車").tap();
    await heading(page, "月台試車").waitFor();
    await turnMirrors(page, 0);
    await page.getByRole("link", { name: "回學園", exact: true }).tap();
    await page.getByRole("link", { name: "開啟浮島分數遠征", exact: true }).tap();
    await heading(page, "浮島分數遠征").waitFor();
    await page.getByRole("link", { name: "回學園", exact: true }).tap();
    await page.getByRole("link", { name: "接續夜車任務", exact: true }).tap();
    await heading(page, "月台試車").waitFor();
    await page.getByText("信號燈亮了，列車可以出發！", { exact: true }).waitFor();
  }, { width: 320, height: 740 });
} finally {
  await browser.close();
  await writeFile(".audit/expedition-browser-results.json", JSON.stringify({ results, errors }, null, 2) + "\n");
}

assert.deepEqual(errors, [], "page errors");
assert.ok(results.every(result => result.ok), "Some expedition scenarios failed");
