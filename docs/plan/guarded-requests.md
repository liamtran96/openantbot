# Plan: Guarded requests

The proposals from the research file
[`../research/features/guarded-requests.md`](../research/features/guarded-requests.md)
(batch 19, wave 2, reference commit `eb9059671`, the tag v0.1.193). The
feature has three parts: guarded messages, external runtimes and loopback
trust. The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it becomes
a decision, a pull request or a choice, and its text leaves this file. A
path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** the rows are in the group "no". P1346 adds a rule to D10 and
  to P99. P1347, P1349 and P1352 are notes for step 13. P1348 goes to step
  2 or 14, and P1351 to step 10. P1350 applies only if the feature comes.
- **State:** all open. Decide P1346 (no route trusts a caller for its
  address) first.
- **The main finding:** under `service` trust, the shell of a bot is a
  loopback caller with all the rights of the Slack worker. It can post into
  a Full-access thread and stop requests. The reference names this as an
  open risk, and its planned fix is not built
  (`server/request-auth.ts:39-45`). The owner of a request is only in
  memory, so a stop fails after a restart (`server/index.ts:1880-1886`).

## Proposals

### P1346. An outside client holds its own credential, and no route trusts a caller for its address

- **Problem in the reference:** under `service` trust, the shell of a bot is a
  loopback caller. It can do all that the Slack worker does: post into any
  bot's thread through the guarded route (also an existing Full-access
  thread), open a new Full-access thread while the shared Full-access policy
  is on, stop a request and decline a card (`server/request-auth.ts:39-45`,
  `docs/verification/shared-workspace-trust.md:105-109`). A Full thread opens
  for any loopback caller, `owner` or `service` (`server/routes/tasks.ts:203-206`).
  The gate gives a `service` caller only the `client` scope, but it does not
  check the scope of a loopback caller, so the caller reaches the guarded
  routes that need `admin` for a session (`server/request-auth.ts:783-786`,
  `:564-571`, `:735-738`). The fix that the reference planned, "a relay token
  only the Slack worker holds", is not built at `eb9059671`. Release problem:
  "A secret or an access right in the wrong place" (all six periods of
  `changelog.md` section 5). Example: "Web pages no longer get owner access"
  (v0.1.113).
- **Step:** no step. Add it to decision D10 and to P99. P98 (a capability for
  each turn, step 12) is the base for it.
- **Options:**
  - a. Add a rule to D10: each outside client (a relay, an external runtime,
    a CLI) holds its own credential with a list of routes. A request with no
    credential gets nothing, also from `127.0.0.1`. (Recommended.)
  - b. Keep D10 as it is. P99 already says that a loopback address alone gives
    a bot nothing. Record P1346 only as a fact for the day a server comes.
- **Where in `docs/plan/README.md`:** the row "A secret in the wrong place" of
  the table "The problems of the reference, and the proposals".

### P1347. The owner of a request is stored, so a stop works after a restart

- **Problem in the reference:** the owner record of a request is in memory
  only (`server/index.ts:1880-1886`). After a restart, a request that waited
  reads `untracked`, with a new execution id
  (`server/full-access-workflows.e2e.test.ts:288-291`). The stop route then
  refuses with 409 `guarded_request_untracked`
  (`server/index.ts:14614-14617`). The work still goes on: the teammate runs
  again one time, and the Chief resumes one time
  (`server/full-access-workflows.e2e.test.ts:284-287`). So the outside caller
  cannot stop work that still runs. Release problem: "State lost at a restart
  or a crash", for example v0.1.24 ("survive a restart"), v0.1.74, v0.1.107,
  v0.1.165 and v0.1.180.
- **Step:** 13 (the runtime in `bot-core`). Also step 8 for the store row.
- **Options:**
  - a. The runtime writes the request, its execution id and its stop flag in
    the same transaction as the turn row (`AGENTS.md`). A stop after a
    restart compares the stored values. (Recommended.)
  - b. Follow the reference: memory only, and a request after a restart
    cannot be stopped from outside.
- **Where in `docs/plan/README.md`:** the row "State lost at a restart".

### P1348. A named person on a relay is checked, and the stored line says that it is relayed

- **Problem in the reference:** `onBehalfOf` books the turn to any email or
  name that the caller gives (`server/routes/bot-messages.ts:289-291`). The
  stored line gets that person's name as its sender (`:380-381`). Only a Team
  Cloud checks the named person (`server/index.ts:11899`), and it checks only
  that the person can chat with the bot (`server/host/bot-access-gate.ts:103-108`).
  The document of the reference says that the sender does not change
  (`docs/verification/guarded-messages.md:18-20`). Release problem: "A secret
  or an access right in the wrong place". The nearest example is "Automations
  stay within the accounts each bot may use." (v0.1.178). No release note
  names a relay that names a person, so this proposal is **partly a judgment
  call**.
- **Step:** 2 or 14. The row "Who sent a message" of `changelog.md` section 7
  already puts the sender into the message type of `bot-protocol` in step 2
  or step 14.
- **Options:**
  - a. The message type has the author (the relay) and a separate "for"
    field. The store accepts a "for" field only for a person that the relay
    credential may name. (Recommended.)
  - b. Follow the reference: a "for" person is a display name and a usage
    label, with no check off a Team Cloud.
- **Where in `docs/plan/README.md`:** the row "A secret in the wrong place".

### P1349. Follow the reference: a send from outside has preconditions and never joins a queue

- **Judgment call? No. This follows the reference.** It has no "Problem in the
  reference" line because it copies the reference.
- **What the reference does:**
  - The guarded send starts a turn only when the level of the thread is
    exactly the expected level, the active leaf is the expected leaf, and the
    bot is not busy. No `await` comes between the checks and the start
    (`server/routes/bot-messages.ts:359-383`).
  - The admission rule refuses on any busy fact. It never queues and never
    steers (`server/admission.ts:133-139`, test
    `server/admission-golden.test.ts:96-108`).
  - A retry with the same `sendId` returns the first receipt
    (`server/index.ts:7111-7123`).
  - A paused or held bot is refused inside `beginTurn`
    (`server/index.ts:7445`).
- **Release problem that it answers:** "The same work done or delivered two
  times, or lost".
- **Step:** 13. The guarded surface is one more case of the pure admission
  function in `bot-core`. The `sendId` receipt uses the ids of step 2 (D17)
  and the store of step 8.
- **Options:**
  - a. Add a note to step 13: the admission function has a `guarded` case that
    follows the reference. (Recommended.)
  - b. No note until a server comes.

### P1350. An external runtime's token is made by a command, kept as a hash, and never put in an environment variable

- **Problem in the reference:** the operator writes the token file by hand
  (`docs/self-hosting.md:1744-1753`). The bridge gets the token in the
  environment variable `OMB_COMMS_TOKEN`
  (`server/external-runtime.e2e.test.ts:83-84`, `docs/self-hosting.md:1766-1770`),
  and each child process inherits the environment. On Windows there is no
  `O_NOFOLLOW` and no mode check (`server/external-runtime.ts:20`, `:23`).
  Release problem: "A secret or an access right in the wrong place", for
  example "Cloud secrets over a pipe, not the environment" (v0.1.92) and
  credentials in "process arguments" (v0.1.19).
- **Good parts to keep:** the server keeps only the SHA-256 of the token and
  compares it in constant time (`server/external-runtime.ts:9-14`, `:42`). It
  reads the file again for each check, so a change revokes at once
  (`:69-73`). Two entries with the same token give no grant (`:52-54`).
  Backups leave out the file (`server/workspace-backup-policy.ts:71-72`).
- **Step:** no step. The feature is not planned. This applies only if it
  comes.
- **Options:**
  - a. A CLI command makes the token, shows it one time and stores only its
    hash. The bridge reads the token from a private file or from stdin. On
    Windows, the check reads the access list of the file. (Recommended if the
    feature comes.)
  - b. Follow the reference: a file written by hand, and the token in the
    environment of the bridge.

### P1351. A test for each guarded refusal checks one cause only

- **This is a judgment call.** Release problem: none.
- **What the reference does:** the test of remembered permissions first sets
  the thread to `auto` (`server/guarded-messages-api.test.ts:141`). Then it
  sets the bot to `ask` with `alwaysAllow` (`:144`). The level of the thread
  wins over the level of the bot
  (`packages/phone-protocol/src/approval-mode.ts:56-62`). A bot change has an
  opt-in `applyToAllThreads` (`server/routes/bot-patch.ts:604`) that the test
  does not set. So the refusal at `:145` can come from `auto`, not from
  `alwaysAllow`. Not verified: whether `server/routes/bot-patch.ts:572`
  (`movedTask`, not read) changes the thread level.
- **Why it matters:** a test that proves the wrong cause can hide a
  regression of the approval check.
- **Step:** 10 (approvals), or step 13 if the guarded case comes there.
- **Options:**
  - a. Each refusal test changes one fact from a known good state, and
    asserts that the other facts are still good. (Recommended.)
  - b. Follow the reference.

### P1352. A guarded send waits only for its own thread

- **Problem in the reference:** a room turn of the bot on any thread refuses
  the guarded send (`server/routes/bot-messages.ts:375`). A person's own send
  waits only for a room turn on its own thread (`server/admission.ts:90-94`).
  The guarded caller gives no thread to `botAtThreadCapacity`, so the main
  chat gets no exception from the thread limit (`server/index.ts:2189-2192`).
  The comment at `:2190` says "The person's main chat is never at capacity".
  The caller must retry, and `guarded_busy` is not a retryable block for the
  server (`server/turn-dispatch-guard.test.ts:20-28`). Release problem: "Busy"
  and races between bots. v0.1.180 made a message to the main conversation
  "never wait behind the bot's other threads", and the guarded path does not
  get that rule. Earlier examples: v0.1.21, v0.1.81 and v0.1.149.
- **This is also partly a judgment call.** The reference chose the strict
  rule on purpose: "guarded external send: refuse when anything is busy"
  (`server/admission.ts:10`), and the comment "A guarded send is an external
  contract: never queued, never steered, never started under stale
  permissions" (`:134`).
- **Step:** 13.
- **Options:**
  - a. The guarded case uses the same room-turn rule and the same main-chat
    exception as a person's send. It still never queues.
  - b. Follow the reference: refuse when anything of the bot is busy.
    (The safer choice if the author wants the strict contract.)

## Facts for other research files

The worktree did not change these files. Each fact is at `eb9059671`.

### Facts and corrections for `security-model.md`

`security-model.md` cites older commits, so most items are line moves at
`eb9059671`. The content is the same unless the item says otherwise.

1. `:818` and `:1619`: `loopbackTrust` is now `server/request-auth.ts:100-123`
   (it cites `:88-111`). `resolveLoopbackTrust` is `:85-98`.
2. `:828-831`: an empty or white-space `OMB_LOOPBACK_TRUST` counts as not set.
   The check is `raw !== undefined && requested !== ""`
   (`server/request-auth.ts:118`). Test `server/request-auth.test.ts:842-860`.
   Point 4 says "not empty", but point 5 says only "Not set".
3. `:928`: `SERVICE_ALLOW` is now `server/request-auth.ts:46-64`, still 17 rules.
4. `:952`, `:1582`, `:1595` and `:1620`: the open-risk comment is now
   `server/request-auth.ts:39-45` (it cites `:33-39`).
5. `:958`: the guarded level check is now
   `server/routes/bot-messages.ts:359-383` (it cites `:315-338`). The level
   check itself is `:362-366`.
6. `:1208`: the Full-task rule is now `server/routes/tasks.ts:200-207`. New:
   `:207` refuses with 409 "the bot's approval mode is still being confirmed"
   while `bot.approvalGrant` is pending.
7. `:1211`: `sharedWorkspaceFullAccessConfigured` is now
   `server/enterprise.ts:129-132` (it cites `:101-105`). The flags are
   `server/index.ts:752-753` (it cites `:747-748`). New: the function also
   needs `hostedWorkspaceConfiguration(env)?.portalMembership === true`
   (`server/enterprise.ts:131`), and the server reads it one time at start
   (`server/index.ts:752`).
8. `:1313`: `cardAnswerRefusal` is now `server/index.ts:1052-1066` (it cites
   `:1046-1061`).
9. `:1668` (open question): answered. The guarded send compares the level of
   the **thread**. It reads `store.projectBotForTask(botId, threadId)`
   (`server/index.ts:7143`), which applies `threadApproval`
   (`server/store.ts:1980-1997`). The task's `approvalMode` wins. The bot's
   level applies only when the task has no `approvalMode` and no
   `autoApprove` (`packages/phone-protocol/src/approval-mode.ts:56-62`).
10. New: the start-up log lines (`server/index.ts:14949-14952`):
    - `local requests: service trust (<reason>); without a session, loopback
      may use only health, the Slack worker's guarded routes and bot
      capability routes`
    - `local requests: owner trust (<reason>)`
    - each warning as `local requests: <warning>`
11. New: the actor kinds. A `service` caller is recorded as `{ kind: "worker" }`,
    an `owner` caller as `{ kind: "loopback" }`, and a session as
    `{ kind: "session", sessionId, label, email?, userId? }`. A `userId` that
    starts with `portal:` is left out (`server/index.ts:1092-1101`).
    `card.answeredBy` uses the same kinds. A session answerer has `name` and
    `person` (`:1103-1107`, `:1128-1129`). The verification document gives
    `{ kind: "session", name }` with no `person`.
12. New: the text that a `service` caller gets for an answer that is not a
    decline: "A local service can only decline this request. Approve or
    answer it in OpenMausBot while signed in." (`server/index.ts:1055`).
13. New: the gate does not check the scope of a loopback caller. A `service`
    caller gets the `client` scope after `serviceAllowed`
    (`server/request-auth.ts:783-786`), so it reaches the guarded routes,
    which need `admin` for a session (`:564-571`, `:735-738`).
14. New: the token of an external runtime is a third kind of bearer on
    `/api/internal/*`. The server tries it only after the per-turn tokens
    (`server/index.ts:1749-1761`, `:1626-1641`). It reaches three routes only
    (`:1619-1622`, `:12696-12698`). It does not follow the generation and
    orphan rule. It is active while the file check passes (`:1763-1768`).
    `revokeAllInternalCapabilities` does not touch it (`:1724-1732`).
15. New: `GET /api/health` always has `capabilities: { guardedMessages: 1,
    guardedRequests: 1, guardedFullAccess: 1, guardedOnBehalfOf: 1 }`, and
    `sharedWorkspaceFullAccess: 1` only when the policy is on
    (`server/routes/status.ts:61-63`).
16. New: `fromSource` is `import.meta.url.endsWith(".ts")`
    (`server/index.ts:757`).
17. New: the stop and follow routes of a request set
    `cache-control: private, no-store`. They do not run the pinned-thread
    check or the Cloud thread check of the send route
    (`server/index.ts:14600-14624`).
18. New: `relayRefusal` exists only on a Team Cloud (`server/index.ts:11899`).
    It checks only the chat level of the named person
    (`server/host/bot-access-gate.ts:103-108`).
19. New: whether a Bot API key may act as the owner depends on
    `sharedWorkspaceFullAccessEnabled()` (an admin session) or on a server of
    one owner (an `owner` loopback caller, not on a Cloud home)
    (`server/index.ts:2748`, `:9325`).
20. New, grep only (the files were not read): other `service` trust gates are
    in `server/routes/setup-import.ts:53-87`, `server/routes/secret-cards.ts:27`,
    `server/host/place-inbox.ts:65`, `server/github/git-credential.ts:55`,
    `server/live-access.ts:26`, `:43`, `server/department-access.ts:127`,
    `server/boat-sign-in-host.ts:59`, `server/places/place-proxy.ts:258` and
    `server/headless/commands.ts:52`.
21. Correction for its list of service routes, if it copies the verification
    document: `docs/verification/shared-workspace-trust.md:16-21` leaves out
    `GET /api/health/engines`, `GET /api/seats` and
    `POST /api/testing/internal-capability` (`server/request-auth.ts:46-64`).

### Facts and corrections for `headless-server.md`

`headless-server.md` does not mention guarded routes or external runtimes.

1. Under `service` trust, `openmausbot serve` prints a pairing code only when
   its output is a terminal (`server/cli.ts:865-876`). Else it prints "This
   shared server takes no pairing commands from this machine" and a hint for
   email sign-in (`:883`). Test `server/cli-service-trust.e2e.test.ts:59-65`.
   This corrects `docs/verification/shared-workspace-trust.md:27-28` of the
   reference, which says that `serve` "still prints the first pairing code".
2. Each CLI call sends `x-openmausbot-cli: 1`. The comment says "on loopback
   it grants nothing" (`server/cli.ts:257-258`). The call timeout is 3000 ms
   (`:259`).
3. `pair` and `sessions` under `service` trust print `SERVICE_TRUST_HELP` and
   exit with 1 (`server/cli.ts:264-268`, `:353-354`, `:386-389`, `:398-401`,
   test `server/cli-service-trust.e2e.test.ts:74-81`).
4. The CLI computes the trust with no `cloudHome` and no `fromSource`
   (`server/cli.ts:718`). That `serve` on a Cloud home then sends no CLI
   secret is an inference, with no test.
5. The startup log line under `service` trust names "the Slack worker's
   guarded routes" (`server/index.ts:14949-14951`).

### Facts and corrections for other research files

1. `file-modes-atomic-writes-redaction.md:606-607`: the external runtime check
   refuses only group and other bits (`(stat.mode & 0o077) !== 0`), so mode
   400 also passes (`server/external-runtime.ts:23`). The comment
   `server/index.ts:1616` says "mode 600". On Windows there is no mode check
   (`server/external-runtime.ts:20`, `:23`).
2. `approval-levels.md:1309`: the guarded checks are now
   `server/routes/bot-messages.ts:359-383` (it cites `:316-335`). Also: the
   expected level is `ask` when not given, Ask also needs no `autoApprove`
   and an empty `alwaysAllow` (`:362-366`), and a retry returns the first
   receipt before the checks (`server/index.ts:7111-7123`).
3. `chat-widgets-and-proposals.md:505`: "guarded sends cannot answer a widget"
   is now `server/routes/bot-messages.ts:226` (it cites `:207`). The JSON
   object check is now `:222-224` (it cites `:203-205`, line 503).
4. `harness-upgrades.md:627`: `guarded_branch` is now
   `server/routes/bot-messages.ts:367-369` (it cites `:323-325`).
5. `agent-tools.md` (lines 1258, 1449, 1655-1656, 2010) and `remote-bots.md:417`
   mention external runtimes. New facts for them: the three allowed routes
   (`server/index.ts:1619-1622`), the `wait_ms` limit of 240000 with a 500 ms
   loop and a check of the capability each time (`:13608-13634`), and each
   `coordinate_bots` call as a new root with `reply: "poll"` (`:13484-13491`).
6. `workspace-backup.md:953` lists `external-runtimes.json`. The backup
   pattern also covers its temporary copies
   (`server/workspace-backup-policy.ts:71-72`, grep only).
7. `assignment-runtime.md:1110` (origin and requester): the external runtime
   requester is `{ kind: "external_runtime", runId:
   "external-runtime:<botId>:<threadId>", botId, threadId }`, and its origin is
   `{ kind: "outside", source: "external_runtime", ref: threadId }`
   (`server/index.ts:6827-6833`, `:1623-1625`). A `poll` root completes on a
   tick with no turn (`server/runtime/runtime.ts:372-380`).
8. `reference-features.md` (bookkeeping, not a fact): rows `:332`, `:449` and
   `:451` can change to "done: [`guarded-requests.md`](features/guarded-requests.md)".
9. `changelog.md` section 6 (for the author to decide): none. This batch found
   no reversal in this feature. The three parts came in v0.1.85 and v0.1.86
   (2026-09-20 to 2026-09-23), from the first tags that contain the commits
   `ed1c15d970`, `6610408391`, `8e2d697180` and `c20e0991cd`.
