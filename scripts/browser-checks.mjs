const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright');
import assert from 'node:assert/strict';
import {writeFile,mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
const base=process.env.BASE_URL??'http://127.0.0.1:4174',key='zhiguang_108_khs_r1_save_v1';
const results=[],errors=[],requests=[];
await mkdir('.audit/screenshots',{recursive:true});
async function fresh(width=390,height=844){const context=await browser.newContext({viewport:{width,height}});const page=await context.newPage();page.setDefaultTimeout(7000);page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>requests.push(r.url()));await page.goto(base);return {context,page};}
async function start(page){await page.locator('[data-start]').click();await page.getByRole('button',{name:'了解，開始陪同試玩'}).click();await page.waitForFunction(()=>document.body.dataset.state==='playing');}
async function saved(page){await page.getByTestId('save-status').getByText('已保存',{exact:true}).waitFor();}
async function raw(page){await saved(page);return page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);}
async function correct(page,action='attack') {await page.getByRole('button',{name:action==='attack'?/進攻.*1/:/防護.*2/}).click();const s=await raw(page);const ids=['B','A','C','B','A'];await page.getByRole('button',{name:new RegExp('選項 '+ids[s.activeBattle.questionIndex%5]+'：')}).click();await page.waitForFunction(()=>document.body.dataset.state==='review');}
async function check(name,fn){try{await fn();results.push({name,ok:true});console.log('PASS',name);}catch(e){results.push({name,ok:false,error:String(e)});console.error('FAIL',name,e);}}
try{
await check('adult gate, modal inertness and focus containment',async()=>{const {context,page}=await fresh();await page.getByRole('button',{name:'教材版本與核對狀態',exact:true}).click();await page.getByRole('dialog').waitFor();await page.getByRole('dialog').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('body').getAttribute('data-state'),'title');for(let i=0;i<16;i++){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>!!document.activeElement.closest('dialog')),true);}await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});await page.locator('[data-start]').click();assert.equal(await page.getByRole('dialog').getByText('工程試玩，請成人陪同').count(),1);await context.close();});
await check('review remains, reload resumes accepted answer, latest preferences survive, duplicate continue once',async()=>{const {context,page}=await fresh();await start(page);await page.getByRole('button',{name:/需要提示/}).click();await correct(page);await page.waitForTimeout(900);assert.equal((await raw(page)).activeBattle.battle.turn,1);await page.getByRole('button',{name:'開啟音效',exact:true}).click();await page.getByRole('button',{name:'加大',exact:true}).click();const accepted=await raw(page);assert.equal(accepted.muted,false);assert.equal(accepted.fontScale,'lg');await page.reload();await page.locator('[data-start]').click();await page.getByRole('button',{name:'了解，開始陪同試玩'}).click();assert.equal(await page.locator('body').getAttribute('data-state'),'review');await page.getByTestId('continue-turn').evaluate(el=>{el.click();el.click();});const s=await raw(page);assert.equal(s.activeBattle.battle.turn,2);assert.equal(s.activeBattle.battle.firstTryCorrect,0);assert.equal(s.muted,false);assert.equal(s.fontScale,'lg');await page.screenshot({path:'.audit/screenshots/revised-mobile.png',fullPage:true});await context.close();});
await check('restart cancel preserves run and pause keyboard restores focus',async()=>{const {context,page}=await fresh();await start(page);const run=(await raw(page)).activeBattle.battle.runId;await page.getByRole('button',{name:'暫停試煉',exact:true}).click();await page.getByRole('dialog').waitFor();page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'重新開始本關',exact:true}).click();assert.equal((await raw(page)).activeBattle.battle.runId,run);await page.keyboard.press('p');await page.getByRole('dialog').waitFor({state:'hidden'});assert.equal(await page.getByRole('button',{name:'暫停試煉',exact:true}).evaluate(el=>el===document.activeElement),true);await context.close();});
await check('complete victory records one clear',async()=>{const {context,page}=await fresh();await start(page);for(const action of ['attack','defend','attack','attack']){await correct(page,action);await page.getByTestId('continue-turn').evaluate(el=>{el.click();el.click();});}await page.waitForFunction(()=>document.body.dataset.state==='gameover');const s=await raw(page);assert.equal(s.clearCount,1);assert.equal(s.bestTurns,4);assert.equal(s.activeBattle,null);await context.close();});
await check('corrupt and future saves are preserved; explicit archive recovery',async()=>{for(const bad of ['{broken',JSON.stringify({version:99})]){const {context,page}=await fresh();await page.evaluate(({key,bad})=>localStorage.setItem(key,bad),{key,bad});await page.reload();await page.getByRole('alert',{name:'存檔需要處理'}).waitFor();await page.getByRole('button',{name:'加大',exact:true}).click();assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),bad);await Promise.all([page.waitForEvent('load'),page.getByRole('button',{name:'備份原檔並開始新版',exact:true}).click()]);await page.waitForFunction(k=>{try{return JSON.parse(localStorage.getItem(k)).version===2;}catch{return false;}},key);assert.equal(await page.evaluate(bad=>Object.entries(localStorage).some(([k,v])=>k.includes('_archive_')&&v===bad),bad),true);await context.close();}});
await check('storage quota failure remains visible and never says saved',async()=>{const {context,page}=await fresh();await page.evaluate(()=>Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError');});await page.getByRole('button',{name:'加大',exact:true}).click();await page.getByRole('alert',{name:'存檔需要處理'}).waitFor();assert.match(await page.getByTestId('save-status').innerText(),/未保存/);await context.close();});
await check('two tabs never overwrite a newer save',async()=>{const {context,page}=await fresh();await start(page);const other=await context.newPage();await other.goto(base);await other.getByRole('button',{name:'加大',exact:true}).click();await saved(other);const before=await other.evaluate(k=>localStorage.getItem(k),key);await page.getByRole('alert',{name:'存檔需要處理'}).waitFor();await page.getByRole('button',{name:'標準',exact:true}).click();await page.waitForTimeout(100);assert.equal(await other.evaluate(k=>localStorage.getItem(k),key),before);await context.close();});
await check('mobile/tablet/desktop large type no horizontal overflow, 44px controls, scrollable dialogs',async()=>{for(const [width,height] of [[360,640],[390,844],[768,1024],[1280,800]]){const {context,page}=await fresh(width,height);await start(page);await page.getByRole('button',{name:'加大',exact:true}).click();await saved(page);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'overflow '+width);const cells=await page.getByRole('button',{name:/第.*格（剩餘魔力）/}).evaluateAll(els=>els.map(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height})));assert.ok(cells.every(r=>r.w>=44&&r.h>=44),'small grid '+width+' '+JSON.stringify(cells));await page.getByRole('button',{name:'暫停試煉',exact:true}).click();await page.getByRole('dialog').waitFor();assert.equal(await page.getByRole('dialog').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight&&el.getBoundingClientRect().top>=0),true);await page.getByRole('button',{name:'繼續試煉（Esc / P）',exact:true}).click();await page.screenshot({path:'.audit/screenshots/layout-'+width+'.png',fullPage:true});await context.close();}});
await check('200% text scaling reflows and pause remains usable',async()=>{const {context,page}=await fresh(640,480);await start(page);await page.evaluate(()=>document.documentElement.style.fontSize='36px');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.getByRole('button',{name:'暫停試煉',exact:true}).click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'繼續試煉（Esc / P）',exact:true}).click();await page.screenshot({path:'.audit/screenshots/text-200-percent.png',fullPage:true});await context.close();});
await check('curriculum preserves 8 books and 70 rows; all semester and subject filters agree',async()=>{
  const {context,page}=await fresh(1440,900);
  await page.getByRole('button',{name:'加大',exact:true}).click();await saved(page);
  const before=await page.evaluate(k=>localStorage.getItem(k),key);
  await page.getByRole('button',{name:'教材版本與核對狀態',exact:true}).click();
  const d=page.getByRole('dialog');await d.waitFor();
  assert.equal(await d.locator('article').count(),8);
  assert.equal(await d.locator('[data-testid^="curriculum-unit-"]').count(),70);
  assert.match(await d.innerText(),/已開放正式單元 0 筆/);
  const links=d.getByRole('link');assert.equal(await links.count(),9);
  for(const link of await links.all()){
    assert.match(await link.getAttribute('href'),/^https:\/\//);
    assert.equal(await link.getAttribute('target'),'_blank');
    assert.match(await link.getAttribute('rel'),/noopener/);
  }
  for(const term of [/四上・優先開發/,/四下・僅建立索引/]){
    await d.getByRole('button',{name:term}).click();
    for(const [subject,count]of [['國語',14],['數學',10],['英語',7],['自然',4]]){
      await d.getByRole('button',{name:subject,exact:true}).click();
      assert.equal(await d.locator('article').count(),1);
      assert.equal(await d.locator('[data-testid^="curriculum-unit-"]').count(),count);
      await d.getByRole('button',{name:'收合清單',exact:true}).click();
      assert.equal(await d.locator('[data-testid^="curriculum-unit-"]').count(),0);
      await d.getByRole('button',{name:new RegExp('^展開 '+count+' 筆$')}).click();
      assert.equal(await d.locator('[data-testid^="curriculum-unit-"]').count(),count);
    }
  }
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),before,'curriculum view must not rewrite progress');
  await page.getByRole('button',{name:'年級與單元地圖',exact:true}).click();
  for(const subject of ['國語','英語','自然']){
    await page.getByRole('tab',{name:new RegExp(subject)}).click();
    assert.equal(await page.getByRole('button',{name:/開始.*試煉/}).count(),0);
  }
  await context.close();
});
await check('curriculum filters remain clickable at 320px and 200% text; dialog has no horizontal overflow',async()=>{
  for(const [width,height,scale]of [[320,568,1],[390,844,1],[640,480,2]]){
    const {context,page}=await fresh(width,height);
    if(scale===2)await page.evaluate(()=>document.documentElement.style.fontSize='36px');
    const opener=page.getByRole('button',{name:'教材版本與核對狀態',exact:true});await opener.click();
    const d=page.getByRole('dialog');await d.waitFor();
    assert.equal(await d.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'dialog overflow '+width+' scale '+scale);
    await d.getByRole('button',{name:/四上・優先開發/}).click();
    await d.getByRole('button',{name:'數學',exact:true}).click();
    assert.equal(await d.locator('[data-testid^="curriculum-unit-"]').count(),10);
    await d.getByRole('button',{name:/四下・僅建立索引/}).click();
    assert.equal(await d.getByText('等值分數',{exact:true}).count(),1);
    for(let i=0;i<30;i++){
      await page.keyboard.press(i%3===0?'Shift+Tab':'Tab');
      assert.equal(await page.evaluate(()=>!!document.activeElement.closest('dialog')),true);
    }
    await page.screenshot({path:'.audit/screenshots/curriculum-'+width+'-scale-'+scale+'.png',fullPage:true});
    await page.keyboard.press('Escape');await d.waitFor({state:'hidden'});
    assert.equal(await opener.evaluate(el=>el===document.activeElement),true);
    await context.close();
  }
});
assert.equal(errors.length,0,errors.join('; '));assert.equal(requests.some(u=>!u.startsWith(base)),false,'external request');
}finally{await browser.close();await writeFile('.audit/browser-results.json',JSON.stringify({results,pageErrors:errors,externalRequests:requests.filter(u=>!u.startsWith(base))},null,2));}
if(results.some(r=>!r.ok))process.exitCode=1;
