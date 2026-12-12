# Plan: Tool selection for each bot

The proposals from the research file
[`../research/features/tool-selection.md`](../research/features/tool-selection.md)
(batch 8, reference commit `83d18e3af`). Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. Only what the range `eb9059671..26a102f16`
changes was updated, with the new proposal P1491 and new facts at the end.
Updated on 2026-12-11 to commit `3597bf62b6`, the tag v0.1.201: new
facts and the proposal P1814 at the end.
The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 9, 12 and 16, and a new step after 16 for tool selection for
  each bot (P443).
- **State:** all open.
- **The main finding:** the reference stores one scope `{allow?, deny?}` on
  each bot and copies it into each turn at the start. Each gate and each
  engine gets this copy, so a narrowing does not stop a tool behind a gate
  until the turn ends. Only host checks read the live scope. Six engines
  apply the scope in six ways, and the support table is keyed by the driver
  kind (`server/index.ts:2868-2874`, `:7500`;
  `shared/tool-scope-support.ts:4-24`; `server/chat-apps-mcp.ts:305-317`).

## Proposals

- **P443 (plan, step 16 and a new step after 16, `bot-protocol`,
  `bot-core`, `bot-engine` and `bot-desktop`, amends P234). The place of the
  feature.** Keep "the tool scope parse and match"
  (`bot-protocol::tool_scope`) in step 16, as P234 says, because the gate of
  step 16 needs it. Add a new step after step 16, "Tool selection for each
  bot". Its pull requests:
  1. the stored scope in the bot row (`bot-core`), with the save rules for a
     widening and a narrowing;
  2. the copy at the turn start and the typed refusal of a bad scope
     (`bot-core`);
  3. the support capability on each driver and the check at the turn start
     (`bot-engine`);
  4. the native scope of the chat driver (`bot-engine`), after P33 (tools on
     the chat API);
  5. the "Tool selection" card in the Access settings (`bot-desktop`).

  Change P234: its tool-scope pull request has the parse, the match, the
  mount test and the widen test, and nothing more. In
  `docs/research/reference-features.md`, the tool selection rows (lines 140,
  240 and 313) list `bot-protocol`, `bot-engine` and `bot-desktop`. Add
  `bot-core` to them.
  - Why: follows the modules of the reference. The gate needs the MCP mounts
    of steps 12 and 16. The native scope needs the drivers of steps 5 and 9.
  - Source: `packages/phone-protocol/src/tool-scope.ts:45-148`;
    `server/store.ts:1474-1501`; `server/index.ts:2868-2874`;
    `shared/tool-scope-support.ts:4-24`;
    `src/components/bot-settings/ToolSelectionCard.tsx:1-100`.
- **P444 (decision, step 16, `bot-protocol`). The `ToolScope` type cannot
  hold a scope with no effect.** An enum: `All` or
  `Restricted { allow: Option<SelectorSet>, deny: SelectorSet }`. The parse
  turns `{}` and `{deny: []}` into `All`. A bad stored value stays on disk,
  and the turn start gives a typed refusal, as in the reference.
  - **Problem in the reference:** An empty exclude list `{deny: []}` allows
    all tools, but it turns off the bridge and the prestart. The card saves
    it as "Custom selection saved"
    (`server/agents-bridge-switch.ts:301-304`;
    `src/components/bot-settings/ToolSelectionCard.tsx:28-30`). The release
    problem: "The size of the tool list of one turn" (v0.1.111, v0.1.160).
  - Why: Better than the reference. The compiler refuses the wrong state. In
    the reference, `{deny: []}` allows all tools. But it also turns off the
    agents bridge and the prestart, and Claude Code then needs the strict
    config. The card can save this value, and the status then says "Custom
    selection saved". The team file already maps it to "all tools".
  - Source: `packages/phone-protocol/src/tool-scope.ts:60-62`;
    `src/components/bot-settings/ToolSelectionCard.tsx:28-30`, `:59`;
    `server/agents-bridge-switch.ts:301-304`; `server/engine-prestart.ts:82`;
    `server/drivers/claude.ts:973-975`; `server/headless/team-file.ts:124-126`;
    `server/index.ts:2868-2874`.
- **P445 (decision, the new step after 16, `bot-core`, with P243). A bot and
  its scope are one write on each path.** Create, copy, the import of a
  backup and the apply of a team file give the scope to the create step. A
  copy keeps the scope of its source, also when a team member makes the
  copy. If it cannot, the copy is refused.
  - **Problem in the reference:** Team apply gives a new bot all tools
    between two requests. When the second request fails, the bot keeps all
    tools (`server/headless/team-apply.ts:223-229`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.178, v0.1.181).
  - Why: Better than the reference, and our rule of one transaction for each
    state change ("an access right in the wrong place"). Team apply makes the
    bot with all tools, then sends the scope in a second request. When the
    second request fails, the bot keeps all tools, and nothing deletes it.
    The import also creates the bot first and patches the scope after. The
    copy of a member loses the scope. The reference's own comment names the
    risk: "a later patch that failed would leave it unrestricted".
  - Source: `server/headless/team-apply.ts:223-229`;
    `server/team-backup.ts:184-198`; `src/lib/bot-duplicate.ts:1`, `:13-17`;
    `server/routes/bots-create.ts:135-140`, `:233-234`.
- **P446 (decision, the new step after 16, `bot-core` and `bot-engine`, new
  facts for P237). The support capability has three values, and the save
  refuses what the engine cannot apply.** The values: none, MCP only, and
  native and MCP. When the bot's driver cannot apply a scope, the save of
  that scope gets a typed refusal. The turn start checks again, because the
  engine of a bot can change. A driver with MCP only refuses `{allow: []}`.
  - **Problem in the reference:** The card saves a selection that the engine
    cannot apply. Then each later turn of that bot fails
    (`src/components/bot-settings/ToolSelectionCard.tsx:86-93`;
    `scripts/testing/tool-selection-ui.e2e.test.ts:73-78`). The release
    problem: "The size of the tool list of one turn" (v0.1.101, v0.1.133).
  - Why: Better than the reference. The reference saves such a scope, shows
    only a warning, and fails each later turn ("This selection will stop
    before sending a prompt"). New facts for P237: the table has 31 engines,
    and the user document lists fewer. The ACP core decides by the presence
    of a hook (`toolScopeSessionParams`), not by a flag.
  - Source: `shared/tool-scope-support.ts:4-24`;
    `src/components/bot-settings/ToolSelectionCard.tsx:32-35`, `:86-93`;
    `src/locales/en.json:7414-7415`;
    `scripts/testing/tool-selection-ui.e2e.test.ts:73-78`;
    `server/drivers/acp/core.ts:865-867`; `docs/tool-selection.md:99-103`.
- **P447 (decision, the new step after 16, `bot-core` and `bot-engine`). A
  narrowing reaches the running gate.** The gate is a process that the
  engine starts. At each `tools/call`, the gate asks `bot-core` for the
  current scope of the bot over a local socket. When the socket is gone, the
  gate refuses the call. Up to v0.1.194 the permission proxy of the
  reference used this pattern. Since v0.1.195 the Claude asks run
  in-process, so the socket design is ours (inference). A widening still
  waits for the next turn. The card text says
  exactly which tools stop at once.
  - **Problem in the reference:** When the person removes a tool, a tool
    behind a gate stays usable until the turn ends. Each gate got a copy of
    the scope at the turn start (`server/mcp-gate-config.ts:217`;
    `server/index.ts:7500`). The release problem: "The approval model
    changed" (v0.1.129).
  - Why: Better than the reference. In the reference, the engine gets a copy
    of the scope at the turn start, and each gate gets it in its
    environment. A tool behind a gate does not stop until the turn ends.
    Only host checks read the live scope: the calls of an app card, the
    `mcp_server` tool and the list of the computer choice tool. The text
    "removed access may stop sooner" does not say which tools stop. Cost:
    one local round trip for each call (inference).
  - Source: `server/index.ts:5973`, `:7500`, `:8309`, `:10165`;
    `server/contracts.ts:134-138`; `server/mcp-gate-config.ts:217`;
    `server/chat-apps-mcp.ts:305-317`; `server/host/mcp-chat.ts:94`;
    `src/locales/en.json:6500`; `docs/tool-selection.md:12-14`. At
    `68e42e6e61` the gate gets the scope in `OMB_GATE_TOOL_SCOPE`
    (`server/mcp-gate-config.ts:225`), and the turn reads it once at the
    start (`toolScopeForTurn`, `server/index.ts:2869`, `:7494`). The old
    socket pattern (`server/permission-proxy.ts`) is deleted
    (`963b643762`, v0.1.195). The asks now run in-process
    (`server/drivers/claude-asks.ts:140-141`).
- **P448 (plan, step 12, `bot-protocol`, with P194 to P203). Sub-names of
  our own tools, only if a tool takes an action argument.** If step 12 keeps
  one tool for each action, we need no sub-names. When one tool of our MCP
  server does several actions, each action has a sub-name. A selector can
  name a sub-name. The gate judges a call by the sub-name of its action. The
  tool list shows a tool when one of its sub-names is allowed. A delete is a
  tool of its own. The table goes in `bot-protocol::tool_scope`.
  - Why: follows the reference. Its rule: "a tool never does anything more
    destructive than each of its members did alone".
  - Source: `packages/phone-protocol/src/agents-tool-names.ts:1-5`, `:20-32`,
    `:45-67`, `:83-85`, `:89-99`;
    `packages/phone-protocol/src/tool-scope.ts:83-85`.
  - Note for the author: in the reference, when the own name of a tool is
    also one of its sub-names, a selector of that name allows only that
    action. `mcp:agents:x_search` does not allow `x_post`.
- **P449 (decision, later, `bot-engine`, new facts for P202). If we build
  the bridge, it stays on under a scope.** P202 keeps the bridge off for
  now. If a small local model brings it back, the gate judges a `use_tool`
  call by its target and the arguments of that target. Then the bridge does
  not need to go off under a scope.
  - **Problem in the reference:** Each selection turns off the bridge. So a
    bot with one tool removed gets all agent tools in full, 27 to 39 tools
    (`server/agents-bridge-switch.ts:301-304`;
    `docs/agents-tool-bridge.md:72-78`). The release problem: "The size of
    the tool list of one turn" (v0.1.111, v0.1.141).
  - Why: Better than the reference ("the size of the tool list of one
    turn"). In the reference, any scope turns off the bridge, so the list
    has all agent tools in full (27 to 39 tools, 43 to 57 KB). The gate of
    the reference already judges the `use_tool` target.
  - Source: `server/agents-bridge-switch.ts:301-304`;
    `server/mcp-gate.ts:315-320`; `server/mcp-gate-config.ts:211`;
    `docs/agents-tool-bridge.md:3-4`, `:72-78`.
  - v0.1.190: the cost of the problem reaches more bots. An
    OpenAI-compatible server marked `local: true` now gets the bridge by
    default, also behind a tunnel (`server/agents-bridge-switch.ts:40-47`,
    `:298-299` at `54a74441f`). A scope still turns the bridge off for it
    (`:301-304`). So a local model behind a tunnel gets the short list with
    no scope, and the full list of agent tools with any scope.
- **P450 (plan, the new step after 16, `bot-desktop`). The card follows the
  reference.** The card has the same modes, fields, hints and states. The
  save waits for the acknowledgement and is not optimistic. A late error
  never shows on another bot. Each refusal has a translated text, not the
  raw text of the parser.
  - **Problem in the reference:** The card shows the raw error of the
    parser, and the text is not translated
    (`src/components/bot-settings/ToolSelectionCard.tsx:89`). The release
    problem: none; this is a judgment call.
  - Why: follows the reference, with one change: the reference shows the
    raw text of the parser, and this text is not translated.
  - Source: `src/components/bot-settings/ToolSelectionCard.tsx:13`,
    `:37-49`, `:89`; `src/components/bot-settings/AccessSection.tsx:750`;
    `src/locales/en.json:7386-7418`.
- **P451 (plan, steps 9 and 16, `bot-engine`, new facts for P238). An
  engine that loads its own MCP servers refuses a scoped turn when it cannot
  prove that only our servers are on.** Under a scope, the driver turns off
  the own servers of the engine. Then it checks the result before it sends
  the prompt.
  - Why: follows the reference. Claude Code needs `--strict-mcp-config`.
    Codex turns off the servers of `config.toml` and checks `config/read`.
    One ACP engine (`server/drivers/acp/grok.ts`) checks `_x.ai/mcp/list`.
    Each refusal says "No prompt was sent".
  - Source: `server/drivers/claude.ts:973-979`;
    `server/drivers/codex.ts:443`, `:1214-1229`;
    `server/drivers/acp/grok.ts:573-602`. At `68e42e6e61`:
    `server/drivers/claude.ts:716-720`, `server/drivers/acp/grok.ts:579-610`
    (the list call at `:591`).
- **P452 (choice, step 16, `bot-engine`). One answer for a withheld tool and
  a missing tool in the directory.** The author chooses between this answer
  and the message of the reference.
  - **Problem in the reference:** The directory tells the bot that a hidden
    tool exists. It answers "excluded" for a withheld tool and "unknown" for
    a missing tool (`server/mcp-directory.ts:351-353`, `:513-515`). The
    release problem: none; this is a judgment call.
  - Why: Better than the reference: a small "access right in the wrong
    place". The reference tells the bot that a hidden tool exists. Against:
    the message of the reference helps the model to stop its tries.
  - Source: `server/mcp-directory.ts:351-353`, `:513-515`, `:548-550`,
    `:563-565`.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The update read the net change from `fa1a92378` to `54a74441f` (the tag
v0.1.190, 2026-12-01). The changes are in the section "Changes up to
`54a74441f` (v0.1.190)" of the research file. Each line number below is at
`54a74441f`. The label P1177 is temporary. The main session gives the
P-number.

- **P1177 (plan, step 16 and the new step after 16, `bot-engine`, with
  P443). The app-only filter is one step of the mount, before the scope,
  for each engine.** One function of `bot-engine::mcp` takes the tool list
  of a server. First it removes each tool whose `_meta.ui.visibility` leaves
  out `"model"`. Then it applies the scope. The gate, the chat driver and
  each driver that mounts a server directly call this function, and a test
  checks each mount path.
  - **Problem in the reference:** each MCP client removes app-only tools by
    itself: the gate, the remote proxy, the chat client and, since
    v0.1.190, the Pi extension (`server/mcp-gate.ts:395-398`;
    `server/mcp-remote-proxy.ts:214-217`;
    `server/drivers/chat-mcp-tools.ts:354`;
    `server/drivers/pi-mcp-extension.ts:727-729`). Before v0.1.190, the Pi
    extension did not, so a Pi bot got the app-only tools of a server that
    it mounted directly. A new client can forget the step in the same way.
    The release problem: "The size of the tool list of one turn" (v0.1.101,
    v0.1.111, and this case in v0.1.190).
  - Why: better than the reference. One step in one place gives the same
    list to each engine, and a scope narrows the same list.
  - Source: `server/mcp-app-observer.ts:63-72`;
    `server/drivers/pi-mcp-extension.ts:727-733`;
    `server/mcp-gate.ts:395-398`; `server/mcp-remote-proxy.ts:214-217`;
    `server/drivers/chat-mcp-tools.ts:354`.

## New proposals from the update to `eb9059671` (v0.1.193)

The update read the files of this feature that the owned commits of the
range `b73c43d5e..eb9059671` change. The changes are in the section
"Changes up to `eb9059671` (v0.1.193)" of the research file. The update
gives no new proposal for this plan.

## New facts from the update to `eb9059671` (v0.1.193)

Each line number below is at `eb9059671`.

- **P1177.** The fact holds at `eb9059671`. The gate still removes each
  app-only tool from a list before the scope filter, and each client still
  does it by itself. Only the lines move: `server/mcp-gate.ts:395-398` is
  now `:395-404` (the filter at `:403`), and
  `server/drivers/chat-mcp-tools.ts:354` is now `:356`. The scope filter
  of the gate follows at `server/mcp-gate.ts:405-413`.
- The "Always allow" key of a generic ACP ask changes
  (`server/provider-tool-allow.ts:36-53`, `:55-68`). This is an approval
  fact, not a scope fact. The plan of
  [`custom-mcp-servers.md`](custom-mcp-servers.md) owns the keys. No
  proposal here changes.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.195)".
Each line of the reference here is at `26a102f16`. The P-numbers are one
sequence with [`custom-mcp-servers.md`](custom-mcp-servers.md) and
[`agent-tools.md`](agent-tools.md). The main session gives the P-numbers.

- **P1491 (plan, step 12 and the new step after 16, `bot-engine`, with
  P448). The tool search keeps the scope, as in the reference.** When a
  turn reaches tools through a search, the runtime judges the scope in this
  order:
  1. A call to the search tools is judged by the tool that it names, with
     its own arguments, before the search answers.
  2. The search catalog holds only the tools that the scope allows.
  3. A tool found by the search runs through the same call path as a
     listed tool, with its approval card.
  - Why: follows the reference. The gate checks the scope first
    (`server/mcp-gate.ts:347-361`), then answers its own search
    (`:369-379`), and builds the catalog after the scope filter
    (`:454-462`, `:463-468`). Pi filters each server's tools by the scope
    before the menu (`server/drivers/pi-mcp-extension.ts:768`), and a
    searched call runs the same `run` step with the scope check and the
    card (`:728-731`).
  - Source: the section "Changes up to `26a102f16`", change 4.

## New facts from the update to `26a102f16` (v0.1.195)

Each line number below is at `26a102f16`. No proposal of this file is now
wrong or not needed.

- **P237 (in [`custom-mcp-servers.md`](custom-mcp-servers.md)).** The
  support table drops `grokAgent` and `cursorAgent` and adds the SDK
  coding engine as `grokBuild: "mcp"` (`shared/tool-scope-support.ts:5`).
  It has 30 entries now, and it is still keyed by driver kind. The new
  engine came with an edit of this table, the same pattern that P237
  avoids.
- **P451.** (Wrong at v0.1.198: the engine returned in `9364a21d41`,
  v0.1.196, and the third example is live again at
  `server/drivers/acp/grok.ts:579-610`. See "Corrections at `68e42e6e61`".)
  The third example of P451 is gone: the engine of
  `server/drivers/acp/grok.ts` is deleted (`08555d2757`). P451 still holds
  for Claude Code and Codex. The SDK coding engine loads none of the
  person's or the project's settings under a scope, "so only the selected
  servers are there" (`server/drivers/grok-build/driver.ts:68-74`). That
  is a fourth case of the same rule.
- **P449.** No change. A scope still turns the bridge off. The tool search
  of the chat driver, Pi and Codex covers MCP servers, not the agents
  bridge.
- **P1177.** The lines move: the app-only filter of the gate is
  `server/mcp-gate.ts:444-453`, its scope filter `:454-462`, and
  `server/drivers/chat-mcp-tools.ts:356` is `:368`.
- **The native narrowing on ACP.** (Wrong at v0.1.198: the xAI CLI
  engine implements the hook again, `server/drivers/acp/grok.ts:569`.)
  No ACP engine implements
  `toolScopeSessionParams` now (`server/drivers/acp/core.ts:100`,
  `:852-854`). A native scope on an ACP engine is always refused.

## Corrections at `68e42e6e61` (v0.1.198)

Batch 23 checked the notes of batches 20 to 22 for this file against
`68e42e6e61`, the tag v0.1.198. Each line number below is at that commit.
The research file has the section "Changes up to `68e42e6e61`
(v0.1.198), batch 23".

- **P447.** The rationale named the socket of the permission proxy as a
  pattern of the reference. That file is deleted (`963b643762`,
  v0.1.195). The Claude asks now run in-process
  (`server/drivers/claude-asks.ts:140-141`, mounted at
  `server/drivers/claude.ts:1013`). P447 still holds: each gate still gets
  a copy of the scope at the turn start (`server/mcp-gate-config.ts:225`;
  `server/index.ts:7494`). The socket design is now ours, not a pattern
  of the reference (inference).
- **P451.** The third example is live again. The xAI CLI engine returned
  in `9364a21d41` (v0.1.196). It checks `_x.ai/mcp/list` before the
  prompt (`server/drivers/acp/grok.ts:579-610`, the call at `:591`). The
  wait is 30 seconds in all and 10 seconds for each request
  (`server/mcp-http.ts:41`; `grok.ts:591`). The Claude refusal is at
  `server/drivers/claude.ts:716-718`. P451 now has four live examples:
  Claude Code, Codex, the xAI CLI engine and the SDK coding engine.
- **The native narrowing on ACP.** The xAI CLI engine implements
  `toolScopeSessionParams` again (`server/drivers/acp/grok.ts:569-575`).
  So a native scope on that ACP engine is not always refused.
- **P237.** The support table has 31 entries again, with `grokAgent:
  "native-and-mcp"` (`shared/tool-scope-support.ts:5`). Batch 21 recorded
  this in the research file. The return of the engine came with an edit of
  this table, which is the pattern that P237 avoids.

### New proposals of batch 23

- **P1656 (decision, step 16, `bot-engine`). A question tool that the
  scope excludes is not listed, and a change of it starts a new
  session.** When the scope excludes our question tool, the driver
  lists no question tool. The model never sees a tool that it cannot
  call. The permission "may ask questions" is part of the key of a warm
  session, so a change of it closes that session.
  - Why: follows the reference. Since v0.1.195 the Claude ask server has
    no tool when the scope does not allow `mcp:ogb:ask_user`
    (`server/drivers/claude-asks.ts:141`, `:160`). The process key holds
    `questions: allowsQuestions(turn.toolScope)`
    (`server/drivers/claude.ts:882`, `:1792-1794`). Before v0.1.195 the
    tool was refused with a text at the call. A listed tool that always
    refuses costs a model turn.
  - Source: `server/drivers/claude-asks.ts:140-161`;
    `server/drivers/claude.ts:882`, `:912`, `:1013`.

## New facts and proposals from the update to `741b0e8684` (after v0.1.198)

Each line of the reference here is at `741b0e8684` (upstream main,
2026-12-07). The research file has the section "Changes up to
`741b0e8684` (after v0.1.198)".

- **P1491.** One more case follows the rule. On the native Antigravity
  CLI, a session over its tool budget can now move a relay of the
  person's own server to a tool search (commit `eff5af5beb`). The remote
  proxy keeps the earlier `toolScope` in its new directory value
  (`server/drivers/session-tool-budget.ts:169`, `:173-181`), and the gate
  in a search still judges `call_tool` by the tool that it names
  (`server/mcp-gate.ts:358`).

- **P1725 (decision, step 12 and the new step after 16, `bot-engine`, with
  P1491). A tool that runs other tools is judged by each tool that it
  runs.** A tool that runs a list of steps, such as a browser script or a
  phone batch, is allowed only when the scope allows the outer tool and
  each step tool that it can call. Each step goes through the same scope
  check as a direct call, and a step that the scope refuses ends the
  script with a typed refusal.
  - **Problem in the reference:** the new browser tool
    `agent_browser_script` (commit `a4962d2749`) runs each step through
    the browser router (`server/browser/engines.ts:307-311`). The scope
    has a rule for the phone batch only
    (`packages/phone-protocol/src/tool-scope.ts:79-82`), and no file in
    `server/browser` reads a tool scope. The gate and the chat driver
    check only the name of the outer call (`server/mcp-gate.ts:358`;
    `server/drivers/chat-mcp-tools.ts:755`, `:785`). So a scope that
    allows the script and denies `agent_browser_eval` does not stop an
    eval step inside a script (derived from the code, not run). The
    release problem is "The approval model changed" (section 5 of
    `changelog.md`).
  - Why: a scope that a tool can step around is not a scope. Two checks
    (on the list and on each step) cost little, and the rule is the same
    for each tool that runs other tools.
  - Options:
    - (a) Follow the reference: a special rule for each batch tool.
    - (b) This proposal: one rule for each tool that runs other tools,
      and a check on each step.

## New facts from the update to `551b3a887f` (v0.1.199 and after)

Each line of the reference here is at `551b3a887f` (upstream main,
2026-12-08, after the tag v0.1.199). The research file has the section
"Changes up to `551b3a887f` (v0.1.199 and after)".

- **P1491 (the scope at each layer).** On the Claude driver, a front of
  saved lists now sits before the gate (commit `bfefcb28e6`). The rule
  of P1491 still holds.
  - The front holds each call until the real server lists its tools
    (`server/mcp-list-front.ts:206-215`). Then the call goes to the gate,
    which checks the scope (`server/mcp-gate.ts:352`, `:406`).
  - The saved list is the list after the scope filter of the gate
    (`out`, `server/mcp-gate.ts:408`).
  - A change of the scope gives another file, because the file name
    hashes the whole mount spec (`server/mcp-list-cache.ts:43-46`;
    inference).
  - Our version of this front (P1770 in
    [`agent-tools.md`](agent-tools.md)) keeps the same order: the scope
    check comes after the front and before the server.
- **The person's own server.** The gate removes the two new variables of
  the reference from the environment of the person's server
  (`server/mcp-gate.ts:246-247`). Our gate gives the person's server no
  variable of our own.

## New facts and proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line of the reference here is at `3597bf62b6` (the tag v0.1.201,
2026-12-10). The research file has the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". P1815 to P1817 are in
[`agent-tools.md`](agent-tools.md).

- **P1656 (a question tool that the scope excludes).** The lines moved,
  and the tool changed (commit `55e166825a`).
  - The ask server lists `ask_user` only when the scope allows it
    (`server/drivers/claude-asks.ts:175`). The tool now takes up to 4
    questions (`:139-157`).
  - `allowsQuestions` is at `server/drivers/claude.ts:1791-1793` (was
    `:1792-1794`). The key of the process holds it at `:882`. The ask
    server is mounted at `:1013`.
  - New: the scope removes only our tool. The native tool
    `AskUserQuestion` of Claude Code stays when the scope excludes
    `ask_user`, because Claude is an `mcp` engine
    (`shared/tool-scope-support.ts:7`). `claudeCanUseTool` sends each
    `AskUserQuestion` call to a question card with no scope check
    (`server/drivers/claude-asks.ts:117-119`). So the reference does not
    reach the aim of P1656 for Claude: the bot can still ask. P1814
    covers this.
- **P445.** `memberBotCreateViolation` is at `server/request-auth.ts:726`.
  P445 does not cite it. No change.
- **The support table.** The new ACP engine Qoder has `none`
  (`shared/tool-scope-support.ts:10-11`). It loads MCP servers from its
  own settings. The table is still keyed by the driver
  (see the main finding of this file).

- **P1814 (decision, step 16, `bot-engine`, with P1656). One
  question tool for each turn, chosen from our data only.** A driver
  capability says that an engine has a native question tool and that the
  driver can remove it. When the scope allows our question tool, the
  driver removes the native one. When the scope excludes our question
  tool, the driver removes the native one too. The choice uses only
  the scope and the engine settings that we store. It reads no file of
  the person.
  - **Problem in the reference:** the choice reads the files of the
    person, and the scope does not reach the native tool.
    - `unusableBuiltIns` removes `AskUserQuestion` only when no rule in a
      settings file may deny `mcp__ogb__ask_user`
      (`server/drivers/claude-unusable-tools.ts:88-90`). It reads
      `.claude/settings.json` and `settings.local.json` in the work
      folder and each folder above it, the person's own
      `~/.claude/settings.json` and the managed policy files (`:67-84`).
      It reads the person's file also when the CLI reads only project
      settings (`server/drivers/claude.ts:714`; comment at
      `claude-unusable-tools.ts:65-66`).
    - A file that it cannot read keeps the native tool (`:53-63`). So the
      tool list of a bot depends on files that the person can change at
      any time.
    - The list is part of the key of the process
      (`server/drivers/claude.ts:862`, `:1781-1789`). A change in one of
      these files between two turns starts a new process. Derived: the
      prompt cache is lost.
    - A scope that excludes `ask_user` keeps `AskUserQuestion`
      (`shared/tool-scope-support.ts:7`; `claude-unusable-tools.ts:88`).
      Its calls still reach the person as a question card
      (`server/drivers/claude-asks.ts:117-119`).
    - The reads are synchronous, at each turn start (`:53-63`, `:70-84`).
    - The problems are "The person's own engine config reaches the bots"
      (v0.1.104, v0.1.170) and "The size of the tool list of one turn"
      (v0.1.101, v0.1.111) of section 5 of `changelog.md`.
  - Why: a turn that is isolated from the setup of the person must not
    change with the files of the person, so our data alone decides. One question tool saves the bytes of the other
    on each model call. The comment of the reference gives about 4.6 KB
    for `AskUserQuestion` (`claude-unusable-tools.ts:15-16`; not
    measured).
  - Options:
    - (a) Follow the reference: read the settings files of the person.
    - (b) This proposal: decide from the scope and our engine settings.
    - (c) Keep both tools in each turn. This costs the bytes of the
      native tool on each model call.
  - Source: `server/drivers/claude-unusable-tools.ts:15-17`, `:41-91`;
    `server/drivers/claude.ts:714-715`, `:862`, `:1781-1793`;
    `server/drivers/claude-asks.ts:117-119`, `:139-176`;
    `shared/tool-scope-support.ts:7`.
