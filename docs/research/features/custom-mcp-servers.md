# Custom MCP servers: the registry, grants, sign-in, the proxy and the timeout

Feature row of [`../reference-features.md`](../reference-features.md),
group 3. The parts are:

- the MCP registry and the MCP tool grants for each bot.
- the "MCP servers" tab.
- the stdio proxy for a remote server.
- OAuth sign-in to a remote MCP server, also from another computer.
- the token store and refresh.
- the `mcp_server` chat tool and the MCP call timeout.

Step 16 of [`../../plan/README.md`](../../plan/README.md). Crate:
`bot-engine`, with types in `bot-protocol` and the stored list in `bot-core`
(section 7).

Read on 2026-11-25 at commit `96ff84455` of the reference project. Updated
on 2026-11-28 to commit `e1cc6a290` (after the release v0.1.186, tag commit
`70eb44c1a`), and on 2026-11-30 to commit `238f2c67e` (the version commit of
v0.1.187, which has no tag and no release). Updated on 2026-12-01 to
commit `54a74441f` (the tag v0.1.190), and on 2026-12-03 to commit
`eb9059671` (the tag v0.1.193; the range `54a74441f..b73c43d5e` is not
read yet). This file is correct at
`e1cc6a290` for the changes that the section "Changes up to `e1cc6a290`
(v0.1.186)" names, at `238f2c67e` for the changes that the section
"Changes up to `238f2c67e` (v0.1.187)" names, and at `54a74441f` for the
changes that the section "Changes up to `54a74441f` (v0.1.190)" names, and
at `eb9059671` for the changes that the section "Changes up to `eb9059671`
(v0.1.193)" names. The other parts were read at `96ff84455`. A line number in a part that did not
change is a line at `96ff84455`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. Only what
the range `eb9059671..26a102f16` changes was updated, in the section
"Changes up to `26a102f16` (v0.1.195)".

All paths are in the reference project unless a line says "ours". The
`enterprise/` directory was not opened. For the first read, ten subagents
read ten groups of files, and the main session checked 25 key claims against
the code. For the update, four subagents read four groups of changed files,
and the main session checked 24 key claims (section 9 lists what is not
checked). For the update to `238f2c67e`, one reader read the six changed
files of this feature and the diffs of the other commits that change a cited
file. For the update to `54a74441f`, three readers read the commits of the
range that change a cited file, and the writer checked each new line
against the code.

Updated on 2026-12-07 to commit `68e42e6e61`, the tag v0.1.198 (batch
23). The notes of batches 20 to 22 were checked against the code at
`68e42e6e61`. The section "Changes up to `68e42e6e61` (v0.1.198), batch
23", at the end of this file, has the result. Change 48 and the cites of
`server/drivers/acp/grok.ts` are corrected in place.

Updated on 2026-12-07 to commit `741b0e8684` (batch 24). This commit is on
the upstream `main` after the tag v0.1.198 (`68e42e6e61`), and no release has
it yet. The section "Changes up to `741b0e8684` (after v0.1.198)", at the end
of this file, has the changes 53 to 55, the old notes and the lines that
moved. The lines that it makes wrong have a mark in place.

Updated on 2026-12-09 to commit `551b3a887f` (batch 25). This commit is on
the upstream `main` after the tag v0.1.199 (`e096d48b4c`). The section
"Changes up to `551b3a887f` (v0.1.199 and after)", at the end of this
file, has the changes 56 and 57, the old notes and the lines that moved.
The lines that it makes wrong have a mark in place.

In quoted text from the reference project, `<product>` replaces the product
name of the reference project.

## What this file adds to earlier research

- [`agent-tools.md`](agent-tools.md) has our own tools given to engines as an
  MCP server, the tool directory (`search_tools`, `describe_tool`,
  `call_tool`) and the 128-tool limit. This file does not repeat them. It
  adds the person's own servers: how they are stored, tested, granted,
  signed in to and started for each engine.
- [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) has the tool loop
  of the chat driver. This file adds the remote proxy behind that loop, the
  MCP call timeout and the `mcp_server` tool.
- [`write-only-secrets.md`](write-only-secrets.md) section 3.9 has the
  `vault:<id>` pointers in outline. This file adds the rules of
  `server/vault/mcp-keys.ts` (section 3.2).
- [`approval-cards.md`](approval-cards.md) has the double answer and the
  supersede rule of MCP change cards. This file adds the full action matrix
  of `mcp_server` (section 3.9).
- [`security-model.md`](security-model.md):993-994 lists the content and the
  mode of `mcp-oauth.json` as not verified. Section 4.3 of this file answers
  it.

**Lines of done research files that are now wrong** (the reference project moved 127
commits since `eee23ebbe`, and some files were read at older commits):

| Done file and line | It says | At `96ff84455` |
|---|---|---|
| `write-only-secrets.md:157-158` | `server/mcp-registry.ts:126-127`, `:211-241` | `:142-143` (`MAX_ARGS`, `MAX_ENV`). The schema range is now `:228-259`: env `:228`, `:238`, headers `:259`, `:269`, client secret `:250`, `:272` |
| `write-only-secrets.md:66` | `server/mcp-registry.ts` has 551 lines | 584 lines |
| `chat-driver-tool-calls.md:94` | `chat-mcp-tools.ts` (950) | 953 lines |
| `chat-driver-tool-calls.md:123` | `fake-http-mcp-server.ts` (375) | 377 lines |
| `chat-driver-tool-calls.md:95` | `own-mcp-http.ts` (81) | 83 lines |
| `agent-tools.md:144` | `own-mcp-http.ts` and test: 81, 140 | 83, 152. The cited lines `:1-8`, `:17-20` and `:61-66` are still correct (the change is at line 78) |
| `chat-driver-tool-calls.md:363-365`, `:515` | one tool call gets 10 minutes | True for a command server only. A URL server goes through the remote proxy in directory mode, which stops `tools/call` at 120 s (`server/drivers/chat-mcp-tools.ts:584-589`, `server/mcp-remote-proxy.ts:339`). So the limit of a URL server is the smaller of the setting and 120 s |
| `chat-driver-tool-calls.md:384-386` | a timed-out server stops for the turn | Exact for a setting below 2 minutes: the chat client's own timer fires first and closes the server (`chat-mcp-tools.ts:280`, `:287-289`). With a setting above 2 minutes, the proxy answers at 120 s with a JSON-RPC error (`-32800`). The chat client treats each JSON-RPC error as a refusal and keeps the server (`:256`, `:288`, `:890`) |
| `turn-limits.md:339` | `contracts.ts:227-228` | `contracts.ts:234-235` |
| `driver-contract.md:600` | `contracts.ts:227` | `contracts.ts:234` |
| `agent-tools.md` section 3.9 item 6 | a server with more than 40 tools is listed as `search_tools` | Incomplete. The feature page limits this to API-model bots, Pi and Codex on a ChatGPT plan. It searches command servers only on API models (`docs/custom-mcp-servers.md:379-380`, `:398`). Checked in the document only |
| `approval-cards.md:548` | the supersede rule | Incomplete. MCP sign-in cards also replace older cards (`server/host/mcp-sign-in-cards.ts:241-247`) |
| `security-model.md:571-574`, `:942` | a "person's own sign-in" turn links `config.toml` and the MCP sign-ins | Narrower than the code. Plan and device homes link `config.toml`, skills, plugins and `.credentials.json` too. Only `auth.json` depends on the kind of login (`server/drivers/codex-shared-home.ts:88`) |

The other cited lines of this feature are still correct. The main session
checked each cited file of this feature with `git diff` from the commit of
its done file:

- `agents-mcp-env.ts` changed one name list at line 8. The cited range
  `:5-10` and the count of 10 lines are correct at `96ff84455`. At
  `e1cc6a290` the file has 13 lines and the list is at `:6-13` (commits
  `68991787a` and `bd23c1d82` add `TOOL_SCHEMA_PROFILE_ENV`).
- `pi-mcp-extension.ts` did not change from `ad27f0716` to `96ff84455`.
  After `96ff84455` it changed: `0163e1782` adds `windowsHide: true`
  (`:111`), and `696a3bfb6` adds `startupMs` (section "Changes up to
  `e1cc6a290`").
- `chat-mcp-tools.ts` changed only after line 494 since `ed8cb7278`, so
  `security-model.md` (`:144`) is still correct. After `e1cc6a290`, commit
  `0888baa43` changes lines 157 to 325, and each later line moves by 27 or
  28 (changed in v0.1.187). Lines of `chat-mcp-tools.ts` that this file
  gives "at `96ff84455`" are not changed here.

## 1. In short

A person adds an **MCP server** in the settings. MCP (Model Context Protocol)
is a JSON-RPC protocol that lets an engine list and call tools of another
program. A server is one of two kinds:

- a **command server** (stdio): the server starts a local program and talks
  to it on its standard input and output.
- a **URL server** (remote): the engine talks to an HTTP address. The
  transport is **Streamable HTTP** or the older **SSE** transport.
  Streamable HTTP sends one POST for each message and gets a JSON or an
  event-stream reply. SSE keeps one GET stream for the replies.

The **registry** is the `mcpServers` map in `<data>/config.json`. It holds at
most 100 servers. A new server is saved **off**. A **test** (the probe)
starts it or calls it, reads its tool list and turns it on when it answers.
The person can also paste a whole configuration from another tool.

Each bot gets servers through two **grants**:

1. `mcpServers`: the list of servers that the bot gets. No list means "every
   server that is on, also the ones added later". At most 20 for each bot.
   (changed in v0.1.195: no limit for each bot, only 100 in all, change 44.)
2. `toolScope`: allow and deny lists of tool selectors, for example
   `mcp:mail:read_notes` or `mcp:mail:*`. Deny wins.

The **gate** is a small stdio process in front of a server. It removes the
tools that the scope excludes from each tool list. It refuses a call to such
a tool before the server sees it.

A URL server reaches most engines through the **remote proxy**: a local stdio
process that does its own handshake with the remote server. One engine (Claude
Code) connects to URL servers itself, unless a gate is necessary.

A URL server can ask for **OAuth sign-in**. The reference project finds the
authorization server (discovery). It registers a new client for each sign-in
(dynamic client registration). Then it opens the browser with PKCE (a
one-time code challenge). The browser comes back to a loopback listener, to a public
https callback, or, from **another computer**, the person pastes the
redirect address back. The tokens go to `<data>/mcp-oauth.json` (mode 0600,
not encrypted). The server refreshes a token before a turn when two minutes
or less are left, and adds `Authorization: Bearer <token>` to the server spec
of the turn.

A bot can manage servers itself with the **`mcp_server`** tool: list, add,
update, enable, disable, restart, test, sign_in, sign_out and remove. Below
Full access, a change that turns a server on, changes it or removes it shows
an **approval card**. A sign-in always shows a **Sign in card**.

The **MCP call timeout** is a setting from 1 to 60 minutes (default 10). Only
the chat driver applies it. CLI engines use their own deadlines.

The UI has four parts:

- the "MCP servers" filter of the Apps pop-up (the plans called it the
  "Connections Center").
- the "MCP servers" card of the Access settings of a bot.
- the "Tool selection" card of the same settings.
- the "Tool time limit" row of the settings.

## Changes up to `e1cc6a290` (v0.1.186)

The range is `96ff84455..e1cc6a290`. It has 736 commits. 82 of them touch
the MCP files that this file cites. The table has each commit that changes
the behaviour of custom MCP servers. "Tag" means that the commit is in the
tag v0.1.186 (`git merge-base --is-ancestor <commit> 70eb44c1a`). "After"
means that it is not. The column "First release" gives the first tag that
has the commit. Some fixes came before v0.1.186, because the base commit is
older than the tags v0.1.182 and v0.1.184.

| # | Change | Commit | Tag or after | First release | File and line at `e1cc6a290` | Sections it changes |
|---|---|---|---|---|---|---|
| 1 | A start check that only times out is no verdict. The server stays in turns and is checked again after 1 minute. After 3 timeouts in a row, it is off, the person hears it once, and the next check is after 30 minutes. Release note: "A server whose start check only timed out stays on, unless that happens three times in a row." | `e375e704e`, `c887e11ab` | tag | v0.1.186 | `server/mcp-health.ts:18-20`, `:83-86`, `:92-97`; `server/host/mcp-servers-host.ts:130` | 3.3, 4.4, 8, 9 |
| 2 | `e375e704e` made the first model request of the chat driver wait for custom servers. `c887e11ab` removed that wait again, before the tag. No release has it | `e375e704e`, `c887e11ab` | tag | none (no net change) | `server/drivers/chat-mcp-tools.ts:803-804` | none |
| 3 | One ACP engine waits up to 30 s (`REMOTE_MCP_STARTUP_MS`), not 10 s, for its selected MCP catalog | `e375e704e` | tag | v0.1.186 | `server/drivers/acp/grok.ts:584`, `:603` | 3.4 |
| 4 | The chat driver counts the stand-in tool of the host computer one time, not two times, in the tool room. A server that fits exactly is listed whole | `2b5394ce2` | tag | v0.1.186 | `server/drivers/chat-mcp-tools.ts:692-693` | none |
| 5 | Claude Code: when the `system/init` message lists a custom server as `failed`, the driver closes the session after the turn. The next turn starts a new process with `--resume`, so the server connects again | `3ce9cc7bf`, `c2c82f1d8` | after | none yet | `server/drivers/claude.ts:734`, `:1293`, `:1375`; `server/drivers/team-tools.ts:12-19` | 3.4, 8 |
| 6 | Pi gives the `agents` server `agentsStartupMs()` (20 s, 30 s on a Cloud) to start. Each other server keeps 8 s, and a server config cannot set its own time | `696a3bfb6`, `87fdf2c5d` | after | none yet | `server/drivers/pi-mcp-servers.ts:47-49`; `server/drivers/pi-mcp-extension.ts:107`, `:230`, `:247` | "What this file adds", 3.4 |
| 7 | Sign in card: a server with no registration endpoint and no pre-registered app makes the card `failed` with the reason. The bot hears the reason one time. Release note: "Servers that can't sign in apps say why on the Sign in card." (`announcements/releases.json:63`) | `fb16c3f2a` (merge `c080c8f16`) | tag | v0.1.186 | `server/host/mcp-sign-in-cards.ts:174-178`, `:194-200` | 3.8 |
| 8 | A turn that parks after the card failed hears the failure text too | `237f93a7a` | tag | v0.1.186 | `server/host/mcp-sign-in-cards.ts:60`, `:296` | 3.8 |
| 9 | Only `no-registration` fails the card. `not-oauth` and `port-busy` leave the card for another tap, because `not-oauth` also covers a discovery that failed for now | `9b065ddc2` | tag | v0.1.186 | `server/host/mcp-sign-in-cards.ts:174-177` | 3.7, 3.8 |
| 10 | Discovery reads `client_id_metadata_document_supported`. A server with that flag and no registration endpoint gets its own `no-registration` text: the reference project does not support a client ID metadata document | `4cc5abe9c` | tag | v0.1.186 | `server/mcp-oauth-discovery.ts:13-14`, `:217`; `server/mcp-oauth.ts:537-541` | 3.7 |
| 11 | A new stdio line reader splits frames on `\n` only. Before, `node:readline` also split on U+2028 and U+2029, which `JSON.stringify` leaves raw in a string. A request then got no answer, or a scoped gate exited. After a handler throws, the buffered frames still come out one by one | `d0d95ebe9`, `41e71b856` | tag | v0.1.182 | `server/stdio-lines.ts:7-41`; `server/mcp-gate.ts:298`, `:363`; `server/mcp-remote-proxy.ts:367-375` | 3.5, 3.6 |
| 12 | A model that reads text only: after its first image refusal, the ACP driver puts `OMB_MCP_TEXT_ONLY=1` on each server of the next turns. The gate, the remote proxy and the proxy of own servers then replace each image of a `tools/call` result with a short text note. The memory is in the process only (500 keys). The bot box lets the variable through | `e60bfef8a`, `2ee617c61` | tag | v0.1.186 | `server/mcp-text-only.ts:13`, `:22-56`; `server/drivers/turn-mcp.ts:115-125`; `server/mcp-gate.ts:424-426`; `server/mcp-remote-proxy.ts:347-349`; `server/bot-box/env.ts:30` | 3.4, 3.5, 3.6 |
| 13 | A second schema profile, `gemini` (2,000 bytes for each tool), goes to Gemini CLI and Antigravity by driver kind. So on these engines a person's command server always runs behind the gate, also with no scope. The gate shortens each schema. A tool that is still over 2,000 bytes at its shortest is left out of the list, with one stderr line. Since v0.1.190 (change 27) the fit first removes annotation and `x-*` keys, inlines local `$ref`s, and gives each array an `items`, also in a schema that fits (changed in v0.1.190). Since v0.1.193 a tool with a protected name stays at its top-level fields when the profile has a list budget (change 39) | `68991787a`, `bd23c1d82`, `ed8c01df9`; `08fc34c51` and `b66e84ee3` (v0.1.186) keep `items` on a collapsed array | tag | v0.1.182 | `server/tool-schema-profile.ts:30`, `:55`; `server/drivers/turn-mcp.ts:47-50`; `server/mcp-tool-schema.ts:116-120` | 3.6, 7, 8 |
| 14 | The native Antigravity CLI has one byte budget for all the tools of a session (55,000 bytes). The person's servers now get a share of it in `OMB_TOOL_LIST_SHARE`. The relay writes the full list to `<data>/tool-list-records/<hash>.json` and fits the list into the share. A search of `server/` found no code that removes a record. Since v0.1.190 (change 28) the Local VM and VPS computer bridges are relays too (changed in v0.1.190) | `b2e662007` | tag | v0.1.184 | `server/drivers/session-tool-budget.ts:66-106`; `server/tool-list-share.ts:35-66`; `server/mcp-gate.ts:229-233`, `:420-422`; `server/mcp-remote-proxy.ts:350` | 3.5, 3.6, 4.4, 8 |
| 15 | Header values of a URL server are trimmed on save and on read. A save refuses a value that Node cannot send in a header (for example a curly quote). A stored bad value fails only its own request, with a 502 that names the header and not the value | `88a285945` | tag | v0.1.184 | `server/mcp-registry.ts:204-206`, `:393-397`; `server/bot-box/broker-headers.ts:10-37` | 3.2 |
| 16 | Hermes: "Always allow" for a tool of a server that only Hermes's own `config.yaml` has is now saved. The key hashes `{engineOwn, server}`, so an edit of that server in `config.yaml` keeps the grant | `b479b025f`, `610f255dc` | tag | v0.1.182 | `server/provider-tool-allow.ts:12-21`; `server/drivers/acp/hermes-mcp-trust.ts:10-23` | 3.6, 3.11 |
| 17 | A bot page can call a tool of the person's server outside a turn (`mcp:<server>:<tool>` in `uses`). A tool with `readOnlyHint: true` runs with no approval and no click, at each access level | `3529752e9` | tag | v0.1.184 | `server/connector-gate.ts:293-322`, `:310-315`; `server/chat-apps-mcp.ts:348-376` | 3.3, 3.6 |

No change in the range: `server/routes/mcp-servers.ts`,
`server/mcp-oauth-store.ts`, `src/lib/mcp-sign-in.ts`,
`src/components/McpServersPanel.tsx`, `src/components/McpServerEditor.tsx`
and `server/mcp-gate-config.ts`. No `en.json` key of the MCP sign-in changed.

**Errors of the first read.** Two statements were already wrong at
`96ff84455`. They are not changes of the range, and the sections correct
them in place:

- Section 7, D12 row: a command server with no scope also gets a gate for
  an MCP apps mount, a schema profile or a tool limit
  (`server/mcp-gate-config.ts:190`, `server/drivers/turn-mcp.ts:47-50`).
- Section 3.11: Hermes is probably a fourth way that the person's own
  config reaches bots. The driver uses `HERMES_HOME`, or else `~/.hermes`
  of the person (`server/drivers/acp/hermes.ts:76-78`,
  `server/env-path.ts:217-219`, the same code at `96ff84455`). Hermes runs
  the MCP servers of its own `config.yaml` (code comment,
  `server/drivers/acp/hermes-mcp-trust.ts:3-6`). Hermes's own code was not
  read (section 9).

## Changes up to `238f2c67e` (v0.1.187)

The range is `e1cc6a290..238f2c67e`. It has 61 commits, and each one is
after the tag v0.1.186 (`70eb44c1a`). v0.1.187 has no tag and no release
yet. Six commits change custom MCP servers. Each line number in this section
is at `238f2c67e`. "After v0.1.186" means that no release has the commit
yet. The numbers go on from the table of v0.1.186, so the plan can cite
"change 18".

| # | Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|---|
| 18 | The sign-in asks to be a confidential client when the list `token_endpoint_auth_methods_supported` of the server leaves out `none`. It asks for `client_secret_basic`, or for `client_secret_post` when the list has only that. With no list, or with `none` in the list, it asks to be public, as before. Before, it always asked to be public. A server that accepts only a client secret then refused the code exchange, and the sign-in ended at "Needs sign-in" | `e21999db2` | after v0.1.186 | `server/mcp-oauth.ts:141-154`, `:556`, `:571-574`, `:813-814`; `server/mcp-oauth-discovery.ts:15-16`, `:209`, `:220`; tests `server/mcp-oauth.test.ts:357-377` | 3.7, 4.3, 8 |
| 19 | The chat client sends `notifications/cancelled` when its time limit for a request ends, then it stops the server. Before, only Stop sent it. A close of the client also cancels each pending request first. No cancel goes for a request whose write failed or did not start | `0888baa43` | after v0.1.186 | `server/drivers/chat-mcp-tools.ts:206-213`, `:287-294`, `:301-307`; tests `server/drivers/chat-mcp-tools.test.ts:495-509`, `:798`, `:806-820` | 3.10, 8 |
| 20 | Nothing cancels an `initialize` request. The chat client sends no cancel for it on Stop, on its time limit or on a close. The HTTP client of the remote proxy sends no cancel for it on an abort | `0888baa43` | after v0.1.186 | `server/drivers/chat-mcp-tools.ts:288-289`; `server/mcp-http.ts:264`; test `server/mcp-http.test.ts:14-32` | 3.5, 3.10 |
| 21 | A failed start of a server in the chat driver: the person and the model get the same short reason as before. The one log line of the skip now ends with the start phase in brackets: the method, the request id, the two time budgets, the state of the pipe write, if a matching answer came, the time used and the result of the stop. A start call with no time left fails before it writes. `0888baa43` first put the phase in the text of the person, and the two later commits moved it to the log | `0888baa43`, `9f9a8cf95`, `891d7e383` | after v0.1.186 | `server/drivers/chat-mcp-tools.ts:160-161`, `:279`, `:309-319`, `:323-325`, `:687-692`, `:777-779`; tests `server/drivers/chat-mcp-tools.test.ts:495-509`, `:829-845` | 3.4 |
| 22 | ACP engines and Muse Code mount the person's own servers before the `composio` and `own_apps` bridges. The bridges come last, as the fallback. A person's server with the name of a bridge is still left out when that bridge is in the turn, and mounts when it is not | `eb4538713`, `97da560c9` | after v0.1.186 | `server/drivers/turn-mcp.ts:40-58`; `server/tool-count-limit.ts:39-53`; tests `server/drivers/turn-mcp.test.ts:141-168` | 3.4 |

The reader checked the other commits that change a cited file. They make
no change to custom MCP servers:

- `41d5e8626`, `1eeba78a5`, `70b62c8c4`, `ed020447b`, `ef128bc16`,
  `4a6da7d49`, `c0e06e60e` and `197d6e589` change `server/index.ts`.
- `d781994b3` and `e13241a68` change the exit text of Claude Code.
- `c92fe0490` sends a licence to connected servers.
- `413ce5078`, `12a8bf6e6`, `e4be59b5d` and `8ea0c6f8a` change the links
  of the workspace backup. `mcp-oauth.json` stays out of the backup
  (`server/workspace-backup-policy.ts:40`).
- `fa94fa1f8` changes the page card of a chat.
- `b01e838f0` adds the `chat_folders` tool, and `49bf2560c` changes the
  `coordinate_bots` schema. `mcp_server` stays in `CORE_TOOLS`
  (`server/drivers/agents-tool-groups.ts:36`).
- `2cf09aa76` adds the PDF preview. No `en.json` key of MCP changed.

The other commits of the range change no file of this feature.

**The confidential registration** (`e21999db2`). The commit names a mail
provider that lists only `client_secret_basic` and `client_secret_post`.

1. Discovery reads `token_endpoint_auth_methods_supported` into
   `tokenEndpointAuthMethods`. An empty list counts as no list
   (`server/mcp-oauth-discovery.ts:209`, `:220`).
2. `registrationAuthMethod` gives `none` when there is no list or the list
   has `none`. Else it gives the method of a client secret: `basic`, or
   `post` when the list has `post` and not `basic`
   (`server/mcp-oauth.ts:141-154`).
3. `register` sends that value as `token_endpoint_auth_method` (`:556`).
4. When the answer has a client secret, the client uses the method that the
   answer names, else the method of step 2 (`:572-574`). When the answer has
   no secret, the client is public (`:571`). Then the code exchange fails as
   before (`:799`).
5. The sign-in record keeps the issued secret in `mcp-oauth.json`, and each
   refresh sends it (`:813-814`, `:259-267`). This was already true for a
   server that issued a secret with no request, for example Supabase.

Two edges, derived and not run:

- A list with none of `none`, `client_secret_basic` and
  `client_secret_post`, for example only `private_key_jwt`, gives a
  request for `client_secret_basic` (`:145-147`, `:153`). The reference
  supports no other method.
- More sign-ins now keep a client secret in clear text in
  `mcp-oauth.json` (section 4.3, section 8 item 2).

The lines of `server/mcp-oauth.ts` after line 147 moved by 6 from
`e1cc6a290`: `begin` is `:577-623`, the `not-oauth` text `:581`, the two
`no-registration` texts `:543-546`, `withMcpSignIn` `:851-867`.

**The cancel rules of the chat client** (`0888baa43`). Each request has a
`cancel` step (`server/drivers/chat-mcp-tools.ts:287-292`).

1. `cancel` writes `notifications/cancelled` with the request id. It does
   nothing for `initialize`. It does nothing when the write of the request
   failed or did not start (`:288-289`). The comment says: "MCP
   cancellation excludes initialize, including when its wait times out or
   the transport closes."
2. Stop: cancel, then the call fails "MCP operation cancelled" (`:293`).
3. The time limit: cancel, then the call fails with the timeout text
   (`:294`). This is new.
4. Each failure that is not a kept refusal closes the client (`:310`,
   `:313`). `close` cancels each pending request, then rejects it, then
   stops the process tree (`:206-219`). This is new.
5. A tool call that timed out therefore writes the cancel to the pipe before
   the process tree stops (`:294`, `:313`, `:920`). For a URL server the
   cancel goes to the local proxy. The proxy aborts its pending request
   (`server/mcp-remote-proxy.ts:327-330`), and its HTTP client sends the
   cancel to the remote server (`server/mcp-http.ts:261-264`). Nothing
   waits for the server to read the cancel before the stop. Derived, not
   run.
6. An unconfirmed stop throws only when a `tools/call` was pending. Before,
   any pending request counted (`:209`, `:222-226`). A failure of the stop
   itself counts as "not stopped" (`:219`).

**The start phase** (`0888baa43`, `9f9a8cf95`, `891d7e383`). The three
commits came on one day. The state at `238f2c67e`:

1. The start budget is measured with `performance.now`, and `remaining()`
   never throws. A call with 0 ms left fails with "MCP startup timed out"
   before it writes (`:279`, `:323-325`).
2. When a start call fails, the client keeps the phase in the public field
   `startupPhase` (`:160-161`, `:316-318`). The phase has no text of the
   server.
3. The error stays the short reason (`:319`). The person and the model see
   `MCP server "X" was skipped for this turn: <reason>` (`:408-410`).
4. `skip` adds ` (<phase>)` to its one log line (`:690`). The log line of
   the host computer does the same (`:778-779`).

**The mount order** (`eb4538713`, `97da560c9`). The commit says: "An engine
reads a turn's MCP servers in mount order, so the model sees the
connected-apps bridge's tools before the person's own configured servers
and picks composio_* for calls a dedicated server (issue reporter's gitea)
covers."

1. `turnStdioMcpServers` adds `agents`, `browser`, `data`, `email`,
   `device` and `computer` (`server/drivers/turn-mcp.ts:33-39`).
2. Then it adds the person's servers (`:43-55`). A server is left out when
   a built-in has its name, or it is named `composio` and the Composio
   bridge is in the turn, or it is named `own_apps` and the own-apps bridge
   is in the turn (`:44-46`).
3. Then it adds `composio` and `own_apps` (`:57-58`).
4. The tool budget gives each server with a known tool count its count
   first (only `agents`). The rest is split evenly, and the first servers
   in the order get the remainder (`server/tool-count-limit.ts:39-53`). A
   test with a budget of 3 after `agents` gives `browser`, `data` and the
   person's server 1 each, and `composio` 0
   (`server/drivers/turn-mcp.test.ts:147-153`).
5. `eb4538713` first left out each person's server named `composio` or
   `own_apps`. `97da560c9` (the same day) brought back the rule of
   `e1cc6a290`: such a server is left out only when its bridge is in the
   turn (test `:155-159`).

Only the ACP family and Muse Code use this function
(`server/drivers/acp/core.ts:892`, `server/drivers/muse-code.ts:548`).
Other engines still mount the bridges first:

- Claude Code: `server/drivers/claude.ts:958-962`, the person's servers
  after them (`:1005-1009`).
- Codex: `server/drivers/codex.ts:484-485`, the person's servers from
  `:500`.
- Pi: `server/drivers/pi-mcp-servers.ts:16`, the person's servers at
  `:38`.
- The chat driver: the bridges are built-ins (`chat-mcp-tools.ts:584-585`),
  and the layout lists built-ins first (`:695-696`).

The name `composio` is reserved (`shared/mcp-name.ts:6`), and the parse of
a stored entry refuses a reserved name (`server/mcp-registry.ts:319-324`,
`:431-433`). So from `config.json` only `own_apps` can reach a turn as a
person's server. The turn also gets servers from `teamConnections.turnMcp`
and `lentMcp.mounts` (`server/index.ts:7791-7792`). This update did not
check if those sources refuse a reserved name. Each engine treats a
person's server named `own_apps` in a different way (derived from the code,
not run):

- ACP and Muse Code: left out when the own-apps bridge is in the turn.
- Claude Code: left out, because the bridge took the name first
  (`claude.ts:1006`).
- Codex: both mount, because the bridge mounts as `<product>_own_apps`
  (`codex.ts:485`, `:501`).
- Pi: the person's server replaces the bridge, because both go into one
  object under one name (`pi-mcp-servers.ts:16`, `:38`).

## Changes up to `54a74441f` (v0.1.190)

The range is `fa1a92378..54a74441f`. `54a74441f` is the tag v0.1.190, the
first release after v0.1.187. Three readers read the commits of the range
that change a file of this feature, and the writer checked each line below
at `54a74441f`. The section describes the net change of each file, so a
change and its revert are not in the list. Each line number in this section
is at `54a74441f`. The numbers go on from the table of v0.1.187, so the plan
can cite "change 23".

This file was at `238f2c67e` before this update. No update read
`238f2c67e..fa1a92378` for this file. A `git diff --stat 238f2c67e
fa1a92378` of about 45 MCP files that this file cites shows one change only:
`64bdbcdf4` in `server/auto-approve.ts`. That commit reads an MCP tool name
past a server name with underscores, so the ask-a-person guard comes before
Full access for such a server too. Release note: "**Full access never
answers a question tool for you,** even when the MCP server's name has
underscores." It is not a change of this range, and this file does not cite
the changed lines. `server/index.ts` and `src/locales/en.json` were not
compared for that gap.

23. **A legacy SSE server cannot move its endpoint to another origin**
    (`eb5eabc5f`). The client resolves the `endpoint` event against the
    server address. Then it refuses an endpoint with another origin
    (`server/mcp-http.ts:387`, `:390`). A refused endpoint fails with
    "invalid endpoint event" (`:393-394`). The first `endpoint` event
    settles the stream, so each request of that server then fails, and a
    later event is ignored (`:384-385`). The code comment says that each
    POST carries the server's headers, so another origin "would hand them to
    whoever the server names" (`:388-389`). Tests:
    `server/mcp-sse-endpoint-origin.test.ts:11-50` (another origin) and
    `:52-84` (a relative `/messages` path).
    - Release note: "**MCP:** legacy SSE servers can't redirect requests to
      another address, and sign-in uses the scopes you typed." The first
      half is this commit. It covers the `endpoint` event only.
    - Still open: `post()` follows an HTTP redirect by default
      (`server/mcp-http.ts:312`), and `remoteMcpSpec` has no filter of
      private addresses (`:65-75`). A 3xx answer can still send the headers
      to another address (derived from the code, not run).
    - Problem of changelog section 5: it fixes one case of "A secret or an
      access right in the wrong place". Section 8 item 11.
24. **Sign-in scopes with no client ID** (`8f0a3e130`, `77c60ec6e`). An
    `oauth` block can now hold only `scopes`. Then the app still registers
    itself, and the sign-in asks for the typed scopes.
    - The type: `clientId` is optional (`server/mcp-registry.ts:33-42`). The
      doc comment says: "Without a client ID it holds only the scopes the
      sign-in asks for, and the app registers itself."
    - The schema: `clientId` is 0 to 512 characters (`:256-257`). The
      other limits did not change (`:258-260`).
    - The save (`resolveOAuthClient`, `:285-296`): the scopes are made
      unique. With no client ID, a block with no scopes, with a client
      secret or with a return address is refused: "Enter the client ID of
      the app registered with this server's sign-in provider." (`:291-294`).
      Else the store keeps `{scopes}` (`:295`).
    - The sign-in (`begin`, `server/mcp-oauth.ts:582-584`): a pre-registered
      app needs a client ID. The scopes are the typed scopes, else the scopes
      of discovery. All three return paths use them (`:594`, `:605`,
      `:614`). Before, a sign-in with dynamic registration always asked for
      the scopes of discovery, because the save could not keep scopes with
      no client ID.
    - The window: `parseMcpOAuthClient` gives `{scopes}` when the client ID
      is blank (`src/components/mcp-draft.ts:169`). A secret or a return
      address typed with no client ID is dropped with no message. The same
      was true before: an `oauth` block with no client ID was dropped whole.
      The row "Sign-in app: {clientId}" shows only with a client ID
      (`src/components/McpServersPanel.tsx:737`).
    - On a Team Cloud, the editor moves a typed key of a server with a
      personal connection to the person's own connection. It now does this
      unless the body has an OAuth client ID
      (`src/components/McpServersPanel.tsx:282`). Before, any `oauth` block
      stopped the move. `8f0a3e130` sent a scopes-only block, so for a
      short time the person's key went into the shared server.
      `77c60ec6e` corrected this on the same day, before the tag, so no
      release had it.
    - Release note: "sign-in uses the scopes you typed." (the second half
      of the line of change 23).
    - Problem of changelog section 5: none directly. The nearest is "A
      secret or an access right in the wrong place": before, a sign-in could
      ask for more access than the person typed.
25. **The return address of a sign-in app, in the editor** (`88bd43fbc`,
    `f62d19747`). The field `oauth.redirectUri` existed. Now the person can
    set it and clear it in the window, in Advanced mode only.
    - The rule (`mcpConfiguredRedirectError`, `server/mcp-registry.ts:44-58`):
      an empty value asks for the default loopback address (`:47`). Another
      value must be https, with no user, no query, no fragment, and the path
      `/mcp-oauth/callback` (`:54`). The host is not checked, although the
      doc comment says "this server's https address" (`:44`).
    - The save: an empty value removes the saved address. An absent value
      keeps it only for the same client ID (`:310-312`).
    - The listing gives `redirectUriDefault: true` when no address is saved
      (`server/host/mcp-chat.ts:135`). The draft fills the field only when
      the address is not the default (`src/components/mcp-draft.ts:95`). A
      cleared field sends `redirectUri: ""` only when the app named its own
      address (`:177`).
    - The UI (`src/components/McpServerEditor.tsx`): a Copy button beside
      "Register {uri} as the app's redirect URI." (`:168-175`), and a field
      "Redirect URI · optional" with the hint of `en.json:6381`
      (`:200-205`). Both need Advanced mode (`:53`, `:170`, `:200`). In
      Simple mode the hint shows with no button and no field.
    - Release note (the list "**Advanced mode:**" of "Your layout"): "import
      several skill files at once, and set an MCP sign-in app's return
      address."
    - Problem of changelog section 5: none. A typo in the host sends the
      authorization code to another host, and the sign-in fails with no
      clear reason. PKCE stops that host from using the code
      (`server/mcp-oauth.ts:706-707`).
26. **A package runner gets its start time in the chat driver**
    (`d92aa550c`; `05f3a389a` changes the same function). The rule of the
    start check moved to its own file with no change:
    `PACKAGE_RUNNERS` (`uvx`, `npx`, `bunx`, `pipx`, `pnpm`, `uv`) get
    120 s (`server/mcp-start-time.ts:4-8`). The start check calls it at
    `server/host/mcp-servers-host.ts:124`.
    - In the chat driver, a person's server that joins the turn in the
      background gets the larger of its start time and the time of its start
      check (`server/drivers/chat-mcp-tools.ts:826-829`). So a package
      runner gets 120 s. Each other person's server keeps 8 s, or 30 s on a
      Cloud (`:80`, `:82`, `:602`).
    - A server joins in the background only when the turn does not wait for
      all servers (`:810`, `:827`). The OpenAI-compatible driver waits for
      all servers on a local model (`background: !options.localModel`,
      `server/drivers/openai-chat.ts:557`).
    - `05f3a389a` adds `waitFor`: the servers that the conversation listed
      before. The turn waits for them before the first request, so the tool
      list does not change in the conversation (`chat-mcp-tools.ts:115-117`,
      `:808`, `:841`).
    - So a package runner still gets 8 s on a local model, and for a server
      in `waitFor` (derived from the code, not run).
    - Release note: "**OpenAI-compatible bots:** npx and uvx MCP servers that
      start slowly work". By the code, this is true for a hosted model and a
      server that the conversation did not list before.
    - Problem of changelog section 5: none directly. The nearest is "One
      slow or stuck part blocks all the others". One server now has three
      start limits: Test 8 s (`server/host/mcp-config.ts:285`), the start
      check 120 s, and a chat turn 8 s or 120 s.
27. **Gemini engines get a clean schema for each tool** (`6d28d7a72`,
    `8ad9b18ed`). Under the `gemini` profile, the fit first cleans each
    schema, also a schema that already fits
    (`server/tool-schema-profile.ts:357`):
    1. It removes nine annotation keys and each `x-*` key in each subschema
       (`ANNOTATIONS`, `stripAnnotations`, `:150-156`).
    2. It replaces each local `$ref` with its target. When a ref stays (a
       cycle, or a ref that resolves to nothing), it keeps the cleaned
       schema with all its refs (`geminiSafeSchema`, `:348-353`).
    3. It gives each array with no `items` a type-only `items`, by default
       `{"type":"string"}` (`withArrayItems`, `:276-287`).
    - The code comment says that an `x-*` key or a local `$ref` "makes the
      engine drop the whole tool from its call registry with no refusal"
      (`:342-347`).
    - It applies on each path that fits with the `gemini` profile: the gate
      of a person's command server, the remote proxy and the stdio bridges.
      The chat driver does not use this profile.
    - Release note: "**Gemini and Antigravity** keep MCP tools with unusual
      schemas".
    - Still open: a schema with a cyclic or a remote `$ref` is sent with its
      refs, and nothing logs it (`:352`). The invented `string` item type
      can be narrower than the tool wants.
    - Problem of changelog section 5: "The size of the tool list of one
      turn" comes again. A tool is lost for its shape, not its size
      (v0.1.182, v0.1.186, v0.1.190).
28. **The computer bridges share the session budget** (`3fa9bc914`,
    `dcb1fdc11`). On the native Antigravity CLI, the relays that take a
    share of the session budget are found by a pattern of the script name.
    The pattern now has `container-mcp` and `vps-container-mcp` too
    (`server/drivers/session-tool-budget.ts:24`). So the Local VM and VPS
    computers fit their lists like the person's relays.
    - The share path now gives each array an `items` too, as the `gemini`
      profile does (`server/tool-list-budget.ts:98-111`, `:155-160`).
    - Release note: "Antigravity reconnects when a conversation's tools
      change, and fits the tool budget with a Local VM or VPS."
    - Problem of changelog section 5: "The size of the tool list of one
      turn" comes again. The v0.1.184 fix did not cover these bridges.
29. **Pi reads each kind of MCP result** (`e5843ea27`, `ec39f5a5f`).
    - Pi sends `initialize` with the MCP Apps extension. When the server
      refuses with a JSON-RPC error, Pi sends it again once with no
      extension. A timeout is not sent again
      (`server/drivers/pi-mcp-extension.ts:245-265`).
    - A tool that only an app may call is not given to the model (`:729`).
    - `server/mcp-tool-content.ts` (51 lines, new) converts each content
      block. Audio becomes `[audio <mime> omitted]` (`:30`). A binary
      resource becomes `[binary resource <uri> (<mime>) omitted]` (`:41`).
      A result with only `structuredContent` shows that JSON as text
      (`pi-mcp-extension.ts:305-307`).
    - Release note: "**Pi** keeps MCP results with audio, files or data".
    - Problem of changelog section 5: none directly. Before, a block of
      another kind was lost with no word.
30. **The hosted app table has nine rows** (`b8ccb0d30`). The new row is
    "Composio Connect" at `https://connect.composio.dev/mcp`
    (`src/lib/hosted-mcp-apps.ts:107-116`).
    [`hosted-app-connections.md`](hosted-app-connections.md) has the
    change. Here only the count changes (section 5.2).
31. **Codex on Windows with no Developer Mode** (`9a8edf9b2`, `19250eabb`).
    When the person's Codex login cannot be linked, the turn runs in the
    person's own Codex home ("unlinked"), and a log line says so
    (`server/drivers/codex-shared-home.ts:141-143`, `:155-160`). The guard
    of a person's home is at `:152` (it was `:148`). The person's
    `config.toml` servers already ran on each unscoped Codex turn, so this
    is not a new path for them. Now the chats of such a turn also stay in
    the person's Codex history. Problem of changelog section 5: "Process
    control on Windows" comes again.

The readers checked the other commits that change a cited file. They make
no change to custom MCP servers:

- `512d24d38` adds `codexInSeccompBox` to
  `server/drivers/codex-mcp-mount.ts:44-48`. The cited lines `:26-33` did
  not move.
- `458856dc8` and `eb65d5d8c` add a hint to a result of the Local VM
  bridge (`server/container-mcp.ts`, 47 lines). This file does not
  describe that bridge.
- `7c2ed6857` and `02451863a` keep the screenshots of the reference
  project's own servers out of a reply. The commit message says: "Custom
  MCP tool images keep landing as before." They change `claude.ts`,
  `codex.ts` and `acp/core.ts`. The cited lines of those files in this
  file were not checked again.
- `f6d82cfdf` changes a test message only.
- `9275a9751` changes `src/components/app/AppMessage.tsx` (410 lines) for
  pages.

**Lines that moved, with no change of behaviour:**

- `server/mcp-http.ts` (569 lines): each line after `:387` moves by 4.
  The ping answer is `:457-476`, `ssePost` is `:425-430`. The lines up to
  `:386` did not move.
- `server/mcp-registry.ts` (603 lines): lines 46 to 286 move by 3, and the
  lines after 301 move by 11. The listing of a URL server is `:515-532`.
- `server/mcp-oauth.ts` (867 lines): only `begin` changed. The
  configured return is `:588-595`, the remote browser `:597-606` and the
  loopback listener `:608-622`. The other lines did not move.
- `server/host/mcp-servers-host.ts` (256 lines): each line after `:54`
  moves back by 5. For example `:130` is `:125`, `:173` is `:168` and
  `:244-254` is `:239-249`.
- `server/drivers/chat-mcp-tools.ts` (991 lines), old line to new line:
  lines 23 to 62 move by 1, 63 to 111 by 3, 112 to 796 by 6, 797 to 811
  by 14, 813 to 823 by 17, 832 to 951 by 9, and the lines after 951 by
  10. Lines 812 and 824 to 831 changed. For example the 32-server limit is
  `:626`, the skip log `:696`, and the timeout text `:930`.
- `server/drivers/pi-mcp-extension.ts` (799 lines): the start budget of
  change 6 is `:119`, `:246` and `:270`.
- `server/tool-list-budget.ts` (264 lines): lines 98 to 140 move by 15,
  and the lines after 141 by 19.
- `src/lib/hosted-mcp-apps.ts` (170 lines): each line after `:106` moves
  by 10. `hostedMcpApp` is `:127-138`.

## Changes up to `eb9059671` (v0.1.193)

The range is `b73c43d5e..eb9059671`. `b73c43d5e` is the tag v0.1.192, and
`eb9059671` is the tag v0.1.193. Each commit below is in the tag v0.1.193.
One reader read the commits of the range that change a file that this file
cites, and checked each line below at `eb9059671`. Each line number in this
section is at `eb9059671`, unless the text names another commit. The
numbers go on from the list of v0.1.190, so the plan can cite "change 32".

This file was at `54a74441f` before this update. No update read
`54a74441f..b73c43d5e` for this file (batch 18 did not cover it). That gap
belongs to a catch-up batch. So a line of this file at `54a74441f` can be
old for a reason that this section does not give.

32. **A turn waits for the recheck of a server that timed out three
    times** (`ebff763fcf`, `359cfa3540`). Before, a turn waited only for
    the first check of each server. Now `prepare` has three cases
    (`server/mcp-health.ts:141-152`):
    - No check is recorded: the turn waits for the first check, with no
      limit (`:147`), as before.
    - The last check timed out, the server is off after 3 timeouts in a row
      (`provenFailure`, `:86-87`), and the check is due again (30 minutes,
      `:88-89`): the turn waits for the recheck, for at most 20 s
      (`RECHECK_WAIT_MS`, `:22-24`; `waitAtMost`, `:122-126`; `:148`).
    - Else, a check that is due runs in the background (`:149`).
    - The 20 s also covers the wait for a free check slot, because
      `waitAtMost` wraps the slot wait (`:114`, `:122-126`). A slower
      recheck continues in the background and counts from the next turn
      (the comment at `:22-23`). The check keeps its slot after the 20 s,
      up to its own time limit (derived, not run).
    - `ebff763fcf` alone made the turn wait with no limit. A package runner
      could then hold a turn for 120 s. `359cfa3540` added the 20 s limit on
      the same day (2026-12-02). Both are in v0.1.193.
    - Callers: the prepare of the host (`server/host/mcp-servers-host.ts:201-210`)
      and the turn setup (`server/index.ts:7774`, `:9646`).
    - Problem of changelog section 5: it fixes a case of "One slow or stuck
      part blocks all the others". A busy computer made a working server
      go away for 30 minutes at a time. `359cfa3540` prevents a repeat of
      "A turn or a wait that does not end".
    - It changes section 3.3 item 4.
33. **A check after a timeout gets 20 s** (`ebff763fcf`).
    `startCheckTimeout(command, afterTimeout)`: a package runner gets
    120 s, as before. Another command gets 20 s when the last check of
    this server for this bot timed out. Else it gets the probe default of
    8 s (`server/mcp-start-time.ts:7`, `:11-12`; `server/mcp-probe.ts:59`).
    `afterTimeout` is true after any timed-out check, also after the first
    one (`server/mcp-health.ts:113`). The host passes it on
    (`server/host/mcp-servers-host.ts:120-126`, `:124`). So a background
    recheck 1 minute after one timeout can hold one of the two check slots
    for 20 s, not 8 s (derived, not run). It changes section 3.3 item 4.
34. **Sign-in on Microsoft Entra ID** (`b5889d48c1`).
    - `isMicrosoftIdentityIssuer` is true for an https issuer at
      `login.microsoftonline.com`, `login.microsoftonline.us` or
      `login.chinacloudapi.cn` (`server/mcp-oauth-discovery.ts:173`,
      `:177-185`, `:181`).
    - Discovery accepts a missing `code_challenge_methods_supported` only
      for such an issuer. A list without `S256` is still refused
      (`:211-212`). The sign-in still sends an `S256` challenge.
    - The token requests and the authorize address leave out the RFC 8707
      `resource` field for such an issuer (`resourceField`,
      `server/mcp-oauth.ts:187-190`): the refresh (`:513`), the authorize
      address (`:742`) and the code exchange (`:830`). The code comment says
      that this server "refuses it".
    - The rule is keyed by the host of the issuer, a vendor fact, not by a
      field of the discovery document.
    - Problem of changelog section 5: none directly. Before, a person could
      not sign in to a server behind Entra ID at all. It loosens two checks
      for one vendor (the PKCE list and the audience binding).
35. **The bot listing shows the sign-in app** (`b5889d48c1`, `49b6c71223`,
    `6e49d75e71`). For a URL server with a saved client ID, `botListing`
    gives `oauth: {clientId, scopes?, redirectUri?}`. It never gives the
    secret (`server/mcp-bot-rules.ts:184-193`).
    - `scopes` shows only when scopes are saved. Else a separate field
      `oauthScopes` says "none saved: sign-in asks for the server's
      advertised scopes" (`:191`). `49b6c71223` first put this text in
      `oauth.scopes`. `6e49d75e71` moved it out on the same day, so the
      listed `oauth` object is a valid update body.
    - `redirectUri` is the saved address. Else it is the default loopback
      address, but only when the listed URL hides nothing (`:187-188`). The
      code comment says why: "The default redirect port is derived from the
      full URL".
    - A block with scopes and no client ID is not listed (`:189`).
    - It changes section 3.9 (the list of the `mcp_server` tool).
36. **A bot update keeps, sets and clears the return address**
    (`32f84331bd`, `37c86d1260`, `8a37192332`).
    - `mergeBotUpdate` (`server/mcp-bot-rules.ts:90-93`): a sent
      `redirectUri` counts, unless it is the listed default and no address
      is saved (`:91`). Then the address follows the URL. With no sent
      value, the saved address is sent again (`:92`). An empty string goes
      through (`37c86d1260`, `:93`), and the registry reads it as "clear"
      (`server/mcp-registry.ts:313-315`).
    - `botChangeLines` names `oauth.redirectUri` (`8a37192332`,
      `server/mcp-bot-rules.ts:153`). Before, an update of only the return
      address got "already has these settings, so nothing changed."
      (`server/routes/internal-mcp.ts:403-404`), and nothing was applied.
    - Before `32f84331bd`, `mergeBotUpdate` never sent `redirectUri`. So a
      bot could not set it.
    - Derived, not run: the saved address is also sent again when the bot
      sends a new client ID (`server/mcp-bot-rules.ts:92`). The client
      secret does not move in that case (`:86-88`). Through Settings, an
      absent address is kept only for the same client ID
      (`server/mcp-registry.ts:313-315`). So through the bot path, the
      return address of the old app moves to the new app.
    - Derived: a bot can now set the return address to an https address at
      `/mcp-oauth/callback` on any host, or to a loopback address (change
      37). Below Full access the change card shows the line (`:153`).
    - Problem of changelog section 5: none directly. `37c86d1260` and
      `8a37192332` fix `32f84331bd` within two days.
37. **A fixed loopback return address** (`fae1b3d895`, train Y2, "Refs
    #4108").
    - The rule (`mcpConfiguredRedirectError`, `server/mcp-registry.ts:44-61`):
      https at `/mcp-oauth/callback`, as before, or `http://127.0.0.1` or
      `http://localhost` with a port from 1024 to 65,535, at the same path
      (`:55-57`). No user, query or fragment. The error text names both
      forms (`:53`, `:58`).
    - The doc comment of the field still says "an https address rather
      than this computer's loopback" (`:39-41`).
    - `begin` (`server/mcp-oauth.ts:596-657`): a configured loopback
      address listens on exactly its port (`configuredLoopbackPort`,
      `:109-121`; `:614-626`). A busy port gives `port-busy`: "Port {port}
      on this computer is in use, and sign-ins for this server's app return
      there. Close what is using it and try again." (`:674-675`). An https
      address still uses the public route with no listener (`:628`).
    - The listener binds `127.0.0.1` only (`:173-180`). Derived, not run:
      an address with the host `localhost` goes to that listener. A browser
      that resolves `localhost` to `::1` first may not reach it.
      `configuredLoopbackPort` accepts `::1` (`:115`), but the registry
      refuses it (`server/mcp-registry.ts:55`).
    - A browser on another computer gets `pasteBack: true` (`:750`).
    - It changes section 3.7 item 5 and the `oauth` row of section 4.
38. **The result budget covers all text blocks of one result**
    (`52e796a492`, train Z1, "Enforce the aggregate MCP result text
    budget").
    - `normalizeResultBudget` (`server/mcp-trim.ts:3-6`): a value that is
      not finite or is below 0 gives 8,000. 0 stays 0 (no trim). Else the
      whole number, at least 1. The gate reads its budget
      `OMB_GATE_BUDGET` through it (`server/mcp-gate.ts:45`).
    - The trim uses the budget as it is (`server/mcp-trim.ts:173-174`).
      Before, a budget below 512 trimmed to 512.
    - When the banners do not fit in the budget, the result is the first
      `budget - 1` characters and "…", with no banner and no hint of the
      held result (`:232-235`).
    - The gate shares its budget among the text blocks of one result. Each
      block gets its part of what is left. A block with no part becomes
      "…" (the first one) or empty (`server/mcp-gate.ts:191-200`). Before,
      each block got the budget divided by the number of blocks, and at
      least 512.
    - A gate budget of 0 still never trims (`:174`).
    - Problem of changelog section 5: none directly.
39. **Protected tools stay under a limit for one tool** (`fae1b3d895`,
    "Refs #7579, #7717").
    - `PROTECTED_TOOLS` adds `request_credential` and the three Composio
      entry tools (`server/tool-list-budget.ts:44-47`).
    - `fitToolList` passes `keep` for a protected name
      (`server/mcp-tool-schema.ts:116-118`). Then a tool that does not fit
      at its shortest form stays, at its top-level fields, when the profile
      has a list budget (`maxListBytes`). With no list budget it stays only
      when that form fits (`server/tool-schema-profile.ts:355-357`,
      `:383-387`).
    - Derived, not run: the check reads the tool name only. A tool of the
      person's own server with one of these names also stays.
    - It changes change 13: a tool over 2,000 bytes at its shortest is still
      left out, except a protected name.
40. **A timed-out read-only call keeps its server in the chat driver**
    (`fae1b3d895`). A tool with `annotations.readOnlyHint: true` is
    `readOnly` (`server/drivers/chat-mcp-tools.ts:676`). When its call
    times out on a server that is not required, the client stays open
    (`:320-321`). The bot gets "{reason} The MCP server "X" advertises that
    tool as read-only, but the call's outcome was not confirmed: check the
    state it would have changed before trying again." The server stays for
    the turn (`:926-929`). A required server still ends the turn
    (`:930-932`). It changes section 3.10 item 5.
    [`chat-driver-tool-calls.md`](chat-driver-tool-calls.md) owns the tool
    loop.
41. **Chat engines keep workspace and provider keys out of MCP servers**
    (`52e796a492`). `chatMcpEnvironment` now removes the workspace keys
    and the provider keys, as well as the control-plane secrets, before it
    adds the env of the entry (`server/drivers/chat-mcp-tools.ts:148-153`;
    `server/credential-env.ts:58-68`, `:85-106`). The env of the entry
    comes last, so the person can still give a key to a server.
    - Problem of changelog section 5: it fixes a case of "A secret or an
      access right in the wrong place".
42. **"Always allow" for an MCP tool that a generic ACP request names only
    in its summary** (`fae1b3d895`). See
    [`approval-cards.md`](approval-cards.md), change 6. The key has the
    same form as before (section 3.6).
43. **A form that an MCP server asks for opens a question card**
    (`fae1b3d895`, "Fixes #5367"). Claude Code and Codex show a flat form
    as a question card. Before, each form was declined. See
    [`approval-levels.md`](approval-levels.md), change 8.

Small changes:

- `04f2f824b5` (train Y3): the 401 for a revoked session in the paste
  import route uses a translated text,
  `userError("serverError.auth.sessionRevoked")`
  (`server/routes/mcp-servers.ts:201`).
- `81bd2fee98`: the reply that names the other bots that get a server
  (section 3.9 item 6) compares `audienceOf` of the two bots, not
  `visibility` (`server/routes/internal-mcp.ts:104-106`).

**Corrections of older lines.** This update changed these lines of the
file:

- Section 3.3 item 4: "A turn waits only for the first check of each
  server" is now wrong (change 32). The time limit of one check is now 8 s,
  20 s after a timeout, or 120 s for a package runner (change 33).
- Section 3.7 item 5 and the `oauth` row of section 4: a configured return
  address can now be a loopback address (change 37).
- Section 3.10 item 5: a read-only call that times out does not stop its
  server (change 40).
- Change 25 above says "Another value must be https". That was true at
  `54a74441f`. Change 37 adds the loopback form.

**Lines that moved.** The changed files have these sizes at `eb9059671`:
`server/mcp-health.ts` 194 lines, `server/mcp-registry.ts` 606,
`server/mcp-oauth.ts` 901, `server/mcp-bot-rules.ts` 202,
`server/mcp-trim.ts` 238, `server/mcp-gate.ts` 446 and
`server/provider-tool-allow.ts` 84. This update did not map each old line
of the earlier sections to its new number. For example, the rule of the
return address is `server/mcp-registry.ts:44-61` (`:44-58` at
`54a74441f`), and `resolveOAuthClient` is `:287-325`.

## Changes up to `26a102f16` (v0.1.195)

The range is `eb9059671..26a102f16`. `eb9059671` is the tag v0.1.193, and
`26a102f16` is the tag v0.1.195. v0.1.194 is between them. Each line number
in this section is at `26a102f16`, unless the text names another commit.
The numbers go on from the list of v0.1.193, so the plan can cite "change
44". This update read the owned commits `b13a408317`, `1b97973832` and
`dfd5e0fe70` whole (backend files), and the diff of each cited file that
the range changes.

Release notes of v0.1.195, section "MCP":

- "A bot can use up to 100 MCP servers, up from 20 per bot. New bot
  settings, department defaults, team setup plans and imports follow the
  same limit."
- "Tool search on every engine except Antigravity and other ACP engines, so
  a bot with many tools reaches all of them instead of having some cut off."
- "Codex on Windows starts with many MCP servers. Before, about 40 web
  servers made Codex fail to start."

44. **One limit: 100 servers in all, and no limit for each bot**
    (`b13a408317`, `1b97973832`, PR #8574).
    - `MAX_MCP_SERVERS` (20 for each bot) is gone. The only limit is
      `MAX_MCP_SERVERS_TOTAL = 100` (`server/mcp-registry.ts:117`). Its doc
      comment says that "a bot can use every one it may start".
    - `mcpServerLimitError` counts the keys of the registry and the new
      entries. Above 100 it gives "You can add at most 100 MCP servers in
      all." (`:120-121`). It no longer counts the shared servers and the
      servers of one bot apart.
    - `mcpSharedServerRoom` is now `mcpServerRoom`: 100 less the count of
      all servers (`:125-126`). The paste import, the setup import and the
      package import use it (`server/setup-import.ts:710`, `:738`;
      `server/package-import.ts:265`).
    - A pasted block takes at most 100 servers at one time, not 20
      (`server/mcp-registry.ts:565-566`).
    - The selection of one bot accepts at most 100 names in each path:
      - the bot update: 400 "Select at most 100 MCP servers."
        (`server/routes/bot-patch.ts:400-401`);
      - a new bot: 400 "Invalid MCP server selection"
        (`server/routes/bots-create.ts:175`);
      - a team setup plan (`server/team-setup-requests.ts:33`);
      - the New bot defaults (`server/new-bot-defaults.ts:51`, 100 before
        too);
      - the department defaults (`server/routes/sidebar-sections.ts:48`,
        `server/section-context.ts:75`, 50 before);
      - the bot update of the agents tool: `maxItems` is 100
        (`server/drivers/agents-catalog.ts:417`).
    - Before this change the reference had five numbers for one limit:
      20, 32, 50, 100 and 100. Now each check reads the one constant,
      except the chat driver count of change 45.
    - Test: a bot update with 101 names gets 400
      (`server/mcp-selection.e2e.test.ts:117`).
    - Problem of changelog section 5: none directly.
45. **The chat driver counts against 100, and starts 8 servers at a time**
    (`b13a408317`).
    - The old rule threw when a turn had more than 32 servers, built-ins
      included. The new rule throws when the configured servers, without
      the built-ins, are more than 100: "MCP server count exceeds the
      100-server limit" (`server/drivers/chat-mcp-tools.ts:556`). The throw
      comes before any server starts, so the turn fails.
    - Derived, not run: the configured servers of a turn come from the
      registry and also from team connections and lent mounts (section
      "Changes up to `238f2c67e`", the mount order). The registry limit
      does not count those sources. So a turn can pass 100 and fail on
      the chat driver.
    - The configured servers start at most 8 at a time
      (`CONFIGURED_STARTS_AT_ONCE`, `:88`, `:742-744`). The servers that
      the turn waits for start first, then the others (`:773-775`).
      Built-ins do not take a slot. The slot pool is
      `server/start-slots.ts` (17 lines, new): a finished start gives its
      slot to the next one that waits, in order.
    - The key of two equal URL servers moved to
      `sameRemoteServerKey` (`server/mcp-http.ts:78`). The merge rule did
      not change (`server/drivers/chat-mcp-tools.ts:543`).
    - Problem of changelog section 5: "One slow or stuck part blocks all
      the others" can come again. Derived, not run: 8 package runners
      that each take up to 120 s to start hold all 8 slots, and a ninth
      server waits behind them.
46. **Codex puts the servers of a bot into the thread config**
    (`b13a408317`).
    - Before, each server was a group of `-c` arguments on the command
      line of the app-server. The commit message says that one web server
      took about 700 characters, and that Windows refuses a command line
      over 30,000. So about 40 web servers stopped Codex at the start.
      (Corrected in batch 24: the code comment gives the exact Windows
      limit, 32,767 characters, "about 40 proxied URL servers"
      (`server/drivers/codex-mcp-mount.ts:12-14` at `741b0e8684`). See the
      section "Changes up to `741b0e8684` (after v0.1.198)".)
    - Now a turn with no tool selection sends the person's servers as
      dotted `mcp_servers.<name>.<key>` keys in the `config` of
      `thread/start` and `thread/resume` (`server/drivers/codex.ts:449`,
      `:502`, `:536`, `:1258`, `:1295`). The code comment says that
      codex-cli 0.172.0 merges these keys with the command line key by key
      (`server/drivers/codex-mcp-mount.ts:11-15`).
    - The built-in mounts and each turn with a tool selection still use
      `-c` arguments (`server/drivers/codex.ts:502`). Derived, not run: a
      turn with a tool selection and about 40 web servers can still fail
      on Windows.
    - Problem of changelog section 5: it fixes a case of "Process control
      on Windows".
47. **The person's servers and the tool search of a turn** (`dfd5e0fe70`,
    PR #8596). [`agent-tools.md`](agent-tools.md) owns the tool menu. Here
    are the parts that change the person's servers.
    - The chat driver lists the core built-ins first. Then it lists the
      servers that the bot used recently, then the smallest servers. Each
      server that does not fit goes behind the tool search
      (`server/mcp-tool-menu.ts:43-70`; `server/drivers/chat-mcp-tools.ts:631`,
      `:642-644`). The search starts when the tools pass the limit of the
      provider, or when the tools outside the core pass a tenth of the
      context window (`server/mcp-tool-menu.ts:36-39`, `:50`).
    - Pi now does the same in its extension. A person's server is never
      core (`server/drivers/pi-mcp-extension.ts:772-773`).
    - Codex on a ChatGPT plan or a direct endpoint has no hosted tool
      search. Each server outside the core gets our search. A URL server
      gets it in its remote proxy, as before. A command server now goes
      behind a gate that serves the search (`OMB_GATE_SEARCH`,
      `server/mcp-gate-config.ts:198-199`, `:227`; `server/mcp-gate.ts:51-53`).
      Before, only a URL server on a plan turn had a search.
    - The gate and the remote proxy write the whole tool list of a server
      to its record file in `<data>/tool-list-records/`
      (`server/mcp-gate.ts:465`; `server/mcp-remote-proxy.ts:275`). Codex
      reads these records at the next turn to plan which servers search
      from the start (`server/drivers/codex-tool-search.ts:22-37`). A
      search of `server/` at `26a102f16` still finds no code that removes
      a record.
    - Each finished tool step of a person's server counts in
      `<data>/tool-usage.json` (`server/index.ts:6392`;
      `server/tool-usage.ts:83-106`). The file holds the server name and
      the tool name, never arguments.
    - The bot box lets `OMB_GATE_SEARCH` and `OMB_GATE_RECORD` through
      (`server/bot-box/env.ts:38`).
    - ACP engines and Muse Code do not get the tool search. ACP engines
      still cut each server to its share when a provider limit is known
      (`server/drivers/turn-mcp.ts:68`, `:71-90`). (Changed after
      v0.1.198: on the native Antigravity CLI, a session that is over its
      tool budget moves the person's relayed servers to a tool search, change
      53 of the section "Changes up to `741b0e8684` (after v0.1.198)".)
48. **Two ACP engines are retired** (`08555d2757`, v0.1.194). The ACP
    engine of `server/drivers/acp/grok.ts` and the Cursor ACP engine are
    deleted. One SDK coding engine replaces them
    (`server/drivers/grok-build/`). Release note of v0.1.194: "There are no
    `<product>` approval cards on" that engine.
    - Changed in v0.1.196 (`9364a21d41`): the ACP engine of
      `server/drivers/acp/grok.ts` is back, next to the SDK coding engine.
      Its driver kind is `grokAgent` (`server/drivers/acp/grok.ts:507` at
      `68e42e6e61`). The Cursor ACP engine stays retired. So change 3 (a
      30 s wait for the MCP catalog of that engine) is true again. See the
      section "Changes up to `68e42e6e61` (v0.1.198), batch 23".
    - The SDK coding engine reads the servers of a turn in the ACP form and
      converts them to the record of its SDK
      (`server/drivers/grok-build/agent-host.ts:76-84`, `:140`, `:152`).
      With a tool selection, it loads none of the person's own MCP
      servers from the settings of its SDK (`server/drivers/grok-build/driver.ts:68-74`).
    - Its tool selection support is `mcp` only
      (`shared/tool-scope-support.ts:5`).

Small changes:

- `ff7d63f23e`, `9e01df713d` and the goldens commits shorten the words of
  agents tools to keep the Gemini list under 56,000 bytes. See
  [`agent-tools.md`](agent-tools.md).
- `skill_manage` joins `PROTECTED_TOOLS` (`c9de4d9379`;
  `server/tool-list-budget.ts:44-47`). So a person's server tool named
  `skill_manage` also stays over the limit for one tool (change 39,
  derived).

**Corrections of older lines.** This update changed these lines of the
file, each with the mark "(changed in v0.1.195)":

- Section 1: "At most 20 for each bot" is now wrong (change 44).
- Section 3.4, the chat driver row: "More than 32 servers throws" is now
  wrong (change 45).
- Section 3.6 item 1, section 3.1 item 3 and section 4.2: the limit of
  one bot (change 44).
- Section 6, the row of `server/mcp-registry.test.ts`: the limit 20 is
  gone.

**Lines that moved.** Each line below was found by its text at
`26a102f16`. The other lines of the section of v0.1.193 were mapped by the
diff hunks and not each checked by text.

- `server/mcp-registry.ts` (606 → 586): the lines after 116 move by -20.
  So `:153` → `:133`, `:287-325` → `:267-305` (`resolveOAuthClient` is
  `:268`), `:313-315` → `:293-295`. `mcpConfiguredRedirectError` is `:47`.
- `server/mcp-oauth.ts` (901 → 908): the lines after 322 move by +7. So
  `:513` → `:520`, `:596-657` → `:603-664`, `:614-626` → `:621-633`,
  `:628` → `:635`, `:674-675` → `:681-682`, `:742` → `:749`, `:830` →
  `:837`. `resourceField` is still `:188`.
- `server/mcp-gate.ts` (446 → 502): `:45` → `:46`, `:174` → `:179`, `:191-200` →
  `:196-205`.
- `server/tool-schema-profile.ts`: `:355-357` → `:357-359`, `:383-387` →
  `:385-389`. The `gemini` profile is `:32`.
- `server/drivers/chat-mcp-tools.ts` (1,000 → 931): `:148-153` →
  `:160-165` (`chatMcpEnvironment` is `:161`), `:320-321` → `:332-333`,
  `:676` → `:604`, `:926-929` → `:858-861`, `:930-932` → `:862-864`.
- `server/credential-env.ts`: `:58-68` → `:59-75`, `:85-106` → `:92-113`.
- `server/index.ts`: `:7774` → `:7767`, `:9646` → `:9639`.

**From other readers of batch 20.**

- **A moved line.** Section 3.8 cites the POST of `mcp_server` to
  `/api/internal/mcp-servers` at `server/drivers/agents-call.ts:958-962`.
  At `26a102f16` it is `:821-825` (found by its text).

- **Whose a server is, on a Team Cloud** (`5f6c54751d`). The add of a
  remote server that needs a credential from each person marks it as
  `person`. The test is an OAuth entry or exactly one header
  (`server/host/team-connections-host.ts:517-519`). A server also becomes
  `person` at its first sign-in need (`server/mcp-oauth.ts:322-332`). The
  servers that exist at the first Team Cloud start stay the team's
  (`team-connections-host.ts:116-117`). A removed server loses each
  person's key and sign-in (`:522-525`). See
  [`connected-apps.md`](connected-apps.md) and
  [`hosted-app-connections.md`](hosted-app-connections.md).
- **No card on the SDK coding engine.** The SDK raises no approval
  requests (`server/drivers/grok-build/driver.ts:62-63`). So a call to a
  tool of a person's own server gets no card on that engine, at any
  level. The other levels run the SDK's reviewer and sandbox
  (`:64-66`). See [`approval-cards.md`](approval-cards.md).

## 2. Files read completely

Each subagent wrote its notes to `.research/<group>.md` (not in git). Line
counts are at `96ff84455`. "Ranges" means that only the named lines were
read.

**registry**

| Path | Lines |
|---|---|
| `docs/custom-mcp-servers.md` | 638 |
| `docs/superpowers/plans/2026-08-31-03-mcp-registry.md` | 249 |
| `server/mcp-registry.ts`, test | 584, 481 |
| `server/routes/mcp-servers.ts`, test | 246, 332 |
| `server/host/mcp-servers-host.ts`, test | 261, 393 |
| `server/host/mcp-config.ts`, test | 297, 228 |
| `server/vault/mcp-keys.ts`, test | 146, 118 |
| `shared/mcp-name.ts`, test | 27, 24 |
| `packages/phone-protocol/src/mcp-request.ts`, `shared/mcp-request.ts` | 18, 1 |
| `server/testing/fake-mcp-server.ts` | 40 |
| `server/unreadable-aside.ts` | 22 |
| Ranges: `server/config.ts` (1,227) 395-440, 535-547, 680-760, 860-1000, 1190-1227. `server/config-backup.ts` 1-120. `server/index.ts` 1354, 9145, 11660-11683, 12200-12240. `server/host/mcp-chat.ts` 120-151 | |

**probe-health**

| Path | Lines |
|---|---|
| `server/mcp-probe.ts`, test | 339, 611 |
| `server/mcp-health.ts`, test | 167, 198 |
| `server/host/mcp-url-checks.ts`, test | 198, 153 |
| `server/mcp-public-url.ts`, test | 28, 55 |
| `server/mcp-environment.ts`, test | 37, 30 |
| `server/mcp-restart.e2e.test.ts`, `mcp-own-servers.e2e.test.ts`, `mcp-empty-event.test.ts` | 99, 86, 83 |
| `server/mcp-failure.ts`, test | 78, 78 |
| `server/drivers/team-tools.ts` | 19 |
| Ranges: `server/system-prompt.ts` 277-284. `server/host/connection-health-host.ts` 165-200. `server/routes/internal-mcp.ts` 220-252. `src/locales/en.json` 537-541 | |

**oauth-core**

| Path | Lines |
|---|---|
| `docs/superpowers/specs/2026-09-30-mcp-sign-in-and-plugin-catalog-design.md` | 205 |
| `docs/superpowers/plans/2026-09-30-mcp-sign-in.md` | 179 |
| `server/mcp-oauth.ts` (in two ranges, 1-450 and 450-859), test | 859, 873 |
| `server/mcp-oauth-discovery.ts`, test | 221, 219 |
| `server/mcp-oauth-store.ts`, test | 120, 48 |
| `server/mcp-oauth-refresh-races.test.ts` | 223 |
| `server/testing/fake-oauth-server.ts` | 232 |
| `docs/verification/mcp-sign-in.md` | 49 |
| Ranges: `server/index.ts` 1345-1385, 12415-12445. `server/workspace-backup-policy.ts` 30-50. `server/host/team-connections-host.ts` 340-372. `server/drivers/claude.ts` 1100-1118, 1184-1192 | |

**sign-in-flow**

| Path | Lines |
|---|---|
| `server/host/mcp-sign-in-cards.ts` | 293 |
| `server/mcp-sign-in-card.test.ts`, `.e2e.test.ts` | 424, 97 |
| `src/lib/mcp-sign-in.ts`, test | 101, 176 |
| `src/locales/mcp-sign-in-path.test.ts` | 21 |
| `src/components/ConnectorCard.tsx` | 247 |
| `scripts/verify-mcp-sign-in.ts`, `scripts/testing/mcp-sign-in-preview.tsx` | 126, 12 |
| `docs/verification/evidence/mcp-sign-in/before.png`, `waiting.png`, `authenticating.png` | viewed |
| Ranges: `server/routes/mcp-servers.ts` 1-60, 110-200. `server/index.ts` 1350-1372, 1915-1935, 2013-2025, 4610-4628, 12405-12440. `src/lib/connector-oauth.ts` 9-55. `src/lib/app-links.ts` 40-60. `electron/main.mjs` 2282-2290 | |

**proxy-bridge**

| Path | Lines |
|---|---|
| `server/mcp-remote-proxy.ts`, test | 383, 744 |
| `server/mcp-http.ts`, test, `mcp-http-framing.test.ts` | 565, 152, 190 |
| `server/mcp-sse-budget.test.ts`, `mcp-sse-disconnect.test.ts`, `mcp-strict-handshake.test.ts` | 73, 57, 203 |
| `server/mcp-proxy-cidr.test.ts` | 120 |
| `server/mcp-bridge.ts`, test, `.respawn.test.ts`, `.spawn.test.ts` | 582, 493, 195, 44 |
| `server/harness-mcp-proxy.ts`, test, `harness-mcp-request.ts`, `harness-mcp-token.ts` | 56, 197, 106, 4 |
| `server/testing/fake-http-mcp-server.ts` | 377 |
| Ranges: `server/mcp-gate-config.ts` 95-164, 196-212. `server/drivers/chat-mcp-tools.ts` 71-92, 132-139, 250-292, 375-385, 558-592, 735-745, 876-900. `server/drivers/codex.ts` 440-470. `announcements/releases.json` 1160-1200 | |

**grants-gate**

| Path | Lines |
|---|---|
| `docs/superpowers/specs/2026-09-30-per-bot-tool-scoping-design.md`, plan | 300, 172 |
| `server/mcp-bot-servers.ts`, test | 213, 221 |
| `server/mcp-bot-rules.ts`, test | 190, 194 |
| `server/mcp-grant-spec.ts`, test | 100, 205 |
| `server/mcp-gate.ts`, test, `mcp-gate-lifetime.test.ts` | 428, 549, 91 |
| `server/mcp-gate-config.ts`, test | 246, 207 |
| `packages/phone-protocol/src/tool-scope.ts`, `shared/tool-scope.ts`, `shared/tool-scope-support.ts`, `shared/tool-scope.test.ts` | 148, 1, 24, 122 |
| `server/tool-scope.e2e.test.ts`, `server/drivers/acp/tool-scope.test.ts`, `server/drivers/tool-scope-coverage.test.ts`, `server/mcp-selection.e2e.test.ts` | 190, 168, 18, 172 |
| `scripts/verify-tool-scope.ts`, `scripts/verify-pi-tool-scope.ts` | 121, 118 |
| `src/components/bot-settings/ToolSelectionCard.tsx` | 100 |
| `scripts/testing/tool-selection-ui.e2e.test.ts`, `bot-tools-ui.e2e.test.ts` | 151, 240 |
| `server/drivers/turn-mcp.ts` | 129 |
| Ranges: `src/components/bot-settings/AccessSection.tsx` (920) 1-47, 100-214, 625-759. `server/routes/bot-patch.ts` 350-374, 615-714. `server/store.ts` 1466-1505. `server/request-auth.ts` 142-170, 220-250, 705-740 | |

**engine-wiring**

| Path | Lines |
|---|---|
| `server/drivers/codex-mcp-mount.ts` | 77 |
| `server/drivers/codex-mcp-names.ts`, test | 88, 129 |
| `server/drivers/codex-mcp-startup.ts`, test | 72, 115 |
| `server/drivers/claude-project-mcp.ts` | 20 |
| `server/drivers/pi-mcp-servers.ts` | 49 |
| `server/drivers/pi-mcp-extension.ts`, test | 761, 640 |
| `server/container-mcp.ts`, test, `server/vps-container-mcp.ts`, test | 27, 163, 38, 86 |
| `server/bot-box/broker-mcp.ts`, test, `broker-mcp-refusal.ts`, test | 85, 143, 31, 157 |
| `scripts/verify-codex-mcp-startup.mjs` | 121 |
| `server/mcp-result-budget.ts` | 32 |
| Ranges: the MCP parts of `server/drivers/claude.ts`, `codex.ts`, `pi.ts`, `acp/core.ts`, `acp/copilot.ts`, `acp/cline.ts`, `acp/capabilities.ts`, `openai-chat.ts`. The message of commit `ddab4356b` | |

**other-cli**

| Path | Lines |
|---|---|
| `server/setup-import.ts`, test, `.e2e.test.ts` | 771, 761, 218 |
| `server/routes/setup-import.ts`, test | 99, 271 |
| `server/drivers/codex-shared-home.ts`, test | 159, 292 |
| `server/toml-lite.ts`, test | 300, 125 |
| `server/turn-settings.ts`, test | 141, 103 |
| `src/components/ClaudeCodeSwitches.tsx`, `shared/setup-import.ts`, `src/lib/setup-import.ts` | 57, 35, 97 |
| Ranges: `server/config.ts` 45-75, 205-220, 370-415, 575-590, 640-655, 868-960, 982-1000, 1190-1227. `server/drivers/codex.ts` 225-250, 355-380, 420-445, 1435-1450. `server/drivers/claude.ts` 136-150, 990-1015. `src/components/ImportSettings.tsx` 86-217 | |

**chat-tool-timeout**

| Path | Lines |
|---|---|
| `docs/superpowers/specs/2026-11-01-mcp-in-chat-design.md`, plan, `mockup.html` and its three images | 387, 342, 289 |
| `docs/superpowers/specs/2026-10-06-configurable-mcp-call-timeout-design.md` | 121 |
| `server/host/mcp-chat.ts` | 152 |
| `server/host/mcp-requests.ts`, test | 180, 172 |
| `server/mcp-cards.e2e.test.ts` | 82 |
| `server/routes/internal-mcp.ts` | 529 |
| `src/lib/mcp-call-timeout.ts`, test | 22, 48 |
| `src/components/McpCallTimeoutSettings.tsx`, test | 87, 105 |
| `server/mcp-result-budget.ts`, test, `src/components/McpResultBudgetField.tsx` | 32, 37, 58 |
| `src/lib/mcp-request-label.ts`, `server/drivers/agents-tool-groups.ts` | 12, 53 |
| Ranges: `server/drivers/chat-mcp-tools.ts` 40-134, 160-294, 540-619, 815-953, and its test 395-455, 1355-1379. `server/drivers/agents-catalog.ts` 455-476, 766-808. `server/drivers/agents-call.ts` 940-969. `server/app-settings/registry.ts` 40-60, 225-240. `server/host/secret-cards.ts` 373-381. `server/secret-vault.ts` 150-209 | |

**connections-ui**

| Path | Lines |
|---|---|
| `src/components/McpServersPanel.tsx` | 813 |
| its tests: `.test.ts`, `.add`, `.embedded`, `.hosted`, `.limit`, `.live`, `.sign-in`, `.translated` | 98, 575, 158, 412, 22, 66, 66, 64 |
| `src/components/McpServerEditor.tsx`, `mcp-draft.ts`, `McpSecretRows.tsx` | 234, 204, 71 |
| `src/lib/mcp-paste.ts`, test | 373, 175 |
| `src/lib/mcp-servers.ts`, test | 76, 112 |
| `src/lib/hosted-mcp-apps.ts`, test, `src/components/HostedMcpIcon.tsx` | 160, 69, 8 |
| `src/components/PluginsPanel.tsx` | 807 |
| `src/components/settings/pages/PlacePages.tsx`, `SettingsModal.connections.test.ts` | 209, 69 |
| `src/components/McpAppsSwitch.tsx`, `src/lib/connect-link.ts` | 39, 18 |
| Ranges: `DESIGN.md` (440) 1-73, 275-295, 327-390. `src/components/PluginsPanel.navigation.test.ts` 125-177, 495-545. `src/components/app/AppMessage.tsx` 225-245 | |

**The update to `238f2c67e`.** Line counts at `238f2c67e`. Read
completely: `server/mcp-oauth.ts` (867), `server/testing/fake-oauth-server.ts`
(243), `server/drivers/chat-mcp-tools.ts` (981), `server/drivers/turn-mcp.ts`
(142), `server/mcp-health.ts` (182), `shared/mcp-name.ts` (27). Ranges:
`server/mcp-http.ts` (565) `:256-267` and the cited lines (the file changed
only at `:264` since `96ff84455`); `server/mcp-oauth.test.ts` `:340-380`;
`server/drivers/chat-mcp-tools.test.ts` `:490-510`, `:780-845`;
`server/mcp-http.test.ts` `:10-35`; `server/drivers/turn-mcp.test.ts`
`:141-170`; `server/drivers/claude.ts` `:950-1022`;
`server/drivers/codex.ts` `:470-512`; `server/drivers/pi-mcp-servers.ts`
`:8-52`; `server/tool-count-limit.ts` `:39-53`; `server/mcp-registry.ts`
`:315-330`, `:431-435`; `server/mcp-remote-proxy.ts` `:322-336`. The diff of
each commit of the range that changes a cited file, without `enterprise/`.

**The update to `54a74441f`.** Line counts at `54a74441f`. Read
completely: `server/mcp-start-time.ts` (8), `src/lib/hosted-mcp-apps.ts`
(170), `server/container-mcp.ts` (47), `server/tool-schema-profile.ts`
(439), `server/mcp-tool-content.ts` (51), and the test
`server/mcp-sse-endpoint-origin.test.ts` (85, from its diff). Ranges:
`server/mcp-http.ts` (569) `:62-76`, `:305-330`, `:368-478`;
`server/mcp-registry.ts` (603) `:28-60`, `:86-93`, `:250-325`, `:515-532`;
`server/mcp-oauth.ts` (867) `:575-625`, `:700-712`, `:758-778`;
`src/components/mcp-draft.ts` (210) `:92-97`, `:160-182`;
`src/components/McpServerEditor.tsx` (251) `:50-54`, `:165-206`;
`server/drivers/chat-mcp-tools.ts` (991) `:62-118`, `:602`, `:800-845`;
`server/drivers/openai-chat.ts` `:554-559`;
`server/host/mcp-servers-host.ts` (256) `:120-127`;
`server/host/mcp-config.ts` `:280-290`;
`server/drivers/pi-mcp-extension.ts` (799) `:103-121`, `:241-320`;
`server/drivers/codex-shared-home.ts` (169) `:1-6`, `:138-169`;
`server/drivers/session-tool-budget.ts` (106) `:20-26`;
`server/tool-list-budget.ts` (264) `:1-10`, `:96-112`, `:153-162`;
`server/mcp-tool-schema.ts` `:114-124`; `shared/mcp-name.ts` `:1-16`;
`src/locales/en.json` `:54-55`, `:6371-6386`. The net diff
`fa1a92378..54a74441f` of each changed file, without `enterprise/`.

## 3. How it works

### 3.1 Add and test a server (Settings)

1. The person opens Apps, chooses the "MCP servers" filter and clicks "Add
   server" (`src/components/PluginsPanel.tsx:592-601`).
2. The person pastes a URL, a `claude mcp add` line, an `npx`, `uvx`,
   `bunx`, `pnpm dlx`, `yarn dlx` or `docker run` line, or a JSON block
   (`src/lib/mcp-paste.ts:58-75`, `:144-153`, `:206-218`). Section 5.2 has
   the rules of the paste.
3. The window POSTs each server to `/api/mcp/servers`, one at a time
   (`src/components/McpServersPanel.tsx:246-262`).
   - The first error stops the loop. The servers added before it stay. So a
     paste of several servers is not "all or none" here. The all-or-none
     route `POST /api/mcp/servers/import` (`server/routes/mcp-servers.ts:193-214`)
     has no caller in `src/`.
4. The route checks the request (`server/routes/mcp-servers.ts:177-190`):
   - 415 unless the content type is JSON.
   - `parseMcpServerMutation` with no existing entry. So `enabled` is false
     unless the body says `enabled: true` (`server/mcp-registry.ts:413-416`).
   - Vault item ids are kept only on a desktop that owns its Vault
     (`server/routes/mcp-servers.ts:29-35`).
5. `server/host/mcp-config.ts` writes it (`:144-157`):
   1. One busy flag guards each writer of `cfg.mcpServers`. A second writer
      gets 409 "MCP servers are already being updated." (`:99`, `:119-127`).
   2. 409 when the name is taken.
   3. The limits: 100 in all, 20 for each bot (`server/mcp-registry.ts:110-134`).
      (changed in v0.1.195: 100 in all only, `server/mcp-registry.ts:117-127`, change 44.)
   4. The organization policy can refuse with 403 `managed_policy`
      (`:135-140`).
   5. Vault items are given to the server (`keys.grant`, `:151`).
   6. `persistMcpServers` saves `config.json` and then sets the memory copy
      (`server/index.ts:11679-11682`).
   7. The app catalog, the health checks and the `mcp.changed` broadcast are
      told. The reply is 201 with the full list.
6. The window tests each added server: `POST /api/mcp/servers/<name>/test`
   (`McpServersPanel.tsx:215-236`). At most two tests run at a time. A
   third gets 429 "Two MCP connection tests are already running."
   (`server/host/mcp-config.ts:98`, `:249-251`).
7. The probe (`server/mcp-probe.ts`):
   - A command server starts with no inherited credentials. It must answer
     the handshake and `tools/list` in 8 s. A URL server gets 30 s
     (`:59-60`, `server/mcp-http.ts:41`). Each exit kills the process tree
     and clears the timer (`:269-276`, `:315-317`).
   - It returns at most 100 tools, names cut to 200 characters,
     descriptions to 500, and `total` (`:57-58`, `:103-113`). It reads at most
     32 MiB.
   - Errors have a `reason`: `keys`, `unreachable` or `timeout`
     (`:20-22`, `:210-228`). Child stderr, env values and header values
     never reach the UI. A value that the server echoes back is redacted
     (`:77-113`).
   - Sign-in detection: when the probe sends no credential, it calls a fake
     tool `<product>.sign-in-check` (5 s). On a person's Test only, it can
     then call one read-only, non-destructive tool that has at least one
     required argument, with no arguments. Only a 401 with an RFC 9728
     protected-resource document means "sign in" (`:37-39`, `:144-184`).
   - A 401 after a Bearer that it sent marks "needs sign-in". A 401 with no
     Bearer only marks "requires sign-in", so a probe never signs anyone
     out (`server/host/mcp-config.ts:286-290`). (Changed in v0.1.199: a
     refused Bearer first gets one refresh and one more probe. Only a
     renewed token that the server refuses again marks "needs sign-in",
     `server/host/mcp-config.ts:289-297`. See the section "Changes up to `551b3a887f` (v0.1.199 and after)", change 56.)
8. When the test passes, the window sends PATCH `{enabled: true}`
   (`McpServersPanel.tsx:215-236`). A click on the switch in the next 1.5 s
   is ignored ("{name} is on: it passed its test a moment ago.", `:54`,
   `:307-309`).
9. When exactly one server was added and the test says
   `auth: "required"`, the sign-in starts at once (`:268`).

Edge cases:

- A switch click turns a server on with no test (`McpServersPanel.tsx:306-329`).
  So "A new server is turned on once it answers" (`en.json:6154`) is true
  only for add. A test shows that a server whose personal key failed can be
  switched on by hand (`McpServersPanel.add.test.ts:503-531`).
- A person's Test gives a package runner (`npx`, `uvx`) only the default
  8 s, but the start check of a turn gives it 120 s
  (`server/host/mcp-servers-host.ts:54-57`, `:129`,
  `server/host/mcp-config.ts:285`; at `54a74441f` the rule is
  `server/mcp-start-time.ts:4-8`, called at `mcp-servers-host.ts:124`). So
  a first Test of an `npx` server can time out while the background check
  passes. This is an inference. Since v0.1.190 a chat turn of a hosted
  model also gives such a server 120 s (change 26).
- A boxed Test (a bot box on Linux) goes through the credential broker. When
  the broker path fails and the direct path works, the reply says the fault
  is "on our side" (`server/host/mcp-config.ts:74-87`).

### 3.2 Edit, restart and remove

1. **Edit** (`PUT /api/mcp/servers/<name>`, `server/routes/mcp-servers.ts:216-243`):
   - 404 when the name is not saved. 400 when the saved entry does not
     parse. A hand-broken entry cannot be edited, only removed.
   - A secret value of `true` means "keep the saved value". A key left out
     is deleted (`server/mcp-registry.ts:237-238`, `:268-269`, `:324-339`).
     `true` with no saved value fails "No saved value exists for <KEY>."
   - The OAuth client secret is kept only when the client id stays the same
     (`:276-290`).
   - The sign-in is dropped when the URL changes, when the client id or the
     scopes change, or when the state is already "needs-sign-in". A new
     client secret alone keeps it (`server/host/mcp-config.ts:193-200`).
   - The PUT body is not filtered by `mcpServerBody`, so a PUT may set `bot`
     and `apps` (`server/routes/mcp-servers.ts:239-240`). Not verified as
     intended.
2. **PATCH** takes exactly one boolean key, `enabled` or `apps`
   (`:232-237`). Turning on checks the policy. Turning off never does
   (`server/host/mcp-config.ts:203-214`).
3. **Restart** writes nothing. It bumps a restart count. The next turn adds
   `OMB_MCP_RESTART=<n>` to the spec of a command server, so an engine that
   keeps a warm process starts a new one
   (`server/host/mcp-servers-host.ts:98-105`, `:165-168`). Codex starts new
   children each turn, so `perTurnCustomMcp` removes that variable for it
   (`server/mcp-registry.ts:171-185`).
4. **Remove** (`server/host/mcp-config.ts:229-241`): persist the map without
   the server, then forget its Vault grants, its sign-in, the member keys
   (Team Cloud) and the app catalog entry.
   - Order gap: `remove` has no `finally`. If forgetting the Vault grants
     throws, the sign-in is not forgotten. `botDeleted` uses a `finally` for
     this (`server/host/mcp-servers-host.ts:228-241`).
   - Order gap: `add` and `replace` give Vault items before the save
     (`server/host/mcp-config.ts:151-152`, `:188-189`). A refused save
     leaves a grant for a server that was not saved.

**Vault pointers** (`server/vault/mcp-keys.ts`). An env value, a header value
or a client secret can be `vault:<id>`, also inside text such as
`Bearer vault:<id>` (`:11-12`, `:72-81`).

- A pointer is read only for a server that the item was given to. A pointer
  that a bot typed reads nothing (`:4-5`, `:55`).
- It is read only for a bot that the item allows (`:59`, `:66`). A Team
  Cloud member's own secret is never a server key (`:64-65`).
- A header value or a client secret with a line break is refused (`:77`).
- A plain header value (not a pointer) is trimmed on save and on read since
  v0.1.184. A save refuses a value that Node cannot send. A stored bad
  value is read as it is, and only its own request fails
  (`server/mcp-registry.ts:204-206`, `:393-397`, change 15).
- A value from a linked password manager is kept in memory for 15 minutes
  and read again after 5 (`:15-16`).
- When a key cannot be read, the server is off for that bot. The reason is
  one of three texts: "its key is no longer in the Vault.", "its key in the Vault
  is kept to other bots. …" or "its key could not be read from the linked
  password manager." (`:45-47`).

### 3.3 Which servers start for a turn

`server/host/mcp-servers-host.ts` decides, for each bot, what a turn mounts
(`mounted`, `:173`).

1. The engine must have the capability flag `customMcp === true`. Else the
   bot starts no servers (`server/index.ts:1354`). The flag is set by the
   drivers of Claude, Codex, Pi, Muse Code, each ACP engine, and the chat
   driver when its tools are on (`server/drivers/claude.ts:1942`,
   `codex.ts:1537`, `pi.ts:943`, `muse-code.ts:649`,
   `acp/capabilities.ts:8`, `openai-chat.ts:952`).
2. `configured(bot)` = the organization policy over
   `customMcpServers(cfg, bot.mcpServers, bot.id)` (`:108`). That function
   skips a server that is off, runs on another computer, or belongs to
   another bot (`server/config.ts:1212-1227`). A bad entry is logged once
   for each name and reason (`:1204-1220`).
3. `keyed(bot)` resolves the Vault pointers. A server whose key fails is off
   for that bot (`:110-118`).
4. The start check of command servers (`server/mcp-health.ts`): at most two
   checks at a time for all bots (`:21` at `e1cc6a290`). A failed server is
   checked again after 30 minutes, a working one after 6 hours (`:16-17`).
   A turn waits for the first check of each server. Since v0.1.193, a
   turn also waits for the due recheck of a server that is off after 3
   timeouts, for at most 20 s (change 32; changed in v0.1.193). Since v0.1.186
   (change 1), a check that only times out is no verdict:
   - The server stays in turns, and the person and the bot hear nothing.
   - The next check is after 1 minute (`RECHECK_TIMEOUT_MS`, `:18`, `:86`).
   - The record counts the timeouts in a row (`timeouts`, `:92-95`). At 3
     (`TIMEOUTS_FOR_A_VERDICT`, `:20`, `:83-84`), the server is off, as
     after a failure of another kind, and the next check is after 30
     minutes.
   - A pass, a failure of another kind, an edit or restart (`changed`,
     `:165-170`) or a new start key ends the count.
   - There is no timer. A check runs before a turn (`:130-140`), at boot
     (`:172-174`) and when an engine reports a failed server
     (`engineFailed`, `:160-163`). So 3 timeouts need at least three
     checks more than 1 minute apart (derived, not run).
   - The time limit of one check is 8 s, or 120 s for a package runner
     such as `npx` (`server/mcp-probe.ts:59`,
     `server/host/mcp-servers-host.ts:55-58`; at `54a74441f`
     `server/mcp-start-time.ts:4-8`, the same rule in its own file). Since
     v0.1.193 a check after a timeout gets 20 s, not 8 s
     (`server/mcp-start-time.ts:7`, `:11-12` at `eb9059671`; change 33). The state is in
   `<data>/mcp-health.json` (0600). The key is a SHA-256 of the command,
   arguments, environment and the size and time of each named file.
5. The URL check (`server/host/mcp-url-checks.ts`): only HTTP 405 to
   `initialize` turns a URL server off, and only when a GET does not answer
   with an event stream (`:20`, `:38-52`, `:65-70`). A 404, a redirect, a
   timeout or a 401 keeps it. A server that is off and then times out stays
   off: "a timeout proves nothing" (`:135-141`).
   - The check never follows a redirect, "so a server's keys never reach
     another address" (`:31-33`).
   - It never contacts a server that the policy blocks, and it never checks
     a person's own server (`server/host/mcp-servers-host.ts:141-145`).
6. The restart count is added (`:165-168`).
7. The person hears about a server that does not start one time, as a
   notice. The bot hears it on each turn in the system prompt: "The MCP
   server "X" is off for you because it doesn't start for you (<error>);
   it is tried again on its own." (`server/system-prompt.ts:277-284`).
   Since v0.1.186 a server that only timed out is "off" only at the third
   timeout in a row. The notice is sent one time for each start key: `told`
   is not cleared after a pass (`server/mcp-health.ts:96-97`).
8. The OAuth step: `withMcpSignIn` adds the Bearer token to each signed-in
   URL server, and drops a server whose token is null
   (`server/mcp-oauth.ts:843-859`, section 3.7).

A person's server can also run outside a turn since v0.1.184: a bot page
can call its tools through the shared app connection (change 17,
`server/chat-apps-mcp.ts:348-376`, section 3.6).

### 3.4 How each engine gets the servers

| Engine | How | Reference |
|---|---|---|
| Claude Code | A temporary `mcp.json` (0600) under the temp folder, given with `--mcp-config` and `--strict-mcp-config`. Removed when the turn settles. URL servers in the file directly, unless a gate is necessary. The project's `.mcp.json` servers merge last, never for a guest. After the tag v0.1.186 (change 5): when `system/init` lists a custom server as `failed`, the session closes after the turn, and the next turn starts a new process with `--resume`. Claude Code connects MCP servers only when its process starts | `server/drivers/claude.ts:1064-1086`, `:1103-1107`, `:842-849` (at `96ff84455`; `:999-1021` at `e1cc6a290`), `claude-project-mcp.ts:4-6`; retire: `claude.ts:1293`, `:1375` |
| Codex | `-c mcp_servers.<m>.command/args/env_vars`. Only the env names are in argv. The values are in the env of the app-server. A URL server goes through the remote proxy with one private env record `OMB_REMOTE_MCP_CONFIG_<64 hex>`. That family of variables is kept out of the shell | `server/drivers/codex-mcp-mount.ts:26-33`, `codex.ts:453-463`, `:99`, `:524-535` |
| ACP engines | `session/new` and `session/load` `mcpServers`, env as name and value pairs. Each URL server first becomes the remote proxy. Copilot and Cline get a 0600 file each, kept for each thread until the instance is disposed. Since v0.1.186 (change 12): after a model refuses an image, each server of the next turns gets `OMB_MCP_TEXT_ONLY=1`, and own servers stay on stdio. Since v0.1.182 (change 13): on Gemini CLI and Antigravity each command server goes behind the gate. After v0.1.186 (change 22): the person's servers mount before the `composio` and `own_apps` bridges, and the bridges come last. Before, the bridges came second, after `agents` (changed in v0.1.187). Muse Code uses the same function | `server/drivers/turn-mcp.ts:21-22`, `:40-50` (`:23-24`, `:42-52` at `e1cc6a290`; `:23-25`, `:40-58` at `238f2c67e`), `:115-125` (`:120-130` at `238f2c67e`), `acp/copilot.ts:246-269`, `acp/cline.ts:193-223` |
| Pi | A 0600 file in `OMB_MCP_CONFIG`, removed when the turn settles. URL servers go through the proxy in directory form. A command server has 8 s to start. After the tag v0.1.186 (change 6), only the `agents` server gets 20 s, or 30 s on a Cloud. Since v0.1.190 (change 29): the handshake offers the MCP Apps extension, an app-only tool is not given to the model, and each kind of result block reaches the model as text or an image (changed in v0.1.190) | `server/drivers/pi.ts:397-431`, `pi-mcp-servers.ts:37-46` (`:38-49` at `e1cc6a290`), `pi-mcp-extension.ts:107` (`:119` at `54a74441f`); `pi-mcp-extension.ts:245-265`, `:729`, `server/mcp-tool-content.ts:18-51` at `54a74441f` |
| Chat driver | It is the MCP client itself. More than 32 servers throws (changed in v0.1.195: more than 100 configured servers throws, and 8 start at a time, change 45). Each URL server goes through the proxy in directory form. After v0.1.186 (change 21): the log line of a server that did not start names the start phase, and the person and the model keep the short reason. Since v0.1.190 (change 26): a person's package-runner server that joins in the background gets 120 s to start, and the turn waits first for the servers that the conversation listed before (changed in v0.1.190) | `server/drivers/chat-mcp-tools.ts:562-567`, `:577-594` (`:604-620` at `238f2c67e`; `:610-626` at `54a74441f`); `:687-692` at `238f2c67e` (`:693-698` at `54a74441f`); `:805-810`, `:826-829` at `54a74441f` |

Codex details (`server/drivers/codex-mcp-names.ts`, `codex-mcp-startup.ts`):

- A custom name that is already in the person's `config.toml` gets a product
  suffix, because a merged stdio-and-URL entry "kills the turn"
  (`codex-mcp-names.ts:1-3`, `:83-88`).
- A server that `config.toml` already runs the same way is not mounted twice
  (`:70-81`).
- On Codex 0.117.0 or later, the driver waits up to 30 s for
  `mcpServer/startupStatus/updated`. `failed` and `cancelled` count as
  settled. A timeout lets the turn start (`codex-mcp-startup.ts:2-12`,
  `:49-70`). The driver holds its launch slot during this wait
  (`codex.ts:549-551`, `:1358-1369`), so one slow server delays the start
  of other Codex bots.

One ACP engine with a tool selection waits for its selected MCP catalog
before it sends the prompt. Since v0.1.186 the limit is 30 s
(`REMOTE_MCP_STARTUP_MS`), not 10 s (`server/drivers/acp/grok.ts:584`,
`:603`, change 3). The engine was retired in v0.1.194 and returned in
v0.1.196. At `68e42e6e61` the lines are `:589` and `:608`.

**Why one engine is an exception (v0.1.101).** The commit `ddab4356b` says
that each engine except Claude Code reaches URL servers through the
reference project's connector. The code gives the reason. Other engines' MCP clients
add initialize fields that strict servers refuse. But "Claude Code 2.1.292
sends only spec-defined initialize fields (2025-11-25), so strict servers
accept it, and it keeps its MCP tool search for big catalogs"
(`server/drivers/claude.ts:1065-1068`, `:1000-1003` at `e1cc6a290`;
`server/mcp-remote-proxy.ts:1-2`).
`server/mcp-strict-handshake.test.ts:106-124` replays real Codex and Claude
Code handshakes to prove that no engine field reaches the remote server.

**Bot box** (Linux sandbox, seam). URL headers stay in the credential broker.
The engine sees `http://127.0.0.1:<port>/b/<token>/mcp-<name>` with no
headers (`server/bot-box/broker-mcp.ts:1-6`, `:34-68`). The env secrets of a
command server still reach the engine (`broker-mcp.test.ts:34`). (After
v0.1.198 the rewrite is `:61-95`, and a reload of `config.json` also revokes
the broker tokens of a changed server. Change 54.)

### 3.5 The remote proxy

`server/mcp-remote-proxy.ts` is a stdio MCP server process. It forwards each
request to one remote server through `RemoteMcpClient` (`:167-178`).

1. Settings arrive in env, or in one private env record named by
   `--config-env`, "because Codex hands every MCP child one shared
   environment" (`:66-84`). The proxy deletes them from its env after it
   reads them. Credentials never go in argv
   (`server/mcp-remote-proxy.test.ts:154-155`).
2. A bad setting exits with code 1 and a fixed text on stderr. "A selection
   that cannot be read must never widen to all tools" (`:86-110`).
3. The proxy does its own `initialize` with protocol `2025-06-18` and client
   name "<product> tool proxy" (`:200`). It removes the engine's
   protocol-version `_meta` from each request, except `server/discover`
   (`:184-195`).
4. For each request (`handle`, `:318-359`):
   1. Not JSON: `-32700`. Not a request: `-32600`. A duplicate id: `-32600`.
      Since v0.1.182 (change 11) a frame ends only at `\n`. Before, the
      reader also cut a frame at U+2028 or U+2029 inside a string, so both
      halves got `-32700` with `id: null` and the real request got no
      answer (`server/stdio-lines.ts:7-41`, `mcp-remote-proxy.ts:367-375`
      at `e1cc6a290`).
   2. `notifications/cancelled` aborts the pending request and is sent
      upstream with the proxy's own id (`:324-328`). After v0.1.186 the
      HTTP client sends no cancel for an `initialize` request
      (`server/mcp-http.ts:264` at `238f2c67e`, change 20; changed in
      v0.1.187).
   3. Deadline: 30 s for each method except `tools/call`. `tools/call` gets
      120 s in directory mode and **no deadline of its own** otherwise
      (`:338-340`, `:341-343` at `e1cc6a290`; still true). The comment
      says: "Engines keep their own tool-call deadline (Gemini CLI and Qwen
      Code wait ten minutes) and cancel through this proxy."
   4. A `tools/list` result goes through the schema profile and the tool
      count limit (`:344`). Since v0.1.184 it then goes through the session
      share of the native Antigravity CLI (`:350` at `e1cc6a290`, change
      14).
   5. Since v0.1.186, with `OMB_MCP_TEXT_ONLY=1`, each image of a
      `tools/call` result becomes a text note (`:347-349`, change 12).
5. Errors (`:345-357`):
   - HTTP 401: a fixed text that tells the engine to send the message again,
     because "<product> refreshes sign-ins when a message starts"
     (`:52-54`). The proxy never refreshes a token itself.
   - 403, 404, 429, 5xx and "unreachable": one fixed sentence each
     (`:143-152`).
   - Before the proxy relays a remote error text, it replaces the URL parts
     and header values with «redacted». It removes the secret patterns and
     cuts the text to 1,000 characters (`:117-141`).
6. Directory mode reads the whole catalog once, in 120 s and at most 100
   pages, and lists three tools (`:156-157`, `:221-239`). A
   `notifications/tools/list_changed` clears the cached catalog
   (`:170-177`).
7. On stdin close, SIGTERM or SIGINT, it aborts the pending requests and
   exits 0 (`:371-383`).

`server/mcp-http.ts` is the HTTP client:

- `MAX_REMOTE_MCP_BYTES` is 32 MiB, up from 1 MiB, because one server's tool
  list of 425 tools is 1.2 MB (`:37-38`). It applies to one JSON reply, to
  the stream of one SSE reply, and to each event of the old SSE transport
  (`:148-174`, `:183-201`).
- A ping from the server gets `{}`. Each other request from the server gets
  `-32601` at once (`:453-472`).
- The old SSE transport has one GET stream for all replies. When it ends,
  each pending and later request fails. There is no reconnect
  (`:355-451`, `server/mcp-sse-disconnect.test.ts`; `:355-455` at
  `54a74441f`).
- Since v0.1.190 the `endpoint` event of the old SSE transport must have the
  origin of the server. Another origin fails each request of that server
  with "invalid endpoint event" (`:387-394` at `54a74441f`, change 23;
  changed in v0.1.190).
- The URL check accepts http or https with no user info (`:66-69`). There is
  no filter of private addresses, and the POST follows redirects by default
  (`:312`). Both are still true at `54a74441f`.

`server/mcp-bridge.ts` is not on this path. It is the relay of the computer
tools (seam: computer lending). `server/harness-mcp-*.ts` serve the
project's own tool families (seam: agent-tools).

### 3.6 Grants for each bot, and the gate

**The server list of a bot** (`mcpServers` in the bot row of `<data>/bots.json`):

1. `PATCH /api/bots/:id {mcpServers}`: absent keeps the list, `null` means
   every server that is on, `[]` means none. More than 20 gives 400 "Select
   at most 20 MCP servers." (`server/routes/bot-patch.ts:352-374`). (changed in
   v0.1.195: 100, `server/routes/bot-patch.ts:400-401`, change 44.)
2. The settings card writes an explicit list on the first switch click, "so
   servers added later never silently reach this bot"
   (`src/components/bot-settings/AccessSection.tsx:131-134`). Before that
   click, a server that the person turns on reaches each bot with no list
   (`scripts/testing/bot-tools-ui.e2e.test.ts:190-193`).
3. A server can have an owner bot (`bot: <id>`). It then starts only for that
   bot (`server/mcp-bot-servers.ts:147-162`). On a first boxed start, a
   server whose files are in one bot's folders becomes that bot's own, and
   the person hears it once (`server/host/mcp-servers-host.ts:244-254`).

**The tool scope** (`toolScope` in the same row,
`packages/phone-protocol/src/tool-scope.ts`):

1. Selectors: `native:<name>`, `native:*`, `mcp:<server>:<name>`,
   `mcp:<server>:*`. At most 256 for each list, at most 1,024 characters
   each (`:19-20`). Exact names only. No case folding (`:65-70`).
2. A tool is allowed when `allow` is absent or one allow entry matches, and
   no deny entry matches (`:72-75`). `allow: []` allows nothing.
3. A malformed scope allows nothing (`:89-92`). A corrupt stored scope blocks
   the turn with 409 "This bot's tool selection is invalid. …"
   (`server/index.ts:2868-2874`).
4. A wider scope goes live only after its save to disk. A narrower one goes
   live at once, "even when the disk write fails"
   (`server/store.ts:1477-1501`).
5. Only the owner changes it. A paired client session gets 403
   (`server/tool-scope.e2e.test.ts:51-53`). A bot cannot change it through
   its tools.
6. Known gap, stated in the code: outside the packaged desktop, a loopback
   caller is the owner, and "A shell can forge an Origin header". A
   loosening with no `Origin` header is refused only while any bot is busy
   (`server/routes/bot-patch.ts:619-620`, `:636`, `:650-657`; at
   `e1cc6a290` the same code is at `:637-638`, `:654`, `:668-675`). (At
   `3597bf62b6` the guard is `:742-750`, and the owner's paired phone may
   also widen the server list. See the section "Changes up to
   `3597bf62b6`", small changes.)

**The gate** (`server/mcp-gate.ts`), when a scope applies:

1. The scope is parsed before the server starts. A bad scope exits with
   code 1: "corrupt policy must never become pass-through" (`:56-65`,
   `:212-213`).
2. Each `tools/list` page is filtered, `nextCursor` stays (`:393-401`).
3. A `tools/call` to an excluded tool gets `-32602` "Tool selection excludes
   this tool. Check the bot's Access settings." The server never sees it
   (`:310-323`, `:317-330` at `e1cc6a290`).
4. A bad frame, a duplicate id or a reply to an unknown id ends the
   connection (`:333`, `:363-372`). Before v0.1.182, a legal frame with
   U+2028 or U+2029 in a string counted as a bad frame. On a scoped
   connection the gate then exited, and the server was gone for the rest of
   the turn. Since v0.1.182 a frame ends only at `\n` (change 11,
   `server/mcp-gate.ts:298`, `:363` at `e1cc6a290`).
5. The `OMB_GATE_*` variables are removed from the server's env (`:225-226`).
   Since v0.1.184 `OMB_TOOL_LIST_SHARE` and `OMB_TOOL_LIST_RECORD` are
   removed too (`:229-233` at `e1cc6a290`).
6. A scoped server that cannot have a gate throws. It never runs without a
   gate (`server/mcp-gate-config.ts:186-207`).
7. Since v0.1.182, under a schema profile, the gate shortens the schema of
   each listed tool. A tool that is still over the limit at its shortest
   form is left out of the list, with one stderr line
   (`server/mcp-tool-schema.ts:116-120`, change 13). Before, only Kimi and
   Moonshot models had a profile. Now Gemini CLI and Antigravity have one
   too (`server/tool-schema-profile.ts:30`, `:55`). Since v0.1.190, under
   the `gemini` profile, the gate first cleans each schema, also one that
   fits: it removes annotation and `x-*` keys, inlines local `$ref`s, and
   gives each array an `items` (`server/tool-schema-profile.ts:357` at
   `54a74441f`, change 27; changed in v0.1.190).
8. Since v0.1.184, on the native Antigravity CLI, the gate writes the full
   list to a record file and fits it into a byte share (`:420-422` at
   `e1cc6a290`, change 14).
9. Since v0.1.186, with `OMB_MCP_TEXT_ONLY=1`, the gate replaces each image
   of a `tools/call` result with a text note (`:424-426` at `e1cc6a290`,
   change 12). A person's command server with no gate gets the variable,
   but no process reads it, so its images still reach the model. This is
   derived from `server/drivers/turn-mcp.ts:47-50` and was not run.

A command server with no scope goes behind the gate also for an MCP apps
mount or a schema profile (`server/drivers/turn-mcp.ts:47-50`). The first
read missed this. Since v0.1.182 Gemini CLI and Antigravity have a schema
profile, so on these engines each command server has a gate.

In a scoped turn, each server with no allowed tool is dropped, and each other
server goes behind a gate (`server/drivers/turn-mcp.ts:54-60`). The gate is
safe only when the engine loads no other servers. Claude Code throws
unless it runs isolated with `--strict-mcp-config` (`claude.ts:1003-1008`).
Codex disables the servers of its own config (`codex.ts:442-443`).

Which engine supports which scope is a table keyed by the driver kind
(`shared/tool-scope-support.ts:4-9`), not a capability flag. A test checks
that each driver kind has a row (`server/drivers/tool-scope-coverage.test.ts:6`).
(Changed after v0.1.198: the table is `:4-11` at `741b0e8684`, and it has a
third value, `none`, for MiniMax Code. Change 55.)

A selected tool still needs approval in a turn. The scope does not
pre-approve (`scripts/verify-pi-tool-scope.ts:111`). "Always allow" keys for
MCP tools have the form `provider-tool:<instance>:<server>:<tool>:<16 hex>`,
hashed from the spec as `config.json` holds it, with no key value and no
restart count (`server/mcp-grant-spec.ts:12`, `:17-25`).

- Since v0.1.182 (change 16), Hermes can also save "Always allow" for a
  server that only its own `config.yaml` has. The 16 hex are then the hash
  of `{engineOwn: "hermesAgent", server}`, so an edit of that server in
  `config.yaml` keeps the grant. Only a rename ends it
  (`server/provider-tool-allow.ts:12-21`). The set of such engines is keyed
  by driver kind (`OWN_MCP_CONFIG`, `:13`).
- Since v0.1.184 (change 17), a bot page can call a tool of the person's
  server outside a turn. The page declares `mcp:<server>:<tool>`. The
  server, the scope, the on state and the sign-in are checked as for a turn
  (`server/chat-apps-mcp.ts:348-376`). But approval is different: a tool
  that the server marks `readOnlyHint: true` runs with no approval and no
  click, at each access level. Each other tool needs Full access and a
  recent click (`server/connector-gate.ts:310-315`).

### 3.7 OAuth sign-in

`McpOAuthManager` (`server/mcp-oauth.ts:224`) owns the flows, the loopback
listeners and the refresh.

**Start** (`start`, `:301-321`, and `begin`, `:569-615`; `begin` is at
`:571-617` at `e1cc6a290`):

1. A waiting flow of another owner gives 409 "A sign-in is already in
   progress in another browser." The same owner and URL gets the same flow
   (`:307-308`).
2. Discovery (`server/mcp-oauth-discovery.ts:141-198`): the `WWW-Authenticate`
   hint of a 401, then the RFC 9728 protected-resource addresses, then RFC
   8414 or OpenID metadata. S256 is required. The issuer must match.
   - Each fetch has 5 s and at most 64 KB, and refuses redirects
     (`:23-24`, `:109-129`).
   - An SSRF guard: a public server cannot point a fetch at a loopback,
     private or plain-http address (`:45-74`, `:47-76` at `e1cc6a290`).
   - Scopes come from the protected-resource document, plus
     `offline_access` when the authorization server offers it (`:202-206`).
     Since v0.1.190 the typed scopes of the server's `oauth` block win, also
     with no client ID (`server/mcp-oauth.ts:584` at `54a74441f`, change 24;
     changed in v0.1.190).
   - Since v0.1.186 discovery also reads
     `client_id_metadata_document_supported === true` into
     `clientIdMetadataDocument` (`:13-14`, `:217` at `e1cc6a290`, change
     10).
3. No metadata: `not-oauth` "This server does not offer an OAuth sign-in. Add
   its token as a header instead." (`server/mcp-oauth.ts:573`). The same
   code comes when a discovery fetch fails for now: `getJson` returns null
   for a non-2xx reply and for a thrown error
   (`server/mcp-oauth-discovery.ts:112-115`, `:134-136` at `e1cc6a290`). So
   the reference project cannot tell "no OAuth" from "discovery failed this
   time".
4. The client is a pre-registered app from the config, or a new client.
   Since v0.1.190 a pre-registered app needs a client ID. An `oauth` block
   with only scopes gives a new client that asks for those scopes
   (`server/mcp-oauth.ts:582-584` at `54a74441f`, change 24; changed in
   v0.1.190).
   Dynamic client registration (RFC 7591) makes a new client for each
   sign-in, "because authorization servers prune idle clients"
   (`:534-567`). The registration asks to be a public client only when
   the server allows it: when the server lists no
   `token_endpoint_auth_methods_supported`, or lists `none`. Else it asks
   for a client secret, `client_secret_basic` or `client_secret_post`
   (`server/mcp-oauth.ts:150-154`, `:556` at `238f2c67e`, change 18;
   changed in v0.1.187). Before, it always asked to be public. No
   registration endpoint and no app: `no-registration`.
   Since v0.1.186 its text has two forms (`server/mcp-oauth.ts:537-541` at
   `e1cc6a290`, change 10). A server with `clientIdMetadataDocument` gets
   "This server signs in apps by a published app ID (a client ID metadata
   document), which <product> doesn't support yet." Each other server gets
   the old text "This server only signs in apps registered with it in
   advance. Edit the server and add that app's client ID under Sign-in
   app." The reference project does not implement a client ID metadata
   document.
5. Where the browser comes back:
   - A pre-registered app with its own https `redirectUri`: the public
     callback route, no listener (`:576-586`; `:588-595` at `54a74441f`).
     Since v0.1.190 the person can set or clear that address in the editor,
     in Advanced mode. An empty value gives the loopback address again
     (change 25; changed in v0.1.190). Since v0.1.193 the address can also
     be `http://127.0.0.1` or `http://localhost` with a fixed port. Then a
     listener opens on exactly that port, and a busy port is an error
     (change 37; `server/mcp-oauth.ts:614-626` at `eb9059671`).
   - A browser on another computer with a known https origin:
     `<origin>/mcp-oauth/callback` (`:588-597`; `:597-606` at `54a74441f`).
   - Else a loopback listener on `127.0.0.1`, port
     `20000 + fnv1a(url) % 20000`, or any free port when that one is busy
     (`:100-107`, `:618-640`; the listener call is `:608-622` at
     `54a74441f`). A pre-registered app with a fixed port gets
     `port-busy` instead.
6. The authorization address has PKCE S256 with a 32-byte verifier and
   state, and `resource` (RFC 8707) (`:691-701`). A remote browser that must
   use the loopback listener gets `pasteBack: true` (`:708`).
7. The flow lives 5 minutes (`:51`, `:712`).

**Callback** (`acceptCallback`, `:752-776`). One check covers the listener,
the public route and the paste:

1. An ended, used or replaced flow: 409 "This sign-in has ended or is already
   being completed. Start again if needed."
2. The address must pass each of these checks:
   - the same origin and path as the redirect.
   - no user info and no fragment.
   - each parameter only once.
   - the state equal, compared in constant time.
   - `iss` equal to the issuer (RFC 9207).
   - one code of at most 4,096 characters, or one error.
3. A mismatch: 400. A wrong state does not use up the flow, so the person can
   paste again.
4. The code exchange sends `code_verifier` and `resource` (`:783-789`). If the
   flow ended during the exchange, the new token is revoked and the result is
   409 (`:792-799`).
5. The callback page never shows the code or the server's text (`:740`). Its
   headers are `no-store` and `no-referrer` (`:720-724`).

**From another computer** (`completeCallback`, `:356-371`). The person pastes
the address that the browser could not load. It is at most 16,384 characters.
The server parses it and never fetches it. Paste-back is in Settings only.
The chat card refuses it with "Finish this sign-in in Apps → MCP servers."
(`server/host/mcp-sign-in-cards.ts:160-162`). A flow belongs to its owner (a
session id, "loopback", or a card). Another owner gets 404
(`server/mcp-oauth.ts:329-331`, `:357-361`). Logout cancels the flows of that
session (`server/index.ts:4622-4623`).

**Refresh** (`:401-516`):

1. `accessToken` returns the stored token when more than 2 minutes are left
   (`:52`, `:405`).
2. Two callers on the same record share one request (`:446-460`).
3. The store marks the refresh token spent on disk before the request
   (`:481-482`). The reason: a server that rotates refresh tokens revokes
   the whole grant when it sees one twice (`:471-474`).
4. `invalid_grant` or `invalid_client` with 400 or 401: "needs sign-in", the
   tokens are dropped (`:500-509`). A 429 or 503 keeps the token
   (`:502-507`).
5. A connection that never opened clears the spent mark. A reply lost after
   the send keeps it spent, so the next refresh ends the sign-in
   (`:493-495`, `server/mcp-oauth-refresh-races.test.ts:132-147`).
6. A new sign-in during a refresh wins. The late reply is ignored
   (`:494`, `:497`).
7. After an engine gets a 401, `tokenRefused` forces a refresh, at most once
   in 60 s (`:416-426`). (At `551b3a887f`: `:450-458`, and
   `REFUSED_RENEW_MS` is `:54`. Since v0.1.199 the Test of Settings, of a
   bot and of the Team Cloud check also calls it. See the section "Changes up to `551b3a887f` (v0.1.199 and after)", change
   56.)
8. A server whose token cannot be refreshed is dropped from the turn (`:851`).

**Sign out** deletes the record first and then revokes the token, best
effort (`:385-393`).

### 3.8 The Sign in card in the chat

`server/host/mcp-sign-in-cards.ts`:

1. The bot calls `mcp_server` `sign_in`. An older open card of the same bot
   for the same server is set aside and its flow is cancelled (`:241-247`).
2. A message of kind `connector` with `source: "mcp"` and
   `status: "required"` is posted (`:249-256`). The flow owner is
   `card:<thread>:<message>`.
3. **Authorize** (`:150-182`): a shared server needs the admin scope. A Team
   Cloud personal server needs the person of the turn. A pre-registered app,
   or a remote browser with no https origin, gets 409 "finish this sign-in in
   Settings". Then the card is `authorizing` and only the client that asked
   gets the URL. The URL and the state never go into a message (`:3-4`).
   When the start fails (`:174-180` at `e1cc6a290`):
   - `no-registration` (change 7, v0.1.186): the card becomes `failed` with
     the reason, and the reply is 400 with the code. The bot hears
     "<product> MCP sign-in for <slug>: <reason> Nothing was signed in."
     one time (`failedText`, `:60`; `unreachable`, `:194-200`). The reason
     is a fixed text of the code, never the server's text. Before
     v0.1.186, each start error gave a 400 that only the tapping client
     saw. The card stayed on "Sign in", and the bot waited until "Not now".
   - `not-oauth` and `port-busy` (change 9): a 400 to the tapping client
     only. The card does not change and the bot hears nothing, so the
     person can tap again. A server that truly has no OAuth therefore
     stays retryable with no end (derived, not run).
   - A registration that the server refuses: a 502 with the server's
     `error_description` to the tapping client only (`:180`,
     `server/mcp-oauth.ts:216-222`). Not changed in the range.
   - The client shows a failed card with the error in red and a "Try
     again" button (`src/components/ConnectorCard.tsx:210-211`, `:240`). A
     second tap fails the same way and tells the bot nothing more.
4. **Settle** (`:275-282`): `succeeded` makes the card `connected` and
   resumes the bot. `expired` and `failed` put it back to `required`.
5. The bot hears fixed text with the server name only: on, off ("call
   mcp_server enable") or unreachable (`:79-84`). Since v0.1.186 a failed
   start adds a fourth text with a fixed reason (`:60`). A turn that parks
   after the card failed hears it too: `parkedAnswer` returns it (`:296` at
   `e1cc6a290`, change 8), through `reconcileParkedNode`
   (`server/index.ts:1927-1932`). The stored error is in the language of
   the chat, but a turn that was already parked hears English (`:195`,
   `:197`). So a turn that parks late can hear a translated text for a
   server that is gone (derived, not run).
6. "Not now" tells the bot "didn't sign in". After a restart, the next status
   poll puts the card back to `required` (`:217-231`).

Gaps found:

- **A stale link.** The card keeps the authorization URL in state and reuses
  it for 10 minutes without a call to the server
  (`src/components/ConnectorCard.tsx:96-98`,
  `src/lib/connector-oauth.ts:9-12`). The server flow ends at 5 minutes. So
  from minute 5 to minute 10, "Sign in" opens a dead link. No test covers
  this. Checked in the code.
- **Stop does not cancel the flow.** Stop sets `stopped`, but
  `isCardOwnerLive` checks only `dismissed`
  (`server/index.ts:2013-2025`, `server/host/mcp-sign-in-cards.ts:73-76`;
  `:2014-2026` and `:75-78` at `e1cc6a290`). So a sign-in can still finish
  after Stop, until the 5 minutes end. Not changed in the range.

### 3.9 The `mcp_server` tool

The tool is on the shared `agents` server, so each engine can call it. It is
in `CORE_TOOLS` and in all 33 golden profiles
(`server/drivers/agents-tool-groups.ts:36`). The proxy POSTs the arguments to
`/api/internal/mcp-servers` with the bearer of the turn
(`server/drivers/agents-call.ts:958-962`).

The route (`server/routes/internal-mcp.ts`):

1. The bot is the bearer's bot, never a body field (`:42-43`). A guest-driven
   thread gets 403 for each action (`:28`, `:110`).
2. `bot`, `runsOn`, `apps` and `enabled` are removed (`:165`). A `vault:`
   value that the bot typed is refused (`:166-167`). The route does not check
   the JSON schema of the catalog.
3. Another bot's server: 403. A shared server on a Team Cloud needs an admin
   (`:177-186`).
4. The action matrix:

| Action | Full access | Below Full access | Card |
|---|---|---|---|
| list | runs | runs | none |
| add | saves, turns on, tests | saves off and shows a Turn on card, **except** a URL server on public https with no `runsOn`, which turns on at once (`:235-242`) | Turn on |
| update | applies, tests when on | Change card | Change |
| enable | applies, tests | Turn on card | Turn on |
| disable, restart, sign_out | apply | apply | none |
| test | tests, also a server that is off | refused on a server that is off (`:437-438`) | none |
| sign_in | Sign in card | Sign in card | Sign in |
| remove | applies | Remove card | Remove |

5. "Public https" means each DNS address of the host is public. Local names
   (`.local`, `.internal`, `.lan`, `.home.arpa`, `.ts.net`, `localhost`)
   need the card (`server/mcp-public-url.ts:12-28`).
6. Add and enable put the server on the bot's own `mcpServers` list when the
   bot has one (`joinBotList`, `:248`, `:486-488`). A bot with no list gets
   each server that is on. The reply names the other bots that get it too
   (`:494-500`). The tool scope is never widened (`:490-492`).
7. Secrets arrive as one-use `secretRef` values from `request_credential`, only
   in `env`, `headers` and `oauth.clientSecret`, for the same bot and thread
   (`server/host/secret-cards.ts:373-381`). But `redeem` swaps only refs and
   leaves a literal string as it is (`server/secret-vault.ts:165-175`). So a
   key that a bot types in clear text is saved in `config.json`. Only the
   tool description forbids it.
8. A card answer runs the action again as Full access. It fails when the
   server changed since the card (a SHA-256 of the masked target), when the
   server is gone, or when the held `secretRef` expired (`:377-391`). The
   fields of a Change card are in memory only, so a restart expires it
   (`server/host/mcp-requests.ts:9-10`, `:165-167`).
9. The bot sees masked addresses: no user info, no query, and long key-like
   path segments become `…`. Arguments after `--token`, `--api-key` and the
   like show as `***` (`server/mcp-bot-rules.ts:111-128`).
10. A changed URL drops the saved headers, the client secret and the sign-in
    (`server/mcp-bot-rules.ts:66-95`).

### 3.10 The MCP call timeout

1. The setting is `mcp.callTimeoutMinutes` in `config.json`: a whole number
   from 1 to 60, default 10 (`server/config.ts:51-53`, `:65-73`).
2. Each turn carries `mcpCallTimeoutMs` (`server/turn-settings.ts:138`,
   `server/contracts.ts:234-235`).
3. Only the chat driver reads it (`server/drivers/openai-chat.ts:614`).
   Codex and Pi use 960 s for the `agents` server, and Claude Code
   and the ACP engines set none (`codex.ts:488`, `pi-mcp-extension.ts:84`).
4. On a timeout, the chat client now sends `notifications/cancelled`
   before it stops the server (changed in v0.1.187, change 19). Before, it
   sent the cancel only on Stop (`chat-mcp-tools.ts:275-280`; at
   `238f2c67e` `:287-294`). It never sends one for `initialize` (`:288-289`
   at `238f2c67e`). It kills the process tree of the server: TERM, then
   KILL after 5 s, 15 s on Windows (`:203-222`, `:287-289`; `:206-229` at
   `238f2c67e`). Nothing waits for the server to read the cancel before
   the kill (derived, not run). For a URL server, this kills the local
   proxy after it got the cancel.
5. The bot sees `ok: false` with "MCP request timed out; execution outcome
   may be uncertain That was the MCP server "X". It is stopped for the rest
   of this turn; your other tools still work." (`:85`, `:893`; `:921` at
   `238f2c67e`). Since v0.1.193 a tool that the server marks
   `readOnlyHint: true` does not stop a server that is not required. The
   bot gets a text that tells it to check the state first (change 40;
   `server/drivers/chat-mcp-tools.ts:926-929` at `eb9059671`).
6. A timeout on a required server (`agents`) ends the whole turn
   (`:884-887`; `:912-915` at `238f2c67e`). `mcp_server` is on that server, so a slow `mcp_server` call
   in the chat driver ends the turn.
7. A bot can change the setting with the `app_settings` tool. It is a
   writable setting of tier "safe" (`server/app-settings/registry.ts:234-238`).
8. The UI help says "Applies to every tool a bot uses from your MCP servers."
   (`en.json:2045`). That is false for CLI engines.

### 3.11 Import from other tools, and the person's own engine config

**First-run import** (`server/setup-import.ts`):

1. It reads exactly 7 files: `~/.claude.json` (only its top-level
   `mcpServers`, at most 256 MiB), the Claude Desktop config,
   `~/.cursor/mcp.json`, `$CODEX_HOME/config.toml`, `~/.gemini/settings.json`,
   `$HERMES_HOME/config.yaml` and `openclaw.json`. Each other file is at most
   1 MiB (`:98-141`).
2. Each entry becomes a paste entry and goes through the registry parser. One
   bad entry or file drops only itself (`:604-664`).
3. Each server is sorted as present, conflict, policy or fresh (`:668-698`).
4. The import saves each server **off** (`:715`).
5. Literal env and header values (for example `GITHUB_TOKEN`) are copied in
   clear text into `config.json`, not into the Vault (`:605`, `:615-619`).
6. Only the desktop app's own server and the owner's loopback can call the
   route (`server/routes/setup-import.ts:12-15`).
7. The import saves the in-memory map over the stored one, so a hand edit
   made since the start is lost (`:708`, `:715`).

**Three ways that the person's own config reaches bots:**

1. The import copies entries (off) into `config.json`.
2. The switch "Also use my Claude Code MCP servers" is
   `features.claudeUserMcp`, off unless true. It removes
   `--strict-mcp-config`. Then the CLI loads the person's own servers and
   connectors for each Claude bot
   (`server/config.ts:213`, `server/drivers/claude.ts:1006-1008`).
3. **Codex runs the person's `config.toml` servers** on each turn with no
   tool scope, except in a company Codex home, which "never comes here"
   (`server/drivers/codex-shared-home.ts:5`). There is no setting to stop
   it. The shared Codex home links
   the person's whole Codex home: `config.toml`, skills, plugins and
   `.credentials.json` (`server/drivers/codex-shared-home.ts:1-5`, `:84-118`,
   `server/drivers/codex.ts:441-443`). The UI calls this "by design"
   (`en.json:6221`). Since v0.1.190, when the login cannot be linked
   (Windows with no Developer Mode), the turn runs in the person's own Codex
   home (`server/drivers/codex-shared-home.ts:155-160` at `54a74441f`,
   change 31; changed in v0.1.190).

The first read missed a probable fourth way. **Hermes runs the servers of
its own `config.yaml`** (code comment,
`server/drivers/acp/hermes-mcp-trust.ts:3-6`). The driver uses
`HERMES_HOME`, or else `~/.hermes` of the person
(`server/drivers/acp/hermes.ts:76-78`, `server/env-path.ts:217-219`). This
code is the same at `96ff84455`. Since v0.1.182 an "Always allow" on such a
server is saved, and an edit of the server keeps it (change 16, section
3.6). Hermes's own code was not read.

After v0.1.198 there is a probable fifth way: MiniMax Code loads the
servers of its own user `mcp.json` and of the project's `.mcp.json`. The
reference refuses a tool selection for it (change 55).

## 4. The data

### 4.1 `config.json` → `mcpServers`

A map from name to entry. The schema accepts the map loosely, "one bad server
entry is skipped later" (`server/config.ts:399-400`). The general config
PATCH cannot write it (`:413`).

| Field | Kind | Rules |
|---|---|---|
| `command`, `args`, `env` | command server | command 1-1,024. At most 64 args of 4,096. At most 64 env entries of 16,384. No `OMB_*`, no `OGB_*`. `ELECTRON_RUN_AS_NODE` only as `1` (`server/mcp-registry.ts:142-169`, `:226-228`) |
| `type`, `url`, `headers` | URL server | `type` `http` (default) or `sse`. URL 1-2,048, http or https, no user or password. A query string is allowed. At most 32 headers, value 16,384 on one line (`:199`, `:204-214`, `:258-259`) |
| `oauth` | URL server | `clientId` 1-512, `clientSecret` 1-4,096, at most 32 scopes of 256, `redirectUri` https at `/mcp-oauth/callback` (`:243-253`, `:43-54`). Since v0.1.190 (changes 24 and 25): `clientId` is optional. With no client ID the block holds only `scopes` (at least one), and a secret or a `redirectUri` is refused. An empty `redirectUri` asks for the loopback address again (`:44-58`, `:255-261`, `:285-322` at `54a74441f`; changed in v0.1.190). Since v0.1.193 `redirectUri` can also be `http://127.0.0.1` or `http://localhost` with a port from 1024 to 65,535, at the same path (change 37; `:44-61` at `eb9059671`) |
| `enabled` | both | absent in a stored entry means on. Absent in a new entry means off (`:413-416`) |
| `resultBudget` | both | 0 to 2,000,000 characters. 0 never trims. Absent means 8,000 (`:23`, `:146`) |
| `runsOn` | both | `{environmentId, label}`: the server runs on a lent computer (seam) |
| `bot` | both | the owner bot id |
| `apps` | both | stored only as `false` (seam: chat apps) |

- The name is `^[a-z][a-z0-9_-]{0,31}$` (`:152`). Twelve names are reserved,
  for example `agents`, `computer`, `data`, `email` and two names with the
  product prefix (`shared/mcp-name.ts:2-15`).
- Values are in clear text in `config.json` (0600) and in its 10 dated
  backups, or are `vault:<id>` pointers (`server/mcp-registry.ts:18-20`,
  `server/config-backup.ts:13-16`).
- The listing of the API has key names only (`envKeys`, `headerKeys`,
  `clientSecretConfigured`). It returns `url` and `args` in full
  (`server/mcp-registry.ts:496-526`).
- The phone listing of a bot is built field by field: `name`, `enabled`,
  `on`, `offFor` (`server/routes/mcp-servers.ts:18-27`).

### 4.2 The bot row in `<data>/bots.json`

- `mcpServers?: string[] | null`: at most 20 names (changed in v0.1.195: at
  most 100, change 44)
  (`server/routes/bot-patch.ts:352-374`).
- `toolScope?: { allow?: string[]; deny?: string[] }`
  (`packages/phone-protocol/src/tool-scope.ts:4-11`).

### 4.3 `<data>/mcp-oauth.json`

Kept apart from `config.json` "so a pasted or exported config never carries
a token" (`server/mcp-oauth-store.ts:1`). Written atomically with mode 0600
(`:118`). The folder gets no mode. On Windows the file has no owner-only mode
(`server/mcp-oauth-store.test.ts:22-23`). No format marker and no encryption.
Left out of workspace backups (`server/workspace-backup-policy.ts:40`).

```json
{
  "servers": {
    "<name>": {
      "url": "https://…",
      "state": "signed-in | needs-sign-in",
      "issuer": "…", "clientId": "…",
      "clientSecret": "only a secret issued at registration (asked for since v0.1.187)",
      "tokenAuth": "client_secret_post | client_secret_basic",
      "redirectUri": "…", "tokenEndpoint": "…", "revocationEndpoint": "…",
      "tokens": { "access": "…", "refresh": "…", "expiresAt": 0, "scope": "…" }
    }
  },
  "spentRefresh": { "<name>": "<refresh token already sent>" }
}
```

(`server/mcp-oauth-store.ts:8-35`.) `get` returns a record only for the same
URL (`:58-61`). **A corrupt file reads as empty, and the next `put` writes
over it with the new record only** (`:63-66`, `:107-114`, test `:40-47`).
The store reads the file on each call and has no lock (`:106`).

### 4.4 Other files

| File | Content | Reference |
|---|---|---|
| `<data>/mcp-health.json` | start-check state of command servers, 0600. Since v0.1.186 a record can also hold `timeout: true` and `timeouts` (the count of timeouts in a row) | `server/mcp-health.ts:37-43` (`:25`, `:44-50` at `e1cc6a290`) |
| `<data>/tool-list-records/<40 hex>.json` | since v0.1.184: the full tool list (names, descriptions, schemas) of one server for one bot, written by the relay on the native Antigravity CLI. 0600 in a 0700 folder, at most 2 MiB. A search of `server/` found no code that removes it when the server goes | `server/drivers/session-tool-budget.ts:38-40`, `:70`; `server/tool-list-share.ts:13`, `:35-46` |
| `<data>/mcp-url-checks.json` | the `told` set of the URL check. The `off` map is in memory only | `server/host/mcp-url-checks.ts:100-114` |
| `<data>/mcp-bot-servers.json` | `{claimedAt}`, the one-time claim marker, 0600 | `server/host/mcp-servers-host.ts:53`, `:249` |
| `<tmp>/omb-mcp-*/mcp.json` | config of one turn of Claude Code, 0600, with Bearer tokens | `server/drivers/claude.ts:1103-1107` |
| `config.json.unreadable-<12 hex>` | a copy of an invalid `config.json`, at most 5, 0600 | `server/unreadable-aside.ts:7-21` |

### 4.5 Wire types

- `McpChangeRequest` (`packages/phone-protocol/src/mcp-request.ts:4-18`):
  `requestId`, `botId`, `threadId`, `action: "enable" | "update" | "remove"`,
  `name`, `targetHash`, `result?: {state, text}`, `resumed?`. Display data
  only. The fields and `secretRef` values of an update stay in server memory.
- `McpSignInStatus` (`server/mcp-oauth.ts:14-21`): `phase` (`waiting`,
  `succeeded`, `failed`, `cancelled`, `expired`), `flowId`,
  `authorizationUrl`, `expiresAt`, `message?`, `pasteBack?`.
- `ProbeResult` (`src/components/McpServersPanel.tsx:39-50`): `ok`, `tools?`,
  `total?`, `error?`, `auth?: "required"`, `reason?`, `status?`.
- `SendTurnInput.mcpCallTimeoutMs?` (`server/contracts.ts:234-235`).

## 5. The UI

### 5.1 Where it is

- "Connections Center" is only a plan name. The plan asked for two tabs,
  "Apps" and "MCP servers" (`docs/superpowers/plans/2026-08-31-03-mcp-registry.md:216-228`).
  The tabs are gone. A test checks that there is no `role="tab"`
  (`src/components/PluginsPanel.navigation.test.ts:499-511`).
- "MCP servers" is now a filter pill in the Apps pop-up
  (`PluginsPanel.tsx:592-601`). The bot Access page, a chat app strip and the
  deep link `/?connect=mcp[:name]` open it too (`src/lib/connect-link.ts:3-17`).

### 5.2 The "Your MCP servers" panel (`McpServersPanel.tsx`)

- Header "Your MCP servers", a refresh button and "Add server" (`:647-673`).
  "Add server" is off when a policy forbids custom servers.
- States:
  - loading: "Loading MCP servers…" (`:699-700`).
  - empty: "No custom MCP servers yet" (`:701-706`).
  - testing: "Off until it passes a test: testing it now." (`:782-786`).
  - signing in: a status line and Cancel (`:520-545`).
  - sign-in needed: an amber box and a "Needs sign-in" badge (`:788-789`, `:725`).
  - failure: "Couldn't connect. {reason}", "Saved, but off: the test failed.
    {reason} …" or "Couldn't connect, so it stays off. {reason}", with "Fix
    the keys" or "Try again" (`:787-799`).
- A row shows the URL or the command line in full (`:733`). Secrets show as
  names only: "Headers saved: {keys}", "Secrets saved: {keys}", "Sign-in app:
  {clientId} · secret saved" (`:734-737`). Since v0.1.190 the "Sign-in app"
  line shows only when a client ID is saved (`:737` at `54a74441f`, change
  24).
- One `busy` flag for the whole panel, so each running step disables each
  row (`:123`). Only one sign-in at a time (`:127`).
- Remove uses `window.confirm` (`:487`). `DESIGN.md:288` says that
  confirmations use `ConfirmDialog`.
- The editor (`McpServerEditor.tsx`): "Connect to a URL" or "Run a command".
  Each value field is `type="password"`. A saved value shows as an empty field
  marked "saved" (`src/components/mcp-draft.ts:42-49`).
- Since v0.1.190 (change 25), in Advanced mode only, the "Sign-in app ·
  optional" part of the editor has a Copy button for the return address and
  a field "Redirect URI · optional"
  (`src/components/McpServerEditor.tsx:168-175`, `:200-205` at
  `54a74441f`). Scopes typed with no client ID are now saved; a secret or a
  return address typed with no client ID is dropped with no message
  (`src/components/mcp-draft.ts:169`, change 24).
- The paste (`src/lib/mcp-paste.ts`) accepts curly quotes, line continuations
  of bash, PowerShell and cmd, shell prompts and comments. A variable or a
  placeholder (`$KEY`, `YOUR_API_KEY`) becomes a field to fill. A
  `docker run -e KEY=value` value moves into the write-only env
  (`:222-245`). One bad line fails the whole paste
  (`src/lib/mcp-paste.test.ts:81`). It does not read TOML or YAML.
- Sign-in from another computer: a field "Redirect URL" and a button
  "Complete sign-in". It shows at once when `pasteBack` is set, else under
  "Signing in from another computer?" (`:520-545`).
- Eight hosted app cards (for example Whop, Vapi, Telnyx) are recognised by
  their exact address (`src/lib/hosted-mcp-apps.ts:117-128`). Seam: connected
  apps. Since v0.1.190 there are nine: the new row is "Composio Connect"
  (`:107-116`; the recognition is `:127-138` at `54a74441f`, change 30;
  changed in v0.1.190).

### 5.3 The Access settings of a bot

- The "MCP servers" card (`AccessSection.tsx:131-205`): a switch "Let this
  bot use {name}" for each server. A server that is off globally shows
  "Switched off in Apps → MCP servers. …" with a disabled switch. "Use every
  enabled server" sends `mcpServers: null`. A tool-count line "Its last turn
  listed {listed} of the {limit} tools its AI takes at once."
- The "Tool selection" card (`ToolSelectionCard.tsx`): "All current tools" or
  "Custom selection", "Allow (one per line)", "Exclude (one per line)". It
  saves directly, not optimistically (`:13`, `:41`). The warning for an
  unsupported engine comes from `TOOL_SCOPE_SUPPORT[engineKind]` (`:32-35`).
  The UI warns but does not block. The turn refuses later
  (`scripts/testing/tool-selection-ui.e2e.test.ts:73-78`).

### 5.4 Cards in the chat

- Change cards: "Turn on {name}?", "Change", "Remove", always with "Cancel"
  as the second option (`server/host/mcp-requests.ts:20-25`, `:80`).
- The Sign in card reuses the connector card of connected apps
  (`server/host/mcp-sign-in-cards.ts:1-2`).

### 5.5 "Tool time limit"

A number field with "minutes" in the settings (`McpCallTimeoutSettings.tsx`).
It saves on blur with `PUT /api/config {mcp: {callTimeoutMinutes}}`. The
range error is "Enter a whole number from 1 to 60."

## 6. The tests

| Test file | What it guarantees |
|---|---|
| `server/mcp-registry.test.ts` | a new server is off, a stored one is on. Listings hold names, never values. `true` keeps a value. Import drops `enabled` and is all or none. Limits 20 and 100 (changed in v0.1.195: the limit 20 is gone, and an import takes up to 100) |
| `server/routes/mcp-servers.test.ts` | the phone listing has only four fields. A personal header value is refused. The broker test path |
| `server/host/mcp-config.test.ts` | one busy flag, at most 2 tests, policy 403, sign-in kept for the same URL |
| `server/host/mcp-servers-host.test.ts` | boxed claim, restart env, 405 left out once, Vault keys only in memory, "Always allow" keys with no secret |
| `server/mcp-probe.test.ts` | the 8 s and 30 s limits at their exact edges (`:116-129`, `:509-523`) |
| `server/host/mcp-url-checks.test.ts` | no redirect, told once, a timeout does not prove anything |
| `server/mcp-oauth.test.ts` | full sign-in, wrong state, expiry, 13 bad pastes that do not use up the flow, owner isolation, a fresh client each time |
| `server/mcp-oauth-discovery.test.ts` | the SSRF guard, the 64 KB cap, S256 required |
| `server/mcp-oauth-refresh-races.test.ts` | a late reply after a new sign-in, a spent token never sent twice, also after a restart |
| `server/mcp-sign-in-card.test.ts`, `.e2e.test.ts` | the URL never in the transcript, card replace, permissions |
| `server/mcp-remote-proxy.test.ts` | no token in argv, scope refusal, cancel upstream, fixed HTTP error texts, redaction, directory mode |
| `server/mcp-strict-handshake.test.ts` | no engine handshake field reaches the server. The 2-minute cap |
| `server/mcp-gate.test.ts`, `mcp-gate-lifetime.test.ts` | filter, refuse, fail closed, stop the process tree |
| `shared/tool-scope.test.ts` | 24 malformed scopes grant nothing. Deny wins |
| `server/tool-scope.e2e.test.ts`, `server/mcp-selection.e2e.test.ts` | the scope and the server list reach the engine config. Import stays off. A client session gets 403 |
| `server/drivers/tool-scope-coverage.test.ts` | each driver kind has a row in the support table |
| `server/host/mcp-requests.test.ts`, `server/mcp-cards.e2e.test.ts` | owner review, supersede, Stop closes, a restart expires a Change card |
| `src/components/McpServersPanel.*.test.ts` | add, sign-in, hosted cards, live refresh, the switch settle time |
| `server/drivers/chat-mcp-tools.test.ts:1367-1378` | the configured timeout replaces the default |

Not covered by a test:

- a corrupt `mcp-oauth.json` with other records (only an empty case).
- the timeout of a required server in the chat driver.
- the stale link of the Sign in card.
- a sign-in that finishes after Stop.
- the `OMB_TOOL_LIMIT` cut in the gate (`agent-tools.md:1266-1267`).

## 7. Ours compared

Our crates are skeletons now (`crates/bot-protocol/src` has `message.rs`,
`event.rs` and `ids.rs`). D12 in [`../../decisions.md`](../../decisions.md)
chooses custom MCP servers and Composio, with a proxy of ours that filters
the tool list and checks each call. The rows below are where each part goes.
They are proposals until the author decides.

| Reference | Ours |
|---|---|
| `server/mcp-registry.ts`, `shared/mcp-name.ts` (types, limits, parse) | `bot-protocol::mcp` (the spec types and the name rule, no I/O) |
| `server/host/mcp-config.ts`, the `mcpServers` part of `server/config.ts` | `bot-core::mcp_registry` (the stored list, written with its event in one transaction) |
| `server/vault/mcp-keys.ts` | `bot-core::secrets` (the rule of write-only secrets) |
| `packages/phone-protocol/src/tool-scope.ts`, `server/routes/bot-patch.ts` | `bot-protocol::tool_scope` (pure parse and match), grants in the bot row of `bot-core` |
| `server/mcp-gate.ts`, `server/mcp-gate-config.ts` | `bot-engine::mcp::gate` |
| `server/mcp-remote-proxy.ts`, `server/mcp-http.ts` | `bot-engine::mcp::remote` (`rmcp` or the line codec with `reqwest`, `docs/comparison.md:138-139`) |
| `server/mcp-probe.ts`, `server/mcp-health.ts`, `server/host/mcp-url-checks.ts` | `bot-engine::mcp::probe` |
| `server/mcp-oauth*.ts` | `bot-engine::mcp::oauth` |
| `server/routes/internal-mcp.ts`, `server/host/mcp-requests.ts` | the `mcp_server` tool of step 12 in `bot-engine`, cards in `bot-core` |
| `src/components/McpServersPanel.tsx`, `AccessSection.tsx`, `ToolSelectionCard.tsx` | `crates/bot-desktop/ui` |
| The wiring in `server/index.ts:1354` | `bot-cli` (the composition root) |

**Where our documents say something else:**

| Our document | It says | The reference project |
|---|---|---|
| `docs/decisions.md` D12 references | `server/connector-proxy.ts` is the proxy that filters the tool list and checks each call | `server/connector-proxy.ts` is the Composio connector: "Connection requests become … chat cards" (`:1-2`). For custom servers, the gate (`server/mcp-gate.ts`) filters and checks, and the remote proxy (`server/mcp-remote-proxy.ts`) talks to a URL server |
| `docs/decisions.md` D12 | "a proxy of ours stands between the engine and the tool server" | Not always. Claude Code connects to a URL server itself unless a gate is necessary, and keeps its own tool search (`server/drivers/claude.ts:1064-1068`, `:999-1003` at `e1cc6a290`; `server/mcp-gate-config.ts:47`). A command server has no gate when it has no scope, no budget, no MCP apps mount and no schema profile (`:190`, `server/drivers/turn-mcp.ts:47-50`). The first read named only the scope and the budget. Since v0.1.182 Gemini CLI and Antigravity have a schema profile, so on these engines each command server has a gate |
| `docs/comparison.md:139` | the Streamable HTTP relay has a 20 MB limit | 20 MB is the limit of the Composio connector (`server/connector-proxy.ts:37`, `:38` at `e1cc6a290`, `:40` at `3597bf62b6`, see "Changes up to `3597bf62b6`", change 58). The client of custom servers has 32 MiB (`server/mcp-http.ts:37-38`) |
| `docs/comparison.md:138` | the connector proxy filters the tool list to the grants of the bot | True for Composio (`server/connector-proxy.ts:6-12`, `:5-11` at `e1cc6a290`). For custom servers the grant is the bot's `mcpServers` list plus `toolScope`, and the gate enforces the scope (section 3.6) |

Points where our rules already differ:

- **Capability flags, not names** (`AGENTS.md`). The reference project gates the
  server list by a flag (`customMcp`). But it gates the scope support, the
  schema profile and the Codex start wait by the driver kind or the version
  (`shared/tool-scope-support.ts:4-9`, `server/drivers/turn-mcp.ts:115`,
  `codex-mcp-startup.ts:8-12`). The range adds more of these: the `gemini`
  schema profile (`server/tool-schema-profile.ts:55`), the engines that
  have their own MCP config (`server/provider-tool-allow.ts:13`), and the
  session budget, which is chosen by the agent name that `initialize`
  returns (`server/drivers/antigravity-acp.ts:786-797`). "Reads text only"
  is learned from the text of one refusal, in the ACP driver only
  (`server/drivers/engine-errors.ts:40`, `server/mcp-text-only.ts:41-56`).
- **Typed refusals** (`AGENTS.md`). `perTurnCustomMcp` throws an untyped
  `Error` into the turn (`server/mcp-registry.ts:171-185`).
- **One transaction for each state change** (`AGENTS.md`). The add, replace
  and remove flows of the reference project are not one transaction (section 3.2).
- **Text of a delegated turn from stored data** (`AGENTS.md`). The reference project
  does this for change cards and sign-in cards
  (`server/host/mcp-requests.ts:27-37`, `server/host/mcp-sign-in-cards.ts:79-84`).
  Since v0.1.186 the failure text of a sign-in card comes from the stored
  card row too (`server/host/mcp-sign-in-cards.ts:296` at `e1cc6a290`).

- **The limit of servers (v0.1.195).** The reference keeps one constant,
  100 servers in all, and each check reads it
  (`server/mcp-registry.ts:117`). Our registry in `bot-core` can keep one
  constant in `bot-protocol` in the same way. The chat driver of the
  reference throws an untyped `Error` above the limit
  (`server/drivers/chat-mcp-tools.ts:556`). Our runtime gives a typed
  refusal there (`AGENTS.md`).
- **The launch of a CLI engine (v0.1.195).** The reference moves the
  servers of a Codex bot out of the command line, because Windows limits
  its length (`server/drivers/codex-mcp-mount.ts:11-15`). Our driver
  contract can pass the server list through a config channel for each
  engine that has one, as a capability flag of the driver.

## 8. Where we can be better

1. **Never write over the token store after a failed read.** The reference project
   reads a corrupt `mcp-oauth.json` as empty and the next sign-in deletes the
   other records (`server/mcp-oauth-store.ts:107-114`, `:63-66`). Reason: this
   is the problem "a file written over after a failed read". Our `save` takes
   a value that only a successful `load` can make (changelog section 7).
2. **Encrypt the tokens and the server secrets, or keep them in the system
   keychain.** The reference project keeps OAuth tokens and the spent refresh token
   in clear text. It also keeps the header and env values in clear text, in
   `config.json` and in 10 backups (0600, no mode on Windows)
   (`server/mcp-oauth-store.ts:118`, `server/config-backup.ts:13-16`).
   Reason: "a secret in the wrong place". A bot shell runs as the same user.
3. **Refuse a literal secret from a bot.** `redeem` keeps literal strings, so
   a key that a bot types in the chat is saved in `config.json`
   (`server/secret-vault.ts:165-175`). Reason: only the tool description
   protects it now. Our typed key value can make a literal in a secret field a
   compile-time or parse-time error.
4. **Hide a secret in a URL query or an argument.** The listing returns
   `url` and `args` in full, and a query string is allowed
   (`server/mcp-registry.ts:204-214`, `:499`, `:519`; `:209-219`, `:507`,
   `:527` at `e1cc6a290`). The route's own comment
   says these can hold secrets (`server/routes/mcp-servers.ts:18-19`). Reason:
   "a secret in the wrong place". The bot view already masks them
   (`server/mcp-bot-rules.ts:111-128`). Use one mask for each view.
5. **Apply the MCP call timeout to each engine, or label it.** Only the chat
   driver applies the setting (`server/drivers/openai-chat.ts:614`, `:613` at
   `e1cc6a290`). The UI
   says that it applies to each tool (`en.json:2045`). Reason: "a wait that
   does not end". A driver capability can say whether the engine takes a
   deadline for each server (Codex `tool_timeout_sec`).
6. **One deadline for each remote call.** The proxy gives `tools/call` no
   deadline outside directory mode (`server/mcp-remote-proxy.ts:339`,
   `:342` at `e1cc6a290`; still true). The
   old SSE stream has no idle limit (`server/mcp-http.ts:370`). An OAuth
   start can take about 50 s (`server/mcp-oauth.ts:572`). `keys.warm` and the
   DNS lookup of `publicMcpUrl` have no limit
   (`server/host/mcp-servers-host.ts:127`, `server/mcp-public-url.ts:13`).
   Reason: "a wait that does not end".
7. **Send `notifications/cancelled` on a timeout too.** The chat client sends
   it only on Stop, then kills the process (`chat-mcp-tools.ts:275-289`).
   Reason: a remote server keeps the work running after its proxy dies.
   After v0.1.186 the reference does this: a timeout and a close send the
   cancel, never for `initialize` (`chat-mcp-tools.ts:287-294`, `:206-213`
   at `238f2c67e`, changes 19 and 20; changed in v0.1.187). The open part:
   the kill follows the cancel at once (derived, not run).
8. **One rule for a dead server on each engine.** v0.1.153 ("A turn carries
   on when one optional MCP server dies") is in the chat driver. Only Claude Code
   reports which server failed (`server/drivers/claude.ts:1439`,
   `:1375-1376` at `e1cc6a290`). After the tag v0.1.186, Claude Code also
   closes such a session after the turn, so the next turn connects the
   server again (change 5). Codex already refused to keep such a session
   (`codex.ts:679`, `:910` at `e1cc6a290`). Codex holds its launch slot for
   30 s (`codex.ts:549-551`). A URL server behind the proxy is kept after a
   timeout and fails again on each call. Reason: "one slow part blocks the
   others".
9. **Keep the "off" state of the URL check on disk.** The `off` map is in
   memory, so after a restart a 405 server is mounted until the check
   finishes (`server/host/mcp-url-checks.ts:100`). The 2-slot start queue is
   shared by all bots and one slot can be held 120 s (`server/mcp-health.ts:15`,
   `:21` at `e1cc6a290`). Since v0.1.186 a timed-out check is repeated
   after 1 minute, up to 3 times in a row (change 1). So a package-runner
   server that hangs can hold a slot for 120 s three times before it is
   off, and it stays in turns during that time (derived, not run). Reason:
   v0.1.178 "named once, instead of slowing every turn".
10. **Do not run the person's own Codex servers by default.** Outside a
    company Codex home, Codex runs the person's `config.toml` servers on each
    unscoped turn, with no setting (`server/drivers/codex.ts:441-443`,
    `server/drivers/codex-shared-home.ts:5`). Reason: "the person's own engine
    config reaches the bots". Our P-rule in changelog section 7 starts each
    engine from a list of allowed items. Since v0.1.190 a turn whose login
    cannot be linked runs wholly in the person's Codex home (change 31).
11. **An address check for each remote request.** The proxy has no filter of
    private addresses and follows redirects (`server/mcp-http.ts:66-69`,
    `:312`). Discovery has one (`server/mcp-oauth-discovery.ts:45-74`, `:47-76` at
    `e1cc6a290`) and the
    URL check refuses redirects. Reason: a header can go to a new address.
    Since v0.1.190 the reference keeps the SSE `endpoint` on the origin of
    the server (change 23). The redirects of a POST and the private
    addresses are still open at `54a74441f`.
12. **Scope support as a driver capability.** The reference project keys it by driver
    kind (`shared/tool-scope-support.ts:4-9`). Reason: `AGENTS.md` gates
    engine behaviour by capability flags.
13. **A transaction for add, replace and remove.** Vault grants and the
    config save are separate steps (section 3.2). Reason: a refused save
    leaves a grant, and a throw in `remove` leaves a sign-in.
14. **Bound the self-grant path.** Below Full access, a bot can add a public
    https server, turn it on and put it on its own list with no card
    (`server/routes/internal-mcp.ts:235-248`). Reason: "an access right in the
    wrong place". The spec said that such an add is saved off
    (`docs/superpowers/specs/2026-11-01-mcp-in-chat-design.md:91`).
15. **Close the loopback owner gap.** Outside the packaged desktop, any
    loopback caller with an `Origin` header can widen a bot's grants
    (`server/routes/bot-patch.ts:619-620`, `:636`; `:637-638`, `:654` at
    `e1cc6a290`). Reason: an access right
    that a bot shell can reach. D10 makes us a desktop app, so a per-process
    token is possible.
16. **Cancel the sign-in flow on Stop, and do not reuse a dead link.**
    Section 3.8. Reason: a sign-in that finishes after Stop stores a token
    that the person did not expect.
17. **Test before a switch turns a server on.** Section 3.1. Reason: the
    UI text promises it.
18. **One import path.** The window adds pasted servers one by one, and the
    all-or-none route is unused (`McpServersPanel.tsx:246-262`). Reason: a
    paste can leave half of its servers.

**Problems of changelog section 5 that the reference project has here:**

| Problem | Here | Where |
|---|---|---|
| One slow or stuck part blocks the others | yes, partly fixed | v0.1.153 only in the chat driver. v0.1.178 with an in-memory `off` map. Codex start wait holds the launch slot (items 8, 9). **Repaired in the range:** "One saved key with a stray character can no longer take a Cloud down." (v0.1.184, change 15: the start check of URL servers crashed the server again at each start). "A server whose start check only timed out stays on, unless that happens three times in a row." (v0.1.186, change 1: one slow check no longer took a working server out of turns for 30 minutes). After the tag: a Claude Code session whose server did not connect is closed, so the server comes back on the next turn (change 5, no release yet) |
| A turn or a wait that does not end | yes | the call timeout on one driver only. No `tools/call` deadline in the proxy. No SSE idle limit (items 5, 6). **Repaired in the range:** "Servers that can't sign in apps say why on the Sign in card." (v0.1.186, `announcements/releases.json:63`, changes 7 and 8: before, the bot waited until the person pressed "Not now"). A frame with U+2028 or U+2029 no longer loses its request, so the engine does not wait for its own timeout (v0.1.182, change 11, no line in the release note). After v0.1.186: a timed-out call of the chat driver sends a cancel, so a remote server can stop the work (change 19, no release yet; changed in v0.1.187) |
| The size of the tool list of one turn | yes, partly fixed (was "handled elsewhere") | the grant filters by name and does not cap. The cap is `OMB_TOOL_LIMIT` (`server/mcp-gate.ts:49`, `:410-412`; `:51`, `:417-419` at `e1cc6a290`). The probe caps at 100. **Repaired in the range:** "Gemini:" "the bot's tools fit the CLI's tool budget." (v0.1.182, change 13). Antigravity CLI: "connected apps no longer lose tools", and "Every tool's description is now shortened as needed so they all fit." (v0.1.184, change 14). **Still open:** the per-tool fit of change 13 leaves out a tool that is over 2,000 bytes at its shortest, with only a stderr line (`server/mcp-tool-schema.ts:116-120`). **Repaired in v0.1.190:** "**Gemini and Antigravity** keep MCP tools with unusual schemas" (change 27), and the Local VM and VPS bridges fit the session budget (change 28). **Still open at `54a74441f`:** a schema with a cyclic or a remote `$ref` is sent with its refs, and the engine drops the tool with no word (`server/tool-schema-profile.ts:352`) |
| A secret or an access right in the wrong place | yes | clear-text tokens and values, the URL listing, literal secrets from a bot, the self-grant path, the loopback owner gap (items 2, 3, 4, 14, 15). **New in the range:** a page call runs a tool that the server marks `readOnlyHint: true` with no approval (change 17). A Hermes grant stays after an edit of its server (change 16). Tool lists of each bot stay on disk after the server goes (change 14). **Repaired in v0.1.190:** "legacy SSE servers can't redirect requests to another address" (change 23), and "sign-in uses the scopes you typed" (change 24). **New in v0.1.190:** the return address of a sign-in app accepts any https host (change 25) |
| The person's own engine config reaches the bots | yes | the Codex home, the Claude switch, the import of clear-text secrets (item 10). Probably also the Hermes home, which the first read missed (section 3.11) |
| (none of section 5) | repaired | text-only models: "an image in the conversation no longer makes every later message fail." (v0.1.186, change 12). The fix is learned from one refusal text and kept in memory only. An ungated command server does not strip images (derived, section 3.6) |
| A file written over after a failed read | yes | `mcp-oauth.json` (item 1). `config.json` refuses invalid JSON, but a schema-invalid file loads as `{}` and the next add keeps only the new server (derived, section 9). (Changed after v0.1.198: a schema-invalid file keeps its valid values, `mcpServers` included, and loads as `{}` only when that recovery fails. See "Small changes" of the section "Changes up to `741b0e8684` (after v0.1.198)") |
| The tool connection of an engine (section 6) | reason found | the exception is Claude Code because its client sends only spec fields (`server/drivers/claude.ts:1065-1068`) |


From the update to `26a102f16` (v0.1.195):

- The chat driver fails the whole turn above 100 configured servers, and
  the registry limit does not count team connections or lent mounts
  (change 45, derived). One count in the runtime, with a typed refusal
  that names the servers left out, avoids a turn that fails late.
- Codex still puts each server of a turn with a tool selection on the
  command line (change 46). The same Windows limit can come again for
  such a turn ("Process control on Windows").
- Eight slow package runners hold all start slots of the chat driver
  (change 45, derived). This is a new case of "One slow or stuck part
  blocks all the others".
- The record files in `<data>/tool-list-records/` now decide which
  servers of a Codex turn search from the start (change 47). They are
  still never removed.

## 9. Not verified

- The admin scope that guards `/api/mcp/servers*`. The route file does no
  scope check. (Since v0.1.199, on a packaged desktop, a loopback
  `GET /api/mcp/servers` with no session needs the desktop capability.
  See the section "Changes up to `551b3a887f` (v0.1.199 and after)", change 57. The scope of a session is still not verified.)
- The path "a schema-invalid `config.json` loads as `{}`, and the next Add
  replaces the whole `mcpServers` map". It is derived from
  `server/config.ts:543-546`, `:698-713`, `:932-934` and
  `server/config-backup.ts:50-58`. It was not run. (Changed after
  v0.1.198, `ae6bcd3537`: the load now removes each invalid value and
  keeps the rest (`server/stored-config.ts:68-113`, `:130-144`). It gives
  `{}` only when that fails (`server/config.ts:664-679`). The map
  `mcpServers` is loose (`server/config.ts:375`), so one bad server entry
  does not remove it.)
- Whether a PUT may set `bot` or `apps` on purpose.
- What `keys.warm` does and whether it can block.
- Whether a bot can read the temporary `mcp.json` of Claude Code
  during a turn, or `mcp-oauth.json`. The shell runs as the same user
  (`security-model.md:535-536`), so this is likely.
- Whether two processes write `mcp-oauth.json` at the same time.
- Who posts the one notice after a refused refresh. The connection health
  gets `onRefresh` (`server/index.ts:1358`), not read.
- Whether a request log records the query of `/mcp-oauth/callback`.
- Whether the paste route checks the `Origin` header.
- What Codex keeps in `.credentials.json`.
- Whether Claude Code without `--strict-mcp-config` loads the
  per-project servers and the connectors of the person.
- Whether CLI engines check the catalog schema of `mcp_server` before they
  call. If not, a bot can set `resultBudget`, which the schema leaves out
  (`server/drivers/agents-catalog.ts:772-800`, `server/mcp-registry.ts:440`).
- Whether a bot's `app_settings` change of the call timeout shows a card.
- The 60 s default of Codex for `tool_timeout_sec` (only a comment,
  `server/drivers/agents-tool-limit.ts:1-3`).
- Whether `told` of the command check is cleared after a success. By the
  code it is not (`server/mcp-health.ts:81-82`).
- The release note of v0.1.178. The code comment of
  `server/host/mcp-url-checks.ts:1-9` matches the description in
  `changelog.md`.
- Whether the evidence images of the sign-in are older than the current
  paste box.

Not verified in the update to `e1cc6a290`:

- That a person's command server with no gate keeps its images for a
  text-only model. It is derived from `server/drivers/turn-mcp.ts:47-50`
  and `server/tool-schema-profile.ts:52-58`. It was not run.
- That a gate whose result trim throws sends the images unstripped
  (`server/mcp-gate.ts:432-435`). Derived, not tested.
- That `engineFailed` from Claude's `mcpFailed` adds timeouts faster than
  one a minute (`server/mcp-health.ts:160-163`, `server/index.ts:6378`).
  Not run.
- Which turn first leaves out a server after its third timeout. Derived
  from the background check at `server/mcp-health.ts:137`.
- Whether a pre-started (spare) Claude Code process can send `system/init`
  before a turn is attached. Then `failedCustomMcp` gets no server list,
  and no retire happens (`server/drivers/claude.ts:1375`).
- That no chat line tells the person about a failed command server on
  Claude Code. A grep of `mcpFailed` in `server/index.ts` found only
  `:6378`.
- That a server with no OAuth stays retryable with no end, and that a turn
  that parks late hears a translated failure text. Both are derived from
  `server/host/mcp-sign-in-cards.ts:177`, `:195-197`, `:296`.
- A card that failed with `no-registration`, after the person adds a
  client ID and taps "Try again": `resumed` is already true, so the bot
  may not hear the later success (`:206`). Read in code only.
- Whether Hermes mounts the servers of the person's own `config.yaml` on
  each bot turn. Only the commit message and a code comment say so.
- Whether a relay inside the bot box can write its tool-list record, and
  whether backups include `<data>/tool-list-records/`.
- How often the 2,000-byte fit leaves out a real tool on Gemini CLI or
  Antigravity.
- Changed in v0.1.196 (`d127b14d0d`): a list that cannot fit its share
  now removes its largest tools (`server/tool-list-budget.ts:9-11`,
  `:239-258` at `68e42e6e61`). The claim "no tool is removed" below is
  history. After v0.1.198 (`eff5af5beb`) the person's servers first move
  to a tool search, and a list leaves out tools only when the session
  still does not fit (change 53).
- The fit rules of `server/tool-list-budget.ts` ("no tool is removed",
  "calls are checked against the full schema") come from the commit
  message. At `54a74441f` the code comment says the same
  (`server/tool-list-budget.ts:8-9`). The engine itself can still drop
  tools past its budget.
- That the ACP engine of `server/drivers/acp/grok.ts` stops a server with
  its own `startup_timeout_sec` (code comment, `:582-583`, at `68e42e6e61`
  `:587-588`).
- A gap in our changelog: the row v0.1.186 of section 8 of
  `docs/research/changelog.md` does not have the release line "Servers
  that can't sign in apps say why on the Sign in card."
  (`announcements/releases.json:63`). This update does not change the
  changelog.

Not verified in the update to `238f2c67e`:

- That a server reads the cancel of a timed-out call before the kill of its
  process tree. The write and the kill follow one another with no wait
  (`server/drivers/chat-mcp-tools.ts:294`, `:313`). Derived, not run.
- That the remote proxy sends the cancel upstream before the chat client
  kills it (`server/mcp-remote-proxy.ts:327-330`, `server/mcp-http.ts:261-264`).
  Derived, not run.
- What a real server does with a registration that asks for
  `client_secret_basic` when its list has neither `none`, `client_secret_basic`
  nor `client_secret_post` (`server/mcp-oauth.ts:145-147`, `:153`). No test
  covers this.
- The four ways that the engines treat a person's server named `own_apps`
  (section "Changes up to `238f2c67e`"). They are derived from the code, and
  no test covers Claude Code, Codex or Pi.
- That the model picks a tool of the person's server more often when it comes
  first. Only the commit message of `eb4538713` says so.
- No release note covers the six commits yet, because v0.1.187 has no
  release.
- Whether `teamConnections.turnMcp` and `lentMcp.mounts` refuse a reserved
  name (`server/index.ts:7791-7792`). Only the path from `config.json` was
  checked.

Not verified in the update to `54a74441f`:

- Whether Node's `fetch` keeps the custom headers of a server on a redirect
  to another origin (`server/mcp-http.ts:312`). The redirect gap of change
  23 comes from the code, not from a run.
- That a package runner keeps 8 s on a local model and for a server in
  `waitFor` (change 26). Derived from `chat-mcp-tools.ts:808-829` and
  `openai-chat.ts:557`, not run.
- That a saved custom return address stays after a save in Simple mode.
  Derived from `src/components/mcp-draft.ts:95`, `:177`. No test covers it.
- That an inlined `$ref` schema now goes over 2,000 bytes more often than
  before (derived from `server/tool-schema-profile.ts:351`, `:359`).
- How a person's server answers an array whose invented item type is
  `string` (change 27).
- `64bdbcdf4` (before `fa1a92378`, in v0.1.190) was not read by this
  update. `server/index.ts` and `en.json` were not compared from
  `238f2c67e` to `fa1a92378`.
- The cited lines of `server/drivers/claude.ts`, `codex.ts` and
  `acp/core.ts` were not checked again after `7c2ed6857`, `02451863a` and
  the other commits of the range that change them.

From the update to `eb9059671` (v0.1.193):

- The commits from `54a74441f` to `b73c43d5e` were not read for this file.
- No test was run. Each "derived" line of the section "Changes up to
  `eb9059671`" comes from the code only: the 20 s that a background recheck
  holds a slot (change 33), the return address that moves to a new client
  ID through a bot update (change 36), the `localhost` address and the
  listener on `127.0.0.1` (change 37), and a protected name on a person's
  server (change 39).
- Whether Microsoft Entra ID still refuses the `resource` field. The source
  is the code comment of `server/mcp-oauth.ts:187`.
- The cited lines of the earlier sections in `server/mcp-registry.ts`,
  `server/mcp-oauth.ts`, `server/mcp-health.ts` and
  `server/drivers/chat-mcp-tools.ts` were not mapped to `eb9059671`.

From the update to `26a102f16` (v0.1.195):

- No test was run. These facts come from the code only: a turn over 100
  servers through team connections or lent mounts (change 45), the slots
  that eight slow starts hold (change 45), and a scoped Codex turn with
  about 40 web servers on Windows (change 46).
- Whether codex-cli versions before 0.172.0 merge the dotted
  `mcp_servers.*` keys of the thread config. The source is the code
  comment of `server/drivers/codex-mcp-mount.ts:11-14`.
- How the SDK coding engine starts the servers that it gets, and whether
  its SDK applies its own tool limit. This update read only
  `server/drivers/grok-build/agent-host.ts:60-160` and
  `server/drivers/grok-build/driver.ts:60-85`.
- The cited lines of the earlier sections in `server/drivers/claude.ts`,
  `server/drivers/codex.ts` and `server/drivers/acp/core.ts` were not
  mapped to `26a102f16`. v0.1.195 moves Claude bots to the Claude Agent
  SDK, and that change was not read for this file.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 checked the notes of batches 20,
21 and 22 that name this file against the code at `68e42e6e61`. Most notes
were already in this file. It also read the diff `26a102f16..68e42e6e61`
of each cited file of the section "Changes up to `26a102f16`". The report
is `.research/security-mcp.md` in the batch-23 worktree.

49. **The signed-in CLI engine is back** (`9364a21d41`, v0.1.196). The
    ACP engine of `server/drivers/acp/grok.ts` (667 lines) is again next
    to the SDK coding engine. Its driver kind is `grokAgent` (`:507`). The
    Cursor ACP engine stays retired. Change 48 is corrected in place.
    - With a tool selection, the engine checks its MCP catalog before the
      prompt. The servers that it may have are the built-ins of the turn
      and the person's servers (`:581-586`). A server outside the
      selection, a tool outside it, or a selected server that is not
      ready stops the turn (`:595-605`). The wait is
      `REMOTE_MCP_STARTUP_MS` (`:589`, `:608`). So change 3 is true again.
    - The support table has `grokAgent: "native-and-mcp"` again
      (`shared/tool-scope-support.ts:5`). The SDK coding engine stays
      `mcp`.
50. **A tool list can now omit tools** (`d127b14d0d`, v0.1.196). This
    is for the native Antigravity CLI, the only engine with a session tool
    budget.
    - A list that is still over its share at its shortest removes its
      largest tools, never one of `PROTECTED_TOOLS`, until it fits
      (`server/tool-list-budget.ts:9-11`, `:239-258`). The protected tools
      stay, also when they alone are over the share (`:236-238`).
    - A list removes tools only when the session is more than
      `TOOL_KEEP_HEADROOM` (2,000 bytes) over the budget
      (`server/tool-list-budget.ts:21-24`;
      `server/drivers/own-mcp-session-budget.ts:41-59`).
    - When the session cannot fit, the relayed servers yield first. These
      are the connected apps, the person's own servers and the computer
      bridges (`server/drivers/session-tool-budget.ts:24`). A server of the
      reference behind a tool-selection gate keeps its place (`:47-57`,
      `:90-93`). (Changed after v0.1.198: before a list leaves out tools,
      the person's servers move to a tool search, largest first. A server
      that searches lists three tools and does not yield. Change 53.)
    - The names of the tools that a list removes go only to the server
      log (`server/tool-list-budget.ts:260-264`;
      `server/tool-list-share.ts:57-58`). The bot and the person are not
      told.
    - So the claim "no tool is removed" of section 9 is history (marked in
      place). Plan P763.
    - Problem of changelog section 5: "The size of the tool list of one
      turn" comes again. A person's server is now one of the first to lose
      tools.
51. **A card value is held for one bot** (`6a5d8a1370`, v0.1.198). A value
    that a card saves as a secret reference is held for the mask only for
    the bot of the card (`server/secret-vault.ts:105-110`). Whether a value
    that is saved in the config of a shared MCP server then shows unmasked
    in the tool output of a second bot is not verified (see "Not verified
    in this update" below).
52. **Facts from the notes of batch 20 that stay true.**
    - `AGENTS_MCP_ENV` is still at `server/drivers/agents-mcp-env.ts:6-13`
      (13 lines). Its list now also names `OMB_SPEECH` and
      `OMB_VIDEO_GENERATION` (`:8-9`).
    - The SDK coding engine raises no approval requests
      (`server/drivers/grok-build/driver.ts:62-66`). With a tool selection
      it loads none of the person's own MCP servers (`:68-74`).
    - `scripts/mcp-server.ts`, `server/mcp-registry.ts`,
      `server/drivers/chat-mcp-tools.ts`, `server/drivers/turn-mcp.ts`,
      `server/tool-usage.ts`, `server/drivers/codex-mcp-mount.ts`,
      `server/mcp-tool-menu.ts`, `server/drivers/codex-tool-search.ts` and
      `server/host/team-connections-host.ts` did not change from
      `26a102f16` to `68e42e6e61`.

### Lines that moved

From `26a102f16` to `68e42e6e61`. A cite at an older commit needs the
rules of its own section first.

| File (lines at `68e42e6e61`) | Rule |
|---|---|
| `server/tool-list-budget.ts` (289) | from 10: +2, from 19: +7, from 227: +8, from 236: +9, from 241: +15, from 243: +21 |
| `server/drivers/session-tool-budget.ts` (110) | from 78: +1, from 92: +4 |
| `server/drivers/acp/core.ts` (1514) | from 93: +1, from 126: +2, from 361: +3, from 365: +1, from 1418: -17 |
| `server/routes/bot-patch.ts` (863) | from 7: +1, from 246: +24 |
| `server/routes/bots-create.ts` (327) | from 68: +2, from 129: +4, from 241: +5 |
| `server/drivers/agents-call.ts` (860) | from 83: -1 |
| `server/contracts.ts` (729) | from 304: +1 |
| `server/secret-vault.ts` (304) | from 12: +2, from 271: +4, from 273: +5 |
| `server/request-auth.ts` (834) | from 706: +4 |
| `server/env-path.ts` (470) | from 32: +1, from 62: +2 |
| `server/workspace-backup-policy.ts` (187) | from 48: +15 |
| `server/tool-list-share.ts`, `server/chat-apps-mcp.ts`, `server/drivers/codex.ts`, `server/drivers/claude.ts`, `server/drivers/pi.ts`, `server/store.ts`, `server/config.ts`, `server/host/secret-cards.ts` | edits in place, no shift |

Cites of "Changes up to `26a102f16`" that move:

| Cite at `26a102f16` | Line at `68e42e6e61` |
|---|---|
| `server/routes/bot-patch.ts:400-401` | `:424-425` |
| `server/routes/bots-create.ts:175` | `:179` |
| `server/drivers/agents-call.ts:821-825` | `:820-824` |
| `server/tool-list-budget.ts:44-47` (`PROTECTED_TOOLS`) | `:51-54` |
| `server/index.ts:7767`, `:9639` | `:7766`, `:9638` (edited: a lent computer primes its memory. The claim stays) |
| `server/drivers/acp/grok.ts:584`, `:603`, `:582-583` (at `e375e704e`) | `:589`, `:608`, `:587-588` |

`server/index.ts:6392`, `server/drivers/codex.ts:449`, `:502`, `:536`,
`:1258`, `:1295`, `server/drivers/grok-build/driver.ts:62-74` and
`shared/tool-scope-support.ts:4-9` do not move.

### Not verified in this update

- Whether a card value that is saved in the config of a shared MCP server
  shows unmasked in the tool output of a second bot.
- Whether the native Antigravity CLI drops a tool when the session is
  within `TOOL_KEEP_HEADROOM`. The figures come from the code comment
  (`server/tool-list-budget.ts:1-11`, `:21-24`).

## Changes up to `741b0e8684` (after v0.1.198)

The range is `68e42e6e61..741b0e8684` on the upstream `main` (141 commits,
not merges). No release has these commits yet. Each line number in this
section is at `741b0e8684`, unless it names another commit. Batch 24 gave
no commit of the range to this file. This update listed each commit that
changes a cited path (`git log --full-history`), read the backend diff of
the five commits that change this feature, and checked each cited line of
a changed file by its content. It also checked the old notes of batch 23
and of the first wave of batch 24 that name this file. The report is
`.research/mcp.md` in the batch-24 worktree.

53. **On the native Antigravity CLI, the person's servers move to a tool
    search before a list leaves out tools** (`eff5af5beb`). The commit
    says that a session that did not fit at its shortest kept all tools,
    so the engine left out the largest tools of any server, also tools of
    the reference's own `agents` and `data` servers.
    1. The planner of the session budget first computes the shares as in
       change 50 (`server/drivers/session-tool-budget.ts:107-109`).
    2. When the session is still more than `TOOL_KEEP_HEADROOM` over the
       budget (`:108`, `:112`), it takes each relayed server of the person
       that can search, largest first (`:113-114`).
    3. It moves one server at a time to a tool search, and computes the
       shares again, until the session fits (`:116-121`). A server that
       searches lists only `search_tools`, `describe_tool` and `call_tool`
       (`:145-152`). It does not yield its share (`:107`).
    4. One log line names the servers that moved (`:122`). Only then, when
       the session still does not fit, each list leaves out its largest
       tools, as in change 50 (`:124-126`).
    5. A server can search when all of these are true (`canSearch`,
       `:156-160`):
       - its name is not one of the core servers `agents`, `computer`,
         `browser`, `composio` and `own_apps` (`CORE_SERVERS`, `:29`);
       - its name matches `^[a-z][a-z0-9_-]{0,31}$` (`:38`);
       - it has no `--config-env` argument, and it is not a server of the
         reference behind a tool-selection gate;
       - it is a gate with `OMB_GATE_UPSTREAM`, or the remote proxy.
    6. A gate gets `OMB_GATE_SEARCH=always` and `OMB_GATE_RECORD`. The
       remote proxy gets `OMB_REMOTE_MCP_DIRECTORY` with `always: true`, the
       record path and the tool selection of its earlier setting
       (`:164-171`, `:174-181`). The gate keeps its own selection variable,
       because the planner removes only the search and share variables
       (`:165`). So the move does not widen a tool selection. Test:
       `server/drivers/session-tool-budget.test.ts:223-241`.
    7. Each searching server records its whole list for the next session
       (`:162-163`). The record files are still never removed (a search of
       `server/` finds no delete of `tool-list-records`).
    8. Tests: a 120-tool server moves to the search, and the own servers
       and the connected apps keep each tool
       (`server/drivers/session-tool-budget.test.ts:128-148`). A session with
       a 255-tool server and five browser servers keeps each `agents` tool
       (`:202-221`).
    9. The caller is `acpSessionMcpServers`
       (`server/drivers/own-mcp-http.ts:83-87`). Only an engine with a
       session tool budget uses it (`server/drivers/antigravity.ts:221`).
    - It changes the last item of change 47 and an item of change 50
      (marked in place). `server/drivers/codex-tool-search.ts` now imports
      `CORE_SERVERS` from the planner, with the same five names
      (`:14`). Codex does not change.
    - Problem of changelog section 5: "The size of the tool list of one
      turn" comes again (v0.1.182, v0.1.184, v0.1.190, v0.1.195, v0.1.196,
      and now after v0.1.198). The rule of change 50 (v0.1.196) lasted one
      day before this change of direction.
    - Still open: the move is told only in the server log (`:122`). The bot
      sees the three search tools, and the person is not told.
54. **A reload of `config.json` revokes the broker tokens of a changed
    server** (`4632e41b01`). This is the bot box path of section 3.4.
    1. Settings → Reload and, since this commit, a `SIGHUP` read
       `config.json` again with no write (`server/config-reload.ts:113-155`).
       The signal is not installed on Windows (`:190`), nor on a Cloud home
       or a hosted workspace (`server/index.ts:12182`).
    2. When the reload applies `mcpServers`, it calls
       `revokeChangedMcpGrants` with the map before and after
       (`server/config-reload.ts:138`, `:153`).
    3. `revokeChangedMcpGrants` revokes each remembered broker token of a
       conversation that uses a server whose entry changed or went
       (`server/bot-box/broker-mcp.ts:40-44`). A save in Settings uses the
       same function (`:46-49`).
    4. Before this commit, a reload did not revoke. Derived from the diff:
       a hand edit of a server's headers, then Reload, kept the old token
       usable with the old headers until the token ended. The comment of
       the module says that a token slides with each turn
       (`server/bot-box/broker-mcp.ts:3-5`).
    5. A change of `resultBudget` alone no longer revokes a token, on a save
       or a reload (`mcpGrantView`, `:34-38`). The broker carries only the
       address and the headers of a server (`:76`), so this is correct.
       Test: `server/config-reload.test.ts:256-257`.
    - Problem of changelog section 5: it fixes a case of "A secret or an
      access right in the wrong place".
55. **MiniMax Code: no tool selection, because it loads its own MCP
    servers** (`38138f8d0e`). The commit adds MiniMax Code as an ACP engine.
    - The support table gives it `none` (`shared/tool-scope-support.ts:8-9`).
      The code comment says: "mcode also loads its own mcp.json and
      .mcp.json servers, which a scope cannot filter."
    - The ACP turn refuses a saved selection for an engine with `none`,
      before it sends anything (`server/drivers/acp/core.ts:852`). The
      commit says that a selection saved before an engine switch reached
      the engine.
    - Its data folder is `$MINIMAX_DATA_DIR`, else `~/.minimax` of the
      user (`server/drivers/acp/minimax-code.ts:10`, `:35-36`). The commit
      names mcode 0.8.2.
    - Problem of changelog section 5: "The person's own engine config
      reaches the bots" comes again (derived: that the user `mcp.json` is
      the person's own file is not verified). The selection support is
      still a table keyed by the driver kind (P237).
    - The driver has no MCP code: `server/drivers/acp/minimax-code.ts`
      (130 lines) has no line that names MCP. So nothing on our side turns
      off the servers that the engine loads itself. That the engine reads
      the two files comes only from the comment at
      `shared/tool-scope-support.ts:8` (note of the engines worktree of
      batch 24, checked again).

Small changes:

- `066cf68d62`: the log line of a list fit now names the tools whose schema
  was cut (`server/tool-schema-profile.ts:463-467`). Names only, no
  values.
- `a4962d2749`: the size of the `browser` list in the session budget now
  counts the new script tool (`server/drivers/own-mcp-session-budget.ts:23-24`,
  `:27`). `server/mcp-trim.ts` gets one constant for the start of each
  truncation banner (`:10-11`), with no change of behaviour.
- `ae6bcd3537`: a schema-invalid `config.json` keeps its valid values.
  The load removes the invalid values one at a time, and the warning
  names only the fields (`server/stored-config.ts:68-113`, `:122-128`,
  `:130-144`). The load gives `{}` only when that fails
  (`server/config.ts:661`, `:664-679`). Section 8 and section 9 are
  marked in place.
- `33d60c78b6`: Hermes writes the provider of a local model only inside
  the `providers:` section of its `config.yaml`
  (`server/drivers/acp/hermes.ts:39-61`). Before, it replaced the first
  line `  <host>:` anywhere in the file. That file also holds the
  Hermes MCP servers (section 3.11). Derived from the diff, not run: a
  key with that name under another section was written over. A file that
  cannot be read still counts as empty before the write (`:76-81`).
- `acc5b71bd6`: the doctor check of file modes still names
  `mcp-oauth.json` (only a test text changed).
- `8b86feb987` (a move of a bot back to this computer): a moved bot keeps
  only the MCP server names of this computer (`mcpServersHere`). Moves are
  "not planned". Not read.

### Old notes

| Note | Result |
|---|---|
| batch 23 `engines/tools-context.md:98`: Windows caps a command line at 32,767 characters | applied. Change 46 is corrected in place (`server/drivers/codex-mcp-mount.ts:12-14`) |
| batch 23 `security/apps.md:93`: the limit check of a bot's list | already in the file (the batch 23 section). At `741b0e8684` the line is `server/routes/bot-patch.ts:426`; `server/routes/bots-create.ts:179` and `server/drivers/chat-mcp-tools.ts:556` do not move |
| batch 24 `store/C-server.md:34`, `:137`, `:163`: the reload and `resultBudget` | applied as change 54 |
| batch 23 `store/notes-for-other-files.md` (the notes of batches 20 to 22) | already in the file (changes 44, 46, 47, 51) |

### Lines that moved

From `68e42e6e61` to `741b0e8684`, found by their text:

| Cite at `68e42e6e61` or older | Line at `741b0e8684` |
|---|---|
| `server/routes/bot-patch.ts:424-425` | `:425-426` (from line 48: +1, from 654: +22) |
| `server/index.ts:6392`, `:7766` | `:6391`, `:7765` (from line 453 to 8077: -1). `:9638` does not move |
| `server/drivers/grok-build/driver.ts:62-66`, `:68-74` | `:72-76`, `:78-84` |
| `server/drivers/grok-build/agent-host.ts:76-84`, `:140`, `:152` | `:77-85`, `:141`, `:153` |
| `shared/tool-scope-support.ts:4-9`, `:5` | `:4-11`, `:5` |
| `server/drivers/own-mcp-session-budget.ts:41-59` | `:45-63` |
| `server/drivers/session-tool-budget.ts:24`, `:47-57`, `:90-93` | `:31`, `:61-71`, `:104-109` (the file is 181 lines. The lines after 75 changed, see change 53) |
| `server/mcp-trim.ts:173-174`, `:232-235` (at `eb9059671`) | `:176-177`, `:235-238`. `:3-6` does not move |
| `server/bot-box/broker-mcp.ts:34-68` (at `96ff84455`) | `:61-95` |
| `server/contracts.ts:234-235` (`mcpCallTimeoutMs`) | `:241` |
| `server/system-prompt.ts:277-284` (at `96ff84455`) | `:293` |
| `server/drivers/antigravity-acp.ts:786-797` (at `e1cc6a290`) | the agent name check is `:806` |
| `server/drivers/acp/hermes.ts:76-78` (at `96ff84455`) | `:73` |

These files did not change in the range: `server/mcp-registry.ts`,
`server/drivers/chat-mcp-tools.ts`, `server/drivers/turn-mcp.ts`,
`server/mcp-gate.ts`, `server/mcp-remote-proxy.ts`,
`server/tool-list-budget.ts`, `server/tool-list-share.ts`,
`server/secret-vault.ts`, `server/drivers/agents-call.ts`,
`server/routes/bots-create.ts`, `server/drivers/codex.ts`,
`server/tool-usage.ts`, `server/host/team-connections-host.ts`,
`server/drivers/acp/grok.ts` and `server/drivers/codex-mcp-mount.ts`.
`server/section-context.ts:75`, `server/team-setup-requests.ts:33` and
`server/drivers/agents-catalog.ts:417` do not move.

### Not verified in this update

- Whether a SIGHUP reload of `mcpServers` also tells the health checks,
  the app catalog and the Vault grants, as a save does.
- Whether the next save after a recovered `config.json` writes the
  dropped values away for good.
- Whether mcode reads the person's own `~/.minimax/mcp.json` on a bot turn,
  and how its driver sets the data folder for a bot.
- How often a real session on the native Antigravity CLI moves a server to
  the search. No test was run.
- The other commits that change a cited file were checked only by the
  content of the cited lines: `c39e2af3fd`, `90d2f0256e`, `2f31579d17`
  (`electron/main.mjs`, UI), `c432fe4df9`, `1257c5152e`, `3cb7826dba`,
  `e3b905d9cc`, `c35180ff2f`, `6e4b15e01c`, `442707e6ad`, `f412c1eb48`,
  `2d13d4193d`, `900da38195`, `6d20303b69`, `5fba4afc6a`, `93a473ee5d`,
  `adbf675dcf`, `258bb4dfda`, `482be8c488` and the other commits of
  `server/index.ts` in the range.

## Changes up to `551b3a887f` (v0.1.199 and after)

The range is `741b0e8684..551b3a887f` on the upstream `main`. The tag
v0.1.199 (`e096d48b4c`) is inside the range. Each line number in this
section is at `551b3a887f`, unless it names another commit. Batch 25 gave
two commits of the range to this file: `6dc967dce3` and the "MCP listing
auth" part of `016ad5873d`. Both are in v0.1.199
(`git merge-base --is-ancestor`). This update read their backend diffs and
checked each cited line of `server/index.ts` by its content. It mapped the
cited lines of the other changed files by the diff. The report is
`.research/mcp.md` in the batch-25 worktree.

56. **The Test renews a refused sign-in before it ends it**
    (`6dc967dce3`, #8557). Before, the Test of a URL server that sent a
    Bearer and got a 401 called `markNeedsSignIn` at once. That dropped
    the tokens, also the refresh token. Section 3.1 item 7 is marked in
    place.
    1. The Test probes the server (`server/host/mcp-config.ts:285-288`).
       When the answer is "auth required" for a URL server (`:289`):
    2. If the Test sent a Bearer, it calls `oauth.tokenRefused`
       (`:292`). This is the same call as after a 401 of an engine
       (section 3.7, Refresh item 7).
    3. `tokenRefused` gives one of four outcomes
       (`server/mcp-oauth.ts:46`, `:450-458`):
       - `"refreshed"`: the refresh worked;
       - `"ended"`: the server refused the refresh, or the token expired,
         or the record already needs a sign-in;
       - `"again"`: a refresh after a refusal ran less than 60 s before
         (`REFUSED_RENEW_MS`, `:54`, `:454`);
       - `"unknown"`: no record, or the refresh failed in another way.
    4. Only on `"refreshed"`, the Test reads the renewed server entry
       (`withMcpSignIn`) and probes again with it
       (`server/host/mcp-config.ts:293-294`).
    5. The Test marks "needs sign-in" only when it got a renewed token and
       the server refused that token too (`:295`, `:297`). A refresh that
       the server refused ends the sign-in in the refresh itself.
    6. A Test that sent no Bearer still marks only "requires sign-in", and
       never signs anyone out (`:290`, `:296`).
    7. The Test has three callers. All three get the change:
       - Settings: `POST /api/mcp/servers/<name>/test`
         (`server/routes/mcp-servers.ts:107`);
       - the `mcp_server` tool of a bot, action `test`
         (`server/routes/internal-mcp.ts:447`). On "auth required" the bot
         hears "Test: needs sign-in. Call mcp_server with action sign_in
         ..." (`:465`);
       - the background check of a Team Cloud
         (`server/host/connection-health-host.ts:103`).
    8. Tests: `server/host/mcp-config.test.ts:202-238` (the refresh
       passes; another Test renewed it in the last 60 s; the refresh is
       refused; the renewed token is refused) and
       `server/index.test.ts:9128-9165` (a refresh that failed on the
       network keeps the sign-in).
    - Derived from the code, not run: on `"again"` and `"unknown"` the
      Test shows "auth required", and the sign-in stays "signed in". So
      two Tests within 60 s of a real refusal show "sign in" while the
      list of servers still says "signed in".
    - Problem of changelog section 5: it fixes a case of "Sign-in to an
      engine …": a brief refusal no longer counts as signed out, as in
      v0.1.177 and v0.1.178.
57. **The list of servers needs the desktop capability on a packaged
    desktop** (`016ad5873d`, "MCP listing auth"). The commit says: "On a
    packaged desktop, GET /api/mcp/servers returned each server's URL and
    arguments as saved, so any local process, a bot's shell included,
    could read keys kept in them without the desktop's capability."
    1. `GET /api/mcp/servers` answers with the saved entries of all
       servers, with their addresses, commands and arguments
       (`server/routes/mcp-servers.ts:81-83`).
    2. `mutatingPublicRoute` now holds this route, with the address of a
       webhook and the password of a Local VM: "Hand out a stored secret
       to a loopback reader" (`server/request-auth.ts:711-714`).
    3. A loopback request with no session and no desktop header to such a
       route gets 403 with the text key `serverError.auth.desktopOrPaired`
       (the locale text was not read in this update). This applies only when the server holds a desktop
       capability (`options.loopbackMutationToken`, `:805-807`), so only on
       the packaged desktop. On a headless server, loopback rules do not
       change.
    4. Two routes stay open to a loopback reader, because they hold no
       secret (`server/request-auth.test.ts:493-494`):
       - `GET /api/bots/<id>/mcp-servers` gives only the name, `enabled`,
         `on` and `offFor` of each server. Its comment says "built field
         by field, never spread" (`server/routes/mcp-servers.ts:17-26`,
         `:92-96`);
       - the state of a sign-in flow,
         `GET /api/mcp/servers/<name>/sign-in/<flow id>`.
    5. Tests: `server/request-auth.test.ts:486-496` and
       `server/request-auth.e2e.test.ts:68-88` (a real server: with no
       desktop header 403 and no key in the body; with it 200 and the
       key).
    - Problem of changelog section 5: "A secret or an access right in the
      wrong place". Section 8 item 15 (the loopback owner gap) is the same
      kind of gap, for writes.

Small changes:

- From the notes of batch 25 (`store/D-settings.md:7`, `:171`), read at
  `551b3a887f`, the diffs not read: between `bfefcb28e6` and `d29f7bbd14`,
  `engine-launches.json` could keep the launch of a bot's own MCP servers
  with their keys. Both commits are in v0.1.199, so no release had the
  gap. Now a launch that mounts the
  `custom` server is never kept (`server/engine-prestart-saved.ts:27-30`,
  `:45`). A file that an earlier build wrote is cleaned at once, and the
  file is written again with mode 0600 (`:77-85`). A workspace backup
  leaves out `engine-launches.json` (`server/workspace-backup.ts:49-50`).
- From the notes of batch 25 (`store/C-server.md:56`, `:186`), read at
  `551b3a887f`, the diff of `bfefcb28e6` not read: on a Claude turn, the
  stdio proxy of a person's own server (the gate) can answer the first
  lists of the CLI from the answers of the last start, while the real
  server starts (`server/mcp-list-front.ts:1-11`,
  `server/mcp-list-cache.ts:1-6`, `:61-70`, `server/drivers/claude.ts:812`).
  - A saved list never makes a tool callable. A call waits for the real
    list, at most `OMB_MCP_LIST_WAIT_MS` (90 s by default)
    (`server/mcp-list-front.ts:9-10`, `:20-24`).
  - A record is used for at most 7 days (`LIST_MAX_AGE_MS`, `:23`). It is
    not written when a credential value of the proxy is in it (`:95-97`).
  - The gate removes `OMB_MCP_LIST_CACHE` from the environment of the
    real server (`server/mcp-gate.ts:247`).
  - An observer mount of the gate (the mount that an MCP app view uses)
    gets no list cache file. The comment says that "an MCP app's view
    needs the live handshake", so such a mount always waits for the real
    server (`server/mcp-gate.ts:403-405`). The chat-apps reader of batch
    25 found this, and the lead checked the lines.

### Old notes

| Note | Result |
|---|---|
| batch 25 `store/D-settings.md:7`, `:171`: `engine-launches.json` kept the keys of a bot's own servers | applied (small changes) |
| batch 25 `store/C-server.md:56`, `:186`: `OMB_MCP_CLOCK_DIR`, `OMB_MCP_LIST_CACHE` and `OMB_MCP_LIST_WAIT_MS` | applied for the list front (small changes). `OMB_MCP_CLOCK_DIR` (`server/mcp-start-clock.ts:9`) is a timing record: not read |
| batch 25 `store/C-server.md:9`, `:66`, `:180`: `mutatingPublicRoute` adds `GET /api/mcp/servers` | applied as change 57 |
| batch 24 `security/bot-box.md:198`, `security/security.md:173`: a reload revokes changed grants | already in the file (change 54) |
| batch 24 `engines/FINAL.md:192`, `engines/acp.md:109`, `security/lead.md:141`: MiniMax Code loads its own servers | already in the file (change 55) |
| batch 24 `security/connected-apps.md:107`: `MAX_MCP_SERVERS_TOTAL` | already in the file (change 44) |

### Lines that moved

From `741b0e8684` to `551b3a887f`. The cites of `server/index.ts` were
found by their text. Some of them had moved before `741b0e8684`, and the
right column gives the line of the text that the sentence names:

| Cite in this file | Line at `551b3a887f` |
|---|---|
| `server/index.ts:1354` (`startsServers`, `customMcp`) | `:1356` |
| `server/index.ts:1358` (`McpOAuthManager`, `onRefresh`) | `:1357` (the manager), `:1360` (`onRefresh`) |
| `server/index.ts:1927-1932` (`reconcileParkedNode`, `parkedAnswer`) | `:1924-1929` |
| `server/index.ts:2013-2025` (`stopCards`) | `:2011-2023` (the connector card at `:2016`) |
| `server/index.ts:2868-2874` (`toolScopeForTurn`) | `:2867-2873` |
| `server/index.ts:4622-4623` (logout cancels the flows) | `:4619` (`mcpOAuth.revokeOwner`) |
| `server/index.ts:6378` (`engineFailed`) | `:6359` |
| `server/index.ts:6392`, `:6391` (a tool step counts) | `:6390` |
| `server/index.ts:7774`, `:9646` (the prepare of the turn) | `:7764`, `:9637` |
| `server/index.ts:7766`, `:7765`, `:7791-7792` (`turnMcp`, `lentMcp.mounts`) | `:7764-7765` |
| `server/index.ts:9638` | `:9637` |
| `server/index.ts:11679-11682` (`persistMcpServers`) | `:11633-11636` |
| `server/index.ts:12182` (the reload signal) | `:12181` |
| `server/host/mcp-config.ts:286-290` | `:289-297` (change 56) |
| `server/mcp-oauth.ts:416-426` | `:450-458` |

The rows below were mapped by the diff from `741b0e8684`, not by their
content. A cite that was already wrong at `741b0e8684` stays wrong:

| Cite in this file | Line at `551b3a887f`, by the diff |
|---|---|
| `server/drivers/chat-mcp-tools.ts:88`, `:148-153`, `:206-229`, `:275-289` | `:92`, `:168-173`, `:226-249`, `:295-309` (from 17: +2, from 77: +4, from 110: +13, from 143: +20) |
| `server/drivers/chat-mcp-tools.ts:543`, `:556`, `:562-567`, `:577-594`, `:584-589` | `:563`, `:576`, `:582-587`, `:597-614`, `:604-609` |
| `server/drivers/chat-mcp-tools.ts:631`, `:676`, `:705-719`, `:742-744` | `:651`, `:696`, `:725-739`, `:762-764` |
| `server/drivers/chat-mcp-tools.ts:777-779`, `:803-810`, `:826-829`, `:884-895`, `:926-929` | `:811-815`, `:839-846`, `:862-865`, `:930-941`, `:972-975` |
| `server/mcp-gate.ts:45`, `:49`, `:51-53`, `:191-200`, `:229-233` | `:47`, `:51`, `:53-55`, `:193-202`, `:231-235` |
| `server/mcp-gate.ts:291-426`, `:298`, `:310-323`, `:363` | `:295-438`, `:303`, `:315-328`, `:368` |
| `server/mcp-gate.ts:410-412`, `:420-426`, `:432-435`, `:438`, `:465` | `:422-424`, `:432-438`, `:444-447`, `:450`, `:477` |
| `server/mcp-tool-menu.ts:36-39`, `:43-70`, `:50`, `:59-62` | `:41-44`, `:48-80`, `:58`, `:68-72` (the order now puts pinned servers first) |
| `server/tool-schema-profile.ts:351-359`, `:463-467` | `:360-369`, `:473-477` |
| `server/connector-proxy.ts:37-38` | `:39-40` |
| `server/drivers/pi-mcp-servers.ts:38`, `:47-49` | `:45`, `:54-56` |
| `server/drivers/pi-mcp-extension.ts:12` | `:11` |
| `server/drivers/openai-chat.ts:613-614` | `:615-616` |
| `server/drivers/antigravity-acp.ts:786-797`, `server/drivers/antigravity.ts:221` | `:790-801`, `:227` |

The cited lines of these changed files do not move: `electron/main.mjs`,
`server/bot-box/env.ts`, `server/config-backup.ts`, `server/config.ts`,
`server/drivers/claude.ts`, `server/drivers/pi.ts`,
`server/harness-mcp-proxy.ts`, `server/mcp-bridge.ts`,
`server/request-auth.ts` (the cites of this file), `server/setup-import.ts`,
`server/system-prompt.ts`, `server/workspace-backup-policy.ts` and
`shared/setup-import.ts`.

### Not verified in this update

- `37e62952ef` (#8982, in v0.1.199) changes how the chat drivers and Pi
  start the person's servers: a 3 s start grace before the first request,
  a lazy catalog of MCP tools, a direct MCP client in Pi, and tool calls in
  parallel. New files: `server/drivers/chat-direct-mcp.ts`,
  `server/drivers/mcp-lazy-catalog.ts`, `server/drivers/pi-direct-mcp.ts`,
  `server/drivers/chat-parallel-tools.ts`. Batch 25 did not give it to
  this file. Section 3.4 and the cites of `chat-mcp-tools.ts` and
  `mcp-tool-menu.ts` may now miss facts.
- `db1507639c` (Antigravity, "Gemini-safe enums"), `3da8392808` (Claude
  session names) and `bfefcb28e6` change cited files. Only the lines were
  mapped.
- The rows of "Lines that moved" that are mapped by the diff. Some cites
  of this file had moved before `741b0e8684`, for example
  `server/drivers/chat-mcp-tools.ts:584-585` (the bridges).
- Whether a paired session with the `client` scope can read
  `GET /api/mcp/servers`.
- Whether the Settings window shows "signed in" after a Test that got
  `"again"`.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The range is `551b3a887f..3597bf62b6` on the upstream `main`. The tags
v0.1.200 (`a475ee0999`) and v0.1.201 are inside the range. Each line
number in this section is at `3597bf62b6`, unless it names another commit.
Batch 26 gave two commits to this file: `0db1c787b2` and `06283592b4`.
Both are in v0.1.200 and v0.1.201 (`git tag --contains`). This update read
both diffs, `server/connector-proxy.ts` (443 lines) and
`server/connector-response-lifetime.test.ts` (56 lines) completely, and
`server/mcp-http.ts` in ranges. It mapped the cited lines of the other
changed files by the diff. The report is `.research/mcp.md` in the
batch-26 worktree.

The catch-up after batch 26 applied the notes of the engines, store and
team worktrees of batch 26 to this file. It checked each note against the
code at `3597bf62b6`. Change 60, the last two small changes and the
lines and rows marked "catch-up" come from it. The report is
`.research/custom-mcp-servers.md` in the catch-up worktree.

58. **The Composio bridge releases each rejected answer** (`0db1c787b2`,
    #9035). This bridge is not a server of the person. It is in this file
    because section 7 compares its 20 MB limit with the client of the
    person's servers. Its feature page is `connected-apps.md`.
    1. The bridge sends each MCP frame of the engine to the harness
       itself, at `<harness>/api/internal/connectors/mcp`
       (`server/composio.ts:260`, the route at `server/index.ts:14124`).
    2. Before the fix, two refusals left the answer body open:
       - an HTTP status that is not OK: `relay` threw with no read and no
         cancel.
       - a declared `Content-Length` over 20 MB: `readBounded` threw
         before it took a reader.
       Only a streamed body that grew over 20 MB was cancelled.
    3. Now `relay` cancels the body in a `finally` after each answer, also
       after a good one (`server/connector-proxy.ts:144-151`).
       `readBounded` releases its reader in a `finally` (`:98-109`). The
       texts do not change: "connector service returned HTTP \<status\>"
       (`:147`) and "connector response exceeded 20 MB" (`:92`, `:103`).
       The limit is `MAX_RESPONSE_BYTES` (`:40`).
    4. The time limits of a relay do not change: 1 s for `initialize`
       (`:41`), 10 minutes for a call (`RELAY_TIMEOUT_MS`, `:42`), and at
       most 3 s for the tool list (`:45`). The signal is
       `AbortSignal.timeout` (`:142`).
    5. The test serves three refusals: HTTP 503, a declared length of
       20 MB + 1, and a streamed body of 20 MB + 1. In each case the body
       never ends by itself. The test waits until the fixture sees the
       body closed, and checks that the bridge still runs
       (`server/connector-response-lifetime.test.ts`).
    6. How much this held before the fix is derived from the code, not
       run. The engine got the error at once, so no tool call waited. An
       open body could keep its loopback socket until the server ended
       it, or until the abort of the request (10 minutes for a call). The
       harness route sends a whole buffered answer with one `res.end`
       (`server/index.ts:14291-14292`), so a body that never ends comes
       only from the test fixture.
    7. The client of the person's URL servers already did this.
       `readBounded` cancels in a `finally` (`server/mcp-http.ts:205-208`),
       and a status that is not OK drains the body first (`drain`,
       `:211-213`, called at `:325-327`). Two clients in one product had
       two rules until v0.1.200.
    8. Still the same: the bridge keeps the `mcp-session-id` of an answer
       before it checks the status (`server/connector-proxy.ts:145-147`).
    - Problem of changelog section 5: "One slow or stuck part blocks all
      the others" is the nearest theme. This is a judgment call.
59. **A stray `%` in the proxy user name or password no longer stops the
    remote proxy** (`06283592b4`, #9030). The file did not describe the
    proxy setting of the remote proxy before. Section 3.5 now has it
    here.
    1. **What the setting does.** The remote proxy child takes
       `HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY` and the CA settings in its
       descriptor, because "some engines start MCP children with a bare
       environment (Codex keeps a handful of names)"
       (`server/mcp-gate-config.ts:102-103`, `:111-113`, `:165`).
       - For an `https://` server the child uses the env proxy of Node
         (`NODE_USE_ENV_PROXY`), and loopback names are added to
         `NO_PROXY` (`:106-107`, `:116-121`).
       - For an `http://` server the switch is "0", because "on Node 24,
         fetch through an env proxy (NODE_USE_ENV_PROXY) hangs on a plain
         http:// request, ignoring its AbortSignal" (`:109-110`, `:114-115`).
         The child then sends the request to `HTTP_PROXY` itself, in
         absolute form, "as curl does" (`server/mcp-http.ts:487`,
         `:526-579`, the path is `target.href` at `:555`).
       - `NO_PROXY` follows curl's rules, and loopback always bypasses the
         proxy (`:489-522`).
       - A user name in the proxy address becomes a `Proxy-Authorization:
         Basic` header (`:535-537`, `:547`). It is sent only to an
         `http://` target that does not bypass the proxy (`:541`).
       - The child builds this once, when it loads
         (`server/mcp-remote-proxy.ts:170`).
    2. **The fault.** Since v0.1.101 (`ddab4356bb`) the user name and the
       password went through `decodeURIComponent`. A `%` that starts no
       escape threw `URIError` while the child loaded, so the child
       exited. The commit says that "an http:// MCP server behind that
       proxy never connected".
    3. **Wider than the commit says** (derived from the code, not run).
       The descriptor copies `HTTP_PROXY` for each URL server, also for
       an `https://` one (`server/mcp-gate-config.ts:113`, `:165`), and
       `plainHttpProxyFetch` reads `HTTP_PROXY` for each child
       (`server/mcp-http.ts:527`). So each URL server that the remote proxy
       serves failed, not only `http://` ones. A URL server that Claude
       Code connects to itself was not hit.
    4. **The fix.** `decoded` gives the decoded part, or the part as
       typed when it cannot be decoded (`server/mcp-http.ts:524`, used at
       `:536`). The tests: "user:pa%ss" stays "user:pa%ss",
       "100%user:pa%25ss" gives "100%user:pa%ss", and "us%40er:p" gives
       "us@er:p" (`server/mcp-http.test.ts:177-192`).
    5. **The rule is all or nothing for each part.** A part with one
       stray `%` keeps all its other escapes. The URL parser also escapes
       a space in the password: `new URL("http://us er:a%z b@h:1")` gives
       the password `a%z%20b` (run with `node -e`). So the proxy gets
       `a%z%20b`, not `a%z b`.
    6. The same fault and fix are in the mail server of the email sign-in
       (`server/sign-in-mail.ts:33`). That is not a feature of this file.
    - Problem of changelog section 5: "One slow or stuck part blocks all
      the others" (v0.1.184: "One saved key with a stray character can no
      longer take a Cloud down" is the same kind of fault).
60. **A bot can import a skill that a person's remote MCP server serves**
    (`abb4627265`, #8422, v0.1.201). The skill itself (the files, the
    digests, the list text) is in [`skills.md`](skills.md). Here are the
    parts that touch the person's servers.
    1. The source of such a skill is `mcp:<server>:<skill uri>`. The bot
       finds it in `skills_list`, at most 50 offers
       (`server/mcp-skills.ts:30`, `:266`), and imports it with
       `skill_manage`.
    2. The servers are the servers that the bot mounts
       (`teamConnections.engineMcp`, `server/index.ts:11887`). A server must
       be a URL server and pass the tool scope of the bot
       (`server/mcp-skills.ts:260-261`, `:273-275`). A command server gets
       "skills come only from remote MCP servers for now" (`:275`).
    3. The scope check is for the server only. `canUseMcpServer` with no
       tool names is true when one allow entry names a tool of that server
       (`packages/phone-protocol/src/tool-scope.ts:104-117`). Derived, not
       run: a scope that allows one tool of a server also lets the bot list
       and import each skill of that server.
    4. The sign-in is the one of the MCP apps path. `signedInServer` calls
       `withMcpSignIn` (`server/chat-apps-mcp.ts:155-159`, `:482`). A URL
       server with no sign-in record passes as it is, with its header keys
       (`server/mcp-oauth.ts:898`). A signed-in server gets its Bearer
       token (`:899-902`). The result is null only when the server needs a
       sign-in (`:888-889`), or when its token cannot be renewed (`:900`).
       Then the import fails "sign in to MCP server "X" first"
       (`server/mcp-skills.ts:276-277`).
    5. The calls go through a pool of connections of its own, not the pool
       of MCP apps (`new AppConnections()`, `:229`). They are `skills/list`,
       `skills/get` and `resources/read` (`:108`, `:180`, `:155`). The
       server must declare the extension `io.modelcontextprotocol/skills`
       (`:17`, `:179`). The time limits are 8 s for a list and 30 s for an
       import (`:26-27`).
    6. A listing is kept in memory for at most 5 minutes, and a failed
       server for 60 s (`:251`, `:255`). Its key is the server name and a
       SHA-256 of the signed spec, so the token is not kept as text
       (`:245`). The code comment says that one person's listing is
       never offered to the bots of another person (`:241`).
    7. The approval: an import from an MCP server waits for a card at each
       level, Full access included (`skillImportApplies`,
       `server/direct-apply.ts:30-34`, called at `server/index.ts:13391`).
       The comment says: "the server wrote it, and nothing else vouches for
       it."
    - This is a second path that calls a person's server outside a turn,
      after the page calls of change 17. The page call trusts the server's
      `readOnlyHint` (section 3.6). The skill import trusts nothing from
      the server.
    - Problem of changelog section 5: "A secret or an access right in the
      wrong place" is the nearest theme. The card at each level keeps
      text that a server wrote out of the bot's skills until the person
      says yes.

Small changes:

- **The stdio line reader decodes with `TextDecoder`** (`b0b1bb2148`,
  v0.1.200). Row 11 of the release table uses this reader for the gate and
  the remote proxy. Its comment now says that `node:string_decoder`
  "aborts the process (SIGABRT) when its incomplete-character state is
  inconsistent (Node 24.22)" (`server/stdio-lines.ts:3-4`, `:8`, `:23`,
  `:25`). The split on `\n` does not change.
- **The chat driver counts a long frame in bytes** (`181d94661c`,
  v0.1.201). A chunk with no line end only adds its size, because a scan of
  the whole buffer for each chunk "is quadratic (seconds of this thread for
  one big screenshot)". The frame limit and its error text do not change
  (`server/drivers/chat-mcp-tools.ts:191`, `:282-288`, `:315-316`). The
  limit is `FRAME_BYTES`, 2 MiB, or 32 MiB for a computer-use server
  (`:155`, `:206`; catch-up).
- **The owner's phone may set a bot's MCP servers** (`372ee8c9fb`,
  v0.1.201). Through the desktop companion, the owner's paired phone may
  now patch `mcpServers` of a bot, with its approval level and backup AIs
  (`server/request-auth.ts:678-687`, `server/routes/bot-patch.ts:135`).
  Before, only the "look" fields were open to it. A session with only the
  `client` scope keeps the old rule (`server/request-auth.ts:92-94`; test
  `server/routes/bot-patch.test.ts:967-973`).
- **Qoder is an engine that loads its own MCP servers** (`c241ac559c`,
  v0.1.200). Its tool scope support is `"none"`: "Qoder also loads MCP
  servers from its own settings, which a scope cannot filter"
  (`shared/tool-scope-support.ts:10-11`). This is the same case as MiniMax
  Code (change 55).
- **A removed header key stays in the dated copies.** From the note of
  batch 25 (`team/F-profile.md:63`), checked at `3597bf62b6`. Each save
  of `config.json` first writes a dated copy of the old file
  (`server/config.ts:953`), and 10 copies are kept
  (`server/config-backup.ts:16`, `:141-153`). So a header key or an
  environment key that the person removes from a server stays in clear
  text in up to 10 copies, until newer saves push them out. Section 4.1
  names the copies. Section 8 item 2 and P232 cover the fix.
- **The stdio line reader has no frame limit** (catch-up, not a change of
  the range). `readStdioLines` keeps the text after the last `\n` and adds
  each chunk to it, with no limit (`server/stdio-lines.ts:9`, `:13-21`).
  `b0b1bb2148` changed only the decoder. The readers of this feature:
  - The gate reads the engine on its stdin (`server/mcp-gate.ts:409`) and
    the person's server on the server's stdout (`:416`).
  - The remote proxy reads the engine on its stdin
    (`server/mcp-remote-proxy.ts:369`). Its answers from the remote server
    are limited to 32 MiB (`MAX_REMOTE_MCP_BYTES`, `:172`).

  Derived, not run: a person's command server that writes a long output
  with no `\n` grows the memory of its gate with no limit. The chat client
  has a frame limit (small change above), but it reads only what the gate
  writes, and the gate writes a line only when it ends.
- **The phone and the guard of a wider server list** (catch-up, the note of
  `team/bot-profile.md:103`).
  - The phone may add servers to the list of a bot (test
    `server/routes/bot-patch.test.ts:934-935`). It may not set
    `toolScope` (test `:954`, a 403 "Set on the computer").
  - A new name in the list counts as a loosening
    (`server/routes/bot-patch.ts:737-740`). The guard of a loosening
    refuses with 409 only for a loopback request outside the desktop app,
    with no `Origin` header, while a bot is busy (`:742-750`). This is the
    gap of section 3.6 item 6.
  - The phone path is chosen by the companion header alone
    (`server/routes/bot-patch.ts:131`). It applies the phone's field set
    only when the caller is the owner (`ownerOrAdmin`, `:135`). For a
    loopback caller that is owner trust (`server/request-auth.ts:92-94`).
    A loopback owner with no companion header gets no field check at
    all. So the header only narrows, and the right to widen the list is
    loopback owner trust, as before.
  - The companion of the desktop app also sends a token, which the server
    checks only when it holds a desktop token (`:863-870`). The standalone
    companion has no token (comment, `:220-221`).
  - In the desktop app (`DESKTOP_MANAGED`, `server/index.ts:755`), the
    guard of a loosening applies to no loopback caller, the phone
    included. On another server, the phone's request is a loopback
    request like any other, and the guard applies to it.

### Old notes

| Note | Result |
|---|---|
| batch 25 `team/F-profile.md:63`: a removed MCP header key stays in up to 10 dated copies | applied (small changes). `server/config.ts` and `server/config-backup.ts` did not change in the range |
| batch 25 `team/G-mentions.md:60`: `GET /api/mcp/servers` and `/api/updates/clis` in `mutatingPublicRoute` | already in the file (change 57). The lines are now `server/request-auth.ts:775-778`. `/api/updates/clis` (`:782`) is not a route of this feature: refused |
| batch 25 `security/lead.md:23`: the observer mount gets no list cache | already in the file (batch 25 small changes) |
| batch 25 `security/lead.md:30`: the list front of `server/connector-proxy.ts`, not read by anyone | read in this update: the bridge serves its first lists from a saved record, with the secrets of its environment kept out (`server/connector-proxy.ts:65-68`). It is the Composio bridge, so it goes to `connected-apps.md` ("For other files" of the report) |
| batch 25 `engines/turn-lifecycle.md:116`: `engine-launches.json` held the keys of a bot's own servers between two commits | already in the file (batch 25 small changes) |
| catch-up: batch 26 `team/bot-profile.md:103`: the owner's phone can give a bot MCP servers, and the guard of a wider list is for loopback only | the first half was already in the file (small changes). The guard half is applied as the small change "The phone and the guard of a wider server list" |
| catch-up: batch 26 `team/onboarding-images.md:205`: the owner's phone may set `approvalMode`, `fallback` and `mcpServers` | already in the file (small changes). `approvalMode` and `fallback` are not fields of this feature |
| catch-up: batch 26 `engines/process.md:81` (`engines/lead.md:66`): `readStdioLines` decodes with `TextDecoder`, its callers, no line-length limit | the decoder was already in the file. The callers of this feature and the missing limit are applied as the small change "The stdio line reader has no frame limit", and four cites of the gate are corrected (lines that moved). `server/connector-proxy.ts:443` is the Composio bridge (`connected-apps.md`), and the other callers are not of this feature: refused |
| catch-up: batch 26 `store/lead.md:111` (`store/C-server.md:178`): the MCP stdio frame reader of the chat driver is linear | already in the file (small changes, `181d94661c`). The catch-up adds the value of the frame limit |
| catch-up: batch 26 `engines/approvals.md:58`, `:82`, `store/lead.md:114`, `store/D-settings.md:182`: the source `mcp:<server>:<uri>`, and `skillImportApplies` makes a skill of an MCP server wait at each level | applied as change 60. The skill files and the card are in `skills.md` |
| catch-up: batch 26 `team/skills.md:32`: `abb4627265` gives `signedInServer` to the skill import (`server/chat-apps-mcp.ts:82`, `:155`, `:482`) | applied as change 60 item 4 |

### Lines that moved

From `551b3a887f` to `3597bf62b6`. The cites of `server/index.ts` were
found by their text:

| Cite in this file | Line at `3597bf62b6` |
|---|---|
| `server/index.ts:1356` (`startsServers`, `customMcp`) | `:1360` |
| `server/index.ts:1357` (`McpOAuthManager`), `:1360` (`onRefresh`) | `:1361`, `:1364` |
| `server/index.ts:1924-1929` (`reconcileParkedNode`, `parkedAnswer`) | `:1915-1932` (the sign-in card at `:1929-1932`) |
| `server/index.ts:2011-2023` (`stopCards`) | `:2017-2029` (the connector card at `:2022`) |
| `server/index.ts:2867-2873` (`toolScopeForTurn`) | `:2878-2884` |
| `server/index.ts:4619` (`mcpOAuth.revokeOwner`) | `:4627` |
| `server/index.ts:6359` (`engineFailed`) | `:6349` |
| `server/index.ts:6390` (a tool step counts) | `:6380` |
| `server/index.ts:7764-7765`, `:9637` (the prepare of the turn) | `:7753-7754`, `:9633` |
| `server/index.ts:11633-11636` (`persistMcpServers`) | `:11613-11616` |
| `server/index.ts:12181` (the reload signal) | `:12162` |
| `server/request-auth.ts:711-714`, `:805-807` (change 57) | `:775-778`, `:875-877` |
| `server/connector-proxy.ts:39-40` | `:40` (`MAX_RESPONSE_BYTES`) |
| `server/drivers/chat-mcp-tools.ts:226-249`, `:295-309` | `:227-250`, `:304-319` (by the diff: from 191 +1, from 256 +2, from 280 +9, from 307 +10) |
| `server/drivers/chat-mcp-tools.ts:563`, `:576` and each later cite | plus 10 |
| `server/mcp-gate.ts:303`, `:368` (the two readers of section 3.6 item 4, mapped by the diff in batch 25) | catch-up, found by their text: `:409`, `:416`. These were already the lines at `551b3a887f`, so the batch 25 rows were wrong |
| `server/mcp-gate.ts:315-328` (the scope refusal of section 3.6 item 3, mapped by the diff in batch 25) | catch-up, found by its text: `:352-365` (the text at `:364`) |
| `server/routes/bot-patch.ts:619-620`, `:636`, `:650-657` (section 3.6 item 6, at `96ff84455`) | catch-up: the comment "A shell can forge an Origin header" is `:729`, the `Origin` check `:742`, the guard of a loosening `:743-750` |
| `server/mcp-gate.ts:410-412` (the `OMB_TOOL_LIMIT` cut, mapped by the diff in batch 25 to `:422-424`) | catch-up, found by its text: `:490-491` |
| `server/mcp-gate.ts:424-426` at `e1cc6a290` (the text-only image swap, mapped by the diff in batch 25 into `:432-438`) | catch-up, found by its text: `:497` |

The cited lines of these changed files do not move:
`server/bot-box/env.ts` (the cites of this file),
`server/chat-apps-mcp.ts` up to line 81, `shared/tool-scope-support.ts` up
to line 9 and `server/mcp-http.ts` up to line 523.
`server/mcp-gate.ts`, `server/mcp-gate-config.ts`,
`server/mcp-remote-proxy.ts`, `server/mcp-oauth.ts`,
`server/routes/mcp-servers.ts`, `server/host/mcp-config.ts` and
`server/config.ts` did not change.

### Not verified in this update

- `abb4627265` (#8422, v0.1.201): the catch-up read the parts of
  `server/mcp-skills.ts` that touch the person's servers (change 60). The
  file checks of each skill were not read for this file. `skills.md` has
  them. `server/mcp-skills.test.ts` was not read.
- Catch-up: the other rows of `server/mcp-gate.ts` that batch 25 mapped
  by the diff (`:295-438`, `:444-447`, `:450`, `:477`) are suspect. Four
  rows that the catch-up checked by their text were wrong. The others were
  not checked.
- Catch-up: the memory of a gate when a person's server writes a long
  output with no `\n`. No test was run.
- `2493e50be8` (v0.1.200) changes how the vault masks held secrets: one
  pass over the original text, the longest form first
  (`server/secret-vault.ts:29-31`, `:281-290`). Whether this changes the
  redaction of server keys in tool output was not checked.
- Whether the engine descriptors put `HTTP_PROXY` with its password in a
  file or in the arguments of an engine
  (`server/mcp-gate-config.ts:102-103`).
- Whether undici keeps the socket of a finished body that nobody read.
