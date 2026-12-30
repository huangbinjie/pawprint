import english from "./i18n-en.mjs";
export const LANGUAGES = ["zh", "en"];
export const normalizeMessage = text => text.replace(/\s+/g, " ").trim().replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g, "$1");
const extras = {
  "今日已定价用量": "Priced tokens today",
  "近七天每日已定价费用": "Daily priced costs over the last seven days",
  "含模型参考价，参考部分未计入已定价费用": "Includes model reference prices excluded from priced costs",
  "* 只统计已定价费用。标星日期还有待定价记录，悬停查看条数。": "* Priced costs only. Hover over a marked date to see its unpriced record count.",
  "上下文提醒": "Context alerts",
  "按 Provider 独立设置单次输入的 Token 提醒阈值。": "Set per-request input token thresholds by provider.",
  "请为每个连接填写正整数阈值，例如 250k。": "Set positive token limits per provider, such as 250k.",
  "全局指令": "Global instructions",
  "为新会话设置默认提示词。": "Set the default prompt for new chats.",
  "全局 AGENTS.md": "Global AGENTS.md",
  "重新加载": "Reload",
  "这里编辑的是完整文件。Codex 启动新会话时读取，适用于官方和第三方连接。项目指令仍可补充或覆盖全局指令。": "You are editing the entire file. Codex reads it for new chats on official and third-party connections. Project instructions may extend or override it.",
  "当前使用优先级更高的 AGENTS.override.md。清空后将恢复读取 AGENTS.md。": "AGENTS.override.md takes precedence. Clearing it restores AGENTS.md.",
  "全局提示词": "Global prompt",
  "例如：默认使用中文回答。修改代码后运行相关测试。": "Example: Answer in English and run relevant tests after changing code.",
  "已保存，新会话生效": "Saved for new chats",
  "保存全局指令": "Save instructions",
  "保存前会将上一版非空内容备份到同目录的 .pawprint.bak 文件。请勿填写密钥或其他敏感信息。": "The previous nonempty version is backed up alongside the file with a .pawprint.bak suffix. Do not enter secrets.",
  "编辑": "Edit",
  "编辑 {0}": "Edit {0}",
  "编辑 Provider": "Edit Provider",
  "保存后，绑定此服务的旧会话也会使用新配置。修改 Base URL 时请重新输入 API Key。": "Existing chats bound to this service will also use the new settings. Re-enter the API key when changing the Base URL.",
  "留空保留现有密钥": "Leave blank to keep the current key",
  "修改 Base URL 时请重新输入 API Key。": "Re-enter the API key when changing the Base URL.",
  "全局指令已在外部修改，请重新加载后再保存。": "Instructions changed externally. Reload before saving.",
  "请输入有效的全局指令。": "Enter valid instructions.",
  "缓存输入": "Cached input",
  "概览": "Workspace",
  "工作台": "Overview",
  "查看本机 Codex 活动、待处理事项和用量。": "Local Codex activity, requests and usage.",
  "搜索、归档和整理本机会话。": "Search, archive and organize local chats.",
  "管理回复提醒、会话标注和下一步便签。": "Configure notifications, labels and bookmarks.",
  "查看本机记录、参考费用和订阅额度。": "Local usage, estimated costs and subscription limits.",
  "Codex 增强": "Codex tools",
  "管理账号、新会话默认服务和模型选择。": "Accounts, default service and model selection for new chats.",
  "自动重试": "Auto retry",
  "管理服务过载时的重试行为。": "Manage retries when the service is overloaded.",
  "皮肤": "Skins",
  "自定义 Codex 客户端外观。": "Customize the Codex client.",
  "额度保护、配置备份与本地记录目录。": "Quota protection, backups and local records.",
  "宠物钱包": "Pet wallet",
  "悬浮宠物与本地存档": "Floating companion and local data",
  "界面语言与应用更新。": "Language and app updates.",
  "桌面宠物": "Desktop pet",
  "运行中": "Running",
  "待处理": "Needs input",
  "未读回复": "Unread replies",
  "今日 Token": "Tokens today",
  "最近活动": "Recent activity",
  "暂无会话活动": "No recent chats",
  "这里会显示开启联动后的新活动。": "New activity appears here after session feedback is enabled.",
  "等你审批": "Approval",
  "等你回答": "Question",
  "新回复": "New reply",
  "回复结束": "Reply ended",
  "已停止": "Stopped",
  "状态未知": "Unknown",
  "切换连接": "Switch connection",
  "Token 趋势": "Token trend",
  "用量记录可能不完整或已过期": "Usage may be incomplete or outdated",
  '随机外观 · 繁育费用保持不变': 'Random appearances · breeding fees stay the same',
  '刷新三个伙伴 · 10 币': 'Refresh all three · 10 coins',
  '三个繁育伙伴已刷新': 'All three breeding partners refreshed',
  '新伙伴 {0}': 'New partner {0}',
  '刚刚刷新的随机外观': 'Newly refreshed random appearance',
  '刷新繁育伙伴': 'Refresh breeding partners',
  '聊天额度保护': 'Chat quota protection',
  '额度保护': 'Quota protection',
  '默认保护 10%。有 5 小时额度时保护 5 小时额度，没有时保护周额度。达到阈值后暂停当前 Codex 发送区域，给切换 Provider 留出余量。': 'Protects the last 10% by default. Uses the five-hour quota when available, otherwise the weekly quota. Pauses Codex sending at the threshold to leave room to switch providers.',
  '当前仅支持 macOS 本地代理。': 'Currently requires the local proxy on macOS.',
  '已暂停官方连接发送。额度重置后，在爪印菜单中点击「刷新 Codex 额度」。': 'The proxy has paused requests to the official connection. After a reset, select Refresh Codex quota in Pawprint.',
  '按最近一次额度快照判断，手动刷新后立即重新判断。': 'Checks the latest snapshot again after a manual refresh.',
  '保护阈值': 'Protection threshold',
  '剩余额度达到或低于该百分比就暂停发送。': 'Pause sending when the remaining quota reaches or falls below this percentage.',
  '请选择有效的聊天额度保护设置。': 'Choose valid chat quota protection settings.',
  '自动下载 Windows 安装包并校验，保存后退出安装并自动重启；宠物与设置会保留。': 'Downloads and verifies the Windows installer, saves your data, then installs and restarts automatically. Pets and settings are preserved.',
  '发现新版本，点击在应用内更新。': 'An update is available. Click to update inside the app.', '更新到 v{0}': 'Update to v{0}', '更新下载进度': 'Update download progress',

  '宠物助手设置': 'Pet assistant settings',

  "Windows 更新会打开官方发布页。下载 Windows x64 安装包，核对 SHA-256 后退出爪印并运行安装程序；存档会保留。": "Windows updates open the official release page. Download the Windows x64 installer, verify its SHA-256, then quit Pawprint and run the installer. Your save is preserved.",
  "在 Windows 任务栏的隐藏图标中查找 Pawprint。额度显示在托盘菜单和悬停提示中，双击图标打开工作台。": "Look for Pawprint in the Windows taskbar hidden icons. Quota appears in the tray menu and tooltip. Double-click the icon to open Overview.",
  "托盘菜单显示剩余额度": "Show remaining quota in the tray menu",
  "下载超时，请重试。": "Download timed out. Please try again.",
  "沿当前高度左右走，或沿当前屏幕边缘巡游；拖到另一块屏幕后，从新位置开始。": "Walk left and right at the current height, or patrol the edges of this screen. Drag to another display to set a new starting point.",
  "应用更新": "App updates",
  "检查更新": "Check for updates",
  "从 GitHub Release 检查新版本": "Check GitHub Releases for a new version",
  "当前已是最新版": "You are up to date",
  "尚无可用的公开版本": "No public release is available yet",
  "正在检查更新…": "Checking for updates…",
  "正在下载并校验…": "Downloading and verifying…",
  "正在安装并重启…": "Installing and restarting…",
  "仅下载 Pawprint 官方仓库的 Apple 芯片 Mac 包；校验 SHA-256、应用标识和版本后安装。安装时会重启应用。": "Only downloads the Apple silicon Mac package from Pawprint's official GitHub repository. Verifies SHA-256, app identity and version before installation. The app restarts to finish the update.",
  "无尾伙伴会原地左右张望，不做追尾旋转。": "Tailless companions gently look around instead of spinning after a tail.",
  "无耳": "Earless", "无尾": "Tailless",
  "侧身动作猫咪": "Side-view animated cat", "正面跑跳动作": "Front-facing movement",
  "待机和跑跳共用同一个形象，抬爪、头尾跟随并平滑起停。预览不花币。": "One character for idle and movement, with stepping paws, head and tail motion, and gentle starts and stops. Previewing is free.",
  "预览跑跳": "Preview run and jump", "先把一位伙伴放到桌面，再预览动作。": "Show a companion on the desktop before previewing movement.",
  "系统已开启减少动态效果，动作预览暂时休息。": "Reduce Motion is enabled. Movement previews are paused.",
  "菜单栏图标不见了？": "Menu bar icon missing?",
  "可重新创建入口。若仍不显示，检查 macOS 系统设置 → 菜单栏 → 允许 Pawprint 显示，或切换仅图标模式减少占位。": "Recreate the menu bar item. If it is still missing, check System Settings → Menu Bar → Allow Pawprint, or use icon-only mode to save space.",
  "入口已创建，实际显示位置由系统菜单栏决定。": "The item exists; macOS controls where it is displayed.",
  "入口当前不可用，请尝试恢复。": "The item is unavailable. Try restoring it.",
  "恢复菜单栏图标": "Restore menu bar icon", "仅显示图标": "Icon only",
  "不在图标旁放数字，额度仍可在菜单中查看。适合菜单栏空间不足时使用。": "Hides the numbers beside the icon. Quota remains in the menu. Useful when menu bar space is limited.",
  "界面语言": "Interface language", "语言": "Language", "立即切换并保存，宠物名字与存档内容保持不变。": "Changes immediately and is saved. Pet names and saved game data stay unchanged.",
  "请选择有效的语言。": "Choose a supported language.",
  "第 {0} 代": "Gen. {0}", "第 {0} 代 · 猫咪": "Gen. {0} · Cat",
  "已陪伴 {0} 个活跃日": "{0} active days together", "还有 {0} 个会话在进行": "{0} conversations still running",
  "{0} 位伙伴在休息": "{0} companions resting", "{0} 枚蛋": "{0} eggs", "{0} 组基因": "{0} gene groups", "{0} 个位置": "{0} spaces",
  "可获取基因 · {0} 类": "Obtainable genes · {0} categories", "共 {0} 笔": "{0} entries",
  "{0}（旧快照）": "{0} (old snapshot)",
  "Lv.{0} · {1}": "Lv.{0} · {1}",
  "后代{0}技能概率 · 每类抽一项": "Offspring {0} skill odds · One per category",
  "{0}，{1}": "{0}, {1}", "{0} · 第 {1} 代": "{0} · Gen. {1}",
  "让{0}去后花园生活？": "Move {0} to the garden?", "{0}的基因档案": "Gene profile: {0}",
  "{0}想连接你的小屋": "{0} would like to connect to your home",
  "{0}的{1}想来串门": "{1} from {0} would like to visit", "{0}的{1}正在你桌面做客": "{1} from {0} is visiting your desktop",
  "{0}带领：{1} · {2}": "{0} leads: {1} · {2}",
};
const catalog = Object.fromEntries(Object.entries({ ...english, ...extras }).map(([k,v]) => [normalizeMessage(k),v]));
const metadataPatterns = new Set(["试试{0}", "表演：{0}", "联机技能：{0}", "{0} · 技能演示", "Lv.{0} · {1}", "陪你{0}", "{0}剩余：{1}", "{0}（旧快照）", "后代{0}技能概率 · 每类抽一项", "{0}：{1}的外观预览"]);
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s*");
const patterns = Object.entries(catalog).filter(([k]) => /\{\d+\}/.test(k) && /[a-zA-Z\u3400-\u9fff]/.test(k.replace(/\{\d+\}/g,""))).map(([key, value]) => {
  const indexes = [], parts = key.split(/(\{\d+\})/g);
  const regex = new RegExp("^" + parts.map(p => /^\{\d+\}$/.test(p) ? (indexes.push(Number(p.slice(1,-1))), "([\\s\\S]*?)") : escape(p)).join("") + "$");
  return { key, value, regex, indexes };
}).sort((a,b) => b.key.replace(/\{\d+\}/g, "").length - a.key.replace(/\{\d+\}/g, "").length);
export function translateText(value, language = "zh", depth = 0) {
  if (language !== "en" || typeof value !== "string" || !/[\u3400-\u9fff]/.test(value)) return value;
  const key = normalizeMessage(value);
  let result = catalog[key];
  if (result === undefined && value.includes("\n") && depth < 5) return value.split("\n").map(v => translateText(v, language, depth+1)).join("\n");
  if (result === undefined && depth < 5) {
    for (const p of patterns) {
      const match = value.trim().match(p.regex);
      if (!match) continue;
      const params = {};
      p.indexes.forEach((n, i) => { params[n] = metadataPatterns.has(p.key) ? translateText(match[i+1], language, depth+1) : match[i+1]; });
      result = p.value.replace(/\{(\d+)\}/g, (_, n) => params[n] ?? "");
      break;
    }
  }
  return result === undefined ? value : `${/^\s/.test(value) ? " " : ""}${result}${/\s$/.test(value) ? " " : ""}`;
}
export function formatText(key, args, language = "zh") {
  const template = language === "en" ? catalog[normalizeMessage(key)] ?? key : key;
  return template.replace(/\{(\d+)\}/g, (_, i) => String(args[i] ?? ""));
}
export function translateMenu(items, language) {
  return items.map(item => ({ ...item, ...(typeof item.label === "string" ? { label: translateText(item.label, language) } : {}),
    ...(Array.isArray(item.submenu) ? { submenu: translateMenu(item.submenu, language) } : {}) }));
}
