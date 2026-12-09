# Plan: The limits of one turn

The proposals from the research file
[`../research/features/turn-limits.md`](../research/features/turn-limits.md)
(batch 5, reference commit `ad27f0716`, updated on 2026-12-01 to commit
`54a74441f`, the tag v0.1.190, on 2026-12-02 to commit `b73c43d5e`,
the tag v0.1.192, on 2026-12-05 to commit `26a102f16`, the tag
v0.1.195, for the range from `eb9059671` only, and on 2026-12-06 to
commit `68e42e6e61`, the tag v0.1.198, for the owned commits of
`2bd09a761d..68e42e6e61` only, see the last section). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file.

- **Steps:** 2, 9, 10, 13, and the step of the chat tool loop (P33).
- **State:** all open.
- **The main finding:** the chat driver has no limit of model steps now.
  The limit of 64 came in v0.1.96 (`e5da2fd3e`) and went in v0.1.166
  (`d6788b49c`). The limits that stay are on the chat driver only: tool
  calls in a turn (a config field since v0.1.192: default 200, 10 to 1000),
  32 calls in one reply and 128 tools in a request
  (`server/config-switches.ts:12-14` at `b73c43d5e`,
  `server/drivers/openai-chat-protocol.ts:14`, `shared/tool-budget.ts:2`).
  The CLI drivers run their own loop, so the reference can only stop the
  whole turn.

## Proposals

- **P129 (step 2, amends D20). A typed reason for a turn that stops at a
  limit.** Add `LimitReached { limit, used }` to the outcome of
  `turn.completed` or to the error codes of `runtime.error`. The runtime
  decides from the type if a turn can continue.
  - Why: `AGENTS.md` says that the runtime returns typed refusals. The
    reference throws English text and then reads it with a regular
    expression, and a test must keep old texts so that they still match.
  - Source: `server/drivers/openai-chat.ts:796`, `:887-911`,
    `server/turn-continuation.ts:83-88`, `server/turn-continuation.test.ts:106-122`.
  - New facts (v0.1.190): the window now also decides by English text. A
    failed turn whose text matches "Stream ended without turnEnded" gets a
    line beside Retry (`src/components/FailedTurnFix.tsx:27`, commits
    `c5a052504`, `458856dc8`). P1005 of
    [`recovery-and-pausing.md`](recovery-and-pausing.md) types that case,
    next to `LimitReached`.
- **P130 (step 9). The ACP retry after a tool-count refusal.** Move this
  part of P48 from step 12 to step 9. An ACP driver learns the tool limit
  from a refusal and keeps it for that engine and model. It sends the turn
  again one time, with each MCP server cut to its share. A second refusal
  ends the turn with a plain message. Step 9 also records that ACP has no
  limit on model steps or tool calls.
  - Why: follows the reference. The retry runs only for a turn that did
    nothing yet.
  - Source: `server/drivers/acp/core.ts:898-899`, `:1355`, `:1370-1374`
    (at `68e42e6e61`: `:886-889`, `:1337`, `:1341-1343`),
    `server/tool-count-limit.ts:102-115`, `server/drivers/turn-mcp.ts:69-81`,
    `server/chat-notices.ts:41`, `server/drivers/acp/opencode-cloud.test.ts:108-139`.
  - New facts (v0.1.190): `server/tool-count-limit.ts:102-115` did not
    change. The chat driver now sets no tool-count limit for MiniMax, as
    for Venice, by a list of hosts in the code (`:122-126`, `:130-136`,
    commit `101bdc104`). The learned limit is still in memory only
    (`:82-94`). See P1006.
- **P131 (the first step after step 9 that has steer). One loop guard,
  chosen by a capability flag.** One loop guard in `bot-core`. A capability
  of the driver selects its mode: a driver that runs the tool loop itself
  can refuse a repeated call before it runs, and a driver that runs an
  engine program can only steer a note or stop the turn. D22 applies: the
  flag comes with the step that reads it.
  - Why: `AGENTS.md` says that a capability flag gates engine behaviour,
    never a driver name. In the reference, the host guard acts only on a tool
    start with a `summary` field. The chat driver sends no `summary`, so the
    host guard never acts on a chat turn. The chat repeat guard runs only for
    a local model.
  - Source: `server/host/loop-guard.ts:44`, `:46`, `:61-62`, `:131-141`,
    `server/drivers/openai-chat.ts:599`, `:816-818`, `:844-846`,
    `server/drivers/chat-repeat-guard.ts:6-9`, `docs/self-hosting.md:1790-1793`.
- **P132 (step 13). Redact the handoff file, and type the result of its
  write.** Redact the task, the steered text, the tool arguments and the
  reply text before the handoff file goes to disk. A failed write returns a
  typed error, and the event log keeps the cause. "Tool calls used" counts
  only the calls that ran.
  - Why: `AGENTS.md` says "Redact tokens and keys before text reaches disk".
    In the reference, the writer calls no redaction function. A failed write
    returns `null`, so no `cap.exhausted` goes out and no log line says why.
    The count includes the batch that did not run.
  - Source: `server/turn-continuation.ts:42-69`, `:77-79`,
    `server/drivers/openai-chat.ts:794`, `:797`, `:915`, `:919`.
- **P133 (table of problems). A time limit for a whole turn.** Add to the
  row "A turn or a wait that does not end": a time limit for a whole turn,
  as a setting.
  - Why: problem (1) of `changelog.md` section 5, in 6 of 6 periods. The
    chat loop has no step limit and no time limit, and each steered message
    gives the model one more round.
  - Source: `server/drivers/openai-chat.ts:623`, `:783-786`.
  - Note: the research also proposed a timer for each question. P136 of
    [`question-cards.md`](question-cards.md) proposes the reverse, as the
    reference does since v0.1.126. The author decides between them.
- **P134 (steps 9 and the chat tool loop). A capability for the tool
  deadline.** Each driver states how it applies the deadline of one tool
  call: the driver enforces it (chat), the engine takes a setting (Codex,
  Pi), or none (Claude, ACP). The settings window shows the setting only for
  a driver that applies it.
  - Why: the help text of the reference says "Applies to every tool a bot
    uses from your MCP servers", and four drivers ignore the setting.
  - Source: `server/drivers/openai-chat.ts:614`, `server/drivers/codex.ts:488`,
    `:491` (at `68e42e6e61`: `:486`, `:489`), `server/drivers/pi-mcp-extension.ts:84`, `:262-268`,
    `src/locales/en.json:2012`.
  - New facts (v0.1.190): the Pi deadline is still 960 s. Its lines moved:
    `server/drivers/pi-mcp-extension.ts:84` is now `:94`, and `:262-268` is
    now `:291-297`.

## New facts for proposals that exist

- **P33 (the chat tool loop).** Add these limits, with the values of the
  reference, to options a and b: 200 tool calls in a turn, checked before
  the batch, so the batch that passes 200 does not run; 32 calls and
  256,000 characters of arguments in one reply; 3 announcement nudges; a
  tool deadline of 1 to 60 minutes, default 10; no limit on model steps. The
  `TurnLimits` struct of P33 holds them, because D10 says that no setting is
  a constant in the code.
  - Source: `server/drivers/openai-chat.ts:143-144`, `:623`, `:769-781`,
    `:796`, `server/drivers/openai-chat-protocol.ts:14-15`, `:117`,
    `:145-146`, `server/config.ts:51-53`,
    `server/drivers/chat-mcp-tools.ts:114`, `:863`.
- **Step 5 (a line of the reference).** `docs/plan/README.md:252` cites
  `server/drivers/openai-chat.ts:961-966`. At `ad27f0716` the lines are
  `:960-965`. One blank line above them went away.
- **The title of the row.** The row "Turn limits: 64 model steps and 200
  tool calls" of `../research/reference-features.md` names a limit that the
  reference removed in v0.1.166. The verification document of the reference
  still says 64 (`docs/verification/openai-tools.md:68`).

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line in this
section is at `54a74441f`.

- **P1006 (plan, step 9 and the chat tool loop of P33, with P130). The
  tool-count limit of a provider is a config field, and a learned limit is
  saved.**
  - Ours: an OpenAI-compatible provider entry has `max_tools: Option<u32>`
    in its config. The default is 128, and `None` means no limit. A limit
    that a refusal teaches is saved in the store for each
    `[provider, model]`.
  - **Problem in the reference:** the providers with no tool-count limit
    are a list of hosts in the code (`server/tool-count-limit.ts:126`).
    Each new provider needs a release: first Venice, then MiniMax in commit
    `101bdc104`. Until then, the MCP servers of the person go behind the
    tool search on each turn of that provider. The learned limit is in
    memory only, at most 500 keys, and a restart loses it (`:82-94`). Then
    the first turn after a restart is refused one more time. Inferred, not
    tested. The release problem: "The size of the tool list of one turn"
    (v0.1.101, v0.1.184).
- **P1027 (plan, step 13, `bot-core`, with P131). Each
  unattended turn has its own deadline timer.**
  - Follows the reference, a judgment call: no timer sweeps the unattended
    turns while no turn runs (`server/host/unattended-turns.ts:105-118`,
    `:149`, commit `af71d3169`). The limits stay 4 hours, 400 requests and 5
    denials (`:19`).
  - Ours: each unattended turn has its own deadline on the monotonic clock.
    The runtime sets it when the turn starts and pauses it while the turn
    waits for a person, so nothing sweeps. No row of section 5 of
    `changelog.md` names this.

## New facts from the update to `b73c43d5e` (v0.1.192)

Each line in this section is at `b73c43d5e`. This update has no new
proposal for this file.

- **P33 (the chat tool loop).** The reference now does what P33 asks for
  this limit: the tool calls of one turn come from the config field
  `maxTurnToolCalls`, not from a constant (commit `801c1ff7f`).
  - Default 200, an integer from 10 to 1000
    (`server/config-switches.ts:12-14`).
  - The stored value is read leniently: no value gives 200, a value that
    is not a number gives 200, and a number out of range is clamped. Each
    case logs one line (`:45-54`). A save is strict (`:24`).
  - The driver reads the value one time at the start of each turn, so a
    change applies from the next turn (`server/drivers/openai-chat.ts:533`,
    `server/config-switches-live.ts:7`).
  - The check stays before the batch (`server/drivers/openai-chat.ts:738`).
  - The other limits of P33 (32 calls and 256,000 characters in one reply,
    3 nudges) stay constants (`server/drivers/openai-chat.ts:144`,
    `server/drivers/openai-chat-protocol.ts:15-16`).
  - So the `TurnLimits` struct of P33 follows the reference for this field.
    Its bounds 10 and 1000 can follow the reference too.
- **P129 (a typed reason for a turn that stops at a limit).** The stop text
  now has the number of the limit: "Stopped after N tool calls without a
  final answer. ..." (`server/drivers/openai-chat.ts:738`). The text is
  still the only carrier of the reason. `LimitReached { limit, used }`
  carries the same number as a value.
- **P132 (count only the calls that ran).** Still true at `b73c43d5e`: the
  handoff gets `toolCalls: seenCalls.size`, and `seenCalls` holds the ids
  of the batch that did not run (`server/drivers/openai-chat.ts:734-738`,
  `:862`). Its source lines at `ad27f0716` (`:794`, `:797`, `:915`, `:919`)
  are now `:736`, `:739`, `:862`, `:866`.
- **The P33 source line `server/drivers/openai-chat.ts:143-144`.** At
  `b73c43d5e` the constant 200 is gone, and `:144` is
  `MAX_ANNOUNCEMENT_NUDGES = 3`. Cite `server/config-switches.ts:12-14` for
  the 200.

## New facts from the update to `26a102f16` (v0.1.195)

Each line in this section is at `26a102f16`. This update reads only the
range from `eb9059671` (v0.1.193) to `26a102f16`. The range from
`b73c43d5e` to `eb9059671` waits for the catch-up batch. This update has
no new proposal for this file and marks no proposal overtaken. The new
proposals of the same changes are P1420 and P1421 of
[`chat-streaming.md`](chat-streaming.md) and P1422 of
[`chat-driver-tool-calls.md`](chat-driver-tool-calls.md).

- **P33 (the chat tool loop).** The reference has new limits in the chat
  loop. Add them to the `TurnLimits` struct of P33 with these values, or
  leave them out with a reason:
  - At most 100 configured MCP servers in a turn, and the built-in
    servers do not count (`server/mcp-registry.ts:117`,
    `server/drivers/chat-mcp-tools.ts:556`). The source line of P33
    `server/drivers/chat-mcp-tools.ts:114` and the limit of 32 servers in
    the research are out of date.
  - Configured servers start 8 at a time (`chat-mcp-tools.ts:88`).
  - One recovery from a reply of a local model cut by a full context,
    between two tool rounds (`server/drivers/openai-chat.ts:534`, `:709`,
    `:771`).
  - 2 retries of a full shared cache of a local server in one round,
    after 1 s and 3 s (`openai-chat.ts:587`, `:656-661`,
    `server/drivers/retry.ts:9`).
  - 6 trim rounds before a request of a local model
    (`server/drivers/chat-context-room.ts:13`).
  - The 32 calls in one reply, the 3 nudges and the config field
    `maxTurnToolCalls` did not change (`openai-chat.ts:147`, `:539`,
    `:769`).
- **P133 (a time limit for a whole turn).** One more wait has no time
  limit. A local model request waits for its turn on the server, one
  request at a time, and the idle timer starts only after this wait
  (`openai-chat.ts:219-230`, `server/drivers/local-server-queue.ts:4`).
  P1420 of [`chat-streaming.md`](chat-streaming.md) proposes a limit and
  an event for this wait. The source line of P133
  `server/drivers/openai-chat.ts:623` is now the round loop at `:572`.
- **P129 (a typed reason).** The reference has two new reasons of
  `turn.retrying` as strings: `"context_full"` and `"overloaded"`
  (`openai-chat.ts:657-658`, `:714`). A stop after the second cut is
  still an English text (`server/drivers/chat-context-room.ts:50-55`). So
  the reason of a spent limit is still in the text only.
- **P134 (a capability for the tool deadline).** The Pi deadline is
  still 960 s. Its line moved again: `server/drivers/pi-mcp-extension.ts:94`
  (at `54a74441f`) is now `:104`, and the value comes from
  `server/drivers/agents-tool-limit.ts:4`. The permission wait of the
  Claude engine moved to `server/drivers/claude-asks.ts:46` (15 minutes).
  A question of the Claude engine has no timer (`:62`).
- **P1006 (the tool-count limit is a config field).** The count limit
  matters less now. The tool menu of the chat driver puts tools behind
  the tool search also when the listed tools beyond the core servers pass
  10 % of the context window, and also for a provider with no count limit
  (`server/mcp-tool-menu.ts:9-11`, `:45-50`). The list of hosts with no
  limit and the learned limit in memory did not change in the range. The
  problem of P1006 stays for the count.
- **Lines that moved in "New facts from the update to `b73c43d5e`".**
  `server/drivers/openai-chat.ts:533` is now `:539`, `:738` is now `:769`,
  `:734-738` are now `:765-769`, `:862` is now `:898`, and `:144` is now
  `:147`.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commits of `2bd09a761d..68e42e6e61` (the tag
v0.1.198, 2026-12-06). The research file has the facts in its section
"Changes up to `68e42e6e61` (v0.1.198)". Each line of the reference here
is at `68e42e6e61`. The range `26a102f16..2bd09a761d` is not read for
this file. The proposals have the prefix ZD of worktree
`update-link-apps-198`. The main session gives the P-numbers.

- **P1648 (plan, the step of P131, with P131). The repeat key
  of a call never comes from a display text.**
  - Kind: better than the reference, a judgment call.
  - **Problem in the reference:** the repeat chip of the loop guard keyed
    a permission request by its tool and its summary. One ACP engine
    gives each MCP permission request the tool `other` and the summary
    `Run mcp_<name>`, with no arguments. So five different calls gave the
    row "Same call repeated 5× … it may be stuck". The fix drops such a
    request by a pattern on that text (`server/host/loop-guard.ts:121-125`,
    commit `7450bcd8f2`). An engine that titles its card in another way
    gives the false row again. The nearest release problem is "Sign-in to
    an engine, and engine CLIs that change" (v0.1.54 "recover after
    upgrading", v0.1.101 "failed on Codex 0.160"): the host depended on
    the shape of an engine's text. No release text names a
    false repeat row, so this is a judgment call.
  - What: the loop guard of P131 counts a call only from the tool start,
    with the tool name and the arguments. A driver counts a permission
    request only when its capability says that the request carries the
    arguments of the call.
  - Done when: a test with a fake driver sends ten permission requests
    with one summary and ten different arguments, and the guard gives no
    row.
  - Source: `server/host/loop-guard.ts:120-130`;
    `server/host/loop-guard.test.ts:155-166`.

### Notes from v0.1.198 for proposals that exist

- **P131 (one loop guard, chosen by a capability).** The reference now
  gates a part of its loop guard by the display text of one engine, not
  by a capability (`server/host/loop-guard.ts:121-125`). This supports
  P131. P1648 adds the capability "the permission request
  carries the arguments". The source lines of P131 moved by 4 from line
  122 on: `:131-141` is now `:135-145`. `:44`, `:46` and `:61-62` did
  not move.
- **P133 (a time limit for a whole turn).** One more wait has no time
  limit of its own. A turn on any driver passes the engine gate before
  the engine starts, and waits while the updater switches in a new copy
  of that engine (`server/engine-gate.ts:41-51`,
  `server/harness/registry.ts:261`). The updater shuts the gate only for
  the file moves of the switch, and gives up a shut after 60 s when
  starts are still in flight (`server/engine-gate.ts:21`, `:52-61`;
  `server/engine-updates.ts:248-256`). So the wait is short in practice.
  Nobody measured it.
- **P129 (a typed reason for a turn that stops at a limit).** The
  reference has one more refusal of a turn with a code: during a restart
  hold, a turn gets status 409, the code `restarting` and an English text
  (`server/restart-hold.ts:8`, `:79-81`; `server/index.ts:7435`). A
  typed refusal `Restarting { until }` fits next to `LimitReached`.

### New proposals of batch 23

Each line in this section is at `68e42e6e61`.

- **P1659 (plan, step 9 and the tool list of P130, with P1006). A driver
  states the byte budget of its tool list, and the runtime cuts the list
  by a typed priority.**
  - Kind: better than the reference, a judgment call.
  - **Problem in the reference:** one engine CLI leaves out the largest
    tools without a message when the tool definitions of a session pass
    a size (`server/tool-list-budget.ts:1-6`, CLI issue
    `google-antigravity/antigravity-cli#1530`). The budget is one constant
    for that engine, 55,000 bytes, and the driver of that engine picks it
    (`server/tool-list-budget.ts:19`,
    `server/drivers/antigravity-acp.ts:783`). The drop points come from
    three CLI versions (`server/tool-list-budget.ts:4-5`). The tools that
    must stay are a list of names in the code (`:51-54`). Before
    `d127b14d0d` (v0.1.196), the CLI cut took those tools first, and a
    Chief lost `coordinate_bots`. The release problem: "The size of the
    tool list of one turn".
  - What: the `Driver` capabilities carry `tool_list_budget_bytes:
    Option<u32>`. The tool catalog marks each tool with a priority:
    `Core` (never left out), `Own` or `Relayed`. When the list is over the
    budget, the runtime shortens descriptions first. Then it leaves out
    the largest `Relayed` tools, then the largest `Own` tools. It never
    leaves out a `Core` tool. The turn record lists the tools it left out.
  - Done when: a test with a fake driver that states a budget of 10,000
    bytes and a catalog of 40,000 bytes gets a list under 10,000 bytes. The
    list keeps each `Core` tool, and the turn record names each tool that
    was left out.
  - Source: `server/tool-list-budget.ts:19`, `:24`, `:51-54`, `:239-257`;
    `server/drivers/session-tool-budget.ts:90-95`;
    `server/drivers/own-mcp-session-budget.ts:90-93`.
  - Related: P1654 in docs/plan/chat-driver-tool-calls.md, P846 and P1492
    in docs/plan/agent-tools.md, P763 in docs/plan/custom-mcp-servers.md,
    P597 in docs/plan/engine-turn-lifecycle.md. P1659 leaves out the
    largest tools by a priority, but P1654 and P846 keep each tool
    reachable. So merge P1659 into P1654 as its `Bytes` value, and keep the
    priority order for the tools that P1654 lists first.

## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The lead gives the new proposal its P-number.

- **P1761 (plan, step of the chat driver, `bot-engine` and `bot-core`).
  A stop on a failed tool call reports one typed outcome, and its text
  comes from that outcome.**
  - **Problem in the reference:** a judgment call. The driver keeps two
    flags. `repliedBeforeFailure` is true for any failed call after a
    reply in the same message, a broken call included
    (`server/drivers/openai-chat.ts:793`). It changes the stop text to
    "The reply was already delivered"
    (`server/drivers/tool-failure.ts:28`). `refusedAfterReply` decides the
    run (`openai-chat.ts:893`, `server/routines.ts:1293-1294`). The
    protocol calls a failed run with `partial` and output "partly done"
    (`packages/phone-protocol/src/routines.ts:262-264`). So a failed run
    and a completed run can both read as partly done. Only `status`
    tells them apart.
  - What: when a turn stops on a failed tool call, the driver returns
    `ToolStop { reply: ReplyPlace, failures: Vec<ToolFailure> }`.
    `ReplyPlace` is `None`, `Earlier` or `SameMessage`. Each
    `ToolFailure` has a cause: `Broke`, `FloorBlocked`, `PersonDenied` or
    `CardExpired`. The runtime decides from this value whether a routine
    run completes partly done. The stop text is built from the same value,
    so the text and the run outcome always agree. A failed run and a
    completed run have different names.
  - Follows the reference: a person's "Deny" on a card counts as a
    refusal, like a safety-floor block (`openai-chat.ts:849`). A card that
    times out, or that closes with the turn, does not count
    (`server/drivers/chat-tool-approval.ts:40-67`). Only a reply in the
    same message as the refused call counts (`openai-chat.ts:780-782`).
  - Done when: a fake-driver test covers the four causes with each
    `ReplyPlace`. It checks that the run completes partly done only for
    `SameMessage` with only `FloorBlocked` or `PersonDenied`, and that the
    stop text names the outcome.
  - Importance: low. It changes the words of an error line and the
    outcome of a routine run in a rare case.
