import { Worker } from "node:worker_threads";
import { CodexTitleClient, findCodexBinary } from "../codex-provider-titles.mjs";
import { quotaWindows } from "../../core/quota.mjs";

async function readOnline(directory) {
  const client = new CodexTitleClient({ binary: await findCodexBinary(), directory });
  try {
    await client.connect();
    const result = await client.request("account/rateLimits/read");
    const q = result.rateLimitsByLimitId?.codex ?? result.rateLimits;
    if (!q || (q.limitId ?? "codex") !== "codex") return null;
    const [primary, secondary] = [q.primary, q.secondary].map(w => w && ({
      used_percent: w.usedPercent, window_minutes: w.windowDurationMins, resets_at: w.resetsAt,
    }));
    const data = quotaWindows({ primary, secondary }, Date.now());
    return data && Object.keys(data.windows).length ? { ...data, online: true } : null;
  } finally {
    await client.close();
  }
}

export class QuotaMonitor {
  constructor({ onChange = () => {} } = {}) {
    this.onChange = onChange;
    this.value = { enabled: false, loading: false, data: null, error: null };
    this.generation = 0;
  }
  snapshot() { return this.value; }
  publish(patch) { this.value = { ...this.value, ...patch }; this.onChange(); }
  async configure({ directory, dataDirectory, enabled }) {
    const signature = JSON.stringify([directory, dataDirectory, !!enabled]);
    if (signature === this.signature) return;
    this.signature = signature;
    const generation = ++this.generation; clearInterval(this.timer);
    await this.worker?.terminate(); await this.pending;
    if (generation !== this.generation) return;
    this.directory = directory;
    this.dataDirectory = dataDirectory;
    this.publish({ querying: false, notice: null, enabled: !!enabled, loading: false, data: null, error: null });
    if (!enabled) return;
    await this.refresh();
    if (generation !== this.generation) return;
    this.timer = setInterval(() => void this.refresh(), 15000);
    this.timer.unref?.();
  }
  async refreshOnline(query = readOnline) {
    if (!this.value.enabled || this.value.querying) return;
    const generation = this.generation;
    this.publish({ querying: true, notice: null });
    const data = await query(this.directory).catch(() => null);
    if (generation !== this.generation) return;
    if (data) {
      this.publish({ data, querying: false, error: null });
      return;
    }
    await this.refresh();
    if (generation === this.generation) this.publish({ querying: false,
      notice: this.value.data ? "在线查询失败，显示最近的额度快照。" : "在线查询失败，暂无额度快照。" });
  }
  refresh() {
    if (!this.value.enabled) return Promise.resolve();
    if (this.pending) return this.pending;
    const generation = this.generation;
    this.publish({ loading: true });
    this.pending = new Promise(resolve => {
      const worker = new Worker(new URL("./worker.mjs", import.meta.url), {
        execArgv: [], resourceLimits: { maxOldGenerationSizeMb: 96 },
        workerData: { directory: this.directory, dataDirectory:this.dataDirectory, now: Date.now() },
      });
      this.worker = worker;
      let finished = false;
      const finish = message => {
        if (finished) return; finished = true;
        clearTimeout(timeout); void worker.terminate();
        if (generation !== this.generation) return resolve();
        const current = this.value.data;
        if (current?.online && !(message?.data?.observedAt > current.observedAt)) {
          this.publish({ loading: false });
          return resolve();
        }
        this.publish(message?.ok
          ? { loading: false, data: message.data, error: message.data?.ambiguous ? "发现同时间的冲突额度快照，等待 Codex 更新。" : null }
          : { loading: false, error: "无法读取最新额度，检查记录目录后重试。" });
        resolve();
      };
      const timeout = setTimeout(() => finish(null), 15000);
      worker.once("message", finish); worker.once("error", () => finish(null)); worker.once("exit", () => finish(null));
    }).catch(() => {
      if (generation === this.generation) this.publish({ loading: false, error: "额度读取器暂时不可用，请稍后重试。" });
    }).finally(() => { this.pending = null; this.worker = null; });
    return this.pending;
  }
  async close() { ++this.generation; clearInterval(this.timer); await this.worker?.terminate(); await this.pending; }
}
