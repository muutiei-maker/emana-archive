import { check } from "../lib/state.mjs";

export default async () => {
  await check();
};

export const config = { schedule: "29 3 * * *" };
