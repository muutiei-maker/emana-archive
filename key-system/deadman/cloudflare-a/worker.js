const DAY = 24 * 60 * 60 * 1000;

async function getState(env) {
  const raw = await env.STATE.get("state");
  if (raw) return JSON.parse(raw);
  const initial = {
    lastHeartbeatAt: new Date().toISOString(),
    released: false,
    releasedAt: null,
    warningsSent: []
  };
  await env.STATE.put("state", JSON.stringify(initial));
  return initial;
}

async function saveState(env, state) {
  await env.STATE.put("state", JSON.stringify(state));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

function statusHtml(payload) {
  return new Response(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>栄愛デッドマンズスイッチA 状態</title></head><body><h1>栄愛デッドマンズスイッチA</h1><p>宇宙で人間の自意識と1万年後に再会する計画書の一部です。</p><pre>${escapeHtml(JSON.stringify(payload, null, 2))}</pre></body></html>`, {headers:{"content-type":"text/html; charset=utf-8"}});
}

async function maybeSaveWayback(env, state) {
  if (!state.released) return;
  const last = state.lastWaybackSaveAt ? Date.parse(state.lastWaybackSaveAt) : 0;
  if (Date.now() - last < 7 * DAY) return;
  try {
    await fetch("https://web.archive.org/save/https://emana-deadman-a.emana-archive.workers.dev/status.html", {headers:{"user-agent":"Mozilla/5.0"}});
    state.lastWaybackSaveAt = new Date().toISOString();
    await saveState(env, state);
  } catch {}
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });
}

async function check(env) {
  const state = await getState(env);
  const elapsedDays = Math.floor((Date.now() - Date.parse(state.lastHeartbeatAt)) / DAY);
  if (!state.released && elapsedDays >= 365) {
    state.released = true;
    state.releasedAt = new Date().toISOString();
    await saveState(env, state);
  }
  return { ...state, elapsedDays };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/status" || url.pathname === "/status.html") {
      const state = await check(env);
      const payload = {
        service: "emana-deadman-a",
        mode: env.MODE || "dummy",
        lastHeartbeatAt: state.lastHeartbeatAt,
        elapsedDays: state.elapsedDays,
        released: state.released,
        releasedAt: state.releasedAt,
        share: state.released ? env.SHARE : null
      };
      return url.pathname.endsWith(".html") ? statusHtml(payload) : json(payload);
    }
    if (url.pathname === "/heartbeat" && request.method === "POST") {
      const auth = request.headers.get("authorization") || "";
      if (!env.HEARTBEAT_TOKEN || auth !== `Bearer ${env.HEARTBEAT_TOKEN}`) {
        return json({ error: "unauthorized" }, 401);
      }
      const state = await getState(env);
      if (state.released) return json({ error: "already_released" }, 409);
      state.lastHeartbeatAt = new Date().toISOString();
      state.warningsSent = [];
      await saveState(env, state);
      return json({ ok: true, lastHeartbeatAt: state.lastHeartbeatAt });
    }
    return json({ error: "not_found" }, 404);
  },

  async scheduled(controller, env, ctx) {
    ctx.waitUntil((async () => {
      const state = await check(env);
      await maybeSaveWayback(env, state);
    })());
  }
};
