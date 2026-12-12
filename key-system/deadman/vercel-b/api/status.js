import { check, json } from "../lib/state.js";

export async function GET() {
  const state = await check();
  return json({
    service: "emana-deadman-b",
    mode: process.env.MODE || "dummy",
    lastHeartbeatAt: state.lastHeartbeatAt,
    elapsedDays: state.elapsedDays,
    released: state.released,
    releasedAt: state.releasedAt,
    share: state.released ? process.env.SHARE : null,
  });
}
