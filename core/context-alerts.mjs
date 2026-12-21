export function contextLimits(rows) {
  const limits = new Map();
  for (const {providerId, value} of rows) {
    if (!value.trim()) continue;
    const match = /^(\d+(?:\.\d+)?)\s*([km]?)$/i.exec(value.trim());
    const tokens = match && Number(match[1]) * ({k:1000,m:1000000}[match[2].toLowerCase()] || 1);
    if (!/^(openai|pawprint_[a-f0-9]{32})$/.test(providerId) || limits.has(providerId) || !Number.isSafeInteger(tokens) || tokens <= 0)
      throw new Error('请为每个连接填写正整数阈值，例如 250k。');
    limits.set(providerId, tokens);
  }
  return Object.fromEntries(limits);
}

// Keep only the latest local measurement per chat. A smaller request after
// compaction re-arms the notification without affecting inference or retries.
export class ContextUsage {
  recent = new Map();
  observe({threadId, providerId, model, input, at}, limits = {}) {
    const limit = providerId ? limits[providerId] : undefined;
    const previous = this.recent.get(threadId);
    const over = input > limit;
    const crossed = over && (!previous?.over || previous.providerId !== providerId || previous.limit !== limit);
    const row = {threadId,providerId,model,input,at,limit,over,chatPending:over && (crossed || previous.chatPending)};
    this.recent.delete(threadId);
    this.recent.set(threadId,row);
    if (this.recent.size > 64) this.recent.delete(this.recent.keys().next().value);
    if (crossed) return row;
  }
  takeChatNotice(threadId,providerId,language,style) {
    const row=this.recent.get(threadId);
    if (!row?.chatPending || row.providerId!==providerId) return;
    row.chatPending=false;
    return contextNotice(row,language,style);
  }
}

export const noticeStyles=['bold','compact','quote'];

export function contextNotice({input,limit},language,style='bold') {
  const counts=input.toLocaleString('en-US')+' > '+limit.toLocaleString('en-US');
  const title=language==='en'?'Pawprint · Context warning':'Pawprint · 上下文提醒';
  if (style==='compact') return '⚠️ '+title+' · '+counts+' Tokens';
  const detail=language==='en'
    ? 'Input: '+counts+' tokens. Consider compacting this chat.'
    : '输入 '+counts+' Token，建议压缩上下文或新建会话。';
  return style==='quote' ? '> ⚠️ '+title+'\n>\n> '+detail : '**⚠️ '+title+'**  \n'+detail;
}

// Match the complete generated footer, including older styles after a setting change.
export function stripContextNotice(text) {
  const start=text.lastIndexOf('\n\n---\n\n');
  if(start<0) return text;
  const footer=text.slice(start+7);
  const match=footer.match(/Pawprint · (上下文提醒|Context warning).*?([\d,]+) > ([\d,]+)/s);
  if(!match) return text;
  const counts={input:Number(match[2].replaceAll(',','')),limit:Number(match[3].replaceAll(',',''))};
  const language=match[1]==='Context warning'?'en':'zh';
  return noticeStyles.some(style=>contextNotice(counts,language,style)===footer) ? text.slice(0,start) : text;
}
