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
- **Updated on 2026-12-03 for `b73c43d5e..eb9059671`** (v0.1.193). New
  proposals: P1262 and P1263, in the section "New proposals from the update
  to `eb9059671`". P6 and P9 have new facts.
- **Updated on 2026-12-05 to reference commit `26a102f16`** (v0.1.195).
  This update read only `eb9059671..26a102f16`. New proposals: P1467 and
  P1470, in the section "New proposals from the update to `26a102f16`". P9
  and P38 have new facts. 
- **Checked on 2026-12-08 at reference commit `551b3a887f`** (v0.1.199
  and after). The two chat commits of batch 25, `9ad7c8677e` and
  `37e62952ef`, do not change the path of a turn from the send to the
  driver. No proposal of this file changes, and there is no new one. The
  research file has a short section for the changed cites and for the
  `/refine` route of `482be8c488`.
- **Updated on 2026-12-11 to reference commit `3597bf62b6`** (v0.1.201).
  The two Claude sub-agent commits of batch 26 do not change the path of
  a turn from the send to the driver. New proposal: P1800, in the
  section "New proposals and facts from the update to `3597bf62b6`". P35
  has a moved cite.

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

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the backend commits `c08ab31bb` and `62f65afba` of
`b73c43d5e..eb9059671`. The research file is still at `54a74441f` for
the range before `b73c43d5e`. The research file has the facts in its
section "Changes up to `eb9059671` (v0.1.193)". Lines are at `eb9059671`
(2026-12-03, the tag v0.1.193).

- **P1262 (step 3 with P9, and the step "Recovery and pausing" of P469,
  with P455 and P789). The recovery of a start gives a typed list of each
  backup that it tried, and why each one did not start.**
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:**
    - When a turn cannot start, the server now tries each backup that
      applies, in order. Before v0.1.193 it tried only the first one
      (`server/index.ts:8418-8459`).
    - The loop keeps only the first refusal (`server/index.ts:8437`). The
      message names one cause, also when three backups were refused.
    - When a start throws, the loop stops and clears the kept refusal
      (`:8456`). The backups after it are not tried, and the message no
      longer names the refusals before it.
    - When a later backup starts, the earlier refusals are not shown
      (`:8450-8454`). So a skip of a backup can be silent.
    - The release problem: no theme of section 5 of `changelog.md` names
      the recovery of a start. This is a judgment call. Section 6, row "A
      bot at a usage limit" (v0.1.166, v0.1.175), is near: with no usable
      backup, the bot stops at the limit.
  - What:
    1. The recovery returns `Vec<BackupAttempt>`. Each entry has the
       backup and a typed result: `Started`, `Refused(RecoveryRefusal)`
       or `StartFailed(DriverError)`.
    2. A `StartFailed` does not stop the loop when the error says that
       the engine got nothing (P453). The next backup is tried.
    3. The failure row of the turn keeps the whole list. The window shows
       each skipped backup with its reason, also when a later one started.
  - Why: P789 option b already asks that "a skip is never silent". This
    gives the same rule at the time of the start.
  - Test: with the fake driver and three backups, the first fails the
    checks and the second throws at its start with nothing sent to the
    engine. The third takes the turn, and the row names the first two.
- **P1263 (step 15 with P458, and the step "Recovery and pausing").
  "Continue by itself" is written with the failure of the turn.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - The reference has a new setting, off by default,
      `features.continueAfterLimit`. When a person's turn fails on an
      engine usage limit with a known reset, the server makes the
      one-time run "continue when the limit resets"
      (`server/host/continue-after-limit.ts:9`, `:39-44`;
      `server/index.ts:6651`, `:8469`).
    - The server makes that run in the background. A failure only writes
      a warning to the log (`server/host/continue-after-limit.ts:42-43`).
      The person sees no row that says the work will not continue.
    - A turn that fails before the routines are ready makes no run
      (`:16-17`, `:33-36`).
    - The failure row of the turn and the new run are two writes. A
      restart between them loses the run. This is an inference.
    - The release problem: "The same work done or delivered two times, or
      lost" (v0.1.74, v0.1.83). The work that the setting promises to
      continue is lost with no notice.
  - What:
    1. The runtime writes the failure row, its event and the "continue
       at the reset" row in one store transaction (`AGENTS.md`: the row
       and its event in one transaction).
    2. The routine part reads the row when it starts, so a turn that
       fails before the routines start still continues.
    3. A failure to make the run writes a row in the thread that the
       person sees.
  - Why: the setting is off by default in the reference. If we take it,
    it must not fail with only a log line.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P9 (refusals reach the window with their code):** the message of a
  failed recovery is still text: "Automatic recovery unavailable: <first
  refusal> Original error: ..." (`server/index.ts:8459`). P1262 asks for a
  typed list.
- **P6 (no wait without a limit):** the resume of a Chief now waits for
  `usageLimited` of each child that a limit stopped
  (`server/host/continue-after-limit.ts:57-70`). The wait has no time
  limit of its own. The comment says: "Only work a limit stopped waits
  here: every other turn starts in the same tick, as callers rely on"
  (`server/runtime-coordinator.ts:714`, `:718`).
  [`assignment-runtime.md`](assignment-runtime.md) owns this file.
- **P2 and P3:** no new facts.
- The keyed create of a task (`server/routes/tasks.ts:212-218`) belongs
  to [`threads.md`](threads.md), P1260.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the backend commits of the `/btw` side question
(`88c94a39eb`, `5ad6223a86`, `ceadfa012a`, `bc3309d428`) and the turn
parts of `5ffaf742b3` and `963b643762`. The research file has the facts in
its section "Changes up to `26a102f16` (v0.1.195)". Lines are at
`26a102f16` (2026-12-05, the tag v0.1.195). P1466, P1468 and P1469 are in
[`queue-and-steer.md`](queue-and-steer.md).

- **P1467 (step 3 with P9, and step 7 with P34). One `admit` function of
  `bot-core` gives the checks and the typed refusal of a turn and of a
  side call.**
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:**
    - The side route asks four checks that the wiring writes again: the
      hold, the Starter pause, the usage caps and the model policy
      (`server/index.ts:11886`, `:11885` at `68e42e6e61`). `beginTurn`
      has the same checks in three other places (`server/index.ts:7438`,
      `:7467`, `:7486`). They agree at `26a102f16`, but a new check must
      go into both.
    - (New at `68e42e6e61`, v0.1.198) The two lists no longer agree.
      `beginTurn` now refuses during a restart hold
      (`server/index.ts:7435`, `5cb1bf1b0d`). The side route has no such
      check (`server/index.ts:11885`). The model policy of `beginTurn`
      now reads the model of the turn, after the image route, through
      `chooseImageRoute` (`server/index.ts:7486`,
      `server/image-route-turn.ts:30-31`, `b376a3cea9`). This is the
      drift that the point above predicts.
    - The side route answers a refusal as `409 { error: <text> }` with no
      code (`server/routes/side-question.ts:71-72`). `beginTurn` sets
      `BOT_HELD_CODE` or `BOT_PAUSED_CODE` (`server/index.ts:7438`). A
      client cannot tell a hold from a cap in a side answer.
    - The spend limit of the workspace is not in the list. It is checked
      only when the call starts (`server/side-jobs.ts:179-180`,
      `server/index.ts:5056`).
    - The release problem: no theme of section 5 of `changelog.md`
      repeats here. The checks came in the same release as the feature
      (v0.1.194). The nearest is section 6, row "The approval model"
      (many places that decide one question). This is a judgment call,
      so the author can keep the reference.
  - What:
    1. `admit(request) -> Result<Admitted, Refusal>`, a pure function of
       `bot-core`. `request` says if it is a turn or a side call.
    2. `Refusal` is an enum: `Held`, `Paused`, `OverCap { scope }`,
       `OverSpend`, `ModelNotAllowed`, `ThreadBusy`, `Restarting`. A side
       call skips only `ThreadBusy`.
    3. The window gets the code (P9).
  - Test: a table test gives each state to both kinds of request and
    checks the same refusal, except `ThreadBusy`.
- **P1470 (step 8 with P38, and step 15 if P1466 comes). The fork of a side
  conversation writes the task, the rows and their event in one
  transaction.**
  - Kind: better than the reference.
  - **Problem in the reference:**
    - The forks route makes the fork, then appends each side turn with a
      separate write (`server/routes/tasks.ts:188-193`).
    - When a write throws, it deletes the fork (`:194-197`). A crash or a
      kill between two writes does not throw, so a fork with part of the
      side turns stays. The side conversation is in memory, so the rest is
      lost. This is an inference.
    - The release problem: "The same work done or delivered two times, or
      lost" (v0.1.108: "never append or rerun a queued send twice after a
      crash"), and "State lost at a restart or a crash" (v0.1.165).
  - What: one store transaction makes the task, copies the side turns as
    rows, and writes the event `thread.created`. The side conversation
    ends only after the commit. The text of each row comes from the store
    of the side conversation, never from the client, as in the reference
    (`server/routes/tasks.ts:185-193`).
  - Why: `AGENTS.md`: "Every state change in the runtime writes the row
    and its event in one transaction before anything acts on it."
  - Test: the fake store fails the third row write. No task and no row
    stay, and the side conversation still exists.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P9 (refusals reach the window with their code):** the new side route
  loses the code of a hold or a pause (`server/routes/side-question.ts:72`).
  P1467 asks for one typed refusal.
- **P38 (the user row and the start of the turn in one transaction):** the
  fork of a side conversation is a new case of many writes with a
  compensating delete (`server/routes/tasks.ts:188-198`). P1470.
- **P2 (the runtime makes the turn identifier):** the retired-turn registry
  now also forgets the open tool rows of a retired turn
  (`server/turn-dispatch-guard.ts:23-41`, `server/index.ts:2267-2268`).
  This is one more part that P2 removes. No change to P2.
- **P35 (Stop):** a Stop of a Claude turn now interrupts first and stops
  the process after 10,000 ms (`server/drivers/claude.ts:296`,
  `:1561-1584`). No change to P35.

## New proposals and facts from the update to `3597bf62b6` (v0.1.201)

Batch 26 read the Claude sub-agent commits `c699f80144` (v0.1.200) and
`3ae5232968` (v0.1.201). The research file has the facts in "Changes up
to `3597bf62b6` (v0.1.200 and v0.1.201)". Each line number here is at
`3597bf62b6`. The proposal P1800 is from batch 26.

- **P35 (Stop).** The cite `claude.ts:1561-1584` is now `:1560-1583`.
  `:296` does not move. No change to P35.
- **P1800 (plan, step 7, with P1796 of
  [`chat-streaming.md`](chat-streaming.md)). A sub-agent belongs to its
  turn.** The runtime stores each sub-agent as a row of its turn. The
  end of the turn closes each open sub-agent row in the same transaction
  as the turn row. The work of a sub-agent counts as progress of its
  turn for each timer.
  - Kind: better than the reference.
  - **Problem in the reference:**
    1. Three parts close a sub-agent row: the driver at the end of the
       turn (`server/drivers/claude.ts:1125`,
       `server/drivers/claude-subagents.ts:118-125`), the host at
       `turn.completed` (`server/host/subagent-messages.ts:66-72`) and a
       repair at each start of the server (`:106-113`). Each part is a
       separate write.
    2. The room timer counts only `content.delta`, `item.*` and
       `turn.progress` as progress (`server/room-turn-timeout.ts:10-12`).
       A heartbeat of a known child is now a `subagent.updated`, not an
       `item.updated` (`claude-subagents.ts:132`, `:139`). So a room turn
       can end while its child still works. Inferred from the code. No
       test read.
  - Section 5 of `changelog.md`: "State lost at a restart or a crash"
    and "A turn or a wait that does not end". Point 2 is a judgment
    call: no release note names it.
  - Options:
    1. The host keeps the rows, as in the reference. Each consumer must
       know the sub-agent events.
    2. The runtime owns the rows. A turn end and a restart repair are
       one rule of the runtime, and the progress of a sub-agent is the
       progress of its turn. Recommended. It follows the rule "the
       runtime owns all work state" of `AGENTS.md`.
  - Files: ours `bot-core` (the turn and its rows), the timers of step 7.
    Reference `subagent-messages.ts:44-115`, `room-turn-timeout.ts:10-12`,
    `:117`.

## Corrections of our documents

1. The research file said in section 3.5, step 5, that the server tries a
   backup. It now tries each backup that applies. The research file has a
   correction note.
2. The research file is at `3aec210` for its sections 2 to 9, with two
   update sections. The range `3aec210..fa1a92378` and the range
   `54a74441f..b73c43d5e` are not read for this file. The main session
   reports these gaps.
3. The section "Changes up to `eb9059671`" of the research file keeps its
   lines at `eb9059671`. Point 6 of its section "Changes up to
   `26a102f16`" gives the lines that moved. The citations of P1262 and
   P1263 in this file are at `eb9059671`: `server/index.ts:8418-8459` is
   `:8411-8452`, `:8437` is `:8430`, `:8456` is `:8449`, `:8450-8454` is
   `:8443-8447`, `:6651` is `:6644`, `:8469` is `:8462`, `:8459` is
   `:8452`. `server/routes/tasks.ts:212-218` is `:227-233`. In the new
   facts for P6, `server/runtime-coordinator.ts:714` is `:719` and `:718`
   is `:723`.
4. (Batch 23) At `68e42e6e61` (v0.1.198) the `server/index.ts` lines of
   P1262 and P1263 moved once more: `:8411-8452` at `26a102f16` is
   `:8410-8451`, `:8430` is `:8429`, `:8449` is `:8448`, `:8443-8447` is
   `:8442-8446`, `:8452` is `:8451`, `:8462` is `:8461`. `:6644` did not
   move. In P2, `server/index.ts:2267-2268` is `:2265-2266`. Point 6 of
   the research section "Changes up to `68e42e6e61`" has the other lines.
