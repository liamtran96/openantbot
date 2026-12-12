# Tool selection for each bot

The research record of one feature of the reference project: the allow and
deny lists of a bot for native tools and MCP tools, the selector syntax, the
sub-names of the agent tools, the MCP gate, the "Tool selection" card of the
Access settings, and the table of engine support.

- Reference project: the local clone, five commits.
  - `83d18e3af`: all parts, unless the text names another commit.
  - `54a74441f` (2026-12-01, the tag v0.1.190): the section "Changes up to
    `54a74441f` (v0.1.190)" and each statement that has the mark "(changed
    in v0.1.190)". A line number with "at `54a74441f`" is at that commit.
    The commits from `83d18e3af` to `fa1a92378` are not read yet for this
    file.
  - `eb9059671` (2026-12-03, the tag v0.1.193): the section "Changes up
    to `eb9059671` (v0.1.193)". A line number in that section is at
    `eb9059671`. The commits from `54a74441f` to `b73c43d5e` are not read
    for this file.
  - `26a102f16` (2026-12-05, the tag v0.1.195): the section "Changes up
    to `26a102f16` (v0.1.195)". Updated on 2026-12-05 to commit
    `26a102f16`, the tag v0.1.195. Only what the range
    `eb9059671..26a102f16` changes was updated.
  - `2bd09a761d` (2026-12-06, the tag v0.1.197): the section "Changes up
    to `2bd09a761d` (v0.1.197)". Updated on 2026-12-06 to commit
    `2bd09a761d`. Only what the range `26a102f16..2bd09a761d` changes was
    updated.
  - `68e42e6e61` (2026-12-06, the tag v0.1.198): the section "Changes up
    to `68e42e6e61` (v0.1.198), batch 23". Batch 23 checked the notes
    of batches 20 to 22 for this file against `68e42e6e61`.
  - `741b0e8684` (2026-12-07, upstream main after v0.1.198): the section
    "Changes up to `741b0e8684` (after v0.1.198)". Only what the range
    `68e42e6e61..741b0e8684` changes was updated.
  - `551b3a887f` (2026-12-08, upstream main after the tag v0.1.199): the
    section "Changes up to `551b3a887f` (v0.1.199 and after)". Only what
    the range `741b0e8684..551b3a887f` changes was updated.
  - `3597bf62b6` (2026-12-10, the tag v0.1.201, with v0.1.200,
    `a475ee0999`, in the range): the section "Changes up to `3597bf62b6`
    (v0.1.200 and v0.1.201)". Only what the range
    `551b3a887f..3597bf62b6` changes was updated.
- Group of `reference-features.md`: later. Crates that get the port:
  `bot-protocol`, `bot-engine`, `bot-core`, `bot-desktop`.
- Method: 10 readers in two workflows. Each reader read its files and wrote
  a report. The lead read some files in full and checked the key claims
  against the code (section 9 lists the checks).
- Release v0.1.181 (2026-11-25) has no change to tool selection. One line
  is about the tool connection of an engine: "Antigravity CLI: bots keep
  their team, browser and connected-apps tools from the first message."

## 1. In short

A bot of the reference project gets many tools in each turn: the tools of
its engine, the tools of the project, and the tools of MCP servers. **Tool
selection** lets the owner make this list smaller for one bot. The main
reason is a local model with a small context window. A second reason is to
keep a tool away from a bot.

The terms:

- **Native tool**: a tool that the engine itself has, for example `read` in
  Pi or `read_file` in the xAI CLI engine.
- **MCP tool**: a tool that an MCP server gives. MCP (Model Context
  Protocol) is the JSON-RPC protocol between an engine and a tool server.
- **Selector**: one line that names tools. `native:read` names one native
  tool. `mcp:mail:read_notes` names one tool of the server `mail`.
  `native:*` and `mcp:mail:*` name all tools of that group.
- **Allow list** (`allow`): when it is present, the bot gets only the tools
  that it names. An empty allow list gives no tools.
- **Exclude list** (`deny` in the data, "Exclude" in the UI): the bot never
  gets a tool that it names. Exclude wins over allow.
- **Tool scope** (`toolScope`): the stored value `{allow?, deny?}` on the
  bot. No value means "all current tools".
- **Gate**: a small process between the engine and one MCP server. It
  removes excluded tools from each tool list and refuses a call to an
  excluded tool before the server sees it.
- **Agent tools**: the tools of the project itself, on the MCP server
  `agents`. Some of them do several actions.
- **Sub-name** (the code says "member"): the name of one action of an agent
  tool. For example, the tool `trigger` has the sub-names `create_trigger`
  and `manage_trigger`. A selector can name a sub-name.
- **Support level**: what an engine can apply. `native-and-mcp` engines
  apply all selectors. `mcp` engines apply only MCP selectors, so `native:*`
  must stay in the allow list.
- **Widen** and **narrow**: a change that gives a bot more tools widens.
  A change that removes tools narrows. The two have different save rules.
- **Bridge**: an option that lists a short set of agent tools and two
  extra tools, `find_tool` and `use_tool`, to reach the rest.
- **Directory mode**: a large MCP server is shown as three tools,
  `search_tools`, `describe_tool` and `call_tool`.

### What the earlier research files already cover

Do not read this file as a full repeat. These files already cover parts of
the feature:

- [`custom-mcp-servers.md`](custom-mcp-servers.md), section 3.6 and
  sections 4.2 and 5.3: the selector grammar, the limits, "deny wins", a bad
  scope allows nothing, the 409 at turn start, widen after the save and
  narrow at once, owner-only changes, the gate steps, the drop of servers
  in `turn-mcp.ts`, the support table, and a short note on the card.
  Proposals P237 (support as a capability) and P243 (only the person
  widens) come from it.
- [`approval-levels.md`](approval-levels.md): tool selection is not an
  approval level. Since v0.1.195 the Claude ask tool reads the scope
  in-process (section "Changes up to `68e42e6e61` (v0.1.198), batch 23",
  item 1).
- [`agent-tools.md`](agent-tools.md): the 128-tool limit, the bridge, the
  directory and their switches. It records that any tool selection turns
  the bridge off (`:821-822`) and the gate test of `use_tool` (`:1244`).
- [`connected-apps.md`](connected-apps.md): the per-tool grants of a
  connected app (`connectorTools`). This is a different allow list. It
  notes that only a wider `toolScope` waits for the save (`:1451`). Its
  open point "Whether the per-bot `toolScope` design ... shipped as
  written" (`:1586`) gets its answer here: mostly yes. The differences are
  the save during a turn (section 3.3), the sub-names (section 3.2) and
  the support table (section 3.6).
- [`turn-limits.md`](turn-limits.md): the limits of one turn. Tool
  selection has no limit of its own on the number of tools.

This file adds:

1. the sub-names and aliases of the agent tools, and how a call is judged
   by its action (section 3.2).
2. the phone batch rule, the mount test `canUseMcpServer` and the widen
   test `toolScopeWidens` in full (section 3.1).
3. how each engine applies the scope: Claude Code, Codex, the ACP core,
   the xAI CLI engine, Pi and the chat driver (section 3.6).
4. the gate details: the call target, the directory mode and the remote
   proxy (section 3.7).
5. which checks read the live scope during a turn, and which use the copy
   from the turn start (section 3.8).
6. the effects of any scope, also one that allows all tools, on the
   prestart and Claude Code (section 3.5). The bridge part is already in
   `agent-tools.md:821-822`.
7. the create, duplicate, backup and team-file paths (section 3.4).
8. the card, its text and its states (section 5).
9. the documents of the reference and their differences from the code.

Border: the bot profile, the skills and the recovery are other features of
this batch. This file names them only.

## Changes up to `54a74441f` (v0.1.190)

This file was read at `83d18e3af`. It keeps that commit. The commits from
`83d18e3af` to `fa1a92378` are not read yet for this file. They belong to
the catch-up batch. This section gives the net change
`git diff fa1a92378 54a74441f` of the files that this feature cites.
`54a74441f` is the tag v0.1.190 (2026-12-01), so each commit here is in
v0.1.190. Each line number in this section is at `54a74441f`.

The core files of this feature have no diff in this range:
`packages/phone-protocol/src/tool-scope.ts`,
`packages/phone-protocol/src/agents-tool-names.ts`,
`shared/tool-scope-support.ts`, `ToolSelectionCard.tsx`,
`server/mcp-gate.ts`, `server/mcp-gate-config.ts`,
`server/drivers/turn-mcp.ts`, `server/mcp-directory.ts`,
`server/mcp-remote-proxy.ts`, `server/engine-prestart.ts`,
`server/chat-apps-mcp.ts`, `src/lib/bot-duplicate.ts`,
`server/routes/bots-create.ts`, the team file and team apply, the xAI CLI engine and the
permission proxy. The save route and the store change only in other
fields. `toolScope` is still not a field that a Team Cloud editor can send
(`server/request-auth.ts:602-604`).

1. **Pi skips app-only MCP tools before the scope test** (`e5843ea27`,
   `ec39f5a5f`). The Pi extension does not register a tool whose
   `_meta.ui.visibility` leaves out `"model"`
   (`server/drivers/pi-mcp-extension.ts:727-729`; `modelVisible`,
   `server/mcp-app-observer.ts:63-72`). Then the scope test runs as before
   (`server/drivers/pi-mcp-extension.ts:733`). The gate, the remote proxy
   and the chat client already removed these tools
   (`server/mcp-gate.ts:395-398`, `server/mcp-remote-proxy.ts:214-217`,
   `server/drivers/chat-mcp-tools.ts:354`). Before, a Pi bot got the
   app-only tools of a server that it mounted directly. Sections: 3.6 (Pi,
   point 3). Problems of section 5: fixes a case of "The size of the tool
   list of one turn".
2. **The Pi extension is a full MCP Apps client** (`e5843ea27`,
   `ec39f5a5f`). It announces the MCP Apps extension, and it tries again
   without it only when the server refuses
   (`server/drivers/pi-mcp-extension.ts:241-264`, `:705`). It keeps each
   block of a tool result (`server/mcp-tool-content.ts:18-51`). The three
   layers of the scope do not change. Only their lines move (section 3.6,
   Pi). Problems of section 5: none.
3. **A server marked local gets the tool bridge** (`b14f59343`). An
   OpenAI-compatible server with `local: true` in its config now counts as
   a local model, also behind a tunnel
   (`server/agents-bridge-switch.ts:40-47`;
   `server/drivers/openai-compat.ts:125-127`). A local model gets the bridge
   also when the switch is off (`server/agents-bridge-switch.ts:298-299`).
   A tool selection still turns the bridge off (`:301-304`). Sections: 3.5
   (point 5). Problems of section 5: fixes a case of "The size of the tool
   list of one turn" for a local model behind a tunnel. A scope still
   removes that gain (section 8, point 5).

These commits touch a file that this feature cites, but change no fact of
it: `88bd43fbc` (the `mcp_server` listing tells if the return address of a
sign-in is the default; the scope checks stay at
`server/host/mcp-chat.ts:94`, `:114`), `58fc2e23e` (a "keep desktop
running" row in the "works on" card of Access; the Tool selection card is
at `src/components/bot-settings/AccessSection.tsx:752`), and the commits
that change other fields of `server/routes/bot-patch.ts`,
`server/request-auth.ts`, `server/store.ts`, `server/team-backup.ts` and
`server/drivers/chat-mcp-tools.ts`.

## Changes up to `eb9059671` (v0.1.193)

One reader read, from the range `b73c43d5e..eb9059671`, the files
`mcp-gate.ts` and `chat-mcp-tools.ts` of `52e796a49`,
`provider-tool-allow.ts`, `mcp-tool-schema.ts`, `tool-list-budget.ts` and
`tool-schema-profile.ts` of `fae1b3d89`, and
`server/routes/internal-mcp.ts` of `81bd2fee9`. Each of these commits is
in the tag v0.1.193 and in no earlier tag. Each line number in this
section is at `eb9059671`. The commits from `54a74441f` to `b73c43d5e`
are not read for this file. The scope rules (`tool-scope.ts`, the gate
call check and the list filter) do not change in what they decide.

1. **The "Always allow" key of a generic ACP ask** (`fae1b3d89`). An ACP
   engine can ask for a tool with a generic name and name the tool only in
   its summary ("Run mcp_<server>_<tool>"). `providerRequestTool` now
   finds the server and the tool from the summary. It accepts the result
   only when exactly one configured server or built-in bridge fits the
   name (`server/provider-tool-allow.ts:36-53`). The key is
   `provider-tool:<instance>:<server>:<tool>:<fingerprint of the server
   config>` (`:55-68`). The host builds the key with this
   function (`server/index.ts:6441-6447`, read in the range 6430-6460).
   `providerToolAllowKey` (`:70-77`) is the old entry point. The cite
   `provider-tool-allow.ts:37-47` of section 3.9 is now `:55-77`. The
   scope check of the gate does not change. Problems of section 5: none.
2. **The gate trims a tool result in a new way** (`52e796a49`). This file
   does not describe the trim. [`agent-tools.md`](agent-tools.md) and
   [`custom-mcp-servers.md`](custom-mcp-servers.md) own it. The scope
   checks of the gate keep their order: the call check
   (`server/mcp-gate.ts:322-336`), the app-only filter (`:395-404`), the
   scope filter of the list (`:405-413`), the schema fit (`:414-416`),
   then the tool limit and the share of the session (`:422-427`).
3. **The protected tools of the list budget** (`fae1b3d89`).
   `request_credential` and the three `COMPOSIO_*` entry tools are
   protected now (`server/tool-list-budget.ts:44-47`). Under a profile
   with a list budget, `fitToolList` cuts their schema last
   (`server/mcp-tool-schema.ts:108-138`, `:116-118`). This does not change
   which tools a scope lets through.
4. **`internal-mcp.ts`** (`81bd2fee9`). The route decides who the other
   bots are from `audienceOf` now (`server/routes/internal-mcp.ts:95-110`,
   `server/department-access.ts:108-116`). A search of the file finds no
   `toolScope`. This changes no fact of this file.

Cited lines that move by `eb9059671`. The code at each new line is the
same.

| Cite | Line at `eb9059671` |
|---|---|
| `server/mcp-gate.ts:395-398` at `54a74441f` (point 1 of the section above) | `:400-403` |
| `server/drivers/chat-mcp-tools.ts:354` at `54a74441f` (the same point) | `:356` |
| `server/provider-tool-allow.ts:37-47` (section 3.9) | `:55-77` |

Line counts at `eb9059671`: `server/mcp-gate.ts` 446 (428 at `83d18e3af`,
441 at `54a74441f`), `server/provider-tool-allow.ts` 84,
`server/drivers/chat-mcp-tools.ts` 1000.

## Changes up to `26a102f16` (v0.1.195)

This section covers the range `eb9059671..26a102f16`. `eb9059671` is the
tag v0.1.193, and `26a102f16` is the tag v0.1.195. Each line number in this
section is at `26a102f16`. This update read the owned commits `b13a408317`
and `dfd5e0fe70` whole (backend files), the diff of
`shared/tool-scope-support.ts` in `08555d2757`, and the diff of each cited
file that the range changes. The scope rules (`tool-scope.ts`, the call
check of the gate and the filter of the list) do not change in what they
decide.

The release note of v0.1.194 says that the two retired engines are now
one SDK coding engine, and that this engine has no approval cards of the
reference.
Release note of v0.1.195 (section "MCP"): "Tool search on every engine
except Antigravity and other ACP engines".

1. **The support table loses two engines and gets one** (`08555d2757`).
   - `grokAgent` (`native-and-mcp`, the retired ACP coding CLI of
     `server/drivers/acp/grok.ts`) and `cursorAgent` (`mcp`) are gone. The
     SDK coding engine is new, as `grokBuild: "mcp"`
     (`shared/tool-scope-support.ts:5`).
   - The table now has 30 entries: 10 `native-and-mcp` and 20 `mcp`
     (`:4-9`).
   - So an engine that runs code and reads native tools no longer accepts
     a native narrowing. A scope that narrows native tools on the SDK
     coding engine gets "native tool selection is not supported by this
     engine" (`:16-21`).
   - Problem of section 5: "A feature added, then removed or reversed".
     The inline profile of the retired CLI (section 3.6) is gone with it.
2. **No ACP engine can narrow native tools now** (`08555d2757`). The ACP
   core keeps the hook `toolScopeSessionParams` (`server/drivers/acp/core.ts:100`)
   and its refusal (`:852-854`). A search of `server/` at `26a102f16`
   finds no engine that implements the hook. Before, only the retired CLI
   had it.
3. **The SDK coding engine and a tool selection** (`08555d2757` and the
   commits of v0.1.194). With a tool selection, the engine loads none of
   the person's or the project's settings of its SDK, "so only the
   selected servers are there" (`server/drivers/grok-build/driver.ts:68-74`).
   It gets the servers of the turn in the ACP form, so each server is
   behind a gate with the scope (`server/drivers/grok-build/agent-host.ts:76-84`;
   section 3.6, "ACP core"). The SDK raises no approval requests
   (`server/drivers/grok-build/driver.ts:62-63`).
4. **The tool search keeps the scope** (`dfd5e0fe70`). The commit adds a
   search to the gate of a command server, and one search for Pi.
   - The gate: the call check of the scope comes first
     (`server/mcp-gate.ts:347-361`). Then the gate answers its own
     search (`:369-379`). It builds the search catalog from the list after
     the scope filter (`:454-462`, then `:463-468`). So the catalog holds
     only allowed tools.
   - Pi: the extension filters each server's tools by the scope before
     the menu (`server/drivers/pi-mcp-extension.ts:768`). A call through
     the search runs the same `run` step, with the scope check and the
     approval card (`:728-731`). The names of the search tools pass the
     active-tool filter (`:636`, `:846`).
   - The chat driver: no change to the scope checks. A scope still turns
     off the merge of two servers at the same address
     (`server/drivers/chat-mcp-tools.ts:543`).
   - [`agent-tools.md`](agent-tools.md) owns the tool menu.
5. **The selection of one bot holds up to 100 servers** (`b13a408317`).
   A bot update refuses more than 100 names (`server/routes/bot-patch.ts:400-401`).
   The tool scope has its own limits, which do not change.

Cited lines that move by `26a102f16`. The code at each new line is the
same.

| Cite at `eb9059671` | Line at `26a102f16` |
|---|---|
| `server/mcp-gate.ts:322-336` (the call check) | `:347-361` |
| `server/mcp-gate.ts:395-404` (the app-only filter) | `:444-453` |
| `server/mcp-gate.ts:405-413` (the scope filter of the list) | `:454-462` |
| `server/mcp-gate.ts:414-416` (the schema fit) | `:470-472` |
| `server/mcp-gate.ts:422-427` (the tool limit and the share) | `:478-483` |
| `server/drivers/chat-mcp-tools.ts:356` | `:368` |
| `server/index.ts:6441-6447` | `:6434-6440` |
| `server/department-access.ts:108-116` | `:116-124` |

Line counts at `26a102f16`: `server/mcp-gate.ts` 502,
`server/drivers/chat-mcp-tools.ts` 931, `shared/tool-scope-support.ts` 24.
The file `server/drivers/acp/grok.ts` is deleted, so each cite of it in
this file is a cite of a file that no longer exists.

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the commits of the range `26a102f16..2bd09a761d`
(batch 21) that change this feature. Each line number in this section is at
`2bd09a761d`, the tag v0.1.197. The lead checked the key claims against
the code.

1. **The support table gets `grokAgent` again** (commit `9364a21d41`,
   v0.1.196). The ACP coding CLI of `server/drivers/acp/grok.ts` comes
   back with `grokAgent: "native-and-mcp"` (`shared/tool-scope-support.ts:5`).
   The table has 31 entries: 11 `native-and-mcp` and 20 `mcp`. The native
   narrowing of this engine is its curated profile `grokToolScopeProfile`
   (`server/drivers/acp/grok.ts:348-372`), the same code as at
   `eb9059671`. The adapter sets `toolScopeSessionParams` and
   `toolScopeCacheKey` again (`grok.ts:569`, `:576`). So each cite of
   `grok.ts` in this file at `eb9059671` describes live code again, with
   the line map of item 1 of the section of v0.1.197 of
   [`acp-engine-details.md`](acp-engine-details.md). The UI of the
   "Tool selection" card names this engine again (one UI change, not read).
2. **An own server behind a tool-selection gate keeps its place in the
   tool budget** (commit `d127b14d0d`, v0.1.196). On the native
   Antigravity CLI, a session over its tool budget makes the relayed
   servers yield first (changed after v0.1.198: a relay of the person's
   own server can go to a tool search first, see "Changes up to
   `741b0e8684` (after v0.1.198)", item 1). A server of the reference
   that a tool selection puts behind the MCP gate is relayed too, but it does not yield.
   `gatedOwnList` finds it by the `OMB_GATE_UPSTREAM` of the gate and reads
   the list of the own server behind it
   (`server/drivers/session-tool-budget.ts:47-57`, `:77-78`, `:90-92`).
   The share is sized from the relay's recorded list, else from that list
   (`:78`). This does not change which tools a scope lets through.
   [`agent-tools.md`](agent-tools.md) has the whole change of the budget.

Statements of this file that the range makes wrong (the line is the line
of this file):

| Line | Old text | At `2bd09a761d` |
|---|---|---|
| 265, 703 | The table has 30 entries: 10 `native-and-mcp` (no `grokAgent`) and 20 `mcp` | 31 entries: 11 `native-and-mcp` with `grokAgent`, and 20 `mcp` with `grokBuild` and no `cursorAgent` (item 1) |
| 322-323 | `server/drivers/acp/grok.ts` is deleted | It is back (item 1) |

Cited lines of the section of v0.1.195 that move by `2bd09a761d`:
`server/drivers/acp/core.ts:100` is now `:101`, and
`server/routes/bot-patch.ts:400-401` is now `:424-425`.
`shared/tool-scope-support.ts:5` changed (item 1). The file has 24 lines.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

This section applies the notes that batches 20, 21 and 22 left for this
file. Each line number in this section is at `68e42e6e61`, the tag
v0.1.198. The lead read each cited line at that commit. The range
`2bd09a761d..68e42e6e61` does not change the scope rules, the gate or the
support table.

1. **The Claude ask tool reads the scope in-process** (commit
   `963b643762`, v0.1.195). The update to v0.1.195 did not record this
   change. The Claude driver now runs on the Claude Agent SDK. The file
   `server/permission-proxy.ts` is deleted, and the variable
   `OMB_PERMISSION_TOOL_SCOPE` is gone.
   - The SDK MCP server `ogb` runs inside the server process
     (`claudeAskServer`, `server/drivers/claude-asks.ts:140-161`). The
     driver mounts it at each turn with the scope
     (`server/drivers/claude.ts:1013`).
   - When the scope does not allow `mcp:ogb:ask_user`, the server has no
     tool (`claude-asks.ts:141`, `:160`). The model does not see the
     tool, so no refusal text exists now.
   - The process key holds `questions: allowsQuestions(turn.toolScope)`
     (`claude.ts:882`, `:1792-1794`). So a change of this permission gives
     a new process.
   - Approvals use the SDK callback `canUseTool`
     (`claude.ts:1014`). No socket and no broker process exist now.
   - Sections: 3.6 (Claude Code, point 4), 4, 8 (point 4).
2. **The Claude cites move** (`963b643762`). The code at each new line does
   the same thing as before, unless the table says so.

   | Fact | Old cite | At `68e42e6e61` |
   |---|---|---|
   | The support check | `claude.ts:902` | `:657` |
   | The refusal without a strict MCP config | `:973-975` | `:716-718` |
   | The strict config and the project settings only | `:976-979` | `:719-720`, `:864-865` |
   | Each server: drop or put behind a gate | `:1054-1057` | `:807-810` |
   | The allowed tools keep only the servers that remain | `:1059` | `:815`, `:863` |
   | The engine-level `tools` and `disallowedTools` | `:958`, `:971-972` | `:702`, `:715`, `:861-862` |
   | A changed key closes the warm process with "spawn contract changed" | `:1115`, `:1134`, `:1162` | `:872-876` (the key), `:912` (the close) |
   | Secrets in a 0600 file, never in argv | `:1073-1078` | `:929`, `:933` (the settings file and the MCP config file) |

3. **The xAI CLI engine and its catalog check are live code** (commit
   `9364a21d41`, v0.1.196). Batch 21 recorded that the engine returned
   (item 1 of the section of v0.1.197). The section 3.6 heading still
   called it removed, and some lines moved. All its files are back at
   `68e42e6e61`, with their tests. The Cursor engine is still gone.

   | Fact | Old cite | At `68e42e6e61` |
   |---|---|---|
   | The hook `toolScopeSessionParams` | `grok.ts:563-570` | `server/drivers/acp/grok.ts:569-575` |
   | The cache key of the inherited profile | none | `:576` |
   | The curated profile | `:341-366` | `:348-372` |
   | Version 1.0.41 only | `:345-348` | `:352-353` |
   | MCP tools need `native:search_tool` and `native:use_tool` | `:349-351` | `:355-356` |
   | The 25 known native names | `:273-285` | `:279-291` |
   | `injectDefaultTools: false` | in `:341-366` | `:368` |
   | The catalog check before the prompt | `:573-602` | `:579-610` (the call at `:591`) |
   | A model change under a native scope | `:604-608` | `:612-616` |

   - The catalog wait is not 10 seconds. Each catalog request has a
     limit of 10 seconds (`grok.ts:591`). The whole wait has the limit
     `REMOTE_MCP_STARTUP_MS`, which is 30 seconds
     (`grok.ts:589`; `server/mcp-http.ts:41`). This came with commit
     `e375e704e8` (v0.1.186). The text of section 4 was older.
   - Each refusal still ends with "No prompt was sent." (`grok.ts:593`,
     `:597`, `:599`, `:604`, `:608`).
   - So item 2 of the section of v0.1.195 ("No ACP engine can narrow
     native tools now") is wrong again at v0.1.196. This engine
     implements the hook.
4. **The Pi filter lines** (from batch 20). The model-visible check is at
   `server/drivers/pi-mcp-extension.ts:767`, and the scope filter of the
   offered tools at `:768`. The call check of the shared `run` step is at
   `:730`. The file has 854 lines.
5. **The SDK coding engine gets This computer only at Full access**
   (commit `b1eed9b1cb`, v0.1.196). This is an engine capability, not
   tool selection.
   - The capability `localComputerMcp` can be `"full-access"`: "the engine
     raises no approval requests, so only a bot at Full access may control
     this computer" (`server/contracts.ts:302-304`).
   - The ACP flag `localComputerFullAccessOnly` sets it
     (`server/drivers/acp/capabilities.ts:17`). The SDK coding engine sets
     the flag (`server/drivers/grok-build/driver.ts:171`). The ACP core
     refuses a host-control turn below Full access (`acp/core.ts:862`).
   - The host asks `localComputerAllowed` before it mounts the computer
     server (`server/local-routing.ts:16-19`; `server/index.ts:7792`).
   - A tool selection still decides the `computer` server on its own. The
     two checks are separate.
6. **Two other limits that are not the tool selection** (from batch 20).
   - The token estimate of the Email tool group is 2,200
     (`packages/phone-protocol/src/tool-groups.ts:12-14`; commit
     `9b36bf4e67`, v0.1.194). A tool group is a trim, not a permission
     (`:1-2`).
   - On a Team Cloud, a role tier with only some apps refuses the code
     tool `COMPOSIO_PROXY_EXECUTE` by its name, before the app check
     (`server/host/team-connections-host.ts:369-374`; commits `5e49a49dc1`
     and `b3ffebb60b`, v0.1.195). The tool scope does not take part.
7. **The tool menu and the byte fit are trims, not the scope** (a note of
   another group, checked at `68e42e6e61`).
   - Three engines use `planToolMenu`: the chat driver
     (`server/drivers/chat-mcp-tools.ts:642`), the tool search of Codex
     (`server/drivers/codex-tool-search.ts:31`) and the Pi extension
     (`server/drivers/pi-mcp-extension.ts:772`).
   - Since `d127b14d0d` (v0.1.196), a list of the native Antigravity CLI
     that is still over its byte share leaves out its largest tools that
     are not protected, until it fits
     (`server/tool-list-budget.ts:233-258`). The log line is `unfitNote`
     (`:261-264`). `TOOL_KEEP_HEADROOM` is 2,000 bytes (`:24`).
   - The protected list is now at `:51-54`, not `:44-47` (item 3 of the
     section of `eb9059671`).
   - The agents server still checks a call against its full list
     (`server/drivers/agents-mcp.ts:22`). So a tool that the fit left out
     is not refused when the model calls it. The scope check is separate.
   - [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md), batch 23,
     items 2 and 3, has the details.

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `68e42e6e61` |
|---|---|---|
| 89-92 | `OMB_PERMISSION_TOOL_SCOPE` reaches the permission proxy | Corrected in place (item 1) |
| 804, 837-841, 1259, 1280 | The cites `claude.ts:973-975`, `:976-979` | `:716-720` (item 2) |
| 846-851 | The permission proxy `ogb` gets the scope and refuses a call | Corrected in place: the in-process server has no tool (item 1) |
| 880 | Only the retired coding CLI had the hook | Corrected in place: the xAI CLI engine has it (item 3) |
| 891 | The retired coding CLI, removed in v0.1.194 | Corrected in place: back in v0.1.196 (item 3) |
| 904-905 | It waits up to 10 seconds for `_x.ai/mcp/list` | Corrected in place: 30 s in all, 10 s for each request (item 3) |
| 1072-1073, 1337, and 50, 116, 148, 1040, 1170, 1173, 1219, 1225, 1228, 1336, 1373, 1394 | "The retired coding CLI", its version, and a wait of 10 s | Corrected in place: "the xAI CLI engine", 30 s in all (item 3) |
| 1124 | `OMB_PERMISSION_TOOL_SCOPE`, `claude.ts:1067` | Corrected in place: gone, the scope is an argument of `claudeAskServer` (item 1) |
| 1293-1300 | The permission proxy asks the broker over a socket | Corrected in place: no socket now, the socket design is ours (item 1) |
| 1335 | The 0600 file of `claude.ts:1073-1078` | `claude.ts:929`, `:933` (item 2) |

Line counts at `68e42e6e61`: `server/drivers/claude.ts` 1794,
`server/drivers/claude-asks.ts` 161, `server/drivers/acp/grok.ts` 667,
`server/drivers/pi-mcp-extension.ts` 854, `shared/tool-scope-support.ts`
24, `server/local-routing.ts` 33.

## Changes up to `741b0e8684` (after v0.1.198)

This section covers the commits of the range `68e42e6e61..741b0e8684`
(batch 24) that change this feature. The range has no release tag. Each
line number in this section is at `741b0e8684`. One reader read each diff
and checked the key lines against the code.

1. **A tool search keeps the scope** (commit `eff5af5beb`). On the native
   Antigravity CLI, a session over its tool budget can now move a relay of
   the person's own server to a tool search.
   [`agent-tools.md`](agent-tools.md), the section of this range, item 2,
   has the whole change. For the scope:
   - A remote proxy in a search gets a new `OMB_REMOTE_MCP_DIRECTORY`. It
     keeps the `toolScope` of the earlier value
     (`server/drivers/session-tool-budget.ts:169`, `earlierToolScope` at
     `:173-181`). The proxy accepts only the keys `name`, `toolScope`,
     `always` and `record`, and parses the scope again
     (`server/mcp-remote-proxy.ts:94-102`). So the search lists only the
     allowed tools, as in section 3.7.
   - A gate in a search gets `OMB_GATE_SEARCH=always`
     (`session-tool-budget.ts:168`). The gate still checks each call, and
     a `call_tool` is judged by the tool that it names
     (`server/mcp-gate.ts:323`, `:358`). The list keeps only the allowed
     tools (`:461`).
   - Once a remote proxy has given `call_tool` to the engine, it keeps the
     search for the session: "Once searched, always searched"
     (`mcp-remote-proxy.ts:165`).
   - One of the reference's own servers behind a gate (`gatedOwnList`)
     never goes to a search (`canSearch`, `session-tool-budget.ts:157`).
2. **The browser script tool runs steps that the scope does not see**
   (commit `a4962d2749`). The new tool `agent_browser_script` runs several
   browser actions in one call. Each step is an ordinary call of the
   browser router (`server/browser/engines.ts:307-311`).
   - `allowsTool` has a special rule only for the phone batch
     (`packages/phone-protocol/src/tool-scope.ts:79-82`). It has no rule
     for `agent_browser_script`.
   - No file in `server/browser` reads a tool scope (a search for
     `toolScope` finds none).
   - So a scope that allows the script tool and denies, for example,
     `agent_browser_eval` does not stop an eval step inside a script.
     This is derived from the code. No test was run.
   - The gate and the chat driver check only the name of the outer call
     (`server/mcp-gate.ts:358`; `server/drivers/chat-mcp-tools.ts:755`,
     `:785`).
   - The plan has a proposal (P1725 in
     [`../../plan/tool-selection.md`](../../plan/tool-selection.md)).
3. **The xAI chat API mounts more servers** (commit `6f0b98ce58`). The
   driver `grok` is `native-and-mcp` in the support table. It now mounts
   the `computer` and `browser` servers
   (`server/drivers/grok.ts:49-50`;
   `server/drivers/chat-mcp-tools.ts:515-516`). The scope of the chat
   driver applies to them as to each other server (section 3.6).

Statements of this file that this section makes wrong (the line is the
line of this file, after this update):

| Line | Old text | At `741b0e8684` |
|---|---|---|
| 354-359 | A session over its tool budget makes the relayed servers yield first | Note added in place: a relay of the person's own server can go to a search first (item 1) |
| 633-638 | Only the phone batch has a rule for the tools that it runs | Note added in place: the browser script tool has no such rule (item 2) |

### Facts from the other readers of batch 24

The lead added these facts from the reports of the other readers of
this batch, and checked each cited line at `741b0e8684`.

1. **MiniMax Code takes no tool selection** (`38138f8d0e`, found by the
   acp, approvals and process readers). Its support row is `"none"`,
   because the CLI also loads its own `mcp.json` and `.mcp.json`, and a
   scope cannot filter them (`shared/tool-scope-support.ts:8-9`). A scope
   with `allow` or `deny` on such an engine is refused (`:18-20`). The
   headless team apply catches that refusal, but its hint says "this
   engine limits only MCP tools". That hint is wrong for an engine that
   limits no tools (`server/headless/team-apply.ts:217-220`).
2. **The Auto place paths check the tool scope first** (`93a473ee5d`,
   found by the approvals reader). Before an Auto turn picks the VPS, the
   local VM or the host, it calls
   `computerToolsRefusal(toolScope, "works-on", bot.name)`
   (`server/index.ts:8019`, `:8070`, `:8078`). (At `551b3a887f` these
   lines are `:8018`, `:8069` and `:8077`. See item 4 of "Changes up to
   `551b3a887f` (v0.1.199 and after)".) (At `3597bf62b6` they are `:8007`, `:8058` and `:8066`. See
   item 5 of "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".)

## Changes up to `551b3a887f` (v0.1.199 and after)

This section covers the commits of the range `741b0e8684..551b3a887f`
(batch 25) that change this feature. The tag v0.1.199 (`e096d48b4c`) is
in the range. Each line number in this section is at `551b3a887f`. One
reader read the backend diff of each commit and the changed functions,
their callers and their tests.

1. **The gate can answer the Claude CLI from a saved list** (commit
   `bfefcb28e6`, v0.1.199, with #9003).
   - The source comment says that the Claude CLI waits for every MCP
     server to answer `initialize` and its lists before its first request
     (`server/mcp-list-front.ts:1-7`). It names Claude Code 2.1.337 for
     `notifications/tools/list_changed`.
   - A new front sits in three stdio proxies of the reference: the MCP
     gate, the connected-apps proxy and the bridge of this computer
     (`server/mcp-list-cache.ts:16`). The front answers the connect
     requests from the last answers of the same server (`server/mcp-list-front.ts:256-281`).
     It then sends its own `initialize` to the real server (`:269-271`).
   - Only the Claude driver names a file for the front
     (`withListCaches`, `server/drivers/claude.ts:812`, its only caller). With no file, the front passes each
     line through unchanged (`server/mcp-list-front.ts:332-337`).
   - The covered mounts are the connected apps, this computer (scope
     `local-computer`) and the bot's own servers. A team member's own
     apps (`own_apps`) are not covered (`server/mcp-list-cache.ts:55-59`).
   - In the gate, an MCP app view needs the live handshake. So a gate
     with an observer gets no file (`server/mcp-gate.ts:403-405`).
2. **The saved list does not change the scope** (commit `bfefcb28e6`).
   - The front holds every other request until the real server answers
     its `tools/list` (`server/mcp-list-front.ts:206-215`, `:280`). Then
     it sends each held line to `fromClient` of the gate
     (`server/mcp-gate.ts:406`). The scope check of a call is in that
     function (`:352`). So a held call meets the scope check as before.
   - A call to a tool that only the saved list had fails at the front
     with "<name> is not offered by this tool server now. Use the tools
     it lists." (`server/mcp-list-front.ts:211-212`, `:292-293`).
   - The front records what the gate writes to the CLI (`out`,
     `server/mcp-gate.ts:408`). So the saved list is the list after the
     scope filter of the gate.
   - The file name hashes the whole mount spec, its environment included,
     with each secret value replaced
     (`server/mcp-list-cache.ts:23-46`). The gate reads the scope from
     `OMB_GATE_TOOL_SCOPE` (`server/mcp-gate.ts:66-67`). So a change of
     the scope gives another file (inference from these lines). A new
     file removes the files of the same server for other configurations
     (`server/mcp-list-front.ts:107-110`).
3. **The person's server does not get the new variables** (commit
   `bfefcb28e6`). The gate removes `OMB_MCP_CLOCK_DIR` and
   `OMB_MCP_LIST_CACHE` from the environment of the person's server
   (`server/mcp-gate.ts:246-247`). It already removed each `OMB_GATE_`
   name (`:242`).
4. **Line moves in `server/index.ts`.** The Auto place checks of item 2
   of "Changes up to `741b0e8684`" are at `:8018`, `:8069` and `:8077`. (At
   `3597bf62b6` they are `:8007`, `:8058` and `:8066`. See item 5 of
   "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".)
5. **The Pi menu has a smaller share** (commit `37e62952ef`). Item 7 of
   "Changes up to `741b0e8684`" lists the three engines that use
   `planToolMenu`. Pi now passes `maxChars` 24,000
   (`server/drivers/pi-mcp-servers.ts:19`, `:29`). This is a trim, not
   the scope. The details are in
   [`agent-tools.md`](agent-tools.md), "Changes up to `551b3a887f`",
   item 3.

The problems in the code of this range:

- A turn or a wait that does not end: not found. A held request ends
  after 90 s with "<label> did not start within 90 s. Try again in a new
  conversation." (`server/mcp-list-front.ts:24`, `:243-251`). The
  variable `OMB_MCP_LIST_WAIT_MS` changes the time (`:22`, `:158-161`).
  If the server stops first, each held request fails at once
  (`:216-222`, `:361-363`).
- The same work done two times or lost: not found. No call reaches the
  server before its real list (`:206-215`).
- Engine CLIs that change: the front depends on a behaviour of the Claude
  CLI, version 2.1.337 (`:1-7`).
- The size of the tool list of one turn: no change from the scope.
- The person's own engine config reaches the bots: not found (item 3).
- One slow part blocks the others: this is the aim of the commit. A slow
  server no longer holds the first request of the Claude CLI.
- The approval model changed: not found.

Not verified in batch 25: the code of `server/drivers/claude.ts` around
`:812` beyond that line, which another reader owns.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read the range `551b3a887f..3597bf62b6` (2026-12-08 to
2026-12-10). The range holds the tags v0.1.200 (`a475ee0999`) and v0.1.201
(`3597bf62b6`). It has no copied commits. All lines are at `3597bf62b6`.

In short: the ask tool `ask_user` of a Claude turn now takes up to 4
questions. When the scope allows `ask_user`, a Claude turn removes the
native question tool `AskUserQuestion`, but only when no settings file can
deny `ask_user`. The tool scope still decides if `ask_user` exists. A scope
cannot remove `AskUserQuestion`. The new engine Qoder cannot take a scope.

1. **`ask_user` takes several questions** (commit `55e166825a`, the tag
   v0.1.200). The scope rule of item 4 of section 3.6 does not change:
   the ask server lists `ask_user` only when the scope allows it
   (`server/drivers/claude-asks.ts:175`).
   - The tool takes `question`, or `questions`: a list of 1 to 4 items
     (`MAX_ASK_USER_QUESTIONS = 4`, `:139`; the schema at `:150-156`).
     Each item has `question`, an optional `header`, optional `options`
     (text, or a label with a description) and an optional `multiSelect`.
   - `askUserQuestions` keeps the first 4 items (`:141-144`).
   - A call with no question text gets the error "ask_user needs question,
     or questions with question text in each." (`:162-163`).
   - The answer has one line for each question, "Q: answer", or
     "(no answer)" (`:167-172`).
   - A question ask has no timer (`:62`). It ends when the person answers,
     at a stop or at the end of the turn. This did not change.
2. **A Claude turn removes `AskUserQuestion` when `ask_user` can work**
   (`55e166825a`). The comment gives the reason: `ask_user` costs "about a
   fifth of AskUserQuestion's 4.6 KB that rides every model call"
   (`server/drivers/claude-unusable-tools.ts:15-17`). Batch 26 did not
   measure the 4.6 KB. The flow:
   1. The driver builds the list `disallowed` from the engine setting
      `disallowedTools`, the result of `unusableBuiltIns` and the rules of
      the native skills that are off (`server/drivers/claude.ts:715`).
   2. `unusableBuiltIns` gives an empty list when the turn is not
      isolated, when the engine lists its own tools or when the turn is a
      guest turn (`claude-unusable-tools.ts:87`).
   3. It adds `AskUserQuestion` only when all three are true (`:88-90`):
      - the scope allows `mcp:ogb:ask_user` (`allowsQuestions`,
        `claude.ts:1791-1793`);
      - no rule of the engine setting `disallowedTools` may deny
        `mcp__ogb__ask_user`;
      - no rule of a settings file may deny it.
   4. `mayDenyAskUser` (`:41-48`) is careful. A rule that is not text, the
      name `mcp__ogb`, a prefix of the name or a glob that matches gives
      "may deny". It removes a leading `!` and the part in parentheses.
      `rulesIn` (`:23-37`) splits a rule list as Claude Code 2.1.337 does.
   5. `settingsDenyFiles` (`:67-84`) lists the files: `.claude/settings.json`
      and `.claude/settings.local.json` in the folder of the turn and in
      each folder above it, the person's own `settings.json`
      (`CLAUDE_CONFIG_DIR`, else `~/.claude`), and the managed policy files
      with `managed-settings.d/*.json`
      (`server/agents-bridge-switch.ts:116-120`).
   6. `denyList` (`:53-63`) reads the `permissions.deny` list of a file. A
      file that is missing gives no rules. A file that is not a regular
      file, is over 1 MB, does not parse or has a `deny` value that is not
      a list gives `["*"]`. So a file that it cannot read keeps
      `AskUserQuestion`.
   7. The list goes to the CLI as `disallowedTools` (`claude.ts:862`). It
      is part of the launch options, so it is part of the key of the
      process (`keyedLaunchOptions`, `:1781-1789`).
   - Tests: `server/drivers/claude-unusable-tools.test.ts` (70 lines) and
     `claude.test.ts`. With the scope `{allow: ["native:*"]}` the list has
     no `AskUserQuestion`, because the scope excludes `ask_user`.
3. **What the scope cannot do here** (derived from items 1 and 2).
   - Claude is an `mcp` engine (`shared/tool-scope-support.ts:7`). So a
     scope cannot remove a native tool. A scope that excludes
     `mcp:ogb:ask_user` removes `ask_user` but keeps `AskUserQuestion`. The
     bot can still ask the person a question: `claudeCanUseTool` sends
     each `AskUserQuestion` call to a question card and does not check the
     scope (`server/drivers/claude-asks.ts:117-119`, `:101-114`). Proposal
     P1656 of
     [`../../plan/tool-selection.md`](../../plan/tool-selection.md) is
     about this tool. The new facts are in that file.
   - The person's own files change the tool list of a bot. A deny rule in
     `~/.claude/settings.json`, in a project file or in a folder above the
     work folder keeps `AskUserQuestion`. The check reads the person's own
     file also when the CLI reads only project settings
     (`projectSettingsOnly`, `claude.ts:714`). The comment says the list
     is "more than the CLI reads rather than fewer"
     (`claude-unusable-tools.ts:65-66`).
   - The check reads the files at each turn start with synchronous calls
     (`statSync` and `readFileSync`, `:53-63`).
   - The check uses `turn.cwd ?? process.cwd()` (`:89`). The launch uses
     `turn.cwd ?? homedir()` (`claude.ts:757`). The two differ only when
     a turn has no `cwd`. The host gives `bot.cwd` at
     `server/index.ts:2922` and `:2980`.
4. **Qoder is a new engine that a scope cannot filter** (commit
   `c241ac559c`). `TOOL_SCOPE_SUPPORT` gives `qoderAgent: "none"`, because
   Qoder "also loads MCP servers from its own settings, which a scope
   cannot filter" (`shared/tool-scope-support.ts:10-11`). It is the second
   engine with `none`, after `minimaxCodeAgent` (`:9`).
5. **Line moves in `server/index.ts`** (14,888 lines). The Auto place
   checks of item 2 of "Facts from the other readers of batch 24" are at
   `:8007`, `:8058` and `:8066` (were `:8018`, `:8069` and `:8077`).
   Batch 26 matched each line by its text.
6. **Commits with no change to this file.** The browser commits of the
   range (`79f016561f`, `8a4472fa5e`, `198110ce2b`, `6c8d373a76`,
   `4fb8c7a143`, `6e38f5f4a0`, `3307ebe2a7`) do not touch the tool scope.
   Their facts are in [`agent-tools.md`](agent-tools.md), section "Changes
   up to `3597bf62b6` (v0.1.200 and v0.1.201)".
7. **A Claude turn lists the bundled skills by name only** (`03a0dc19fc`,
   v0.1.200). A turn that runs isolated sets `skillOverrides`
   (`server/drivers/claude.ts:837`). Twelve skills that ship with Claude
   Code 2.1.337 are "name-only", and "workflow-authoring" is "off"
   (`server/drivers/claude-bundled-skills.ts:9-23`). The commit text gives
   about 1,900 tokens for each model request. The scope does not control
   this listing. A bot settings file cannot set a listed skill back
   (`server/drivers/claude-bot-settings.ts:72-85`, `:88-97`). The full
   facts are in item 12 of [`agent-tools.md`](agent-tools.md), section
   "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".
8. **The prompt part "tool-cues" does not read the tool scope.** No
   commit of the range changes this. Batch 26 checked it for a note of
   another reader.
   - The part is at `server/index.ts:8223` (a person turn) and `:9994` (a
     room turn). Its text is `toolCues(availableTools(catalogProfileFromEnv(...)))`.
   - `toolCues` takes the "Use for ..." sentence of each agents tool, up
     to 640 bytes (`server/drivers/agents-tool-cues.ts:1-16`).
   - `availableTools` removes only the tools that are off (`toolsOff`) and
     the Local VM tools of some places
     (`server/drivers/agents-catalog.ts:899-911`). It does not read the
     tool scope.
   - The gate removes from `tools/list` each tool that the scope does not
     allow (`server/mcp-gate.ts:466-474`). The part "engine-images" on
     the line before gets the scope (`server/index.ts:8213`).
   - So a bot whose scope does not allow an agents tool can still get its
     cue line in the system prompt. Derived, not run: batch 26 did not
     check whether the agents server goes through the gate.

### Old notes checked in batch 26

- The tool-cues part (`server/index.ts:8223`, `:9994`): added as item 8.

- `memberBotCreateViolation` is now at `server/request-auth.ts:726`.
  Proposal P445 does not cite it, so this file keeps no line for it. The
  bot settings reader owns it.
- `server/drivers/claude.ts:812` (`withListCaches`) did not move.

### The problems in the code of this range

These are the problems of section 5 of [`../changelog.md`](../changelog.md).

- The size of the tool list of one turn: item 2 makes a Claude turn
  smaller by about 3.7 KB, from the comment. Batch 26 did not measure it.
- The person's own engine config reaches the bots: yes. Item 3. A deny
  rule in a file of the person keeps the larger tool list.
- The same work done two times or lost: a change to any settings file
  between two turns changes the key of the process. Derived: the next
  turn starts a new process and loses the prompt cache.
- One slow part blocks the others: the synchronous reads of item 3 run
  on the main thread. Derived: a slow mount in a folder above the work
  folder holds the thread.
- A wait that does not end: not new. A question ask has no timer.
- The approval model changed: no.

Not verified in batch 26:

- The size of `AskUserQuestion` in Claude Code.
- Whether the host ever starts a Claude turn with no `cwd`.
- Whether the agents server of a turn goes through the gate, and so
  whether a cue line of item 8 can name a tool that the bot does not
  have.
- How a card shows two questions with the same text. The answers are
  keyed by the question text
  (`packages/phone-protocol/src/ask-question.ts:280`).

## 2. Files read completely

Paths are in the reference project. "Ranges" means the reader read only the
listed lines of a large file.

| Group | Files read completely (lines) | Files read in ranges |
|---|---|---|
| Lead | `packages/phone-protocol/src/tool-scope.ts` (148), `packages/phone-protocol/src/agents-tool-names.ts` (99), `shared/tool-scope-support.ts` (24), `src/components/bot-settings/ToolSelectionCard.tsx` (100) | `server/store.ts` 1474-1502; `server/routes/bot-patch.ts` 356-365, 620-706; `server/index.ts` 2866-2876; `server/mcp-gate.ts` 305-325, 383-412; `server/drivers/claude.ts` 900-903, 970-980, 1052-1069; `server/drivers/codex.ts` 346-349, 439-445, 1212-1230; `server/drivers/pi.ts` 399-414, 834-849; `server/drivers/acp/grok.ts` 341-366, 563-610; `server/drivers/turn-mcp.ts` 50-84; `server/agents-bridge-switch.ts` 296-310; `server/engine-prestart.ts` 78-84; `src/lib/bot-duplicate.ts` 13-26; `server/request-auth.ts` 584-588; `server/headless/team-apply.ts` 221-231; `server/chat-apps-mcp.ts` 300-318; `server/team-backup.ts` 184-198 |
| scope-model | `packages/phone-protocol/src/tool-scope.ts` (148), `shared/tool-scope.ts` (1), `shared/tool-scope-support.ts` (24), `shared/tool-scope.test.ts` (122), `shared/new-bot-defaults.ts` (38), `src/lib/bot-duplicate.ts` (44), `src/lib/bot-duplicate.test.ts` (58), `packages/phone-protocol/src/agents-tool-names.ts` (99) | `packages/phone-protocol/src/wire.ts` (1000) 1-25, 240-410; `packages/phone-protocol/src/place-view.ts` (592) 1-35, 85-130, 180-250, 275-340; `shared/place-view.test.ts` (266) 1-30, 60-115; `src/state/store.tsx` 2490-2515 |
| mcp-gate | `server/mcp-gate.ts` (428), `server/mcp-gate.test.ts` (549), `server/mcp-gate-config.ts` (246), `server/mcp-gate-config.test.ts` (207), `server/provider-tool-allow.ts` (54), `server/provider-tool-allow.test.ts` (70), `server/mcp-grant-spec.ts` (100), `server/drivers/turn-mcp.ts` (131) | `server/tool-count-limit.ts` 1-60 |
| drivers-claude-codex | `server/drivers/tool-scope-coverage.test.ts` (18), `server/permission-proxy.ts` (263), `server/agents-bridge-switch.ts` (382) | `server/drivers/claude.ts` (1989) 1-60, 196-300, 336-606, 880-1180, 1205-1222, 1372-1392; `server/drivers/codex.ts` (1583) 1-20, 95-200, 330-600, 760-850, 1160-1305, 1340-1375; `server/drivers/claude.test.ts` 505-550, 2060-2095, 2340-2372; `server/drivers/codex.test.ts` 255-545, 1590-1625, 1915-1940 |
| drivers-acp | `server/drivers/acp/tool-scope.test.ts` (168), `server/drivers/acp/hermes-mcp-trust.test.ts` (100), `server/drivers/acp/capabilities.ts` (23) | `server/drivers/acp/core.ts` (1541) 1-480, 555-712, 845-1000, 1100-1215, 1335-1375, 1436-1460, 1490-1510; `server/drivers/acp/grok.ts` (656) 1-40, 250-370, 440-656; `acp.test.ts` 1340-1380, 1578-1650; `cline.test.ts` 95-130, 330-343; `copilot.test.ts` 40-55, 300-345; `grok-session.test.ts` 140-175 |
| drivers-pi-chat | `server/drivers/pi-mcp-extension.ts` (761), `server/drivers/pi-mcp-servers.ts` (49), `server/drivers/chat-mcp-tools.ts` (953), `scripts/verify-pi-tool-scope.ts` (118) | `server/drivers/pi.ts` (1000) 1-120, 288-294, 330-1000; `server/drivers/openai-chat.ts` (1000) 100-125, 520-900, 940-962; `pi.test.ts` 150-262, 390-420, 935-985; `pi-mcp-extension.test.ts` 1-64, 273-476, 565-602; `openai-chat.test.ts` 120-185; `chat-mcp-tools.test.ts` 135-200, 620-632, 895-960, 1025-1095 |
| store-routes | `server/routes/bot-patch.ts` (798), `server/routes/bots-create.ts` (316), `server/contracts.ts` (698), `server/team-backup.ts` (271), `server/headless/team-file.ts` (272), `server/tool-scope.e2e.test.ts` (190) | `server/store.ts` (2255) 1-20, 114-118, 150-200, 290-320, 625-700, 1255-1540, 2000-2030; `server/index.ts` (15253) 2855-2885, 5965-5985, 7490-7510, 7770-7840, 8270-8330, 9665-9680, 9800-9812, 10160-10185, 10400-10440; `bot-patch.test.ts` 1-80, 470-510; `store.test.ts` 1-140; `team-backup.test.ts` 75-105; `server/headless/team-apply.ts` (493) 1-130, 190-344, 400-493 |
| ui | `src/components/bot-settings/AccessSection.tsx` (920), `AccessSection.test.ts` (457), `ToolSelectionCard.tsx` (100), `scripts/testing/tool-selection-ui.e2e.test.ts` (151), `ToolGroupsCard.tsx` (50), `ToolBudgetLine.tsx` (33), `BotEditorContext.tsx` (11) | `src/locales/en.json` 6500-6507, 6957-6981, 7384-7418; `src/state/store.tsx` 225-400, 1114-1170, 1690-1730, 2065-2101, 2490-2540; `DESIGN.md` (445) 18-70, 95-135, 156-235, 280-300, 362-396, 419-445 |
| docs-verify | `docs/tool-selection.md` (133), `docs/verification/tool-selection.md` (201), `docs/superpowers/plans/2026-09-30-per-bot-tool-scoping.md` (172), `docs/superpowers/specs/2026-09-30-per-bot-tool-scoping-design.md` (300), `docs/agents-tool-bridge.md` (225), `scripts/verify-tool-scope.ts` (121), `scripts/verify-local-tool-selection.ts` (157) | `apps/docs/content/docs/getting-started/configuration.mdx` (99) 30-99; `docs/verification/engines.md` (197) 50-75, 176-197 |
| live-consumers | `server/chat-apps-mcp.ts` (463), `server/host/message-person-bots.ts` (67), `server/host/ask-cards.ts` (391), `server/host/mcp-chat.ts` (152), `server/host/mcp-servers-host.ts` (261), `server/bot-safety-digest.ts` (30) | `server/host/team-connections-host.ts` 255-330; `server/surface.ts` 120-175; `server/engine-prestart.ts` 55-110, 136-176; `server/request-auth.ts` 540-625; `server/admin-activity.ts` 215-245; `server/index.ts` 3995-4025, 5525-5545, 7470-7510, 7780-7845, 8295-8320, 9660-9682, 12716-12720, 12785-12800, 14060-14092 |
| gate-helpers | `server/drivers/agents-bridge.ts` (228), `src/lib/bot-duplicate.ts` (44) | `server/mcp-gate.ts` 40-70, 205-225, 260-428; `server/mcp-directory.ts` (565) 1-80, 505-565; `server/mcp-remote-proxy.ts` (381) 1-36, 88-120, 150-381; `server/routes/bots-create.ts` 96-316; `server/team-backup.ts` 160-210, 255-271; `server/headless/team-apply.ts` 52-60, 94-102, 185-245 |
| batch 25 (at `551b3a887f`) | `server/mcp-list-front.ts` (365), `server/mcp-list-cache.ts` (71), `server/mcp-start-clock.ts` (40) | `server/mcp-gate.ts` (the diff of `bfefcb28e6`, lines 45, 66-72, 236-248, 352, 403-409); `server/mcp-bridge.ts`, `server/connector-proxy.ts`, `server/local-computer-proxy.ts`, `server/harness-mcp-proxy.ts`, `server/drivers/agents-proxy.ts`, `server/drivers/phone-proxy.ts` (the diff of `bfefcb28e6`); `server/drivers/claude.ts` 39, 812; `server/index.ts` (partial) 8018, 8069, 8077 |
| batch 26 (at `3597bf62b6`) | `server/drivers/claude-asks.ts` (176), `server/drivers/claude-unusable-tools.ts` (96), `server/drivers/claude-unusable-tools.test.ts` (70), `shared/tool-scope-support.ts` (28) | `server/drivers/claude.ts` (1,793) 714-757, 862, 882, 1013, 1781-1793; `server/drivers/claude.test.ts` (the diff of `55e166825a`); `server/agents-bridge-switch.ts` 116-120; `packages/phone-protocol/src/ask-question.ts` (405) 13-20, 280; `server/index.ts` (partial) 2922, 2980, 8007, 8058, 8066, 8213, 8223, 9994; `server/request-auth.ts` 726; `server/drivers/agents-tool-cues.ts` (16) whole; `server/drivers/agents-catalog.ts` 899-911; `server/mcp-gate.ts` 464-475 |

The `enterprise/` directory was not opened.

## 3. How it works

### 3.1 Parse and match the selectors

The code is in `packages/phone-protocol/src/tool-scope.ts`.
`shared/tool-scope.ts:1` only exports it again. Section 3.6 of
`custom-mcp-servers.md` has the grammar. The new facts are below.

**Parse** (`parseToolScope`, `:45-63`):

1. `undefined` gives "no scope", which inherits every tool (`:44`, `:46`).
2. Each other value must be a plain object with only the keys `allow` and
   `deny`. Each key holds an array of at most 256 strings (`:48-57`).
3. The parser refuses getters, symbol keys, other prototypes and holes in
   an array (`:49-59`). The comment: "Array.from exposes holes as
   undefined instead of silently skipping them" (`:58`).
4. Each entry must be a valid selector (`:59`). All errors give one text:
   "Tool selection must contain only valid allow and deny lists." (`:47`).
5. The parser removes duplicates and keeps the first order (`:60`). It
   does not trim, sort or fold case.
6. `{}` and `{deny: []}` stay as they are. They are a present scope that
   allows every tool. Section 3.5 shows why this matters.

**Selector rules** (`selectorIdentity`, `:28-42`):

- A server name matches `^[a-z][a-z0-9_-]{0,31}$` (`:15`).
- A tool name is not blank, has at most 1,024 characters, no control
  character (`\x00-\x1f`, `\x7f`) and no `*` (`:18`, `:22-26`).
- The server ends at the first `:` after `mcp:`, so a tool name can
  contain `:` (`:34`; `shared/tool-scope.test.ts:43`, `:46`).
- The only wildcard is the whole name `*`. `native:read*` and `mcp:*:read`
  are invalid (`:32`, `:38`).

**Match** (`permits`, `:77-86`):

1. A tool with an invalid name, or an MCP tool with an invalid server
   name, is never allowed (`:78`).
2. The tool `mcp:phone:batch` is allowed only when `batch` and each of the
   seven phone step tools are allowed. The comment: "A phone batch runs
   the step tools, so a selection that refuses any of them refuses the
   batch" (`:79-82`). After v0.1.198, the browser tool
   `agent_browser_script` also runs other tools as steps, but it has no
   such rule (see "Changes up to `741b0e8684` (after v0.1.198)", item 2).
3. A tool of the `agents` server is judged by its sub-names (section 3.2,
   `:83-85`).
4. Each other tool is allowed when `allow` is absent or one allow entry
   matches, and no deny entry matches (`:72-75`).
5. `allowsTool` parses the scope again on each call. A bad scope allows
   nothing (`:89-92`).

**Mount test** (`canUseMcpServer`, `:104-117`): the host uses it to drop a
whole server before the turn.

1. A bad scope or a bad server name gives false (`:106`).
2. With a list of tool names, the server is used when one of the names is
   allowed (`:107-109`).
3. Without names: `deny` with `mcp:<server>:*` gives false. No `allow`
   gives true. Otherwise one allow entry must name this server with `*` or
   with a tool that the deny list does not remove (`:110-116`).

**Native test** (`narrowsNativeTools`, `:95-101`): true when `allow` is
present without `native:*`, when `deny` has a `native:` selector, or when
the scope is bad. The drivers use it to find a scope that only a
`native-and-mcp` engine can apply.

**Widen test** (`toolScopeWidens`, `:120-148`):

1. A new scope that is bad never counts as a widening (`:123`). The route
   refuses it before this test (section 3.3).
2. The test collects each exact name of the old and the new scope, for
   each group (`native`, and each `mcp:<server>`) (`:124-133`).
3. It adds a made-up server (`unlisted`, `unlisted0`, ...) and a made-up
   tool for each group (`__unlisted_tool__`, ...) (`:134-140`).
4. It is a widening when the new scope allows one of these tools and the
   old scope does not (`:141-145`). A bad old scope allows nothing, so
   each valid new scope widens it.
5. The remove of a scope counts as a widening
   (`shared/tool-scope.test.ts:118`). `{allow: []}` to `{deny: [x]}`
   widens (`server/store.test.ts:83`).

### 3.2 The sub-names of the agent tools

The file is `packages/phone-protocol/src/agents-tool-names.ts`. The header
states the rule: "a selector or a saved skill naming a member means exactly
those calls", and "a tool never does anything more destructive than each of
its members did alone: deleting a trigger is a tool of its own" (`:1-5`).

The tools with sub-names (`AGENTS_ACTION_TOOLS`, `:20-32`):

| Tool | Sub-names | Which sub-name a call has |
|---|---|---|
| `trigger_info` | `list_triggers`, `list_trigger_events` | `action: "events"` gives `list_trigger_events` |
| `trigger` | `create_trigger`, `manage_trigger` | `action: "create"` gives `create_trigger` |
| `delete_trigger` | `manage_trigger` | always `manage_trigger` |
| `manage_room` | `manage_room`, `create_room` | `action: "create"` gives `create_room` |
| `session_search` | `session_search`, `session_read` | a `thread_id` or a `message_id` gives `session_read` |
| `show_widget` | `show_widget`, `update_widget` | a `widget_id` gives `update_widget` |
| `show_html` | `show_html`, `update_html` | an `app_id` gives `update_html` |
| `x_search` | `x_search`, `x_user_posts`, `x_post`, `x_profile` | the `action` field |

**Aliases** (`AGENTS_TOOL_ALIASES`, `:45-67`): a sub-name can also come as
a call name. The comment says that an engine session, a saved skill or an
outside runtime can use one (`:34-35`). The alias becomes a call of its
tool. For example, `manage_trigger` with `action: "delete"` becomes a call
of `delete_trigger` (`:49-58`). An update alias needs its id. When the id
is missing, the alias sends an empty id, "so the tool refuses rather than
creates" (`:42-43`, `:61-63`).

**How a call is judged** (`agentsCallIdentities`, `:89-99`):

1. With arguments (a call), the code finds the one sub-name of this call.
   The selector must allow that sub-name (`:93-94`, `:98`).
2. A tool whose own name is not one of its sub-names is also judged by its
   own name. `named` gives `[tool, member]` in that case (`:83-85`). So a
   selector that names the tool itself, for example `mcp:agents:trigger`,
   allows each action of `trigger_info`, `trigger` and `delete_trigger`.
3. The converse: `x_search`, `manage_room`, `session_search`, `show_widget`
   and `show_html` have their own name as a sub-name. For them `named`
   gives only the sub-name (`:83-85`). So `mcp:agents:x_search` allows the
   plain search only, not `x_post`. `mcp:agents:manage_room` does not allow
   `create_room`.
4. Without arguments (a tool list), the code makes one set for each
   possible sub-name. The tool is listed when any one of its sub-names is
   allowed (`:92`, `:98`).
5. The user document says the same: a tool is listed when one of its
   sub-actions is allowed, and each call is checked against what it does
   (`docs/tool-selection.md:94-95`).

The design spec and the plan of 2026-09-30 do not name sub-names. They came
later (`docs/tool-selection.md:80-89`).

### 3.3 Save a selection from the card

1. The person opens Settings, Access, "Tool selection", and changes the
   draft (`ToolSelectionCard.tsx:36`).
2. On each render, the card makes the proposed scope and parses it
   (`:28-31`).
   - "All current tools" gives no scope. The card sends `null`.
   - "Custom selection" always sends `deny` (it can be `[]`). It sends
     `allow` only when "Only allow listed tools" is ticked.
3. A parse error shows the raw parser text and disables Save (`:89`, `:93`).
4. An engine that cannot apply the scope shows a warning. The warning does
   not disable Save (`:32-35`, `:86-88`, `:93`). The end-to-end test saves
   such a scope on purpose (`scripts/testing/tool-selection-ui.e2e.test.ts:73-78`).
5. Save sends `PATCH /api/bots/<id>` with `{toolScope: <scope> | null}`
   directly. It does not use the queue of optimistic writes. The comment:
   "a rejected restriction must never appear saved in the optimistic
   queue" (`:13`, `:41`). A ref stops a second save while one runs (`:22`,
   `:38`).
6. The route (`server/routes/bot-patch.ts`):
   1. A paired device or a client session gets 403 for `toolScope`
      (`:121-135`; `server/tool-scope.e2e.test.ts:51-53`). A Team Cloud
      editor gets 403 too, because `toolScope` is not in
      `EDITOR_BOT_PATCH_FIELDS` (`server/request-auth.ts:585-587`). An
      editor can still change `mcpServers` and `toolsOff`.
   2. An absent key keeps the scope. `null` clears it. Each other value
      goes to `parseToolScope`, and a bad one gives 400 with its text
      (`:360-364`).
   3. A widening joins the list `loosened` (`:654`). For a loopback caller
      with no session, no `Origin` header and no packaged desktop, a
      loosening gives 409 while any bot is busy, and a warning in the log
      otherwise (`:655-663`). The code calls this a "Known gap" (`:625-626`)
      and says "A shell can forge an Origin header" (`:642`).
   4. After the slow steps of the request, the route reads the bot again.
      It checks the session again (401) and the widen rule again (409)
      (`:698-705`).
   5. The route calls `store.patchBot` and returns the wire bot.
7. The store (`server/store.ts:1474-1501`):
   - A **narrowing** goes into the bot in memory first, then to disk. The
     comment: "Revocations take effect in memory even when the disk write
     fails" (`:1484-1485`).
   - A **widening** is held back. The store writes a copy of the bots with
     the new scope. Only after that write does the bot in memory get the
     new scope. The comment: "New authority goes live only after its
     durable save succeeds" (`:1496-1499`).
   - Edge case: when the widening write fails, the other fields of the
     same patch are already changed in memory (`server/store.test.ts:93`).
8. The server sends the changed bot to each client. The reducers
   `botPatched` and `taskSwitched` copy `toolScope` explicitly, so a cleared
   scope does not stay in the window (`src/state/store.tsx:1147`,
   `:1155-1158`, `:1700-1705`).
9. On success the card drops its draft. On an error it shows the server
   text and keeps the draft for a retry (`ToolSelectionCard.tsx:42-44`).
10. Each change of `toolScope` goes into the admin activity log with the
    old and the new value (`server/admin-activity.ts:228`) and into the
    safety digest (`server/bot-safety-digest.ts:8`).

The route accepts a save while the bot works. The test
`server/routes/bot-patch.test.ts:482-493` shows a narrowing that is accepted
during a turn. The design spec said to refuse a save during a turn
(`docs/superpowers/specs/2026-09-30-per-bot-tool-scoping-design.md:127`).
The code does not.

### 3.4 Create, copy, import and team files

**New bot** (`POST /api/bots`):

1. The request can carry `settings.toolScope`, or the "New bot defaults"
   can give one (`shared/new-bot-defaults.ts:17`). The defaults schema
   accepts a scope only when it parses (`server/new-bot-defaults.ts:51`).
2. The route passes it to `store.createBot` (`server/routes/bots-create.ts:233-234`).
   The later settle patch removes the key (`:237`).
3. The store saves the bot before it shows or greets it. The end-to-end
   test makes the greeting fail. The create gives 500, but the scope is on
   disk and in the API (`server/tool-scope.e2e.test.ts:60-82`).
4. A team member cannot send `toolScope`: 403 "is an admin's to set"
   (`bots-create.ts:135-138`). A member also gets `useDefaults: false`, so
   a default scope does not reach the bot (`:139-140`).

**Copy of a bot** (`src/lib/bot-duplicate.ts`):

1. The header says why: a later PATCH that fails would leave the copy with
   no restriction (`:1`). So the scope goes in the create request (`:16-26`;
   `src/state/store.tsx:2497-2517`). The comment: "A copy of a restricted
   bot is restricted from its first moment." (`store.tsx:2501`).
2. A team User (not an admin) sends `{}` (`bot-duplicate.ts:13-17`). The
   server refuses `toolScope` from a member. So the copy of a restricted
   bot has no scope, which means all tools. The copy is wider than its
   source. A member can make a new bot with all tools in any case, so this
   is a surprise more than a new right (inference).

**Import of a team backup** (`server/team-backup.ts`):

1. `store.createBot` makes the bot with no scope (`:184-193`).
2. `store.patchBot` then sets `toolScope` and turns off other grants:
   `composio: false`, `computer: "off"`, `browser: false`,
   `autoApprove: false`, `connectorTools: {}` (`:196-198`).
3. No `await` is between the two calls, so no turn can start between them
   (inference). They are two disk writes.
4. An error deletes each new bot (`:261-269`).
5. The export has `toolScope` and `connectorTools`, but not `mcpServers`
   or `toolsOff` (`:114-128`).

**Team file** (`server/headless/team-file.ts`, `team-apply.ts`):

1. The file has `tools: {allow, deny}` (`team-file.ts:53`). `{}` and
   `{deny: []}` mean all tools and become `null`. `{allow: []}` is not all
   tools (`:102`, `:124-126`, `:217-222`).
2. Defaults merge one level deep. A bot's `tools` replaces the default
   `tools` (`:205`).
3. Apply checks the scope against the engine with
   `assertToolScopeSupported` before it writes (`team-apply.ts:202-215`).
4. Apply makes a new bot with `POST /api/bots` and no scope, then sends a
   second request, `PATCH`, with the scope (`:223-229`). Between the two
   requests the bot has all tools. If the PATCH fails, the bot stays with
   all tools, and nothing deletes it. This is the case that
   `bot-duplicate.ts:1` warns about.
5. Apply waits until an existing busy bot is idle before its PATCH (`:236`).

### 3.5 The start of a turn

1. `toolScopeForTurn` reads the bot and parses its scope
   (`server/index.ts:2868-2874`). A bad stored scope throws 409, code
   `tool_scope`: "This bot's tool selection is invalid. Open Access
   settings and save a valid selection before starting a turn."
   - A direct message gets 409, and no message is stored
     (`server/tool-scope.e2e.test.ts:113-119`).
   - A room gets a failure message. A goal run is marked failed
     (`:121-135`; `index.ts:10413-10433`).
   - No engine starts (`e2e:137`).
   - The store keeps a bad scope at load. It does not drop it
     (`e2e:107`; `server/store.test.ts:128-136`).
2. The turn gets a copy of the scope at its start: `index.ts:7500` and
   `:8309` for a direct turn, `:10165` and `:10180` for a room turn. The
   field is `SendTurnInput.toolScope` (`server/contracts.ts:137-138`).
   There is no live function for it, unlike `approvalModeNow`
   (`contracts.ts:134-136`, `index.ts:8308`).
3. The room session key has the scope (`index.ts:10169`). The resume check
   of a direct thread does not (`server/host/resume-check.ts:34-37`).
4. The driver checks the support level (`assertToolScopeSupported`,
   `shared/tool-scope-support.ts:11-24`). It is called at
   `server/drivers/claude.ts:902` and `server/drivers/codex.ts:348`. The
   ACP core has its own check (section 3.6).
   - An engine that is not in the table refuses any `allow` and any
     non-empty `deny` (`:17-18`).
   - An `mcp` engine refuses a scope that narrows native tools: "native
     tool selection is not supported by this engine. Keep native:* in the
     selection or choose a supported engine." (`:19-20`).
   - So `{allow: []}` fails on each `mcp` engine
     (`server/drivers/codex.test.ts:266`, `claude.test.ts:517`).
5. **Any present scope** changes three things, even `{}` or `{deny: []}`,
   which allow everything:
   - The agents bridge goes off. The comment: "selection gates match the
     name in the call, so any selection, even one that permits everything
     or cannot be read, means no bridge" (`server/agents-bridge-switch.ts:301-304`).
     At `54a74441f` an OpenAI-compatible server marked `local: true` gets
     the bridge by default, also behind a tunnel
     (`server/agents-bridge-switch.ts:40-47`, `:298-299` at `54a74441f`). A
     scope still turns the bridge off for it (changed in v0.1.190).
     Then all agent tools are listed in full: 27 to 39 tools and 43 to 57
     KB (`docs/agents-tool-bridge.md:3-4`, `:72-78`).
   - The engine is never started early (prestart)
     (`server/engine-prestart.ts:82`).
   - On Claude Code, the turn needs an isolated config and a CLI that has
     `--strict-mcp-config`. Otherwise it throws (`claude.ts:973-975`).
   - The card saves `{deny: []}` for "Custom selection" with the box not
     ticked and an empty Exclude list (`ToolSelectionCard.tsx:28-30`). The
     status line then says "Custom selection saved" (`:59`). The team file
     makes the same value `null` (`team-file.ts:124-126`). The card and
     the route do not.

### 3.6 How each engine applies the scope

The support table (`shared/tool-scope-support.ts:4-9`) has 31 entries:

- `native-and-mcp` (11): `grok`, `grokAgent`, `piAgent`, `openai-compat`,
  `mistral`, `minimax`, `cerebras`, `groq`, `greenference`, `modelgo`,
  `meta`.
- `mcp` (20): `claudeAgent`, `codex`, `geminiAgent`, `kimiAgent`,
  `droidAgent`, `cursorAgent`, `opencodeGo`, `qwenAgent`, `hermesAgent`,
  `clineAgent`, `copilotAgent`, `commandCodeAgent`, `kiroAgent`,
  `devinAgent`, `ompAgent`, `mistralVibeAgent`, `deepseekAgent`,
  `customAcp`, `antigravityAgent`, `museCode`.
- A test checks that the keys are the same as the built-in drivers
  (`server/drivers/tool-scope-coverage.test.ts:6`).
- (changed in v0.1.195) At `26a102f16` the table has 30 entries: 10
  `native-and-mcp` (no `grokAgent`) and 20 `mcp` (no `cursorAgent`, and
  the SDK coding engine as `grokBuild`) (`shared/tool-scope-support.ts:4-9`).

The table of the user document has fewer engines
(`docs/tool-selection.md:99-103`). It does not have OMP, Mistral Vibe,
Cline, Copilot and others.

**Claude Code** (`mcp`):

1. The driver checks the support level (`claude.ts:902`).
2. It throws unless the turn is isolated, does not use the person's own
   MCP config, and has a known CLI with `--strict-mcp-config`. The text:
   "Claude cannot confirm a restricted MCP configuration for this
   account. ..." (`:973-975`). An isolated turn adds `--strict-mcp-config`
   and `--setting-sources project`. The comment says that without them one
   desktop got "407 tools, ~10k tokens" (`:976-979`).
3. For each MCP server (all of them, when there is a scope), it removes a
   server that `canUseMcpServer` refuses, and puts each other server
   behind a gate with the scope (`:1054-1057`). `--allowedTools` keeps
   only the servers that remain (`:1059`).
4. (changed in v0.1.195) The ask server `ogb` runs in-process and gets the
   scope as an argument. It lists `ask_user` only when the scope allows
   `mcp:ogb:ask_user`. Otherwise it has no tool, so the model never sees
   it (`server/drivers/claude-asks.ts:140-141`, `:160`;
   `claude.ts:1013` at `68e42e6e61`). Before v0.1.195, the permission
   proxy got `OMB_PERMISSION_TOOL_SCOPE` and refused a call with a text.
   (At `3597bf62b6` the lines are `claude-asks.ts:141-144`, `:148-176`
   and `:175`, and `claude.ts:1013`. `ask_user` now takes up to 4
   questions on one card. See item 1 of "Changes up to `3597bf62b6`
   (v0.1.200 and v0.1.201)".)
5. The engine-level settings `tools` and `disallowedTools` of a Claude
   instance are a different feature. They become `--tools` and
   `--disallowedTools` (`claude.ts:958`, `:971-972`).
6. The scope is in the key of the warm process. A changed scope closes the
   warm process with "spawn contract changed" (`:1115`, `:1134`, `:1162`).

**Codex** (`mcp`):

1. The driver checks the support level (`codex.ts:348`).
2. With a scope it turns off shell snapshots (`:439`) and turns off each
   MCP server of the person's `config.toml` (`:443`).
3. Each server that `canUseMcpServer` allows goes behind a gate with
   `budget: 0` and the variable `OMB_GATE_CONFIG_<sha256>` (`:451-464`).
   These variables go into the shell exclusion list, so a shell command
   does not see them (`:129-150`, `:528-533`).
4. After `config/read`, the driver checks that no other enabled server
   exists. If one does: "Codex has an MCP server outside the selected
   configuration. ... No prompt was sent." (`:1214-1229`).
5. The scope matches the server name before a rename. A custom `notes`
   can be mounted as `notes_<product>` (`:497-505`).
6. The scope is in the spawn contract, so a changed scope starts a new
   process (`:546-547`).

**ACP core** (all ACP engines, `server/drivers/acp/core.ts`):

1. `sendTurn` parses the scope and throws on a bad one (`:862-864`).
2. A scope that narrows native tools needs the hook
   `toolScopeSessionParams`. Without it: "native tool selection is not
   supported by this engine" (`:865-867`). Only the xAI CLI engine has the hook
   (`grok.ts:563-570`). The capability object has no flag for this
   (`acp/capabilities.ts:4-22`).
3. The MCP servers come from `turn-mcp.ts`: it drops each server that
   `canUseMcpServer` refuses, and puts each other server behind a gate. No
   gate: "Tool selection requires an MCP gate." (`turn-mcp.ts:55-61`).
4. The scope is in the contract key, so a changed scope closes the pooled
   session (`core.ts:936`, `:959-967`).
5. The permission path of ACP has no scope check (`core.ts:564-700`). So
   the gate is the only MCP check on this path (inference).

**The xAI CLI engine** (`native-and-mcp`, `server/drivers/acp/grok.ts`, removed in v0.1.194, back in v0.1.196; lines at `68e42e6e61` in item 3 of the section of batch 23):

1. A scope that narrows native tools becomes an inline agent profile in
   `_meta.agentProfile` (`:563-570`).
2. The profile has `injectDefaultTools: false`, `discoverSkills: false`
   and a list of the allowed native tools from 25 known names (`:273-285`,
   `:341-366`).
3. Only version 1.0.41 is accepted (`:345-348`). MCP tools need
   `native:search_tool` and `native:use_tool` (`:349-351`).
4. The CLI does not accept an empty list. For an empty selection the profile
   lists `read_file` and puts it in `disallowedTools` (`:362-364`).
5. The driver joins the scope with the person's own profile of that CLI. It
   refuses what it cannot read safely (`:287-339`).
6. Before the prompt, it asks `_x.ai/mcp/list` for up to 30 seconds in
   all, with 10 seconds for each request (at `68e42e6e61`). It
   refuses the turn when a server is outside the selection, when a listed
   tool is not allowed, or when a selected server is not ready. Each text
   ends with "No prompt was sent." (`:573-602`).
7. A model change under a native scope needs a new process (`:604-608`).

**Pi** (`native-and-mcp`):

1. Pi has no MCP client. The driver writes `mcp.json` (mode 0600) with the
   servers, the scope, a receipt path, the approval mode and the
   `askUser` flag (`pi.ts:401-413`). `ask_user` is there only when the
   scope allows `native:ask_user` (`:404`).
2. The extension `pi-mcp-extension.ts` applies the scope in three layers:
   1. Pi's active tool list (`getActiveTools` / `setActiveTools`), on each
      session and model event. It refuses to load when they are missing
      (`pi-mcp-extension.ts:585`, `:613-634`; `:617`, `:644-663` at
      `54a74441f`).
   2. A `tool_call` hook that blocks with "Tool selection excludes this
      tool" (`:597-600`; `:629-631` at `54a74441f`).
   3. A `before_provider_request` filter of the request to the model, for
      the OpenAI, Anthropic and Google shapes. If it fails, it sends no
      tools (`:635-656`; `:666` at `54a74441f`).
3. The extension does not register an excluded MCP tool (`:700`). Each
   call is checked again with its arguments (`:710-714`). At `54a74441f`
   the check is at `:733` and the call check at `:744-747`. Before the
   scope test, the extension also skips each app-only tool: a tool whose
   `_meta.ui.visibility` leaves out `"model"` (`:727-729`). The gate already
   did this for a server behind a gate (changed in v0.1.190).
4. The extension writes a receipt `{ok: true, toolScope}`. The driver sends
   the prompt only when the receipt has the same scope. Otherwise: "Pi
   tool selection enforcement is unavailable. ..." (`pi.ts:836-848`). The
   receipt is in a temp folder that the Pi process can write. So it proves
   that the extension ran, not that a hostile Pi extension did nothing
   (inference).

**Chat driver** (`native-and-mcp`, `openai-chat.ts`, `chat-mcp-tools.ts`):

1. The driver is its own MCP client. It passes the scope to
   `mountChatTools` (`openai-chat.ts:610-615`).
2. It skips servers that fail the mount test (`chat-mcp-tools.ts:551`). It
   filters each tool list with `allowsTool` (`:777-779`), so an excluded
   tool uses no place in the list.
3. With a scope, the agents server is not bridged (`:554-555`), and servers
   at the same address are not merged (`:579-580`).
4. Each call goes through `validate`. It checks the arguments, the
   `use_tool` target and the `call_tool` target (`:809-841`, `:936-938`).
5. `ask_user` is listed only when it is allowed, and a call to it is
   checked again (`openai-chat.ts:618-622`, `:811-812`).
6. The limit of 128 tools counts after the filter (`shared/tool-budget.ts:2`;
   `chat-mcp-tools.ts:118`, `:678`).

### 3.7 The gate

Section 3.6 of `custom-mcp-servers.md` has the main steps. The new facts:

(Changed after v0.1.198: on the Claude driver, a front of saved lists now
gets each line from the CLI before these steps. A held call still meets
the scope check. See items 1 and 2 of "Changes up to `551b3a887f`
(v0.1.199 and after)".)

**A call** (`server/mcp-gate.ts:310-324`):

1. With a scope, a call with no id, a name that is not a string, or
   arguments that are not an object gets -32602 "Invalid tool call"
   (`:311-314`).
2. The gate finds the call target (`callTarget`, `:285-287`). In directory
   mode, `call_tool` has the target `args.name`, and `search_tools` and
   `describe_tool` have no target (`server/mcp-directory.ts:39-44`).
3. On the server `agents`, the target of `use_tool` is a second target
   (`bridgedCallTarget`, `server/drivers/agents-bridge.ts:79-82`).
4. Each target is judged with its own arguments. A target that was
   unwrapped from `call_tool` uses the inner arguments (`mcp-gate.ts:315-320`).
5. A target that is not allowed gives -32602 "Tool selection excludes this
   tool. Check the bot's Access settings." (`:321-322`). A call with no
   target passes (`:321`).
6. With a scope, the agents server always starts without the bridge
   (`server/mcp-gate-config.ts:211`). So the `use_tool` check is a second
   guard. No test covers it.

**A tool list** (`mcp-gate.ts:383-412`), in this order:

1. remove the tools that only an app can see.
2. check the catalog. A tool with no name gives -32603 "Invalid tool
   catalog on a restricted connection" (`:393-398`).
3. apply the scope, by name only. In directory mode the three directory
   tools stay (`:399-400`).
4. fit the schemas to the profile of the model (`:402-404`).
5. add the tool `query_result` when the result budget is more than zero.
   It stays under each scope (`:405-409`; `mcp-gate.test.ts:534-541`).
6. cut the list to `OMB_TOOL_LIMIT` (`:410-412`).

**The remote proxy** (`server/mcp-remote-proxy.ts`), in directory mode:

1. It reads the scope from `OMB_REMOTE_MCP_DIRECTORY` (`{name,
   toolScope}`). A bad value stops the process: "A selection that cannot
   be read must never widen to all tools" (`:91-104`).
2. It builds the catalog with the allowed tools only. It keeps the other
   names as "withheld" (`:262-270`).
3. `call_tool` of a withheld name gets "Tool selection excludes ...". A
   name that does not exist gets "No tool named ..."
   (`mcp-directory.ts:513-515`, `:548-550`, `:563-565`). So the bot can
   find out that a hidden tool exists. It does not see its schema.
4. The proxy checks by name with no arguments (`mcp-remote-proxy.ts:153`).
   The gate checks with the arguments. A scoped remote server in
   directory mode gets the scope in both, so it is checked by both
   (inference from `mcp-gate-config.ts:196-220`).

**Fail closed.** A bad scope stops the gate before the server starts
(`mcp-gate.ts:56-65`, `:212-213`). A scoped server that cannot have a gate
throws "Tool selection requires a supported MCP server."
(`mcp-gate-config.ts:205-206`). A duplicate request id, a bad frame or an
answer to an unknown id ends the gate (`mcp-gate.ts:333`, `:363-372`).

### 3.8 A change during a turn

The note of the card says: "Added access applies from its next turn;
removed access may stop sooner." (`src/locales/en.json:6500`). The user
document adds: "Stop its turns to remove access from tools it already
loaded." (`docs/tool-selection.md:12-14`).

These checks read the live bot in the store at each call. A narrowing
stops them at once:

1. the calls of an MCP app card. `tools/list` is filtered, and
   `tools/call` gets 403 "The bot's tool selection does not include that
   tool." (`server/chat-apps-mcp.ts:305-317`). The bot comes from the
   store on each request (`server/routes/chat-apps.ts:104`).
2. whether an app card can still reach its server
   (`chat-apps-mcp.ts:261-271`).
3. the `mcp_server` tool of a bot (`server/host/mcp-chat.ts:94`, `:114`).
4. the list of the computer choice tool (`server/index.ts:5973`).
5. the text of the refusal of `message_person`. This changes only words
   (`server/host/message-person-bots.ts:46`).

These use the copy from the turn start and do not change until the turn
ends:

1. the scope in the input of the engine, and so each gate of the turn
   (`index.ts:7500`, `:10165`). The gate gets the scope in its environment
   at its start.
2. the native profile of the xAI CLI engine, the extension config of Pi and the server
   list of the chat driver (section 3.6).
3. the MCP mounts of the turn and the cloud computer
   (`index.ts:7783-7785`, `:7812`, `:7834`, `:9670`, `:9809`).
4. the name of the ask tool in a delegated brief
   (`server/host/ask-cards.ts:60`).

So the engine-side checks and the gates keep the copy from the turn
start. Only the host checks in the first list read the live scope. One of
them, the `mcp_server` tool, is a tool that the engine loaded, and it stops
at once. A tool behind a gate does not stop until the turn ends. The next
turn gets the new scope, because the scope is part of the process key
of Claude Code, Codex and the ACP core (section 3.6).

### 3.9 Tool selection and approvals

- A selected tool still needs its approval. The scope does not approve
  (`scripts/verify-pi-tool-scope.ts:111`; the card says "Existing approvals
  still apply", `en.json:7387`).
- "Always allow" keys are separate (`server/provider-tool-allow.ts:37-47`,
  `server/mcp-grant-spec.ts`). `custom-mcp-servers.md` section 3.6 has
  them.
- The user document says that selection is not a sandbox: an allowed shell
  tool keeps all its power (`docs/tool-selection.md:131-132`).

### 3.10 Limits and edge cases

| Item | Value | Source |
|---|---|---|
| Selectors in one list | 256 (allow and deny each) | `tool-scope.ts:19`, `:57` |
| Characters in one selector | 1,024 | `tool-scope.ts:20`, `:29` |
| Server name | `^[a-z][a-z0-9_-]{0,31}$` | `tool-scope.ts:15` |
| Version of the xAI CLI engine | 1.0.41 only | `grok.ts:352-353` at `68e42e6e61` |
| MCP catalog wait of the xAI CLI engine | 30 s in all, 10 s for each request | `grok.ts:589`, `:591`; `server/mcp-http.ts:41` at `68e42e6e61` |
| Chat tool limit | 128, after the filter | `shared/tool-budget.ts:2` |
| Directory mode | past 40 tools or 100,000 characters | `mcp-directory.ts:18-21` |

Edge cases:

- `{allow: []}` gives no tools. The UI says "No tools selected".
- `{}` and `{deny: []}` allow all tools but count as a scope (section 3.5).
- A valid name that is not available selects nothing. It does not fall
  back to all tools (`docs/tool-selection.md:31-32`).
- An app-only MCP tool is judged by its server, not by its name
  (`chat-apps-mcp.ts:306`). A deny of that one tool does not block it.
- `mcpServersHost.prepare` gets the Vault keys of each enabled server of
  the bot, also of a server that the scope excludes
  (`server/host/mcp-servers-host.ts:207-212`).

## 4. The data

**The stored value** (`packages/phone-protocol/src/tool-scope.ts:4-7`):

```ts
type ToolScope = { allow?: string[]; deny?: string[] };
```

- On the bot: `WireBot.toolScope?`, with the doc text "Owner-selected
  original tool identities. An empty allowlist permits none."
  (`packages/phone-protocol/src/wire.ts:390-391`).
- Stored in `<data>/bots.json`, in the bot row, not in a thread
  (`server/store.ts:114-118`, `:646-649`). It goes to each client in the
  wire bot (`store.ts:174`).
- In the turn input: `SendTurnInput.toolScope?: ToolScope`
  (`server/contracts.ts:137-138`).
- In the new-bot defaults: `toolScope?: ToolScope | null`
  (`shared/new-bot-defaults.ts:17`).
- In a team file: `tools: {allow, deny}` (`server/headless/team-file.ts:53`).

**The checked tool** (`tool-scope.ts:9-11`):

```ts
type ToolIdentity =
  | { kind: "native"; name: string }
  | { kind: "mcp"; server: string; name: string };
```

**To the gate and the proxy:**

| Variable | Holds | Source |
|---|---|---|
| `OMB_GATE_TOOL_SCOPE` | the scope as JSON | `mcp-gate-config.ts:217` |
| `OMB_GATE_CONFIG_<sha256>` | the private gate record of Codex | `mcp-gate.ts:22-39`, `codex.ts:451-464` |
| `OMB_REMOTE_MCP_DIRECTORY` | `{name, toolScope}` | `mcp-remote-proxy.ts:92-104` |
| `OMB_PERMISSION_TOOL_SCOPE` (gone in v0.1.195) | the scope, for `ask_user`. Now an argument of `claudeAskServer` | `claude.ts:1013` at `68e42e6e61` |
| Pi `mcp.json` | `{mcpServers, toolScope, scopeReadyPath, approvalMode, askUser}`, mode 0600 | `pi.ts:401-413` |

The gate removes each `OMB_GATE_*` key before it starts the server
(`mcp-gate.ts:225-226`).

**The support table** is a constant keyed by the driver kind
(`shared/tool-scope-support.ts:4-9`), not a capability flag.

**Related fields of the bot** that also limit tools, separate from
`toolScope` (`wire.ts:321-391`): `mcpServers`, `toolsOff`,
`connectorTools`, `connectorScopes`, `alwaysAllow`, `phoneApps`,
`xResearch`.

## 5. The UI

The Access section is a column of cards
(`src/components/bot-settings/AccessSection.tsx:673`). Tool selection is
the seventh card, after "MCP servers" and "Tools" (the tool groups)
(`:748-750`). It shows also for a draft bot. Its key is the bot id, so a
change of bot makes a new card (`:750`).

**The card** (`ToolSelectionCard.tsx`), top to bottom:

1. Title "Tool selection". Text "Advanced: narrow the tools offered to this
   bot. Existing approvals still apply." (`:55-56`; `en.json:7386-7387`).
2. The status line (`:57-60`):
   - a bad stored value, as an alert: "This bot's saved tool selection is
     damaged, so the bot can't start. Choose its tools again to fix it."
     (`en.json:7388`).
   - `allow: []`: "No tools selected".
   - no scope: "All current tools".
   - else: "Custom selection saved".
3. "Available tools", a `Select` with "All current tools" and "Custom
   selection" (`:61-68`). From "All" to "Custom" ticks the box by default
   (`:64`).
4. In custom mode (`:69-85`):
   - the box "Only allow listed tools".
   - "Allow (one per line)", 3 rows, monospace. It is off when the box is
     not ticked.
   - the hint "An empty Allow list selects no tools. Save to apply it."
     when the box is ticked and Allow is empty.
   - "Exclude (one per line)", 2 rows, placeholder `mcp:mail:send`.
   - the syntax line: "Use original names: native:NAME or mcp:SERVER:NAME.
     native:* and mcp:SERVER:* include all tools in that group. Exclude
     wins." (`en.json:7412`).
   - for the xAI CLI engine only: the version note and the need for
     `native:search_tool` and `native:use_tool` (`en.json:7413`).
5. The Allow placeholder depends on the engine (`:50-52`): Pi
   `native:read`, `native:edit`, `native:write`. The xAI CLI engine
   `native:read_file`, `native:search_replace`, `native:write`. An `mcp`
   engine `native:*`, `mcp:mail:read_notes`.
6. Alerts: the engine warning (`en.json:7414-7415`, "This selection will
   stop before sending a prompt"), the parse error, the save error
   (`:86-90`).
7. When the bot works: "This bot is working. Added access applies from its
   next turn; removed access may stop sooner." (`:91`). The editor stays
   on.
8. The button "Save tool selection", "Saving tool selection…" during a
   save. It is off while a save runs, when there is no change, or when the
   parse fails (`:93-96`). The link "Examples and AI support" opens
   `docs/tool-selection.md` of the reference project on GitHub (`:97`).

**States:**

- Saving: the select and the fields are off.
- No loading state.
- No time limit on the save. A save that hangs keeps "Saving" until it
  ends (`:37-49`).
- The parse error text comes from the parser and is not translated
  (`:89`).

**Other places that show the scope:**

- An Exclude of `mcp:computer:*` changes the place picker. The Cloud tile
  says "What {bot} can use doesn't include a desktop."
  (`packages/phone-protocol/src/place-view.ts:127`, `:184`;
  `src/lib/place-view.ts:75`; `AccessSection.test.ts:262-271`).
- The tool count line of the MCP card: "Its last turn listed {listed} of
  the {limit} tools its AI takes at once." It is the only sign of the size
  of the list (`ToolBudgetLine.tsx:7-33`; `en.json:7384-7385`).

**DESIGN.md:** the card uses `Select`, as the rule asks (`DESIGN.md:291`).
The Save button has its own classes, not `.ui-button` (`DESIGN.md:290`,
`ToolSelectionCard.tsx:94`).

## 6. The tests

| Test | What it guarantees |
|---|---|
| `shared/tool-scope.test.ts` (122) | No scope and `{}` keep all tools. Deny wins. Exact, case-sensitive names, and a name with `:`. 27 bad values allow nothing and mount no server. Duplicates go, order stays, `allow: []` stays. The mount test. The phone batch. The widen test, also from a bad old value |
| `server/mcp-gate.test.ts` (549) | Each page of the list is filtered and `nextCursor` stays. An excluded call gets -32602 and the server never runs it. Deny wins over a wildcard. A bad scope stops the gate before the server starts. A bad catalog gives -32603. Directory mode. `query_result` stays. The `OMB_GATE_*` keys do not reach the server. No test of the `use_tool` target or of a duplicate id |
| `server/mcp-gate-config.test.ts` (207) | `allow: []` is valid. The scope reaches the gate and the directory proxy |
| `server/tool-scope.e2e.test.ts` (190) | Save, clear, 400 for bad values, 403 for a client session, 400 on the profile route. New-bot defaults. The scope is on disk before a failed greeting. A bad stored scope blocks a direct turn, a room and a goal, and starts no engine |
| `server/drivers/tool-scope-coverage.test.ts` (18) | Each built-in driver has a row. `{allow: "all"}` is invalid. Only `native-and-mcp` engines accept `{allow: []}` |
| `server/drivers/acp/tool-scope.test.ts` (168) | The profile of the xAI CLI engine and its join with the person's profile. Refusals of what that CLI cannot read. The gate and the token for an ACP server. Gemini refuses a native scope, also at Full access |
| `codex.test.ts`, `claude.test.ts` (ranges) | `{allow: []}` refused. Servers of `config.toml` turned off. A server outside the selection stops the turn. The rename of a server |
| `pi-mcp-extension.test.ts`, `chat-mcp-tools.test.ts`, `openai-chat.test.ts` (ranges) | The three layers of Pi, no tools on a failure. The filter before the 128 limit. An excluded call returns `{ok: false}` |
| `server/store.test.ts`, `bot-patch.test.ts` (ranges) | Widen after the save. Narrow at once. A narrowing during a turn is accepted |
| `src/components/bot-settings/AccessSection.test.ts` (457) | The status lines. The alert for a bad value. The engine warning. The note while busy |
| `scripts/testing/tool-selection-ui.e2e.test.ts` (151) | A full flow in the real window: save, a wildcard in a name refused, an empty Allow list saved with the engine warning, clear, a 409 shown and a retry, a late error not shown on another bot, a copy keeps the scope, the busy note |
| `scripts/verify-tool-scope.ts`, `verify-local-tool-selection.ts`, `verify-pi-tool-scope.ts` | Manual checks with the real xAI CLI engine 1.0.41 and the Pi CLI and a local model. The readers did not run them |

The verification document lists the checks that were done: Pi 0.99.1 and
the xAI CLI engine 1.0.41, Codex 0.156.1 and 0.159.2, and a local
model (Qwen3.5-2B, 8,192 context) on Pi and that CLI. A drafting scope
gave Pi 3 schemas (2,297 bytes) and that CLI 3 schemas (3,516 bytes),
against 25 schemas (44,415 bytes) for that CLI with no scope
(`docs/verification/tool-selection.md:54`, `:71-80`, `:99-117`). The other
engines, a packaged desktop and real accounts were not checked (`:196-201`).

## 7. Ours compared

We have no part of this feature yet. `bot-protocol` has `event.rs`,
`ids.rs` and `message.rs`. `bot-engine` and `bot-core` have only `lib.rs`.

| The reference project | Ours (crate and module) | State |
|---|---|---|
| `packages/phone-protocol/src/tool-scope.ts` (parse, match, mount test, widen test) | `bot-protocol::tool_scope` | P234 puts "the tool scope parse and match" in a pull request of step 16 |
| `packages/phone-protocol/src/agents-tool-names.ts` (sub-names, aliases) | `bot-protocol::tool_scope`, with the names of our own tools of step 12 | no proposal yet |
| `shared/tool-scope-support.ts` (table keyed by driver kind) | a capability of the driver in `bot-engine` | P237 (open) |
| The bot row in `bots.json`, `server/store.ts:1474-1501` | the bot row in the store of `bot-core` (steps 6 and 8) | no step yet |
| `server/routes/bot-patch.ts` (owner only, the widen guard) | a Tauri command in `bot-desktop` that calls `bot-core`. We have no HTTP server (decision D10) | P243 (open) |
| `server/index.ts:2868-2874` (scope copy at turn start) | the turn setup in `bot-core`, which passes the scope to the driver | no step yet |
| `server/mcp-gate.ts`, `mcp-gate-config.ts`, `turn-mcp.ts` | `bot-engine::mcp::gate` (step 16) | P234 |
| The drivers: `claude.ts`, `codex.ts`, `acp/core.ts`, `acp/grok.ts`, `pi.ts`, `openai-chat.ts`, `chat-mcp-tools.ts` | each driver of `bot-engine` (steps 5, 9, 16) | no proposal yet |
| `ToolSelectionCard.tsx`, `AccessSection.tsx` | `bot-desktop/ui`, the Access settings of a bot | no step yet |

Our rules that already differ from the reference:

- **Capability flags, not names** (`AGENTS.md`). The reference keys the
  support by the driver kind (`shared/tool-scope-support.ts:4-9`) and the
  ACP core uses the presence of a hook (`acp/core.ts:865-867`). P237 covers
  this.
- **Typed refusals** (`AGENTS.md`). The drivers throw an untyped `Error`
  with a text (`tool-scope-support.ts:18`, `:20`; `claude.ts:973-975`;
  `codex.ts:1214-1229`; `grok.ts:573-602`).
- **One transaction for each state change** (`AGENTS.md`). The import and
  the team file make a bot first and set its scope after
  (`team-backup.ts:184-198`, `team-apply.ts:223-229`).

**From the update to v0.1.195.** The support table of the reference is
still keyed by the driver kind (`shared/tool-scope-support.ts:4-9`). The
retired engines left the table in one commit (`08555d2757`). Our support
level is a capability of the driver (P237), so a new engine brings its
level with it, and no table of names changes.

## 8. Where we can be better

1. **One type that cannot hold a scope with no effect.** A Rust enum with
   two values: all tools, or a restriction. The parse turns `{}` and
   `{deny: []}` into "all tools".
   - Reason: a wrong state that the compiler refuses. In the reference,
     `{deny: []}` allows everything but turns off the bridge and the
     prestart, and it needs the strict config on Claude Code
     (`agents-bridge-switch.ts:301-304`, `engine-prestart.ts:82`,
     `claude.ts:973-975`). The card can save it (`ToolSelectionCard.tsx:28-30`).
     The team file already does this (`team-file.ts:124-126`).
2. **Make the bot and its scope in one write on each path.** Create,
   import and team apply pass the scope to the create step.
   - Reason: our rule of one transaction. In the reference, team apply
     leaves a bot with all tools between two requests, and a failed PATCH
     leaves it so (`team-apply.ts:223-229`). The duplicate code already
     knows the risk (`bot-duplicate.ts:1`).
3. **Refuse at the save a scope that the engine cannot apply.** Keep the
   check at the turn start too, because the engine of a bot can change.
   - Reason: a stored scope that can never run is a wrong state. The
     reference saves it and fails each turn later
     (`ToolSelectionCard.tsx:86-93`; `tool-selection-ui.e2e.test.ts:73-78`).
4. **A narrowing reaches the running gate.** The gate is a process that
   the engine starts, so it asks `bot-core` for the current scope over a
   local socket at each `tools/call`. It fails closed when the socket is
   gone. Up to v0.1.194 the reference used this pattern for approvals:
   the permission proxy asked the broker over a socket. Since v0.1.195
   the Claude asks run in-process (`server/drivers/claude-asks.ts:140-141`
   at `68e42e6e61`), so the socket design is ours (inference). The cost
   is one local round trip for each call (inference).
   - Reason: in the reference, a tool behind a gate does not stop until
     the turn ends (section 3.8), and the text "may stop sooner" does not
     say which tools stop. The reference already reads the live scope for
     app cards and the `mcp_server` tool (`chat-apps-mcp.ts:305-317`,
     `mcp-chat.ts:94`).
5. **If we build the bridge, keep it on under a scope.** Our plan has no
   bridge for now (P202). If a small local model brings it back, our gate
   judges `use_tool` by its target, as the reference gate already does
   (`mcp-gate.ts:315-320`).
   - Reason: "the size of the tool list of one turn". In the reference, a
     scope that removes one tool adds all agent tools in full, 27 to 39
     tools (`agents-bridge-switch.ts:301-304`;
     `docs/agents-tool-bridge.md:72-78`).
6. **One answer for a withheld tool and a missing tool** in the
   directory.
   - Reason: "an access right in the wrong place", a small one. The
     reference tells the bot that a hidden tool exists
     (`mcp-directory.ts:513-515`, `:548-550`). This conflicts with a
     useful message for the model, so the author decides.
7. **The copy of a bot by a team member** keeps the scope of its source
   (the core copies it), or the copy is refused.
   - Reason: a copy wider than its source is a surprise
     (`bot-duplicate.ts:13-17`, `bots-create.ts:135-140`).
8. **Typed refusals with one text each.** `ToolScopeInvalid`,
   `ToolScopeUnsupported { native: bool }`, `McpConfigNotConfirmed`. The
   UI translates them.
   - Reason: our rule. The reference shows the raw parser text in the card
     (`ToolSelectionCard.tsx:89`).

**Problems of `changelog.md` section 5 in this feature:**

| Problem | What the reference has here |
|---|---|
| The size of the tool list of one turn | Good: the scope filter runs before the schema fit and the count cap (`mcp-gate.ts:393-412`, `chat-mcp-tools.ts:777-779`). Bad: any scope turns off the bridge, so the agents part of the list gets larger (point 5). The card has no count. The selection limits selectors, not tools |
| A secret or an access right in the wrong place | A loopback caller with no `Origin` header can widen while all bots are idle (`bot-patch.ts:625-663`, P243). The team apply window and the member copy (points 2 and 7). Withheld names are visible (point 6). Vault keys of excluded servers are prepared (`mcp-servers-host.ts:207-212`). An app-only tool is judged by its server only (`chat-apps-mcp.ts:306`). Good: secrets go in a 0600 file or the environment, never in argv (`claude.ts:1073-1078`, `pi.ts:401-413`, `mcp-gate-config.ts:166`), and Codex hides the gate records from the shell (`codex.ts:528-533`) |
| The tool connection of an engine (section 6) | Six ways to apply one scope: a gate and a strict config (Claude Code), a gate and a check of `config/read` (Codex), a gate for ACP, an inline profile and `_x.ai/mcp/list` (the xAI CLI engine), a three-layer extension and a receipt (Pi), and an in-process filter (chat driver). Each engine that loads its own servers needs a special refusal. Our single connector of D12 makes the gate the one MCP path |
| One slow or stuck part blocks the others | Codex launch slots are shared by all bots (`codex.ts:418-432`). The xAI CLI engine waits up to 30 s, for one turn only (at `68e42e6e61`). In directory mode, one catalog read of up to 120 s holds each call on that server (`mcp-remote-proxy.ts:157`, `:262-279`). Background probes of app servers run one at a time, up to 45 s each (`chat-apps-mcp.ts:28`, `:384-418`). A duplicate id ends the gate of one server. The card save has no time limit |

**From the update to v0.1.195.**

- No ACP engine now narrows native tools (change 2 of the section "Changes
  up to `26a102f16`"). The hook `toolScopeSessionParams` and its refusal
  stay in the core with no engine that uses them
  (`server/drivers/acp/core.ts:100`, `:852-854`). We add such a hook only
  with an engine that needs it.
- The tool search keeps the scope on each path that this update read
  (change 4). Our runtime can keep that order: the scope check first, then
  the search catalog from the allowed tools only.

## 9. Not verified

- How `allowsTool` with no arguments in the proxy and with arguments in
  the gate can disagree for a sub-name selector
  (`mcp-remote-proxy.ts:153`, `mcp-gate.ts:321`).
- The native tools of Codex (`server/drivers/codex-tool-surface.ts`).
  Codex is `mcp` only, so a scope cannot change them. (Batch 26 read
  `claude-unusable-tools.ts` completely at `3597bf62b6`. See items 2 and
  3 of "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)".)
- Whether `teamConnections.turnMcp` and `attachCustomMcp` drop the servers
  outside the scope before a driver does.
- Whether the host routes behind the agents, phone and data tools check
  the live scope at each call (`server/routes/internal-mcp.ts` was not
  read). Update (v0.1.193): the file was read only at `:1-4`, `:24` and
  `:95-110`. A search finds no `toolScope` in it. So the scope is not
  checked in this file. A check in a caller is still possible.
- Whether `roomSessions` starts a new engine session when only the scope
  changes.
- Whether a turn can start on a new bot in the team apply window.
- What a member's copy can reach with no scope (its default servers and
  approval level).
- The draft transport of `NewBotDialog` for the card's save.
- Whether the gate records of Codex, which are in one shared environment,
  can be read by another gate (`mcp-gate.ts:22`, inference).
- Whether an inherited `name_override` of the xAI CLI engine can rename a tool to an
  allowed name (`grok.ts:354`).
- The manual verify scripts were not run.
- `docs/verification/engines.md` lines 1-49 and 76-175, and the
  screenshots of the verification document, were not read.

**Checks of the lead against the code** (each one holds):

1. The parse, the match, the phone batch, the agents rule, the mount test
   and the widen test: `tool-scope.ts:1-148`, read in full.
2. The support table and its two refusal texts: `tool-scope-support.ts:4-24`.
3. The sub-names and aliases: `agents-tool-names.ts:1-99`, read in full.
4. The gate call check and the list order: `mcp-gate.ts:310-324`, `:383-412`.
5. Widen after the save, narrow at once: `store.ts:1474-1501`.
6. The route: null clears, 400, the widen guard and its second check:
   `bot-patch.ts:358-364`, `:625-663`, `:698-705`.
7. The 409 at turn start: `index.ts:2868-2874`.
8. The card: what it sends, the warning that does not block:
   `ToolSelectionCard.tsx:1-100`, read in full.
9. Any scope turns off the bridge and the prestart:
   `agents-bridge-switch.ts:301-304`, `engine-prestart.ts:82`.
10. Claude Code, Codex, Pi, the xAI CLI engine and `turn-mcp`: the lines of section 2,
    row "Lead".
11. The member copy, the editor fields, the team apply window, the import
    order and the live check of app cards: `bot-duplicate.ts:13-26`,
    `request-auth.ts:584-588`, `team-apply.ts:221-231`,
    `team-backup.ts:184-198`, `chat-apps-mcp.ts:300-318`.

**Not verified in the update to v0.1.193:**

- The other commits of the range that change a file this feature cites
  were not read: `fae1b3d89` in `server/store.ts`, `server/config.ts`,
  `packages/phone-protocol/src/wire.ts`, `server/drivers/claude.ts`,
  `server/drivers/codex.ts` and `server/drivers/chat-mcp-tools.ts`, and
  other commits in `server/request-auth.ts`, `server/routes/bot-patch.ts`,
  `server/routes/bots-create.ts`, `server/drivers/acp/core.ts` and
  `server/index.ts`. Their cites are not checked at `eb9059671`.
- The tests of the key of a generic ACP ask. Nobody here read
  `server/provider-tool-allow.test.ts` at `eb9059671`.

**Not verified in the update to v0.1.195:**

- How the SDK coding engine applies the scope inside its SDK. This update
  read only `server/drivers/grok-build/driver.ts:60-85` and
  `server/drivers/grok-build/agent-host.ts:60-160`.
- The cited lines of the earlier sections in `server/drivers/claude.ts`,
  `server/drivers/codex.ts`, `server/drivers/acp/core.ts`, `server/store.ts`
  and `server/request-auth.ts` were not mapped to `26a102f16`. The range
  changes each of them.
- No test was run. The scope order of the new search paths comes from the
  code only.
