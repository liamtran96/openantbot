# The MCP server for other tools

The row of [`reference-features.md`](../reference-features.md):
"`mcp-server.md`: The project as an MCP server over stdio, for other tools:
run modes, a paired token for tools that change state, port discovery, the
tools, caps". Part 33. Group: no (not planned). Crate: none yet.

The reference project is at commit `eb9059671` (the tag v0.1.193). All paths
in this file are paths of the reference project, unless a path starts with
`crates/` or `docs/` of this repository.

This batch reads the backend only (`MEMORY.md`, 2026-12-02). The author
permitted `scripts/mcp-server.ts` and `scripts/mcp-message-projection.ts`,
because they are the feature. Nobody read `src/`, `electron/`, the locales or
the styles. `electron/server-address.mjs` is imported by the MCP server, and
it was not read (section 9).

The other feature of part 33, the bot API, is in [`bot-api.md`](bot-api.md).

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
  `server/request-auth.ts:714-716`).
- **Port discovery:** how the process finds the server. It tries three fixed
  ports on `127.0.0.1` (`scripts/mcp-server.ts:36-38`).
- **Job:** the state of the work under one conversation, with its hand-offs.
  The server computes it (`server/job-view.ts:6-7`).
- **Long poll (held request):** the server keeps a request open until the job
  changes or a time ends, so the client does not ask again and again
  (`server/routes/jobs.ts:120-150`).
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

## 3. How it works

### 3.1 Start and find the server

1. The MCP client starts the process in one of three ways
   (`docs/mcp-server.md:17-106`):
   - `openmausbot mcp` from the npm package (`server/headless/main.ts:142`,
     `:190`).
   - `pnpm --dir <path> mcp` in a source checkout (`package.json:37`).
   - the binary of the installed desktop app with `ELECTRON_RUN_AS_NODE=1`,
     on the bundled `mcp-server.js`.
2. The module reads its settings when it loads
   (`scripts/mcp-server.ts:32-38`):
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
      looks again, also when the server moves to another port.
   2. A token with no address and no port: it throws "Set OPENMAUSBOT_URL or
      OMB_PORT when using OPENMAUSBOT_TOKEN so credentials are never sent
      during port discovery".
   3. Else it tries the configured address, or the ports 8799, 18799 and
      28799 in that order (`:36-38`, `:90-108`).
5. Each try is `GET /api/health` with a time limit of at most 2 s. Only an
   answer with `app === "openmausbot"` counts (`:95-101`). With no sign-in,
   the server answers only `{app: "openmausbot"}`: "a stranger learns only
   the app name" (`server/index.ts:12491-12494`). A foreign process on 8799
   is skipped (test `server/mcp-server.test.ts:727-734`).
6. All tries fail: "Could not find a running OpenMausBot server. " and the
   failures (`scripts/mcp-server.ts:107`).

No file in the data folder gives the port. The headless CLI has the same
three ports (`server/headless/client.ts:24`).

### 3.2 Which calls need the token

The process sends the token on each request when `OPENMAUSBOT_TOKEN` is set
(`scripts/mcp-server.ts:52-58`). It never writes or logs the token. Its only
log is stderr, and no log line has the headers (`:41-43`). The server
decides what each call may do:

1. A bearer that starts with `omb_sess_` is a session
   (`server/request-auth.ts:714-716`). Any other bearer is ignored, and the
   request is judged as a loopback request.
2. A session made in a browser (`cookieOnly`): 401 "this session belongs to
   a browser; sign in with a pairing code" (`:728`). A session must have the
   scope of the route, else 403 (`:735-738`). Each use renews the session
   (`:740`).
3. A bad or expired session token never falls back to loopback: 401 "this
   session has expired or was revoked; pair this device again" (`:744-749`).
4. The packaged desktop: the server holds a desktop token from the Electron
   parent (`server/index.ts:1441-1452`). A loopback request with no session
   may then use only the GET routes. Each "mutating public route" with no
   desktop header gets 403 "forbidden: this change must come from the
   desktop app or a paired device" (`server/request-auth.ts:670-693`,
   `:767-769`). So the read tools work with no token, and the tools that
   POST or PATCH need the token. This is "a paired session for tools that
   create, change, send, switch, interrupt, or run anything"
   (`docs/mcp-server.md:48-50`).
5. A shared or hosted server with `service` trust: a loopback request with no
   session may use only `SERVICE_ALLOW` (`server/request-auth.ts:46-64`,
   `:770-786`). That list has no `/api/threads/:id/job`, no `/api/search`,
   no `/api/instances`, no `POST /api/bots/:id/messages` and no
   `/api/groups/...`. So most tools fail there with no token. The process
   turns that 403 into the text "This is a shared server, so a program on it
   without a paired session token may only check its health. Set
   OPENMAUSBOT_TOKEN to a paired session (openmausbot connect), ..."
   (`scripts/mcp-server.ts:76-78`).
6. A headless self-hosted server with `owner` trust (the default there,
   `server/request-auth.ts:121-122`): a loopback request with no session gets
   the scopes `admin` and `client` (`:788`). Each tool works with no token.
7. A paired device with only the `client` scope:
   - it may reach each route that the tools use
     (`server/request-auth.ts:352-451`).
   - but `PATCH /api/bots/:id` allows only "look" fields at the level
     "chat". So `update_bot_profile` and a model change for the whole bot
     get 403 "this session may change how a bot looks, not ..."
     (`server/routes/bot-patch.ts:129-141`).
   - and `PATCH /api/groups/:id` with members or a default responder needs
     the `admin` scope (`server/routes/channels.ts:345-351`).
8. Pairing: `POST /api/auth/pair` with `{code, label}` gives
   `{token, session, environment}` (`server/index.ts:12410-12442`). Sessions
   are 256-bit, and the server keeps only their SHA-256. A pairing code is
   60-bit, used one time, and lasts 10 minutes, or up to a day when asked
   (`server/sessions.ts:1`, `:145`, `:488`). The person removes a device in
   Settings → Devices (`docs/mcp-server.md:78-80`).

### 3.3 The HTTP client

1. The time limit is 30 s. `OPENMAUSBOT_MCP_TIMEOUT_MS` changes it when the
   value is from 1,000 to 120,000 ms (`scripts/mcp-server.ts:45-50`).
2. `fetchJson` joins the time limit and the cancel signal of the call
   (`:69-71`).
3. A 403 with no token gets a clear text: the shared-server text when the
   body says "on this shared server", else "OpenMausBot refused this request
   because the installed desktop app requires a paired session token. Set
   OPENMAUSBOT_TOKEN ..." (`:76-80`).
4. Each other error: "OpenMausBot API error (<status>): <body text>". The
   body of the server goes to the MCP client as it is (`:81`).
5. A 2xx answer that is not JSON: "OpenMausBot API returned a non-JSON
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
     `serverInfo {name: "openmausbot-mcp", version: "1.1.0"}` and the
     instructions "Use bounded read tools before mutating the OpenMausBot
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
| `get_system_health` | read | `GET /api/health`, must be `app === "openmausbot"`. Answers `{status: "connected", endpoint, app, packaged}` (`:794-803`) |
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

1. An id must match `^[\w-]+$`, else "is not a valid OpenMausBot ID"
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
  client (`server/index.ts:2858-2862`).
- `list_available_models` loses `cli`, `cliCandidates` and `install` (test
  `server/mcp-server.test.ts:522-532`).

Edge case: `list_available_models` is marked "read", but for an admin or a
loopback caller the route clears the PATH cache and refreshes the model
manifest on each call (`server/routes/instances.ts:140-143`).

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
   - a bad `scope`, `since` or `wait`: 400 (`:100-111`).
   - a thread that the reader cannot see: 404 "no such conversation"
     (`:116-119`).
   - a client that closes the connection ends the hold (`:141`, `:149`).
   - after the hold, the server checks again that the session is live and
     that the reader can see the thread (`:154-161`).
4. A 404 with no "no such conversation": "This OpenMausBot server cannot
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
   (`server/send-idempotency.ts:16-24`, `server/routes/tasks.ts:212-218`).
3. A message send (`server/index.ts:7103-7131`):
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
  (`server/sessions.ts:1`, `:262-264`, `:296-297`).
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
| Discovery ports | 8799, 18799, 28799 | `scripts/mcp-server.ts:36-38` |
| `DEFAULT_REQUEST_TIMEOUT_MS` | 30 s (1 to 120 s by setting) | `:45-50` |
| The probe time limit | at most 2 s | `:95-97` |
| The hold of one job request | at most 20 s | `:761-762` |
| `timeout_seconds` | 1 to 120, default 30 | `:400`, `:1054` |
| `JOB_WAIT_MAX_MS` | 25 s | `server/routes/jobs.ts:14` |
| Messages of a read | 1 to 200, default 30 | `scripts/mcp-server.ts:182`, `:474-477` |
| Search hits | 1 to 100, default 40 | `:384`, `server/routes/threads.ts:543-547` |
| `send_id` | 16 to 80 of `[A-Za-z0-9_-]` | `server/send-idempotency.ts:6-14` |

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
  browser origin) into "<room>"" (`server/routes/channels.ts:478-484`).
- **To stderr:** lines `[openmausbot-mcp] ...`: the start, "MCP client
  initialized session" and each error (`scripts/mcp-server.ts:41-43`,
  `:1281`, `:1341`, `:1363`).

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

## 7. Ours compared

| Part | Reference | Ours |
|---|---|---|
| Plan | Group "no". No step | No step. D14: "No HTTP server in the plan". D10: each listener on `127.0.0.1`, and "A request is never trusted because of its network address alone" |
| The stdio process | `scripts/mcp-server.ts` (TypeScript, JSON-RPC by hand) | None. It would be a subcommand of `bot-cli`, the only composition root, like `openmausbot mcp` |
| The tool list and the projection | `scripts/mcp-server.ts:153-472`, `scripts/mcp-message-projection.ts` | None. The types of the answers would be in `bot-protocol` |
| The server API that it calls | `/api/...` on the app port | None. D14 has no HTTP server. If the desktop core runs in the same process (D10), an MCP subcommand needs a local transport to reach it |
| Sign-in and scopes | `server/request-auth.ts`, `server/sessions.ts` | None. See [`security-model.md`](security-model.md) |
| The job view and the long poll | `server/job-view.ts`, `server/routes/jobs.ts` | The runtime in `bot-core` (step 13) owns the work state. A job view would read it |
| Idempotent sends | `server/send-idempotency.ts` | D17: the caller makes each identifier, and a write with the same id is a no-op (`bot-core`, step 8) |
| Our own MCP server for engines | the `agents` server, another server (`agent-tools.md` section 3.1) | Step 12: "Our own tools for engines, given as an MCP server". Do not mix the two |

Our crates have no code for this feature (`crates/bot-cli/src/main.rs` is a
skeleton).

## 8. Where we can be better

These points are for a later step, if the author plans the feature.

1. **A token for each tool, also the read tools.**
   - Problem in the reference: on the packaged desktop, each GET from
     loopback works with no token (`server/request-auth.ts:767-769`). So
     each local process can read each conversation, search all messages and
     wait on each job. On a headless server with `owner` trust, each local
     process can run each tool with no token (`:121-122`, `:788`).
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
     (`server/routes/instances.ts:140-143`).
   - Theme: none. A judgment call.
9. **The tool list in the document comes from the code.**
   - Problem in the reference: the code has 20 tools, the document has 19.
     `edit_bot_message` is missing (`docs/mcp-server.md:124-128`,
     `scripts/mcp-server.ts:427-446`). The document also does not name the
     receipts `queueId` and `steered`
     (`scripts/mcp-message-projection.ts:11-12`).
   - Theme: none. Our D19 (one page for each feature) would keep the page
     correct.

Problems of changelog section 5 that the reference has here:

- **A secret or an access right in the wrong place:** points 1 and 2. The
  good parts: the token is never sent while the process looks for the port
  (`scripts/mcp-server.ts:112-114`), credentials in the address are refused,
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
  `timed-out`, and the client must ask again.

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
- `server/mcp-server-app.ts` belongs to another feature. It maps an outside
  MCP server that a bot uses to a curated connected app, by its address or
  its name only (`server/mcp-server-app.ts:1-52`). It does not touch this
  process. The facts belong in
  [`custom-mcp-servers.md`](custom-mcp-servers.md) or
  [`connected-apps.md`](connected-apps.md) (see the last step of the batch
  report).
