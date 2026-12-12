# Plan: The driver contract

The proposals from the research file
[`../research/features/driver-contract.md`](../research/features/driver-contract.md)
(batch 3, reference commit `d6660e2`; updated to `fa1a92378` on
2026-11-30, to `54a74441f`, the tag v0.1.190, on 2026-12-02, and to
`eb9059671`, the tag v0.1.193, on 2026-12-03). Updated on 2026-12-05 to
commit `26a102f16`, the tag v0.1.195. Updated on 2026-12-08 to commit
`551b3a887f` (batch 25, section "Update to `551b3a887f`"). Updated on
2026-12-11 to commit `3597bf62b6`, the tag v0.1.201 (batch 26, section
"Update to `3597bf62b6`"). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 3, 4, 5, 7, 8, 9, 10 (P1198, P1218).
- **State:** P52 is decided (D22, 2026-11-23). The others are open.
- **The main finding:** the reference has no capability flag for
  streaming, interrupt or approvals. Each of its drivers must stream, must
  take a stop and must answer a request (`server/contracts.ts:255-323`).
  P52 made this our rule (D22).

## Proposals

- **P53 (step 3). `interrupt(thread, turn)` requires a `TurnId`.**
  - Why: a late Stop can stop the next turn. Claude, Codex, pi and ACP
    ignore the id. Only the chat driver checks it. This takes P35 down to
    the trait.
  - Source: research 8.2. `claude.ts:1963`, `codex.ts:1551-1553`,
    `pi.ts:563-568`, `acp/core.ts:1572` (`:1534` at `ed8cb7278`), `openai-chat.ts:961-966`.
  - Changes: PR 3.3.
- **P54 (step 3). A typed busy refusal, and a busy slot that is taken before
  the first `await`.** An entry API of a map, or a guard that frees the slot
  on `Drop`.
  - Why: the compiler refuses the race. Five drivers throw the same untyped
    text. In ACP and Claude, awaits come between the check and the write.
  - Source: research 8.3. `acp/core.ts:922` (`:868` at `ed8cb7278`), `claude.ts:951`,
    `codex.ts:408`, `pi.ts:413`, `openai-chat.ts:518`.
  - Changes: PR 3.2 (`DriverError::Busy`), PR 3.4 (the fake keeps the slot).
- **P55 (step 3). One meaning of `send_turn`.** `Ok` when the engine took
  the prompt. `Err(NotStarted)` when no work was done. After `Ok`, a failure
  comes only as events, never as both. `NotStarted` has no made-up id.
  - Why: Codex returns before the process starts. pi emits `turn.completed`
    and also throws. The reference makes ids that belong to no turn.
  - Source: research 8.4. `codex.ts:1394`, `pi.ts:856-862`,
    `index.ts:8399`, `engine-memory.ts:893`, `index.ts:8325`.
  - Changes: PR 3.2, PR 3.3 (the doc comment of `send_turn`).
- **P56 (step 3). A stop always ends with `Outcome::Interrupted`.**
  - Why: pi and ACP report `ok: true, "cancelled"`, and Claude reports
    `ok: false, "interrupted"`. D20 already has the enum. The contract test
    (P60) checks it.
  - Source: research 8.5. `pi.ts:567`, `claude.ts:1654`.
  - Changes: PR 3.3 (doc comment), P60.
- **P57 (step 3). One `Capabilities` struct, and each field has a reader.**
  No getter, and no second table by driver name. With `serde`, the window
  sees the same struct.
  - Why: less code. `sessionModelSwitch` has no reader. Claude's
    `strictResume` is a getter. A table by name is kept correct only by a
    test. The registry copies 13 fields by hand.
  - Source: research 8.6. `claude.ts:1955-1957`,
    `runtime/capabilities.ts:17-49`, `level.test.ts:67-86`,
    `registry.ts:542-558`.
  - Changes: PR 3.2.
- **P58 (step 3). An optional method exists only with its flag.** For
  example `fn steer(&self) -> Option<&dyn Steer>`.
  - Why: the compiler refuses a flag without its method. The host checks
    both `queueing` and `steer`. The UI checks only `queueing`, of another
    instance.
  - Source: research 8.7. `index.ts:7191`, `routes/bot-messages.ts:405`,
    `Composer.tsx:153-157`.
  - Changes: a rule in the doc comment of the trait (PR 3.3). Steer comes
    later.
- **P59 (step 3). A fake driver that obeys the contract.** It uses the
  `TurnId` of the request, emits a script of events in order, keeps a busy
  state for each thread, and refuses calls after dispose.
  - Why: the reference fake returns `"fake-turn"` for each turn and emits
    nothing, so it cannot test turn ids or the busy rule.
  - Source: research 8.8. `fake-driver.ts:79`.
  - Changes: PR 3.4.
- **P60 (steps 3 and 5). One contract test for all drivers.** A function
  `driver_contract(make_driver)` checks:
  - the events end with one `turn.completed`
  - a stop gives `Interrupted`
  - a stop with no turn is `Ok`
  - a second turn on a thread gets the busy refusal
  - a call after dispose gets a refusal.

  It runs on the fake in step 3 and on the chat driver in step 5.
  - Why: the reference repeats tests for each family of drivers, and never
    tests some methods.
  - Source: research 8.9 and section 6.
  - Changes: a new PR in step 3, and one line in PR 5.4.
- **P6 extended (step 3). More waits with no limit.** No new number. The
  `Deadline` type of P6 also covers these waits of the reference:
  `pi.ts:793` (`Infinity`), `turn-dispatch-guard.ts:16`,
  `registry.ts:579-595` (dispose), `claude-auth-recovery.ts:97`,
  `acp/host.ts:276` (the idle timer starts again while a tool runs).
  - Source: research 8.10.
- **P62 (step 4). Engine readiness is one enum.** For example `Ready`,
  `NeedsSignIn`, `NeedsInstall`, `Unavailable { reason }`.
  - Why: the UI derives readiness in four places, with a special case by
    driver name. pi always says "signed in".
  - Source: research 8.12. `EngineLibrary.tsx:11-17`, `pi.ts:943-944`.
  - Changes: PR 4.2, with P11.
- **P64 (step 7 or 8). "Steered" only after the engine confirms it.** A pipe
  write is `Indeterminate`. The host stores each `Steered` and
  `Indeterminate` text as a row, also when the turn ended during the call.
  - Why: Claude returns `"steered"` after a stdin write. Codex reports an
    `"indeterminate"` answer as `"answered"`. The host returns 409 and
    stores no row after `"steered"`.
  - Source: research 8.14. `claude.ts:1796-1815`,
    `codex-questions.ts:35-40`, `index.ts:7211-7216`.
  - Changes: with P34.
  - Note (w2, update to `54a74441f`): pi now answers `"refused"` to a steer
    until pi accepts the prompt of the turn, so the words stay in the queue
    (`server/drivers/pi.ts:538`, `:872`; commit `54588180f`). That is the
    idea of P64 for one case. P1203 makes it a rule.

## Notes for later steps

No decision now. "Accept" for a row means: keep it as a choice of its step
when that step is split into pull requests.

| # | Step | Note | Source |
|---|---|---|---|
| P61 | 9 | An engine process gets only the environment keys on an allow-list. Today an unknown secret reaches the engine. Note (w2, update to `54a74441f`): the range added two keys to the deny list of the reference (`server/credential-env.ts:22`, `:27`), so each new key needs an update; P1225 of [`acp-engine-details.md`](acp-engine-details.md) | research 8.11, `acp/core.ts:333-346` (`:339-350` at `ed8cb7278`) |
| P63 | 9 | The fake engine reads one typed script file, not about 100 environment variables, and does not route by the words of a prompt. With P41. Note (w2, update to `54a74441f`): P1224 adds a rule for the usage of a failure step | research 8.13, `fake-claude-cli.ts:2-102`, `:506-540` |

## New proposals from the update to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. The lines are at
`fa1a92378`.

- **P968 (plan, step 9, `bot-engine`, the ACP core, with D20 and P129). A
  reply that ends on a tool call that no tool ran fails the turn, with a
  typed reason.**
  - Follows the reference: when an ACP turn ends with `end_turn`, the
    person did not stop it, no tool started or ended, and the reply text
    ends on tool-call markup (`</parameter>`, `</invoke>`, `<tool_call>` or
    an open `<parameter`), the turn fails. The reply text stays, and the
    person gets one notice: "{provider}'s reply ended on a tool call it
    never ran, so the turn was not completed." A cut-off example in an open
    code fence does not count (`server/drivers/acp/turn-state.ts:139-148`,
    `:158-159`, `:166`; commits `7d44583f8`, `712b7a455`). The check is in
    the shared ACP core, for every ACP engine, with no driver name.
  - Ours: the ACP core of step 9 ends such a turn with `turn.completed`
    `failed` and a `runtime.error` with the code `engine_failed`. The
    reason is an enum variant, for example `ToolCallAsText`, not the string
    `tool_call_fragment`. The fake ACP CLI of step 9 has a script for it,
    and its test also checks that a turn that ran a tool is not changed.
  - **Problem in the reference:** the retry rules are a list of stop
    reason strings (`NOT_RETRIED_STOPS`, `server/routine-recovery.ts:80`).
    A new stop reason that nobody adds to the list falls to the default
    rule, one more start (`:124`). So `tool_call_fragment` probably gets a
    retry that nobody chose. Inferred: no test covers it. A retry cannot
    repeat work here, because the check needs a turn in which no tool
    started or ended (`server/drivers/acp/turn-state.ts:158`). The release
    problem: none. This is a judgment call.
  - Why the typed reason: D20 has one `outcome` enum, so `ok: false` with a
    free string is not our form. The runtime decides a retry from the
    type (P129), and the compiler makes each new reason choose its retry
    rule.
  - Open: the reference probably gives such a turn one automatic retry,
    because `tool_call_fragment` is not in `NOT_RETRIED_STOPS`
    (`server/routine-recovery.ts:80`, `:124`). That is inferred. Decide if
    our runtime retries it.
  - P968 of [`acp-core.md`](acp-core.md) is the same proposal, with the
    order of the checks and the test table. It has one number in both
    files.
  - Note (w2, update to `54a74441f`): the lines of `turn-state.ts` moved
    by 9. The markup list is at `server/drivers/acp/turn-state.ts:148`,
    and `endTurn` at `:164-179`. The rule did not change.

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". It covers the commits from `fa1a92378` to
`54a74441f`, the tag v0.1.190 of 2026-12-01. Each line of the reference
here is at `54a74441f`. The labels are temporary. The main session gives
the P-numbers. The numbers of the problems follow the order of the table
in section 5 of `docs/research/changelog.md`.

- **P1198 (plan, step 10, with the ACP core of step 9). The facts that
  decide a permission and the text of the card are two types.** The full
  proposal is in [`acp-engine-details.md`](acp-engine-details.md), with the
  same label. For the contract: `request.opened` carries a `CardText` for
  the window and a `PolicyFacts` for the decision. `respond_to_request`
  answers the request that has those facts. The decision of step 10 never
  reads `CardText`.
  - **Problem in the reference:** the first commit fed the merged record
    of tool calls into the tool name of the card, which drives the
    automatic verdict and saved grants. A second commit took it back the
    same day (`server/drivers/acp/core.ts:592`, `:601-604`; commits
    `6e082e4cb`, `a52947e7b`). The release problems: #9 "The approval
    model changed" (section 6 of `changelog.md`: v0.1.16, v0.1.54,
    v0.1.109, v0.1.176, v0.1.177) and #6 "A feature added, then removed or
    reversed" (section 6).
  - Source: research "Changes up to `54a74441f`", item 1, and 3.6.
- **P1218 (plan, step 10). The card offers "Allow for this session"
  only when the driver can keep that grant.** The driver says, for each
  request, if it can keep a grant for the session: the engine has an
  `allow_always` option, or the request has an operation key. The window
  shows the button only then.
  - **Problem in the reference:** the ACP card always offers the session
    choice (`core.ts:684`). With no `rawInput` the operation key is null
    (`server/drivers/permission-command.ts:130-134`). So with no
    `allow_always` option of the engine, the driver keeps no grant
    (`core.ts:593`, `:636`). The person chose "for this session", and the
    next call asks again. Mistral Vibe 3.1.2 sends requests with only an
    id (`server/drivers/acp/tool-call-details.ts:1-4`). Inferred from the
    code, not run. No release problem names this exactly. The nearest is
    #9 "The approval model changed". This is a judgment call.
  - Source: research "Changes up to `54a74441f`", item 1.
- **P1207 (plan, step 3, `DriverError`, with P54). A session that
  another process holds is a typed refusal.** The trait gets
  `DriverError::SessionHeldElsewhere { holder_is_ours: bool }`. The driver
  fills it from the error code or the structured field of the engine where
  the engine gives one. The runtime decides: when the holder is one of our
  own processes, stop it and resume; else rebuild one time from the chat,
  as the reference does.
  - Follows the reference for the rebuild: Codex rebuilds the conversation
    one time in a new session when another Codex process holds the writer
    lock of the thread (`server/drivers/codex.ts:1280-1290`;
    `server/drivers/codex-errors.ts:15-17`, `:164-169`; commit
    `9a8edf9b2`).
  - **Problem in the reference:** the driver finds the lock by a regular
    expression over the error text (`codex-errors.ts:17`), on every route.
    It never checks if the holder is its own process: "<product> did not
    stop the other run" (`codex-errors.ts:142-144`). The rebuild drops the
    tool results of the native session. Whether the holder can be our own
    warm process is not verified. The release problems: #7 "'Busy' and
    races between bots" ("a renewable lease with an expiry rather than a
    flag", v0.1.21; "not whole-bot busy", v0.1.81) and #2 "The same work
    done or delivered two times, or lost" (v0.1.108, v0.1.150, v0.1.182).
  - Source: research "Changes up to `54a74441f`", item 4, and 3.3.
  - The same idea as P1208 in
    [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md). The main
    session decides if they merge.
- **P1203 (plan, step 7 or 8, with P64 and P34). A steer that comes
  before the engine accepted the prompt of the turn is `Refused`.** The
  driver answers `Refused`, and the runtime keeps the text in the queue for
  the next turn. A fake driver test sends a steer before the prompt is
  accepted and checks that no text is lost.
  - Follows the reference: pi answers `"refused"` until it accepts the
    prompt (`server/drivers/pi.ts:442`, `:538`, `:872`; commit
    `54588180f`). Before, such a steer started a run of its own, pi refused
    the prompt, and the queued turn was lost. The release problem that the
    reference fixes: #2 "The same work done or delivered two times, or
    lost" ("A message sent to a busy bot used to disappear",
    android-v1.2.0).
  - Source: research "Changes up to `54a74441f`", item 2, and 3.7.
  - The same idea as P1202 in
    [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md). The main
    session decides if they merge.
- **P1209 (plan, step 3, `DriverError`, and step 5). A driver error
  carries its status as a field, and the retry rule reads that field.**
  The error of a driver has `status: Option<u16>` (HTTP) or `rpc_code:
  Option<i64>`, filled where the engine gives one. The retry rule of the
  runtime reads the field. It reads the text only for an engine that gives
  no status, and a test names that engine.
  - **Problem in the reference:** `classifyError` finds a status in the
    text. A number in the message, for example a line number, could count
    as 400 to 404 or 422 and stop a retry. Commit `09800c87c` now hides
    such a number when the text also names an explicit status
    (`server/drivers/retry.ts:63-79`, `:110-117`, `:200-227`). Also, two
    Codex versions refuse one missing method with two texts, so the code
    reads the words, not the code: "method not found", or a parse error
    "unknown variant" (`server/drivers/codex-instructions.ts:123-124`;
    commit `8f34cdf1a`). The release problem: #4 "Sign-in to an engine,
    and engine CLIs that change" (for example "failed on Codex 0.160",
    v0.1.101).
  - Source: research "Changes up to `54a74441f`", items 4 and 5, and 4.4.
- **P1224 (note for P63, step 9). A failure step of the fake engine
  has no usage unless the script gives one.**
  - **Problem in the reference:** a shared helper of the fake engine gave
    a made-up usage and a cost of $0.01 to failed calls. Commit
    `b57f40e4d` fixed the title call. The failed connection check still
    prints the made-up usage (`server/testing/fake-claude-cli.ts:534`,
    `:558-561`). A test that adds up cost can then count a failure. The
    release problem: #13 "Usage and cost numbers corrected" (v0.1.90,
    v0.1.92, v0.1.170, v0.1.178).
  - Source: research "Changes up to `54a74441f`", item 7, and section 6.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`, the tag v0.1.193. The problem numbers count the rows of section 5 of
`docs/research/changelog.md` from 1, in the order of its table.

- **P1331, `Driver` part (plan, step 3, the `Driver` trait, with P55 and P62).** This is
  part of P1331 of [`recovery-and-pausing.md`](recovery-and-pausing.md), so it gets
  one P-number. **The end of a
  turn can report a lost sign-in as a typed reason.** The `Outcome` of
  D20 gets the failure reason `NeedsSignIn { prompt_delivered: bool }`. A
  driver that can check its stored sign-in has the capability
  `checks_sign_in_at_turn_end`. Its check is async and has a time limit.
  The runtime decides a resume from the reason and from the stored rows
  (P1331 of [`recovery-and-pausing.md`](recovery-and-pausing.md)).
  - Follows the reference in its behaviour: an ACP turn with no item asks
    the hook `signInLost` and ends `auth_required` with `setup: true` when
    the sign-in is lost (`server/drivers/acp/driver-hooks.ts:57-59`;
    `server/drivers/acp/turn-state.ts:178-182`;
    `server/drivers/acp/core.ts:500`, `:502`; commit `cd3cb098f4`).
  - Better than the reference, a judgment call: the reference sends the
    reason as the string `auth_required`, and `unsent` is a second field
    that the core sets in one place (`core.ts:502`). The Kimi hook reads
    files with synchronous calls inside the turn end
    (`server/drivers/acp/kimi.ts:613`). No row of section 5 names this. The
    nearest is 4 "Sign-in to an engine, and engine CLIs that change"
    (v0.1.193).
  - Importance: low. It shapes the trait before step 3 is typed.

## New facts from the update to `eb9059671` (v0.1.193)

- **P61:** train Z1 (`52e796a492`) now removes the workspace keys and the
  provider keys from the environment of an MCP server of the chat driver.
  It compares the names without case (`server/drivers/chat-mcp-tools.ts:149-153`;
  `server/credential-env.ts:58-68`). It is still a deny-list. The ACP
  core still removes keys by their exact name (`acp/core.ts:341-343`).
  See P1328 of [`acp-core.md`](acp-core.md) and P1335 of
  [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md).
- **P55:** the memory wrapper now gives its refusal the turn id of its
  owner, and makes a new id only when it has none yet
  (`server/engine-memory.ts:937`, train Z1 `52e796a492`). So one of the
  two made-up ids of P55 is now made up only before the driver gives an
  id. The cited `engine-memory.ts:893` is `:937` at `eb9059671`.
- **P1209:** one more text decides a typed outcome: "reached your
  specified API usage limits" is `quota`, because Anthropic answers a
  spend limit with HTTP 400 (`server/drivers/retry.ts:52-55`, `:70`,
  `:75`; commit `a224fc748b`). The cited `retry.ts:63-79`, `:110-117` and
  `:200-227` are `:64-80`, `:111-118` and `:201-228`.
- **P57:** two more lists by driver name decide a take-over:
  `ACCOUNT_ONLY_DRIVERS` (`server/limit-failover.ts:16`) and
  `SUBSCRIPTION_DRIVERS` (`shared/limit-backup.ts:2`). P1330 of
  [`recovery-and-pausing.md`](recovery-and-pausing.md) makes them a typed
  fact.
- **P1198 and P73:** `request.opened` has `declinable?: boolean` for a
  question that the person may decline (an MCP elicitation form)
  (`packages/phone-protocol/src/runtime-events.ts:155-157`; commit
  `fae1b3d895`). The driver side was not read.
- **P968:** the markup list is at `server/drivers/acp/turn-state.ts:149`,
  and `endTurn` at `:165-186`. The rule did not change.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The main session gives the P-numbers. "The
SDK coding engine" is the engine in `server/drivers/grok-build/`.

- **P1423 (step 9 or 10: the first step that reads it). An engine that
  decides its own actions says so in its record, and the runtime reads
  that one fact.** The engine raises no requests. At each level below
  Full access its own reviewer or sandbox decides. The runtime reads the
  fact for two things only: whether host control (the person's own
  computer) is mounted, and whether the level Ask is offered (P1427 of
  [`acp-engine-details.md`](acp-engine-details.md)). The fact is set in
  the driver's record and never patched after `create`. It replaces the
  list of driver names of the engine's own reviewer.
  - Problem in the reference: one engine fact is in three places that must
    agree. The driver patches `localComputerMcp = false` onto the adapter
    after `create` (`server/drivers/grok-build/driver.ts:203-204`). The
    engine's own reviewer is a list of driver names
    (`packages/phone-protocol/src/approval-mode.ts:45`, read at
    `server/runtime/capabilities.ts:60`). Ask is offered to each driver
    (`approval-mode.ts:22-26`). The release problem: "The approval model
    changed" (changelog section 5; v0.1.54, v0.1.55, v0.1.74, v0.1.109,
    v0.1.177), and the `AGENTS.md` rule "never by a driver's name".
  - Two forms, for the author:
    - (a) Follows the reference: the flag `local_computer_mcp` is a field
      of the record, read by the runtime, as the reference reads
      `localComputerMcp`. This fits D22, because the reference reads the
      flag and a step of ours reads it. The reviewer list stays a list.
    - (b) Better: one fact `decides_own_actions: Option<OwnReviewer>`. This
      is a capability about approvals, and D22 rejected flags for
      approvals ("Alternatives"). So form (b) needs D22 reopened in part.
      D22's rule that each driver streams, takes a stop and answers a
      request does not change.
  - Importance: medium. It shapes the record of step 9.

- **P1424 (step 3, the `Driver` trait, with P53, P56 and P6). A stop is an
  interrupt with a deadline, and the fold drops what a stopped turn
  says.** A capability `interrupt_keeps_session` says that the engine can
  end a turn and keep its process. The runtime gives each stop a
  `Deadline`. After it the driver stops the process, and the turn ends
  `Interrupted`. The fold in `bot-core` drops each event of a turn after
  its `Interrupted` outcome (D20: the final event is the last).
  - Problem in the reference: after the move to the agent SDK, a stop of
    Claude keeps the CLI for up to 10 s, and the next turn polls each
    20 ms for up to 25 s (`server/drivers/claude.ts:1561-1590`). The
    output that came after Stop reached the turn until a later commit
    added a filter by hand (`8b015a5728`; `:1146`, `:1157-1162`). The
    release problems: "A turn or a wait that does not end" (v0.1.15,
    v0.1.85, v0.1.132, v0.1.151), and "A feature added, then removed or
    reversed" (the stop of Claude changed from a kill to an interrupt in
    v0.1.195).
  - Importance: medium. It shapes the trait before step 3 is typed.

- **P1425 (step 9 and later, the Claude adapter). The Claude adapter is a
  client of the CLI's control protocol behind the `Driver` trait, and its
  contract test runs on a fake that speaks that protocol.** The control
  messages that we use (`initialize`, `interrupt`, `can_use_tool`,
  `mcp_message`, user messages) are one typed enum in the adapter.
  Approvals and questions come to the runtime as typed requests, never
  through a socket or a proxy MCP server.
  - Problem in the reference: the Claude driver changed its whole
    transport again in v0.1.195. Commit `963b643762` removed 594 lines of
    `server/drivers/claude.ts`, deleted the permission broker and the
    permission-proxy MCP server, and rewrote the fake (363 lines added).
    The section 6 row "One engine driver" has a CLI (v0.1.6), replaced
    (v0.1.14) and replaced again (v0.1.51); this is one more replacement.
    The release problems: "A feature added, then removed or reversed" and
    "Sign-in to an engine, and engine CLIs that change". Whether a Rust
    library for this protocol exists is not verified; the protocol is the
    stable part.
  - Importance: medium. P788 and P1013 of
    [`engines-and-accounts.md`](engines-and-accounts.md) extend the Claude
    adapter, so P1425 changes their base.

- **P1426 (step 3, the `Driver` trait, extends P58). The sign-in methods of
  an engine are one typed set, not optional methods.** For example
  `fn sign_in_methods(&self) -> &[SignInMethod]` with `PasteCode`,
  `DeviceCode`, `LocalTerminal` and `ApiKey`, each with its own object. The
  runtime offers a method by a fact of the request: is the viewer at this
  computer or not.
  - Problem in the reference: `ProviderInstance` gets two more optional
    sign-in methods, `openSignInTerminal` and `readTerminalSignIn`
    (`server/contracts.ts:679`, `:681`), next to five others. The route
    chooses the terminal when an optional method is present
    (`server/routes/instances.ts`, `auth/terminal`). The release problem:
    "Sign-in to an engine, and engine CLIs that change" (v0.1.153,
    v0.1.177, v0.1.178, v0.1.193). A judgment call: the problem is that
    the sign-in flows change often, not that a method was missing.
  - Importance: low.

## New facts from the update to `26a102f16` (v0.1.195)

- **P52 (decided, D22):** not changed. The SDK coding engine never raises
  a request (`server/drivers/grok-build/bridge.ts:80-125` has no
  `session/request_permission`), so it agrees with D22. See P1423.
- **P53:** still needed. The stop of Claude is `interrupt(threadId, ...)`
  and ignores the turn id (`server/drivers/claude.ts:1561`, `:1725`). A
  stopped turn can now run for up to 10 s after Stop, so a late stop or a
  late output can reach the next turn. The cited `claude.ts:1963` is
  `:1725`.
- **P54:** still needed. Claude checks the busy slot at `:674` and writes
  it at `:1543`, with awaits between (`await loadClaudeSdk()`, `:952`). The
  cited `claude.ts:951` is `:674`.
- **P55:** stronger. `sendTurn` of Claude now returns before the engine
  took the prompt (`server/drivers/claude.ts:1546-1556`), as Codex does.
- **P56:** Claude still ends a stop with `ok: false, "interrupted"`
  (`:1308-1312`). The cited `claude.ts:1654` is `:1308-1312`.
- **P57:** the getter `strictResume` is at `claude.ts:1717-1719` (was
  `:1955-1957`). One more row by driver name: `grokBuild: {resume: true}`
  (`server/runtime/capabilities.ts:24`), and one more name in the
  reviewer list (`approval-mode.ts:45`). The cited
  `runtime/capabilities.ts:17-49` is `:17-48`.
- **P61:** the delete of keys is now in each letter case in Claude, Codex,
  pi and the ACP core (`server/credential-env.ts:72-75`; commit
  `29c1044b86`). It is still a deny-list.
- **P63:** the fake Claude CLI now speaks the SDK's control protocol and
  has 108 `FAKE_CLAUDE_*` names (`server/testing/fake-claude-cli.ts:353`,
  `:1614-1660`). The cited `:506-540` is `:630`.
- **P64:** stronger. Claude returns `"steered"` while the CLI still starts,
  before any write (`server/drivers/claude.ts:1592-1618`). The cited
  `claude.ts:1796-1815` is `:1592-1618`.
- **The hook list:** `promptNote`, `quietConnection`
  (`server/drivers/acp/quiet-status.ts:405-410`) and `rw` launch paths
  (`server/drivers/acp/core.ts:174`) are new optional fields of a driver.
  None is a check of a name.
- **Cited lines:** the reference moves code between files to keep
  `core.ts` under its line pin (`scripts/testing/file-size-ratchet.test.ts:18-25`,
  commit `2e921f6962`). Some cited lines of `core.ts` move for this
  reason, not for a change of behaviour.

## New proposals from the update to `2bd09a761d` (v0.1.197)

The research file has the changes in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. The main session gives the P-numbers.

- **P1601 (step 9 or 10, with P1423). "May control this computer" is one
  enum with one function, and each reader uses that function.** The
  capability is `LocalComputer { No, WithApprovals, OnlyAtFullAccess }` in
  the driver's record. One pure function `allowed(capability, level) ->
  bool` decides it for a turn. The wire type to the app carries the enum,
  not a bool. Each reader matches all the variants, so the compiler finds
  each reader when a variant is added. The engine checks the same function
  again before it mounts.
  - Follows the reference in its form: the reference has three values and
    one helper (`server/contracts.ts:302-304`;
    `server/local-routing.ts:16-19`), and its ACP core checks again before
    a process starts (`server/drivers/acp/core.ts:861-863`).
  - Problem in the reference: the flag got a third value in v0.1.196
    (`b1eed9b1cb`), but three backend readers still compare with `=== true`.
    The instance list for the app sends `false` for the SDK coding engine
    at each level (`server/harness/registry.ts:728`). The computer routes
    of a bot get the value that depends on the level
    (`server/index.ts:12212`, read at `server/routes/bot-computers.ts:130`).
    So the wire gives two answers to one question. The saved place of a
    new bot on that engine is Auto, not This computer
    (`server/index.ts:11935`), although Auto can choose This computer on a
    Full access turn (`:5962`). The recovery check reads the flag as "not
    there" (`shared/recovery-compatibility.ts:20`), with no change in
    behaviour from v0.1.195. Each reader fails closed, so no access leaks.
    What the app shows was not read (`src/`). The release
    problem: "The approval model changed" (changelog section 5, and section
    6: v0.1.109, v0.1.111, v0.1.177, v0.1.194). A TypeScript union that
    widens from `boolean` lets `=== true` compile, and a Rust enum does
    not.
  - Importance: low. No reader gives wrong access. The cost is two answers
    on the wire and a code path that a new value can miss.

### Proposals that the range changes (v0.1.197)

- **P1423:** the reference now takes form (a). The fact is a field of the
  driver record, `localComputerFullAccessOnly`
  (`server/drivers/grok-build/driver.ts:170-171`), mapped to the
  capability by the ACP core (`server/drivers/acp/capabilities.ts:17`).
  There is no patch after `create`. So the first sentence of the problem
  ("The driver patches `localComputerMcp = false` onto the adapter after
  `create`, `driver.ts:203-204`") is overtaken by v0.1.196. The other two
  places stay: the reviewer is a list of driver names
  (`packages/phone-protocol/src/approval-mode.ts:45`, read at
  `server/runtime/capabilities.ts:61`), and Ask is offered to each driver
  (`approval-mode.ts:22-26`). The meaning changed too: the SDK coding
  engine now controls this computer at Full access. A bot at Full access
  allows each action, so no card is lost. The Ask gap of P1427 stays.
- **P1423 and P609 (new evidence):** to bring one engine back, commit
  `9364a21d41` (v0.1.196) puts the name `grokAgent` into about 20 lists
  outside the driver: resume, the process budget, the `edits` level, the
  reviewer, the model list rebuild, the picture tools, the tool selection
  kind, the command allowlist, the usage backups and the rank (item 1 of
  the research section). Each of those is a fact that a field of the
  record can carry. The release problem: "A feature added, then removed or
  reversed" (changelog section 5: the engine left in v0.1.194 and returned
  in v0.1.196).

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`.

### Lines that moved

- **P1601:** the instance list reads `localComputerMcp` at
  `server/harness/registry.ts:736`, not `:728`. The computer routes of a
  bot are at `server/index.ts:12210`, not `:12212`. The saved place of a
  new bot is at `:11933`, not `:11935`. The Auto line stays at `:5962`.
  The problem of P1601 did not change.
- **Section 3.2 of the research file** (the wrapper chain, cited by the
  proposals that name the registry wrappers): `registry.ts:261-267`, with
  eight wrappers.

### New proposals of batch 23

- **P1653 (step 9 or 10, `bot-engine` with `bot-core`, with P1601). A turn
  that waits for an engine update has a time limit and a typed refusal.**
  When the host replaces the program of an engine, it closes a gate for
  that engine kind. A turn that comes during the switch waits at the gate
  for at most a fixed time, for example 2 minutes. Then the runtime
  refuses it with `EngineUpdating { engine }`, and the turn does not
  start. A Stop during the wait ends the wait at once and starts nothing.
  The gate is in memory only, so a restart always finds it open.
  - Follows the reference in its form: the reference has a gate of this
    kind since v0.1.198 (`server/engine-gate.ts:41-51`, `:79-107`, commit
    `5cb1bf1b0d`). Its drain of 60 s already stops an update from
    waiting forever on turns (`:21`, `:57-61`).
  - Different from the reference: in the reference, `admit` has no limit
    of its own (`engine-gate.ts:43`). The updater opens the gate after
    the switch step in a `finally` block (`server/engine-updates.ts:292`,
    `:331`). Inferred: the turn waits as long as the switch step takes.
    The length of that step was not read. The theme in the changelog: "A
    turn or a wait that does not end".
  - Problem in the reference: a Stop during the wait does not end the
    wait. The turn starts and is then interrupted (`engine-gate.ts:93`,
    `:100-102`). So the engine process starts only to stop. Our version
    never starts the process.
  - Importance: low. It is a judgment call. The reference wait is likely
    short in practice, and nobody measured it.

## Update to `551b3a887f` (after v0.1.199), batch 25

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The agent numbered the new proposals with the prefix
VE-proc. The main session gives the P-numbers.

### Lines that moved

- **P1601:** the computer routes of a bot are at `server/index.ts:12209`,
  not `:12210`. The saved place of a new bot is at `:11932`, not
  `:11933`. The Auto line is at `:5960`, not `:5962`. These are partial
  reads of `index.ts`. The saved place still compares
  `localComputerMcp === true` (`:11932`). So the problem of P1601 did not
  change.
- **P1423 and P1601:** `server/drivers/grok-build/driver.ts:170-171` is
  `:194-195`. `server/contracts.ts:302-304` is `:303-305`.
  `server/local-routing.ts:16-19` is `:17-20`. The research file has the
  full table ("Lines that moved").

### New proposals of batch 25

- **P1766 (step 3, `bot-engine`). The host chooses an in-process tool
  server by a typed field of the server, not by its file name.** Each
  built-in tool server that the host owns has a field `in_process: true`
  in its typed mount. A driver that can call it in process does so. A
  server of the person never has the field.
  - Kind: better than the reference.
  - **Problem in the reference:** Pi and the chat driver choose the
    in-process client when the launch arguments name a file that matches
    `agents-proxy` or `harness-mcp-proxy`
    (`server/drivers/pi-direct-mcp.ts:168-169`, `:183`, `:186`). A
    renamed or moved proxy uses one child process for each server
    instead, with no error (`server/drivers/pi-mcp-extension.ts:715`). The
    rule of our `AGENTS.md` asks for typed flags, not a match on a name.
    The release problem 12: "Memory and the number of processes".
  - Done when: a test mounts each built-in server and a server of the
    person, and checks which ones start a child process.
  - Importance: low.
  - Source: research "Changes up to `551b3a887f`", item 6.
- **P1767 (step 3, `bot-engine`). The driver contract lists the model
  calls that an engine makes outside the turn.** A driver declares each
  hidden model call of its engine (for example a title of the session or
  a summary), and the option that disables it. The host disables each
  one that it does itself, and counts the others in usage.
  - Kind: follows the reference, and makes the fact a part of the
    contract.
  - The reference gives the Claude SDK a `title` for a new session
    (`server/drivers/claude.ts:1016`, `3da8392808`). Its comment says
    that, with no title, Claude Code 2.1.337 makes a model call of its own
    for each message (`server/drivers/claude-sdk.ts:21-23`). The reference
    found this in a new CLI version, after the call ran. The release
    problems 4 "Sign-in to an engine, and engine CLIs that change" and 13
    "Usage and cost numbers corrected".
  - Done when: the fake driver declares one hidden call, and a test checks
    that the host disables it or counts it.
  - Importance: low.
  - Source: research "Changes up to `551b3a887f`", item 2.

### New facts at `551b3a887f` for proposals that exist

- **The tool list of one turn.** Pi has a schema limit of 24,000
  characters since v0.1.199 (`server/drivers/pi-mcp-servers.ts:19`,
  `:29`, `37e62952ef`). The connected apps are no longer core servers of
  Pi (`server/drivers/pi-mcp-extension.ts:32`). The chat driver starts the
  connected apps at the first call, from a saved tool list
  (`server/drivers/chat-mcp-tools.ts:111`, `:772`). A proposal of the tool
  menu can take a limit in characters beside the limit in tools.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The agent numbered the new proposal with the prefix
VE-proc. The main session gives the P-number. The problem numbers count
the rows of section 5 of `docs/research/changelog.md` from 1, in the
order of its table.

### Lines that moved

- **P1601:** the computer routes of a bot are at `server/index.ts:12190`,
  not `:12209`. The saved place of a new bot is at `:11913`, not
  `:11932`, and it still compares `localComputerMcp === true`. The Auto
  line is at `:5951`, not `:5960`. These are partial reads. The problem
  of P1601 did not change.
- **P1423 and P1601:** `server/drivers/grok-build/driver.ts:194-195` is
  `:206-207`, and `:72-76` is `:74-78`. `server/contracts.ts:303-305` and
  `server/local-routing.ts:17-20` do not move.
- **P1766:** `server/drivers/pi-direct-mcp.ts` and
  `server/drivers/pi-mcp-extension.ts` have no commit in the range. The
  cites hold.

### New proposal of batch 26

- **P1813 (step 9, `bot-engine`, the ACP core, with P57). A driver
  may share one engine process between sessions only when the engine can
  close one session.** The record of an ACP driver says that it may
  share a process. The core shares a process only when the engine also
  declares the session close in its answer to `initialize`. Else each
  session gets its own process, and the core writes one warning to the
  log. One function decides it from the two facts, and a test covers
  the four cases.
  - Kind: better than the reference.
  - **Problem in the reference:** the choice to share is a static field
    of the driver (`shareProcess`, `server/drivers/acp/core.ts:202`,
    `:935`). The close of one session is a capability that the engine
    declares at run time (`:409-410`). The two facts are not checked
    together. The SDK coding engine set `shareProcess: true`
    (`server/drivers/grok-build/driver.ts:147`) but its bridge did not
    declare the close. The core then sends no `session/close`. It recycles
    such a process only when no session of it runs a turn, 60 s after a
    close (`acp/core.ts:405-412`, `:440-452`). The commit text of
    `42a90fbdc0` (v0.1.200) says that a long-running install kept each
    closed session. Then the heap of the bridge was full, and it stopped
    in the middle of a turn. The fix declares the close for that one engine
    (`server/drivers/grok-build/bridge.ts:89-92`). Two other drivers
    share a process (`server/drivers/acp/mistral-vibe.ts:189`,
    `server/drivers/acp/opencode-go.ts:741`). The comment of Mistral Vibe
    says that it declares the close (`mistral-vibe.ts:5`). The answer of
    OpenCode was not checked. So the gap is mainly for the next engine
    that shares.
    The release problems: 12 "Memory and the number of processes" and 1
    "A turn or a wait that does not end" (a turn ended by a crash).
  - Why: a flag of the driver and a capability of the engine that must
    agree belong in one decision. The reference found the gap only when
    a process died.
  - Options:
    - (a) Share only with both facts, as above.
    - (b) Share with the flag alone, and recycle a busy shared process
      after a count of closed sessions.
    - (c) Follow the reference.
  - Done when: a fake ACP engine that shares and does not declare the
    close gets one process for each session. The same fake with the close
    declared shares one process, and a reset sends `session/close`.
  - Importance: medium for engines that share a process.

### New facts at `3597bf62b6` for proposals that exist

- **P53:** pi still ignores the turn id of a stop
  (`server/drivers/pi.ts:697`).
- **P54:** pi now checks the busy slot again after its awaits: the check
  at `pi.ts:189`, awaits at `:184`, `:211` and `:212`, a second check at
  `:213`, and the write at `:311` with no await between. So the race of
  P54 is gone for pi. The refusal is still untyped text (`:189`, `:215`).
  The cite `pi.ts:413` of P54 is `:189`.
- **P55:** `sendTurn` of pi returns after `await begin` (`pi.ts:604`).
  The tool-selection check still both settles the turn and throws
  (`:540-545`). The cite `pi.ts:856-862` of P55 is `:540-545`.
- **P56:** a pi stop still ends `ok: true, "cancelled"` (`pi.ts:290`).
  The cite `pi.ts:567` is `:290`.
- **P62:** pi still says `authenticated: true` (`pi.ts:662-663`, was
  `:943-944`).
- **P6 extended:** the open of a new pi process for a turn still waits
  with no limit (`openSession`, `pi.ts:168`, `:520`). The cite
  `pi.ts:793` is `:168`. An early start of pi has a limit of 30 s
  (`:52`, `:621`).
- **P63:** the fake pi CLI gets two more environment variables,
  `FAKE_PI_MODEL_MISSING` and `FAKE_PI_MODEL_FUZZY`, and reads its launch
  flags (`server/testing/fake-pi-cli.ts:18-25`, `:41-45`). A test that
  needs one process for each turn sets `OMB_PI_SESSION_KEEP=0` by hand
  (`server/drivers/pi-session-spawn.test.ts:32-34`).
- **P1207:** a session that the engine cannot load any more is now a
  typed failure for the SDK coding engine. The driver marks it
  `acpSessionBroken`, and the ACP core never resumes it again
  (`server/drivers/grok-build/driver.ts:189-198`,
  `server/drivers/acp/core.ts:464-465`, `:1380`). The set is in memory
  only (`:465`), so after a restart the core tries the load one more
  time. For a missing root blob, that load fails again in
  `session/load`, because the resume checks the root blob first
  (`server/drivers/grok-build/agent-store.ts:516-521`). Then the core
  starts a new session from the rebuilt conversation (test
  `server/drivers/grok-build/agent-store.test.ts:682-720`).
- **P1209:** the bridge of the SDK coding engine finds a broken saved
  session by a regular expression over the error text of the SDK
  (`server/drivers/grok-build/agent-store.ts:25`, `:37-41`). This is the
  case of P1209 in which the engine gives no code. The expression is
  `/Corrupt local agent (?:checkpoint|store)\b/i`. No comment names the
  SDK version for it. The comment at `:393-396` names `@cursor/sdk`
  1.5.3 only for the row shape of the checkpoint file. The tests feed
  the text `Corrupt local agent checkpoint: missing root blob ...` and a
  bad line of the SDK file `agents.ndjson`
  (`server/drivers/grok-build/agent-store.test.ts:358-362`, `:446`,
  `:499`). The two run texts come from fake agents. Only the bad line
  gets its text from the real SDK store. P1209 asks for a
  test that names that engine.
- **P1818 and P1819 (in
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)), the driver
  side:** the reference adds three subagent events to `RuntimeEvent`
  (`packages/phone-protocol/src/runtime-events.ts:140-158`). Only the
  Claude driver emits them. They carry the thread and turn id of the
  parent (`server/drivers/claude.ts:1085-1089`), and the driver fails
  each running child before its own `turn.completed` (`:1125`). Since
  `c699f80144` (v0.1.200), a child frame gives no parent event
  (`:1158-1161`). The research file has the facts in "Changes up to
  `3597bf62b6`", item 6. No new proposal.
- **P57:** the keep rule of pi reads no capability flag
  (`pi.ts:249`, `server/drivers/pi-warm.ts:67`). The prestart refusal
  reads a set of server names (`OWN_LISTED_BY_HARNESS`,
  `server/drivers/claude-prestart.ts:14`). These are names of our own
  servers, not of drivers.
