import React, {useEffect, useState} from "react";

export default function GlobalInstructions() {
  const [source, setSource] = useState(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function sync(input) {
    setBusy(true);
    setSaved(false);
    const result = await window.pawprint.codexAccounts("instructions", input);
    setBusy(false);
    setError(result.error || "");
    if (result.ok) {
      setSource(result.data);
      setDraft(result.data.text);
      setSaved(Boolean(input));
    }
  }
  useEffect(() => { void sync(); }, []);

  return <section className="card global-instructions">
    <div className="codex-card-head">
      <h3>全局 AGENTS.md</h3>
      <button className="button secondary small" disabled={busy} onClick={()=>sync()}>重新加载</button>
    </div>
    <p>这里编辑的是完整文件。Codex 启动新会话时读取，适用于官方和第三方连接。项目指令仍可补充或覆盖全局指令。</p>
    {source && <>
      <code translate="no">{source.file}</code>
      {source.file.endsWith("AGENTS.override.md") && <p>当前使用优先级更高的 AGENTS.override.md。清空后将恢复读取 AGENTS.md。</p>}
      <textarea aria-label="全局提示词" spellCheck={false} disabled={busy} value={draft}
        placeholder="例如：默认使用中文回答。修改代码后运行相关测试。"
        onChange={e=>{setDraft(e.target.value);setSaved(false);}}/>
      <div className="instruction-actions">
        <span>{new TextEncoder().encode(draft).length} B</span>
        {saved && <span role="status">已保存，新会话生效</span>}
        <button className="button primary" disabled={busy||draft===source.text}
          onClick={()=>sync({text:draft,revision:source.revision})}>保存全局指令</button>
      </div>
      <p>保存前会将上一版非空内容备份到同目录的 .pawprint.bak 文件。请勿填写密钥或其他敏感信息。</p>
    </>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
