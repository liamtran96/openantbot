# Plan: The event bus, the fold and the streamed reply

The proposals from the research file
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md)
(batch 2, reference commit 3aec210; updated on 2026-12-02 with the commits
from `fa1a92378` to `54a74441f`, the tag v0.1.190, and on 2026-12-05 to
commit `26a102f16`, the tag v0.1.195, with the commits from `eb9059671`
only; and on 2026-12-06 by batch 23 at `68e42e6e61`, with the notes of
batches 20 to 22 only. Batch 24 updated it on 2026-12-07 at `741b0e8684`. The commits from 3aec210 to `fa1a92378` and from
`54a74441f` to `eb9059671` are not read). The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 7, 8.
- **State:** open. No proposal is decided.

## Proposals

- **P1 (step 2). An item identifier on each content event.** Add `ItemId` to
  `ids.rs`. `ContentDelta` and `ItemCompleted` get a mandatory `item_id`. The
  driver or the runner makes it (D17). In step 8, a unique index on
  `(thread_id, item_id)` makes a second `item.completed` a no-op.
  - Why: the compiler refuses a delta with no item. The reference stores a
    second row for a second `item.completed`, and keeps an old code path for
    events with no id.
  - Source: `event-bus-fold.md` 8.4, 8.5. `server/index.ts:6351`,
    `src/state/live-reply.ts:118-123`.
  - Changes: PR 2.5. D20 gets `item_id`. The D20 open risk about an event
    identifier and a time stays open (P39).

- **P27 (step 7). The runner owns the end of a turn.** The runner folds the events of
  a turn and publishes one "turn settled" fact after the state changes. The
  bus only delivers. "Busy" ends in the same step that stores the end.
  - Why: the reference depends on the order of about 20 `bus.subscribe`
    calls, and one of its own comments about that order is wrong.
  - Source: `event-bus-fold.md` 8.1, 8.2. `server/index.ts:5041`, `:7031`,
    `:6786-6787`.
  - Changes: PR 7.2.

- **P28 (step 7). A slow window reloads. No replay.** A receiver that falls behind
  gets `RecvError::Lagged`. The desktop task then sends one "reload" event,
  and the window reads the thread again. A window that opens reads first,
  then listens.
  - Why: one recovery path in place of three.
  - Source: `event-bus-fold.md` 8.7, 8.8.

- **P29 (step 7). The Tauri payload is one `serde` enum in `bot-protocol`.** No code
  adds a field by hand.
  - Source: `event-bus-fold.md` 8.10. `index.ts:4677`, `sse-fanout.ts:46`.
  - Changes: PR 7.4.

- **P30 (step 7). A failed turn always shows.** The window makes the error row from
  `TurnCompleted { outcome: Failed }`, with the text of the `runtime.error`
  before it or a general text.
  - Why: the reference shows nothing for a failure with no `runtime.error`.
  - Source: `event-bus-fold.md` 8.11. `index.ts:6627-6636`.
  - Changes: PR 7.5.

## Notes for later steps

No decision now. "Accept" for a row means: keep it as a choice of its
step when that step is split into pull requests.

| # | Step | Note | Source |
|---|---|---|---|
| P37 | 8 | The terminal mark and the idle thread in one transaction, then one drain | `event-bus-fold.md` 8.2 |
| P39 | 8 | An event identifier and a time on each stored event (D20 open risk) | `event-bus-fold.md` 7.3 |

## The update to `54a74441f` (v0.1.190)

The source is the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md).
It covers the commits from `fa1a92378` to `54a74441f`. Each line of the
reference here is at `54a74441f`. The update gives no new proposal. The
WebSocket feed of the reference is for a browser over HTTP, and D10 has no
such path now. Each change of the range is a new fact below.

## New facts at `54a74441f` for proposals that exist

- **P28:** the reference now sends a replay through the same `send` as a
  live frame, with the 4 MiB limit, and it stops at the first send that
  fails (`server/index.ts:14417-14423`, `server/routes/event-feed.ts:25`,
  `:48`). Before v0.1.190 the replay had no size check. The reference still
  has the three recovery paths (replay, close, reload). P28 stays: one
  reload in place of a replay.
- **P29:** frames with no id grow in number in the reference: `ping`,
  presence (`server/host/team-presence-host.ts:67-70`) and, in v0.1.190,
  `live.codex.progress` (`server/sse-fanout.ts:43-49`). Each has its own
  rule for who gets it. `seq` is still added outside the frame type
  (`numberedJson`, `server/index.ts:4670`). The socket envelope type allows
  `ping` (`shared/wire.ts:8-12`), but the server writes the envelope text by
  hand (`server/routes/event-feed.ts:52`). This is a reason for P29: one
  `serde` enum, with a field that says "live only, no replay".
- **A note for PR 7.4 (step 7), not a proposal:** the reference now has one writer interface for each
  transport, `EventWriter { send(kind, json, id?): boolean; close() }`
  (`server/routes/event-feed.ts:7-10`), and one function that decides what
  each stream gets, for live and replayed frames (`streamJson`,
  `server/index.ts:4693-4707`). Our bus-to-window code in
  `bot-desktop/src/events.rs` can follow this: one trait that the Tauri
  emitter implements, and that a browser transport can implement later.
- **Section 8, point 12 of the research ("do not copy"):** the shared
  heartbeat timer of the reference loses each error of a tick in an empty
  `catch {}` (`server/sse-fanout.ts:66-68`).
- **A note for a later browser path:** a revoked session closes its SSE
  streams and its sockets at once (`server/index.ts:4617-4627`). An expired
  session closes a socket at its next send (`server/routes/event-feed.ts:48`),
  but an SSE stream only at the next prune of the sessions, up to one
  heartbeat of 15 s (`server/sse-fanout.ts:110`, `server/sessions.ts:706-708`).
  If a browser path comes later, one check of the session before each
  frame, for each transport, closes this gap. No release problem names it,
  so it is a judgment call for that later step.

## The update to `26a102f16` (v0.1.195)

The source is the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md).
Each line of the reference here is at `26a102f16`. The update gives no new
proposal: the bus, the fold and the stream did not change.

- **P29:** the stored reply got one more optional field, `media`
  (`packages/phone-protocol/src/wire.ts:595`). With P29 a new card is one
  more variant of the `serde` enum, checked by the compiler on both sides.
- **P28:** no change. The replay and the reload paths of the reference are
  the same.

## The update of batch 23, at `68e42e6e61` (v0.1.198)

The source is the section "Changes up to `68e42e6e61` (v0.1.198), batch 23"
of
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md).
Each line of the reference here is at `68e42e6e61`. The update gives no new
proposal.

- **P1 (an item identifier, and a unique index in step 8).** Since v0.1.194
  the reference finds the activity row of a tool by its thread, its turn
  and its item id, not by the thread and the item id
  (`server/host/tool-turn-messages.ts:11-34`, `server/index.ts:6384`,
  `:6411`; `5ffaf742b3`). The text items of a reply already put the turn
  in the id, because engines use an id such as `m1` again in each turn
  (`server/harness/text-items.ts`, section 3.4 of the research file). So
  the unique index of P1 on `(thread_id, item_id)` holds only when the
  item id is unique in its thread. P1 must say which: the driver or the
  runner makes an item id that is unique in the thread, or the index is on
  `(thread_id, turn_id, item_id)`.
- **P27 (the runner owns the end of a turn).** The reference drops the tool
  items of a turn at four places: the turn end, the clear of the digest
  state, a retired turn and a detached engine
  (`server/index.ts:6250`, `:5383`, `:2266`, `:11684`). With P27 the runner
  that folds the turn drops them in the one step that ends the turn.
- **Section 8, point 9 of the research (one place redacts live text).**
  Since v0.1.198 the fold masks the saved reply, the tool input and the tool
  output for the bot of the event (`server/index.ts:6237`, `:6294`,
  `:6391`, `:6408`; `6a5d8a1370`). Deltas are still not masked by the
  server (`server/harness/public-reply.ts:1-3`). If we take that point,
  the redaction function in `bot-core` takes the bot of the thread as an
  argument from the first version.

## The update of batch 24, at `741b0e8684` (after v0.1.198)

The source is the section "Changes up to `741b0e8684` (after v0.1.198)" of
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md).
Each line of the reference here is at `741b0e8684`. The update gives no new
proposal.

- **P28 (a slow window reloads, no replay).** Since `9432e777e5` the
  reference aborts a slow SSE stream. It destroys the socket and drops the
  queued output (`server/sse-fanout.ts:23-33`, `:42-44`, `:126-128`).
  Before, it ended the stream and still sent that output. A graceful end
  is kept only for a stream that the server closes on purpose
  (`:123-125`, `server/index.ts:4611-4618`). So the reference also drops
  what a slow receiver did not get. The receiver then connects again and
  gets the replay (`server/index.ts:14411-14416`). P28 keeps one path: a
  receiver that falls behind gets nothing more from the old stream, and the
  window reads the thread again. P28 stays.
  Our desktop needs no socket. If a later remote client gets a stream, it
  closes a slow stream at once and does not drain it.
- **P29 (one payload enum).** A stream of the reference now has the field
  `away`, set by the phone (`server/index.ts:4561`). It is state of the
  server, not part of the frame. P29 does not change. The notifications
  plan has the proposal P1679 for it.
