const DAY = 24 * 60 * 60 * 1000;
const kv = await Deno.openKv();

type State = {
  lastHeartbeatAt: string;
  released: boolean;
  releasedAt: string | null;
  warningsSent: string[];
};

async function getState(): Promise<State> {
  const result = await kv.get<State>(["state"]);
  if (result.value) return result.value;
  const initial: State = {
    lastHeartbeatAt: new Date().toISOString(),
    released: false,
    releasedAt: null,
    warningsSent: [],
  };
  await kv.set(["state"], initial);
  return initial;
}

async function check() {
  const state = await getState();
  const elapsedDays = Math.floor((Date.now() - Date.parse(state.lastHeartbeatAt)) / DAY);
  if (!state.released && elapsedDays >= 365) {
    state.released = true;
    state.releasedAt = new Date().toISOString();
    await kv.set(["state"], state);
  }
  return { ...state, elapsedDays };
}

function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

Deno.cron("emana-deadman-b-daily-check", "23 3 * * *", async () => {
  await check();
});

Deno.serve(async (request) => {
  const url = new URL(request.url);
  if (url.pathname === "/status") {
    const state = await check();
    return json({
      service: "emana-deadman-b",
      mode: Deno.env.get("MODE") || "dummy",
      lastHeartbeatAt: state.lastHeartbeatAt,
      elapsedDays: state.elapsedDays,
      released: state.released,
      releasedAt: state.releasedAt,
      share: state.released ? Deno.env.get("SHARE") : null,
    });
  }
  if (url.pathname === "/heartbeat" && request.method === "POST") {
    const token = Deno.env.get("HEARTBEAT_TOKEN");
    if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
      return json({ error: "unauthorized" }, 401);
    }
    const state = await getState();
    if (state.released) return json({ error: "already_released" }, 409);
    state.lastHeartbeatAt = new Date().toISOString();
    state.warningsSent = [];
    await kv.set(["state"], state);
    return json({ ok: true, lastHeartbeatAt: state.lastHeartbeatAt });
  }
  return json({ error: "not_found" }, 404);
});
