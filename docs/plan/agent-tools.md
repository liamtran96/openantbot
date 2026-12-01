# Plan: The tools that the server gives to an engine

The proposals from the research file
[`../research/features/agent-tools.md`](../research/features/agent-tools.md)
(batch 6, reference commit `eee23ebbe`; updated to `238f2c67e`, v0.1.187). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 12, and D8.
- **State:** all open.
- **The main finding:** the tool list of a conversation stays the same byte
  for byte, so that the prompt cache of the provider holds, and the list is
  not a permission. The server checks each call against the record of the
  turn's token (`server/agents-turn.ts:1-4`; `server/index.ts:1573`,
  `:1800`).

## Proposals

- **P194 (decision). How a tool call proves its bot, thread and turn.** A
  turn gets an opaque token. The runtime maps it to a record in memory: the
  bot, the thread, the turn and its grants. The token stays the same for one
  bot, one thread and one set of grants, so a warm engine process can be
  used again; the record ends with its turn. A bot id or a thread id in a
  call is a claim only, and the runtime refuses a claim that does not agree.
  A call whose turn ended gets a typed refusal with no side effect. The
  decision also names the transport, because D10 has no HTTP server:
  in-process for the ACP driver, or a local socket or pipe for a separate
  proxy process.
  - Why: follows the reference. "Identity, source thread, depth and route
    family come from this server-side record; caller fields are assertions,
    never authority" (`server/index.ts:1573`). "Authorization at header time
    is not a lease" (`:12772`). Before v0.1.96 the token was new on each
    turn, and each turn started the engine again (commit `e086adf6b`).
  - Source: `server/index.ts:1649-1683`, `:12759-12769`;
    `server/host/internal-body-ids.ts:1-13`.
- **P195 (plan, step 12). Step 12 needs an engine that is an MCP client.**
  Add "Needs step 9 (the ACP driver), or P33 option b". The "done when"
  names the ACP driver with the fake ACP CLI.
  - Why: a fact. The chat driver of the reference gets these tools only
    because the server is an MCP client for it
    (`server/drivers/chat-mcp-tools.ts:555-556`), and our chat driver of
    step 5 is not one (P33).
- **P196 (decision, add to D8). One tool list for each role.** The list is a
  pure function of the role and the facts of the host and the conversation.
  No bot id and no turn fact goes into a tool name, a description or a
  schema. A turn that may not use a listed tool gets a refusal with a
  reason when it calls it.
  - Why: follows the reference. The bot id is "Never written into a schema"
    (`server/drivers/agents-catalog-profile.ts:23`). The fix of v0.1.141
    took it out of one schema: "$0.228 → $0.065" (commit `81ad92cf3`).
- **P197 (step 12). A byte golden test and a size budget in the first pull
  request.** The test runs `tools/list` for each role and compares the bytes
  with a file in git. It holds the size of each role within 2% of a number
  in the test. It refuses `oneOf`, `anyOf`, `allOf`, `const`, `format` and
  `$ref` in a schema. An environment variable writes the files again, and a
  person reads the diff.
  - Why: follows the reference, from the first tool. "Several agent CLIs
    flatten or drop JSON-Schema composition"
    (`server/drivers/agents-catalog.ts:31-32`). The size of the tool list is
    a problem in 5 of 6 periods of section 5 of the changelog.
  - Source: `server/drivers/agents-catalog-wire.test.ts:89-121`,
    `:160-188`, `:247-254`.
- **P198 (step 12). The definition and the text of `list_bots`.** No input,
  read-only. It lists the bots that this bot can reach: not itself, not
  hidden, the same audience, its own department first. One line for each
  bot: name, title, description (120 characters), id, model, department, and
  the state when it is not available. With no bot: "No other bots you can
  reach yet." The reach rule is the function that the hand-off tool uses
  later.
  - Why: follows the reference. "One reachability rule: a bot is never told
    about a peer that coordinate_bots would refuse" (`server/index.ts:8136`).
  - Source: `server/drivers/agents-catalog.ts:201-206`;
    `server/drivers/agents-call.ts:358-373`; `server/index.ts:13006-13024`;
    `server/peer-roster.ts:147-154`; `server/agent-tool-policy.ts:1-4`.
- **P199 (step 12, refines P48). Capability flags in place of driver names.**
  The count of the engine's own tools, and whether the engine reads tool
  names for its own rules, are capability flags too.
  - Why: `AGENTS.md` gates engine behaviour on capability flags. The
    reference decides the bridge by `driverKind`
    (`server/agents-bridge-switch.ts:261-274`) and the count of the engine's
    own tools by a number in each adapter (`server/drivers/acp/core.ts:899`).
- **P200 (step 12 or later). Large results and `tool_result_read`.** A
  result of more than 24,000 characters goes to the model as the first
  16,000 characters and a notice with an id. The full text, redacted, 128 KiB
  at most, stays for 1 hour for that bot and thread. `tool_result_read
  { id, offset }` reads pages of 16,000. A failed save never runs the action
  again and never makes the call fail.
  - Why: follows the reference. "The operation already happened"
    (`server/drivers/agents-result.ts:14-15`).
  - Source: `server/drivers/agents-result.ts:16-31`;
    `server/tool-results.ts:5-11`, `:35-70`.
- **P201 (step 12, with P33). A typed result of a tool.** An enum: done,
  refused, or "finish the turn". One function maps it to MCP. "Finish the
  turn" is not an MCP error, because an engine ends a turn on a failed call.
  - **Problem in the reference:** A tool result is text with an optional
    `isError` flag. Some refusals leave out the flag on purpose, so that the
    engine does not end the turn. The type does not show which refusals do
    this, so a change can add or drop the flag, and no compiler stops it
    (`server/drivers/agents-result.ts:6-11`;
    `server/drivers/agents-call.ts:347`). The release problem: none; this is
    a judgment call.
  - Why: better than the reference. It uses `{ text, isError? }`, and some
    refusals leave out `isError` on purpose
    (`server/drivers/agents-result.ts:6-10`;
    `server/drivers/agents-mcp.ts:56`).
- **P202 (decision, a note in D8). No `find_tool` and `use_tool` for now.**
  The list stays small by role and by groups of tools that a person can turn
  off. Look at the bridge again only for a small local model.
  - Why: less code. The live eval of the reference gave the same result and
    no saving: 6 of 6 for both, $0.56 full and $0.58 bridged
    (`docs/agents-tool-bridge.md:25-39`). The bridge had a real hole:
    "use_tool({ name: "vm_exec" }) passed this gate and ran"
    (`server/agents-bridge-gates.test.ts:173-174`).
- **P203 (step 12). A deadline for each tool.** Each tool definition has a
  deadline, and a long tool states its own. The runtime ends a call at its
  deadline with a typed refusal.
  - Why: the problem "a turn or a wait that does not end". The proxy of the
    reference calls the server with no deadline
    (`server/drivers/agents-client.ts:17-18`), and Codex gets 960 s for each
    call (`server/drivers/agents-tool-limit.ts:1-4`).

## A correction

`../comparison.md:108` says that the proxy calls the server "with a token for
the turn". Since v0.1.96 the token is the same for each bot, thread and set
of grants. Only the record behind it is for one turn (`server/index.ts:1649-1651`).

## Proposals from the changes up to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Each line number
below is at `238f2c67e`. The research file had no update to v0.1.186, so
these proposals come from the changes from `eee23ebbe` to `238f2c67e`
(section "Changes up to `238f2c67e` (v0.1.187)" of the research file).

- **P846 (step 12, refines P199 and P48, and adds to D8). A byte budget for
  the tool list as a capability of the driver, and one fit.** When an engine
  has a byte budget for all the MCP tools of a session, the driver says so
  as a capability (for example `tool_list_budget_bytes: Option<u32>`). Our
  MCP server then fits `tools/list` under it, least loss first: annotation
  keywords, parameter descriptions, tool descriptions to 120 characters,
  then to 40, then nested fields. No tool is removed. Names and required
  fields do not change. A short list of protected tools (`list_bots`,
  `coordinate_bots` when we have it) shrinks last. Each call is still
  checked against the full schema. A list that cannot fit gives one log
  line with the bytes over.
  - **Problem in the reference:** the Gemini CLI and the native Antigravity
    CLI leave out the largest tools of a session with no error, and the
    bot does not know that `coordinate_bots` is gone
    (`server/tool-list-budget.ts:1-9`). The message of `09a4d73cb` says:
    "A default Chief of Staff with agents, browser and data sent 86,285
    bytes and lost 11 tools". This is the problem "The size of the tool
    list of one turn" of `changelog.md` section 5, in v0.1.182 and again in
    v0.1.184.
  - Why better than the reference: the reference has two fits for one
    problem. `fitToolListForBudget` serves the Gemini profile, 56,000 bytes
    (`server/tool-schema-profile.ts:30`, `:364-414`), and
    `fitToolListToShare` serves a session share, 55,000 bytes
    (`server/tool-list-budget.ts:17`, `:208-235`). It chooses the first by
    the engine name (`server/tool-schema-profile.ts:55`) and the second by
    the `agentInfo.name` of the agent
    (`server/drivers/antigravity-acp.ts:789-797`). `AGENTS.md` gates engine
    behaviour on capability flags, never on a driver name. What fails for
    the bot: the session budget turns on only when `agentInfo.name` is
    exactly "Antigravity ACP Server" (`server/drivers/antigravity-acp.ts:790`).
    A CLI that changes that name, or another CLI with the same limit, gets
    no fit, and its tools drop with no error again, as before v0.1.182. Also,
    the share of the agents server comes from the lists that the other
    servers recorded in an earlier session
    (`server/drivers/session-tool-budget.ts:66-89`), so the bytes of one
    role can change between two sessions of one conversation. That breaks
    the rule of P196. Our fit uses only the list of our server and the
    budget of the driver. One capability and one function are also less
    code.
  - Options:
    - a) follow the reference: a profile chosen by the engine name, and a
      share chosen by the name of the agent.
    - b) one capability and one fit (recommended).
  - Source: `server/drivers/agents-mcp.ts:21-23`, `:52`;
    `server/tool-list-budget.ts:43`, `:170-188`;
    `server/drivers/session-tool-budget.ts:1-8`.
- **P847 (step 12, refines P198 and P196). The text of a tool names the
  tool that lists its targets, and a test checks it.** A field that takes a
  bot id says which tool lists the bots that the field accepts. When the
  set of bots that a route accepts is not the set that `list_bots` gives,
  the text names the other tool. A test reads each "from `<tool>`" in the
  catalog and checks that the named tool lists the same set as the route
  rule.
  - **Problem in the reference:** since `4a6da7d49` a Chief may change the
    profile, the model and the skills of a shared bot in its departments
    that `canReach` refuses (`server/peer-roster.ts:85-90`;
    `server/index.ts:9068`, `:9085`, `:9091`, `:11151`). `list_bots` does
    not show that bot. But two texts send the model to `list_bots` for it:
    `CHIEF_PROFILE_TARGET` in `propose_profile`
    (`server/drivers/agents-catalog.ts:119`, `:665`) and
    `changes[].bot_id` of `skill_manage` (`:778`). Only `list_team_setup`
    shows it (`server/routes/internal-chief-team.ts:50`). The text of
    `reset_cloud_computer` says the same and is correct, because its route
    still uses `canManage` (`server/index.ts:9443`).
    The release problem: none yet (the commit is after v0.1.186). This is a
    judgment call.
  - Also follow the reference for `list_bots`: when the person has bots in
    another place that this server cannot reach, the text ends with one
    line that names them, also when no bot is reachable
    (`server/drivers/agents-call.ts:360-362`; `server/index.ts:13011`;
    commit `a63ca89f1`, v0.1.182). So "no such bot" is never the answer
    for a bot that lives elsewhere.
- **P848 (step 12, refines P197). Two more checks in the golden test.**
  Follow the reference.
  1. A bound that `tools/list` leaves out because the words state it is
     checked: the words of the field must contain the number of the full
     schema. The reference added this for `coordinate_bots`
     (`server/drivers/agents-schema.test.ts`, commit `49bf2560c`;
     `server/drivers/agents-catalog.ts:115-117`, `:186-193`).
  2. When P846 gives a driver a budget, the test pins the fitted list of the
     default Chief (names and schemas, not the words) and fails when that
     list does not fit. The reference has a golden for the native
     Antigravity CLI and a test of the budget
     (`server/drivers/agents-catalog-goldens/antigravity-cli.tools-list.json`,
     commit `09a4d73cb`).
  - Why: the problem "The size of the tool list of one turn" of
    `changelog.md` section 5 (v0.1.182, v0.1.184).
- **P849 (step 16). The order of the MCP servers of a turn.** The agents
  server first, then our other built-in servers, then the person's own
  servers, and the servers that gather many apps (Composio, D12) last.
  When a tool limit gives each server a share, the person's own servers get
  the rest before the gathering servers. A server of the person with the
  name of a built-in is skipped only when that built-in is mounted.
  - Why: follows the reference. An engine reads the tools in mount order,
    so the model picked the Composio tool when the person's own server
    covered the call (`server/drivers/turn-mcp.ts:40-58`; commits
    `eb4538713`, `97da560c9`, after v0.1.186). The reference changed only
    the ACP family and Muse Code. Its Claude, chat and Pi drivers still
    mount Composio first (`server/drivers/claude.ts:960`,
    `server/drivers/chat-mcp-tools.ts:584-585`,
    `server/drivers/pi-mcp-servers.ts:16`). Our order is the same for every
    driver, as P858 of `engine-turn-lifecycle.md` also proposes. The problem "The size of the
    tool list of one turn": the share of a limit goes to the server that the
    person chose.
- **P850 (step 12). Split the stdio frames of the MCP server only on a
  newline, with a test for U+2028.** Our reader of JSON-RPC lines splits
  on `b'\n'` only. A test sends a `tools/call` whose argument holds U+2028
  and U+2029 and gets one answer.
  - Why: follows the reference. `node:readline` also ended a line at
    U+2028 and U+2029, which JSON leaves unescaped in a string. The call
    was cut in two, the proxy dropped it, and the engine waited for its
    timeout (`server/stdio-lines.ts:7`;
    `server/drivers/agents-proxy.ts:19-31`; commit `d0d95ebe9`, v0.1.182).
    The problem "A turn or a wait that does not end". In Rust,
    `BufRead::lines` already splits on `\n` only, so the cost is the test.
- **P851 (step 12, with P194). A separate tool process gets a start
  budget of its own, and a turn without the tools says so.** If our
  agents server runs as a separate process (P194, a local socket or pipe),
  its start budget is a named constant of at least 20 s, longer than the
  budget of other servers. When it does not start, the turn gets a typed
  refusal or a visible notice. It does not run on with no `list_bots`.
  - **Problem in the reference:** on Pi the agents server had the 8 s of
    every server, and under load "the turn went on without coordinate_bots
    and list_bots" (commit `696a3bfb6`). The fix is now at
    `server/drivers/pi-mcp-servers.ts:49`. The other engines use
    `agentsStartupMs()`, 20 s (`server/drivers/chat-mcp-tools.ts:83`,
    `:98-100`). The fix is after v0.1.186, so no release note names it
    yet. This is a judgment call. With an in-process server (P194 for the
    ACP driver) this proposal has no work.

## New proposals after v0.1.187 (P955 and P956)

The update read the reference from `238f2c67e` (the tag v0.1.187) to
`fa1a92378` (2026-11-30). The research file has the section "Changes up to
`fa1a92378` (after v0.1.187)". Each line of the reference here is at
`fa1a92378`. The main session gives the P-numbers.

- **P955 (step 12, with P950 of `team-structure.md` and P847). The set-up
  catalog marks a bot that is not covered, and the tool text names the
  mark.** Follow the reference for the answer of `list_team_setup`: a bot
  that some people who see the Chief cannot see has only `id`, `section`,
  `chiefOfStaff` and `restricted: true`, with no name, title or model
  (`server/routes/internal-chief-team.ts:51-53`). In our version the
  description of the tool also says that a restricted bot is listed by id
  only and that each change to it waits for the person.
  - **Problem in the reference:** only the `scope` text of the answer
    explains `restricted` (`server/routes/internal-chief-team.ts:56`). The
    tool description does not change (`server/drivers/agents-catalog.ts:381-383`),
    and the texts of `propose_profile` and `skill_manage` still send the
    model to `list_bots` for the id (`server/drivers/agents-catalog.ts:119`;
    `server/host/teammate-skills-host.ts:107`). A judgment call: no
    release names this. With one person each bot is covered, so this
    matters only with team mode (P351).
- **P956 (step 12, refines P197). The golden file of the tool list keeps
  the bytes of each tool, and the bytes of a role are computed.** The
  golden test writes one line for each tool (its name, bytes and hash) and
  computes the total of each role from those lines. A change of one tool
  then changes one line of the golden file.
  - **Problem in the reference:** the golden file keeps the total bytes and
    one hash for each whole profile
    (`server/drivers/agents-catalog-goldens/profiles.json:1908-1909`,
    `:1983-1984`). So one change of `board_update` (`8b5e98b60`) needed two
    more commits that made the file again after each merge of main
    (`49e2e90b2`, `75743e657`), each on a new base. A judgment call: no
    release names this. The nearest problem is "Tests that fail by chance,
    and a red main branch" (section 5 of `changelog.md`).
  - Options:
    - (a) Follow the reference: one total and one hash for each role
      (P197 as it is).
    - (b) This proposal: one line for each tool, and the totals computed.

## New facts after v0.1.187 for proposals that exist

- **P197 and P848.** No tool is new or removed at `fa1a92378`. Only the two
  board profiles change, by 48 bytes each (74,993 and 59,478 bytes,
  `server/drivers/agents-catalog-goldens/profiles.json:1909`, `:1984`).
- **P847.** The answer of `list_team_setup` is now a second place where
  the words that the model reads depend on the role and the audience
  (`server/routes/internal-chief-team.ts:51-56`).
