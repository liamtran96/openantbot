# Plan: The event bus, the fold and the streamed reply

The proposals from the research file
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md)
(batch 2, reference commit 3aec210; updated on 2026-12-02 with the commits
from `fa1a92378` to `54a74441f`, the tag v0.1.190, and on 2026-12-05 to
commit `26a102f16`, the tag v0.1.195, with the commits from `eb9059671`
only; and on 2026-12-06 by batch 23 at `68e42e6e61`, with the notes of
batches 20 to 22 only. Batch 24 updated it on 2026-12-07 at `741b0e8684`. Batch 25 updated it on 2026-12-08 at `551b3a887f`, after v0.1.199. Batch 26 updated it on 2026-12-12 at `3597bf62b6` (v0.1.201), with P1863. The commits from 3aec210 to `fa1a92378` and from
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

## The update of batch 25, at `551b3a887f` (v0.1.199 and after)

The source is the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/event-bus-fold.md`](../research/features/event-bus-fold.md).
Each line of the reference here is at `551b3a887f`. The bus, the fold and
the feed of the reference do not change in the range. The update gives one
new proposal, P1747.

- **P28 (a slow window reloads, no replay):** no change. The lines move:
  the graceful close of a revoked session is at `server/index.ts:4610-4617`,
  and the replay at `:14392-14397`. `server/sse-fanout.ts` does not change.
- **P29 (one payload enum):** no change. The field `away` of a stream is
  at `server/index.ts:4560`. A room thread summary now carries its last 2
  replies, but only through a GET route, not a frame
  (`server/routes/channels.ts:222-230`; `551b3a887f`). So no new payload
  kind is needed.
- **Note for the turn end (no proposal):** since `941cbffb64` the
  reference asks for a closing screen picture only after a tool that acts
  on the screen or asks for a picture, not after a browser tool that only
  opens or scrolls pages (`shared/tool-surface.ts:63-74`,
  `server/index.ts:7327-7331`). If our fold waits for a closing picture
  before "busy" ends, the same rule decides when to wait.

### New proposal

- **P1747 (plan, step 8). A thread made ahead is a state of the thread row,
  and the fold reads it.**
  - **Problem in the reference:** since `bfefcb28e6` a blank chat makes its
    conversation ahead of the first message, and the server keeps it out
    of every frame and list while it is empty
    (`server/prepared-threads.ts:52-54`, `server/index.ts:2864`). But the
    record of which threads are made ahead is a map in memory, saved to a
    separate file with `durable: false`, and a write error is dropped
    (`server/prepared-threads.ts:30`). At start, a file that does not parse
    makes `restore` do nothing (`:76`), and the next `add` writes over the
    file (`:46-49`). The threads of the last run then stay as empty
    conversations that each list and frame shows. The same occurs after a
    crash between the creation of the thread and the file write. From a
    read of the code; nobody ran it. Section 5 of `changelog.md`: "State
    lost at a restart or a crash" and "A file written over after a failed
    read".
  - What: when we add a thread that is made ahead, the core writes it with
    a field `prepared_at` on the thread row, in the same transaction as
    the thread and its event. The fold and each list leave out a thread
    with `prepared_at` set and no message. The first message clears the
    field in the transaction that adds the message. At start, the core
    deletes each thread that has `prepared_at` set and no message. A
    sweep deletes those older than a limit. No second file holds this
    state.
  - Why: the rule of `AGENTS.md` ("every state change in the runtime
    writes the row and its event in one transaction") then also covers
    "hidden". A crash or a damaged file can no longer turn a hidden thread
    into a visible empty one, and no read failure can lead to a write over
    good data.
  - Test: with the in-memory store, make a thread ahead, drop the core
    without a clean stop, start it again, and check that the thread is
    gone and that no frame named it.
  - Source: `server/prepared-threads.ts:9`, `:11`, `:30`, `:37`,
    `:46-60`, `:73-82`; `server/routes/tasks.ts:251`, `:268`;
    `server/index.ts:1655`, `:2864`, `:12097`.

## The update of batch 26, at `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in the research file, section "Changes up to `3597bf62b6`
(v0.1.200 and v0.1.201)". Each line number here is at `3597bf62b6`. The
bus and the fold do not change in the commits that this file reads. The
first snapshot of the window now carries the cursor of the stream
(`a884cb77c3`, in v0.1.200). This gives facts for P28 and P1747, and one
new proposal, P1863.

- **P28 (a slow window reloads, no replay):** P28 says "a window that
  opens reads first, then listens". The reference now does the same on a
  cold load, but it closes the gap between the read and the listen with
  the cursor: `GET /api/bots` answers the cursor of the stream at the time
  of the read (`server/routes/threads.ts:132-134`, `server/index.ts:11906`),
  and the stream opens with that cursor as `since`. The server replays the
  frames after it, or says `resumed: false` (`server/index.ts:14353-14363`).
  Without a cursor or a replay, a change between the read and the start of
  the listen is lost. P1863 gives our way to close that gap.
- **P1747 (a thread made ahead is a state of the thread row):** the
  problem stays. The record is still a map in memory, saved with
  `durable: false` (`server/prepared-threads.ts:30`). `3e5879251c` adds a
  second set in memory, `going`, for the threads that are being removed
  (`:32`, `:41-44`), and a new query `unlisted` (`:59-62`). The lines of
  the source list of P1747 move: `:37` is `:38`, `:46-60` is `:50-68`,
  `:73-82` is `:81-90`; `server/index.ts:1655` is `:1659`, `:2864` is
  `:2875`, `:12097` is `:12078`. `server/routes/tasks.ts` does not move.
- **Note for the turn end (no proposal):** the closing picture lines of
  batch 25 move: `server/index.ts:7327-7331` is `:7317-7321`.
- **Note (no proposal):** `3ae5232968` adds three runtime events for the
  subagents of a bot (`server/thread-events.ts:206-212`) and a bus
  listener before the fold (`server/index.ts:6223`). This file did not
  read them. If they change the fold, P27 and P29 get the facts in a later
  batch. (The catch-up after batch 26 reads them. The facts are in the
  research file, section "Changes up to `3597bf62b6`", point 5, and below.)
- **P27 (the runner owns the end of a turn), catch-up after batch 26:** the
  reference adds one more listener whose place matters. The subagent rows
  listener runs before the fold (`server/index.ts:6223`). At
  `turn.completed` it sets each running child to `failed`
  (`server/host/subagent-messages.ts:66-72`). The fold drops `subagent.*`
  of a goal coordinator turn at `:6264`, but the listener has no such
  check. With P27, the runner settles the children in the step that ends
  the turn.
- **P29 (one payload enum), catch-up after batch 26:** three new runtime
  kinds, `subagent.started`, `subagent.updated` and `subagent.completed`
  (`packages/phone-protocol/src/runtime-events.ts:140-158`). Only the Claude
  driver sends them (`server/runtime/capabilities.ts:66`).
- **Section 8, point 9 of the research (one place redacts live text),
  catch-up after batch 26:** the server now masks the live text of
  `subagent.*` events (`server/harness/public-reply.ts:14`), with no bot,
  so every held value is masked (`server/redact.ts:17`). A `content.delta`
  is still not masked by the server. This is one more case for one
  redaction function in `bot-core`.

### New proposal

- **P1863 (plan, step 7, with P28). The first read of the window and its
  subscription to events are one step, with a sequence number.**
  - Kind: follow the reference, adapted to our core.
  - The reference: the snapshot answer has the cursor
    `` `${STREAM_ID}:${lastSeq}` ``, read in the same synchronous pass as
    the list of bots (`server/routes/threads.ts:130-140`). `broadcast` adds
    one to `lastSeq` and stores the frame in one synchronous pass too
    (`server/index.ts:4666`, `:4673`). A cursor of another run gives
    `resumed: false` (`server/host/event-stream-cursor.ts:9`). The window
    applies the snapshot, then opens the stream from its cursor.
  - What: our core is Rust with many threads, so "the same synchronous
    pass" does not hold by itself. Each event that the core sends to the
    window gets a number from one counter. The command that gives the
    first snapshot takes the store lock, reads the state and the counter,
    and subscribes the window to the event channel before it lets the
    lock go. The window drops each event with a number at or below the
    number of the snapshot. If the channel lags (P28), the window reads a
    new snapshot by the same command. The core gives an event its number
    in the transaction that writes the row and the event (the rule of
    `AGENTS.md`), so a change and its number are never apart.
  - Why: no change can come between the read and the subscription, and a
    change that the snapshot already has is not applied two times. This
    is the guarantee of the reference, without its replay buffer.
  - Test: with the fake driver, send events from a second task while the
    window asks for its first snapshot, many times. The state of the
    window after all events must equal the state of the store each time.
  - Source: `server/routes/threads.ts:83`, `:130-140`;
    `server/index.ts:4663-4681`, `:11906`, `:14342-14367`;
    `server/first-snapshot-cursor.e2e.test.ts:7-38`.
