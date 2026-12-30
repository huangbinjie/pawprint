export const QUOTA_WINDOWS = ["weekly", "session", "both"];
export const QUOTA_STALE_MS = 15 * 60_000;
export const QUOTA_GUARD_THRESHOLDS = [5, 10, 20, 30, 40, 50, 60, 70, 80];
export const QUOTA_GUARD_WINDOWS = ["auto", ...QUOTA_WINDOWS];

export function quotaGuardBlocked(snapshot, selection = "both", threshold = 10, now = Date.now(), connection = null) {
  if (!snapshot?.enabled || (connection?.selected && connection.selected !== "openai")) return false;
  const limit = Number.isFinite(threshold) ? Math.max(0, Math.min(100, threshold)) : 10;
  const session = snapshot.data?.windows?.session;
  const keys = selection === "auto"
    ? [session && Number.isFinite(session.resetAt) && now < session.resetAt ? "session" : "weekly"]
    : selection === "both" ? ["session", "weekly"] : [selection === "session" ? "session" : "weekly"];
  return keys.some(key => {
    const window = snapshot.data?.windows?.[key];
    return window && Number.isFinite(window.remaining) && Number.isFinite(window.resetAt) && now < window.resetAt && window.remaining <= limit;
  });
}
export function parseQuotaLine(line, now = Date.now()) {
  if (!/"type"\s*:\s*"token_count"/.test(line)) return null;
  let r; try { r = JSON.parse(line); } catch { return null; }
  if (r.type !== "event_msg" || r.payload?.type !== "token_count") return null;
  const at = Date.parse(r.timestamp), q = r.payload.rate_limits;
  if (!Number.isFinite(at) || at > now + 60_000 || at < now - 2 * 86400000 ||
    !q || Array.isArray(q) || (q.limit_id ?? "codex") !== "codex") return null;
  return quotaWindows(q, at);
}
export function quotaWindows(q, at) {
  const windows = {};
  for (const w of [q.primary, q.secondary]) {
    if (!w || !Number.isFinite(w.used_percent) || w.used_percent < 0 ||
      !Number.isSafeInteger(w.resets_at) || w.resets_at <= 0) continue;
    const key = w.window_minutes === 10080 ? "weekly" : w.window_minutes === 300 ? "session" : null;
    if (!key) continue;
    if (w.resets_at * 1000 > at + w.window_minutes * 60000 + 300000) continue;
    if (windows[key]) return null; // Ambiguous duplicate duration: do not choose a bucket silently.
    windows[key] = { used: w.used_percent, remaining: Math.max(0, Math.min(100, 100 - w.used_percent)), resetAt: w.resets_at * 1000 };
  }
  // Keep an explicit empty Codex snapshot so a removed window cannot linger from an older record.
  return { observedAt: at, windows };
}
export function quotaPresentation(snapshot, selection = "weekly", now = Date.now(), language = "zh", connection = null) {
  const selected = selection === "both" ? ["session", "weekly"] : [selection === "session" ? "session" : "weekly"];
  const values = Object.fromEntries(["session", "weekly"].map(key => {
    const window = snapshot?.data?.windows?.[key];
    const stale = !!snapshot?.error || now - (snapshot?.data?.observedAt ?? 0) > QUOTA_STALE_MS;
    const status = !window ? "missing" : now >= window.resetAt ? "expired" : stale ? "stale" : "current";
    const remaining = window?.remaining;
    const percent = Number.isFinite(remaining) ? Number(remaining.toFixed(1)) : null;
    const abbr = key === "weekly" ? "W" : "5h", label = key === "weekly" ? "周" : "5 小时";
    const available = status === "current" || status === "stale";
    return [key, { ...window, status, label, percent,
      text: `${abbr} ${available ? `${stale ? "~" : ""}${percent}%` : "—"}`,
      detail: `${label}剩余：${available ? `${percent}%${stale ? "（旧快照）" : ""}` : status === "expired" ? "待更新（已过重置时间）" : "暂无记录"}`,
    }];
  }));
  const title = snapshot?.enabled ? selected.map(k => values[k].text).join(" · ") : "";
  const timestamp = snapshot?.data?.observedAt;
  const source = snapshot?.data?.online ? `Codex 在线查询：${new Date(timestamp).toLocaleString(language === "en" ? "en-US" : "zh-CN")}` : timestamp ? `本机额度快照：${new Date(timestamp).toLocaleString(language === "en" ? "en-US" : "zh-CN")}` : snapshot?.loading ? "正在读取本机额度记录…" : "等待 Codex 写入额度记录";
  if(connection?.selected&&connection.selected!=='openai'){
    const name=String(connection.name||connection.selected).replace(/[\x00-\x1f\x7f]/g,' ').trim();
    const unavailable=language==='en'?'Provider balance and quota are not available.':'尚未接入第三方余额与额度查询。';
    return {kind:'provider',title:snapshot?.enabled?name:'',values,source:unavailable,
      tooltip:['爪印 · Pawprint',name,unavailable].join('\n')};
  }
  return { kind:'quota', title, values, source,
    tooltip: ["爪印 · Pawprint", ...(snapshot?.enabled ? [values.weekly.detail, values.session.detail, source, "~ 表示记录已变旧；W = 周。", ...(snapshot.error ? [snapshot.error] : [])] : [])].join("\n"),
  };
}
