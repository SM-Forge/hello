import { connect } from "./db.js";

// Run by the chart's migration Job. Idempotent.
const db = connect();
if (!db) throw new Error("DATABASE_URL is not set");

// A new pod has no network for its first seconds (kube-router programs policies), so retry.
for (let attempt = 1; ; attempt++) {
  try {
    await db.query("select 1");
    break;
  } catch (err) {
    if (attempt >= 20) throw err;
    console.log(
      JSON.stringify({
        level: "warn",
        msg: "database not reachable yet",
        attempt,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}
await db.query(
  "create table if not exists visits (id bigserial primary key, at timestamptz not null default now())",
);
console.log(JSON.stringify({ level: "info", msg: "migrations applied" }));
process.exit(0);
