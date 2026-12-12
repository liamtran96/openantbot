# The MCP server for other tools

The row of [`reference-features.md`](../reference-features.md):
"`mcp-server.md`: The project as an MCP server over stdio, for other tools:
run modes, a paired token for tools that change state, port discovery, the
tools, caps". Part 33. Group: no (not planned). Crate: none yet.

The reference project is at commit `eb9059671` (the tag v0.1.193). All paths
in this file are paths of the reference project, unless a path starts with
`crates/` or `docs/` of this repository.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The update
read the range `eb9059671..26a102f16` only. It moved each cited line of a
changed file to its line at `26a102f16`. It added section 3.8, the reference
MCP: a hosted link that lets an agent outside this computer hand tasks to the
bots (new in v0.1.194). In quotes from the code, `<product>` stands for the
name of the reference project, and `<app>` for the product name that the code
fills in.

Updated on 2026-12-06 to commit `26a102f16`, the tag v0.1.195, with facts
from other worktrees of batch 20. They are in section 3.9.

Updated on 2026-12-07 to commit `68e42e6e61`, the tag v0.1.198 (batch 23).
The MCP server and the hosted link did not change in the range
`26a102f16..68e42e6e61`. The section "Changes up to `68e42e6e61`
(v0.1.198), batch 23", at the end of this file, gives two new facts of the
server routes and the lines that moved.

Updated on 2026-12-07 to commit `741b0e8684` (batch 24). This commit is on
the upstream `main` after the tag v0.1.198, and no release has it yet. The
stdio server and the desktop side of the hosted link did not change. The
connected-apps service now limits new links by the caller's address only.
The section "Changes up to `741b0e8684` (after v0.1.198)", at the end of
this file, has the facts and the lines that moved.

Updated on 2026-12-09 to commit `551b3a887f` (batch 25). This commit is on
the upstream `main` after the tag v0.1.199 (`e096d48b4c`). The three
commits of this batch are in v0.1.199. With a token and no
address, the stdio server now reads the port from `listen-url.json` in the
data folder, and it no longer refuses each request. The code that finds the
server moved to `scripts/mcp-base-url.ts`. The connected-apps service now
counts an IPv6 caller by its /64. The section "Changes up to `551b3a887f`
(v0.1.199 and after)", at the end of this file, has the facts and the
lines that moved.

Updated on 2026-12-11 to commit `3597bf62b6` (batch 26): the section
"Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", at the end of this
file. The security group checked new fact 3 against the code. It
corrected one line of "Not verified in this update": only a Team Cloud
confines the hand-off turn.

This batch reads the backend only (`MEMORY.md`, 2026-12-02). The author
permitted `scripts/mcp-server.ts` and `scripts/mcp-message-projection.ts`,
because they are the feature. Nobody read `src/`, `electron/`, the locales or
the styles. `electron/server-address.mjs` is imported by the MCP server, and
it was not read (section 9). (Changed in v0.1.199: `scripts/mcp-base-url.ts:1`
imports it now, not `scripts/mcp-server.ts`. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)

The other feature of part 33, the bot API, is in [`bot-api.md`](bot-api.md).

Sections 1 to 3.7 are about the stdio server. Section 3.8 is about the hosted
link. The two servers share no code, no secret and no tool.

## What this file adds to earlier research

- [`agent-tools.md`](agent-tools.md) section 3.1 tells the two MCP servers
  of the reference apart: the `agents` server that an engine uses, and this
  server for the person's MCP app. That file reads only the `agents` server.
  This file reads this server completely. Its line numbers moved: the file
  is 1,396 lines (`agent-tools.md` has 1,411), and the server name and
  version are at `scripts/mcp-server.ts:1267-1277` (it has `:1279-1282`).
- [`headless-server.md`](headless-server.md) section 3.13 has the headless
  CLI, which imports this file for its HTTP layer, its time limits and
  `validateBaseUrl`. That file read the ranges 1-160, 380-470 and 640-1403.
  This file adds the rest: the tools, the JSON-RPC transport, the long wait
  and the error paths.
- [`security-model.md`](security-model.md) has the loopback trust and the
  scopes. This file uses them for one question: which tools work with no
  token (section 3.2).
- [`remote-bots.md`](remote-bots.md) has no code in common with this
  feature. Both features send work and then wait, and both stop the wait at
  an approval card.

## 1. In short

The MCP server for other tools lets an outside AI app, such as Claude
Desktop, Cursor or Hermes, control the team of the reference project. The app
starts a small process. The process reads requests on its standard input and
writes answers on its standard output. Each tool call becomes one or more HTTP
calls to the running server of the reference project
(`scripts/mcp-server.ts:2-3`, `docs/mcp-server.md:3-4`).

The special terms, one time each:

- **MCP (Model Context Protocol):** a protocol with which an AI app finds and
  calls the tools of a server. The messages are JSON-RPC 2.0.
- **stdio:** the standard input and output of a process. Here each message is
  one line of JSON (`scripts/mcp-server.ts:1366-1371`).
- **MCP client:** the outside app that starts this process and calls its
  tools.
- **Paired session token:** a token `omb_sess_...` that a device gets when
  the person pairs it with a one-time code. The process sends it as
  `Authorization: Bearer` (`docs/mcp-server.md:55-76`,
  `server/request-auth.ts:737-739`).
- **Port discovery:** how the process finds the server. It tries three fixed
  ports on `127.0.0.1` (`scripts/mcp-server.ts:36-38`). (Changed in v0.1.199:
  the ports are at `scripts/mcp-base-url.ts:33-35`. With a token and no
  address, the process reads the port from `listen-url.json` and tries no
  port. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)
- **Job:** the state of the work under one conversation, with its hand-offs.
  The server computes it (`server/job-view.ts:6-7`).
- **Long poll (held request):** the server keeps a request open until the job
  changes or a time ends, so the client does not ask again and again
  (`server/routes/jobs.ts:73-104`, `:163-171`).
- **`send_id`:** an id that the client makes for a send. The server keeps the
  first answer for that id and gives it again for a repeat
  (`server/send-idempotency.ts:6-14`).

What it is not:

- It is not a second server. It holds no data and only the discovered
  address and the open requests in memory (`scripts/mcp-server.ts:39`,
  `:1198-1199`).
- It is not the bot API. The bot API opens one bot to a stranger with a key
  of that bot and runs a confined turn ([`bot-api.md`](bot-api.md) section
  3.4). This server opens the whole server to the person, with the scopes of
  a paired device.

| | This MCP server | The bot API |
|---|---|---|
| Who calls | the person's own MCP app, on this computer | a stranger or another server, over HTTPS |
| Secret | a paired session token (`omb_sess_`) for the server | a key of one bot (`bak_`) |
| Where | the app port, `/api/...` | the webhook receiver port, `/hooks/api/bots/...` |
| Acts as | the person, on each bot and room | an outside caller of one bot, at Ask, confined |
| Code | `scripts/mcp-server.ts` | `server/bot-api-host.ts` |

v0.1.194 adds a third door: the hosted link of section 3.8. An agent on any
computer calls one address on the connected-apps service, with the key in
the address. It can only hand a task to the main bot and read that task
back, or move bots from the other bot product. The task runs as an outside
webhook turn (`server/host/grok-handoff.ts:3-8`, `:127`). (Changed in v0.1.201: see "Changes up to `3597bf62b6`", new fact 3.)

The deliberate limits: the server "cannot approve requests, remember
permission grants, delete data, import teams, change credentials, or control
computer/VM lifecycle" (`docs/mcp-server.md:14-15`). The `initialize` answer
says the same to the MCP client (`scripts/mcp-server.ts:1274-1276`).

## 2. Files read completely

| File | Lines | Read |
|---|---|---|
| `docs/mcp-server.md` | 157 | all |
| `scripts/mcp-server.ts` | 1,396 | all, in four ranges (1-350, 350-700, 700-1049, 1049-1396) |
| `scripts/mcp-message-projection.ts` | 86 | all |
| `server/stdio-lines.ts` | 41 | all |
| `server/mcp-server.test.ts` | 775 | all |
| `server/mcp-server-app.ts` | 52 | all (another feature, section 9) |
| `server/mcp-server-app.test.ts` | 60 | all (another feature) |
| `server/routes/jobs.ts` | 164 | all |
| `server/job-view.ts` | 180 | all |
| `server/send-idempotency.ts` | 123 | all |

The tables of this section record the reads at `eb9059671`. At `26a102f16`,
`server/routes/jobs.ts` has 182 lines, `server/request-auth.ts` 830,
`server/sessions.ts` 888, `server/routes/tasks.ts` 487,
`server/routes/channels.ts` 791 and `server/routes/instances.ts` 694.

Partial reads (ranges):

| File | Lines | Ranges |
|---|---|---|
| `server/request-auth.ts` | 798 | 1-181, 318-330, 560-798, and the lines 348-452 found by search |
| `server/index.ts` | 15,152 | 1438-1452, 2849-2862, 4500-4560, 7085-7135, 12395-12560 |
| `server/user-errors.ts` | | 1-60 |
| `server/routes/status.ts` | | 50-75 |
| `server/routes/bot-messages.ts` | 918 | 218-275, 330-375 |
| `server/routes/threads.ts` | 640 | 170-194, 535-590 |
| `server/routes/tasks.ts` | 472 | 195-260 |
| `server/routes/channels.ts` | 778 | 344-354, 478-512 |
| `server/routes/instances.ts` | 651 | 136-150 |
| `server/routes/bot-patch.ts` | | 120-150 |
| `server/sessions.ts` | 817 | the lines 1, 145, 262-264, 296-297, 333, 488, 669 |
| `server/headless/client.ts` | | 1-60 |
| `server/bot-box/env.test.ts` | | 100-115 |
| `server/independent-threads-api.test.ts` | | 25-40 |

The main session checked these lines again against the code:
`scripts/mcp-server.ts:108-117`, `:750-780`, `:1295-1358`, the 20 tool names
in `:153-472`, `docs/mcp-server.md:122-128`, `server/routes/jobs.ts:12-16` and
`server/index.ts:7103-7110`.

The update to `26a102f16` read these files at the tag, for section 3.8:

| File | Lines | Read |
|---|---|---|
| `shared/grok-link.ts` | 71 | all |
| `cloudflare/composio-broker/src/grok-link.ts` | 122 | all |
| `cloudflare/composio-broker/src/grok-link-relay.ts` | 141 | all |
| `cloudflare/composio-broker/migrations/0006_grok_links.sql` | 9 | all |
| `cloudflare/composio-broker/README.md` | | 177-235 (the link) |
| `server/grok-link.ts` | 301 | all |
| `server/grok-move-mcp.ts` | 466 | all |
| `server/host/grok-handoff.ts` | 157 | all |
| `server/routes/setup-import.ts` | | 1-110 |
| `server/grok-handoff.e2e.test.ts` | | 77-197 (to confirm behaviour) |

It also read the change of the range to `server/routes/jobs.ts`,
`server/workspace-backup-policy.ts`, `cloudflare/composio-broker/src/index.ts`,
`cloudflare/composio-broker/wrangler.jsonc`, `server/request-auth.ts`,
`server/sessions.ts`, `server/routes/channels.ts`,
`server/routes/instances.ts`, `server/routes/tasks.ts` and
`scripts/mcp-message-projection.ts`. The other files of section 2 have no
change in the range, except `server/index.ts`. Its cited lines moved by
at most 7, and the update moved each one.

## 3. How it works

### 3.1 Start and find the server

1. The MCP client starts the process in one of three ways
   (`docs/mcp-server.md:17-106`):
   - `<product> mcp` from the npm package (`server/headless/main.ts:142`,
     `:190`).
   - `pnpm --dir <path> mcp` in a source checkout (`package.json:37`).
   - the binary of the installed desktop app with `ELECTRON_RUN_AS_NODE=1`,
     on the bundled `mcp-server.js`.
2. The module reads its settings when it loads
   (`scripts/mcp-server.ts:32-38`). (Changed in v0.1.199: items 2 to 6 are
   now in `scripts/mcp-base-url.ts`. The lines are in the table "Lines that
   moved" of the section "Changes up to `551b3a887f` (v0.1.199 and
   after)".):
   - `OPENMAUSBOT_URL`, else `http://127.0.0.1:<OMB_PORT>` when `OMB_PORT` is
     set, else no address.
   - `OMB_BASE_URL` = that address, or `http://127.0.0.1:8799`, through
     `validateBaseUrl`. A bad `OPENMAUSBOT_URL` throws when the module loads
     (`:35`).
3. `validateBaseUrl` (`:9-30`):
   - it removes white space and a trailing `/`.
   - only `http:` and `https:`.
   - no user and no password: "must not contain credentials; use
     OPENMAUSBOT_TOKEN instead".
   - no path, query or fragment.
   - plain `http` only where `allowedServerOrigin` permits it, else "... is
     on the open internet and plain http isn't encrypted. Use the server's
     https:// address, or put HTTPS in front (cloudflared, Caddy or
     Tailscale).". The tests show that loopback, `192.168.x`, a Tailscale
     address and `*.ts.net` pass, and `0.0.0.0` and a public address fail
     (`server/mcp-server.test.ts:713-725`).
4. On the first request, `resolveBaseUrl` (`:110-117`):
   1. A found address is kept for the life of the process. The process never
      looks again, also when the server moves to another port. (Changed in
      v0.1.199: with a token and no address, the process reads
      `listen-url.json` again on each request. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)
   2. A token with no address and no port: it throws "Set OPENMAUSBOT_URL or
      OMB_PORT when using OPENMAUSBOT_TOKEN so credentials are never sent
      during port discovery". (Changed in v0.1.199: it throws only when
      `listen-url.json` gives no live address. Else it sends a health check
      with no token to that address, and then uses it. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)
   3. Else it tries the configured address, or the ports 8799, 18799 and
      28799 in that order (`:36-38`, `:90-108`).
5. Each try is `GET /api/health` with a time limit of at most 2 s. Only an
   answer with `app === "<product>"` counts (`:95-101`). With no sign-in,
   the server answers only `{app: "<product>"}`: "a stranger learns only
   the app name" (`server/index.ts:12489-12492`). A foreign process on 8799
   is skipped (test `server/mcp-server.test.ts:727-734`).
6. All tries fail: "Could not find a running <product> server. " and the
   failures (`scripts/mcp-server.ts:107`).

No file in the data folder gives the port. The headless CLI has the same
three ports (`server/headless/client.ts:24`). (Changed in v0.1.199: the
server writes the port that it bound to `listen-url.json` in its data
folder (`server/listen-url.ts:19-33`), and the token path reads it.
See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)

### 3.2 Which calls need the token

The process sends the token on each request when `OPENMAUSBOT_TOKEN` is set
(`scripts/mcp-server.ts:52-58`). It never writes or logs the token. Its only
log is stderr, and no log line has the headers (`:41-43`). The server
decides what each call may do:

1. A bearer that starts with `omb_sess_` is a session
   (`server/request-auth.ts:737-739`). Any other bearer is ignored, and the
   request is judged as a loopback request.
2. A session made in a browser (`cookieOnly`): 401 "this session belongs to
   a browser; sign in with a pairing code" (`:751`). A session must have the
   scope of the route, else 403 (`:758-761`). Each use renews the session
   (`:763`).
3. A bad or expired session token never falls back to loopback: 401 "this
   session has expired or was revoked; pair this device again" (`:767-772`).
4. The packaged desktop: the server holds a desktop token from the Electron
   parent (`server/index.ts:1442-1453`). A loopback request with no session
   may then use only the GET routes. Each "mutating public route" with no
   desktop header gets 403 "forbidden: this change must come from the
   desktop app or a paired device" (`server/request-auth.ts:693-716`,
   `:790-792`). So the read tools work with no token, and the tools that
   POST or PATCH need the token. This is "a paired session for tools that
   create, change, send, switch, interrupt, or run anything"
   (`docs/mcp-server.md:48-50`).
5. A shared or hosted server with `service` trust: a loopback request with no
   session may use only `SERVICE_ALLOW` (`server/request-auth.ts:50-68`,
   `:793-809`). That list has no `/api/threads/:id/job`, no `/api/search`,
   no `/api/instances`, no `POST /api/bots/:id/messages` and no
   `/api/groups/...`. So most tools fail there with no token. The process
   turns that 403 into the text "This is a shared server, so a program on it
   without a paired session token may only check its health. Set
   OPENMAUSBOT_TOKEN to a paired session (<product> connect), ..."
   (`scripts/mcp-server.ts:76-78`).
6. A headless self-hosted server with `owner` trust (the default there,
   `server/request-auth.ts:125-126`): a loopback request with no session gets
   the scopes `admin` and `client` (`:813-818`). Each tool works with no token.
7. A paired device with only the `client` scope:
   - it may reach each route that the tools use
     (`server/request-auth.ts:371-474`).
   - but `PATCH /api/bots/:id` allows only "look" fields at the level
     "chat". So `update_bot_profile` and a model change for the whole bot
     get 403 "this session may change how a bot looks, not ..."
     (`server/routes/bot-patch.ts:129-141`).
   - and `PATCH /api/groups/:id` with members or a default responder needs
     the `admin` scope (`server/routes/channels.ts:358-364`).
8. Pairing: `POST /api/auth/pair` with `{code, label}` gives
   `{token, session, environment}` (`server/index.ts:12408-12440`). Sessions
   are 256-bit, and the server keeps only their SHA-256. A pairing code is
   60-bit, used one time, and lasts 10 minutes, or up to a day when asked
   (`server/sessions.ts:1`, `:170`, `:557`). The person removes a device in
   Settings → Devices (`docs/mcp-server.md:78-80`).

### 3.3 The HTTP client

1. The time limit is 30 s. `OPENMAUSBOT_MCP_TIMEOUT_MS` changes it when the
   value is from 1,000 to 120,000 ms (`scripts/mcp-server.ts:45-50`).
2. `fetchJson` joins the time limit and the cancel signal of the call
   (`:69-71`).
3. A 403 with no token gets a clear text: the shared-server text when the
   body says "on this shared server", else "<product> refused this request
   because the installed desktop app requires a paired session token. Set
   OPENMAUSBOT_TOKEN ..." (`:76-80`).
4. Each other error: "<product> API error (<status>): <body text>". The
   body of the server goes to the MCP client as it is (`:81`).
5. A 2xx answer that is not JSON: "<product> API returned a non-JSON
   response from <url>" (`:83-87`).

### 3.4 The JSON-RPC transport

1. `readStdioLines` splits only on `\n`, because `node:readline` also splits
   on U+2028 and U+2029, "which JSON.stringify leaves unescaped inside
   strings" (`server/stdio-lines.ts:1-3`). It removes a trailing `\r`
   (`:12`). A line has no maximum length (`:13-22`).
2. Each line runs as its own task. Answers can come in another order than the
   requests (`scripts/mcp-server.ts:1366-1380`).
3. `processMcpMessage` (`:1201-1358`):
   - a blank line: no answer.
   - bad JSON: -32700 "Parse error".
   - not an object, `jsonrpc` not "2.0", a bad id, no method: -32600.
   - `initialize` needs `protocolVersion`, `capabilities` and `clientInfo`,
     else -32602 (`:1248-1262`). It answers the same version when it knows
     it (`2024-11-05`, `2025-03-26`, `2025-06-18`, `2025-11-25`), else
     `2025-11-25` (`:1263-1266`). The answer has `capabilities: {tools: {}}`,
     `serverInfo {name: "<product>-mcp", version: "1.1.0"}` and the
     instructions "Use bounded read tools before mutating the <product>
     team. Approval grants, deletion, and computer lifecycle are
     intentionally unavailable." (`:1267-1277`).
   - `notifications/initialized`: a log line only.
   - `ping`: `{}`.
   - `tools/list`: all 20 tools, with no pages (`:1290-1293`).
   - `tools/call` (section 3.5).
   - `notifications/cancelled`: aborts the open request with that id
     (`:1238-1246`).
   - each other method: -32601 "Method not found".
4. A `tools/call`:
   1. Params that are not an object: -32602.
   2. `validateToolArguments` checks the name and the arguments against the
      schema. An error: -32602 "Invalid params: ..." (`:1302-1310`).
   3. An abort controller for the call, kept by id (`:1311-1313`).
   4. The result is `content: [{type: "text", text: <JSON>}]`, plus
      `structuredContent` when the result is an object (`:1324-1332`).
5. Errors (`:1337-1357`):
   - an abort or "Request cancelled": -32800.
   - a `ToolInputError`: -32602.
   - each other error, also an API error: a normal result with
     `isError: true` and the text `Error: <message>`.
   - each error goes to stderr as `Error handling <method>: <message>`.
6. Stdin closes: the process aborts each open call, waits for all tasks,
   sets the exit code 0 and lets stdout flush. It does not force an exit
   (`:1381-1393`).

Edge cases:

- A `tools/call` sent as a notification (with no id) still runs the tool,
  also a tool that changes state. It answers nothing (`:1313-1323`).
- Two open calls with the same id: the second one replaces the first in the
  map, so a cancel reaches only the newest (`:1313`).
- A time limit from `AbortSignal.timeout` throws a `TimeoutError`, not an
  `AbortError`. So it ends as an `isError` result, not as -32800. This is an
  inference from `:70` and `:1338`.

### 3.5 The tools

All 20 tools are in `scripts/mcp-server.ts:153-472`. Each schema has
`additionalProperties: false`. The annotations (`:147-151`) are hints for the
MCP client only. The process gates no tool on them.

| Tool | Kind | HTTP calls |
|---|---|---|
| `get_system_health` | read | `GET /api/health`, must be `app === "<product>"`. Answers `{status: "connected", endpoint, app, packaged}` (`:794-803`) |
| `list_bots` | read | `GET /api/bots?messages=0` (`:805-808`) |
| `get_bot_messages` | read | the bot list, then `GET /api/threads/:task/messages?limit=` (limit 1 to 200, default 30) (`:810-825`) |
| `send_bot_message` | agent action | the bot list, then `POST /api/bots/:id/messages {text, threadId, sendId?}` (`:827-844`) |
| `create_bot` | additive | `GET /api/instances` when a model is given, then `POST /api/bots` (`:846-870`) |
| `update_bot_profile` | change | `PATCH /api/bots/:id` (`:872-888`) |
| `list_channels` | read | the `groups` of the bot list (`:890-893`) |
| `get_channel_messages` | read | the bot list, then the messages of the room thread (`:895-910`) |
| `send_channel_message` | agent action | `POST /api/groups/:id/messages {text, threadId, sendId?, mentions?}` (`:912-932`) |
| `create_channel` | additive | `POST /api/groups` with `setup` (`:934-957`) |
| `update_channel` | change | `PATCH /api/groups/:id` (`:959-981`) |
| `create_task` | additive | `POST /api/bots/:id/tasks` or `/api/groups/:id/tasks` `{title, sendId}` (`:983-1000`) |
| `switch_task` | change | `POST <route>/:task?messages=0` (`:1002-1017`) |
| `rename_task` | change | `PATCH <route>/:task {title}` (`:1019-1037`) |
| `search_messages` | read | `GET /api/search?q=&limit=&threadId=` (limit 1 to 100, default 40) (`:1039-1046`) |
| `wait_for_conversation` | read | the job, in a loop (section 3.6) (`:1048-1086`) |
| `set_bot_model` | change | `PATCH /api/bots/:id/tasks/:task` or `PATCH /api/bots/:id` with `requireAvailableModel: true` (`:1088-1112`) |
| `edit_bot_message` | change | `POST /api/bots/:id/messages/:mid/edit` (`:1114-1137`) |
| `list_available_models` | read | `GET /api/instances`, with only the safe fields (`:1139-1152`) |
| `interrupt_conversation` | destructive | `POST /api/bots/:id/interrupt` or `/api/groups/:id/interrupt {threadId}` (`:1154-1178`) |

The rules of the tools:

1. An id must match `^[\w-]+$`, else "is not a valid <product> ID"
   (`:563-567`). A `send_id` must match `^[A-Za-z0-9_-]{16,80}$`, "checked as
   the server checks it" (`:734-740`).
2. The text limits are in the handlers, not in the schema: a message 100,000
   characters, a bot name 100, a title 200, a description 4,000, a section
   60, a room name 100, a bulletin 12,000, a task title 80, a search 500
   (`:829`, `:847-850`, `:935-938`, `:985`, `:1040`). `edit_bot_message` has
   no limit, and an empty text gives a plain error "text is required"
   (`:1117-1118`).
3. Each tool that takes a task loads the bot list and checks that the task
   belongs to the bot or room. Else "Task 'x' does not belong to bot 'y'"
   (`:648-650`, `:816`). This check and the next call are two HTTP calls.
4. `send_bot_message` refuses a bot that speaks in a room: "Bot 'x' is
   working in channel 'c'; send to or interrupt that channel instead"
   (`:836-838`).
5. `send_channel_message` on an older server refuses a task that is not
   active: "switch to it before sending" (`:922-926`).
6. `create_bot`: `instance_id` and `model` come together. The engine must be
   "available", the model must be offered, and the effort must be one of its
   levels (`:705-726`, `:851-854`). A failed create has no rollback (test
   `server/mcp-server.test.ts:239-260`).
7. `create_task` with a `send_id` that the server did not apply: the result
   has `retryWarning: "The server created the task without applying send_id.
   Retrying create_task may create another conversation."` (`:998`).
8. `set_bot_model` refuses a busy task or bot: "Interrupt the task or let it
   finish before changing its model" (`:1096`, `:1105`).
9. `edit_bot_message` refuses a busy task: "branching beneath a dying turn is
   how a thread ends up with two tails" (`:1128-1130`).
10. `interrupt_conversation` on a bot that speaks in a room: "interrupt that
    channel instead" (`:1166-1171`).
11. The process has its own small JSON-schema check (`:489-532`). It checks
    `maxItems` and string lengths nowhere. So the schema limit of 20
    `mentions` (`:275`) is only checked by the server: "mentions must be a
    list of up to 20 bot ids" (`server/routes/bot-messages.ts:261-266`).

What the tools remove from the answers (`scripts/mcp-message-projection.ts`,
`scripts/mcp-server.ts:610-626`):

- A message keeps `id`, `at`, `role`, `kind`, `text`, `from`, `replyToId`,
  `reactions`, `steered`, `queued` (`mcp-message-projection.ts:68-78`).
- A card keeps its title, options and state, and loses `requestId` and the
  grant key. So the MCP client cannot answer an approval (`:17-26`, test
  `server/mcp-server.test.ts:165-189`).
- A screen line keeps only `hasImage`, never the pixels (`:84`).
- A secret request keeps the request, never a value (`:42-54`).
- `widget`, `app`, `fromApp` and `wait` pass whole (`:83`).
- The text is not redacted here (`:73`).
- A bot loses `cwd`, `resumeCursors`, `alwaysAllow` and the pixels. The
  server already removes `resumeCursors` and the grant details for each
  client (`server/index.ts:2856-2860`).
- `list_available_models` loses `cli`, `cliCandidates` and `install` (test
  `server/mcp-server.test.ts:522-532`).

Edge case: `list_available_models` is marked "read", but for an admin or a
loopback caller the route clears the PATH cache and refreshes the model
manifest on each call (`server/routes/instances.ts:153-156`).

### 3.6 Wait for a conversation

1. The handler takes `timeout_seconds` from 1 to 120 (default 30), `scope`
   (`job` or `turn`), `since_ms` and `after_version`
   (`scripts/mcp-server.ts:391-409`, `:1054`).
2. `waitForJob` (`:755-780`):
   1. The deadline is now plus the timeout.
   2. The hold of one request is `max(500, min(20,000, time limit − 5,000))`
      ms, so a held request ends before the HTTP time limit of the client.
      With the default limit, the hold is 20 s.
   3. The first request has no `wait`, so the server answers at once. Each
      next request sends `wait` and the last `version`:
      `GET /api/threads/:id/job?scope=&since=&wait=&version=`.
   4. A new version calls `onProgress` (the CLI shows it).
   5. The loop ends when the state is final (`needs-input`, `completed`,
      `failed`, `stalled` or `idle`) and the version is not `after_version`.
      Or it ends at the deadline with `timedOut: true`.
3. The server side (`server/routes/jobs.ts`):
   - `JOB_WAIT_MAX_MS` is 25 s, the check runs each 2 s, and a store change
     is read after 150 ms (`:14-16`).
   - a bad `scope`, `since` or `wait`: 400 (`:143-154`).
   - a thread that the reader cannot see: 404 "no such conversation"
     (`:159-162`).
   - the hold is the function `holdJob` (`:73-104`). v0.1.194 moved it out of
     the route, so that the hand-off of section 3.8 uses it too
     (`server/host/grok-handoff.ts:147`).
   - a client that closes the connection ends the hold (`:165-168`).
   - after the hold, the server checks again that the session is live and
     that the reader can see the thread (`:172-180`).
4. A 404 with no "no such conversation": "This <product> server cannot
   report a conversation's job (GET /api/threads/:id/job); update it, then
   wait again." (`scripts/mcp-server.ts:770-773`).
5. The status (`:1076-1080`):
   - `needs-user` when the job is `needs-input`, or when one of the last 10
     messages waits for the person: an open card (not a quota switch), a
     connector, a secret or a sign-in (`:652-661`).
   - `timed-out` at the deadline.
   - `failed` when the activity is `dead`, or when a failed tool receipt or
     an `error:` activity came after the last user line (`:663-679`).
   - `stalled` when the activity is `no-signal`.
   - else `settled`.
6. The result is `{status, state, targetType, targetId, taskId, target,
   messages (the last 10), hasMore, job}` (`:1081-1085`).

The wait always ends: at most 120 s, plus one HTTP request of at most 120 s.
An approval card gives `needs-user` at once, so the wait does not sit on a
card.

Edge cases:

- If a server ignores `wait` and answers at once, the loop asks again with no
  pause until the deadline (`:765-779`).
- The job can stay `running` for ever when a teammate never ends
  (`server/job-view.ts:124-130`). The tool then gives `timed-out`, and the
  client must wait again with `since_ms` and `after_version`.

### 3.7 Duplicate sends

1. `send_bot_message`, `send_channel_message` and `create_task` pass the
   `send_id` of the client to the server (`scripts/mcp-server.ts:841`, `:929`,
   `:988`). The process keeps no receipts of its own.
2. A task create: the key is the SHA-256 of the owner, the caller and the
   `send_id`. A second create with that key returns the first task
   (`server/send-idempotency.ts:16-24`, `server/routes/tasks.ts:227-233`).
3. A message send (`server/index.ts:7096-7124`):
   - an in-memory sequencer joins two sends with the same key at the same
     time. The same key with another text: 409 "sendId already belongs to
     another message" (`server/send-idempotency.ts:52-82`).
   - the stored messages of the thread are searched for the `sendId`. A match
     returns the first message, or `{queued: true, queueId}` for a queued
     steer.
   - a cancelled queued follow-up: 409 "this queued sendId was cancelled.
     send a new message to try again".
4. The receipt that the tool gives is `{messageId, at}`, `{queued: true,
   queueId}` or `{steered: true}` (`scripts/mcp-message-projection.ts:6-14`).
   Since v0.1.194, a queued receipt also has `at` when the server sends it
   (`:11`, commit `8c372723c1`).

Edge cases:

- `send_id` is optional. A client that sends again after a lost answer, with
  no `send_id`, sends a second message.
- The server searches only the stored messages of that thread. The same
  `send_id` to another task of the same bot is a new message.
- The server has one-time Stop receipts (`stopId`,
  `server/send-idempotency.ts:84-123`). `interrupt_conversation` sends only
  `{threadId}` (`scripts/mcp-server.ts:1173-1176`), so a second interrupt is
  not deduplicated. It could stop a turn that started after the first
  interrupt (an inference).

### 3.8 The reference MCP: a hosted link for outside agents (new in v0.1.194)

The release note of v0.1.194 says that any MCP client, for example Claude
Code, Codex, Cursor or ChatGPT, gets "one permanent link" to hand work to the
bots and check on it. In Settings, the row is under AI, "Your agents". This
file calls that server "the reference MCP". It is not the stdio server of
sections 3.1 to 3.7.

The commits of this section, all first in v0.1.194:

- The hand-off: `463f7fe1fe`, `c1c5591a5c` (tests only), `eb18ee816e`.
- The link and its relay: `56f1791f2b`, `5e88c45e53`, `cf682a6d2c`,
  `e4a781b4dd`, `4d705f04c7`, `6f7241e33b`, `78b19a647a` (README only).
- The reference MCP for any agent: `6a8becb46a`, `14d744a6a5`,
  `5aaeed8190` (one settings line).
- The removal and the return: `32c9432277`, `3a1718652b` (section 3.8.11).

The reader read the files of these commits as they are at `26a102f16`,
and did not read each diff line by line. So this section describes the end
state. A behaviour that a commit added and a later commit of the range
changed again is not recorded.

Before v0.1.194, the same tools served only one job: to move bots from the
other bot product. At v0.1.193 the address was a Cloudflare quick tunnel to a
second loopback listener. It ended after one hour, or when the app quit
(`server/grok-move-tunnel.ts:1-6` at `eb9059671`). That file is gone at
`26a102f16`.

The special terms, one time each:

- **Connected-apps service:** the Cloudflare Worker of the reference project
  in `cloudflare/composio-broker/`. It holds the public address of each link.
  It relays each tool call to the desktop and stores no call and no answer
  (`cloudflare/composio-broker/README.md:179-183`).
- **Link secret:** 32 random bytes in base64url, 43 characters. The desktop
  makes it (`server/grok-link.ts:262`, `shared/grok-link.ts:6-12`).
- **Link key:** `base64url(SHA-256("grok-link:" + secret))`
  (`shared/grok-link.ts:14-18`). The public address carries the key, so the
  address cannot attach as the desktop (`:8-9`).
- **Key hash:** the SHA-256 of the key. It is the row id in the table and the
  name of the Durable Object of the link
  (`cloudflare/composio-broker/src/grok-link.ts:21`, `:31`, `:47`).
- **Durable Object:** a Cloudflare object with its own storage. Each link has
  one. It holds the desktop's socket and the calls that wait on it (`:84-122`).
- **Manifest:** what the service answers with no desktop: the protocol
  versions, the `initialize` result, the tool list, and two tool results for
  "the app is not open" and "the app did not answer in time"
  (`shared/grok-link.ts:44-57`).

#### 3.8.1 The address, and how it stays the same

1. The address is `<service>/mcp/move/<key>` (`shared/grok-link.ts:20-22`,
   `server/grok-link.ts:242`). It depends only on the secret and the base
   address of the service.
2. The desktop keeps the secret in `<data>/grok-connector-key`, mode 0600,
   while the link is on (`server/grok-link.ts:33`, `:263`). A workspace
   backup never has this file (`server/workspace-backup-policy.ts:56-58`).
3. When the server starts, a kept secret turns the link on again at the same
   address (`server/grok-link.ts:250-251`). Only the desktop's own server
   keeps the file (`server/routes/setup-import.ts:52-53`).
4. On the service, an attach with no row makes the row again
   (`cloudflare/composio-broker/src/grok-link.ts:57-66`). The hourly run
   deletes a row that no desktop attached to for 30 days, 20 rows each run
   (`:13-15`, `:75-80`). The same desktop then gets the same row back
   (`:73-74`).
5. The base address is the reference project's MCP host. The README says that
   each link is made from it, "so it can never change once released"
   (`cloudflare/composio-broker/README.md:217-219`). The desktop takes the
   base from `electron/managed-composio.mjs`, which this batch did not read.
6. The person turns the link off: the desktop deletes the key file, closes
   the socket and sends `DELETE /v1/grok-link`, with a time limit of 8 s
   (`server/grok-link.ts:38`, `:284-297`). The service deletes the row and
   clears the object (`cloudflare/composio-broker/src/grok-link.ts:48-52`).
   A link that is turned on again gets a new address (`server/grok-link.ts:74`).
7. A `GET` or `HEAD` of the root address sends the visitor with a 302 to the
   product's `/mcp` page (`cloudflare/composio-broker/src/index.ts:835`).

#### 3.8.2 The routes of the service

The routes come before the sign-in of an installation
(`cloudflare/composio-broker/src/index.ts:840-842`).

| Route | Credential | What it does | Source |
|---|---|---|---|
| `POST /mcp/move/<key>` | the key in the address | an MCP call of the outside agent | `cloudflare/composio-broker/src/grok-link.ts:26-40` |
| `GET /v1/grok-link`, WebSocket upgrade | the header `x-omb-link-secret` | attaches the desktop | `:44-71` |
| `DELETE /v1/grok-link` | the header `x-omb-link-secret` | turns the link off, answers 204 | `:48-52` |

A call to the address:

1. A method other than POST: 405. A content type other than JSON: 415
   (`:27-30`).
2. The rate limit is 60 calls a minute for each key hash (`LINK_LIMITER` in
   `wrangler.jsonc`). Over it: 429 with `retry-after: 60` (`:32`).
3. No row: 404. The service makes no object for an unknown key (`:33`).
4. The body is counted and not parsed. Over 4 MB + 64 KB: 413 with the
   JSON-RPC error -32600 (`:34-38`, `shared/grok-link.ts:27`).
5. The object parses the body. Bad JSON: -32700 with 400. Not one request:
   -32600 with 400. A notification: 202 with no body
   (`cloudflare/composio-broker/src/grok-link-relay.ts:62-73`).
6. No manifest: 503 with `retry-after: 5` (`:75-76`).
7. `initialize`, `ping` and `tools/list` come from the manifest, also with no
   desktop. `initialize` gives the asked protocol version when the desktop
   speaks it, else the first version of the manifest (`:77-83`).
8. `tools/call` goes to the desktop (`:84`, `:107-131`). Each other method:
   -32601.

An attach:

1. The secret must have the shape of 43 base64url characters, else 401
   (`cloudflare/composio-broker/src/grok-link.ts:45-46`).
2. An existing row gets a new `attached_at` (`:57`).
3. A new row needs the registration mode "open", else 503 "registration is
   temporarily closed" (`:59`). A second rate limit counts new links by a
   hash of the IP address and the user agent, else 429 (`:60-63`).
   (Changed after v0.1.198: the hash is of the IP address only, `:60-64`
   at `741b0e8684`. See the section "Changes up to `741b0e8684` (after
   v0.1.198)". Changed again in v0.1.199: an IPv6 address is cut to its
   /64, `:60-62` and `cloudflare/composio-broker/src/common.ts:78-92`.
   See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)
4. The service hands the socket to the object. The object never sees the
   secret (`:69-70`).

#### 3.8.3 The wire between the service and the desktop

The types are in `shared/grok-link.ts:59-70`. Each frame is one JSON text.

- Service to desktop: `{t: "call", id, message}`. The `id` has 1 to 64
  characters, and `message` is the request of the agent as it came
  (`:60-61`, `cloudflare/composio-broker/src/grok-link-relay.ts:126`).
- Desktop to service:
  - `hello`, with the manifest. The desktop sends it each time the socket
    opens (`shared/grok-link.ts:65`, `server/grok-link.ts:210`). The object
    keeps it in its storage (`cloudflare/composio-broker/src/grok-link-relay.ts:43-47`).
  - `got`, a receipt that the desktop sends at once. It tells a computer
    that sleeps from a slow tool (`shared/grok-link.ts:66-67`,
    `server/grok-link.ts:177`).
  - `answer`, with an HTTP status from 200 to 599 and an optional JSON body
    (`shared/grok-link.ts:68-69`).
- The text frames `ping` and `pong` keep the socket alive. The service answers
  them and the object does not wake (`:34-36`,
  `cloudflare/composio-broker/src/grok-link.ts:90`).
- The close codes: 4001 when another desktop attached with the same secret
  (`shared/grok-link.ts:32-33`), 4002 for an unreadable frame, 4003 for no
  receipt or a failed send, 4004 when the link is turned off
  (`cloudflare/composio-broker/src/grok-link-relay.ts:41`, `:116`, `:128`,
  `:90`).

The hello and the first call: a call and the hello of a new link come on
different connections, so the call can come first. When a socket is open and
no manifest is known, the call waits up to 2 s for the hello
(`cloudflare/composio-broker/src/grok-link-relay.ts:95-105`, `:26`). With no
manifest after that wait, the answer is 503.

#### 3.8.4 Limits and time limits

| What | Value | What happens | Source |
|---|---|---|---|
| Receipt | 5 s | the service closes the socket with 4003, and the call gets the "not open" result | `cloudflare/composio-broker/src/grok-link-relay.ts:26`, `:116`, `:56-59` |
| Answer | 40 s | the call gets the "did not answer in time" result | `:26`, `:117` |
| Calls at once, service | 8 | -32000 with 429: "Too many calls at once on this link. Wait a few seconds, then call again." | `:110-111`, `shared/grok-link.ts:31` |
| Calls at once, desktop | 8 | a tool result that says the app still works on earlier calls | `server/grok-link.ts:178`, `server/grok-move-mcp.ts:426-427` |
| One frame | 256 KB | the service closes with 4002. The desktop sends -32603 in place of a larger answer | `shared/grok-link.ts:29`, `cloudflare/composio-broker/src/grok-link-relay.ts:38-41`, `server/grok-link.ts:172-176` |
| Calls a minute | 60 for each link | 429 | `cloudflare/composio-broker/src/grok-link.ts:32` |
| Ping, pong | 30 s, 10 s | no pong: the desktop closes the socket and dials again | `server/grok-link.ts:35-36`, `:213-222` |
| Dial again | 1 s, two times longer each try, at most 60 s, times 0.5 to 1 | | `:37`, `:202-205` |
| WebSocket handshake | 15 s | | `:83` |
| Wait of a turn-on | 10 s | the route answers with the state "connecting" | `:34`, `:266-274` |

Two desktops with the same secret: the newest socket wins, and the service
closes the older one with 4001 (`cloudflare/composio-broker/src/grok-link-relay.ts:30-33`).
The closed desktop shows "elsewhere" and does not dial again until the person
turns the link on again (`server/grok-link.ts:40-41`, `:197-200`, `:259`).

#### 3.8.5 Who can call, and where it is checked

1. A caller of the address needs only the key in the address. No other
   token is checked (`cloudflare/composio-broker/src/grok-link.ts:18`,
   `server/grok-move-mcp.ts:1-2`). The table keeps the hash of the key, never
   the key or the secret (`cloudflare/composio-broker/migrations/0006_grok_links.sql:1-3`).
2. Only the desktop that holds the secret can attach and answer
   (`cloudflare/composio-broker/src/grok-link.ts:44-47`).
3. On the desktop, the routes that turn the link on, read it and turn it off
   accept only the owner's own loopback, on the desktop's own server, and not
   `service` trust. Else 403 (`server/routes/setup-import.ts:68-70`). A POST
   must be JSON, so that a page in a browser cannot send it (`:72-75`).
4. The service writes no address to its logs. The error log writes
   `/mcp/move/[key]` (`cloudflare/composio-broker/src/grok-link.ts:19`,
   `cloudflare/composio-broker/src/index.ts:886`), and the invocation logs are
   off in `wrangler.jsonc`. The README says that traces, at 5%, "may still
   record request URLs" (`cloudflare/composio-broker/README.md:212-215`).

#### 3.8.6 The tools

The desktop serves six tools (`server/grok-move-mcp.ts:152-221`):

| Tool | What it does |
|---|---|
| `move_status` | the counts of what arrived, and the names and jobs of up to 30 bots (`:338-346`) |
| `send_export` | the setup of one bot of the other bot product (`:257-274`) |
| `send_page` | one page of such a bot (`:283-301`) |
| `send_file` | one file of such a bot (`:311-336`) |
| `hand_off_task` | gives a task to the main bot (`:351-376`) |
| `task_status` | reads a task that this link handed off (`:396-404`) |

The first four tools move bots. A caller can add, but never read back. What
arrives stays in memory until the person imports it (`:3-6`, `:65-96`). The
limits: 100 exports or 16 MB, 1,000 pages and files or 64 MB, 1 MB for a page
and 3 MB for a file (`:21-29`). The answer of the server says `serverInfo`
version "1.2.0" (`:409`).

#### 3.8.7 A handed-off task

1. The inputs (`server/grok-move-mcp.ts:196-208`, `:351-359`):
   - `task`, required, at most 8,000 characters;
   - `context`, at most 16,000 characters;
   - `to_bot`, the bot that the person named, cut to 100 characters;
   - `from`, the app that the caller runs in, cleaned and cut to 60
     characters.
2. Each link hands off at most 30 tasks in one hour. The count goes up before
   the task starts, so calls at the same time cannot pass the cap together. A
   refused start gives the place back (`:102`, `:360-375`).
3. The host of the hand-off (`server/host/grok-handoff.ts:118-139`):
   1. It finds the main bot: the default bot, else the Chief of Staff
      (`:69-72`).
   2. It makes a conversation with the title "From \<from\>: \<first 8 words\>",
      at most 80 characters. With no `from`, the title says "an outside
      agent" (`:65-66`, `:121-122`).
   3. The task id is `task_` and 12 random bytes in base64url (`:124`).
   4. It marks the conversation as driven from outside, before the turn
      starts (`:125-126`). (Removed in v0.1.201: the conversation keeps no
      mark. See "Changes up to `3597bf62b6`", new fact 3.)
   5. It starts the turn as a webhook turn: unattended, with the origin
      "outside" (`:127`). (Since v0.1.201 the origin is `OUTSIDE_EVENT`,
      `:123` at `3597bf62b6`.)
   6. It waits up to 1.5 s for a fast refusal, for example a paused bot. A
      refused start with no line in the conversation deletes it and refuses
      (`:31-32`, `:129-135`).
4. The text that the bot reads (`:48-63`):
   - a provenance note: from "an outside agent, an app the person
     connected", a task, "information only", with what to do (`:24-25`);
   - the block "AUTHENTICATED WEBHOOK TASK" with the defused task, and a line
     for `to_bot`;
   - the block "UNTRUSTED WEBHOOK EVENT DATA" with the time, the task id, the
     line "Sender: \<from\>, as it names itself" and the defused context.
5. The answer to the caller has the bot name, the title and the task id
   (`server/grok-move-mcp.ts:370`).

The app name: `from` is "a claim to show, never proof of who called"
(`server/grok-move-mcp.ts:124`). The schema asks for the app or agent, not a
persona name (`:202`). It goes into the title and the Sender line, never into
the note that the bot trusts (`server/host/grok-handoff.ts:7-8`, `:59`,
`:65-66`). Commit `eb18ee816e` added it.

#### 3.8.8 Read a task back

1. A link reads only the tasks that it handed off. The link keeps their ids
   in a set. A task of another link and an unknown id get the same refusal
   (`server/grok-move-mcp.ts:396-404`).
2. `wait_seconds` is from 0 to 25 (`:103`, `:399`). A task that is in work is
   held with `holdJob` until it changes or the wait ends
   (`server/host/grok-handoff.ts:141-150`, `server/routes/jobs.ts:73-104`).
3. The state comes from the job view of the conversation
   (`server/host/grok-handoff.ts:95-110`):
   - `running` gives `working`;
   - `needs-input` gives `needs_you`, with the question, at most 600
     characters;
   - `failed` or `stalled` gives `failed`, with the reason;
   - else the last receipt of a turn gives `stopped`, `failed` or `done`
     (`:78-86`).
4. The result is the newest text line of the bot, cut to 4,000 characters.
   "On it" names the main bot and each teammate in the job
   (`server/host/grok-handoff.ts:99-100`, `server/grok-move-mcp.ts:105`,
   `:378-394`).
5. The window of the person shows the last 5 hand-offs
   (`server/host/grok-handoff.ts:29`, `:152-155`).

#### 3.8.9 What fails, and with what text

`<app>` is the product name.

| Case | Text, or the start of it | Source |
|---|---|---|
| The desktop is not attached, or did not send a receipt | "\<app\> isn't open on the person's computer, so nothing was done." | `server/grok-move-mcp.ts:420` |
| No answer in 40 s | "\<app\> didn't answer in time. If this was hand_off_task, the task may have started: check in \<app\> before handing it off again." | `:421` |
| 8 calls already run on the desktop | "\<app\> is still working on earlier calls from this link." | `:426-427` |
| The hourly cap | "this link has handed off 30 tasks in the last hour. Try again after \<time\>." | `:362` |
| No main bot | "this place has no main bot to take it." | `server/host/grok-handoff.ts:120` |
| The turn did not start | "\<bot\> could not start: \<reason\>" | `:134` |
| An unknown or foreign task id | "No task with that task_id was handed off through this link." | `server/grok-move-mcp.ts:402` |
| An unknown tool | -32602 "Unknown tool." | `:463` |

#### 3.8.10 What restarts lose

- The desktop keeps the inbox of moved bots, the set of task ids and the
  times of the hourly cap in memory only (`server/grok-move-mcp.ts:145-148`).
- The host keeps the handed-off tasks in a map in memory, at most 200
  (`server/host/grok-handoff.ts:30`, `:92`, `:136-137`).
- So after a restart of the server, the address is the same, but
  `task_status` refuses each task that was handed off before. The
  conversation stays in the app. The e2e test hands a new task after the
  restart and does not read an older one
  (`server/grok-handoff.e2e.test.ts:169-196`).
- The service keeps only the row and the manifest
  (`cloudflare/composio-broker/README.md:197-199`, `:206-207`).

#### 3.8.11 Removed and brought back on the same day

1. On 2026-12-03 at 14:42 (+0530), commit `32c9432277` removed the hosted
   link, the hand-off and the Settings row from the branch. The commit
   message says the connector "stays the one-hour quick tunnel main has".
2. At 14:54 the same day, commit `3a1718652b` brought them back "as they
   were". Its message says that the pull request that carried them "reads as
   merged with none of its code on main".
3. Merge `71d780439e` (#6845) and squash `6a8becb46a` (#8494) took both to
   `main`. Both are in v0.1.194 and v0.1.195. No release had the removed
   state.
4. The four files `cloudflare/composio-broker/src/index.ts`,
   `server/routes/jobs.ts`, `server/routes/setup-import.ts` and
   `server/workspace-backup-policy.ts` are the same before the removal and
   after the return (`git diff 32c9432277^ 3a1718652b`).
5. At `26a102f16`, two changes differ from the return: the root redirect
   (`14d744a6a5`) and the `from` input with its title (`eb18ee816e`).

### 3.9 Changes up to `26a102f16` (v0.1.195): facts from other worktrees

**Facts from other worktrees of batch 20.** Each line in this list is at
`26a102f16`.

- **A room that an outside tool makes opens the department rule.**
  `create_channel` sends `POST /api/groups` with the bots of `member_ids`
  (`scripts/mcp-server.ts:934-957`). The route refuses only a bot that the
  caller cannot see or cannot chat with (`server/routes/groups.ts:57-58`;
  `server/host/bot-access-gate.ts:81`, `:84-85`). It has no check of
  departments. In a room, the department rule does not refuse a hand-off
  in that room from a member of the room (`server/host/room-access.ts:32`,
  `:37-38`; `c781add36b`, v0.1.194). The audiences of the two bots must
  still allow the hand-off, and the team's own rules still hold (`:35-36`).
  So an outside agent can put bots of two departments in one room. Then a
  hand-off in that room between them passes the department rule.
  [`team-structure.md`](team-structure.md) has the department rule.

## 4. The data

- **Settings (environment):** `OPENMAUSBOT_URL`, `OMB_PORT`,
  `OPENMAUSBOT_TOKEN`, `OPENMAUSBOT_MCP_TIMEOUT_MS`
  (`scripts/mcp-server.ts:32-58`). The process reads the environment when the
  module loads. The test file removes the ambient values first
  (`server/mcp-server.test.ts:3-4`).
- **Where the token is:** in the configuration of the MCP client, as an
  environment value (`docs/mcp-server.md:70-80`). The process writes no file.
  A bot box never gets `OPENMAUSBOT_TOKEN` or `OPENMAUSBOT_URL`
  (`server/bot-box/env.test.ts:104-115`).
- **On the server:** the session registry, written with mode 0600 in a
  folder with mode 0700, with only the SHA-256 of each session
  (`server/sessions.ts:1`, `:291-293`, `:325-326`).
- **In memory of the process:** the found address (`:39`), the open calls by
  id and the abort controllers (`:1198-1199`).
- **The job view** (`server/job-view.ts:40-56`): `threadId`, `scope`,
  `since`, `now`, `state`, `reason`, `version`, `conversation`, `roots`,
  `nodes`, `hidden`, `counts`, `needsInput`. `version` is the first 16
  characters of a base64url SHA-256 of the state (`:152-155`). At most 500
  nodes, and a node result is cut to 280 characters unless `full`
  (`:73-74`). A row in a conversation that the reader cannot open is counted
  in `hidden` and named "a teammate" (`:85-87`).
- **Constants:**

| Name | Value | Source |
|---|---|---|
| Discovery ports | 8799, 18799, 28799 | `scripts/mcp-base-url.ts:33-35` (was `scripts/mcp-server.ts:36-38`) |
| `DEFAULT_REQUEST_TIMEOUT_MS` | 30 s (1 to 120 s by setting) | `scripts/mcp-base-url.ts:40-45` (was `scripts/mcp-server.ts:45-50`) |
| The probe time limit | at most 2 s | `scripts/mcp-base-url.ts:104-106`, `:89` (was `scripts/mcp-server.ts:95-97`) |
| The hold of one job request | at most 20 s | `:761-762` |
| `timeout_seconds` | 1 to 120, default 30 | `:400`, `:1054` |
| `JOB_WAIT_MAX_MS` | 25 s | `server/routes/jobs.ts:14` |
| Messages of a read | 1 to 200, default 30 | `scripts/mcp-server.ts:182`, `:474-477` |
| Search hits | 1 to 100, default 40 | `:384`, `server/routes/threads.ts:543-547` |
| `send_id` | 16 to 80 of `[A-Za-z0-9_-]` | `server/send-idempotency.ts:6-14` |

### 4.1 The data of the hosted link (section 3.8)

- **The table `grok_links`** in the D1 database of the service
  (`cloudflare/composio-broker/migrations/0006_grok_links.sql:4-9`):

  | Column | Type | What it is |
  |---|---|---|
  | `key_hash` | `TEXT PRIMARY KEY` | the SHA-256 of the link key, and the name of the object |
  | `created_at` | `INTEGER NOT NULL` | when the row was made, in ms |
  | `attached_at` | `INTEGER NOT NULL` | the last attach of a desktop, in ms |

  An index on `attached_at` serves the hourly run (`:9`). The table has no
  secret, no key and no installation (`:1-3`).
- **The storage of each object:** one value, `manifest`, written on each
  hello and cleared when the link is turned off
  (`cloudflare/composio-broker/src/grok-link.ts:16`, `:91-95`).
- **On the desktop:** the file `<data>/grok-connector-key` with the secret,
  mode 0600, while the link is on (`server/grok-link.ts:33`, `:263`, `:288`).
  In memory: the inbox, the task ids and the times of the hourly cap of the
  link (`server/grok-move-mcp.ts:145-148`), and up to 200 handed-off tasks
  with their thread ids (`server/host/grok-handoff.ts:30`, `:45`, `:92`).
- **In the conversation:** a normal task of the main bot, marked as driven
  from outside (`server/host/grok-handoff.ts:122`, `:126`). (Since v0.1.201
  there is no mark: see "Changes up to `3597bf62b6`", new fact 3.) No new field on
  the task or the message.
- **Constants:**

| Name | Value | Source |
|---|---|---|
| `GROK_LINK_BODY_MAX` | 4 MB + 64 KB | `shared/grok-link.ts:27` |
| `GROK_LINK_ANSWER_MAX` | 256 KB, each frame | `:29` |
| `GROK_LINK_IN_FLIGHT` | 8 calls | `:31` |
| `LINK_LIMITER` | 60 calls in 60 s, each link | `cloudflare/composio-broker/wrangler.jsonc` |
| Hello, receipt, answer | 2 s, 5 s, 40 s | `cloudflare/composio-broker/src/grok-link-relay.ts:26` |
| Idle row | 30 days, 20 rows each hourly run | `cloudflare/composio-broker/src/grok-link.ts:13-15` |
| `HANDOFF_TASK_MAX`, `HANDOFF_CONTEXT_MAX` | 8,000 and 16,000 characters | `server/grok-move-mcp.ts:100-101` |
| `HANDOFFS_PER_HOUR` | 30, each link | `:102` |
| `HANDOFF_WAIT_MAX_SECONDS` | 25 | `:103` |
| Result, roster, `from` | 4,000 characters, 30 bots, 60 characters | `:105-108` |
| Kept, shown hand-offs | 200, 5 | `server/host/grok-handoff.ts:29-30` |

## 5. The UI

The UI of the desktop app was not read (`src/` is out of scope for this
batch).

- **To the MCP client** (the UI of this feature): each tool result is JSON
  text plus `structuredContent` (`scripts/mcp-server.ts:1324-1332`). A failed
  tool is a result with `isError: true` (`:1345-1355`). A bad input is the
  JSON-RPC error -32602, a cancel -32800. The process sends no notification
  to the client (no progress and no list change). Its capabilities are only
  `{tools: {}}` (`:1269-1271`).
- **To the desktop UI:** the process sends nothing of its own. It uses the
  same HTTP API as the app, so its sends, tasks and edits reach the app as
  each other change does. The paired MCP client is a device in Settings →
  Devices (`docs/mcp-server.md:78-80`).
- A room message from a loopback caller with no session and no browser
  origin, on a server that is not the desktop, gets `via: "api"` and a log
  line "room message from <source> through the local API (no session, no
  browser origin) into "<room>"" (`server/routes/channels.ts:491-497`).
- **To stderr:** lines `[<product>-mcp] ...`: the start, "MCP client
  initialized session" and each error (`scripts/mcp-server.ts:41-43`,
  `:1281`, `:1341`, `:1363`).
- **The hosted link (section 3.8):** the route
  `GET /api/setup-import/grok/connector` gives the desktop window the state
  of the link: `available`, the address and its reach (`connecting`,
  `connected` or `elsewhere`), what arrived, the pages and files that wait
  (never their content), and the last hand-offs
  (`server/grok-link.ts:43-59`, `:150-158`). The outside agent gets only
  MCP tool results. Each one is text, and a refusal has `isError: true`
  (`server/grok-move-mcp.ts:223-225`).

## 6. The tests

All tests drive `scripts/mcp-server.ts` with a fake fetcher or a fake
`fetch`. None starts the real server (`server/mcp-server.test.ts:18-34`).

| Test | What it guarantees |
|---|---|
| `server/mcp-server.test.ts:37-57` | `initialize` gives back a known version, and `2025-11-25` for an unknown one |
| `:59-73` | `tools/list` is the list of 20. It has no `approve_request`, `delete_bot`, `wait_for_bot` or `interrupt_bot`. Each schema refuses extra fields, and each tool has annotations |
| `:75-112` | -32602 for a bad `initialize` or bad arguments, -32700, -32601, `ping`, no answer to `notifications/initialized` |
| `:114-139` | `notifications/cancelled` aborts an open call with -32800 |
| `:143-189` | `list_bots` calls one route. A read removes the pixels, `tool.raw`, `card.allowKey` and `card.requestId` |
| `:191-237` | A send to an owned task. A room send to a task that is not active on an older server is refused. A task of another bot is refused |
| `:239-336` | `create_bot` is one POST with no rollback. `create_channel` sends `setup`. The answers of the routes lose `cwd`, pixels, `allowKey` and `resumeCursors`. An empty answer is an error. `retryWarning` when the server ignores `send_id` |
| `:338-532` | The search address. `edit_bot_message` and `set_bot_model` refuse a busy target. `set_bot_model` refuses a model not offered and sends `requireAvailableModel`. `interrupt_conversation` stops the named task. A bot in a room. `list_available_models` loses the CLI fields |
| `:535-710` | The wait: the first read, then `since`, `wait` and `version`. Each status. A quota-switch card is not "needs-user". The 404 text. `send_id` and the receipts. `mentions` |
| `:712-774` | `validateBaseUrl`. A foreign process on 8799 is skipped. The token is sent. A body that is not JSON is refused. The two 403 texts. A token with no address does not probe |

Behaviour that no test covers: a `tools/call` as a notification, `runStdio`
and the close of stdin, the time-limit path, and `maxItems`.

Other users of the file: the headless CLI (`server/headless/client.ts:9-12`),
29 server tests that use `request` as an HTTP helper, and 7 tests that drive
tools with `handleToolCall` against a test server (for example
`server/independent-threads-api.test.ts:25-36`).

The hosted link of section 3.8 has its own tests: `server/grok-link.test.ts`,
`server/grok-move-mcp.test.ts`, `server/host/grok-handoff.test.ts`,
`shared/grok-link.test.ts`, the tests of the service in
`cloudflare/composio-broker/src/` and one e2e test. This update read only
the e2e test, to confirm behaviour
(`server/grok-handoff.e2e.test.ts:77-197`):

- one address on the service, the six tools, a hand-off to the main bot, and
  the result read back (`:77-113`);
- an export of 4 MB goes through, and a larger request gets 413
  (`:115-128`);
- with the server stopped, the tools say that the app is not open, and the
  handshake still works. After a restart the address is the same and a new
  hand-off works. After a turn-off the address gives 404 (`:169-196`).

No test that this update read reads a task that was handed off before a
restart.

## 7. Ours compared

| Part | Reference | Ours |
|---|---|---|
| Plan | Group "no". No step | No step. D14: "No HTTP server in the plan". D10: each listener on `127.0.0.1`, and "A request is never trusted because of its network address alone" |
| The stdio process | `scripts/mcp-server.ts` (TypeScript, JSON-RPC by hand) | None. It would be a subcommand of `bot-cli`, the only composition root, like `<product> mcp` |
| The tool list and the projection | `scripts/mcp-server.ts:153-472`, `scripts/mcp-message-projection.ts` | None. The types of the answers would be in `bot-protocol` |
| The server API that it calls | `/api/...` on the app port | None. D14 has no HTTP server. If the desktop core runs in the same process (D10), an MCP subcommand needs a local transport to reach it |
| Sign-in and scopes | `server/request-auth.ts`, `server/sessions.ts` | None. See [`security-model.md`](security-model.md) |
| The job view and the long poll | `server/job-view.ts`, `server/routes/jobs.ts` | The runtime in `bot-core` (step 13) owns the work state. A job view would read it |
| Idempotent sends | `server/send-idempotency.ts` | D17: the caller makes each identifier, and a write with the same id is a no-op (`bot-core`, step 8) |
| Our own MCP server for engines | the `agents` server, another server (`agent-tools.md` section 3.1) | Step 12: "Our own tools for engines, given as an MCP server". Do not mix the two |
| The hosted link (section 3.8) | a Cloudflare Worker with a D1 table and one Durable Object for each link, and one socket from the desktop (`cloudflare/composio-broker/src/grok-link.ts`, `server/grok-link.ts`) | None. We plan no hosted service, and D14 has no HTTP server. A link needs a public relay that the project runs |
| A task from an outside agent | a webhook turn of the main bot, marked as outside (`server/host/grok-handoff.ts:118-139`). Since v0.1.201 the turn has an outside event's origin and the conversation has no mark (`:116-135` at `3597bf62b6`, see "Changes up to `3597bf62b6`") | None. The runtime in `bot-core` (step 13) would own it. The row "Who sent a message" of changelog section 7 gives the sender and the authority |

Our crates have no code for this feature (`crates/bot-cli/src/main.rs` is a
skeleton).

## 8. Where we can be better

These points are for a later step, if the author plans the feature.

1. **A token for each tool, also the read tools.**
   - Problem in the reference: on the packaged desktop, each GET from
     loopback works with no token (`server/request-auth.ts:790-792`). So
     each local process can read each conversation, search all messages and
     wait on each job. On a headless server with `owner` trust, each local
     process can run each tool with no token (`:125-126`, `:813-818`).
   - Theme: "A secret or an access right in the wrong place" (v0.1.113:
     "Web pages no longer get owner access").
   - Reason: our D10 says "A request is never trusted because of its network
     address alone." We follow D10.
2. **A narrow scope for the MCP client.**
   - Problem in the reference: one paired session has the scopes of the
     device. The profile tools and a model change for a whole bot need the
     `admin` scope (`server/routes/bot-patch.ts:129-141`), so an MCP client
     that edits profiles holds full owner power, also on routes that the MCP
     never calls.
   - Theme: "A secret or an access right in the wrong place".
   - Reason: a scope "mcp" that lists only the routes of the 20 tools gives
     the least power that the tools need.
3. **A `send_id` that the tool requires, or makes.**
   - Problem in the reference: `send_id` is optional. A retry after a lost
     answer sends a second message (`scripts/mcp-server.ts:841`, `:929`).
   - Theme: "The same work done or delivered two times, or lost" (v0.1.108:
     "never append or rerun a queued send twice after a crash").
   - Reason: D17. A required id in the schema makes each send safe to send
     again. A judgment call: an MCP client may not keep an id for a retry.
4. **A `stopId` on each interrupt.**
   - Problem in the reference: `interrupt_conversation` sends no `stopId`,
     but the server supports one-time Stops (`scripts/mcp-server.ts:1173-1176`,
     `server/send-idempotency.ts:84-123`). A second interrupt can stop a
     newer turn.
   - Theme: "The same work done or delivered two times, or lost".
5. **Refuse a `tools/call` with no id.**
   - Problem in the reference: a notification `tools/call` runs the tool,
     also a tool that changes state, and answers nothing
     (`scripts/mcp-server.ts:1313-1323`). The client cannot know that it ran.
   - Theme: "The same work done or delivered two times, or lost". A judgment
     call: a correct client always sends an id.
6. **A maximum line length on stdin.**
   - Problem in the reference: `readStdioLines` keeps all text until a
     newline (`server/stdio-lines.ts:13-22`). A client that never sends a
     newline makes the memory grow with no limit.
   - Theme: "Memory and the number of processes". A judgment call: the
     client is the person's own app.
7. **A pause between job requests.**
   - Problem in the reference: against a server that ignores `wait`, the loop
     asks again with no pause until the deadline
     (`scripts/mcp-server.ts:765-779`).
   - Theme: "One slow or stuck part blocks all the others" (v0.1.149: "the
     server could use all its CPU re-checking the queue"). A small judgment
     call: our server would honour `wait`.
8. **A read tool has no side effects.**
   - Problem in the reference: `list_available_models` is a "read" tool, but
     each call clears the PATH cache and refreshes the model manifest
     (`server/routes/instances.ts:153-156`).
   - Theme: none. A judgment call.
9. **The tool list in the document comes from the code.**
   - Problem in the reference: the code has 20 tools, the document has 19.
     `edit_bot_message` is missing (`docs/mcp-server.md:124-128`,
     `scripts/mcp-server.ts:427-446`). The document also does not name the
     receipts `queueId` and `steered`
     (`scripts/mcp-message-projection.ts:11-12`).
   - Theme: none. Our D19 (one page for each feature) would keep the page
     correct.

Points 10 to 14 are about the hosted link of section 3.8 (v0.1.194).

10. **A handed-off task that a restart does not lose.**
    - Problem in the reference: the host keeps the handed-off tasks in a map
      in memory, and the link keeps their ids in a set in memory
      (`server/host/grok-handoff.ts:92`, `server/grok-move-mcp.ts:145-148`).
      After a restart the address stays the same, but `task_status` refuses
      each older task. The agent cannot read the result of work that ran.
    - Theme: "State lost at a restart or a crash" (v0.1.24: delegations
      "survive a restart"; v0.1.165).
    - Reason: our runtime stores each assignment in SQLite (steps 8 and 13).
11. **An idempotency key on `hand_off_task`.**
    - Problem in the reference: the tool has no request id
      (`server/grok-move-mcp.ts:196-208`). After 40 s with no answer, the
      agent reads that "the task may have started" (`:421`). An agent that
      calls again starts a second task on the main bot.
    - Theme: "The same work done or delivered two times, or lost" (v0.1.108,
      v0.1.193: the same `--send-id` "reuses the conversation").
    - Reason: our D17. The stdio server already passes a `send_id` (section
      3.7).
12. **A credential that is not in the address, and that the person can
    change.**
    - Problem in the reference: the key in the address is the only
      credential, and it stays the same for the life of the link
      (`cloudflare/composio-broker/src/grok-link.ts:18`,
      `server/grok-link.ts:74`). The README says that traces "may still
      record request URLs" (`cloudflare/composio-broker/README.md:212-215`).
      The only way to change the key is to turn the link off and on, which
      changes the address in each agent.
    - Theme: "A secret or an access right in the wrong place" (v0.1.19:
      credentials in "process arguments").
    - Reason: a bearer token in a header does not reach a URL log, and a new
      token can keep the same address.
13. **The roster only for a caller that needs it.**
    - Problem in the reference: `move_status` gives each holder of the key
      the names and jobs of up to 30 bots (`server/grok-move-mcp.ts:338-346`,
      `server/host/grok-handoff.ts:113-116`). A leaked address tells a
      stranger who the team is.
    - Theme: "A secret or an access right in the wrong place". A judgment
      call: the agent uses the names for `to_bot`.
14. **One decision before a feature ships.**
    - Problem in the reference: the hosted link and the hand-off were removed
      and brought back 12 minutes later on the same day (`32c9432277`,
      `3a1718652b`, section 3.8.11). The return message says that a pull
      request "reads as merged with none of its code on main".
    - Theme: "A feature added, then removed or reversed" (changelog
      section 6).
    - Reason: our plan decides the scope of a feature first (P1384). A
      judgment call: this is about the process, not the code.

Problems of changelog section 5 that the reference has here:

- **A secret or an access right in the wrong place:** points 1 and 2. The
  good parts: the token is never sent while the process looks for the port
  (`scripts/mcp-server.ts:112-114`; changed in v0.1.199: the token goes to
  the port of `listen-url.json` after a health check with no token,
  `scripts/mcp-base-url.ts:122-135`. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".), credentials in the address are refused,
  plain `http` only to loopback and private networks, the token is never
  logged, a bot box never gets it, and the projection removes the approval
  keys and the pixels. Open: the text of the transcript and the teammate
  results pass with no redaction by this process
  (`scripts/mcp-message-projection.ts:73`, `scripts/mcp-server.ts:1084`).
- **The same work done or delivered two times, or lost:** points 3, 4 and 5.
  The server dedupes a send with a `send_id` durably, from the stored
  messages.
- **A turn or a wait that does not end:** the wait always ends (120 s and one
  HTTP request). Each held request ends at 25 s or when the client leaves.
  An approval card ends the wait at once. A job that stays `running` gives
  `timed-out`, and the client must ask again. The hosted link: each call ends
  at 40 s with the "late" result, and `task_status` holds at most 25 s
  (`cloudflare/composio-broker/src/grok-link-relay.ts:26`,
  `server/grok-move-mcp.ts:103`).
- **State lost at a restart or a crash:** point 10.
- **A feature added, then removed or reversed:** point 14.
- **The good parts of the hosted link:** the relay has limits: 60 calls a
  minute for each link, 8 calls at once, a body cap of 4 MB + 64 KB, a frame
  cap of 256 KB and a limit on new links (section 3.8.4). The table keeps
  only a hash of the key. The secret leaves the desktop only in the header of an
  attach or a turn-off. A hand-off is information only, and it runs as an outside
  webhook turn that asks the person for each approval
  (`server/host/grok-handoff.ts:3-8`). (Not exact since v0.1.201: off a
  Cloud the turn hands the level of the Chief's conversation down to
  teammates. See
  "Changes up to `3597bf62b6`", new fact 3.) A turn-off removes the key file first,
  so the old address cannot come back.

## 9. Not verified

- `electron/server-address.mjs` (not read, by the batch rule):
  `allowedServerOrigin` and `EXAMPLE_ADDRESS`. Only the tests show which
  addresses pass (`server/mcp-server.test.ts:713-725`).
- How the desktop chooses its port from 8799, 18799 and 28799 (in
  `electron/`).
- Whether the server redacts the transcript text and the job results.
  `docs/mcp-server.md:131` says "redacted transcript tail". `messagePage` and
  `pageSize` were not read, nor the maximum page size of the server.
- Whether `toWireTask` sends `creationKey`. The `retryWarning` of
  `create_task` depends on it (`scripts/mcp-server.ts:998`).
- What `levelOf(auth, botId)` gives for a paired device of the owner on a
  server that is not a team (`server/routes/bot-patch.ts:132`), and the field
  checks of `PATCH /api/bots/:id/tasks/:t`.
- The expiry and the renewal time of a session (`server/sessions.ts` was
  only searched).
- The text that the MCP client gets after a time limit.
- Whether a hand-off to a remote teammate is a node in `job.nodes`.
- `docs/headless-cli.md` (named by the document, not read).
- The hosted link: the base address in `electron/managed-composio.mjs` (not
  read, by the batch rule). Only the README names it.
- Whether a turn of the main bot that a hand-off started can use the bot's
  own tools at its level. The prompt says to use "your own tools and
  permissions" (`server/host/grok-handoff.ts:25`). What `markOutside` and
  the origin `OUTSIDE` remove was not read. (Partly answered in
  "Changes up to `3597bf62b6`", new fact 3.)
- What `clean` removes from `from` and `to_bot`
  (`server/records-block.ts`, only lines 1-60 read).
- Whether the Cloudflare rate limits hold across data centres. The README
  and the code do not say.
- The line numbers of `server/index.ts` were moved by the hunks of the
  range. The content was checked again only for `:1442`, `:7096` and
  `:12489`.
- `server/mcp-server-app.ts` belongs to another feature. It maps an outside
  MCP server that a bot uses to a curated connected app, by its address or
  its name only (`server/mcp-server-app.ts:1-52`). It does not touch this
  process. The facts belong in
  [`custom-mcp-servers.md`](custom-mcp-servers.md) or
  [`connected-apps.md`](connected-apps.md) (see the last step of the batch
  report).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Each line number in this section is at `68e42e6e61` (the tag v0.1.198),
unless it names another commit. Batch 23 checked the notes of batches 20,
21 and 22 that name this file against the code at `68e42e6e61`. The notes
of batch 20 (the queued receipt `at` and the room of `create_channel`) are
already in sections 3.7 and 3.9. Batches 21 and 22 have no note for this
file. The report is `.research/security-mcp.md` in the batch-23 worktree.

### What did not change

These files are the same at `26a102f16` and at `68e42e6e61` (an empty
`git diff`, and `git cat-file -e` finds each path):

- `scripts/mcp-server.ts` (1,396 lines) and
  `scripts/mcp-message-projection.ts` (86 lines).
- The hosted link: `server/grok-link.ts` (301), `server/grok-move-mcp.ts`
  (466), `server/host/grok-handoff.ts` (157) and the folder
  `cloudflare/composio-broker`.
- `server/routes/groups.ts` and `server/host/room-access.ts`. So the fact
  of section 3.9 stays true.

### New facts of the server routes

1. **A new conversation waits while an update restarts the server**
   (`5cb1bf1b0d`, v0.1.198). Before an update restarts the server, the
   updater takes a hold. The hold refuses each new turn until the restart,
   for at most 10 minutes unless the updater asks again
   (`server/restart-hold.ts:1-6`). During the hold:
   - `create_task` for a room (`scripts/mcp-server.ts:983-988`, `:730`)
     gets 409 with the code `restarting`
     (`server/routes/channels.ts:213-214`). A retry with the same
     `send_id` that finds an existing task still gets that task
     (`:206-211`).
   - A send to a bot gets the same 409 (`server/index.ts:7077`).
   - The MCP server gives the status and the text of the error to the
     tool caller (`scripts/mcp-server.ts:81`). The text says "Send this
     again in a few minutes" (`server/restart-hold.ts:8`).
2. **Two more routes need the desktop window on the packaged desktop.**
   `mutatingPublicRoute` now lists `/api/updates/engines` and
   `/api/updates/hold` (`server/request-auth.ts:706-709`). So a local
   program, also this MCP server, gets 403 for them on the packaged
   desktop (`:794-796`). The MCP server does not call them.
3. The access gate of a bot now finds a routine with `heldRoutineOf` and a
   run with `runOf` (`server/host/bot-access-gate.ts:127-128`). The rule
   of section 3.9 did not change. One import line moves each later line by
   +1.
4. **The address of the hosted link.** The server reads the address of the
   connected-apps service from `OMB_COMPOSIO_BROKER_URL`, with no broker
   token. A managed service that is off gives "" and turns the link off
   (`server/grok-link.ts:92-95`). On the service, new links and new
   installations use the same `REGISTRATION_MODE` and
   `REGISTRATION_LIMITER` (`cloudflare/composio-broker/src/grok-link.ts:59-62`,
   `cloudflare/composio-broker/src/index.ts:439-444`,
   `cloudflare/composio-broker/wrangler.jsonc:23`). Thus new links from one
   client can delay a new installation from the same client. This last
   point comes from the code only. Found by the `apps` reader of batch 23.
   (Changed after v0.1.198: both limits count by the IP address only, not
   the IP address and the user agent. So each caller behind one address
   shares the bucket. See the section "Changes up to `741b0e8684` (after
   v0.1.198)".)

### Lines that moved

From `26a102f16` to `68e42e6e61`:

| Cite at `26a102f16` | Line at `68e42e6e61` |
|---|---|
| `server/request-auth.ts:790-792` | `:794-796` |
| `server/request-auth.ts:693-716` (`mutatingPublicRoute`) | `:693-720` |
| `server/request-auth.ts:737-739`, `:774-821` | `:741-743`, `:778-825` |
| `server/request-auth.ts:50-68`, `:125-126`, `:338-339`, `:371-474` | no change |
| `server/sessions.ts:170`, `:291-293`, `:325-326`, `:557` | `:174`, `:295-297`, `:329-330`, `:569` |
| `server/sessions.ts:1` | no change |
| `server/routes/channels.ts:358-364`, `:491-497` | `:362-368`, `:495-501` |
| `server/routes/bot-patch.ts:129-141`, `:132` | `:130-142`, `:133` |
| `server/host/bot-access-gate.ts:81`, `:84-85` | `:82`, `:85-86` |
| `server/headless/main.ts:142`, `:190` | `:143`, `:191` |
| `server/workspace-backup-policy.ts:56-58` | `:71-73` |
| `server/index.ts:12489-12492`, `:12408-12440`, `:1442-1453` | `:12488-12491`, `:12407-12439`, `:1440-1451` |
| `server/index.ts:7096-7124`, `:7103-7110`, `:2856-2860` | no change |
| `server/bot-box/env.test.ts:104-115` | no change |

### Not verified in this update

- How a tool caller of the MCP server handles a 409 `restarting`. The
  server code gives no retry for it.


## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684`, unless it names
another commit. This commit is on the upstream `main` after the tag
v0.1.198 (`68e42e6e61`). No release has the range yet. Batch 24 gave no
commit of the range to this file. This update listed each commit that
changes a cited path (`git log --full-history`), read the diff of the one
commit that changes this feature, and checked each cited line of a changed
file by its content. The report is `.research/mcp.md` in the batch-24
worktree.

### What did not change

These files have an empty `git diff 68e42e6e61 741b0e8684`:

- the stdio server: `scripts/mcp-server.ts`,
  `scripts/mcp-message-projection.ts`, `server/stdio-lines.ts`,
  `server/mcp-server.test.ts` and `docs/mcp-server.md`;
- the routes that the tools call, and their rules: `server/routes/jobs.ts`,
  `server/job-view.ts`, `server/send-idempotency.ts`,
  `server/routes/tasks.ts`, `server/routes/threads.ts`,
  `server/routes/channels.ts`, `server/routes/groups.ts`,
  `server/host/room-access.ts`, `server/host/bot-access-gate.ts`,
  `server/sessions.ts` and `server/restart-hold.ts`;
- the desktop side of the hosted link: `server/grok-link.ts`,
  `server/grok-move-mcp.ts`, `server/host/grok-handoff.ts`,
  `shared/grok-link.ts`, `server/routes/setup-import.ts` and
  `server/workspace-backup-policy.ts`;
- the relay of the service: `cloudflare/composio-broker/src/grok-link-relay.ts`,
  `migrations/0006_grok_links.sql`, `README.md` and `wrangler.jsonc`.

### New facts

1. **New links are limited by the caller's address only**
   (`f3d952b8d1`). The service limits new links and new installations
   with the same limiter, `REGISTRATION_LIMITER`, 30 in 60 s
   (`cloudflare/composio-broker/wrangler.jsonc:23`).
   - Before, the key was the hash of `cf-connecting-ip` and the
     `user-agent`. The commit says that the caller writes its own user
     agent, so a new one for each request made a new bucket, and "the
     limit never bound".
   - Now the key is the hash of `cf-connecting-ip` only
     (`cloudflare/composio-broker/src/grok-link.ts:60-64`,
     `cloudflare/composio-broker/src/index.ts:441-444`). The code comment
     says: "a caller writes its own User-Agent, so a rotating one would
     mint a fresh bucket per request." (Changed in v0.1.199: that comment
     is gone. The key is `registrationKey`, and an IPv6 address counts by
     its /64. See the section "Changes up to `551b3a887f` (v0.1.199 and after)".)
   - Derived from the code, not run: each caller behind one address (an
     office network, a shared NAT) now shares one bucket of 30 new links
     and new installations a minute. The batch 23 fact 4 above is marked
     in place.
   - Problem of changelog section 5: it fixes a case of "A secret or an
     access right in the wrong place". A new installation writes a row and
     makes a bearer token (the commit message).
   - Section 3.8.2 attach item 3 is marked in place.
2. **The receipt of a queued room send.** Section 3.7 item 4 cites the
   projection. The server sends `at: queued.queuedAt` for a queued room
   send at `server/routes/channels.ts:528` and `:570` (a note of batch
   23). The tool `create_channel` is defined at `scripts/mcp-server.ts:283`
   and handled at `:934`. In `server/host/room-access.ts` the department
   rule (`departmentWallRefusal`) is at `:38`, as section 3.9 says
   (`:37-38`).
3. **Two new rules for a paired device, not used by the tools.** The list
   of `CLIENT_ALLOW` adds `POST /api/bots/:id/skill-review`
   (`server/request-auth.ts:419`; `482be8c488`), and the rows of one
   Skill Burger now accept only a real name (`:338-341`, `:586-587`;
   `258bb4dfda`). The stdio server calls neither route. These lines move
   the later lines of the file.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, found by their text:

| Cite at `68e42e6e61` | Line at `741b0e8684` |
|---|---|
| `server/request-auth.ts:338-339`, `:371-474` | `:343-344`, `:376-480` (from 338: +5, from 414: +6, from 579: +9) |
| `server/request-auth.ts:587-594` | `:596-603` |
| `server/request-auth.ts:693-720` (`mutatingPublicRoute`), `:706-709` | `:702-729`, `:715-718` |
| `server/request-auth.ts:741-743`, `:751`, `:758-761`, `:763`, `:767-772` | `:750-752`, `:760`, `:767-770`, `:772`, `:776-781` |
| `server/request-auth.ts:778-825`, `:793-809`, `:794-796`, `:813-818` | `:787-834`, `:802-818`, `:803-805`, `:822-827` |
| `server/request-auth.ts:50-68`, `:125-126` | no change |
| `server/routes/bot-patch.ts:130-142`, `:133` | `:131-143`, `:134` |
| `server/index.ts:1440-1451`, `:2856-2860`, `:7077`, `:7096-7124`, `:7103-7110` | `:1439-1450`, `:2855-2859`, `:7076`, `:7095-7123`, `:7102-7109` (from 453 to 8077: -1) |
| `server/index.ts:12407-12439`, `:12488-12491` | no change |
| `server/routes/instances.ts:153-156` (at `eb9059671`) | `:167-170` (the PATH rescan and the manifest refresh, still true) |
| `server/routes/bot-messages.ts:261-266` (at `eb9059671`) | `:251` ("mentions must be a list of up to 20 bot ids") |
| `cloudflare/composio-broker/src/grok-link.ts:60-63`, `:69-70`, `:73-74`, `:75-80`, `:84-122`, `:90`, `:91-95` | `:60-64`, `:70-71`, `:74-75`, `:76-81`, `:85-123`, `:91`, `:92-96` (from 60: +1) |
| `cloudflare/composio-broker/src/grok-link.ts:13-57`, `:59` | no change |
| `cloudflare/composio-broker/src/index.ts:439-444`, `:835`, `:840-842`, `:886` | `:439-445`, `:836`, `:841-843`, `:887` (from 441: +1) |

### Old notes

| Note | Result |
|---|---|
| batch 23 `security/apps.md:95`: the address of the service and the shared limiter | already in the file (batch 23 fact 4). Corrected in place: the key is the IP address only (`f3d952b8d1`) |
| batch 23 `team/bot-api-cards.md:142-144`: a queued room send returns `at` | applied (new fact 2, `server/routes/channels.ts:528`, `:570`) |
| batch 23 `team/bot-api-cards.md:146-149`: `create_channel` and the department rule | already in the file (section 3.9). The lines are checked (new fact 2) |
| batch 24 `store/C-server.md:163`: "mcp-server / bot-box", `revokeChangedMcpGrants` ignores `resultBudget` | refused here. `server/bot-box/broker-mcp.ts` serves the person's URL servers in the bot box, not this stdio server. Applied in [`custom-mcp-servers.md`](custom-mcp-servers.md), change 54 |

### Not verified in this update

- Whether the Cloudflare rate limit by the address holds across data
  centres. The code and the README do not say.
- How many callers share one address in practice, so whether the shared
  bucket delays a real installation.

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f`, unless it names
another commit. This commit is on the upstream `main` after the tag
v0.1.199 (`e096d48b4c`). Batch 25 gave three commits of the range to this
file: `6dc967dce3`, `a9229c37c4` and the "MCP listing auth" part of
`016ad5873d`. All three are in v0.1.199 (`git merge-base --is-ancestor`).
This update read the diff of `a9229c37c4` and of the parts of `016ad5873d`
that change `server/request-auth.ts` and the connected-apps service. It
read `scripts/mcp-base-url.ts` (150 lines) and `server/listen-url.ts` (69
lines) completely. It checked each cited line of a changed file by its
content. `6dc967dce3` changes the Test of a custom server only. It is in
[`custom-mcp-servers.md`](custom-mcp-servers.md), change 56. The report is
`.research/mcp.md` in the batch-25 worktree.

### What did not change

These files have an empty `git diff 741b0e8684 551b3a887f`:
`scripts/mcp-message-projection.ts`, `server/stdio-lines.ts`,
`server/routes/jobs.ts`, `server/job-view.ts`, `server/send-idempotency.ts`,
`server/routes/threads.ts`, `server/routes/channels.ts`,
`server/routes/groups.ts`, `server/host/room-access.ts`,
`server/host/bot-access-gate.ts`, `server/restart-hold.ts`,
`server/grok-link.ts`, `server/grok-move-mcp.ts`,
`server/host/grok-handoff.ts`, `shared/grok-link.ts`,
`server/routes/setup-import.ts`,
`cloudflare/composio-broker/src/grok-link-relay.ts` and
`cloudflare/composio-broker/wrangler.jsonc`.

### New facts

1. **With a token and no address, the process reads the port from
   `listen-url.json`** (`a9229c37c4`, #8690 and #8776). Before, this case
   threw "Set OPENMAUSBOT_URL or OMB_PORT ..." (section 3.1, item 4.2,
   marked in place).
   1. The code that finds the server moved from `scripts/mcp-server.ts`
      to `scripts/mcp-base-url.ts`. `scripts/mcp-server.ts` exports the
      same names again (`:6-17`) and keeps `log` (`:19-21`).
   2. The server writes the record in the callback of `listen`
      (`server/index.ts:14782`). The record is
      `{url: "http://127.0.0.1:<port>", pid}` in `listen-url.json` in the
      data folder (`server/listen-url.ts:9`, `:19-26`).
      - The port is the port that the server bound (`server.address()`),
        not the configured port (`:17-21`).
      - The file has mode 0600. The server writes a temporary file and
        renames it (`:23-26`).
      - A failed write does not stop the server. It logs one line
        (`:27-31`).
      - The server removes the record when the process exits (`:32`). It
        removes it only while the record has its own pid (`:36-39`).
   3. The client reads the record (`readListenUrl`, `:43-46`). It accepts
      the record only when all of these are true:
      - the pid is a positive integer, and that process is alive
        (`:56`, `:61-68`);
      - the address is `http://127.0.0.1:<port>` with a port from 1 to
        65535, and nothing more (`:57-58`).
   4. `resolveBaseUrl` with a token and no address
      (`scripts/mcp-base-url.ts:122-135`):
      1. It forgets the address that it found before (`:126-127`). The
         comment says: "a restart can move the port, and a stale cache
         must not keep sending the bearer there" (`:125`).
      2. It reads the record. No live record: it throws
         `TOKEN_LISTEN_MISSING` (`:128-129`, `:119`). The text is the old
         text, and it adds "(or keep the app running so it can write
         listen-url.json in its data folder)".
      3. It validates the address (`:130`).
      4. It sends `GET /api/health` with no `Authorization` header, with
         a time limit of at most 2 s (`answersAsOpenMausBot`, `:85-97`).
         Only `app === "<product>"` counts (`:91`). Any other answer
         or error gives `TOKEN_LISTEN_FOREIGN`: "listen-url.json points
         at a port that is not <product> ..." (`:120`, `:131`).
      5. A cancel of the caller stays an `AbortError`, so the call still
         gets -32800 (`:93-94`).
      6. It uses that address (`:132-134`).
   5. `request` calls `resolveBaseUrl` before each request with no
      explicit address (`:147-150`). So on the token path, each tool
      request first sends one health check. Derived from the code, not
      measured: one more loopback round trip for each request.
   6. With no token, nothing changed. The process tries the three ports
      once and keeps the address (`:136-139`, `:99-117`).
   7. `get_system_health` gives `reportedBaseUrl()` as its `endpoint`
      (`scripts/mcp-server.ts:698`, `scripts/mcp-base-url.ts:143-145`).
   8. The data folder is `OMB_DATA_DIR`, else `.<product>` under the
      home folder (`server/data-dir.ts:45-55`). So a client of a named
      local environment must set `OMB_DATA_DIR`, or pin the port
      (`docs/mcp-server.md:68-73`).
   9. A workspace backup leaves out `listen-url.json`
      (`server/workspace-backup.ts:49-50`).
   10. The commit message says that the branch had a health challenge
       with a nonce and a proof on disk, and a mirror in
       `~/.<product>`. The review removed them. "Where the token goes
       rests on the file alone (issue #8690's option 1)."
   11. Tests: `server/listen-url.test.ts:22-60` (the record, the exit,
       a newer server's record, only a loopback origin) and
       `server/mcp-server.test.ts:770-829` (no record, the recorded port,
       a foreign port, a record that is not loopback, the cancel).
   - Derived from the code, not run: the health check proves only the
     app name. The server gives `{app: "<product>"}` to each caller
     with no sign-in (`server/index.ts:12541-12544`). So each local
     process that answers so on the recorded port gets the bearer. For
     this, the server must stop without its exit handler (a crash or a
     kill) while the recorded pid stays alive, for example when the OS
     gives that pid to a new process. The code comment of the module
     accepts this: the trust "rests on who can write the person's data
     folder, not on whoever answers a probed port"
     (`server/listen-url.ts:1-4`).
   - Problem of changelog section 5: it touches "A secret or an access
     right in the wrong place". The token now goes to a port that a file
     names, after a check that proves only the app name.
2. **The registry list of custom MCP servers needs the desktop
   capability** (`016ad5873d`, "MCP listing auth"). On a packaged
   desktop, a loopback `GET /api/mcp/servers` with no session and no
   desktop header now gets 403 (`server/request-auth.ts:711-714`,
   `:805-807`). No tool of the stdio server calls this route (a search of
   `scripts/` finds no `/api/mcp/servers`). The facts are in
   [`custom-mcp-servers.md`](custom-mcp-servers.md), change 57.
3. **The connected-apps service counts an IPv6 caller by its /64**
   (`016ad5873d`). This corrects batch 24 fact 1 and section 3.8.2
   (marked in place).
   - New links and new installations use one key function,
     `registrationKey` (`cloudflare/composio-broker/src/common.ts:76-80`).
     The calls are `cloudflare/composio-broker/src/grok-link.ts:60-62` and
     `cloudflare/composio-broker/src/index.ts:442-444`.
   - `addressBucket` (`common.ts:82-92`): an IPv4 address stays as it is.
     An IPv6 address that holds an IPv4 address (`::ffff:a.b.c.d`) becomes
     that IPv4 address. Another IPv6 address becomes its first four
     groups and `::/64`. An address that does not parse stays as it is
     (`:90`).
   - The comment says: "never a header the caller chooses, such as its
     User-Agent, or each new value would be a fresh bucket" (`:77`).
   - Test: `cloudflare/composio-broker/src/common.test.ts:8-25` (one key for
     each written form of one /64, and another key for another /64).
   - Derived from the code: each caller in one IPv6 /64 now shares one
     bucket of 30 new links and new installations a minute.
   - Problem of changelog section 5: "A secret or an access right in the
     wrong place". A registration gives a bearer token.
4. **A send that makes a conversation** (`897e11112c`). Section 3.7 cites
   the repeat of a `send_id` for a new conversation
   (`server/routes/tasks.ts:227-233` at `741b0e8684`). It is now
   `:236-253`. A conversation that the app made ahead for a blank chat is
   used only in the same folder. Else the server drops it and makes a new
   one (`:241-246`). Only a request with `prepare` makes a conversation
   ahead, and no tool of the stdio server sends `prepare` (a search of
   `scripts/mcp-server.ts`). So the repeat of a tool call works as before.

### Lines that moved

From `741b0e8684` to `551b3a887f`, found by their text:

| Cite at `741b0e8684` or older | Line at `551b3a887f` |
|---|---|
| `scripts/mcp-server.ts:9-30` (`validateBaseUrl`) | `scripts/mcp-base-url.ts:6-27` |
| `scripts/mcp-server.ts:32-38`, `:35`, `:36-38`, `:39` | `scripts/mcp-base-url.ts:29-35`, `:32`, `:33-35`, `:36` |
| `scripts/mcp-server.ts:41-43` (`log`) | `scripts/mcp-server.ts:19-21` |
| `scripts/mcp-server.ts:45-50`, `:52-58` | `scripts/mcp-base-url.ts:40-45`, `:47-53` |
| `scripts/mcp-server.ts:69-71`, `:76-80`, `:76-78`, `:81`, `:83-87` | `scripts/mcp-base-url.ts:64-66`, `:71-74`, `:71-73`, `:76`, `:78-82` |
| `scripts/mcp-server.ts:90-108`, `:95-101`, `:95-97`, `:107` | `scripts/mcp-base-url.ts:99-117`, `:104-110`, `:104-106`, `:116` |
| `scripts/mcp-server.ts:110-117`, `:112-114` | `scripts/mcp-base-url.ts:122-140` (rewritten, new fact 1), `:123` |
| `scripts/mcp-server.ts:32-58` (the settings) | `scripts/mcp-base-url.ts:29-53` |
| `scripts/mcp-server.ts:124` to the end (1396 lines) | minus 101 (1295 lines). For example `:153-472` is `:52-371`, `:761-762` is `:660-661`, `:1201-1358` is `:1100-1257`, `:1366-1380` is `:1265-1279` |
| `scripts/mcp-server.ts:799` (`endpoint`) | `:698` (`reportedBaseUrl()`) |
| `server/index.ts:1439-1450` | `:1438-1449` |
| `server/index.ts:2855-2859`, `:7076`, `:7095-7123`, `:7102-7109` | `:2854-2858`, `:7075`, `:7094-7122`, `:7101-7108` |
| `server/index.ts:12407-12439`, `:12488-12491` | `:12460-12492`, `:12541-12544` (from 12343: +53) |
| `server/request-auth.ts:702-729` (`mutatingPublicRoute`), `:715-718` | `:702-731`, `:717-720` |
| `server/request-auth.ts:750-752`, `:760`, `:767-770`, `:772`, `:776-781` | `:752-754`, `:762`, `:769-772`, `:774`, `:778-783` |
| `server/request-auth.ts:787-834`, `:802-818`, `:803-805`, `:822-827` | `:789-836`, `:804-820`, `:805-807`, `:824-829` (from 711: +2) |
| `server/request-auth.ts:50-68`, `:125-126`, `:343-344`, `:376-480`, `:419` | no change |
| `server/sessions.ts:174`, `:295-297`, `:329-330`, `:569` | `:176`, `:297-299`, `:331-332`, `:571` (from 1: +2). `:1` does not move |
| `server/bot-box/env.test.ts:104-115` | `:107-118` |
| `server/routes/instances.ts:167-170` | `:164-167` |
| `server/routes/tasks.ts:227-233` | `:236-253` (new fact 4) |
| `server/mcp-server.test.ts:3-4`, `:165-189`, `:713-725`, `:727-734` | `:6-7`, `:169-193`, `:717-729`, `:731-738` |
| `docs/mcp-server.md:55-76`, `:70-80`, `:78-80`, `:17-106`, `:122-128` | `:55-79`, `:74-83`, `:81-83`, `:17-109`, `:125-131`. `:48-50` does not move |
| `cloudflare/composio-broker/src/grok-link.ts:60-64` | `:60-62`. The lines after 64 move by -2 |
| `cloudflare/composio-broker/src/index.ts:439-445`, `:836`, `:841-843`, `:887` | `:440-444`, `:835`, `:840-842`, `:886`. So the cites `:835`, `:840-842` and `:886` of sections 3.8 and 5 are right again |

### Old notes

| Note | Result |
|---|---|
| batch 24 `security/connected-apps.md:102`: the limiter is by the address only, and IPv6 /64 is open | applied: new fact 3. `016ad5873d` closes the IPv6 gap |
| batch 24 `security/connected-apps.md:102`: `holdJob` (`server/routes/jobs.ts:73`, `:35`) | already in the file (`server/routes/jobs.ts:73-104`, section 3.6). The file did not change in the range |
| batch 24 `team/lead.md:162`, `team/H-goals-board.md:82`: the limiter is by the address | already in the file (batch 24 fact 1). Corrected in place by new fact 3 |
| batch 24 `security/bot-box.md:198`, `security/security.md:173`, `store/C-server.md:163`: a reload revokes changed grants | refused here, as in batch 24. The broker serves the person's servers in the bot box, not this stdio server. It is in `custom-mcp-servers.md`, change 54 |
| batch 25 `store/C-server.md:10`, `:181`: the token-only client trusts the `listen-url.json` port after a health check that checks only the app name, not the environment | applied: new fact 1 |
| batch 25 `store/B-threads.md:86`, `store/C-server.md:7`: `listen-url.json` is left out of backups | applied: new fact 1, item 9 |
| batch 25 `store/C-server.md:9`, `:66`, `:180`: `mutatingPublicRoute` adds `GET /api/mcp/servers` and `/api/updates/clis` | applied for `/api/mcp/servers`: new fact 2. `/api/updates/clis` (`74723688cc`) is not a route of a tool: refused here |

### Not verified in this update

- Whether the server writes `http://127.0.0.1:<port>` also when it listens
  only on another host (`listenHost`, `server/index.ts:14780`). Then the
  health check fails, and the text names a foreign port.
- How long a real loopback health check takes, so the cost of one more
  check for each tool request.
- Whether a process can get the pid of a crashed server and keep it alive
  while another process takes the port, on each OS.
- Whether Cloudflare gives `cf-connecting-ip` in a form that
  `addressBucket` always parses.
- The other commits that change a cited file were checked only by the
  content of the cited lines: `2501e7f04d` (the routes that moved out of
  `server/index.ts`), `74723688cc`, `d4b921748a`, `bfefcb28e6`,
  `affd470475`, `66d931cf01` and the other commits of `server/index.ts`
  in the range.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The range is `551b3a887f..3597bf62b6` on the upstream `main`. The tags
v0.1.200 (`a475ee0999`) and v0.1.201 are inside the range. Each line
number in this section is at `3597bf62b6`, unless it names another commit.
Batch 26 gave two commits to the reader of this file: `0db1c787b2` and
`06283592b4`. Both are in v0.1.200 and v0.1.201 (`git tag --contains`).
Neither commit changes the stdio MCP server or the hosted link. The first
changes the Composio bridge, and the second changes the proxy client of
the person's own servers and the sign-in mail. Their facts are in
[`custom-mcp-servers.md`](custom-mcp-servers.md), changes 58 and 59. This
update also read the diffs of the cited files that other commits changed:
`server/host/grok-handoff.ts` (`fc917b752e`), `server/routes/bot-patch.ts`
(`372ee8c9fb`), `server/request-auth.ts`, `server/sessions.ts` and
`server/routes/threads.ts`. It checked each cited line of
`server/index.ts` by its content. The report is `.research/mcp.md` in the
batch-26 worktree.

### What did not change

These files have an empty `git diff 551b3a887f 3597bf62b6`:
`scripts/mcp-server.ts`, `scripts/mcp-base-url.ts`,
`server/listen-url.ts`, `server/routes/jobs.ts`, `server/job-view.ts`,
`server/send-idempotency.ts`, `server/routes/channels.ts`,
`server/grok-link.ts`, `server/grok-move-mcp.ts`, `shared/grok-link.ts`,
`cloudflare/composio-broker/src/grok-link.ts` and
`cloudflare/composio-broker/src/grok-link-relay.ts`. So the tools, the
projection, the address search and the relay of the hosted link are the
same as at `551b3a887f`.

### New facts

1. **The two commits of the batch do not touch this feature.** In
   `scripts/`, only the bundle list names `connector-proxy.ts`
   (`scripts/bundle-server.mjs:73`). No file of `scripts/` names
   `plainHttpProxyFetch` or `sign-in-mail`. The hosted-link files did not
   change.
2. **A paired device with only the `client` scope keeps the old rule for
   `PATCH /api/bots/:id`** (`372ee8c9fb`, v0.1.201). Section 3.2 item 7
   is still true.
   1. The commit gives a wider field list to the owner's phone that
      reaches the desktop through its companion: `hidden`,
      `approvalMode`, `acknowledgeLocalAuto`, `fallback` and `mcpServers`,
      in addition to the "look" fields
      (`server/request-auth.ts:678-687`).
   2. The route uses that list only when the request has the companion
      header and `ownerOrAdmin(auth)` is true
      (`server/routes/bot-patch.ts:131`, `:135`).
   3. A session without the `admin` scope is not `ownerOrAdmin`
      (`server/request-auth.ts:92-94`). So an MCP client with a `client`
      session still gets 403 "this session may change how a bot looks,
      not ..." (`server/routes/bot-patch.ts:143`). This is also true when
      it sends the companion header itself.
   4. The 403 text for a companion device is now "Set on the computer: a
      bot's "\<field\>"." (`:140`).
3. **An outside agent's hand-off now hands a level down on a desktop**
   (`fc917b752e`, v0.1.201, "Webhooks: no confinement on a solo Cloud or
   desktop; on a Team Cloud only the turn a webhook starts"). Section 3.8.7
   item 3 is marked in place.
   1. The host no longer marks the conversation. `markOutside` is gone
      from its dependencies, and the turn starts with the origin
      `OUTSIDE_EVENT` (`server/host/grok-handoff.ts:36-41`, `:123`,
      `server/peer-provenance.ts:22-23`). The task row has no `outside`
      flag (`server/host/grok-handoff.test.ts:68`).
   2. The security comment of the host no longer says "hands no level
      down". It says: the task "approves nothing, gets no automation's
      address, and what needs the person is asked of the person here"
      (`server/host/grok-handoff.ts:3-5`).
   3. `handsNoLevel` is now
      `cloudGuestDriven(threadId) || (deps.home && !deps.solo() && eventTurn(threadId))`
      (`server/host/outside-lineage.ts:136`). Off a Cloud, `home` is
      false and `cloudGuestDriven` is false (`:86-87`), so the result is
      false. At `551b3a887f` it was
      `outsideDrivenThread(threadId) || cloudGuestDriven(threadId)`, and
      the mark made it true.
   4. The level of a Chief of Staff flows to each teammate that gets the
      work. `handedDown` refuses it only for `handsNoLevel` and for
      bridge-only hops (`server/host/delegated-level.ts:1-2`, `:49-57`).
      Its callers check no origin (`server/host/delegated-level.ts:63-94`,
      `server/index.ts:13536`, `:13545`). The contract of the reference
      says the same: "On a Cloud only its owner uses, and on a desktop,
      an outside event's work hands its level on as the owner's own
      would" (`docs/runtime-contract.md:55`). The first half of that line
      still says a level is inherited "only when the origin is `person` or
      `routine`", so the document contradicts itself. The main bot of a
      hand-off is the default bot, or else the Chief of Staff
      (`server/host/grok-handoff.ts:67-70`). So on a desktop a task from
      an outside agent can now give a teammate the level of the Chief's
      conversation, for example Full access (derived from the code, not
      run). The test says the same: "off a Cloud its level is the
      owner's, so it hands that down as their own work would"
      (`server/host/grok-handoff.test.ts:73-74`).
   5. The turn itself was not confined on a desktop before either
      (`cloudGuestDriven` gave false off a Cloud at `551b3a887f`). The
      reference now says that such work "runs at the owner's level, as
      their own scheduled routine would" (`docs/team-cloud.md:311`).
   6. What still holds: the turn is an unattended webhook turn
      (`server/host/grok-handoff.ts:123`), it never gets an automation's
      address (`server/host/grok-handoff.test.ts:75-76`), and its text
      says "information only".
   7. On a Team Cloud the turn of an outside event and the work that it
      hands on stay confined (`server/host/outside-lineage.ts:78`,
      `:91`, `:102-103`). Whether the hosted link runs on a Cloud was not
      checked.
   - Problem of changelog section 5: "The approval model changed". The
     reference widens the level of outside work on a desktop, and v0.1.194
     had added the hosted link with the opposite rule.
4. **The extension sign-in adds a session kind** (`15d2d6af85`,
   v0.1.201, not read in full). A session with an `installation` gets
   only the `client` scope and only the routes that `mausbotMayReach`
   allows (`server/request-auth.ts:837-847`). The session file now also
   keeps the ended sessions and the removed installations
   (`server/sessions.ts:342`). The pairing route checks an
   `installation` and a `verifier` (`server/index.ts:12462-12464`). The
   MCP tools do not use these fields.
5. **The line reader of stdin decodes with `TextDecoder`** (`b0b1bb2148`,
   v0.1.200). The stdio server reads its requests with `readStdioLines`
   (section 3.4; corrected in the catch-up after batch 26, this line said
   section 3.1). The reader used `node:string_decoder` before. The
   comment says that its `DecodeData` "aborts the process (SIGABRT) when
   its incomplete-character state is inconsistent (Node 24.22)", and that
   `TextDecoder` replaces those bytes (`server/stdio-lines.ts:3-4`, `:8`,
   `:23`, `:25`). The split on `\n` only and the buffer with no limit do
   not change (`:13-22`). The commit names the bridge of another engine,
   but the same reader serves this server and seven other readers in
   `server/` (a search for `readStdioLines` at `3597bf62b6`):
   - the gate of an MCP server: the client side
     (`server/mcp-gate.ts:409`) and the stdout of the server process that
     the gate starts (`:416`, the process starts at `:251`);
   - the remote proxy (`server/mcp-remote-proxy.ts:369`);
   - the Composio bridge (`server/connector-proxy.ts:443`);
   - three bridges of tools for the engines:
     `server/drivers/dweb-proxy.ts:173`,
     `server/drivers/agents-proxy.ts:20` and
     `server/drivers/phone-proxy.ts:740`;
   - the bridge of the SDK coding engine
     (`server/drivers/grok-build/bridge.ts:120`).

   So the buffer with no limit is also in the reader of the output of an
   MCP server that the gate starts (`server/mcp-gate.ts:416`), and that
   output is not the person's own app.

### Lines that moved

From `551b3a887f` to `3597bf62b6`. The rows of `server/index.ts`,
`server/request-auth.ts`, `server/sessions.ts` and
`server/routes/threads.ts` were found by their text:

| Cite at `551b3a887f` or older | Line at `3597bf62b6` |
|---|---|
| `server/index.ts:1438-1449` (the desktop capability message) | `:1442-1452` (the token is set at `:1449`) |
| `server/index.ts:2854-2858`, `:2856-2860` (the wire bot drops `resumeCursors`) | `:2865-2867` |
| `server/index.ts:7075` (`directSendRefusal`, "restarting") | `:7065` |
| `server/index.ts:7094-7122`, `:7101-7108` (the dedupe of a send) | `:7082-7113` (a cancelled `sendId` `:7090`, a conflict `:7094` and `:7109`, the queued receipt `:7111`) |
| `server/index.ts:12408-12440`, `:12460-12492` (`POST /api/auth/pair`) | `:12444-12478` |
| `server/index.ts:12541-12544` (`/api/health` gives `{app}`) | `:12527-12529` |
| `server/index.ts:14780`, `:14782` (`listenHost`, `publishListenUrl`) | `:14753`, `:14755` |
| `server/request-auth.ts:50-68` (`SERVICE_ALLOW`) | `:59-77` |
| `server/request-auth.ts:125-126` (the `owner` default) | `:134-135` |
| `server/request-auth.ts:343-344`, `:376-480`, `:419` (`CLIENT_ALLOW`) | `:352-353`, `:392-496`, `:435` |
| `server/request-auth.ts:702-731`, `:711-714`, `:717-720` (`mutatingPublicRoute`, the MCP list) | `:766-795`, `:775-778` |
| `server/request-auth.ts:752-754` (`omb_sess_`), `:769-772`, `:774`, `:778` (renew) | `:816-818`, `:831-834`, `:842`, `:846` |
| `server/request-auth.ts:789-836`, `:804-820`, `:805-807`, `:824-829` (loopback) | `:859-906`, `:874-895`, `:875-877`, `:894` |
| `server/sessions.ts:176`, `:297-299`, `:331-332`, `:571` | `:195`, `:304-306`, `:341-343`, `:618`. `:1` does not move |
| `server/routes/threads.ts:543-547` (the search limit) | `:560-564` |
| `server/routes/bot-patch.ts:131-143`, `:134` | `:131-144`, `:134` |
| `server/host/grok-handoff.ts` lines 40 to 124 | minus 2. For example `:92` is `:90`, `:95-110` is `:93-108`, `:118-139` is `:116-135` |
| `server/host/grok-handoff.ts` lines from 128 | minus 4. For example `:129-135` is `:125-131`, `:136-137` is `:132-133`, `:141-150` is `:137-146`, `:147` is `:143`, `:152-155` is `:148-151`. `:125-126` (the mark) are gone, and `:127` is `:123`. Lines 1 to 34 do not move |

### Old notes

| Note | Result |
|---|---|
| batch 25 `security/lead.md:26-27` (EN5 and the broker /64 limit) | already in the file (batch 25 new facts 2 and 3) |
| batch 25 `team/G-mentions.md:60`: `GET /api/mcp/servers` and `/api/updates/clis` are in `mutatingPublicRoute` | already in the file (batch 25 new fact 2). The lines are now `server/request-auth.ts:775-778` and `:782`. `/api/updates/clis` is not a route of a tool: refused here again |
| batch 25 `team/D-coordination.md:25`: `scripts/mcp-server.ts` (`a9229c37c4`) for the bot API | refused: a list of files for another reader, with no fact. The file did not change in this range |
| batch 26 `engines/process.md:81` (catch-up after batch 26): `readStdioLines` feeds the gate, the proxies and the bridges | applied: new fact 5 lists each reader with its line |
| batch 26 `team/places-remote.md:103` (catch-up after batch 26): `server/sessions.ts` moved | the rows of this file are in the table above, and each was checked by its content (`:195`, `:304-306`, `:341-343`, `:618`). The lines of the note (`fixedTerm`, `renew`, `revoke`, `hasOtherPeople`) are not cited here |

### Not verified in this update

- The code path of the level of the hand-off turn itself. Only the
  reference document says that it is the owner's level
  (`docs/team-cloud.md:311`).
- Whether the hosted link runs on a Cloud home. If it does, only a Team
  Cloud confines the hand-off turn: the turn starts with the origin of an
  outside event, and `cloudGuestDrivenHandoff` is true for that origin
  only where `eventsConfined` is true (`server/host/outside-lineage.ts:78`,
  `:102-103`; `server/index.ts:7484`, `:7567`). (Corrected in batch 26:
  this line said "and on a Cloud that more than one person used".) On a
  personal Cloud that a guest used, the turn runs at the bot's own level
  and hands no level down (`server/host/outside-lineage.ts:86-98`,
  `:136`). On a solo Cloud it runs at its own level and hands the level
  down, as on a desktop (`:92`, `:136`). This is derived from the code,
  not run.
- `15d2d6af85` (the extension sign-in) and `4af3a242ed` change
  `server/request-auth.ts` and `server/sessions.ts`. Only the cited lines
  and the session checks were read.
