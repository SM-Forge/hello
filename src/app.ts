import { createServer, type Server, type ServerResponse } from "node:http";
import type { Db } from "./db.js";

// Minimal Prometheus text exposition; swap for prom-client when you need histograms.
let requests = 0;

const json = (res: ServerResponse, status: number, body: unknown) =>
  res
    .writeHead(status, { "content-type": "application/json" })
    .end(JSON.stringify(body));

export function createApp(db?: Db): Server {
  return createServer(async (req, res) => {
    requests += 1;
    try {
      if (req.url === "/health") {
        if (db) await db.query("select 1");
        json(res, 200, { status: "ok", database: db ? "ok" : "none" });
      } else if (req.url === "/metrics") {
        res
          .writeHead(200, { "content-type": "text/plain; version=0.0.4" })
          .end(
            `# TYPE http_requests_total counter\nhttp_requests_total ${requests}\n`,
          );
      } else if (req.url === "/") {
        if (!db) return json(res, 200, { service: "hello" });
        const { rows } = await db.query(
          "with v as (insert into visits default values returning id) select (select count(*) from visits) + 1 as visits",
        );
        json(res, 200, { service: "hello", visits: Number(rows[0]?.visits) });
      } else {
        res.writeHead(404).end();
      }
    } catch (err) {
      console.error(JSON.stringify({ level: "error", msg: String(err) }));
      json(res, 503, { status: "error" });
    }
  });
}
