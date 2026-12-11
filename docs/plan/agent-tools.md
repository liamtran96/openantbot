# Plan: The tools that the server gives to an engine

The proposals from the research file
[`../research/features/agent-tools.md`](../research/features/agent-tools.md)
(batch 6, reference commit `eee23ebbe`; updated to `238f2c67e`, v0.1.187, to
`fa1a92378`, to `54a74441f`, v0.1.190, and to `b73c43d5e`, v0.1.192).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. Only what
the range `eb9059671..26a102f16` changes was updated, with the new
proposals P1492 to P1494 and new facts at the end. Updated on 2026-12-11 to
commit `3597bf62b6`, the tag v0.1.201: new facts and the proposals
P1815 to P1817 at the end. The steps, the pull requests and the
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

## New proposals of v0.1.190 (P1029 to P1039)

The update read the reference from `fa1a92378` to `54a74441f` (2026-12-01,
the tag of the release v0.1.190). The research file has the section
"Changes up to `54a74441f` (v0.1.190)" and the new section 3.14. Each line
of the reference here is at `54a74441f`. The main session gives the
P-numbers.

Some proposals use the code of a fix that the reference merged and then
reverted in the range (#7853, #4940). The fix is not in v0.1.190, so the
problem is still in the code at `54a74441f`.

- **P1029 (step 12, refines P846). Our fit chooses which tools a session
  leaves out, and the turn names them.** When a driver capability says
  that the engine drops tools past a byte limit, our fit does not leave
  the choice to the engine. It keeps a fixed set of tools that it never
  leaves out: `list_bots`, `coordinate_bots` and `assignment_status` when
  we have them, and `tool_result_read` (P200). Then it keeps the protected
  tools of P846, and then the rest by size. When a tool is left out, the
  turn gets one line that names it and says how to get it back (turn off a
  server that the bot does not need). The capability carries the measured
  limit of the engine, never the name of the agent.
  - **Problem in the reference:** on the native Antigravity CLI a session
    that is over its 55,000 bytes at its shortest cut keeps each tool at
    its shortest (`server/tool-list-budget.ts:8-9`, `:227-239`). Then the
    CLI leaves out its largest tools with no error. The six protected tools
    are only made smaller (`:43`), and `list_bots`, `assignment_status` and
    `tool_result_read` are not among them. The bot is not told: only a
    server log line says "the engine leaves out its largest tools first"
    (`server/drivers/session-tool-budget.ts:90-92`). So a bot can lose the
    tool that reaches its team and not know it. The reference made the fix
    (`a7adf58a4`: a never-drop set; `63292208c`: the line "[Tools left
    out]") and reverted it before the tag (`5e834000d`: "its own
    tool-budget and coordination tests fail in CI"). This is the problem
    "The size of the tool list of one turn" of `changelog.md` section 5:
    v0.1.182 and v0.1.184, and again in the range of v0.1.190.
  - Options:
    - a) follow the reference: shrink the protected tools, and let the
      engine drop the rest.
    - b) this proposal (recommended).
  - The numbers of the reverted fix are a useful reference: a budget of
    55,000 bytes, and one tool kept up to 56,608 bytes on the CLI 1.5.17
    (`server/tool-list-budget.ts:1-9`).
- **P1030 (step 12, refines P846). A server says that it takes a share of the
  byte budget, as data.** Each MCP server that we start has a typed field
  in its launch record that says if it fits its list into a share. The
  budget code reads that field. A test checks that each server we ship has
  it.
  - **Problem in the reference:** the budget code finds the servers that
    take a share by a regular expression over the path of their script
    (`server/drivers/session-tool-budget.ts:24`, used at `:75`). A server
    that is not in the expression is "other": 8,000 bytes are set aside for
    it, but its list goes to the CLI with no fit (`:93`). The Local VM and
    VPS computer bridges were "other" until `3fa9bc914`. Their list (about
    112 KB, from the commit message) made the CLI drop the largest tools of
    the session. This is "The size of the tool list of one turn": the fix
    of v0.1.184 (`b2e662007`, the relayed servers) did not cover them, and
    v0.1.190 fixed them: "fits the tool budget with a Local VM or VPS".
  - Options:
    - a) follow the reference: a list of script names.
    - b) a typed field on each server (recommended).
- **P1031 (step 12, refines P846 and P197). One schema normaliser for each
  engine capability, on each list that we send.** A driver capability
  names the subset of JSON Schema that the engine accepts (for example:
  each array needs `items`; no `$ref`; no `x-*` keys). One function
  converts each tool schema to that subset before any fit, for our own
  list and for each relayed server. A tool that cannot be converted is
  left out with a notice that the person sees. It is never sent half
  valid. The golden test of P197 has one case for each capability.
  - **Problem in the reference:** the rule "Gemini needs `items` on each
    array" is in two places, and each was fixed alone. The Gemini profile
    has `withArrayItems` and `geminiSafeSchema`
    (`server/tool-schema-profile.ts:277`, `:348-353`). The session share
    path has its own `withArrayItems` (`server/tool-list-budget.ts:98-111`,
    `:155-161`). The own list under the Gemini profile goes through
    `fitToolListForBudget` (`server/tool-schema-profile.ts:389`), which
    runs neither. A tool with a bare `{"type":"array"}` made Gemini refuse
    the whole request (messages of `8ad9b18ed` and `dcb1fdc11`). A schema
    that the engine cannot convert is dropped by the engine with no log
    line (`server/tool-schema-profile.ts:352`). This is "The size of the
    tool list of one turn" (the gemini profile in v0.1.182, `items` on a
    collapsed array in v0.1.186, the rest in v0.1.190: "**Gemini and
    Antigravity** keep MCP tools with unusual schemas") and "Sign-in to an
    engine, and engine CLIs that change".
- **P1032 (step 12, with P197). Each value of an enum has words, and a field
  that chooses who sees data keeps its words in each fit.** Each value of
  an enum in our catalog has a few words in its field description. A
  field whose value decides who can see the data (for example a public or
  a private page) is on a list of fields that a fit never shortens. The
  golden test checks that each enum value is named in the words.
  - **Problem in the reference:** `publish_page` got
    `visibility: { enum: ["public", "owner"] }` with no description
    (`server/drivers/agents-pages-tools.ts:29`). Its tool text still says
    "Publish a page you made to a public link anyone with it can open"
    (`:19-20`). So when the person says "only for me", no text tells the
    bot to send `"owner"`. The words came out to fit the catalog budget:
    the commit `3ac08d25b` is "the owner-only choice in fewer words, inside
    the catalog budget", the fourth change of one sentence in three days.
    The bot learns the meaning only after a publish, from its result
    (`server/pages/publisher.ts:196-197`). This is "The size of the tool
    list of one turn", in v0.1.190. The cost for us is a few bytes for each
    enum.
- **P1033 (the step of bot pages, P644 option a). A page belongs to one bot,
  and an id of another bot gets a typed refusal.** The record of a page
  names its bot. An update, a change of visibility or an unpublish by
  `page_id` from another bot gets a typed refusal with no side effect. An
  id that this server has no record of is refused. It is never taken down
  as "a page of another device". The person's own card actions stay
  allowed.
  - **Problem in the reference:** `publish` and `unpublish` read the record
    by its id only (`server/pages/publisher.ts:117`, `:149`, `:352`), and a
    new record keeps the old `botId` (`:190`, `:243`). So a bot that has
    the `page_id` of another bot's page can publish over it or unpublish
    it. With `visibility: "owner"` it takes the other bot's public page
    down and puts its own files in its place (`:174-192`). With an unknown
    id, the server takes down a public page that it has no record of
    (`:172-177`). The first part was there before the range; the range
    adds the switch and the unknown id (`135d80979`, `12f369f2a`). No
    release names this. It is a judgment call near the theme "A secret or
    an access right in the wrong place".
  - No step of `README.md` covers published pages. This proposal waits for
    P644 option a (`chat-apps-and-tables.md`), as the bot link waited in
    batch 16.
- **P1034 (step 6, and the step of bot pages). The store of pages never
  writes over a file that it could not read.** Follow our answer of
  `changelog.md` section 7: a save takes a value that only a successful
  load can make. A file that cannot be read gives a typed error, and the
  file is set aside, not written over.
  - **Problem in the reference:** the store reads a file that it cannot
    read or parse as an empty list (`server/pages/store.ts:40-48`). The
    next publish saves the whole list (`:51-54`), so it writes over the
    file with one record. Each other page then has no record. The page
    "Published apps" and the bot library no longer list it, because they
    read the store (`server/host/published-apps.ts:132`;
    `server/index.ts:11922`). A live page is no longer published again. An
    owner page answers 404, because its link checks the record
    (`server/pages/service.ts:41`). A public page stays on the web. Its
    card and `unpublish_page` with its `page_id` can still take it down
    (`server/pages/publisher.ts:274-279`, `:352-353`). This is "A file written over after a failed read" (v0.1.103,
    v0.1.107, v0.1.151). The v0.1.190 note fixes the same problem in
    another store: "Saved logins are never written over when their file
    can't be opened". The store of pages does not do the same.
- **P1035 (the step of bot pages). The files of a page go in by a staged
  swap, and one function at start-up puts right a stopped swap.** Follow
  the reference for the swap (a staging folder, then two renames, and the
  old folder back on a failure). Add one function at start-up that finds
  each `.old` and `.tmp` folder of the pages and restores or removes it.
  - **Problem in the reference:** a save that stops between its two
    renames leaves the page under `<id>.old`. Only the next save of the same
    page moves it back (`server/pages/owner-files.ts:35`). Until then the
    link answers 404, but `owner-pages.json` still lists the page
    (`owner-files.ts:55-73`). No check runs at start-up. Before `19967f1d1`
    (v0.1.190) the old folder was deleted before the new one was in place.
    This is "A file written over after a failed read" (v0.1.103, v0.1.107,
    v0.1.151), in its write form: v0.1.190 fixed the write form
    (`19967f1d1`), but not the stopped swap. It is also "State lost at a
    restart or a crash".
- **P1036 (step 12 and step 14, refines P200). A hand-off result is read to
  its end by its assignment id.** The runtime keeps the whole result of a
  hand-off, or keeps a `truncated` flag and the full length. The text of
  `assignment_status` says "(first part, N of M characters)". The large
  result reader of P200 reads the rest by the assignment id.
  - **Problem in the reference:** (Partly fixed in v0.1.196. At
    v0.1.198 only the silent cut of the runtime stays. See "Corrections
    at `68e42e6e61`".) `assignment_status` shows at most the
    first 2,000 characters of a teammate's result, marked "(first part)",
    and gives no way to read on (`server/drivers/agents-call.ts:81`,
    `:103`). The runtime keeps at most 12,000 characters
    (`server/runtime/runtime.ts:54`). So a bot can give a part of a long
    report as the whole. The reference made the fix (`7073221ea`,
    `da551afba`) and reverted it before the tag (`5e834000d`). No release
    names this case, because the fix never reached a release. It is a
    judgment call inside the problem "The same work done or delivered two
    times, or lost".
- **P1037 (step 12). A blank optional argument means "not given", in one
  place.** Each optional field of a tool says in the catalog if a blank
  value means "not given". One function applies it before the choice of
  the member tool, before the approval and before the bound check.
  - **Problem in the reference:** a strict engine that fills each optional
    field sends `show_html` with `app_id: ""` for a new page. A blank
    counts as given (`packages/phone-protocol/src/agents-tool-names.ts:8`,
    `:27`), so the call becomes `update_html` and is refused: "app_id: is
    required, the id show_html returned."
    (`packages/phone-protocol/src/app.ts:475-476`). The same occurs for
    `show_widget` (`server/drivers/agents-call-cards.ts:68-70`). The list
    of blank keys is in a second file and does not have `app_id`
    (`server/drivers/agents-blank-arguments.ts:10-16`). The fix (#4940) was
    dropped from the release because a bundled HTML file needs a rebuild
    (`658ee0755`). No release names this. It is a judgment call.
- **P1038 (decision, with P644). If bots publish pages, only the owner form,
  on our own server.** Follow the "owner" mode of the reference: the files
  stay in the data folder, our local server serves them only to the
  person, in a sandbox, and a one-time code lets an outside browser in to
  one page. The grants stay in memory, as in the reference, and the UI says
  that a restart closes the open copies. No public form.
  - Why: follows the reference for the owner mode
    (`server/pages/owner-links.ts:1-11`, `:158-231`;
    `server/pages/owner-files.ts:21-52`). A public page needs a pages
    service that someone operates (`server/pages/client.ts`). D10 says "We
    operate no service and hold no data". So the owner form is the only
    one that fits our product.
  - Options:
    - a) owner pages only (recommended).
    - b) also public pages, on a service that the person chooses (a new
      decision, against D10 as it is).
- **P1039 (the step of bot pages, with P1038). The link of a page is made when
  it is shown.** The record keeps the page id. The window builds the link
  from the address of the server at that time.
  - **Problem in the reference:** the link of an owner page is fixed with
    the address of the server when the page is published
    (`server/pages/publisher.ts:154`). With no public address, it is
    `http://127.0.0.1:<PORT>` (`server/index.ts:11922`). After a change of
    the address or of the port, the old cards keep a link that does not
    open. Not checked in a running app. No release names this. It is a
    judgment call.

## New facts at `54a74441f` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P846.** The range adds the Local VM and VPS computer bridges to the
  servers that take a share (`server/drivers/session-tool-budget.ts:24`,
  commit `3fa9bc914`). Lines that moved: `server/tool-list-budget.ts`
  `:170-188` → `:189-207` and `:208-235` → `:227-254`. The budget still
  turns on only for the `agentInfo.name` "Antigravity ACP Server"
  (`server/drivers/antigravity-acp.ts:790`). Antigravity now starts a new
  process when its MCP servers change (`server/drivers/antigravity.ts:202-204`).
  P1029, P1030 and P1031 refine P846.
- **P199 and P202.** The bridge now also turns on for an OpenAI-compatible
  server marked `local: true` (`server/agents-bridge-switch.ts:40-47`,
  commit `b14f59343`). The gate is still the driver kind
  `"openai-compat"` (`:46`), one more case for P199.
- **P200.** P1036 extends it to a hand-off result.
- **P197 and P956.** The goldens of all profiles but one grow by 42 bytes
  for one field (`publish_page`, `visibility`). The catalog baseline did
  not move (62,124 for `default`,
  `server/drivers/agents-catalog-wire.test.ts:97`). The bridged baseline
  of `default` moved by hand from 18,076 to 18,602
  (`server/drivers/agents-bridge-wire.test.ts:92`), much more than the
  growth, so it now hides 269 bytes of future growth. This supports P956:
  totals computed from the lines of each tool.
- **P955.** The v0.1.190 note now names the change: "A Chief of Staff's
  setup change to a bot that fewer people can see waits on a card for
  you." It names the change, not the problem of P955 (the tool text). So
  P955 stays a judgment call.
- **P849 and P851.** `server/drivers/chat-mcp-tools.ts` changed in the
  range. Its cited lines move: `:83` → `:86`, `:98-100` → `:101-103`,
  `:584-585` → `:590-591`.

## New proposals from the update to `b73c43d5e` (v0.1.192)

The research file has the section "Changes up to `b73c43d5e` (v0.1.192)".
It covers the range `54a74441f..b73c43d5e`. Each line of the reference
here is at `b73c43d5e` (2026-12-02, the merge of the release branch
v0.1.192). No release note of v0.1.192 was read:
`announcements/releases.json` stops at 0.1.187. The setting itself is P1240
of [`team-structure.md`](team-structure.md).

- **P1241 (step 12, refines P196). A person setting that only refuses an
  action does not change the tool list.** When the setting of P1240 is
  `off`, the Chief's `skill_manage` keeps the action `teammates`. The call
  gets the typed refusal of P1240, with the text that the bot can pass on.
  The main finding of this file holds: the list is not a permission, and
  the server checks each call.
  - **Problem in the reference:** the setting `off` takes the action
    `teammates` and the field `changes` out of the Chief's `skill_manage`
    at the next turn (`server/agents-turn.ts:55`;
    `server/drivers/agents-catalog.ts:908-909`). The reference's own rule
    says that a tool that changes between two turns of one conversation
    "would re-bill the whole conversation at the uncached price"
    (`server/agents-turn.ts:1-4`). So each change of the setting makes
    each Chief conversation pay the uncached price one time. The route
    refuses the call anyway (`server/host/teammate-skills-host.ts:152-153`),
    so the smaller list (388 bytes,
    `server/drivers/agents-catalog-goldens/profiles.json:2100`) adds no
    safety. Read from the code, not measured. The release problem: none
    exactly. The nearest is "The size of the tool list of one turn" (one
    tool list for each role, "$0.228 → $0.065", v0.1.141). This is a
    judgment call.
  - Why: the list stays the same byte for byte while the person changes
    the setting, and the refusal tells the bot why.
  - Options:
    - (a) Keep the action, refuse at the call, as above.
    - (b) Follow the reference: the flag `OMB_TEAMMATE_SKILLS` takes the
      action out when the setting is `off`.
  - Source: `server/agents-turn.ts:1-4`, `:10`, `:55`;
    `server/drivers/agents-catalog-profile.ts:23-24`, `:62`;
    `server/drivers/agents-catalog.ts:901-911`;
    `server/drivers/agents-catalog-wire.test.ts:393-405`.

## New facts at `b73c43d5e` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P196.** The reference adds one more fact of the host to the list:
  `OMB_TEAMMATE_SKILLS` (`server/agents-turn.ts:55`). It travels over the
  URL form and into the bot box (`server/drivers/agents-mcp-env.ts:9`;
  `server/bot-box/env.ts:29`). P1241 is the other option. The cite
  `server/drivers/agents-catalog-profile.ts:23` ("Never written into a
  schema") is now `:25`.
- **P197, P848 and P956.** The goldens add one profile,
  `skills+teammates-off`, at the end of each file
  (`server/drivers/agents-catalog-goldens/profiles.json:2099-2163`,
  `bridged.profiles.json:806-829`). No other profile changed. A new test
  checks that the profile keeps each Chief tool, and that its
  `skill_manage` is the one of a bot that is not a Chief
  (`server/drivers/agents-catalog-wire.test.ts:393-405`). The baseline
  cites move: `agents-catalog-wire.test.ts:97` → `:99`,
  `agents-bridge-wire.test.ts:92` → `:93`.
- **P955.** `server/host/teammate-skills-host.ts:107` (at `fa1a92378`) is
  `:111`.
- **The pages proposals of v0.1.190.** `server/index.ts:11922` is
  `:11918`. Each line of `server/index.ts` after 1407 at `54a74441f` is 4
  lower at `b73c43d5e`.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
It covers the range `b73c43d5e..eb9059671`. Each line of the reference
here is at `eb9059671` (2026-12-03, the tag of v0.1.193). No release note
of v0.1.193 was read: `announcements/releases.json` stops at 0.1.187. The
WE numbers are one sequence with
[`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md).

- **P1313 (step 12, refines P1029 and P846). The protected tools are keyed
  by the server and the tool name.** The protected set of P1029 and P846
  holds pairs: (our agents server, `coordinate_bots`), (our agents server,
  `request_credential`), (the connected-apps server, its entry tools), and
  so on. A tool of the person's own server never matches a pair, even
  with the same name. The set is data of the fit, and a test checks that
  each pair names a tool that we ship.
  - **Problem in the reference:** `PROTECTED_TOOLS` is a list of bare
    names, and it mixes agents tools with the tools of a relayed server
    (`COMPOSIO_*`) (`server/tool-list-budget.ts:44-47`). The per-tool fit
    gives `keep` to each tool whose name is in that list
    (`server/mcp-tool-schema.ts:116-118`). That fit runs on each server
    that the chat driver mounts, the person's own servers too
    (`server/drivers/chat-mcp-tools.ts:663`), and in each gated server
    (`server/mcp-gate.ts:415`). So a tool named `trigger` or `attach_file`
    on any server is kept over the limit for one tool when the profile has
    a list budget (`server/tool-schema-profile.ts:383-387`). Read from the
    code; no test was read for this case. A judgment call: no release
    names it. The nearest problem is "The size of the tool list of one
    turn" (section 5 of `changelog.md`: v0.1.101, v0.1.111, v0.1.120,
    v0.1.141, v0.1.182, v0.1.184).
  - Why: a person's server cannot take a place that we keep for a tool
    that the bot needs to reach its team or a secret.
  - Options:
    - (a) Follow the reference: one list of bare names.
    - (b) This proposal: pairs of server and tool name.
  - The same rule, seen from the person's servers, was also proposed in
    [`custom-mcp-servers.md`](custom-mcp-servers.md) as P1303. That entry
    now points here. Its extra fact: a person's server with a tool named
    `request_credential` is kept over the limit too
    (`server/mcp-tool-schema.ts:116-117`, derived, not run).
- **P1314 (step 12, refines P203 and P201). A timeout with an unknown
  outcome ends the server for the turn, whatever the server says about the
  tool.** When a call times out, the runtime closes that server for the
  turn. The result has a new kind in the typed result of P201: "outcome
  unknown", so the bot checks the state before it tries again. A server
  stays open after a timeout only for a tool that we list in our own
  reviewed set of read-only tools. A server's own annotation never adds a
  tool to that set.
  - **Problem in the reference:** the chat driver keeps a server open
    after a timeout when the server marks the tool `readOnlyHint`
    (`server/drivers/chat-mcp-tools.ts:76`, `:676`, `:926-929`). The rule
    just below it says that a failure ends the server "so a call whose
    outcome is uncertain can't run twice on it" (`:934-935`). The new
    branch comes first, so a wrong hint of a third-party server lets the
    model run a call with side effects two times. The reference does not
    trust such hints for access: "Names, prefixes or third-party
    annotations alone must never grant read access"
    (`server/agent-tool-policy.ts:1-2`). The release problem is "The same
    work done or delivered two times, or lost" (section 5 of
    `changelog.md`: v0.1.74, v0.1.108, v0.1.150, v0.1.182, v0.1.190). The
    change itself
    answers "A turn or a wait that does not end" (PR #5533 and #5155 in
    the message of `fae1b3d895`), so the choice is a judgment call.
  - Why: a timeout does not prove that the call did nothing. Only a tool
    that we reviewed can carry that promise.
  - Options:
    - (a) Follow the reference: trust `readOnlyHint` for a server that
      is not required.
    - (b) This proposal: only our reviewed set; the person may add a tool
      of their own server to it in the server's settings.
  - [`custom-mcp-servers.md`](custom-mcp-servers.md) also proposed this
    case as P1304, and that entry now points here. Option (b) covers its
    rule: the person marks a tool of their own server as read-only. That
    entry also links P762, which has the same problem for pages, and it
    names the release problem "A secret or an access right in the wrong
    place" (v0.1.113, v0.1.128). This file keeps "The same work done or
    delivered two times, or lost", because the rule of the reference at
    `server/drivers/chat-mcp-tools.ts:934-935` names that risk.
- **P1315 (step 12, refines P197 and P196). The tools that each role gets
  have their own byte budget in the golden test.** The golden test of
  P197 has one more check: the total bytes of the tools that no switch can
  turn off. A new tool in that set fails the check until the decision log
  names the tool and its bytes. A tool for a card goes into a tool group,
  or behind the bridge, unless that entry names why each role needs it.
  - **Problem in the reference:** `show_draft` joins `CORE_TOOLS`
    (`server/drivers/agents-tool-groups.ts:31`), so each of the 34 golden
    profiles gets 665 bytes, rooms too (`default` 63,299 → 63,964;
    `non-chief+room` 48,932 → 49,597). The same commit moves
    `BUDGET_BASELINE` by hand to the new bytes for most profiles
    (`server/drivers/agents-catalog-wire.test.ts:98-133`), so the band of
    2 % did not stop the growth. This repeats "The size of the tool list
    of one turn" (section 5 of `changelog.md`: v0.1.111, v0.1.141,
    v0.1.182, v0.1.184).
  - Why: the cost of a tool that each turn carries shows in one place,
    and a person decides it.
  - Options:
    - (a) Follow the reference: the band of 2 % for each profile, moved by
      hand.
    - (b) This proposal: a separate budget for the core set.

## New facts at `eb9059671` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P1029 and P846.** The reference adds four names to its protected
  list: `request_credential`, `COMPOSIO_SEARCH_TOOLS`,
  `COMPOSIO_MULTI_EXECUTE_TOOL`, `COMPOSIO_MANAGE_CONNECTIONS`
  (`server/tool-list-budget.ts:41-47`; PR #7579 and #7717). This supports
  the never-drop set of P1029. `list_bots`, `assignment_status` and
  `tool_result_read` are still not in it, and `fitToolListToShare` still
  lets the CLI drop the largest tools with no error (`:231-243`). The
  cites of P1029 move: `:43` → `:44-47`, `:227-239` → `:231-243`. P1313
  refines how the set is keyed.
- **P846.** `fitToolSchema` has the option `keep`: a protected tool stays
  at its top-level fields when no form fits, if the profile has a list
  budget or its top-level form fits (`server/tool-schema-profile.ts:355-357`,
  `:383-387`). The steps of `fitToolListForBudget` are now `:419-426`; the
  function is `:394-444` (`:389-439` at `54a74441f`).
- **P197, P848 and P956.** Each golden profile gets `show_draft`: 1 tool
  and 665 bytes. Each bridged profile gets 12 bytes, because the text of
  `find_tool` names one more tool. The baseline of `default` is now 63,964,
  the same as its bytes (`server/drivers/agents-catalog-wire.test.ts:99`).
  The bridged baseline stays 18,602 over 18,345 bytes. The commit changes
  the goldens and the baselines in one place, so P956 still holds: a
  change of one tool changes each profile line. P1315 adds a check.
- **P203.** On the chat driver, a timeout of a tool that its server marks
  read-only no longer ends the server (`server/drivers/chat-mcp-tools.ts:926-929`).
  P1314 is our rule for this case.
- **P849 and P851.** `server/drivers/chat-mcp-tools.ts` changed again. Its
  cited lines move: `:86` → `:87`, `:101-103` → `:102-104`, `:590-591` →
  `:592-593`. A required server (the agents server, or a Local VM) that a
  tool limit leaves with no tools now stops the turn with an error
  (`:720-723`). Our runtime gives a typed refusal there.
- **The native Antigravity CLI (P846, P1030).** The check of the agent
  name moves to `server/drivers/antigravity-acp.ts:778`, the budget to
  `:782-784`, and the 5-second comment to `:773-776`.
  `server/drivers/antigravity.ts:219-221` is `:214-216`.
- **The pages proposals of v0.1.190.** `server/index.ts:11918` is
  `:11917`.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.195)".
Each line of the reference here is at `26a102f16`. The P-numbers are one
sequence with [`custom-mcp-servers.md`](custom-mcp-servers.md) and
[`tool-selection.md`](tool-selection.md). The main session gives the
P-numbers.

- **P1492 (decision, step 12, refines P846 and P1029). One tool menu in the
  runtime for each engine.** We follow the menu of the reference: the core
  first, then the servers the bot used, then the smallest, and the rest
  behind one search. The runtime builds the menu for each engine, ACP
  engines included. A driver capability gives the count limit and the
  byte budget of the engine. An engine with no search of its own gets our
  search tools. No engine cuts a tool by prefix.
  - **Problem in the reference:** ACP engines still cut each server to its
    share by prefix when a provider limit is known
    (`server/drivers/turn-mcp.ts:68`, `:71-90`; `server/drivers/acp/core.ts:888`).
    The bot is not told which tools are gone. The release note admits it:
    "Tool search on every engine except Antigravity and other ACP engines".
    The SDK coding engine gets the ACP form, so it has the same cut. The
    release problem is "The size of the tool list of one turn" (section 5
    of `changelog.md`: v0.1.101, v0.1.111, v0.1.120, v0.1.141, v0.1.182,
    v0.1.184, and the partial fix in v0.1.195).
  - Why: one rule, and a bot that can reach each tool on each engine.
  - Options:
    - (a) Follow the reference: the menu on the chat driver, Pi and Codex,
      and a cut on ACP.
    - (b) This proposal: the menu on each engine.
- **P1493 (plan, step 12, with P1492). The order of a conversation is
  stored with the conversation.** The rank of servers that the first turn
  of a conversation reads is saved in our store with the conversation. A
  restart reads it again. The use counts are rows of the bot, and they go
  with the bot.
  - **Problem in the reference:** the order is kept in memory for 500
    conversations (`server/tool-usage.ts:27`, `:33`, `:131-141`). Its own
    comment says why it must not change: "a tool list that changes
    mid-conversation makes the model read the whole prompt again"
    (`:129-130`). After a restart, or past 500 conversations, a running
    conversation reads a new order, so its list can change (derived, not
    run). The use counts stay in `<data>/tool-usage.json` after a bot is
    deleted, up to 1,000 bots (`:18`, `:56`). The release problem is
    "State lost at a restart or a crash" (section 5 of `changelog.md`:
    v0.1.24, v0.1.74, v0.1.107). A judgment call: no release names this
    case.
  - Options:
    - (a) Follow the reference: the order in memory.
    - (b) This proposal: the order in the store.
- **P1494 (decision, the memory step, with the team memory proposals).
  A bot forgets without a card only an entry that a bot saved, and never a
  pinned entry.** The forget of `propose_team_memory` follows the
  reference: it applies at once with an Undo. Two rules are new:
  1. An entry that a person saved or pinned needs the owner's answer on a
     card.
  2. The action is a tagged type in `bot-protocol`: `save` needs the kind,
     the name and the detail; `forget` needs the key, or the kind and the
     name, and an optional reason. The schema that the engine sees says
     the same.
  - **Problem in the reference:** `findAccepted` finds any accepted entry
    of the team by key, or by kind and name
    (`server/team-memory.ts:309-317`). It does not read the source bot or
    the `pinned` mark of the entry (`:23-31`, `:35`). The forget applies at
    each level outside a Cloud turn that the owner did not drive
    (`server/index.ts:3038-3040`). So one bot can remove a fact that
    another bot saved or that an admin pinned, and the person sees only
    an Undo (derived, not run). The commit title says "a bot can forget an
    entry it saved". Also, the schema requires `kind`, `name` and `detail`
    (`server/drivers/agents-catalog.ts:731`), but the call path accepts a
    key alone (`server/drivers/agents-team-memory-tool.ts:24-28`). A
    judgment call: the nearest release problem is "The approval model
    changed" (section 6 of `changelog.md`).
  - Options:
    - (a) Follow the reference: any accepted entry, with an Undo.
    - (b) This proposal: a card for an entry of a person or a pinned
      entry.

## New facts at `26a102f16` for proposals that exist

No older proposal is wrong or not needed after this range.

- **P1029 and P846.** The chat driver, Pi and Codex on a plan no longer
  cut a tool past the limit: they search it (`server/mcp-tool-menu.ts:1-3`).
  The native Antigravity CLI and the ACP engines still can lose a tool.
  `PROTECTED_TOOLS` has 11 names, with `skill_manage`
  (`server/tool-list-budget.ts:44-47`); `list_bots`, `assignment_status`
  and `tool_result_read` are still not in it. P1492 extends P1029 to each
  engine.
- **P1313.** The short words of the media tools are keyed by the full
  text, so a tool of another server with the same name is never shortened
  (`server/drivers/agents-media-short-descriptions.ts:14-20`). The
  reference does what P1313 proposes in this one place, but
  `PROTECTED_TOOLS` is still a list of bare names.
- **P1315, P197 and P848.** Three commits of the range cut words by hand to
  stay under 56,000 bytes (`ff7d63f23e`, `9e01df713d`, and the text of
  `b4ea309a70`: 65 bytes, not 188). `generate_video` and `generate_speech`
  join `CORE_TOOLS` (`server/drivers/agents-tool-groups.ts:36`). The
  goldens have 36 profiles; `default` is 64,085 bytes and its baseline
  64,029 (`server/drivers/agents-catalog-wire.test.ts:103`).
- **P846.** The Gemini fit has two new last steps: the short words of the
  media tools, then no top-level `additionalProperties: true`
  (`server/tool-schema-profile.ts:439-461`). Its six steps are at
  `:425-432`, and the function at `:399-470`.
- **P1314 and P203.** The read-only timeout rule moves to
  `server/drivers/chat-mcp-tools.ts:858-861`, its comment to `:866-867`,
  and `readOnly` to `:604`.
- **P849 and P851.** `AGENTS_STARTUP_MS` is `:94`, and the push of
  `composio` and `own_apps` is `server/drivers/chat-mcp-tools.ts:520-521`.
- **The native Antigravity CLI (P846, P1030).** The check of the agent
  name is `server/drivers/antigravity-acp.ts:777`. `sessionToolBudget` is
  `server/drivers/antigravity.ts:221`.

## New facts at `2bd09a761d` for proposals that exist

The research file has the change in its section "Changes up to
`2bd09a761d` (v0.1.197)". Each line of the reference here is at
`2bd09a761d`, the tag v0.1.197. This update makes no new proposal.

- **P1029:** the reference now does a part of P1029. Commit `d127b14d0d`
  (v0.1.196) makes its fit omit tools itself, largest first, and
  never a protected one (`server/tool-list-budget.ts:239-257`), past a
  headroom of 2,000 bytes over the 55,000-byte budget (`:19`, `:24`). So
  `coordinate_bots` is no longer cut. Two parts of P1029 stay better than
  the reference:
  - Problem in the reference: the cut is by size, and `list_bots`,
    `assignment_status` and `tool_result_read` are not protected
    (`server/tool-list-budget.ts:51-54`). The turn is not told which tools
    are gone: the names go to a server log line only (`:260-264`;
    `server/tool-list-share.ts:58`). The release problem: "The size of the
    tool list of one turn" (changelog section 5: v0.1.182, v0.1.184,
    v0.1.195).
  - Add to P1029, as the reference does: the order of loss is by server
    class first. Servers with a search entry tool (connected apps) give
    way before our own servers
    (`server/drivers/session-tool-budget.ts:90-92`;
    `server/drivers/own-mcp-session-budget.ts:41-56`). With P1492, a tool
    that does not fit goes behind the search, not out.
  - Add to P1029: the capability carries two numbers, where shortening
    starts and where tools start to be omitted (55,000 and 57,000 in the
    reference, `server/tool-list-budget.ts:19`, `:24`).
- **P846:** the gate of the budget is still the agent name "Antigravity
  ACP Server" (`server/drivers/antigravity-acp.ts:777`, `:782-784`). P846
  stays as it is.

## Corrections at `68e42e6e61` (v0.1.198)

Batch 23 checked the notes of batches 20 to 22 for this file against
`68e42e6e61`, the tag v0.1.198. Each line number below is at that commit.
The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23".

- **P1036.** The reference fixed the tool part of the problem in
  `51c49e37a7` (v0.1.196). `assignment_status` now shows the whole result
  (`server/drivers/agents-call.ts:102-103`). The agents tool cap pages it
  with `tool_result_read`, as P200 does for each tool
  (`server/drivers/agents-mcp.ts:71`). So the sentence "gives no way to
  read on" of the problem is wrong at v0.1.198. One part stays: the
  runtime keeps at most 12,000 characters of a result
  (`server/runtime/runtime.ts:55`, used at `:583` and `:616`). Its `clip`
  cuts with no mark (`server/runtime/tree.ts:67`). The bot cannot know
  that a result over 12,000 characters is a part. P1036 now covers only
  this part: the runtime keeps the whole result, or a `truncated` flag
  and the full length, and the text says so.
  - **Problem in the reference (at v0.1.198):** the runtime cuts a
    hand-off result at 12,000 characters with no mark
    (`server/runtime/runtime.ts:55`, `:583`, `:616`;
    `server/runtime/tree.ts:67`). `assignment_status` shows the cut text
    as the whole result (`server/drivers/agents-call.ts:103`). The
    release problem is "The same work done or delivered two times, or
    lost".
- **P200.** No change of the rule. The reference now uses this reader for
  `assignment_status` too. Its test pages a result of 30,000 characters
  (`server/drivers/agents-proxy.test.ts:1429`). A result over 24,000
  characters gets an id (`server/drivers/agents-result.ts:17`).
- **The source lines of `catalogTools`.** The function is at
  `server/drivers/agents-catalog.ts:889`. The image and video filters are
  at `:895`, the workflow filter at `:897`, and the speech and voice
  filter at `:905`.

### New proposals of batch 23

- **P1657 (decision, step 12, `bot-engine` and `bot-core`). The control of
  this computer is a driver capability with a Full access level.** The
  capability `local_computer` has three values: no, yes, and "only at
  Full access". An engine that raises no approval requests gets "only at
  Full access". The runtime mounts the computer tool server only when the
  capability and the approval level of the turn allow it. The driver
  refuses a turn that controls the host below Full access.
  - Why: follows the reference. The capability `localComputerMcp` can be
    `"full-access"`, because "the engine raises no approval requests"
    (`server/contracts.ts:302-304`). The host asks `localComputerAllowed`
    before it mounts the server (`server/local-routing.ts:16-19`;
    `server/index.ts:7792`). The SDK coding engine sets the ACP flag
    `localComputerFullAccessOnly` (`server/drivers/grok-build/driver.ts:171`),
    and the ACP core refuses the turn below Full access
    (`server/drivers/acp/core.ts:862`). This matches our rule: capability
    flags, not driver names.
  - Source: `server/local-routing.ts:16-19`; `server/contracts.ts:302-304`;
    `server/drivers/acp/capabilities.ts:17`; commit `b1eed9b1cb`
    (v0.1.196).
  - Related: P1655 in docs/plan/approval-levels.md, P1601 in
    docs/plan/driver-contract.md, P1504 in docs/plan/approval-levels.md.
    P1657 follows the reference, and P1655 makes the capability one enum
    that each reader matches in full. So merge P1657 into P1655, which
    repeats P1601.

## New facts at `741b0e8684` (after v0.1.198) for proposals that exist

Each line of the reference here is at `741b0e8684` (upstream main,
2026-12-07). The research file has the section "Changes up to
`741b0e8684` (after v0.1.198)".

- **P1492 (one tool menu for each engine).** The reference moves one more
  engine part of the way. On the native Antigravity CLI, a session over
  its budget now moves a relay of the person's own server to a tool
  search, largest first, until the session fits (commit `eff5af5beb`,
  `server/drivers/session-tool-budget.ts:110-123`). Connected apps and
  the reference's own servers never go to a search (`CORE_SERVERS`,
  `:29`; `canSearch`, `:156-160`). A relay that cannot search still loses
  its largest tools. ACP engines still cut by prefix. So the problem of
  P1492 is smaller but still true.
- **P1492, the notice.** The Gemini fit now names the tools whose schema
  it trimmed, in a log line only (commit `066cf68d62`,
  `server/tool-schema-profile.ts:463-467`). The model still gets no
  notice. Our menu tells the bot.
- **The size of the agents tool list.** `app_settings` gets the actions
  `about` and `doctor` (commit `2c91b4e170`). Each golden profile grows by
  91 bytes; the default profile is 64,118 bytes. The cue cap goes from 512
  to 640 bytes (`server/drivers/agents-tool-cues.ts:1`). Our byte budget
  of the agents list must count such growth (a test of the size, as the
  reference does with its goldens).
- **The xAI chat API.** The driver gets the computer and browser servers
  by the capability `computerUse` (`server/drivers/grok.ts:49-50`;
  `server/drivers/openai-chat.ts:936-937`). This follows our rule: a
  capability flag, not a driver name.

## New facts and proposals from the update to `551b3a887f` (v0.1.199 and after)

Each line of the reference here is at `551b3a887f` (upstream main,
2026-12-08, after the tag v0.1.199). The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)".

- **P1031 (one schema normaliser).** The reference adds one more Gemini
  rule in two places again (commit `db1507639c`). An `enum` that holds a
  value that is not a string is removed.
  - The Gemini fit does it in `dropNonStringEnums`
    (`server/tool-schema-profile.ts:347-351`, the call at `:362`).
  - `compactAdvertisedSchema` does it with no Gemini check
    (`server/advertised-schema.ts:72-73`). It runs on each list that has
    a share profile (`server/tool-list-budget.ts:166-171`).
  - So the problem of P1031 is still true. Our normaliser applies the
    rule only for an engine whose capability names it.
  - Both comments credit `pingdotgg/t3code@167c6ee632` under the MIT
    License. If we port the rule from these lines, the credit goes to
    `NOTICE` (rule of `AGENTS.md`).
- **P1029 and P846 (the fit).** The new rule changes no byte count of the
  goldens: no commit of the range changes
  `server/drivers/agents-catalog-goldens/` (`git log`). The fit steps
  moved: they are at `server/tool-schema-profile.ts:435-442`, and the log
  line of item "P1492, the notice" is at `:473-477`.
- **P1492 (one tool menu for each engine).** The menu of the reference
  takes two more options (commit `37e62952ef`).
  - `maxChars` makes the share of one engine smaller. Pi passes 24,000
    characters (`server/mcp-tool-menu.ts:52-55`;
    `server/drivers/pi-mcp-servers.ts:19`, `:29`).
  - `pinned` puts the servers of the last turn first
    (`server/mcp-tool-menu.ts:67-72`). Only the chat driver passes it
    (`server/drivers/openai-chat.ts:568`).
  - So the three engines now call the menu in three ways with three
    different option sets. The problem of P1492 is still true.
- **P1493 (the order of a conversation is stored).** The pins of the
  chat driver are a second order in memory
  (`server/drivers/openai-chat.ts:181`, `:876`). Their key is the bot,
  not the conversation (`:472`). P1769 covers them.
- **P851 (the start budget of the agents server).** On the chat driver,
  the agents server runs in the process of the server when the mount
  command is the Node binary of the server
  (`server/drivers/chat-direct-mcp.ts:180-183`;
  `server/drivers/chat-mcp-tools.ts:771`). Pi gets a similar in-process
  client in its extension process (`server/drivers/pi-direct-mcp.ts:173`,
  `:184`). Then no separate start of the agents server occurs. So P851
  applies only when the agents server is a separate process.

- **P1769 (plan, step 12, with P1493 and P1492). The listed servers
  of a conversation are stored with the conversation.** After each turn,
  our runtime stores the servers whose tools the turn listed, in their
  order, with the conversation. The menu of the next turn lists them
  first, while they fit. A restart reads them again. A new conversation
  starts with none.
  - **Problem in the reference:** the chat driver keeps these servers in
    a map in memory, with the key `turn.botId ?? turn.threadId`
    (`server/drivers/openai-chat.ts:181`, `:472`, `:876`).
    - So two conversations of one bot share one entry. The last turn of
      either conversation sets the order of both.
    - A restart clears the map. The next turn of a running conversation
      can then get another tool list.
    - The source comment says that such a change makes the model read the
      whole prompt again (`server/drivers/chat-mcp-tools.ts:140-142`).
    - The 3 s grace of a first turn applies when the bot has no entry in
      the map (`server/drivers/openai-chat.ts:566-568`). So it applies to
      the first turn after a restart, not to the first turn of each
      conversation.
    - The release problem is "State lost at a restart or a crash"
      (section 5 of `changelog.md`). A judgment call: no release names
      this case.
  - Why: the prompt cache of a conversation depends on its own tool
    list, not on the list of another conversation. A row of the
    conversation costs little.
  - Note: a pin sets only the order. A pinned server that no longer fits
    is not listed (`server/mcp-tool-menu.ts:75`). Our menu tells the bot
    when a listed server moves to the search (P1492).
  - Options:
    - (a) Follow the reference: pins in memory, per bot.
    - (b) This proposal: pins per conversation, in the store.
  - Source: `server/mcp-tool-menu.ts:25-29`, `:67-75`;
    `server/drivers/openai-chat.ts:181`, `:472`, `:566-568`, `:876`;
    `server/drivers/chat-mcp-tools.ts:93-94`, `:114-118`, `:814`.
- **P1770 (plan, step 12, `bot-engine`). A saved first tool list for
  an engine that waits for each server.** A driver capability says that
  the client of the engine waits for the lists of each MCP server before
  its first request. For such an engine, our stdio proxy in front of a
  slow server answers the connect requests from the last answers of the
  same server. The real server starts at the same time.
  - The rules follow the reference (`server/mcp-list-front.ts`):
    - No call reaches the server before its real `tools/list`
      (`:206-215`).
    - A call to a tool that only the saved list had gets a refusal
      (`:211-212`).
    - A held request ends after a time limit with a reason (`:243-251`,
      90 s).
    - A list that changed replaces the saved one, and the client gets
      `tools/list_changed` (`:316-327`).
    - The file is per bot and per configuration, mode 0600. It holds no
      value of a credential (`:93-115`; `server/mcp-list-cache.ts:43-46`).
    - The list does not include the own apps of a team member
      (`server/mcp-list-cache.ts:55-59`).
  - Our additions:
    - The capability flag chooses the engines, not a driver name (rule of
      `AGENTS.md`). In the reference, the Claude driver calls the helper
      in its own code (`server/drivers/claude.ts:812`).
    - The saved lists of a bot are deleted with the bot. Not verified in
      the reference: a search finds no delete of the folder `mcp-lists`
      (only `server/workspace-backup.ts:50`).
  - Why: one slow server holds the first reply of each new engine
    process. The change of the list after the first request can cost one
    cache write (inference).
  - Options:
    - (a) No saved list: the first reply waits for the slowest server.
    - (b) This proposal.

## New facts and proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line of the reference here is at `3597bf62b6` (the tag v0.1.201,
2026-12-10). The research file has the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". P1814 is in
[`tool-selection.md`](tool-selection.md).

- **P1029 and P846 (the fit).** Three commits make the catalog larger.
  The profile `default` grows from 64,118 to 64,688 bytes, and the
  profile `skills` from 67,667 to 69,315 bytes
  (`server/drivers/agents-catalog-goldens/profiles.json`). The action
  `batch` of `skills` adds 1,078 bytes to each profile with skills
  (`server/drivers/agents-catalog.ts:753`, `:758-787`).
- **P851 (the start budget of the agents server).** The in-process
  client of the chat driver is now at `server/drivers/chat-mcp-tools.ts:781`
  (was `:771`).
- **The question tool of a Claude turn.** The facts and the proposal
  P1814 are in [`tool-selection.md`](tool-selection.md).

- **P1815 (plan, the browser step, `bot-engine`). A browser call
  waits a short, fixed time for a close that is under way.** When a bot
  closes its browser, the close may still copy downloads home and save
  the sign-ins. The next browser call of the same session waits for that
  close for at most a few seconds. After that time the call gets a typed
  refusal: "the browser is still closing; try again". The close continues.
  - **Problem in the reference:** the next open of a session waits for
    the whole close, with no limit of its own.
    - `open` waits for the promise in `closings`
      (`server/cloud-browser/index.ts:411-413`). The host waits for it too,
      through `settled`, before it picks the place of a browser
      (`:556-558`; `server/host/browser.ts:384`).
    - The close runs `companion.stop()`. It brings each waiting download
      home, one at a time (`server/cloud-browser/companion.ts:198-200`).
      Each copy has a limit of 10 minutes
      (`server/cloud-browser/remote.ts:177-181`).
    - The limit of 12 s (`OPEN_DEADLINE_MS`, `index.ts:23`) covers only
      the choice of the place (`:446`), not this wait.
    - The bot gets an answer to its close after 5 s (`CLOSE_ANSWER_MS`,
      `:26`, `:520-531`). So the bot thinks that the browser is free. Its
      next browser call can then wait for minutes (derived).
    - The problem is "A turn or a wait that does not end" (v0.1.15,
      v0.1.71) and "One slow or stuck part blocks all the others"
      (v0.1.114, v0.1.136) of section 5 of `changelog.md`. The wait has a
      limit, but the limit is much longer than the 60 s
      that the comment gives for a tool call (`index.ts:21-22`). A
      judgment call: no release names this case.
  - Why: a call that waits for minutes holds the turn and gives the bot
    no reason. A typed refusal lets the bot do other work and try again.
  - Options:
    - (a) Follow the reference: the call waits for the whole close.
    - (b) This proposal: a short limit, then a typed refusal.
    - (c) The close copies the downloads after it frees the session. The
      reference does not do this, because the next open must not use the
      same profile while the old close writes it (inference).
  - Source: `server/cloud-browser/index.ts:23`, `:26`, `:411-413`,
    `:446`, `:460-468`, `:520-531`, `:556-558`;
    `server/cloud-browser/companion.ts:198-200`;
    `server/cloud-browser/remote.ts:177-181`;
    `server/host/browser.ts:316-317`, `:384`.
- **P1816 (plan, the browser step, `bot-engine`). Each wait on a tab
  ends when the tab closes, and each pressed key is released.** Our
  browser driver follows four fixes of this range:
  - a load wait rejects with the typed refusal `closed` when its tab
    closes (`server/browser/cdp/wait.ts:54-55`, `:70-73`, `:82-83`,
    `:97-100`);
  - a child session ends, and its calls fail, also when its parent is
    already gone (`server/browser/cdp/connection.ts:126-133`, `:142-153`);
  - a failed connect closes its connection (`server/browser/backends.ts:266-288`);
  - a key action releases each key that it pressed, also after an error,
    and reports the first error (`server/browser/cdp/keyboard.ts:459-482`).
  - Why: each one fixes "A turn or a wait that does not end" or a
    connection left open in the reference. The tests of the reference
    check that no timer is left (`connection.test.ts`). We take the same
    tests from the start.
  - Options:
    - (a) This proposal: follow the reference.
    - (b) Rely on the time limit of each call. A closed tab then holds a
      call until its limit.
  - Source: the commits `8a4472fa5e`, `198110ce2b`, `6c8d373a76`,
    `79f016561f`.
- **P1817 (plan, the browser step, `bot-engine`). One limit for a
  file that a bot gives a page, and a check of the free disk before a
  copy.** A file that a bot gives to a page has one limit for each place
  of the browser, in one table. The limit applies to each file, also to
  a file that is not copied. Before a copy, the server checks that the
  disk keeps a free reserve after it.
  - **Problem in the reference:** three limits and no disk check.
    - A staged copy may have 8 GiB for each file and each batch
      (`server/browser-upload.ts:13-14`, `:68`, `:99`). A file to the cloud
      sandbox may have only 50 MiB
      (`server/cloud-browser/companion.ts:17`, `:190`). A file that a
      person picks may have 100 MiB
      (`packages/phone-protocol/src/upload-limits.ts:8`). So the same
      call works in the home browser and fails in the sandbox.
    - A file that keeps its name is not copied and gets no size check
      (`server/browser-upload.ts:64`).
    - `namedUploadPaths` does not check the free disk. A copy is kept for
      one day (`:18`, `:139-146`). So repeated calls can keep many GiB in
      the data folder (`server/host/browser.ts:944`; derived).
    - The problem is a judgment call: no release names it.
  - Why: a bot that knows the limit of its place before it calls does
    not spend a call. A full disk stops the store of the whole server.
  - Options:
    - (a) Follow the reference.
    - (b) This proposal.
    - (c) A link instead of a copy, where the system allows it. Not
      verified for each system.
  - Source: `server/browser-upload.ts:13-18`, `:56-125`, `:139-146`;
    `server/cloud-browser/companion.ts:17`, `:188-196`;
    `server/host/browser.ts:931-946`.
