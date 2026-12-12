import { get, put } from "@vercel/blob";

const DAY = 24 * 60 * 60 * 1000;
const PATH = "emana-deadman-b/state.json";

export async function getState() {
  const result = await get(PATH, { access: "private", useCache: false });
  if (result?.statusCode === 200 && result.stream) {
    return JSON.parse(await new Response(result.stream).text());
  }
  const initial = {
    lastHeartbeatAt: new Date().toISOString(),
    released: false,
    releasedAt: null,
    warningsSent: [],
  };
  await saveState(initial);
  return initial;
}

export async function saveState(state) {
  await put(PATH, JSON.stringify(state), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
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
