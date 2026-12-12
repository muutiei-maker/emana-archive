import { check, maybeSaveWayback } from "../lib/state.mjs";

export default async () => {
  const state = await check();
  await maybeSaveWayback(state);
};

export const config = { schedule: "29 3 * * *" };
