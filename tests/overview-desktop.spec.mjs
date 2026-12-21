import {test,expect,_electron as electron} from '@playwright/test';
import {mkdtemp,mkdir,rm,writeFile,appendFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test('assistant works without a desktop pet',async({},info)=>{
  const root=await mkdtemp(path.join(os.tmpdir(),'paw-overview-'));
  const codex=path.join(root,'codex');
  const log=path.join(codex,'sessions','test.jsonl');
  await mkdir(path.dirname(log),{recursive:true});
  await writeFile(log,JSON.stringify({type:'session_meta',payload:{id:'01a0f1ea-4534-7651-b950-045a233fe631'}})+'\n');
  const event=type=>JSON.stringify({type:'event_msg',timestamp:new Date().toISOString(),payload:{type,turn_id:'overview'}})+'\n';
  const app=await electron.launch({args:['.'],env:{...process.env,PAWPRINT_TEST_MODE:'1',PAWPRINT_TEST_DATA:path.join(root,'profile'),PAWPRINT_TEST_CODEX_HOME:codex}});
  try {
    const page=await app.firstWindow();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await expect(page.locator('.metrics button')).toHaveCount(4,{timeout:8000});
    expect((await page.evaluate(()=>window.pawprint.getState())).data.settings.floating).toBe(false);
    const counts=page.locator('.metrics b');
    await expect(counts.first()).toHaveText('0');
    await appendFile(log,event('task_started'));
    await expect(counts.first()).toHaveText('1');
    await appendFile(log,event('task_complete'));
    await expect(counts.nth(2)).toHaveText('1');
    await expect(page.locator('.recent-row')).toHaveCount(1);
    expect(app.windows().some(w=>w.url().endsWith('#floating'))).toBe(false);
    await page.evaluate(()=>window.pawprint.command({type:"language",value:"zh"}));
    await expect(page.locator("main h1")).toHaveText("工作台");
    await page.screenshot({path:info.outputPath('overview.png')});
    await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('#dashboard')).setSize(1030,730));
    for(const item of await page.locator('.nav-group button').all()){
      await item.click();
      await expect(page.locator('main h1')).toHaveText(await item.innerText());
      expect(await page.locator('.workspace').evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(1);
    }
    await page.locator('.pet-group').click();
    await page.locator('.pet-links button').first().click();
    await expect(page.locator('.wallet-pill')).toBeVisible();
    await page.locator('.nav-group button').first().click();
    await expect(page.locator('.overview')).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await app.close();
    await rm(root,{recursive:true,force:true});
  }
});
