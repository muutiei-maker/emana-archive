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
    if (url.pathname === "/status") {
      const state = await check(env);
      return json({
        service: "emana-deadman-a",
        mode: env.MODE || "dummy",
        lastHeartbeatAt: state.lastHeartbeatAt,
        elapsedDays: state.elapsedDays,
        released: state.released,
        releasedAt: state.releasedAt,
        share: state.released ? env.SHARE : null
      });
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
    ctx.waitUntil(check(env));
  }
};
