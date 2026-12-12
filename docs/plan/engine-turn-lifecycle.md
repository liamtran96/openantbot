# Plan: Engine turn lifecycle

The proposals from the research file
[`../research/features/engine-turn-lifecycle.md`](../research/features/engine-turn-lifecycle.md)
(batch 11, reference commit `42f86aefd`, tag v0.1.184; updated on
2026-11-28 to commit `e1cc6a290`, after the tag v0.1.186, and on
2026-11-29 to commit `238f2c67e`, the version commit of v0.1.187, and on
2026-12-02 to commit `54a74441f`, the tag v0.1.190, and on 2026-12-03 to
commit `eb9059671`, the tag v0.1.193, and on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195). The steps, the pull
requests and the order are in [`README.md`](README.md). The author decides
each proposal. Then it becomes a decision, a pull request or a choice, and its
text leaves this file. A path that starts with `crates/`, `docs/plan/`,
`docs/research/`, `docs/decisions.md` or `docs/comparison.md` is ours. All
other paths are in the reference project.

- **Steps:** 5 (the chat driver), 9 (the ACP core and the warm engines), 12
  (our MCP tools) and 13. The proposals for a Claude or Codex adapter are
  "later", because the plan has no step for those adapters. P589 and P590
  change D20, and P591 changes D22.
- **State:** all open. Decide P589 and P590 first: they change
  `bot-protocol` before step 5.
- **The main finding:** a steer is a message from the person that goes into
  the turn that runs. Each engine takes it in at a different point, and the
  server guesses that point. The v0.1.182 fix stopped a double send, but the
  guess stays (`server/host/person-first.ts:163-167`). A second gap: a Claude
  turn that streamed only reasoning can still be sent again. Only
  `text_delta` sets `sawStreamDelta` (`server/drivers/claude.ts:1391-1392`),
  and only a whole assistant frame sets `answered` (`:1424`).

## Proposals

- **P589 (decision, step 5, changes D20, new facts for P64). A read signal for a steer.**
  `Driver::steer` takes a `SteerId` that the runtime makes (D17). A new event
  `steer.read { steer_id }`, or a field of an existing event, says that a
  model call took the steer in. A capability `steer_read_signal` says if the
  driver sends that event. The chat driver of step 5 knows the exact point:
  the top of a round (`server/drivers/openai-chat.ts:623-629`). The runtime
  puts a stopped steer back in the queue only when the driver has the signal
  and the event did not come. With no signal, it never puts the steer back
  (the v0.1.182 rule).
  - **Problem in the reference:** a steered message ran two times. The
    server guessed when the engine read the message, and it put words back
    in the queue that the engine already had (v0.1.182, "a steered message
    is no longer sent twice", `server/host/person-first.ts:165-167`, commit
    `1128b084f`, merged as `a28d29d3d`). The guess stays: the server marks a
    steer "read" when any tool call completes. The Claude driver gets the
    exact signal from the CLI echo (`--replay-user-messages`, CLI 2.1.282,
    `server/drivers/claude-cli-version.ts:26-29`), but it only deletes a
    uuid (`server/drivers/claude.ts:1451-1455`). The release problem: "The
    same work done or delivered two times, or lost" (v0.1.150, v0.1.182).
  - The test of the reference fix: `server/host/person-first.test.ts:81`.
- **P590 (decision, step 5, changes D20, new facts for P34 and P64).
  Unread steers come back at the
  end of the turn.** `turn.completed` carries the ids of the steers that the
  driver did not add to the model input. The runtime puts them back at the
  front of the queue, in the same transaction as the end of the turn
  (`AGENTS.md`). This also gives one answer for a late `steered` on the two
  paths. The reference answers 409 and stores nothing on the arrival path
  (`server/index.ts:7186-7191`). It puts the words back in the queue on the
  queue steer route (`server/routes/bot-messages.ts:431-434`, `:466-468`).
  - **Problem in the reference:** after the v0.1.182 fix, a steered message
    can be lost. The first tool result of a batch marks it read
    (`server/host/person-first.ts:163-167`). The chat driver reads it only
    after the whole batch (`server/drivers/openai-chat.ts:623-629`, tool
    loop `:798-880`). A stop on the second call drops the steer, and the
    person gets only a notice (`:899`). Inferred, not tested. A steer that
    comes between `abort()` and `finally` is also never read (`:887`,
    `:966`). The release problem: "The same work done or delivered two
    times, or lost" (v0.1.182).
- **P591 (plan, step 5, `bot-engine::chat`, brings the `Capabilities`
  struct of D22 and P57). The chat driver takes a steer between rounds.**
  Follows the reference.
  - `steer` parks the text in `asides` and returns `Steered`. It returns
    `Refused` when no turn runs or `ending` is set
    (`server/drivers/openai-chat.ts:202-205`, `:964-969`).
  - At the top of each round, the driver adds all parked steers as one user
    message, joined with a blank line. It never adds them inside a tool
    batch (`:622-629`).
  - When the model gives its final answer while steers wait, the driver
    keeps the answer and runs one more round (`:778-781`, commit
    `86f082c93`, test `server/drivers/openai-chat.test.ts:584`).
  - This works with no tools: the end of each completion is a round
    boundary.
  - `queueing` is then the first flag that a step reads
    (`server/index.ts:7166`, `server/drivers/openai-chat.ts:952`). D22 says
    that the `Capabilities` struct comes with that step.
- **P592 (choice, step 5, `bot-engine::chat`). A round budget for
  steers.** Keep a budget of rounds. At the last round of the budget, set
  `ending`, as commit `dad54b565` did. Then a late steer is refused and goes
  to the queue.
  - **Problem in the reference:** commit `d6788b49c` ("Remove the 64-step
    cap from chat-engine turns") removed the round cap. Repeated steers can
    make one turn longer, up to 200 tool calls
    (`server/drivers/openai-chat.ts:145`, `:791`). Inferred, not tested.
  - Judgment call: no release names this.
  - Options:
    - a. Follow the reference: no round cap, only the cap of 200 tool
      calls.
    - b. A round budget that sets `ending` at its last round.
- **P593 (decision, steps 5 and 9, `bot-core` and `bot-engine`, new facts
  for P250 and P461). The
  runtime decides the rebuild, and native replay is a capability flag.**
  The decision itself follows the reference:
  - The runtime sends `session_reset`, `resume_cursor` (only on a resume),
    `recovery_text` (only with a cursor) and `transcript`
    (`server/resume-plan.ts:18-37`, `server/turn-context.ts:61-81`,
    `server/index.ts:7735-7746`, `:8315-8317`).
  - It builds the recovery text from stored rows. Tool lines go only to the
    inline rebuild, never to `transcript`
    (`server/context-rebuild.ts:184-190`, `server/index.ts:7697`,
    `:7720-7740`).
  - `rewound` clears only after a dispatch that worked
    (`server/index.ts:8352`).
  - The chat driver keeps no session and builds each request from
    `transcript` (`server/drivers/openai-chat.ts:479-509`, `:608`).
  - Rule conflict: the reference keys native replay on the driver kind
    (`server/runtime/capabilities.ts:12-53`). `AGENTS.md` says that engine
    behaviour is gated by capability flags, never by a driver's name. We
    make it a capability flag.
  - Judgment call: no release problem. This is our rule.
  - **Note at `54a74441f` (v0.1.190): the line "The chat driver keeps no
    session" is now incomplete.** The chat driver of the reference still
    reads no cursor, but it keeps in memory what each of its turns sent
    (tool calls, tool results, the reply). It sends that again after the
    stored user message, for the same model only
    (`server/drivers/openai-chat-replay.ts:61-69`, `:78-112`;
    `server/drivers/openai-chat.ts:437-452`, `:850`; commits `05f3a389a`,
    `76bc99a4c`). The transcript of such an engine also cuts at fixed
    points (`server/context-rebuild.ts:180-198`,
    `server/host/resume-check.ts:41-44`). See P1210 and P1212. The
    cited openai-chat lines `:479-509` and `:608` are `:437-452` and
    `:549` at `54a74441f`.
- **P594 (plan, step 9, `bot-core`). One notice for each rebuilt session,
  on every driver.** The runtime shows one notice when `session.started`
  has `rebuilt`. Then no driver can forget it.
  - **Problem in the reference:** the ACP core sets `rebuilt: true` and
    shows no notice (`server/drivers/acp/core.ts:1195`). Only `claude.ts`
    and `codex.ts` import `rebuiltSessionNotice`. They tell the person that
    earlier tool results did not carry over
    (`server/drivers/claude.ts:1376-1377`,
    `server/drivers/codex.ts:1330-1331`, text at
    `server/resume-recovery.ts:44-46`). After an ACP rebuild, the person is
    not told.
  - Judgment call: no release names this.
  - At `e1cc6a290` the problem stays: the ACP core still sets
    `rebuilt: true` with no notice (`server/drivers/acp/core.ts:1195`).
    Codex now has two notices: `instructionsOverflowNotice` for the
    instruction overflow rebuild and `rebuiltSessionNotice` for the others
    (`server/drivers/codex.ts:1331`, `server/resume-recovery.ts:44-50`).
    Two ACP failures now tell the person in their failure text that the next
    message starts a fresh session: an image refusal by a text-only model
    (`src/locales/en.json:10222`) and an Antigravity session that is broken
    (`server/drivers/antigravity-turn-outcome.ts:174-176`, commit
    `f44b41d31`, after the tag). The rebuilt turn itself still has no notice.
  - At `54a74441f` (v0.1.190) the problem stays for ACP. Codex now has
    three notices, chosen in one function: busy, overflow, then the plain
    one (`server/resume-recovery.ts:48-61`, `server/drivers/codex.ts:1327`,
    commit `9a8edf9b2`). `codex.ts` no longer imports
    `rebuiltSessionNotice` (commit `ae5fa1ba7`). See P1208.
- **P595 (plan, step 9, `bot-engine::acp`). One `SteerStrategy` enum.**
  Follows the reference.
  - The variants are `None`, `Command { name }`, `Request { method }` and
    `Prompt { enabled, folded }` (`server/drivers/acp/steer.ts:1-190`).
  - A request has 15 s (`server/drivers/acp/core.ts:280`). A prompt uses
    the idle limit of the turn (`:1028-1034`).
  - Command and request send one steer at a time
    (`server/drivers/acp/steer.ts:66-68`, `:101-134`).
  - The turn waits for its steer prompts before it ends. A failed steer
    prompt fails the turn (`server/drivers/acp/core.ts:1298-1306`).
  - A folded reply does not decide the stop reason
    (`server/drivers/acp/steer.ts:166-169`,
    `server/drivers/acp/core.ts:1313-1324`).
- **P596 (plan, step 9, `bot-engine`). Warm engines are capability flags,
  and the pool key holds the MCP list.** Follows the reference in its
  behaviour.
  - The flags: `warm_process` and `restart_on_mcp_change` now. Later
    `fork_session`, `prestart` and `defers_tools`. The reference asks only
    if `adapter.cacheKeepWarm` and `.compact` exist (`server/index.ts:5161`,
    `server/host/warm-summary-host.ts:178`).
  - The chat driver of step 5 sets none of them: "A metered API key's main
    cache lives five minutes by default" (`server/cache-keepwarm.ts:6-7`).
  - The ACP pool uses a process again only on an equal key of MCP servers,
    tool scope and system hash (`server/drivers/acp/core.ts:945-954`). The
    key holds the bearer tokens, so a stable bearer (P599) keeps the process
    warm.
  - A changed key closes the old process first. The log gives only the
    names of the changed fields
    (`server/drivers/claude-spawn-contract.ts:4-35`,
    `server/drivers/codex-warm.ts:215-235`).
  - A kept process is never given to another conversation
    (`server/drivers/codex-warm.ts:266`).
  - At `e1cc6a290` an equal key is not enough for the Claude driver: it
    also closes a process after a turn when a configured MCP server did not
    connect at the start (`server/drivers/claude.ts:1293`, `:1375`, commit
    `3ce9cc7bf`, after the tag v0.1.186). P779 takes this rule.
  - At `54a74441f` (v0.1.190) Antigravity sets `restartOnMcpChange`,
    because its live process keeps the MCP bearer that it opened first
    (`server/drivers/antigravity.ts:202-204`, commit `be32e53f6`). The
    computer gets a new bearer each turn (`server/index.ts:1676`), so an
    Antigravity bot with a computer can start a new process each turn, with
    an expensive cold start (`antigravity.ts:205-206`). Inferred, not run.
    This supports P599: a bearer that stays the same keeps the process.
- **P597 (plan, step 9, `bot-engine::acp`). The MCP transport and the byte
  budget come from capability flags and the `initialize` answer, not from
  an agent name.** The behaviour follows the reference.
  - The reference picks the byte budget by the agent name in `initialize`
    (`server/drivers/own-mcp-session-budget.test.ts:174-180`).
  - It picks the schema profile of the built-in servers by driver kind
    (`server/drivers/turn-mcp.ts:119`).
  - The URL or stdio choice for our own servers already uses driver flags
    and the `initialize` answer (`server/drivers/own-mcp-http.ts:66-88`,
    `server/drivers/acp/core.ts:1133`, `:1176`). We make all of it flags of
    the adapter.
  - Rule conflict: `AGENTS.md` says that engine behaviour is gated by
    capability flags, never by a driver's name.
  - Judgment call: no release problem. This is our rule.
- **P598 (plan, steps 9 and 12, `bot-engine`). A notice when the tools are
  over the byte budget.** Send a notice to the person and to the bot. The
  notice names the servers that were cut.
  - **Problem in the reference:** over the budget, the reference writes
    only a log line. Then the CLI drops the largest tools, and nobody is
    told (`server/drivers/session-tool-budget.ts:90-92`). A server that is
    not relayed is not fitted (`:93`). The first session guesses the list
    of a relayed server (`:3-5`, `:79-84`). The release problem: "The size
    of the tool list of one turn" (v0.1.120, "41 of its 49 tools were being
    skipped", v0.1.182 commit `09a4d73cb`, v0.1.184 commit `b2e662007`).
  - At `54a74441f` (v0.1.190) the gap stays. The reference added a
    "[Tools left out]" note and a rule that keeps the coordination tools
    (#7853, commits `63292208c`, `a7adf58a4`), then reverted all of it in
    the same release, because its tests failed in CI (`5e834000d`). The
    Local VM and VPS computer bridges are now sized as relayed servers
    (`server/drivers/session-tool-budget.ts:24`, commit `3fa9bc914`).
- **P599 (plan, steps 12 and 13, `bot-core`). One bearer for each thread,
  one record for each turn.** Follows the reference. This is how a warm ACP
  session keeps its MCP servers across turns.
  - The bearer stays the same while the bot, the thread, the grants and the
    approval stay the same (`server/index.ts:1655-1660`, `:1673`).
  - The server accepts the bearer only while a turn of the thread runs. It
    reads the facts of the turn from the record on each call (`:1651-1653`,
    `:1669-1672`).
  - A new turn, the end of a turn, the end of a thread and shutdown revoke
    the record (`:1644-1649`, `:1719-1722`, `:1724-1732`, `:1740-1745`). An
    orphan record expires after 30 days (`:1610`).
  - A computer gets a new bearer each turn (`:1672-1673`).
  - A revoked bearer gets 401, and the proxy makes it a tool error
    (`server/harness-mcp-proxy.test.ts:73-112`).
  - The document of the reference:
    `docs/verification/claude-tool-lifecycle.md:49-65`.
- **P600 (plan, step 12, `bot-engine::chat`, with P33). The chat driver
  mounts its MCP servers for each turn.** Follows the reference, and keeps
  the v0.1.153 fix ("A turn carries on when one optional MCP server dies",
  commit `84450939f`).
  - The driver mounts the servers at the start of the turn and closes them
    in its `finally` (`server/drivers/openai-chat.ts:613`, `:891`).
  - Only our `agents` server (and a Local VM) is required. When another
    server fails, the driver leaves it out and tells the model
    (`server/drivers/chat-mcp-tools.ts:561-566`).
  - The start limits: 8 s, 30 s on a Cloud, and 20 s for a built-in server
    on Windows or for `agents`. At most 32 servers (`:77-99`, `:593`).
  - The close limit: 5 s, or 15 s on Windows (`:211-221`). A close that the
    driver cannot confirm fails the turn
    (`server/drivers/openai-chat.ts:892-897`).
  - **Note at `54a74441f` (v0.1.190): the start limits are incomplete.** A
    configured server that joins in the background and starts through a
    package runner (`uvx`, `npx` and others) gets 120 s, the time of its
    start check (`server/mcp-start-time.ts:3-8`,
    `server/drivers/chat-mcp-tools.ts:826-829`, commit `d92aa550c`). The
    first request also waits for more servers (P1213). The cited lines
    `:77-99`, `:593` and `openai-chat.ts:892-897` are `:80-103`, `:599` and
    `:842-847` at `54a74441f`.
- **P601 (plan, later, the Claude adapter). A CLI version is `Known` or
  `Unknown`.** Pass a flag only on a `Known` version at or above its floor.
  Give a typed refusal when isolation needs a version that is `Unknown` or
  too old, with the text of the update card
  (`server/drivers/claude-cli-version.ts:40-58`).
  - **Problem in the reference:** an unknown Claude CLI version counts as a
    version that supports every flag
    (`server/drivers/claude-cli-version.ts:36-38`). So an old CLI can get a
    flag that it does not know: "an unknown flag is a hard argument error"
    (`:5`). Or a CLI below 1.0.122 runs with no `--setting-sources`, and
    "bots still see this machine's own Claude Code setup" (`:48`). The
    reference refuses only a tool scope on an unknown version
    (`server/drivers/claude.ts:919-921`). The release problems: "Sign-in to
    an engine, and engine CLIs that change" (v0.1.101, v0.1.177, v0.1.178)
    and "The person's own engine config reaches the bots" (v0.1.104).
  - At `e1cc6a290` the reference separates an unknown version in one place:
    the rebuild for a stale system prompt does not trust an unknown or
    unparsed version (`knowsRecordedPrompt`, `server/drivers/claude.ts:931`,
    commit `642968816`, v0.1.186). A flag still passes on an unknown version
    (`server/drivers/claude-cli-version.ts:36-38`, and `claude.ts:932` gives
    `--system-prompt-snapshot off` to it). So the problem stays.
  - The ACP core probes the version of a CLI
    (`server/drivers/acp/core.ts:104`). Nobody read if it gates flags on a
    version floor, so this proposal stays "later".
- **P602 (plan, later, the Claude adapter). A turn is accepted at any
  model activity.** The state of the turn is `Launched`, `Accepted` or
  `Answered`. The first stream event of any kind moves it to `Accepted`.
  Only a `Launched` turn may be sent again.
  - **Problem in the reference:** only `text_delta` sets `sawStreamDelta`
    (`server/drivers/claude.ts:1391-1392`). Only a whole assistant frame
    sets `answered` (`:1424`). So a turn that streamed only reasoning and
    then exited with a transient error is sent again
    (`server/drivers/retry.ts:222-226`). The person pays for its reasoning
    two times. The release problem: "The same work done or delivered two
    times, or lost" (v0.1.150, "A Claude turn is never sent twice", commit
    `812c99063`).
- **P603 (decision, later, the Claude adapter). No environment variable
  that gives the bots the person's setup.** If we need such a choice, it is
  a setting of each bot, off by default. The exact form is a judgment call.
  The tool search switch is our own setting.
  - **Problem in the reference:** one variable of the server process,
    `OMB_CLAUDE_INHERIT_USER_CONFIG=1`, makes every Claude bot load the MCP
    servers, skills, hooks and `CLAUDE.md` of the person
    (`server/drivers/claude.ts:141-156`, `:916`). The tool search setting
    reads `~/.claude/settings.json` also when the turn uses project
    settings only (`server/drivers/claude-tool-search.ts:102-104`, `:113`).
    The release problem: "The person's own engine config reaches the bots"
    (v0.1.104, v0.1.170, v0.1.175).
- **P604 (plan, later, the Claude adapter). The `env` of the settings file
  of a bot cannot set account keys.** Remove each account key name and
  `CLAUDE_CONFIG_DIR` from that `env`.
  - **Problem in the reference:** the only filter on the `env` of a bot's
    own `.claude/settings.json` is "a name that the launch env does not
    have" (`server/drivers/claude-bot-settings.ts:82`). The launch env has
    no `ANTHROPIC_API_KEY` (`server/drivers/claude.ts:133-135`). For a named
    account or an endpoint, it has no account keys (`:122-129`). So a bot
    that can write its folder can set `ANTHROPIC_API_KEY` or
    `ANTHROPIC_BASE_URL`. Inferred, not checked with the real CLI. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.181).
- **P605 (choice, step 9 if the steering engine is the adapter of step 9,
  else later). The steering engine writes only an engine home that we
  own.** **In force again since v0.1.196.** Commit `9364a21d41` brought
  the driver back with the same code, so the problem below is true again
  at `68e42e6e61`. The lines at `68e42e6e61`: the write at
  `server/drivers/acp/grok.ts:393-419`, its call at `:643`, the engine
  home at `:34-36`, the check at `:377-385`, and the static `queueing` at
  `server/drivers/acp/capabilities.ts:20`. The old status follows.
  **Overtaken by v0.1.195.** Commit `08555d2757` (v0.1.194) removed
  `server/drivers/acp/grok.ts`. The SDK coding engine that replaced it
  steers with a second prompt and a `folded` test on the reply, and writes
  no config file for it (`server/drivers/grok-build/driver.ts:137-141` at
  `26a102f16`). The text below stays as the record. Write the follow-up setting only into an engine home that we own,
  with the atomic write of step 6. Report the steer capability after the
  driver reads that config. Then a "queue" setting queues the message at
  once.
  - **Problem in the reference:** before each turn of a signed-in account,
    the driver writes `follow_up_behavior = "steer"` into the `config.toml`
    of the engine (`server/drivers/acp/grok.ts:388-414`, `:636`). With no
    instance home, that file can be the person's own file (`:33-35`). Not
    verified. Its capability `queueing` is static
    (`server/drivers/acp/capabilities.ts:20`). But the steer works only
    when that file says "steer" (`server/drivers/acp/grok.ts:372-380`). The
    e2e test uses this case as "an engine without live steering"
    (`server/steer-e2e.test.ts:123`, `:614`).
  - Judgment call: no release names this.
  - Options:
    - a. Follow the reference.
    - b. Write only a home that we own, and report the capability from the
      config.
- **P606 (choice, later, the Codex adapter). Free the launch slot after
  the handshake, not after the MCP wait.**
  - **Problem in the reference:** the slot stays held while one slow MCP
    server starts (up to 30 s). So it delays every other Codex launch
    (`server/drivers/codex.ts:549`, `:1351-1363` (`:1347-1359` at
    `54a74441f`), `server/drivers/codex-mcp-startup.ts:4-5`). The release problem: "One
    slow or stuck part blocks all the others" (v0.1.114, v0.1.153,
    v0.1.177, v0.1.178).
  - The cost: the cap on launches at the same time no longer covers the MCP
    start.
  - Options:
    - a. Follow the reference: hold the slot until the MCP servers settle.
    - b. Free the slot after the handshake.
- **P607 (plan, step 12). Keep the learned tool count.** Store the count
  with the engine and the model.
  - **Problem in the reference:** the learned count is in memory only
    (`server/tool-count-limit.ts:82-90`). After a restart, the first turn
    with too many tools fails one more time (`:100-115`).
  - Judgment call: no release names this.
- **P608 (plan, later, the Claude adapter). An unread steer after the
  grace closes the session.** When the grace ends with a steer that has no
  echo, send the steer back as unread (P590) and close the session.
  - **Problem in the reference:** a steer can have a continuation that
    starts more than 2 s after the held result. That continuation runs in
    the warm process after `turn.completed`, with the old turn id
    (`server/drivers/claude.ts:1301`, `:1536-1546`, grace at `:309-311`).
    Inferred, not tested. The release problem: "The same work done or
    delivered two times, or lost" (v0.1.182).

### New proposals from the update to `e1cc6a290` (v0.1.186)

The main session gives these proposals their P-numbers.

- **P778 (plan, later, the Claude adapter, and each adapter that cannot
  refresh the system prompt of a resumed session). The store keeps the
  hash of the system prompt that each native session holds.** The adapter
  writes the hash in the row of the native session when the engine
  confirms the session (the `init` of the CLI), in the same transaction as
  the event (`AGENTS.md`). Before a resume, the runtime compares that hash
  with the hash of the prompt of now. When they are different and the
  adapter cannot refresh the prompt, the runtime rebuilds from the stored
  recovery text in a new session. A version that is `Unknown` (P601) counts
  as "cannot refresh". A capability flag gives "can refresh", never a
  driver name.
  - **Problem in the reference:** the record of the prompt is a map in
    memory (`server/drivers/claude.ts:747`). After a server restart the map
    is empty, so an older Claude CLI resumes a session with the old
    instructions again (`:941-942`). That is the problem that v0.1.186
    repaired: "An older Claude CLI starts a fresh session when the bot's
    instructions change." (commits `5638d70a4`, `642968816`, `af534cdca`).
    Inferred from the code. No test covers the restart. The release
    problems: "Sign-in to an engine, and engine CLIs that change"
    (v0.1.186) and "State lost at a restart or a crash" (v0.1.165).
- **P779 (plan, step 9, `bot-engine`, with P596). A warm process is not
  kept after a start where a configured MCP server failed.** Follows the
  reference. An adapter with the capability flag `mcp_connects_at_start`
  marks its session as not keepable when the session-start event names a
  failed configured server. The runtime closes the process after the turn.
  The next turn starts a new process and resumes the native session, so
  the server connects again (`server/drivers/claude.ts:1293`, `:1375`,
  commit `3ce9cc7bf`, issue #4386, after the tag v0.1.186; test
  `server/drivers/claude.test.ts:3848`). Codex already does this: a failed
  server stops the keep (`server/drivers/codex.ts:679`).
  - The reference fixed this problem after the tag: the tools of a failed
    server did not come back in a warm process until an app restart, a
    server edit or a model change. The release problem: "One slow or stuck
    part blocks all the others" (v0.1.153, "A turn carries on when one
    optional MCP server dies").
  - A risk to decide: a server that fails at each start makes each turn
    start a new process, until the start check leaves the server out of
    turns (`server/mcp-health.ts:142-145`). Inferred, not tested. Options:
    - a. Follow the reference: no limit of its own.
    - b. Close the process at most one time for each failed server and
      each start key, and then keep the process with a notice (P598).
- **P780 (plan, step 9, `bot-engine::acp`, with P461 and P594). A set of
  native sessions that are never loaded again.** Follows the reference. The
  ACP adapter keeps the ids of native sessions that a typed failure marks as
  broken. The next turn does not load such a session and rebuilds from the
  recovery text (`server/drivers/acp/core.ts:1127`, `:1353`, `:1387`). The
  typed failures in the reference at `e1cc6a290`:
  - Antigravity: a lost thinking signature, and since `f44b41d31` (after
    the tag v0.1.186) a media part that Google cannot decode
    (`server/drivers/antigravity-turn-outcome.ts:48`, `:192`).
  - Any ACP engine: an image refusal by a text-only model (`image_content`,
    `server/drivers/engine-errors.ts:40`, `:102`, commit `e60bfef8a`,
    v0.1.186).
  - Our port takes the failure kind from a `DriverError` variant, not from
    the words of the error, where the engine gives a structured error. The
    reference finds all three by words. That part is a judgment call: no
    release problem names it.

## New facts for open proposals

- **P34** (`queue-and-steer.md`) and **P64** (`driver-contract.md`):
  - The cause of the double send of v0.1.182 and its fix
    (`server/host/person-first.ts:165-167`, commit `1128b084f`).
  - The queue steer route can still run steered words again
    (`server/routes/bot-messages.ts:431-434`, `:466-468`). The arrival path
    answers 409 (`server/index.ts:7186-7191`). Inferred.
  - The loss after the first tool of a batch
    (`server/host/person-first.ts:163-167`,
    `server/drivers/openai-chat.ts:623-629`). Inferred.
  - "Steered" has a different meaning for each engine: a stdin write
    (`server/drivers/claude.ts:1752`), an RPC answer
    (`server/drivers/codex.ts:710-715`), a parked text
    (`server/drivers/openai-chat.ts:967-968`), a sent prompt
    (`server/drivers/acp/steer.ts:150-155`).
- **P57** (`driver-contract.md`): the `queueing` flag of the chat driver is
  the first flag that a step reads (P591).
- **P60** and **P63** (`driver-contract.md`, `acp-core.md`):
  - The full protocol of the fake Claude CLI
    (`server/testing/fake-claude-cli.ts:597-1450`) and of the fake Codex
    app server (`server/testing/fake-codex-app-server.ts:594-1315`).
  - Each fake writes all of `process.env` to a file
    (`server/testing/fake-claude-cli.ts:475`, `:501`, `:568`, `:942`).
  - The fake Codex does not play an MCP server that stops during a turn, or
    a URL that answers 405. No test checks that a failed MCP server blocks
    the warm keep (`server/drivers/codex.test.ts:189`).
- **P65** (`engine-process-lifecycle.md`):
  - A Claude stop whose root process is alive waits for that root with no
    limit: "A live root keeps the verified-stop wait"
    (`server/drivers/claude.ts:756`, `:1580-1592`, test
    `server/drivers/claude.test.ts:3319`). Inferred for a root that never
    closes.
  - Codex completes the turn after 12 kill retries, one every 5 s
    (`server/drivers/codex-process.ts:80-87`,
    `server/drivers/codex.ts:681-685`).
  - The Claude auth-recovery hold has no timer
    (`server/drivers/claude-auth-recovery.ts:108`).
- **P73** (`engine-process-lifecycle.md`): a Codex question has no timer
  (`server/drivers/codex.ts:838`).
- **P250** (`context.md`): the driver name still gates the tool bridge
  (`server/agents-bridge-switch.ts:269`, `:280`). Native replay is a table
  by driver kind (`server/runtime/capabilities.ts:12-53`).
- **P251** (`context.md`):
  - An aborted keep-warm ping or warm summary books nothing, but its prompt
    was sent (`server/claude-keepwarm.ts:212-215`, `:237`,
    `server/cache-keepwarm.ts:122`, `server/warm-summary.ts:183`, `:201`).
  - The unit test hides this, because its fake ping ignores the abort
    (`server/cache-keepwarm.test.ts:152-153`).
  - Still open: a summary dropped as busy
    (`server/claude-warm-summary.ts:139`), and the whole total booked when
    no base matches (`server/claude-cost-history.ts:44`).
- **P254** (`context.md`): the warm summary run still has no time limit
  (`server/warm-summary.ts:143`).
- **P461** (`recovery-and-pausing.md`):
  - The ACP rebuild is always `before-accept`, and it fails with no
    recovery text (`server/drivers/acp/core.ts:1166-1181`).
  - In v0.1.186: Claude rebuilds when a CLI below 2.1.267 keeps an old
    system prompt (`server/drivers/claude.ts:941-950` at `e1cc6a290`,
    commits `5638d70a4`, `642968816`, `af534cdca`). It also rebuilds when
    the version does not parse, when the probe gave no version, or when the
    turn finds another copy of the CLI (`:909`, `:930-931`). The record of
    the prompt is in memory only (`:747`). See P778.
  - In v0.1.186: Codex moves a thread to a new session past 85,000
    characters of instruction blocks, only when the thread has recovery
    text (`server/drivers/codex-instructions.ts:39`, `:104-108`,
    `server/drivers/codex.ts:1322-1323` at `e1cc6a290`, commits
    `b683e4116`, `5b740a190`).
  - After the tag v0.1.186: an Antigravity session with a media part that
    Google cannot decode is marked broken, and the next turn rebuilds
    (`server/drivers/antigravity-turn-outcome.ts:48`, `:192`, commit
    `f44b41d31`).
- **P504** (`engines-and-accounts.md`): checked again at `42f86aefd`. Codex
  keeps the person's own home, and so reads `AGENTS.md`, in four cases
  (`server/drivers/codex-shared-home.ts:148-155`): no `auth.json`, a login
  in a keyring, a link that fails, or a home that it cannot make. Other
  parts of the person's Codex config reach own-login and plan bots. This is
  by design: `config.toml`, `developer_instructions` merged last
  (`server/drivers/codex-instructions.ts:63-77`), and the CLI `-c`
  overrides (`server/drivers/codex-process.ts:94-124`).
  - At `54a74441f` (v0.1.190) the four cases are the same
    (`codex-shared-home.ts:152`, `:155-163`). On Windows without Developer
    Mode the file link of `auth.json` always fails, so each own-login turn
    runs in the person's own home there. Commit `9a8edf9b2` said so in the
    chat, and `19250eabb` took that notice out again: only a server log line
    says it now (`:155-159`). This is a reason for the rule of P504 that a
    failed link never falls back to the person's home.
- **P19** and **P40** (`write-only-secrets.md`): the token of a custom
  Claude endpoint is clear text in `config.json`
  (`server/claude-endpoints.ts:2-3`, `:96-100`).
- **P197** (`agent-tools.md`): the deferred bytes of the agents tools for
  the default Chief changed from 1,331 to 1,360
  (`server/agents-claude-defer.test.ts:22-32`). A test keeps them within 2%,
  and the total under 8,000 bytes (`:60-73`).
- **Item 10 of section 8 of
  [`harness-upgrades.md`](../research/features/harness-upgrades.md)**: see
  P602.

## Notes

- `docs/verification/codex-instructions.md:26-28` of the reference is out of
  date. It says that a failed resume is not replayed. The code now rebuilds
  one time (`server/drivers/codex.ts:1280-1294`).
- The three commits `5638d70a4`, `b683e4116` and `5b740a190` were in no
  release tag on 2026-11-27. On 2026-11-28 all three are in v0.1.186
  (`70eb44c1a`), and their code is the same at `e1cc6a290`.

## Cited lines at `e1cc6a290`

The proposals above cite the reference at `42f86aefd`, unless a line gives
`e1cc6a290`. The code of these cites moved by `e1cc6a290`. The new lines
have the same code, unless the row says that the code changed. A script
compared each cited block at `42f86aefd` with the file at `e1cc6a290` and
found the one place where the same block is now. The cites that this table
does not name have the same lines at `e1cc6a290`, or their path was not
found at `42f86aefd`.

| Cite at `42f86aefd` | Line at `e1cc6a290` |
|---|---|
| `server/index.ts:7186-7191` | `:7198-7203` |
| `server/routes/bot-messages.ts:431-434` | `:458-461` |
| `server/index.ts:7166` | `:7178` |
| `server/index.ts:7735-7746` | `:7747-7758` |
| `server/index.ts:7697` | `:7709` |
| `server/index.ts:8352` | `:8364` |
| `server/drivers/claude.ts:1376-1377` | `:1376-1377` (the code of the line changed; the notice is at `:1377`) |
| `server/index.ts:5161` | `:5173` |
| `server/drivers/claude.ts:919-921` | `:918-920` |
| `server/drivers/claude.ts:1301` | `:1300` |
| `server/drivers/claude.ts:756` | `:755` |
| `server/drivers/claude.ts:939-951` | `:938-950` |

## New proposals from the update to `238f2c67e` (v0.1.187)

The research file has the changes in its section "Changes up to
`238f2c67e` (v0.1.187)". Each line of the reference here is at `238f2c67e`.
No commit of these proposals is in a release yet (v0.1.187 has no tag). The
main session gives these proposals their P-numbers.

- **P858 (plan, steps 5, 9 and 12, `bot-engine`). One mount order of MCP
  servers for every driver.** One function in `bot-engine` (for example
  `mcp::mount_order`) gives the order for each driver: `agents`, the other
  servers of our own (browser, data, email, device, computer), the
  person's own servers, then the connector aggregations (composio and our
  own apps). The order is data in that one place. The chat driver of step 5
  and the ACP driver of step 9 call it. A tool budget gives `agents` its
  whole list first and shares the rest in this order. A person's server
  with the name of a mounted built-in is refused when the person saves it,
  not skipped at turn time.
  - **Problem in the reference:** the model picks the tools of the
    connector aggregation for a call that the person's own server covers,
    and the aggregation takes the rest of the tool budget. The reference
    fixed this only for the ACP family and Muse Code
    (`server/drivers/turn-mcp.ts:43-58`, commit `eb4538713`, issue #4119).
    Claude still mounts composio first (`server/drivers/claude.ts:960`).
    The chat API driver pushes composio (`server/drivers/chat-mcp-tools.ts:584-585`)
    before the person's servers (`:604`). Pi puts composio first
    (`server/drivers/pi-mcp-servers.ts:16`). The effect on the tool choice
    of those three drivers is inferred from the commit text, not tested.
    The release problem: "The size of the tool list of one turn" (v0.1.101,
    v0.1.111, v0.1.120).
  - Options:
    - a. One order for all drivers (this proposal).
    - b. Follow the reference: the new order only in the ACP driver.
- **P859 (plan, step 5, `bot-engine::chat`, the MCP client of the chat
  driver). The cancel rules and the log of a failed start.** Follows the
  reference. The MCP client never sends `notifications/cancelled` for
  `initialize`, because MCP does not allow a cancel of `initialize`. It
  sends a cancel for any other request at its timeout, and for each
  pending request when the session closes. A budget of 0 fails at once. A
  failed start records its phase: the method, the request id, the two
  budgets, the state of the pipe write, whether a matching response came,
  the elapsed time and the cleanup result. The phase goes only to the log
  line that skips the server. The event to the person and the model keeps
  the short reason (`server/drivers/chat-mcp-tools.ts:206-219`,
  `:270-321`, `:690`; `server/mcp-http.ts:264`; commits `0888baa43`,
  `9f9a8cf95`, `891d7e383`).
  - A shutdown that cannot be confirmed is "uncertain" only when a
    `tools/call` was pending (`chat-mcp-tools.ts:209`). Our close returns a
    typed result with that fact.
- **P860 (plan, the context step that P247 adds after step 13 ("Gaps that have no step" of `docs/plan/README.md`), `bot-core`, with P593 and P594).
  A continuation after a compaction.** Follows the reference. When a
  compaction resets the context and the turn has no new message of the
  person (a check-back or a card continuation), the runtime ends the turn
  text with a fixed continuation line. An inline replay then has its own
  first line and its own last line (`server/turn-context.ts:39-42`,
  `:67-91`; `server/index.ts:7737`; commit `1eeba78a5`). The function that
  builds the text returns `replayed`, and the runtime uses that value, not
  a compare of two texts, to decide the replay images and the window of
  the session start (`server/index.ts:7752`, `:7757`).
  - The lines are constants and the history comes from the store, so the
    rule of `AGENTS.md` for the text of a delegated turn holds.
- **P861 (plan, with P601, which waits for a Claude adapter ("Gaps that have no step" of `docs/plan/README.md`)). An exit before the
  result is a typed value.** The adapter reports `ExitStatus::Code(i32)` or
  `ExitStatus::Signal(String)` in its typed error. The runtime decides a
  resend from that value and from the protocol state (nothing streamed,
  nothing answered), not from words.
  - **Problem in the reference:** a signal exit has a null code on macOS
    and Linux, so the rule "a signal kill (negative code) is never retried"
    does not apply to it (`server/drivers/retry.ts:190-196`). Its verdict
    comes from the stderr words in the message (`server/drivers/claude.ts:1608-1609`).
    A signal after a stderr line with "timed out" or "503" counts as
    transient. Inferred from the code. The test covers only a signal after
    streamed text (`server/drivers/claude.test.ts:4152`). This is a
    judgment call: no release problem names it.
  - At `54a74441f` (v0.1.190) the verdict still comes from words. Commit
    `09800c87c` masks each 400, 401, 402, 403, 404 or 422 in a text that has
    an explicit HTTP status, so "HTTP 429: retry after 400 seconds" is
    transient again (`server/drivers/retry.ts:110-118`, `:202`). Before, it
    was a terminal `invalid_request`. This is one more fix of a rule that
    reads text. The cited `retry.ts:190-196` is `:199-207` at `54a74441f`.
- **P862 (plan, step 12, `bot-engine`, the start of our MCP servers). The
  start time of a server is data of its kind.** Follows the reference. The
  `agents` server is required, so it gets at least 20 s to start, or the
  longer time of the other built-ins. Each other command server gets its
  own time (8 s on a desktop). A custom server cannot set its own time
  (`server/drivers/chat-mcp-tools.ts:83`, `:98-100`;
  `server/drivers/pi-mcp-servers.ts:49`; commits `696a3bfb6`, `87fdf2c5d`).
  The reference had this time for every engine but Pi until those commits.
  One function in our crate gives the time for every driver.

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". Each line of the reference here is at
`54a74441f`, the tag v0.1.190 (2026-12-01). The lead gives these proposals
their P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1210 (plan, step 5, `bot-engine::chat`, with P593). The chat
  driver keeps what it sent for each bot and thread, and sends a turn again
  as it sent it.** Follows the reference in its behaviour. After a turn
  that ended `ok`, the driver keeps the messages that the turn sent after
  the user message: tool calls, tool results and the final reply. The next
  request puts them back after the stored user message, when the model is
  the same and the stored replies are the same text. Another model gets the
  reply text only, never the reasoning. A screenshot of an earlier turn
  becomes a fixed line of text. The memory has a cap (the reference: 256
  conversations, 64 MiB) and is lost at a restart, which costs one cache
  miss (`server/drivers/openai-chat-replay.ts:7-21`, `:61-69`, `:74-112`;
  `server/drivers/openai-chat.ts:436`, `:850`; commits `05f3a389a`,
  `76bc99a4c`). The key is a type `ConversationKey { bot, thread }`, so no
  code can key the memory by the thread alone.
  - **Problem in the reference:** the key was the thread alone until
    `76bc99a4c` (2026-11-30), and "Thread ids may coincide across bots"
    (its commit text). So one bot could get, in its request, text that
    another bot sent. Inferred from the commit text, not tested. The fix is
    in v0.1.190. The release problem: 5, "A secret or an access right in
    the wrong place" (v0.1.181: "each bot reaches only its own AI
    account's sign-in").
    The whole-turn replay itself answers 13 (the prompt cache).
  - Source: research section "Changes up to `54a74441f`", item 1.
- **P1212 (plan, steps 5 and 13, `bot-core`, with P593). The
  transcript of an engine that sends the history in each request cuts at
  fixed points.** Follows the reference. The runtime starts the transcript
  at one of a fixed set of cut points, half the bounds apart, counted from
  the start of the conversation. Its byte budget is 2 bytes for each token
  of the context window, at least the default, with no limit on the number
  of messages (`server/context-rebuild.ts:180-198`, `:242`;
  `server/host/resume-check.ts:12`, `:41-44`; commit `05f3a389a`). So the
  start of each request stays the same while the conversation grows, and
  the prompt cache of the provider keeps working.
  - The release problem behind it: 13 ("Usage and cost numbers
    corrected"). The commit text: a local model "read the whole prompt
    again, minutes per step".
  - Source: research section "Changes up to `54a74441f`", item 2, and
    section 3.9 point 2.
- **P1213 (choice, step 12, `bot-engine::chat`, with P600 and P858).
  What the first request of a chat turn waits for.** The reference: a
  local model waits for every MCP server. Another model waits for the
  required servers and for the servers that the bot listed tools from in
  its last turn. The others join between rounds. A server that joins later
  and starts through a package runner gets 120 s, the time of its start
  check (`server/drivers/openai-chat.ts:557`, `:839`;
  `server/drivers/chat-mcp-tools.ts:117`, `:803-810`, `:826-829`;
  `server/mcp-start-time.ts:3-8`; commits `05f3a389a`, `d92aa550c`). The
  reason: a tool list that changes in a turn makes the model read the
  whole prompt again.
  - A risk: one slow server delays the first request of a local model, up
    to its start limit. The release problem: 16, "One slow or stuck part
    blocks all the others". Inferred, not run.
  - Options:
    - a. Follow the reference.
    - b. Follow the reference, and give the wait of a local model one limit
      for all servers together. A server that is late joins between
      rounds, with a notice.
  - Source: research section "Changes up to `54a74441f`", item 3, and
    section 3.7 (Chat API).
- **P1202 (plan, steps 5 and 9, `bot-engine`, with P602). A steer is
  refused until the engine accepted the prompt of the turn.** Follows the
  reference. Each driver keeps a typed state of the turn: `Launched`,
  `PromptAccepted`, then `Ended`. `Driver::steer` returns `Refused` in
  `Launched` and in `Ended`. Then the runtime keeps the words in the queue
  for the next turn. The chat driver of step 5 parks a steer only while a
  turn runs, so it is already in this state.
  - The release problem: 2, "The same work done or delivered two times, or
    lost" (v0.1.182 "a steered message is no longer sent twice", and this
    fix in v0.1.190), and 7. Before `54588180f` a steer that came to a new Pi process
    before its prompt "started its own run". Pi then refused the prompt,
    and the queued turn was lost (`server/drivers/pi.ts:442`, `:538`,
    `:872`).
  - Source: research section "Changes up to `54a74441f`", item 4, and
    section 3.8.
  - The same idea as P1203 in [`driver-contract.md`](driver-contract.md).
    The main session decides if they merge.
- **P1208 (plan, step 9, `bot-protocol` and `bot-core`, with P594 and
  P780). A rebuilt session carries its reason as a type.**
  `session.started` gets `rebuilt: Option<RebuildReason>`, with the
  variants `ThreadMissing`, `ThreadArchived`, `ProviderMismatch`,
  `HeldByOtherProcess`, `InstructionOverflow` and `Broken`. The runtime
  chooses the notice from the reason (P594). A driver maps an engine error
  to `HeldByOtherProcess` from a structured error where the engine has
  one, and from words only in one tested function where it has not.
  - **Problem in the reference:** the reason is lost before the runtime.
    `session.started` has only `rebuilt: true`, and each driver picks its
    own notice (`server/drivers/codex.ts:1326-1327`,
    `server/resume-recovery.ts:57-61`). The ACP core shows no notice at all
    (P594). A thread held by another process is found by a regular
    expression on the error text, on each route
    (`server/drivers/codex-errors.ts:17`, `:139-140`, commit `9a8edf9b2`,
    v0.1.190). The release problems: 7 ("Busy" and races: a second Codex
    process holds the thread; v0.1.180, v0.1.190) and 4 (codex-cli 0.167.0
    added the writer lock; v0.1.101 "failed on Codex 0.160", v0.1.190).
  - Source: research section "Changes up to `54a74441f`", item 6, and
    section 3.9 point 7.
  - The same idea as P1207 in [`driver-contract.md`](driver-contract.md).
    The main session decides if they merge.
- **P1219 (plan, later, the Codex adapter, with P601). A missing
  protocol method is a capability, found before the turn.** The adapter
  learns at `initialize`, from the version or from a list of methods,
  whether the engine has each method that it needs (for Codex,
  `thread/inject_items`). A turn that needs a missing method gets a typed
  refusal "the engine is too old" before any request.
  - **Problem in the reference:** the driver finds the missing method only
    when the call fails in the turn. It reads the error with a regular
    expression, and each Codex version with another wording needs a new
    branch: "method not found", "unknown method", and since `8f34cdf1a`
    "unknown variant `thread/inject_items`"
    (`server/drivers/codex-instructions.ts:123-124`, v0.1.190). The release
    problem: 4, "Sign-in to an engine, and engine CLIs that change"
    (v0.1.101 "failed on Codex 0.160", v0.1.190).
  - Source: research section "Changes up to `54a74441f`", item 8.
- **P1221 (choice, later, the Claude adapter). Keep-warm only where the
  cache life is known.** Keep-warm runs only when the adapter reports a
  cache life of one hour or more for the account, from the usage of the
  provider (cache writes with a one-hour life). A flag that the person sets
  is not enough.
  - The reference: since `d5d7a454f`, a custom Claude endpoint gets
    keep-warm pings when the person sets `cacheKeepWarm: true` and so
    vouches for "a verified one-hour cache". No code checks it. The only
    guard is the stop when a ping writes 10% or more of what it reads
    (`server/claude-endpoints.ts:68-83`, `server/index.ts:5172`,
    `server/cache-keepwarm.ts:59-62`).
  - A judgment call: no release names a cost from this. The risk is near
    13 ("Usage and cost numbers corrected"): a ping on a metered gateway
    costs money. The same field name `cacheKeepWarm` also names a
    workspace setting and a bot setting.
  - Options:
    - a. Follow the reference: the person opts in.
    - b. A measured cache life, as above.
  - Source: research section "Changes up to `54a74441f`", item 12.
- **P1217 (plan, step 10, `bot-engine`, with the approval proposals of
  `approval-levels.md`). The engine mode of an approval level depends on
  the sandbox of the host, in one pure function.** The function takes the
  level (including a custom profile) and the kind of host sandbox, and
  gives the engine settings. A test covers each pair.
  - **Problem in the reference:** Codex's own bubblewrap needs `mount()`,
    which the seccomp filter of the bot box refuses, so each shell command
    failed at Ask and Auto in a box (commit `512d24d38`). The fix covers
    only the named levels. A Custom profile goes through
    `customApprovalParams` with no box input
    (`server/drivers/codex.ts:1240`), so a Custom profile with a
    workspace-write sandbox can still fail in a box. Inferred, not run. The
    box state comes from a global read (`codexInSeccompBox`,
    `server/drivers/codex-mcp-mount.ts:44-47`, v0.1.190). The release
    problem: 9, "The approval model changed" (v0.1.177: clicks on a cloud
    computer follow the approval level; v0.1.190).
  - Source: research section "Changes up to `54a74441f`", item 9, and
    section 3.2 step 8.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line of the reference here is at
`eb9059671`, the tag v0.1.193. The lead gives these proposals their
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1333 (plan, the context step of P247, `bot-core`, with P593 and P860).
  What woke a turn is one enum, and the last header of a rebuilt text comes
  from it.** The runtime stores `TurnTrigger` with each turn: `Person`,
  `TeammateResult`, `CheckBack`, `CardContinuation`. A turn after a
  compaction is a separate flag. The function that builds the turn text
  takes the trigger. Only `Person` ends a rebuilt or replayed text with
  "[Now reply to the user's latest message:]". Each other trigger ends it
  with "[Current continuation:]". The delta of unseen messages uses the
  same choice.
  - Follows the reference in its behaviour: a turn that a teammate result
    woke is a continuation (`server/index.ts:7719`, `:7729-7734`;
    `server/turn-context.ts:50`, `:63`, `:92`;
    `server/delta-context.ts:129-133`; train Z1 `52e796a492`).
  - Better than the reference, a judgment call: the reference has two
    booleans, `continuation` and `continuingAfterFold`, and each text
    builder reads them in its own way (`turn-context.ts:63`, `:82`, `:92`;
    `delta-context.ts:131`). One enum makes each builder choose for each
    trigger. Before v0.1.193 the teammate case was missing, and a rebuilt
    turn told the engine to reply to a person who did not write. Inferred
    from the commit subjects. No row of section 5 names it.
  - The headers are constants and the history comes from the store, so the
    rule of `AGENTS.md` for the text of a delegated turn holds.
  - Importance: medium.
- **P1334 (plan, steps 9 and 12, `bot-engine` and `bot-core`, with P596 and
  P599). The MCP mounts of a bot do not depend on who caused the turn.**
  The mount set and the tool list of a server are the same on each turn of
  the bot. The server checks each call against the facts of its own turn.
  A test runs a person turn and then a teammate report on a warm engine and
  checks that the pool key did not change.
  - Follows the reference: the phone server is mounted whenever the bot
    could use the owner's phones, and its `tools/list` is the same on each
    turn (`server/host/phones.ts:138-145`; `server/phones/rpc.ts:24`,
    `:40-41`; `server/phones/host.ts:83-89`, `:126-129`; train Z1).
  - The reference fixed this problem in v0.1.193: a mount that changed
    between a turn of the person and a teammate report changed the Claude
    launch contract. The driver then started the engine again with
    `--resume` and wrote the whole conversation into the prompt cache again
    (the commit text). The release problem: 13 "Usage and cost numbers
    corrected" (v0.1.193). The same idea as P599 for the bearer.
  - Importance: medium.

## New facts from the update to `eb9059671` (v0.1.193)

- **P860:** a turn that a teammate result woke now also ends a rebuilt text
  with "[Current continuation:]" (`server/turn-context.ts:63`, `:92`). The
  cited `turn-context.ts:39-42`, `:67-91` are `:41-44`, `:73-99` at
  `eb9059671`. See P1333.
- **P860 and P593:** in a rebuilt context, the request line of a
  coordinated turn is now a teammate message marked "delivered earlier",
  with a JSON-encoded body (`server/index.ts:6928`, `:6933`, `:6943`;
  `server/peer-provenance.ts:179-183`). So the text of a teammate stays
  marked as data, not as an order of the person.
- **P602 and P861:** the lines after `server/drivers/retry.ts:54` moved 1
  down. The cited `:199-207` is `:200-208`, and `mayResendTurn` is
  `:233-237`. `a224fc748b` adds one more text rule: "reached your
  specified API usage limits" is `quota` (`retry.ts:55`). The verdict still
  comes from words.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.194, v0.1.195)". Each line of the reference here is at
`26a102f16`, the tag v0.1.195. The lead gives these proposals their
P-numbers. The problem numbers count the rows of section 5 of
[`../research/changelog.md`](../research/changelog.md) from 1, in the order
of its table.

- **P1395 (plan, steps 3 and 9, `bot-engine` and `bot-core`, with P65). A
  stop asks the engine first and closes it after a fixed time.**
  `Driver::interrupt` sends the engine's own stop request and returns. The
  runtime waits for the end of the turn for a fixed time, 10 s by default.
  When the time ends, the driver closes the process and the turn ends as
  `Interrupted`. A turn whose prompt did not reach the engine ends at once.
  - Follows the reference: Stop calls `query.interrupt()`, arms
    `INTERRUPT_SETTLE_MS = 10_000`, and closes the session when the timer
    fires (`server/drivers/claude.ts:296`, `:1561-1584`). A turn whose
    message did not go out settles at once (`:1570-1571`). The next turn
    waits for that settle, at most 10 s + 15 s (`:1586-1590`).
  - The release problem: 1, "A turn or a wait that does not end". Before
    v0.1.195, a Claude stop killed the tree at once (research section 3.1,
    point 11).
  - **Problem in the reference:** after a kill that is not confirmed, the
    driver still waits with no limit for a live root ("A live root keeps the
    verified-stop wait", `claude.ts:566-571`, `:1410-1417`). Inferred from
    the code, not tested. The release problem: 1, "A turn or a wait that
    does not end" (v0.1.85, v0.1.132, v0.1.151). Better than the reference:
    our runtime ends the turn as `Interrupted` with a typed warning after a
    second fixed time, as P65 asks. The release note of
    v0.1.195 says, in our words, that Stop pauses Claude Code and closes it
    only after 10 seconds.
  - Importance: high. It decides the stop of each driver of step 9.
- **P1396 (choice, later, the Claude adapter). Show a tool call that ran
  after Stop, marked as late.** The driver keeps the late `tool_use` and
  its result, and sends them as a `late` item after the turn ended. The
  person then sees each action that happened.
  - **Problem in the reference:** after Stop, the driver drops `assistant`
    and `stream_event` messages and records their `tool_use` ids
    (`claude.ts:1157-1161`). It also skips a later `tool_result` for those
    ids (`:1282`). A tool call that the CLI started before the interrupt
    reached it can still run. Then the person does not see an action that
    changed files or sent a message. Inferred from the code, not tested.
    The release problem: 2, "The same work done or delivered two times, or
    lost" (v0.1.150, v0.1.182).
  - Options:
    - a. Follow the reference: hide each message after Stop.
    - b. Hide the text, but show each late tool call and its result as a
      marked item.
  - Importance: medium.
- **P1397 (plan, step 9 and the Codex adapter, `bot-engine`). A long MCP
  server list never goes on the command line.** A driver passes the MCP
  servers of a turn in a private file or in the session request, never as
  one argument for each server. A test builds a launch with 100 servers
  and checks that the command line stays under the Windows cap of 32,767
  characters.
  - Follows the reference: "Windows caps a command line at 32,767
    characters, about 40 proxied URL servers, so a bot's own servers go in
    the thread's config" (codex-cli 0.172.0,
    `server/drivers/codex-mcp-mount.ts:12-15`; `codex.ts:449`, `:536`,
    commit `b13a408317`). One install holds at most 100 servers
    (`server/mcp-registry.ts:117`).
  - The release problem: 3, "Windows process control" (v0.1.195, the
    release note on Codex on Windows with many MCP servers).
  - Importance: medium.
- **P1398 (plan, steps 3 and 9, `bot-engine` and `bot-protocol`, with P64).
  Questions and approvals are events of the driver stream, with no side
  channel.** A driver turns an engine's question or approval request into
  one request event on its own event stream. The answer comes back through
  one method of the `Driver` trait. No socket, pipe or proxy process carries them.
  - Follows the reference: since v0.1.195 the Claude driver answers
    `canUseTool` in its own process, and the question tool `ask_user` is an
    in-process SDK MCP server (`server/drivers/claude-asks.ts:117-161`,
    `claude.ts:1013-1014`, commits `963b643762`, `8b015a5728`). The old
    broker socket and proxy are gone.
  - The release problem: 9, "the approval model". A side socket also needs
    its own scope checks and a Windows pipe, which an in-process path does
    not. Inferred.
  - Importance: high. It fixes the shape of the request events before
    step 9.
- **P1399 (plan, step 9, `bot-engine`). An engine start has a time limit.**
  The driver waits a fixed time for the engine to report that it started.
  Then it fails the turn with a typed `StartTimeout` and closes the
  process. A steer that waits for the start then comes back as unread.
  - Follows the reference: `CLAUDE_START_MS` is 5 min, and the error is
    "starting up timed out" (`claude.ts:293`, `:1039-1049`).
  - The release problem: 1, "A turn or a wait that does not end".
  - Importance: medium.
- **P1400 (choice, steps 3 and 5, `bot-protocol`). A plan is a typed event,
  not a tool step.** `bot-protocol` gets a `plan.updated { steps }` event
  with a status for each step. A driver maps each engine's plan shape to it.
  - **Problem in the reference:** one plan has two shapes. Codex sends
    `turn/plan/updated`, and the driver makes it a fake `item.started` named
    "update_plan" (`codex.ts:1080`, `server/drivers/codex-tool-surface.ts:18-19`,
    commit `6d3cc08439`). Claude's plan rides the TodoWrite tool item as
    `todoChecklist` (`claude.ts:1257`). The client must know both tool
    names. A judgment call: no row of section 5 names it.
  - Options:
    - a. Follow the reference: a plan is a tool item.
    - b. A typed event in `bot-protocol`.
  - Importance: low.
- **P1401 (plan, step 9, `bot-engine::acp`). A prompt note and a quiet hint
  are adapter fields.** An ACP adapter can give a fixed note that goes with
  each prompt, and a name for a quiet open connection. The core reads only
  these fields, never the adapter name.
  - Follows the reference: `AcpSupport` extends `QuietHints`
    (`server/drivers/acp/core.ts:97`). The core adds `promptNote`
    (`:1293`) and reads `quietConnection` (`:1300`). Antigravity tells the
    model not to hold turns open (`server/drivers/antigravity.ts:71-72`,
    `:227-228`, commits `48ded2b7d6`, `2e921f6962`).
  - The release problem: 1, "A turn or a wait that does not end"
    (v0.1.194). The note is a constant, so the rule of `AGENTS.md` on the
    text of a turn holds.
  - Importance: low.
- **P1402 (plan, the Codex adapter and P247, `bot-core`). A change of the
  team roster does not start a new engine session.** The runtime keeps the
  roster apart from the stable instructions. A roster change rides as a
  note in the next turn. Only a change of the stable part counts as new
  instructions.
  - Follows the reference: the Codex receipt keeps `roster` and the
    launched block apart, and the digest leaves the roster out
    (`server/drivers/codex-instructions.ts:32-41`, `:166`, `:175`;
    `codex.ts:1318-1322`, commit `8c372723c1`). The release note of
    v0.1.194 says, in our words, that Codex bots no longer start a new
    session after a few team edits.
  - The release problem: 8, "State lost at a restart or a crash", inferred,
    and 13, because a new session writes the prompt cache again.
  - Importance: medium.
- **P1403 (plan, step 9, `bot-engine`). The env scrub of a child matches each
  letter case.** The function that removes secret names from a child env
  compares names in upper case. A test passes `openai_api_key` and checks
  that it is gone.
  - Follows the reference: `stripCredentialEnv` compares in upper case,
    because "a copied Windows environment keeps a variable's own casing"
    (`server/credential-env.ts:69-75`, commit `29c1044b86`). Claude, Codex
    and the ACP core call it (`claude.ts:130`, `codex.ts:228`,
    `acp/core.ts:342`).
  - The release problems: 5, "A secret or an access right in the wrong
    place", and 3, "Windows process control" (v0.1.194).
  - Importance: high. It is a security invariant of each driver.
- **P1404 (plan, step 9, `bot-engine` and `bot-core`). An engine that cannot
  ask gets no tool that acts on the person's computer.** A driver with no
  approval requests sets a capability `asks_approval = false`. The runtime
  then leaves out each local computer tool for that driver at each level
  below Full access (changed in batch 23, see the last bullet).
  - Follows the reference: "The SDK raises no approval requests", so the
    SDK coding engine sets `localComputerMcp = false`
    (`server/drivers/grok-build/driver.ts:63`, `:203-204`, commit
    `b9f47c2692`). The gate is a capability flag, not a driver name.
  - The release problem: 9, "the approval model" (v0.1.194).
  - Importance: medium.
  - **Changed by v0.1.196 (batch 23).** The reference no longer leaves
    the tool out at every level. Commit `b1eed9b1cb` gives that engine
    the local computer on a Full access turn only. The driver record sets
    `localComputerFullAccessOnly: true`, "so nothing could ask the person
    before it controls their own computer"
    (`server/drivers/grok-build/driver.ts:170-171` at `68e42e6e61`). The
    ACP core maps it to the value `"full-access"`
    (`server/drivers/acp/capabilities.ts:17`), and `localComputerAllowed`
    allows it only at Full access (`server/local-routing.ts:16-19`). A
    bot at Full access allows each action with no card, so no question is
    lost. New text of the proposal: a driver with `asks_approval = false`
    gets `LocalComputer::OnlyAtFullAccess` of P1601 (plan
    `driver-contract.md`). The runtime leaves out each local computer tool
    for that driver at each level below Full access. The proposal still
    follows the reference, now in its new form. Importance: medium.

## New facts from the update to `26a102f16` (v0.1.195)

- **P605:** overtaken (see its entry). The steering engine and its
  `config.toml` write are gone since `08555d2757` (v0.1.194). (changed in
  v0.1.196: both are back, so P605 is in force again. See its entry.)
- **P65 and P1395:** a Claude Stop now calls `query.interrupt()` first and
  kills the session only after 10 s (`claude.ts:296`, `:1579`). The gap of
  P65 stays: after a kill that is not confirmed, a live root keeps the
  verified-stop wait with no limit (`claude.ts:566-571`, `:1410-1417`).
- **P1202 and P589:** a Claude steer while the CLI still starts up returns
  `steered` before the write. "A CLI that never starts fails the turn,
  which offers them again" (`claude.ts:1606-1611`). The open case: when
  `writeUser` refuses the write because of a Stop or a new turn
  (`:618-634`), the steer only removes its uuid. Inferred: the server can
  then keep a steered message that the CLI never read. A steer after Stop is refused
  (`:1594`). The echo still only deletes the uuid (`claude.ts:1276-1279`),
  so the read signal of P589 is still not passed on.
- **P602:** `sawStreamDelta` is still set only on `text_delta`
  (`claude.ts:1214`), and `answered` is at `:1248`.
- **P608:** the grace is `claude.ts:286` and the silence limit is `:290`.
  The hold logic is `:1358-1376`.
- **P603:** `OMB_CLAUDE_INHERIT_USER_CONFIG` is at `claude.ts:136-137`. A
  second switch `OMB_CLAUDE_USER_HOOKS=1` adds only the person's hooks. It
  is read only from the server's own env, never for a guest
  (`claude.ts:839-845`, commit `5ffaf742b3`, v0.1.194).
- **P601:** an unknown CLI version still supports every flag
  (`server/drivers/claude-cli-version.ts:40-42`). The new floor is
  `CLAUDE_TOOL_DEFER_FLOOR` 2.1.285, asked only while tool search is on
  (`:33`, `:45-73`). Commit `5d0fc31c64` adds the floor and its notice,
  and commit `688e846e1d` adds the tool search check (both v0.1.194). The
  driver now also depends on
  the Claude Agent SDK 0.3.321 (`package.json:101`).
- **P778:** the prompt record is still in memory: `recordedPrompts` at
  `claude.ts:561`, set at `:1181`, checked at `:735-736`.
- **P779:** a failed team tool or MCP server still closes the process at
  `settle` (`claude.ts:1116`). `failedCustomMcp` is at `:1197`.
- **P606:** the Codex slot is still held during the MCP wait
  (`codex.ts:547`, released at `:1346` and `:1356`).
- **P1217:** `codexInSeccompBox` is now at
  `server/drivers/codex-mcp-mount.ts:54`.
- **P251:** the keep-warm fork now runs through `runClaudeOnce`. An aborted
  ping still returns `ok: false` and books nothing
  (`server/drivers/claude-keepwarm.ts:179`).
- **P1333 and P860:** the cites of `server/index.ts` at `eb9059671` moved 7
  lines up: `:7719` is `:7712`, `:7729-7734` is `:7722-7727`, `:6928` is
  `:6921`, `:6933` is `:6926`, and `:6943` is `:6936`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line of the
reference here is at `68e42e6e61`.

- **P605:** in force again since v0.1.196 (`9364a21d41`). Its entry gives
  the new lines.
- **P1404:** changed by v0.1.196 (`b1eed9b1cb`). Its entry gives the new
  text.
- **P603:** a background call of Claude is always isolated on a
  self-hosted server whose box is on or required, whatever
  `OMB_CLAUDE_INHERIT_USER_CONFIG` says
  (`server/drivers/claude-background.ts:30-38`, from `3ef5c5b61e`,
  v0.1.193). So the problem of P603 is smaller on a boxed server for
  these calls. Inferred: a turn still follows the variable. The decision of P603
  does not change.

No new proposal comes from this update. The engine gate of v0.1.198 has
its proposal in the plan `driver-contract.md` (P1653).

## Update to `741b0e8684` (after v0.1.198), batch 24

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684`. The lead gives these proposals their P-numbers.

- **P1718 (plan, step of the team tools, `bot-core`). A team tool whose
  action may have run reports an unknown outcome, not a plain failure.**
  When the host answers a team tool with success but the body cannot be
  read, the tool result says that the action may have run and that its
  outcome is unknown. The runtime keeps the request id of the call, so the
  bot can ask the state before it calls the tool again.
  - **Problem in the reference:** since `cc7ee66a61` the loopback client
    throws "Harness returned an invalid JSON object (HTTP <status>)." for a
    2xx answer with a body that is not a JSON object
    (`server/drivers/agents-client.ts:44-48`). The agents server turns the
    throw into a plain tool error (`server/drivers/agents-mcp.ts:67-75`).
    The status was a success, so the host can have done the action (for
    example the attach of `server/drivers/agents-call.ts:204-209`).
    Inferred: the model sees a failure and can call the tool again, so the
    same work is done two times. Not tested. The release problem: "The
    same work done two times or lost".
  - Follows the reference: a 2xx with a bad body is no success. Before
    `cc7ee66a61` it was `ok: true` with an empty body, and the attach said
    "Attached the file (0 bytes)".
  - Importance: low. Our host and runtime are one process, so a bad body
    is a bug of ours, not of a network.

## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. The lead gives these proposals their P-numbers.

- **P1772 (plan, step 9, `bot-engine::acp`). The steer capability of
  a session comes from its `initialize` answer, not from a static flag.**
  The ACP adapter reads the agent name and version of each session. It
  reports `can_steer` for that session only. `admit` reads the flag of
  the session, so an agent that cannot steer gets a plain queue at once.
  - **Problem in the reference:** since `db1507639c` the Antigravity steer
    has a `supported` gate on the `initialize` result
    (`server/drivers/acp/antigravity-acp.ts:834-845`). But `queueing` is
    static and true for each instance
    (`server/drivers/acp/capabilities.ts:20`). So on the packaged server
    or a CLI older than 1.5, each steer is refused and then queued. The
    refused steer has no `chose`, so person first watches it
    (`server/index.ts:7159`, `:7214`). Inferred, not run.
  - Same idea as P605 for the steering engine. P1772 makes it the
    rule for each ACP agent.
  - The doc comment of `supported` says that the core asks it "before
    `enabled` and `capability`" (`server/drivers/acp/steer.ts:30-32`). The
    code makes it the only gate (`:189-192`). Our enum states the gate in
    one place, so the two cannot disagree.
  - Judgment call: no release names this. A person who steers can get a
    stop of the run in place of a steer.
  - Importance: medium.
- **P1773 (plan, later, prestart). A kept launch is a typed record,
  not JSON text that patterns clean.** We keep only the fields that a
  prestart needs: the engine instance, the shape key and the names of
  the tool servers. A server with keys of the person is a variant that
  cannot be written. The type has no field for a secret, so a new secret
  cannot reach the file.
  - **Problem in the reference:** `bfefcb28e6` kept each launch in
    `engine-launches.json` as the turn input in JSON text. It replaced
    the bearers and tested the rest with secret patterns. The launch of
    the bot's own MCP servers carried the person's keys "in names and
    shapes no pattern can know". `d29f7bbd14` then refused each launch
    with `custom` servers (`server/engine-prestart-saved.ts:21-30`). The
    file is 0600. Inferred from the two commits: for some builds the
    keys went to disk in clear text. The release problem: "A secret or an
    access right in the wrong place".
  - Importance: high if we add prestart that survives a restart. Until
    then, no work.
- **P1774 (plan, later, `bot-core`). A conversation made ahead is a
  state of the conversation row in the store.** The row has a
  `prepared_at` column. Each list query and each tool that names a
  conversation filters on it. A restart removes the rows in one
  transaction.
  - **Problem in the reference:** the prepared conversations are a map in
    memory and a side file `prepared-threads.json`, written with
    `durable: false`, errors ignored (`server/prepared-threads.ts:28-31`).
    Each reader must call `preparedThreads.hidden` itself. The list did at
    `bfefcb28e6` (`server/index.ts:2864`). The bot computers and the
    internal thread routes got the call only in `897e11112c`, after
    v0.1.199 (`:12209`, `:13043`, `:13706`). Inferred: a failed write
    leaves an empty conversation after a restart.
  - Importance: low. It follows our rule that each state change writes
    the row and its event in one transaction.

### New facts at `551b3a887f` for proposals that exist

- **P595 (one `SteerStrategy` enum):** the prompt strategy now has a
  third input, `supported`, read from the `initialize` result
  (`server/drivers/acp/steer.ts:30-32`, `:189-192`). Antigravity uses
  only that gate, with no `run` and no `folded`
  (`server/drivers/antigravity.ts:91-93`). The prompt steer uses the idle
  limit at `server/drivers/acp/core.ts:1025-1031`. The turn waits for its
  steer prompts at `:1305-1306`, and the last answer gives the stop
  reason at `:1318-1322`. Usage is emitted for each answer unless a `run`
  hook matches (`:1310-1316`). Open risk, not verified: an agent with no
  `run` hook can report its usage two times. A test of P595 checks one
  usage record for each run.
- **P605 (the steering engine writes only an engine home that we own):**
  P1772 is the same idea for each ACP agent.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. The labels P1818 to P1820 are labels of batch 26.
The lead gives these proposals their P-numbers.

- **P1818 (plan, later, `bot-core`). A subagent is a typed child of
  a turn, and the watchdog counts its progress apart from the parent.**
  The runtime keeps a `Subagent` record for each child: its turn, its
  state and the time of its last frame. The parent turn has two limits:
  the silence limit of the parent and a limit on the time with no parent
  progress while only children run. A child that sends frames without end
  cannot keep the turn open past the second limit.
  - **Problem in the reference:** each `subagent.*` event resets
    `lastEventAt` (`server/turn-watchdog.ts:165-168`). The parent `Agent`
    tool is a running tool, so the silence limit is 2 h (`:249`,
    `server/index.ts:4907-4908`). In v0.1.200, `c699f80144` cut child
    frames off from the parent, so only a child `tool_progress` counted.
    In v0.1.201, `3ae5232968` makes each child text delta, assistant
    frame and heartbeat an event again (`server/drivers/claude-subagents.ts:31`,
    `:112-116`). No limit on wall-clock time exists. So a child that keeps
    sending frames keeps the parent turn open. Inferred from the code, not
    run. The release problem: "A turn or a wait that does not end"
    (v0.1.85, v0.1.132, v0.1.151).
  - Good parts to keep: the parent fails each running child before
    `turn.completed` (`server/drivers/claude.ts:1125`), and a restart
    fails each running row (`server/host/subagent-messages.ts:106-113`).
    Our runtime writes the child state and its event in one transaction.
  - Options: (a) one limit on the whole turn time. (b) a child limit
    apart from the parent limit (proposed). (c) keep the reference rule.
    Option (b) keeps a long child that works and still stops a loop.
  - Files of ours: `crates/bot-core` (the turn record and the watchdog),
    `crates/bot-protocol` (the child events).
  - Importance: medium.
- **P1819 (plan, step 3, `bot-engine`). The driver states that it
  reports subagents with a capability flag.** The `Driver` trait has a
  flag `reports_subagents`. The runtime and the client read the flag.
  - **Problem in the reference:** `3ae5232968` adds
    `subagents: driverKind === "claudeAgent"` to the capability table
    (`server/runtime/capabilities.ts:9`, `:66`). It is a test of the
    driver kind. No server code reads it outside tests. Judgment call: no
    release names this. Our rule (AGENTS.md) is "gate by capability
    flags, never by a driver name". P250 has the same rule for context.
  - Options: (a) a flag on the driver (proposed). (b) no flag, and the
    client shows a child row when one arrives.
  - Files of ours: `crates/bot-engine` (the `Driver` trait),
    `crates/bot-protocol` (the capability list).
  - Importance: low.
- **P1820 (plan, later, `bot-core`). The live text of a child stays
  in memory, and the runtime writes it at most once a second.** The
  runtime sends each delta to the client as an event with no write. It
  writes the row at a child event that is not a delta, at most once a
  second, and at the end of the child.
  - **Problem in the reference:** each child text delta emits
    `subagent.updated` with all the text so far
    (`server/drivers/claude-subagents.ts:112-116`). The host patches the
    row for each event (`server/host/subagent-messages.ts:52-54`). Each
    patch is one SQLite write (`server/store.ts:1222`) and one
    `message.patch` broadcast with the whole row (`:1227`). The host also
    scans the messages of the thread for each event
    (`subagent-messages.ts:49-50`). No throttle exists. Inferred, not
    measured. The release problem: "One slow or stuck part blocks all the
    others" (v0.1.114, v0.1.136). Inferred, not verified: the writes are
    synchronous, so they can delay other work of the server.
  - Options: (a) a time throttle on writes (proposed). (b) no live text
    in the store, only in events. (c) keep the reference rule.
  - Files of ours: `crates/bot-core` (the store writes and the event
    bus).
  - Importance: low until we add subagent rows.

### New facts at `3597bf62b6` for proposals that exist

- **P250 (capabilities, not driver names):** one more rule keyed by a
  driver kind (`server/runtime/capabilities.ts:66`). P1819 covers it.
- **P593:** a child compaction no longer emits `context.compacted`
  (`server/drivers/claude.ts:1215`). The runtime must not rebuild the
  parent context for the compaction of a child. Also, a rebuilt text
  takes tool lines only from rows of kind `activity`
  (`server/context-rebuild.ts:106`), so the steps of a child give no tool
  line since v0.1.200. Inferred, not run. Our runtime decides on purpose
  whether a rebuild names the work of a child. Research item 12.
- **Old note, Claude one-shot title:** stale. `03a0dc19fc` sets
  `CLAUDE_CODE_DISABLE_TERMINAL_TITLE=1` for each Claude environment
  (`server/drivers/claude-session-naming.ts:3-5`, `claude.ts:126`). The
  background call uses the same environment (`:425-426`, `:1647`). Not
  run. No proposal.
