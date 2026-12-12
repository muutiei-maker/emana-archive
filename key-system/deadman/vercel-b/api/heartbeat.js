import { getState, json, saveState } from "../lib/state.js";

export async function POST(request) {
  const token = process.env.HEARTBEAT_TOKEN;
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
    return json({ error: "unauthorized" }, 401);
  }
  const state = await getState();
  if (state.released) return json({ error: "already_released" }, 409);
  state.lastHeartbeatAt = new Date().toISOString();
  state.warningsSent = [];
  await saveState(state);
  return json({ ok: true, lastHeartbeatAt: state.lastHeartbeatAt });
}
