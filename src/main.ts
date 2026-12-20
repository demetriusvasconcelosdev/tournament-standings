import { server } from "./http/server.ts";
import { latest } from "./application/latest.ts";
import { sample } from "./infrastructure/sample.ts";
server(latest(sample)).listen(4100, "127.0.0.1", () =>
  console.log("Listening on http://127.0.0.1:4100/standings"),
);
