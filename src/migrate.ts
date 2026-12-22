import { connect } from "./db.js";

// Run by the chart's PreSync Job (migrations.enabled). Idempotent.
const db = connect();
if (!db) throw new Error("DATABASE_URL is not set");
await db.query(
  "create table if not exists visits (id bigserial primary key, at timestamptz not null default now())",
);
console.log(JSON.stringify({ level: "info", msg: "migrations applied" }));
process.exit(0);
