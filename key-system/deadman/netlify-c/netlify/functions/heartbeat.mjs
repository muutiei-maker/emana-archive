import { getState, env, json, saveState } from "../lib/state.mjs";

export default async (request) => {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const token = env("HEARTBEAT_TOKEN");
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
    return json({ error: "unauthorized" }, 401);
  }
  const state = await getState();
  if (state.released) return json({ error: "already_released" }, 409);
  state.lastHeartbeatAt = new Date().toISOString();
  state.warningsSent = [];
  await saveState(state);
  return json({ ok: true, lastHeartbeatAt: state.lastHeartbeatAt });
};

export const config = { path: "/heartbeat" };
