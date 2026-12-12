# Plan: Context

The proposals from the research file
[`../research/features/context.md`](../research/features/context.md)
(batch 7, reference commit `96ff84455`, updated with the changes up to
`238f2c67e`, `54a74441f`, on 2026-12-03 `eb9059671` (the tag v0.1.193),
and on 2026-12-05 `26a102f16` (the tag v0.1.195). Updated on 2026-12-05 to
commit `26a102f16`, the tag v0.1.195: only the changes of
`eb9059671..26a102f16` are read. Later updates read `741b0e8684`,
`551b3a887f` and, on 2026-12-11, `3597bf62b6`, the tag v0.1.201). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 3, 5 and 8, and a new step for context (P247).
- **State:** all open.
- **The main finding:** the reference keeps a conversation inside the context
  window in four ways: the engine compacts its own session, the server writes
  its own summary (a "fold"), a summary is made while the bot is idle, and a
  room bot gets a fresh session with the recent room lines. When it cannot
  resume a session, it rebuilds one from the stored messages
  (`server/context-rebuild.ts`, `server/host/conversation-compaction.ts`).

## Proposals

- **P246 (plan, step 8). Reserve the context fields of a thread in the
  store.** The thread record gets a resume cursor and the handed state for
  each engine instance, the id of the applied fold, the context floor and the
  model of the last context reading. The fold record is a kind of message: the
  first kept message, the last folded message, the summary, the tokens before
  the fold and who asked for it.
  - Why: the rebuild, the resume choice and Compact now read these fields.
    With them in the store from the start, the later step adds no migration.
  - Source: `server/store.ts:82-95`; `server/context-rebuild.ts:148-155`;
    `server/delta-context.ts:37-48`.
- **P247 (plan, new step after 13). A step for context.** In `bot-core`: the
  fold, the rebuilt session and delta context (what a session already holds).
  Done when: a thread that switches engines gets its history one time, and
  the new engine knows which tools already ran. Room sessions, keep-warm and
  the breakdown UI are later (P255).
  - Why: delta context counts teammate results, and an unseen teammate
    result forces a rebuild, so the step needs the runtime of step 13. The
    fold needs the store of step 8 and the threads of step 11.
  - Source: `server/resume-plan.ts:18-37`; `server/delta-context.ts:50-52`, `:89-121`.
  - v0.1.190: two new facts. "Done when" also needs this: an engine that
    sends the history with each request keeps the start of the replay the
    same from turn to turn (P1172). The call that writes a fold summary
    names its thread (`server/host/conversation-compaction.ts:129`,
    `server/compaction-summary.ts:75` at `54a74441f`), so our summary
    request carries the thread id too. A header template or a log line can
    then name the thread.
- **P248 (decision). The reason for a new session is an enum.** When the
  runtime starts a new engine session for a thread, it records one reason:
  switch, rewind, take-over, outside update or fresh start. The text that
  opens the session comes from that reason.
  - **Problem in the reference:** A backup engine that takes a thread at a
    usage limit gets the thread with `rewound: true`. So the model reads
    "The user rewound this conversation" when no rewind happened
    (`server/index.ts:8451-8453`; `server/turn-context.ts:31-32`, `:71`).
    The release problem: none; this is a judgment call.
  - Why: better than the reference. A backup engine that takes a thread at a
    usage limit gets it with `rewound: true`, and the model reads "The user
    rewound this conversation" when no rewind happened. It also follows our
    rule that the text of a turn comes from stored data.
  - Source: `server/index.ts:8459-8461`; `server/turn-context.ts:31-34`.
- **P249 (decision, or a test of step 13). A hand-over is one transaction.**
  The move of a thread to a backup engine writes the new model, the record to
  go back, the notice row and the resend in one transaction.
  - Why: our rule in `AGENTS.md`. The reference writes the model first and
    the failover record second, in another file. A crash between them leaves
    the thread on the backup for good.
  - Source: `server/quota-switch.ts:182-202`; `server/limit-failover.ts:110-118`;
    `server/host/peer-limit-resend.ts:191-195`.
  - v0.1.190: `server/host/peer-limit-resend.ts` changed. The two writes
    are still separate: the model switch at `:213` and the rows at `:217`
    (at `54a74441f`). The reason for P249 stays.
- **P250 (decision, extends D22). Context behaviour comes from driver
  capabilities.** A driver states: the engine compacts its own session
  (`native_compaction`); a resume runs in the same session, fails, or
  rebuilds (`strict_resume`); its context reading is for the meter only; and,
  for a failed resume, whether the engine accepted the prompt first.
  - Why: our rule in `AGENTS.md`. The reference checks the driver name in four
    places, for example `driverKind !== "claudeAgent"`. The ACP driver says
    "before accept" with no check, so a rebuild can send the work two times.
  - Source: `server/contracts.ts:303-312`; `server/index.ts:6963`;
    `server/side-jobs.ts:144`; `server/host/room-sessions.ts:12`;
    `server/drivers/acp/core.ts:1177`.
  - v0.1.190: one more case. The replay bounds of a chat engine come from
    a table keyed by the driver kind (`replaysTranscriptNatively`,
    `server/runtime/capabilities.ts:51-53`, read through
    `server/host/resume-check.ts:41` at `54a74441f`). Add a capability:
    the engine sends the whole history with each request
    (`replays_transcript`). P1172 uses it.
- **P251 (plan, step 5, with the usage proposal of `changelog.md` section
  7). Each model call books its own usage.** A call books its usage when it
  returns, before any check that drops its result. The usage is the growth
  over a base that the store keeps. A negative growth is refused.
  - Why: a summary that the bot's own engine writes is not booked. A summary
    that the driver drops as busy books nothing, but the same case dropped by
    the host is booked. With no stored base, the whole session total is booked
    again ("usage and cost numbers corrected", v0.1.178).
  - Source: `server/side-jobs.ts:291-292`;
    `server/drivers/claude-warm-summary.ts:139`;
    `server/host/warm-summary-host.ts:135-140`;
    `server/drivers/claude-cost-history.ts:77-91`.
- **P252 (plan, step of P247). Tool history is on by default.** A rebuilt
  session gets one short line for each tool that already ran: the tool, its
  target and "ok" or "failed", never the result.
  - **Problem in the reference:** The tool history of a rebuilt session is
    off by default, and no UI turns it on. So an engine that takes over a
    thread does not know which tools already ran, and it can run a command
    again (`server/replay-settings.ts:6-7`, `:17`). The release problem:
    "The same work done or delivered two times, or lost" (v0.1.108,
    v0.1.131).
  - Why: better than the reference. It is off there, and no UI turns it on,
    so an engine that takes over can run a command again. The lines are
    already safe: secrets are removed, and a URL keeps its scheme and host.
  - Source: `server/replay-settings.ts:6-7`; `server/context-rebuild.ts:37-71`.
- **P253 (plan, step of P247). A replay budget that cannot be wrong.** The
  budget is a type that cannot hold less than 1,024 bytes, so the rebuild has
  no error path for it.
  - Why: the reference throws a plain `Error` during a rebuild. Our rule:
    typed refusals, no untyped error into a turn.
  - Source: `server/context-rebuild.ts:193-197`; `server/replay-settings.ts:5`.
  - v0.1.190: the bounds now also have "no message limit" for a chat
    engine (`Number.MAX_SAFE_INTEGER`, `server/host/resume-check.ts:43` at
    `54a74441f`), and a byte budget from the context window (P1172). The
    type has a message limit that is a count or "none". The plain `Error`
    is still there (`server/context-rebuild.ts:218-220` at `54a74441f`).
- **P254 (plan, step 3, then the step of P247). Each wait of this feature has
  a limit.** The summary scheduler, the wait for a hand-over to settle and the
  check that an engine is still signed out use the wait type of step 3.
  - Why: most waits have a limit (summary 20 s, idle summary 5 min, Codex
    compaction 120 s), and these three have none ("a turn or a wait that does
    not end", six of six periods).
  - Source: `server/warm-summary.ts:143`; `server/quota-switch.ts:247`;
    `server/host/limit-takeover.ts:309`.
  - **Deferred on 2026-12-12 to the step of P247, and to step 5 for the wait of a local server.**

- **P255 (later). Room sessions, keep-warm and the breakdown UI.** Room
  sessions send a bot only the room lines it did not see. Keep-warm and idle
  summaries are for Claude Code. The context button shows the breakdown and
  the warning. One owner decides "the session is still live". When keep-warm
  is ported, add Cache Tax (MIT) to our `NOTICE`.
  - Why: these need rooms, the Claude driver and the desktop UI first. The
    reference states its own gap: keep-warm can hold a process past the idle
    time, "so a line can be sent twice".
  - Source: `server/host/room-sessions.ts:14`, `:233`;
    `server/room-context.ts:123-125`; `server/cache-keepwarm.ts:1-4`; the
    reference `NOTICE` line 39.

## Proposals from the changes up to `238f2c67e` (v0.1.187)

The update read the reference from `96ff84455` to `238f2c67e` (the version
commit of v0.1.187, which has no tag). The changes are in the section
"Changes up to `238f2c67e` (v0.1.187)" of the research file. Other plan
files already have the proposals for the changes of the engines: the record
of the Claude system prompt (P778), the broken ACP sessions (P780), the
text-only models (P793), the retire after a failed MCP server (P779), the
four rebuilds that a driver starts by itself (new facts for P461), and
sign-in resume (P462). These need no new proposal here.

- **P903 (plan, step of P247, extends P248). An automated turn after a
  fold has its own reason and its own text.** Follows the reference. When
  the server folds a conversation and the next turn has no new message of
  the person (a check-back, or the continuation after a card), the reason
  for the new session is "continue after a fold". The text that opens the
  session says that the conversation was compacted and continues in a new
  session. It ends with a line that tells the engine to continue the
  pending work in the language of the person. A turn with a message of the
  person keeps the reason that P248 gives it. An engine that replays the
  thread by itself gets only the continuation line.
  - Why: before the commit `1eeba78a5` (after the tag v0.1.186), such a turn
    got "Now reply to the user's latest message" with no message of the
    user. The e2e test shows the check-back after a fold
    (`server/check-backs.e2e.test.ts:69-73`). With P248, this is one more
    value of the enum, and the text comes from stored data (`AGENTS.md`).
  - Source: `server/turn-context.ts:16`, `:39-42`, `:74-84`;
    `server/index.ts:7712-7713`, `:7737`;
    `docs/verification/context-compaction.md:49-52`.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The update read the net change from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The changes are in the section "Changes up to
`54a74441f` (v0.1.190)" of the research file. Each line number below is at
`54a74441f`. The labels P1172 to P1176 are temporary. The main session gives
the P-numbers. Other plan files own two changes of this range: the Codex
rebuild for a thread that another process holds (the rebuilds of P461) and
the computers line out of the stable prompt (the system prompt record of
P778). They need no proposal here.

- **P1172 (plan, step of P247, `bot-core` and `bot-engine`, with P250 and
  P253). A stable replay for an engine that sends the history with each
  request.** Follows the reference. A driver capability `replays_transcript`
  says that the engine sends the whole history with each request. For such
  an engine the rebuild uses other bounds:
  - a byte budget of the larger of 24,000 bytes and 2 bytes for each token
    of the context window. A set `rebuild_bytes` wins.
  - no message limit.
  - a stable cut: old messages go in batches, at fixed cut points that are
    half a budget apart and counted from the start of the conversation.
    When no cut point fits, the newest-first selection runs.

  Other engines keep 24,000 bytes and 40 messages.
  - Why: follows the reference. A provider's prompt cache matches only
    when the start of the request is the same. With a newest-first cut, the
    start moves on each turn, and a local model reads the whole request
    again. The reference gates this by a table of driver kinds. Our rule is
    a capability flag (P250).
  - Test: compare `server/context-rebuild.test.ts:100` ("drops old messages
    in batches"), with the fake driver: the start of the replay changes at
    most one time in four turns.
  - Source: `server/context-rebuild.ts:180-198`, `:242-248`;
    `server/host/resume-check.ts:11-12`, `:41-44`;
    `server/runtime/capabilities.ts:15`, `:51-53`; `server/index.ts:7689`.
- **P1173 (plan, the new step "Recovery and pausing" of P469, `bot-core`,
  new facts for P455). The person's backups come first, in their order.**
  Follows the reference. The take-over weighs the backups that the person
  chose, in their order. Then, for a limit on one model or its credits, and
  only when the person chose at least one backup, it adds the default model
  of the same engine. A list entry for that model keeps its place and its
  reasoning level. With no backup chosen, nothing takes the thread.
  - Why: follows the reference. In v0.1.186 the default model of the same
    engine went first, so a light default model always took the thread and
    the order of the person was never used. v0.1.190 reverses this (theme
    "A feature added, then removed or reversed", section 6 row "A bot at a
    usage limit"). P455 has the bounded `Backups` type but no rule for the
    default model of the same engine. When the author decides, join this
    rule to P455.
  - Test: a bot with a limit on one model and the backups `[B, A-default]`
    weighs `B` first, then `A-default` with its own level. With no backup,
    the list is empty.
  - Source: `server/host/limit-takeover.ts:196-224`, `:208-211`, `:220-223`.
- **P1174 (plan, step 14, `bot-core`, with P249). A bot-to-bot turn that hit
  a limit after part of the work tells the asking bot.** Follows the
  reference. The runtime does not send the turn again, as before. The
  outcome that the asking bot gets ends with a note: the bot hit its usage
  limit partway, which backup takes its next work (or that it waits for
  the reset), and "send again only what is left". The runtime builds the
  note from stored data: the bot record and its backup list, never from
  model output (`AGENTS.md`).
  - Why: follows the reference. Before v0.1.190 the asking bot got only
    the failure, with no word that part of the work ran. So it could send
    the whole task again, and that part could run two times (inference).
    Theme "The same work done or delivered two times, or lost".
  - Test: with the fake driver, a teammate turn that runs one tool and then
    reports a limit gives no resend and one outcome with the note. A limit
    before any tool gives one resend to the backup.
  - Source: `server/host/peer-limit-resend.ts:83-86`, `:113-131`,
    `:137-147`, `:159-163`; `server/index.ts:5034`, `:8340`.
- **P1175 (plan, step 5, `bot-engine`, the chat driver). A smaller resend
  keeps a tool call with its results.** Follows the reference. When a
  provider refuses a request as too large, step 3 of the smaller resend
  removes an earlier assistant message together with the tool results that
  answer it. It never removes a tool result alone.
  - Why: follows the reference. OpenAI and Groq refuse a request that has a
    tool call without its result, or a result without its call. The
    reference fixes this by a scan of the indexes. A judgment call for our
    port: our request history can be a list of exchanges in which a tool
    call owns its results, so the removal cannot split them. The release
    problem: none of section 5.
  - Test: compare `server/drivers/chat-size-limit.test.ts:103`.
  - Source: `server/drivers/chat-size-limit.ts:128-143`.
- **P1176 (plan, step 5 and the step of P247, `bot-engine` and `bot-core`,
  with P246). A learned context window survives a restart.** The chat
  driver reads the window of a llama.cpp size refusal (`n_ctx`). It reports
  that window with each token reading, so the fold uses the real window of
  a small local model. We store the learned window for each engine
  instance and model in the store of step 8. A larger request that passes
  clears it, as in the reference.
  - **Problem in the reference:** the driver keeps the learned window only
    in memory (`server/drivers/openai-chat.ts:178`, `:633`). After a
    restart, the next turn reports the catalog window again (`:676`). Then
    the fold uses a wrong window until the server refuses a request again.
    This is inferred from the code, and no test covers it. The release
    problem: "State lost at a restart or a crash" (v0.1.190 adds the
    learned window). The case is small, so this is close to a judgment
    call.
  - Why: better than the reference, but close to a judgment call. A fold
    at the catalog window of a small local model comes too late, and the
    server then refuses the request again.
  - Test: with a fake chat server, refuse one request with `n_ctx`, restart
    the driver, run one turn, and check that the stored reading keeps the
    learned window.
  - Source: `server/drivers/chat-size-limit.ts:30-34`;
    `server/drivers/openai-chat.ts:178`, `:633`, `:675-679`;
    `server/store.ts:1832`; `server/context-budget.ts:9`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the backend commits from `b73c43d5e` to `eb9059671` (the
tag v0.1.193, 2026-12-03). The changes are in the section "Changes up to
`eb9059671` (v0.1.193)" of the research file. Each line number below is at
`eb9059671`. 

- **P1262.** The proposal for a start recovery that tries each
  backup and names each skip with a typed reason is P1262 in
  [`chat-turns.md`](chat-turns.md). The test of this file goes with it:
  with the fake driver and three backups, the first fails the checks and
  the second throws at its start. The third takes the turn, and the
  notice names the first two with their reasons.

- **P1269 (decision, extends P250). The backup rule reads the account kind
  of an engine, not a set of driver names.** A driver states how it signs
  in: `account_only`, `account_or_key` or `key_only`. An engine instance
  states whether it bills each use. The rule "never another sign-in of
  the same plan, unless one side bills each use" reads these values.
  - **Problem in the reference:** the rule reads two sets of driver kinds,
    `ACCOUNT_ONLY_DRIVERS` (`server/limit-failover.ts:16`, `:27`) and
    `SUBSCRIPTION_DRIVERS` (`shared/limit-backup.ts:2`). Antigravity was
    added to both by hand in v0.1.193 (`49d6fdcafa`). Our rule in
    `AGENTS.md` gates engine behaviour by capability flags, never by a
    driver name. This is a judgment call for the reference. The reason of
    the rule is in the comment: rotation of accounts "breaks its terms and
    can get the accounts closed" (`server/limit-failover.ts:19-21`).
  - Test: a fake driver that states `account_only` never takes a limited
    thread from another sign-in of the same plan, even with a key in its
    environment.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P248 (the reason for a new session):** the end line of the unseen
  block now has two texts, chosen by a boolean
  (`server/delta-context.ts:126-133`). The host passes
  `opts?.coordination?.resumed` (`server/index.ts:7734`). Before
  v0.1.193 a resumed turn of a Chief read "Now reply to the user's latest
  message" when no new message of the person was there. This is one more
  text that the reason enum of P248 can choose. Path A still switches the
  thread with `rewound: true` (`server/index.ts:8441`).
- **P250 (capabilities):** one more rule keyed by driver kinds, the
  backup rule (`server/limit-failover.ts:16`). P1269 answers it.
- **P1173 (the person's backups come first):** the order of the person is
  now also the order of the tries at a refused start
  (`server/index.ts:8418-8459`). Before, only the first match was tried.
  `limitBackupAllowed` also accepts a pay-per-use key on the limited
  engine (`server/limit-failover.ts:23-28`,
  `server/host/limit-takeover.ts:187`).
- **Delta context (P247):** the reference strips citation markers from a
  context message before the unseen block (`server/delta-context.ts:28-32`).
  The step of P247 can do the same when it builds the block. The format
  of a citation marker was not read.
- **A wait at the same engine after a limit:** with
  `features.continueAfterLimit` on, a person's turn that a limit refused
  waits for the reset on the same engine, through a routine
  (`server/host/continue-after-limit.ts:39-44`, `server/index.ts:8469`).
  This is not a hand-over. It belongs to the plan of recovery and pausing.

## Corrections to our documents

- P248: its source `server/index.ts:8459-8461` (at `96ff84455`) is
  `:8441` at `eb9059671`. The claim stays true.
- P246 and P247: `server/delta-context.ts:37-48`, `:50-52` and `:89-121`
  are `:40-51`, `:54` and `:95-124` at `eb9059671`.
- No statement of this plan file is wrong because of the range.

## New proposals from the update to `26a102f16` (v0.1.195)

The update read the backend changes from `eb9059671` (the tag v0.1.193)
to `26a102f16` (the tag v0.1.195, 2026-12-05) of the files that the
research file cites. The changes are in the section "Changes up to
`26a102f16` (v0.1.195)" of the research file. Each line number below is
at `26a102f16`.

Other plan files own some changes of this range: the Claude driver on the
Claude Agent SDK, its new limits for the start (5 minutes) and for a Stop
(10 seconds), the removed ACP engines and the SDK coding engine, the
`/btw` side question and the recent-work brief. They need no proposal
here, except the parts below that touch the context.

- **P1477 (plan, step 5, `bot-engine`, the chat driver, with P1175 and
  P1176). A local model keeps room for its reply.** Follows the
  reference. For a model on this computer or the local network, the chat
  driver:
  - keeps room for the reply: the larger of 8,192 tokens and 15% of the
    window, at most a quarter of the window and at most 32,768 tokens.
  - estimates the prompt before each send. It starts from the server's
    own token count of the previous request of the turn, and counts only
    the new messages. With no count, it counts the text: four Latin
    letters are one token, each other letter, digit or sign is one, and
    an image is 2,048. It multiplies by a learned density of at least 1.
  - shrinks a prompt that leaves less room to 70% of the budget, with the
    steps of the smaller resend. The output of the newest tool round goes
    last, because the model did not read it yet. At most 6 rounds.
  - drops the tool calls of a reply that the length limit cut off, so a
    half call never runs. It shrinks the prompt to 50% of the budget, adds
    a note that the reply was cut off, and asks one more time. A second
    cut-off in the same step fails the turn with a plain message.
  - asks again after a backoff when llama.cpp cancels a reply because its
    shared cache is full, but only when no answer text streamed and the
    prompt fits the window.
  - sends one request at a time to each local server.
  - Why: follows the reference. Before v0.1.194, a long job on a small
    local model filled the window and the reply was cut off. Parallel jobs
    on one llama.cpp server filled its shared cache, and the server
    cancelled all of them ("One slow or stuck part blocks all the
    others"). A judgment call for our port: the wait for the local server
    uses the wait type of step 3, with a limit and a reason (P254). In the
    reference that wait has no limit of its own
    (`server/drivers/local-server-queue.ts:22-30`). The request that holds
    the server has its own limit, so the wait ends in the end. (At
    `551b3a887f` the queue lines are `:7` for `:4`, `:20-44` for `:15-41`
    and `:26-36` for `:22-30`. Item 2 of "Changes up to `741b0e8684`" in
    [`../research/features/context.md`](../research/features/context.md)
    records the move.)
  - Test: with a fake chat server that reports `prompt_tokens`, a turn
    whose prompt leaves less than the reply room sends a smaller request.
    A reply with `finish_reason: "length"` and a tool call runs no tool and
    asks again one time. Two requests to one fake server do not overlap.
  - Source: `server/drivers/chat-context-room.ts:7-13`, `:18-30`,
    `:44-45`, `:60`, `:68-117`; `server/drivers/local-server-queue.ts:4`,
    `:15-41`; `server/drivers/openai-chat.ts:181`, `:219`, `:313`, `:553`,
    `:589-590`, `:656-662`, `:708-716`, `:771`;
    `server/drivers/chat-size-limit.ts:106-148`.
- **P1478 (decision, the new step "Recovery and pausing" of P469,
  `bot-core`, with P455). A usage-limit hold has the account in its key.**
  The runtime keys each hold (engine, model or signed out) by the engine
  instance and the account that met the limit. An engine instance that
  runs one account for each person gets one hold for each person. A turn
  reads only the holds of the account that it runs on.
  - **Problem in the reference:** on a Team Cloud, the limit or the
    sign-out that one person's own Claude plan met was kept for the whole
    engine instance. The next turn of each other person was refused, or
    moved to a backup with the reset time of the first person, and its
    prompt said that Claude was at its limit (commit `91420a8c69`). The
    fix in v0.1.195 is a boolean, `runsOnOwnSubscription`, that five
    places read (`server/engine-homes/own-claude.ts:61-63`;
    `server/index.ts:6298`, `:6300`, `:8277`, `:8280`, `:8360`). A sixth
    place that forgets it brings the bug back. The release problem: "One
    slow or stuck part blocks all the others" ("One person's Claude limit
    no longer pauses Claude for everyone", v0.1.195), and section 6 row
    "A bot at a usage limit".
  - Why: better than the reference. With the account in the key, a hold
    of one person cannot reach another person, and no place has to check
    a flag.
  - Test: with the fake driver, an engine instance with two accounts. The
    turn of account A meets a limit. The next turn of account B starts on
    the same engine, with no limit note and no backup.
- **P1479 (plan, step 9, `bot-engine`, the Claude driver, and the step of
  P247, with P252). A tool call after Stop is stored.** When the engine
  reports a tool call after the person pressed Stop, the driver still
  emits it, with a mark "after Stop". The store keeps the row. The window
  can hide it, but the replay and the tool history (P252) carry it.
  - **Problem in the reference:** in v0.1.195, Stop pauses Claude Code for
    up to 10 seconds, and the driver shows nothing that the CLI sends in
    that time. It drops the tool calls and their results
    (`server/drivers/claude.ts:1146`, `:1158-1161`, `:1282`). A
    permission ask is refused after Stop (`:961`;
    `server/drivers/claude-asks.ts:51`), but a pre-allowed tool, or any
    tool in Full access, needs no ask and can run (inferred, no test).
    Then the stored conversation has no line for it. A rebuilt session or
    a backup engine does not know that it ran, and can run it again. The
    release problem: "The same work done or delivered two times, or lost"
    (v0.1.108, v0.1.150, v0.1.182). The risk is inferred, so this is
    close to a judgment call.
  - Why: better than the reference, if the risk is real. Our rule says
    that the text of a turn comes from stored data, so a tool that ran
    must be in the store.
  - Test: with the fake driver, Stop a turn, then let the fake engine
    report one tool call and its result before the end. The store has a
    row for the call, marked "after Stop", and a rebuilt session lists it.
- **P1480 (plan, step 9, `bot-engine`, the Codex driver, new facts for
  P461 and P778). A roster change is a note, and a compaction resets the
  instruction count.** Follows the reference. A driver that sends its
  instructions as a block in the engine thread, with a total limit (Codex,
  85,000 characters):
  - leaves the team roster out of the fingerprint of the block, and sends
    a roster change as a note in the turn.
  - sets the count back to the length of the launch block after each
    compaction: Compact now, and a compaction that the engine reports.
  - Why: follows the reference. Before v0.1.194, each team edit added a
    full new block, and after a few edits the thread passed the limit and
    started a new session ("Codex bots no longer start a new session after
    a few team edits", v0.1.194). A judgment call for our port: the count
    is in our store, so a failed write after a compaction cannot leave a
    high count. In the reference that write is only logged
    (`server/drivers/codex-instructions.ts:146-148`).
  - Test: with a fake Codex, three roster changes send three notes and no
    new block. After a compaction, a block change that fits the limit does
    not start a new session.
  - Source: `server/drivers/codex-instructions.ts:60`, `:68-79`,
    `:131-149`, `:166`, `:176-179`, `:206-208`, `:252`;
    `server/drivers/codex-compact.ts:125`; `server/drivers/codex.ts:1042`,
    `:1320-1322`; `server/drivers/prompt-split.ts:170-180`.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P250 and P1269 (capabilities, not driver names):** in v0.1.194 one
  commit (`08555d2757`) retired two ACP engines. It had to change five
  lists keyed by the driver kind: `ENGINE_PROCESS_KINDS`
  (`server/engine-memory.ts:57-58`), `REPORTED_DRIVERS` and
  `PRODUCT_NAMES` (`server/limit-resets.ts:22`, `:63`), the `ENGINES`
  table (`server/runtime/capabilities.ts:24`) and `SUBSCRIPTION_DRIVERS`
  (`shared/limit-backup.ts:2`). This is more evidence for both proposals.
  `engineCompactionOn` is at `server/index.ts:6946`.
- **P1176 (persist the learned window):** the reply room of P1477 reads the
  learned window too (`server/drivers/openai-chat.ts:181`, `:553`,
  `:589`). After a restart the room uses the catalog window, so a small
  local model gets less room than it needs until the server refuses again.
  The map is still only in memory (`:180`). The reason for P1176 grows.
- **P251 (each call books its usage):** the compaction job is still not
  booked (`server/side-jobs.ts:336-337`). The new `/btw` job,
  `side-question`, is booked with the spend check (`:350`). So the
  summary is now the only side job that skips the booking.
- **P254 (each wait has a limit):** the Claude driver now has a limit for
  the start (5 minutes, `server/drivers/claude.ts:293`) and for a Stop (10
  seconds, `:296`). The wait for a local server has none of its own
  (P1477).
- **P255 (keep-warm):** the keep-warm fork is now one-shot SDK options
  (`server/drivers/claude-keepwarm.ts:49-59`). A window that the bot kept
  busy until the cache went cold now records that reason
  (`server/cache-keepwarm.ts:145`).
- **SDK coding engine (P250):** it uses the ACP runtime, so it has the
  flag `contextReading: "meter"` and no `nativeCompaction`
  (`server/drivers/acp/capabilities.ts:18`, `:21`). Its readings never
  start a fold (`server/drivers/grok-build/acp-updates.ts:119-120`,
  `:137`).

## Corrections at `26a102f16`

- P248: its source `server/index.ts:8441` (at `eb9059671`) is `:8434`. The
  claim stays true: Path A still switches with `rewound: true`.
- P1172: `server/runtime/capabilities.ts:51-53` is `:50-52`, and the call
  `replayInputs` at `server/index.ts:7689` (at `54a74441f`) is `:7678`.
- P251: `server/side-jobs.ts:291-292` is `:336-337`.
- No proposal is overtaken by v0.1.195. No statement of this plan file is
  wrong because of the range.

## Corrections at `68e42e6e61` (v0.1.198)

Batch 23 checked the notes of batches 20 to 22 for this file against
`68e42e6e61`, the tag v0.1.198. No proposal of this file is wrong at that
commit.

- The text of "New proposals from the update to `26a102f16`" names "the
  removed ACP engines". The xAI CLI engine returned in `9364a21d41`
  (v0.1.196) with all its `server/drivers/acp/grok*.ts` files. Only the
  Cursor engine stays removed. The returned engine uses the ACP flags
  `contextReading: "meter"` and `strictResume: true`
  (`server/drivers/acp/capabilities.ts:18`, `:21`), so the proposals for
  ACP engines cover it.
- P251 and the helper model: `server/side-jobs.ts` does not change after
  `26a102f16`. The helper lookup is `findHelper`
  (`server/side-jobs.ts:276-299`).

## New facts and proposals from the update to `741b0e8684` (after v0.1.198)

Each line of the reference here is at `741b0e8684` (upstream main,
2026-12-07). The research file has the section "Changes up to
`741b0e8684` (after v0.1.198)".

- **P250 and P1269 (capabilities, not driver names).** Two more lists keyed
  by a driver kind are live at `741b0e8684`. The process budget
  `engineTasks` adds runtime threads only for `driverKind ===
  "grokAgent"` (`server/process-room.ts:20-21`). The sign-in folders of
  the engines name their drivers in `ENGINE_FOLDERS`
  (`server/engine-homes/layout.ts:68`). This is more evidence for both
  proposals.

- **P1726 (plan, step of P247, `bot-core`). A fold that did not shrink the
  context stops the automatic folds for a time, with one unit of
  measure.** When an automatic fold finds that the context came back to
  near the size of the last automatic fold, it does not fold. It writes
  one notice in the conversation. The stop is bounded: the next automatic
  fold is allowed again after a new user message that grows the context
  past a stated margin, or when the context reaches the hard limit, where
  a fold is better than a refusal. The fold stores its size before and
  after in the same unit as the next reading (tokens from the engine, or
  the same estimate), with the unit in the record.
  - **Problem in the reference:** the thrash guard of commit `5ecb9efc12`
    stops each later automatic fold while the reading is at least 0.9 of
    the `tokensBefore` of the last harness fold
    (`server/host/conversation-compaction.ts:44-46`, `:118`). The reading
    only grows, so the stop has no end until the person clicks Compact
    now or starts fresh, or an engine switch, a model switch or a rewind
    removes the reading (`server/context-budget.ts:22-24`). A chat engine with no own compaction then grows
    to its window. Also, `tokensBefore` is the byte estimate ÷ 4 of the
    folded history when the fold had no reading (`:157`), but the next
    reading is a real token count with the system prompt and the tool
    list. So a fold that shrank the history can look like a thrash
    (inferred). The notice is written one time for each conversation
    (`:120`). The release problem is "A turn or a wait that does not
    end" (section 5 of `changelog.md`).
  - Why: the reference is right to stop a fold loop, but a stop with no
    end moves the failure to the window limit. A record with a unit makes
    the compare correct.
  - Options:
    - (a) Follow the reference: stop until the person acts.
    - (b) This proposal: a bounded stop and a compare in one unit.

## New facts and proposals from the update to `551b3a887f` (v0.1.199 and after)

Each line of the reference here is at `551b3a887f` (upstream main,
2026-12-08, after the tag v0.1.199). The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)".

- **The stable half of the prompt.** A new test of the reference checks
  that two messages of one bot with a computer and a browser give the
  same stable half (`server/system-prompt.test.ts:734-751`). The comment
  says that an engine that the reference starts before the message is
  taken only when the stable half matches (`:735-736`). Our runtime keeps
  the same rule: the stable half contains no part that a message
  decides. A test like this one checks
  it.
- **The tool list of a conversation.** The chat driver of the reference
  keeps the servers of the last turn listed first, for the prompt cache
  (commit `37e62952ef`). It keeps them in memory, per bot
  (`server/drivers/openai-chat.ts:181`, `:472`, `:876`). P1769 in
  [`agent-tools.md`](agent-tools.md) stores them per conversation.
- **Micro-compaction.** The message of `37e62952ef` names a
  micro-compaction of the replay. The same commit added and removed it.
  The replay of the chat driver does not change in the range. P1726 and
  P247 do not change.

- **P1771 (plan, step of P247, `bot-core`). One builder makes the
  computer and browser parts for each kind of turn.** One function of our
  runtime builds the parts "computer" and "browser" of the system prompt
  from the mounts of the turn. Each kind of turn and the preview call it.
  The sign-in rules then appear one time when a computer and a browser
  are mounted.
  - **Problem in the reference:** commit `37e62952ef` removes the double
    sign-in rules only on the normal turn of a bot
    (`computerPrompt(..., { signIn: !integrations.browser })`,
    `server/index.ts:8216`).
    - The turn of a room member still calls `computerPrompt` with no
      option (`:9987`) and adds the browser part (`:9991`).
    - The preview does the same (`:2917`, `:2928`).
    - So a room member turn with a computer and a browser has the sign-in
      rules two times. The preview shows a prompt that differs from the
      prompt of the turn.
    - The browser part ends with the same rules
      (`server/host/browser.test.ts:189-201`).
    - No release problem names this case (a judgment call). The cost is
      in "Usage and cost numbers" (section 5 of `changelog.md`), because
      the model reads these bytes. The rules are one string literal of
      2,586 characters
      (`server/system-prompt.ts:139`, measured by script).
  - Why: three copies of one prompt build drift apart. One builder gives
    one result for each turn and for the preview.
  - Options:
    - (a) Follow the reference: each turn kind builds its own parts.
    - (b) This proposal: one builder.
  - Source: `server/system-prompt.ts:138-139`, `:188-191`;
    `server/index.ts:2881`, `:2917`, `:2928`, `:8216`, `:8222`, `:9440`,
    `:9987`, `:9991`.

## New facts and proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line of the reference here is at `3597bf62b6` (the tag v0.1.201,
2026-12-10). The research file has the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". The labels P1801 and P1802 are
temporary. The main session gives the P-numbers.

- **P251 (each call books its usage).** Since v0.1.200 the fold summary on
  a Claude bot runs with a one-line system prompt and no tools
  (`server/drivers/claude-background.ts:11`, `:26-27`;
  `server/drivers/claude.ts:1654`, `:1761`). The commit text gives about
  2,500 tokens that each call no longer sends. The call on the bot's own
  engine is still not booked (`server/side-jobs.ts:337`). So the person
  did not see that cost before, and does not see the saving now. The
  reason for P251 stays.
- **P250 and P1269 (capabilities, not driver names).** Two more rules read
  the driver kind at `3597bf62b6`: the capability `subagents` is
  `driverKind === "claudeAgent"` (`server/runtime/capabilities.ts:66`),
  and the new Qoder engine is one more row of the `ENGINES` table
  (`:38`) and of `ENGINE_PROCESS_KINDS` (`server/engine-memory.ts:60-61`). This is more evidence for both proposals.
- **P1480 (a roster change is a note).** Pi now does the same as Codex. The
  key of a kept pi process uses the stable half without the roster
  (`server/drivers/pi-launch.ts:95`), and a roster change goes as a note
  in the message (`server/drivers/pi-prompt.ts:24`). So the rule of P1480
  is for each driver that keeps the stable half in its engine session, not
  for Codex only.
- **The stable half in the system prompt of the engine.** Pi now gets the
  stable half as its system prompt (`--append-system-prompt`,
  `server/drivers/pi-launch.ts:106-111`). The message carries only the
  volatile note (`server/drivers/pi-prompt.ts:18-26`). After 24 turns with
  no note, the volatile half goes again, not the whole prompt (`:9`). Our
  `bot-core` gives each driver the two halves, and the driver puts the
  stable half where its engine keeps it out of the history.
- **P255 (keep-warm).** The fork of a keep-warm ping or an idle summary
  keeps the settings of the turn, with the new skill listing
  (`server/drivers/claude.ts:1053-1058`;
  `server/drivers/claude-keepwarm.ts:62-68`, `:158`). So the prefix still
  matches the cache of the turn. When we port keep-warm, the fork takes
  each setting that changes the request prefix from the turn.
- **P1479 (a tool call after Stop is stored).** Still true at
  `3597bf62b6`. The driver hides the assistant frames after Stop and adds
  their tool calls to `unshownTools` (`server/drivers/claude.ts:1169-1173`,
  was `:1146`, `:1158-1161`). A question after Stop gets the "turn ended"
  answer (`:961`; `server/drivers/claude-asks.ts:27`, `:51`). Since
  `3ae5232968` a subagent frame after Stop is not shown either
  (`server/drivers/claude.ts:1160`).
- **P252 (tool history on by default).** Since v0.1.200 the frames of a
  Claude sub-agent no longer become tool steps of the parent
  (`server/drivers/claude.ts:1158-1161`, commit `c699f80144`). Since
  v0.1.201 the host keeps each sub-agent in one message of kind
  `subagent` (`server/host/subagent-messages.ts:77-87`). The tool history
  reads only messages of kind `activity`
  (`server/context-rebuild.ts:105-108`), and a `subagent` message is not
  a context message (`server/delta-context.ts:36-37`). So, with the tool
  history on, a rebuilt session gets one line for the parent's `Agent`
  call, but no line for a tool that the sub-agent ran (inferred, no
  test). When our runtime has
  sub-agents, the tool history of P252 also lists their tool calls, under
  the line of the parent's call. Item 7 of the research section has the
  facts.
- **P1771 (one builder).** Still true at `3597bf62b6`. The lines moved: the
  preview `server/index.ts:2892`, `:2928`, `:2939`. The normal turn
  `:8205`, `:8211`. The room member turn `:9436`, `:9983`, `:9987`.
  `computerPrompt` is at `server/system-prompt.ts:189-191`.
  `SIGN_IN_PROMPT` is 2,586 bytes, measured by script at
  `server/system-prompt.ts:140`. The budget pin is 2,552, with 2% of room
  (`server/turn-prompt-budget.test.ts:75`, `:109`).

- **P1801 (plan, step of P247, `bot-core`, with P1771). One place
  decides the format of a reply.** Our prompt builder has one part for the
  format of a reply: length, lists, tables and code. The reply style of
  the bot selects the text of that part. The other parts, such as the
  reply habits and the widget rule, do not state a format. A test builds
  the prompt for each reply style and checks that each format rule is in
  it one time.
  - **Problem in the reference:** three texts of one system prompt give
    different format rules.
    - The new habit says "bullets for several points or steps; a table
      only when comparing things" (`server/reply-habits.ts:6`, commits
      `691ffdfe95` and `2cdae81346`, v0.1.201).
    - The conversational reply style says "Use plain text with no
      headings, bullet lists, tables or bold unless the person asks for
      them or the content truly needs them"
      (`server/system-prompt.ts:76`).
    - The widget rule says that numbers across items go in a chart, "then
      one sentence, never a table of the same data" (`:341`).
    - The habits come last in each prompt, after the reply style
      (`:102-110`). So a conversational bot reads two rules about lists
      and tables, and the model chooses. No test checks the result.
    - No release problem of section 5 of `changelog.md` names this case.
      This is a judgment call. The cost is in "Usage and cost numbers",
      because each rule is in the stable half of each turn.
  - Why: one owner of the format gives one rule for each style. A new
    rule cannot disagree with an old one in another part.
  - Options:
    - (a) Follow the reference: the habits and the style each state
      their own rules.
    - (b) This proposal: one format part that the reply style selects.
  - Test: build the prompt with the conversational style and with the
    default style. Each has the rule about lists one time, and the two
    rules differ.
  - Source: `server/reply-habits.ts:1`, `:6`;
    `server/system-prompt.ts:76`, `:102-110`, `:341`;
    `server/system-prompt.test.ts:616-622`.
- **P1802 (plan, step of P247 and step 9, `bot-core` and `bot-engine`).
  A one-off summary call has a short system prompt and no tools.**
  Follows the reference. The runtime asks an engine for the summary of a
  fold. That request carries one short instruction as its system prompt
  and an empty tool list. Some engines send their own agent prompt by
  default. Their driver replaces that prompt for such a call. Some
  engines make side calls of their own, such as a session name. Their
  driver turns these calls off when the engine has a setting for it.
  - Why: follows the reference. Before v0.1.200, each Claude one-off call
    (a thread title, a fold summary, a side question) sent the agent
    prompt of Claude Code. The commit text gives about 2,500 tokens for
    it. A new thread also sent two naming calls (commit `03a0dc19fc`). The summary
    has its own instructions, so that prompt was cost with no use. Theme
    "Usage and cost numbers corrected". A judgment call for our port: the
    summary request of P247 is a type with no field for tools, so a
    driver cannot add them.
  - Test: with the fake driver, a fold records one summary request. Its
    system prompt is less than 200 bytes, and its tool list is empty.
  - Source: `server/drivers/claude-background.ts:9-11`, `:17-31`;
    `server/drivers/claude-background.test.ts:6-11`;
    `server/drivers/claude-session-naming.ts:1-5`;
    `server/drivers/claude.ts:126`, `:1654`, `:1761`;
    `server/side-jobs.ts:111`, `:337`.
