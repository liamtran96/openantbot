# Plan: Context

The proposals from the research file
[`../research/features/context.md`](../research/features/context.md)
(batch 7, reference commit `96ff84455`, updated with the changes up to
`238f2c67e`, `54a74441f` and, on 2026-12-03, `eb9059671`, the tag
v0.1.193). The steps, the pull requests and the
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
