# Plan: The driver contract

The proposals from the research file
[`../research/features/driver-contract.md`](../research/features/driver-contract.md)
(batch 3, reference commit `d6660e2`; updated to `fa1a92378` on
2026-11-30, to `54a74441f`, the tag v0.1.190, on 2026-12-02, and to
`eb9059671`, the tag v0.1.193, on 2026-12-03). The steps, the pull requests and the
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
