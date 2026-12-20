# Tournament Standings

A daily tournament leaderboard with REST and GraphQL views, deterministic tie breaks and a UTC publication window.

## Run locally

Requires Node.js 26 and npm.

```sh
npm ci
npm test
npm start
```

Open `http://127.0.0.1:4100/standings` or append `?view=summary` to omit country, levels and timestamps. Query individual fields with this command.

```sh
curl -G http://127.0.0.1:4100/graphql --data-urlencode 'query={latest{player heroes{name level} points}}'
```

From midnight through 21:59 UTC the API shows the previous day's results. During the two-hour blackout REST returns 204 and GraphQL returns a null field. Scores descend by points, then favor the earliest timestamp and finally the player name.

The application injects a clock and a per-day score reader. Replace the synthetic reader in `src/main.ts` to connect a data store. Integration tests open an ephemeral loopback server and move the clock across the cutoff.
