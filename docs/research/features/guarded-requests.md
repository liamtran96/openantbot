# Guarded requests: guarded messages, external runtimes and loopback trust

The reference project is at commit `eb9059671` (the tag v0.1.193). Batch 19,
wave 2. Group "no", step "not planned" in
[`../../plan/README.md`](../../plan/README.md). Only the backend was read
(`MEMORY.md`, 2026-12-02).

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. Batch 20
read only the range `eb9059671..26a102f16`. Each `path:line` of this file
is now at `26a102f16` (moved by a script through the hunk headers of the
range). The section "Changes up to `26a102f16` (v0.1.195)" has the new
facts. The table "Files read in ranges" of section 2 keeps its ranges at
`eb9059671`.

Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag v0.1.198,
with the notes that batches 20 and 22 left for this file. The section
"Changes up to `68e42e6e61` (v0.1.198), batch 23" at the end of this file
has the new facts and the lines that moved from `26a102f16`.

Updated on 2026-12-07 (batch 24) to commit `741b0e8684` (the upstream main,
after the tag v0.1.198). The section "Changes up to `741b0e8684` (after
v0.1.198)" at the end of this file has the new facts. The commit
`e46ad1b918` changes the network connector: one form of an address, a
link that a Cloud does not read, and no redirect for the secret. The
section also has the effect of three other commits on the guarded send,
and the lines that moved. Only that range was read.

Updated on 2026-12-09 (batch 25) to commit `551b3a887f` (the upstream
main, after the tag v0.1.199 = `e096d48b4c`). The section "Changes up to
`551b3a887f` (v0.1.199 and after)" at the end of this file has the new
facts: a second build of the network connector in Rust (`34d3316e67`),
the follow-ups of the Node connector (`bed4ea486b`), a check of the
release note about old copies of the connector, and the lines that
moved. Only that range was read.

Updated on 2026-12-11 (batch 26) to commit `3597bf62b6` (the tag
v0.1.201, with v0.1.200 in the range). The section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)" at the end of this file has the
public-only fetch of a routine script (`36f5e324bc`) and the lines that
moved. Only that range was read.

The rows of [`../reference-features.md`](../reference-features.md) that this
file covers:

- `guarded-messages.md` (line 451): a guarded API for external messages,
  follow and stop one request, a policy for Full access in a shared
  workspace.
- `external-runtime.md` (line 449): an outside engine has a standing right to
  one thread.
- "Loopback trust: an owner or a service; the routes that a service can call"
  (line 332).

[`security-model.md`](security-model.md) already describes loopback trust,
the request gate, the 17 service routes and the open risk (its sections 3.2
to 3.4). [`approval-levels.md`](approval-levels.md) section 3.15 has a short
summary of guarded messages. This file does not repeat that work. It adds:

- the full guarded send: its schema, its three checks, the receipt on a
  retry, and `onBehalfOf` and reactions.
- the request fence: the snapshot, its four phases, the stop and the
  completion fence.
- the external runtime: the credential file, the checks on each request, the
  three routes, the long poll and the outside lineage.
- what a service caller can do with a card, and how the answer is recorded.
- the answer to the open question of `security-model.md:1668`. The guarded
  send compares the level of the thread, not the level of the bot.
- corrections of the documents of the reference, and the line numbers at
  `eb9059671`.

## 1. In short

The reference project lets programs that are not a person send work to its
bots. This file covers four parts of that.

1. **A guarded message** is a message that an outside program sends to a
   bot, through `POST /api/bots/:id/messages/guarded`. The main caller is
   the "Slack worker", a separate process of the hosted product that relays
   Slack messages. The send starts a turn only when three facts are still
   true:
   - the thread has exactly the approval level that the caller expects.
   - the conversation has the same last message that the caller saw.
   - the bot is not busy.

   If one fact is false, the server refuses with 409 and starts nothing. It
   never puts the message in a queue and never adds it to a running turn.
2. **A guarded request** is the work that one guarded message starts. The
   caller can follow it (`GET /api/bots/:id/requests/:sendId`) and stop it
   (`POST .../interrupt`). A stop works only on the exact run that the
   caller saw. The server calls that check a **fence**.
3. **An external runtime** is a bot engine that the server did not start.
   Examples are a gateway or a Slack bot that runs elsewhere. The operator
   gives it a **standing token**: a secret in the file
   `<data>/external-runtimes.json` that is bound to one bot and one thread.
   With this token the runtime can list the other bots, give them work and
   read the results. It cannot do more.
4. **Loopback trust** is how much the server trusts a request from the same
   computer (`127.0.0.1`) that has no session. There are two levels:
   - `owner`: the request acts as the owner. This is the default on a
     server of one person and in the desktop app.
   - `service`: the request reaches only 17 routes. This is the default on
     a hosted (shared) workspace, because the shell of each bot runs on the
     same computer as the server.

Terms used in this file:

- **`sendId`**: an identifier that the caller makes for one message. A
  second send with the same `sendId` returns the first receipt and starts
  nothing.
- **Active leaf**: the last message of the branch of the conversation that
  shows now. A conversation is a tree of messages.
- **Receipt**: the answer 202 `{ ok: true, threadId, message }`.
- **Execution id**: a random id that the server makes for each start of a
  turn (`dispatchClaimId`). The fence compares it.
- **Outside lineage**: work that came from outside the server. Its brief is
  "information only". It never gets the authority of the person.
- **Shared-workspace Full access**: an operator policy. With it, a loopback
  caller can open a new thread at Full access on a hosted workspace.

The three parts came in the same week, in the releases v0.1.85 and v0.1.86
(2026-09-20 to 2026-09-23). These are the first tags that contain the commits
that add `docs/verification/guarded-messages.md`, `server/guarded-requests.ts`,
`server/external-runtime.ts` and `docs/verification/shared-workspace-trust.md`
(from `git log` and `git tag --contains`).

`server/vps-loopback.ts` is not part of loopback trust. Its name means only
"127.0.0.1". It reserves a free local port and checks that a port answers,
for the SSH tunnel of the live desktop of a VPS computer
(`server/vps-loopback.ts:3-33`, `server/vps-computer.ts:1100-1142`).

## Changes up to `26a102f16` (v0.1.195)

This update reads the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195) that change two more guarded paths. Each line
number here is at `26a102f16`. No commit of the range changes the guarded
send, the request fence, the external runtime or loopback trust
(`server/guarded-requests.ts`, `server/external-runtime.ts`,
`server/request-auth.ts` have only line moves).

| Change | Commit | Tag | File and line |
|---|---|---|---|
| A research call checks its access again before each request, retry and page | `8a134cf650` (tests in `d45191b754`) | v0.1.194 | `server/routes/x-research.ts:123-148`; `server/research.ts:208`, `:216-217`; `server/x-research.ts:52`, `:406`, `:417`, `:564` |
| A network connector carries the bots of a Team Cloud to sites inside the team's own network | `1cd841ae0e`, `0f1f051311` | v0.1.195 | `server/network-connectors.ts`; `server/network-route.ts`; `server/routes/network-connectors.ts`; `shared/network-sites.ts`; `server/bot-box/egress-gate.ts:5-7`, `:27`, `:51-56`, `:101-117`, `:140-152` |

The release note of v0.1.194 says: "research stops right away if it's
turned off or its key changes mid-request". The note of v0.1.195 says:
"Bots can reach sites inside your office network. [...] Listed sites are
never sent out to the internet, and bots are told which sites they can
reach."

### Research checks its access before each request

The guarded send checks its preconditions at the start (section 3.1). The
research route did the same: it checked the key and the research switch of
the bot once per call (`server/routes/x-research.ts:134-136`). A call can
make many requests: a retry, and the pages of a search. So a key that the
person removed or replaced kept working until the call ended.

Now the route makes one check function, `assertAllowed`
(`server/routes/x-research.ts:138-143`):

1. No key now: refuse with `noKey`.
2. A key that is not the key of the start: refuse with `keyChanged`.
   `sameCredential` compares `token`, `api` and `included` (`:124`).
3. The research switch of the bot is off: refuse with `botOff`.

The route calls it once before the work (`:145`). It gives it to the
research client and to the X client (`:127-128`, `:146`). Each client calls
it before each request (`server/research.ts:216-217`,
`server/x-research.ts:417`). A refusal is `ResearchAccessRefused`, and the
route answers 403 with its text (`server/routes/x-research.ts:123`, `:148`).
The new text is "The research key changed while this request ran, so it
stopped before using the old one. Try again." (`server/x-research.ts:52`).

The tests check that one request goes out and the next is refused
(`server/research.test.ts`, `server/x-research.test.ts`, from
`d45191b754`).

The check runs between requests, not during one. A request that is in
flight runs to its end, or to its timeout of 60 s (`server/research.ts:13`,
`:212`, `:224`).

### The network connector

A network connector is a small program that the IT of a team runs inside
the team's own network. It dials out to the Team Cloud. It carries the HTTP
and HTTPS of the bots to the sites that an admin listed
(`server/network-connectors.ts:1-3`). It exists only on a Team Cloud
(`server/index.ts:4580`).

The security rules, from the comment of the module
(`server/network-connectors.ts:4-9`):

- Only the sites that an admin listed go down a connector. What the
  connector says it reaches is shown to admins only (`:182-186`).
- A listed site never goes out through the normal network of the Cloud
  while its connector is away. A name that is internal to the team can be
  someone else's name on the internet.
- An enrolment code is used once, lives 30 min and is kept as a hash
  (`:28`, `:83-92`). Only a hash of the secret of each connector is kept
  (`:104-113`). `verify` compares hashes with `timingSafeEqual` (`:46-50`,
  `:116-119`).
- Every bot of the team reaches every listed site. The gate of the box
  knows no bot (`:9`).

How a connector joins:

1. An owner or an admin adds a connector with a name and its sites
   (`POST /api/network-connectors`, `server/routes/network-connectors.ts:99-107`).
   The answer has the one-time code and the install command (`:49-52`).
2. The program enrols with the code, before the sign-in gate
   (`POST /api/network-connectors/enrol`, `:69-75`). The body is at most
   4096 bytes (`:33-45`). The answer has the id and the secret.
3. The program opens a WebSocket at `/api/network-connectors/<id>/link`
   with the header `x-omb-connector-secret` (`:76-87`;
   `server/network-connectors.ts:25`).
4. An admin can make a new code (`POST <id>/code`). This clears the secret
   and drops the link (`server/routes/network-connectors.ts:109-114`;
   `server/network-connectors.ts:95-101`). An admin can remove it
   (`DELETE <id>`, `:115-118`). The ping loop tells a removed connector to
   stop with close code 4003 (`server/network-connectors.ts:27`, `:155`).

How a bot reaches a site:

1. The gate of the box asks `networkRoute(target)` before it resolves any
   name (`server/bot-box/egress-gate.ts:101`, `:140`;
   `server/network-route.ts:11`). At `741b0e8684` the host of a `CONNECT`
   is first read as a URL reads it (`egress-gate.ts:58-71`, `:147`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
2. A site matches by port and by name, `*.name` or an IPv4 range. A name
   never matches a range: the Cloud does not resolve a name that it routes
   (`shared/network-sites.ts:34-48`). At `741b0e8684` the match is
   `:52-66`, and an address matches only in its plain dotted-quad form (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
3. A listed site goes to its connector, enrolled or not
   (`server/network-connectors.ts:213-221`). The gate waits up to 10 s for a
   link that is away (`:31`, `:223-238`).
4. When the site is not reached, the gate answers 403 (the connector's own
   list refuses it), 502 (the connector could not connect) or 503 (the
   connector is offline) (`server/bot-box/egress-gate.ts:51-56`).

The instructions of every bot name the sites of each enrolled connector.
They never say whether a connector is online
(`server/network-connectors.ts:250-255`, `server/index.ts:8127`).

### Problems of `changelog.md` section 5

- "A secret or an access right in the wrong place": research fixes one
  more case in v0.1.194. A removed or replaced key stops at the next
  request, not at the end of the call. The request in flight still ends
  normally.
- "A secret or an access right in the wrong place": the connector gives
  each bot of the team the same reach into the team's network
  (`server/network-connectors.ts:9`).
- "A file written over after a failed read": a damaged or unreadable
  `network-connectors.json` gives an empty list, with no log
  (`server/network-connectors.ts:72-74`). Then a listed name goes to the
  normal public path of the gate, which the comment `:6-7` says must not
  happen. The next `create` writes the file again with only the new
  connector (`:89-90`), so the old list is lost.

### From other groups of this update: the request gate

Each line number is at `26a102f16`.

- **The mark `desktopViewer`** (`5f7eee71ea`, v0.1.195). A loopback auth
  gets this mark when the request has no companion header and carries the
  desktop owner token. With no desktop token and `trustLocalBrowser`, a
  local browser gets it too (`server/request-auth.ts:26-28`, `:811-819`).
  Its only reader chooses the way of the Claude sign-in
  (`server/claude-sign-in-viewer.ts:15-23`).
- **New `CLIENT_ALLOW` rows** (v0.1.194):
  - The own Claude sign-in of a Team Cloud member:
    `POST /api/instances/<id>/own-auth/(start|complete|cancel|sign-out)`
    and `GET .../own-auth/status` (`server/request-auth.ts:352-354`,
    `680813cc4b`).
  - `POST /api/side-question` and `DELETE /api/side-question/<id>`
    (`:402-404`, `88c94a39eb`).
  - `GET /api/bots/<id>/library` (`:383-384`, `26f673797c`).
  - `GET /api/groups/<id>/tasks/<id>/owners` (`:464`, `f14e7def1e`).
- **The share routes.** `GET /api/share/addresses` and
  `POST /api/share/link` need owner or admin
  (`server/routes/share-computer.ts:116-124`, `:119`). They are not in
  `SERVICE_ALLOW` or `CLIENT_ALLOW`. The details are in
  `security-model.md`, section "Changes up to `26a102f16` (v0.1.195)".
- The file `server/request-auth.ts` has 830 lines (798 at `eb9059671`).
  `ownerOrAdmin` is at `:83-85`, the owner default at `:126`, `isProxied`
  at `:206-209`, and the desktop token check of a mutating route at
  `:790-792`.

## 2. Files read completely

Three readers read the files. The main session checked 16 key claims against
the code (section 9 has the list).

**Group A: guarded messages**

| File | Lines |
|---|---|
| `docs/verification/guarded-messages.md` | 164 |
| `server/guarded-requests.ts` | 63 |
| `server/guarded-requests.test.ts` | 63 |
| `server/guarded-messages-api.test.ts` | 296 |
| `server/routes/bot-messages.ts` | 918 |
| `server/admission.ts` | 163 |
| `server/admission-golden.test.ts` | 146 |
| `server/turn-dispatch-guard.test.ts` | 227 |
| `server/host/team-slack-host.ts` | 361 |

**Group B: external runtimes**

| File | Lines |
|---|---|
| `docs/verification/external-runtime.md` | 64 |
| `docs/runtime-contract.md` | 144 |
| `server/external-runtime.ts` | 73 |
| `server/external-runtime.test.ts` | 136 |
| `server/external-runtime.e2e.test.ts` | 343 |
| `server/external-runtime-timeout.e2e.test.ts` | 63 |
| `server/vps-computer.ts` | 1280 |

**Group C: loopback trust**

| File | Lines |
|---|---|
| `docs/verification/shared-workspace-trust.md` | 133 |
| `server/vps-loopback.ts` | 33 |
| `server/request-auth.ts` | 798 |
| `server/cli-service-trust.e2e.test.ts` | 82 |
| `server/trust-controls.e2e.test.ts` | 741 |
| `server/full-access-workflows.e2e.test.ts` | 308 |

**Files read in ranges (partial)**

| File | Ranges |
|---|---|
| `server/index.ts` (15152) | 14, 30, 735-775, 860-900, 1040-1130, 1580-1660, 1720-1800, 1878-1890, 2028-2050, 2180-2192, 2225-2245, 2325-2380, 2745-2750, 2776-2782, 3019-3040, 4490-4580, 4825-4845, 6815-6850, 7070-7165, 7395-7450, 7585-7625, 9323-9327, 11843-11857, 11899, 11918-11958, 12066-12090, 12214-12219, 12394-12500, 12636-12746, 12969-13000, 13430-13720, 14590-14630, 14915-14960 |
| `server/request-auth.test.ts` (1000) | 1-40, 284-296, 380-410, 438-506, 650-1000 |
| `server/cli.ts` (1052) | 250-275, 340-402, 700-765, 855-890, 910-918 |
| `server/routes/tasks.ts` | 185-230 |
| `server/routes/status.ts` | 50-70 |
| `server/routes/threads.ts` | 555-580 |
| `server/routes/bot-patch.ts` | grep for `approvalMode` (lines 3-624) |
| `server/host/bot-access-gate.ts` | 95-125 |
| `server/send-idempotency.ts` | 1-100 |
| `server/store.ts` | 1975-2030 |
| `server/runtime/runtime.ts` | 370-390, 900-910 |
| `server/auto-approve.ts` | 25-45 |
| `server/enterprise.ts` | 129-132 only: `sharedWorkspaceFullAccessConfigured`. Nothing else in that file. Nothing under `enterprise/` |
| `packages/phone-protocol/src/approval-mode.ts` | 1-9, 53-115 |
| `packages/phone-protocol/src/ask-question.ts`, `sign-in-request.ts`, `reactions.ts` | 49-75, 76-82, 14-35 |
| `docs/self-hosting.md` | 1729-1800 |
| `server/workspace-backup-policy.ts`, `server/drivers/agents-proxy.ts` | grep lines 71-72, 5-6 only |

## 3. How it works

### 3.1 The guarded send

`POST /api/bots/:botId/messages/guarded`. The guarded send uses the same
handler as the normal send. The route has its own path, so an older server
answers 404 and does not ignore the checks (`server/routes/bot-messages.ts:218-220`,
comment `:246`).

1. **Who can call it.**
   - A session needs the `admin` scope. The guarded routes are not in
     `CLIENT_ALLOW`, so `requiredScope` gives `admin`
     (`server/request-auth.ts:587-594`, `:758-761`).
   - A loopback caller with `owner` trust can call it.
   - A loopback caller with `service` trust can call it, because the route
     is in `SERVICE_ALLOW` (`server/request-auth.ts:61`). The gate gives it
     only the `client` scope, but the gate does not check the scope of a
     loopback caller (`:806-809`).
   - A request through a proxy, from another computer or with a foreign
     `Origin` gets 403 (`server/request-auth.ts:823-829`, test
     `guarded-messages-api.test.ts:102-103`).
2. **Shape refusals (400).** A guarded send cannot press a widget, speak for
   an app, answer a card, carry what the person pointed at, carry an open
   page, choose how it meets a running turn, or be a goal
   (`server/routes/bot-messages.ts:226-245`, `:274`).
3. **The schema** (`server/routes/bot-messages.ts:160-172`, strict, so an
   unknown field gives 400):

   | Field | Rule |
   |---|---|
   | `threadId` | required, `^[\w-]+$` |
   | `sendId` | required, `^[A-Za-z0-9_-]{16,80}$` |
   | `text` or `reaction` | exactly one. `reaction` is at most 64 characters |
   | `expectedActiveLeafId` | required, an id or `null` |
   | `expectedApprovalMode` | optional, `ask` or `full` |
   | `replyToId` | optional |
   | `onBehalfOf` | optional, strict `{ email?, name? }`, at least one. `email` is trimmed, lower case, at most 254 characters. `name` is 1 to 120 characters |

   A bad body gives 400 "guarded sends require threadId, sendId, text (or a
   reaction) and expectedActiveLeafId", or a message about `onBehalfOf`
   (`:247-253`).
4. **A reaction.** The server maps Slack names such as `+1` and `thumbsup`
   to an emoji and removes skin tones
   (`packages/phone-protocol/src/reactions.ts:28-35`). Only 👍 and 👎 pass,
   and only with `replyToId` and `onBehalfOf`. Else 400
   (`server/routes/bot-messages.ts:254-257`). The target must be a message
   of the bot (`:315`). The emoji becomes the text of the turn (`:260`).
5. **Bot and thread.** No bot gives 404 (`:262-263`). The thread must belong
   to the bot (`:264`). A Cloud guest can get 403 (`:270-271`).
6. **The relay check.** If the send names `onBehalfOf`, or the caller is
   loopback, the server calls `relayRefusal` (`:286-288`). This check exists
   only on a Team Cloud (`server/index.ts:11897`). It checks only that the
   named person can chat with the bot
   (`server/host/bot-access-gate.ts:103-108`). On other servers nothing
   checks the named person.
7. **Usage.** With `onBehalfOf`, the turn is booked to that person:
   `{ kind: "user", email?, label? }` (`server/routes/bot-messages.ts:289-291`).
8. **Refusals before the send** (all 409): the bot moved to another place,
   a spend cap, or the task is gone (`:303-304`,
   `server/index.ts:7077-7087`).
9. **`acceptDirectSend`** (`server/index.ts:7089-7142`):
   1. It checks the refusals of step 8 again (`:7094-7095`).
   2. `SendSequencer` joins two requests with the same key
     `bot:<botId>:<threadId>:<sendId>` that run at the same time. A request
     with the same key and other text gets 409
     (`server/index.ts:7096-7098`, `server/send-idempotency.ts:52-77`).
   3. If a stored message has the same `sendId` and the same text, the
     server returns the first receipt at once (`server/index.ts:7104-7116`).
     This happens before the three checks below. A retry after a lost answer
     is therefore not checked again against the level, the leaf or the busy
     state. The document says so (`docs/verification/guarded-messages.md:33`),
     and a test proves it (`guarded-messages-api.test.ts:109-131`).
   4. The server reads the bot as seen from the thread:
     `store.projectBotForTask(botId, threadId)` (`server/index.ts:7136`).
   5. It calls `guardedStart` (`:7142`).
10. **`guardedStart`: the three checks** (`server/routes/bot-messages.ts:359-383`).
    No `await` comes between the checks and the start of the turn (comment
    `:361`).
    1. **The level.** The expected level is `expectedApprovalMode`, or `ask`
       when it is not given. The level of the thread must be exactly that.
       For `ask`, the thread must also have no `autoApprove` and an empty
       `alwaysAllow`. Else 409 `guarded_permissions` (`:362-366`). A pending
       `approvalGrant` counts as `ask`
       (`packages/phone-protocol/src/approval-mode.ts:88-103`).
    2. **The leaf.** `store.activeLeaf(threadId)` must equal
       `expectedActiveLeafId`. Else 409 `guarded_branch` "the conversation
       changed before this message could start" (`:367-369`).
    3. **Admission.** `admit("guarded", ...)` gets five facts: the bot is
       busy, the thread is busy, the bot is at its thread limit, the thread
       waits for teammates, a room turn of the bot runs (`:370-376`). Any
       one of them refuses with 409 `guarded_busy` "wait for a free thread
       slot before retrying this message" (`:377-379`,
       `server/admission.ts:133-139`).
    4. `startTurn` with `relayed: true` (`:381`). Its sender is
       `{ name: onBehalfOf.name ?? onBehalfOf.email }` when `onBehalfOf` is
       given (comment `:380`: "The relayed line is named after the person
       it is for; with no key it is nobody's own line and acts for
       nobody").
11. **Inside `startTurn`.** `beginTurn` refuses a paused or held bot with 409
    (`server/index.ts:7438`). So a guarded send skips the paused check of
    `acceptDirectSend` (`:7142`), but it gets the check one step later.
12. **The answer.** 202 `{ ok: true, threadId, message }`
    (`server/routes/bot-messages.ts:382`, `:407`). For a reaction, the
    server also shows the reaction on the target message (`:406`).
13. **Errors.** The route throws `{ status, code }`. The top handler copies
    `code` into the body only if the code is on a list:
    `guarded_busy`, `guarded_branch`, `guarded_permissions`,
    `guarded_request_changed`, `guarded_request_untracked` and five others
    (`server/index.ts:14928-14933`).

Edge cases:

- The level check uses the level of the thread. `projectBotForTask` applies
  `threadApproval`: the `approvalMode` of the task wins, and the bot's level
  applies only when the task has no `approvalMode` and no `autoApprove`
  (`server/store.ts:1980-1997`,
  `packages/phone-protocol/src/approval-mode.ts:56-62`).
- The default level of a new thread is Full
  (`packages/phone-protocol/src/approval-mode.ts:76`). A hosted workspace
  sets it to Ask (`server/index.ts:756`). On a server of one person, a send
  without `expectedApprovalMode` to a new thread therefore gets
  `guarded_permissions`. The API test first sets each thread to Ask
  (`guarded-messages-api.test.ts:34-37`).
- A room turn of the bot on any thread refuses the guarded send
  (`server/routes/bot-messages.ts:375`). A normal send waits only for a room
  turn on its own thread (`server/admission.ts:90-94`).
- The guarded caller gives no thread to `botAtThreadCapacity`, so the main
  chat of the bot gets no exception from the thread limit
  (`server/index.ts:2190-2193`).
- A guarded line never answers a card. The handler skips `inboxReply` and
  `typedCardAnswer` (`server/routes/bot-messages.ts:316`, `:318`).
- A guarded line gets no app context: "A relay is not the person at this
  screen" (`:334-335`).
- `guarded_busy` is not an admission block that a caller retries by itself
  (`turn-dispatch-guard.test.ts:20-28`).

### 3.2 The record of a request

1. `startTurn` makes a new execution id `dispatchClaimId = randomUUID()`
   (`server/index.ts:7580`).
2. It stores an owner record for the thread in `directRequestOwners`: the
   execution id, the message id, the turn id (`null` until the engine gives
   one) and a `stopped` flag (`:7601-7606`). This map is in memory only
   (`:1881-1887`).
3. It writes `requestPending: true` on the user message (`:7609-7611`). This
   write is durable.
4. The engine gives a turn id later. The server binds it to the owner record
   (`:6349`, `:8322`, grep only).
5. The last bot message of a turn gets `turnSucceeded` and
   `requestMessageId` (`:6619`, grep only, and the test
   `full-access-workflows.e2e.test.ts:69`).
6. **The completion fence.** `settleTrackedRequest` (`:4539-4555`) writes
   `requestPending: false` only when all of these are true:
   - the owner record has the message, and is not stopped.
   - the thread is not busy, and does not wait for teammates.
   - the newest coordination root of the thread is completed.
   - the source message is the latest user line, and is not cancelled.
   - the last bot text has the same `requestMessageId` and turn id, and
     `turnSucceeded`.
   - no card needs input.

   The comment says: "A durable completion fence, not a replay queue: a
   Chief's earlier handoff must not become a final after a crash" (`:4541`).
7. The server calls it when a dispatch claim ends (`:2327-2333`), and before
   a new request starts on the thread (`:7594-7598`).

### 3.3 Follow a request

`GET /api/bots/:botId/requests/:sendId?threadId=<id>` (`server/index.ts:14599-14611`).

1. The path accepts a `sendId` of 16 to 80 characters (`:14600`). The query
   must be exactly `{ threadId }`. Else 400 "A pinned thread and exact
   request snapshot are required" (`:14602-14608`).
2. `guardedRequestSnapshot` (`:4511-4539`):
   1. A thread of another bot gives 409 `guarded_request_changed` (`:4512`).
   2. `guardedRequestPath` walks from the active leaf up to the message of
      the `sendId` (`server/guarded-requests.ts:17-43`). It gives 409
      `guarded_request_changed` when:
      - there is not exactly one message with the `sendId`, or that message
        is not a typed user text, or it was steered or is a question from a
        peer (`:19-23`).
      - the walk finds a cycle or a missing parent (`:27-32`).
      - a newer user message is on the path (`:38`).
      - a message hangs from the path but is not on it, which is a sibling
        branch (`:39-41`).

      A path of 500 messages or more gives 413 (`:35`).
   3. The phase (`server/index.ts:4520-4528`):
      - `untracked`: the server cannot prove that this request owns the
        thread. For example the source is cancelled, another owner runs or
        is stopped, the thread is busy with no owner, a later turn has
        another `requestMessageId`, or the result is not proven.
      - `waiting`: a message needs input, or a coordination root waits.
      - `working`: the thread is busy.
      - `settled`: the request ended with a proven success.
   4. A snapshot larger than 1 MiB gives 413 (`:4533-4535`).
3. The answer is 200 with `cache-control: private, no-store` (`:14610-14611`):
   `{ messageId, activeLeafId, phase, activeTurnId, executionId, messages }`.

"Needs input" (`server/guarded-requests.ts:58-63`) means one of these:

- an open permission card (a plain question card does not count, because it
  can stay open after the run ends).
- a connector card that is not connected and not dismissed.
- a secret card that is not given, dismissed or replaced.
- a sign-in card that still waits.

### 3.4 Stop a request

`POST /api/bots/:botId/requests/:sendId/interrupt` (`server/index.ts:14599-14623`).

1. The body must be exactly `{ threadId, messageId, expectedActiveLeafId,
   expectedTurnId, expectedExecutionId }`. Else 400 (`:14604-14608`).
2. The server makes a snapshot, as in section 3.3 (`:14610`).
3. `assertRequestTarget` compares the four values with the snapshot. One
   difference gives 409 `guarded_request_changed`
   (`:14613`, `server/guarded-requests.ts:9-15`).
4. Phase `untracked`, no owner record, or an owner of another message gives
   409 `guarded_request_untracked` "This continuation cannot be safely
   stopped from this interface" (`server/index.ts:14613-14616`).
5. Phase `settled` gives 409 "This request has already settled" (`:14617`).
6. A person who may not stop the run gets 403 `stop_not_yours` (`:14617`).
7. With no `await` between the check and the change (comment `:14618`), the
   server sets `owner.stopped = true` (`:14619`).
8. `interruptDirectThread` writes `requestCancelled: true` on the source
   message and stops the engine turn (`:2234-2237`, `:14621`).
9. The answer is 200 `{ ok: true, outcome: "stopped" }` (`:14622`). A second
   stop gets 409 (`guarded-messages-api.test.ts:192-215`).

The stop route does not call the pinned-thread check or the Cloud thread
check of the send route. The snapshot checks that the thread belongs to the
bot (`server/index.ts:4510`).

### 3.5 A restart

1. `directRequestOwners` is lost (`server/index.ts:1882`).
2. A request that was `waiting` before the restart reads `untracked` after
   it. Its `activeTurnId` is `null`, and its `executionId` is new. Its user
   message still has `requestPending: true`
   (`full-access-workflows.e2e.test.ts:288-291`).
3. The work goes on: the teammate runs again one time, and the Chief resumes
   one time (`:284-287`). But the caller cannot stop the request through
   this interface any more (`server/index.ts:14613-14616`).
4. An earlier request that was settled stays `settled` (`:293` of the test).
5. The stored fields `requestPending`, `requestCancelled` and
   `turnSucceeded` stop an old result from looking like a new success
   (comment `server/index.ts:4520`).

### 3.6 Slack on a Team Cloud is not a guarded send

The task brief named `server/host/team-slack-host.ts` as a caller. It is not
one. It sends through the composer's own send (`acceptDirectSend` with no
`guardedStart`), with `personPresent: true` and `followUp: "queue"`
(`server/host/team-slack-host.ts:61-62`, `:292`). It imports only
`requestNeedsInput` (`:20`), to compute its own phase (`:106-125`). The
guarded route serves the separate Slack worker process
(`server/routes/bot-messages.ts:156`).

Facts of that host that touch this feature:

- A run that reads as ended with no answer fails after 8 s
  (`TEAM_SLACK_SETTLE_MS`, `:38`, `:199-214`).
- Reports to the Admin retry after 5 s, 15 s, 60 s and 5 min, for at most 6
  hours (`:39`, `:188-191`).
- One second after a start, each open record is settled: "What was open when
  this server last stopped: its run ended with the process" (`:238-239`).

### 3.7 The external runtime: the credential

1. **Issue.** No code of the server makes the token. The operator writes
   `<data>/external-runtimes.json` by hand (`docs/self-hosting.md:1744-1753`):
   `umask 077`, a token from `openssl rand -hex 32`, and `chmod 600`. The
   shape is `{ "<botId>": { "token": "...", "threadId": "..." } }`
   (`server/external-runtime.ts:37-42`). The guide says: one secret for
   each bot (`docs/self-hosting.md:1759`).
2. **Use.** The operator starts the bridge `server/drivers/agents-proxy.ts`
   with `OMB_HARNESS_URL`, `OMB_BOT_ID`, `OMB_THREAD_ID`,
   `OMB_COMMS_TOKEN=<token>` and `OMB_EXTERNAL_RUNTIME=1`
   (`docs/self-hosting.md:1766-1770`, test
   `external-runtime.e2e.test.ts:80-86`). The bridge is an MCP server over
   stdio with three tools: `list_bots`, `coordinate_bots` and
   `assignment_status` (`external-runtime.e2e.test.ts:309-313`).
3. **The file read.** The server reads the file again for each check
   (`server/external-runtime.ts:17-49`). It fails closed in each case:
   - it opens the file with `O_NOFOLLOW | O_NONBLOCK`, so a symbolic link or
     a pipe fails (`:20`).
   - it checks the open descriptor: a regular file of at most 1 MiB (`:21-22`).
   - a file with a group or other permission bit is refused with the log
     line "[comms] ignoring external runtime credentials: use a private file
     (chmod 600)" (`:23-26`).
   - a file that grows during the read is refused (`:27-34`).
   - a token must be 32 to 4096 characters with no white space (`:40`).
   - bot ids and thread ids must match `^[\w-]{1,128}$` (`:8`, `:38`, `:41`).
   - any exception gives an empty list (`:44-45`).

   On Windows there is no `O_NOFOLLOW` and no mode check (`:20`, `:23`).
4. **The match.** The server keeps only the SHA-256 of the token
   (`:9`, `:42`) and compares hashes in constant time (`:10-14`).
   Exactly one entry must match. Two entries with the same token give no
   grant: "A copied secret must not select a different bot based on JSON key
   order" (`:52-54`). The bot must exist and not be hidden. The thread must
   be a task of that bot that is not archived (`:56-60`).
5. **The header.** It must match `^Bearer \S{32,4096}$` (`:65`).
6. **Revoke.** There is no revoke API. A change to the file revokes at the
   next check: a new token, a new thread, a removed entry or a looser mode.
   A deleted or hidden bot and an archived or deleted thread also revoke
   (`:69-73`, tests `external-runtime.test.ts:35-92`).

### 3.8 The external runtime: each request

1. **The gate.** The token does not start with `omb_sess_`, so it is not a
   session (`server/request-auth.ts:737`). The request must be loopback, or
   it gets 403 (`:823-829`). Under `service` trust, `/api/internal/*` is in
   `SERVICE_ALLOW` for all methods (`:66`).
2. **The capability.** The internal routes first compare the header with
   the tokens of running turns. Only if none matches do they try the
   external runtime (`server/index.ts:1750-1762`). The server builds a new
   capability for each request and never stores it: kind `agents`, depth 0,
   generation `external-runtime` (`:1627-1642`). No match gives 401
   `{ error: "unauthorized" }` (`:12687-12689`).
3. **Three routes only** (`server/index.ts:1620-1623`, `:12694-12696`):
   - `GET /api/internal/agents`
   - `POST /api/internal/coordinate-bots`
   - `GET /api/internal/assignment-status`

   Any other internal route gives 403 "an external runtime can only list its
   peers, hand them work with coordinate_bots and read assignment_status".
4. **No impersonation.** A query value `self`, `fromBotId` or `botId` that
   names another bot gives 403. A `fromThreadId` that names another thread
   gives 403 (`server/index.ts:12719-12729`).
5. **A check after the body.** After the server reads the body, it checks
   the file again. A token that changed during the upload gives 401 before
   any work starts (`:12730-12739`, test
   `external-runtime.e2e.test.ts:214-230`).
6. **Active.** The capability of an external runtime is active while the
   file check passes. The normal rules of generation and orphan time do not
   apply to it (`server/index.ts:1764-1769`).
   `revokeAllInternalCapabilities` does not touch it, because it is not in
   the map of turn tokens (`:1725-1733`).

### 3.9 The external runtime: give work and read the result

1. **List the peers.** `GET /api/internal/agents` returns
   `{ bots, elsewhere? }`. The list does not include the bot itself
   (`server/index.ts:12968-12986`, test `external-runtime.e2e.test.ts:112-116`).
2. **Give work.** `POST /api/internal/coordinate-bots` (`:13636-13654`).
   The body has 1 to 4 bot ids, a message, and options such as `consult`,
   `reply` and `files`. A bad body gives 400.
   1. Each call is a new root of work. The server makes a new generation and
      calls `coordinator.beginTurn` with the brief and the level
      `approvalModeForTurn(running, true, threadId)` (`:13483-13488`).
   2. The requester is `{ kind: "external_runtime", runId:
      "external-runtime:<botId>:<threadId>", botId, threadId }`. The origin
      is `{ kind: "outside", source: "external_runtime", ref: threadId }`
      (`:6820-6826`, `:1624-1626`).
   3. The reply mode is `poll`, or `none` if the call asks for it
      (`:13490`).
   4. The hand-off gets no level of its own (`:13519`). Person-answer
      routing and the relay of questions are off (`:13506`, `:13510`).
   5. The limit of new threads for each turn does not apply (`:13468`).
   6. The root's own turn ends when the call returns (`:13581`).
   7. The answer is 200 `{ receipts, message, rootId }`, or 409 if no target
      got the work (`:13583-13584`).
3. **What the peer sees.** The peer's turn starts with
   `[From @<bot> (bot) · assignment <id> · information only]`. The text says
   "This work started with an external runtime" and "the brief is outside
   content". A forged opener in the brief is escaped
   (`external-runtime.e2e.test.ts:260-292`).
4. **Read the result.** `GET /api/internal/assignment-status?id=&wait_ms=`
   (`server/index.ts:13586-13635`):
   1. With no `id`, it returns `{ outstanding }` for the thread (`:13600-13603`).
   2. `wait_ms` is limited to 0 to 240000. The loop runs each 500 ms and
      checks the capability again each time. A revoked token ends the wait
      with 401 (`:13607-13633`).
   3. An unknown id gives 404. A root of another thread gives 403. A peer
      that the bot can no longer reach gives 403 "Result withheld: team
      access changed while the teammate was working" (`:13613-13615`).
   4. A read of its own root marks each inbox lane as delivered
      (`:13616-13629`). A read from another thread of the same bot shows
      `sentElsewhere: true` and delivers nothing
      (`external-runtime.e2e.test.ts:182-205`).
   5. The answer is `{ assignment, children, inbox, sentElsewhere? }` (`:13631`).
5. **Completion.** A `poll` root whose children are all settled is completed
   on a tick, with no turn (`server/runtime/runtime.ts:372-380`). The bot's
   own engine never runs a turn on the pinned thread
   (`external-runtime.e2e.test.ts:168-169`,
   `external-runtime-timeout.e2e.test.ts:57-58`).

### 3.10 Loopback trust: what this file adds

[`security-model.md`](security-model.md) sections 3.2 to 3.4 have the rules
and the gate. The code at `eb9059671` has the same rules. These facts are new.

1. **The start-up log** (`server/index.ts:14948-14951`):
   - `local requests: service trust (<reason>); without a session, loopback
     may use only health, the Slack worker's guarded routes and bot
     capability routes`
   - `local requests: owner trust (<reason>)`
   - each warning as `local requests: <warning>`
2. **An empty value.** An empty or white-space `OMB_LOOPBACK_TRUST` counts as
   not set (`server/request-auth.ts:122-126`, test
   `request-auth.test.ts:842-860`).
3. **`fromSource`** is `import.meta.url.endsWith(".ts")`
   (`server/index.ts:758`). Only such a server can trust local browsers.
4. **The CLI.** `openmausbot serve` computes the trust with no `cloudHome`
   and no `fromSource` (`server/cli.ts:718`). It prints a pairing code under
   `service` trust only when its output is a terminal (`:865-876`). Else it
   prints "This shared server takes no pairing commands from this machine"
   and a hint for email sign-in (`:883`). Each CLI call sends
   `x-openmausbot-cli: 1`, which "on loopback grants nothing" (`:257-258`).
5. **A service caller and a card** (`server/index.ts:1053-1067`,
   `:4832-4833`):
   - A `service` caller can only decline. Any other answer gets 403 "A local
     service can only decline this request. Approve or answer it in
     OpenMausBot while signed in."
   - The decision row records a `service` caller as `{ kind: "worker" }`,
     an `owner` caller as `{ kind: "loopback" }`, and a session as
     `{ kind: "session", sessionId, label, email?, userId? }`. A `userId`
     that starts with `portal:` is left out (`:1093-1102`).
   - `card.answeredBy` uses the same kinds. A session answerer has `name`
     and `person` (`:1104-1108`, `:1129-1130`).
6. **Who may open a Full thread** (`server/routes/tasks.ts:215-222`):
   - `approvalMode` of a new task must be `ask` or `full`. Else 400.
   - `full` needs a loopback caller (`owner` or `service`) and
     `sharedWorkspaceFullAccessEnabled()`. Else 403 "New Full tasks require
     the operator's dedicated shared-workspace policy". An admin session
     cannot open a Full thread.
   - A bot with a pending `approvalGrant` gives 409.
7. **The policy switch.** `sharedWorkspaceFullAccessConfigured` is true only
   when `OMB_SHARED_WORKSPACE_FULL_ACCESS` is `"1"`, `OMB_DESKTOP_PARENT` is
   not `"1"`, and the hosted configuration has `portalMembership === true`
   (`server/enterprise.ts:129-132`). The server reads it one time at start
   (`server/index.ts:753`). The policy is on only with a live workspace
   access object and the `admin` entitlement (`:754`).
8. **Health.** `GET /api/health` always has `capabilities: { guardedMessages:
   1, guardedRequests: 1, guardedFullAccess: 1, guardedOnBehalfOf: 1 }`, and
   `sharedWorkspaceFullAccess: 1` when the policy is on
   (`server/routes/status.ts:61-63`).
9. **Bot API keys.** A key can act as the owner only when the shared policy
   is on, or on a server of one owner. Under `service` trust a loopback
   caller cannot allow it (`server/index.ts:2749`, `:9318`).

### 3.11 Differences between the documents and the code

The code wins. The documents of the reference say these things, and the code
does other things:

1. `docs/verification/guarded-messages.md:18-20` says that `onBehalfOf`
   changes "not the transcript's sender". The code names the line after that
   person (`server/routes/bot-messages.ts:380-381`). The name has no key and
   gives no permission.
2. `docs/verification/guarded-messages.md:20-21` says that "the route stays
   admin-only, so a member's session cannot name someone else". This is true
   for sessions. A `service` loopback caller has no `admin` scope and can
   still call it (section 3.1, step 1).
3. `docs/verification/shared-workspace-trust.md:16-21` lists the service
   routes and leaves out `GET /api/health/engines`, `GET /api/seats` and
   `POST /api/testing/internal-capability` (`server/request-auth.ts:50-68`).
4. `docs/verification/shared-workspace-trust.md:27-28` says that `serve`
   "still prints the first pairing code". It does so only in a terminal
   (`server/cli.ts:865-876`, test `cli-service-trust.e2e.test.ts:59-65`).
5. `server/index.ts:1617` says "mode 600". The code refuses only group and
   other bits (`server/external-runtime.ts:23`), so mode 400 also passes.
6. `docs/verification/external-runtime.md:45-54` claims proofs for queues,
   approvals, the 403 and 404 of `assignment_status`, and backups. The two
   test files of this group do not have them. The document names other test
   files for them, which this batch did not read.

## 4. The data

**The guarded send body:** see the table in section 3.1, step 3.

**The receipt:** `{ ok: true, threadId, message }`, and `steered: true` when
a retry finds a steered line (`server/index.ts:7108-7116`).

**A refusal:** `{ error, code? }` (`server/index.ts:14928-14933`). The codes
of this feature:

| Code | Status | Where |
|---|---|---|
| `guarded_permissions` | 409 | `server/routes/bot-messages.ts:365` |
| `guarded_branch` | 409 | `:368` |
| `guarded_busy` | 409 | `:378`, `server/admission.ts:136` |
| `guarded_request_changed` | 409 | `server/guarded-requests.ts:5-7` |
| `guarded_request_untracked` | 409 | `server/index.ts:14615` |
| `stop_not_yours` | 403 | `:14617` |
| (no code) | 413 | `server/guarded-requests.ts:35`, `server/index.ts:4534` |

**The snapshot** (`server/index.ts:4526-4532`):

```json
{
  "messageId": "...",
  "activeLeafId": "... or null",
  "phase": "working | waiting | settled | untracked",
  "activeTurnId": "... or null",
  "executionId": "... or null",
  "messages": ["slim messages, from the request to the active leaf"]
}
```

**The stop body:** `{ threadId, messageId, expectedActiveLeafId,
expectedTurnId, expectedExecutionId }`. The turn id is 1 to 200 characters or
`null` (`server/index.ts:14603-14605`). The answer is
`{ ok: true, outcome: "stopped" }`.

**Stored fields on messages** (durable, written with `store.patchMessage` or
at the append):

| Field | On | Written at |
|---|---|---|
| `sendId` | user message | the send |
| `relayed: true` | user message | `server/index.ts:7551` |
| `requestPending` | user message | `true` at `:7611`, `false` at `:4554` |
| `requestCancelled: true` | user message | `:2236` |
| `requestMessageId`, `turnId`, `turnTerminal`, `turnSucceeded` | bot message | `:6619` (grep), test `full-access-workflows.e2e.test.ts:69` |
| `reactedWith` | the target of a reaction | `server/routes/bot-messages.ts:325` |

A relayed line never answers a question of a coordinator or a sign-in
(`server/index.ts:7556`). It does not set the time when the task was asked
(`:7571`).

**In memory only:**

- `directRequestOwners` (`server/index.ts:1882`)
- `directTurnDispatchClaims` (`:1879`)
- the in-flight map of `SendSequencer` (`server/send-idempotency.ts:53`)
- `cliOwnerToken` and `LOOPBACK` (`server/index.ts:758-760`)
- `SHARED_WORKSPACE_FULL_ACCESS` (`:753`)

**The external runtime:**

- The file `<data>/external-runtimes.json`: a regular file, not a link, at
  most 1,048,576 bytes, no group or other bits. Shape:
  `{ "<botId>": { "token": "<32 to 4096 characters, no white space>",
  "threadId": "<id>" } }` (`server/external-runtime.ts:7-8`, `:17-49`).
- The grant in memory: `{ botId, threadId, tokenHash }`. The token itself is
  not kept (`server/external-runtime.ts:6`, test
  `external-runtime.test.ts:27-33`).
- The run id: `external-runtime:<botId>:<threadId>` (`server/index.ts:1624-1626`).
  It comes from the bot and the thread, so it is the same after a restart.
- The rows in `runtime.db`: a root with the requester and origin above and
  `reply: "poll"`, and children with `reply: "poll"`
  (`docs/runtime-contract.md:13-25`, `server/index.ts:13489-13490`).
- Backups leave out the file and its temporary copies
  (`server/workspace-backup-policy.ts:72-73`, grep only).

**Environment variables:**

| Variable | Meaning | Where |
|---|---|---|
| `OMB_LOOPBACK_TRUST` | `owner` or `service`. Any other value that is not empty gives `service` | `server/request-auth.ts:104-127` |
| `OMB_DEV_TRUST_LOCAL_BROWSER` | `"1"` only, on a server from source with `owner` trust | `:162-172` |
| `OMB_CLI_OWNER_STDIN` | `"1"`: read the CLI secret from stdin. Deleted after the read | `server/cli.ts:720`, `server/index.ts:761-772` |
| `OMB_SHARED_WORKSPACE_FULL_ACCESS` | `"1"`: the operator policy | `server/enterprise.ts:130` |
| `OMB_DESKTOP_PARENT` | `"1"`: the desktop app. It turns the policy off and forces `owner` trust | `server/enterprise.ts:130`, `server/request-auth.ts:110-112` |
| `OMB_COMMS_TOKEN`, `OMB_EXTERNAL_RUNTIME` | given to the bridge of an external runtime | `external-runtime.e2e.test.ts:83-84` |

## 5. The UI

The UI was not read (`src/` and `electron/` are out of scope for this batch).
This feature serves programs, not the window. The server sends:

- `GET /api/health` with the `capabilities` flags (section 3.10, item 8).
- the receipt, the snapshot and the refusals of section 4.
- the user line of a guarded send, with `relayed: true` and the sender name
  of `onBehalfOf`, through the normal change events of the store (the path
  of the event was not read).
- `card.answeredBy` with the kind `worker`, `loopback` or `session`
  (`server/index.ts:1104-1108`).
- for an external runtime: in the peer's work thread, a request line with
  `roomRequest.phase: "request"` and `from.botId` of the runtime bot. In the
  pinned thread, activity rows "Peer replied" and messages from the peer
  (`external-runtime.e2e.test.ts:171-173`, `:278-281`).
- refusals of the gate with an `errorKey` such as
  `serverError.auth.sharedServerServiceOnly` (`server/request-auth.ts:806-808`).

## 6. The tests

| Test file | What it proves |
|---|---|
| `server/guarded-requests.test.ts` | The path walk: a continuation passes, and a newer user line, a sibling, a duplicate `sendId`, a steered or peer source, a missing parent and a cycle are refused (`:18-36`). A chain of 500 gives the size error (`:41-45`). A card binds to its first user line (`:46-51`). A plain question does not need input, a permission card and a secret card do (`:52-62`). A new execution id or turn id breaks the fence (`:11-17`) |
| `server/guarded-messages-api.test.ts` | On a real server process: the health flag, and 400 for a bad body (`:92-107`). 409 for a foreign thread, 403 for a foreign `Origin` or a proxy header. A lost answer returns the same receipt, also after the turn ends and the level changes (`:109-131`). `guarded_branch` and `guarded_permissions` (`:133-149`). `guarded_busy` with no queue and no steer (`:151-172`). Two sends at the same time: one wins (`:174-190`). The snapshot and the exact stop (`:192-215`). A settled request and a later human turn (`:217-235`). A thread that waits for a teammate refuses (`:238-296`) |
| `server/admission-golden.test.ts` | Each of the five busy facts alone refuses `guarded_busy`. No busy fact gives `start` (`:96-108`) |
| `server/turn-dispatch-guard.test.ts` | `guarded_busy` is not a retryable admission block (`:20-28`). The turn fences that the stop uses (`:32-226`) |
| `server/full-access-workflows.e2e.test.ts` | Idempotent guarded sends (`:70-71`). `guarded_permissions` for a missing or wrong level (`:128-131`). 403 for a Full thread without the policy (`:132`). A restart while a request waits: `untracked`, new execution id, `requestPending` still `true`, and the work goes on (`:256-296`) |
| `server/external-runtime.test.ts` | The file rules: rotation, removal, binding, a bare token, a deleted, hidden or archived thread, two equal tokens, bad headers, a bad file, a large file, a loose mode, a symbolic link and a directory (`:27-135`) |
| `server/external-runtime.e2e.test.ts` | The file is read with no restart. 401 and 403 cases. The three routes, each call a new root, other routes 403 (`:104-173`). Read from another chat (`:182-205`). A token that changes during a slow body (`:214-230`). The pinned thread (`:236-253`). Outside content (`:260-292`). The MCP bridge (`:303-333`) |
| `server/external-runtime-timeout.e2e.test.ts` | A long ask answers in under 10 s, and the result comes by poll. The bot's own engine does not run (`:11-63`) |
| `server/request-auth.test.ts` (ranges) | Each branch of the trust choice (`:842-869`). Each Slack-worker call passes under `service`, and each admin call gets 403 (`:739-788`). The CLI secret opens only pairing (`:871-886`). A browser is never the owner (`:889-1000`) |
| `server/cli-service-trust.e2e.test.ts` | The real CLI under `service`: no code in a log, 403 for pairing without the secret, and a clear error for `pair` and `sessions` (`:59-81`) |
| `server/trust-controls.e2e.test.ts` | The outbound hold at Full access, for sessions. It does not test loopback trust (`:182-741`) |

Not tested in the files read:

- `onBehalfOf`, its usage booking and `relayRefusal`.
- a relayed reaction.
- the phase `waiting` over HTTP for a guarded send, 413 over HTTP, and
  `guarded_request_untracked` over HTTP.
- a `service` caller (a bot shell) that uses the guarded routes. This is the
  open risk.
- an external runtime that is not loopback, on Windows, with `reply: "none"`,
  with the 240 s limit or with more than four bots.

The test of remembered permissions may not test what it claims. It sets the
thread to `auto` (`guarded-messages-api.test.ts:141`) and then sets the bot
to `ask` with `alwaysAllow` (`:144`). The level of the thread wins
(`packages/phone-protocol/src/approval-mode.ts:58`), and the bot change has
an opt-in `applyToAllThreads` (`server/routes/bot-patch.ts:604`) that the test
does not set. So the refusal at `:145` can come from `auto`, not from
`alwaysAllow`.

## 7. Ours compared

The feature is "not planned" (group "no"). Decision D10 keeps the product a
desktop application with no HTTP server for now. Its rules: a listener binds
`127.0.0.1` only, and "A request is never trusted because of its network
address alone".

| Reference | What it does | Ours |
|---|---|---|
| `server/routes/bot-messages.ts:156-417` | The guarded send route | No route. If a server comes, `bot-cli` serves the route and `bot-core` makes the decision |
| `server/admission.ts` | The pure admission rule, with the `guarded` surface | `bot-core`, the runtime (steps 8 and 13). Our admission is a pure function too, and the `guarded` surface is one more case of it |
| `server/guarded-requests.ts` | The path walk, the fence and "needs input" | `bot-core`. Pure functions over the stored messages |
| `server/index.ts:1882`, `:4509-4555`, `:7580-7615`, `:14599-14623` | The owner record, the snapshot, the completion fence and the stop | `bot-core`, the runtime. It owns all work state (`AGENTS.md`) |
| `server/send-idempotency.ts` | The receipt for a `sendId` | `bot-protocol` ids (D17) and the store of step 8. A write with the same id is a no-op (`changelog.md` section 7) |
| `server/external-runtime.ts`, `server/index.ts:1617-1642`, `:12685-12744` | The standing token and the three routes | Not planned. Our per-turn capability (P98) is the base for it |
| `server/request-auth.ts` | Loopback trust and the gate | Not ported (P101, D10). P99: a loopback address alone gives a bot nothing |
| `server/vps-loopback.ts` | A free port for a VPS viewer | Not planned (VPS computers are not in the plan) |

What we have now: `crates/bot-protocol/src/ids.rs` has `BotId`, `ThreadId`,
`TurnId` and `MessageId` (`:6-21`), and `message.rs` has a message with an id,
a role and text (`:15-18`). We have no sender field, no `sendId`, no request
record and no server. The other crates are empty.

Added at `26a102f16`: the research client and the network connector (the
section "Changes up to `26a102f16`") have nothing of ours yet. Step 13 keeps
"a check before each act" for any long call. A gate to a private network is
not planned.

## 8. Where we can be better

These are proposals for the author. The main session gives them P-numbers.
Each one starts with the problem in the reference.

**P1346. A relay holds its own credential, and no route answers by address.**
Problem in the reference: under `service` trust a bot's shell is a loopback
caller. It can post into any thread through the guarded route, also a
Full-access thread, open a new Full thread while the shared policy is on,
stop a request and decline a card (`server/request-auth.ts:43-49`,
`docs/verification/shared-workspace-trust.md:105-109`). The planned fix, "a
relay token only the Slack worker holds", is not built at `eb9059671`. This is
the release problem "A secret or an access right in the wrong place" (for
example v0.1.113, "Web pages no longer get owner access"). Our answer: each
outside client (a relay, an external runtime) gets its own credential with a
list of routes. A loopback address gives nothing. This adds to P99. Reason:
a known problem.

**P1348. A named person on a relay is checked, and the stored line says that it
is relayed.** Problem in the reference: `onBehalfOf` books the turn to any
email or name that the caller gives, and names the line after that person
(`server/routes/bot-messages.ts:289-291`, `:381`). Only a Team Cloud checks
the named person (`server/index.ts:11897`). The document says the sender does
not change (`docs/verification/guarded-messages.md:18-20`). Release problem:
"A secret or an access right in the wrong place", in all six periods of
`changelog.md` section 5. The nearest example is "Automations stay within the
accounts each bot may use." (v0.1.178). No release note names a relay that
names a person, so this proposal is partly a judgment call. Our answer: the
message type has the author (the relay) and a separate "for" field. A "for"
field is accepted only for a person that the relay credential may name.
Reason: a wrong state that the type refuses.

**P1347. The owner of a request is stored, so a stop works after a restart.**
Problem in the reference: the owner record is in memory
(`server/index.ts:1882`). After a restart a waiting request reads `untracked`
and the caller cannot stop it (`full-access-workflows.e2e.test.ts:288-291`,
`server/index.ts:14613-14616`), but the work goes on. Release problem: "State
lost at a restart or a crash", for example v0.1.24 ("survive a restart"),
v0.1.74, v0.1.107, v0.1.165 and v0.1.180. Our answer: the runtime writes the request,
its execution id and its stop flag in the same transaction as the turn row
(`AGENTS.md`). A stop after a restart compares the stored values. Reason: a
known problem.

**P1349. Follow the reference: a send from outside has preconditions and never
joins a queue.** The reference starts the turn only when the level, the leaf
and the free state match, with no `await` between the checks and the start
(`server/routes/bot-messages.ts:359-383`, `server/admission.ts:133-139`). A
retry returns the first receipt (`server/index.ts:7104-7116`). We take this as
it is, as one more case of our pure admission function. It answers the
release problem "The same work done or delivered two times, or lost". Not a
change from the reference.

**P1350. An external runtime's token is issued by a command, kept as a hash, and
never put in an environment variable.** Problem in the reference: the operator
writes the token file by hand (`docs/self-hosting.md:1744-1753`). The bridge
gets the token in `OMB_COMMS_TOKEN` (`external-runtime.e2e.test.ts:83-84`), and
each child process inherits the environment. On Windows there is no mode
check (`server/external-runtime.ts:20`, `:23`). Release problem: "A secret or
an access right in the wrong place" ("Cloud secrets over a pipe, not the
environment", v0.1.92). Our answer: a CLI command makes the token, shows it one
time and stores only its hash. The bridge reads the token from a file or
stdin. Reason: a known problem. This applies only if the feature comes.

**P1351. A test for each guarded refusal checks one cause only.** Problem in the
reference: the test of remembered permissions can pass because of the `auto`
level, not because of `alwaysAllow` (`guarded-messages-api.test.ts:141-146`,
section 6). Release problem: none. This is a judgment call: a test that
proves the wrong cause can hide a regression of the approval check.

**P1352. A guarded send waits only for its own thread.** Problem in the
reference: a room turn of the bot on any thread refuses the guarded send
(`server/routes/bot-messages.ts:375`), and the main chat gets no exception
from the thread limit (`server/index.ts:2190-2193`). The caller must retry,
and `guarded_busy` is not a retryable block for the server
(`turn-dispatch-guard.test.ts:20-28`). Release problem: "Busy" and races
between bots. v0.1.180 made a message to the main conversation "never wait
behind the bot's other threads" (comment `server/index.ts:2191`: "The
person's main chat is never at capacity"), and the guarded path does not get
that rule. Earlier examples are v0.1.21, v0.1.81 and v0.1.149. Our answer: the guarded surface uses the same rule as a
person's send for room turns. This is a judgment call. The reference chose
the strict rule on purpose ("refuse when anything is busy",
`server/admission.ts:10`).

**The problems of `changelog.md` section 5 that the reference has here:**

| Problem | In this feature |
|---|---|
| A secret or an access right in the wrong place | Yes. The bot shell under `service` trust (P1346). `onBehalfOf` with no check off a Team Cloud (P1348). A Full thread from any loopback caller when the policy is on (`server/routes/tasks.ts:218-221`). `OMB_LOOPBACK_TRUST=owner` on a hosted workspace gives only a warning (`server/request-auth.ts:117-119`). The token of an external runtime in an environment variable (P1350). Good: the hash only, the mode check, no backup of the file, the CLI secret over stdin |
| A turn or a wait that does not end | Not seen. A guarded send never waits in a queue. The long poll stops at 240 s. The root of an external call ends at once. A request can stay `waiting` while a coordination root waits. The runtime limits a wait for input to three days (`docs/runtime-contract.md:91`, not checked in code) |
| State lost at a restart or a crash | Yes, in part. The owner record of a request (P1347). The CLI secret, on purpose. The stored fences stop a false success. The grants of an external runtime come from the file, so they come back after a restart |
| The approval model changed | Yes. The exact level check, Ask with no remembered grants, a Full thread only by the operator policy, decline-only for a `service` caller, and Ask by default on a hosted workspace |

At `26a102f16`, four more proposals are in the plan file (P1543 to P1546):

- **P1543.** A long outside call stops its request in flight when access
  goes. The reference checks only between requests
  (`server/research.ts:216-217`, `:224`).
- **P1544.** A route store that cannot read its file refuses each listed
  name and never writes over the file (`server/network-connectors.ts:72-74`,
  `:89-90`).
- **P1545.** A site of the team's network is given to some bots, not to
  all (`server/network-connectors.ts:9`).
- **P1546.** Each route to the team's network and each refusal writes an
  audit event (`server/bot-box/egress-gate.ts:101-117`, `:140-152`).

## 9. Not verified

The main session checked these claims against the code at `eb9059671`: the
schema and the three checks (`server/routes/bot-messages.ts:156-172`,
`:284-292`, `:359-384`), the admission rule (`server/admission.ts:133-139`),
the receipt before the checks (`server/index.ts:7093-7118`, `:7136-7143`),
the pause check in `beginTurn` (`:7438`), the owner map (`:1879-1887`), the
snapshot (`:4509-4537`), the follow and stop routes (`:14599-14623`), the
relay check (`:11897`), the external runtime file and capability
(`server/external-runtime.ts:7-73`, `server/index.ts:1617-1642`,
`:1750-1769`), the route list (`:12692-12697`), the long poll
(`:13605-13634`), the hand-off branch (`:13483-13491`, `:13506`, `:13519`,
`:13581`), `SERVICE_ALLOW` and the trust choice
(`server/request-auth.ts:43-68`, `:104-127`, `:793-816`), the Full thread
rule (`server/routes/tasks.ts:215-222`), the health flags
(`server/routes/status.ts:58-64`), the policy switch
(`server/enterprise.ts:129-132`), the card rule for a service
(`server/index.ts:1053-1057`), the start-up log (`:14948-14951`), the default
level (`packages/phone-protocol/src/approval-mode.ts:76`), and the restart
test (`full-access-workflows.e2e.test.ts:284-292`).

Not verified:

- How the Slack worker uses the guarded routes. It is outside this
  repository. Only comments say so (`server/routes/bot-messages.ts:156`,
  `server/request-auth.ts:43-49`, `request-auth.test.ts:739`).
- That a live call never reads a relayed line back
  (`docs/verification/guarded-messages.md:23-27`).
- `slimMessage` leaves out screenshot pixels (`server/host/message-pages.ts`
  was not read).
- `hostedWorkspaceConfiguration` and `entitled("admin")`. The permission of
  this task covered only `sharedWorkspaceFullAccessConfigured` in
  `server/enterprise.ts`.
- Whether a level change of the bot also changes the levels of its threads.
  Only grep lines of `server/routes/bot-patch.ts` were read. Line 572
  handles a `movedTask`, which was not read. The test caveat in section 6
  depends on this.
- `runOwners.stopRefusal` and `owners.admin` (`server/host/run-owner.ts` was
  not read).
- The default timeouts and sizes in `server/turn-dispatch-guard.ts`.
- The bridge `server/drivers/agents-proxy.ts` beyond lines 5-6, and that it
  sends `OMB_COMMS_TOKEN` as `Authorization: Bearer`.
- How the coordinator completes a `poll` root and the restart code for
  external roots, beyond `server/runtime/runtime.ts:372-380`.
- Who writes the "Peer replied" activity rows.
- The test files that the documents name and this batch did not read:
  `card-answerers.e2e.test.ts`, `hosted-access.test.ts`,
  `runtime-paths.e2e.test.ts`, `comms.test.ts`,
  `routine-delegation.e2e.test.ts`, `agents-proxy.test.ts`,
  `direct-coordination.e2e.test.ts`, `team-setup.e2e.test.ts` and the
  workspace backup tests.
- That a write to an existing file keeps its mode 600. The rotation test
  writes the file with no mode and the new token works
  (`external-runtime.e2e.test.ts:222-225`).
- Whether `serve` on a Cloud home sends no CLI secret. The CLI does not pass
  `cloudHome` (`server/cli.ts:718`). This is an inference, with no test.
- At `26a102f16`: that the connector program itself connects only what its
  own list allows (`shared/network-sites.ts:3-4`). Its code is in
  `scripts/network-connector.mjs`, outside the backend rule of batch 20.
  Answered at `741b0e8684`: it does (`scripts/network-connector.mjs:53-76`) (changed after v0.1.198: see the section "Changes up to `741b0e8684`").
- At `26a102f16`: whether any place logs an enrolment, a link or a refusal
  of a listed site. The connector path of the gate does not call `refuse`
  (`server/bot-box/egress-gate.ts:77-80`, `:101-117`, `:140-152`).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 checked the notes that batches 20 and 22 left for this file
against the reference at `68e42e6e61` (the tag v0.1.198). Each line number
in this section is at `68e42e6e61`. The guarded send, the request fence,
the external runtime and loopback trust do not change in behaviour from
`26a102f16` to `68e42e6e61`. Two files that this file cites change around
them.

| Change | Commit | Tag | File and line |
|---|---|---|---|
| Two update routes need the desktop token on a loopback call, as the other mutating routes do | `5cb1bf1b0d` | v0.1.198 | `server/request-auth.ts:706-709`, `:794-796` |
| The access gate of a bot finds one routine or one run by its id, not by a list of all of them | `464a8dcacc` | v0.1.198 | `server/host/bot-access-gate.ts:13`, `:127-128` |

1. **The update routes** (`5cb1bf1b0d`). `mutatingPublicRoute` now also
   names `/api/updates/engines` and `/api/updates/hold`
   (`server/request-auth.ts:706-709`). The comments say that the first
   "Tells how many chats answer and asks npm for engine versions", and
   that the second "Holds this server's restart for an update". Each is
   "Update all's, never a local program's" or "the updater's". On a server
   with a desktop token, a loopback call to these paths with no desktop
   owner token gets 403 `serverError.auth.desktopOrPaired`
   (`:794-796`).
2. **The access gate of a bot** (`464a8dcacc`). The gate finds the
   routine with `heldRoutineOf` and the run with `runOf`
   (`server/host/bot-access-gate.ts:127-128`). Before, it listed all
   routines or all runs for each request. It uses them only to find the
   target bots of a routine path (`:72-73`, `:83`). `relayedSendRefusal`,
   the check of the person that a guarded send names on a Team Cloud, does
   not change. It is now at `:104-109`.
3. **The notes of batch 20 on the request gate** are in the section "From
   other groups of this update: the request gate" above. They stay true.
   Their lines after `server/request-auth.ts:705` move by 4 (table below).

### Lines that moved

From `26a102f16` to `68e42e6e61`, from the hunk headers of
`git diff -U0 26a102f16 68e42e6e61`. The map starts from the line as it is
at `26a102f16`. A cite in the plan file moves in the same way.

- `server/request-auth.ts` (834 lines): each line from `:706` moves by +4.
  `:737` is `:741`, `:758-761` is `:762-765`, `:790-792` is `:794-796`,
  `:793-816` is `:797-820`, `:806-808` is `:810-812`, `:806-809` is
  `:810-813`, `:811-819` is `:815-823`, `:823-829` is `:827-833`. The
  lines up to `:705` (`:26-28`, `:43-68`, `:83-85`, `:104-127`, `:206-209`,
  `:352-354`, `:383-384`, `:402-404`, `:464`, `:587-594`) do not move.
- `server/host/bot-access-gate.ts`: each line from `:13` moves by +1.
  `:103-108` is `:104-109`.
- `server/index.ts`: `:753` is `:754`, `:756` is `:757`, `:758-760` is
  `:759-761`, `:761-772` is `:762-773`, `:1053-1067` is `:1051-1065`,
  `:1093-1102` is `:1091-1100`, `:1104-1108` is `:1102-1106`, `:1617-1642`
  is `:1615-1640`, `:1620-1623` is `:1618-1621`, `:1624-1626` is
  `:1622-1624`, `:1750-1762` is `:1748-1760`, `:1764-1769` is
  `:1762-1767`, `:1881-1887` is `:1879-1885`, `:2190-2193` is
  `:2188-2191`, `:7551` is `:7549`, `:7556` is `:7554`, `:7580` is
  `:7578`, `:8127` is `:8126`, `:11897` is `:11896`, `:12719-12729` is
  `:12718-12728`, `:12968-12986` is `:12967-12985`, `:13489-13490` is
  `:13488-13489`, `:13586-13635` is `:13585-13634`, `:14599-14623` is
  `:14598-14622`, `:14613-14616` is `:14612-14615`, `:14928-14933` is
  `:14927-14932`, `:14948-14951` is `:14947-14950`. `:7077-7087`: its
  first lines are inside a changed hunk, not mapped.
- `server/routes/bot-patch.ts`: `:572` is `:596`, `:604` is `:628`.
- `server/workspace-backup-policy.ts`: `:72-73` is `:87-88`.
- `docs/self-hosting.md`: `:1744-1753` is `:1747-1756`, `:1759` is
  `:1762`, `:1766-1770` is `:1769-1773`.
- Changed in the range and not mapped: `server/store.ts`, `server/cli.ts`
  and `server/request-auth.test.ts` (not read). In
  `packages/phone-protocol/src/approval-mode.ts` the engine that came back
  in v0.1.196 (`9364a21d41`) only joins two lists of driver kinds (the
  engines with an edits mode and the engines with a native mode). The
  level compare of a thread (`:56-62`) does not change.

### Not verified

- The other cites of `server/index.ts` that are short (`:NNNN` after
  another path) are not mapped.

## Changes up to `741b0e8684` (after v0.1.198)

This update reads the commits from `68e42e6e61` (the tag v0.1.198) to
`741b0e8684` (2026-12-07, the upstream main) that change the network
connector. It also checks the notes that batches 23 and 24 left for this
file. No release has these commits yet. Each line number in this section
is at `741b0e8684`. The guarded send, the request fence, the external
runtime and loopback trust do not change in behaviour. Three commits of
other worktrees change `server/routes/bot-messages.ts` around the guarded
send. Their effect on it is in item 4.

| Change | Commit | Tag | File and line |
|---|---|---|---|
| An IPv4 address of a site is only the plain dotted quad. A host written as a number in any other form matches nothing, on the Cloud and in the connector. The connector connects the address that it checked, not the string that it got | `e46ad1b918` | after v0.1.198 | `shared/network-sites.ts:5-7`, `:13-15`, `:28-33`, `:43-45`, `:52-66`; `scripts/network-connector.mjs:53-76`; `server/bot-box/egress-gate.ts:58-71` |
| The connector stops when the Cloud leaves more than about 40 MiB of answers unread, and the link keeps waiting bytes in blocks | `e46ad1b918` | after v0.1.198 | `scripts/network-connector.mjs:23-43`, `:101-106`, `:157-159`; `electron/device-link-protocol.mjs:17-18`, `:70-97`, `:157-159` |
| The connector follows no redirect with its code or its secret, narrows an old config file to `0600`, and escapes a host from the Cloud in its log | `e46ad1b918` | after v0.1.198 | `scripts/network-connector.mjs:46-47`, `:78-80`, `:128-130`, `:145-147` |

### 1. The form of an address

The commit text gives the hole. A site list had `10.10.10.0/24`. A bot
asked for `10.10.010.5`. The old matcher read each octet as a decimal
number, so the host matched the range. The connector then connected the
string as it came. glibc reads a leading zero as octal, so the connection
went to `10.10.8.5`. The `CONNECT` path of the box gate passed such a host
on as typed.

The rules of `shared/network-sites.ts` now:

1. The comment states the rule: an address is only its plain dotted-quad
   form, and an address that matched is connected as the address that was
   checked (`:5-7`).
2. `IPV4` takes four decimal octets with no leading zero (`:13`).
   `NUMERIC` is any host whose labels are all decimal (zeros allowed) or
   hex (`:15`). A resolver can read such a host as a number.
3. `networkHost(raw)` gives the host as it is matched and connected: lower
   case, one trailing dot removed. It gives `null` for a numeric host that
   is not the plain form, for IPv6, and for a host with a character that a
   name cannot have (`:28-33`).
4. `parseNetworkSite` refuses a site in such a form. A range must have a
   plain base and a prefix length with no leading zero, from 8 to 32
   (`:43`). A name must not be numeric after an optional `*.` (`:45`).
5. `siteMatches` reads the target with `networkHost`. A null host matches
   nothing. A wildcard never matches an address (`:54-57`).

The tests list the refused forms: `10.10.010.5`, `0x0a.10.10.5`,
`10.10.10.05`, `0xa0a0a05`, `168430085`, `10.10.2565` and others
(`shared/network-sites.test.ts:28-50`).

What the connector does (`scripts/network-connector.mjs`):

1. `allowed` reads the host with `networkHost` first. A null host is
   refused before any name lookup (`:54-55`).
2. A listed name or address gives the host as matched (`:57`). A name
   inside a listed range is looked up. Every address that it gives must be
   in a range on the same port. Then the connector connects to the first
   address (`:58-61`).
3. `acceptTarget` connects `to`, the checked value, never the host from the
   Cloud (`:68`, `:71`). The test checks that a fake connect sees only
   `10.10.10.5` and `snipeit.corp` (`scripts/network-connector.test.ts:44-59`).
4. An end-to-end test on Linux listens on `127.0.8.1` and lists
   `127.0.10.0/24`. Three forms through the gate and straight down the link
   are refused, and nothing reaches the listener
   (`server/network-connectors.e2e.test.ts:177-201`).

This answers an item of section 9: the connector connects only what its
own list allows.

A stored site in an old form: the route of the Cloud reads each stored
site again with `parseNetworkSite` (`server/network-connectors.ts:216-217`).
A site that an admin saved before this commit in a form that is now
refused (for example `10.10.010.0/24`) now parses to `null` and routes
nothing. The comment of `route` says that a site an admin listed "never
goes out to the internet" (`:214`). A stale form is not a listed site for
`route`, so the gate treats a target of that site as a target with no
connector. The store does not report it. The connector also drops such an
entry of its own list with no log (`scripts/network-connector.mjs:151`;
`:177` at `551b3a887f`, and the gate side is in part 3 of the section
"Changes up to `551b3a887f`").
A new save refuses it (`server/network-connectors.ts:53-62`). Whether the
window of an admin shows such an entry is not verified.

### 2. A Cloud that does not read

The connector and the lent computer share one link protocol
(`server/network-connectors.ts:2-3`). The commit changes both sides of
it:

- A data frame with no bytes is dropped (`electron/device-link-protocol.mjs:157-159`).
- The bytes from the peer wait in blocks of 64 KiB while a stream has 64
  writes on its socket (`:17-18`, `:90-97`). Before, each frame was a
  separate write.
- The connector counts what waits unsent on its WebSocket: the bytes plus
  512 for each message (`scripts/network-connector.mjs:23-43`). The limit
  is a window for each of 128 streams plus 8 MiB, 40 MiB in all (`:26`,
  test `scripts/network-connector.test.ts:151`).
- Over the limit, the connector closes the link and stops with exit 1. It
  does not dial again (`:101-106`, `:157-159`). The comment says that the
  WebSocket of the runtime "cannot drop a connection whose close the Cloud
  never reads", so each new dial would keep the old link. A service
  manager must start the program again.

### 3. The code and the secret of the connector

- The enrolment and the check "was my secret refused" use
  `redirect: "manual"` (`scripts/network-connector.mjs:80`, `:130`). Before,
  a redirect of the Cloud carried the one-time code or the secret to
  another address. A 3xx is not a refusal, so the connector keeps trying
  (test `scripts/network-connector.test.ts:187-200`).
- After an enrolment, the connector writes the config with mode `0600`,
  then runs `chmodSync(file, 0o600)` off Windows (`:145-147`). The comment
  says that `mode` applies only to a new file. So an old config file that
  everyone could read is narrowed. Between the write and the `chmod`, the
  new secret is in a file with the old mode for a short time. On Windows
  the file is not narrowed. (Changed at `551b3a887f`: the Node connector
  now writes a new 0600 file and renames it, so this window is gone. The
  Rust build still has it. See the section "Changes up to
  `551b3a887f`", parts 1 and 2.)
- The log escapes control and non-ASCII characters of a host from the
  Cloud and cuts it to 253 characters (`shown`, `:46-47`). Before, a host
  with a new line could write a false line in the log.

An older fact of the same code, not changed by this commit: a new
enrolment writes the site list of the Cloud as the `allow` list of the
connector (`scripts/network-connector.mjs:144`, since `1cd841ae0e`). A
list that the IT of the team narrowed by hand is replaced. (Still true at
`551b3a887f`, at `:172`, and the Rust build does the same: section
"Changes up to `551b3a887f`", part 1.) The comment of
the rules says that "neither side alone widens what is reached"
(`shared/network-sites.ts:3-4`), but at a new code the side of the Cloud
sets both lists.

### 4. The guarded send and the new routes of other worktrees

Three commits of other worktrees change `server/routes/bot-messages.ts`
(`482be8c488` `/refine`, `81a5674fea` a widget press, `3f823c0fb7` a file
comment). The guarded send keeps its rules:

- A guarded send cannot answer a widget (`:233`), carry what the person
  pointed at (`:245`) or choose how it meets a running turn (`:251`).
- `/refine` runs only when the send is not guarded (`:352`).
- A widget press now goes with `followUp: "queue"` (`:426`). A guarded
  send cannot be a press, so it still never joins a queue.
- The empty text check now lets a typed message with a file comment
  through (`:268`). A guarded send cannot carry one (`:245`), so it still
  needs text or a reaction.

### 5. Old notes

- Batch 24 (store): the cites of `server/request-auth.ts` move again
  (list below). Applied.
- Batch 23 (automations): the owner trust by default on a server that is
  not a hosted workspace (`server/request-auth.ts:126`). Section 1 of this
  file already says it, and the line does not move. Not applied: the note
  is for `security-model.md` and `headless-server.md`.

### 6. Problems of `changelog.md` section 5

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | Fixed: a host in an octal or hex form reached an address outside the list. Fixed: a redirect carried the code or the secret. Fixed in part: an old config file kept a mode that everyone could read. Still open: every bot reaches every listed site. Still open: a new code replaces the narrowed list of the connector | `shared/network-sites.ts:28-33`; `scripts/network-connector.mjs:80`, `:130`, `:144-147` |
| A turn or a wait that does not end | The connector stops on a Cloud that does not read, and does not dial again | `scripts/network-connector.mjs:157-159` |
| The same work done two times, or lost | A stored site in an old form routes nothing, with no notice | `server/network-connectors.ts:216-217` |
| A file written over after a failed read | No change. P1544 stays | `server/network-connectors.ts:72-74` |
| The approval model changed | No | |

### Lines that moved

From `68e42e6e61` to `741b0e8684` (hunk headers of `git diff -U0`):

- `server/request-auth.ts` (843 lines): lines up to 337 do not move. Each
  line from 338 moves by 5, from 414 by 6, and from 579 by 9. So
  `:352-354` is `:357-359`, `:383-384` is `:388-389`, `:402-404` is
  `:407-409`, `:464` is `:470`, `:587-594` is `:596-603`, `:706-709` is
  `:715-718`, `:741` is `:750`, `:762-765` is `:771-774`, `:794-796` is
  `:803-805`, `:797-820` is `:806-829`, `:810-813` is `:819-822`,
  `:815-823` is `:824-832`, `:827-833` is `:836-842`. `:26-28`, `:43-68`,
  `:83-85`, `:104-127` and `:206-209` do not move.
- `server/routes/bot-messages.ts` (963 lines): each line from 47 moves by
  2, from 69 by 4, from 192 by 7, from 345 by 26, from 494 by 27 and from
  556 by 45. So `:156-172` is `:160-176`, `:156-417` is `:160-443`,
  `:218-220` is `:225-227`, `:226-245` is `:233-252`, `:254-257` is
  `:261-264`, `:289-291` is `:296-298`, `:316` is `:323`, `:325` is
  `:332`, `:359-383` is `:385-409`, `:365` is `:391`, `:375` is `:401`,
  `:380-381` is `:406-407`, `:382` is `:408`.
- `shared/network-sites.ts` (66 lines): `siteMatches` is `:52-66` (its
  comment is `:50-51`), not `:34-48`.
- `server/bot-box/egress-gate.ts`: each line from 64 moves by 7.
  `:77-80` is `:84-87`, `:101` is `:108`, `:101-117` is `:108-124`,
  `:140` is `:147`, `:140-152` is `:147-159`.
- `server/index.ts` (15,150 lines): each line from 453 to 8077 moves by
  -1. Lines from 8078 do not move. So `:754` is `:753`, `:1051-1065` is
  `:1050-1064`, `:1615-1640` is `:1614-1639`, `:1879-1885` is
  `:1878-1884`, `:2188-2191` is `:2187-2190`, `:7578` is `:7577`, and
  `:8126`, `:11896`, `:14598-14622` and `:14947-14950` do not move.
- `server/network-connectors.ts`, `server/routes/network-connectors.ts`,
  `server/network-route.ts`, `server/guarded-requests.ts`,
  `server/external-runtime.ts`, `server/admission.ts`,
  `server/routes/tasks.ts` and `server/host/bot-access-gate.ts`: no change.

### Not verified

- Whether the window of an admin shows a stored site that no longer
  parses.
- Whether the side of the Cloud limits what waits unsent for a connector
  that does not read. Only the side of the connector was read.
- How long the new secret stays in an old file with a wide mode before the
  `chmod` (`scripts/network-connector.mjs:145-147`). (At `551b3a887f` the
  Node build has no such window. The Rust build has one:
  `connector/rust/src/main.rs:67-91`.)

## Changes up to `551b3a887f` (v0.1.199 and after)

This update reads the commits from `741b0e8684` to `551b3a887f`
(2026-12-08, the upstream main after the tag v0.1.199 = `e096d48b4c`) that
change the network connector. It also checks the release note of
v0.1.199 about old copies of the connector, and the notes that batch 24
and the first wave of batch 25 left for this file. Each line number in
this section is at `551b3a887f`. The guarded send, the request fence, the
external runtime and loopback trust do not change in behaviour. Only
their lines move (see "Lines that moved").

The commits `e46ad1b918` (described in the section for `741b0e8684`),
`bed4ea486b` and `34d3316e67` are all in the release v0.1.199.

| Change | Commit | File and line |
|---|---|---|
| A second build of the connector, in Rust, with the same wire and the same allow list | `34d3316e67` (#8853) | `connector/rust/README.md:3-14`; `connector/rust/src/*.rs` |
| The Node connector keeps a half-closed target open, saves its secret through a new 0600 file, stops after three links that never close, and escapes all text from the Cloud | `bed4ea486b` (#8989) | `scripts/network-connector.mjs:24`, `:50`, `:74`, `:85`, `:91-101`, `:103-120`, `:148-151`, `:187` |
| The release note asks each office to download the connector again | `b25a7d4e28` (the note) | `announcements/releases.json:56-61` |

### 1. The Rust connector

**What it is.** `connector/rust` is a program named `omb-connector`. Its
README calls it a "standalone Rust replacement" of
`scripts/network-connector.mjs`: one binary that needs no Node on the
machine of the office (`connector/rust/README.md:3`). It is built from
about 160 crates, "so it is not dependency-free" (`:3`). No release
workflow ships the binary, and no page of the server names it. At
`551b3a887f`, CI builds it and tests it. No commit after `34d3316e67`
changes `connector/`.

**The crates** (`connector/rust/Cargo.toml`; the versions are from
`connector/rust/Cargo.lock`; the licence is from the metadata of the
crate in the local cargo registry, or from `cargo info <crate>@<version>`
for the three versions that the registry did not have). Each licence is
on the list that `AGENTS.md` prefers:

| Crate | Version | Licence |
|---|---|---|
| `bytes` | 1.12.2 | MIT |
| `futures-util` | 0.3.34 | MIT OR Apache-2.0 |
| `reqwest` (no default features; `json`, `rustls-tls`) | 0.12.28 | MIT OR Apache-2.0 (from `cargo info`) |
| `serde` (`derive`) | 1.0.229 | MIT OR Apache-2.0 |
| `serde_json` | 1.0.154 | MIT OR Apache-2.0 |
| `tokio` (`rt-multi-thread`, `macros`, `net`, `time`, `sync`, `io-util`, `signal`) | 1.54.1 | MIT |
| `tokio-tungstenite` (`rustls-tls-webpki-roots`) | 0.26.2 | MIT (from `cargo info`) |
| `url` | 2.5.9 | MIT OR Apache-2.0 (from `cargo info`) |

The crate is `omb-connector` 0.1.0, edition 2024, `publish = false`. The
release profile uses thin LTO and `panic = "abort"`.

**The same rules as the Node build** (the README lists them at `:7-14`):

1. **Command line.** `--cloud`, `--code`, `--config`. The default config
   is `network-connector.json` beside the binary
   (`connector/rust/src/main.rs:60-65`).
2. **The address of the Cloud.** `https`, or `http` only to a loopback
   host with no path, query or fragment
   (`connector/rust/src/link.rs:71-92`).
3. **Enrolment.** `POST /api/network-connectors/enrol` with no redirect
   and a limit of 20 s (`link.rs:120-158`). The check "was my secret
   refused" also follows no redirect, and only a 401 is a refusal
   (`:161-184`).
4. **The allow list** (`connector/rust/src/sites.rs`). An address is only
   the plain dotted quad (`:45-67`). A host that looks like a number in
   another form is refused before any lookup (`:70-77`). A range is /8 to
   /32 with no leading zero (`:133-148`). A wildcard needs a longer host,
   and a name never matches a range (`:187-205`). A name inside a listed
   range on that port is looked up. Every address must be IPv4 and inside
   a range. Any IPv6 address refuses it. The first checked address is the
   one connected, with no second lookup (`:220-262`). The log text of a
   host escapes control and non-ASCII characters and is cut to 253
   characters (`:277-287`).
5. **The link** (`connector/rust/src/mux.rs`). A window of 256 KiB, a
   chunk of 64 KiB, 128 streams, and 10 s to connect (`:27-30`). An empty
   data frame is dropped (`:196-199`). Bytes past the window close the
   stream (`:208-219`), and so does a credit past the window
   (`:463-483`). The stream limit answers "busy" (`:238-241`). A request
   for `chrome` or an empty host is "unsupported", and a port outside 1 to
   65535 is refused (`:268-276`). A host that is not allowed gets
   "not-allowed" and a log line (`:277-291`). A checked address is
   connected as a socket address. A listed name is connected by name, so
   it is looked up again at connect time (`:294-304`).
6. **Bounded memory.** A control frame goes into a queue of 4096 with
   `try_send`. A full queue ends the link (`connector/rust/src/outgoing.rs:13-14`,
   `:53-62`). Data waits for room in a queue of 64 (`:65-67`). Control
   frames go first (`:77-84`). The library answers a WebSocket Ping
   itself and keeps one Pong (`link.rs:275-279`). A message from the
   Cloud is at most 4 bytes plus 64 KiB (`link.rs:114-118`).
7. **Life of a link.** 20 s to open (`link.rs:209-218`), an `about` frame
   with the list it reaches (`:230-235`), a ping each 20 s, and a close
   after 60 s of silence (`:253-259`). Close 4003, or a 401 before the
   link opened, ends the program with an error. Close 4001 waits 150 s.
   Each other end waits 2 s, then twice as long each time, up to 60 s
   (`:311-345`).

**Where the Rust build differs from the Node build at `551b3a887f`.**

1. **A Cloud that does not read.** The Node build stops with exit 1
   (`scripts/network-connector.mjs:185`). The Rust build ends the link
   with 1008 (`LINK_OVERFLOWED`, `link.rs:29`, `:262`) and dials again
   (`:311-345`). The Rust build drops the socket and stops its writer task
   (`:300-302`), so the old link does not stay open. The Node comment
   gives the reason that Node cannot do this (`:183-184`).
2. **The write of the secret.** The Node build now writes a new 0600 file
   and renames it over the old one (part 2). The Rust build opens the
   file with `create`, `truncate` and mode 0600, writes it, and then sets
   the mode to 0600 (`main.rs:67-91`). Its comment says that `mode`
   applies only to a new file. So an old file with a wide mode holds the
   new secret until the `set_permissions` call. If the write fails after
   the truncate, the old config is gone. Off Unix it is a plain
   `fs::write` with no narrowing (`:88-90`). The test checks a file that
   was 0644 before (`:185-218`).
3. **A config that cannot be read.** The Rust build reads a config that
   it cannot read or parse as "none" (`main.rs:119-122`). With `--code`
   it then writes a new one over it (`:137`). The Node build does the
   same (`scripts/network-connector.mjs:167`, `:173`).
4. **Text from the Cloud in the log.** The Rust build prints the error of
   an enrolment (`link.rs:138-145`) and the name of the connector
   (`main.rs:140-144`, `link.rs:220-223`) as received. The Node build
   escapes both since `bed4ea486b` (part 2).
5. **A new enrolment replaces the allow list.** Both builds set `allow`
   to the list of the Cloud (`link.rs:156`;
   `scripts/network-connector.mjs:172`). This is the open problem of
   P1698.
6. **The version.** Both builds send the version `"1"` in the `about`
   frame (`link.rs:18`, `:233`; `scripts/network-connector.mjs:18`,
   `:139`).

**Tests.**

- `connector/rust/tests/review_allow_list.rs:22-51`: a host with a leading
  zero or a hex part never passes a range. `:55-110` (Linux only): with
  `127.0.10.0/24` listed, `127.0.010.1` is refused, and nothing reaches
  `127.0.8.1`.
- `review_empty_frames.rs:35-84`: two million empty frames and a window
  of one-byte frames on 16 streams to a target that does not read. Memory
  grows less than 40 MB.
- `review_open_flood.rs:14-57`: a Cloud that floods opens and never
  reads. The link ends with 1008, and memory grows less than 100 MB.
- `review_ping_flood.rs:16-60`: two million Pings that are never read do
  not end the link, and memory grows less than 40 MB.
- `connector/rust-interop.test.ts:111-150`: the built binary against the
  real Cloud side. It enrols, carries HTTP and `CONNECT` through the box
  gate, echoes 1 MiB whole, keeps a list narrowed by hand after a restart
  with no code, and exits 1 when the admin removes it. `:154-176`
  (Linux): the octal form is refused end to end.
- `.github/workflows/connector-rust.yml:1-60`: format, clippy with
  `-D warnings`, the tests, a release build, the interop test with
  `CONNECTOR_BIN`, and a build of the container. The actions are pinned by
  commit, the token can only read, and the checkout keeps no credentials.
- `connector/Dockerfile.rust`: a build image pinned by digest, then a
  distroless image that runs as user 65532.

### 2. The follow-ups of the Node connector

`bed4ea486b` (#8989, in v0.1.199). The whole file
`scripts/network-connector.mjs` (197 lines) and its test (261 lines) were
read.

1. **A half-closed target.** The socket to a target opens with
   `allowHalfOpen: true` (`:74`). When the target ends its side, the bytes
   that still wait for it are written before the end of the peer.
2. **The secret goes into a new file.** `saveConfig` removes any old temp
   file, writes `.<name>.<pid>.tmp` in the same folder with mode 0600 and
   the flag `wx`, then renames it over the config (`:89-101`). An error
   removes the temp file and stops the program with "Could not save"
   (`:97-100`). The test checks a new inode, mode 0600, no temp file left,
   and the exit on a folder that does not exist
   (`scripts/network-connector.test.ts:82-106`). This replaces the write
   and `chmod` of the section for `741b0e8684`, part 3.
3. **Links that never finish their close.** A link that the program ends
   itself (silence, or answers that the Cloud does not read) counts as
   "lingering" until its connection really closes (`:103-105`, `:118-120`,
   `:148-151`). Past three (`MAX_LINGERING`, `:24`), the program stops
   instead of dialling again (`:187`). The commit text gives the reason:
   the WebSocket of the runtime cannot drop a connection whose close is
   never read. Test: `scripts/network-connector.test.ts:108-134`.
4. **All text from the Cloud is escaped.** `shown` takes a length and
   cuts again after it escapes, so an escaped value never passes its
   length (`:48-50`). The error of an enrolment is escaped and cut to 500
   characters (`:85`). The name is escaped in both log lines (`:138`,
   `:174`). Tests: `scripts/network-connector.test.ts:74-80`, `:233-236`,
   `:243`.
5. **What did not change.** A new enrolment still sets `allow` to the list
   of the Cloud (`:172`). The connector still drops an entry of its own
   list that does not parse, with no log (`:177`). The version is still
   `"1"` (`:18`).

### 3. The release note about old copies

The tag v0.1.199 is a light tag on the version commit `e096d48b4c`. It has
no message. The release note is in `announcements/releases.json`, added
after the tag by `b25a7d4e28`. Its part "Before you update" says:
"**Office network connector:** allow-list entries written with leading
zeros now fail closed. If your office runs a connector downloaded before
this release, download it again." (`announcements/releases.json:58`).

**Check in the code.**

1. The Cloud serves the connector as one file that the office downloads
   (`server/network-connector-script.ts:8-20`). An old copy keeps its own
   copy of `shared/network-sites.ts`.
2. In that old copy, `IPV4` was `^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$`,
   so `10.10.010.5` read as `10.10.10.5`, and the connector connected the
   text as sent (the diff and the message of `e46ad1b918`).
3. So the claim is confirmed for #8961 (`e46ad1b918`). #8989
   (`bed4ea486b`) does not change the allow list. An old copy also lacks
   its fixes: the new 0600 file, the limit of lingering links and the
   escaped text.
4. A new Cloud does not route such a host to a connector, because its
   matcher uses the new rule (`server/network-connectors.ts:212-221`). So
   an old copy is open only to a Cloud that is hostile or broken. That is
   the case that its own list is there for
   (`scripts/network-connector.mjs:6-7`).
5. **No way to find an old copy.** Each build of the connector sends
   `"1"` as its version (part 1, item 6). The status of a connector shows
   the version (`server/network-connectors.ts:185`, `:209`). It is the
   same for a copy from before the release.

**The side of the Cloud: a stored site in an old form.** The note
speaks only of the downloaded program. It says nothing of a site that an
admin saved in a form that is now refused.

1. The store keeps each site as a plain string
   (`server/network-connectors.ts:33-43`). It does not parse the sites at
   load.
2. `route` parses each stored site again. An old form gives `null` and
   matches nothing (`:216-217`).
3. The gate then treats the target as a target with no connector. It
   checks it with the default policy, public addresses only
   (`server/bot-box/egress-gate.ts:19-20`, `:108`, `:126-129`). So a
   private address of a stale site is refused, not sent out to the
   internet. A public address in a stale site goes out directly. This
   follows from the code. It is not tested.
4. Nothing reports the stale site. This is P1699.

### 4. Old notes

| Note (source) | Result |
|---|---|
| The link protocol: 64 writes per stream, bytes in blocks, an empty frame dropped (batch 24, `security/bot-box.md`, "For other files") | Refused: already in part 2 of the section for `741b0e8684`. `electron/` was not read (backend only) |
| WX21, WX22 of batch 24 (a new enrolment keeps the list, a stale stored site) | Already in the plan as P1698 and P1699. New facts in the plan |
| The request-auth line shift (batch 24, `store/E-shell.md`) | Applied in "Lines that moved" |
| The other notes of batch 24 and of the first wave of batch 25 | Not for this file |

### 5. Problems of `changelog.md` section 5

| Problem | In this range | Where |
|---|---|---|
| A secret or an access right in the wrong place | Fixed in the Node build: the secret is never in a file with a wide mode. Still in the Rust build: the secret is in the old file until the mode changes, and Windows gets no narrowing. Still open in both: a new code replaces the narrowed list. New: an old copy keeps the old address rule, and the Cloud cannot see which copy runs | `scripts/network-connector.mjs:89-101`; `connector/rust/src/main.rs:67-91`; `link.rs:156`; `announcements/releases.json:58` |
| A turn or a wait that does not end | The Node build stops after three links that never close | `scripts/network-connector.mjs:24`, `:187` |
| A file written over after a failed read | Both builds read a config that cannot be parsed as "none". With a code, they write over it. The Rust build also truncates before it writes | `scripts/network-connector.mjs:167`, `:173`; `connector/rust/src/main.rs:119-122`, `:67-91` |
| The same work done two times, or lost | A stored site in an old form routes nothing, with no notice. No change | `server/network-connectors.ts:216-217` |
| A feature added, then removed or reversed | Two builds of one program, and the Rust build lacks the follow-ups of the next day | part 1 |
| The approval model changed | No | |

### 6. Corrections in place

- Section "Changes up to `741b0e8684`", part 3, the bullet of the write
  with mode `0600` and `chmod`: a note points to part 2.
- Section "Changes up to `741b0e8684`", part 3, the old fact of a new
  enrolment (`:144`): a note gives the line `:172` at `551b3a887f`.
- Section "Changes up to `741b0e8684`", part 1, the stored site in an old
  form (`scripts/network-connector.mjs:151`): a note gives `:177` and
  points to part 3.
- Section "Changes up to `741b0e8684`", "Not verified", the time of the
  secret in an old file: a note says that the Node build no longer has
  this window.

### Lines that moved

From `741b0e8684` to `551b3a887f` (hunk headers of `git diff -U0`):

- `scripts/network-connector.mjs` (197 lines, `bed4ea486b`): from 23, +2.
  From 48, +3. From 86, +21. From 97, +24. From 125, +28. From 149, +26.
  From 161, +27. So `:23-43` is `:25-45`, `:46-47` is `:48-50`,
  `:53-76` is `:56-79`, `:80` is `:83`, `:101-106` is `:125-130` (the
  limit check is `:128`), `:128-130` is `:156-158`, `:144` is `:172`,
  `:151` is `:177`, `:157-159` is `:183-185`. `:145-147` (the write and
  `chmod`) is gone: `saveConfig` (`:89-101`) is in its place.
- `scripts/network-connector.test.ts` (261 lines): from 78, +2. From 80,
  +54. From 167, +56. From 177, +61. So `:44-59` does not move, the check of
  40 MiB is `:207` (it was `:153`, cited as `:151`), and `:187-200` is
  `:248-261`.
- `server/request-auth.ts` (845 lines, `016ad5873d`, `74723688cc`): lines
  up to 712 do not move. Each line from 713 moves by 2. So `:715-718` is
  `:717-720`, `:750` is `:752`, `:771-774` is `:773-776`, `:803-805` is
  `:805-807`, `:806-829` is `:808-831`, `:819-822` is `:821-824`,
  `:824-832` is `:826-834`, `:836-842` is `:838-844`. `:26-28`, `:43-68`,
  `:83-85`, `:104-127`, `:206-209`, `:357-359`, `:388-389`, `:407-409`,
  `:470` and `:596-603` do not move.
- `server/index.ts` (14,915 lines): each line from 477 to 12342 moves by
  -1. So `:753` is `:752`, `:1050-1064` is `:1049-1063`, `:1614-1639` is
  `:1613-1638`, `:1878-1884` is `:1877-1883`, `:2187-2190` is
  `:2186-2189`, `:7577` is `:7576`, `:8126` is `:8125`, and `:11896` is
  `:11895`. The route of a guarded request
  moves from `:14598-14622` to `:14461-14485` (so `:14612-14615` is
  `:14475-14478`). The log line of the loopback trust moves from
  `:14947-14950` to `:14712-14715`, and `:14927-14932` is
  `:14692-14697`. `2501e7f04d` moved other routes out of the file.
- `server/routes/tasks.ts` (508 lines, `897e11112c`, `bfefcb28e6`): from
  26, +1. From 61, +3. From 204, +5. From 208, +9. From 229, +17. So
  `:215-222` is `:224-231` and `:218-221` is `:227-230`.
- `server/workspace-backup-policy.ts`: line 56 changes in place. `:72-73`
  does not move.
- `shared/network-sites.ts`, `server/network-connectors.ts`,
  `server/routes/network-connectors.ts`, `server/network-route.ts`,
  `server/bot-box/egress-gate.ts`, `server/guarded-requests.ts`,
  `server/external-runtime.ts`, `server/admission.ts` and
  `server/host/bot-access-gate.ts`: no change.

### Not verified

- The licences of the dependencies of the eight crates (about 160 crates
  in `Cargo.lock`). The lead of batch 25 checked the licences of
  `reqwest` 0.12.28, `tokio-tungstenite` 0.26.2 and `url` 2.5.9 with
  `cargo info`.
- Whether a person can download the Rust build anywhere. No release
  workflow of the reference ships it at `551b3a887f`.
- Whether a stale stored site shows in the window of an admin (no
  change from the section for `741b0e8684`).
- The Rust and the interop tests were read, not run.
- The `electron/device-link-protocol.mjs` part of `bed4ea486b` (backend
  only).

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (2026-12-10, the
version commit of the tag v0.1.201). The range starts at `551b3a887f` and
holds the tag v0.1.200 (`a475ee0999`). Batch 26 reads one part of one
commit for this file: the public-only fetch of `36f5e324bc` (#9256, only
in v0.1.201). The guarded send, the fence, the external runtime, the
office network connector and the rule of loopback trust (`owner` or
`service`) do not change in behaviour. A paired phone still arrives as a
loopback caller with owner scopes, and it can now do more: see
[`security-model.md`](security-model.md), section "Changes up to
`3597bf62b6`", part 3.
The changes of the request gate (the browser extension, the owner's
phone, members on a Local VM) are in
[`security-model.md`](security-model.md), section "Changes up to
`3597bf62b6`". The report is `.research/security.md` in the worktree
`update-security-b26`.

| Change | Commit | File and line | Part below |
|---|---|---|---|
| The fetch of a routine script reaches public addresses only | `36f5e324bc` | `server/host/routine-script-fetch.ts:1-5`, `:32-40`, `:42-53`, `:76-101` | 1 |

### 1. The public-only fetch of a routine script

A routine script can call `fetch`. The server makes the request from its
own process (`server/host/routine-script-tools.ts:113`;
`server/routine-script-globals.ts:127-159`). The file states the security
invariant: "it reaches public addresses only. Every name is resolved
here, each address checked, and the connection pinned to the checked
address" (`server/host/routine-script-fetch.ts:1-5`). A script that needs
this computer or its network must run a command as the bot instead.

**How one request goes** (`publicFetch`, `:76-101`):

1. The scheme must be `http` or `https` (`:82`).
2. The server resolves the name to all its addresses (`:36`). Each
   address must be public. If one address is not, the request is refused
   before it connects (`:38`).
3. The request connects to the first address only. A lookup function
   that always gives that address is set on the request, and no shared
   agent is used (`:42-49`). So a DNS answer that changes between the
   check and the connect (DNS rebinding) cannot move the request.
4. A redirect (3xx with `Location`) goes back to step 1 with the new URL.
   At most 5 redirects are followed (`:15`, `:86-88`).
5. A redirect to another origin drops the headers `authorization`,
   `cookie` and `proxy-authorization` (`:91`). A 303, and a 301 or 302 of
   a `POST`, become a `GET` with no body (`:92-96`).
6. The body may be 1 MiB at most (`:16`, `:55-66`).

**Which addresses are refused.** The rule is `isPublicDomainAddress`
(`server/custom-domain.ts:44-62`), the same rule as the check of a custom
domain:

| Family | Refused |
|---|---|
| IPv4 | `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16` (cloud metadata), `172.16.0.0/12`, `192.0.0.0/24`, `192.0.2.0/24`, `192.88.99.0/24`, `192.168.0.0/16`, `198.18.0.0/15`, `198.51.100.0/24`, `203.0.113.0/24`, `224.0.0.0/4`, `240.0.0.0/4` |
| IPv6 | all outside `2000::/3`, and in it `2001::/23`, `2001:db8::/32`, `2002::/16`, `3fff::/20`. So `::1`, `fc00::/7`, `fe80::/10`, mapped IPv4 (`::ffff:0:0/96`) and NAT64 (`64:ff9b::/96`) are refused |

**What is not refused** (derived from the code, not run):

1. The public address of this server itself, and a public address of the
   person's own network. A script can reach the public port of its own
   server.
2. A `Host` header that the script sets. The pin keeps the address, so
   this does not reach a private address.

**Time limit.** The request has no timeout of its own. It ends with the
signal of the script, and a script stops after 30 seconds
(`server/routine-script.ts:16`).

**Tests** (read by name only): a private address, a name with one
private address, a public fetch, a redirect to a private address, a
cross-site redirect without credentials and a 303, a size limit, and a
wrong scheme (`server/host/routine-script-fetch.test.ts:38-80`).

**What it means for us.** The guarded send of a bot (section 3.1) and
this fetch are two kinds of outbound request that the server makes for a
bot. The reference keeps one address rule for both the domain check and
the fetch, and pins the address. Our port needs the same pin and the
check on each redirect. The plan file has P1840.

### 2. Old notes

No note of batch 25 names this file and is still open. The licences of
`reqwest`, `tokio-tungstenite` and `url` are already in the section for
`551b3a887f` ("Not verified").

The catch-up after batch 26 checked the note that the lines of
`server/index.ts` from about 13906 to 14384 move by about -34 (batch 26
`team/skills.md:35`, `team/cards-mentions.md:36`). The note is right for
those lines. Each cite of `server/index.ts` in part 5 was checked by its
content at `3597bf62b6`, and each one is right. The list of offsets in
part 5 was not complete, and is corrected in place.

### 3. Problems of `changelog.md` section 5

- **A turn or a wait that does not end.** The fetch has no timeout of
  its own (part 1). The script limit of 30 seconds ends it.
- **A secret or an access right in the wrong place.** None in this part.
  The fetch drops credentials on a cross-site redirect (part 1, step 5).
- The other themes: none found in this range for this file.

### 4. Corrections in place

None. No fact of the earlier sections is wrong at `3597bf62b6`. Only
lines moved (part 5).

### 5. Lines that moved

From `551b3a887f` to `3597bf62b6` (hunk headers of `git diff -U0`):

- `server/request-auth.ts` (915 lines, `15d2d6af85`, `372ee8c9fb`,
  `4af3a242ed`): from 7, +1. From 38, +3. From 40, +9. From 345, +14.
  From 360, +16. From 594, +23. From 597, +28. From 600, +29. From 605,
  +53. From 625, +64. From 775, +68. From 780, +69. From 787, +70. So
  `:717-720` is `:781-784`, `:752` is `:816`, `:805-807` is `:875-877`,
  `:808-831` is `:878-901`, `:821-824` is `:891-894`, `:826-834` is
  `:896-904`, `:838-844` is `:908-914`, `:26-28` is `:27-29`, `:43-68` is
  `:52-77`, `:83-85` is `:92-94`, `:104-127` is `:113-136`, `:206-209` is
  `:215-218`, `:357-359` is `:371-373`, `:388-389` is `:404-405`,
  `:407-409` is `:423-425`, `:470` is `:486`, and `:603` is `:632`.
  `:773-776` and `:596-602` changed in place (`requiredScope` is now
  `:619-631`, the scope check `:841-847`).
- `server/index.ts` (14,888 lines): the diff has 151 hunks. The offset
  changes at these lines: from 401, +1. From 461, +3. From 632, +5. From
  716, +4. From 1917, +5. From 1996, +6. From 2046, +7. From 2333, +8.
  From 2741, +9. From 2776, +11. From 4445, +19. From 4463, +20. From
  4600, +8. From 4648, +4. From 4662, -3. From 4736, -9. From 6273, -8.
  From 6308, -10. From 7579, -11. From 8638, -7. From 9145, -6. From
  9149, -5. From 9372, -4. From 11024, -5. From 11036, -9. From 11075,
  -10. From 11094, -27. From 11126, -25. From 11134, -24. From 11282,
  -22. From 11289, -20. From 11917, -19. From 12323, -18. From 12447,
  -17. From 12450, -16. From 12479, -14. From 12644, -43. From 13423,
  -44. From 13436, -33. From 13582, -34. From 14386, -33. From 14509,
  -32. From 14512, -31. From 14536, -30. From 14539, -29. From 14541,
  -28. From 14558, -27. (Corrected in the catch-up after batch 26: the
  first list had only 12 of these steps, so it gave wrong offsets
  between them, for example +8 for the lines from 2741 to 7578. The
  lines that this file maps below were right.) So `:752` is `:756`, `:1049-1063` is `:1053-1067`,
  `:1613-1638` is `:1617-1642`, `:1877-1883` is `:1881-1887`,
  `:2186-2189` is `:2193-2196`, `:7576` is `:7566`, `:8125` is `:8114`,
  and `:11895` is `:11875`. The route of a guarded request moves from
  `:14461-14485` to `:14428-14452` (so `:14475-14478` is
  `:14442-14445`). The log line of the loopback trust moves from
  `:14712-14715` to `:14685-14688`, and `:14692-14697` is
  `:14665-14670`.
- `server/workspace-backup-policy.ts` (`fc7eb31a5b`): line 56 changes in
  place again. `:72-73` is `:73-74`.
- `server/host/bot-access-gate.ts` (`33b48293fd`): `setupCardRefusal`
  also counts a batch of skills (`:93`, `:99`). `:103-108` and
  `:127-128` do not move.
- `server/routes/tasks.ts`, `scripts/network-connector.mjs`,
  `scripts/network-connector.test.ts`, `connector/rust/`,
  `shared/network-sites.ts`, `server/network-connectors.ts`,
  `server/routes/network-connectors.ts`, `server/network-route.ts`,
  `server/bot-box/egress-gate.ts`, `server/guarded-requests.ts`,
  `server/external-runtime.ts` and `server/admission.ts`: no change.

### 6. Not verified

- The tests of `36f5e324bc` were read by name, not run.
- The rest of `36f5e324bc` (confirmable cards, a thread of its own,
  labelled wake data) was not read. It is for the automations reader.
- Whether `fetch` of a script passes through the egress gate of the bot
  box when the box is on. The fetch runs in the server process
  (`server/host/routine-script-tools.ts:113`), so the box gate does not
  see it. This was derived, not checked.
