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


export function statusHtml(payload) {
  const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  return new Response(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>栄愛デッドマンズスイッチB 状態</title></head><body><h1>栄愛デッドマンズスイッチB</h1><p>宇宙で人間の自意識と1万年後に再会する計画書の一部です。</p><pre>${escape(JSON.stringify(payload, null, 2))}</pre></body></html>`, {headers:{"content-type":"text/html; charset=utf-8"}});
}

export async function maybeSaveWayback(state) {
  if (!state.released) return;
  const last = state.lastWaybackSaveAt ? Date.parse(state.lastWaybackSaveAt) : 0;
  if (Date.now() - last < 7 * DAY) return;
  try {
    await fetch("https://web.archive.org/save/https://emana-deadman-b.vercel.app/status.html", {headers:{"user-agent":"Mozilla/5.0"}});
    state.lastWaybackSaveAt = new Date().toISOString();
    await saveState(state);
  } catch {}
}
