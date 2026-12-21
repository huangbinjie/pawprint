import {contextNotice,noticeStyles} from '../../core/context-alerts.mjs';
import React, {useState} from "react";
import {currentLanguage, localeTag} from "../i18n/locale.js";
import RawText from "../i18n/RawText.jsx";

export default function ContextSettings({state, command, working, navigate}) {
  const en = currentLanguage() === "en";
  const [values,setValues] = useState(()=>Object.fromEntries(
    Object.entries(state.settings.providerContextLimits || {}).map(([id,n])=>[id,String(n)])
  ));
  const providers = Object.entries(state.contextProviders);
  const recent = state.contextUsage;
  const [style,setStyle]=useState(state.settings.contextNoticeStyle || 'bold');
  const example=recent.find(r=>r.over) || {input:268500,limit:250000};
  const preview=contextNotice(example,currentLanguage(),style);
  const labels=en?{bold:'Bold',compact:'Compact',quote:'Quote'}:{bold:'醒目',compact:'精简',quote:'引用'};
  return <div className="codex-stack">
    <form className="card context-settings" onSubmit={e=>{
      e.preventDefault();
      const rules = providers.map(([providerId])=>({providerId,value:values[providerId] || ""}));
      void command({type:"context-limits",rows:rules,style},en?"Alert settings saved":"提醒设置已保存");
    }}>
      <h3>{en?"Input token thresholds":"输入 Token 阈值"}</h3>
      <p>{en?"After input exceeds the limit, Pawprint shows one note in this chat at the end of the next successful streamed answer. It resets when usage drops back.":"输入超限后，Pawprint 会在该会话下一条成功的流式最终回复末尾显示提醒。回落后再次超出才会重新提醒，不中断请求。"}</p>
      {!state.settings.activityEnabled && <button type="button" className="text-button" onClick={()=>navigate("sessions")}>{en?"Enable session feedback to monitor usage":"请先开启会话联动"}</button>}
      {state.settings.workDnd && <p>{en?"Do Not Disturb is on. Chat and system notifications are muted.":"勿扰已开启，聊天提醒和系统通知已暂停。"}</p>}
      <p>{en?"Blank means off. Only the provider used for this turn counts. Unknown routes never trigger alerts.":"留空即关闭。只按本轮实际使用的连接提醒，无法确认连接时不提醒。250k 表示 250,000 个 Token。"}</p>
      {providers.map(([id,name])=><label className="context-rule" key={id}>
        <RawText>{name}</RawText>
        <input placeholder={en?"Off":"关闭"} value={values[id] ?? ""}
          onChange={e=>setValues({...values,[id]:e.target.value})}/>
      </label>)}
      <h3>{en?'Chat notice style':'聊天提醒样式'}</h3>
      <div className="notice-styles">{noticeStyles.map(id=><button type="button" key={id}
        aria-pressed={style===id} onClick={()=>setStyle(id)}>{labels[id]}</button>)}</div>
      <small>{en?'Preview · Removed before sending chat history through Pawprint':'预览 · 代理转发聊天历史时自动移除这段提示'}</small>
      <div className={`notice-preview ${style}`} translate="no">
        {style==='bold'?<><strong>{preview.split('**')[1]}</strong><br/>{preview.split('**')[2].trim()}</>:preview.replace(/^> ?/gm,'')}
      </div>
      <div className="context-actions">
        <button className="button primary" disabled={working}>{en?"Save settings":"保存设置"}</button>
      </div>
    </form>
    <section className="card context-settings">
      <h3>{en?"Latest input per chat":"各会话最近一次输入"}</h3>
      {!recent.length && <p>{en?"Waiting for new local usage records.":"等待本机新增用量记录。"}</p>}
      {recent.map(row=><div key={row.threadId} className="context-reading">
        <section><RawText>{state.work.recent.find(r=>r.threadId===row.threadId)?.title || row.threadId.slice(0,8)}</RawText>
          <small translate="no">{state.contextProviders[row.providerId] || (en?"Unknown provider":"未知连接")} · {row.model || "—"} · {new Date(row.at).toLocaleTimeString(localeTag())}</small></section>
        <strong className={row.over?"over-limit":""}>{row.input.toLocaleString()} / {row.limit?.toLocaleString() || "—"}</strong>
      </div>)}
    </section>
  </div>;
}
