import { createServer } from "node:http";
import { buildSchema, graphql } from "graphql";
import type { latest } from "../application/latest.ts";
const schema = buildSchema(`
 type Hero {name:String!,level:Int!}
 type Score {player:String!,country:String!,points:Int!,heroes:[Hero!]!,achievedAt:String!}
 type Query {latest:[Score!]}
`);
export function server(load: ReturnType<typeof latest>) {
  return createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    function reply(code: number, body?: unknown) {
      res.writeHead(code);
      res.end(JSON.stringify(body));
    }
    try {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method !== "GET") return reply(405, { error: "GET only" });
      if (url.pathname === "/standings") {
        const rows = await load();
        if (!rows) return reply(204);
        if (url.searchParams.get("view") === "summary")
          return reply(
            200,
            rows.map(({ player, heroes, points }) => ({
              player,
              heroes: heroes.map((h) => h.name),
              points,
            })),
          );
        return reply(200, rows);
      }
      if (url.pathname === "/graphql") {
        const source = url.searchParams.get("query") ?? "";
        if (source.length > 2000)
          return reply(414, { error: "Query too long" });
        let once: ReturnType<typeof load> | undefined;
        const result = await graphql({
          schema,
          source,
          rootValue: { latest: () => (once ??= load()) },
        });
        if (result.errors)
          return reply(400, { error: "Unable to resolve query" });
        return reply(200, result);
      }
      reply(404, { error: "Missing endpoint" });
    } catch {
      reply(503, { error: "Standings unavailable" });
    }
  });
}
