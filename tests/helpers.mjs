import { expect } from "@playwright/test";
export async function openHome(app, section = "home") {
  const isHome = w => /#(dashboard|companion|wallet|manager|sessions|retry|advanced|skins|home|usage|collection|breed|settings|genes|garden|nearby|talents|work|play|codex)$/.test(w.url());
  const owner = () => app.windows().find(isHome) || app.windows().find(w=>w.url().endsWith('#floating'));
  await expect.poll(()=>Boolean(owner())).toBe(true);
  const first=owner();
  await first.waitForFunction(() => window.pawprint);
  await first.evaluate(section => window.pawprint.showHome(section), section);
  await expect.poll(()=>app.windows().some(isHome)).toBe(true);
  const home=app.windows().find(isHome);
  await home.waitForFunction(() => window.pawprint);
  return home;
}

export async function revealPetControls(app){
  const floating=app.windows().find(w=>w.url().endsWith('#floating'));
  await floating.locator('.float-cat-button').hover();
  await expect.poll(async()=>(await floating.evaluate(()=>window.pawprint.getState())).data.controlsRevealed).toBe(true);
}
export async function petControls(app,{reveal=true}={}){
  await expect.poll(()=>app.windows().some(w=>w.url().endsWith('#petcontrols'))).toBe(true);
  const page=app.windows().find(w=>w.url().endsWith('#petcontrols'));
  await expect(page.locator('.pet-control-dock')).toBeVisible();if(reveal)await revealPetControls(app);return page;
}

export async function openCodex(app,section='connections'){
 const home=await openHome(app,'codex');
 const labels={connections:/^(连接与 Provider|Connections & providers)$/,sessions:/^(会话与提醒|Chats & reminders)$/,usage:/^(用量与额度|Usage & limits)$/,advanced:/^(高级设置|Advanced settings)$/};
 await home.locator('.assistant-nav').getByRole('button',{name:labels[section]}).click();return home;
}

export async function openWorkPanelFromMenu(app) {
  await app.evaluate(({Menu})=>{
    if(globalThis.workMenuCaptureInstalled)return;
    globalThis.workMenuCaptureInstalled=true;
    const original=Menu.buildFromTemplate.bind(Menu);
    Menu.buildFromTemplate=items=>{const menu=original(items);if(items.some(i=>['工作会话与便签','Work chats & bookmarks'].includes(i.label)))globalThis.workTestNativeMenu=menu;return menu;};
  });
  const floating=app.windows().find(w=>w.url().endsWith('#floating'));
  await floating.evaluate(()=>window.pawprint.showMenu());
  await app.evaluate(()=>{const m=globalThis.workTestNativeMenu;if(!m)throw Error('Work menu not built');m.closePopup();m.items.find(i=>['工作会话与便签','Work chats & bookmarks'].includes(i.label)).click();});
  await expect.poll(()=>app.windows().some(w=>w.url().endsWith('#workmini'))).toBe(true);
  return app.windows().find(w=>w.url().endsWith('#workmini'));
}
