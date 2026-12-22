import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createApp } from "../src/app.js";
import type { Db } from "../src/db.js";

let visits = 0;
let down = false;
const fakeDb: Db = {
  async query(sql) {
    if (down) throw new Error("connection refused");
    if (sql.includes("insert")) visits += 1;
    return { rows: [{ visits }] };
  },
};

const servers = { db: createApp(fakeDb), none: createApp() };
const base: Record<string, string> = {};
beforeAll(async () => {
  for (const [k, s] of Object.entries(servers)) {
    await new Promise<void>((resolve) => s.listen(0, resolve));
    base[k] = `http://127.0.0.1:${(s.address() as AddressInfo).port}`;
  }
});
afterAll(async () => {
  for (const s of Object.values(servers))
    await new Promise<void>((resolve) => s.close(() => resolve()));
});

test("health checks the database", async () => {
  expect(await (await fetch(`${base.db}/health`)).json()).toEqual({
    status: "ok",
    database: "ok",
  });
  down = true;
  expect((await fetch(`${base.db}/health`)).status).toBe(503);
  down = false;
});
test("health without a database", async () => {
  expect(await (await fetch(`${base.none}/health`)).json()).toEqual({
    status: "ok",
    database: "none",
  });
});
test("root counts visits", async () => {
  expect((await (await fetch(`${base.db}/`)).json()).visits).toBe(1);
  expect((await (await fetch(`${base.db}/`)).json()).visits).toBe(2);
  expect(await (await fetch(`${base.none}/`)).json()).toEqual({
    service: "hello",
  });
});
test("metrics and 404", async () => {
  expect(await (await fetch(`${base.db}/metrics`)).text()).toMatch(
    /^http_requests_total \d+$/m,
  );
  expect((await fetch(`${base.db}/nope`)).status).toBe(404);
});
