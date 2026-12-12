# Plan: MCP server for other tools

The proposals from the research file
[`../research/features/mcp-server.md`](../research/features/mcp-server.md)
(batch 19, wave 2, reference commit `eb9059671`, the tag v0.1.193).
Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.
The cited lines moved, and P1481 to P1485 are new, for the hosted link of v0.1.194.
Updated on 2026-12-07 to commit `68e42e6e61`, the tag v0.1.198 (batch 23).
The MCP server and the hosted link did not change. The section "Update to
`68e42e6e61` (v0.1.198), batch 23" at the end gives the lines that moved.
Updated on 2026-12-07 to commit `741b0e8684`, after v0.1.198 (batch 24).
For this feature only the limit of new hosted links changed. The section "Update to
`741b0e8684` (after v0.1.198), batch 24" at the end gives the facts.
Updated on 2026-12-09 to commit `551b3a887f`, after v0.1.199 (batch 25).
With a token, the MCP process now finds the port in a file of the data
folder. The section "Update to `551b3a887f` (v0.1.199 and after), batch
25" at the end gives the facts and the new proposal P1788.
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
  address works with no token (`server/request-auth.ts:790-792`), so each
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
  loopback works with no token (`server/request-auth.ts:790-792`). So each
  local process can read each conversation, search all messages and wait on
  each job. On a headless server with `owner` trust, each local process can
  run each tool with no token (`:125-126`, `:813-818`). Theme: "A secret or an
  access right in the wrong place" (v0.1.113).
- **Step:** the step of P1384. D10 already gives the rule.
- **Options:**
  - (a) Each call needs a paired token. Recommended: D10.
  - (b) Follow the reference: read tools on loopback with no token.
- **References:** `server/request-auth.ts:693-716`, `:774-821`,
  `docs/mcp-server.md:48-52`.

### P1386. A narrow scope for the MCP client (the step of P1384)

- **Problem in the reference:** one paired session has the scopes of the
  device. `update_bot_profile` and a model change for a whole bot need the
  `admin` scope (`server/routes/bot-patch.ts:129-141`), and the room members
  too (`server/routes/channels.ts:358-364`). So an MCP client that edits
  profiles holds full owner power, also on routes that the MCP never calls.
  Theme: "A secret or an access right in the wrong place".
- **Step:** the step of P1384.
- **Options:**
  - (a) A scope "mcp" that lists only the routes of the 20 tools.
    Recommended: the least power that the tools need.
  - (b) Follow the reference: the scopes of the device.
- **References:** `server/request-auth.ts:338-339`, `:371-474`,
  `:587-594`.

### P1387. A required `send_id` on each send (the step of P1384)

- **Problem in the reference:** `send_id` is optional in the schema. A
  client that sends again after a lost answer, with no `send_id`, sends a
  second message (`scripts/mcp-server.ts:189-204`, `:841`, `:929`). The server
  dedupes only when the id is there (`server/index.ts:7096-7124`). Theme:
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
  `:73-104`, `:163-171`.

### P1392. A read tool has no side effects (the step of P1384). A judgment call

- **Problem in the reference:** `list_available_models` is a "read" tool, but
  for an admin or a loopback caller each call clears the PATH cache and
  refreshes the model manifest (`server/routes/instances.ts:153-156`). Theme:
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

- no token during port discovery (`scripts/mcp-server.ts:112-114`;
  changed in v0.1.199: with a token, the port comes from `listen-url.json`.
  See P1788 and the section "Update to `551b3a887f`"), no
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
  deadline (`scripts/mcp-server.ts:755-780`, `server/routes/jobs.ts:73-104`,
  `:163-180`);
- the durable dedupe of a send by its id (`server/index.ts:7096-7124`), which
  is our D17.

### P1481. A decision: the hosted link for outside agents (with P1384)

- **Problem in the reference:** v0.1.194 adds a second MCP server, the
  reference MCP. An agent on any computer calls one address on the
  connected-apps service of the reference project, and the service relays
  each call to the desktop over one socket (`server/grok-link.ts:1-7`,
  `cloudflare/composio-broker/src/grok-link.ts:24-71`). On the same day, the
  link and the hand-off were removed and brought back 12 minutes later
  (`32c9432277`, `3a1718652b`, both first in v0.1.194). Theme: "A feature
  added, then removed or reversed" (changelog section 5, examples in section 6). This is also a scope decision: we plan no
  hosted service (D14).
- **Step:** none. Decide it with P1384 and P1371.
- **Options:**
  - (a) Not planned. Recommended: it needs a public relay that the project
    runs, and our D14 has no HTTP server.
  - (b) A later step: a relay and a `bot-core` hand-off, with P1482 to P1485.
- **References:** `docs/research/features/mcp-server.md` section 3.8,
  `cloudflare/composio-broker/README.md:177-235`.

### P1482. A handed-off task that a restart does not lose (the step of P1481)

- **Problem in the reference:** the host keeps the handed-off tasks in a map
  in memory, and the link keeps their ids in a set in memory
  (`server/host/grok-handoff.ts:92`, `server/grok-move-mcp.ts:145-148`).
  After a restart the address is the same, but `task_status` refuses each
  older task (`server/grok-move-mcp.ts:401-402`). The agent cannot read the
  result of work that ran. Theme: "State lost at a restart or a crash"
  (v0.1.24, v0.1.165).
- **Step:** the step of P1481. The store of step 8 and the runtime of step 13
  give the record.
- **Options:**
  - (a) The hand-off is an assignment row with the link that made it.
    Recommended.
  - (b) Follow the reference.
- **References:** `server/host/grok-handoff.ts:118-155`,
  `server/grok-handoff.e2e.test.ts:169-196`.

### P1483. An idempotency key on `hand_off_task` (the step of P1481)

- **Problem in the reference:** `hand_off_task` has no request id
  (`server/grok-move-mcp.ts:196-208`). After 40 s with no answer, the agent
  reads that "the task may have started" (`:421`,
  `cloudflare/composio-broker/src/grok-link-relay.ts:117`). An agent that
  calls again starts a second task on the main bot. Theme: "The same work
  done or delivered two times, or lost" (v0.1.108, v0.1.193).
- **Step:** the step of P1481.
- **Options:**
  - (a) An optional `request_id`. A second call with the same id returns the
    first task id (decision D17). Recommended.
  - (b) Follow the reference.
- **References:** `server/grok-move-mcp.ts:351-376`.

### P1484. A credential that is not in the address (the step of P1481)

- **Problem in the reference:** the key in the address is the only
  credential of a caller, and it stays the same for the life of the link
  (`cloudflare/composio-broker/src/grok-link.ts:18`,
  `server/grok-link.ts:74`). The README says that traces "may still record
  request URLs" (`cloudflare/composio-broker/README.md:212-215`). To change
  the key, the person turns the link off and on, and each agent needs the
  new address. Theme: "A secret or an access right in the wrong place"
  (v0.1.19: credentials in "process arguments").
- **Step:** the step of P1481.
- **Options:**
  - (a) A bearer token in a header, which the person can change and which
    keeps the address. Recommended.
  - (b) Follow the reference: the key in the address. A judgment call: some
    MCP clients take only an address.
- **References:** `shared/grok-link.ts:6-22`,
  `cloudflare/composio-broker/src/index.ts:886`.

### P1485. The bot roster only for a caller that needs it (the step of P1481). A judgment call

- **Problem in the reference:** `move_status` gives each holder of the key
  the names and jobs of up to 30 bots (`server/grok-move-mcp.ts:338-346`,
  `server/host/grok-handoff.ts:113-116`). A leaked address tells a stranger
  who the team is. Theme: "A secret or an access right in the wrong place"
  (v0.1.193, v0.1.194).
  The agent uses the names for `to_bot`, so the reference has a reason.
- **Step:** the step of P1481.
- **Options:**
  - (a) Only the names, with no jobs, or a roster that the person turns on.
  - (b) Follow the reference.
- **References:** `server/grok-move-mcp.ts:106`, `:196-208`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". `scripts/mcp-server.ts`, the
projection and the hosted link did not change. No proposal is now wrong,
and this update makes no new proposal.

### New facts for the proposals that exist

- **P1385** (a token for each tool): on the packaged desktop the list of
  loopback routes that need the window grows by two, `/api/updates/engines`
  and `/api/updates/hold` (`server/request-auth.ts:706-709`). Each other
  GET from loopback still works with no token (`:794-796`).
- **P1387** (a required `send_id` on each send): since v0.1.198 a new room
  conversation gets 409 `restarting` while an update holds the restart
  (`server/routes/channels.ts:213-214`). A retry with the same `send_id`
  that finds the task still gets it (`:206-211`). So a client that always
  sends `send_id` can retry after the restart with no second task.

### Lines that moved

From `26a102f16` to `68e42e6e61`:

- `server/request-auth.ts:790-792` is `:794-796`. `:693-716` is
  `:693-720`. `:774-821` is `:778-825`. `:338-339` and `:371-474` do not
  move.
- `server/headless/main.ts:142`, `:190` are `:143`, `:191`.
- `server/routes/bot-patch.ts:129-141` is `:130-142`.
- `server/routes/channels.ts:358-364` is `:362-368`.
- `server/index.ts:7096-7124` and `server/bot-box/env.test.ts:104-115` do
  not move.


## Update to `741b0e8684` (after v0.1.198), batch 24

The research file has the changes in its section "Changes up to
`741b0e8684` (after v0.1.198)". `scripts/mcp-server.ts`, the projection
and the desktop side of the hosted link did not change. No proposal is now
wrong, and this update makes no new proposal.

### New facts for the proposals that exist

- **P1385** (a token for each tool): each GET from loopback still works
  with no token (`server/request-auth.ts:803-805`). The list of loopback
  routes that need the window is at `:702-729`, with the two update routes
  at `:715-718`.
- **P1386** (a narrow scope for the MCP client): the list of `CLIENT_ALLOW`
  adds `POST /api/bots/:id/skill-review` (`server/request-auth.ts:419`).
  The MCP tools do not call it.
- **P1484** (a credential that is not in the address): the service now
  limits new links by the caller's address only, not by the address and
  the user agent (`cloudflare/composio-broker/src/grok-link.ts:60-64`,
  `cloudflare/composio-broker/src/index.ts:441-444`; `f3d952b8d1`). The
  key in the address stays the same (`grok-link.ts:18`). The limit does not
  change the problem of P1484.

### Lines that moved

From `68e42e6e61` to `741b0e8684`:

- `server/request-auth.ts:794-796` is `:803-805`. `:693-720` is
  `:702-729`. `:706-709` is `:715-718`. `:778-825` is `:787-834`.
  `:338-339` is `:343-344`. `:371-474` is `:376-480`.
- `server/routes/bot-patch.ts:130-142` is `:131-143`.
- `server/index.ts:7096-7124` is `:7095-7123`.
- `cloudflare/composio-broker/src/index.ts:886` is `:887`.
- `server/headless/main.ts`, `server/routes/channels.ts` and
  `server/grok-link.ts` did not change.


## Update to `551b3a887f` (v0.1.199 and after), batch 25

The research file has the changes in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". The three commits of this batch are in
v0.1.199. The projection and the desktop side
of the hosted link did not change. One fact of P1394 is now wrong (marked
in place), and this update makes one new proposal, P1788.

### New facts for the proposals that exist

- **P1384** (the scope): option (b) gives a local transport in the data
  folder. The reference now does a part of this. The server writes the
  port that it bound to `listen-url.json` in the data folder, with mode
  0600 (`server/listen-url.ts:19-33`). With a token and no address, the
  MCP process reads that file before each request
  (`scripts/mcp-base-url.ts:122-140`). P1788 is about how the client proves
  the server.
- **P1385** (a token for each tool): on the packaged desktop, a loopback
  `GET /api/mcp/servers` with no token now gets 403, because the list
  holds the keys in the addresses and arguments of the person's servers
  (`server/request-auth.ts:711-714`, `:805-807`; `016ad5873d`). Each other
  GET of the tools from loopback still works with no token. So the
  reference closes routes one at a time, when a route holds a secret. D10
  (option a) closes all of them.
- **P1394** (the rest follows the reference): the first item is now
  wrong. With a token and no address, the process sends the token to the
  port in `listen-url.json`, after a health check with no token that
  checks only the app name (`scripts/mcp-base-url.ts:85-97`, `:131`).
  The other items do not change. The token is still only in the
  environment, and it is never logged (`scripts/mcp-base-url.ts:47-53`).
  A bot box still never gets it (`server/bot-box/env.test.ts:107-118`).
- **P1484** (a credential that is not in the address): the service now
  counts an IPv6 caller by its /64, for new links and new installations
  (`cloudflare/composio-broker/src/common.ts:76-92`,
  `cloudflare/composio-broker/src/grok-link.ts:60-62`). The key in the
  address stays the same. The limit does not change the problem of P1484.

### New proposals

#### P1788. The MCP client proves the core before it sends the token (the step of P1384, if (b))

- **Problem in the reference:** with a token and no address, the MCP
  process sends the token to the port that `listen-url.json` names. Before
  that, it checks only that `/api/health` answers `app: "<product>"`
  (`scripts/mcp-base-url.ts:85-97`, `:122-135`). The server gives that
  answer to each caller with no sign-in (`server/index.ts:12541-12544`).
  So a local process that takes the port after a crash, while the recorded
  pid lives, gets the token (derived from the code, not run). The branch
  had a health challenge with a nonce and a proof on disk. The review
  removed it, and the trust "rests on the file alone" (the message of
  `a9229c37c4`). Theme: "A secret or an access right in the wrong place".
- **Step:** the step of P1384, only if P1384 takes option (b).
- **Options:**
  - (a) A Unix socket or a named pipe whose path is in the data folder.
    The OS checks who can open it, and no other process can take a port.
    Recommended: it is P1384 option (b), with no port to prove.
  - (b) A port file and a challenge: the core proves that it knows a
    secret in the data folder before the client sends the token. This is
    the design that the reference removed.
  - (c) Follow the reference: a port file and a health check of the app
    name.
- **References:** `server/listen-url.ts:1-4`, `:43-68`,
  `scripts/mcp-base-url.ts:119-140`, `docs/mcp-server.md:68-73`,
  `docs/mcp-server.md:117-124`.

### Lines that moved

From `741b0e8684` to `551b3a887f`:

- The code that finds the server moved to `scripts/mcp-base-url.ts`:
  `scripts/mcp-server.ts:9-30` is `scripts/mcp-base-url.ts:6-27`.
  `:36-38` is `:33-35`. `:52-58` is `:47-53`. `:112-114` is `:123`, in the
  new `resolveBaseUrl` (`:122-140`).
- The other lines of `scripts/mcp-server.ts` from line 124 move by -101.
  `:2-3` does not move. `:189-204` is `:88-103`. `:734-740` is `:633-639`.
  `:755-780` is `:654-679`. `:782-1183` is `:681-1082`. `:841` is `:740`.
  `:929` is `:828`. `:1360-1396` is `:1259-1295`.
- `server/request-auth.ts:803-805` is `:805-807`. `:702-729` is
  `:702-731`. `:715-718` is `:717-720`. `:787-834` is `:789-836`.
  `:343-344`, `:376-480` and `:419` do not move.
- `server/index.ts:7095-7123` is `:7094-7122`.
- `server/bot-box/env.test.ts:104-115` is `:107-118`.
- `docs/mcp-server.md:122-148` is `:125-151`.
- `cloudflare/composio-broker/src/grok-link.ts:60-64` is `:60-62`.
  `cloudflare/composio-broker/src/index.ts:441-444` is `:442-444`, and
  `:887` is `:886`.
- `server/routes/bot-patch.ts`, `server/routes/channels.ts`,
  `server/routes/jobs.ts`, `server/send-idempotency.ts` and
  `server/grok-link.ts` did not change.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201), batch 26

The research file has the changes in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". The two commits of this batch
(`0db1c787b2`, `06283592b4`) do not change the stdio server or the hosted
link. Other commits of the range change three facts that the proposals
use. No proposal of this file is now wrong. This update makes one new
proposal, P1842.

### New facts for the proposals that exist

- **P1386** (a narrow scope for the MCP client). The problem is still in
  the reference. `372ee8c9fb` (v0.1.201) lets the owner's phone, through
  the desktop companion, set the approval level, the backup AIs and the
  MCP servers of a bot (`server/request-auth.ts:678-687`,
  `server/routes/bot-patch.ts:135`). A session with only the `client`
  scope still gets 403 for these fields (`server/request-auth.ts:92-94`,
  `server/routes/bot-patch.ts:143`). So the reference widens one device
  kind, not the scope.
- **P1390** (a maximum line length on stdin). The reader now decodes with
  `TextDecoder`, because `node:string_decoder` aborted the process on
  Node 24.22 (`server/stdio-lines.ts:3-4`, `:8`; `b0b1bb2148`). The
  buffer still has no limit (`:13-22`). The problem of P1390 does not
  change. The same reader also reads the output of an MCP server that the
  gate starts (`server/mcp-gate.ts:251`, `:416`), and six more bridges and
  proxies use it (research file, new fact 5 of the section "Changes up
  to `3597bf62b6`"). So the words "the client is the person's own app" are
  true only for this server: a limit in the shared reader also limits
  output that a server of another party writes. (Added in the catch-up
  after batch 26.)
- **P1481** (the hosted link). Since v0.1.201 a task that an outside agent
  hands off on a desktop can hand the level of a Chief's conversation down
  to teammates (`server/host/outside-lineage.ts:136`,
  `server/host/delegated-level.ts:49-57`; `fc917b752e`). v0.1.194 added
  the link with the rule that a hand-off "hands no level down". This is a
  second reason for option (a) of P1481. If we do option (b), P1842 applies.

### New proposals

#### P1842. A task from outside never hands a level down (the step of P1481, if (b))

- **Problem in the reference:** at v0.1.194 the host of a hand-off marked
  its conversation before the turn, so that the task "hands no level
  down" (`server/host/grok-handoff.ts:3-8` at `551b3a887f`). v0.1.201
  removes the mark and confines the work of an outside event only on a
  Team Cloud (`server/host/outside-lineage.ts:1-6`, `:78`). Off a Cloud,
  `handsNoLevel` is false for the hand-off turn (`:136`). The level of a
  Chief of Staff then flows to each teammate that gets the work
  (`server/host/delegated-level.ts:49-57`). The main bot of a hand-off is
  the default bot or the Chief (`server/host/grok-handoff.ts:67-70`). The
  test asserts it: "off a Cloud its level is the owner's, so it hands
  that down as their own work would" (`server/host/grok-handoff.test.ts:73-74`).
  So an agent on any computer that has the link address can start work
  that a teammate runs at Full access (derived from the code, not run).
  Theme: "The approval model changed" (changelog section 5).
- **Why:** better than the reference. The origin of the work decides the
  level, not the kind of install. A person who wants a level for outside
  work sets it on the bot that takes the work.
- **Step:** the step of P1481, only if P1481 takes option (b).
- **Options:**
  - (a) Work with an outside origin never takes a level from a Chief, on
    each install. The runtime in `bot-core` keeps the origin on each
    hand-off row and refuses the level with a typed refusal.
    Recommended.
  - (b) Follow the reference: no level on a Team Cloud, the owner's level
    elsewhere.
- **References:** `server/host/grok-handoff.ts:3-5`, `:123`,
  `server/host/outside-lineage.ts:75-78`, `:136`,
  `server/host/delegated-level.ts:1-2`, `:49-57`,
  `server/host/grok-handoff.test.ts:68-76`.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/request-auth.ts:805-807` is `:875-877`. `:702-731` is
  `:766-795`. `:711-714` and `:717-720` are `:775-778`. `:789-836` is
  `:859-906`. `:343-344` is `:352-353`, `:376-480` is `:392-496`, and
  `:419` is `:435`.
- `server/index.ts:12541-12544` is `:12527-12529`. `:7094-7122` is
  `:7082-7113`.
- `server/host/grok-handoff.ts:92` is `:90`. `:113-116` is `:111-114`.
  `:118-155` is `:116-151`.
- `server/routes/bot-patch.ts:129-141` is `:129-144`.
- `scripts/mcp-server.ts`, `scripts/mcp-base-url.ts`,
  `server/listen-url.ts`, `server/routes/jobs.ts`,
  `server/send-idempotency.ts`, `server/grok-link.ts`,
  `server/grok-move-mcp.ts` and the files of the hosted link in
  `cloudflare/composio-broker/src/` did not change.
