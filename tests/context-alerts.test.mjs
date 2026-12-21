import test from 'node:test';
import assert from 'node:assert/strict';
import {contextLimits,ContextUsage,noticeStyles,contextNotice,stripContextNotice} from '../core/context-alerts.mjs';
import {initialState,transition} from '../core/game.mjs';
import {validateState} from '../core/store.mjs';

const company='pawprint_'+'1'.repeat(32);
test('provider thresholds support K and M and blank means disabled',()=>{
  const now=Date.now(),state=initialState(now);
  const rows=[{providerId:company,value:'250k'},{providerId:'openai',value:'1.5M'}];
  const saved=transition(state,{type:'context-limits',rows},{now});
  validateState(saved);
  assert.deepEqual(saved.settings.providerContextLimits,{[company]:250000,openai:1500000});
  rows[1].value='';
  assert.deepEqual(transition(saved,{type:'context-limits',rows},{now}).settings.providerContextLimits,{[company]:250000});
  for(const value of ['0','-1','1.1','5MB','1e9'])assert.throws(()=>contextLimits([{providerId:company,value}]));
  assert.throws(()=>contextLimits([{providerId:'*',value:'250k'}]));
});

test('same model on different providers never shares warnings, including after a route change',()=>{
  const usage=new ContextUsage(),limits={[company]:250000};
  const observe=(input,providerId,model='gpt-6.2-sol',threadId='a')=>usage.observe({input,model,providerId,threadId},limits);
  assert.equal(observe(250000,company),undefined);
  assert.equal(observe(250001,company).input,250001);
  assert.equal(observe(260000,company,'gpt-6.3-astra'),undefined);
  assert.equal(observe(260000,company,'gpt-6.2-sol','b').threadId,'b');
  assert.equal(observe(240000,company),undefined);
  assert.equal(observe(251000,company).limit,250000);
  for(const id of ['openai',undefined,'pawprint_'+'2'.repeat(32)]){
    assert.equal(observe(500000,id),undefined);
    assert.equal(observe(500000,id,'gpt-6.3-astra'),undefined);
    assert.equal(usage.recent.get('a').over,false);
  }
  assert.equal(observe(260000,company).providerId,company);
});

test('chat commentary belongs to the exact thread and provider and re-arms only after usage drops',()=>{
  const usage=new ContextUsage();
  const observe=input=>usage.observe({threadId:'one',providerId:company,input},{[company]:250000});
  observe(270000);observe(312672);
  assert.equal(usage.takeChatNotice('other',company,'zh'),undefined);
  assert.equal(usage.takeChatNotice('one','openai','zh'),undefined);
  assert.match(usage.takeChatNotice('one',company,'zh'),/312,672 > 250,000/);
  observe(320000);
  assert.equal(usage.takeChatNotice('one',company,'zh'),undefined);
  observe(10000);observe(300000);
  assert.match(usage.takeChatNotice('one',company,'en'),/Context warning/);
  observe(1);observe(350000);observe(1);
  assert.equal(usage.takeChatNotice('one',company,'zh'),undefined);
});

test('all footer styles round-trip exactly in both languages and leave other text intact',()=>{
  const text='原文\n\n---\n\nExample';
  for (const style of noticeStyles) for(const locale of ['zh','en']){
    const footer=contextNotice({input:300200,limit:250000},locale,style);
    const message=text+'\n\n---\n\n'+footer;
    assert.equal(stripContextNotice(message),text);
    assert.equal(stripContextNotice(message+' (example)'),message+' (example)');
    assert.equal(stripContextNotice(footer),footer);
  }
});
