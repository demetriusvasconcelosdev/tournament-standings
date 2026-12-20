import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { latest } from "../src/application/latest.ts";
import { rank } from "../src/domain/tournament.ts";
import { sample } from "../src/infrastructure/sample.ts";
import { server } from "../src/http/server.ts";
test("the blackout skips the data source, even at 22:00 sharp", async () => {
  for (const time of ["22:00:00", "23:59:59"]) {
    assert.equal(
      await latest(
        async () => assert.fail(),
        () => new Date("2026-01-01T" + time + "Z"),
      )(),
      null,
    );
  }
});
test("midnight crosses years and ties favor earlier scores", async () => {
  const rows = await latest(sample, () => new Date("2026-01-01T00:00:00Z"))();
  assert.equal(rows?.[0].achievedAt, "2025-12-31T20:07:00Z");
  assert.equal(rank(rows!.map((r) => ({ ...r, points: 1 })))[0].player, "Sam");
});
test("REST and GraphQL enforce the same publication policy", async (t) => {
  let date = new Date("2026-02-01T21:59:59Z");
  const app = server(latest(sample, () => date)).listen(0, "127.0.0.1");
  t.after(() => {
    app.close();
  });
  await once(app, "listening");
  const root = "http://127.0.0.1:" + (app.address() as { port: number }).port;
  const query =
    root + "/graphql?query=" + encodeURIComponent("{latest{player points}}");
  const summary = await (await fetch(root + "/standings?view=summary")).json();
  assert.deepEqual(summary[0].heroes, ["Sol", "Pico"]);
  assert.equal(
    (await (await fetch(query)).json()).data.latest[0].player,
    summary[0].player,
  );
  date = new Date("2026-02-01T22:00:00Z");
  assert.equal((await fetch(root + "/standings")).status, 204);
  assert.equal((await (await fetch(query)).json()).data.latest, null);
});
