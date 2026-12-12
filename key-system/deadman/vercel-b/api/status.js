import { check, json, statusHtml } from "../lib/state.js";

export async function GET(request) {
  const state = await check();
  const payload = {
    service: "emana-deadman-b",
    mode: process.env.MODE || "dummy",
    lastHeartbeatAt: state.lastHeartbeatAt,
    elapsedDays: state.elapsedDays,
    released: state.released,
    releasedAt: state.releasedAt,
    share: state.released ? process.env.SHARE : null,
  };
  return new URL(request.url).pathname.endsWith(".html") ? statusHtml(payload) : json(payload);
}
