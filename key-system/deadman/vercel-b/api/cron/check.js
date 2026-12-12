import { check, json, maybeSaveWayback } from "../../lib/state.js";

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return json({ error: "unauthorized" }, 401);
  }
  const state = await check();
  await maybeSaveWayback(state);
  return json({ ok: true, elapsedDays: state.elapsedDays, released: state.released });
}
