import React from "react";
import { Activity, ArrowUpRight, Inbox, MessageCircle, ChartNoAxesCombined, Clock3 } from "lucide-react";
import { quotaPresentation } from "../../core/quota.mjs";
import { currentLanguage, localeTag, t } from "../i18n/locale.js";
import RawText from "../i18n/RawText.jsx";

export default function Overview({state, now, today, navigate, onOpen}) {
  const recent = state.work?.recent || [];
  const pending = recent.filter(row => row.attention);
  const quota = quotaPresentation(state.quota, "both", now, currentLanguage(), state.codexConnection);
  const days = [...(state.usage.report?.days || [])].sort((a,b)=>a.date.localeCompare(b.date)).slice(-7);
  const peak = Math.max(1,...days.map(day=>day.tokens));
  const activity = state.activity;
  const metrics = [
    [Activity,"运行中", ["idle","completed","stopped","running"].includes(activity?.status) ? activity.activeCount : "—","sessions"],
    [Inbox,"待处理",pending.length,"sessions"],
    [MessageCircle,"未读回复",recent.filter(row=>row.unread).length,"sessions"],
    [ChartNoAxesCombined,"今日 Token",today ? Intl.NumberFormat(localeTag(),{notation:"compact"}).format(today.tokens) : "—","usage"],
  ];
  return <div className="overview">
    <div className="metrics">{metrics.map(([Icon,label,value,page])=>
      <button key={label} onClick={()=>navigate(page)}><span><Icon size={17}/>{label}</span><b>{value}</b></button>
    )}</div>
    <div className="overview-grid">
      <section className="surface">
        <header><h3>最近活动</h3><button onClick={()=>navigate("manager")}>会话管理 <ArrowUpRight size={14}/></button></header>
        {!recent.length && <div className="no-activity"><Clock3 size={28}/><strong>暂无会话活动</strong>
          <p>{state.settings.activityEnabled?"这里会显示开启联动后的新活动。":"会话联动已关闭"}</p>
          <button onClick={()=>navigate("sessions")}>会话与提醒</button></div>}
        {[...pending,...recent.filter(row=>!row.attention).slice(0,6)].map(row=>
          <button key={row.threadId} className="recent-row" onClick={()=>onOpen(row.threadId)}>
            <span className={row.attention?"waiting":row.unread?"new":""}>{row.attention ? (row.attention.kind==="approval"?"等你审批":"等你回答") : row.unread?"新回复":({running:"运行中",completed:"回复结束",stopped:"已停止"})[row.kind]||"状态未知"}</span>
            <strong><RawText>{row.title||row.bookmark||t("未命名会话")}</RawText></strong>
            <time>{new Date(row.at).toLocaleString(localeTag(),{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})}</time>
          </button>)}
      </section>
      <div className="insights">
        <section className="surface">
          <header><h3>订阅额度快照</h3><button onClick={()=>navigate("codex")}>切换连接 <ArrowUpRight size={14}/></button></header>
          {quota.kind==="quota" && Object.values(quota.values).map(item=><div className="meter" key={item.label}>
            {t(item.detail)}<div>{["current","stale"].includes(item.status)&&<i style={{width:item.percent+"%"}}/>}</div>
          </div>)}
          <small>{t(quota.source)}</small>
        </section>
        <section className="surface">
          <header><h3>Token 趋势</h3><button onClick={()=>navigate("usage")}>查看用量 <ArrowUpRight size={14}/></button></header>
          {days.some(day=>day.tokens>0) ? <div className="bars">{days.map(day=><div key={day.date} title={day.date+" · "+day.tokens+" tokens"}>
            <i style={{height:day.tokens/peak*75}}/><small>{day.date.slice(5)}</small>
          </div>)}</div>:<p>尚无本地用量记录，使用后刷新查看。</p>}
          {state.usage.report && (!state.usage.report.fresh || !state.usage.report.complete) && <small>用量记录可能不完整或已过期</small>}
        </section>
      </div>
    </div>
  </div>;
}
