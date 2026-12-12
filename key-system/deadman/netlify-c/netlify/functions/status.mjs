import { check, env, json } from "../lib/state.mjs";

export default async () => {
  const state = await check();
  return json({
    service: "emana-deadman-c",
    mode: env("MODE") || "dummy",
    lastHeartbeatAt: state.lastHeartbeatAt,
    elapsedDays: state.elapsedDays,
    released: state.released,
    releasedAt: state.releasedAt,
    share: state.released ? env("SHARE") : null,
  });
};

export const config = { path: "/status" };
