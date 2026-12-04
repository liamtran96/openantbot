# Plan: MCP server for other tools

The proposals from the research file
[`../research/features/mcp-server.md`](../research/features/mcp-server.md)
(batch 19, wave 2, reference commit `eb9059671`, the tag v0.1.193).
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Steps:** none yet. The row is in the group "no". P1384 decides the
  scope, and the other proposals go to the step that it gives. The bot API
  is in [`bot-api.md`](bot-api.md), with the list of changes to
  `README.md` and `decisions.md` and the facts for other research files of
  both features.
- **State:** all open. Decide P1384 (the scope) first.
- **The main finding:** on the packaged desktop, each GET from the loopback
  address works with no token (`server/request-auth.ts:767-769`), so each
  local process can read each conversation. That differs from our D10
  (P1385). `send_id` is optional, so a retry after a lost answer sends a
  second message (`scripts/mcp-server.ts:841`, `:929`).

## Proposals

### P1384. A decision: the scope of the MCP server for other tools (`docs/decisions.md`)

- **Problem in the reference:** the MCP server is a separate stdio process
  that calls the HTTP API of the running server (`scripts/mcp-server.ts:2-3`,
  `:36-38`, `:782-1183`). Our D14 has no HTTP server
  (`docs/decisions.md:415`), and the core runs inside the Tauri app (D10).
  So a later `bot-cli mcp` command would have no way to reach the running
  core. This is a scope decision, not a release problem.
- **Step:** none. Decide it with P1371 (one decision for part 33 is possible).
- **Options:**
  - (a) Not planned. Recommended.
  - (b) A later step: a local transport (for example a Unix socket or a named
    pipe in the data folder, with a token) and a `bot-cli mcp` subcommand.
  - (c) The desktop core serves MCP over stdio itself. It cannot: the MCP
    client starts its own process.
- **References:** `docs/mcp-server.md:3-31`, `scripts/mcp-server.ts:1360-1396`,
  `server/headless/main.ts:142`, `:190`.

### P1385. A token for each tool, also the read tools (the step of P1384, with D10)

- **Problem in the reference:** on the packaged desktop, each GET from
  loopback works with no token (`server/request-auth.ts:767-769`). So each
  local process can read each conversation, search all messages and wait on
  each job. On a headless server with `owner` trust, each local process can
  run each tool with no token (`:121-122`, `:788`). Theme: "A secret or an
  access right in the wrong place" (v0.1.113).
- **Step:** the step of P1384. D10 already gives the rule.
- **Options:**
  - (a) Each call needs a paired token. Recommended: D10.
  - (b) Follow the reference: read tools on loopback with no token.
- **References:** `server/request-auth.ts:670-693`, `:751-789`,
  `docs/mcp-server.md:48-52`.

### P1386. A narrow scope for the MCP client (the step of P1384)

- **Problem in the reference:** one paired session has the scopes of the
  device. `update_bot_profile` and a model change for a whole bot need the
  `admin` scope (`server/routes/bot-patch.ts:129-141`), and the room members
  too (`server/routes/channels.ts:345-351`). So an MCP client that edits
  profiles holds full owner power, also on routes that the MCP never calls.
  Theme: "A secret or an access right in the wrong place".
- **Step:** the step of P1384.
- **Options:**
  - (a) A scope "mcp" that lists only the routes of the 20 tools.
    Recommended: the least power that the tools need.
  - (b) Follow the reference: the scopes of the device.
- **References:** `server/request-auth.ts:322-323`, `:352-451`,
  `:564-571`.

### P1387. A required `send_id` on each send (the step of P1384)

- **Problem in the reference:** `send_id` is optional in the schema. A
  client that sends again after a lost answer, with no `send_id`, sends a
  second message (`scripts/mcp-server.ts:189-204`, `:841`, `:929`). The server
  dedupes only when the id is there (`server/index.ts:7103-7131`). Theme:
  "The same work done or delivered two times, or lost" (v0.1.108).
- **Step:** the step of P1384.
- **Options:**
  - (a) A required `send_id` in the schema (decision D17).
  - (b) Follow the reference. A judgment call: an MCP client may not keep an
    id for its retry, so (a) helps only a careful client.
- **References:** `server/send-idempotency.ts:6-82`, `scripts/mcp-server.ts:734-740`.

### P1388. A `stopId` on each interrupt (the step of P1384)

- **Problem in the reference:** the server has one-time Stop receipts
  (`server/send-idempotency.ts:84-123`), but `interrupt_conversation` sends
  only `{threadId}` (`scripts/mcp-server.ts:1173-1176`). A second interrupt is
  not deduplicated and can stop a turn that started after the first one (an
  inference). Theme: "The same work done or delivered two times, or lost".
- **Step:** the step of P1384.
- **Options:** (a) the tool sends a `stopId` (made from a `stop_id` input, or
  made by the process); (b) follow the reference.
- **References:** `scripts/mcp-server.ts:1154-1178`.

### P1389. Refuse a `tools/call` with no id (the step of P1384). A judgment call

- **Problem in the reference:** a `tools/call` sent as a notification runs the
  tool, also a tool that changes state, and answers nothing
  (`scripts/mcp-server.ts:1313-1323`). The client cannot know that it ran.
  Theme: "The same work done or delivered two times, or lost". A correct
  client always sends an id.
- **Step:** the step of P1384.
- **Options:** (a) ignore a `tools/call` with no id; (b) follow the reference.
- **References:** `scripts/mcp-server.ts:1201-1358`.

### P1390. A maximum line length on stdin (the step of P1384). A judgment call

- **Problem in the reference:** `readStdioLines` keeps all text until a
  newline (`server/stdio-lines.ts:13-22`). A client that never sends a
  newline makes the memory grow with no limit. Theme: "Memory and the number
  of processes". The client is the person's own app.
- **Step:** the step of P1384.
- **Options:** (a) a limit (for example 1 MB) and -32700 for a longer line;
  (b) follow the reference.
- **References:** `server/stdio-lines.ts:1-41`.

### P1391. A pause between job requests (the step of P1384). A judgment call

- **Problem in the reference:** against a server that ignores `wait`, the loop
  of `waitForJob` asks again with no pause until the deadline
  (`scripts/mcp-server.ts:765-779`). Theme: "One slow or stuck part blocks all
  the others" (v0.1.149: "the server could use all its CPU re-checking the
  queue"). Our server would honour `wait`, so the risk is small.
- **Step:** the step of P1384.
- **Options:** (a) a minimum gap between two requests; (b) follow the
  reference.
- **References:** `scripts/mcp-server.ts:755-780`, `server/routes/jobs.ts:14-16`,
  `:120-150`.

### P1392. A read tool has no side effects (the step of P1384). A judgment call

- **Problem in the reference:** `list_available_models` is a "read" tool, but
  for an admin or a loopback caller each call clears the PATH cache and
  refreshes the model manifest (`server/routes/instances.ts:140-143`). Theme:
  none.
- **Step:** the step of P1384.
- **Options:** (a) the list route only reads, and a refresh is its own
  action; (b) follow the reference.
- **References:** `scripts/mcp-server.ts:447-456`, `:1139-1152`.

### P1393. The tool list in the document comes from the code (the step of P1384). A judgment call

- **Problem in the reference:** the code has 20 tools and the document has
  19. `edit_bot_message` is missing (`docs/mcp-server.md:124-128`,
  `scripts/mcp-server.ts:427-446`). The document also does not name the
  receipts `queueId` and `steered` (`scripts/mcp-message-projection.ts:11-12`).
  Theme: none.
- **Step:** the step of P1384. D19 (one page for each feature) applies.
- **Options:** (a) a test that compares the tool names of the page and the
  code; (b) follow the reference.
- **References:** `docs/mcp-server.md:122-148`.

### P1394. The rest of the MCP server follows the reference

If P1384 plans the feature, these parts follow the reference:

- no token during port discovery (`scripts/mcp-server.ts:112-114`), no
  credentials in the address, plain `http` only to loopback and private
  networks (`:9-30`);
- the token only in the environment of the MCP client, never logged, never
  in a bot box (`:52-58`, `server/bot-box/env.test.ts:104-115`);
- the projection that removes approval keys, grant keys and pixels
  (`scripts/mcp-message-projection.ts:17-26`, `:84`), so the MCP client
  cannot answer an approval;
- the deliberate limits: no approvals, no grants, no delete, no credentials,
  no computer control (`docs/mcp-server.md:14-15`);
- the long poll with a hold under the HTTP time limit, and an end at the
  deadline (`scripts/mcp-server.ts:755-780`, `server/routes/jobs.ts:120-161`);
- the durable dedupe of a send by its id (`server/index.ts:7103-7131`), which
  is our D17.
