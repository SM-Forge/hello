import { createApp } from "./app.js";
import { connect } from "./db.js";

const port = Number(process.env.PORT ?? 8080);
const server = createApp(connect()).listen(port, () => {
  console.log(JSON.stringify({ level: "info", msg: "listening", port }));
});
for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
