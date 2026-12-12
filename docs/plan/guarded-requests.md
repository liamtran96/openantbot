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

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. Each
`path:line` is now at `26a102f16`. New proposals P1543 to P1546 are at the
end of "Proposals". No proposal of this file is overtaken: the range does
not change the guarded send, the fence, the external runtime or loopback
trust.

Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag v0.1.198.
No proposal is overtaken and none is new. The cites of
`server/request-auth.ts` after `:705` and of
`server/host/bot-access-gate.ts` after `:12` are corrected in place to
`68e42e6e61`. The section "Update to `68e42e6e61` (v0.1.198), batch 23"
at the end has the other lines that moved.

Updated on 2026-12-07 (batch 24) to commit `741b0e8684`, the upstream main
after the tag v0.1.198. New proposals P1698 and P1699 and the new facts are
in the part "Update to `741b0e8684` (after v0.1.198)" at the end. No
proposal is overtaken.

Updated on 2026-12-09 (batch 25) to commit `551b3a887f`, the upstream main
after the tag v0.1.199. New proposals P1781 and P1782 (agent numbers) and the
new facts are in the part "Update to `551b3a887f` (v0.1.199 and after)" at
the end. No proposal is overtaken. P1698 is now half in the reference.

Updated on 2026-12-11 (batch 26) to commit `3597bf62b6`, the tag
v0.1.201. New proposal P1840 and the new facts are in the
part "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the end. No
proposal is overtaken.

- **Steps:** the rows are in the group "no". P1346 adds a rule to D10 and
  to P99. P1347, P1349 and P1352 are notes for step 13. P1348 goes to step
  2 or 14, and P1351 to step 10. P1350 applies only if the feature comes.
- **State:** all open. Decide P1346 (no route trusts a caller for its
  address) first.
- **The main finding:** under `service` trust, the shell of a bot is a
  loopback caller with all the rights of the Slack worker. It can post into
  a Full-access thread and stop requests. The reference names this as an
  open risk, and its planned fix is not built
  (`server/request-auth.ts:43-49`). The owner of a request is only in
  memory, so a stop fails after a restart (`server/index.ts:1881-1887`).

## Proposals

### P1346. An outside client holds its own credential, and no route trusts a caller for its address

- **Problem in the reference:** under `service` trust, the shell of a bot is a
  loopback caller. It can do all that the Slack worker does: post into any
  bot's thread through the guarded route (also an existing Full-access
  thread), open a new Full-access thread while the shared Full-access policy
  is on, stop a request and decline a card (`server/request-auth.ts:43-49`,
  `docs/verification/shared-workspace-trust.md:105-109`). A Full thread opens
  for any loopback caller, `owner` or `service` (`server/routes/tasks.ts:218-221`).
  The gate gives a `service` caller only the `client` scope, but it does not
  check the scope of a loopback caller, so the caller reaches the guarded
  routes that need `admin` for a session (`server/request-auth.ts:810-813`,
  `:587-594`, `:762-765`, at `68e42e6e61`). The fix that the reference planned, "a relay token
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
  only (`server/index.ts:1881-1887`). After a restart, a request that waited
  reads `untracked`, with a new execution id
  (`server/full-access-workflows.e2e.test.ts:288-291`). The stop route then
  refuses with 409 `guarded_request_untracked`
  (`server/index.ts:14613-14616`). The work still goes on: the teammate runs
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
  Cloud checks the named person (`server/index.ts:11897`), and it checks only
  that the person can chat with the bot (`server/host/bot-access-gate.ts:104-109`
  at `68e42e6e61`).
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
    (`server/index.ts:7104-7116`).
  - A paused or held bot is refused inside `beginTurn`
    (`server/index.ts:7438`).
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
  Backups leave out the file (`server/workspace-backup-policy.ts:72-73`).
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
  chat gets no exception from the thread limit (`server/index.ts:2190-2193`).
  The comment at `:2191` says "The person's main chat is never at capacity".
  The caller must retry, and `guarded_busy` is not a retryable block for the
  server (`server/turn-dispatch-guard.test.ts:21-29`). Release problem: "Busy"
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

### P1543. A long outside call checks its access before each request, and stops the request in flight when access goes

The research section "Changes up to `26a102f16`" has the facts.

- **Kind:** follow the reference for the check before each request. The
  stop of the request in flight is better than the reference. It is a
  judgment call.
- **Problem in the reference:** the check runs between requests only
  (`server/research.ts:216-217`, `server/x-research.ts:417`). A request
  that started with the old key runs to its end, or to its timeout of
  60 s (`server/research.ts:13`, `:224`). So a key that the person removed
  can still send one more paid request, and its answer still reaches the
  bot. Release problem: "A secret or an access right in the wrong place"
  (`changelog.md` section 5). v0.1.194 fixed the part between requests:
  "research stops right away if it's turned off or its key changes
  mid-request". No release names the request in flight.
- **Step:** step 13 (a tool of a turn that calls an outside service), with
  P98 (the capability of each turn).
- **Options:**
  - a. Follow the reference: check the key and the switch before each
    request, retry and page.
  - b. Also join the request to a cancel signal. A key change or a switch
    change cancels the signal, and the answer is dropped with a typed
    refusal. (Recommended.)
- **Our design for b:** the key store sends a change event with a version
  number. The client holds a `CancellationToken` for its call. A test with
  a fake HTTP server changes the key during a slow answer and expects the
  refusal `AccessChanged`.

### P1544. A store of routes to a private network that cannot read its file refuses each listed name, and never writes over the file

- **Kind:** better than the reference.
- **Problem in the reference:** a damaged or unreadable
  `network-connectors.json` gives an empty list, with no log
  (`server/network-connectors.ts:72-74`). Then `route` finds no connector
  (`:213-221`), and the gate sends the name on its normal public path
  (`server/bot-box/egress-gate.ts:101`, `:118-134`). The comment of the
  reference says this must not happen: "a name that is internal there
  could be someone else's on the internet" (`server/network-connectors.ts:6-7`).
  The next `create` writes the file with only the new connector (`:89-90`),
  so the old list is lost. Release problem: "A file written over after a
  failed read" (v0.1.103, v0.1.107), and "A secret or an access right in
  the wrong place".
- **Step:** no step (the network connector is not planned). It goes with
  P1180 of `file-modes-atomic-writes-redaction.md`, which says the same for
  every store.
- **Options:**
  - a. Follow the reference.
  - b. A store that cannot read its file is in a `Broken` state. In that
    state the gate refuses each name that is not a public address it can
    resolve and check, and each write is refused with a typed error.
    (Recommended.)

### P1545. A site of the team's network is given to the bots that need it, not to every bot

- **Kind:** better than the reference. A judgment call.
- **Problem in the reference:** "every bot of the team can reach every
  listed site (the box's gate knows no bot)"
  (`server/network-connectors.ts:9`). One gate socket serves all boxes
  (P585 of `bot-box.md`). So a bot of one department can call the internal
  sites of another. Release problem: "A secret or an access right in the
  wrong place". No release names this case, so it is a judgment call.
- **Step:** no step. It needs P585 (the gate knows which box asks) first.
- **Options:**
  - a. Follow the reference: every bot reaches every listed site.
  - b. Each connector lists the departments or bots that may use it. The
    gate checks the bot of the box before it opens the link.

### P1546. Each route to the team's network and each refusal writes one audit event

- **Kind:** better than the reference. A judgment call.
- **Problem in the reference:** the connector path of the gate does not
  call `refuse`, so neither the refusal count nor `onRefusal` sees it
  (`server/bot-box/egress-gate.ts:77-80`, `:101-117`, `:140-152`). The
  enrolment and the link routes log nothing in the backend
  (`server/routes/network-connectors.ts:61-90`). An admin cannot see which
  bot reached which internal site. Release problem: none names it. It
  goes with P585 of `bot-box.md`.
- **Step:** no step.
- **Options:**
  - a. Follow the reference.
  - b. One event for each enrolment, link, route and refusal, with the bot,
    the site and the connector, in the store of step 8.

## Facts for other research files

The worktree did not change these files. Each fact is at `eb9059671` (moved to `26a102f16` in batch 20).

### Facts and corrections for `security-model.md`

`security-model.md` cites older commits, so most items are line moves at
`eb9059671`. The content is the same unless the item says otherwise.

1. `:818` and `:1619`: `loopbackTrust` is now `server/request-auth.ts:104-127`
   (it cites `:92-115`). `resolveLoopbackTrust` is `:89-102`.
2. `:860-863`: an empty or white-space `OMB_LOOPBACK_TRUST` counts as not set.
   The check is `raw !== undefined && requested !== ""`
   (`server/request-auth.ts:122`). Test `server/request-auth.test.ts:842-860`.
   Point 4 says "not empty", but point 5 says only "Not set".
3. `:928`: `SERVICE_ALLOW` is now `server/request-auth.ts:50-68`, still 17 rules.
4. `:984`, `:1614`, `:1627` and `:1652`: the open-risk comment is now
   `server/request-auth.ts:43-49` (it cites `:37-43`).
5. `:990`: the guarded level check is now
   `server/routes/bot-messages.ts:359-383` (it cites `:315-338`). The level
   check itself is `:362-366`.
6. `:1208`: the Full-task rule is now `server/routes/tasks.ts:215-222`. New:
   `:222` refuses with 409 "the bot's approval mode is still being confirmed"
   while `bot.approvalGrant` is pending.
7. `:1226`: `sharedWorkspaceFullAccessConfigured` is now
   `server/enterprise.ts:129-132` (it cites `:101-105`). The flags are
   `server/index.ts:753-754` (it cites `:748-749`). New: the function also
   needs `hostedWorkspaceConfiguration(env)?.portalMembership === true`
   (`server/enterprise.ts:131`), and the server reads it one time at start
   (`server/index.ts:753`).
8. `:1314`: `cardAnswerRefusal` is now `server/index.ts:1053-1067` (it cites
   `:1047-1062`).
9. `:1669` (open question): answered. The guarded send compares the level of
   the **thread**. It reads `store.projectBotForTask(botId, threadId)`
   (`server/index.ts:7136`), which applies `threadApproval`
   (`server/store.ts:1980-1997`). The task's `approvalMode` wins. The bot's
   level applies only when the task has no `approvalMode` and no
   `autoApprove` (`packages/phone-protocol/src/approval-mode.ts:56-62`).
10. New: the start-up log lines (`server/index.ts:14948-14951`):
    - `local requests: service trust (<reason>); without a session, loopback
      may use only health, the Slack worker's guarded routes and bot
      capability routes`
    - `local requests: owner trust (<reason>)`
    - each warning as `local requests: <warning>`
11. New: the actor kinds. A `service` caller is recorded as `{ kind: "worker" }`,
    an `owner` caller as `{ kind: "loopback" }`, and a session as
    `{ kind: "session", sessionId, label, email?, userId? }`. A `userId` that
    starts with `portal:` is left out (`server/index.ts:1093-1102`).
    `card.answeredBy` uses the same kinds. A session answerer has `name` and
    `person` (`:1104-1108`, `:1129-1130`). The verification document gives
    `{ kind: "session", name }` with no `person`.
12. New: the text that a `service` caller gets for an answer that is not a
    decline: "A local service can only decline this request. Approve or
    answer it in [the reference project] while signed in." (`server/index.ts:1056`).
13. New: the gate does not check the scope of a loopback caller. A `service`
    caller gets the `client` scope after `serviceAllowed`
    (`server/request-auth.ts:810-813` at `68e42e6e61`), so it reaches the
    guarded routes, which need `admin` for a session (`:587-594`,
    `:762-765`).
14. New: the token of an external runtime is a third kind of bearer on
    `/api/internal/*`. The server tries it only after the per-turn tokens
    (`server/index.ts:1750-1762`, `:1627-1642`). It reaches three routes only
    (`:1620-1623`, `:12694-12696`). It does not follow the generation and
    orphan rule. It is active while the file check passes (`:1764-1769`).
    `revokeAllInternalCapabilities` does not touch it (`:1725-1733`).
15. New: `GET /api/health` always has `capabilities: { guardedMessages: 1,
    guardedRequests: 1, guardedFullAccess: 1, guardedOnBehalfOf: 1 }`, and
    `sharedWorkspaceFullAccess: 1` only when the policy is on
    (`server/routes/status.ts:61-63`).
16. New: `fromSource` is `import.meta.url.endsWith(".ts")`
    (`server/index.ts:758`).
17. New: the stop and follow routes of a request set
    `cache-control: private, no-store`. They do not run the pinned-thread
    check or the Cloud thread check of the send route
    (`server/index.ts:14599-14623`).
18. New: `relayRefusal` exists only on a Team Cloud (`server/index.ts:11897`).
    It checks only the chat level of the named person
    (`server/host/bot-access-gate.ts:104-109` at `68e42e6e61`).
19. New: whether a Bot API key may act as the owner depends on
    `sharedWorkspaceFullAccessEnabled()` (an admin session) or on a server of
    one owner (an `owner` loopback caller, not on a Cloud home)
    (`server/index.ts:2749`, `:9318`).
20. New, grep only (the files were not read): other `service` trust gates are
    in `server/routes/setup-import.ts:64-110`, `server/routes/secret-cards.ts:27`,
    `server/host/place-inbox.ts:65`, `server/github/git-credential.ts:55`,
    `server/live-access.ts:26`, `:43`, `server/department-access.ts:135`,
    `server/boat-sign-in-host.ts:59`, `server/places/place-proxy.ts:267` and
    `server/headless/commands.ts:52`.
21. Correction for its list of service routes, if it copies the verification
    document: `docs/verification/shared-workspace-trust.md:16-21` leaves out
    `GET /api/health/engines`, `GET /api/seats` and
    `POST /api/testing/internal-capability` (`server/request-auth.ts:50-68`).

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
   guarded routes" (`server/index.ts:14948-14950`).

### Facts and corrections for other research files

1. `file-modes-atomic-writes-redaction.md:606-607`: the external runtime check
   refuses only group and other bits (`(stat.mode & 0o077) !== 0`), so mode
   400 also passes (`server/external-runtime.ts:23`). The comment
   `server/index.ts:1617` says "mode 600". On Windows there is no mode check
   (`server/external-runtime.ts:20`, `:23`).
2. `approval-levels.md:1309`: the guarded checks are now
   `server/routes/bot-messages.ts:359-383` (it cites `:316-335`). Also: the
   expected level is `ask` when not given, Ask also needs no `autoApprove`
   and an empty `alwaysAllow` (`:362-366`), and a retry returns the first
   receipt before the checks (`server/index.ts:7104-7116`).
3. `chat-widgets-and-proposals.md:505`: "guarded sends cannot answer a widget"
   is now `server/routes/bot-messages.ts:226` (it cites `:207`). The JSON
   object check is now `:222-224` (it cites `:203-205`, line 503).
4. `harness-upgrades.md:627`: `guarded_branch` is now
   `server/routes/bot-messages.ts:367-369` (it cites `:323-325`).
5. `agent-tools.md` (lines 1258, 1449, 1655-1656, 2010) and `remote-bots.md:417`
   mention external runtimes. New facts for them: the three allowed routes
   (`server/index.ts:1620-1623`), the `wait_ms` limit of 240000 with a 500 ms
   loop and a check of the capability each time (`:13607-13633`), and each
   `coordinate_bots` call as a new root with `reply: "poll"` (`:13483-13490`).
6. `workspace-backup.md:953` lists `external-runtimes.json`. The backup
   pattern also covers its temporary copies
   (`server/workspace-backup-policy.ts:72-73`, grep only).
7. `assignment-runtime.md:1110` (origin and requester): the external runtime
   requester is `{ kind: "external_runtime", runId:
   "external-runtime:<botId>:<threadId>", botId, threadId }`, and its origin is
   `{ kind: "outside", source: "external_runtime", ref: threadId }`
   (`server/index.ts:6820-6826`, `:1624-1626`). A `poll` root completes on a
   tick with no turn (`server/runtime/runtime.ts:372-380`).
8. `reference-features.md` (bookkeeping, not a fact): rows `:332`, `:447` and
   `:449` can change to "done: [`guarded-requests.md`](features/guarded-requests.md)".
9. `changelog.md` section 6 (for the author to decide): none. This batch found
   no reversal in this feature. The three parts came in v0.1.85 and v0.1.86
   (2026-09-20 to 2026-09-23), from the first tags that contain the commits
   `ed1c15d970`, `6610408391`, `8e2d697180` and `c20e0991cd`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". Each line of the reference here is at `68e42e6e61`. No
proposal changes. The behaviour of the guarded send, the fence, the
external runtime and loopback trust is the same.

### New facts for the proposals that exist

- **P1346** (no route trusts a caller for its address): v0.1.198 adds two
  more paths that a loopback caller with no desktop token may not change
  on a server with a desktop token: `/api/updates/engines` and
  `/api/updates/hold` (`server/request-auth.ts:706-709`, check
  `:794-796`). The reference still adds such paths one by one to
  `mutatingPublicRoute`. The proposal holds.
- **P1348** (a named person on a relay is checked): `relayedSendRefusal`
  does not change (`server/host/bot-access-gate.ts:104-109`). The gate now
  finds a routine or a run by its id (`:127-128`, `464a8dcacc`).

### Lines that moved

From `26a102f16` to `68e42e6e61`, for the cites of this file that are not
corrected in place above:

- `server/index.ts`: `:753-754` is `:754-755`, `:758` is `:759`,
  `:1053-1067` is `:1051-1065`, `:1056` is `:1054`, `:1093-1102` is
  `:1091-1100`, `:1617` is `:1615`, `:1620-1623` is `:1618-1621`,
  `:1750-1762` is `:1748-1760`, `:1881-1887` is `:1879-1885`,
  `:2190-2193` is `:2188-2191`, `:11897` is `:11896`, `:14599-14623` is
  `:14598-14622`, `:14613-14616` is `:14612-14615`, `:14948-14951` is
  `:14947-14950`, `:14948-14950` is `:14947-14949`. The short cites
  (`:NNNN` after another `server/index.ts` cite) move by the same steps,
  as `vault-bitwarden.md` records them: +1 from `:717`, -1 from `:868`, -2
  from `:921` to `:2671`, 0 from `:2672`, -1 from `:7489`, -2 from
  `:7502`, -1 from `:7669` (from the hunk headers).
- `server/routes/bot-patch.ts`: `:572` is `:596`, `:604` is `:628`.
- `server/workspace-backup-policy.ts`: `:72-73` is `:87-88`.
- `docs/self-hosting.md`: `:1744-1753` is `:1747-1756`, `:1766-1770` is
  `:1769-1773`.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. No
release has these commits yet. The guarded send, the fence, the external
runtime and loopback trust do not change in behaviour.

### New proposals

The main session gives the P-numbers.

- **P1698 (with P1544 and P1545). A new enrolment of a connector does not
  replace the list of sites that the connector keeps.** The connector
  keeps its own list. A new code adds the sites of the Cloud only when a
  person on the machine of the connector accepts them. The connector
  writes its config to a new file with mode `0600` and renames it over the
  old file.
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:** the rules say that "neither side alone
    widens what is reached" (`shared/network-sites.ts:3-4`). But a new
    enrolment writes the site list of the Cloud as the `allow` list of the
    connector (`scripts/network-connector.mjs:144`). So a list that the IT
    of the team narrowed by hand is replaced by the list of the Cloud. The
    same write gives the file mode `0600` only after the write
    (`:145-147`), so for a short time the new secret is in an old file with
    its old mode. On Windows the file is not narrowed. Release problem: "A
    secret or an access right in the wrong place" (`e46ad1b918` fixed the
    mode of an old file and the redirect of the secret). No release names
    the replaced list, so this is a judgment call.
  - Step: no step (the network connector is not planned).
  - Options:
    - a. Follow the reference: a new code sets both lists.
    - b. Keep the connector's list. Show the new sites and add them only on
      a local yes. Write the config to a new `0600` file, then rename.
      (Recommended.)
  - Not verified: how long the secret stays in the old mode before the
    `chmod`.

- **P1699 (with P1544). A stored site that no longer parses makes the store
  `Broken` for that connector, and the admin sees it.** The store reads
  each stored site when it loads. A site that does not parse is a typed
  error with its connector, not a site that is silently skipped.
  - Kind: better than the reference.
  - **Problem in the reference:** `route` reads each stored site again with
    the new parser (`server/network-connectors.ts:213-221`). A site that an
    admin saved before `e46ad1b918` in a form that is now refused, for
    example `10.10.010.0/24`, gives `null` and routes nothing
    (`:216-217`). The comment of `route` says that a listed site "never
    goes out to the internet" (`:214`), but the stale site is no longer
    listed for `route`, and nothing reports it. The connector drops such an
    entry of its own list with no log (`scripts/network-connector.mjs:151`).
    Release problem: "The same work done or delivered two times, or lost"
    (a stored setting that a new version reads as nothing), and P1544
    already gives the `Broken` state for a file that does not read.
  - Step: no step.
  - Options:
    - a. Follow the reference: skip the stale site.
    - b. Report each stale site with its connector, refuse each name of
      that connector as P1544 b does, and ask the admin to save the site
      again. (Recommended.)
  - Not verified: whether the window of an admin shows the stale site.

### New facts for open proposals

- **P1349 (a send from outside never joins a queue).** Three commits of
  other worktrees change `server/routes/bot-messages.ts`. A guarded send
  still cannot answer a widget (`:233`), carry what the person pointed at
  (`:245`) or choose how it meets a running turn (`:251`). A widget press
  now goes with `followUp: "queue"` (`:426`), but a guarded send cannot be
  a press. `/refine` runs only when the send is not guarded (`:352`). The
  proposal holds. The cite `:359-383` is now `:385-409`.
- **P1544 (a store that cannot read its file).** `server/network-connectors.ts`
  does not change. The new problem of a stale stored site is P1699.
- **P1545 (a site for the bots that need it).** No change: the gate still
  knows no bot (`server/network-connectors.ts:9`).
- **P1546 (an audit event for each route).** The connector path of the
  gate still does not call `refuse`. The lines moved by 7: `:77-80` is
  `:84-87`, `:101-117` is `:108-124`, `:140-152` is `:147-159`
  (`server/bot-box/egress-gate.ts`). The connector now writes one log line
  for each open, refusal and failure, with the host escaped
  (`scripts/network-connector.mjs:46-47`, `:69`, `:73-74`), but on its own
  machine only.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, for the cites of this file:

- `server/request-auth.ts`: each line from 338 moves by 5, from 414 by 6,
  and from 579 by 9. So `:706-709` is `:715-718` and `:794-796` is
  `:803-805`. `:126` does not move.
- `server/routes/bot-messages.ts`: each line from 47 moves by 2, from 69 by
  4, from 192 by 7, from 345 by 26, from 494 by 27 and from 556 by 45.
- `server/index.ts`: each line from 453 to 8077 moves by -1. Lines from
  8078 do not move. So `:7104-7116` is `:7103-7115` and `:7438` is `:7437`.
- `server/bot-box/egress-gate.ts`: each line from 64 moves by 7.
- `server/network-connectors.ts`, `server/admission.ts` and
  `server/host/bot-access-gate.ts`: no change.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f`
(2026-12-08, the upstream main after the tag v0.1.199). The guarded send,
the fence, the external runtime and loopback trust do not change in
behaviour. No proposal is overtaken. The main session gives the
P-numbers. The agent numbered the new proposals P1781 and P1782. P1783 and P1784
are in [`security-model.md`](security-model.md).

### New proposals

- **P1781 (with P1698, if the network connector comes into the plan). Each
  build of the connector sends the version of its rules, and the Cloud
  refuses a connector below the version that it needs.** The connector
  sends a number for each rule set that changes what it lets through (for
  example "addresses only in the plain form"). The Cloud keeps the lowest
  number that it accepts. A connector below it gets a typed refusal that
  names the fix, and the admin sees it in the status.
  - Kind: better than the reference.
  - **Problem in the reference:** the release note of v0.1.199 asks each
    office to download the connector again, because an old copy keeps
    the old rule for addresses with leading zeros
    (`announcements/releases.json:58`). But each build sends the version
    `"1"`, the same since the first connector
    (`scripts/network-connector.mjs:18`, `:139`;
    `connector/rust/src/link.rs:18`, `:233`). The Cloud shows the version
    (`server/network-connectors.ts:185`, `:209`), so an admin cannot find
    the copies that still need the download. The guard against a hostile
    Cloud is the list of the connector
    (`scripts/network-connector.mjs:6-7`), so the program that holds the
    access rule is the one the server cannot check. Release problem: "A
    secret or an access right in the wrong place" (v0.1.199, the note
    above; compare "Image endpoints refuse cloud metadata addresses",
    v0.1.190).
  - Step: no step (the network connector is not planned).
  - Options:
    - a. Follow the reference: a release note asks people to download
      again.
    - b. A rule version in the `about` frame, shown to the admin, and a
      lowest accepted version on the Cloud. (Recommended.)

- **P1782 (with P1698). One connector, one test suite: every build passes
  the same tests of the wire, the save and the end of a link.** If we
  ship more than one build of a program that runs outside the server (for
  example a script and a binary), one suite of black-box tests runs
  against each build in CI. It covers: the allow list, the save of the
  secret (a new 0600 file and a rename, the old file kept on an error),
  text from the Cloud escaped in the log, and what each close code does
  (stop, wait, or dial again).
  - Kind: better than the reference.
  - **Problem in the reference:** the Rust build (`34d3316e67`) and the
    follow-ups of the Node build (`bed4ea486b`) came one day apart, and
    the Rust build does not have the follow-ups. It truncates the config
    and then narrows the mode (`connector/rust/src/main.rs:67-91`), where
    the Node build writes a new file and renames it
    (`scripts/network-connector.mjs:89-101`). It prints the error and the
    name from the Cloud as received (`connector/rust/src/link.rs:138-145`,
    `main.rs:140-144`), where the Node build escapes them (`:85`,
    `:138`, `:174`). On a Cloud that does not read, the Node build stops
    (`:185`) and the Rust build dials again (`link.rs:311-345`). The
    interop test runs only the Rust build against the Cloud
    (`connector/rust-interop.test.ts:111-150`), and the Node tests run
    only the Node build. Release problem: "A file written over after a
    failed read" ("Saved logins are never written over when their file
    can't be opened", v0.1.190), and "A secret or an access right in the
    wrong place" (v0.1.199).
  - Step: no step. If we write a connector, it is one Rust binary in our
    workspace, and this proposal is only its test list.
  - Options:
    - a. Follow the reference: each build has its own tests.
    - b. One black-box suite for every build. (Recommended.)

### New facts for open proposals

- **P1698 (a new enrolment keeps the list of the connector).** Half of it
  is now in the reference. The Node build writes the config to a new
  0600 file and renames it (`scripts/network-connector.mjs:89-101`,
  `bed4ea486b`). The other half is still open: a new enrolment still sets
  `allow` to the list of the Cloud (`:172`), and the Rust build does the
  same (`connector/rust/src/link.rs:156`). The Rust build still writes in
  place, then narrows the mode (`main.rs:67-91`). Its interop test shows
  that a list narrowed by hand holds over a restart with no code
  (`connector/rust-interop.test.ts:132-143`), but not over a new code.
- **P1699 (a stored site that no longer parses).** The release note of
  v0.1.199 speaks only of the downloaded program, not of a stored site
  (`announcements/releases.json:58`). The store keeps sites as plain
  strings and does not parse them at load
  (`server/network-connectors.ts:33-43`). A target of a stale site goes to
  the default policy of the gate, public addresses only
  (`server/bot-box/egress-gate.ts:19-20`, `:108`, `:126-129`). So a
  private address is refused, not sent out, and a public one goes out
  directly. The drop in the connector is now
  `scripts/network-connector.mjs:177`.
- **P1546 (an audit event for each route).** The log lines of the
  connector move: `:46-47` is `:48-50`, `:69` is `:72`, `:73-74` is
  `:76-77`. The Rust build logs the same events
  (`connector/rust/src/mux.rs:277-291`). Both stay on the machine of the
  connector.

### Lines that moved

From `741b0e8684` to `551b3a887f`, for the cites of this file:

- `scripts/network-connector.mjs` (`bed4ea486b`): from 23, +2. From 48,
  +3. From 86, +21. From 97, +24. From 125, +28. From 149, +26. From 161,
  +27. So `:144` is `:172`, `:151` is `:177`, and `:145-147` is replaced
  by `saveConfig` (`:89-101`).
- `server/request-auth.ts` (`016ad5873d`, `74723688cc`): each line from
  713 moves by 2. So `:715-718` is `:717-720` and `:803-805` is
  `:805-807`. `:126` does not move.
- `server/index.ts`: each line from 477 to 12342 moves by -1. So
  `:7103-7115` is `:7102-7114`, `:7437` is `:7436` and `:11896` is
  `:11895`. The route of a guarded request moves from `:14598-14622` to
  `:14461-14485`, and the log line of the loopback trust from
  `:14947-14950` to `:14712-14715` (`2501e7f04d` moved other routes out
  of the file).
- `server/routes/tasks.ts`: from 204, +5. From 208, +9. So `:215-222` is
  `:224-231`.
- `server/network-connectors.ts`, `server/bot-box/egress-gate.ts`,
  `shared/network-sites.ts`, `server/admission.ts`,
  `server/routes/bot-messages.ts` and `server/host/bot-access-gate.ts`:
  no change.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6`
(2026-12-10, the tag v0.1.201). The guarded send, the fence, the external
runtime and loopback trust do not change in behaviour. No proposal is
overtaken. The main session gives the P-numbers. The agent numbered the
new proposal P1840. P1845 to P1850 of [`security-model.md`](security-model.md)
are other proposals with the same agent numbers.

### New proposals

- **P1840 (with P1346, when a bot can make an outbound request through the
  server). One client for each outbound request that the server makes
  for a bot: public addresses only, the address pinned, a check on each
  redirect, and a time limit of its own.** The client resolves the name,
  checks every address, connects to the checked address, and checks again
  on each redirect. It also refuses the addresses of this server (its
  public URL and its own interfaces). Each request has a connect timeout
  and a total timeout that do not depend on the caller.
  - Kind: better than the reference.
  - **Problem in the reference:** the fetch of a routine script does the
    check and the pin well (`server/host/routine-script-fetch.ts:32-49`,
    `:76-101`), but it has no time limit of its own. It ends only with the
    signal of the script (`:42-53`; `server/routine-script.ts:16`). The
    address rule (`server/custom-domain.ts:44-62`) refuses fixed ranges
    only, so the public address of the server itself is reachable. The
    rule lives in the module of custom domains, and the fetch imports it
    from there (`routine-script-fetch.ts:12`). Release problem: "A turn or
    a wait that does not end" (a request that hangs holds the script to
    its limit), and "A secret or an access right in the wrong place"
    (compare "Image endpoints refuse cloud metadata addresses",
    v0.1.190, a separate check).
  - What: a module `outbound` in the crate that makes requests, with a
    `reqwest` client that has a custom resolver (the pin), no proxy from
    the environment, redirects turned off (the module follows them
    itself), and fixed timeouts. A table test for the refused ranges,
    a test with a resolver that changes its answer, a test of a redirect
    to `127.0.0.1`, and a test of a server that never answers.
  - Options:
    - a. Follow the reference: one fetch with the pin, a time limit from
      the caller, and a rule kept in another module.
    - b. This proposal: one outbound client for all such requests, with
      its own limits and a refusal of our own addresses. (Recommended.)

### New facts for the proposals that exist

- **P1346** (no route trusts a caller for its address): the browser
  extension's sign-in starts from any local program with a trusted
  extension origin. The defence is a code that the person types, not the
  address (`server/routes/extension-login.ts:1-5`, `:146-154`). See
  [`security-model.md`](security-model.md), P1845 and P1849.
- **P1546** (an audit event for each route): no change. The new routes of
  the extension write no audit row. The change event is a broadcast to
  admins (`server/index.ts:11866`, `extension-login`).

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/request-auth.ts`: from 40, +9. From 345, +14. From 625, +64.
  From 787, +70. So `:805-807` is `:875-877`, `:808-831` is `:878-901`,
  `:838-844` is `:908-914`, and `:104-127` is `:113-136`.
- `server/index.ts`: the route of a guarded request is `:14428-14452`.
  The log line of the loopback trust is `:14685-14688`. `:752` is `:756`,
  `:1049-1063` is `:1053-1067`, and `:11895` is `:11875`.
- `server/routes/tasks.ts`: no change. `:224-231` stays.
- `server/workspace-backup-policy.ts`: `:72-73` is `:73-74`.
