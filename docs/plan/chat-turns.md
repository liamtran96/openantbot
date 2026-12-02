# Plan: One chat turn from send to reply

The proposals from the research file
[`../research/features/chat-turns.md`](../research/features/chat-turns.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 2, 3, 7, 8, 14.
- **State:** open. No proposal is decided.
- **Updated on 2026-12-02 to reference commit `54a74441f`** (v0.1.190).
  New proposals: P1107 to P1110, in the section "Proposals of v0.1.190". P3
  and P6 have new facts. The labels P1107 to P1110 are labels of batch 17. The
  main session gives the P-numbers.

## Proposals

- **P2 (step 3). The runtime makes the turn identifier.** The runtime makes the
  `TurnId` before it calls the driver, and puts it in `TurnRequest`.
  - Why: less code. In the reference the driver makes the identifier, and
    events can arrive before the server knows it. The server needs a
    quarantine, a registry of early completions and 4,096 retired
    identifiers.
  - Source: `chat-turns.md` 8.1. `server/turn-dispatch-guard.ts:23-162`,
    `server/index.ts:2303`, `:8370-8375`.
  - Changes: PR 3.3, PR 7.2, a line in D17.

- **P3 (step 2). The thread is the unit of "busy".** Change D8 "One turn per bot at a
  time" to "one turn per thread at a time". The bot has no busy flag. The
  state of a thread is one enum, for example `Idle`, `Starting`,
  `Running { turn }`, `WaitingOnPerson { turn }`, with one function for each
  change. Rooms and several bots (step 14) use the same unit.
  - Why: the compiler refuses "busy with no turn". The plan that D8 cites
    was replaced in the reference on 2026-09-09. The reference changed
    "busy" in three steps (v0.1.81, v0.1.83, v0.1.86).
  - Source: `chat-turns.md` 7, 8.2, 8.7. `changelog.md` sections 6 and 7.
    `server/store.ts:122`, `server/index.ts:2179-2181`, `:9562`,
    `server/room-member-lock.ts:1`.
  - Changes: D8, or a new decision. Step 7 (in memory) and step 8 (store).
  - (Changed in v0.1.190) The comment at `server/index.ts:9562` is gone.
    The reference moved toward this proposal: the unit of a room turn is
    now the bot and the room thread (`server/room-member-lock.ts:2`, `:7`,
    `server/index.ts:4151-4153` at `54a74441f`). It still has two counts
    for the threads of one bot. P3 stands. P1107 adds the rule for rooms.

- **P6 (step 3). No wait without a limit.** A `Deadline` type that has no "infinite"
  value. Each wait on an engine takes one. `TurnRequest` has a deadline.
  - Why: "a turn or a wait that does not end" is in 6 of 6 periods of the
    history. In the reference, `guardTurnDispatch` has no timeout, and a turn
    that waits on a person has no limit.
  - Source: `chat-turns.md` 8.4. `changelog.md` sections 5 and 7.
    `server/turn-dispatch-guard.ts:16`, `server/turn-watchdog.ts:246`,
    `server/index.ts:4924`.
  - Changes: a new PR 3.4. The fake driver moves to 3.5, and the interrupt
    test moves to 3.6. A new decision.
  - (Changed in v0.1.190) A new wait of the reference has a limit: the
    choice of a reasoning level stops after 1,500 ms
    (`server/decider/turn-effort.ts:7` at `54a74441f`). The release after
    a room time-out still has no limit (`server/index.ts:10247-10250`).
    P1108 gives it one.

- **P8 (step 3). Cancel by type.** `send_turn` stops at the next `await` when its
  stream is dropped or a `CancellationToken` fires. No check after each
  `await` by hand.
  - Why: less code. The reference checks a claim by hand in seven places.
  - Source: `chat-turns.md` 8.3. `server/index.ts:7683-7699`, `:7813`,
    `:8183`, `:8239`, `:8313`.
  - Changes: PR 3.3.

- **P9 (step 3). Refusals reach the window with their code.** The `DriverError` enum
  and the runtime refusals go to the window as a typed value, not as text.
  - Why: the reference loses `thread_busy` and `thread_limit` in its general
    HTTP error handler.
  - Source: `chat-turns.md` 8.5. `server/index.ts:15058`.
  - Changes: PR 3.2, PR 7.3.

- **P31 (step 7). `send_message` takes a `ThreadId` and has a length limit.** The
  selected thread is not an input. The command refuses a very large paste.
  - Source: `chat-turns.md` 8.9, 8.10. `server/index.ts:7469`,
    `server/message-text.ts:2-5`.
  - Changes: PR 7.3.

## Gaps that have no step

- **P35. Stop.** The trait has `interrupt` (3.3), but no command and no
  button calls it. Add PR 7.7: a Tauri command that requires a `TurnId`, and
  a Stop button. The command refuses a Stop with no `TurnId`.
  - Why: in the reference a Stop that names no turn stops whatever runs.
    After a reload that can be a queued turn that just started.
  - Source: `chat-turns.md` 7, 8.8. `server/person-stops.ts:51-55`.

- **P36. A watchdog for a turn that goes quiet.** A stop by a time limit
  needs its own outcome or reason, not `Interrupted`, because no person
  pressed Stop. With P6 it can be a deadline in the runtime.
  - Source: `chat-turns.md` 7. `server/index.ts:4956-4963`.
  - Changes: a PR in step 8, or a note for later.

## Notes for later steps

No decision now. "Accept" for a row means: keep it as a choice of its
step when that step is split into pull requests.

| # | Step | Note | Source |
|---|---|---|---|
| P38 | 8 | The user row and the start of the turn in one transaction | `chat-turns.md` 8.6 |
| P51 | 14 | Text that opens a turn comes from stored data, also for rooms | `chat-turns.md` 8.11 |

## Proposals of v0.1.190

Lines are at `54a74441f`.

- **P1107 (step 2 with P3, and step 14). One count of threads for each bot,
  for 1:1 threads and room threads.** A bot can run a room turn in a free
  room thread. The count of its busy threads must be under its thread
  limit. A busy 1:1 thread uses one place of the limit. It does not
  block all room turns.
  - **Problem in the reference:** One busy 1:1 thread of a bot blocks each
    room turn of that bot. This is true also far under its thread limit
    (`server/store.ts:1629-1632`, used at `server/index.ts:4151-4153`). The
    room limit counts only the other room threads (`server/index.ts:4152`).
    So one long 1:1 turn holds every room of the bot. The release problems:
    "One slow or stuck part blocks all the others" (v0.1.114, v0.1.136) and
    "'Busy' and races between bots" (v0.1.81, v0.1.180).
  - Why: better than the reference. One rule for all threads is also less
    code than two counts.
  - Source: `chat-turns.md`, point 1 of the section "Changes up to
    `54a74441f`". `server/room-member-lock.ts:2`, `:7`,
    `server/bot-thread-limits.ts:21-24`.
  - Changes: P3 and step 14. No change before step 14.

- **P1108 (step 14). The sweep checks a stale room speaker by its room
  thread, and the release after a time-out has a limit.** The sweep
  removes a speaker when its room thread has no live turn. The work of the bot in other
  threads does not keep it. The release after a time-out takes a
  `Deadline` (P6), and at that limit it removes the speaker and writes the
  reason.
  - **Problem in the reference:** The sweep keeps a speaker while the bot
    is busy anywhere (`server/host/room-speaker.ts:30`,
    `server/index.ts:3482`). Since v0.1.190 one bot works in several room
    threads, so a dead speaker in one thread stays while the bot works in
    another. After a time-out, the release tries again each 1 s with no
    limit (`server/index.ts:10247-10250`). Meanwhile the room activity stays
    `working` (`:10259-10262`). So the room can show "working" with no
    turn. The release problems: "A turn or a wait that does not end"
    (v0.1.151, v0.1.182) and "'Busy' and races between bots" (v0.1.81).
  - Why: better than the reference. The reference has a sweep for this
    problem, but its busy check is too wide.
  - Source: `chat-turns.md` section 9 (the release after a room time-out).
  - Changes: step 14. P6 gets one more wait to cover.

- **P1109 (no step). If we add a reasoning level for each message, keep it
  for the engine session.** This is a judgment call. The reference has a
  helper job "Auto effort" that is off by default. It chooses a level for
  each message, with a limit of 1.5 s (`server/decider/turn-effort.ts:7`).
  If we take it, the level changes only when a new engine session starts,
  and the turn row and its event keep the chosen level.
  - **Problem in the reference:** A new level for one message makes the
    server build a Codex thread again, not resume it
    (`server/resume-plan.ts:28-31`). The settings text says that a new level
    restarts a Claude session (`src/locales/en.json:4444`). So the level can
    change at each message and lose the warm session each time. The turn
    does not keep the chosen level, so the person cannot see it. The release
    problem: "Engine sign-in and CLI changes" (a session that the engine
    cannot resume). This is a judgment call: the reference added the job in
    v0.1.190, and no release reports this problem yet.
  - Why: a judgment call. The author can keep the reference.
  - Source: `chat-turns.md`, point 2 of the section "Changes up to
    `54a74441f`". `server/index.ts:7679`, `server/decider/index.ts:77-85`.
  - Changes: none now. A note for the step that adds a helper model.

- **P1110 (step 3). The clock line is a field of `TurnRequest`, and the
  driver puts it in the text.** Follows the reference. The reference puts
  the clock line at the end of a Codex message. The reason: Codex names a
  ChatGPT-account session from the first line of the first message
  (`server/turn-clock.ts:50-59`, `server/drivers/codex.ts:1329`). Other
  engines keep the clock first (`server/turn-clock.ts:45-48`). A field, not
  a prefix of the text, lets each driver choose the place without a parse
  of the text.
  - Why: follows the reference (a rule of the vendor). The field is a small
    judgment call: the reference finds the clock line again in the text.
  - Source: `chat-turns.md`, point 3 of the section "Changes up to
    `54a74441f`".
  - Changes: PR 3.3 (the `TurnRequest` type).
