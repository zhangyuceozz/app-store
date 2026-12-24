// 定时派发器：GitHub 自身的 schedule 触发不可靠，改由 Cloudflare Cron 主动触发 workflow_dispatch
async function dispatch(env) {
  if (!env.GITHUB_PAT) {
    return { ok: false, status: 0, body: "GITHUB_PAT 未配置" };
  }
  const url = `https://api.github.com/repos/${env.REPO}/actions/workflows/${env.WORKFLOW}/dispatches`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.GITHUB_PAT}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "app-store-cron",
    },
    body: JSON.stringify({ ref: env.REF || "main" }),
  });
  const body = res.ok ? "dispatched" : await res.text();
  return { ok: res.ok, status: res.status, body };
}

export default {
  async scheduled(event, env, ctx) {
    const r = await dispatch(env);
    if (r.ok) {
      console.log(`[cron ${event.cron}] ${r.body}`);
    } else {
      console.error(`[cron ${event.cron}] dispatch 失败 ${r.status} ${r.body}`);
    }
  },

  // 仅返回状态说明，不对外提供触发入口，避免被外部随意触发上架
  async fetch() {
    return new Response("app-store-cron: 仅由 Cloudflare 定时器触发\n", {
      status: 200,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  },
};