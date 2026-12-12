import { check, env, json, statusHtml } from "../lib/state.mjs";

export default async (request) => {
  const state = await check();
  const payload = {
    service: "emana-deadman-c",
    mode: env("MODE") || "dummy",
    lastHeartbeatAt: state.lastHeartbeatAt,
    elapsedDays: state.elapsedDays,
    released: state.released,
    releasedAt: state.releasedAt,
    share: state.released ? env("SHARE") : null,
  };
  return new URL(request.url).pathname.endsWith(".html") ? statusHtml(payload) : json(payload);
};

export const config = { path: ["/status", "/status.html"] };
