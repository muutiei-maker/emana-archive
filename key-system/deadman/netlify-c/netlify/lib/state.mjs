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


export function statusHtml(payload) {
  const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  return new Response(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>栄愛デッドマンズスイッチC 状態</title></head><body><h1>栄愛デッドマンズスイッチC</h1><p>宇宙で人間の自意識と1万年後に再会する計画書の一部です。</p><pre>${escape(JSON.stringify(payload, null, 2))}</pre></body></html>`, {headers:{"content-type":"text/html; charset=utf-8"}});
}

export async function maybeSaveWayback(state) {
  if (!state.released) return;
  const last = state.lastWaybackSaveAt ? Date.parse(state.lastWaybackSaveAt) : 0;
  if (Date.now() - last < 7 * DAY) return;
  try {
    await fetch("https://web.archive.org/save/https://emana-deadman-c.netlify.app/status.html", {headers:{"user-agent":"Mozilla/5.0"}});
    state.lastWaybackSaveAt = new Date().toISOString();
    await saveState(state);
  } catch {}
}
