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
const portrait = { width: 390, height: 844 };
const landscape = { width: 844, height: 390 };
const divisionKey = "zhiguang_108_divide_preview_v1";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const board = page => page.getByRole("region", { name: "直式算式" });
const input = (page, name = "你的答案") => page.getByRole("textbox", { name, exact: true });
const readDivision = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), divisionKey);

async function run(name, check, viewport = portrait) {
  const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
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

async function start(page, route) {
  await page.goto(preview + route);
  await button(page, "開始練習").click();
  await board(page).waitFor();
}

async function confirmReview(page) {
  await button(page, "看完解析，繼續").click();
}

async function checkWidth(page) {
  const layout = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  assert.ok(layout.width <= layout.viewport + 1, JSON.stringify(layout));
}

try {
  await mkdir(".audit/screenshots", { recursive: true });
  await run("division opens only in preview and persists quotient, remainder, and optional written support", async page => {
    await page.goto(normal + "/divide-preview");
    await page.locator("[data-start]").waitFor();
    assert.equal(await page.getByRole("heading", { name: "星庫整數除法", exact: true }).count(), 0);
    await page.goto(preview + "/unit-lab");
    await page.getByRole("link", { name: /星庫整數除法/ }).click();
    await button(page, "開始練習").click();

    const quotient = input(page, "商");
    const remainder = input(page, "餘數");
    async function answer(q, r) {
      await quotient.fill(q);
      await remainder.fill(r);
      await button(page, "送出答案").click();
      await button(page, "看完解析，繼續").waitFor();
    }
    await quotient.fill("３２");
    await button(page, "送出答案").click();
    await page.getByText(/請分別輸入商和餘數/).waitFor();
    assert.equal((await readDivision(page)).records[0].firstAnswer, null);
    await remainder.fill("０");
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).draft === "３２:０", divisionKey);
    await page.reload();
    await button(page, "繼續練習").click();
    assert.equal(await quotient.inputValue(), "３２");
    assert.equal(await remainder.inputValue(), "０");
    await button(page, "送出答案").click();
    await confirmReview(page);
    await answer("23", "23");
    await confirmReview(page);
    await answer("20", "0");
    await confirmReview(page);
    await button(page, "顯示直式（輔助）").waitFor();
    assert.equal(await board(page).count(), 0);
    await button(page, "顯示直式（輔助）").click();
    await board(page).waitFor();
    assert.equal((await readDivision(page)).records[3].writtenCalculationShown, true);
    await button(page, "放大直式").click();
    await page.reload();
    await button(page, "繼續練習").click();
    await board(page).waitFor();
    await answer("26", "13");
    await confirmReview(page);
    await quotient.waitFor();
    assert.equal(await board(page).count(), 0);
    await answer("39", "0");
    await confirmReview(page);
    await page.getByRole("heading", { name: "本次練習完成", exact: true }).waitFor();
    assert.match(await page.getByText("用直式輔助後完成").locator("..").textContent(), /1 題/);
    assert.match(await page.getByText("新題無輔助首答正確").locator("..").textContent(), /1／2/);
  });

  await run("all four operations enlarge and retain answers when rotated to landscape", async page => {
    const equation = board(page).locator(".written-equation");
    const getFont = () => equation.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
    async function checkZoom(draftBox, operation) {
      const size = await getFont();
      await button(page, "放大直式").click();
      assert.ok(await getFont() > size, "expected larger equation for " + operation);
      await checkWidth(page);
      await draftBox.fill("12");
      await page.screenshot({ path: ".audit/screenshots/written-" + operation + "-portrait.png", fullPage: true });
      await page.setViewportSize(landscape);
      const left = await board(page).boundingBox();
      const right = await draftBox.boundingBox();
      assert.ok(right.x >= left.x + left.width, "expected side-by-side controls for " + operation);
      assert.equal(await draftBox.inputValue(), "12");
      await page.evaluate(() => window.scrollTo(0, 0));
      const submit = await button(page, "送出答案").boundingBox();
      assert.ok(submit.y + submit.height <= landscape.height, "expected submit in the landscape viewport for " + operation);
      await checkWidth(page);
      await page.screenshot({ path: ".audit/screenshots/written-" + operation + "-landscape.png", fullPage: true });
      await button(page, "縮小直式").click();
      await page.setViewportSize(portrait);
      await checkWidth(page);
    }

    await start(page, "/calculate-preview");
    assert.equal(await board(page).locator(".stacked-written-sign").textContent(), "＋");
    await checkZoom(input(page), "addition");
    await input(page).fill("9002230");
    await button(page, "送出答案").click();
    await confirmReview(page);
    await board(page).getByText("－", { exact: true }).waitFor();
    await checkZoom(input(page), "subtraction");

    await start(page, "/multiply-preview");
    assert.equal(await board(page).locator(".stacked-written-sign").textContent(), "×");
    await checkZoom(input(page), "multiplication");

    await start(page, "/divide-preview");
    assert.equal(await board(page).locator(".division-written-dividend").textContent(), "384");
    await checkZoom(input(page, "商"), "division");
  });

  await run("enlarged long division still allows keyboard entry at 320px and 200% text", async page => {
    await start(page, "/divide-preview");
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    await button(page, "放大直式").press("Enter");
    await button(page, "縮小直式").waitFor();
    await input(page, "商").fill("32");
    await input(page, "餘數").fill("0");
    await checkWidth(page);
    await input(page, "餘數").press("Enter");
    await button(page, "看完解析，繼續").waitFor();
  }, { width: 320, height: 740 });
} finally {
  await browser.close();
}

await writeFile(".audit/mobile-calculation-browser-results.json",
  JSON.stringify({ results, pageErrors, externalRequests }, null, 2) + "\n");
assert.deepEqual(pageErrors, [], "page errors");
assert.deepEqual(externalRequests, [], "external requests");
assert.ok(results.every(result => result.ok), "mobile calculation failures");
