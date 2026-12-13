import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH });
const normal = process.env.BASE_URL ?? "http://127.0.0.1:4174";
const preview = process.env.UNIT_PREVIEW_ORIGIN ?? "http://127.0.0.1:4176";
const allowed = new Set([new URL(normal).origin, new URL(preview).origin]);
const results = [];
const pageErrors = [];
const externalRequests = [];
const art = /(?:academy-islands-|glyph-fairy|tally-spirit|echo-firefly|droplet-spirit|clockwork-guardian|star-archive-hero|night-station|cloud-harbor|rescue-storm).*\.webp$/;
const portrait = { width: 390, height: 844 };
const landscape = { width: 844, height: 390 };

function button(page, name) {
  return page.getByRole("button", { name, exact: true });
}

async function loaded(locator) {
  await locator.waitFor({ state: "visible" });
  await locator.evaluate(img => img.decode());
  assert.ok(await locator.evaluate(img => img.naturalWidth > 0));
}

async function fitWidth(page) {
  const { actual, viewport } = await page.evaluate(() => ({
    actual: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  assert.ok(actual <= viewport + 1, `layout ${actual} wider than ${viewport}`);
}

async function run(name, check, viewport = portrait) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on("pageerror", error => pageErrors.push(error.message));
    page.on("request", request => {
      if (!allowed.has(new URL(request.url()).origin)) externalRequests.push(request.url());
    });
    await check(page);
    results.push({ name, ok: true });
    console.log("PASS", name);
  } catch (error) {
    results.push({ name, ok: false, error: String(error) });
    console.error("FAIL", name, error);
  } finally {
    await context.close();
  }
}

try {
  await mkdir(".audit/screenshots", { recursive: true });
  await run("the main build renders the user's floating islands, explorer, and clockwork guard", async page => {
    await page.goto(normal);
    const hero = page.getByTestId("academy-panorama");
    await loaded(page.locator('[data-academy-actor="explorer"] img'));
    await loaded(hero.locator("img").first());
    assert.match(await hero.locator("img").first().evaluate(img => img.currentSrc), /academy-islands-mobile-/);
    await page.locator("[data-start]").click();
    await button(page, "了解，開始陪同試玩").click();
    await loaded(page.locator('[data-academy-actor="sentinel"] img'));
    await loaded(page.locator('[data-academy-actor="explorer"] img'));
    await page.getByTestId("enemy-intent").waitFor();
    await fitWidth(page);
    await page.screenshot({ path: ".audit/screenshots/academy-art-battle.png", fullPage: true });
  }, { width: 320, height: 844 });

  await run("the illustrated menu jumps to a subject and all four companions appear during practice", async page => {
    await page.goto(preview + "/unit-lab");
    const dock = page.getByRole("navigation", { name: "依科目選關" });
    const cover = page.getByRole("link", { name: "登上追光夜車", exact: true });
    await loaded(cover.locator("img").first());
    for (const actor of ["math", "reading", "listening", "science"]) {
      await loaded(dock.locator(`[data-academy-actor="${actor}"] img`));
    }
    await page.screenshot({ path: ".audit/screenshots/academy-art-lab-portrait.png" });
    await dock.getByRole("link", { name: /國語/ }).press("Enter");
    assert.equal(new URL(page.url()).hash, "#subject-reading");
    await page.getByRole("link", { name: /故事線索/ }).click();
    await loaded(page.locator('[data-academy-actor="reading"] img'));
    await page.getByRole("radio", { name: "她怕豆苗被大雨打壞。" }).check();
    await button(page, "確認答案").click();
    await page.getByRole("heading", { name: "答對了" }).waitFor();
    await loaded(page.locator('[data-academy-actor="reading"] img'));
    for (const subject of ["listening", "science"]) {
      await page.goto(preview + "/unit-lab?subject=" + subject);
      await loaded(page.locator(`[data-academy-actor="${subject}"] img`));
    }
    await page.goto(preview + "/divide-preview");
    await button(page, "開始練習").click();
    await loaded(page.locator('[data-academy-actor="math"] img'));
    await page.setViewportSize(landscape);
    await loaded(page.locator('[data-academy-actor="math"] img'));
    await button(page, "放大直式").click();
    await page.getByRole("textbox", { name: "商", exact: true }).fill("32");
    await fitWidth(page);
    await page.screenshot({ path: ".audit/screenshots/academy-art-lesson-landscape.png", fullPage: true });
  });

  await run("failed art requests leave the subject navigation and an entire exercise usable", async page => {
    await page.route(art, route => route.abort());
    await page.goto(preview + "/unit-lab");
    const night = page.getByRole("link", { name: "登上追光夜車", exact: true });
    await night.locator("img[hidden]").waitFor({ state: "attached" });
    assert.ok(await night.isVisible());
    const dock = page.getByRole("navigation", { name: "依科目選關" });
    await page.waitForFunction(() =>
      document.querySelectorAll('nav[aria-label="依科目選關"] [data-art-fallback]').length === 4);
    assert.equal(await dock.locator("[data-art-fallback]").count(), 4);
    await dock.getByRole("link", { name: /自然/ }).click();
    await page.getByRole("link", { name: /找出公平的比較/ }).click();
    await page.locator('[data-academy-actor="science"] [data-art-fallback]').waitFor();
    await page.getByRole("radio", { name: "甲和乙", exact: true }).check();
    await button(page, "確認答案").click();
    await button(page, "下一步").click();
    await page.getByRole("radio", { name: /每日|每天澆水 20 毫升/ }).check();
    await button(page, "確認答案").click();
    await button(page, "看練習結果").click();
    await page.getByRole("heading", { name: "本次練習完成" }).waitFor();
  });

  await run("illustrated navigation stays in bounds at 320px and 200% text", async page => {
    await page.goto(preview + "/unit-lab");
    await loaded(page.getByRole("navigation", { name: "依科目選關" }).locator("img").first());
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await fitWidth(page);
    await page.getByRole("link", { name: /星庫整數除法/ }).click();
    await button(page, "開始練習").click();
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await button(page, "放大直式").click();
    await fitWidth(page);
  }, { width: 320, height: 740 });
} finally {
  await browser.close();
}

await writeFile(".audit/academy-art-browser-results.json", JSON.stringify({ results, pageErrors, externalRequests }, null, 2) + "\n");
assert.deepEqual(pageErrors, [], "page errors");
assert.deepEqual(externalRequests, [], "external requests");
assert.ok(results.every(result => result.ok), "academy art browser failures");
