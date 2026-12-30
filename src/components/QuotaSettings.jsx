import React from "react";
import { quotaPresentation } from "../../core/quota.mjs";
import { currentLanguage } from "../i18n/locale.js";
export default function QuotaSettings({ state, now, working, onCommand, onRefresh, onRecover }) {
  const enabled = state.settings.quotaEnabled === true;
  const canRefresh = enabled || state.settings.quotaGuardEnabled;
  const window = state.settings.quotaWindow || "weekly";
  const view = quotaPresentation(state.quota, window, now, currentLanguage(),state.codexConnection);
  return <section className="card settings-card">
    <h3>菜单栏额度</h3>
    <div className="setting-row"><div><strong>菜单栏图标不见了？</strong>
      <p>{state.platform === "win32" ? "在 Windows 任务栏的隐藏图标中查找 Pawprint。额度显示在托盘菜单和悬停提示中，双击图标打开工作台。" : "可重新创建入口。若仍不显示，检查 macOS 系统设置 → 菜单栏 → 允许 Pawprint 显示，或切换仅图标模式减少占位。"}</p>
      <small data-testid="tray-status">{state.trayStatus?.created ? "入口已创建，实际显示位置由系统菜单栏决定。" : "入口当前不可用，请尝试恢复。"}</small>
    </div><button className="button secondary" onClick={onRecover}>恢复菜单栏图标</button></div>
    {state.platform !== "win32" && <div className="setting-row"><div><strong>仅显示图标</strong><p>不在图标旁放数字，额度仍可在菜单中查看。适合菜单栏空间不足时使用。</p></div>
      <button role="switch" aria-label="仅显示图标" aria-checked={state.settings.trayCompact === true}
        className={`toggle ${state.settings.trayCompact ? "on" : ""}`} disabled={working}
        onClick={() => onCommand({ type: "tray-compact", value: !state.settings.trayCompact })}><span /></button>
    </div>}
    <div className="setting-row"><div><strong>{state.platform === "win32" ? "托盘菜单显示剩余额度" : "图标旁显示剩余额度"}</strong><p>W 表示周剩余，5h 表示 5 小时剩余。按本机 Codex 记录中的额度计算，不用 token 数量估算。</p><p>选用第三方 Provider 时显示服务名，切回 ChatGPT / OpenAI 后显示额度。</p></div>
      <button role="switch" aria-label="图标旁显示剩余额度" aria-checked={enabled} className={`toggle ${enabled ? "on" : ""}`} disabled={working}
        onClick={() => onCommand({ type: "quota-settings", enabled: !enabled, window })}><span /></button>
    </div>
    <div className="setting-row"><div><label htmlFor="quota-window"><strong>显示哪段额度</strong></label><p>缺少该时间段的记录时显示 —，不会把未知额度算成 0% 或 100%。</p></div>
      <select id="quota-window" className="idle-route-select" value={window} disabled={working || !enabled}
        onChange={e => onCommand({ type: "quota-settings", enabled: true, window: e.target.value })}>
        <option value="weekly">周剩余 · W</option><option value="session">5 小时剩余 · 5h</option><option value="both">同时显示</option>
      </select>
    </div>
    {canRefresh && <div className="quota-preview" data-testid="quota-preview"><strong>{view.title}</strong>
      {view.kind!=='provider'&&<p>{view.values.weekly.detail} · {view.values.session.detail}</p>}<small>{view.source}</small>
      {view.kind!=='provider'&&state.quota?.notice && <p role="status">{state.quota.notice}</p>}
      {view.kind!=='provider'&&state.quota?.error && <p role="status">{state.quota.error}</p>}
    </div>}
    <div className="setting-row"><div><strong>额度来源</strong><p>每 15 秒读取本机记录。手动刷新通过 Codex 查询当前账号额度，失败时保留最近的快照。</p><p>超过 15 分钟的记录用 ~ 标记。额度重置后可直接刷新，无需发送消息。</p></div>
      <button className="button secondary" disabled={!canRefresh || view.kind === "provider" || state.quota?.querying} onClick={onRefresh}>{state.quota?.querying ? "正在查询额度…" : "刷新 Codex 额度"}</button>
    </div>
  </section>;
}
