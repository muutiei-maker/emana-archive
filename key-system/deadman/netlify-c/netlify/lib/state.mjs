import { getStore } from "@netlify/blobs";

const DAY = 24 * 60 * 60 * 1000;

export function env(name) {
  return globalThis.Netlify?.env?.get(name) ?? process.env[name];
}

export async function getState() {
  const store = getStore("emana-deadman-c");
  const state = await store.get("state", { type: "json" });
  if (state) return state;
  const initial = {
    lastHeartbeatAt: new Date().toISOString(),
    released: false,
    releasedAt: null,
    warningsSent: [],
  };
  await store.setJSON("state", initial);
  return initial;
}

export async function saveState(state) {
  const store = getStore("emana-deadman-c");
  await store.setJSON("state", state);
}

export async function check() {
  const state = await getState();
  const elapsedDays = Math.floor((Date.now() - Date.parse(state.lastHeartbeatAt)) / DAY);
  if (!state.released && elapsedDays >= 365) {
    state.released = true;
    state.releasedAt = new Date().toISOString();
    await saveState(state);
  }
  return { ...state, elapsedDays };
}

export function json(value, status = 200) {
  return new Response(JSON.stringify(value, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}
