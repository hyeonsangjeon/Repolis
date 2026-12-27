# Repolis realtime — Cloudflare Workers backend

This Worker shares the presence protocol and visitor counters with the
PartyKit backend in `../party/`. Its `world` room also offers daily game
rankings and Lantern Relay through the same WebSocket. The room uses
SQLite-backed Durable Objects. `REPOLIS_MONTHLY_CAP` counts new connections
per room. The counter is persisted in batches and other usage can incur costs.

## Deploy (2 commands)

```bash
cd cloudflare
npx wrangler login      # opens Cloudflare's own login in your browser → Allow
npx wrangler deploy     # prints your URL, e.g. https://repolis-rt.<you>.workers.dev
```

(First time only: create a free account at https://dash.cloudflare.com — no card.)

## Turn it on for every visitor

Take the deployed URL and use its `wss://` form, then set `services.realtime`
in `../repolis.config.js` and push:

```js
realtime: canonicalServices ? 'wss://repolis-rt.<you>.workers.dev' : '',
```

Now the HUD badge shows **🟢 현재 · 오늘 · 누적** for everyone, and visitors see
each other's avatars. With the configured default empty the site just runs solo (🟢 1).

## Local test (no login)

```bash
cd cloudflare
npx wrangler dev        # serves ws://localhost:8787
```

Then open the site pointed at it:
`http://localhost:8910/index.html?rt=ws://localhost:8787`

## Notes

- `today` / `total` are stored in the Durable Object's SQLite, so they survive
  restarts. `live` is the count of currently-open sockets.
- "today" uses the UTC date.
- The JSON-over-WebSocket presence protocol is shared with `../party/repolis.js`
  and `../scripts/dev_realtime.mjs`.
- The room broadcasts an authoritative `{t:'sync', ids, live}` roster every ~15s
  (Durable Object alarm, only while someone's connected). The client drops any
  avatar not in it, so a missed `leave` (network blip / worker eviction) can't
  leave a **ghost avatar** circling forever — it self-heals within one cycle.

## Today's Lagoon rankings

The Cloudflare `world` room advertises `lagoon: 1` in its welcome message.
After joining, send `{t:'lagoon', rid, game, day, player}` to read a board.
Use a positive integer request ID, a [game key](../assets/lagoon-ranking.js),
the Seoul date (`YYYY-MM-DD`) and an empty player string for a public read.
Submitting a personal best adds a two-integer `mark` and requires a random
32-character lowercase hex player token for that day. Reuse the token to
see your own place. Scores are self-reported and checked against game limits.

Only the requester receives the top ten, their own rank and the player count.
Ties share a rank. Public entries show numbered aliases. No avatar name or
postcard text is used. Each board holds up to 2,000 daily entries. The first
valid request after midnight in Korea clears older scores and tokens. The
visitor counters still use UTC. Run `node scripts/test-lagoon-room.mjs` from
the project root to test the protocol with in-memory SQLite.

## Lantern Relay

The optional [Lantern room](src/lantern-room.js) shares the world socket.
After a welcome advertising `lantern: 1`, an explicit landing request returns
up to seven waiting boats and the houses lit since Monday 00:00 KST. Boat
signals use a house number and three signs. A local random receipt lets the
sender recover a reply. Other players receive no receipt, name, caption or
photo. Only the latest receipt is kept on this device. Clearing the notebook
removes the local receipt. Boats already sent expire on the room’s schedule.
This is casual play with no proof of unique identity.

The room accepts up to 512 boats each day. On the first relay request of a
new Korean day it drops expired boats and receipts. A boat lives through the
day after launch, and a delivered receipt through the day after delivery.
SQLite also holds up to seven weekly lights. Score and visitor tables are
independent. Single-device deliveries do not update the room.

For simultaneous play the navigator shares a six-digit code with a pilot.
Rooms have two minutes to fill and four minutes to finish. Up to 64 pairs
live in memory. The room checks role, turn and order on each of five gates.
Leaving, disconnecting or timing out ends the pair. Reconnecting after
a room restart requires a new code. Run `node scripts/test-lantern-room.mjs`
from the project root with Node 24 for the in-memory SQLite fixtures.

## Admin (kick a stray / ghost avatar)

Token-gated endpoints, off by default. Set a secret first (never commit it):

```bash
cd cloudflare
npx wrangler secret put ADMIN_KEY      # paste a strong random value
npx wrangler deploy
```

Then, from a trusted shell:

```bash
BASE=https://repolis-rt.<you>.workers.dev
# who's in the room right now?
curl "$BASE/__admin/peers?key=$ADMIN_KEY"
# force-disconnect someone by display name (or id=), optionally ban ≤1h
curl "$BASE/__admin/kick?key=$ADMIN_KEY&name=Guest-7500&ban=300"
```

`/__admin/peers` returns `{live, peers:[{id,name,x,z,yaw}], bans}`.
`/__admin/kick` closes matching sockets (code 4001), broadcasts a `leave`, and
with `&ban=<secs>` lays a short in-memory ban. Responses: **501** if `ADMIN_KEY`
is unset (fails safe), **403** on a bad key, **400** with no `id`/`name`. The ban
is in-memory (lost on DO eviction) — fine for short nuisance blocks, not a
permanent ban list.
